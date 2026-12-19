using FanKav.Application.DTOs.Reports;

namespace FanKav.Application.Interfaces.Services;

public interface IReportService
{
    Task<ProjectReportDto?> GetProjectReportAsync(Guid projectId, string userId, bool isAdmin);
    Task<OverallReportDto> GetOverallReportAsync(string userId, bool isAdmin);
}
