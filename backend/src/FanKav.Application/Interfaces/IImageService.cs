using Microsoft.AspNetCore.Http;

namespace FanKav.Application.Interfaces;

public interface IImageService
{
    Task<string> SaveAvatarAsync(string userId, IFormFile file, CancellationToken ct = default);
    Task<string> SaveAvatarFromStreamAsync(string userId, Stream stream, string fileName, string contentType, CancellationToken ct = default);
    Task DeleteAvatarAsync(string userId, CancellationToken ct = default);
    Task<string> SaveTaskAttachmentAsync(Guid taskId, Stream fileStream, string fileName, string contentType, CancellationToken ct = default);
    Task DeleteTaskAttachmentFileAsync(string relativePath, CancellationToken ct = default);
}
