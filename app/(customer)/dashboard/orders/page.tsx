import { Box } from "lucide-react";
import PageHeading from "../_components/PageHeading";
import Link from "next/link";
import { getDashboardRecords } from "../records";
import { StatusBadge } from "../_components/StatusBadge";

export default async function OrdersPage() {
  const { orders } = await getDashboardRecords();
  return (
    <>
      <PageHeading title="Orders" subtitle="Your purchase history." />
      <ul className="divide-y divide-(--edge) rounded-[1em] border border-(--edge) bg-(--div-bg) px-[1.2em]">
        {!orders.length && (
          <li className="py-10 text-center text-(--muted)">
            You haven’t made any purchases yet.
          </li>
        )}
        {orders.map(({ id, title, displayDate, href }) => (
          <li key={id} className="flex items-center gap-[1em] py-[1em]">
            <span className="grid size-[3em] place-items-center rounded-[1em] bg-[#ffeddf] text-[#ae4d04]">
              <Box aria-hidden className="size-[1.7em]" strokeWidth={1.5} />
            </span>
            <div className="min-w-0 flex-1 wrap-anywhere">
              <h2 className="font-[750] lg:font-[650]">
                <Link href={href} prefetch={false} className="hover:underline">
                  {title}
                </Link>
              </h2>
              <p className="mt-1 text-[.88em] text-(--muted)">{displayDate}</p>
            </div>
            <StatusBadge status="Paid" />
          </li>
        ))}
      </ul>
    </>
  );
}
