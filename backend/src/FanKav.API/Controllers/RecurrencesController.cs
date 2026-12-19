using System.Security.Claims;
using FanKav.Application.DTOs.Recurrences;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/tasks/{taskId}/recurrence")]
[Authorize]
public class RecurrencesController : ControllerBase
{
    private readonly IRecurrenceService _recurrenceService;

    public RecurrencesController(IRecurrenceService recurrenceService)
    {
        _recurrenceService = recurrenceService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<RecurrenceDto?>> Get(Guid taskId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            var rec = await _recurrenceService.GetForTaskAsync(taskId, userId, IsAdmin);
            if (rec is null) return NotFound();
            return Ok(rec);
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost]
    public async Task<ActionResult<RecurrenceDto>> Create(Guid taskId, CreateRecurrenceRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try { return Ok(await _recurrenceService.CreateAsync(taskId, userId, IsAdmin, request)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPut]
    public async Task<IActionResult> Update(Guid taskId, UpdateRecurrenceRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _recurrenceService.UpdateAsync(taskId, userId, IsAdmin, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpDelete]
    public async Task<IActionResult> Delete(Guid taskId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _recurrenceService.DeleteAsync(taskId, userId, IsAdmin);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }
}
