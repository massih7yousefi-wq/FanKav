using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class TaskDependencyService : ITaskDependencyService
{
    private readonly ApplicationDbContext _db;
    private readonly ITaskActivityService _activityService;

    public TaskDependencyService(ApplicationDbContext db, ITaskActivityService activityService)
    {
        _db = db;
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

    private static TaskDependencyDto ToDto(TaskDependency d) =>
        new(d.Id, d.TaskId, d.Task.Title,
            d.DependsOnTaskId, d.DependsOnTask.Title,
            d.Type, d.DependsOnTask.Status,
            d.CreatedAt);

    public async Task<List<TaskDependencyDto>> ListForTaskAsync(Guid taskId, string userId, bool isAdmin)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        return await _db.TaskDependencies
            .Where(d => d.TaskId == taskId)
            .Select(d => new TaskDependencyDto(
                d.Id, d.TaskId, d.Task.Title,
                d.DependsOnTaskId, d.DependsOnTask.Title,
                d.Type, d.DependsOnTask.Status,
                d.CreatedAt))
            .ToListAsync();
    }

    public async Task<TaskDependencyDto> CreateAsync(Guid taskId, string userId, bool isAdmin, CreateDependencyRequest request)
    {
        var task = await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        if (request.DependsOnTaskId == taskId)
            throw new ArgumentException("وظیفه نمی‌تواند به خودش وابسته باشد");

        var dependsOn = await _db.Tasks
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(t => t.Id == request.DependsOnTaskId);

        if (dependsOn is null)
            throw new ArgumentException("وظیفه‌ی وابسته یافت نشد");

        if (dependsOn.ProjectId != task.ProjectId)
            throw new ArgumentException("وظیفه‌ی وابسته باید از همان پروژه باشد");

        // بررسی چرخه (cycle detection)
        var wouldCycle = await WouldCreateCycleAsync(taskId, request.DependsOnTaskId);
        if (wouldCycle)
            throw new InvalidOperationException("این وابستگی باعث ایجاد چرخه می‌شود");

        // بررسی تکراری
        var exists = await _db.TaskDependencies
            .AnyAsync(d => d.TaskId == taskId && d.DependsOnTaskId == request.DependsOnTaskId);
        if (exists)
            throw new InvalidOperationException("این وابستگی قبلاً ثبت شده است");

        var dependency = new TaskDependency
        {
            TaskId = taskId,
            DependsOnTaskId = request.DependsOnTaskId,
            Type = request.Type
        };

        _db.TaskDependencies.Add(dependency);
        await _db.SaveChangesAsync();

        await _activityService.LogAsync(taskId, userId, Enums.TaskActivityType.Created,
            null, $"وابستگی به: {dependsOn.Title}");

        return new TaskDependencyDto(
            dependency.Id, taskId, task.Title,
            dependsOn.Id, dependsOn.Title,
            dependency.Type, dependsOn.Status,
            dependency.CreatedAt);
    }

    public async Task DeleteAsync(Guid taskId, Guid dependencyId, string userId, bool isAdmin)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var dependency = await _db.TaskDependencies
            .Include(d => d.DependsOnTask)
            .FirstOrDefaultAsync(d => d.Id == dependencyId && d.TaskId == taskId);

        if (dependency is null) throw new KeyNotFoundException("وابستگی یافت نشد");

        _db.TaskDependencies.Remove(dependency);
        await _db.SaveChangesAsync();

        await _activityService.LogAsync(taskId, userId, Enums.TaskActivityType.CommentDeleted,
            dependency.DependsOnTask.Title);
    }

    public async Task<TaskBlockedStatusDto> GetBlockedStatusAsync(Guid taskId, string userId, bool isAdmin)
    {
        await GetTaskOrThrowAsync(taskId, userId, isAdmin);

        var deps = await _db.TaskDependencies
            .Where(d => d.TaskId == taskId)
            .Select(d => new TaskDependencyDto(
                d.Id, d.TaskId, d.Task.Title,
                d.DependsOnTaskId, d.DependsOnTask.Title,
                d.Type, d.DependsOnTask.Status,
                d.CreatedAt))
            .ToListAsync();

        // یک تسک «مسدود» هست اگه حداقل یکی از وابستگی‌هاش هنوز Done/Cancelled نشده باشه
        var blocking = deps.Where(d =>
            d.Type == Enums.TaskDependencyType.FinishToStart &&
            d.DependsOnTaskStatus != Enums.TaskStatus.Done &&
            d.DependsOnTaskStatus != Enums.TaskStatus.Cancelled)
            .ToList();

        return new TaskBlockedStatusDto(blocking.Any(), blocking);
    }

    private async Task<bool> WouldCreateCycleAsync(Guid taskId, Guid dependsOnTaskId)
    {
        // BFS: آیا از dependsOnTaskId می‌شه به taskId رسید؟
        var visited = new HashSet<Guid>();
        var queue = new Queue<Guid>();
        queue.Enqueue(dependsOnTaskId);

        while (queue.Count > 0)
        {
            var current = queue.Dequeue();
            if (current == taskId) return true;
            if (!visited.Add(current)) continue;

            var next = await _db.TaskDependencies
                .Where(d => d.TaskId == current)
                .Select(d => d.DependsOnTaskId)
                .ToListAsync();

            foreach (var n in next)
                queue.Enqueue(n);
        }

        return false;
    }
}
