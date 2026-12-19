using System.Text.Json;
using FanKav.Application.DTOs.MonthlyReports;
using FanKav.Application.Interfaces.Services;
using FanKav.Domain.Entities;
using FanKav.Infrastructure.Helpers;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class MonthlyReportService : IMonthlyReportService
{
    private readonly ApplicationDbContext _db;

    public MonthlyReportService(ApplicationDbContext db)
    {
        _db = db;
    }

    private static List<string> ParseJsonArray(string json)
    {
        try { return JsonSerializer.Deserialize<List<string>>(json) ?? new(); }
        catch { return new(); }
    }

    private static string SerializeJsonArray(List<string> list)
        => JsonSerializer.Serialize(list ?? new());

    private ReportEntryDto MapEntry(ReportEntry e) => new(
        e.Id, e.ReportId, e.VisitDate,
        PersianDateHelper.ToJalaliString(e.VisitDate),
        PersianDateHelper.ToTimeString(e.CheckIn),
        PersianDateHelper.ToTimeString(e.CheckOut),
        (e.CheckOut - e.CheckIn).TotalMinutes,
        ParseJsonArray(e.ServicesJson),
        ParseJsonArray(e.DepartmentsJson),
        e.Result,
        e.Order);

    public async Task<List<MonthlyReportDto>> GetReportsAsync(string userId)
    {
        return await _db.MonthlyReports
            .AsNoTracking()
            .OrderByDescending(r => r.Year).ThenByDescending(r => r.Month)
            .Select(r => new MonthlyReportDto(
                r.Id, r.Year, r.Month, r.Title, r.CompanyName, r.LogoUrl,
                r.CreatedById,
                r.CreatedBy.FirstName + " " + r.CreatedBy.LastName,
                r.CreatedAt, r.UpdatedAt,
                r.Entries.Count,
                r.Entries.Sum(e => (e.CheckOut - e.CheckIn).TotalMinutes) / 60.0))
            .ToListAsync();
    }

    public async Task<MonthlyReportDto> GetReportAsync(Guid id, string userId)
    {
        var r = await _db.MonthlyReports
            .AsNoTracking()
            .Include(x => x.CreatedBy)
            .Include(x => x.Entries)
            .FirstOrDefaultAsync(x => x.Id == id)
            ?? throw new KeyNotFoundException("گزارش یافت نشد");

        var totalMinutes = r.Entries.Sum(e => (e.CheckOut - e.CheckIn).TotalMinutes);

        return new MonthlyReportDto(
            r.Id, r.Year, r.Month, r.Title, r.CompanyName, r.LogoUrl,
            r.CreatedById,
            (r.CreatedBy?.FirstName ?? "") + " " + (r.CreatedBy?.LastName ?? ""),
            r.CreatedAt, r.UpdatedAt,
            r.Entries.Count,
            totalMinutes / 60.0);
    }

    public async Task<MonthlyReportDto> CreateReportAsync(string userId, CreateMonthlyReportRequest request)
    {
        var exists = await _db.MonthlyReports
            .AnyAsync(r => r.CreatedById == userId && r.Year == request.Year && r.Month == request.Month);
        if (exists)
            throw new ArgumentException($"گزارش {PersianDateHelper.MonthName(request.Month)} {request.Year} قبلاً وجود دارد");

        if (string.IsNullOrWhiteSpace(request.CompanyName))
            throw new ArgumentException("نام شرکت الزامی است");

        var report = new MonthlyReport
        {
            Year = request.Year,
            Month = request.Month,
            Title = string.IsNullOrWhiteSpace(request.Title)
                ? $"گزارش ماهانه {request.CompanyName.Trim()}"
                : request.Title.Trim(),
            CompanyName = request.CompanyName.Trim(),
            CreatedById = userId
        };
        _db.MonthlyReports.Add(report);
        await _db.SaveChangesAsync();

        return await GetReportAsync(report.Id, userId);
    }

    public async Task<MonthlyReportDto> UpdateReportAsync(Guid id, string userId, UpdateMonthlyReportRequest request)
    {
        var report = await _db.MonthlyReports.FirstOrDefaultAsync(r => r.Id == id)
            ?? throw new KeyNotFoundException("گزارش یافت نشد");

        if (request.Title is not null) report.Title = request.Title.Trim();
        if (request.CompanyName is not null) report.CompanyName = request.CompanyName.Trim();
        if (request.LogoUrl is not null) report.LogoUrl = request.LogoUrl;
        report.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return await GetReportAsync(id, userId);
    }

    public async Task DeleteReportAsync(Guid id, string userId)
    {
        var report = await _db.MonthlyReports.FirstOrDefaultAsync(r => r.Id == id)
            ?? throw new KeyNotFoundException("گزارش یافت نشد");

        _db.MonthlyReports.Remove(report);
        await _db.SaveChangesAsync();
    }

    
    public async Task<List<ReportEntryDto>> GetEntriesAsync(Guid reportId, string userId)
    {
        var report = await _db.MonthlyReports
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == reportId)
            ?? throw new KeyNotFoundException("گزارش یافت نشد");

        var entries = await _db.ReportEntries
            .AsNoTracking()
            .Where(e => e.ReportId == reportId)
            .OrderBy(e => e.Order)
            .ToListAsync();

        return entries.Select(MapEntry).ToList();
    }

    public async Task<ReportEntryDto> AddEntryAsync(Guid reportId, string userId, CreateReportEntryRequest request)
    {
        var report = await _db.MonthlyReports
            .Include(r => r.Entries)
            .FirstOrDefaultAsync(r => r.Id == reportId)
            ?? throw new KeyNotFoundException("گزارش یافت نشد");

        var visitDate = PersianDateHelper.ParseJalali(request.VisitDate);
        var checkIn = PersianDateHelper.ParseTime(request.CheckIn);
        var checkOut = PersianDateHelper.ParseTime(request.CheckOut);

        if (checkOut <= checkIn)
            throw new ArgumentException("ساعت خروج باید بعد از ورود باشد");

        var entry = new ReportEntry
        {
            ReportId = reportId,
            VisitDate = visitDate,
            CheckIn = checkIn,
            CheckOut = checkOut,
            ServicesJson = SerializeJsonArray(request.Services),
            DepartmentsJson = SerializeJsonArray(request.Departments),
            Result = request.Result?.Trim() ?? "",
            Order = report.Entries.Count
        };
        _db.ReportEntries.Add(entry);
        report.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return MapEntry(entry);
    }

    public async Task<ReportEntryDto> UpdateEntryAsync(Guid reportId, Guid entryId, string userId, UpdateReportEntryRequest request)
    {
        var report = await _db.MonthlyReports.FirstOrDefaultAsync(r => r.Id == reportId)
            ?? throw new KeyNotFoundException("گزارش یافت نشد");

        var entry = await _db.ReportEntries.FirstOrDefaultAsync(e => e.Id == entryId && e.ReportId == reportId)
            ?? throw new KeyNotFoundException("ردیف یافت نشد");

        var checkIn = PersianDateHelper.ParseTime(request.CheckIn);
        var checkOut = PersianDateHelper.ParseTime(request.CheckOut);
        if (checkOut <= checkIn)
            throw new ArgumentException("ساعت خروج باید بعد از ورود باشد");

        entry.VisitDate = PersianDateHelper.ParseJalali(request.VisitDate);
        entry.CheckIn = checkIn;
        entry.CheckOut = checkOut;
        entry.ServicesJson = SerializeJsonArray(request.Services);
        entry.DepartmentsJson = SerializeJsonArray(request.Departments);
        entry.Result = request.Result?.Trim() ?? "";
        entry.UpdatedAt = DateTime.UtcNow;
        report.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return MapEntry(entry);
    }

    public async Task DeleteEntryAsync(Guid reportId, Guid entryId, string userId)
    {
        var report = await _db.MonthlyReports.FirstOrDefaultAsync(r => r.Id == reportId)
            ?? throw new KeyNotFoundException("گزارش یافت نشد");

        var entry = await _db.ReportEntries.FirstOrDefaultAsync(e => e.Id == entryId && e.ReportId == reportId)
            ?? throw new KeyNotFoundException("ردیف یافت نشد");

        _db.ReportEntries.Remove(entry);
        await _db.SaveChangesAsync();
    }

    public async Task ReorderEntriesAsync(Guid reportId, string userId, ReorderEntriesRequest request)
    {
        var report = await _db.MonthlyReports
            .Include(r => r.Entries)
            .FirstOrDefaultAsync(r => r.Id == reportId)
            ?? throw new KeyNotFoundException("گزارش یافت نشد");

        for (int i = 0; i < request.EntryIds.Count; i++)
        {
            var e = report.Entries.FirstOrDefault(x => x.Id == request.EntryIds[i]);
            if (e is not null) e.Order = i;
        }
        await _db.SaveChangesAsync();
    }

    public async Task<List<DepartmentOptionDto>> GetDepartmentsAsync()
    {
        return await _db.DepartmentOptions
            .AsNoTracking()
            .Where(d => d.IsActive)
            .OrderBy(d => d.Order)
            .Select(d => new DepartmentOptionDto(d.Id, d.Name, d.IsActive, d.Order))
            .ToListAsync();
    }

    public async Task<DepartmentOptionDto> CreateDepartmentAsync(CreateDepartmentRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            throw new ArgumentException("نام بخش الزامی است");

        var dup = await _db.DepartmentOptions.AnyAsync(d => d.Name == request.Name.Trim());
        if (dup) throw new ArgumentException("این بخش قبلاً وجود دارد");

        var maxOrder = await _db.DepartmentOptions.AnyAsync()
            ? await _db.DepartmentOptions.MaxAsync(d => d.Order) + 1
            : 0;

        var opt = new DepartmentOption { Name = request.Name.Trim(), Order = maxOrder };
        _db.DepartmentOptions.Add(opt);
        await _db.SaveChangesAsync();
        return new DepartmentOptionDto(opt.Id, opt.Name, opt.IsActive, opt.Order);
    }
}




