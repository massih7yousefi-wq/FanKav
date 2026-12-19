using System.Text.Json;
using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Templates;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class TaskTemplateService : ITaskTemplateService
{
    private readonly ApplicationDbContext _db;

    public TaskTemplateService(ApplicationDbContext db)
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

    private static List<TaskLabelInput> ParseLabels(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new();
        try { return JsonSerializer.Deserialize<List<TaskLabelInput>>(json) ?? new(); }
        catch { return new(); }
    }

    private static List<string> ParseChecklist(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new();
        try { return JsonSerializer.Deserialize<List<string>>(json) ?? new(); }
        catch { return new(); }
    }

    private static TaskTemplateDto ToDto(TaskTemplate t) =>
        new(t.Id, t.ProjectId, t.Name, t.Description, t.Title, t.TaskDescription,
            t.Priority, t.EstimatedMinutes, ParseLabels(t.LabelsJson), ParseChecklist(t.ChecklistJson),
            t.CreatedById, t.CreatedBy.FirstName + " " + t.CreatedBy.LastName, t.CreatedAt);

    public async Task<List<TaskTemplateDto>> ListForProjectAsync(Guid projectId, string userId, bool isAdmin)
    {
        await GetProjectOrThrowAsync(projectId, userId, isAdmin);

        return await _db.TaskTemplates
            .Where(t => t.ProjectId == projectId)
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new TaskTemplateDto(
                t.Id, t.ProjectId, t.Name, t.Description, t.Title, t.TaskDescription,
                t.Priority, t.EstimatedMinutes,
                new List<TaskLabelInput>(), new List<string>(),
                t.CreatedById, t.CreatedBy.FirstName + " " + t.CreatedBy.LastName, t.CreatedAt))
            .ToListAsync();
    }

    public async Task<TaskTemplateDto> CreateAsync(Guid projectId, string userId, bool isAdmin, CreateTaskTemplateRequest request)
    {
        await GetProjectOrThrowAsync(projectId, userId, isAdmin);

        var template = new TaskTemplate
        {
            ProjectId = projectId,
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            Title = request.Title.Trim(),
            TaskDescription = request.TaskDescription?.Trim(),
            Priority = request.Priority,
            EstimatedMinutes = request.EstimatedMinutes,
            LabelsJson = request.Labels.Any() ? JsonSerializer.Serialize(request.Labels) : null,
            ChecklistJson = request.ChecklistItems.Any() ? JsonSerializer.Serialize(request.ChecklistItems) : null,
            CreatedById = userId
        };

        _db.TaskTemplates.Add(template);
        await _db.SaveChangesAsync();

        var user = await _db.Users.FindAsync(userId);
        return new TaskTemplateDto(
            template.Id, template.ProjectId, template.Name, template.Description,
            template.Title, template.TaskDescription, template.Priority, template.EstimatedMinutes,
            request.Labels, request.ChecklistItems,
            template.CreatedById,
            (user?.FirstName ?? "") + " " + (user?.LastName ?? ""),
            template.CreatedAt);
    }

    public async Task UpdateAsync(Guid projectId, Guid id, string userId, bool isAdmin, UpdateTaskTemplateRequest request)
    {
        await GetProjectOrThrowAsync(projectId, userId, isAdmin);

        var t = await _db.TaskTemplates.FirstOrDefaultAsync(x => x.Id == id && x.ProjectId == projectId);
        if (t is null) throw new KeyNotFoundException("قالب یافت نشد");

        t.Name = request.Name.Trim();
        t.Description = request.Description?.Trim();
        t.Title = request.Title.Trim();
        t.TaskDescription = request.TaskDescription?.Trim();
        t.Priority = request.Priority;
        t.EstimatedMinutes = request.EstimatedMinutes;
        t.LabelsJson = request.Labels.Any() ? JsonSerializer.Serialize(request.Labels) : null;
        t.ChecklistJson = request.ChecklistItems.Any() ? JsonSerializer.Serialize(request.ChecklistItems) : null;

        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid projectId, Guid id, string userId, bool isAdmin)
    {
        await GetProjectOrThrowAsync(projectId, userId, isAdmin);

        var t = await _db.TaskTemplates.FirstOrDefaultAsync(x => x.Id == id && x.ProjectId == projectId);
        if (t is null) throw new KeyNotFoundException("قالب یافت نشد");

        _db.TaskTemplates.Remove(t);
        await _db.SaveChangesAsync();
    }

    public async Task<Guid> ApplyAsync(Guid templateId, string userId, bool isAdmin, ApplyTemplateRequest request)
    {
        var template = await _db.TaskTemplates
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(t => t.Id == templateId);

        if (template is null) throw new KeyNotFoundException("قالب یافت نشد");
        if (!isAdmin && !template.Project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        var task = new TaskItem
        {
            Title = template.Title,
            Description = template.TaskDescription,
            ProjectId = template.ProjectId,
            Status = Enums.TaskStatus.Todo,
            Priority = template.Priority,
            ReporterId = userId,
            EstimatedMinutes = template.EstimatedMinutes,
            DueDate = request.DueDate,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        if (request.AssigneeId.HasValue)
        {
            var assigneeUserId = request.AssigneeId.Value.ToString();
            var userExists = await _db.Users.AnyAsync(u => u.Id == assigneeUserId);
            if (userExists)
                task.Assignees.Add(new TaskAssignee { UserId = assigneeUserId });
        }

        foreach (var l in ParseLabels(template.LabelsJson))
            task.Labels.Add(new TaskLabel { Name = l.Name, Color = l.Color });

        int order = 0;
        foreach (var item in ParseChecklist(template.ChecklistJson))
            task.ChecklistItems.Add(new TaskChecklistItem { Text = item, Order = order++ });

        _db.Tasks.Add(task);
        await _db.SaveChangesAsync();

        return task.Id;
    }
}

