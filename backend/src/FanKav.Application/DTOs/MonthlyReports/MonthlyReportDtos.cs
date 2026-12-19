namespace FanKav.Application.DTOs.MonthlyReports;

public record MonthlyReportDto(
    Guid Id,
    int Year,
    int Month,
    string Title,
    string CompanyName,
    string? LogoUrl,
    string CreatedById,
    string CreatedByName,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    int EntryCount,
    double TotalHours);

public record ReportEntryDto(
    Guid Id,
    Guid ReportId,
    DateOnly VisitDate,
    string JalaliDate,
    string CheckIn,
    string CheckOut,
    double DurationMinutes,
    List<string> Services,
    List<string> Departments,
    string Result,
    int Order);

public record CreateMonthlyReportRequest(
    int Year,
    int Month,
    string? Title,
    string CompanyName);

public record UpdateMonthlyReportRequest(
    string? Title,
    string? CompanyName,
    string? LogoUrl);

public record CreateReportEntryRequest(
    string VisitDate,
    string CheckIn,
    string CheckOut,
    List<string> Services,
    List<string> Departments,
    string Result);

public record UpdateReportEntryRequest(
    string VisitDate,
    string CheckIn,
    string CheckOut,
    List<string> Services,
    List<string> Departments,
    string Result);

public record ReorderEntriesRequest(List<Guid> EntryIds);

public record DepartmentOptionDto(Guid Id, string Name, bool IsActive, int Order);
public record CreateDepartmentRequest(string Name);

