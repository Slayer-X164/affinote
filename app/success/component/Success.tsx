"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "@/components/ui/Navbar";
import { ArrowRight, Check, CheckCircle2, Clock3, Copy, ExternalLink, Gift, RefreshCw, Share2, Sparkles } from "lucide-react";

const delays = [0, 2000, 4000, 8000, 12000, 20000];
const button =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 py-3 font-bold transition-all hover:-translate-y-0.5";

export default function Success({
  instance,
  initiallyPaid,
}: {
  instance: string;
  initiallyPaid: boolean;
}) {
  const [paid, setPaid] = useState(initiallyPaid);
  const [stopped, setStopped] = useState(false);
  const [retry, setRetry] = useState(0);
  const [copied, setCopied] = useState(false);
  const shareLink = new URL("/v/" + instance, process.env.NEXT_PUBLIC_BASE_URL)
    .href;
  useEffect(() => {
    if (paid) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function check(index: number) {
      try {
        const response = await fetch(
          `/api/payment-status?instance=${instance}`,
          {
            method: retry > 0 && index === 0 ? "POST" : "GET",
            cache: "no-store",
            signal: AbortSignal.any([
              controller.signal,
              AbortSignal.timeout(8000),
            ]),
          },
        );
        if (controller.signal.aborted) return;
        if (response.status === 401) {
          window.location.assign(
            "/api/auth/google?returnTo=" +
              encodeURIComponent("/success?instance=" + instance),
          );
          return;
        }
        if (response.ok && (await response.json()).paid) {
          setPaid(true);
          return;
        }
        if (response.status === 404) {
          setStopped(true);
          return;
        }
      } catch {
        /* Retry transient network failures after the current request settles. */
      }
      if (controller.signal.aborted) return;
      if (index + 1 >= delays.length) {
        setStopped(true);
        return;
      }
      timer = setTimeout(() => void check(index + 1), delays[index + 1]);
    }
    timer = setTimeout(() => void check(0), 0);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [paid, instance, retry]);

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#fff8fa] text-[#350611]">
      <div className="pointer-events-none absolute -top-48 right-[-8%] size-[460px] rounded-full bg-[#ffe1eb] opacity-70 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-15%] left-[-8%] size-[420px] rounded-full bg-[#ffedc9] opacity-50 blur-3xl" />
      <Navbar />
      <main className="relative mx-auto flex min-h-[calc(100dvh-68px)] w-full max-w-5xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <section className="grid w-full overflow-hidden rounded-[32px] border border-[#f3c8d6] bg-white shadow-[0_24px_70px_rgba(112,31,62,0.12)] lg:grid-cols-[1.1fr_.9fr]">
          <div className="flex flex-col justify-center bg-[linear-gradient(145deg,#fff0f5_0%,#fff9ef_100%)] p-6 sm:p-10 lg:p-14">
            {paid ? (
              <>
               
                <h1 aria-live="polite" className="max-w-md pt-5 text-4xl font-extrabold leading-[1.04] tracking-[-0.045em] sm:text-5xl">
                  Your gift is ready to make someone smile.
                </h1>
                <p className="mt-5 max-w-md text-base leading-7 text-[#684f5b] sm:text-lg">
                  Your page is live and saved in My Gifts. Share the link with
                  someone special whenever you&apos;re ready.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    className={`${button} bg-[linear-gradient(110deg,#c72763,#a51148)] text-white shadow-[0_10px_24px_rgba(182,53,98,0.23)]`}
                    prefetch={false}
                    href={"/v/" + instance}
                  >
                    View gift <ArrowRight size={18} aria-hidden />
                  </Link>
                  <Link
                    className={`${button} border border-[#efbfd0] bg-white text-[#9e3155] hover:bg-[#fff6f9]`}
                    href="/dashboard/gifts"
                  >
                    My Gifts
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="mb-7 grid size-16 place-items-center rounded-3xl bg-[#fce4ed] text-[#b63562] shadow-sm">
                  <Clock3 size={34} strokeWidth={2.2} aria-hidden />
                </div>
                <span className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-[#a12f57]">
                  Payment status
                </span>
                <h1 aria-live="polite" className="text-4xl font-extrabold leading-[1.04] tracking-[-0.045em] sm:text-5xl">
                  {stopped ? "We’re still waiting for confirmation." : "Checking your payment…"}
                </h1>
                <p className="mt-5 max-w-md text-base leading-7 text-[#684f5b] sm:text-lg">
                  If you&apos;ve paid, please don&apos;t pay again. Your gift will appear
                  here as soon as the payment is confirmed.
                </p>
                {stopped && (
                  <button
                    className={`${button} mt-8 bg-[linear-gradient(110deg,#c72763,#a51148)] text-white shadow-[0_10px_24px_rgba(182,53,98,0.23)]`}
                    onClick={() => {
                      setStopped(false);
                      setRetry((n) => n + 1);
                    }}
                  >
                    <RefreshCw size={18} aria-hidden /> Check again
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
            {paid ? (
              <>
                <div className="mb-6 flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-[#fde5ee] text-[#b63562]">
                    <Gift size={22} aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#350611]">Your private gift link</p>
                    <p className="text-xs text-[#8e6b77]">Anyone with the link can view it</p>
                  </div>
                </div>
                <label className="text-xs font-bold uppercase tracking-[0.13em] text-[#a87a88]" htmlFor="gift-link">
                  Share link
                </label>
                <input
                  id="gift-link"
                  className="mt-2 w-full rounded-2xl border border-[#efc8d5] bg-[#fff9fb] px-4 py-3.5 text-sm text-[#684f5b] outline-none transition focus:border-[#b63562] focus:ring-4 focus:ring-[#f8dce7]"
                  aria-label="Gift link"
                  readOnly
                  value={shareLink}
                  onFocus={(event) => event.target.select()}
                />
                <button
                  className="mt-3 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#efbfd0] bg-white px-5 py-3 font-bold text-[#9e3155] transition hover:-translate-y-0.5 hover:bg-[#fff6f9]"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(shareLink);
                      setCopied(true);
                    } catch {
                      document.getElementById("gift-link")?.focus();
                    }
                  }}
                >
                  {copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
                  {copied ? "Link copied" : "Copy link"}
                </button>
                <div className="mt-8 border-t border-[#f3e0e6] pt-6">
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.13em] text-[#a87a88]">What&apos;s next</p>
                  <div className="space-y-3 text-sm font-medium text-[#684f5b]">
                    <p className="flex items-center gap-3"><Share2 size={17} className="text-[#b63562]" aria-hidden /> Send the link to your recipient</p>
                    <p className="flex items-center gap-3"><ExternalLink size={17} className="text-[#b63562]" aria-hidden /> Reopen it anytime from My Gifts</p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-3xl border border-[#f3d7df] bg-[#fff9fb] p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-2xl bg-[#fce4ed] text-[#b63562]">
                      <Clock3 size={21} aria-hidden />
                    </span>
                    <div>
                      <p className="font-bold text-[#350611]">Confirmation can take a moment</p>
                      <p className="mt-1 text-sm leading-5 text-[#8e6b77]">We&apos;ll keep checking securely in the background.</p>
                    </div>
                  </div>
                </div>
                <Link className="mt-5 inline-flex items-center gap-2 font-bold text-[#9e3155] underline decoration-[#e9a9bb] underline-offset-4" href={"/payment?instance=" + instance}>
                  Resume an unpaid checkout <ArrowRight size={16} aria-hidden />
                </Link>
                <Link className="mt-4 font-semibold text-[#684f5b]" href="/dashboard/gifts">Go to My Gifts</Link>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
