import type { LandingContent } from "@/data/landing";
import Image from "next/image";

export default function HowItWorks({
  steps,
}: {
  steps: LandingContent["steps"];
}) {
  return (
    <section id="how-it-works">
      <span className="tag">How it works</span>
      <h2>
        How to make your affinote <mark>Gift ?</mark>
      </h2>
      <ol className="steps">
        {steps.map((step, index) => (
          <li key={step.title}>
            <p>{step.description}</p>
            <div>
              <Image
                unoptimized
                alt=""
                src={`/landing/${step.image}.png`}
                width={144}
                height={177}
              />
              <h3>{step.title}</h3>
              <span aria-hidden>{String(index + 1).padStart(2, "0")}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
