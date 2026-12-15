import type { LandingContent } from "@/data/landing";
import { Plus } from "lucide-react";

export default function FAQ({
  questions,
}: {
  questions: LandingContent["faqs"];
}) {
  return (
    <section id="faq">
      <div>
        <span className="tag">FAQ</span>
        <h2>
          Quick <mark>answers</mark>
        </h2>
        <p>Everything you need to know about affinote.</p>
        <a className="action" href="#contact">
          Ask us something
        </a>
      </div>
      <div>
        {questions.map(({ question, answer }, index) => (
          <details name="faq" key={question} open={index === 0}>
            <summary>
              {question}
              <Plus aria-hidden />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
