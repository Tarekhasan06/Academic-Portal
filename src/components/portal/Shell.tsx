"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarDays, Folder, House, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { intlDate } from "@/lib/dates";
import { sentenceOf } from "@/lib/plan";
import { usePortal } from "@/components/portal/PortalProvider";
import { SearchDialog } from "@/components/portal/SearchDialog";

const NAV = [
  { href: "/", label: "Home", icon: House },
  { href: "/schedule", label: "Schedule", icon: CalendarDays },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/files", label: "Files", icon: Folder },
];

const THEME = { today: "#ffc928", soon: "#a9d4ff", clear: "#a9e6bd", offline: "#d5dbe3" };

export function Shell({ children }: { children: React.ReactNode }) {
  const { status, plan, now, configured, error } = usePortal();
  const pathname = usePathname();
  const [searching, setSearching] = useState(false);
  const closeSearch = useCallback(() => setSearching(false), []);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const isHome = pathname === "/";
  const next = plan.upcoming[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The phone's own browser bar takes the status colour too.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME[status]);
  }, [status]);

  return (
    <div data-status={status} className="min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-ink px-4 py-3 font-semibold text-paper focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>

      <header className="bg-status">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 lg:h-16 lg:px-8">
          {isHome ? (
            <p suppressHydrationWarning className="font-semibold">
              {intlDate(now, { weekday: "long", day: "numeric", month: "long" })?.replace(",", "")}
            </p>
          ) : (
            <Link href="/" className="flex min-h-11 min-w-0 items-center font-semibold underline-offset-4 hover:underline">
              <span suppressHydrationWarning className="line-clamp-2 text-[15px] leading-tight lg:text-base">
                {status === "offline"
                  ? "Class board not available"
                  : next
                    ? sentenceOf(next, now)
                    : "Nothing due"}
              </span>
            </Link>
          )}

          <div className="flex shrink-0 items-center gap-1">
            <nav aria-label="Main" className="hidden lg:block">
              <ul className="flex gap-1">
                {NAV.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={cn(
                        "flex h-10 items-center rounded-lg px-4 font-semibold",
                        isActive(item.href) ? "bg-ink text-paper" : "hover:bg-ink/10"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <button
              type="button"
              onClick={() => setSearching(true)}
              className="-mr-2 flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 font-semibold hover:bg-ink/10 lg:px-4"
            >
              <Search className="size-[22px]" strokeWidth={2.2} aria-hidden />
              <span className="sr-only lg:not-sr-only">Search</span>
            </button>
          </div>
        </div>
      </header>

      {(!configured || error) && (
        <div role="alert" className="border-b border-line bg-paper">
          <p className="mx-auto max-w-6xl px-5 py-4 lg:px-8">
            <strong className="font-bold">The class board could not be loaded.</strong>{" "}
            {configured
              ? "Notion did not answer. Reload in a few minutes. Until then, check the board in Notion."
              : "Whoever runs this site needs to set NOTION_TOKEN and NOTION_DATABASE_ID."}
          </p>
        </div>
      )}

      <main id="main" className="pb-24 lg:pb-16">
        {children}
      </main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="grid grid-cols-4">
          {NAV.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-0.5 text-[13px] font-semibold",
                    active ? "text-ink" : "text-ink-2"
                  )}
                >
                  <span className={cn("grid h-7 w-12 place-items-center rounded-full", active && "bg-status")}>
                    <Icon className="size-[21px]" strokeWidth={2} aria-hidden />
                  </span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {searching && <SearchDialog onClose={closeSearch} />}
    </div>
  );
}
