namespace FanKav.Domain.Entities;

public class ReportEntry
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ReportId { get; set; }
    public DateOnly VisitDate { get; set; }
    public TimeOnly CheckIn { get; set; }
    public TimeOnly CheckOut { get; set; }
    public string ServicesJson { get; set; } = "[]";
    public string DepartmentsJson { get; set; } = "[]";
    public string Result { get; set; } = string.Empty;
    public int Order { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public MonthlyReport Report { get; set; } = null!;
}
