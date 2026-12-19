using FanKav.Application.DTOs.TimeEntries;

namespace FanKav.Application.Interfaces.Services;

public interface ITimeEntryService
{
    Task<TimeSummaryDto> GetSummaryAsync(Guid taskId, string userId, bool isAdmin);
    Task<TimeEntryDto> AddAsync(Guid taskId, string userId, bool isAdmin, CreateTimeEntryRequest request);
    Task UpdateAsync(Guid taskId, Guid entryId, string userId, bool isAdmin, UpdateTimeEntryRequest request);
    Task DeleteAsync(Guid taskId, Guid entryId, string userId, bool isAdmin);
}
