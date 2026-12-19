namespace FanKav.Domain.Entities;

public class TaskRecurrence
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ParentTaskId { get; set; } // تسک اصلی که recurrence داره
    public RecurrencePattern Pattern { get; set; }
    public int Interval { get; set; } = 1;
    public DayOfWeek? DaysOfWeek { get; set; }
    public int? DayOfMonth { get; set; }
    public DateTime? EndDate { get; set; }
    public int? MaxOccurrences { get; set; }
    public int OccurrenceCount { get; set; } = 0;
    public DateTime? LastRunAt { get; set; }
    public DateTime? NextRunAt { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public TaskItem ParentTask { get; set; } = null!;
}

public enum RecurrencePattern
{
    Daily = 0,
    Weekly = 1,
    Monthly = 2,
    Yearly = 3,
    Custom = 4
}
