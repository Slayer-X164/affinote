import Image from "next/image";
import { ChevronRight } from "lucide-react";
import type { LandingContent } from "@/data/landing";
import Navbar from "./Navbar";

function CustomerBadge({ text }: { text: string }) {
  return (
    <p
      className="relative mx-auto mt-[60px] mb-[62px] flex min-h-[45px] w-fit items-center justify-center gap-2.5
        bg-white px-[18px] py-2.5 text-[16.5px] font-medium tracking-[.027em] shadow-[0_8px_18px_#0000000a]
        max-[851px]:my-[50px] max-[741px]:mt-[76px] max-[741px]:mb-9 max-[741px]:text-[14px]
        max-[561px]:min-h-9 max-[561px]:gap-1.5 max-[561px]:px-2 max-[561px]:py-1.5
        max-[561px]:text-[clamp(11px,3.28vw,15px)]"
    >
      <span
        aria-hidden
        className="size-[25px] bg-[url(/landing/fire-heart.png)] bg-contain bg-center bg-no-repeat max-[561px]:h-5 max-[561px]:w-[18px]"
      />
      {text}
      {[
        "top-0 left-0",
        "top-0 left-full",
        "top-full left-0",
        "top-full left-full",
      ].map((position) => (
        <span
          aria-hidden
          key={position}
          className={`absolute grid size-3.5 -translate-1/2 place-items-center
            before:absolute before:h-full before:w-0.5 before:bg-[#803000]
            after:absolute after:h-0.5 after:w-full after:bg-[#803000]
            ${position}`}
        />
      ))}
    </p>
  );
}

export default function Hero({
  content,
  links,
}: {
  content: LandingContent["hero"];
  links: LandingContent["navigation"];
}) {
  return (
    <header
      className="relative isolate -mx-0.5 min-h-[clamp(650px,55.77vw,803px)] scroll-m-6 overflow-clip rounded-[18px]
        bg-[#f0f0f0] bg-[url(/landing/snow.png),url(/landing/ornaments.png)]
        bg-position-[center_bottom,left_top] bg-size-[100%_auto,min(20vw,265px)_auto] bg-no-repeat
        px-[min(5vw,70px)] pt-6 pb-[130px] shadow-[inset_0_0_0_1px_#0001]
        max-[1251px]:px-[3%] max-[851px]:min-h-0 max-[851px]:pb-[110px]
        max-[741px]:bg-size-[100%_auto,135px_auto] max-[741px]:pt-3
        max-[561px]:bg-size-[155%_auto,118px_auto] max-[561px]:pb-[86px]
        max-[381px]:px-1.5"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-1 bg-[url(/landing/snowflakes.png)] bg-size-[100%_100%]
          bg-center bg-no-repeat max-[851px]:bg-size-[auto_97%]
          max-[561px]:bg-size-[auto_95%] max-[561px]:opacity-48"
      />
      <Navbar links={links} action={content.action} />
      <CustomerBadge text={content.proof} />
      <h1
        className="text-[clamp(42px,5.28vw,76px)] leading-[1.21] font-bold tracking-[-.01em] text-balance
          max-[741px]:text-[clamp(34px,7.3vw,43px)] max-[741px]:leading-[1.15]
          max-[381px]:text-[31px]"
      >
        {content.title}
        <span className="block">
          {content.secondLine}{" "}
          <mark className="rounded-[18px] px-5 py-1.5 max-[741px]:rounded-xl max-[741px]:px-[.23em] max-[741px]:py-[3px]">
            {content.highlight}
          </mark>
          
        </span>
      </h1>
      <p
        className="mx-auto mt-[30px] mb-[82px] max-w-[679px] text-[clamp(17px,1.67vw,24px)] leading-[1.21] text-[#666]
          max-[851px]:max-w-[490px] max-[741px]:mt-6 max-[741px]:mb-[72px] max-[741px]:max-w-[385px]
          max-[561px]:px-1"
      >
        {content.description}
      </p>
      <a
        href={content.cta.href}
        className="relative inline-flex min-h-14 min-w-[215px] items-center justify-center gap-2.5 rounded-[18px]
          bg-[#161616] px-[18px] text-[23px] font-medium text-white shadow-[0_4px_10px_#0004]
          max-[561px]:min-h-[50px] max-[561px]:min-w-[186px] max-[561px]:text-[19px]"
      >
        <Image
          className="absolute bottom-[98%] left-1/2 -translate-x-1/2 drop-shadow-[0_2px_4px_#0002]"
          alt=""
          src="/landing/panda.svg"
          width={53}
          height={53}
          loading="eager"
        />
        {content.cta.label}
        <ChevronRight aria-hidden />
      </a>
    </header>
  );
}
