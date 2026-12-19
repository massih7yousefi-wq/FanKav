using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Calendar;

namespace FanKav.Application.Interfaces.Services;

public interface ICalendarService
{
    Task<CalendarResponseDto> GetAsync(
        string userId, bool isAdmin,
        CalendarView view, DateTime anchor,
        Guid? projectId, string? assigneeId,
        List<Enums.TaskStatus>? statuses);
}
