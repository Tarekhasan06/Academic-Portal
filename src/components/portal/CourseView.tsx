"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { AcademicRecord, CourseInfo } from "@/types/academic";
import { parseDateSafe } from "@/lib/dates";
import { usePortal } from "@/components/portal/PortalProvider";
import { Empty, FileRow, ItemRow, Page, PageTitle, SectionTitle, dayLabel } from "@/components/portal/parts";

export function CourseView({ course }: { course: CourseInfo }) {
  const { plan, records, now } = usePortal();
  const mine = (r: AcademicRecord) => r.course === course.code;
  const newest = (a: AcademicRecord, b: AcademicRecord) =>
    (parseDateSafe(b.date ?? b.posted)?.getTime() ?? 0) - (parseDateSafe(a.date ?? a.posted)?.getTime() ?? 0);

  const next = [...plan.late, ...plan.upcoming, ...plan.undated].filter(mine);
  const finished = plan.finished.filter(mine);
  const own = records.filter(mine);
  const notices = own.filter((r) => r.category === "announcement" || r.category === "syllabus").sort(newest);
  const files = own.filter((r) => ["note", "resource", "class-log"].includes(r.category)).sort(newest);
  // Older recordings carry the course code in their title but no course on the board.
  const code = course.code.replace(/\s/g, "").toLowerCase();
  const recordings = records.filter(
    (r) => r.category === "playlist" && (mine(r) || r.title.replace(/\s/g, "").toLowerCase().startsWith(code))
  );

  const fileSub = (r: AcademicRecord) =>
    [r.topics.join(". "), r.notedBy && `Notes by ${r.notedBy}`].filter(Boolean).join(". ") || null;

  return (
    <Page>
      <Link href="/courses" className="-ml-1 mb-3 inline-flex min-h-11 items-center gap-1 font-semibold underline-offset-4 hover:underline">
        <ChevronLeft className="size-5" aria-hidden />
        All courses
      </Link>
      <PageTitle note={course.code}>{course.name}</PageTitle>

      <div className="grid gap-10 lg:grid-cols-[11fr_9fr] lg:gap-16">
        <div className="space-y-10">
          <section>
            <SectionTitle>Coming up</SectionTitle>
            {next.length > 0 ? (
              <ul>
                {next.map((r) => (
                  <ItemRow key={r.id} record={r} showCourse={false} />
                ))}
              </ul>
            ) : (
              <div className="mt-3">
                <Empty title="Nothing due for this course" />
              </div>
            )}
          </section>
          {finished.length > 0 && (
            <section>
              <SectionTitle>Finished</SectionTitle>
              <ul>
                {finished.map((r) => (
                  <ItemRow key={r.id} record={r} showCourse={false} />
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="space-y-10">
          {files.length > 0 && (
            <section>
              <SectionTitle>Notes and files</SectionTitle>
              <ul>
                {files.map((r) => (
                  <FileRow key={r.id} title={r.title} sub={fileSub(r)} href={r.link ?? r.notionUrl} />
                ))}
              </ul>
            </section>
          )}
          {recordings.length > 0 && (
            <section>
              <SectionTitle>Class recordings</SectionTitle>
              <ul>
                {recordings.map((r) => (
                  <FileRow key={r.id} title={r.title} href={r.link ?? r.notionUrl} />
                ))}
              </ul>
            </section>
          )}
          {notices.length > 0 && (
            <section>
              <SectionTitle>Notices</SectionTitle>
              <ul suppressHydrationWarning>
                {notices.map((r) => (
                  <FileRow
                    key={r.id}
                    title={r.title}
                    sub={dayLabel(r.date ?? r.posted, now)}
                    href={r.link ?? r.notionUrl}
                  />
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </Page>
  );
}
