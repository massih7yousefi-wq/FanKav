using System.Security.Claims;
using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Projects;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/projects/{projectId}/members")]
[Authorize]
public class ProjectMembersController : ControllerBase
{
    private readonly IProjectMemberService _memberService;

    public ProjectMembersController(IProjectMemberService memberService)
    {
        _memberService = memberService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<List<ProjectMemberDto>>> Get(Guid projectId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            return Ok(await _memberService.GetMembersAsync(projectId, userId, IsAdmin));
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost]
    public async Task<ActionResult<ProjectMemberDto>> Add(Guid projectId, AddProjectMemberRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            var member = await _memberService.AddAsync(projectId, userId, IsAdmin, request);
            return Ok(member);
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPut("{memberId}")]
    public async Task<IActionResult> UpdateRole(Guid projectId, Guid memberId, [FromBody] Enums.ProjectRole role)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _memberService.UpdateRoleAsync(projectId, memberId, userId, IsAdmin, role);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpDelete("{memberId}")]
    public async Task<IActionResult> Remove(Guid projectId, Guid memberId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _memberService.RemoveAsync(projectId, memberId, userId, IsAdmin);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }
}
