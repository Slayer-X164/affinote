import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Gift, Box } from "lucide-react";
import PageHeading from "../_components/PageHeading";

export default function AccountPage() {
  return (
    <>
      <PageHeading title="Account" subtitle="Your Affinote profile." />
      <section className="divide-y divide-(--edge) rounded-[1em] border border-(--edge) bg-(--div-bg) px-[1.2em]">
        <div className="flex items-center gap-[1em] py-[1.3em]">
          <Image
            src="/dashboard/avatar.webp"
            width={96}
            height={96}
            unoptimized
            alt=""
            className="size-[4em] rounded-full"
          />
          <div>
            <h2 className="text-[1.25em] font-[750] lg:font-[650]">Siddhesh</h2>
            <p className="text-[.9em] text-(--muted)">siddhesh@example.com</p>
          </div>
        </div>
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
      </section>
    </>
  );
}
