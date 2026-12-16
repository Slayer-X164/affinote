import Link from "next/link";
import Image from "next/image";
import { ArrowRight, LayoutGrid, Plus } from "lucide-react";

function ExploreLink() {
  return (
    <Link
      href="/dashboard/explore"
      className="inline-flex min-h-[2.38em] items-center justify-center gap-[.36em] rounded-[.8em]
      bg-[#b84e6c] px-[1.32em] py-[.5em] font-semibold lg:font-medium tracking-[-.005em] whitespace-nowrap text-white hover:bg-[#a13a59]
      max-[480px]:min-h-8 max-[480px]:px-[.85em]"
    >
      Explore Templates{" "}
      <ArrowRight className="size-[1.06em]" strokeWidth={1.8} aria-hidden />
    </Link>
  );
}

export function CreateGift() {
  return (
    <section
      className="flex min-h-[11.3em] items-center justify-between rounded-[1.12em] border border-[#ffe0e9]
      bg-[url(/dashboard/clouds.svg),linear-gradient(110deg,#fdecf0,#fff1ee_71%,#fdecf0)] bg-size-[100%_100%]
      px-[3.95%] py-[1.1em] max-[480px]:min-h-0 max-[480px]:py-2 lg:min-h-[13.15em] lg:py-[.85em] lg:pr-[5.5%] lg:pl-[3.8%]"
    >
      <div className="w-[49%] max-[480px]:w-[53%]">
        <h2 className="text-[1.78em] leading-[1.17] font-[750] lg:font-[650] tracking-[-.019em] max-[480px]:text-[4.82vw] lg:text-[2.18em]">
          Create a new gift
        </h2>
        <p className="mt-[.2em] mb-[.62em] max-w-[16em] text-[.97em] text-[#160e10] lg:mb-[1em] lg:max-w-[21em] lg:text-[1.1em] lg:leading-[1.35]">
          Pick a template, add your personal touch and make someone’s day
          special.
        </p>
        <div className="text-[.96em] max-[359px]:text-[.9em] lg:text-[1.075em]">
          <ExploreLink />
        </div>
      </div>
      <Image
        src="/dashboard/gift.svg"
        alt=""
        width={948}
        height={408}
        priority
        className="h-auto w-[50%] max-[480px]:w-[46%] lg:mt-[.55em] lg:w-[45%]"
      />
    </section>
  );
}

export function Inspiration() {
  return (
    <section
      className="flex items-center justify-between rounded-[1.04em] border border-[#ffdae4]
      bg-linear-to-br from-[#fff0f2] via-[#fdeeee] to-[#ffe9ef] pr-[10%] pl-[5%] min-[1152px]:px-[5%] min-[1152px]:pr-[3.5%] max-[480px]:pr-[4%]"
    >
      <div className="w-[62%] py-[.85em] max-[480px]:w-[61%] max-[480px]:py-2 min-[1152px]:w-[59%] min-[1152px]:py-[1em]">
        <h2 className="text-[1.58em] leading-tight font-[750] lg:font-[650] tracking-[-.025em] max-[480px]:text-[4.4vw] min-[1152px]:text-[1.26em] min-[1152px]:whitespace-nowrap">
          Need inspiration? ✨
        </h2>
        <p className="mt-[.28em] mb-[.68em] text-[.90em]  leading-[1.25] max-[480px]:text-[.100em] max-[480px]:mb-1 min-[1152px]:max-w-[14em] text-(--muted) min-[1152px]:text-[.85em]">
          Discover ready-to-use gift ideas and beautiful templates for every
          occasion.
        </p>
        <div className="text-[.96em] min-[1152px]:text-[.89em]">
          <ExploreLink />
        </div>
      </div>
      <Image
        src="/dashboard/inspiration.svg"
        alt=""
        width={264}
        height={202}
        className="w-[36%] min-[1152px]:w-[40%]"
      />
    </section>
  );
}

export function QuickActions() {
  return (
    <section className="bg-(--div-bg) flex flex-col rounded-[1em] border border-(--edge) px-[1.2em] pt-[.6em] pb-[.8em] max-[480px]:py-1.5 min-[1152px]:pt-[.8em] min-[1152px]:pb-[1.1em]">
      <h2 className="mb-[.53em] max-[480px]:mb-1.5 text-[1.34em] font-[750] lg:font-[650] tracking-[-.019em] min-[1152px]:mb-[.7em] min-[1152px]:text-[1.17em]">
        Quick Actions
      </h2>
      <div className="grid flex-1 grid-cols-2 gap-[1em] font-bold lg:font-semibold tracking-[-.03em] max-[480px]:gap-2 min-[1152px]:text-[.91em]">
        <Link
          href="/dashboard/explore"
          className="flex min-h-[4.2em] max-[480px]:min-h-12 flex-col items-center justify-center gap-[.25em] rounded-[.8em] bg-[#fde4ee] hover:bg-[#fed7e6] min-[1152px]:min-h-[4.8em]"
        >
          <Plus
            aria-hidden
            className="size-[1.7em] text-[#be164b]"
            strokeWidth={1.6}
          />
          Create Gift
        </Link>
        <Link
          href="/dashboard/explore"
          className="flex min-h-[4.2em] max-[480px]:min-h-12 flex-col items-center justify-center gap-[.25em] rounded-[.8em] bg-[#f2e9ff] text-[#310585] hover:bg-[#e9dbff]"
        >
          <LayoutGrid
            aria-hidden
            className="size-[1.65em] text-[#5816be]"
            strokeWidth={1.8}
          />
          Browse Templates
        </Link>
      </div>
    </section>
  );
}
