using FanKav.Application.DTOs.Reminders;

namespace FanKav.Application.Interfaces.Services;

public interface IReminderService
{
    Task<List<ReminderDto>> ListForTaskAsync(Guid taskId, string userId, bool isAdmin);
    Task<List<ReminderDto>> ListMyRemindersAsync(string userId, bool onlyPending = true);
    Task<ReminderDto> CreateAsync(Guid taskId, string userId, bool isAdmin, CreateReminderRequest request);
    Task UpdateAsync(Guid taskId, Guid reminderId, string userId, bool isAdmin, UpdateReminderRequest request);
    Task DeleteAsync(Guid taskId, Guid reminderId, string userId, bool isAdmin);
}
