using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class TaskAttachmentService : ITaskAttachmentService
{
    private readonly ApplicationDbContext _db;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ITaskActivityService _activityService;
    private readonly IImageService _imageService;

    public TaskAttachmentService(
        ApplicationDbContext db,
        UserManager<ApplicationUser> userManager,
        ITaskActivityService activityService,
        IImageService imageService)
    {
        _db = db;
        _userManager = userManager;
        _activityService = activityService;
        _imageService = imageService;
    }

    private async Task<TaskItem> GetTaskOrThrowAsync(Guid taskId, string userId, bool isAdmin)
    {
        var task = await _db.Tasks
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(t => t.Id == taskId);

        if (task is null) throw new KeyNotFoundException("وظیفه یافت نشد");
        if (!isAdmin && !task.Project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        return task;
    }

    public async Task<TaskAttachmentDto> AddAsync(Guid taskId, string userId, bool isAdmin, Stream fileStream, string fileName, string contentType, long fileSize)
    {
        var task = await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var path = await _imageService.SaveTaskAttachmentAsync(taskId, fileStream, fileName, contentType);
        var user = await _userManager.FindByIdAsync(userId);

        var attachment = new TaskAttachment
        {
            TaskId = taskId,
            UploadedById = userId,
            FileName = fileName,
            FilePath = path,
            FileSizeBytes = fileSize,
            ContentType = contentType
        };
        _db.TaskAttachments.Add(attachment);
        task.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        await _activityService.LogAsync(taskId, userId, Enums.TaskActivityType.AttachmentAdded, null, fileName);

        return new TaskAttachmentDto(
            attachment.Id, attachment.FileName, attachment.FilePath,
            attachment.FileSizeBytes, attachment.ContentType,
            (user?.FirstName ?? "") + " " + (user?.LastName ?? ""),
            attachment.UploadedAt);
    }

    public async Task DeleteAsync(Guid taskId, Guid attachmentId, string userId, bool isAdmin)
    {
        var attachment = await _db.TaskAttachments
            .FirstOrDefaultAsync(a => a.Id == attachmentId && a.TaskId == taskId);

        if (attachment is null) throw new KeyNotFoundException("پیوست یافت نشد");

        if (!isAdmin && attachment.UploadedById != userId)
            throw new UnauthorizedAccessException("فقط آپلودکننده می‌تواند پیوست را حذف کند");

        await _imageService.DeleteTaskAttachmentFileAsync(attachment.FilePath);

        attachment.IsDeleted = true;
        attachment.DeletedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        await _activityService.LogAsync(taskId, userId, Enums.TaskActivityType.AttachmentDeleted, attachment.FileName);
    }

    public async Task<(string FilePath, string FileName, string ContentType)?> GetAsync(Guid taskId, Guid attachmentId, string userId, bool isAdmin)
    {
        var attachment = await _db.TaskAttachments
            .Include(a => a.Task).ThenInclude(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(a => a.Id == attachmentId && a.TaskId == taskId);

        if (attachment is null) return null;
        if (!isAdmin && !attachment.Task.Project.Members.Any(m => m.UserId == userId))
            return null;

        return (attachment.FilePath, attachment.FileName, attachment.ContentType);
    }

    public async Task<List<TaskAttachmentDto>> GetForTaskAsync(Guid taskId, string userId, bool isAdmin)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        return await _db.TaskAttachments
            .Where(a => a.TaskId == taskId)
            .OrderByDescending(a => a.UploadedAt)
            .Select(a => new TaskAttachmentDto(
                a.Id,
                a.FileName,
                a.FilePath,
                a.FileSizeBytes,
                a.ContentType,
                a.UploadedBy.FirstName + " " + a.UploadedBy.LastName,
                a.UploadedAt))
            .ToListAsync();
    }
}
