using System.Security.Claims;
using FanKav.Application.DTOs.Users;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    // ==================== Admin ====================

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<List<UserListItemDto>>> List(
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        return Ok(await _userService.ListAsync(search, page, pageSize));
    }

    [HttpGet("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<UserListItemDto>> Get(string id)
    {
        var user = await _userService.GetAsync(id);
        if (user is null) return NotFound();
        return Ok(user);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<UserListItemDto>> Create(CreateUserRequest request)
    {
        try
        {
            var user = await _userService.CreateAsync(request);
            return CreatedAtAction(nameof(Get), new { id = user.Id }, user);
        }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(string id, UpdateUserRequest request)
    {
        try
        {
            await _userService.UpdateAsync(id, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(string id)
    {
        if (id == CurrentUserId)
            return BadRequest(new { message = "نمی‌توانید حساب خود را حذف کنید" });

        try
        {
            await _userService.DeleteAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
    }

    // ==================== Profile ====================

    [HttpGet("profile")]
    public async Task<ActionResult<UserListItemDto>> GetMe()
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        var user = await _userService.GetProfileAsync(userId);
        if (user is null) return Unauthorized();
        return Ok(user);
    }

    [HttpPut("profile")]
    public async Task<IActionResult> UpdateMyProfile(UpdateProfileRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _userService.UpdateProfileAsync(userId, request);
            return NoContent();
        }
        catch (KeyNotFoundException) { return Unauthorized(); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPost("profile/avatar")]
    public async Task<IActionResult> UploadMyAvatar(IFormFile file)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        if (file is null || file.Length == 0)
            return BadRequest(new { message = "فایل ارسال نشده است" });

        try
        {
            await using var stream = file.OpenReadStream();
            var path = await _userService.UploadMyAvatarAsync(userId, stream, file.FileName, file.ContentType);
            return Ok(new { avatarUrl = path });
        }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        catch (KeyNotFoundException) { return Unauthorized(); }
    }

    [HttpDelete("profile/avatar")]
    public async Task<IActionResult> DeleteMyAvatar()
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();

        try
        {
            await _userService.DeleteMyAvatarAsync(userId);
            return NoContent();
        }
        catch (KeyNotFoundException) { return Unauthorized(); }
    }

    // ==================== Admin avatar endpoints ====================

    [HttpPost("{id}/avatar")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UploadAvatar(string id, IFormFile file)
    {
        if (file is null || file.Length == 0)
            return BadRequest(new { message = "فایل ارسال نشده است" });

        try
        {
            await using var stream = file.OpenReadStream();
            var path = await _userService.UploadMyAvatarAsync(id, stream, file.FileName, file.ContentType);
            return Ok(new { avatarUrl = path });
        }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        catch (KeyNotFoundException) { return NotFound(); }
    }

    [HttpDelete("{id}/avatar")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteAvatar(string id)
    {
        try
        {
            await _userService.DeleteMyAvatarAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException) { return NotFound(); }
    }
}
