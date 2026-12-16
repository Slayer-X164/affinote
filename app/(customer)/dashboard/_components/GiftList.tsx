import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Ellipsis, PencilLine, Share2 } from "lucide-react";
import type { GiftPreview } from "../samples";

const actionStyle =
  "grid size-[2.4em] min-h-8 min-w-8 place-items-center rounded-[.7em] border border-(--edge)";

export default function GiftList({
  gifts,
  recent = false,
}: {
  gifts: GiftPreview[];
  recent?: boolean;
}) {
  const Title = recent ? "h3" : "h2";
  return (
    <section
      aria-label={recent ? "Recent Gifts" : "Gift list"}
      className="min-w-0 rounded-[1em] border border-(--edge) bg-(--div-bg) px-[1.18em] py-[.55em] max-[480px]:px-2.5 max-[480px]:py-1 lg:px-[1.3em] lg:py-[.91em]"
    >
      {recent && (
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
      )}
      <ul
        className={`divide-y divide-[#f7e3e9] ${recent ? "border-t border-[#f7e3e9]" : ""}`}
      >
        {gifts.map(({ title, image, date, status, template }) => (
          <li
            key={title}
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
              <Title className="text-[1em] leading-tight font-bold lg:font-semibold tracking-[-.025em] text-[#22090d] max-[420px]:text-[.93em] lg:text-[.94em]">
                {title}
              </Title>
              <p className="mt-[.38em] text-[max(11px,.85em)] text-(--muted) lg:text-[.82em]">
                {date}
              </p>
            </div>
            <span
              className={`mr-[1.7em] inline-flex min-w-[4.6em] items-center justify-center gap-[.45em] rounded-full py-[.32em]
              text-[max(10px,.85em)] before:size-[.56em] before:rounded-full max-[640px]:mr-[.2em] lg:mr-[1.4em] lg:text-[.8em]
              ${status === "Live" ? "bg-[#e5f6e9] text-[#126d21] before:bg-[#15802a]" : "bg-[#f1eff2] text-(--muted) before:bg-[#a4a4b3]"}`}
            >
              {status}
            </span>
            {status === "Live" ? (
              <button
                type="button"
                disabled
                aria-label={`Share ${title}`}
                className={actionStyle}
              >
                <Share2 className="size-[1.08em]" />
              </button>
            ) : (
              <Link
                href={`/edit/${template}`}
                prefetch={false}
                aria-label={`Edit ${title}`}
                className={`${actionStyle} hover:bg-[#fde4ee]`}
              >
                <PencilLine className="size-[1.08em]" />
              </Link>
            )}
            <button
              type="button"
              disabled
              aria-label={`More options for ${title}`}
              className="grid size-[2.4em] min-w-7 place-items-center max-[480px]:w-7 lg:w-[2.1em]"
            >
              <Ellipsis className="size-[1.4em]" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
