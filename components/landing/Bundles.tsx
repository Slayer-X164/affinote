import Image from "next/image";
import type { Bundle, LandingContent } from "@/data/landing";

function BundleCard({ bundle }: { bundle: Bundle }) {
  return (
    <article className={bundle.badge ? "recommended" : ""}>
      {bundle.badge && <span className="best-value">{bundle.badge}</span>}
      <div className="bundle-card">
        <Image
          src={`/landing/bundles/${bundle.image}.webp`}
          width={bundle.badge ? 257 : 201}
          height={bundle.badge ? 128 : 134}
          alt=""
          unoptimized
        />
        <h3>{bundle.name}</h3>
        <span>{bundle.quantity} gifts bundle</span>
        <strong>₹{bundle.price}</strong>
        <small>One-time purchase</small>
        <ul>
          {bundle.benefits.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <a
          className="action"
          href={bundle.href}
          aria-label={`Get ${bundle.name} – enquire via contact form`}
        >
          Get {bundle.name}
        </a>
      </div>
    </article>
  );
}

export default function Bundles({
  bundles,
  perks,
}: Pick<LandingContent, "bundles" | "perks">) {
  return (
    <section id="bundles">
      <span className="tag">Bundles</span>
      <h2>Save More with Bundles</h2>
      <p className="subtitle">
        Buy multiple Gifts at once and get more value for less
      </p>
      <div className="plans">
        {bundles.map((bundle) => (
          <BundleCard key={bundle.name} bundle={bundle} />
        ))}
      </div>
      <ul className="perks">
        {perks.map(({ icon, title, text }) => (
          <li key={title}>
            <Image
              alt=""
              src={`/landing/bundles/${icon}.svg`}
              width={25}
              height={25}
            />
            <div>
              <strong>{title}</strong>
              {text}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
