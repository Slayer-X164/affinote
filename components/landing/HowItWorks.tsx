import type { LandingContent } from "@/data/landing";
import Image from "next/image";
import SectionTag from "./SectionTag";

const stepsArtwork = [
  "bg-[#f49a81] [&_img]:w-[min(46%,144px)]",
  "bg-[#f98ed7] [&_img]:w-[min(46%,142px)]",
  "bg-[#9162cb] [&_img]:w-[min(50%,176px)]",
];

export default function HowItWorks({
  steps,
}: {
  steps: LandingContent["steps"];
}) {
  return (
    <section
      id="how-it-works"
      className="mt-[clamp(85px,10.14vw,146px)] mb-[clamp(90px,11.88vw,171px)]"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute aspect-[240/164] bg-[url(/landing/plane-right.svg)] bg-contain bg-center bg-no-repeat
          -top-[37px] -left-[46px] w-[min(17vw,240px)] rotate-11
          max-[741px]:-top-[18px] max-[741px]:-left-2.5 max-[741px]:w-[23vw]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute aspect-[240/164] bg-[url(/landing/plane-up.svg)] bg-contain bg-center bg-no-repeat
          -right-[68px] -bottom-[170px] w-[min(17vw,240px)] rotate-[199deg]
          max-[741px]:-right-[26px] max-[741px]:-bottom-[81px] max-[741px]:w-[23vw]"
      />
      <SectionTag>How it works</SectionTag>
      <h2 className="mt-[22px] mb-[70px] text-[clamp(32px,3.48vw,50px)] leading-[1.22] font-bold text-balance max-[741px]:mt-5 max-[741px]:mb-10">
        How to make your affinote{" "}
        <mark className="ml-[5px] rounded-[.36em] px-[.4em] py-1.5">
          Gift ?
        </mark>
      </h2>
      <ol
        className="mx-auto grid max-w-[1193px] grid-cols-3 items-start gap-[clamp(14px,2.57vw,37px)] text-left
          max-[851px]:gap-2.5 max-[741px]:grid-cols-[minmax(0,373px)] max-[741px]:justify-center max-[741px]:gap-6"
      >
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="rounded-[22px] bg-[#f7f7f7] px-2.5 pt-[23px] pb-3.5
              min-[741px]:odd:mt-[63px] max-[851px]:px-[7px] max-[851px]:pt-[18px] max-[851px]:pb-2
              max-[741px]:px-2.5 max-[741px]:pt-[22px] max-[741px]:pb-3"
          >
            <p
              className="mx-[18px] mb-[43px] font-(family-name:--font-geist-sans) text-[16.25px] leading-[21px]
                max-[1251px]:mx-2.5 max-[1101px]:mx-1.5 max-[1101px]:mb-[30px] max-[1101px]:text-[15px]
                max-[851px]:mb-[22px] max-[741px]:mx-3 max-[741px]:mb-7 max-[741px]:text-[16px]"
            >
              {step.description}
            </p>
            <div
              className={`relative h-[232px] overflow-clip rounded-[20px] px-[17px] py-5 text-white
                max-[1101px]:h-[205px] max-[1101px]:px-3 max-[1101px]:py-4
                max-[851px]:h-[174px] max-[741px]:h-[210px]
                ${stepsArtwork[index % stepsArtwork.length]}`}
            >
              <Image
                unoptimized
                alt=""
                src={`/landing/${step.image}.png`}
                width={144}
                height={177}
                className="absolute top-0 right-0 h-auto max-[1101px]:top-7 max-[851px]:top-10 max-[741px]:top-[18px]"
              />
              <h3
                className="relative font-(family-name:--font-geist-sans) text-[18px] leading-[26px] font-bold
                  max-[1101px]:text-[15px] max-[851px]:text-[13px]
                  max-[741px]:text-[16px] max-[381px]:text-[14px]"
              >
                {step.title}
              </h3>
              <span
                aria-hidden
                className="absolute -bottom-3.5 text-[clamp(102px,10vw,144px)] tracking-tight
                  max-[1101px]:bottom-0 max-[851px]:text-[86px]
                  max-[741px]:text-[116px] max-[381px]:text-[100px]"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
