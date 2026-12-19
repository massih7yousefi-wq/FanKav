using FanKav.Application.DTOs.Tasks;

namespace FanKav.Application.Interfaces.Services;

public interface ITaskAttachmentService
{
    Task<TaskAttachmentDto> AddAsync(Guid taskId, string userId, bool isAdmin, Stream fileStream, string fileName, string contentType, long fileSize);
    Task DeleteAsync(Guid taskId, Guid attachmentId, string userId, bool isAdmin);
    Task<(string FilePath, string FileName, string ContentType)?> GetAsync(Guid taskId, Guid attachmentId, string userId, bool isAdmin);
    Task<List<TaskAttachmentDto>> GetForTaskAsync(Guid taskId, string userId, bool isAdmin);
}
