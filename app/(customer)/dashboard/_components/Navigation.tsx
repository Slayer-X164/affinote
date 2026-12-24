"use client";

import { Box, Compass, FileText, Gift, House, Settings } from "lucide-react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

const dashboard = { segment: null, label: "Dashboard", icon: House };
const gifts = { segment: "gifts", label: "My Gifts", icon: Gift };
const drafts = { segment: "drafts", label: "Drafts", icon: FileText };
const orders = { segment: "orders", label: "Orders", icon: Box };
const explore = { segment: "explore", label: "Explore Gifts", icon: Compass };
const account = { segment: "account", label: "Account", icon: Settings };

const mobileTabs = [dashboard, gifts, explore, drafts, orders];
const desktopTabs = [dashboard, gifts, drafts, orders, explore, account];

export default function Navigation() {
  const current = useSelectedLayoutSegment();

  function linkProps(segment: string | null) {
    return {
      href: segment ? `/dashboard/${segment}` : "/dashboard",
      "aria-current": current === segment ? ("page" as const) : undefined,
    };
  }

  return (
    <nav
      aria-label="Customer navigation"
      className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 rounded-t-[22px] border-t border-[#f3dfe6] bg-[#fffbfc] px-[1%] pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] shadow-[0_-5px_24px_#7013330a] sm:px-[3%]
      lg:static lg:mt-[2.55em] lg:flex lg:flex-col lg:gap-[.1em] lg:border-0 lg:bg-(--div-bg) lg:p-0 lg:shadow-none"
    >
      {mobileTabs.map(({ segment, label, icon: Icon }) => {
        const featured = segment === "explore";
        return (
          <Link
            key={`mobile-${label}`}
            {...linkProps(segment)}
            aria-label={label}
            className={`group mx-auto flex h-12 w-full max-w-24 flex-col items-center justify-end gap-1 rounded-2xl pb-1 text-neutral-600 aria-[current=page]:font-bold aria-[current=page]:text-[#95072e] sm:h-[52px] lg:hidden
              ${featured ? "font-semibold" : "aria-[current=page]:bg-[#fde4ee]"}`}
          >
            {featured ? (
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#da517e] to-[#b01b50] text-white shadow-[0_5px_12px_#aa164838] ring-4 ring-[#fffbfc] group-aria-[current=page]:from-[#be285c] group-aria-[current=page]:to-[#920e3a] motion-safe:transition-transform group-active:scale-95 sm:size-[52px]">
                <Icon aria-hidden className="size-[58%]" strokeWidth={1.8} />
              </span>
            ) : (
              <Icon
                aria-hidden
                className="size-[22px] shrink-0 stroke-[#49050b] group-aria-[current=page]:stroke-(--accent) sm:size-6"
                strokeWidth={1.7}
              />
            )}
            <span className="text-[clamp(10px,2.9vw,13px)] leading-[14px] sm:leading-4">
              {featured ? "Explore Gifts" : segment === "gifts" ? "Gifts" : label}
            </span>
          </Link>
        );
      })}
      {desktopTabs.map(({ segment, label, icon: Icon }) => (
        <Link
          key={label}
          {...linkProps(segment)}
          className="relative hidden min-h-[2.9em] items-center gap-[1.1em] rounded-[.65em] px-[1.1em] py-[.32em] text-neutral-600 hover:bg-[#fdebf2] aria-[current=page]:bg-[#fde4ee] aria-[current=page]:font-semibold aria-[current=page]:text-[#95072e] lg:flex
            last:mt-[1.6em] last:before:absolute last:before:inset-x-[.45em] last:before:-top-[.85em] last:before:h-px last:before:bg-(--edge)"
        >
          <Icon
            aria-hidden
            className="size-[1.54em] stroke-[#525252] [[aria-current=page]_&]:stroke-(--accent)"
            strokeWidth={1.65}
          />
          <span className="text-[1.03em]">{label}</span>
        </Link>
      ))}
    </nav>
  );
}
