using System.Security.Claims;
using FanKav.Application.DTOs.Reports;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService)
    {
        _reportService = reportService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet("project/{projectId}")]
    public async Task<ActionResult<ProjectReportDto>> ProjectReport(Guid projectId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        var report = await _reportService.GetProjectReportAsync(projectId, userId, IsAdmin);
        if (report is null) return NotFound();
        return Ok(report);
    }

    [HttpGet("overall")]
    public async Task<ActionResult<OverallReportDto>> OverallReport()
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        return Ok(await _reportService.GetOverallReportAsync(userId, IsAdmin));
    }
}
