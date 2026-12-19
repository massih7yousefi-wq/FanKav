namespace FanKav.Domain.Entities;

public class CustomFieldDefinition
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ProjectId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public CustomFieldType Type { get; set; } = CustomFieldType.Text;
    public bool IsRequired { get; set; } = false;
    public int Order { get; set; }
    public string? OptionsJson { get; set; } // برای Select/MultiSelect
    public string? DefaultValue { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Project Project { get; set; } = null!;
    public ICollection<CustomFieldValue> Values { get; set; } = new List<CustomFieldValue>();
}

public enum CustomFieldType
{
    Text = 0,
    Number = 1,
    Date = 2,
    Boolean = 3,
    Select = 4,
    MultiSelect = 5,
    Url = 6
}
