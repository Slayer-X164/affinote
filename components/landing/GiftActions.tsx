"use client";

import { Eye, Heart } from "lucide-react";
import GiftDialog, { dialogAction } from "./GiftDialog";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import type { Gift } from "@/data/landing";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("favorites", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("favorites", listener);
  };
}

const key = "affinote:favorites";
let fallback: string | undefined;

function readFavorites() {
  if (fallback !== undefined) return fallback;
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function useFavorites() {
  return useSyncExternalStore(subscribe, readFavorites, () => "")
    .split(",")
    .filter(Boolean);
}

export function Favorite({ gift }: { gift: Gift }) {
  const saved = useFavorites();
  const selected = saved.includes(gift.id);
  function toggle() {
    const next = (
      selected ? saved.filter((id) => id !== gift.id) : [...saved, gift.id]
    ).join(",");
    try {
      localStorage.setItem(key, next);
      fallback = undefined;
    } catch {
      fallback = next;
    }
    window.dispatchEvent(new Event("favorites"));
  }
  return (
    <button
      className="absolute top-2 right-1.5 flex size-11 items-center justify-center rounded-full border border-[#ffcdc3]
        bg-[#f9e5df] text-[#ff8282] shadow-[0_2px_5px_#bb6a6415]"
      aria-label={`Favorite ${gift.title}`}
      aria-pressed={selected}
      onClick={toggle}
    >
      <Heart aria-hidden fill={selected ? "currentColor" : "none"} />
    </button>
  );
}

const previews = {
  "apology-for-bf-gf": dynamic(
    () => import("@/components/templates/ApologyForBf"),
    { ssr: false },
  ),
  "flower-surprise": dynamic(
    () => import("@/components/templates/CuteSurprise"),
    { ssr: false },
  ),
  "five-reasons": dynamic(() => import("@/components/templates/FiveReasons"), {
    ssr: false,
  }),
};

export function Preview({
  gift,
  className,
}: {
  gift: Gift;
  className: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const Template = Object.hasOwn(previews, gift.id)
    ? previews[gift.id as keyof typeof previews]
    : null;
  if (!Template)
    return (
      <Link className={className} href={`/edit/${gift.id}`} prefetch={false}>
        Preview
      </Link>
    );
  return (
    <>
      <button
        className={className}
        onClick={() => {
          setOpen(true);
          ref.current?.showModal();
        }}
      >
        <Eye size={21} aria-hidden />
        Preview
      </button>
      <GiftDialog
        ref={ref}
        title={gift.title}
        onClose={() => setOpen(false)}
        action={
          <Link
            className={`${dialogAction} max-[561px]:px-3`}
            href={`/edit/${gift.id}`}
            prefetch={false}
          >
            Customize · ₹{gift.price}
          </Link>
        }
      >
        {open && (
          <div className="relative isolate text-start [contain:paint]">
            <Template />
          </div>
        )}
      </GiftDialog>
    </>
  );
}
