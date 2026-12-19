using System.Security.Claims;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/tasks/{taskId}/activities")]
[Authorize]
public class TaskActivitiesController : ControllerBase
{
    private readonly ITaskActivityService _activityService;

    public TaskActivitiesController(ITaskActivityService activityService)
    {
        _activityService = activityService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<List<TaskActivityDto>>> Get(Guid taskId, [FromQuery] int take = 50)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        var items = await _activityService.GetForTaskAsync(taskId, userId, IsAdmin, take);
        return Ok(items);
    }
}
