using FanKav.Application.DTOs.MonthlyReports;

namespace FanKav.Application.Interfaces.Services;

public interface IMonthlyReportService
{
    Task<List<MonthlyReportDto>> GetReportsAsync(string userId);
    Task<MonthlyReportDto> GetReportAsync(Guid id, string userId);
    Task<MonthlyReportDto> CreateReportAsync(string userId, CreateMonthlyReportRequest request);
    Task<MonthlyReportDto> UpdateReportAsync(Guid id, string userId, UpdateMonthlyReportRequest request);
    Task DeleteReportAsync(Guid id, string userId);

    Task<ReportEntryDto> AddEntryAsync(Guid reportId, string userId, CreateReportEntryRequest request);
    Task<List<ReportEntryDto>> GetEntriesAsync(Guid reportId, string userId);
    Task<ReportEntryDto> UpdateEntryAsync(Guid reportId, Guid entryId, string userId, UpdateReportEntryRequest request);
    Task DeleteEntryAsync(Guid reportId, Guid entryId, string userId);
    Task ReorderEntriesAsync(Guid reportId, string userId, ReorderEntriesRequest request);

    Task<List<DepartmentOptionDto>> GetDepartmentsAsync();
    Task<DepartmentOptionDto> CreateDepartmentAsync(CreateDepartmentRequest request);
}

public interface IMonthlyReportExcelService
{
    Task<byte[]> ExportAsync(Guid reportId);
}

public interface IMonthlyReportPdfService
{
    Task<byte[]> ExportAsync(Guid reportId);
}

