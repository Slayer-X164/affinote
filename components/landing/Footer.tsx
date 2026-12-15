import { ArrowUpRight, Instagram } from "lucide-react";
import type { LandingContent } from "@/data/landing";

export default function Footer({
  content,
}: {
  content: LandingContent["footer"];
}) {
  return (
    <footer
      className="relative isolate mr-1 ml-[5px] scroll-m-6 overflow-clip rounded-[30px] bg-[#171617] px-[50px] text-left
        text-[24px] text-white max-[1251px]:px-8 max-[851px]:mx-0 max-[851px]:px-6
        max-[381px]:px-4"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-1 *:absolute *:bg-[#777]
          *:mask-[url(/landing/bundles/wave-left.svg)] *:mask-size-[100%_100%] *:mask-no-repeat"
      >
        <span className="-top-[120px] -left-[125px] h-[302px] w-[178px] rotate-[27deg]" />
        <span className="-right-[146px] -bottom-[180px] h-[470px] w-[240px] rotate-[205deg]" />
      </div>
      <div
        className="bg-[url(/landing/envelope.png),url(/landing/airplane.png)] bg-size-[250px_auto,252px_auto]
          bg-position-[right_258px_top_45px,right_22px_top_84px] bg-no-repeat py-11 pl-[30px]
          max-[1251px]:bg-size-[20%_auto,22%_auto] max-[1251px]:bg-position-[right_20%_center,right_center]
          max-[1101px]:pl-[9px] max-[741px]:bg-size-[150px_auto,150px_auto]
          max-[741px]:bg-position-[right_77%_bottom_28px,left_77%_bottom_42px] max-[741px]:pt-7
          max-[741px]:pb-[180px] max-[741px]:pl-0 max-[741px]:text-center
          max-[561px]:bg-position-[left_bottom_27px,right_bottom_45px] max-[561px]:bg-size-[48%_auto,50%_auto]
          max-[561px]:pb-[40vw]"
      >
        <h2 className="relative text-[clamp(32px,3.6vw,52px)] leading-[1.04] font-bold tracking-[-.02em] text-balance">
          <span
            aria-hidden
            className="absolute -top-[11px] -left-[26px] h-[43px] w-[42px] -scale-x-100 bg-[#ffc64b]
              mask-[url(/landing/bundles/rays.svg)] mask-contain mask-center mask-no-repeat
              max-[741px]:-left-3 max-[741px]:h-6 max-[741px]:w-[23px]"
          />
          Little Gifts{" "}
          <mark className="rounded-[15px] px-[15px] py-3.5 tracking-[-.03em] max-[741px]:rounded-[10px] max-[741px]:px-[.25em] max-[741px]:py-1.5">
            Big Feelings.
          </mark>
        </h2>
        <p
          className="mt-[13px] mb-[15px] leading-[26px] font-medium text-[#aaa]
            max-[1251px]:text-[20px] max-[1101px]:max-w-[56%]
            max-[741px]:max-w-none max-[741px]:text-[18px]"
        >
          Make someones’s day with a gift that feels liye you.
        </p>
        <a
          className="inline-flex min-h-[47px] items-center justify-center gap-1.5 rounded-[14px] bg-white px-5 font-medium text-black"
          href={content.cta.href}
        >
          {content.cta.label}
          <ArrowUpRight aria-hidden />
        </a>
      </div>
      <div
        className="grid grid-cols-[42.8%_22.9%_min(22.9%,calc(34.3%-152px))_1fr] border-y border-white/40 pt-7 pb-[26px]
          [&_a:hover]:underline max-[1251px]:grid-cols-[39%_20%_20%_21%]
          max-[1101px]:grid-cols-[36%_21%_21%_22%] max-[851px]:grid-cols-3 max-[851px]:gap-x-2.5
          max-[851px]:gap-y-[26px] max-[561px]:grid-cols-2"
      >
        <div className="max-[851px]:col-span-full">
          <a
            className="flex w-fit items-center gap-4 text-[48px] leading-[45px] font-semibold
              before:size-[45px] before:rounded-[20%] before:bg-[url(/landing/brand.png)] before:bg-contain
              max-[1101px]:gap-[9px] max-[1101px]:text-[32px]"
            href="#home"
          >
            Affinote
          </a>
          <p
            className="mt-[15px] mb-[17px] max-w-[367px] leading-[26px] font-medium text-[#aaa]
              max-[1251px]:max-w-[90%] max-[1251px]:text-[20px]
              max-[1101px]:text-[17px] max-[851px]:my-2.5"
          >
            {content.description}
          </p>
          {content.social.map((link) => (
            <a
              className="flex w-fit items-center gap-[9px] leading-[26px] max-[1101px]:text-[17px] [&+a]:mt-[5px]"
              key={link.href}
              href={link.href}
            >
              <Instagram aria-hidden size={28} />
              {link.label}
            </a>
          ))}
        </div>
        {content.columns.map((group) => (
          <nav
            className="text-[20px] whitespace-nowrap max-[1101px]:text-[17px] max-[561px]:last:col-span-full max-[381px]:text-[15px]"
            aria-label={group.title}
            key={group.title}
          >
            <h3 className="mb-[17px] text-[24px] leading-[26px] font-semibold max-[1101px]:text-[20px] max-[851px]:mb-2">
              {group.title}
            </h3>
            {group.links.map((link) => (
              <a
                className="flex w-fit items-center leading-[26px] max-[851px]:min-h-10 max-[561px]:min-h-11 [&+a]:mt-[5px]"
                key={link.label}
                href={link.href}
                title={
                  link.href.startsWith("mailto:")
                    ? `Request ${link.label} by email`
                    : undefined
                }
              >
                {link.label}
              </a>
            ))}
          </nav>
        ))}
      </div>
      <div
        className="flex justify-between px-0.5 pt-5 pb-3.5 text-[20px] leading-[26px]
          max-[1101px]:text-[16px] max-[851px]:text-[15px]
          max-[741px]:flex-col max-[741px]:gap-1.5 max-[741px]:text-center"
      >
        <span>{content.copyright}</span>
        <span>{content.note}</span>
      </div>
    </footer>
  );
}
