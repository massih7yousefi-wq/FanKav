namespace FanKav.Domain.Entities;

public class ChatMessage
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ConversationId { get; set; }
    public string SenderId { get; set; } = string.Empty;
    public string? Body { get; set; }
    public string? AttachmentUrl { get; set; }
    public string? AttachmentType { get; set; } // image | audio | file
    public string? AttachmentFileName { get; set; }
    public long? AttachmentSizeBytes { get; set; }
    public Guid? ParentMessageId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsDeleted { get; set; } = false;
    public DateTime? DeletedAt { get; set; }

    public ChatConversation Conversation { get; set; } = null!;
    public ApplicationUser Sender { get; set; } = null!;
    public ChatMessage? ParentMessage { get; set; }
    public ICollection<ChatMessage> Replies { get; set; } = new List<ChatMessage>();
}
