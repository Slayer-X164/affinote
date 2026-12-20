import Avatar from "../_components/Avatar";
import SignOut from "../_components/SignOut";
import { getCustomer } from "../customer";
import Link from "next/link";
import { ChevronRight, Gift, Box } from "lucide-react";
import PageHeading from "../_components/PageHeading";

export default async function AccountPage() {
  const user = await getCustomer();
  return (
    <>
      <PageHeading title="Account" subtitle="Your Affinote profile." />
      <section className="divide-y divide-(--edge) rounded-[1em] border border-(--edge) bg-(--div-bg) px-[1.2em]">
        <div className="flex items-center gap-[1em] py-[1.3em]">
          <span className="size-[4em] shrink-0">
            <Avatar name={user.name || user.email} avatar={user.avatar} />
          </span>
          <div className="min-w-0 wrap-anywhere">
            <h2 className="text-[1.25em] font-[750] lg:font-[650]">
              {user.name || "Google account"}
            </h2>
            <p className="text-[.9em] text-(--muted)">{user.email}</p>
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
        <SignOut />
      </section>
    </>
  );
}
