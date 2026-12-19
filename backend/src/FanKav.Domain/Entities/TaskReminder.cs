namespace FanKav.Domain.Entities;

public class TaskReminder
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TaskId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public DateTime RemindAt { get; set; }
    public string? Message { get; set; }
    public bool IsSent { get; set; } = false;
    public DateTime? SentAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public TaskItem Task { get; set; } = null!;
    public ApplicationUser User { get; set; } = null!;
}
