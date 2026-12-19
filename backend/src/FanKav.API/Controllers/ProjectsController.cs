using System.Security.Claims;
using FanKav.Application.DTOs.Projects;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/projects")]
[Authorize]
public class ProjectsController : ControllerBase
{
    private readonly IProjectService _projectService;

    public ProjectsController(IProjectService projectService)
    {
        _projectService = projectService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet]
    public async Task<ActionResult<List<ProjectDto>>> List([FromQuery] Guid? categoryId, [FromQuery] string? search)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        return Ok(await _projectService.ListAsync(userId, IsAdmin, categoryId, search));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProjectDto>> Get(Guid id)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        var project = await _projectService.GetAsync(id, userId, IsAdmin);
        if (project is null) return NotFound();
        return Ok(project);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ProjectDto>> Create(CreateProjectRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            var project = await _projectService.CreateAsync(userId, request);
            return CreatedAtAction(nameof(Get), new { id = project.Id }, project);
        }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, UpdateProjectRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _projectService.UpdateAsync(id, userId, IsAdmin, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _projectService.DeleteAsync(id, userId, IsAdmin);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }
}
