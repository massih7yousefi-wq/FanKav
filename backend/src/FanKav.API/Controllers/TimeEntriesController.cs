using System.Security.Claims;
using FanKav.Application.DTOs.TimeEntries;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/tasks/{taskId}/time-entries")]
[Authorize]
public class TimeEntriesController : ControllerBase
{
    private readonly ITimeEntryService _timeEntryService;

    public TimeEntriesController(ITimeEntryService timeEntryService)
    {
        _timeEntryService = timeEntryService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<TimeSummaryDto>> GetSummary(Guid taskId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try { return Ok(await _timeEntryService.GetSummaryAsync(taskId, userId, IsAdmin)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost]
    public async Task<ActionResult<TimeEntryDto>> Add(Guid taskId, CreateTimeEntryRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try { return Ok(await _timeEntryService.AddAsync(taskId, userId, IsAdmin, request)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPut("{entryId}")]
    public async Task<IActionResult> Update(Guid taskId, Guid entryId, UpdateTimeEntryRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _timeEntryService.UpdateAsync(taskId, entryId, userId, IsAdmin, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpDelete("{entryId}")]
    public async Task<IActionResult> Delete(Guid taskId, Guid entryId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _timeEntryService.DeleteAsync(taskId, entryId, userId, IsAdmin);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }
}
