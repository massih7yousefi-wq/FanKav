namespace FanKav.Application.DTOs.Categories;

public record CategoryDto(
    Guid Id,
    string Name,
    string? Description,
    string? Color,
    DateTime CreatedAt,
    int ProjectCount);

public record CreateCategoryRequest(
    string Name,
    string? Description,
    string? Color);

public record UpdateCategoryRequest(
    string Name,
    string? Description,
    string? Color);
