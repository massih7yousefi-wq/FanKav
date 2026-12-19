using System.Security.Claims;
using FanKav.Application.DTOs.Timers;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/timers")]
[Authorize]
public class TimersController : ControllerBase
{
    private readonly ITimerService _timerService;

    public TimersController(ITimerService timerService)
    {
        _timerService = timerService;
    }

    private string? CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet("active")]
    public async Task<ActionResult<ActiveTimerDto?>> GetActive()
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        return Ok(await _timerService.GetActiveAsync(userId));
    }

    [HttpPost("start")]
    public async Task<ActionResult<ActiveTimerDto>> Start(StartTimerRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _timerService.StartAsync(userId, IsAdmin, request)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPost("stop")]
    public async Task<ActionResult<ActiveTimerDto>> Stop(StopTimerRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _timerService.StopAsync(userId, IsAdmin, request)); }
        catch (KeyNotFoundException) { return NotFound(); }
    }

    [HttpDelete("cancel")]
    public async Task<ActionResult<ActiveTimerDto>> Cancel()
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _timerService.CancelAsync(userId)); }
        catch (KeyNotFoundException) { return NotFound(); }
    }
}
