import Skeleton, { LoadingStatus } from "@/components/ui/Skeleton";
import {
  ArrowRight,
  Box,
  FileText,
  Gift,
} from "lucide-react";
import Link from "next/link";
import GiftList from "./_components/GiftList";
import PageHeading from "./_components/PageHeading";
import { CreateGift } from "./_components/Promotions";
import ReviewBox from "./_components/ReviewBox";
import type { getDashboardRecords } from "./records";

const cards = [
  {
    href: "/dashboard/gifts",
    label: "My Gifts",
    key: "published",
    icon: Gift,
    surface:
      "border-[#f7cde0] bg-[linear-gradient(135deg,#fff9fc,#fff0f6)] shadow-[0_6px_18px_#d72b7112]",
    iconSurface: "bg-[#fbd8e8] text-[#d91d71]",
    decoration: "bg-[#f9ddea]",
    watermarkColor: "text-[#d91d71]",
    rays: "after:bg-[#e82472]",
  },
  {
    href: "/dashboard/drafts",
    label: "Drafts",
    key: "drafts",
    icon: FileText,
    surface:
      "border-[#dfd0ff] bg-[linear-gradient(135deg,#fcf9ff,#f5efff)] shadow-[0_6px_18px_#7236d412]",
    iconSurface: "bg-[#eadcff] text-[#7b35ed]",
    decoration: "bg-[#e6d9fc]",
    watermarkColor: "text-[#7b35ed]",
    rays: "after:bg-[#883df5]",
  },
  {
    href: "/dashboard/orders",
    label: "Orders",
    key: "orders",
    icon: Box,
    surface:
      "border-[#f7d5bd] bg-[linear-gradient(135deg,#fffaf5,#fff1e7)] shadow-[0_6px_18px_#d5661a12]",
    iconSurface: "bg-[#ffe5d1] text-[#d85b12]",
    decoration: "bg-[#fde2cb]",
    watermarkColor: "text-[#d85b12]",
    rays: "after:bg-[#ed6b1c]",
  },
] as const;

type OverviewProps = {
  firstName?: string;
  records?: Awaited<ReturnType<typeof getDashboardRecords>>;
};

export default function Overview({ firstName, records }: OverviewProps) {
  return (
    <>
      <PageHeading
        title={firstName ? `Hello, ${firstName}! 👋` : "Hello! 👋"}
        subtitle="Here’s your Affinote space."
      />
      <CreateGift />
      {!records && <LoadingStatus>Loading your dashboard</LoadingStatus>}
      <div className="mt-[.85em] mb-[1.08em] grid grid-cols-3 gap-[.5em] max-[480px]:gap-[.38em] lg:mt-[1.25em] lg:mb-[1.6em] lg:gap-[.91em]">
        {cards.map(
          ({
            href,
            label,
            key,
            icon: Icon,
            surface,
            iconSurface,
            decoration,
            watermarkColor,
            rays,
          }) => (
            <Link
              key={href}
              href={href}
              className={`group relative isolate flex aspect-[1.8] min-w-0 items-center gap-[.9em] overflow-hidden rounded-[1.15em] border px-[1em] py-[.75em] hover:-translate-y-0.5 hover:border-[#e8aabd] md:aspect-auto md:min-h-[6.5em] md:py-[.65em]
              max-[600px]:gap-[.45em] max-[600px]:px-[.55em] max-[600px]:py-[.5em] ${surface}`}
            >
              <span
                aria-hidden
                className={`pointer-events-none absolute -top-[4.3em] -right-[4.4em] size-[6.7em] rounded-full opacity-55 ${decoration}`}
              />
              <span
                aria-hidden
                className={`pointer-events-none absolute -bottom-[3.8em] -left-[2.5em] size-[6.5em] rounded-full opacity-45 ${decoration}`}
              />

              <span
                className={`relative z-10 grid size-[3.55em] shrink-0 place-items-center rounded-[.78em] after:absolute after:-top-[.33em] after:-right-[.55em] after:size-[.76em] after:mask-[url(/dashboard/rays.svg)] after:mask-contain after:mask-center after:mask-no-repeat max-[600px]:size-[2.55em] ${iconSurface} ${rays}`}
              >
                <Icon aria-hidden className="size-[61%]" strokeWidth={2} />
              </span>
              <span className="relative z-10 flex min-w-0 flex-col">
                <span className="text-[.94em] pl-1.5 leading-tight font-[550] tracking-[-.019em] text-[#261b35] max-[600px]:text-[.82em] lg:text-[1.02em]">
                  {label}
                </span>
                <span className="my-[.12em] pl-1 text-[2.05em] leading-none font-[600] text-[#211a30] lg:text-[2.15em]">
                  {records ? (
                    records[key].length
                  ) : (
                    <Skeleton className="my-[.16em] h-[.84em] w-[1.1em] rounded-md" />
                  )}
                </span>

              </span>
              <span
                className={`absolute right-[.58em] bottom-[.58em] z-10 grid size-[1.85em] place-items-center rounded-full bg-white/70 transition-transform group-hover:translate-x-0.5 max-[600px]:right-[.42em] max-[600px]:bottom-[.42em] max-[600px]:size-[1.65em] ${watermarkColor}`}
              >
                <ArrowRight
                  aria-hidden
                  className="size-[58%]"
                  strokeWidth={2}
                />
              </span>
            </Link>
          ),
        )}
      </div>
      <div className="mt-[1em] grid items-start gap-[1em] lg:grid-cols-[minmax(0,1.35fr)_minmax(18em,.8fr)]">
        <GiftList gifts={records?.published.slice(0, 3)} />
        {records && <ReviewBox {...records.review} />}
      </div>
    </>
  );
}
