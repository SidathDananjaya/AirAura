import { format, isSameDay, addDays, parseISO } from "date-fns";

/**
 * Open-Meteo returns local wall-clock times without an offset ("2026-12-21T07:00").
 * parseISO reads them as browser-local, and format writes them back the same way,
 * so the wall-clock time of the place is preserved whatever the visitor's timezone.
 */
export const formatHour = (localIso: string) => format(parseISO(localIso), "h a");

export const formatHourShort = (localIso: string) => format(parseISO(localIso), "ha").toLowerCase();

/** "Today", "Tomorrow", or a weekday, relative to the place's current local date. */
export function formatDay(date: string, todayLocal: string): string {
  const d = parseISO(date);
  const today = parseISO(todayLocal);
  if (isSameDay(d, today)) return "Today";
  if (isSameDay(d, addDays(today, 1))) return "Tomorrow";
  return format(d, "EEEE");
}

export const formatDateShort = (date: string) => format(parseISO(date), "d MMM");

export function formatNumber(value: number | null, digits = 0): string {
  if (value == null || !Number.isFinite(value)) return "–";
  return value.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: 0 });
}

/** Live clock at a place's timezone, e.g. "4:32 PM · Sunday 21 December". */
export function formatPlaceClock(now: number, timeZone: string) {
  try {
    const d = new Date(now);
    return {
      time: new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(d),
      date: new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "long", day: "numeric", month: "long" }).format(d),
    };
  } catch {
    return null;
  }
}
