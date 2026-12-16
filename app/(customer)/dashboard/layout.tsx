import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { Bell, ChevronDown } from "lucide-react";
import Navigation from "./_components/Navigation";

const figtree = Figtree({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${figtree.className} min-h-dvh bg-[#fbfbfb] leading-[1.28] font-[450] lg:font-normal tracking-[-0.005em] text-[#350611]
        [--edge:#e6e6e6] [--muted:#414556] [--accent:#a4113a] [--div-bg:#ffffff]
        text-[clamp(13px,2.55vw,24px)] lg:text-[clamp(15px,1.12vw,17px)]
        [&_a]:transition-colors [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2
        [&_:focus-visible]:outline-(--accent) motion-reduce:[&_a]:transition-none`}
    >
      <div
        className="mx-auto grid max-w-full grid-cols-[1fr_auto] items-center px-[3.8vw] pt-[max(1em,env(safe-area-inset-top))] max-[480px]:pt-[max(.5em,env(safe-area-inset-top))]
        pb-[calc(5.5em+env(safe-area-inset-bottom))] lg:grid-cols-[minmax(215px,18.4%)_1fr] lg:items-start lg:p-0"
      >
        <aside
          className="contents lg:sticky lg:top-0 lg:row-span-2 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto
          lg:border-r lg:border-(--edge) lg:bg-(--div-bg) lg:px-[1.16em] lg:pt-[1.9em] lg:pb-[2.2em]"
        >
          <Link
            href="/"
            className="ml-[2vw] flex w-fit items-center gap-[.34em] text-[1.6em] font-[750] lg:font-[650] tracking-[-.025em] lg:ml-[.5em] lg:text-[1.52em]"
          >
            <Image
              src="/login/pencil.svg"
              width={54}
              height={51}
              className="w-[1.4em]"
              alt=""
            />
            Affinote
          </Link>
          <Navigation />
          <Image
            src="/dashboard/reading-cat.svg"
            alt=""
            width={194}
            height={164}
            className="mx-auto mt-auto hidden w-[82%] pt-6 lg:block"
          />
        </aside>
        <header className="mr-[2vw] flex items-center gap-[1.25em] lg:col-start-2 lg:row-start-1 lg:z-10 lg:mt-[2em] lg:mr-[clamp(28px,3vw,50px)] lg:justify-self-end">
          <button
            type="button"
            disabled
            aria-label="Notifications"
            className="grid size-[2.94em] min-h-10 min-w-10 place-items-center rounded-[.9em] border border-(--edge)"
          >
            <Bell className="size-[1.45em]" strokeWidth={1.65} />
          </button>
          <Link
            href="/dashboard/account"
            aria-label="My account"
            className="flex items-center gap-[.7em] rounded-full"
          >
            <Image
              src="/dashboard/avatar.webp"
              width={72}
              height={72}
              alt=""
              unoptimized
              className="size-[3em] rounded-full lg:size-[2.85em]"
            />
            <ChevronDown className="hidden size-[1.2em] lg:block" />
          </Link>
        </header>
        <main className="col-span-2 mt-[.65em] min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:px-[clamp(28px,3vw,50px)] lg:pt-[2.18em] lg:pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}
