import SignOut from "../_components/SignOut";
import Link from "next/link";
import { ChevronRight, Gift, Box } from "lucide-react";
import PageHeading from "../_components/PageHeading";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeading title="Account" subtitle="Your Affinote profile." />
      <section className="divide-y divide-(--edge) rounded-[1em] border border-(--edge) bg-(--div-bg) px-[1.2em]">
        {children}
        <Link
          href="/dashboard/gifts"
          className="flex items-center gap-[.8em] py-[1em] font-bold lg:font-semibold hover:text-(--accent)"
        >
          <Gift aria-hidden /> My Gifts{" "}
          <ChevronRight aria-hidden className="ml-auto" />
        </Link>
        <Link
          href="/dashboard/orders"
          className="flex items-center gap-[.8em] py-[1em] font-bold lg:font-semibold hover:text-(--accent)"
        >
          <Box aria-hidden /> Orders{" "}
          <ChevronRight aria-hidden className="ml-auto" />
        </Link>
        <SignOut />
      </section>
    </>
  );
}
