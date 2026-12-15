import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { FeaturedGift, Gift } from "@/data/landing";
import { Favorite, Preview } from "./GiftActions";

function TemplateCard({ card, gift }: { card: FeaturedGift; gift: Gift }) {
  return (
    <article className="gift-card">
      <Image
        unoptimized
        className="mascot"
        src={`/landing/gifts/${card.mascot}.png`}
        width={98}
        height={65}
        alt=""
      />
      <div className="thumbnail">
        <Link href={`/edit/${gift.id}`} prefetch={false}>
          <Image
            unoptimized
            src={card.image}
            alt={gift.title}
            width={337}
            height={210}
          />
        </Link>
        <span>
          <Star aria-hidden size={15} fill="currentColor" />
          {card.badge}
        </span>
        <Favorite gift={gift} />
      </div>
      <div className="gift-copy">
        <h3>{card.title}</h3>
        <p>{card.description}</p>
        <div className="rating">
          <span aria-hidden>
            {Array.from({ length: 5 }, (_, index) => (
              <Star key={index} size={20} strokeWidth={1} fill="currentColor" />
            ))}
          </span>
          {card.rating} <small>({card.loves} people loved this)</small>
        </div>
        <div className="gift-price">
          <strong>₹{card.price}</strong>
          <del>₹{card.originalPrice}</del>
          <span>
            {Math.round(100 * (1 - card.price / card.originalPrice))}% off
          </span>
        </div>
      </div>
      <div className="gift-buttons">
        <Preview gift={gift} />
        <Link
          href={`/edit/${gift.id}`}
          aria-label={`Customize Gift – ${gift.title}`}
          prefetch={false}
        >
          Customize Gift
        </Link>
      </div>
    </article>
  );
}

export default function FeaturedGifts({
  featured,
  gifts,
}: {
  featured: FeaturedGift[];
  gifts: Gift[];
}) {
  return (
    <section id="featured">
      <p>Explore</p>
      <h2>
        Some of our most <br />
        Loved gifts
      </h2>
      <div className="featured-grid">
        {featured.map((card) => {
          const gift = gifts.find((item) => item.id === card.id);
          return gift && <TemplateCard key={card.id} card={card} gift={gift} />;
        })}
      </div>
    </section>
  );
}
