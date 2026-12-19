namespace FanKav.Application.DTOs.SavedViews;

public record SavedViewDto(
    Guid Id,
    string Name,
    string? FilterJson,
    Guid? ProjectId,
    bool IsDefault,
    DateTime CreatedAt);

public record CreateSavedViewRequest(
    string Name,
    string? FilterJson,
    Guid? ProjectId,
    bool IsDefault);

public record UpdateSavedViewRequest(
    string Name,
    string? FilterJson,
    bool IsDefault);
