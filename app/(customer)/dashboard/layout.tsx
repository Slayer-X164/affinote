import { getCustomer } from "./customer";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionCookie } from "@/lib/auth/session";
import Skeleton from "@/components/ui/Skeleton";
import Brand from "@/components/ui/Brand";
import HeaderActions from "./_components/HeaderActions";
import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import Image from "next/image";
import Navigation from "./_components/Navigation";

const figtree = Figtree({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function CustomerHeader() {
  const user = await getCustomer();
  return (
    <HeaderActions admin={user.role==="ADMIN"} name={user.name} email={user.email} avatar={user.avatar} />
  );
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await cookies()).get(sessionCookie)?.value) redirect("/login");
  return (
    <div
      className={`${figtree.className} min-h-dvh bg-rose-50/50 leading-[1.28] font-[450] lg:font-normal tracking-[-0.005em] text-[#350611]
        [--edge:#e6e6e6] [--muted:#414556] [--accent:#a4113a] [--div-bg:#ffffff]
        text-[clamp(13px,2.55vw,24px)] lg:text-[clamp(15px,1.12vw,22px)]
        [&_a]:transition-colors [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2
        [&_:focus-visible]:outline-(--accent) motion-reduce:[&_a]:transition-none`}
    >
      <div
        className="mx-auto grid max-w-full grid-cols-[1fr_auto] items-center px-[3.8vw] pt-[max(1em,env(safe-area-inset-top))] max-[480px]:pt-[max(.5em,env(safe-area-inset-top))]
        pb-[calc(6rem+env(safe-area-inset-bottom))] lg:grid-cols-[minmax(215px,18.4%)_1fr] lg:items-start lg:p-0"
      >
        <aside
          className="contents lg:sticky lg:top-0 lg:row-span-2 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto
          lg:border-r lg:border-(--edge) lg:bg-(--div-bg) lg:px-[1.16em] lg:pt-[1.9em] lg:pb-[2.2em]"
        >
          <div className="ml-[2vw] w-fit lg:ml-[.5em]">
            <Brand />
          </div>
          <Navigation />
          <Image
            src="/dashboard/reading-cat.svg"
            alt=""
            width={194}
            height={164}
            className="mx-auto mt-auto hidden w-[82%] pt-6 lg:block"
          />
        </aside>
        <Suspense
          fallback={
            <div className="mr-[2vw] flex gap-2 py-1 sm:gap-3 lg:col-start-2 lg:row-start-1 lg:mt-[2.1em] lg:mr-[clamp(28px,3vw,64px)] lg:justify-self-end lg:py-0">
              <Skeleton className="size-[max(44px,2.9em)] rounded-full" />
              <Skeleton className="h-[max(44px,2.9em)] w-[5em] rounded-full" />
            </div>
          }
        >
          <CustomerHeader />
        </Suspense>
        <main className="col-span-2 mt-[.65em] min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:px-[clamp(28px,3vw,64px)] lg:pt-[2.05em] lg:pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}
