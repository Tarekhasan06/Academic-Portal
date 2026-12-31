import Link from "next/link";
import { Page, PageTitle } from "@/components/portal/parts";

export default function NotFound() {
  return (
    <Page>
      <PageTitle note="The link may be old, or the address has a typing mistake.">This page does not exist</PageTitle>
      <Link href="/" className="inline-flex min-h-11 items-center rounded-lg bg-ink px-5 font-semibold text-paper">
        Go to Home
      </Link>
    </Page>
  );
}
