using System.Security.Claims;
using FanKav.Application.DTOs.CustomFields;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/tasks/{taskId}/custom-fields")]
[Authorize]
public class TaskCustomFieldsController : ControllerBase
{
    private readonly ICustomFieldService _service;

    public TaskCustomFieldsController(ICustomFieldService service)
    {
        _service = service;
    }

    private string? CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<List<CustomFieldValueDto>>> Get(Guid taskId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _service.GetForTaskAsync(taskId, userId, IsAdmin)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost]
    public async Task<IActionResult> Set(Guid taskId, SetCustomFieldValueRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try
        {
            await _service.SetForTaskAsync(taskId, userId, IsAdmin, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }
}
