export type DisabledDatesMatcher = string[] | ((isoDate: string) => boolean);

export const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, "0");
}

export function pad3(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(3, "0");
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function toIsoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${pad2(month + 1)}-${pad2(day)}`;
}

export function getTodayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function parseIsoDateParts(
  iso: string | undefined,
): { year: number; month: number; day: number } | null {
  if (!iso) return null;
  const full = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (full) {
    const year = Number(full[1]);
    const month = Number(full[2]) - 1;
    const day = Number(full[3]);
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      return { year, month, day };
    }
  }
  const ym = iso.match(/^(\d{4})-(\d{2})$/);
  if (ym) {
    const year = Number(ym[1]);
    const month = Number(ym[2]) - 1;
    if (month >= 0 && month <= 11) {
      return { year, month, day: 1 };
    }
  }
  return null;
}

export function parseIsoView(iso: string | undefined): { year: number; month: number } {
  const parts = parseIsoDateParts(iso);
  if (parts) return { year: parts.year, month: parts.month };
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

export function parseIsoTimeParts(
  raw: string | undefined,
): { hours: number; minutes: number; seconds: number } | null {
  if (!raw) return null;
  const timePart = raw.includes("T") ? raw.split("T")[1] : raw;
  const m = timePart.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return null;
  const hours = clamp(Number(m[1]), 0, 23);
  const minutes = clamp(Number(m[2]), 0, 59);
  const seconds = m[3] !== undefined ? clamp(Number(m[3]), 0, 59) : 0;
  return { hours, minutes, seconds };
}

export function formatTimePart(
  hours: number,
  minutes: number,
  seconds: number,
  showSeconds: boolean,
): string {
  return showSeconds
    ? `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
    : `${pad2(hours)}:${pad2(minutes)}`;
}

export function addDays(iso: string, delta: number): string {
  const parts = parseIsoDateParts(iso);
  if (!parts) return getTodayIso();
  const d = new Date(parts.year, parts.month, parts.day + delta);
  return toIsoDate(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addMonthsToIso(iso: string, delta: number): string {
  const parts = parseIsoDateParts(iso);
  if (!parts) return getTodayIso();
  const targetMonthDate = new Date(parts.year, parts.month + delta, 1);
  const maxDay = new Date(
    targetMonthDate.getFullYear(),
    targetMonthDate.getMonth() + 1,
    0,
  ).getDate();
  return toIsoDate(
    targetMonthDate.getFullYear(),
    targetMonthDate.getMonth(),
    Math.min(parts.day, maxDay),
  );
}

export function shiftYearMonth(
  year: number,
  month: number,
  deltaMonths: number,
): { year: number; month: number } {
  const d = new Date(year, month + deltaMonths, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function clampYearMonth(
  year: number,
  month: number,
  minYear: number,
  maxYear: number,
): { year: number; month: number } {
  if (year < minYear) return { year: minYear, month: 0 };
  if (year > maxYear) return { year: maxYear, month: 11 };
  return { year, month: clamp(month, 0, 11) };
}

export function getIsoWeekNumber(year: number, month: number, day: number): number {
  const date = new Date(Date.UTC(year, month, day));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function isDateDisabled(
  iso: string,
  min?: string,
  max?: string,
  disabledDates?: DisabledDatesMatcher,
): boolean {
  if (min && iso < min.slice(0, 10)) return true;
  if (max && iso > max.slice(0, 10)) return true;
  if (Array.isArray(disabledDates)) return disabledDates.includes(iso);
  if (typeof disabledDates === "function") return disabledDates(iso);
  return false;
}

export function parseYearRange(yearRange?: string): [number, number] {
  const nowYear = new Date().getFullYear();
  if (!yearRange) return [1950, nowYear + 30];
  const m = yearRange.match(/^(\d{4}):(\d{4})$/);
  if (!m) return [1950, nowYear + 30];
  const start = Number(m[1]);
  const end = Number(m[2]);
  return start <= end ? [start, end] : [end, start];
}

export function buildMonthWeeks(
  year: number,
  month: number,
): { weekNumber: number; days: (string | null)[] }[] {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => toIsoDate(year, month, i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: { weekNumber: number; days: (string | null)[] }[] = [];
  for (let i = 0; i < cells.length; i += 7) {
    const slice = cells.slice(i, i + 7);
    const firstValid = slice.find((d): d is string => d !== null);
    const parts = firstValid ? parseIsoDateParts(firstValid) : null;
    const weekNumber = parts ? getIsoWeekNumber(parts.year, parts.month, parts.day) : 0;
    weeks.push({ weekNumber, days: slice });
  }
  return weeks;
}
