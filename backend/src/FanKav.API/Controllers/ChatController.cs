using System.Security.Claims;
using FanKav.Application.DTOs.Chat;
using FanKav.Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FanKav.API.Controllers;

[ApiController]
[Route("api/chat")]
[Authorize]
public class ChatController : ControllerBase
{
    private readonly IChatService _chatService;
    private readonly IWebHostEnvironment _env;

    public ChatController(IChatService chatService, IWebHostEnvironment env)
    {
        _chatService = chatService;
        _env = env;
    }

    private string? CurrentUserId =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

    private bool IsAdmin => User.IsInRole("Admin");

    [HttpGet("conversations")]
    public async Task<ActionResult<List<ChatConversationDto>>> GetConversations()
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        return Ok(await _chatService.GetMyConversationsAsync(userId));
    }

    [HttpGet("conversations/{id:guid}")]
    public async Task<ActionResult<ChatConversationDto>> GetConversation(Guid id)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _chatService.GetConversationAsync(id, userId)); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost("private/{otherUserId}")]
    public async Task<ActionResult<ChatConversationDto>> CreatePrivate(string otherUserId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _chatService.CreatePrivateAsync(userId, otherUserId)); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpPost("groups")]
    public async Task<ActionResult<ChatConversationDto>> CreateGroup([FromBody] CreateGroupRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _chatService.CreateGroupAsync(userId, request.Title, request.ParticipantUserIds)); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpGet("conversations/{id:guid}/messages")]
    public async Task<ActionResult<List<ChatMessageDto>>> GetMessages(Guid id, [FromQuery] int take = 100)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _chatService.GetMessagesAsync(id, userId, Math.Min(take, 100))); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost("conversations/{id:guid}/messages")]
    public async Task<ActionResult<ChatMessageDto>> SendMessage(Guid id, [FromBody] SendMessageRequest request)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { return Ok(await _chatService.SendMessageAsync(id, userId, request)); }
        catch (ArgumentException ex) { return BadRequest(new { message = ex.Message }); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost("conversations/{id:guid}/media")]
    [RequestSizeLimit(20 * 1024 * 1024)]
    public async Task<ActionResult<ChatMessageDto>> SendMedia(Guid id, [FromForm] string? body, [FromForm] string type, [FromForm] IFormFile file)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        if (file is null || file.Length == 0) return BadRequest(new { message = "فایل ارسال نشد" });

        try
        {
            var uploads = Path.Combine(_env.WebRootPath ?? "wwwroot", "uploads", "chat");
            Directory.CreateDirectory(uploads);
            var ext = Path.GetExtension(file.FileName);
            var name = $"{Guid.NewGuid()}{ext}";
            var full = Path.Combine(uploads, name);
            await using (var fs = System.IO.File.Create(full))
                await file.CopyToAsync(fs);

            var url = $"/uploads/chat/{name}";
            var dto = await _chatService.SendMediaAsync(id, userId, body, url, type, file.FileName, file.Length);
            return Ok(dto);
        }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (Exception ex) { return BadRequest(new { message = ex.Message }); }
    }

    [HttpDelete("conversations/{conversationId:guid}/messages/{messageId:guid}")]
    public async Task<IActionResult> DeleteMessage(Guid conversationId, Guid messageId)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        try { await _chatService.DeleteMessageAsync(conversationId, messageId, userId, IsAdmin); return NoContent(); }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [HttpPost("conversations/{id:guid}/read")]
    public async Task<IActionResult> MarkAsRead(Guid id)
    {
        var userId = CurrentUserId;
        if (userId is null) return Unauthorized();
        await _chatService.MarkAsReadAsync(id, userId);
        return NoContent();
    }
}
