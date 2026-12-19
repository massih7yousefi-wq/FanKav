using FanKav.Application.DTOs.TimeEntries;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class TimeEntryService : ITimeEntryService
{
    private readonly ApplicationDbContext _db;

    public TimeEntryService(ApplicationDbContext db)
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

    public async Task<TimeSummaryDto> GetSummaryAsync(Guid taskId, string userId, bool isAdmin)
    {
        var task = await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var entries = await _db.TimeEntries
            .Where(e => e.TaskId == taskId)
            .OrderByDescending(e => e.LoggedAt)
            .Select(e => new TimeEntryDto(
                e.Id, e.TaskId, e.UserId,
                e.User.FirstName + " " + e.User.LastName,
                e.Minutes, e.Description, e.LoggedAt))
            .ToListAsync();

        var totalActual = entries.Sum(e => e.Minutes);
        var totalEstimated = task.EstimatedMinutes ?? 0;
        var remaining = totalEstimated - totalActual;
        var percent = totalEstimated > 0 ? (double)totalActual / totalEstimated * 100 : 0;

        return new TimeSummaryDto(
            totalEstimated, totalActual, remaining,
            Math.Round(percent, 1), entries);
    }

    public async Task<TimeEntryDto> AddAsync(Guid taskId, string userId, bool isAdmin, CreateTimeEntryRequest request)
    {
        var task = await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        if (request.Minutes <= 0)
            throw new ArgumentException("زمان باید بیشتر از صفر باشد");

        var entry = new TimeEntry
        {
            TaskId = taskId,
            UserId = userId,
            Minutes = request.Minutes,
            Description = request.Description
        };

        _db.TimeEntries.Add(entry);

        // به‌روزرسانی ActualMinutes تسک
        task.ActualMinutes = (task.ActualMinutes ?? 0) + request.Minutes;
        task.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        var user = await _db.Users.FindAsync(userId);

        return new TimeEntryDto(
            entry.Id, entry.TaskId, userId,
            (user?.FirstName ?? "") + " " + (user?.LastName ?? ""),
            entry.Minutes, entry.Description, entry.LoggedAt);
    }

    public async Task UpdateAsync(Guid taskId, Guid entryId, string userId, bool isAdmin, UpdateTimeEntryRequest request)
    {
        var task = await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var entry = await _db.TimeEntries
            .FirstOrDefaultAsync(e => e.Id == entryId && e.TaskId == taskId);

        if (entry is null) throw new KeyNotFoundException("رکورد زمان یافت نشد");

        if (!isAdmin && entry.UserId != userId)
            throw new UnauthorizedAccessException("فقط ثبت‌کننده می‌تواند رکورد را ویرایش کند");

        if (request.Minutes <= 0)
            throw new ArgumentException("زمان باید بیشتر از صفر باشد");

        // به‌روزرسانی ActualMinutes تسک
        var diff = request.Minutes - entry.Minutes;
        task.ActualMinutes = (task.ActualMinutes ?? 0) + diff;
        task.UpdatedAt = DateTime.UtcNow;

        entry.Minutes = request.Minutes;
        entry.Description = request.Description;

        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid taskId, Guid entryId, string userId, bool isAdmin)
    {
        var task = await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var entry = await _db.TimeEntries
            .FirstOrDefaultAsync(e => e.Id == entryId && e.TaskId == taskId);

        if (entry is null) throw new KeyNotFoundException("رکورد زمان یافت نشد");

        if (!isAdmin && entry.UserId != userId)
            throw new UnauthorizedAccessException("فقط ثبت‌کننده می‌تواند رکورد را حذف کند");

        // کم کردن از ActualMinutes تسک
        task.ActualMinutes = Math.Max(0, (task.ActualMinutes ?? 0) - entry.Minutes);
        task.UpdatedAt = DateTime.UtcNow;

        _db.TimeEntries.Remove(entry);
        await _db.SaveChangesAsync();
    }
}
