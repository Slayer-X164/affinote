import Image from "next/image";
import { ChevronRight } from "lucide-react";
import type { LandingContent } from "@/data/landing";
import SectionTag from "./SectionTag";

// Figma positions the eight photos independently. Each slot owns its tape and crop.
const slots = [
  {
    position: "left-[3.62%] top-[12.44%] -rotate-1",
    tape: "w-[17%] -rotate-3 bg-[#f4da80]",
    crop: "aspect-[1.5]",
  },
  {
    position: "left-[28%] top-[8.6%] rotate-4",
    tape: "w-[26%] rotate-8 bg-[#c5cffb]",
    crop: "aspect-[1.077]",
  },
  {
    position: "left-[51.72%] top-[8.8%] -rotate-3",
    tape: "w-1/5 -rotate-7 bg-[#ff937c]",
    crop: "aspect-[2.34]",
  },
  {
    position: "left-[75.45%] top-[9.4%] rotate-3",
    tape: "w-1/5 rotate-8 bg-[#7fc78a]",
    crop: "aspect-[1.447]",
  },
  {
    position: "left-[51.45%] top-[32.3%] rotate-2 max-[741px]:row-span-2",
    tape: "w-[26%] rotate-10 bg-[#f7b85a]",
    crop: "aspect-[.655]",
  },
  {
    position: "left-[75.72%] top-[43.7%] -rotate-2",
    tape: "w-1/5 -rotate-11 bg-[#e36bd5]",
    crop: "aspect-[.927]",
  },
  {
    position: "left-[28.2%] top-[55%] -rotate-4",
    tape: "w-[18%] rotate-6 bg-[#8cca99]",
    crop: "aspect-[1.62]",
  },
  {
    position:
      "left-[4%] top-[46.5%] rotate-9 max-[741px]:rotate-4 max-[741px]:col-span-full max-[741px]:justify-self-center",
    tape: "w-1/5 -rotate-2 bg-[#9fe6e5]",
    crop: "aspect-[1.47]",
  },
];

const stickers = [
  "bg-[url(/landing/reviews/heart.png)] bg-position-[11%_5%] max-[851px]:bg-size-[22px] max-[741px]:bg-position-[8%_1%]",
  "bg-[url(/landing/reviews/pixel.png)] bg-position-[3.3%_12%] max-[851px]:bg-size-[24px] max-[741px]:bg-position-[0_22%]",
  "bg-[url(/landing/reviews/sparkle.png)] bg-position-[95%_3%] max-[851px]:bg-size-[34px] max-[741px]:bg-position-[94%_0]",
  "bg-[url(/landing/reviews/red.png)] bg-position-[3%_77.5%] max-[851px]:bg-size-[21px] max-[741px]:bg-position-[2%_77%]",
  "bg-[url(/landing/reviews/heart.png)] bg-position-[89.5%_95.5%] max-[851px]:bg-size-[22px] max-[741px]:bg-position-[100%_99%]",
  "bg-[url(/landing/reviews/pixel.png)] bg-position-[97.5%_87%] max-[851px]:bg-size-[23px] max-[741px]:bg-position-[97%_87%]",
  "bg-[url(/landing/reviews/sparkle.png)] bg-position-[4.5%_90%] bg-size-[38px] max-[851px]:bg-size-[24px] max-[741px]:bg-position-[1%_92%]",
  "bg-[url(/landing/reviews/pixel.png)] bg-position-[9%_80%] bg-size-[30px] max-[851px]:bg-size-[15px] max-[741px]:bg-position-[11%_80%]",
];

export default function Reviews({
  reviews,
}: {
  reviews: LandingContent["reviews"];
}) {
  const collage = reviews.length === slots.length;
  const layout = collage
    ? "aspect-[1373/743] max-[741px]:my-10 max-[741px]:grid max-[741px]:aspect-auto max-[741px]:grid-cols-2 max-[741px]:gap-x-3 max-[741px]:gap-y-6 max-[741px]:px-[3%] max-[561px]:max-w-[336px] max-[561px]:grid-cols-1 max-[561px]:gap-[34px] max-[561px]:px-[6%]"
    : "grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-[26px] px-3 py-10";

  return (
    <section
      id="reviews"
      className="isolate mt-[clamp(70px,11.8vw,170px)] mb-[clamp(80px,9.72vw,140px)] pt-[45px] pb-[72px] max-[741px]:py-0"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-1 *:absolute *:inset-0 *:bg-no-repeat"
      >
        {stickers.map((sticker) => (
          <span key={sticker} className={sticker} />
        ))}
      </div>
      <SectionTag tone="reviews">Reviews</SectionTag>
      <h2 className="mt-[21px] mr-[18px] mb-[22px] text-[clamp(32px,3.48vw,50px)] leading-[1.22] font-bold text-balance max-[741px]:mx-3">
        Real Reactions From{" "}
        <mark
          className="relative rounded-[.36em] px-[.4em] py-1.5 after:absolute after:-top-[17px] after:-right-2.5
            after:h-[37px] after:w-[38px] after:rotate-[64deg] after:bg-[url(/landing/reviews/red.png)]
            after:bg-contain after:bg-center after:bg-no-repeat after:mix-blend-multiply"
        >
          Real People
        </mark>
      </h2>
      <p className="text-[clamp(17px,1.67vw,24px)] leading-[1.21] text-[#666] max-[561px]:px-2.5">
        Screenshots from people who sent an Affinote page.
      </p>
      <ul className={`@container relative mx-auto items-center ${layout}`}>
        {reviews.map(({ image, alt }, index) => {
          const slot = slots[index % slots.length];
          const position = collage
            ? `absolute w-[21.84%] p-[.68%] max-[741px]:relative max-[741px]:inset-auto max-[741px]:w-full max-[741px]:p-[4%] min-[561px]:max-[741px]:last:w-1/2 ${slot.position}`
            : "relative w-full p-2.5";
          return (
            <li
              key={image}
              className={`rounded-[1.46cqw] bg-white shadow-[0_1cqw_1.9cqw_#0002] max-[741px]:rounded-[14px] ${position}`}
            >
              <span
                aria-hidden
                className={`absolute -top-[.9cqw] left-[39%] h-[2.25cqw] border border-[#ccc] opacity-84
                  max-[741px]:-top-[2cqw] max-[741px]:h-[5cqw]
                  max-[561px]:-top-[4cqw] max-[561px]:h-[9cqw]
                  ${slot.tape}`}
              />
              <Image
                className={`h-auto w-full rounded-[1cqw] object-cover ${collage ? slot.crop : "aspect-auto"}`}
                unoptimized
                src={`/landing/reviews/${image}.webp`}
                width={300}
                height={200}
                alt={alt}
              />
              {index === 4 && (
                <span
                  aria-hidden
                  className="absolute -top-[17px] -left-[4%] h-[37px] w-[12%] -rotate-[38deg] bg-[url(/landing/reviews/heart.png)]
                    bg-contain bg-center bg-no-repeat"
                />
              )}
              {index === 7 && (
                <span
                  aria-hidden
                  className="absolute -top-[6%] -right-[1%] aspect-square w-[10%] rotate-[16deg] bg-[#ff0080]
                    mask-[url(/landing/bundles/heart.svg)] mask-contain mask-center mask-no-repeat"
                />
              )}
            </li>
          );
        })}
      </ul>
      <a
        href="#feedback"
        className="inline-flex items-center justify-between gap-[26px] rounded-full border border-dashed py-2 pr-[9px] pl-6
          text-[20px] font-semibold shadow-[0_6px_19px_#0001]
          max-[741px]:gap-2.5 max-[741px]:bg-white max-[741px]:py-[7px] max-[741px]:pr-2 max-[741px]:pl-[15px]
          max-[741px]:text-[16px] max-[381px]:text-[14px]"
      >
        Tell us how it went, give a feedback{" "}
        <ChevronRight
          aria-hidden
          className="size-[34px] shrink-0 rounded-full bg-black p-1 text-white"
        />
      </a>
    </section>
  );
}
