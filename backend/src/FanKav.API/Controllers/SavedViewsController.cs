using System.Security.Claims;
using FanKav.Application.DTOs.SavedViews;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/saved-views")]
[Authorize]
public class SavedViewsController : ControllerBase
{
    private readonly ISavedViewService _savedViewService;

    public SavedViewsController(ISavedViewService savedViewService)
    {
        _savedViewService = savedViewService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    [HttpGet]
    public async Task<ActionResult<List<SavedViewDto>>> List()
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        return Ok(await _savedViewService.ListAsync(userId));
    }

    [HttpPost]
    public async Task<ActionResult<SavedViewDto>> Create(CreateSavedViewRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        return Ok(await _savedViewService.CreateAsync(userId, request));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, UpdateSavedViewRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try
        {
            await _savedViewService.UpdateAsync(id, userId, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try
        {
            await _savedViewService.DeleteAsync(id, userId);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
    }
}
