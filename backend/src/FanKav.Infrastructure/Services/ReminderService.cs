using FanKav.Application.DTOs.Reminders;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class ReminderService : IReminderService
{
    private readonly ApplicationDbContext _db;

    public ReminderService(ApplicationDbContext db)
    {
        _db = db;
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

    private static ReminderDto ToDto(TaskReminder r) =>
        new(r.Id, r.TaskId, r.Task.Title, r.UserId,
            r.User.FirstName + " " + r.User.LastName,
            r.RemindAt, r.Message, r.IsSent, r.SentAt, r.CreatedAt);

    public async Task<List<ReminderDto>> ListForTaskAsync(Guid taskId, string userId, bool isAdmin)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        return await _db.TaskReminders
            .Where(r => r.TaskId == taskId)
            .OrderBy(r => r.RemindAt)
            .Select(r => new ReminderDto(
                r.Id, r.TaskId, r.Task.Title, r.UserId,
                r.User.FirstName + " " + r.User.LastName,
                r.RemindAt, r.Message, r.IsSent, r.SentAt, r.CreatedAt))
            .ToListAsync();
    }

    public async Task<List<ReminderDto>> ListMyRemindersAsync(string userId, bool onlyPending = true)
    {
        var query = _db.TaskReminders.Where(r => r.UserId == userId);

        if (onlyPending)
            query = query.Where(r => !r.IsSent && r.RemindAt >= DateTime.UtcNow);

        return await query
            .OrderBy(r => r.RemindAt)
            .Select(r => new ReminderDto(
                r.Id, r.TaskId, r.Task.Title, r.UserId,
                r.User.FirstName + " " + r.User.LastName,
                r.RemindAt, r.Message, r.IsSent, r.SentAt, r.CreatedAt))
            .ToListAsync();
    }

    public async Task<ReminderDto> CreateAsync(Guid taskId, string userId, bool isAdmin, CreateReminderRequest request)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        if (request.RemindAt <= DateTime.UtcNow)
            throw new ArgumentException("زمان یادآور باید در آینده باشد");

        var reminder = new TaskReminder
        {
            TaskId = taskId,
            UserId = userId,
            RemindAt = request.RemindAt,
            Message = request.Message
        };

        _db.TaskReminders.Add(reminder);
        await _db.SaveChangesAsync();

        var user = await _db.Users.FindAsync(userId);

        return new ReminderDto(
            reminder.Id, reminder.TaskId, (await _db.Tasks.FindAsync(taskId))!.Title,
            userId,
            (user?.FirstName ?? "") + " " + (user?.LastName ?? ""),
            reminder.RemindAt, reminder.Message, reminder.IsSent, reminder.SentAt, reminder.CreatedAt);
    }

    public async Task UpdateAsync(Guid taskId, Guid reminderId, string userId, bool isAdmin, UpdateReminderRequest request)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var reminder = await _db.TaskReminders
            .FirstOrDefaultAsync(r => r.Id == reminderId && r.TaskId == taskId);

        if (reminder is null) throw new KeyNotFoundException("یادآور یافت نشد");

        if (!isAdmin && reminder.UserId != userId)
            throw new UnauthorizedAccessException("فقط سازنده می‌تواند یادآور را ویرایش کند");

        if (reminder.IsSent)
            throw new InvalidOperationException("یادآور ارسال شده قابل ویرایش نیست");

        reminder.RemindAt = request.RemindAt;
        reminder.Message = request.Message;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid taskId, Guid reminderId, string userId, bool isAdmin)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var reminder = await _db.TaskReminders
            .FirstOrDefaultAsync(r => r.Id == reminderId && r.TaskId == taskId);

        if (reminder is null) throw new KeyNotFoundException("یادآور یافت نشد");

        if (!isAdmin && reminder.UserId != userId)
            throw new UnauthorizedAccessException("فقط سازنده می‌تواند یادآور را حذف کند");

        _db.TaskReminders.Remove(reminder);
        await _db.SaveChangesAsync();
    }
}
