using FanKav.Domain.Entities;

namespace FanKav.Application.DTOs.CustomFields;

public record CustomFieldDefinitionDto(
    Guid Id,
    Guid ProjectId,
    string Name,
    string? Description,
    CustomFieldType Type,
    bool IsRequired,
    int Order,
    List<string>? Options,
    string? DefaultValue,
    DateTime CreatedAt);

public record CreateCustomFieldRequest(
    string Name,
    string? Description,
    CustomFieldType Type,
    bool IsRequired,
    int Order,
    List<string>? Options,
    string? DefaultValue);

public record UpdateCustomFieldRequest(
    string Name,
    string? Description,
    CustomFieldType Type,
    bool IsRequired,
    int Order,
    List<string>? Options,
    string? DefaultValue);

public record CustomFieldValueDto(
    Guid CustomFieldId,
    string Name,
    CustomFieldType Type,
    string? Value);

public record SetCustomFieldValueRequest(
    Guid CustomFieldId,
    string? Value);
