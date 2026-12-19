using Enums = FanKav.Domain.Enums;

namespace FanKav.Application.DTOs.Projects;

public record ProjectDto(
    Guid Id,
    string Name,
    string? Description,
    string? Color,
    Guid CategoryId,
    string CategoryName,
    DateTime? StartDate,
    DateTime? DueDate,
    string CreatedById,
    string CreatedByName,
    DateTime CreatedAt,
    bool IsPrivate,
    int MemberCount,
    int TaskCount);

public record ProjectMemberDto(
    Guid Id,
    string UserId,
    string UserFullName,
    string UserEmail,
    string? AvatarUrl,
    Enums.ProjectRole Role,
    DateTime JoinedAt);

public record CreateProjectRequest(
    string Name,
    string? Description,
    string? Color,
    Guid CategoryId,
    DateTime? StartDate,
    DateTime? DueDate, bool IsPrivate = false);

public record UpdateProjectRequest(
    string Name,
    string? Description,
    string? Color,
    Guid CategoryId,
    DateTime? StartDate,
    DateTime? DueDate, bool IsPrivate = false);

public record AddProjectMemberRequest(
    string UserId,
    Enums.ProjectRole Role);


