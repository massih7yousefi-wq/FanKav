using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Tasks;

namespace FanKav.Application.DTOs.Templates;

public record TaskTemplateDto(
    Guid Id,
    Guid ProjectId,
    string Name,
    string? Description,
    string Title,
    string? TaskDescription,
    Enums.TaskPriority Priority,
    int? EstimatedMinutes,
    List<TaskLabelInput> Labels,
    List<string> ChecklistItems,
    string CreatedById,
    string CreatedByName,
    DateTime CreatedAt);

public record CreateTaskTemplateRequest(
    string Name,
    string? Description,
    string Title,
    string? TaskDescription,
    Enums.TaskPriority Priority,
    int? EstimatedMinutes,
    List<TaskLabelInput> Labels,
    List<string> ChecklistItems);

public record UpdateTaskTemplateRequest(
    string Name,
    string? Description,
    string Title,
    string? TaskDescription,
    Enums.TaskPriority Priority,
    int? EstimatedMinutes,
    List<TaskLabelInput> Labels,
    List<string> ChecklistItems);

public record ApplyTemplateRequest(
    Guid? AssigneeId = null,
    DateTime? DueDate = null);
