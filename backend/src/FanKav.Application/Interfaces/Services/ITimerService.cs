using FanKav.Application.DTOs.Timers;

namespace FanKav.Application.Interfaces.Services;

public interface ITimerService
{
    Task<ActiveTimerDto?> GetActiveAsync(string userId);
    Task<ActiveTimerDto> StartAsync(string userId, bool isAdmin, StartTimerRequest request);
    Task<ActiveTimerDto> StopAsync(string userId, bool isAdmin, StopTimerRequest request);
    Task<ActiveTimerDto> CancelAsync(string userId);
}
