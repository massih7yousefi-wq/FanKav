using Enums = FanKav.Domain.Enums;

namespace FanKav.Application.DTOs.Tasks;

public record TaskListItemDto(
    Guid Id,
    string Title,
    string? Description,
    Guid ProjectId,
    string ProjectName,
    Enums.TaskStatus Status,
    Enums.TaskPriority Priority,
    DateTime? StartDate,
    DateTime? DueDate,
    List<TaskAssigneeDto> Assignees,
    List<TaskLabelDto> Labels,
    int ChecklistTotal,
    int ChecklistDone,
    DateTime CreatedAt,
    DateTime UpdatedAt);

public record TaskDetailDto(
    Guid Id,
    string Title,
    string? Description,
    Guid ProjectId,
    string ProjectName,
    Guid? BoardColumnId,
    Enums.TaskStatus Status,
    Enums.TaskPriority Priority,
    string ReporterId,
    string ReporterName,
    DateTime? StartDate,
    DateTime? DueDate,
    DateTime? ReminderAt,
    int? EstimatedMinutes,
    int? ActualMinutes,
    Guid? ParentTaskId,
    string? ParentTaskTitle,
    List<TaskAssigneeDto> Assignees,
    List<TaskLabelDto> Labels,
    List<TaskChecklistItemDto> ChecklistItems,
    List<TaskCommentDto> Comments,
    List<TaskAttachmentDto> Attachments,
    List<TaskActivityDto> Activities,
    List<TaskSubtaskDto> Subtasks,
    DateTime CreatedAt,
    DateTime UpdatedAt);

public record TaskAssigneeDto(string UserId, string FullName, string? AvatarUrl);

public record TaskLabelDto(Guid Id, string Name, string? Color);

public record TaskChecklistItemDto(Guid Id, string Text, bool IsDone, int Order);

public record TaskCommentDto(
    Guid Id,
    string AuthorId,
    string AuthorName,
    string? AuthorAvatar,
    string Body,
    Guid? ParentCommentId,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    List<TaskCommentDto> Replies);

public record TaskAttachmentDto(
    Guid Id,
    string FileName,
    string FilePath,
    long FileSizeBytes,
    string ContentType,
    string UploadedByName,
    DateTime UploadedAt);

public record TaskActivityDto(
    Guid Id,
    string UserId,
    string UserName,
    Enums.TaskActivityType Action,
    string? OldValue,
    string? NewValue,
    DateTime CreatedAt);

public record TaskSubtaskDto(
    Guid Id,
    string Title,
    Enums.TaskStatus Status,
    Enums.TaskPriority Priority,
    DateTime? DueDate);

public record CreateTaskRequest(
    string Title,
    string? Description,
    Guid ProjectId,
    Guid? BoardColumnId,
    Enums.TaskStatus Status,
    Enums.TaskPriority Priority,
    List<string> AssigneeIds,
    DateTime? StartDate,
    DateTime? DueDate,
    DateTime? ReminderAt,
    int? EstimatedMinutes,
    List<TaskLabelInput> Labels,
    Guid? ParentTaskId,
    List<TaskChecklistItemInput> ChecklistItems);

public record TaskLabelInput(string Name, string? Color);

public record TaskChecklistItemInput(string Text);

public record UpdateTaskRequest(
    string Title,
    string? Description,
    Guid? BoardColumnId,
    Enums.TaskStatus Status,
    Enums.TaskPriority Priority,
    List<string> AssigneeIds,
    DateTime? StartDate,
    DateTime? DueDate,
    DateTime? ReminderAt,
    int? EstimatedMinutes,
    int? ActualMinutes,
    List<TaskLabelInput> Labels,
    Guid? ParentTaskId);

public record ChangeTaskStatusRequest(Enums.TaskStatus Status, Guid? BoardColumnId);

public record AddChecklistItemRequest(string Text);

public record ToggleChecklistItemRequest(bool IsDone);

public record AddCommentRequest(string Body, Guid? ParentCommentId);

public record UpdateCommentRequest(string Body);
