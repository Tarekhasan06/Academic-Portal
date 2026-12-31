import { eachDayOfInterval, endOfMonth, endOfWeek, parseISO, startOfMonth, startOfWeek } from "date-fns";

/**
 * All academic dates belong to Dhaka. The server runs in UTC, so every display
 * and day difference is computed in Asia/Dhaka. That keeps an 08:00 quiz at
 * 08:00 and keeps server and browser renders the same.
 */
export const PORTAL_TZ = "Asia/Dhaka";
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export function parseDateSafe(value: string | null | undefined): Date | null {
  const v = value?.trim();
  if (!v) return null;
  const parsed = DATE_ONLY.test(v) ? new Date(`${v}T00:00:00+06:00`) : parseISO(v);
  if (!Number.isNaN(parsed.getTime())) return parsed;
  const fallback = new Date(v);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

/** True when the board value carries a clock time, not only a day. */
export function hasTime(value: string | null | undefined): boolean {
  return Boolean(value && /T\d{2}:\d{2}/.test(value));
}

/** "2026-11-27" for the Dhaka calendar day a moment falls on. */
export function dhakaDayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PORTAL_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function recordDayKey(value: string | null | undefined): string | null {
  const v = value?.trim();
  if (!v) return null;
  if (DATE_ONLY.test(v)) return v;
  const parsed = parseDateSafe(v);
  return parsed ? dhakaDayKey(parsed) : null;
}

const keyToUtc = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

export function getDaysRemaining(value: string | null | undefined, now: Date): number | null {
  const key = recordDayKey(value);
  return key ? Math.round((keyToUtc(key) - keyToUtc(dhakaDayKey(now))) / 86_400_000) : null;
}

export function intlDate(
  value: string | Date | null | undefined,
  options: Intl.DateTimeFormatOptions
): string | null {
  const date = value instanceof Date ? value : parseDateSafe(value);
  return date ? new Intl.DateTimeFormat("en-GB", { ...options, timeZone: PORTAL_TZ }).format(date) : null;
}

/** "2:30 pm", or null when the board only gives a day. */
export function formatClock(value: string | null | undefined): string | null {
  if (!hasTime(value)) return null;
  const date = parseDateSafe(value);
  if (!date) return null;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: PORTAL_TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .replace(/\s/g, " ")
    .toLowerCase();
}

/** Day keys for a month grid, Sunday first. */
export function monthGridKeys(monthKey: string): string[] {
  const [y, m] = monthKey.split("-").map(Number);
  const ref = new Date(y, m - 1, 1);
  const pad = (n: number) => String(n).padStart(2, "0");
  return eachDayOfInterval({
    start: startOfWeek(startOfMonth(ref)),
    end: endOfWeek(endOfMonth(ref)),
  }).map((d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
}

export function shiftMonth(monthKey: string, by: number): string {
  const [y, m] = monthKey.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return d.toISOString().slice(0, 7);
}
