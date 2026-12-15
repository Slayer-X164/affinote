import Image from "next/image";
import { ChevronRight } from "lucide-react";
import type { LandingContent } from "@/data/landing";

export default function Reviews({
  reviews,
}: {
  reviews: LandingContent["reviews"];
}) {
  return (
    <section id="reviews">
      <span className="tag">Reviews</span>
      <h2>
        Real Reactions From <mark>Real People</mark>
      </h2>
      <p className="subtitle">
        Screenshots from people who sent an Affinote page.
      </p>
      <ul className="reactions">
        {reviews.map(({ image, alt }) => (
          <li key={image}>
            <Image
              unoptimized
              src={`/landing/reviews/${image}.webp`}
              width={300}
              height={200}
              alt={alt}
            />
          </li>
        ))}
      </ul>
      <a href="#feedback" className="feedback-link">
        Tell us how it went, give a feedback <ChevronRight aria-hidden />
      </a>
    </section>
  );
}
