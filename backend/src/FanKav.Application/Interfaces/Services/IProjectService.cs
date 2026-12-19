using FanKav.Application.DTOs.Projects;

namespace FanKav.Application.Interfaces.Services;

public interface IProjectService
{
    Task<List<ProjectDto>> ListAsync(string userId, bool isAdmin, Guid? categoryId, string? search);
    Task<ProjectDto?> GetAsync(Guid id, string userId, bool isAdmin);
    Task<ProjectDto> CreateAsync(string userId, CreateProjectRequest request);
    Task UpdateAsync(Guid id, string userId, bool isAdmin, UpdateProjectRequest request);
    Task DeleteAsync(Guid id, string userId, bool isAdmin);
}
