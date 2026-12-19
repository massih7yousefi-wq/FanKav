using FanKav.Application.DTOs.SavedViews;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class SavedViewService : ISavedViewService
{
    private readonly ApplicationDbContext _db;

    public SavedViewService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<List<SavedViewDto>> ListAsync(string userId)
    {
        return await _db.SavedViews
            .Where(v => v.UserId == userId)
            .OrderByDescending(v => v.IsDefault)
            .ThenBy(v => v.Name)
            .Select(v => new SavedViewDto(v.Id, v.Name, v.FilterJson, v.ProjectId, v.IsDefault, v.CreatedAt))
            .ToListAsync();
    }

    public async Task<SavedViewDto> CreateAsync(string userId, CreateSavedViewRequest request)
    {
        if (request.IsDefault)
        {
            var others = await _db.SavedViews.Where(v => v.UserId == userId && v.IsDefault).ToListAsync();
            foreach (var o in others) o.IsDefault = false;
        }

        var view = new SavedView
        {
            UserId = userId,
            Name = request.Name.Trim(),
            FilterJson = request.FilterJson,
            ProjectId = request.ProjectId,
            IsDefault = request.IsDefault
        };

        _db.SavedViews.Add(view);
        await _db.SaveChangesAsync();

        return new SavedViewDto(view.Id, view.Name, view.FilterJson, view.ProjectId, view.IsDefault, view.CreatedAt);
    }

    public async Task UpdateAsync(Guid id, string userId, UpdateSavedViewRequest request)
    {
        var view = await _db.SavedViews.FirstOrDefaultAsync(v => v.Id == id && v.UserId == userId);
        if (view is null) throw new KeyNotFoundException("نمای ذخیره‌شده یافت نشد");

        if (request.IsDefault && !view.IsDefault)
        {
            var others = await _db.SavedViews.Where(v => v.UserId == userId && v.IsDefault).ToListAsync();
            foreach (var o in others) o.IsDefault = false;
        }

        view.Name = request.Name.Trim();
        view.FilterJson = request.FilterJson;
        view.IsDefault = request.IsDefault;
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid id, string userId)
    {
        var view = await _db.SavedViews.FirstOrDefaultAsync(v => v.Id == id && v.UserId == userId);
        if (view is null) throw new KeyNotFoundException("نمای ذخیره‌شده یافت نشد");

        _db.SavedViews.Remove(view);
        await _db.SaveChangesAsync();
    }
}
