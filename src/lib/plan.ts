import type { AcademicRecord } from "@/types/academic";
import { formatClock, getDaysRemaining, hasTime, intlDate, parseDateSafe } from "@/lib/dates";
import { getCourseStyle } from "@/lib/utils";

/**
 * Turns board records into plain answers: what is it called, when is it,
 * where is it, what should I study, and is it over.
 */

/** Things a student has to turn up for or hand in. */
export function isTask(r: AcademicRecord): boolean {
  return r.category === "quiz" || r.category === "assignment" || r.category === "event";
}

export type Phase = "done" | "over" | "late" | "today" | "week" | "later" | "undated";

/** A quiz or event counts as over this long after it starts. */
const SITTING_MS = 2 * 60 * 60 * 1000;

/** After this, a hand-in nobody ticked off is treated as finished, not late. */
const LATE_DAYS = 14;

export function phaseOf(r: AcademicRecord, now: Date): Phase {
  if (r.status === "Done") return "done";
  const days = getDaysRemaining(r.date, now);
  if (days === null) return "undated";
  const start = parseDateSafe(r.date)!.getTime();
  const isDeadline = r.category === "assignment";
  const passed = hasTime(r.date)
    ? now.getTime() > start + (isDeadline ? 0 : SITTING_MS)
    : days < 0;
  // You can be late handing something in. You cannot be late for a quiz that has already been held.
  if (passed) return isDeadline && days >= -LATE_DAYS ? "late" : "over";
  if (days <= 0) return "today";
  return days <= 7 ? "week" : "later";
}

const byDate = (a: AcademicRecord, b: AcademicRecord) =>
  (parseDateSafe(a.date)?.getTime() ?? Infinity) - (parseDateSafe(b.date)?.getTime() ?? Infinity);

export interface Plan {
  upcoming: AcademicRecord[];
  late: AcademicRecord[];
  undated: AcademicRecord[];
  finished: AcademicRecord[];
}

export function planOf(records: AcademicRecord[], now: Date): Plan {
  const plan: Plan = { upcoming: [], late: [], undated: [], finished: [] };
  for (const r of records.filter(isTask)) {
    const p = phaseOf(r, now);
    if (p === "done" || p === "over") plan.finished.push(r);
    else if (p === "late") plan.late.push(r);
    else if (p === "undated") plan.undated.push(r);
    else plan.upcoming.push(r);
  }
  plan.upcoming.sort(byDate);
  plan.late.sort(byDate);
  // Newest first, with anything undated at the end.
  plan.finished.sort(
    (a, b) => (parseDateSafe(b.date)?.getTime() ?? 0) - (parseDateSafe(a.date)?.getTime() ?? 0)
  );
  return plan;
}

/**
 * The colour of the app. Colour is used for this and nothing else. It follows upcoming
 * work only, so one item nobody ticked off cannot keep the whole app yellow.
 */
export type Status = "today" | "soon" | "clear";

export function statusOf(plan: Plan, now: Date): Status {
  const next = plan.upcoming[0];
  if (!next) return "clear";
  const p = phaseOf(next, now);
  return p === "today" ? "today" : p === "week" ? "soon" : "clear";
}

/* ---- Names ------------------------------------------------------------ */

function typeWord(r: AcademicRecord): string {
  return r.type.replace(/^[^\p{L}\p{N}]+/u, "").trim().toLowerCase() || "item";
}

/** "quiz 2", or the bare type when the board title is a long description. */
export function shortTitle(r: AcademicRecord): string {
  const title = r.title.trim();
  if (title.length > 24) return typeWord(r);
  return title.replace(/^(quiz|assignment|mid exam|final exam|classwork|viva|presentation)/i, (m) =>
    m.toLowerCase()
  );
}

export function hasCourse(r: AcademicRecord): boolean {
  return Boolean(r.course && r.course !== "General");
}

/** "Material Handling quiz 2" */
export function itemName(r: AcademicRecord): string {
  return hasCourse(r) ? `${getCourseStyle(r.course).shortName} ${shortTitle(r)}` : r.title;
}

/** Board title, only when itemName had to shorten it. */
export function fullTitle(r: AcademicRecord): string | null {
  return hasCourse(r) && r.title.trim().length > 24 ? r.title.trim() : null;
}

/** "today at 2:30 pm", "on Wednesday at 11:45 am", "on 21 December" */
export function whenPhrase(r: AcademicRecord, now: Date): string {
  const days = getDaysRemaining(r.date, now);
  if (days === null) return "with no date yet";
  const day =
    days === 0
      ? "today"
      : days === 1
        ? "tomorrow"
        : days === -1
          ? "yesterday"
          : days > 1 && days < 7
            ? `on ${intlDate(r.date, { weekday: "long" })}`
            : `on ${intlDate(r.date, { day: "numeric", month: "long" })}`;
  const clock = formatClock(r.date);
  return clock ? `${day} at ${clock}` : day;
}

export function sentenceOf(r: AcademicRecord, now: Date): string {
  const verb = r.category === "assignment" ? "is due" : "is";
  return `${itemName(r)} ${verb} ${whenPhrase(r, now)}`;
}

/* ---- Details hidden in the board's Topics text ------------------------ */

const ROOM = /\b(?:Room\s+\d+[A-Z]?|Auditorium)\b/i;
const CLOCK = /\d{1,2}[:.]\d{2}\s*(?:[ap]\.?m\.?)?/gi;
const RANGE = /(\d{1,2}[:.]\d{2}\s*[ap]m)\s*[–-]\s*(\d{1,2}[:.]\d{2}\s*[ap]m)/i;
const LENGTH = /(\d+)\s*(mins?|minutes|hours?|hrs?)\b/i;
const DAY_MONTH = /\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b/i;
const WEEKDAY = /\b(?:sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)(?:day|nesday|sday|rsday|urday)?\b/gi;

export interface Details {
  room: string | null;
  length: string | null;
  marks: string | null;
  /** What to study or do, with date, time, room and marks repeats removed. */
  points: string[];
}

export function detailsOf(r: AcademicRecord): Details {
  const text = r.topics.join(" · ");
  const lengthMatch = text.match(LENGTH);
  const ownDay = intlDate(r.date, { day: "numeric", month: "short" })?.toLowerCase() ?? null;

  const points = r.topics.filter((chunk) => {
    // If the note names a different day than the board's date, keep it: a student needs to see that.
    const day = chunk.match(DAY_MONTH);
    if (day && ownDay && !ownDay.startsWith(`${Number(day[1])} ${day[2].toLowerCase()}`)) return true;
    const rest = chunk
      .replace(RANGE, "")
      .replace(new RegExp(LENGTH, "gi"), "")
      .replace(CLOCK, "")
      .replace(new RegExp(DAY_MONTH, "gi"), "")
      .replace(WEEKDAY, "")
      .replace(new RegExp(ROOM, "gi"), "")
      .replace(/\d+(?:\s*or\s*\d+)?\s*marks?/gi, "")
      .replace(/\bin class\b|\bclass time\b|\b\d+(?:st|nd|rd|th)\s+academic building\b/gi, "");
    return rest.replace(/[^\p{L}\p{N}]/gu, "").length > 2;
  });

  const marks = r.marks === null || String(r.marks).trim() === "" ? null : String(r.marks).trim();
  return {
    room: text.match(ROOM)?.[0] ?? null,
    length: lengthMatch
      ? `${lengthMatch[1]} ${/^h/i.test(lengthMatch[2]) ? "hour" : "minute"}${lengthMatch[1] === "1" ? "" : "s"}`
      : null,
    marks: marks && /^[\d.]+(?:\s*or\s*[\d.]+)?$/.test(marks) ? `${marks} marks` : marks,
    points,
  };
}
