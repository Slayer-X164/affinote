"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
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
        <li key={item.id}>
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
    <dialog
      ref={dialog}
      className="gift-catalogue"
      aria-label="All Gifts"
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
      <div className="dialog-bar">
        <h2>All Gifts</h2>
        <button
          aria-label="Close catalogue"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </div>
      <div className="filters">
        {categories.map((label) => (
          <button
            key={label}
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
          <div className="catalogue-grid">
            {results.map((gift) => (
              <Link key={gift.id} href={`/edit/${gift.id}`} prefetch={false}>
                <Image
                  unoptimized
                  alt=""
                  src={gift.image}
                  width={360}
                  height={220}
                />
                <strong>{gift.title}</strong>
                <p>{gift.description}</p>
                <span>Customize Gift · ₹{gift.price}</span>
              </Link>
            ))}
          </div>
        ) : (
          <p>Use the heart on a featured gift to save it here.</p>
        ))}
    </dialog>
  );
}
