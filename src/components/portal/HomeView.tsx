"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { WINTER_2026_COURSES } from "@/lib/utils";
import { getDaysRemaining, parseDateSafe } from "@/lib/dates";
import { detailsOf, fullTitle, sentenceOf } from "@/lib/plan";
import { usePortal } from "@/components/portal/PortalProvider";
import { ItemRow, OutLink, SectionTitle, dayLabel } from "@/components/portal/parts";

const POINTS_SHOWN = 3;
/** Older notices stay on their course page. */
const NOTICE_DAYS = 21;

export function HomeView() {
  const { plan, now, records, status } = usePortal();
  const [allPoints, setAllPoints] = useState(false);
  const next = plan.upcoming[0];
  const after = plan.upcoming.slice(1, 7);
  const d = next ? detailsOf(next) : null;
  const facts = d ? [d.room, d.length, d.marks].filter(Boolean) : [];
  const points = d ? (allPoints ? d.points : d.points.slice(0, POINTS_SHOWN)) : [];
  const hidden = d ? d.points.length - points.length : 0;

  const notices = records
    .filter((r) => r.category === "announcement" || r.category === "syllabus")
    .filter((r) => (getDaysRemaining(r.date ?? r.posted, now) ?? -Infinity) >= -NOTICE_DAYS)
    .sort(
      (a, b) =>
        (parseDateSafe(b.date ?? b.posted)?.getTime() ?? 0) -
        (parseDateSafe(a.date ?? a.posted)?.getTime() ?? 0)
    )
    .slice(0, 3);

  return (
    <div className="lg:grid lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[11fr_9fr]">
      {/* The answer */}
      <section className="bg-status pb-11 lg:pb-16">
        <div className="px-5 pt-4 lg:sticky lg:top-0 lg:pt-14 lg:pr-10 lg:pl-[max(2rem,calc((100%/0.55-72rem)/2+2rem))]">
          <h1
            suppressHydrationWarning
            className="text-[36px] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance lg:text-[64px] lg:leading-[1]"
          >
            {next
              ? sentenceOf(next, now)
              : status === "offline"
                ? "The class board is not loading"
                : plan.undated.length > 0
                  ? "Nothing due on a set date"
                  : "Nothing due right now"}
          </h1>

          {next ? (
            <>
              {fullTitle(next) && <p className="mt-4 text-lg font-semibold">{fullTitle(next)}</p>}
              {facts.length > 0 && (
                <p className="mt-4 text-lg font-semibold lg:text-xl">{facts.join(", ")}</p>
              )}
              {points.length > 0 && (
                <div className="mt-5 max-w-[58ch] rounded-xl bg-paper/55 px-4 py-3.5 lg:px-5 lg:py-4">
                  <h2 className="font-bold">{next.category === "assignment" ? "What to do" : "What to study"}</h2>
                  <ul className="mt-1 list-disc space-y-1 pl-5">
                    {points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  {hidden > 0 && (
                    <button
                      type="button"
                      onClick={() => setAllPoints(true)}
                      className="mt-1 min-h-11 font-bold underline underline-offset-4"
                    >
                      Show {hidden} more
                    </button>
                  )}
                </div>
              )}
              {next.link && (
                <div className="mt-5">
                  <OutLink href={next.link} solid>
                    Open attached file
                  </OutLink>
                </div>
              )}
            </>
          ) : (
            status !== "offline" && (
              <p className="mt-4 max-w-[40ch] text-lg font-medium lg:text-xl">
                New quizzes and assignments show up here once they are on the class board.
              </p>
            )
          )}
        </div>
      </section>

      {/* Everything after it */}
      <div className="relative -mt-6 space-y-9 rounded-t-[22px] bg-paper px-5 pt-5 lg:mt-0 lg:max-w-xl lg:rounded-none lg:px-10 lg:pt-14">
        {after.length > 0 && (
          <section>
            <SectionTitle>After that</SectionTitle>
            <ul>
              {after.map((r) => (
                <ItemRow key={r.id} record={r} />
              ))}
            </ul>
          </section>
        )}

        {plan.late.length > 0 && (
          <section>
            <SectionTitle>Not marked done yet</SectionTitle>
            <ul>
              {plan.late.map((r) => (
                <ItemRow key={r.id} record={r} />
              ))}
            </ul>
          </section>
        )}

        {plan.undated.length > 0 && (
          <section>
            <SectionTitle>Date not set yet</SectionTitle>
            <ul>
              {plan.undated.map((r) => (
                <ItemRow key={r.id} record={r} />
              ))}
            </ul>
          </section>
        )}

        {plan.upcoming.length === 0 && plan.finished.length > 0 && (
          <section>
            <SectionTitle>Just finished</SectionTitle>
            <ul>
              {plan.finished.slice(0, 3).map((r) => (
                <ItemRow key={r.id} record={r} />
              ))}
            </ul>
            <Link
              href="/schedule#finished"
              className="mt-1 inline-flex min-h-11 items-center font-bold underline underline-offset-4"
            >
              See everything finished
            </Link>
          </section>
        )}

        <section>
          <SectionTitle>Go to a course</SectionTitle>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {WINTER_2026_COURSES.filter((c) => !c.isLab).map((c) => (
              <li key={c.code}>
                <Link
                  href={`/courses/${c.slug}`}
                  className="flex min-h-13 items-center justify-between gap-1 rounded-xl bg-wash px-4 py-2 leading-tight font-semibold hover:bg-line"
                >
                  {c.shortName}
                  <ChevronRight className="size-4 shrink-0 text-ink-2" aria-hidden />
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/courses"
                className="flex min-h-13 items-center justify-between gap-1 rounded-xl px-4 py-2 leading-tight font-semibold underline underline-offset-4"
              >
                All courses
              </Link>
            </li>
          </ul>
        </section>

        {notices.length > 0 && (
          <section>
            <SectionTitle>Notices</SectionTitle>
            <ul>
              {notices.map((n) => (
                <li key={n.id} className="grid grid-cols-[92px_1fr] gap-3 border-t border-line py-3.5 first:border-t-0">
                  <span suppressHydrationWarning className="leading-snug whitespace-nowrap text-ink-2">
                    {dayLabel(n.date ?? n.posted, now)}
                  </span>
                  <a
                    href={n.link ?? n.notionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="leading-snug font-semibold underline-offset-4 hover:underline"
                  >
                    {n.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
