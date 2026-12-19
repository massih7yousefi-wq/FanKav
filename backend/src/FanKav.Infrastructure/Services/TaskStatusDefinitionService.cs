using FanKav.Application.DTOs.StatusDefinitions;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class TaskStatusDefinitionService : ITaskStatusDefinitionService
{
    private readonly ApplicationDbContext _db;

    public TaskStatusDefinitionService(ApplicationDbContext db)
    {
        _db = db;
    }

    private async Task<Project> GetProjectOrThrowAsync(Guid projectId, string userId, bool isAdmin, bool requireManager = false)
    {
        var project = await _db.Projects
            .Include(p => p.Members)
            .FirstOrDefaultAsync(p => p.Id == projectId);

        if (project is null) throw new KeyNotFoundException("پروژه یافت نشد");
        if (isAdmin) return project;

        if (requireManager)
        {
            if (!project.Members.Any(m => m.UserId == userId && m.Role == Domain.Enums.ProjectRole.Manager))
                throw new UnauthorizedAccessException("فقط مدیر پروژه دسترسی دارد");
        }
        else
        {
            if (!project.Members.Any(m => m.UserId == userId))
                throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");
        }

        return project;
    }

    private static StatusDefinitionDto ToDto(TaskStatusDefinition s) =>
        new(s.Id, s.ProjectId, s.Name, s.Color, s.Order, s.IsDefault, s.IsFinal, s.CreatedAt);

    public async Task<List<StatusDefinitionDto>> ListForProjectAsync(Guid projectId, string userId, bool isAdmin)
    {
        await GetProjectOrThrowAsync(projectId, userId, isAdmin);

        return await _db.TaskStatusDefinitions
            .Where(s => s.ProjectId == projectId)
            .OrderBy(s => s.Order)
            .Select(s => new StatusDefinitionDto(s.Id, s.ProjectId, s.Name, s.Color, s.Order, s.IsDefault, s.IsFinal, s.CreatedAt))
            .ToListAsync();
    }

    public async Task<StatusDefinitionDto> CreateAsync(Guid projectId, string userId, bool isAdmin, CreateStatusDefinitionRequest request)
    {
        await GetProjectOrThrowAsync(projectId, userId, isAdmin, requireManager: true);

        var exists = await _db.TaskStatusDefinitions
            .AnyAsync(s => s.ProjectId == projectId && s.Name == request.Name.Trim());
        if (exists)
            throw new InvalidOperationException("وضعیتی با این نام وجود دارد");

        var def = new TaskStatusDefinition
        {
            ProjectId = projectId,
            Name = request.Name.Trim(),
            Color = request.Color,
            Order = request.Order,
            IsFinal = request.IsFinal,
            IsDefault = false
        };

        _db.TaskStatusDefinitions.Add(def);
        await _db.SaveChangesAsync();

        return ToDto(def);
    }

    public async Task UpdateAsync(Guid projectId, Guid id, string userId, bool isAdmin, UpdateStatusDefinitionRequest request)
    {
        await GetProjectOrThrowAsync(projectId, userId, isAdmin, requireManager: true);

        var def = await _db.TaskStatusDefinitions
            .FirstOrDefaultAsync(s => s.Id == id && s.ProjectId == projectId);
        if (def is null) throw new KeyNotFoundException("وضعیت یافت نشد");

        def.Name = request.Name.Trim();
        def.Color = request.Color;
        def.Order = request.Order;
        def.IsFinal = request.IsFinal;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid projectId, Guid id, string userId, bool isAdmin)
    {
        await GetProjectOrThrowAsync(projectId, userId, isAdmin, requireManager: true);

        var def = await _db.TaskStatusDefinitions
            .FirstOrDefaultAsync(s => s.Id == id && s.ProjectId == projectId);
        if (def is null) throw new KeyNotFoundException("وضعیت یافت نشد");
        if (def.IsDefault) throw new InvalidOperationException("وضعیت‌های پیش‌فرض قابل حذف نیستند");

        _db.TaskStatusDefinitions.Remove(def);
        await _db.SaveChangesAsync();
    }
}
