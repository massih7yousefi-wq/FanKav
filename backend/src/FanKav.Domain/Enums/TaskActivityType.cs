namespace FanKav.Domain.Enums;

public enum TaskActivityType
{
    Created = 0,
    StatusChanged = 1,
    PriorityChanged = 2,
    AssigneeAdded = 3,
    AssigneeRemoved = 4,
    DeadlineChanged = 5,
    StartDateChanged = 6,
    CommentAdded = 7,
    CommentDeleted = 8,
    ChecklistItemAdded = 9,
    ChecklistItemToggled = 10,
    ChecklistItemDeleted = 11,
    AttachmentAdded = 12,
    AttachmentDeleted = 13,
    TitleChanged = 14,
    DescriptionChanged = 15,
    LabelAdded = 16,
    LabelRemoved = 17
}
