using Enums = FanKav.Domain.Enums;
using FanKav.Application.DTOs.Boards;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class BoardService : IBoardService
{
    private readonly ApplicationDbContext _db;

    public BoardService(ApplicationDbContext db)
    {
        _db = db;
    }

    private async Task<Board> GetBoardOrThrowAsync(Guid boardId)
    {
        var board = await _db.Boards
            .Include(b => b.Project).ThenInclude(p => p.Members)
            .Include(b => b.Columns)
            .FirstOrDefaultAsync(b => b.Id == boardId);

        if (board is null) throw new KeyNotFoundException("برد یافت نشد");
        return board;
    }

    private static void EnsureAccess(Board board, string userId, bool isAdmin, bool requireManager = false)
    {
        if (isAdmin) return;

        if (requireManager)
        {
            if (!board.Project.Members.Any(m => m.UserId == userId && m.Role == Enums.ProjectRole.Manager))
                throw new UnauthorizedAccessException("فقط مدیر پروژه دسترسی دارد");
        }
        else
        {
            if (!board.Project.Members.Any(m => m.UserId == userId))
                throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");
        }
    }

    private async Task<BoardDto> ToDtoAsync(Board board)
    {
        var taskCounts = await _db.Tasks
            .Where(t => t.BoardColumnId != null && board.Columns.Select(c => c.Id).Contains(t.BoardColumnId.Value))
            .GroupBy(t => t.BoardColumnId!.Value)
            .Select(g => new { ColumnId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.ColumnId, x => x.Count);

        var columns = board.Columns
            .OrderBy(c => c.Order)
            .Select(c => new BoardColumnDto(
                c.Id, c.Name, c.Order, c.Status, c.WipLimit,
                taskCounts.TryGetValue(c.Id, out var cnt) ? cnt : 0))
            .ToList();

        return new BoardDto(board.Id, board.ProjectId, board.Name, board.IsDefault, columns);
    }

    public async Task<List<BoardDto>> GetBoardsForProjectAsync(Guid projectId, string userId, bool isAdmin)
    {
        var project = await _db.Projects
            .Include(p => p.Members)
            .Include(p => p.Boards).ThenInclude(b => b.Columns)
            .FirstOrDefaultAsync(p => p.Id == projectId);

        if (project is null) throw new KeyNotFoundException("پروژه یافت نشد");

        if (!isAdmin && !project.Members.Any(m => m.UserId == userId))
            throw new UnauthorizedAccessException("شما عضو این پروژه نیستید");

        var result = new List<BoardDto>();
        foreach (var b in project.Boards)
            result.Add(await ToDtoAsync(b));

        return result;
    }

    public async Task<BoardDto?> GetBoardAsync(Guid boardId, string userId, bool isAdmin)
    {
        var board = await _db.Boards
            .Include(b => b.Project).ThenInclude(p => p.Members)
            .Include(b => b.Columns)
            .FirstOrDefaultAsync(b => b.Id == boardId);

        if (board is null) return null;
        if (!isAdmin && !board.Project.Members.Any(m => m.UserId == userId)) return null;

        return await ToDtoAsync(board);
    }

    public async Task<BoardDto> CreateBoardAsync(Guid projectId, string userId, bool isAdmin, CreateBoardRequest request)
    {
        var project = await _db.Projects.Include(p => p.Members).FirstOrDefaultAsync(p => p.Id == projectId);
        if (project is null) throw new KeyNotFoundException("پروژه یافت نشد");

        EnsureAccess(new Board { Project = project }, userId, isAdmin, requireManager: true);

        var board = new Board
        {
            ProjectId = projectId,
            Name = request.Name.Trim(),
            IsDefault = false
        };

        var defaultColumns = new (string Name, int Order, Enums.TaskStatus Status)[]
        {
            ("در انتظار شروع", 0, Enums.TaskStatus.Backlog),
            ("برای انجام", 1, Enums.TaskStatus.Todo),
            ("در حال انجام", 2, Enums.TaskStatus.InProgress),
            ("در انتظار بررسی", 3, Enums.TaskStatus.InReview),
            ("مسدود شده", 4, Enums.TaskStatus.Blocked),
            ("تکمیل شده", 5, Enums.TaskStatus.Done),
            ("لغو شده", 6, Enums.TaskStatus.Cancelled),
        };
        foreach (var col in defaultColumns)
            board.Columns.Add(new BoardColumn { Name = col.Name, Order = col.Order, Status = col.Status });

        _db.Boards.Add(board);
        await _db.SaveChangesAsync();

        return await ToDtoAsync(board);
    }

    public async Task UpdateBoardAsync(Guid boardId, string userId, bool isAdmin, UpdateBoardRequest request)
    {
        var board = await GetBoardOrThrowAsync(boardId);
        EnsureAccess(board, userId, isAdmin, requireManager: true);

        board.Name = request.Name.Trim();
        await _db.SaveChangesAsync();
    }

    public async Task DeleteBoardAsync(Guid boardId, string userId, bool isAdmin)
    {
        var board = await GetBoardOrThrowAsync(boardId);
        EnsureAccess(board, userId, isAdmin, requireManager: true);

        if (board.IsDefault)
            throw new InvalidOperationException("برد پیش‌فرض قابل حذف نیست");

        _db.Boards.Remove(board);
        await _db.SaveChangesAsync();
    }

    public async Task<BoardColumnDto> AddColumnAsync(Guid boardId, string userId, bool isAdmin, CreateBoardColumnRequest request)
    {
        var board = await GetBoardOrThrowAsync(boardId);
        EnsureAccess(board, userId, isAdmin, requireManager: true);

        var maxOrder = board.Columns.Any() ? board.Columns.Max(c => c.Order) : -1;

        var column = new BoardColumn
        {
            BoardId = boardId,
            Name = request.Name.Trim(),
            Order = maxOrder + 1,
            Status = request.Status,
            WipLimit = request.WipLimit
        };
        _db.BoardColumns.Add(column);
        await _db.SaveChangesAsync();

        return new BoardColumnDto(column.Id, column.Name, column.Order, column.Status, column.WipLimit, 0);
    }

    public async Task UpdateColumnAsync(Guid boardId, Guid columnId, string userId, bool isAdmin, UpdateBoardColumnRequest request)
    {
        var board = await GetBoardOrThrowAsync(boardId);
        EnsureAccess(board, userId, isAdmin, requireManager: true);

        var column = board.Columns.FirstOrDefault(c => c.Id == columnId);
        if (column is null) throw new KeyNotFoundException("ستون یافت نشد");

        column.Name = request.Name.Trim();
        column.Status = request.Status;
        column.WipLimit = request.WipLimit;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteColumnAsync(Guid boardId, Guid columnId, string userId, bool isAdmin)
    {
        var board = await GetBoardOrThrowAsync(boardId);
        EnsureAccess(board, userId, isAdmin, requireManager: true);

        var column = board.Columns.FirstOrDefault(c => c.Id == columnId);
        if (column is null) throw new KeyNotFoundException("ستون یافت نشد");

        var taskCount = await _db.Tasks.CountAsync(t => t.BoardColumnId == columnId);
        if (taskCount > 0)
            throw new InvalidOperationException("این ستون دارای وظیفه است و قابل حذف نیست");

        _db.BoardColumns.Remove(column);
        await _db.SaveChangesAsync();
    }

    public async Task ReorderColumnsAsync(Guid boardId, string userId, bool isAdmin, ReorderColumnsRequest request)
    {
        var board = await GetBoardOrThrowAsync(boardId);
        EnsureAccess(board, userId, isAdmin, requireManager: true);

        var order = 0;
        foreach (var columnId in request.ColumnIds)
        {
            var column = board.Columns.FirstOrDefault(c => c.Id == columnId);
            if (column is null) continue;
            column.Order = order++;
        }
        await _db.SaveChangesAsync();
    }

    public async Task MoveTaskAsync(Guid boardId, string userId, bool isAdmin, MoveTaskRequest request)
    {
        var board = await GetBoardOrThrowAsync(boardId);
        EnsureAccess(board, userId, isAdmin);

        var task = await _db.Tasks
            .Include(t => t.Project).ThenInclude(p => p.Members)
            .FirstOrDefaultAsync(t => t.Id == request.TaskId && t.ProjectId == board.ProjectId);

        if (task is null) throw new KeyNotFoundException("وظیفه یافت نشد");

        var targetColumn = board.Columns.FirstOrDefault(c => c.Id == request.TargetColumnId);
        if (targetColumn is null) throw new ArgumentException("ستون مقصد یافت نشد");

        if (targetColumn.WipLimit.HasValue)
        {
            var count = await _db.Tasks.CountAsync(t => t.BoardColumnId == targetColumn.Id && t.Id != task.Id);
            if (count >= targetColumn.WipLimit.Value)
                throw new InvalidOperationException($"ظرفیت ستون '{targetColumn.Name}' پر است");
        }

        if (task.Status != targetColumn.Status)
        {
            _db.TaskActivities.Add(new TaskActivity
            {
                TaskId = task.Id,
                UserId = userId,
                Action = Enums.TaskActivityType.StatusChanged,
                OldValue = task.Status.ToString(),
                NewValue = targetColumn.Status.ToString()
            });
            task.Status = targetColumn.Status;
        }

        task.BoardColumnId = targetColumn.Id;

        var maxOrder = await _db.Tasks
            .Where(t => t.BoardColumnId == targetColumn.Id && t.Id != task.Id)
            .MaxAsync(t => (int?)t.Order) ?? -1;
        task.Order = maxOrder + 1;

        task.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }
}

