using FanKav.Application.DTOs.Mentions;

namespace FanKav.Application.Interfaces.Services;

public interface IMentionService
{
    Task<List<MentionDto>> GetMyMentionsAsync(string userId, bool onlyUnread = false);
    Task<List<MentionDto>> GetForTaskAsync(Guid taskId, string userId, bool isAdmin);
}
