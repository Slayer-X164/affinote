"use client";
import { useEffect } from "react";

const key = "affinote:visit";
const today = () => new Date(Date.now() + 19800000).toISOString().slice(0, 10);

export function currentVisit() {
  try {
    if (navigator.doNotTrack === "1") return;
    const [date, visit] = sessionStorage.getItem(key)?.split("|") ?? [];
    if (date === today()) return visit;
  } catch {
    // Analytics are optional, including during checkout.
  }
}

export default function StoreVisit({ template = "" }: { template?: string }) {
  useEffect(() => {
    try {
      if (navigator.doNotTrack === "1") return;
      const day = today();
      let [date, visit, source] = sessionStorage.getItem(key)?.split("|") ?? [];
      if (date !== day) {
        date = day;
        visit = crypto.randomUUID();
        const host = document.referrer
          ? new URL(document.referrer).hostname
          : "";
        source =
          !host || host === location.hostname
            ? "Direct"
            : /(^|\.)instagram\.com$/.test(host)
              ? "Instagram"
              : /(^|\.)google\./.test(host)
                ? "Google"
                : "Other";
        sessionStorage.setItem(key, [date, visit, source].join("|"));
      }
      const flag = visit + ":" + template;
      if (sessionStorage.getItem(flag)) return;
      sessionStorage.setItem(flag, "1");
      void fetch("/api/store-visit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ visit, source, template }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* Storage is optional. */
    }
  }, [template]);
  return null;
}
