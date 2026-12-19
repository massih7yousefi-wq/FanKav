using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Projects;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class ProjectService : IProjectService
{
    private readonly ApplicationDbContext _db;

    public ProjectService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<List<ProjectDto>> ListAsync(string userId, bool isAdmin, Guid? categoryId, string? search)
    {
        var query = _db.Projects.AsQueryable();

        // پروژه‌های private فقط برای اعضا قابل مشاهده‌اند
        if (!isAdmin)
            query = query.Where(p => !p.IsPrivate || p.Members.Any(m => m.UserId == userId));

        if (!isAdmin)
            query = query.Where(p => p.Members.Any(m => m.UserId == userId));

        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            query = query.Where(p => p.Name.ToLower().Contains(s));
        }

        return await query
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new ProjectDto(
                p.Id, p.Name, p.Description, p.Color,
                p.CategoryId, p.Category.Name,
                p.StartDate, p.DueDate,
                p.CreatedById,
                p.CreatedBy.FirstName + " " + p.CreatedBy.LastName,
                p.CreatedAt,
                p.IsPrivate,
                p.Members.Count,
                p.Tasks.Count(t => !t.IsDeleted)))
            .ToListAsync();
    }

    public async Task<ProjectDto?> GetAsync(Guid id, string userId, bool isAdmin)
    {
        return await _db.Projects
            .Where(p => p.Id == id && (isAdmin || (!p.IsPrivate && p.Members.Any(m => m.UserId == userId))))
            .Select(p => new ProjectDto(
                p.Id, p.Name, p.Description, p.Color,
                p.CategoryId, p.Category.Name,
                p.StartDate, p.DueDate,
                p.CreatedById,
                p.CreatedBy.FirstName + " " + p.CreatedBy.LastName,
                p.CreatedAt,
                p.IsPrivate,
                p.Members.Count,
                p.Tasks.Count(t => !t.IsDeleted)))
            .FirstOrDefaultAsync();
    }

    public async Task<ProjectDto> CreateAsync(string userId, CreateProjectRequest request)
    {
        var category = await _db.Categories.FirstOrDefaultAsync(c => c.Id == request.CategoryId);
        if (category is null)
            throw new ArgumentException("دسته‌بندی انتخاب‌شده وجود ندارد");

        var project = new Project
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            Color = request.Color,
            CategoryId = request.CategoryId,
            StartDate = request.StartDate,
            DueDate = request.DueDate,
            CreatedById = userId,
            IsPrivate = request.IsPrivate
        };

        project.Members.Add(new ProjectMember { UserId = userId, Role = Enums.ProjectRole.Manager });

        var defaultBoard = new Board { Name = "برد اصلی", IsDefault = true };
        var defaultColumns = new (string Name, int Order, Enums.TaskStatus Status)[]
        {
            ("در انتظار شروع", 0, Enums.TaskStatus.Backlog),
            ("برای انجام", 1, Enums.TaskStatus.Todo),
            ("در حال انجام", 2, Enums.TaskStatus.InProgress),
            ("در انتظار بررسی", 3, Enums.TaskStatus.InReview),
            ("مسدود شده", 4, Enums.TaskStatus.Blocked),
            ("تکمیل شده", 5, Enums.TaskStatus.Done),
            ("لغو شده", 6, Enums.TaskStatus.Cancelled),
        };
        foreach (var col in defaultColumns)
        {
            defaultBoard.Columns.Add(new BoardColumn
            {
                Name = col.Name,
                Order = col.Order,
                Status = col.Status
            });
        }
        project.Boards.Add(defaultBoard);
        var defaultStatuses = new (string Name, string Color, int Order, bool IsFinal)[]
        {
            ("در انتظار شروع", "#6b7280", 0, false),
            ("برای انجام", "#3b82f6", 1, false),
            ("در حال انجام", "#f59e0b", 2, false),
            ("در انتظار بررسی", "#8b5cf6", 3, false),
            ("مسدود شده", "#ef4444", 4, false),
            ("تکمیل شده", "#10b981", 5, true),
            ("لغو شده", "#6b7280", 6, true),
        };
        var statusDefEntities = defaultStatuses.Select(s => new Domain.Entities.TaskStatusDefinition
        {
            ProjectId = project.Id,
            Name = s.Name,
            Color = s.Color,
            Order = s.Order,
            IsDefault = true,
            IsFinal = s.IsFinal
        }).ToList();
        _db.TaskStatusDefinitions.AddRange(statusDefEntities);

        _db.Projects.Add(project);
        await _db.SaveChangesAsync();

        return new ProjectDto(
            project.Id, project.Name, project.Description, project.Color,
            project.CategoryId, category.Name,
            project.StartDate, project.DueDate,
            project.CreatedById, "",
            project.CreatedAt,
            project.IsPrivate,
            project.Members.Count, 0);
    }

    public async Task UpdateAsync(Guid id, string userId, bool isAdmin, UpdateProjectRequest request)
    {
        var project = await _db.Projects
            .Include(p => p.Members)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (project is null) throw new KeyNotFoundException("پروژه یافت نشد");

        if (!isAdmin && !project.Members.Any(m => m.UserId == userId && m.Role == Enums.ProjectRole.Manager))
            throw new UnauthorizedAccessException("فقط مدیر پروژه می‌تواند آن را ویرایش کند");

        var categoryExists = await _db.Categories.AnyAsync(c => c.Id == request.CategoryId);
        if (!categoryExists)
            throw new ArgumentException("دسته‌بندی انتخاب‌شده وجود ندارد");

        project.Name = request.Name.Trim();
        project.Description = request.Description?.Trim();
        project.Color = request.Color;
        project.CategoryId = request.CategoryId;
        project.StartDate = request.StartDate;
        project.DueDate = request.DueDate;
        project.IsPrivate = request.IsPrivate;

        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid id, string userId, bool isAdmin)
    {
        if (!isAdmin) throw new UnauthorizedAccessException("فقط مدیر سیستم می‌تواند پروژه را حذف کند");

        var project = await _db.Projects.FirstOrDefaultAsync(p => p.Id == id);
        if (project is null) throw new KeyNotFoundException("پروژه یافت نشد");

        project.IsDeleted = true;
        project.DeletedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }
}


