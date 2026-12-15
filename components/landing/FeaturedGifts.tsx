import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { FeaturedGift, Gift } from "@/data/landing";
import { Favorite, Preview } from "./GiftActions";

const cardAction =
  "flex min-h-[47px] items-center justify-center gap-2.5 rounded-[17px] max-[1251px]:gap-[5px]";

function TemplateCard({ card, gift }: { card: FeaturedGift; gift: Gift }) {
  return (
    <article
      className="relative flex flex-col rounded-[23px] border border-[#c597aa] bg-white px-[15px] pt-3.5 pb-[23px]
        text-left font-(family-name:--font-nunito) text-[15px] leading-[19px] font-semibold text-[#2a204d]
        min-[1101px]:nth-2:-translate-y-[50px] max-[1251px]:p-3
        max-[1101px]:last:odd:col-span-full max-[1101px]:last:odd:w-full max-[1101px]:last:odd:max-w-[370px]
        max-[1101px]:last:odd:justify-self-center max-[741px]:px-3.5 max-[741px]:pt-[13px] max-[741px]:pb-[19px]
        max-[381px]:p-2.5"
    >
      <Image
        unoptimized
        className="absolute bottom-[calc(100%+1px)] left-1/2 -z-1 size-auto -translate-x-1/2"
        src={`/landing/gifts/${card.mascot}.png`}
        width={98}
        height={65}
        alt=""
      />
      <div className="relative">
        <Link href={`/edit/${gift.id}`} prefetch={false}>
          <Image
            unoptimized
            className="aspect-[337/210] w-full rounded-[19px] object-cover"
            src={card.image}
            alt={gift.title}
            width={337}
            height={210}
          />
        </Link>
        <span
          className="pointer-events-none absolute top-2 left-[7px] flex items-center justify-center gap-[5px] rounded-full
            bg-linear-to-b/srgb from-[#219d87] to-[#137a65] px-[11px] py-[5px] text-[12px] leading-[14px]
            font-extrabold text-white shadow-[0_3px_6px_#137a6520]"
        >
          <Star aria-hidden size={15} fill="currentColor" />
          {card.badge}
        </span>
        <Favorite gift={gift} />
      </div>
      <div className="flex flex-1 flex-col px-1.5">
        <h3
          className="mt-4 mb-[5px] text-[clamp(20px,1.9vw,27px)] leading-[33px] font-black tracking-[-.007em]
            max-[381px]:text-[21px] max-[381px]:leading-[26px] max-[381px]:tracking-[-.012em]"
        >
          {card.title}
        </h3>
        <p className="flex-1 tracking-[-.01em] text-[#70678b]">
          {card.description}
        </p>
        <div className="mt-[17px] mb-[15px] flex items-center gap-1.5 text-[18px] leading-[22px] max-[1251px]:flex-wrap max-[381px]:gap-1">
          <span
            aria-hidden
            className="flex items-center text-[#ffab19] max-[381px]:[&_svg]:w-[15px]"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <Star key={index} size={20} strokeWidth={1} fill="currentColor" />
            ))}
          </span>
          {card.rating}{" "}
          <small className="ml-[7px] text-[13px] font-normal text-[#666] max-[1251px]:ml-0 max-[381px]:text-[11px]">
            ({card.loves} people loved this)
          </small>
        </div>
        <div className="mb-[11px] flex items-center gap-[5px]">
          <strong className="text-[32px] leading-[43px] font-bold text-[#39296e] max-[381px]:text-[27px]">
            ₹{card.price}
          </strong>
          <del className="mb-[7px] self-end text-[17px] text-[#888]">
            ₹{card.originalPrice}
          </del>
          <span
            className="relative ml-auto rounded-[9px] border border-dashed border-[#539764] bg-[#e0f8e4] px-[13px] text-[16px]
              leading-7 font-medium text-[#107330] after:absolute after:-top-3.5 after:-right-3.5 after:size-[17px]
              after:bg-[#5ae375] after:mask-[url(/landing/bundles/rays.svg)] after:mask-contain after:mask-center
              after:mask-no-repeat"
          >
            {Math.round(100 * (1 - card.price / card.originalPrice))}% off
          </span>
        </div>
      </div>
      <div className="grid grid-cols-[.86fr_1fr] gap-[9px] text-[16px] font-bold max-[1251px]:text-[15px] max-[381px]:text-[14px]">
        <Preview
          gift={gift}
          className={`${cardAction} border border-[#ffa98e] text-[#9e2806]`}
        />
        <Link
          href={`/edit/${gift.id}`}
          className={`${cardAction} bg-linear-to-b/srgb from-[#f79d83] to-[#9d2200] text-white shadow-[0_4px_6px_#8151d336]`}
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
    <section
      id="featured"
      className="isolate overflow-clip rounded-[18px] bg-[#fff3e6] bg-[url(/landing/gifts/hearts.png)]
        bg-size-[96px_auto] bg-position-[right_36px_top_30px] bg-no-repeat px-[clamp(22px,6vw,87px)] pt-[52px]
        pb-[115px] text-[#663000] max-[1251px]:px-[2.5%]
        max-[851px]:pb-[45px] max-[741px]:bg-size-[56px] max-[741px]:bg-position-[right_9px_top_12px]
        max-[741px]:pt-[22px] max-[381px]:bg-size-[42px]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-1 *:absolute *:mask-size-[100%_100%] *:mask-no-repeat"
      >
        <span
          className="bottom-[74%] -left-[34%] aspect-square w-[56%] rotate-[21deg] bg-[#e7ded4]
            mask-[url(/landing/bundles/wave-wide.svg)] max-[1101px]:-top-[20vw] max-[1101px]:bottom-auto"
        />
        <span
          className="top-[57%] -left-[8%] aspect-[178/302] w-[45%] -rotate-[52deg] bg-[#bbbaae]
            mask-[url(/landing/bundles/wave-left.svg)] max-[1101px]:top-auto max-[1101px]:-bottom-[40vw]"
        />
        <span className="-right-[21%] -bottom-[9%] h-[54%] w-[30%] rotate-[190deg] bg-[#bbbaae] mask-[url(/landing/bundles/wave-left.svg)]" />
      </div>
      <p
        className="relative mx-auto mb-[19px] w-fit translate-y-[5px] -skew-x-5 pl-[26px] font-(family-name:--font-playful)
          text-[39px] leading-[52px] font-semibold text-[#f99039]
          before:absolute before:-top-2.5 before:left-0 before:h-[34px] before:w-[30px] before:-scale-x-100
          before:bg-current before:mask-[url(/landing/bundles/rays.svg)] before:mask-contain before:mask-center
          before:mask-no-repeat max-[851px]:mb-3 max-[851px]:text-[34px]
          max-[381px]:text-[29px]"
      >
        Explore
      </p>
      <h2 className="text-[clamp(35px,4.17vw,60px)] leading-[1.017] font-semibold text-balance max-[561px]:text-[clamp(28px,7.9vw,35px)]">
        Some of our most <br />
        Loved gifts
      </h2>
      <div
        className="mx-auto mt-[155px] grid max-w-[1200px] grid-cols-3 gap-[clamp(14px,3.1vw,45px)]
          max-[1251px]:gap-4 max-[1101px]:mt-[90px] max-[1101px]:grid-cols-[repeat(2,minmax(0,370px))]
          max-[1101px]:justify-center max-[1101px]:gap-x-6 max-[1101px]:gap-y-[98px]
          max-[741px]:grid-cols-[minmax(0,373px)] max-[741px]:gap-[102px]"
      >
        {featured.map((card) => {
          const gift = gifts.find((item) => item.id === card.id);
          return gift && <TemplateCard key={card.id} card={card} gift={gift} />;
        })}
      </div>
    </section>
  );
}
