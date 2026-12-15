"use client";

import { Eye, Heart, X } from "lucide-react";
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

export function Preview({ gift }: { gift: Gift }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const Template = Object.hasOwn(previews, gift.id)
    ? previews[gift.id as keyof typeof previews]
    : null;
  if (!Template)
    return (
      <Link href={`/edit/${gift.id}`} prefetch={false}>
        Preview
      </Link>
    );
  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
          ref.current?.showModal();
        }}
      >
        <Eye size={21} aria-hidden />
        Preview
      </button>
      <dialog
        ref={ref}
        className="gift-preview"
        aria-label={gift.title}
        onClose={() => setOpen(false)}
      >
        <div className="dialog-bar">
          <strong>{gift.title}</strong>
          <Link href={`/edit/${gift.id}`} prefetch={false}>
            Customize · ₹{gift.price}
          </Link>
          <button
            aria-label="Close preview"
            onClick={() => ref.current?.close()}
          >
            <X />
          </button>
        </div>
        {open && (
          <div className="preview-body">
            <Template />
          </div>
        )}
      </dialog>
    </>
  );
}
