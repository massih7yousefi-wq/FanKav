using System.Text.Json;
using FanKav.Application.DTOs.CustomFields;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class CustomFieldService : ICustomFieldService
{
    private readonly ApplicationDbContext _db;

    public CustomFieldService(ApplicationDbContext db)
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

    private static List<string>? ParseOptions(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return null;
        try { return JsonSerializer.Deserialize<List<string>>(json); }
        catch { return null; }
    }

    private static string? SerializeOptions(List<string>? options) =>
        options is null ? null : JsonSerializer.Serialize(options);

    private static CustomFieldDefinitionDto ToDto(CustomFieldDefinition f) =>
        new(f.Id, f.ProjectId, f.Name, f.Description, f.Type, f.IsRequired, f.Order,
            ParseOptions(f.OptionsJson), f.DefaultValue, f.CreatedAt);

    public async Task<List<CustomFieldDefinitionDto>> ListForProjectAsync(Guid projectId, string userId, bool isAdmin)
    {
        await GetProjectOrThrowAsync(projectId, userId, isAdmin);

        return await _db.CustomFieldDefinitions
            .Where(f => f.ProjectId == projectId)
            .OrderBy(f => f.Order)
            .Select(f => new CustomFieldDefinitionDto(
                f.Id, f.ProjectId, f.Name, f.Description, f.Type, f.IsRequired, f.Order,
                null, f.DefaultValue, f.CreatedAt))
            .ToListAsync();
    }

    public async Task<CustomFieldDefinitionDto> CreateAsync(Guid projectId, string userId, bool isAdmin, CreateCustomFieldRequest request)
    {
        await GetProjectOrThrowAsync(projectId, userId, isAdmin, requireManager: true);

        var exists = await _db.CustomFieldDefinitions
            .AnyAsync(f => f.ProjectId == projectId && f.Name == request.Name.Trim());
        if (exists)
            throw new InvalidOperationException("فیلدی با این نام وجود دارد");

        var field = new CustomFieldDefinition
        {
            ProjectId = projectId,
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            Type = request.Type,
            IsRequired = request.IsRequired,
            Order = request.Order,
            OptionsJson = SerializeOptions(request.Options),
            DefaultValue = request.DefaultValue
        };

        _db.CustomFieldDefinitions.Add(field);
        await _db.SaveChangesAsync();

        return ToDto(field);
    }

    public async Task UpdateAsync(Guid projectId, Guid id, string userId, bool isAdmin, UpdateCustomFieldRequest request)
    {
        await GetProjectOrThrowAsync(projectId, userId, isAdmin, requireManager: true);

        var field = await _db.CustomFieldDefinitions
            .FirstOrDefaultAsync(f => f.Id == id && f.ProjectId == projectId);
        if (field is null) throw new KeyNotFoundException("فیلد یافت نشد");

        field.Name = request.Name.Trim();
        field.Description = request.Description?.Trim();
        field.Type = request.Type;
        field.IsRequired = request.IsRequired;
        field.Order = request.Order;
        field.OptionsJson = SerializeOptions(request.Options);
        field.DefaultValue = request.DefaultValue;

        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid projectId, Guid id, string userId, bool isAdmin)
    {
        await GetProjectOrThrowAsync(projectId, userId, isAdmin, requireManager: true);

        var field = await _db.CustomFieldDefinitions
            .FirstOrDefaultAsync(f => f.Id == id && f.ProjectId == projectId);
        if (field is null) throw new KeyNotFoundException("فیلد یافت نشد");

        _db.CustomFieldDefinitions.Remove(field);
        await _db.SaveChangesAsync();
    }

    public async Task<List<CustomFieldValueDto>> GetForTaskAsync(Guid taskId, string userId, bool isAdmin)
    {
        var task = await _db.Tasks
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(t => t.Id == taskId);
        if (task is null) throw new KeyNotFoundException("وظیفه یافت نشد");
        if (!isAdmin && !task.Project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        var fields = await _db.CustomFieldDefinitions
            .Where(f => f.ProjectId == task.ProjectId)
            .OrderBy(f => f.Order)
            .ToListAsync();

        var values = await _db.CustomFieldValues
            .Where(v => v.TaskId == taskId)
            .ToListAsync();

        var valueMap = values.ToDictionary(v => v.CustomFieldId, v => v.Value);

        return fields.Select(f => new CustomFieldValueDto(
            f.Id, f.Name, f.Type,
            valueMap.TryGetValue(f.Id, out var v) ? v : f.DefaultValue
        )).ToList();
    }

    public async Task SetForTaskAsync(Guid taskId, string userId, bool isAdmin, SetCustomFieldValueRequest request)
    {
        var task = await _db.Tasks
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(t => t.Id == taskId);
        if (task is null) throw new KeyNotFoundException("وظیفه یافت نشد");
        if (!isAdmin && !task.Project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        var field = await _db.CustomFieldDefinitions
            .FirstOrDefaultAsync(f => f.Id == request.CustomFieldId && f.ProjectId == task.ProjectId);
        if (field is null) throw new KeyNotFoundException("فیلد یافت نشد");

        var value = await _db.CustomFieldValues
            .FirstOrDefaultAsync(v => v.CustomFieldId == request.CustomFieldId && v.TaskId == taskId);

        if (value is null)
        {
            value = new CustomFieldValue
            {
                CustomFieldId = request.CustomFieldId,
                TaskId = taskId,
                Value = request.Value
            };
            _db.CustomFieldValues.Add(value);
        }
        else
        {
            value.Value = request.Value;
            value.UpdatedAt = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();
    }
}
