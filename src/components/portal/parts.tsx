"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import type { AcademicRecord } from "@/types/academic";
import { cn } from "@/lib/utils";
import { formatClock, getDaysRemaining, intlDate } from "@/lib/dates";
import { detailsOf, fullTitle, itemName, phaseOf, shortTitle } from "@/lib/plan";
import { usePortal } from "@/components/portal/PortalProvider";

export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto max-w-6xl px-5 pt-7 lg:px-8 lg:pt-10", className)}>{children}</div>;
}

export function PageTitle({ children, note }: { children: React.ReactNode; note?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-[32px] leading-[1.08] font-extrabold tracking-[-0.025em] text-balance lg:text-[44px]">
        {children}
      </h1>
      {note && <p className="mt-2 max-w-[60ch] text-ink-2">{note}</p>}
    </div>
  );
}

export function SectionTitle({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="text-xl font-bold tracking-[-0.01em]">
      {children}
    </h2>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-wash px-5 py-6">
      <p className="text-lg font-bold">{title}</p>
      {children && <div className="mt-1 max-w-[56ch] text-ink-2">{children}</div>}
    </div>
  );
}

/** Links out. The label always says what will open. */
export function OutLink({
  href,
  children,
  solid,
}: {
  href: string;
  children: React.ReactNode;
  solid?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-lg px-4 font-semibold",
        solid ? "bg-ink text-paper hover:bg-ink/85" : "border border-ink/25 hover:border-ink"
      )}
    >
      {children}
      <ExternalLink className="size-4" aria-hidden />
      <span className="sr-only">(opens a new tab)</span>
    </a>
  );
}

/* ---- One quiz, exam or assignment -------------------------------------- */

export function dayLabel(value: string | null, now: Date): string {
  const days = getDaysRemaining(value, now);
  if (days === null) return "No date";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  return intlDate(value, { weekday: "short", day: "numeric", month: "short" })!.replace(",", "");
}

export function ItemDetails({ record }: { record: AcademicRecord }) {
  const { now } = usePortal();
  const d = detailsOf(record);
  const phase = phaseOf(record, now);
  const active = phase !== "done" && phase !== "over";
  const prepDays = getDaysRemaining(record.prepBy, now);
  const facts = [d.room, d.length, d.marks].filter(Boolean);
  const long = fullTitle(record);

  return (
    <div className="space-y-3">
      {long && <p className="font-semibold">{long}</p>}
      {facts.length > 0 && <p>{facts.join(", ")}</p>}
      {d.points.length > 0 && (
        <div>
          <p className="font-semibold">{record.category === "assignment" ? "What to do" : "What to study"}</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-2 marker:text-ink-2/60">
            {d.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}
      {active && record.prepBy && prepDays !== null && prepDays >= 0 && (
        <p className="text-ink-2">Aim to be ready by {dayLabel(record.prepBy, now).toLowerCase() === "today" ? "today" : dayLabel(record.prepBy, now)}.</p>
      )}
      <div className="flex flex-wrap gap-2 pt-1">
        {record.link && (
          <OutLink href={record.link} solid>
            Open attached file
          </OutLink>
        )}
        <OutLink href={record.notionUrl}>See it on the board</OutLink>
      </div>
    </div>
  );
}

/** A tappable row. Closed it answers what, when and where; open it says what to study. */
export function ItemRow({
  record,
  left = "day",
  showCourse = true,
}: {
  record: AcademicRecord;
  left?: "day" | "time";
  showCourse?: boolean;
}) {
  const { now } = usePortal();
  const clock = formatClock(record.date);
  const d = detailsOf(record);
  const late = phaseOf(record, now) === "late";
  const name = showCourse ? itemName(record) : shortTitle(record).replace(/^./, (c) => c.toUpperCase());
  const sub = [d.room, fullTitle(record) ?? d.points[0]].filter(Boolean).join(". ") || d.marks;

  return (
    <li className="border-t border-line first:border-t-0">
      <details className="group">
        <summary className="grid grid-cols-[92px_1fr_20px] items-start gap-3 rounded-lg py-3.5">
          <span suppressHydrationWarning className="leading-snug font-bold whitespace-nowrap">
            {left === "day" ? dayLabel(record.date, now) : (clock ?? "All day")}
            {left === "day" && clock && <span className="block font-medium text-ink-2">{clock}</span>}
          </span>
          <span className="min-w-0 leading-snug">
            <span className="block font-bold">{name}</span>
            {late && <span className="block font-semibold">Past its due date</span>}
            {sub && <span className="block truncate text-ink-2 group-open:hidden">{sub}</span>}
          </span>
          <ChevronDown className="chevron mt-0.5 size-5 text-ink-2" aria-hidden />
        </summary>
        <div className="pb-5 pl-[104px]">
          <ItemDetails record={record} />
        </div>
      </details>
    </li>
  );
}

/* ---- One file, folder, note or recording ------------------------------- */

export function FileRow({ title, sub, href }: { title: string; sub?: string | null; href: string }) {
  return (
    <li className="border-t border-line first:border-t-0">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex min-h-[60px] items-center gap-4 rounded-lg py-3"
      >
        <span className="min-w-0 flex-1 leading-snug">
          <span className="block font-bold underline-offset-4 group-hover:underline">{title}</span>
          {sub && <span className="line-clamp-2 text-ink-2">{sub}</span>}
        </span>
        <ExternalLink className="size-5 shrink-0 text-ink-2" aria-hidden />
        <span className="sr-only">(opens a new tab)</span>
      </a>
    </li>
  );
}

/* ---- Controls ----------------------------------------------------------- */

/** View switch that remembers itself in the address, so views can be shared. */
export function useHashView<T extends string>(views: readonly T[], initial: T): [T, (v: T) => void] {
  const [view, setView] = useState<T>(initial);
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1) as T;
      if (views.includes(h)) setView(h);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [views]);
  const change = (v: T) => {
    setView(v);
    window.history.replaceState(null, "", `#${v}`);
  };
  return [view, change];
}

export function Switch<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-xl bg-wash p-1 sm:inline-flex">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-10 flex-1 rounded-lg px-3 font-semibold whitespace-nowrap sm:px-5",
            value === o.value ? "bg-ink text-paper" : "text-ink-2 hover:text-ink"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function CoursePicker({
  courses,
  value,
  onChange,
}: {
  courses: { code: string; shortName: string }[];
  value: string;
  onChange: (code: string) => void;
}) {
  return (
    <label className="relative block">
      <span className="sr-only">Show one course</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full appearance-none rounded-xl border border-ink/25 bg-paper pr-10 pl-4 font-semibold hover:border-ink sm:w-64"
      >
        <option value="">All courses</option>
        {courses.map((c) => (
          <option key={c.code} value={c.code}>
            {c.shortName}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-3.5 right-3 size-5" aria-hidden />
    </label>
  );
}
