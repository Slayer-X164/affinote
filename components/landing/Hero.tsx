import Image from "next/image";
import { ChevronRight } from "lucide-react";
import type { LandingContent } from "@/data/landing";
import Navbar from "./Navbar";

export default function Hero({
  content,
  links,
}: {
  content: LandingContent["hero"];
  links: LandingContent["navigation"];
}) {
  return (
    <header className="gift-hero">
      <Navbar links={links} action={content.action} />
      <p className="proof">{content.proof}</p>
      <h1>
        {content.title}
        <span>
          {content.secondLine} <mark>{content.highlight}</mark>
        </span>
      </h1>
      <p className="subtitle">{content.description}</p>
      <a href={content.cta.href} className="action">
        <Image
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
