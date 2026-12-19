using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class TaskCommentService : ITaskCommentService
{
    private readonly ApplicationDbContext _db;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ITaskActivityService _activityService;

    public TaskCommentService(ApplicationDbContext db, UserManager<ApplicationUser> userManager, ITaskActivityService activityService)
    {
        _db = db;
        _userManager = userManager;
        _activityService = activityService;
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

    public async Task<TaskCommentDto> AddAsync(Guid taskId, string userId, bool isAdmin, AddCommentRequest request)
    {
        var task = await GetTaskOrThrowAsync(taskId, userId, isAdmin);
        var user = await _userManager.FindByIdAsync(userId);

        var comment = new TaskComment
        {
            TaskId = taskId,
            AuthorId = userId,
            Body = request.Body.Trim(),
            ParentCommentId = request.ParentCommentId
        };
        _db.TaskComments.Add(comment);
        task.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        var preview = comment.Body.Length > 200 ? comment.Body.Substring(0, 200) : comment.Body;
        await _activityService.LogAsync(taskId, userId, Enums.TaskActivityType.CommentAdded, null, preview);

        // ===== Mention Detection =====
        var mentionMatches = System.Text.RegularExpressions.Regex.Matches(
            comment.Body,
            @"@([\w\.\-]+@[\w\.\-]+\.\w+)");

        var seenUserIds = new HashSet<string>();
        foreach (System.Text.RegularExpressions.Match match in mentionMatches)
        {
            var token = match.Groups[1].Value;
            var mentionedUser = await _userManager.FindByEmailAsync(token)
                ?? await _userManager.FindByNameAsync(token);

            if (mentionedUser is not null
                && mentionedUser.Id != userId
                && seenUserIds.Add(mentionedUser.Id))
            {
                _db.TaskMentions.Add(new Domain.Entities.TaskMention
                {
                    TaskId = taskId,
                    CommentId = comment.Id,
                    MentionedUserId = mentionedUser.Id,
                    MentionedByUserId = userId
                });
            }
        }
        await _db.SaveChangesAsync();

        // ✅ نگه‌داشتن فقط ۳۰ mention آخر برای هر کاربر
        if (seenUserIds.Count > 0)
        {
            foreach (var mentionedId in seenUserIds)
            {
                var oldMentions = await _db.TaskMentions
                    .Where(m => m.MentionedUserId == mentionedId)
                    .OrderByDescending(m => m.CreatedAt)
                    .Skip(30)
                    .ToListAsync();

                if (oldMentions.Count > 0)
                    _db.TaskMentions.RemoveRange(oldMentions);
            }
            await _db.SaveChangesAsync();
        }

        return new TaskCommentDto(
            comment.Id, userId,
            (user?.FirstName ?? "") + " " + (user?.LastName ?? ""),
            user?.AvatarUrl,
            comment.Body, comment.ParentCommentId,
            comment.CreatedAt, comment.UpdatedAt,
            new List<TaskCommentDto>());
    }

    public async Task UpdateAsync(Guid taskId, Guid commentId, string userId, bool isAdmin, UpdateCommentRequest request)
    {
        var comment = await _db.TaskComments.FirstOrDefaultAsync(c => c.Id == commentId && c.TaskId == taskId);
        if (comment is null) throw new KeyNotFoundException("نظر یافت نشد");

        if (!isAdmin && comment.AuthorId != userId)
            throw new UnauthorizedAccessException("فقط نویسنده می‌تواند نظر را ویرایش کند");

        comment.Body = request.Body.Trim();
        comment.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid taskId, Guid commentId, string userId, bool isAdmin)
    {
        var comment = await _db.TaskComments.FirstOrDefaultAsync(c => c.Id == commentId && c.TaskId == taskId);
        if (comment is null) throw new KeyNotFoundException("نظر یافت نشد");

        if (!isAdmin && comment.AuthorId != userId)
            throw new UnauthorizedAccessException("فقط نویسنده می‌تواند نظر را حذف کند");

        comment.IsDeleted = true;
        comment.DeletedAt = DateTime.UtcNow;

        // حذف mentionهای مربوط به این کامنت
        var mentions = await _db.TaskMentions
            .Where(m => m.CommentId == commentId)
            .ToListAsync();
        if (mentions.Count > 0)
            _db.TaskMentions.RemoveRange(mentions);

        await _db.SaveChangesAsync();

        var preview = comment.Body.Length > 200 ? comment.Body.Substring(0, 200) : comment.Body;
        await _activityService.LogAsync(taskId, userId, Enums.TaskActivityType.CommentDeleted, preview);
    }

    public async Task<List<TaskCommentDto>> GetForTaskAsync(Guid taskId, string userId, bool isAdmin)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        return await _db.TaskComments
            .Where(c => c.TaskId == taskId && c.ParentCommentId == null)
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new TaskCommentDto(
                c.Id,
                c.AuthorId,
                c.Author.FirstName + " " + c.Author.LastName,
                c.Author.AvatarUrl,
                c.Body,
                c.ParentCommentId,
                c.CreatedAt,
                c.UpdatedAt,
                c.Replies
                    .OrderBy(r => r.CreatedAt)
                    .Select(r => new TaskCommentDto(
                        r.Id,
                        r.AuthorId,
                        r.Author.FirstName + " " + r.Author.LastName,
                        r.Author.AvatarUrl,
                        r.Body,
                        r.ParentCommentId,
                        r.CreatedAt,
                        r.UpdatedAt,
                        new List<TaskCommentDto>()))
                    .ToList()))
            .ToListAsync();
    }
}
