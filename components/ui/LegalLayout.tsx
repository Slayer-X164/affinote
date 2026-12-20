import Link from "next/link";
import Brand from "./Brand";
import Footer from "./Footer";
import Navbar from "./Navbar";
import { ArrowLeft } from "lucide-react";

export default function LegalLayout({
  title,
  label,
  intro,
  updated,
  children,
}: {
  title: string;
  label: string;
  intro: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-rose-50/50 font-(family-name:--font-geist-sans) text-[#350611]">
      <Navbar />
      <main className="mx-auto w-[92%] max-w-[1000px] py-10 sm:py-16 lg:py-20">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 text-sm font-semibold text-[#8e3452]">
          <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#f3bfd0] bg-white px-4 text-sm font-semibold text-[#9c2950] shadow-sm transition-colors hover:bg-[#fff0f5] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b8446b]"
        >
          <ArrowLeft size={17} aria-hidden />
          Back to home
        </Link>
          <span>Last updated {updated}</span>
        </div>
        <article className="overflow-hidden rounded-[28px] border border-[#f3c8d6] bg-white shadow-[0_18px_60px_rgba(112,31,62,0.09)]">
          <header className="bg-[linear-gradient(135deg,#fff0f5_0%,#fff9ef_100%)] px-6 py-10 sm:px-10 sm:py-14 lg:px-16">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#a12f57]">
              {label}
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.045em] sm:text-5xl">
              {title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#684f5b] sm:text-lg">
              {intro}
            </p>
          </header>
          <div className="px-6 py-8 sm:px-10 sm:py-12 lg:px-16 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:tracking-[-0.025em] [&_h2:first-child]:mt-0 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ol]:space-y-2 [&_p]:mt-4 [&_p]:leading-7 [&_p]:text-[#684f5b] [&_strong]:font-bold [&_strong]:text-[#350611] [&_ul]:mt-4 [&_ul]:space-y-2 [&_a]:font-semibold [&_a]:text-[#a12f57] [&_a]:underline [&_a]:decoration-[#efb2c5] [&_a]:underline-offset-4">
            {children}
          </div>
          <div className="border-t border-[#f3dce4] bg-[#fff9fb] px-6 py-6 text-sm text-[#684f5b] sm:px-10 lg:px-16">
            Questions about this page? Contact us at{" "}
            <a className="font-bold text-[#a12f57] underline" href="mailto:connectaffinote@gmail.com">
              connectaffinote@gmail.com
            </a>
            .
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}

export function LegalBrandNote() {
  return (
    <div className="mt-8 flex items-center gap-3 rounded-2xl border border-[#f3d5df] bg-[#fff9fb] p-4 text-sm text-[#684f5b]">
      <Brand />
      <span>Personal pages made for someone special.</span>
    </div>
  );
}
