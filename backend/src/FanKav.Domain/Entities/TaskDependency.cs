using FanKav.Domain.Enums;

namespace FanKav.Domain.Entities;

public class TaskDependency
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TaskId { get; set; }
    public Guid DependsOnTaskId { get; set; }
    public TaskDependencyType Type { get; set; } = TaskDependencyType.FinishToStart;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public TaskItem Task { get; set; } = null!;
    public TaskItem DependsOnTask { get; set; } = null!;
}
