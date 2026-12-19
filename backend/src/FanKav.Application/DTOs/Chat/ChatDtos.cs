namespace FanKav.Application.DTOs.Chat;

public record ChatUserDto(
    string UserId,
    string FullName,
    string? AvatarUrl);

public record ChatConversationDto(
    Guid Id,
    string? Title,
    bool IsGroup,
    DateTime LastMessageAt,
    string? LastMessagePreview,
    List<ChatUserDto> Participants,
    int UnreadCount);

public record ChatMessageDto(
    Guid Id,
    Guid ConversationId,
    string SenderId,
    string SenderName,
    string? SenderAvatar,
    string? Body,
    string? AttachmentUrl,
    string? AttachmentType,
    string? AttachmentFileName,
    long? AttachmentSizeBytes,
    Guid? ParentMessageId,
    DateTime CreatedAt);

public record CreateConversationRequest(
    string? Title,
    bool IsGroup,
    List<string> ParticipantUserIds);

public record SendMessageRequest(
    string? Body,
    Guid? ParentMessageId);

public record CreateGroupRequest(
    string Title,
    List<string> ParticipantUserIds);
