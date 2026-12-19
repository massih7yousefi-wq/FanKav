using FanKav.Application.DTOs.Auth;

namespace FanKav.Application.Interfaces.Services;

public interface IAuthService
{
    Task<AuthResponse> LoginAsync(LoginRequest request, string? ipAddress);
    Task<AuthResponse> RefreshAsync(RefreshRequest request, string? ipAddress);
    Task LogoutAsync(RefreshRequest request, string? ipAddress);
    Task ChangePasswordAsync(string userId, ChangePasswordRequest request, string? ipAddress);
}
