"use client";

import { useEffect } from "react";
import { Page, PageTitle } from "@/components/portal/parts";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Page>
      <PageTitle note="Something broke while showing the class board. Your board in Notion is not affected.">
        This page did not load
      </PageTitle>
      <button type="button" onClick={reset} className="min-h-11 rounded-lg bg-ink px-5 font-semibold text-paper">
        Try again
      </button>
    </Page>
  );
}
