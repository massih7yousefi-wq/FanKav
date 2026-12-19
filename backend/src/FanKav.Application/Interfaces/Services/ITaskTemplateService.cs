using FanKav.Application.DTOs.Templates;

namespace FanKav.Application.Interfaces.Services;

public interface ITaskTemplateService
{
    Task<List<TaskTemplateDto>> ListForProjectAsync(Guid projectId, string userId, bool isAdmin);
    Task<TaskTemplateDto> CreateAsync(Guid projectId, string userId, bool isAdmin, CreateTaskTemplateRequest request);
    Task UpdateAsync(Guid projectId, Guid id, string userId, bool isAdmin, UpdateTaskTemplateRequest request);
    Task DeleteAsync(Guid projectId, Guid id, string userId, bool isAdmin);
    Task<Guid> ApplyAsync(Guid templateId, string userId, bool isAdmin, ApplyTemplateRequest request);
}
