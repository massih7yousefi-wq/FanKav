using System.Security.Claims;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/tasks/{taskId}/checklist")]
[Authorize]
public class TaskChecklistController : ControllerBase
{
    private readonly ITaskChecklistService _checklistService;

    public TaskChecklistController(ITaskChecklistService checklistService)
    {
        _checklistService = checklistService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<List<TaskChecklistItemDto>>> Get(Guid taskId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            var items = await _checklistService.GetForTaskAsync(taskId, userId, IsAdmin);
            return Ok(items);
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost]
    public async Task<ActionResult<TaskChecklistItemDto>> Add(Guid taskId, AddChecklistItemRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            var item = await _checklistService.AddAsync(taskId, userId, IsAdmin, request);
            return Ok(item);
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPatch("{itemId}")]
    public async Task<IActionResult> Toggle(Guid taskId, Guid itemId, ToggleChecklistItemRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _checklistService.ToggleAsync(taskId, itemId, userId, IsAdmin, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpDelete("{itemId}")]
    public async Task<IActionResult> Delete(Guid taskId, Guid itemId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _checklistService.DeleteAsync(taskId, itemId, userId, IsAdmin);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }
}
