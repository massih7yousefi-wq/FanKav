using FanKav.Application.Interfaces.Services;
using FanKav.Infrastructure.Helpers;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace FanKav.Infrastructure.Services;

public class MonthlyReportPdfService : IMonthlyReportPdfService
{
    private readonly ApplicationDbContext _db;

    public MonthlyReportPdfService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<byte[]> ExportAsync(Guid reportId)
    {
        var report = await _db.MonthlyReports
            .AsNoTracking()
            .Include(r => r.Entries)
            .FirstOrDefaultAsync(r => r.Id == reportId)
            ?? throw new KeyNotFoundException("گزارش یافت نشد");

        var monthName = PersianDateHelper.MonthName(report.Month);
        var entries = report.Entries.OrderBy(e => e.Order).ToList();

        QuestPDF.Settings.License = LicenseType.Community;

        var doc = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(20);
                page.DefaultTextStyle(t => t.FontFamily("Vazirmatn").FontSize(10).DirectionFromRightToLeft());

                // سربرگ
                page.Header().Column(col =>
                {
                    col.Item().AlignCenter().Text("فنکاوی پایدار پیشرو")
                        .FontSize(11).Bold().FontColor("#1E40AF");
                    col.Item().PaddingTop(2).AlignCenter().Text(report.Title)
                        .FontSize(15).Bold().FontColor("#111827");
                    col.Item().PaddingTop(3).AlignCenter().Text($"{report.CompanyName} — {monthName} {report.Year}")
                        .FontSize(10).FontColor("#6B7280");
                    col.Item().PaddingTop(8).LineHorizontal(1.5f).LineColor("#3B82F6");
                });

                // محتوا
                page.Content().PaddingTop(10).Table(table =>
                {
                    table.ColumnsDefinition(cols =>
                    {
                        cols.ConstantColumn(22);
                        cols.ConstantColumn(55);
                        cols.ConstantColumn(38);
                        cols.ConstantColumn(38);
                        cols.ConstantColumn(42);
                        cols.RelativeColumn(3);
                        cols.RelativeColumn(1.6f);
                        cols.RelativeColumn(2);
                    });

                    table.Header(header =>
                    {
                        var headers = new[] { "ردیف", "تاریخ", "ورود", "خروج", "حضور", "خدمات صورت گرفته", "بخش", "نتیجه کار" };
                        foreach (var h in headers)
                        {
                            header.Cell().Background("#3B82F6").PaddingVertical(5).PaddingHorizontal(3)
                                .Text(h).FontColor("#FFFFFF").Bold().FontSize(9).AlignCenter();
                        }
                    });

                    int idx = 1;
                    foreach (var e in entries)
                    {
                        var services = ParseJson(e.ServicesJson);
                        var deps = ParseJson(e.DepartmentsJson);
                        var dur = e.CheckOut - e.CheckIn;

                        table.Cell().Border(0.5f).BorderColor("#D1D5DB").PaddingVertical(4).PaddingHorizontal(3)
                            .Text(idx.ToString()).FontSize(9).AlignCenter();
                        table.Cell().Border(0.5f).BorderColor("#D1D5DB").PaddingVertical(4).PaddingHorizontal(3)
                            .Text(PersianDateHelper.ToJalaliString(e.VisitDate)).FontSize(9).AlignCenter();
                        table.Cell().Border(0.5f).BorderColor("#D1D5DB").PaddingVertical(4).PaddingHorizontal(3)
                            .Text(PersianDateHelper.ToTimeString(e.CheckIn)).FontSize(9).AlignCenter();
                        table.Cell().Border(0.5f).BorderColor("#D1D5DB").PaddingVertical(4).PaddingHorizontal(3)
                            .Text(PersianDateHelper.ToTimeString(e.CheckOut)).FontSize(9).AlignCenter();
                        table.Cell().Border(0.5f).BorderColor("#D1D5DB").PaddingVertical(4).PaddingHorizontal(3)
                            .Text($"{dur.Hours:D2}:{dur.Minutes:D2}").FontSize(9).AlignCenter();
                        table.Cell().Border(0.5f).BorderColor("#D1D5DB").PaddingVertical(4).PaddingHorizontal(4)
                            .Text(string.Join("\n", services.Select((s, i) => $"{i + 1}- {s}"))).FontSize(9);
                        table.Cell().Border(0.5f).BorderColor("#D1D5DB").PaddingVertical(4).PaddingHorizontal(3)
                            .Text(string.Join("، ", deps)).FontSize(9);
                        table.Cell().Border(0.5f).BorderColor("#D1D5DB").PaddingVertical(4).PaddingHorizontal(3)
                            .Text(e.Result).FontSize(9);
                        idx++;
                    }

                    var totalMinutes = entries.Sum(e => (e.CheckOut - e.CheckIn).TotalMinutes);
                    var totalH = (int)(totalMinutes / 60);
                    var totalM = (int)(totalMinutes % 60);

                    table.Cell().ColumnSpan(4).Background("#F3F4F6").PaddingVertical(6).PaddingHorizontal(3)
                        .Text("جمع ساعات حضور").Bold().FontSize(10).AlignCenter();
                    table.Cell().ColumnSpan(4).Background("#F3F4F6").PaddingVertical(6).PaddingHorizontal(3)
                        .Text($"{totalH:D2}:{totalM:D2}").Bold().FontSize(10).AlignCenter();
                });

                page.Footer().PaddingTop(10).Row(row =>
                {
                    row.RelativeItem().Text($"فنکاوی پایدار پیشرو — تاریخ تولید: {PersianDateHelper.ToJalaliString(DateOnly.FromDateTime(DateTime.UtcNow))}")
                        .FontSize(8).FontColor("#9CA3AF");
                    row.RelativeItem().AlignCenter().Text(t =>
                    {
                        t.Span("صفحه ").FontSize(8).FontColor("#9CA3AF");
                        t.CurrentPageNumber().FontSize(8).FontColor("#9CA3AF");
                        t.Span(" از ").FontSize(8).FontColor("#9CA3AF");
                        t.TotalPages().FontSize(8).FontColor("#9CA3AF");
                    });
                });
            });
        });

        return doc.GeneratePdf();
    }

    private static List<string> ParseJson(string json)
    {
        try { return System.Text.Json.JsonSerializer.Deserialize<List<string>>(json) ?? new(); }
        catch { return new(); }
    }
}
