import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FcGoogle } from "react-icons/fc";
import { signInDestination } from "@/lib/auth/return-path";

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
    let user;
    try {
      const { getSessionUser } = await import("@/lib/auth/session");
      user = await getSessionUser(token);
    } catch (error) {
      // Keep the sign-in page available if a stale session or a temporary
      // database outage prevents the existing session from being checked.
      console.error("login_session_check_failed", error);
    }
    if (user) redirect(signInDestination(user.role));
  }

  const { error } = await searchParams;

  return (
    <>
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
    </>
  );
}
