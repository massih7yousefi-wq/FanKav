using FanKav.Application.DTOs.CustomFields;

namespace FanKav.Application.Interfaces.Services;

public interface ICustomFieldService
{
    Task<List<CustomFieldDefinitionDto>> ListForProjectAsync(Guid projectId, string userId, bool isAdmin);
    Task<CustomFieldDefinitionDto> CreateAsync(Guid projectId, string userId, bool isAdmin, CreateCustomFieldRequest request);
    Task UpdateAsync(Guid projectId, Guid id, string userId, bool isAdmin, UpdateCustomFieldRequest request);
    Task DeleteAsync(Guid projectId, Guid id, string userId, bool isAdmin);

    Task<List<CustomFieldValueDto>> GetForTaskAsync(Guid taskId, string userId, bool isAdmin);
    Task SetForTaskAsync(Guid taskId, string userId, bool isAdmin, SetCustomFieldValueRequest request);
}
