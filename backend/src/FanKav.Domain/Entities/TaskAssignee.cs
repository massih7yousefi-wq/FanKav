namespace FanKav.Domain.Entities;

public class TaskAssignee
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TaskId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public DateTime AssignedAt { get; set; } = DateTime.UtcNow;

    public TaskItem Task { get; set; } = null!;
    public ApplicationUser User { get; set; } = null!;
}
