"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { AcademicRecord } from "@/types/academic";
import { WINTER_2026_COURSES } from "@/lib/utils";
import { usePortal } from "@/components/portal/PortalProvider";
import { Empty, FileRow, Page, PageTitle, SectionTitle, Switch, useHashView } from "@/components/portal/parts";

const VIEWS = ["notes", "shared", "recordings"] as const;
type View = (typeof VIEWS)[number];
const THIS_SEMESTER = "This semester";

function matches(r: AcademicRecord, q: string): boolean {
  if (!q) return true;
  const text = [r.title, r.course, r.courseName, r.semester, r.notedBy ?? "", ...r.topics].join(" ").toLowerCase();
  // Ignore spaces so "ipe4715" finds "IPE 4715".
  return text.includes(q) || text.replace(/\s/g, "").includes(q.replace(/\s/g, ""));
}

function Group({ title, items }: { title: string; items: AcademicRecord[] }) {
  return (
    <section className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-8">
      <div className="lg:pt-3">
        <SectionTitle>{title}</SectionTitle>
      </div>
      <ul>
        {items.map((r) => (
          <FileRow
            key={r.id}
            title={r.title}
            sub={[r.topics.join(". "), r.notedBy && `Notes by ${r.notedBy}`].filter(Boolean).join(". ") || null}
            href={r.link ?? r.notionUrl}
          />
        ))}
      </ul>
    </section>
  );
}

export function FilesView() {
  const { records } = usePortal();
  const [view, setView] = useHashView<View>(VIEWS, "notes");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const groups = useMemo(() => {
    const found = records.filter((r) => matches(r, q));
    const byCourse = (list: AcademicRecord[], other: string) => {
      const out = WINTER_2026_COURSES.map(
        (c) => [c.shortName, list.filter((r) => r.course === c.code)] as [string, AcademicRecord[]]
      );
      const known = new Set(WINTER_2026_COURSES.map((c) => c.code));
      out.push([other, list.filter((r) => !known.has(r.course))]);
      return out.filter(([, items]) => items.length > 0);
    };

    const recordings = found.filter((r) => r.category === "playlist");
    const bySemester = new Map<string, AcademicRecord[]>();
    for (const r of recordings) {
      const current = WINTER_2026_COURSES.some((c) => c.code === r.course);
      const key = current ? THIS_SEMESTER : r.semester || "Other";
      bySemester.set(key, [...(bySemester.get(key) ?? []), r]);
    }
    return {
      notes: byCourse(found.filter((r) => r.category === "note"), "Other notes"),
      shared: byCourse(found.filter((r) => r.category === "resource"), "For every course"),
      recordings: [...bySemester.entries()]
        .sort(
          ([a], [b]) =>
            Number(b === THIS_SEMESTER) - Number(a === THIS_SEMESTER) || b.localeCompare(a, "en", { numeric: true })
        )
        .map(([k, list]) => [k, list.sort((a, b) => a.title.localeCompare(b.title))] as [string, AcademicRecord[]]),
    };
  }, [records, q]);

  const shown = groups[view];
  const elsewhere = VIEWS.filter((v) => v !== view && groups[v].length > 0);
  const label: Record<View, string> = { notes: "Notes", shared: "Shared folders", recordings: "Recordings" };

  return (
    <Page className="max-w-4xl">
      <PageTitle>Files</PageTitle>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Switch<View>
          label="Choose a kind of file"
          value={view}
          onChange={setView}
          options={VIEWS.map((v) => ({ value: v, label: v === "shared" ? "Shared" : label[v] }))}
        />
        <label className="relative block sm:w-64">
          <span className="sr-only">Find a file by course or name</span>
          <Search className="pointer-events-none absolute top-3.5 left-3.5 size-5 text-ink-2" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Course or file name"
            className="h-12 w-full rounded-xl border border-ink/25 bg-paper pr-3 pl-11 placeholder:text-ink-2 hover:border-ink"
          />
        </label>
      </div>

      {shown.length > 0 ? (
        <div className="space-y-9">
          {shown.map(([title, items]) => (
            <Group key={title} title={title} items={items} />
          ))}
        </div>
      ) : (
        <Empty title={q ? `No ${label[view].toLowerCase()} match “${query.trim()}”` : `No ${label[view].toLowerCase()} yet`}>
          {q && elsewhere.length > 0 && (
            <button
              type="button"
              onClick={() => setView(elsewhere[0])}
              className="min-h-11 font-bold text-ink underline underline-offset-4"
            >
              See matches in {label[elsewhere[0]].toLowerCase()}
            </button>
          )}
        </Empty>
      )}
    </Page>
  );
}
