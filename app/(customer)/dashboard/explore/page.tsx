import { Nunito } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { Preview } from "@/app/(marketing)/_components/GiftActions";
import { getCatalogue, type Gift } from "@/app/(marketing)/landing";
import GiftOffer from "@/components/ui/GiftOffer";
import PageHeading from "../_components/PageHeading";
import { sampleGiftReviews } from "../samples";

export const metadata = { title: "Explore Gifts" };
export const revalidate = 86400;

const nunito = Nunito({ subsets: ["latin"] });

const actionStyle =
  "flex min-h-[47px] items-center justify-center gap-2.5 rounded-[17px] @max-[315px]:gap-1.5 max-sm:min-h-[42px] max-sm:rounded-[15px] max-sm:[&_svg]:size-[19px]";

function ExploreGiftCard({ gift, eager }: { gift: Gift; eager: boolean }) {
  return (
    <article
      className="flex h-full flex-col rounded-[23px] border border-[#ddd] bg-(--div-bg) px-4 pt-3.5 pb-[23px]
        text-[15px] leading-[19px] font-semibold tracking-normal text-[#2a204d] shadow-[0_5px_40px_#00000012]
        sm:@max-[340px]:px-3 sm:@max-[340px]:pt-3 sm:@max-[340px]:pb-4
        max-sm:px-[clamp(6px,4.4cqw,10px)] max-sm:py-[clamp(8px,6cqw,14px)] max-sm:rounded-[clamp(16px,10cqw,23px)]"
    >
      <Image
        src={gift.image}
        width={337}
        height={210}
        loading={eager ? "eager" : "lazy"}
        unoptimized
        alt=""
        className="aspect-[337/210] w-full rounded-[19px] object-cover max-sm:mx-auto max-sm:aspect-[207/210] max-sm:w-[calc(100%-2px)] max-sm:rounded-[clamp(12px,8cqw,19px)]"
      />
      <div className="flex flex-1 flex-col px-1.5 max-sm:px-[clamp(2px,2cqw,5px)]">
        <h2
          className="mt-4 mb-[5px] text-[clamp(20px,7cqw,27px)] leading-[1.25] text-balance font-bold tracking-[-.007em]
          max-sm:mt-3 max-sm:mb-1.5 max-sm:text-[clamp(14px,7.8cqw,18px)]"
        >
          {gift.title}
        </h2>
        <p className="tracking-[-.01em] text-[#70678b] sm:text-pretty max-sm:line-clamp-2 max-sm:text-xs max-sm:leading-[17px]">
          {gift.description}
        </p>
        <div className="mt-auto">
          <GiftOffer
            {...sampleGiftReviews}
            price={gift.price}
            originalPrice={gift.originalPrice}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2 text-base font-bold sm:grid-cols-[.86fr_1fr] sm:gap-[9px] @max-[340px]:text-sm @max-[165px]:text-[13px]">
        <Preview
          gift={gift}
          className={`${actionStyle} cursor-pointer border border-[#ffa1c1] text-[#bd084e] hover:bg-[#fff4f8]`}
        />
        <Link
          href={`/edit/${gift.id}`}
          prefetch={false}
          aria-label={`Customize Gift – ${gift.title}`}
          className={`${actionStyle} bg-linear-to-b/srgb from-[#f6a5cc] to-[#ba0c5b] text-white shadow-[0_4px_6px_#83204c1c] hover:brightness-95`}
        >
          Customize Gift
        </Link>
      </div>
    </article>
  );
}

export default async function ExploreGiftsPage() {
  const gifts = await getCatalogue();

  return (
    <>
      <PageHeading
        title="Explore Gifts"
        subtitle="Choose a template to make your own."
      />
      <ul
        className={`${nunito.className} grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(min(100%,285px),1fr))] sm:gap-5
          [&_dialog]:overscroll-contain`}
      >
        {gifts.map((gift, index) => (
          <li
            key={gift.id}
            className="@container mx-auto w-full max-w-[371px] max-sm:max-w-[284px]"
          >
            <ExploreGiftCard gift={gift} eager={index < 2} />
          </li>
        ))}
      </ul>
      <p className="mt-5 text-center text-sm text-(--muted)">
        Ratings and review counts are examples.
      </p>
    </>
  );
}
