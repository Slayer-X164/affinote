import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Cake, Calendar, ChartColumn, Ellipsis, Eye, Gift, GraduationCap, Heart, Pencil, Play, Plus, Share2 } from "lucide-react";
import { Preview } from "@/app/(marketing)/_components/GiftActions";
import {formatDate, type GiftRecord, type DraftRecord} from "../records";
import { StatusBadge } from "./StatusBadge";
import PanelTitle from "./PanelTitle";

const occasions = { lanterns: Gift, cake: Cake, family: Heart, letter: Heart, graduation: GraduationCap };
const button = "inline-flex min-h-10 items-center justify-center gap-[.45em] rounded-[.72em] border border-(--edge) px-[.65em] enabled:cursor-pointer enabled:hover:border-[#c9708b] hover:enabled:bg-[#fdf1f5] disabled:cursor-not-allowed";
const primary = "border-transparent bg-[#fde4ee] text-[#95072e] hover:bg-[#fbd9e7]";

function GiftActions({item}: {item: GiftRecord|DraftRecord}) {
  const draft = "progress" in item;
  const analytics = item.cover === "letter";
  return (
    <div className={`mt-auto grid gap-1.5 pt-3 text-[clamp(12px,4cqw,15px)] font-medium whitespace-nowrap [&_svg]:size-[1.1em]
      ${draft ? "grid-cols-[1.6fr_1fr_auto]" : "grid-cols-[1.24fr_.9fr_1fr_auto]"}`}>
      {draft && (
        <Link href={`/edit/${item.template}`} prefetch={false} className={`${button} ${primary}`}>
          <Play aria-hidden fill="currentColor"/> Continue Editing
        </Link>
      )}
      <Preview gift={{id:item.template,title:item.title}} className={`${button} ${draft ? "" : primary}`}>
        {draft ? <Eye aria-hidden/> : <Play aria-hidden fill="#f5a5bd" />} Preview
      </Preview>
      {!draft && <>
        <Link className={`${button} hover:border-[#c9708b]`} href={`/edit/${item.template}`} prefetch={false}>
          <Pencil aria-hidden/> Edit
        </Link>
        <button type="button" disabled className={button} title="Unavailable for sample gifts">
          {analytics ? <><ChartColumn aria-hidden/> Analytics</> : <><Share2 aria-hidden/> Share</>}
        </button>
      </>}
      <button type="button" disabled aria-label={`More options for ${item.title}`} className={`${button} min-w-9`}><Ellipsis aria-hidden /></button>
    </div>
  );
}

export function GiftCard({item}: {item: GiftRecord | DraftRecord}){
  const draft = "progress" in item;
  const Occasion = occasions[item.cover];
  return (
    <article className="@container flex h-full min-w-0 flex-col rounded-[1.1em] border border-(--edge) bg-(--div-bg) p-[.9em] pb-[1em] max-[360px]:p-2">
      <div className={`relative overflow-hidden rounded-[.9em] ${draft ? "aspect-[2.4]" : "aspect-[2.1]"}`}>
        <Image src={item.image} fill unoptimized alt="" className="object-cover"/>
        <div className="absolute inset-x-2.5 top-2 flex items-start justify-between">
          <StatusBadge status={draft ? item.task : item.status} overlay/>
          <label className="relative grid size-9 cursor-pointer place-items-center rounded-full bg-white text-[#e33265] shadow-sm hover:bg-[#fff6f9]">
            <input type="checkbox" aria-label={`Like ${item.title}`} className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-full"/>
            <Heart aria-hidden className="pointer-events-none size-5 peer-checked:fill-current" strokeWidth={1.6}/>
          </label>
        </div>
      </div>
      <h2 className="mx-0.5 mt-2.5 text-[1.28em] leading-tight font-[650] tracking-[-.02em]">{item.title}</h2>
      <div className="mx-1 mt-2 grid gap-2 text-[.95em] text-(--muted) [&_svg]:size-[1.15em] [&_svg]:text-[#821839]">
        {!draft && <p className="flex items-center gap-3 text-[#22090d]"><Occasion aria-hidden/>{item.category}</p>}
        <p className="flex items-center gap-3"><Calendar aria-hidden/><span>{draft ? "Last edited" : "Created"} <time dateTime={item.date}>{formatDate(item.date)}</time></span></p>
      </div>
      {draft && <div className="mx-1 mt-1 space-y-2">
        <p className="text-right text-[.86em] text-(--muted)">Progress: <strong className="font-semibold text-[#350611]">{item.progress}%</strong></p>
        <progress aria-label={`Progress for ${item.title}`} max={100} value={item.progress}
          className="block h-2.5 w-full appearance-none overflow-hidden rounded-full bg-[#f2e7ed] [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#e781a1] [&::-moz-progress-bar]:bg-[#e781a1]"/>
        <StatusBadge status={item.task}/>
      </div>}
      <GiftActions item={item}/>
    </article>
  );
}

export function GiftPromotion({resume}: {resume?: string}) {
  return (
    <section className="@container flex h-full flex-col justify-between overflow-hidden rounded-[1.15em] border border-(--edge)
      bg-[url(/dashboard/clouds.svg),linear-gradient(110deg,#fdecf0,#fff1ee_71%,#fdecf0)] bg-size-[100%_100%] p-[1.25em]">
      <div className="mt-3 text-[clamp(17px,6cqw,22px)]">
        <PanelTitle>{resume ? <>Finish and Publish <mark className="inline-block rounded-lg bg-[#ffcc67] px-1.5 text-inherit">Your Gift!</mark></> : "Create a new gift"}</PanelTitle>
      </div>
      <p className="mt-3 max-w-[17em] text-[1em] leading-[1.45] text-[#22090d]">
        {resume ? "You’re almost there! Complete your draft and share a meaningful surprise with someone special." : "Turn your ideas, memories, and messages into a beautiful page in minutes."}
      </p>
      <div className={`relative flex flex-1 flex-col justify-end ${resume ? "min-h-[8em] pb-5" : ""}`}>
        <Image src="/dashboard/gift.svg" alt="" width={474} height={204} className={resume ? "absolute -right-3 bottom-1 w-[65%] max-w-[250px]" : "ml-auto w-[95%] max-w-[340px]"} />
        <Link href={resume ? `/edit/${resume}` : "/dashboard/explore"} prefetch={false}
          className="relative inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-[#b84e6c] px-4 py-2 font-semibold text-white hover:bg-[#a13a59]">
          {resume ? "Finish a draft" : <><Plus aria-hidden size={19}/>Create Gift</>} <ArrowRight aria-hidden size={18}/>
        </Link>
      </div>
    </section>
  );
}
