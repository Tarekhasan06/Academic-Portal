"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { AcademicRecord } from "@/types/academic";
import { WINTER_2026_COURSES } from "@/lib/utils";
import { isTask, itemName } from "@/lib/plan";
import { usePortal } from "@/components/portal/PortalProvider";
import { FileRow, ItemRow, SectionTitle } from "@/components/portal/parts";

const squash = (s: string) => s.toLowerCase().replace(/\s+/g, "");

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const { records } = usePortal();
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const q = squash(query);

  // A native dialog traps focus, closes on Escape and returns focus by itself.
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const found = useMemo(() => {
    if (q.length < 2) return null;
    const hit = (r: AcademicRecord) =>
      squash([itemName(r), r.title, r.course, r.courseName, r.type, r.notedBy ?? "", ...r.topics].join(" ")).includes(q);
    const hits = records.filter(hit);
    return {
      courses: WINTER_2026_COURSES.filter((c) => squash(c.code + c.name + c.shortName).includes(q)).slice(0, 4),
      tasks: hits.filter(isTask).slice(0, 8),
      files: hits.filter((r) => !isTask(r)).slice(0, 12),
    };
  }, [records, q]);
  const none = found && found.courses.length + found.tasks.length + found.files.length === 0;

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      aria-label="Search"
      className="m-0 h-dvh max-h-none w-full max-w-none bg-paper text-ink backdrop:bg-ink/50 sm:mx-auto sm:mt-[8vh] sm:h-auto sm:max-h-[80vh] sm:max-w-2xl sm:rounded-2xl"
    >
      <div className="flex max-h-[inherit] flex-col sm:min-h-48">
        <div className="flex items-center gap-2 border-b border-line px-5 py-3">
          <input
            autoFocus
            type="text" // type="search" would swallow the first Escape
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a course, topic or file"
            aria-label="Search a course, topic or file"
            className="h-11 min-w-0 flex-1 bg-transparent text-lg font-semibold outline-none placeholder:font-medium placeholder:text-ink-2"
          />
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close search"
            className="-mr-2 grid size-11 place-items-center rounded-lg hover:bg-wash"
          >
            <X className="size-6" />
          </button>
        </div>

        <div className="space-y-7 overflow-y-auto px-5 py-5" aria-live="polite">
          {!found && <p className="text-ink-2">Try a course code like 4715, or a topic like fatigue.</p>}
          {none && (
            <p>
              <strong className="font-bold">Nothing matches “{query.trim()}”.</strong> Try a shorter word or a course code.
            </p>
          )}
          {found && found.courses.length > 0 && (
            <section>
              <SectionTitle>Courses</SectionTitle>
              <ul>
                {found.courses.map((c) => (
                  <li key={c.code} className="border-t border-line first:border-t-0">
                    <Link
                      href={`/courses/${c.slug}`}
                      onClick={() => dialog.current?.close()}
                      className="flex min-h-13 items-center justify-between gap-3 font-bold underline-offset-4 hover:underline"
                    >
                      {c.name}
                      <span className="shrink-0 font-normal text-ink-2">{c.code}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {found && found.tasks.length > 0 && (
            <section>
              <SectionTitle>Quizzes, exams and assignments</SectionTitle>
              <ul>
                {found.tasks.map((r) => (
                  <ItemRow key={r.id} record={r} />
                ))}
              </ul>
            </section>
          )}
          {found && found.files.length > 0 && (
            <section>
              <SectionTitle>Files, recordings and notices</SectionTitle>
              <ul>
                {found.files.map((r) => (
                  <FileRow key={r.id} title={r.title} sub={r.topics.join(". ") || null} href={r.link ?? r.notionUrl} />
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </dialog>
  );
}
