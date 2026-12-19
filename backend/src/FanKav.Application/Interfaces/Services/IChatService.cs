using FanKav.Application.DTOs.Chat;

namespace FanKav.Application.Interfaces.Services;

public interface IChatService
{
    Task<List<ChatConversationDto>> GetMyConversationsAsync(string userId);
    Task<ChatConversationDto> GetConversationAsync(Guid conversationId, string userId);
    Task<ChatConversationDto> CreatePrivateAsync(string userId, string otherUserId);
    Task<ChatConversationDto> CreateGroupAsync(string userId, string title, List<string> participantIds);
    Task<List<ChatMessageDto>> GetMessagesAsync(Guid conversationId, string userId, int take = 100);
    Task<ChatMessageDto> SendMessageAsync(Guid conversationId, string userId, SendMessageRequest request);
    Task<ChatMessageDto> SendMediaAsync(Guid conversationId, string userId, string? body, string attachmentUrl, string attachmentType, string? fileName, long? size);
    Task DeleteMessageAsync(Guid conversationId, Guid messageId, string userId, bool isAdmin);
    Task MarkAsReadAsync(Guid conversationId, string userId);
}
