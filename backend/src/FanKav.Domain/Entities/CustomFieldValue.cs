namespace FanKav.Domain.Entities;

public class CustomFieldValue
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid CustomFieldId { get; set; }
    public Guid TaskId { get; set; }
    public string? Value { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public CustomFieldDefinition CustomField { get; set; } = null!;
    public TaskItem Task { get; set; } = null!;
}
