import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Templates } from "@/data/template";

export default function NewlyLaunched() {
  const template = Templates.find((item) => item.id === "christmas-together");
  if (!template) return null;

  return (
    <section
      aria-labelledby="launch-heading"
      className="mx-auto  mt-12 w-[95%] max-w-[1200px] @container max-[701px]:mt-8 max-[701px]:w-[92%]"
    >
      <div className="mb-4 flex items-center justify-between   max-[701px]:mb-4 max-[701px]:px-0">
        <h2
          id="launch-heading"
          className="flex items-center gap-[.43em] text-[clamp(14px,1.85cqw,23px)] leading-tight font-[530] tracking-[-.045em] max-[701px]:text-[clamp(18px,5.8cqw,25px)]"
        >
          
          Newly launched : 
        </h2>
        <Link
          href="/#explore"
          className="flex items-center gap-[.44em] text-[clamp(14px,1.85cqw,23px)] font-semibold tracking-tight text-[#b63964] hover:underline max-[701px]:text-[clamp(11px,3.4cqw,15px)]"
        >
          Explore templates <ArrowRight aria-hidden className="size-[1.25em]" />
        </Link>
      </div>
      <div className="grid grid-cols-[57.5%_1fr] bg-white overflow-hidden rounded-[clamp(16px,1.9cqw,24px)] border border-[#efb7c8] max-[701px]:grid-cols-1">
        <div className="relative min-h-[34.3cqw] max-[701px]:aspect-10/7">
          <Image
            src="/christmas-together/launch.png"
            alt="A couple holding hands in a snowy Christmas village"
            fill
            sizes="(max-width: 701px) 92vw, (max-width: 1330px) 55vw, 727px"
            className="object-cover"
            unoptimized
          />
        </div>
        <div className="flex flex-col items-start justify-center pt-[2.55cqw] pb-[3.45cqw] pr-[3.1cqw] pl-[4cqw] max-[701px]:p-[5cqw]">
          <span className="rounded-full border border-[#f2bdce] bg-[#fceff3] px-[1em] py-[.33em] text-[clamp(12px,1.43cqw,18px)] font-semibold tracking-tight text-[#b63964]">
            Just launched
          </span>
          <h3 className="mt-[1.3cqw] text-[3.52cqw] leading-[1.15] font-bold tracking-[-.042em] max-[701px]:mt-3 max-[701px]:text-[min(8.4cqw,32px)]">
            {template.title}
          </h3>
          <p className="mt-[1.25cqw] text-[clamp(15px,1.79cqw,23px)] leading-[1.34] tracking-[-.012em] max-[701px]:mt-2">
            Walk hand in hand through a snowy village filled with your photos,
            little gifts and a Christmas letter.
          </p>
          
          <Link
            href={`/edit/${template.id}`}
            className="flex min-h-[max(44px,4.8cqw)] mt-6 w-full items-center justify-center rounded-[.9em] bg-[#b94069] text-[clamp(15px,1.86cqw,24px)] font-semibold tracking-tight text-white transition-colors hover:bg-[#a32d58]"
          >
            Use template
          </Link>
        </div>
      </div>
    </section>
  );
}
