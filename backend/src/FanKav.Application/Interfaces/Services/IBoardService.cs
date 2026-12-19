using FanKav.Application.DTOs.Boards;

namespace FanKav.Application.Interfaces.Services;

public interface IBoardService
{
    Task<List<BoardDto>> GetBoardsForProjectAsync(Guid projectId, string userId, bool isAdmin);
    Task<BoardDto?> GetBoardAsync(Guid boardId, string userId, bool isAdmin);
    Task<BoardDto> CreateBoardAsync(Guid projectId, string userId, bool isAdmin, CreateBoardRequest request);
    Task UpdateBoardAsync(Guid boardId, string userId, bool isAdmin, UpdateBoardRequest request);
    Task DeleteBoardAsync(Guid boardId, string userId, bool isAdmin);

    Task<BoardColumnDto> AddColumnAsync(Guid boardId, string userId, bool isAdmin, CreateBoardColumnRequest request);
    Task UpdateColumnAsync(Guid boardId, Guid columnId, string userId, bool isAdmin, UpdateBoardColumnRequest request);
    Task DeleteColumnAsync(Guid boardId, Guid columnId, string userId, bool isAdmin);
    Task ReorderColumnsAsync(Guid boardId, string userId, bool isAdmin, ReorderColumnsRequest request);

    Task MoveTaskAsync(Guid boardId, string userId, bool isAdmin, MoveTaskRequest request);
}
