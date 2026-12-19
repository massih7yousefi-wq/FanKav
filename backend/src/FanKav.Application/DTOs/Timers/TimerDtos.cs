namespace FanKav.Application.DTOs.Timers;

public record ActiveTimerDto(
    Guid Id,
    Guid TaskId,
    string TaskTitle,
    string UserId,
    DateTime StartedAt,
    int ElapsedSeconds,
    string? Description);

public record StartTimerRequest(
    Guid TaskId,
    string? Description);

public record StopTimerRequest(
    string? Description); // برای TimeEntry description
