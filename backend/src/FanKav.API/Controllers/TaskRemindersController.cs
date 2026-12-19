using System.Security.Claims;
using FanKav.Application.DTOs.Reminders;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/tasks/{taskId}/reminders")]
[Authorize]
public class TaskRemindersController : ControllerBase
{
    private readonly IReminderService _reminderService;

    public TaskRemindersController(IReminderService reminderService)
    {
        _reminderService = reminderService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<List<ReminderDto>>> List(Guid taskId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try { return Ok(await _reminderService.ListForTaskAsync(taskId, userId, IsAdmin)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost]
    public async Task<ActionResult<ReminderDto>> Create(Guid taskId, CreateReminderRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try { return Ok(await _reminderService.CreateAsync(taskId, userId, IsAdmin, request)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPut("{reminderId}")]
    public async Task<IActionResult> Update(Guid taskId, Guid reminderId, UpdateReminderRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _reminderService.UpdateAsync(taskId, reminderId, userId, IsAdmin, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpDelete("{reminderId}")]
    public async Task<IActionResult> Delete(Guid taskId, Guid reminderId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _reminderService.DeleteAsync(taskId, reminderId, userId, IsAdmin);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }
}
