namespace FanKav.Application.Interfaces.Services;

public interface IAuditLogService
{
    Task LogAsync(string userId, string action, string? entityType = null, Guid? entityId = null, string? details = null, string? ipAddress = null);
}
