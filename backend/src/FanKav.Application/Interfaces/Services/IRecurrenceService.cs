using FanKav.Application.DTOs.Recurrences;

namespace FanKav.Application.Interfaces.Services;

public interface IRecurrenceService
{
    Task<RecurrenceDto?> GetForTaskAsync(Guid taskId, string userId, bool isAdmin);
    Task<RecurrenceDto> CreateAsync(Guid taskId, string userId, bool isAdmin, CreateRecurrenceRequest request);
    Task UpdateAsync(Guid taskId, string userId, bool isAdmin, UpdateRecurrenceRequest request);
    Task DeleteAsync(Guid taskId, string userId, bool isAdmin);
}
