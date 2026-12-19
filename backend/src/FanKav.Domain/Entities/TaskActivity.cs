using FanKav.Domain.Enums;

namespace FanKav.Domain.Entities;

public class TaskActivity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TaskId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public TaskActivityType Action { get; set; }
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public TaskItem Task { get; set; } = null!;
    public ApplicationUser User { get; set; } = null!;
}
