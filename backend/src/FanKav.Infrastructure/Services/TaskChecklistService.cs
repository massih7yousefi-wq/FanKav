using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class TaskChecklistService : ITaskChecklistService
{
    private readonly ApplicationDbContext _db;
    private readonly ITaskActivityService _activityService;

    public TaskChecklistService(ApplicationDbContext db, ITaskActivityService activityService)
    {
        _db = db;
        _activityService = activityService;
    }

    private async Task<TaskItem> GetTaskOrThrowAsync(Guid taskId, string userId, bool isAdmin)
    {
        var task = await _db.Tasks
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(t => t.Id == taskId);

        if (task is null) throw new KeyNotFoundException("وظیفه یافت نشد");
        if (!isAdmin && !task.Project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        return task;
    }

    public async Task<TaskChecklistItemDto> AddAsync(Guid taskId, string userId, bool isAdmin, AddChecklistItemRequest request)
    {
        var task = await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var maxOrder = await _db.TaskChecklistItems
            .Where(c => c.TaskId == taskId)
            .MaxAsync(c => (int?)c.Order) ?? -1;

        var item = new TaskChecklistItem
        {
            TaskId = taskId,
            Text = request.Text.Trim(),
            Order = maxOrder + 1
        };
        _db.TaskChecklistItems.Add(item);
        task.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        await _activityService.LogAsync(taskId, userId, Enums.TaskActivityType.ChecklistItemAdded, null, item.Text);

        return new TaskChecklistItemDto(item.Id, item.Text, item.IsDone, item.Order);
    }

    public async Task ToggleAsync(Guid taskId, Guid itemId, string userId, bool isAdmin, ToggleChecklistItemRequest request)
    {
        var task = await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var item = await _db.TaskChecklistItems.FirstOrDefaultAsync(c => c.Id == itemId && c.TaskId == taskId);
        if (item is null) throw new KeyNotFoundException("آیتم چک‌لیست یافت نشد");

        var oldState = item.IsDone;
        item.IsDone = request.IsDone;
        task.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        await _activityService.LogAsync(taskId, userId, Enums.TaskActivityType.ChecklistItemToggled, oldState.ToString(), request.IsDone.ToString());
    }

    public async Task DeleteAsync(Guid taskId, Guid itemId, string userId, bool isAdmin)
    {
        var task = await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var item = await _db.TaskChecklistItems.FirstOrDefaultAsync(c => c.Id == itemId && c.TaskId == taskId);
        if (item is null) throw new KeyNotFoundException("آیتم چک‌لیست یافت نشد");

        _db.TaskChecklistItems.Remove(item);
        task.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        await _activityService.LogAsync(taskId, userId, Enums.TaskActivityType.ChecklistItemDeleted, item.Text);
    }

    public async Task<List<TaskChecklistItemDto>> GetForTaskAsync(Guid taskId, string userId, bool isAdmin)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        return await _db.TaskChecklistItems
            .Where(c => c.TaskId == taskId)
            .OrderBy(c => c.Order)
            .Select(c => new TaskChecklistItemDto(c.Id, c.Text, c.IsDone, c.Order))
            .ToListAsync();
    }
}
