using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class TaskActivityService : ITaskActivityService
{
    private readonly ApplicationDbContext _db;

    public TaskActivityService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task LogAsync(Guid taskId, string userId, Enums.TaskActivityType action, string? oldValue = null, string? newValue = null)
    {
        _db.TaskActivities.Add(new TaskActivity
        {
            TaskId = taskId,
            UserId = userId,
            Action = action,
            OldValue = oldValue,
            NewValue = newValue
        });
        await _db.SaveChangesAsync();
    }

    public async Task<List<TaskActivityDto>> GetForTaskAsync(Guid taskId, string userId, bool isAdmin, int take = 50)
    {
        var canAccess = await _db.Tasks
            .AnyAsync(t => t.Id == taskId && (isAdmin || t.Project.Members.Any(m => m.UserId == userId)));

        if (!canAccess) return new List<TaskActivityDto>();

        return await _db.TaskActivities
            .Where(a => a.TaskId == taskId)
            .OrderByDescending(a => a.CreatedAt)
            .Take(take)
            .Select(a => new TaskActivityDto(
                a.Id,
                a.UserId,
                a.User.FirstName + " " + a.User.LastName,
                a.Action,
                a.OldValue,
                a.NewValue,
                a.CreatedAt))
            .ToListAsync();
    }
}
