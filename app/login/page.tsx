import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

const sessionCookie = "session_id";

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (token && /^[\w-]{43}$/.test(token)) {
    try {
      const { getSessionUser } = await import("@/lib/auth/session");
      if (await getSessionUser(token)) redirect("/dashboard");
    } catch (error) {
      // Keep the sign-in page available if a stale session or a temporary
      // database outage prevents the existing session from being checked.
      console.error("login_session_check_failed", error);
    }
  }

  const { error } = await searchParams;

  return (
    <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-[#fff7f8] px-5 py-24 font-(family-name:--font-geist-sans) text-[#11121b]">
      <header className="absolute inset-x-[4%] top-0 mx-auto flex h-[76px] max-w-[1200px] items-center">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#f3bfd0] bg-white px-4 text-sm font-semibold text-[#9c2950] shadow-sm transition-colors hover:bg-[#fff0f5] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b8446b]"
        >
          <ArrowLeft size={17} aria-hidden />
          Back to home
        </Link>
      </header>
      <div
        aria-hidden
        className="absolute -z-10 size-[min(720px,115vw)] bg-[radial-gradient(circle,#ed9eb5_1px,transparent_1.2px)] bg-size-[18px_18px] mask-radial-from-40% mask-radial-to-72%"
      />
      <section className="relative w-full max-w-[456px] rounded-[28px] border border-[#f3bfd0] bg-white px-[clamp(22px,6vw,48px)] pt-9 pb-12 text-center shadow-[0_20px_65px_-22px_#b8446b42] before:absolute before:inset-0 before:-z-10 before:-rotate-4 before:rounded-[28px] before:border before:border-[#f5ccd7] before:bg-[#ffe6ed]">
        <svg
          aria-hidden="true"
          viewBox="0 0 220 138"
          fill="none"
          stroke="#ae365d"
          strokeWidth="2.3"
          strokeLinejoin="round"
          strokeLinecap="round"
          className="mx-auto mb-5 w-[190px] max-w-full"
        >
          <ellipse
            cx="110"
            cy="124"
            rx="54"
            ry="5"
            fill="#fff0f4"
            stroke="none"
          />
          <g transform="rotate(-7 110 70)">
            <path fill="#e881a1" d="M54 53 105 15q5-4 10 0l51 38v55H54Z" />
            <rect x="66" y="30" width="88" height="76" rx="5" fill="#fffaf4" />
            <path
              fill="#d84a72"
              d="M110 69c-5-4-17-12-17-20 0-10 13-12 17-3 5-9 17-7 17 3 0 8-12 16-17 20Z"
            />
            <path
              fill="#ffc8d8"
              d="m54 53 56 37 56-37v55q0 6-6 6H60q-6 0-6-6Z"
            />
            <path
              fill="#ffe0e9"
              d="m55 112 49-34q6-4 12 0l49 34q-1 2-5 2H60q-4 0-5-2Z"
            />
          </g>
          <path d="m33 49-9-6m16-2-4-11m141 56 10 4m-15 5 6 9" />
          <path
            fill="#ffdae5"
            d="M180 10q1 13 12 14-11 2-12 14-2-12-12-14 10-1 12-14ZM31 87q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Z"
          />
        </svg>
        <h1 className="text-[clamp(27px,7.5vw,40px)] leading-tight font-[550] tracking-[-.045em]">
          Sign in to{" "}
          <em className="ml-[.12em] font-(family-name:--font-playfair-display) text-[1.1em] font-semibold text-[#b8446b]">
            Affinote
          </em>
        </h1>
        {error && (
          <p role="alert" className="mt-4 text-sm text-[#981638]">
            {error === "unavailable"
              ? "Google sign-in is temporarily unavailable. Try again in a moment."
              : "Sign-in didn’t finish. Please try again."}
          </p>
        )}
        <form action="/api/auth/google" method="get" className="mt-8">
          <button
            type="submit"
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-[#747775] bg-white px-3 text-[15px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f8fafd] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#b8446b]"
          >
            <FcGoogle size={21} aria-hidden />
            Continue with Google
          </button>
        </form>

        <p className="mt-4 text-xs leading-5 text-neutral-900/50">
          By continuing, you agree to our{" "}
          <Link
            href="/terms"
            className="font-semibold text-[#9c2950] underline underline-offset-2 hover:text-[#b8446b]"
          >
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="font-semibold text-[#9c2950] underline underline-offset-2 hover:text-[#b8446b]"
          >
            Privacy Policy
          </Link>
          .
        </p>

        <p className="pt-4 text-sm font-normal text-neutral-900/50">
          Keep your templates secure and accessible, so they’re always easy to find.
        </p>
      </section>
    </main>
  );
}
