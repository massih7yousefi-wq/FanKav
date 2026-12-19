using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace FanKav.Infrastructure.BackgroundJobs;

public class RecurrenceBackgroundService : BackgroundService
{
    private readonly IServiceProvider _services;
    private readonly ILogger<RecurrenceBackgroundService> _logger;
    private readonly TimeSpan _interval = TimeSpan.FromMinutes(5);

    public RecurrenceBackgroundService(IServiceProvider services, ILogger<RecurrenceBackgroundService> logger)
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
                await ProcessDueRecurrencesAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing recurrences");
            }

            await Task.Delay(_interval, stoppingToken);
        }
    }

    private async Task ProcessDueRecurrencesAsync(CancellationToken ct)
    {
        using var scope = _services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        var now = DateTime.UtcNow;
        var due = await db.TaskRecurrences
            .Include(r => r.ParentTask).ThenInclude(t => t.Assignees)
            .Include(r => r.ParentTask).ThenInclude(t => t.Labels)
            .Include(r => r.ParentTask).ThenInclude(t => t.ChecklistItems)
            .Where(r => r.IsActive && r.NextRunAt != null && r.NextRunAt <= now)
            .ToListAsync(ct);

        foreach (var rec in due)
        {
            // EndDate check
            if (rec.EndDate.HasValue && rec.EndDate.Value < now) { rec.IsActive = false; continue; }

            // MaxOccurrences check
            if (rec.MaxOccurrences.HasValue && rec.OccurrenceCount >= rec.MaxOccurrences.Value)
            { rec.IsActive = false; continue; }

            var parent = rec.ParentTask;
            var newTask = CloneForRecurrence(parent, rec);
            db.Tasks.Add(newTask);

            rec.OccurrenceCount++;
            rec.LastRunAt = now;
            rec.NextRunAt = CalculateNext(rec);
        }

        if (due.Count > 0)
        {
            await db.SaveChangesAsync(ct);
            _logger.LogInformation("Processed {Count} recurrences", due.Count);
        }
    }

    private static TaskItem CloneForRecurrence(TaskItem parent, TaskRecurrence rec)
    {
        var newTask = new TaskItem
        {
            Title = parent.Title,
            Description = parent.Description,
            ProjectId = parent.ProjectId,
            Status = Domain.Enums.TaskStatus.Todo,
            Priority = parent.Priority,
            ReporterId = parent.ReporterId,
            StartDate = parent.StartDate,
            DueDate = parent.DueDate?.AddDays(1),
            ReminderAt = parent.ReminderAt,
            EstimatedMinutes = parent.EstimatedMinutes,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        foreach (var a in parent.Assignees)
            newTask.Assignees.Add(new TaskAssignee { UserId = a.UserId });

        foreach (var l in parent.Labels)
            newTask.Labels.Add(new TaskLabel { Name = l.Name, Color = l.Color });

        int order = 0;
        foreach (var c in parent.ChecklistItems)
            newTask.ChecklistItems.Add(new TaskChecklistItem { Text = c.Text, Order = order++ });

        return newTask;
    }

    private static DateTime? CalculateNext(TaskRecurrence rec)
    {
        var baseDate = rec.NextRunAt ?? DateTime.UtcNow;
        return rec.Pattern switch
        {
            RecurrencePattern.Daily => baseDate.AddDays(rec.Interval),
            RecurrencePattern.Weekly => baseDate.AddDays(7 * rec.Interval),
            RecurrencePattern.Monthly => baseDate.AddMonths(rec.Interval),
            RecurrencePattern.Yearly => baseDate.AddYears(rec.Interval),
            _ => null
        };
    }
}
