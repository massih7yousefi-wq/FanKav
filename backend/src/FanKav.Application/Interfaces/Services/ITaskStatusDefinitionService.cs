using FanKav.Application.DTOs.StatusDefinitions;

namespace FanKav.Application.Interfaces.Services;

public interface ITaskStatusDefinitionService
{
    Task<List<StatusDefinitionDto>> ListForProjectAsync(Guid projectId, string userId, bool isAdmin);
    Task<StatusDefinitionDto> CreateAsync(Guid projectId, string userId, bool isAdmin, CreateStatusDefinitionRequest request);
    Task UpdateAsync(Guid projectId, Guid id, string userId, bool isAdmin, UpdateStatusDefinitionRequest request);
    Task DeleteAsync(Guid projectId, Guid id, string userId, bool isAdmin);
}
