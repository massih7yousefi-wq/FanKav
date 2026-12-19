using FanKav.Domain.Entities;

namespace FanKav.Application.DTOs.Recurrences;

public record RecurrenceDto(
    Guid Id,
    Guid ParentTaskId,
    RecurrencePattern Pattern,
    int Interval,
    DayOfWeek? DaysOfWeek,
    int? DayOfMonth,
    DateTime? EndDate,
    int? MaxOccurrences,
    int OccurrenceCount,
    DateTime? LastRunAt,
    DateTime? NextRunAt,
    bool IsActive,
    DateTime CreatedAt);

public record CreateRecurrenceRequest(
    RecurrencePattern Pattern,
    int Interval,
    DayOfWeek? DaysOfWeek,
    int? DayOfMonth,
    DateTime? EndDate,
    int? MaxOccurrences);

public record UpdateRecurrenceRequest(
    bool IsActive);
