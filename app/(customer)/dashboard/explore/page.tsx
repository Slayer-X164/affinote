import { Nunito } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { Preview } from "../_components/Preview";
import { Templates } from "@/data/template";
import CollectionBrowser from "../_components/CollectionBrowser";
import GiftOffer from "../_components/GiftOffer";
import PageHeading from "../_components/PageHeading";

export const metadata = { title: "Explore Gifts" };
const catalogue = Templates.map(
  ({ id, title, category, description, price, st_price, previewImg }) => ({
    id,
    title,
    category,
    description,
    price,
    originalPrice: st_price,
    image:
      id === "christmas-together" ? previewImg : `/landing/gifts/${id}.webp`,
  }),
).sort(
  (a, b) =>
    Number(a.id === "christmas-together") -
    Number(b.id === "christmas-together"),
);

type Gift = (typeof catalogue)[number];

const nunito = Nunito({ subsets: ["latin"] });

const actionStyle =
  "flex min-h-[2.95em] items-center justify-center gap-2.5 rounded-[17px] @max-[315px]:gap-1.5 max-sm:min-h-[42px] max-sm:rounded-[15px] max-sm:[&_svg]:size-[19px]";

function ExploreGiftCard({ gift, eager }: { gift: Gift; eager: boolean }) {
  const editHref = `/edit/${gift.id}?from=dashboard`;
  return (
    <article
      className="flex h-full flex-col rounded-[1.5em] border border-[#ddd] bg-(--div-bg) px-[1.05em] pt-[.95em] pb-[1.45em]
        text-[clamp(15px,1vw,19px)] leading-[1.28] font-semibold tracking-normal text-[#2a204d] shadow-rose-400/20 shadow-2xl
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
          className="mt-4 mb-[5px] text-[clamp(20px,7cqw,34px)] leading-[1.25] text-balance font-bold tracking-[-.007em]
          max-sm:mt-3 max-sm:mb-1.5 max-sm:text-[clamp(14px,7.8cqw,18px)]"
        >
          {gift.title}
        </h2>
        <p className="tracking-[-.01em] text-[#70678b] sm:min-h-[3.8em] sm:text-pretty max-sm:line-clamp-2 max-sm:text-xs max-sm:leading-[17px]">
          {gift.description}
        </p>
        <div className="mt-auto">
          <GiftOffer price={gift.price} originalPrice={gift.originalPrice} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2 text-[1.04em] font-bold sm:grid-cols-[.86fr_1fr] sm:gap-[9px] @max-[340px]:text-sm @max-[165px]:text-[13px]">
        <Preview
          gift={{ id: gift.id, title: gift.title }}
          editHref={editHref}
          className={`${actionStyle} cursor-pointer border border-[#ffa1c1] text-[#bd084e] hover:bg-[#fff4f8]`}
        />
        <Link
          href={editHref}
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

export default function ExploreGiftsPage() {
  return (
    <>
      <PageHeading
        title="Explore Gifts"
        subtitle="Choose a template to make your own."
      />
      <CollectionBrowser
        kind="templates"
        gridClassName={nunito.className}
        items={catalogue.map((gift, index) => ({
          id: gift.id,
          title: gift.title,
          category: gift.category,
          description: gift.description,
          price: gift.price,
          content: <ExploreGiftCard gift={gift} eager={index < 2} />,
        }))}
      />
    </>
  );
}
