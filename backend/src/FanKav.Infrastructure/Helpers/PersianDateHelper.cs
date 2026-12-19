using System.Globalization;

namespace FanKav.Infrastructure.Helpers;

public static class PersianDateHelper
{
    private static readonly PersianCalendar Pc = new();

    public static DateOnly ToGregorian(int year, int month, int day)
        => DateOnly.FromDateTime(Pc.ToDateTime(year, month, day, 0, 0, 0, 0));

    public static (int Year, int Month, int Day) ToJalali(DateOnly date)
    {
        var dt = date.ToDateTime(TimeOnly.MinValue);
        return (Pc.GetYear(dt), Pc.GetMonth(dt), Pc.GetDayOfMonth(dt));
    }

    public static string ToJalaliString(DateOnly date)
    {
        var (y, m, d) = ToJalali(date);
        return $"{y:D4}/{m:D2}/{d:D2}";
    }

    public static DateOnly ParseJalali(string text)
    {
        var parts = text.Trim().Replace('-', '/').Split('/');
        if (parts.Length != 3) throw new ArgumentException("فرمت تاریخ شمسی معتبر نیست");
        var y = int.Parse(parts[0]);
        var m = int.Parse(parts[1]);
        var d = int.Parse(parts[2]);
        return ToGregorian(y, m, d);
    }

    public static TimeOnly ParseTime(string text)
    {
        var parts = text.Trim().Split(':');
        if (parts.Length != 2) throw new ArgumentException("فرمت ساعت معتبر نیست");
        return new TimeOnly(int.Parse(parts[0]), int.Parse(parts[1]));
    }

    public static string ToTimeString(TimeOnly time)
        => $"{time.Hour:D2}:{time.Minute:D2}";

    public static string MonthName(int month) => month switch
    {
        1 => "فروردین", 2 => "اردیبهشت", 3 => "خرداد",
        4 => "تیر", 5 => "مرداد", 6 => "شهریور",
        7 => "مهر", 8 => "آبان", 9 => "آذر",
        10 => "دی", 11 => "بهمن", 12 => "اسفند",
        _ => "?"
    };
}
