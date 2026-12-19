using FanKav.Application.DTOs.Recurrences;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class RecurrenceService : IRecurrenceService
{
    private readonly ApplicationDbContext _db;

    public RecurrenceService(ApplicationDbContext db)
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

    private static RecurrenceDto ToDto(TaskRecurrence r) =>
        new(r.Id, r.ParentTaskId, r.Pattern, r.Interval, r.DaysOfWeek, r.DayOfMonth,
            r.EndDate, r.MaxOccurrences, r.OccurrenceCount, r.LastRunAt, r.NextRunAt,
            r.IsActive, r.CreatedAt);

    private static DateTime? CalculateNextRun(RecurrencePattern pattern, int interval, DateTime? from)
    {
        var baseDate = from ?? DateTime.UtcNow;
        return pattern switch
        {
            RecurrencePattern.Daily => baseDate.AddDays(interval),
            RecurrencePattern.Weekly => baseDate.AddDays(7 * interval),
            RecurrencePattern.Monthly => baseDate.AddMonths(interval),
            RecurrencePattern.Yearly => baseDate.AddYears(interval),
            _ => null
        };
    }

    public async Task<RecurrenceDto?> GetForTaskAsync(Guid taskId, string userId, bool isAdmin)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var rec = await _db.TaskRecurrences.FirstOrDefaultAsync(r => r.ParentTaskId == taskId);
        return rec is null ? null : ToDto(rec);
    }

    public async Task<RecurrenceDto> CreateAsync(Guid taskId, string userId, bool isAdmin, CreateRecurrenceRequest request)
    {
        var task = await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        if (await _db.TaskRecurrences.AnyAsync(r => r.ParentTaskId == taskId))
            throw new InvalidOperationException("این وظیفه از قبل الگوی تکرار دارد");

        var baseDate = task.StartDate ?? DateTime.UtcNow;

        var recurrence = new TaskRecurrence
        {
            ParentTaskId = taskId,
            Pattern = request.Pattern,
            Interval = request.Interval,
            DaysOfWeek = request.DaysOfWeek,
            DayOfMonth = request.DayOfMonth,
            EndDate = request.EndDate,
            MaxOccurrences = request.MaxOccurrences,
            OccurrenceCount = 0,
            NextRunAt = CalculateNextRun(request.Pattern, request.Interval, baseDate),
            IsActive = true
        };

        _db.TaskRecurrences.Add(recurrence);
        await _db.SaveChangesAsync();

        return ToDto(recurrence);
    }

    public async Task UpdateAsync(Guid taskId, string userId, bool isAdmin, UpdateRecurrenceRequest request)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var rec = await _db.TaskRecurrences.FirstOrDefaultAsync(r => r.ParentTaskId == taskId);
        if (rec is null) throw new KeyNotFoundException("الگوی تکرار یافت نشد");

        rec.IsActive = request.IsActive;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid taskId, string userId, bool isAdmin)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var rec = await _db.TaskRecurrences.FirstOrDefaultAsync(r => r.ParentTaskId == taskId);
        if (rec is null) throw new KeyNotFoundException("الگوی تکرار یافت نشد");

        _db.TaskRecurrences.Remove(rec);
        await _db.SaveChangesAsync();
    }
}
