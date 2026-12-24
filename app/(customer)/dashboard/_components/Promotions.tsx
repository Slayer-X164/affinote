import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

function ExploreLink() {
  return (
    <Link
      href="/dashboard/explore"
      className="inline-flex min-h-[2.38em] items-center justify-center gap-[.36em] rounded-[.8em]
      bg-[#b84e6c] px-[1.32em] py-[.5em] font-semibold lg:font-medium tracking-[-.005em] whitespace-nowrap text-white hover:bg-[#a13a59]
      max-[480px]:min-h-8 max-[480px]:px-[.85em]"
    >
      Explore Gifts{" "}
      <ArrowRight className="size-[1.06em]" strokeWidth={1.8} aria-hidden />
    </Link>
  );
}

export function CreateGift() {
  return (
    <section
      className="flex min-h-[11.3em] items-center justify-between rounded-[1.12em] border border-[#ffe0e9]
      bg-[url(/dashboard/clouds.svg),linear-gradient(110deg,#fdecf0,#fff1ee_71%,#fdecf0)] bg-size-[100%_100%]
      px-[3.95%] py-[1.1em] max-[480px]:min-h-0 max-[480px]:py-2 lg:min-h-[14.2em] lg:py-[.85em] lg:pr-[5.5%] lg:pl-[3.8%]"
    >
      <div className="w-[49%] max-[480px]:w-[53%]">
        <h2 className="text-[1.78em] leading-[1.17] font-[750] lg:font-[650] tracking-[-.019em] max-[480px]:text-[4.82vw] lg:text-[2.18em]">
          Create a new gift
        </h2>
        <p className="mt-[.2em] mb-[.62em] max-w-[16em] text-[.97em] text-[#160e10]/80 lg:mb-[1em] lg:max-w-[21em] lg:text-[1.1em] lg:leading-[1.35]">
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
