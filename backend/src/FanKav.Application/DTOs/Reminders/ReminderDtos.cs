namespace FanKav.Application.DTOs.Reminders;

public record ReminderDto(
    Guid Id,
    Guid TaskId,
    string TaskTitle,
    string UserId,
    string UserFullName,
    DateTime RemindAt,
    string? Message,
    bool IsSent,
    DateTime? SentAt,
    DateTime CreatedAt);

public record CreateReminderRequest(
    DateTime RemindAt,
    string? Message);

public record UpdateReminderRequest(
    DateTime RemindAt,
    string? Message);
