import type { LandingContent } from "@/data/landing";
import { Plus } from "lucide-react";
import SectionTag from "./SectionTag";

export default function FAQ({
  questions,
}: {
  questions: LandingContent["faqs"];
}) {
  return (
    <section
      id="faq"
      className="mx-auto grid max-w-[1216px] grid-cols-[37.17%_57.24%] justify-between text-left
        max-[1251px]:grid-cols-[39%_57%] max-[1101px]:grid-cols-[36%_60%]
        max-[851px]:max-w-[680px] max-[851px]:grid-cols-1 max-[851px]:gap-9"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute aspect-[240/164] bg-[url(/landing/plane-right.svg)] bg-contain bg-center bg-no-repeat
          top-[225px] -left-[139px] w-[min(17vw,240px)] rotate-21
          max-[1251px]:-left-[55px] max-[1101px]:top-[300px]
          max-[851px]:top-[110px] max-[561px]:top-[165px] max-[561px]:-left-[30px] max-[561px]:w-[23vw]"
      />
      <div className="max-[851px]:text-center">
        <SectionTag>FAQ</SectionTag>
        <h2
          className="my-5 text-[clamp(32px,4.17vw,60px)] leading-[1.034] font-bold tracking-[-.03em] text-balance
            max-[1101px]:text-[clamp(29px,4.5vw,47px)] max-[851px]:text-[40px]
            max-[561px]:text-[clamp(32px,9vw,40px)]"
        >
          Quick{" "}
          <mark className="rounded-[.3em] px-[.375em] py-[5px]">answers</mark>
        </h2>
        <p className="mb-5 max-w-[270px] text-[18px] leading-[26px] text-[#646464] max-[851px]:max-w-none">
          Everything you need to know about affinote.
        </p>
        <a
          className="inline-flex min-h-12 items-center justify-center rounded-[14px] bg-[#171617] px-[22px] font-semibold text-white"
          href="#contact"
        >
          Ask us something
        </a>
      </div>
      <div className="space-y-3">
        {questions.map(({ question, answer }, index) => (
          <details
            className="group rounded-[22px] bg-[#f2f2f2] px-6 pt-[22px] pb-[23px] max-[1101px]:p-4 max-[561px]:p-3.5"
            name="faq"
            key={question}
            open={index === 0}
          >
            <summary
              className="flex list-none items-center justify-between gap-3 text-[19px] font-bold tracking-[-.02em]
                max-[1101px]:text-[17px] max-[561px]:text-[16px]
                [&::-webkit-details-marker]:hidden"
            >
              {question}
              <Plus
                aria-hidden
                className="size-9 flex-none rounded-full bg-white p-2.5 group-open:[&>path:last-child]:hidden"
              />
            </summary>
            <p className="pt-[22px] leading-[26px] text-[#646464]">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
