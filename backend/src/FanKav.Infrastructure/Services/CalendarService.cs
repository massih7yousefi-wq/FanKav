using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Calendar;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class CalendarService : ICalendarService
{
    private readonly ApplicationDbContext _db;

    public CalendarService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<CalendarResponseDto> GetAsync(
        string userId, bool isAdmin,
        CalendarView view, DateTime anchor,
        Guid? projectId, string? assigneeId,
        List<Enums.TaskStatus>? statuses)
    {
        var (from, to) = CalculateRange(view, anchor);
        from = DateTime.SpecifyKind(from, DateTimeKind.Utc);
        to = DateTime.SpecifyKind(to, DateTimeKind.Utc);

        var query = _db.Tasks.AsQueryable();

        if (!isAdmin)
            query = query.Where(t => t.Project.Members.Any(m => m.UserId == userId));

        if (projectId.HasValue)
            query = query.Where(t => t.ProjectId == projectId.Value);

        if (!string.IsNullOrWhiteSpace(assigneeId))
            query = query.Where(t => t.Assignees.Any(a => a.UserId == assigneeId));

        if (statuses is { Count: > 0 })
            query = query.Where(t => statuses.Contains(t.Status));

        // تسک‌هایی که بازه‌ی [start,due] یا [due,due] با بازه تقویم تلاقی دارن
        query = query.Where(t =>
            (t.StartDate != null && t.DueDate != null && t.StartDate <= to && t.DueDate >= from) ||
            (t.StartDate == null && t.DueDate != null && t.DueDate >= from && t.DueDate <= to) ||
            (t.StartDate != null && t.DueDate == null && t.StartDate >= from && t.StartDate <= to));

        var tasks = await query
            .Select(t => new
            {
                t.Id, t.Title, t.Status, t.Priority,
                t.StartDate, t.DueDate,
                t.ProjectId, ProjectName = t.Project.Name,
                Assignees = t.Assignees.Select(a => new TaskAssigneeDto(
                    a.UserId,
                    a.User.FirstName + " " + a.User.LastName,
                    a.User.AvatarUrl)).ToList()
            })
            .ToListAsync();

        var now = DateTime.UtcNow;

        // هر تسک رو به روزها نسبت بده
        var days = new List<CalendarDayDto>();
        for (var d = from.Date; d <= to.Date; d = d.AddDays(1))
        {
            var dayStart = d;
            var dayEnd = d.AddDays(1);

            var events = tasks
                .Where(t =>
                {
                    var taskStart = t.StartDate ?? t.DueDate!.Value;
                    var taskEnd = t.DueDate ?? t.StartDate!.Value;
                    return taskStart < dayEnd && taskEnd >= dayStart;
                })
                .Select(t => new CalendarEventDto(
                    t.Id, t.Title, t.Status, t.Priority,
                    t.StartDate, t.DueDate,
                    t.ProjectId, t.ProjectName,
                    t.Assignees,
                    t.DueDate != null && t.DueDate < now
                        && t.Status != Enums.TaskStatus.Done
                        && t.Status != Enums.TaskStatus.Cancelled))
                .ToList();

            days.Add(new CalendarDayDto(d, events));
        }

        return new CalendarResponseDto(view, from, to, days);
    }

    private static (DateTime From, DateTime To) CalculateRange(CalendarView view, DateTime anchor)
    {
        switch (view)
        {
            case CalendarView.Daily:
                return (anchor.Date, anchor.Date.AddDays(1).AddTicks(-1));

            case CalendarView.Weekly:
                // شنبه شروع هفته (ایرانی)
                var daysFromSaturday = ((int)anchor.DayOfWeek + 1) % 7;
                var weekStart = anchor.Date.AddDays(-daysFromSaturday);
                return (weekStart, weekStart.AddDays(7).AddTicks(-1));

            case CalendarView.Monthly:
                // ماه شمسی رو سخت‌تر می‌شه تو بک‌اند حساب کرد — فعلاً میلادی
                var monthStart = new DateTime(anchor.Year, anchor.Month, 1);
                return (monthStart, monthStart.AddMonths(1).AddTicks(-1));

            default:
                return (anchor.Date, anchor.Date.AddDays(1).AddTicks(-1));
        }
    }
}

