using System.Security.Claims;
using FanKav.Application.DTOs.Templates;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api")]
[Authorize]
public class TaskTemplatesController : ControllerBase
{
    private readonly ITaskTemplateService _service;

    public TaskTemplatesController(ITaskTemplateService service)
    {
        _service = service;
    }

    private string? CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet("projects/{projectId}/templates")]
    public async Task<ActionResult<List<TaskTemplateDto>>> List(Guid projectId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _service.ListForProjectAsync(projectId, userId, IsAdmin)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost("projects/{projectId}/templates")]
    public async Task<ActionResult<TaskTemplateDto>> Create(Guid projectId, CreateTaskTemplateRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _service.CreateAsync(projectId, userId, IsAdmin, request)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPut("projects/{projectId}/templates/{id}")]
    public async Task<IActionResult> Update(Guid projectId, Guid id, UpdateTaskTemplateRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try
        {
            await _service.UpdateAsync(projectId, id, userId, IsAdmin, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpDelete("projects/{projectId}/templates/{id}")]
    public async Task<IActionResult> Delete(Guid projectId, Guid id)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try
        {
            await _service.DeleteAsync(projectId, id, userId, IsAdmin);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost("templates/{templateId}/apply")]
    public async Task<ActionResult> Apply(Guid templateId, ApplyTemplateRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try
        {
            var id = await _service.ApplyAsync(templateId, userId, IsAdmin, request);
            return Ok(new { taskId = id });
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }
}
