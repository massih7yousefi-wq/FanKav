namespace FanKav.Domain.Entities;

public class TaskLabel
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TaskId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Color { get; set; }

    public TaskItem Task { get; set; } = null!;
}
