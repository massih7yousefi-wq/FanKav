using System.Security.Claims;
using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Calendar;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/calendar")]
[Authorize]
public class CalendarController : ControllerBase
{
    private readonly ICalendarService _calendarService;

    public CalendarController(ICalendarService calendarService)
    {
        _calendarService = calendarService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<CalendarResponseDto>> Get(
        [FromQuery] CalendarView view = CalendarView.Monthly,
        [FromQuery] DateTime? anchor = null,
        [FromQuery] Guid? projectId = null,
        [FromQuery] string? assigneeId = null,
        [FromQuery] List<Enums.TaskStatus>? statuses = null)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        return Ok(await _calendarService.GetAsync(
            userId, IsAdmin, view, anchor ?? DateTime.UtcNow, projectId, assigneeId, statuses));
    }
}
