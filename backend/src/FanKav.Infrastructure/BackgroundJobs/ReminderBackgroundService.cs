using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace FanKav.Infrastructure.BackgroundJobs;

public class ReminderBackgroundService : BackgroundService
{
    private readonly IServiceProvider _services;
    private readonly ILogger<ReminderBackgroundService> _logger;
    private readonly TimeSpan _interval = TimeSpan.FromMinutes(1);

    public ReminderBackgroundService(IServiceProvider services, ILogger<ReminderBackgroundService> logger)
    {
        _services = services;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await ProcessDueRemindersAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing reminders");
            }

            await Task.Delay(_interval, stoppingToken);
        }
    }

    private async Task ProcessDueRemindersAsync(CancellationToken ct)
    {
        using var scope = _services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        var now = DateTime.UtcNow;
        var due = await db.TaskReminders
            .Include(r => r.Task)
            .Where(r => !r.IsSent && r.RemindAt <= now)
            .Take(100)
            .ToListAsync(ct);

        foreach (var reminder in due)
        {
            // TODO: برای الان فقط mark می‌کنیم. بعداً می‌شه SignalR/Email/SMS اضافه کرد.
            reminder.IsSent = true;
            reminder.SentAt = now;

            _logger.LogInformation(
                "Reminder sent: Task '{TaskTitle}' for user {UserId} - {Message}",
                reminder.Task.Title, reminder.UserId, reminder.Message ?? "(no message)");
        }

        if (due.Count > 0)
            await db.SaveChangesAsync(ct);
    }
}
