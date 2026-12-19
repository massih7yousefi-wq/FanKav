namespace FanKav.Application.DTOs.Mentions;

public record MentionDto(
    Guid Id,
    Guid TaskId,
    string TaskTitle,
    Guid? CommentId,
    string MentionedUserId,
    string MentionedUserFullName,
    string MentionedByUserId,
    string MentionedByUserFullName,
    DateTime CreatedAt);
