using FanKav.Application.DTOs.Chat;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class ChatService : IChatService
{
    private readonly ApplicationDbContext _db;

    public ChatService(ApplicationDbContext db)
    {
        _db = db;
    }

    private async Task EnsureParticipantAsync(Guid conversationId, string userId)
    {
        var isParticipant = await _db.ChatParticipants
            .AnyAsync(p => p.ConversationId == conversationId && p.UserId == userId);
        if (!isParticipant)
            throw new UnauthorizedAccessException("شما عضو این گفتگو نیستید");
    }

    public async Task<List<ChatConversationDto>> GetMyConversationsAsync(string userId)
    {
        var conversations = await _db.ChatParticipants
            .Where(p => p.UserId == userId)
            .Include(p => p.Conversation)
            .Select(p => p.Conversation)
            .ToListAsync();

        var result = new List<ChatConversationDto>();

        foreach (var conv in conversations)
        {
            var participants = await _db.ChatParticipants
                .Where(p => p.ConversationId == conv.Id)
                .Include(p => p.User)
                .Select(p => new ChatUserDto(
                    p.UserId,
                    p.User.FirstName + " " + p.User.LastName,
                    p.User.AvatarUrl))
                .ToListAsync();

            var lastMsg = await _db.ChatMessages
                .Where(m => m.ConversationId == conv.Id && !m.IsDeleted)
                .OrderByDescending(m => m.CreatedAt)
                .FirstOrDefaultAsync();

            var lastRead = await _db.ChatParticipants
                .Where(p => p.ConversationId == conv.Id && p.UserId == userId)
                .Select(p => p.LastReadAt)
                .FirstOrDefaultAsync();

            var unread = await _db.ChatMessages
                .CountAsync(m => m.ConversationId == conv.Id
                    && !m.IsDeleted
                    && m.SenderId != userId
                    && (lastRead == null || m.CreatedAt > lastRead));

            result.Add(new ChatConversationDto(
                conv.Id,
                conv.Title,
                conv.IsGroup,
                conv.LastMessageAt ?? conv.CreatedAt,
                lastMsg?.Body ?? (lastMsg?.AttachmentType == "audio" ? "🎤 پیام صوتی" : lastMsg?.AttachmentType == "image" ? "🖼 تصویر" : "📎 فایل"),
                participants,
                unread));
        }

        return result.OrderByDescending(c => c.LastMessageAt).ToList();
    }

    public async Task<ChatConversationDto> GetConversationAsync(Guid conversationId, string userId)
    {
        await EnsureParticipantAsync(conversationId, userId);

        var conv = await _db.ChatConversations
            .FirstOrDefaultAsync(c => c.Id == conversationId)
            ?? throw new KeyNotFoundException("گفتگو یافت نشد");

        var participants = await _db.ChatParticipants
            .Where(p => p.ConversationId == conv.Id)
            .Include(p => p.User)
            .Select(p => new ChatUserDto(
                p.UserId,
                p.User.FirstName + " " + p.User.LastName,
                p.User.AvatarUrl))
            .ToListAsync();

        return new ChatConversationDto(conv.Id, conv.Title, conv.IsGroup, conv.LastMessageAt ?? conv.CreatedAt, null, participants, 0);
    }

    public async Task<ChatConversationDto> CreatePrivateAsync(string userId, string otherUserId)
    {
        if (userId == otherUserId)
            throw new ArgumentException("نمی‌توانید با خودتان گفتگو کنید");

        // چک کردن وجود گفتگوی خصوصی قبلی
        var existing = await _db.ChatConversations
            .Where(c => !c.IsGroup)
            .Where(c => c.Participants.Any(p => p.UserId == userId)
                     && c.Participants.Any(p => p.UserId == otherUserId))
            .FirstOrDefaultAsync();

        if (existing is not null)
            return await GetConversationAsync(existing.Id, userId);

        var conv = new ChatConversation
        {
            IsGroup = false,
            CreatedById = userId,
            CreatedAt = DateTime.UtcNow,
            LastMessageAt = DateTime.UtcNow
        };
        _db.ChatConversations.Add(conv);

        _db.ChatParticipants.Add(new ChatParticipant { ConversationId = conv.Id, UserId = userId });
        _db.ChatParticipants.Add(new ChatParticipant { ConversationId = conv.Id, UserId = otherUserId });

        await _db.SaveChangesAsync();

        return await GetConversationAsync(conv.Id, userId);
    }

    public async Task<ChatConversationDto> CreateGroupAsync(string userId, string title, List<string> participantIds)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("نام گروه الزامی است");

        var conv = new ChatConversation
        {
            IsGroup = true,
            Title = title.Trim(),
            CreatedById = userId,
            CreatedAt = DateTime.UtcNow,
            LastMessageAt = DateTime.UtcNow
        };
        _db.ChatConversations.Add(conv);

        var allIds = new HashSet<string>(participantIds) { userId };
        foreach (var pid in allIds)
            _db.ChatParticipants.Add(new ChatParticipant { ConversationId = conv.Id, UserId = pid });

        await _db.SaveChangesAsync();

        return await GetConversationAsync(conv.Id, userId);
    }

    public async Task<List<ChatMessageDto>> GetMessagesAsync(Guid conversationId, string userId, int take = 100)
    {
        await EnsureParticipantAsync(conversationId, userId);

        // آخرین ۱۰۰ پیام را به‌صورت entity بگیر
        var entities = await _db.ChatMessages
            .Where(m => m.ConversationId == conversationId && !m.IsDeleted)
            .Include(m => m.Sender)
            .OrderByDescending(m => m.CreatedAt)
            .Take(take)
            .ToListAsync();

        // سپس به DTO تبدیل و به ترتیب صعودی مرتب کن
        return entities
            .OrderBy(m => m.CreatedAt)
            .Select(m => new ChatMessageDto(
                m.Id, m.ConversationId,
                m.SenderId,
                m.Sender.FirstName + " " + m.Sender.LastName,
                m.Sender.AvatarUrl,
                m.Body,
                m.AttachmentUrl, m.AttachmentType, m.AttachmentFileName, m.AttachmentSizeBytes,
                m.ParentMessageId,
                m.CreatedAt))
            .ToList();
    }

    private async Task EnforceLimitAsync(Guid conversationId)
    {
        // حداکثر ۱۰۰ پیام در دیتابیس — قدیمی‌ترها حذف می‌شوند
        var oldMessages = await _db.ChatMessages
            .Where(m => m.ConversationId == conversationId && !m.IsDeleted)
            .OrderByDescending(m => m.CreatedAt)
            .Skip(100)
            .ToListAsync();

        if (oldMessages.Count > 0)
        {
            _db.ChatMessages.RemoveRange(oldMessages);
            await _db.SaveChangesAsync();
        }
    }

    public async Task<ChatMessageDto> SendMessageAsync(Guid conversationId, string userId, SendMessageRequest request)
    {
        await EnsureParticipantAsync(conversationId, userId);
        if (string.IsNullOrWhiteSpace(request.Body) && request.ParentMessageId is null)
            throw new ArgumentException("متن پیام خالی است");

        var msg = new ChatMessage
        {
            ConversationId = conversationId,
            SenderId = userId,
            Body = request.Body?.Trim(),
            ParentMessageId = request.ParentMessageId,
            CreatedAt = DateTime.UtcNow
        };
        _db.ChatMessages.Add(msg);

        var conv = await _db.ChatConversations.FirstOrDefaultAsync(c => c.Id == conversationId);
        if (conv is not null) conv.LastMessageAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        await EnforceLimitAsync(conversationId);

        var sender = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);

        return new ChatMessageDto(
            msg.Id, msg.ConversationId, msg.SenderId,
            (sender?.FirstName ?? "") + " " + (sender?.LastName ?? ""),
            sender?.AvatarUrl,
            msg.Body, null, null, null, null,
            msg.ParentMessageId, msg.CreatedAt);
    }

    public async Task<ChatMessageDto> SendMediaAsync(Guid conversationId, string userId, string? body, string attachmentUrl, string attachmentType, string? fileName, long? size)
    {
        await EnsureParticipantAsync(conversationId, userId);

        var msg = new ChatMessage
        {
            ConversationId = conversationId,
            SenderId = userId,
            Body = body?.Trim(),
            AttachmentUrl = attachmentUrl,
            AttachmentType = attachmentType,
            AttachmentFileName = fileName,
            AttachmentSizeBytes = size,
            CreatedAt = DateTime.UtcNow
        };
        _db.ChatMessages.Add(msg);

        var conv = await _db.ChatConversations.FirstOrDefaultAsync(c => c.Id == conversationId);
        if (conv is not null) conv.LastMessageAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        await EnforceLimitAsync(conversationId);

        var sender = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);

        return new ChatMessageDto(
            msg.Id, msg.ConversationId, msg.SenderId,
            (sender?.FirstName ?? "") + " " + (sender?.LastName ?? ""),
            sender?.AvatarUrl,
            msg.Body, msg.AttachmentUrl, msg.AttachmentType, msg.AttachmentFileName, msg.AttachmentSizeBytes,
            msg.ParentMessageId, msg.CreatedAt);
    }

    public async Task DeleteMessageAsync(Guid conversationId, Guid messageId, string userId, bool isAdmin)
    {
        var msg = await _db.ChatMessages
            .FirstOrDefaultAsync(m => m.Id == messageId && m.ConversationId == conversationId)
            ?? throw new KeyNotFoundException("پیام یافت نشد");

        if (!isAdmin && msg.SenderId != userId)
            throw new UnauthorizedAccessException("فقط فرستنده می‌تواند پیام را حذف کند");

        msg.IsDeleted = true;
        msg.DeletedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }

    public async Task MarkAsReadAsync(Guid conversationId, string userId)
    {
        var participant = await _db.ChatParticipants
            .FirstOrDefaultAsync(p => p.ConversationId == conversationId && p.UserId == userId);
        if (participant is null) return;

        participant.LastReadAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }
}

