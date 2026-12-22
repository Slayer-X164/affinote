"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import LandingHeading from "./LandingHeading";

const reviews = [
  {
    src: "https://ik.imagekit.io/3znfse3pj/Reviews/rev_04.png?updatedAt=1787848986347",
    alt: "A customer learns the page can be opened as often as they like and kept forever.",
  },
  {
    src: "https://ik.imagekit.io/3znfse3pj/Reviews/rev_05.png?updatedAt=1787848986336",
    alt: "A customer calls the templates lovely.",
  },
  {
    src: "https://ik.imagekit.io/3znfse3pj/Reviews/rev_06.png?updatedAt=1787848986384",
    alt: "A customer says the template made their best friend happy.",
  },
  {
    src: "https://ik.imagekit.io/3znfse3pj/Reviews/rev_07.png?updatedAt=1787848986323",
    alt: "A customer says the template made their day.",
  },
  {
    src: "https://ik.imagekit.io/3znfse3pj/Reviews/rev_08.png?updatedAt=1787848986399",
    alt: "A customer recommends Affinote after the recipient shared the page on her story.",
  },
  {
    src: "https://ik.imagekit.io/3znfse3pj/Reviews/rev_09.png?updatedAt=1787848986379",
    alt: "A customer plans to come back for other occasions.",
  },
  {
    src: "https://ik.imagekit.io/3znfse3pj/Reviews/rev_10.png?updatedAt=1787848986351",
    alt: "A customer shares their excitement about surprising the recipient.",
  },
  {
    src: "https://ik.imagekit.io/3znfse3pj/Reviews/rev_11.png?updatedAt=1787848986352",
    alt: "A customer says they love Affinote’s work.",
  },
  {
    src: "https://ik.imagekit.io/3znfse3pj/Reviews/rev_01.png?updatedAt=1787848986354",
    alt: "A customer gives the page 10 out of 10 and says it exceeded expectations.",
  },
  {
    src: "https://ik.imagekit.io/3znfse3pj/Reviews/rev_02.png?updatedAt=1787848986384",
    alt: "A customer asks about link expiry and compliments the template.",
  },
  {
    src: "https://ik.imagekit.io/3znfse3pj/Reviews/rev_03.png?updatedAt=1787848986377",
    alt: "A birthday gift recipient loved the page.",
  },
];

export default function ReviewCarousel({heading="What people are saying"}:{heading?:string}) {
  const [first, setFirst] = useState(0);
  const touchStart = useRef(0);

  function step(direction: number) {
    setFirst((index) => (index + direction + reviews.length) % reviews.length);
  }

  return (
    <section
      aria-label="Customer reviews"
      aria-roledescription="carousel"
      className="mx-auto my-[clamp(64px,9vw,116px)] w-[92%] max-w-[1120px] text-center @container"
    >
      <LandingHeading title={heading.split(" ").slice(0,-1).join(" ")} accent={heading.split(" ").at(-1)!} />
      <svg
        aria-hidden
        viewBox="0 0 110 18"
        className="mx-auto mt-[min(2.3vw,27px)] w-[12%] fill-none stroke-[#f7c3d2] stroke-3 max-[701px]:mt-4 max-[701px]:w-20"
      >
        <path d="M2 16Q49 -4 108 10" />
      </svg>
      <div
        className="mt-[5.9cqw] grid touch-pan-y grid-cols-3 items-start gap-[1.8cqw] max-[701px]:mt-7 max-[701px]:grid-cols-1"
        onTouchStart={(event) => {
          touchStart.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          const distance = touchStart.current - event.changedTouches[0].clientX;
          if (Math.abs(distance) > 48) step(Math.sign(distance));
        }}
        aria-live="polite"
      >
        {[0, 1, 2].map((position) => {
          const index = (first + position) % reviews.length;
          const review = reviews[index];
          return (
            <div
              key={position}
              role="group"
              aria-label={`Review ${index + 1} of ${reviews.length}`}
              className="rounded-[2.2cqw] border border-[#f7bfd1] bg-[#fffbfc59] px-[1.5cqw] py-[2.6cqw] shadow-[0_10px_18px_#9a315013] first:mt-[5.5cqw] first:px-[2cqw] first:py-[2.4cqw] last:mt-[6.4cqw] max-[701px]:mx-auto max-[701px]:w-[min(92%,380px)] max-[701px]:rounded-[18px] max-[701px]:first:mt-0 max-[701px]:first:p-4 max-[701px]:not-first:hidden"
            >
              <div
                className={`relative overflow-hidden rounded-[min(1.5vw,16px)] bg-black max-[701px]:rounded-xl ${position === 0 ? "aspect-[1.04]" : "aspect-[1.22]"}`}
              >
                <Image
                  key={review.src}
                  src={review.src}
                  alt={review.alt}
                  fill
                  unoptimized
                  className="object-contain motion-safe:transition-opacity motion-safe:duration-300 starting:opacity-0"
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-[max(14px,1.5cqw)] flex justify-center gap-7 max-[701px]:mt-6 [&_button]:grid [&_button]:size-11 [&_button]:cursor-pointer [&_button]:place-items-center [&_button]:rounded-full [&_button]:border [&_button]:border-[#ffcddd] [&_button]:bg-[#ffe6ef] [&_button]:text-[#c6004d] [&_button]:transition-colors [&_button:hover]:bg-[#ffd2e3]">
        <button
          type="button"
          aria-label="Previous review"
          onClick={() => step(-1)}
        >
          <ChevronLeft size={28} strokeWidth={1.7} />
        </button>
        <button type="button" aria-label="Next review" onClick={() => step(1)}>
          <ChevronRight size={28} strokeWidth={1.7} />
        </button>
      </div>
    </section>
  );
}
