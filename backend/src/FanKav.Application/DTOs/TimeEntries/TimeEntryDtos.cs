namespace FanKav.Application.DTOs.TimeEntries;

public record TimeEntryDto(
    Guid Id,
    Guid TaskId,
    string UserId,
    string UserFullName,
    int Minutes,
    string? Description,
    DateTime LoggedAt);

public record CreateTimeEntryRequest(
    int Minutes,
    string? Description);

public record UpdateTimeEntryRequest(
    int Minutes,
    string? Description);

public record TimeSummaryDto(
    int TotalEstimatedMinutes,
    int TotalActualMinutes,
    int RemainingMinutes,
    double PercentComplete,
    List<TimeEntryDto> Entries);
