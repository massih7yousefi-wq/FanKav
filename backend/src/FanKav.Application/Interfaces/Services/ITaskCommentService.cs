using FanKav.Application.DTOs.Tasks;

namespace FanKav.Application.Interfaces.Services;

public interface ITaskCommentService
{
    Task<TaskCommentDto> AddAsync(Guid taskId, string userId, bool isAdmin, AddCommentRequest request);
    Task UpdateAsync(Guid taskId, Guid commentId, string userId, bool isAdmin, UpdateCommentRequest request);
    Task DeleteAsync(Guid taskId, Guid commentId, string userId, bool isAdmin);
    Task<List<TaskCommentDto>> GetForTaskAsync(Guid taskId, string userId, bool isAdmin);
}

