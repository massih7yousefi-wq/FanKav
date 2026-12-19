namespace FanKav.Domain.Entities;

public class TaskMention
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TaskId { get; set; }
    public Guid? CommentId { get; set; }
    public string MentionedUserId { get; set; } = string.Empty;
    public string MentionedByUserId { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public TaskItem Task { get; set; } = null!;
    public TaskComment? Comment { get; set; }
    public ApplicationUser MentionedUser { get; set; } = null!;
    public ApplicationUser MentionedByUser { get; set; } = null!;
}
