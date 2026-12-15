"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import GiftDialog, { dialogAction } from "./GiftDialog";
import type { Gift } from "@/data/landing";
import { getVisitorId } from "@/lib/visitor";
import { useFavorites } from "./GiftActions";

interface Purchase {
  id: string;
  template_id: string;
}

function MyLinks() {
  const [purchases, setPurchases] = useState<Purchase[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const id = getVisitorId();
        if (!id) throw new Error();
        const response = await fetch(
          `/api/history?visitor_id=${encodeURIComponent(id)}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error();
        setPurchases(await response.json());
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    load();
    return () => controller.abort();
  }, []);
  if (error)
    return (
      <p role="alert">
        Couldn’t load your links. Please reopen My Links to try again.
      </p>
    );
  if (!purchases) return <p role="status">Loading links…</p>;
  return purchases.length ? (
    <ul>
      {purchases.map((item) => (
        <li key={item.id} className="wrap-anywhere p-2.5">
          <a className="underline" href={`/v/${item.id}`}>
            {item.template_id.replaceAll("-", " ")} · {item.id}
          </a>
        </li>
      ))}
    </ul>
  ) : (
    <p>No purchased links found in this browser.</p>
  );
}

export default function Catalogue({ gifts }: { gifts: Gift[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [category, setCategory] = useState("All Gifts");
  const [open, setOpen] = useState(false);
  const favorites = useFavorites();
  const categories = [
    "All Gifts",
    ...new Set(gifts.flatMap((gift) => gift.categories)),
    "Favorites",
    "My Links",
  ];
  const results = gifts.filter(
    (gift) =>
      category === "All Gifts" ||
      (category === "Favorites"
        ? favorites.includes(gift.id)
        : gift.categories.includes(category)),
  );

  useEffect(() => {
    function sync() {
      if (location.hash === "#explore") {
        setOpen(true);
        dialog.current?.showModal();
      } else dialog.current?.close();
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  return (
    <GiftDialog
      ref={dialog}
      title="All Gifts"
      onClose={() => {
        setOpen(false);
        setCategory("All Gifts");
        if (location.hash === "#explore")
          history.replaceState(
            history.state,
            "",
            location.pathname + location.search,
          );
      }}
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((label) => (
          <button
            key={label}
            className="rounded-xl bg-[#f2f2f2] px-4 py-3 text-center font-semibold capitalize aria-pressed:bg-[#ffc64b] max-[561px]:px-3"
            aria-pressed={category === label}
            onClick={() => setCategory(label)}
          >
            {label}
          </button>
        ))}
      </div>
      {open &&
        (category === "My Links" ? (
          <MyLinks />
        ) : results.length ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(270px,100%),1fr))] gap-[18px]">
            {results.map((gift) => (
              <Link
                className="flex flex-col gap-3 rounded-[18px] border border-[#ddd] p-3"
                key={gift.id}
                href={`/edit/${gift.id}`}
                prefetch={false}
              >
                <Image
                  className="aspect-[1.6] w-full rounded-xl object-cover"
                  unoptimized
                  alt=""
                  src={gift.image}
                  width={360}
                  height={220}
                />
                <strong className="text-[20px]">{gift.title}</strong>
                <p className="flex-1 text-[#555]">{gift.description}</p>
                <span className={dialogAction}>
                  Customize Gift · ₹{gift.price}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p>Use the heart on a featured gift to save it here.</p>
        ))}
    </GiftDialog>
  );
}
