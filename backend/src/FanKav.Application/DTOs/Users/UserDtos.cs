namespace FanKav.Application.DTOs.Users;

public record UserListItemDto(
    string Id,
    string Email,
    string FullName,
    string? AvatarUrl,
    string? PhoneNumber,
    IList<string> Roles,
    DateTime CreatedAt,
    DateTime? LastLoginAt);

public record CreateUserRequest(
    string Email,
    string Password,
    string FirstName,
    string LastName,
    string Role,
    string? PhoneNumber);

public record UpdateUserRequest(
    string FirstName,
    string LastName,
    string Email,
    string? PhoneNumber,
    string Role,
    string? NewPassword);

public record UpdateProfileRequest(
    string FirstName,
    string LastName,
    string Email,
    string? PhoneNumber);
