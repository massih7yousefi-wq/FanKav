namespace FanKav.Domain.Entities;

public class TimeEntry
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TaskId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public int Minutes { get; set; }
    public string? Description { get; set; }
    public DateTime LoggedAt { get; set; } = DateTime.UtcNow;

    public TaskItem Task { get; set; } = null!;
    public ApplicationUser User { get; set; } = null!;
}
