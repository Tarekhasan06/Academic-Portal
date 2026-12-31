"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { AcademicRecord } from "@/types/academic";
import { WINTER_2026_COURSES, cn } from "@/lib/utils";
import { dhakaDayKey, intlDate, monthGridKeys, parseDateSafe, recordDayKey, shiftMonth } from "@/lib/dates";
import { isTask, itemName } from "@/lib/plan";
import { usePortal } from "@/components/portal/PortalProvider";
import {
  CoursePicker,
  Empty,
  ItemRow,
  Page,
  PageTitle,
  SectionTitle,
  Switch,
  dayLabel,
  useHashView,
} from "@/components/portal/parts";

const VIEWS = ["next", "finished", "month"] as const;
type View = (typeof VIEWS)[number];

function groupByDay(items: AcademicRecord[]): [string, AcademicRecord[]][] {
  const map = new Map<string, AcademicRecord[]>();
  for (const r of items) {
    const key = recordDayKey(r.date) ?? "none";
    map.set(key, [...(map.get(key) ?? []), r]);
  }
  return [...map.entries()];
}

function DayList({ items }: { items: AcademicRecord[] }) {
  const { now } = usePortal();
  return (
    <div className="space-y-6">
      {groupByDay(items).map(([key, list]) => (
        <section key={key} className="lg:grid lg:grid-cols-[180px_1fr] lg:gap-6">
          <h2 suppressHydrationWarning className="text-lg font-bold lg:pt-3">
            {key === "none" ? "Date not set" : dayLabel(key, now)}
          </h2>
          <ul>
            {list.map((r) => (
              <ItemRow key={r.id} record={r} left="time" />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function ScheduleView() {
  const { plan, records, now } = usePortal();
  const [view, setView] = useHashView<View>(VIEWS, "next");
  const [course, setCourse] = useState("");
  const only = (list: AcademicRecord[]) => (course ? list.filter((r) => r.course === course) : list);

  const next = only([...plan.late, ...plan.upcoming, ...plan.undated]);
  const finished = only(plan.finished);
  const courseName = WINTER_2026_COURSES.find((c) => c.code === course)?.shortName;

  return (
    <Page className="max-w-4xl">
      <PageTitle>Schedule</PageTitle>
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Switch<View>
          label="Choose a view"
          value={view}
          onChange={setView}
          options={[
            { value: "next", label: "Coming up" },
            { value: "finished", label: "Finished" },
            { value: "month", label: "Month" },
          ]}
        />
        <CoursePicker courses={WINTER_2026_COURSES} value={course} onChange={setCourse} />
      </div>

      {view === "next" &&
        (next.length > 0 ? (
          <DayList items={next} />
        ) : (
          <Empty title={courseName ? `Nothing coming up for ${courseName}` : "Nothing coming up"}>
            <p>New dates show up here once they are on the class board.</p>
            <button
              type="button"
              onClick={() => setView("finished")}
              className="mt-1 min-h-11 font-bold text-ink underline underline-offset-4"
            >
              See what is finished
            </button>
          </Empty>
        ))}

      {view === "finished" &&
        (finished.length > 0 ? (
          <DayList items={finished} />
        ) : (
          <Empty title={courseName ? `Nothing finished yet for ${courseName}` : "Nothing finished yet"} />
        ))}

      {view === "month" && <Month items={only(records.filter(isTask))} todayKey={dhakaDayKey(now)} />}
    </Page>
  );
}

function Month({ items, todayKey }: { items: AcademicRecord[]; todayKey: string }) {
  const [month, setMonth] = useState(todayKey.slice(0, 7));
  const [day, setDay] = useState(todayKey);
  const byDay = useMemo(
    () =>
      new Map(
        groupByDay(
          [...items].sort((a, b) => (parseDateSafe(a.date)?.getTime() ?? 0) - (parseDateSafe(b.date)?.getTime() ?? 0))
        )
      ),
    [items]
  );
  const picked = byDay.get(day) ?? [];
  const go = (by: number) => {
    const m = shiftMonth(month, by);
    setMonth(m);
    // Land on the first day that has something, so an empty panel is never the first thing shown.
    setDay([...byDay.keys()].filter((k) => k.startsWith(m)).sort()[0] ?? `${m}-01`);
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-bold" aria-live="polite">
          {intlDate(`${month}-01`, { month: "long", year: "numeric" })}
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous month"
            className="grid size-11 place-items-center rounded-lg border border-ink/25 hover:border-ink"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next month"
            className="grid size-11 place-items-center rounded-lg border border-ink/25 hover:border-ink"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 text-center text-sm font-semibold text-ink-2" aria-hidden>
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <span key={d} className="py-1">
            {d}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {monthGridKeys(month).map((key) => {
          const list = byDay.get(key) ?? [];
          const inMonth = key.startsWith(month);
          const selected = key === day;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={selected}
              aria-label={`${intlDate(key, { weekday: "long", day: "numeric", month: "long" })}, ${list.length === 0 ? "nothing" : `${list.length} ${list.length === 1 ? "item" : "items"}`}`}
              onClick={() => setDay(key)}
              className={cn(
                "flex min-h-14 flex-col items-center rounded-lg px-1 pt-1.5 pb-1 text-left sm:min-h-24 sm:items-stretch sm:px-2",
                list.length > 0 && inMonth ? "bg-wash font-bold" : "text-ink-2",
                !inMonth && "opacity-45",
                selected ? "ring-2 ring-ink" : "hover:bg-wash"
              )}
            >
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-full sm:-ml-1",
                  key === todayKey && "bg-ink text-paper"
                )}
              >
                {Number(key.slice(8))}
              </span>
              {list.length > 0 && (
                <>
                  <span className="mt-0.5 flex gap-1 sm:hidden" aria-hidden>
                    {list.slice(0, 3).map((r) => (
                      <span key={r.id} className="size-1.5 rounded-full bg-ink" />
                    ))}
                  </span>
                  <span className="mt-1 hidden text-[13px] leading-tight font-semibold sm:block" aria-hidden>
                    <span className="line-clamp-2">{itemName(list[0])}</span>
                    {list.length > 1 && <span className="text-ink-2">and {list.length - 1} more</span>}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <section className="mt-7" aria-live="polite">
        <SectionTitle>
          {intlDate(day, { weekday: "long", day: "numeric", month: "long" })?.replace(",", "")}
        </SectionTitle>
        {picked.length > 0 ? (
          <ul>
            {picked.map((r) => (
              <ItemRow key={r.id} record={r} left="time" />
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-ink-2">Nothing on this day.</p>
        )}
      </section>
    </div>
  );
}
