using System.Security.Claims;
using FanKav.Application.DTOs.CustomFields;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/projects/{projectId}/custom-fields")]
[Authorize]
public class CustomFieldsController : ControllerBase
{
    private readonly ICustomFieldService _service;

    public CustomFieldsController(ICustomFieldService service)
    {
        _service = service;
    }

    private string? CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<List<CustomFieldDefinitionDto>>> List(Guid projectId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _service.ListForProjectAsync(projectId, userId, IsAdmin)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost]
    public async Task<ActionResult<CustomFieldDefinitionDto>> Create(Guid projectId, CreateCustomFieldRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _service.CreateAsync(projectId, userId, IsAdmin, request)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid projectId, Guid id, UpdateCustomFieldRequest request)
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

    [HttpDelete("{id}")]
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
}
