using FanKav.Application.DTOs.ImportExport;

namespace FanKav.Application.Interfaces.Services;

public interface IImportExportService
{
    Task<CsvExportResultDto> ExportTasksAsync(Guid projectId, string userId, bool isAdmin);
    Task<CsvImportResultDto> ImportTasksAsync(Guid projectId, string userId, bool isAdmin, Stream csvStream);
}
