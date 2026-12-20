import DiscardDraft from "./DiscardDraft";
import ShareGift from "./ShareGift";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Play, Plus } from "lucide-react";
import type { GiftRecord } from "../records";
import { StatusBadge } from "./StatusBadge";
import PanelTitle from "./PanelTitle";

const button =
  "inline-flex min-h-[max(40px,3em)] items-center justify-center gap-[.45em] rounded-[.72em] border border-(--edge) px-[.65em] enabled:cursor-pointer enabled:hover:border-[#c9708b] hover:enabled:bg-[#fdf1f5] disabled:cursor-not-allowed";
const primary =
  "border-transparent bg-[#fde4ee] text-[#95072e] hover:bg-[#fbd9e7]";

export function GiftCard({ item }: { item: GiftRecord }) {
  const live = item.status === "Live";
  return (
    <article className="@container  flex h-full min-w-0 flex-col rounded-[1.1em] border border-(--edge) bg-(--div-bg) p-[.9em] pb-[1em] max-[360px]:p-2">
      <div className="relative aspect-[2.1] overflow-hidden rounded-[.9em]">
        <Image
          src={item.image}
          fill
          unoptimized
          alt=""
          className="object-cover"
        />
        <div className="absolute top-[.5em] left-[.65em]">
          <StatusBadge status={item.status} />
        </div>
      </div>
      <h2 className="mx-0.5 mt-[.45em] text-[1.28em] leading-tight font-[650] tracking-[-.02em] wrap-anywhere">
        {item.title}
      </h2>
      <p className="mx-1 mt-[.5em] flex items-center gap-3 text-[.95em] text-(--muted)">
        <Calendar aria-hidden className="size-[1.15em] text-[#821839]" />
        {item.date ? (
          <time dateTime={item.date}>
            {item.editable ? "Saved" : "Created"} {item.displayDate}
          </time>
        ) : (
          item.displayDate
        )}
      </p>
      <div className="mt-auto flex gap-[.48em] pt-[.95em] text-[clamp(12px,4cqw,17px)] font-medium whitespace-nowrap [&_svg]:size-[1.1em]">
        <Link
          href={item.href}
          prefetch={false}
          className={`${button} ${primary} flex-1`}
        >
          <Play aria-hidden fill="#f5a5bd" />
          {live
            ? "View gift"
            : item.status === "Pending"
              ? "Check payment"
              : item.editable
                ? "Resume editing"
                : "Continue checkout"}
        </Link>
        {item.editable && <DiscardDraft id={item.id} />}
        {live && (
          <ShareGift
            id={item.id}
            title={item.title}
            className={`${button} flex-1`}
            showLabel
          />
        )}
      </div>
    </article>
  );
}

export function GiftPromotion({ resume }: { resume?: string }) {
  return (
    <section
      className="@container flex h-full flex-col justify-between overflow-hidden rounded-[1.15em] border border-(--edge)
      bg-[url(/dashboard/clouds.svg),linear-gradient(110deg,#fdecf0,#fff1ee_71%,#fdecf0)] bg-size-[100%_100%] p-[1.25em]"
    >
      <div className="mt-3 text-[clamp(17px,6cqw,24px)]">
        <PanelTitle>
          {resume ? (
            <>
              Finish and Publish{" "}
              <mark className="inline-block rounded-lg bg-[#ffcc67] px-1.5 text-inherit">
                Your Gift!
              </mark>
            </>
          ) : (
            "Create a new gift"
          )}
        </PanelTitle>
      </div>
      <p className="mt-3 max-w-[17em] text-[1em] leading-[1.45] text-[#22090d]">
        {resume
          ? "You’re almost there! Complete your draft and share a meaningful surprise with someone special."
          : "Turn your ideas, memories, and messages into a beautiful page in minutes."}
      </p>
      <div
        className={`relative flex flex-1 flex-col justify-end ${resume ? "min-h-[8em] pb-5" : ""}`}
      >
        <Image
          src="/dashboard/gift.svg"
          alt=""
          width={474}
          height={204}
          className={
            resume
              ? "absolute -right-3 bottom-1 w-[65%] max-w-[250px]"
              : "ml-auto w-[95%] max-w-[340px]"
          }
        />
        <Link
          href={resume ?? "/dashboard/explore"}
          prefetch={false}
          className="relative inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-[#b84e6c] px-4 py-2 font-semibold text-white hover:bg-[#a13a59]"
        >
          {resume ? (
            "Resume draft"
          ) : (
            <>
              <Plus aria-hidden size={19} />
              Create Gift
            </>
          )}{" "}
          <ArrowRight aria-hidden size={18} />
        </Link>
      </div>
    </section>
  );
}
