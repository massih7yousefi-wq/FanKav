using System.Security.Claims;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/tasks/{taskId}/comments")]
[Authorize]
public class TaskCommentsController : ControllerBase
{
    private readonly ITaskCommentService _commentService;

    public TaskCommentsController(ITaskCommentService commentService)
    {
        _commentService = commentService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<List<TaskCommentDto>>> Get(Guid taskId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            var comments = await _commentService.GetForTaskAsync(taskId, userId, IsAdmin);
            return Ok(comments);
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost]
    public async Task<ActionResult<TaskCommentDto>> Add(Guid taskId, AddCommentRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            var comment = await _commentService.AddAsync(taskId, userId, IsAdmin, request);
            return Ok(comment);
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPut("{commentId}")]
    public async Task<IActionResult> Update(Guid taskId, Guid commentId, UpdateCommentRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _commentService.UpdateAsync(taskId, commentId, userId, IsAdmin, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpDelete("{commentId}")]
    public async Task<IActionResult> Delete(Guid taskId, Guid commentId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _commentService.DeleteAsync(taskId, commentId, userId, IsAdmin);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }
}
