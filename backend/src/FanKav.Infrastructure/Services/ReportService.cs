using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Reports;
using FanKav.Application.Interfaces.Services;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class ReportService : IReportService
{
    private readonly ApplicationDbContext _db;

    public ReportService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<ProjectReportDto?> GetProjectReportAsync(Guid projectId, string userId, bool isAdmin)
    {
        var project = await _db.Projects
            .Include(p => p.Members)
            .FirstOrDefaultAsync(p => p.Id == projectId);

        if (project is null) return null;
        if (!isAdmin && !project.Members.Any(m => m.UserId == userId)) return null;

        var now = DateTime.UtcNow;

        var tasks = await _db.Tasks
            .Where(t => t.ProjectId == projectId)
            .Select(t => new
            {
                t.Id, t.Title, t.Status, t.Priority, t.DueDate,
                Assignees = t.Assignees.Select(a => new
                {
                    a.UserId,
                    FullName = a.User.FirstName + " " + a.User.LastName,
                    a.User.AvatarUrl
                }).ToList()
            })
            .ToListAsync();

        var totalTasks = tasks.Count;
        var doneTasks = tasks.Count(t => t.Status == Enums.TaskStatus.Done);
        var inProgress = tasks.Count(t => t.Status == Enums.TaskStatus.InProgress);
        var blocked = tasks.Count(t => t.Status == Enums.TaskStatus.Blocked);
        var overdue = tasks.Count(t =>
            t.DueDate.HasValue && t.DueDate.Value < now
            && t.Status != Enums.TaskStatus.Done
            && t.Status != Enums.TaskStatus.Cancelled);

        var completionPercent = totalTasks == 0 ? 0 : Math.Round((double)doneTasks / totalTasks * 100, 1);

        var byStatus = Enum.GetValues<Enums.TaskStatus>()
            .Select(s => new TaskStatusCountDto(s, tasks.Count(t => t.Status == s)))
            .Where(x => x.Count > 0)
            .ToList();

        var byPriority = Enum.GetValues<Enums.TaskPriority>()
            .Select(p => new TaskPriorityCountDto(p, tasks.Count(t => t.Priority == p)))
            .Where(x => x.Count > 0)
            .ToList();

        // Member performance
        var members = project.Members
            .Select(m => new
            {
                m.UserId,
                FullName = "",
                AvatarUrl = (string?)null
            })
            .ToList();

        // بارگذاری اطلاعات کاربران
        var userIds = project.Members.Select(m => m.UserId).ToList();
        var users = await _db.Users
            .Where(u => userIds.Contains(u.Id))
            .Select(u => new
            {
                u.Id,
                FullName = u.FirstName + " " + u.LastName,
                u.AvatarUrl
            })
            .ToListAsync();

        var memberPerformance = users.Select(u =>
        {
            var assignedTasks = tasks.Count(t => t.Assignees.Any(a => a.UserId == u.Id));
            var completedTasks = tasks.Count(t =>
                t.Assignees.Any(a => a.UserId == u.Id)
                && t.Status == Enums.TaskStatus.Done);
            var percent = assignedTasks == 0 ? 0 : Math.Round((double)completedTasks / assignedTasks * 100, 1);

            return new MemberPerformanceDto(
                u.Id, u.FullName, u.AvatarUrl,
                assignedTasks, completedTasks, percent);
        }).OrderByDescending(m => m.CompletedTasks).ToList();

        // Trend: ۳۰ روز گذشته
        var trend = new List<TaskTrendPointDto>();
        for (var d = 0; d < 30; d++)
        {
            var day = now.Date.AddDays(-29 + d);
            var nextDay = day.AddDays(1);

            var completed = await _db.TaskActivities
                .CountAsync(a => a.Task.ProjectId == projectId
                    && a.Action == Enums.TaskActivityType.StatusChanged
                    && a.NewValue == Enums.TaskStatus.Done.ToString()
                    && a.CreatedAt >= day && a.CreatedAt < nextDay);

            var created = await _db.Tasks
                .CountAsync(t => t.ProjectId == projectId
                    && t.CreatedAt >= day && t.CreatedAt < nextDay);

            trend.Add(new TaskTrendPointDto(day, completed, created));
        }

        // Upcoming tasks (next 14 days)
        var upcoming = tasks
            .Where(t => t.DueDate.HasValue
                && t.DueDate.Value >= now
                && t.DueDate.Value <= now.AddDays(14)
                && t.Status != Enums.TaskStatus.Done
                && t.Status != Enums.TaskStatus.Cancelled)
            .OrderBy(t => t.DueDate)
            .Take(20)
            .Select(t => new UpcomingTaskDto(
                t.Id, t.Title, t.DueDate, t.Status, t.Priority,
                t.Assignees.Select(a => a.FullName).ToList()))
            .ToList();

        return new ProjectReportDto(
            project.Id, project.Name,
            totalTasks, doneTasks, inProgress, overdue, blocked,
            completionPercent,
            byStatus, byPriority, memberPerformance, trend, upcoming);
    }

    public async Task<OverallReportDto> GetOverallReportAsync(string userId, bool isAdmin)
    {
        var now = DateTime.UtcNow;

        var projectQuery = _db.Projects.AsQueryable();
        if (!isAdmin)
            projectQuery = projectQuery.Where(p => p.Members.Any(m => m.UserId == userId));

        var projectIds = await projectQuery.Select(p => p.Id).ToListAsync();

        var taskQuery = _db.Tasks.Where(t => projectIds.Contains(t.ProjectId));
        var totalTasks = await taskQuery.CountAsync();
        var overdueTasks = await taskQuery.CountAsync(t =>
            t.DueDate.HasValue && t.DueDate.Value < now
            && t.Status != Enums.TaskStatus.Done
            && t.Status != Enums.TaskStatus.Cancelled);

        var dueThisWeek = await taskQuery.CountAsync(t =>
            t.DueDate.HasValue
            && t.DueDate.Value >= now
            && t.DueDate.Value <= now.AddDays(7)
            && t.Status != Enums.TaskStatus.Done
            && t.Status != Enums.TaskStatus.Cancelled);

        var totalUsers = isAdmin
            ? await _db.Users.CountAsync()
            : await _db.Users.CountAsync(u => _db.ProjectMembers.Any(m => m.UserId == u.Id && projectIds.Contains(m.ProjectId)));

        var projectSummaries = new List<ProjectSummaryDto>();
        foreach (var pid in projectIds.Take(20))
        {
            var p = await _db.Projects.FindAsync(pid);
            if (p is null) continue;

            var pTasks = await _db.Tasks.CountAsync(t => t.ProjectId == pid);
            var pDone = await _db.Tasks.CountAsync(t => t.ProjectId == pid && t.Status == Enums.TaskStatus.Done);
            var pPercent = pTasks == 0 ? 0 : Math.Round((double)pDone / pTasks * 100, 1);

            projectSummaries.Add(new ProjectSummaryDto(p.Id, p.Name, pTasks, pDone, pPercent));
        }

        return new OverallReportDto(
            projectIds.Count, totalTasks, totalUsers,
            overdueTasks, dueThisWeek, projectSummaries);
    }
}
