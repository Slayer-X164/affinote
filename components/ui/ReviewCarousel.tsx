"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";

const reviewImages = [
  "https://ik.imagekit.io/3znfse3pj/Reviews/rev_01.png?updatedAt=1787848986354",
  "https://ik.imagekit.io/3znfse3pj/Reviews/rev_02.png?updatedAt=1787848986384",
  "https://ik.imagekit.io/3znfse3pj/Reviews/rev_03.png?updatedAt=1787848986377",
  "https://ik.imagekit.io/3znfse3pj/Reviews/rev_04.png?updatedAt=1787848986347",
  "https://ik.imagekit.io/3znfse3pj/Reviews/rev_05.png?updatedAt=1787848986336",
  "https://ik.imagekit.io/3znfse3pj/Reviews/rev_06.png?updatedAt=1787848986384",
  "https://ik.imagekit.io/3znfse3pj/Reviews/rev_07.png?updatedAt=1787848986323",
  "https://ik.imagekit.io/3znfse3pj/Reviews/rev_08.png?updatedAt=1787848986399",
  "https://ik.imagekit.io/3znfse3pj/Reviews/rev_09.png?updatedAt=1787848986379",
  "https://ik.imagekit.io/3znfse3pj/Reviews/rev_10.png?updatedAt=1787848986351",
  "https://ik.imagekit.io/3znfse3pj/Reviews/rev_11.png?updatedAt=1787848986352",
];

export default function ReviewCarousel() {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = track.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = element.animate(
      [{ translate: "0" }, { translate: "-50%" }],
      { duration: 72000, iterations: Infinity },
    );
    return () => animation.cancel();
  }, []);
  return (
    <section className="mx-[max(3%,(100%-1200px)/2)] max-[701px]:mx-[4%] my-[70px] overflow-hidden text-center motion-reduce:overflow-x-auto max-[701px]:my-[42px]">
      <h2 className="font-[730] tracking-[-.045em] text-[29px] leading-9 max-[701px]:text-2xl max-[701px]:leading-[31px]">
        What people are saying
      </h2>
      <div
        ref={track}
        onMouseEnter={(event) =>
          event.currentTarget.getAnimations().forEach((a) => a.pause())
        }
        onMouseLeave={(event) =>
          event.currentTarget.getAnimations().forEach((a) => a.play())
        }
        className="mt-6 flex w-max motion-reduce:[&_img[alt='']]:hidden"
      >
        {[...reviewImages, ...reviewImages].map((src, i) => (
          <Image
            className="mr-4 h-[260px] w-auto max-w-none rounded-[14px] border border-[#f5ccd7] max-[701px]:h-[200px]"
            key={i}
            src={src}
            alt={i < reviewImages.length ? `Customer review ${i + 1}` : ""}
            width={300}
            height={320}
            unoptimized
          />
        ))}
      </div>
    </section>
  );
}
