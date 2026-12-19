"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

// The user agent stays constant for the lifetime of the document.
const subscribe = () => () => {};
const getUserAgent = () => navigator.userAgent || navigator.vendor;

export default function InAppBrowserWarning() {
  const pathname = usePathname();
  const ua = useSyncExternalStore(subscribe, getUserAgent, () => "");
  const isInstagram = /Instagram/i.test(ua);
  const isFacebook = /FBAN|FBAV/.test(ua);

  if (!isInstagram && !isFacebook) return null;
  if (isInstagram && (pathname === "/" || pathname.startsWith("/v/"))) {
    return null;
  }

  const openInBrowser = () => {
    const url = window.location.href;

    // Android → open Chrome
    if (/Android/i.test(navigator.userAgent)) {
      window.location.href = `intent://${url.replace(
        /^https?:\/\//,
        ""
      )}#Intent;scheme=https;package=com.android.chrome;end`;
      return;
    }

    // iPhone → open Safari
    window.location.href = url;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 h-[70vh] bg-black text-white p-4 text-center">
      <p className="text-sm mb-3 pt-6">
        Please open in Chrome or other browser for full experience.
      </p>
      <p className="text-xs mt-2 text-neutral-400 text-center"> Instagram opens links inside its own browser which can prevent
  your purchased page from saving correctly and some animations may not load.

  To make sure everything works perfectly and your link is stays forever,
  please open this page in Chrome or Safari.</p>

      <button
        onClick={openInBrowser}
        className="bg-blue-500 px-4 py-2 rounded-full mt-4 font-semibold"
      >
        Open in Browser
      </button>
      <p className="text-xs text-center mt-4">
  — Affinote 💙
</p>
    </div>
  );
}
