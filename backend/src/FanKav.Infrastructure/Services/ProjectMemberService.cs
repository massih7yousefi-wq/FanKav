using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Projects;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class ProjectMemberService : IProjectMemberService
{
    private readonly ApplicationDbContext _db;
    private readonly UserManager<ApplicationUser> _userManager;

    public ProjectMemberService(ApplicationDbContext db, UserManager<ApplicationUser> userManager)
    {
        _db = db;
        _userManager = userManager;
    }

    private async Task<Project> GetProjectOrThrowAsync(Guid projectId)
    {
        var project = await _db.Projects
            .Include(p => p.Members)
            .FirstOrDefaultAsync(p => p.Id == projectId);

        if (project is null) throw new KeyNotFoundException("پروژه یافت نشد");
        return project;
    }

    private static void EnsureManagerOrAdmin(Project project, string userId, bool isAdmin)
    {
        if (isAdmin) return;
        if (!project.Members.Any(m => m.UserId == userId && m.Role == Enums.ProjectRole.Manager))
            throw new UnauthorizedAccessException("فقط مدیر پروژه دسترسی دارد");
    }

    public async Task<List<ProjectMemberDto>> GetMembersAsync(Guid projectId, string userId, bool isAdmin)
    {
        var project = await GetProjectOrThrowAsync(projectId);

        if (!isAdmin && !project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        return await _db.ProjectMembers
            .Where(m => m.ProjectId == projectId)
            .OrderBy(m => m.Role)
            .Select(m => new ProjectMemberDto(
                m.Id, m.UserId,
                m.User.FirstName + " " + m.User.LastName,
                m.User.Email ?? "",
                m.User.AvatarUrl,
                m.Role, m.JoinedAt))
            .ToListAsync();
    }

    public async Task<ProjectMemberDto> AddAsync(Guid projectId, string userId, bool isAdmin, AddProjectMemberRequest request)
    {
        var project = await GetProjectOrThrowAsync(projectId);
        EnsureManagerOrAdmin(project, userId, isAdmin);

        var user = await _userManager.FindByIdAsync(request.UserId);
        if (user is null) throw new ArgumentException("کاربر انتخابی وجود ندارد");

        if (project.Members.Any(m => m.UserId == request.UserId))
            throw new InvalidOperationException("این کاربر قبلاً عضو این پروژه است");

        var member = new ProjectMember
        {
            ProjectId = projectId,
            UserId = request.UserId,
            Role = request.Role
        };

        _db.ProjectMembers.Add(member);
        await _db.SaveChangesAsync();

        return new ProjectMemberDto(
            member.Id, member.UserId,
            user.FirstName + " " + user.LastName,
            user.Email ?? "",
            user.AvatarUrl,
            member.Role, member.JoinedAt);
    }

    public async Task UpdateRoleAsync(Guid projectId, Guid memberId, string userId, bool isAdmin, Enums.ProjectRole role)
    {
        var project = await GetProjectOrThrowAsync(projectId);
        EnsureManagerOrAdmin(project, userId, isAdmin);

        var member = project.Members.FirstOrDefault(m => m.Id == memberId);
        if (member is null) throw new KeyNotFoundException("عضو یافت نشد");

        if (member.Role == Enums.ProjectRole.Manager && role != Enums.ProjectRole.Manager)
        {
            var managerCount = project.Members.Count(m => m.Role == Enums.ProjectRole.Manager);
            if (managerCount <= 1)
                throw new InvalidOperationException("حداقل یک مدیر در پروژه باید باقی بماند");
        }

        member.Role = role;
        await _db.SaveChangesAsync();
    }

    public async Task RemoveAsync(Guid projectId, Guid memberId, string userId, bool isAdmin)
    {
        var project = await GetProjectOrThrowAsync(projectId);
        EnsureManagerOrAdmin(project, userId, isAdmin);

        var member = project.Members.FirstOrDefault(m => m.Id == memberId);
        if (member is null) throw new KeyNotFoundException("عضو یافت نشد");

        if (member.Role == Enums.ProjectRole.Manager)
        {
            var managerCount = project.Members.Count(m => m.Role == Enums.ProjectRole.Manager);
            if (managerCount <= 1)
                throw new InvalidOperationException("حداقل یک مدیر در پروژه باید باقی بماند");
        }

        _db.ProjectMembers.Remove(member);
        await _db.SaveChangesAsync();
    }
}
