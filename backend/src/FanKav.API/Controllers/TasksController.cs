using System.Security.Claims;
using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/tasks")]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;

    public TasksController(ITaskService taskService)
    {
        _taskService = taskService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");
    // ===== Shortcuts =====

    [HttpPost("my-tasks")]
    public async Task<ActionResult<TaskListPagedDto>> MyTasks([FromBody] TaskFilterRequest filter)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        return Ok(await _taskService.GetMyTasksAsync(userId, filter));
    }

    [HttpPost("assigned-to-me")]
    public async Task<ActionResult<TaskListPagedDto>> AssignedToMe([FromBody] TaskFilterRequest filter)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        return Ok(await _taskService.GetAssignedToMeAsync(userId, filter));
    }

    [HttpPost("created-by-me")]
    public async Task<ActionResult<TaskListPagedDto>> CreatedByMe([FromBody] TaskFilterRequest filter)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        return Ok(await _taskService.GetCreatedByMeAsync(userId, filter));
    }

    [HttpPost("overdue")]
    public async Task<ActionResult<TaskListPagedDto>> Overdue([FromBody] TaskFilterRequest filter)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        return Ok(await _taskService.GetOverdueAsync(userId, IsAdmin, filter));
    }

    [HttpPost("upcoming")]
    public async Task<ActionResult<TaskListPagedDto>> Upcoming([FromBody] TaskFilterRequest filter)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        return Ok(await _taskService.GetUpcomingAsync(userId, IsAdmin, filter));
    }
    [HttpPost("search")]
    public async Task<ActionResult<TaskListPagedDto>> Search([FromBody] TaskFilterRequest filter)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        return Ok(await _taskService.SearchAsync(userId, IsAdmin, filter));
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TaskListItemDto>>> List(
        [FromQuery] Guid? projectId,
        [FromQuery] Enums.TaskStatus? status,
        [FromQuery] Enums.TaskPriority? priority,
        [FromQuery] string? assigneeId,
        [FromQuery] string? search,
        [FromQuery] bool? overdueOnly,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        var tasks = await _taskService.ListAsync(
            userId, IsAdmin, projectId, status, priority, assigneeId, search, overdueOnly, page, pageSize);
        return Ok(tasks);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<TaskDetailDto>> Get(Guid id)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        var task = await _taskService.GetAsync(id, userId, IsAdmin);
        if (task is null) return NotFound();
        return Ok(task);
    }

    [HttpPost]
    public async Task<ActionResult> Create(CreateTaskRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            var id = await _taskService.CreateAsync(userId, IsAdmin, request);
            return CreatedAtAction(nameof(Get), new { id }, null);
        }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, UpdateTaskRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _taskService.UpdateAsync(id, userId, IsAdmin, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> ChangeStatus(Guid id, ChangeTaskStatusRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _taskService.ChangeStatusAsync(id, userId, IsAdmin, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _taskService.DeleteAsync(id, userId, IsAdmin);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPatch("{id}/reorder")]
    public async Task<IActionResult> Reorder(Guid id, ReorderTaskRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _taskService.ReorderAsync(id, userId, IsAdmin, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }}



