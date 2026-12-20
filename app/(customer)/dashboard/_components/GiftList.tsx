import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ShareGift from "./ShareGift";
import type { GiftRecord } from "../records";
import { StatusBadge } from "./StatusBadge";
import LoadingRows from "./LoadingRows";

const actionStyle =
  "grid size-[2.4em] min-h-8 min-w-8 place-items-center rounded-[.7em] border border-(--edge)";

export default function GiftList({ gifts }: { gifts?: GiftRecord[] }) {
  return (
    <section
      aria-label="Recent Gifts"
      className="min-w-0 rounded-[1em] border border-(--edge) bg-(--div-bg) px-[1.18em] py-[.55em] max-[480px]:px-2.5 max-[480px]:py-1 lg:px-[1.3em] lg:py-[.91em]"
    >
      <div className="flex items-center justify-between pb-[.7em] max-[480px]:pb-1">
        <h2 className="text-[1.38em] font-[750] lg:font-[650] tracking-[-.019em]">
          Recent Gifts
        </h2>
        <Link
          href="/dashboard/gifts"
          className="flex min-h-8 items-center gap-[.3em] font-semibold lg:font-medium text-(--accent) hover:underline lg:text-[.86em]"
        >
          View All <ArrowRight className="size-[1.1em]" aria-hidden />
        </Link>
      </div>
      {gifts?.length === 0 && (
        <p className="my-6 text-(--muted)">
          Your published gifts will appear here.
        </p>
      )}
      <ul className="divide-y divide-[#f7e3e9] border-t border-[#f7e3e9]">
        {!gifts && <LoadingRows recent />}
        {gifts?.map(({ id, title, image, displayDate, status, href }) => (
          <li
            key={id}
            className="flex min-h-[3.94em] items-center gap-[.6em] py-[.36em]
            max-[480px]:min-h-0 max-[480px]:gap-1 max-[480px]:py-1 lg:min-h-[4.9em] lg:py-[.58em]"
          >
            <Image
              src={image}
              width={134}
              height={76}
              alt=""
              unoptimized
              className="mr-[.54em] h-[3.1em] w-[5.55em] rounded-[.56em] object-cover max-[480px]:mr-1 max-[480px]:h-[9.5vw] max-[480px]:w-[14vw] lg:h-[3.65em] lg:w-[5.3em]"
            />
            <div className="min-w-0 flex-1">
              <h3 className="wrap-anywhere text-[1em] leading-tight font-bold lg:font-semibold tracking-[-.025em] text-[#22090d] max-[420px]:text-[.93em] lg:text-[.94em]">
                <Link href={href} prefetch={false} className="hover:underline">
                  {title}
                </Link>
              </h3>
              <p className="mt-[.38em] text-[max(11px,.85em)] text-(--muted) lg:text-[.82em]">
                {displayDate}
              </p>
            </div>
            <StatusBadge status={status} />
            <ShareGift id={id} title={title} className={actionStyle} />
          </li>
        ))}
      </ul>
    </section>
  );
}
