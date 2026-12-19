using FanKav.Application.DTOs.Mentions;
using FanKav.Application.Interfaces.Services;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class MentionService : IMentionService
{
    private readonly ApplicationDbContext _db;

    public MentionService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<List<MentionDto>> GetMyMentionsAsync(string userId, bool onlyUnread = false)
    {
        // برای الان «unread» نداریم — همه رو برمی‌گردونیم
        return await _db.TaskMentions
            .Where(m => m.MentionedUserId == userId)
            .OrderByDescending(m => m.CreatedAt)
            .Take(30)
            .Select(m => new MentionDto(
                m.Id, m.TaskId, m.Task.Title, m.CommentId,
                m.MentionedUserId,
                m.MentionedUser.FirstName + " " + m.MentionedUser.LastName,
                m.MentionedByUserId,
                m.MentionedByUser.FirstName + " " + m.MentionedByUser.LastName,
                m.CreatedAt))
            .ToListAsync();
    }

    public async Task<List<MentionDto>> GetForTaskAsync(Guid taskId, string userId, bool isAdmin)
    {
        var task = await _db.Tasks
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(t => t.Id == taskId);

        if (task is null) throw new KeyNotFoundException("وظیفه یافت نشد");
        if (!isAdmin && !task.Project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        return await _db.TaskMentions
            .Where(m => m.TaskId == taskId)
            .OrderByDescending(m => m.CreatedAt)
            .Select(m => new MentionDto(
                m.Id, m.TaskId, m.Task.Title, m.CommentId,
                m.MentionedUserId,
                m.MentionedUser.FirstName + " " + m.MentionedUser.LastName,
                m.MentionedByUserId,
                m.MentionedByUser.FirstName + " " + m.MentionedByUser.LastName,
                m.CreatedAt))
            .ToListAsync();
    }
}


