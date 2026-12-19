using Enums = FanKav.Domain.Enums;

namespace FanKav.Application.DTOs.Tasks;

public record TaskDependencyDto(
    Guid Id,
    Guid TaskId,
    string TaskTitle,
    Guid DependsOnTaskId,
    string DependsOnTaskTitle,
    Enums.TaskDependencyType Type,
    Enums.TaskStatus DependsOnTaskStatus,
    DateTime CreatedAt);

public record CreateDependencyRequest(
    Guid DependsOnTaskId,
    Enums.TaskDependencyType Type);

public record TaskBlockedStatusDto(
    bool IsBlocked,
    List<TaskDependencyDto> BlockingDependencies);
