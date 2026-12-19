using FanKav.Application.DTOs.Users;

namespace FanKav.Application.Interfaces.Services;

public interface IUserService
{
    Task<List<UserListItemDto>> ListAsync(string? search, int page, int pageSize);
    Task<UserListItemDto?> GetAsync(string id);
    Task<UserListItemDto> CreateAsync(CreateUserRequest request);
    Task UpdateAsync(string id, UpdateUserRequest request);
    Task DeleteAsync(string id);

    Task<UserListItemDto?> GetProfileAsync(string userId);
    Task UpdateProfileAsync(string userId, UpdateProfileRequest request);
    Task<string> UploadMyAvatarAsync(string userId, Stream stream, string fileName, string contentType);
    Task DeleteMyAvatarAsync(string userId);
}
