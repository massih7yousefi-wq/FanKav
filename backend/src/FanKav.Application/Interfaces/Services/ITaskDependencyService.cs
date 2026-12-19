using FanKav.Application.DTOs.Tasks;

namespace FanKav.Application.Interfaces.Services;

public interface ITaskDependencyService
{
    Task<List<TaskDependencyDto>> ListForTaskAsync(Guid taskId, string userId, bool isAdmin);
    Task<TaskDependencyDto> CreateAsync(Guid taskId, string userId, bool isAdmin, CreateDependencyRequest request);
    Task DeleteAsync(Guid taskId, Guid dependencyId, string userId, bool isAdmin);
    Task<TaskBlockedStatusDto> GetBlockedStatusAsync(Guid taskId, string userId, bool isAdmin);
}
