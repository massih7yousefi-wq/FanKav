using FanKav.Application.DTOs.Users;
using FanKav.Application.Interfaces;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class UserService : IUserService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly ApplicationDbContext _db;
    private readonly IImageService _imageService;

    public UserService(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        ApplicationDbContext db,
        IImageService imageService)
    {
        _userManager = userManager;
        _roleManager = roleManager;
        _db = db;
        _imageService = imageService;
    }

    private static UserListItemDto ToDto(ApplicationUser u, IList<string> roles) =>
        new(u.Id, u.Email ?? "", u.FullName, u.AvatarUrl, u.PhoneNumber,
            roles, u.CreatedAt, u.LastLoginAt);

    public async Task<List<UserListItemDto>> ListAsync(string? search, int page, int pageSize)
    {
        if (page < 1) page = 1;
        if (pageSize < 1 || pageSize > 100) pageSize = 20;

        var query = _userManager.Users.AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            query = query.Where(u =>
                u.Email!.ToLower().Contains(s) ||
                u.FirstName.ToLower().Contains(s) ||
                u.LastName.ToLower().Contains(s) ||
                (u.PhoneNumber != null && u.PhoneNumber.Contains(s)));
        }

        var users = await query
            .OrderByDescending(u => u.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var result = new List<UserListItemDto>();
        foreach (var u in users)
        {
            var roles = await _userManager.GetRolesAsync(u);
            result.Add(ToDto(u, roles));
        }
        return result;
    }

    public async Task<UserListItemDto?> GetAsync(string id)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user is null) return null;
        var roles = await _userManager.GetRolesAsync(user);
        return ToDto(user, roles);
    }

    public async Task<UserListItemDto> CreateAsync(CreateUserRequest request)
    {
        if (!await _roleManager.RoleExistsAsync(request.Role))
            throw new ArgumentException($"نقش '{request.Role}' وجود ندارد");

        var user = new ApplicationUser
        {
            UserName = request.Email,
            Email = request.Email,
            FirstName = request.FirstName,
            LastName = request.LastName,
            PhoneNumber = request.PhoneNumber,
            EmailConfirmed = true
        };

        var result = await _userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
            throw new InvalidOperationException(string.Join(" | ", result.Errors.Select(e => e.Description)));

        await _userManager.AddToRoleAsync(user, request.Role);
        return ToDto(user, new List<string> { request.Role });
    }

    public async Task UpdateAsync(string id, UpdateUserRequest request)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user is null) throw new KeyNotFoundException("کاربر یافت نشد");

        user.FirstName = request.FirstName;
        user.LastName = request.LastName;
        user.PhoneNumber = request.PhoneNumber;

        if (!string.Equals(user.Email, request.Email, StringComparison.OrdinalIgnoreCase))
        {
            var emailResult = await _userManager.SetEmailAsync(user, request.Email);
            if (!emailResult.Succeeded)
                throw new InvalidOperationException(string.Join(" | ", emailResult.Errors.Select(e => e.Description)));
            user.UserName = request.Email;
        }

        var updateResult = await _userManager.UpdateAsync(user);
        if (!updateResult.Succeeded)
            throw new InvalidOperationException(string.Join(" | ", updateResult.Errors.Select(e => e.Description)));

        var currentRoles = await _userManager.GetRolesAsync(user);
        if (!currentRoles.Contains(request.Role))
        {
            await _userManager.RemoveFromRolesAsync(user, currentRoles);
            if (await _roleManager.RoleExistsAsync(request.Role))
                await _userManager.AddToRoleAsync(user, request.Role);
        }

        if (!string.IsNullOrWhiteSpace(request.NewPassword))
        {
            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            var passResult = await _userManager.ResetPasswordAsync(user, token, request.NewPassword);
            if (!passResult.Succeeded)
                throw new InvalidOperationException(string.Join(" | ", passResult.Errors.Select(e => e.Description)));
        }
    }

    public async Task DeleteAsync(string id)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user is null) throw new KeyNotFoundException("کاربر یافت نشد");

        await _userManager.DeleteAsync(user);
    }

    public async Task<UserListItemDto?> GetProfileAsync(string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null) return null;
        var roles = await _userManager.GetRolesAsync(user);
        return ToDto(user, roles);
    }

    public async Task UpdateProfileAsync(string userId, UpdateProfileRequest request)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null) throw new KeyNotFoundException("کاربر یافت نشد");

        user.FirstName = request.FirstName;
        user.LastName = request.LastName;
        user.PhoneNumber = request.PhoneNumber;

        if (!string.Equals(user.Email, request.Email, StringComparison.OrdinalIgnoreCase))
        {
            var emailResult = await _userManager.SetEmailAsync(user, request.Email);
            if (!emailResult.Succeeded)
                throw new InvalidOperationException(string.Join(" | ", emailResult.Errors.Select(e => e.Description)));
            user.UserName = request.Email;
        }

        var updateResult = await _userManager.UpdateAsync(user);
        if (!updateResult.Succeeded)
            throw new InvalidOperationException(string.Join(" | ", updateResult.Errors.Select(e => e.Description)));
    }

    public async Task<string> UploadMyAvatarAsync(string userId, Stream stream, string fileName, string contentType)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null) throw new KeyNotFoundException("کاربر یافت نشد");

        var path = await _imageService.SaveAvatarFromStreamAsync(userId, stream, fileName, contentType);
        user.AvatarUrl = path;
        await _userManager.UpdateAsync(user);
        return path;
    }

    public async Task DeleteMyAvatarAsync(string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null) throw new KeyNotFoundException("کاربر یافت نشد");

        await _imageService.DeleteAvatarAsync(userId);
        user.AvatarUrl = null;
        await _userManager.UpdateAsync(user);
    }
}
