using FanKav.Application.DTOs.Categories;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class CategoryService : ICategoryService
{
    private readonly ApplicationDbContext _db;

    public CategoryService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<List<CategoryDto>> ListAsync()
    {
        return await _db.Categories
            .OrderBy(c => c.Name)
            .Select(c => new CategoryDto(
                c.Id, c.Name, c.Description, c.Color, c.CreatedAt,
                c.Projects.Count(p => !p.IsDeleted)))
            .ToListAsync();
    }

    public async Task<CategoryDto?> GetAsync(Guid id)
    {
        return await _db.Categories
            .Where(c => c.Id == id)
            .Select(c => new CategoryDto(
                c.Id, c.Name, c.Description, c.Color, c.CreatedAt,
                c.Projects.Count(p => !p.IsDeleted)))
            .FirstOrDefaultAsync();
    }

    public async Task<CategoryDto> CreateAsync(CreateCategoryRequest request)
    {
        var category = new Category
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            Color = request.Color
        };

        _db.Categories.Add(category);
        await _db.SaveChangesAsync();

        return new CategoryDto(category.Id, category.Name, category.Description, category.Color, category.CreatedAt, 0);
    }

    public async Task UpdateAsync(Guid id, UpdateCategoryRequest request)
    {
        var category = await _db.Categories.FirstOrDefaultAsync(c => c.Id == id);
        if (category is null) throw new KeyNotFoundException("دسته‌بندی یافت نشد");

        category.Name = request.Name.Trim();
        category.Description = request.Description?.Trim();
        category.Color = request.Color;

        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid id)
    {
        var category = await _db.Categories.FirstOrDefaultAsync(c => c.Id == id);
        if (category is null) throw new KeyNotFoundException("دسته‌بندی یافت نشد");

        var hasProjects = await _db.Projects.AnyAsync(p => p.CategoryId == id && !p.IsDeleted);
        if (hasProjects)
            throw new InvalidOperationException("این دسته‌بندی دارای پروژه است و قابل حذف نیست");

        category.IsDeleted = true;
        category.DeletedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }
}
