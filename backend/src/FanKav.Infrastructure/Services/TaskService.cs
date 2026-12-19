using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class TaskService : ITaskService
{
    private readonly ApplicationDbContext _db;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ITaskActivityService _activityService;

    public TaskService(ApplicationDbContext db, UserManager<ApplicationUser> userManager, ITaskActivityService activityService)
    {
        _db = db;
        _userManager = userManager;
        _activityService = activityService;
    }

    public async Task<List<TaskListItemDto>> ListAsync(
        string userId, bool isAdmin,
        Guid? projectId, Enums.TaskStatus? status, Enums.TaskPriority? priority,
        string? assigneeId, string? search, bool? overdueOnly,
        int page, int pageSize)
    {
        var query = _db.Tasks.AsQueryable();

        if (!isAdmin)
            query = query.Where(t => t.Project.Members.Any(m => m.UserId == userId));

        if (projectId.HasValue) query = query.Where(t => t.ProjectId == projectId.Value);
        if (status.HasValue) query = query.Where(t => t.Status == status.Value);
        if (priority.HasValue) query = query.Where(t => t.Priority == priority.Value);
        if (!string.IsNullOrWhiteSpace(assigneeId))
            query = query.Where(t => t.Assignees.Any(a => a.UserId == assigneeId));
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            query = query.Where(t => t.Title.ToLower().Contains(s) ||
                (t.Description != null && t.Description.ToLower().Contains(s)));
        }
        if (overdueOnly == true)
        {
            var now = DateTime.UtcNow;
            query = query.Where(t => t.DueDate != null && t.DueDate < now
                && t.Status != Enums.TaskStatus.Done && t.Status != Enums.TaskStatus.Cancelled);
        }

        if (page < 1) page = 1;
        if (pageSize < 1 || pageSize > 200) pageSize = 50;

        return await query
            .OrderByDescending(t => t.UpdatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(t => new TaskListItemDto(
                t.Id, t.Title, t.Description,
                t.ProjectId, t.Project.Name,
                t.Status, t.Priority,
                t.StartDate, t.DueDate,
                t.Assignees.Select(a => new TaskAssigneeDto(
                    a.UserId,
                    a.User.FirstName + " " + a.User.LastName,
                    a.User.AvatarUrl)).ToList(),
                t.Labels.Select(l => new TaskLabelDto(l.Id, l.Name, l.Color)).ToList(),
                t.ChecklistItems.Count,
                t.ChecklistItems.Count(c => c.IsDone),
                t.CreatedAt, t.UpdatedAt))
            .ToListAsync();
    }

    public async Task<TaskDetailDto?> GetAsync(Guid id, string userId, bool isAdmin)
    {
        return await _db.Tasks
            .Where(t => t.Id == id && (isAdmin || t.Project.Members.Any(m => m.UserId == userId)))
            .Select(t => new TaskDetailDto(
                t.Id, t.Title, t.Description,
                t.ProjectId, t.Project.Name,
                t.BoardColumnId, t.Status, t.Priority,
                t.ReporterId, t.Reporter.FirstName + " " + t.Reporter.LastName,
                t.StartDate, t.DueDate, t.ReminderAt,
                t.EstimatedMinutes, t.ActualMinutes,
                t.ParentTaskId,
                t.ParentTask != null ? t.ParentTask.Title : null,
                t.Assignees.Select(a => new TaskAssigneeDto(
                    a.UserId,
                    a.User.FirstName + " " + a.User.LastName,
                    a.User.AvatarUrl)).ToList(),
                t.Labels.Select(l => new TaskLabelDto(l.Id, l.Name, l.Color)).ToList(),
                t.ChecklistItems.OrderBy(c => c.Order).Select(c => new TaskChecklistItemDto(c.Id, c.Text, c.IsDone, c.Order)).ToList(),
                t.Comments.Where(c => c.ParentCommentId == null).OrderByDescending(c => c.CreatedAt).Select(c => new TaskCommentDto(
                    c.Id, c.AuthorId,
                    c.Author.FirstName + " " + c.Author.LastName,
                    c.Author.AvatarUrl,
                    c.Body, c.ParentCommentId,
                    c.CreatedAt, c.UpdatedAt,
                    c.Replies.Select(r => new TaskCommentDto(
                        r.Id, r.AuthorId,
                        r.Author.FirstName + " " + r.Author.LastName,
                        r.Author.AvatarUrl,
                        r.Body, r.ParentCommentId,
                        r.CreatedAt, r.UpdatedAt,
                        new List<TaskCommentDto>())).ToList())).ToList(),
                t.Attachments.Select(a => new TaskAttachmentDto(
                    a.Id, a.FileName, a.FilePath,
                    a.FileSizeBytes, a.ContentType,
                    a.UploadedBy.FirstName + " " + a.UploadedBy.LastName,
                    a.UploadedAt)).ToList(),
                t.Activities.OrderByDescending(a => a.CreatedAt).Take(50).Select(a => new TaskActivityDto(
                    a.Id, a.UserId,
                    a.User.FirstName + " " + a.User.LastName,
                    a.Action, a.OldValue, a.NewValue,
                    a.CreatedAt)).ToList(),
                t.Subtasks.Select(s => new TaskSubtaskDto(
                    s.Id, s.Title, s.Status, s.Priority, s.DueDate)).ToList(),
                t.CreatedAt, t.UpdatedAt))
            .FirstOrDefaultAsync();
    }

    public async Task<Guid> CreateAsync(string userId, bool isAdmin, CreateTaskRequest request)
    {
        var project = await _db.Projects
            .Include(p => p.Members)
            .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

        if (project is null)
            throw new ArgumentException("پروژه انتخاب‌شده وجود ندارد");

        if (!isAdmin && !project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        var task = new TaskItem
        {
            Title = request.Title.Trim(),
            Description = request.Description?.Trim(),
            ProjectId = request.ProjectId,
            BoardColumnId = request.BoardColumnId,
            Status = request.Status,
            Priority = request.Priority,
            ReporterId = userId,
            StartDate = request.StartDate,
            DueDate = request.DueDate,
            ReminderAt = request.ReminderAt,
            EstimatedMinutes = request.EstimatedMinutes,
            ParentTaskId = request.ParentTaskId,
            Order = await _db.Tasks.Where(t => t.ProjectId == request.ProjectId && t.BoardColumnId == request.BoardColumnId).CountAsync(),
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        foreach (var assigneeId in request.AssigneeIds.Distinct())
        {
            if (await _userManager.FindByIdAsync(assigneeId) is not null)
                task.Assignees.Add(new TaskAssignee { UserId = assigneeId });
        }

        foreach (var label in request.Labels)
            task.Labels.Add(new TaskLabel { Name = label.Name.Trim(), Color = label.Color });

        int order = 0;
        foreach (var item in request.ChecklistItems)
            task.ChecklistItems.Add(new TaskChecklistItem { Text = item.Text.Trim(), Order = order++ });

        _db.Tasks.Add(task);
        await _db.SaveChangesAsync();

        await _activityService.LogAsync(task.Id, userId, Enums.TaskActivityType.Created, null, task.Title);

        return task.Id;
    }

    public async Task UpdateAsync(Guid id, string userId, bool isAdmin, UpdateTaskRequest request)
    {
        var task = await _db.Tasks
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .Include(t => t.Assignees)
            .Include(t => t.Labels)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (task is null) throw new KeyNotFoundException("وظیفه یافت نشد");
        if (!isAdmin && !task.Project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        if (task.Title != request.Title.Trim())
        {
            await _activityService.LogAsync(id, userId, Enums.TaskActivityType.TitleChanged, task.Title, request.Title.Trim());
            task.Title = request.Title.Trim();
        }

        if (task.Status != request.Status)
        {
            await _activityService.LogAsync(id, userId, Enums.TaskActivityType.StatusChanged, task.Status.ToString(), request.Status.ToString());
            task.Status = request.Status;
        }

        if (task.Priority != request.Priority)
        {
            await _activityService.LogAsync(id, userId, Enums.TaskActivityType.PriorityChanged, task.Priority.ToString(), request.Priority.ToString());
            task.Priority = request.Priority;
        }

        if (task.DueDate != request.DueDate)
        {
            await _activityService.LogAsync(id, userId, Enums.TaskActivityType.DeadlineChanged, task.DueDate?.ToString("o"), request.DueDate?.ToString("o"));
            task.DueDate = request.DueDate;
        }

        task.Description = request.Description?.Trim();
        task.BoardColumnId = request.BoardColumnId;
        task.StartDate = request.StartDate;
        task.ReminderAt = request.ReminderAt;
        task.EstimatedMinutes = request.EstimatedMinutes;
        task.ActualMinutes = request.ActualMinutes;
        task.ParentTaskId = request.ParentTaskId;
        task.UpdatedAt = DateTime.UtcNow;

        var currentAssigneeIds = task.Assignees.Select(a => a.UserId).ToHashSet();
        var newAssigneeIds = request.AssigneeIds.Distinct().ToHashSet();

        foreach (var removed in currentAssigneeIds.Except(newAssigneeIds))
        {
            var a = task.Assignees.First(x => x.UserId == removed);
            _db.TaskAssignees.Remove(a);
            await _activityService.LogAsync(id, userId, Enums.TaskActivityType.AssigneeRemoved, removed);
        }

        foreach (var added in newAssigneeIds.Except(currentAssigneeIds))
        {
            if (await _userManager.FindByIdAsync(added) is not null)
            {
                task.Assignees.Add(new TaskAssignee { UserId = added });
                await _activityService.LogAsync(id, userId, Enums.TaskActivityType.AssigneeAdded, null, added);
            }
        }

        _db.TaskLabels.RemoveRange(task.Labels);
        foreach (var label in request.Labels)
            task.Labels.Add(new TaskLabel { Name = label.Name.Trim(), Color = label.Color });

        await _db.SaveChangesAsync();
    }

    public async Task ChangeStatusAsync(Guid id, string userId, bool isAdmin, ChangeTaskStatusRequest request)
    {
        var task = await _db.Tasks
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (task is null) throw new KeyNotFoundException("وظیفه یافت نشد");
        if (!isAdmin && !task.Project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        if (task.Status != request.Status)
        {
            await _activityService.LogAsync(id, userId, Enums.TaskActivityType.StatusChanged, task.Status.ToString(), request.Status.ToString());
            task.Status = request.Status;
        }

        task.BoardColumnId = request.BoardColumnId;
        task.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }
    public async Task<TaskListPagedDto> SearchAsync(string userId, bool isAdmin, TaskFilterRequest filter)
    {
        var query = _db.Tasks.AsQueryable();

        if (!isAdmin)
            query = query.Where(t => t.Project.Members.Any(m => m.UserId == userId));

        if (filter.ProjectId.HasValue)
            query = query.Where(t => t.ProjectId == filter.ProjectId.Value);

        if (filter.ProjectIds is { Count: > 0 })
            query = query.Where(t => filter.ProjectIds.Contains(t.ProjectId));

        if (filter.Status.HasValue)
            query = query.Where(t => t.Status == filter.Status.Value);

        if (filter.Statuses is { Count: > 0 })
            query = query.Where(t => filter.Statuses.Contains(t.Status));

        if (filter.Priority.HasValue)
            query = query.Where(t => t.Priority == filter.Priority.Value);

        if (filter.Priorities is { Count: > 0 })
            query = query.Where(t => filter.Priorities.Contains(t.Priority));

        if (!string.IsNullOrWhiteSpace(filter.AssigneeId))
            query = query.Where(t => t.Assignees.Any(a => a.UserId == filter.AssigneeId));

        if (filter.AssigneeIds is { Count: > 0 })
            query = query.Where(t => t.Assignees.Any(a => filter.AssigneeIds.Contains(a.UserId)));

        if (!string.IsNullOrWhiteSpace(filter.ReporterId))
            query = query.Where(t => t.ReporterId == filter.ReporterId);

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var s = filter.Search.Trim().ToLower();
            query = query.Where(t => t.Title.ToLower().Contains(s) ||
                (t.Description != null && t.Description.ToLower().Contains(s)));
        }

        if (filter.Labels is { Count: > 0 })
            query = query.Where(t => t.Labels.Any(l => filter.Labels.Contains(l.Name)));

        if (filter.DueDateFrom.HasValue)
            query = query.Where(t => t.DueDate != null && t.DueDate >= filter.DueDateFrom.Value);

        if (filter.DueDateTo.HasValue)
            query = query.Where(t => t.DueDate != null && t.DueDate <= filter.DueDateTo.Value);

        if (filter.StartDateFrom.HasValue)
            query = query.Where(t => t.StartDate != null && t.StartDate >= filter.StartDateFrom.Value);

        if (filter.StartDateTo.HasValue)
            query = query.Where(t => t.StartDate != null && t.StartDate <= filter.StartDateTo.Value);

        var now = DateTime.UtcNow;

        if (filter.OverdueOnly == true)
            query = query.Where(t => t.DueDate != null && t.DueDate < now
                && t.Status != Enums.TaskStatus.Done && t.Status != Enums.TaskStatus.Cancelled);

        if (filter.UpcomingOnly == true)
            query = query.Where(t => t.DueDate != null && t.DueDate >= now && t.DueDate < now.AddDays(7)
                && t.Status != Enums.TaskStatus.Done && t.Status != Enums.TaskStatus.Cancelled);

        if (filter.CompletedOnly == true)
            query = query.Where(t => t.Status == Enums.TaskStatus.Done);

        if (filter.UnassignedOnly == true)
            query = query.Where(t => !t.Assignees.Any());

        if (filter.CreatedByMe == true)
            query = query.Where(t => t.ReporterId == userId);

        if (filter.AssignedToMe == true)
            query = query.Where(t => t.Assignees.Any(a => a.UserId == userId));

        if (filter.ParentTaskId.HasValue)
            query = query.Where(t => t.ParentTaskId == filter.ParentTaskId.Value);

        if (filter.RootTasksOnly == true)
            query = query.Where(t => t.ParentTaskId == null);

        var total = await query.CountAsync();

        var page = filter.Page < 1 ? 1 : filter.Page;
        var pageSize = filter.PageSize < 1 || filter.PageSize > 200 ? 50 : filter.PageSize;

        query = filter.SortBy switch
        {
            TaskSortBy.UpdatedAtAsc => query.OrderBy(t => t.UpdatedAt),
            TaskSortBy.CreatedAtDesc => query.OrderByDescending(t => t.CreatedAt),
            TaskSortBy.CreatedAtAsc => query.OrderBy(t => t.CreatedAt),
            TaskSortBy.DueDateAsc => query.OrderBy(t => t.DueDate ?? DateTime.MaxValue),
            TaskSortBy.DueDateDesc => query.OrderByDescending(t => t.DueDate ?? DateTime.MinValue),
            TaskSortBy.PriorityDesc => query.OrderByDescending(t => t.Priority),
            TaskSortBy.PriorityAsc => query.OrderBy(t => t.Priority),
            TaskSortBy.TitleAsc => query.OrderBy(t => t.Title),
            TaskSortBy.TitleDesc => query.OrderByDescending(t => t.Title),
            _ => query.OrderByDescending(t => t.UpdatedAt)
        };

        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(t => new TaskListItemDto(
                t.Id, t.Title, t.Description,
                t.ProjectId, t.Project.Name,
                t.Status, t.Priority,
                t.StartDate, t.DueDate,
                t.Assignees.Select(a => new TaskAssigneeDto(
                    a.UserId,
                    a.User.FirstName + " " + a.User.LastName,
                    a.User.AvatarUrl)).ToList(),
                t.Labels.Select(l => new TaskLabelDto(l.Id, l.Name, l.Color)).ToList(),
                t.ChecklistItems.Count,
                t.ChecklistItems.Count(c => c.IsDone),
                t.CreatedAt, t.UpdatedAt))
            .ToListAsync();

        return new TaskListPagedDto(items, total, page, pageSize);
    }
    public async Task<TaskListPagedDto> GetMyTasksAsync(string userId, TaskFilterRequest filter)
    {
        var f = filter with { AssignedToMe = true, CreatedByMe = null };
        return await SearchAsync(userId, false, f);
    }

    public async Task<TaskListPagedDto> GetAssignedToMeAsync(string userId, TaskFilterRequest filter)
    {
        var f = filter with { AssignedToMe = true };
        return await SearchAsync(userId, false, f);
    }

    public async Task<TaskListPagedDto> GetCreatedByMeAsync(string userId, TaskFilterRequest filter)
    {
        var f = filter with { CreatedByMe = true };
        return await SearchAsync(userId, false, f);
    }

    public async Task<TaskListPagedDto> GetOverdueAsync(string userId, bool isAdmin, TaskFilterRequest filter)
    {
        var f = filter with { OverdueOnly = true };
        return await SearchAsync(userId, isAdmin, f);
    }

    public async Task<TaskListPagedDto> GetUpcomingAsync(string userId, bool isAdmin, TaskFilterRequest filter)
    {
        var f = filter with { UpcomingOnly = true };
        return await SearchAsync(userId, isAdmin, f);
    }
    public async Task ReorderAsync(Guid id, string userId, bool isAdmin, ReorderTaskRequest request)
    {
        var task = await _db.Tasks
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (task is null) throw new KeyNotFoundException("وظیفه یافت نشد");
        if (!isAdmin && !task.Project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        // جابجایی ترتیب: task رو به Order جدید ببر و بقیه رو شیفت بده
        if (task.BoardColumnId is null)
        {
            task.Order = request.NewOrder;
            task.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
            return;
        }

        var siblings = await _db.Tasks
            .Where(t => t.BoardColumnId == task.BoardColumnId && t.Id != task.Id)
            .OrderBy(t => t.Order)
            .ToListAsync();

        var reordered = new List<TaskItem>();
        var targetIndex = Math.Clamp(request.NewOrder, 0, siblings.Count);
        reordered.AddRange(siblings.Take(targetIndex));
        reordered.Add(task);
        reordered.AddRange(siblings.Skip(targetIndex));

        for (int i = 0; i < reordered.Count; i++)
            reordered[i].Order = i;

        task.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid id, string userId, bool isAdmin)
    {
        var task = await _db.Tasks
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (task is null) throw new KeyNotFoundException("وظیفه یافت نشد");

        if (!isAdmin && !task.Project.Members.Any(m => m.UserId == userId && m.Role == Enums.ProjectRole.Manager))
            throw new UnauthorizedAccessException("فقط مدیر پروژه می‌تواند وظیفه را حذف کند");

        task.IsDeleted = true;
        task.DeletedAt = DateTime.UtcNow;
        task.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }
}



