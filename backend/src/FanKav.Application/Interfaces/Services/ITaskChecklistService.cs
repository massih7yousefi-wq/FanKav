using FanKav.Application.DTOs.Tasks;

namespace FanKav.Application.Interfaces.Services;

public interface ITaskChecklistService
{
    Task<TaskChecklistItemDto> AddAsync(Guid taskId, string userId, bool isAdmin, AddChecklistItemRequest request);
    Task ToggleAsync(Guid taskId, Guid itemId, string userId, bool isAdmin, ToggleChecklistItemRequest request);
    Task DeleteAsync(Guid taskId, Guid itemId, string userId, bool isAdmin);
    Task<List<TaskChecklistItemDto>> GetForTaskAsync(Guid taskId, string userId, bool isAdmin);
}
