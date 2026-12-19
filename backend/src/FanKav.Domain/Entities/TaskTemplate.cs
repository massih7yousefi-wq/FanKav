namespace FanKav.Domain.Entities;

public class TaskTemplate
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ProjectId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? TaskDescription { get; set; }
    public Domain.Enums.TaskPriority Priority { get; set; } = Domain.Enums.TaskPriority.Medium;
    public int? EstimatedMinutes { get; set; }
    public string? LabelsJson { get; set; }
    public string? ChecklistJson { get; set; }
    public string CreatedById { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Project Project { get; set; } = null!;
    public ApplicationUser CreatedBy { get; set; } = null!;
}
