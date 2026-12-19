using ClosedXML.Excel;
using FanKav.Application.Interfaces.Services;
using FanKav.Infrastructure.Helpers;
using FanKav.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace FanKav.Infrastructure.Services;

public class MonthlyReportExcelService : IMonthlyReportExcelService
{
    private readonly ApplicationDbContext _db;

    public MonthlyReportExcelService(ApplicationDbContext db)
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

        using var workbook = new XLWorkbook();
        var ws = workbook.Worksheets.Add(monthName);
        ws.RightToLeft = true;

        // سربرگ ۱: فنکاوی
        ws.Cell(1, 1).Value = "فنکاوی پایدار پیشرو";
        ws.Range(1, 1, 1, 8).Merge();
        ws.Cell(1, 1).Style.Font.SetBold().Font.SetFontSize(12).Font.SetFontColor(XLColor.FromHtml("#1E40AF"));
        ws.Cell(1, 1).Style.Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);
        ws.Row(1).Height = 24;

        // سربرگ ۲: عنوان گزارش
        ws.Cell(2, 1).Value = report.Title;
        ws.Range(2, 1, 2, 8).Merge();
        ws.Cell(2, 1).Style.Font.SetBold().Font.SetFontSize(14);
        ws.Cell(2, 1).Style.Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);
        ws.Row(2).Height = 26;

        // سربرگ ۳: شرکت + ماه/سال
        ws.Cell(3, 1).Value = $"{report.CompanyName} — {monthName} {report.Year}";
        ws.Range(3, 1, 3, 8).Merge();
        ws.Cell(3, 1).Style.Font.SetFontSize(10).Font.SetFontColor(XLColor.FromHtml("#6B7280"));
        ws.Cell(3, 1).Style.Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);
        ws.Row(3).Height = 20;

        // سربرگ جدول
        var headers = new[]
        {
            "ردیف", "تاریخ مراجعه", "ساعت ورود", "ساعت خروج",
            "میزان حضور", "خدمات صورت گرفته", "مربوط به بخش", "نتیجه کار"
        };
        for (int i = 0; i < headers.Length; i++)
        {
            var cell = ws.Cell(5, i + 1);
            cell.Value = headers[i];
            cell.Style.Font.SetBold().Font.SetFontSize(10);
            cell.Style.Font.SetFontColor(XLColor.White);
            cell.Style.Fill.SetBackgroundColor(XLColor.FromHtml("#3B82F6"));
            cell.Style.Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);
            cell.Style.Alignment.SetVertical(XLAlignmentVerticalValues.Center);
            cell.Style.Alignment.SetWrapText(true);
            cell.Style.Border.SetOutsideBorder(XLBorderStyleValues.Thin);
        }
        ws.Row(5).Height = 32;

        // ردیف‌ها
        var entries = report.Entries.OrderBy(e => e.Order).ToList();
        int row = 6;
        foreach (var (entry, index) in entries.Select((e, i) => (e, i)))
        {
            ws.Cell(row, 1).Value = index + 1;
            ws.Cell(row, 2).Value = PersianDateHelper.ToJalaliString(entry.VisitDate);

            var inTime = entry.CheckIn.ToTimeSpan().TotalDays;
            var outTime = entry.CheckOut.ToTimeSpan().TotalDays;
            ws.Cell(row, 3).Value = inTime;
            ws.Cell(row, 3).Style.NumberFormat.Format = "HH:MM";
            ws.Cell(row, 4).Value = outTime;
            ws.Cell(row, 4).Style.NumberFormat.Format = "HH:MM";

            ws.Cell(row, 5).FormulaA1 = $"=D{row}-C{row}";
            ws.Cell(row, 5).Style.NumberFormat.Format = "HH:MM";

            var services = ParseJson(entry.ServicesJson);
            ws.Cell(row, 6).Value = string.Join("\n", services.Select((s, i) => $"{i + 1}- {s}"));
            ws.Cell(row, 6).Style.Alignment.SetWrapText(true);

            var deps = ParseJson(entry.DepartmentsJson);
            ws.Cell(row, 7).Value = string.Join("، ", deps);
            ws.Cell(row, 7).Style.Alignment.SetWrapText(true);

            ws.Cell(row, 8).Value = entry.Result;
            ws.Cell(row, 8).Style.Alignment.SetWrapText(true);

            ws.Range(row, 1, row, 8).Style.Border.SetOutsideBorder(XLBorderStyleValues.Thin);
            ws.Range(row, 1, row, 8).Style.Alignment.SetVertical(XLAlignmentVerticalValues.Center);
            ws.Row(row).Height = 28;
            row++;
        }

        // جمع
        var totalRow = row;
        ws.Cell(totalRow, 1).Value = "جمع ساعات حضور";
        ws.Range(totalRow, 1, totalRow, 4).Merge();
        ws.Cell(totalRow, 1).Style.Font.SetBold().Font.SetFontSize(11);
        ws.Cell(totalRow, 1).Style.Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);

        if (entries.Count > 0)
            ws.Cell(totalRow, 5).FormulaA1 = $"=SUM(E6:E{row - 1})";
        else
            ws.Cell(totalRow, 5).Value = 0;
        ws.Cell(totalRow, 5).Style.NumberFormat.Format = "[h]:mm";
        ws.Cell(totalRow, 5).Style.Font.SetBold().Font.SetFontSize(11);

        ws.Range(totalRow, 1, totalRow, 8).Style
            .Fill.SetBackgroundColor(XLColor.FromHtml("#F3F4F6"));
        ws.Range(totalRow, 1, totalRow, 8).Style
            .Border.SetOutsideBorder(XLBorderStyleValues.Medium);
        ws.Row(totalRow).Height = 26;

        // عرض ستون‌ها
        ws.Column(1).Width = 6;
        ws.Column(2).Width = 14;
        ws.Column(3).Width = 10;
        ws.Column(4).Width = 10;
        ws.Column(5).Width = 12;
        ws.Column(6).Width = 42;
        ws.Column(7).Width = 26;
        ws.Column(8).Width = 32;

        using var ms = new MemoryStream();
        workbook.SaveAs(ms);
        return ms.ToArray();
    }

    private static List<string> ParseJson(string json)
    {
        try { return System.Text.Json.JsonSerializer.Deserialize<List<string>>(json) ?? new(); }
        catch { return new(); }
    }
}

