using System.Security.Claims;
using FanKav.Application.DTOs.Reminders;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/my-reminders")]
[Authorize]
public class MyRemindersController : ControllerBase
{
    private readonly IReminderService _reminderService;

    public MyRemindersController(IReminderService reminderService)
    {
        _reminderService = reminderService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    [HttpGet]
    public async Task<ActionResult<List<ReminderDto>>> List([FromQuery] bool onlyPending = true)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        return Ok(await _reminderService.ListMyRemindersAsync(userId, onlyPending));
    }
}
