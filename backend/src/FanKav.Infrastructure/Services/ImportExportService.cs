using System.Globalization;
using System.Text;
using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.ImportExport;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class ImportExportService : IImportExportService
{
    private readonly ApplicationDbContext _db;

    public ImportExportService(ApplicationDbContext db)
    {
        _db = db;
    }

    private async Task<Project> GetProjectOrThrowAsync(Guid projectId, string userId, bool isAdmin)
    {
        var project = await _db.Projects.Include(p => p.Members).FirstOrDefaultAsync(p => p.Id == projectId);
        if (project is null) throw new KeyNotFoundException("پروژه یافت نشد");
        if (!isAdmin && !project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");
        return project;
    }

    public async Task<CsvExportResultDto> ExportTasksAsync(Guid projectId, string userId, bool isAdmin)
    {
        var project = await GetProjectOrThrowAsync(projectId, userId, isAdmin);

        var tasks = await _db.Tasks
            .Where(t => t.ProjectId == projectId)
            .Include(t => t.Assignees).ThenInclude(a => a.User)
            .Include(t => t.Labels)
            .OrderBy(t => t.CreatedAt)
            .ToListAsync();

        var sb = new StringBuilder();
        sb.AppendLine("Title,Description,Status,Priority,StartDate,DueDate,EstimatedMinutes,ActualMinutes,Assignees,Labels");

        foreach (var t in tasks)
        {
            var assignees = string.Join("|", t.Assignees.Select(a => a.User.Email ?? ""));
            var labels = string.Join("|", t.Labels.Select(l => l.Name));

            sb.AppendLine(string.Join(",",
                EscapeCsv(t.Title),
                EscapeCsv(t.Description ?? ""),
                t.Status.ToString(),
                t.Priority.ToString(),
                t.StartDate?.ToString("o") ?? "",
                t.DueDate?.ToString("o") ?? "",
                t.EstimatedMinutes?.ToString() ?? "",
                t.ActualMinutes?.ToString() ?? "",
                EscapeCsv(assignees),
                EscapeCsv(labels)));
        }

        var bytes = Encoding.UTF8.GetPreamble().Concat(Encoding.UTF8.GetBytes(sb.ToString())).ToArray();
        var fileName = $"tasks-{project.Name.Replace(" ", "_")}-{DateTime.UtcNow:yyyyMMdd}.csv";

        return new CsvExportResultDto(fileName, "text/csv", bytes);
    }

    public async Task<CsvImportResultDto> ImportTasksAsync(Guid projectId, string userId, bool isAdmin, Stream csvStream)
    {
        var project = await GetProjectOrThrowAsync(projectId, userId, isAdmin);

        var errors = new List<string>();
        int imported = 0, total = 0;

        using var reader = new StreamReader(csvStream, Encoding.UTF8);
        var headerLine = await reader.ReadLineAsync();
        if (headerLine is null)
            return new CsvImportResultDto(0, 0, 0, new List<string> { "فایل خالی است" });

        string? line;
        int lineNumber = 1;
        while ((line = await reader.ReadLineAsync()) is not null)
        {
            lineNumber++;
            if (string.IsNullOrWhiteSpace(line)) continue;
            total++;

            try
            {
                var cols = ParseCsvLine(line);
                if (cols.Count < 4)
                {
                    errors.Add($"خط {lineNumber}: تعداد ستون‌ها کافی نیست");
                    continue;
                }

                var title = cols[0];
                var description = cols.Count > 1 ? cols[1] : "";
                var statusStr = cols.Count > 2 ? cols[2] : "Todo";
                var priorityStr = cols.Count > 3 ? cols[3] : "Medium";

                if (string.IsNullOrWhiteSpace(title))
                {
                    errors.Add($"خط {lineNumber}: عنوان خالی است");
                    continue;
                }

                if (!Enum.TryParse<Enums.TaskStatus>(statusStr, true, out var status))
                    status = Enums.TaskStatus.Todo;

                if (!Enum.TryParse<Enums.TaskPriority>(priorityStr, true, out var priority))
                    priority = Enums.TaskPriority.Medium;

                DateTime? startDate = null;
                if (cols.Count > 4 && DateTime.TryParse(cols[4], CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out var sd))
                    startDate = sd;

                DateTime? dueDate = null;
                if (cols.Count > 5 && DateTime.TryParse(cols[5], CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out var dd))
                    dueDate = dd;

                int? estimated = null;
                if (cols.Count > 6 && int.TryParse(cols[6], out var est))
                    estimated = est;

                int? actual = null;
                if (cols.Count > 7 && int.TryParse(cols[7], out var act))
                    actual = act;

                var task = new TaskItem
                {
                    Title = title.Trim(),
                    Description = description?.Trim(),
                    ProjectId = projectId,
                    Status = status,
                    Priority = priority,
                    ReporterId = userId,
                    StartDate = startDate,
                    DueDate = dueDate,
                    EstimatedMinutes = estimated,
                    ActualMinutes = actual,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                // Assignees
                if (cols.Count > 8 && !string.IsNullOrWhiteSpace(cols[8]))
                {
                    var emails = cols[8].Split('|', StringSplitOptions.RemoveEmptyEntries);
                    foreach (var email in emails)
                    {
                        var u = await _db.Users.FirstOrDefaultAsync(x => x.Email == email.Trim());
                        if (u is not null)
                            task.Assignees.Add(new TaskAssignee { UserId = u.Id });
                    }
                }

                // Labels
                if (cols.Count > 9 && !string.IsNullOrWhiteSpace(cols[9]))
                {
                    foreach (var label in cols[9].Split('|', StringSplitOptions.RemoveEmptyEntries))
                        task.Labels.Add(new TaskLabel { Name = label.Trim(), Color = "#3b82f6" });
                }

                _db.Tasks.Add(task);
                imported++;
            }
            catch (Exception ex)
            {
                errors.Add($"خط {lineNumber}: {ex.Message}");
            }
        }

        await _db.SaveChangesAsync();
        return new CsvImportResultDto(total, imported, total - imported, errors);
    }

    private static string EscapeCsv(string value)
    {
        if (string.IsNullOrEmpty(value)) return "";
        if (value.Contains(',') || value.Contains('"') || value.Contains('\n'))
            return "\"" + value.Replace("\"", "\"\"") + "\"";
        return value;
    }

    private static List<string> ParseCsvLine(string line)
    {
        var result = new List<string>();
        var current = new StringBuilder();
        bool inQuotes = false;

        for (int i = 0; i < line.Length; i++)
        {
            var c = line[i];
            if (c == '"')
            {
                if (inQuotes && i + 1 < line.Length && line[i + 1] == '"')
                {
                    current.Append('"');
                    i++;
                }
                else
                {
                    inQuotes = !inQuotes;
                }
            }
            else if (c == ',' && !inQuotes)
            {
                result.Add(current.ToString());
                current.Clear();
            }
            else
            {
                current.Append(c);
            }
        }
        result.Add(current.ToString());
        return result;
    }
}
