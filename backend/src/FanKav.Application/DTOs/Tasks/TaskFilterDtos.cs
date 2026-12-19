using Enums = FanKav.Domain.Enums;

namespace FanKav.Application.DTOs.Tasks;

public enum TaskSortBy
{
    UpdatedAtDesc = 0,
    UpdatedAtAsc = 1,
    CreatedAtDesc = 2,
    CreatedAtAsc = 3,
    DueDateAsc = 4,
    DueDateDesc = 5,
    PriorityDesc = 6,
    PriorityAsc = 7,
    TitleAsc = 8,
    TitleDesc = 9
}

public record TaskFilterRequest
{
    public Guid? ProjectId { get; init; }
    public List<Guid>? ProjectIds { get; init; }
    public Enums.TaskStatus? Status { get; init; }
    public List<Enums.TaskStatus>? Statuses { get; init; }
    public Enums.TaskPriority? Priority { get; init; }
    public List<Enums.TaskPriority>? Priorities { get; init; }
    public string? AssigneeId { get; init; }
    public List<string>? AssigneeIds { get; init; }
    public string? ReporterId { get; init; }
    public string? Search { get; init; }
    public List<string>? Labels { get; init; }
    public DateTime? DueDateFrom { get; init; }
    public DateTime? DueDateTo { get; init; }
    public DateTime? StartDateFrom { get; init; }
    public DateTime? StartDateTo { get; init; }
    public bool? OverdueOnly { get; init; }
    public bool? UpcomingOnly { get; init; }
    public bool? CompletedOnly { get; init; }
    public bool? UnassignedOnly { get; init; }
    public bool? CreatedByMe { get; init; }
    public bool? AssignedToMe { get; init; }
    public Guid? ParentTaskId { get; init; }
    public bool? RootTasksOnly { get; init; }
    public TaskSortBy SortBy { get; init; } = TaskSortBy.UpdatedAtDesc;
    public int Page { get; init; } = 1;
    public int PageSize { get; init; } = 50;
}

public record TaskListPagedDto(
    List<TaskListItemDto> Items,
    int TotalCount,
    int Page,
    int PageSize);
