using FanKav.Application.DTOs.Timers;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class TimerService : ITimerService
{
    private readonly ApplicationDbContext _db;

    public TimerService(ApplicationDbContext db)
    {
        _db = db;
    }

    private static ActiveTimerDto ToDto(ActiveTimer t) =>
        new(t.Id, t.TaskId, t.Task.Title, t.UserId, t.StartedAt,
            (int)(DateTime.UtcNow - t.StartedAt).TotalSeconds, t.Description);

    public async Task<ActiveTimerDto?> GetActiveAsync(string userId)
    {
        var timer = await _db.ActiveTimers
            .Include(t => t.Task)
            .FirstOrDefaultAsync(t => t.UserId == userId);

        return timer is null ? null : ToDto(timer);
    }

    public async Task<ActiveTimerDto> StartAsync(string userId, bool isAdmin, StartTimerRequest request)
    {
        // اگه تایمر فعال داره، خطا
        var existing = await _db.ActiveTimers.FirstOrDefaultAsync(t => t.UserId == userId);
        if (existing is not null)
            throw new InvalidOperationException("شما یک تایمر فعال دارید. ابتدا آن را متوقف کنید");

        var task = await _db.Tasks
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(t => t.Id == request.TaskId);

        if (task is null) throw new KeyNotFoundException("وظیفه یافت نشد");
        if (!isAdmin && !task.Project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        var timer = new ActiveTimer
        {
            TaskId = request.TaskId,
            UserId = userId,
            Description = request.Description
        };

        _db.ActiveTimers.Add(timer);
        await _db.SaveChangesAsync();

        timer.Task = task;
        return ToDto(timer);
    }

    public async Task<ActiveTimerDto> StopAsync(string userId, bool isAdmin, StopTimerRequest request)
    {
        var timer = await _db.ActiveTimers
            .Include(t => t.Task)
            .FirstOrDefaultAsync(t => t.UserId == userId);

        if (timer is null) throw new KeyNotFoundException("تایمر فعالی وجود ندارد");

        var elapsed = DateTime.UtcNow - timer.StartedAt;
        var minutes = (int)Math.Round(elapsed.TotalMinutes);

        // حداقل ۱ دقیقه
        if (minutes < 1) minutes = 1;

        // ثبت TimeEntry
        var task = await _db.Tasks.FirstOrDefaultAsync(t => t.Id == timer.TaskId);
        if (task is null) throw new KeyNotFoundException("وظیفه یافت نشد");

        var entry = new TimeEntry
        {
            TaskId = timer.TaskId,
            UserId = userId,
            Minutes = minutes,
            Description = request.Description ?? timer.Description
        };
        _db.TimeEntries.Add(entry);

        task.ActualMinutes = (task.ActualMinutes ?? 0) + minutes;
        task.UpdatedAt = DateTime.UtcNow;

        var dto = ToDto(timer);

        _db.ActiveTimers.Remove(timer);
        await _db.SaveChangesAsync();

        return dto;
    }

    public async Task<ActiveTimerDto> CancelAsync(string userId)
    {
        var timer = await _db.ActiveTimers
            .Include(t => t.Task)
            .FirstOrDefaultAsync(t => t.UserId == userId);

        if (timer is null) throw new KeyNotFoundException("تایمر فعالی وجود ندارد");

        var dto = ToDto(timer);
        _db.ActiveTimers.Remove(timer);
        await _db.SaveChangesAsync();

        return dto;
    }
}
