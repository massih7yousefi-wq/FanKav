using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Gantt;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class GanttService : IGanttService
{
    private readonly ApplicationDbContext _db;

    public GanttService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<GanttResponseDto> GetProjectGanttAsync(
        Guid projectId, string userId, bool isAdmin,
        DateTime? viewStart, DateTime? viewEnd)
    {
        var project = await _db.Projects
            .Include(p => p.Members)
            .FirstOrDefaultAsync(p => p.Id == projectId);

        if (project is null) throw new KeyNotFoundException("پروژه یافت نشد");
        if (!isAdmin && !project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        var tasks = await _db.Tasks
            .Where(t => t.ProjectId == projectId)
            .OrderBy(t => t.StartDate ?? t.CreatedAt)
            .Select(t => new
            {
                t.Id, t.Title, t.Status, t.Priority,
                t.StartDate, t.DueDate, t.EstimatedMinutes, t.ActualMinutes,
                t.ParentTaskId,
                ParentTaskTitle = t.ParentTask != null ? t.ParentTask.Title : null,
                t.BoardColumnId,
                Assignees = t.Assignees.Select(a => new TaskAssigneeDto(
                    a.UserId,
                    a.User.FirstName + " " + a.User.LastName,
                    a.User.AvatarUrl)).ToList(),
                Dependencies = t.Dependencies.Select(d => new GanttDependencyDto(
                    d.Id, d.DependsOnTaskId, d.DependsOnTask.Title, d.Type)).ToList(),
                ChecklistTotal = t.ChecklistItems.Count,
                ChecklistDone = t.ChecklistItems.Count(c => c.IsDone),
                t.CreatedAt, t.UpdatedAt
            })
            .ToListAsync();

        var taskDtos = tasks.Select(t =>
        {
            // درصد پیشرفت: بر اساس checklist؛ اگه checklist نبود، بر اساس status
            double progress;
            if (t.ChecklistTotal > 0)
                progress = (double)t.ChecklistDone / t.ChecklistTotal * 100;
            else
                progress = t.Status switch
                {
                    Enums.TaskStatus.Backlog => 0,
                    Enums.TaskStatus.Todo => 10,
                    Enums.TaskStatus.InProgress => 50,
                    Enums.TaskStatus.InReview => 80,
                    Enums.TaskStatus.Blocked => 30,
                    Enums.TaskStatus.Done => 100,
                    Enums.TaskStatus.Cancelled => 0,
                    _ => 0
                };

            return new GanttTaskDto(
                t.Id, t.Title, t.Status, t.Priority,
                t.StartDate, t.DueDate, t.EstimatedMinutes, t.ActualMinutes,
                Math.Round(progress, 1),
                t.ParentTaskId, t.ParentTaskTitle, t.BoardColumnId,
                t.Dependencies, t.Assignees);
        }).ToList();

        // محاسبه بازه نمایش
        var allDates = taskDtos
            .SelectMany(t => new[] { t.StartDate, t.DueDate })
            .Where(d => d.HasValue)
            .Select(d => d!.Value)
            .ToList();

        var projectStart = allDates.Any() ? allDates.Min() : project.StartDate;
        var projectDue = allDates.Any() ? allDates.Max() : project.DueDate;

        var viewStartDate = viewStart ?? projectStart ?? DateTime.UtcNow.Date;
        var viewEndDate = viewEnd ?? projectDue ?? DateTime.UtcNow.Date.AddDays(30);

        if (viewEndDate < viewStartDate)
            viewEndDate = viewStartDate.AddDays(30);

        return new GanttResponseDto(
            project.Id, project.Name,
            projectStart, projectDue,
            viewStartDate, viewEndDate,
            taskDtos);
    }
}
