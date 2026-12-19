using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Tasks;

namespace FanKav.Application.Interfaces.Services;

public interface ITaskActivityService
{
    Task LogAsync(Guid taskId, string userId, Enums.TaskActivityType action, string? oldValue = null, string? newValue = null);
    Task<List<TaskActivityDto>> GetForTaskAsync(Guid taskId, string userId, bool isAdmin, int take = 50);
}
