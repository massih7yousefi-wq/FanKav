using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Tasks;

namespace FanKav.Application.Interfaces.Services;

public interface ITaskService
{
    Task<List<TaskListItemDto>> ListAsync(
        string userId, bool isAdmin,
        Guid? projectId, Enums.TaskStatus? status, Enums.TaskPriority? priority,
        string? assigneeId, string? search, bool? overdueOnly,
        int page, int pageSize);

    Task<TaskListPagedDto> SearchAsync(string userId, bool isAdmin, TaskFilterRequest filter);

    // ===== Shortcuts =====
    Task<TaskListPagedDto> GetMyTasksAsync(string userId, TaskFilterRequest filter);
    Task<TaskListPagedDto> GetAssignedToMeAsync(string userId, TaskFilterRequest filter);
    Task<TaskListPagedDto> GetCreatedByMeAsync(string userId, TaskFilterRequest filter);
    Task<TaskListPagedDto> GetOverdueAsync(string userId, bool isAdmin, TaskFilterRequest filter);
    Task<TaskListPagedDto> GetUpcomingAsync(string userId, bool isAdmin, TaskFilterRequest filter);

    Task<TaskDetailDto?> GetAsync(Guid id, string userId, bool isAdmin);

    Task<Guid> CreateAsync(string userId, bool isAdmin, CreateTaskRequest request);

    Task UpdateAsync(Guid id, string userId, bool isAdmin, UpdateTaskRequest request);

    Task ChangeStatusAsync(Guid id, string userId, bool isAdmin, ChangeTaskStatusRequest request);

    Task ReorderAsync(Guid id, string userId, bool isAdmin, ReorderTaskRequest request);

    Task DeleteAsync(Guid id, string userId, bool isAdmin);
}
