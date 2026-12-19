import { format as formatJalali, formatDistanceToNow as formatDistanceJalali } from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale";

export const jalaliDate = (value?: string | Date | null, pattern = "yyyy/MM/dd") => {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return formatJalali(d, pattern, { locale: faIR });
};

export const jalaliDateTime = (value?: string | Date | null) =>
  jalaliDate(value, "yyyy/MM/dd HH:mm");

export const jalaliRelative = (value?: string | Date | null) => {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  return formatDistanceJalali(d, { addSuffix: true, locale: faIR });
};
