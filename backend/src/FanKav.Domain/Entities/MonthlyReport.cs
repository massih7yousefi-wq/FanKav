namespace FanKav.Domain.Entities;

public class MonthlyReport
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public int Year { get; set; }
    public int Month { get; set; }
    public string Title { get; set; } = "گزارش ماهانه شرکت ستاره طلایی صنعت (بیمکث)";
    public string CompanyName { get; set; } = "شرکت ستاره طلایی صنعت (بیمکث)";
    public string? LogoUrl { get; set; }
    public string CreatedById { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public ApplicationUser CreatedBy { get; set; } = null!;
    public ICollection<ReportEntry> Entries { get; set; } = new List<ReportEntry>();
}
