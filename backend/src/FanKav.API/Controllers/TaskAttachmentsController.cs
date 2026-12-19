using System.Security.Claims;
using FanKav.Application.DTOs.Tasks;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/tasks/{taskId}/attachments")]
[Authorize]
public class TaskAttachmentsController : ControllerBase
{
    private readonly ITaskAttachmentService _attachmentService;

    public TaskAttachmentsController(ITaskAttachmentService attachmentService)
    {
        _attachmentService = attachmentService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<List<TaskAttachmentDto>>> Get(Guid taskId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            var list = await _attachmentService.GetForTaskAsync(taskId, userId, IsAdmin);
            return Ok(list);
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost]
    [RequestSizeLimit(20 * 1024 * 1024)]
    public async Task<ActionResult<TaskAttachmentDto>> Upload(Guid taskId, IFormFile file)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        if (file is null || file.Length == 0)
            return BadRequest(new { message = "فایل ارسال نشده است" });

        try
        {
            await using var stream = file.OpenReadStream();
            var dto = await _attachmentService.AddAsync(taskId, userId, IsAdmin, stream, file.FileName, file.ContentType, file.Length);
            return Ok(dto);
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpDelete("{attachmentId}")]
    public async Task<IActionResult> Delete(Guid taskId, Guid attachmentId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _attachmentService.DeleteAsync(taskId, attachmentId, userId, IsAdmin);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpGet("{attachmentId}/download")]
    public async Task<IActionResult> Download(Guid taskId, Guid attachmentId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        var info = await _attachmentService.GetAsync(taskId, attachmentId, userId, IsAdmin);
        if (info is null) return NotFound();

        var (relativePath, fileName, contentType) = info.Value;
        var cleaned = relativePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
        var env = HttpContext.RequestServices.GetRequiredService<IWebHostEnvironment>();
        var fullPath = Path.Combine(env.WebRootPath ?? "wwwroot", cleaned);

        if (!System.IO.File.Exists(fullPath)) return NotFound();

        return PhysicalFile(fullPath, contentType, fileName);
    }
}
