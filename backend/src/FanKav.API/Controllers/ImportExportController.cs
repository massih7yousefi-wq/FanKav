using System.Security.Claims;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/projects/{projectId}/tasks")]
[Authorize]
public class ImportExportController : ControllerBase
{
    private readonly IImportExportService _service;

    public ImportExportController(IImportExportService service)
    {
        _service = service;
    }

    private string? CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet("export")]
    public async Task<IActionResult> Export(Guid projectId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            var result = await _service.ExportTasksAsync(projectId, userId, IsAdmin);
            return File(result.Content, result.ContentType, result.FileName);
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost("import")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> Import(Guid projectId, IFormFile file)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        if (file is null || file.Length == 0)
            return BadRequest(new { message = "فایل ارسال نشده است" });

        try
        {
            await using var stream = file.OpenReadStream();
            var result = await _service.ImportTasksAsync(projectId, userId, IsAdmin, stream);
            return Ok(result);
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }
}
