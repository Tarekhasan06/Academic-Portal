"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { CourseInfo } from "@/types/academic";
import { WINTER_2026_COURSES } from "@/lib/utils";
import { shortTitle, whenPhrase } from "@/lib/plan";
import { usePortal } from "@/components/portal/PortalProvider";
import { Page, PageTitle, SectionTitle } from "@/components/portal/parts";

function CourseLink({ course }: { course: CourseInfo }) {
  const { plan, now } = usePortal();
  const mine = (r: { course: string }) => r.course === course.code;
  const next = plan.late.find(mine) ?? plan.upcoming.find(mine);
  const undated = plan.undated.find(mine);
  const line = next
    ? `${shortTitle(next).replace(/^./, (c) => c.toUpperCase())} ${whenPhrase(next, now)}`
    : undated
      ? `${shortTitle(undated).replace(/^./, (c) => c.toUpperCase())}, date not set yet`
      : "Nothing due";

  return (
    <li className="border-t border-line first:border-t-0">
      <Link href={`/courses/${course.slug}`} className="group flex min-h-[72px] items-center gap-4 rounded-lg py-3">
        <span className="min-w-0 flex-1 leading-snug">
          <span className="block text-lg font-bold underline-offset-4 group-hover:underline">{course.name}</span>
          <span suppressHydrationWarning className={next ? "font-semibold" : "text-ink-2"}>
            {line}
          </span>
        </span>
        <span className="shrink-0 text-ink-2">{course.code}</span>
        <ChevronRight className="size-5 shrink-0 text-ink-2" aria-hidden />
      </Link>
    </li>
  );
}

export function CoursesView() {
  const theory = WINTER_2026_COURSES.filter((c) => !c.isLab);
  const labs = WINTER_2026_COURSES.filter((c) => c.isLab);
  return (
    <Page>
      <PageTitle note="Each course has its quizzes, notes, files and class recordings in one place.">Courses</PageTitle>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <section>
          <SectionTitle>Theory</SectionTitle>
          <ul>
            {theory.map((c) => (
              <CourseLink key={c.code} course={c} />
            ))}
          </ul>
        </section>
        <section>
          <SectionTitle>Labs, design and thesis</SectionTitle>
          <ul>
            {labs.map((c) => (
              <CourseLink key={c.code} course={c} />
            ))}
          </ul>
        </section>
      </div>
    </Page>
  );
}
