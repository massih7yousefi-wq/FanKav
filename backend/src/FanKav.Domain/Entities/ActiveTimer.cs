namespace FanKav.Domain.Entities;

public class ActiveTimer
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TaskId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public string? Description { get; set; }

    public TaskItem Task { get; set; } = null!;
    public ApplicationUser User { get; set; } = null!;
}
