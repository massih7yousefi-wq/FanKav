using System.Security.Claims;
using FanKav.Application.DTOs.Mentions;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/mentions")]
[Authorize]
public class MentionsController : ControllerBase
{
    private readonly IMentionService _mentionService;

    public MentionsController(IMentionService mentionService)
    {
        _mentionService = mentionService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet("my")]
    public async Task<ActionResult<List<MentionDto>>> My([FromQuery] bool onlyUnread = false)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        return Ok(await _mentionService.GetMyMentionsAsync(userId, onlyUnread));
    }

    [HttpGet("task/{taskId}")]
    public async Task<ActionResult<List<MentionDto>>> ForTask(Guid taskId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try { return Ok(await _mentionService.GetForTaskAsync(taskId, userId, IsAdmin)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }
}
