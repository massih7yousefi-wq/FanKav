namespace FanKav.Application.DTOs.StatusDefinitions;

public record StatusDefinitionDto(
    Guid Id,
    Guid ProjectId,
    string Name,
    string Color,
    int Order,
    bool IsDefault,
    bool IsFinal,
    DateTime CreatedAt);

public record CreateStatusDefinitionRequest(
    string Name,
    string Color,
    int Order,
    bool IsFinal = false);

public record UpdateStatusDefinitionRequest(
    string Name,
    string Color,
    int Order,
    bool IsFinal);
