using FanKav.Application.DTOs.SavedViews;

namespace FanKav.Application.Interfaces.Services;

public interface ISavedViewService
{
    Task<List<SavedViewDto>> ListAsync(string userId);
    Task<SavedViewDto> CreateAsync(string userId, CreateSavedViewRequest request);
    Task UpdateAsync(Guid id, string userId, UpdateSavedViewRequest request);
    Task DeleteAsync(Guid id, string userId);
}
