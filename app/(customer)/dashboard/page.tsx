import { Box, FileText, Gift } from "lucide-react";
import Link from "next/link";
import GiftList from "./_components/GiftList";
import PageHeading from "./_components/PageHeading";
import {
  CreateGift,
  Inspiration,
  QuickActions,
} from "./_components/Promotions";
import { drafts, published, sampleGifts, sampleOrders } from "./samples";

const cards = [
  {
    href: "/dashboard/gifts",
    label: "My Gifts",
    count: published.length,
    caption: "Published gifts",
    icon: Gift,
    color: "bg-[#fde4ed] text-[#c12652]",
  },
  {
    href: "/dashboard/drafts",
    label: "Drafts",
    count: drafts.length,
    caption: "Continue editing",
    icon: FileText,
    color: "bg-[#f2e8ff] text-[#5a15be]",
  },
  {
    href: "/dashboard/orders",
    label: "Orders",
    count: sampleOrders.length,
    caption: "Total purchases",
    icon: Box,
    color: "bg-[#ffeddf] text-[#ae4d04]",
  },
];

export default function Dashboard() {
  return (
    <>
      <PageHeading
        title="Hello, Siddhesh! 👋"
        subtitle="Here’s your Affinote space."
      />
      <CreateGift />
      <div className=" mt-[.85em] mb-[1.08em] grid grid-cols-3 gap-[1.8vw] lg:mt-[1.25em] lg:mb-[1.6em] lg:gap-[.91em]">
        {cards.map(({ href, label, count, caption, icon: Icon, color }) => (
          <Link
            key={href}
            href={href}
            className="bg-(--div-bg) flex items-start gap-[2.5vw] rounded-[1em] border border-(--edge) pr-[1.3vw] pl-[2.5vw] py-[.8em] hover:border-[#e8aabd]
            max-[600px]:gap-[1.5vw] max-[600px]:px-[1.7vw] max-[600px]:py-2
            lg:gap-[1.5em] lg:px-[1.7em] lg:py-[1.1em] lg:max-[1152px]:gap-3 lg:max-[1152px]:px-3"
          >
            <span
              className={`grid size-[2.95em] shrink-0 place-items-center rounded-2xl max-[600px]:size-[8vw] lg:size-[3.7em]  ${color}`}
            >
              <Icon aria-hidden className="size-[63%]" strokeWidth={1.35} />
            </span>
            <span className="flex flex-col">
              <span className="text-[.9em] font-[750] lg:font-[650] tracking-[-.019em] text-[#22090d] lg:text-[.98em]">
                {label}
              </span>
              <span className="text-[1.65em] leading-[1.16] font-[750] lg:font-[650] lg:text-[1.83em]">
                {count}
              </span>
              <span className="text-[max(10.5px,.78em)] max-[600px]:mt-0.5 max-[490px]:max-w-[6em] text-(--muted) lg:text-[.92em]">
                {caption}
              </span>
            </span>
          </Link>
        ))}
      </div>
      <div className="grid gap-[1em] max-[480px]:gap-2.5 min-[1152px]:grid-cols-[1.48fr_1fr] min-[1152px]:gap-[1.25em]">
        <GiftList gifts={sampleGifts.slice(0, 3)} recent />
        <div className="grid gap-[.85em]">
          <Inspiration />
          <QuickActions />
        </div>
      </div>
    </>
  );
}
