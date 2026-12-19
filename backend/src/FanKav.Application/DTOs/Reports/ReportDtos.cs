using Enums = FanKav.Domain.Enums;

namespace FanKav.Application.DTOs.Reports;

public record ProjectReportDto(
    Guid ProjectId,
    string ProjectName,
    int TotalTasks,
    int DoneTasks,
    int InProgressTasks,
    int OverdueTasks,
    int BlockedTasks,
    double CompletionPercent,
    List<TaskStatusCountDto> ByStatus,
    List<TaskPriorityCountDto> ByPriority,
    List<MemberPerformanceDto> MemberPerformance,
    List<TaskTrendPointDto> CompletionTrend,
    List<UpcomingTaskDto> UpcomingTasks);

public record TaskStatusCountDto(Enums.TaskStatus Status, int Count);
public record TaskPriorityCountDto(Enums.TaskPriority Priority, int Count);

public record MemberPerformanceDto(
    string UserId,
    string FullName,
    string? AvatarUrl,
    int AssignedTasks,
    int CompletedTasks,
    double CompletionPercent);

public record TaskTrendPointDto(DateTime Date, int Completed, int Created);

public record UpcomingTaskDto(
    Guid TaskId,
    string Title,
    DateTime? DueDate,
    Enums.TaskStatus Status,
    Enums.TaskPriority Priority,
    List<string> AssigneeNames);

public record OverallReportDto(
    int TotalProjects,
    int TotalTasks,
    int TotalUsers,
    int OverdueTasks,
    int DueThisWeek,
    List<ProjectSummaryDto> Projects);

public record ProjectSummaryDto(
    Guid ProjectId,
    string ProjectName,
    int TotalTasks,
    int DoneTasks,
    double CompletionPercent);
