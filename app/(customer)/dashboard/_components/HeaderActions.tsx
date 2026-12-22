"use client";

import { Bell, Check, ChevronDown, Settings, UserRound } from "lucide-react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import Avatar from "./Avatar";
import SignOut from "./SignOut";

const control =
  "flex h-[max(44px,2.9em)] items-center justify-center rounded-full border border-[#eae4e6] bg-white shadow-[0_2px_5px_#36051406] transition-colors cursor-pointer hover:border-[#edbdcc] hover:bg-[#fff8fa]";
const panel =
  "absolute bottom-auto left-auto top-[calc(max(1em,env(safe-area-inset-top))+max(44px,2.9em)+14px)] max-[480px]:top-[calc(max(.5em,env(safe-area-inset-top))+58px)] right-[5.8vw] lg:right-[clamp(28px,3vw,64px)] lg:top-[calc(2.1em+max(44px,2.9em)+10px)] m-0 w-[min(88vw,304px)] rounded-[20px] border border-[#eee4e8] bg-white text-inherit shadow-[0_12px_44px_#3506111a]";

type Props = { admin:boolean; name: string | null; email: string; avatar: string | null };

export default function HeaderActions({ admin,name, email, avatar }: Props) {
  const segment = useSelectedLayoutSegment();
  const displayName = name?.trim() || email.split("@")[0];

  return (
    <header
      key={segment}
      className="mr-[2vw] flex items-center gap-2 py-1 sm:gap-3 lg:col-start-2 lg:row-start-1 lg:z-10 lg:mt-[2.1em] lg:mr-[clamp(28px,3vw,64px)] lg:justify-self-end lg:py-0"
    >
      <button
        type="button"
        popoverTarget="notifications"
        aria-label="Notifications"
        className={`${control} aspect-square`}
      >
        <Bell
          className="size-[max(20px,1.22em)]"
          aria-hidden
          strokeWidth={1.75}
        />
      </button>
      <section popover="auto" id="notifications" className={`${panel} p-5`}>
        <h2 className="text-base font-semibold">Notifications</h2>
        <div className="mt-4 flex items-center gap-3 border-t border-(--edge) pt-4">
          <span className="grid size-10 place-items-center rounded-full bg-[#fdebf2] text-(--accent)">
            <Check aria-hidden size={20} />
          </span>
          <p className="text-sm text-(--muted)">You’re all caught up.</p>
        </div>
      </section>
      <button
        type="button"
        aria-label="Account menu"
        popoverTarget="profile"
        className={`${control} gap-[.6em] pr-[.8em] pl-[.26em] has-[+_:popover-open]:border-[#edbdcc] has-[+_:popover-open]:[&>svg]:rotate-180`}
      >
        <span className="size-[max(34px,2.28em)]">
          <Avatar name={displayName} avatar={avatar} />
        </span>
        <span className="hidden max-w-[9em] truncate text-[.92em] font-semibold sm:block">
          {displayName}
        </span>
        <ChevronDown
          aria-hidden
          className="size-[max(16px,1em)] text-(--muted)"
        />
      </button>
      <section
        popover="auto"
        id="profile"
        aria-label="Your account"
        className={`${panel} p-2`}
      >
        <div className="mx-3 mb-2 border-b border-(--edge) pt-2 pb-4 wrap-anywhere">
          <h2 className="text-base font-semibold">{displayName}</h2>
          <p className="mt-0.5 text-sm text-(--muted)">{email}</p>
        </div>
        <div className="text-[15px]">{admin && <Link href="/admin" className="block p-3 font-semibold text-rose-700">Admin panel</Link>}
          <Link
            href="/dashboard/account"
            aria-current={segment === "account" ? "page" : undefined}
            onClick={(event) =>
              event.currentTarget
                .closest<HTMLElement>("[popover]")
                ?.hidePopover()
            }
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold hover:bg-[#fff5f8] max-lg:aria-[current=page]:bg-[#fde4ee] max-lg:aria-[current=page]:text-(--accent) lg:min-h-10"
          >
            <Settings size={18} aria-hidden className="lg:hidden" />
            <span className="lg:hidden">Settings</span>
            <UserRound size={18} aria-hidden className="hidden lg:block" />
            <span className="hidden lg:inline">My account</span>
          </Link>
          <SignOut compact />
        </div>
      </section>
    </header>
  );
}
