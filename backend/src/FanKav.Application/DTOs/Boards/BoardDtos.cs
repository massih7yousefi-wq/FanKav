using Enums = FanKav.Domain.Enums;

namespace FanKav.Application.DTOs.Boards;

public record BoardDto(
    Guid Id,
    Guid ProjectId,
    string Name,
    bool IsDefault,
    List<BoardColumnDto> Columns);

public record BoardColumnDto(
    Guid Id,
    string Name,
    int Order,
    Enums.TaskStatus Status,
    int? WipLimit,
    int TaskCount);

public record CreateBoardRequest(string Name);

public record UpdateBoardRequest(string Name);

public record CreateBoardColumnRequest(
    string Name,
    Enums.TaskStatus Status,
    int? WipLimit);

public record UpdateBoardColumnRequest(
    string Name,
    Enums.TaskStatus Status,
    int? WipLimit);

public record ReorderColumnsRequest(List<Guid> ColumnIds);

public record MoveTaskRequest(
    Guid TaskId,
    Guid TargetColumnId,
    int NewOrder);
