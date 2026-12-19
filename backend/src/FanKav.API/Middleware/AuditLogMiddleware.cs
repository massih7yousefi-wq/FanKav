using System.Security.Claims;
using FanKav.Application.Interfaces.Services;

namespace FanKav.API.Middleware;

public class AuditLogMiddleware
{
    private readonly RequestDelegate _next;

    public AuditLogMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, IAuditLogService auditLogService)
    {
        await _next(context);

        // فقط عملیات نوشتن و فقط موفق
        if (context.Request.Method is not ("POST" or "PUT" or "PATCH" or "DELETE")) return;
        if (context.Response.StatusCode >= 400) return;

        var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? context.User.FindFirstValue("sub");
        if (string.IsNullOrEmpty(userId)) return;

        var path = context.Request.Path.Value ?? "";
        var method = context.Request.Method;
        var ip = context.Connection.RemoteIpAddress?.ToString();

        try
        {
            await auditLogService.LogAsync(userId, method, path, null, $"HTTP {method} {path}", ip);
        }
        catch { /* لاگ نباید عملیات اصلی را خراب کند */ }
    }
}
