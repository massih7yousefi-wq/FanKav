using FanKav.Application.DTOs.Auth;
using FanKav.Application.Interfaces;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace FanKav.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ApplicationDbContext _db;
    private readonly ITokenService _tokenService;
    private readonly IConfiguration _config;

    public AuthService(
        UserManager<ApplicationUser> userManager,
        ApplicationDbContext db,
        ITokenService tokenService,
        IConfiguration config)
    {
        _userManager = userManager;
        _db = db;
        _tokenService = tokenService;
        _config = config;
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, string? ipAddress)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user is null || !await _userManager.CheckPasswordAsync(user, request.Password))
            throw new UnauthorizedAccessException("ایمیل یا رمز عبور اشتباه است");

        return await IssueTokensAsync(user, ipAddress, oldToken: null);
    }

    public async Task<AuthResponse> RefreshAsync(RefreshRequest request, string? ipAddress)
    {
        var hash = _tokenService.HashToken(request.RefreshToken);
        var stored = await _db.RefreshTokens
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.TokenHash == hash);

        if (stored is null || !stored.IsActive)
            throw new UnauthorizedAccessException("Refresh token نامعتبر است");

        stored.RevokedAt = DateTime.UtcNow;
        stored.RevokedByIp = ipAddress;

        return await IssueTokensAsync(stored.User, ipAddress, oldToken: stored);
    }

    public async Task LogoutAsync(RefreshRequest request, string? ipAddress)
    {
        var hash = _tokenService.HashToken(request.RefreshToken);
        var stored = await _db.RefreshTokens.FirstOrDefaultAsync(t => t.TokenHash == hash);
        if (stored is null || !stored.IsActive) return;

        stored.RevokedAt = DateTime.UtcNow;
        stored.RevokedByIp = ipAddress;
        await _db.SaveChangesAsync();
    }

    public async Task ChangePasswordAsync(string userId, ChangePasswordRequest request, string? ipAddress)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null) throw new UnauthorizedAccessException();

        var result = await _userManager.ChangePasswordAsync(user, request.CurrentPassword, request.NewPassword);
        if (!result.Succeeded)
            throw new InvalidOperationException(string.Join(" | ", result.Errors.Select(e => e.Description)));

        // Revoke all active refresh tokens
        var active = await _db.RefreshTokens
            .Where(t => t.UserId == userId && t.RevokedAt == null && t.ExpiresAt > DateTime.UtcNow)
            .ToListAsync();
        foreach (var t in active)
        {
            t.RevokedAt = DateTime.UtcNow;
            t.RevokedByIp = ipAddress;
        }
        await _db.SaveChangesAsync();
    }

    private async Task<AuthResponse> IssueTokensAsync(ApplicationUser user, string? ipAddress, RefreshToken? oldToken)
    {
        var roles = await _userManager.GetRolesAsync(user);
        var accessToken = _tokenService.GenerateAccessToken(user, roles);
        var refreshToken = _tokenService.GenerateRefreshToken();
        var refreshHash = _tokenService.HashToken(refreshToken);

        var days = double.Parse(_config["Jwt:RefreshTokenDays"] ?? "7", System.Globalization.CultureInfo.InvariantCulture);

        var entity = new RefreshToken
        {
            UserId = user.Id,
            TokenHash = refreshHash,
            ExpiresAt = DateTime.UtcNow.AddDays(days),
            CreatedByIp = ipAddress
        };
        _db.RefreshTokens.Add(entity);

        if (oldToken is not null)
            oldToken.ReplacedByTokenHash = refreshHash;

        user.LastLoginAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        var minutes = int.Parse(_config["Jwt:AccessTokenMinutes"] ?? "30");

        return new AuthResponse(
            accessToken,
            refreshToken,
            DateTime.UtcNow.AddMinutes(minutes),
            new UserInfo(user.Id, user.Email ?? "", user.FullName, user.AvatarUrl, roles.ToList()));
    }
}
