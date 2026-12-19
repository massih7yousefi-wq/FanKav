using FanKav.Application.Interfaces;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;

namespace FanKav.Infrastructure.Identity;

public class ImageService : IImageService
{
    private static readonly string[] AllowedTypes = { "image/jpeg", "image/png", "image/webp" };
    private const long MaxSizeBytes = 5 * 1024 * 1024;
    private const long MaxAttachmentSizeBytes = 20 * 1024 * 1024;
    private readonly IWebHostEnvironment _env;

    public ImageService(IWebHostEnvironment env) => _env = env;

    public async Task<string> SaveAvatarAsync(string userId, IFormFile file, CancellationToken ct = default)
    {
        if (file is null || file.Length == 0)
            throw new ArgumentException("فایل ارسال نشده است");
        if (!AllowedTypes.Contains(file.ContentType))
            throw new ArgumentException("فقط JPEG, PNG, WebP مجاز است");
        if (file.Length > MaxSizeBytes)
            throw new ArgumentException("حجم فایل باید کمتر از ۵ مگابایت باشد");

        await using var stream = file.OpenReadStream();
        return await SaveAvatarFromStreamAsync(userId, stream, file.FileName, file.ContentType, ct);
    }

    public async Task<string> SaveAvatarFromStreamAsync(string userId, Stream stream, string fileName, string contentType, CancellationToken ct = default)
    {
        if (!AllowedTypes.Contains(contentType))
            throw new ArgumentException("فقط JPEG, PNG, WebP مجاز است");

        var ext = Path.GetExtension(fileName).ToLowerInvariant();
        if (string.IsNullOrEmpty(ext)) ext = contentType switch
        {
            "image/png" => ".png",
            "image/webp" => ".webp",
            _ => ".jpg"
        };

        var dir = Path.Combine(_env.WebRootPath ?? "wwwroot", "uploads", "avatars");
        Directory.CreateDirectory(dir);

        foreach (var old in Directory.GetFiles(dir, $"{userId}.*"))
            File.Delete(old);

        var safeName = $"{userId}{ext}";
        var fullPath = Path.Combine(dir, safeName);
        await using var fs = File.Create(fullPath);
        await stream.CopyToAsync(fs, ct);

        if (fs.Length > MaxSizeBytes)
        {
            fs.Close();
            File.Delete(fullPath);
            throw new ArgumentException("حجم فایل باید کمتر از ۵ مگابایت باشد");
        }

        return $"/uploads/avatars/{safeName}";
    }

    public Task DeleteAvatarAsync(string userId, CancellationToken ct = default)
    {
        var dir = Path.Combine(_env.WebRootPath ?? "wwwroot", "uploads", "avatars");
        if (!Directory.Exists(dir)) return Task.CompletedTask;

        foreach (var old in Directory.GetFiles(dir, $"{userId}.*"))
            File.Delete(old);

        return Task.CompletedTask;
    }

    public async Task<string> SaveTaskAttachmentAsync(Guid taskId, Stream fileStream, string fileName, string contentType, CancellationToken ct = default)
    {
        if (fileStream is null) throw new ArgumentException("فایل ارسال نشده است");

        var ext = Path.GetExtension(fileName).ToLowerInvariant();
        var safeName = $"{Guid.NewGuid():N}{ext}";

        var dir = Path.Combine(_env.WebRootPath ?? "wwwroot", "uploads", "tasks", taskId.ToString());
        Directory.CreateDirectory(dir);

        var fullPath = Path.Combine(dir, safeName);
        await using var fs = File.Create(fullPath);
        await fileStream.CopyToAsync(fs, ct);

        if (fs.Length > MaxAttachmentSizeBytes)
        {
            fs.Close();
            File.Delete(fullPath);
            throw new ArgumentException("حجم فایل باید کمتر از ۲۰ مگابایت باشد");
        }

        return $"/uploads/tasks/{taskId}/{safeName}";
    }

    public Task DeleteTaskAttachmentFileAsync(string relativePath, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(relativePath)) return Task.CompletedTask;

        var cleaned = relativePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
        var fullPath = Path.Combine(_env.WebRootPath ?? "wwwroot", cleaned);
        if (File.Exists(fullPath))
            File.Delete(fullPath);

        return Task.CompletedTask;
    }
}
