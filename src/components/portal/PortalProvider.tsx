"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { PortalDataResult } from "@/types/academic";
import { planOf, statusOf, type Plan, type Status } from "@/lib/plan";

interface PortalValue extends PortalDataResult {
  now: Date;
  plan: Plan;
  status: Status | "offline";
}

const PortalContext = createContext<PortalValue | null>(null);

/**
 * Pages are cached for minutes at a time, so "today" is worked out again in the
 * browser: on load, every minute, and whenever the student comes back to the tab.
 */
export function PortalProvider({
  data,
  children,
}: {
  data: PortalDataResult;
  children: React.ReactNode;
}) {
  const [now, setNow] = useState(() => new Date(data.fetchedAt));

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const value = useMemo<PortalValue>(() => {
    const plan = planOf(data.records, now);
    const offline = !data.configured || data.error !== null;
    return { ...data, now, plan, status: offline ? "offline" : statusOf(plan, now) };
  }, [data, now]);

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalValue {
  const value = useContext(PortalContext);
  if (!value) throw new Error("usePortal must be used inside PortalProvider");
  return value;
}
