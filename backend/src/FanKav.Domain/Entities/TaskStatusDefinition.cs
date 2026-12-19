namespace FanKav.Domain.Entities;

public class TaskStatusDefinition
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ProjectId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Color { get; set; } = "#3b82f6";
    public int Order { get; set; }
    public bool IsDefault { get; set; } = false;
    public bool IsFinal { get; set; } = false; // Done/Cancelled
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Project Project { get; set; } = null!;
}
