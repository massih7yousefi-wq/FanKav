using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Tasks;

namespace FanKav.Application.DTOs.Gantt;

public record GanttTaskDto(
    Guid Id,
    string Title,
    Enums.TaskStatus Status,
    Enums.TaskPriority Priority,
    DateTime? StartDate,
    DateTime? DueDate,
    int? EstimatedMinutes,
    int? ActualMinutes,
    double ProgressPercent,
    Guid? ParentTaskId,
    string? ParentTaskTitle,
    Guid? BoardColumnId,
    List<GanttDependencyDto> Dependencies,
    List<TaskAssigneeDto> Assignees);

public record GanttDependencyDto(
    Guid Id,
    Guid DependsOnTaskId,
    string DependsOnTaskTitle,
    Enums.TaskDependencyType Type);

public record GanttResponseDto(
    Guid ProjectId,
    string ProjectName,
    DateTime? ProjectStartDate,
    DateTime? ProjectDueDate,
    DateTime ViewStartDate,
    DateTime ViewEndDate,
    List<GanttTaskDto> Tasks);
