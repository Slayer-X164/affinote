"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";

export default function SignOut({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<"idle" | "pending" | "error">("idle");

  async function logout() {
    setState("pending");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error();
      window.location.replace("/");
    } catch {
      setState("error");
    }
  }

  return (
    <div className={compact ? "" : "py-[1em]"}>
      <button
        onClick={logout}
        disabled={state === "pending"}
        className={`flex min-h-10 cursor-pointer items-center gap-[.8em] font-semibold text-(--accent) ${compact ? "w-full rounded-xl px-3 hover:bg-rose-50 [&_svg]:size-[18px]" : "hover:underline"}`}
      >
        <LogOut aria-hidden />{" "}
        {state === "pending" ? "Signing out…" : "Sign out"}
      </button>
      {state === "error" && (
        <p role="alert">Couldn’t sign out. Please try again.</p>
      )}
    </div>
  );
}
