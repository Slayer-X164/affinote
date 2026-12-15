import { ArrowUpRight, Instagram } from "lucide-react";
import type { LandingContent } from "@/data/landing";

export default function Footer({
  content,
}: {
  content: LandingContent["footer"];
}) {
  return (
    <footer>
      <div className="closing">
        <h2>
          Little Gifts <mark>Big Feelings.</mark>
        </h2>
        <p>Make someones’s day with a gift that feels liye you.</p>
        <a className="action" href={content.cta.href}>
          {content.cta.label}
          <ArrowUpRight aria-hidden />
        </a>
      </div>
      <div className="footer-links">
        <div>
          <a className="brand" href="#home">
            Affinote
          </a>
          <p>{content.description}</p>
          {content.social.map((link) => (
            <a key={link.href} href={link.href}>
              <Instagram aria-hidden size={28} />
              {link.label}
            </a>
          ))}
        </div>
        {content.columns.map((group) => (
          <nav aria-label={group.title} key={group.title}>
            <h3>{group.title}</h3>
            {group.links.map((link) => (
              <a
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
      <div className="copyright">
        <span>{content.copyright}</span>
        <span>{content.note}</span>
      </div>
    </footer>
  );
}
