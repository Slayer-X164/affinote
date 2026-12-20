"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";

const storageKey = "affinote:paid-users";
const maxAge = 5 * 60 * 1000;
const formatter = new Intl.NumberFormat("en-IN");
type Total = { count: number; savedAt: number };
let lastTotal: Total | undefined;
let pending: Promise<Total> | undefined;

function readTotal() {
  if (lastTotal) return lastTotal;
  try {
    const value = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
    if (
      Number.isSafeInteger(value?.count) &&
      value.count >= 0 &&
      Number.isFinite(value.savedAt) &&
      value.savedAt <= Date.now()
    ) {
      lastTotal = value;
    }
  } catch {
    // Storage may be disabled in an embedded browser.
  }
  return lastTotal;
}

async function fetchTotal(): Promise<Total> {
  const response = await fetch("/api/paid-users");
  if (!response.ok) throw new Error("Count unavailable");
  const { count } = await response.json();
  if (!Number.isSafeInteger(count) || count < 0)
    throw new Error("Invalid count");
  lastTotal = { count, savedAt: Date.now() };
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(lastTotal));
  } catch {
    // The in-memory value still survives client navigation.
  }
  return lastTotal;
}

export default function PaidCustomer() {
  const [total, setTotal] = useState<number>();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let disposed = false;
    let frame = 0;
    const saved = readTotal();
    const fresh = saved && Date.now() - saved.savedAt < maxAge;
    const request = fresh
      ? Promise.resolve(saved)
      : (pending ??= fetchTotal().finally(() => {
          pending = undefined;
        }));

    request
      .catch(() => saved)
      .then((result) => {
        if (disposed || !result) return;
        const { count } = result;
        setTotal(count);
        if (
          saved ||
          !count ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          setDisplay(count);
          return;
        }
        const start = performance.now();
        function tick(now: number) {
          const t = Math.min(1, Math.max(0, (now - start) / 1100));
          setDisplay(Math.round(count * (1 - (1 - t) ** 3)));
          if (t < 1) frame = requestAnimationFrame(tick);
        }
        frame = requestAnimationFrame(tick);
      });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="mx-auto flex min-h-[38px] w-fit items-center justify-center gap-2.5 rounded-full border border-[#f3bfd0] bg-white px-[18px] py-[5px] font-[450] tracking-[-.02em] text-[#981638] shadow-[inset_0_0_0_2px_#fff6f7] max-[701px]:min-h-8 max-[701px]:gap-[7px] max-[701px]:px-3 max-[701px]:py-1 max-[701px]:text-[13px] max-[701px]:[&>svg]:w-4">
      <Users size={20} aria-hidden />
      <span>
        {total !== undefined && (
          <>
            <span className="inline-grid text-right tabular-nums">
              <span className="col-start-1 row-start-1 opacity-0">
                {formatter.format(total)}
              </span>
              <span aria-hidden className="col-start-1 row-start-1">
                {formatter.format(display)}
              </span>
            </span>{" "}
          </>
        )}
        Happy Paid Customers
      </span>
    </div>
  );
}
