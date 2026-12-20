import Navbar from "@/components/ui/Navbar";
import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export default function PaymentLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#fff8fa] text-[#350611]">
      <div className="pointer-events-none absolute -top-40 left-[-12%] size-[420px] rounded-full bg-[#ffdce8] opacity-60 blur-3xl" />
      <div className="pointer-events-none absolute top-[35%] right-[-10%] size-[360px] rounded-full bg-[#ffeec7] opacity-50 blur-3xl" />
      <Navbar />

      <main className="relative mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[1fr_minmax(360px,440px)] lg:items-center lg:gap-16 lg:px-8 lg:py-20">
        <section className="max-w-xl">
          <Link
            href="/dashboard"
            className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[#8e3452] transition-colors hover:text-[#b63562]"
          >
            <ArrowLeft size={17} aria-hidden />
            Back to dashboard
          </Link>

          <h1 className="max-w-lg text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
            Make your gift ready to share.
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-[#684f5b] sm:text-lg">
            Complete your payment and get a beautiful, private link for the
            person who means the most.
          </p>
          <div className="mt-8 grid gap-3 text-sm font-medium text-[#684f5b] sm:grid-cols-2">
            {[
              "Instant shareable link",
              "Works on every device",
              "One-time payment",
              "Private and secure",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#f9dce7] text-[#b63562]">
                  <Check size={14} strokeWidth={3} aria-hidden />
                </span>
                {item}
              </div>
            ))}
          </div>
        </section>

        {children}
      </main>
    </div>
  );
}
