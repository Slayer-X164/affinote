"use client";

import { Box, Compass, FileText, Gift, House, Settings } from "lucide-react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

const tabs = [
  { segment: null, label: "Dashboard", icon: House },
  { segment: "gifts", label: "My Gifts", mobileLabel: "Gifts", icon: Gift },
  { segment: "drafts", label: "Drafts", icon: FileText },
  { segment: "orders", label: "Orders", icon: Box },
  {
    segment: "explore",
    label: "Explore Gifts",
    mobileLabel: "Explore",
    icon: Compass,
  },
  { segment: "account", label: "Account", icon: Settings },
];

export default function Navigation() {
  const current = useSelectedLayoutSegment();

  return (
    <nav
      aria-label="Customer navigation"
      className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 rounded-t-[.9em] border-t border-(--edge)
      bg-[#fdf7f9] px-[1%] sm:px-[3%] pt-[.4em] pb-[max(.55em,env(safe-area-inset-bottom))] lg:static lg:mt-[2.55em] lg:flex lg:flex-col lg:gap-[.1em] lg:border-0 lg:bg-(--div-bg) lg:p-0"
    >
      {tabs.map(({ segment, label, mobileLabel, icon: Icon }) => (
        <Link
          key={label}
          href={segment ? `/dashboard/${segment}` : "/dashboard"}
          aria-label={label}
          aria-current={current === segment ? "page" : undefined}
          className="relative mx-[.4em] max-[520px]:mx-0 flex min-h-11 flex-col items-center justify-center gap-[.25em] rounded-[.8em] py-[.32em]
            text-neutral-600 hover:bg-[#fdebf2] aria-[current=page]:bg-[#fde4ee] aria-[current=page]:font-bold lg:aria-[current=page]:font-semibold aria-[current=page]:text-[#95072e]
            lg:mx-0 lg:min-h-[2.9em] lg:flex-row lg:justify-start lg:gap-[1.1em] lg:rounded-[.65em] lg:px-[1.1em]
            lg:last:mt-[1.6em] lg:last:before:absolute lg:last:before:inset-x-[.45em] lg:last:before:-top-[.85em] lg:last:before:h-px lg:last:before:bg-(--edge)"
        >
          <Icon
            className="size-[1.55em] stroke-[#49050b] lg:size-[1.54em] lg:stroke-[#525252] [[aria-current=page]_&]:stroke-(--accent)"
            strokeWidth={1.65}
          />
          <span className="text-[max(11px,.82em)] max-[375px]:text-[10px] lg:text-[1.03em]">
            <span className="lg:hidden">{mobileLabel ?? label}</span>
            <span className="hidden lg:inline">{label}</span>
          </span>
        </Link>
      ))}
    </nav>
  );
}
