"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type User = { name: string | null; email: string };

export default function AccountButton() {
  const [user, setUser] = useState<User | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function loadUser() {
      try {
        const res = await fetch("/api/auth/session", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error();
        setUser((await res.json()).user);
        setError("");
      } catch {
        if (!controller.signal.aborted)
          setError("Couldn’t check your sign-in. Refresh to retry.");
      }
    }

    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) loadUser();
    }

    loadUser();
    window.addEventListener("pageshow", onPageShow);
    return () => {
      controller.abort();
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  async function logout() {
    setPending(true);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error();
      setUser(null);
      setError("");
    } catch {
      setError("Couldn’t sign out. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const style =
    "cursor-pointer px-2 py-2 text-sm font-semibold text-[#9c2950] hover:underline max-[701px]:text-[13px]";

  return (
    <>
      {user ? (
        <>
          <Link href="/dashboard" prefetch={false} className={style}>
            Dashboard
          </Link>
          <Link
            href="/dashboard/gifts"
            prefetch={false}
            className={`${style} hidden sm:block`}
          >
            My Gifts
          </Link>
          <button
            className={`${style} hidden sm:block`}
            onClick={logout}
            disabled={pending}
            title={user.email}
          >
            {pending ? "Signing out…" : "Sign out"}
          </button>
        </>
      ) : (
        <Link href="/login" prefetch={false} className={style}>
          Sign in
        </Link>
      )}
      {error && (
        <p
          role="alert"
          className="absolute top-full right-0 rounded-xl border border-[#f5ccd7] bg-white p-3 text-sm text-[#981638]"
        >
          {error}
        </p>
      )}
    </>
  );
}
