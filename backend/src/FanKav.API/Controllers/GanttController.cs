using System.Security.Claims;
using FanKav.Application.DTOs.Gantt;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/projects/{projectId}/gantt")]
[Authorize]
public class GanttController : ControllerBase
{
    private readonly IGanttService _ganttService;

    public GanttController(IGanttService ganttService)
    {
        _ganttService = ganttService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<GanttResponseDto>> Get(
        Guid projectId,
        [FromQuery] DateTime? viewStart = null,
        [FromQuery] DateTime? viewEnd = null)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            return Ok(await _ganttService.GetProjectGanttAsync(projectId, userId, IsAdmin, viewStart, viewEnd));
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }
}
