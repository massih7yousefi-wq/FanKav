using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Tasks;

namespace FanKav.Application.DTOs.Calendar;

public enum CalendarView { Daily = 0, Weekly = 1, Monthly = 2 }

public record CalendarEventDto(
    Guid TaskId,
    string Title,
    Enums.TaskStatus Status,
    Enums.TaskPriority Priority,
    DateTime? StartDate,
    DateTime? DueDate,
    Guid ProjectId,
    string ProjectName,
    List<TaskAssigneeDto> Assignees,
    bool IsOverdue);

public record CalendarDayDto(
    DateTime Date,
    List<CalendarEventDto> Events);

public record CalendarResponseDto(
    CalendarView View,
    DateTime From,
    DateTime To,
    List<CalendarDayDto> Days);
