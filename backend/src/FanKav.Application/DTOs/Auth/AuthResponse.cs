namespace FanKav.Application.DTOs.Auth;

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    DateTime AccessTokenExpiresAt,
    UserInfo User);

public record UserInfo(
    string Id,
    string Email,
    string FullName,
    string? AvatarUrl,
    IList<string> Roles);
