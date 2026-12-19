using FanKav.Application.DTOs.Gantt;

namespace FanKav.Application.Interfaces.Services;

public interface IGanttService
{
    Task<GanttResponseDto> GetProjectGanttAsync(
        Guid projectId, string userId, bool isAdmin,
        DateTime? viewStart, DateTime? viewEnd);
}
