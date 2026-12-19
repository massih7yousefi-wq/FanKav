using System.Security.Claims;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/tasks/{taskId}/dependencies")]
[Authorize]
public class TaskDependenciesController : ControllerBase
{
    private readonly ITaskDependencyService _dependencyService;

    public TaskDependenciesController(ITaskDependencyService dependencyService)
    {
        _dependencyService = dependencyService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<List<TaskDependencyDto>>> List(Guid taskId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try { return Ok(await _dependencyService.ListForTaskAsync(taskId, userId, IsAdmin)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpGet("blocked")]
    public async Task<ActionResult<TaskBlockedStatusDto>> Blocked(Guid taskId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try { return Ok(await _dependencyService.GetBlockedStatusAsync(taskId, userId, IsAdmin)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost]
    public async Task<ActionResult<TaskDependencyDto>> Create(Guid taskId, CreateDependencyRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try { return Ok(await _dependencyService.CreateAsync(taskId, userId, IsAdmin, request)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpDelete("{dependencyId}")]
    public async Task<IActionResult> Delete(Guid taskId, Guid dependencyId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _dependencyService.DeleteAsync(taskId, dependencyId, userId, IsAdmin);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }
}
