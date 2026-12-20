"use client";

import { ChevronDown, Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { GiftRecord } from "../records";

const dots = {
  Live: "bg-green-600",
  Pending: "bg-amber-500",
};

type Item = {
  id: string;
  title: string;
  content: ReactNode;
} & (
  | Pick<GiftRecord, "date" | "status">
  | {
      category: string[];
      description: string;
      price: number;
    }
);

interface BrowserProps {
  kind: "gifts" | "drafts" | "templates";
  gridClassName?: string;
  items: Item[];
  children?: ReactNode;
}

const field =
  "flex min-h-[max(42px,2.6em)] items-center gap-[.55em] rounded-[.75em] border border-(--edge) bg-(--div-bg)";

export default function CollectionBrowser({
  kind,
  items,
  children,
  gridClassName = "",
}: BrowserProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const explore = kind === "templates";
  const [sort, setSort] = useState(explore ? "featured" : "latest");
  const filters = explore
    ? [
        ...new Set(
          items.flatMap((item) => ("category" in item ? item.category : [])),
        ),
      ]
    : Object.keys(dots);
  const term = query.trim().toLowerCase();
  const results = items
    .filter((item) => {
      const tags = "category" in item ? item.category : [item.status];
      const description = "description" in item ? item.description : "";
      return (
        (filter === "All" || tags.includes(filter)) &&
        `${item.title} ${item.id} ${description} ${tags.join(" ")}`
          .toLowerCase()
          .includes(term)
      );
    })
    .sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if ("date" in a && "date" in b) {
        return sort === "oldest"
          ? a.date.localeCompare(b.date)
          : b.date.localeCompare(a.date);
      }
      if ("price" in a && "price" in b && sort !== "featured") {
        return sort === "lowest" ? a.price - b.price : b.price - a.price;
      }
      return 0;
    });

  const placeholder = explore
    ? "Search templates..."
    : `Search your ${kind}...`;

  if (!items.length) {
    return (
      <div className="rounded-2xl border border-(--edge) bg-white px-4 py-12 text-center">
        <p>You don’t have any {kind} yet.</p>
        <Link
          href="/dashboard/explore"
          className="mt-3 inline-block font-semibold text-(--accent) underline"
        >
          Explore Gifts
        </Link>
      </div>
    );
  }

  return (
    <div className="@container/list text-[clamp(14px,1.08vw,21px)]">
      <div
        className={`mb-[1.2em] grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[1.15em] border border-(--edge) bg-(--div-bg) p-[.9em]
        ${kind !== "drafts" ? "@min-[990px]/list:grid-cols-[minmax(0,1fr)_auto_auto]" : ""} @min-[990px]/list:gap-[1.15em] @max-[510px]/list:grid-cols-1`}
      >
        <label className={`${field} px-[.85em] focus-within:border-(--accent)`}>
          <Search aria-hidden size={21} className="size-[1.28em] shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={placeholder}
            placeholder={placeholder}
            className="min-w-0 flex-1 py-2 text-[max(16px,1em)] placeholder:text-neutral-500 focus-visible:outline-none!"
          />
        </label>
        {kind !== "drafts" && (
          <div
            role="group"
            aria-label={`Filter ${kind}`}
            className="col-span-full row-start-2 flex flex-wrap gap-2 @min-[990px]/list:col-span-1 @min-[990px]/list:row-auto @min-[990px]/list:border-l @min-[990px]/list:border-(--edge) @min-[990px]/list:pl-[1.15em] @min-[1080px]/list:gap-[.75em] @max-[510px]/list:gap-1.5 @max-[340px]/list:gap-1"
          >
            {["All", ...filters].map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={filter === label}
                onClick={() => setFilter(label)}
                className={`${field} group capitalize min-w-[3.6em] @max-[510px]/list:px-1 @max-[340px]/list:min-w-0 @max-[340px]/list:px-[3px] @max-[340px]/list:gap-1 @max-[340px]/list:text-xs cursor-pointer justify-center px-[.92em] text-[.94em] font-medium hover:bg-[#fdf0f5] aria-pressed:border-transparent aria-pressed:bg-[#b84e6c] aria-pressed:text-white @max-[510px]/list:flex-auto`}
              >
                {!explore && label in dots && (
                  <span
                    className={`size-2 rounded-full group-aria-pressed:bg-white ${dots[label as keyof typeof dots]}`}
                  />
                )}{" "}
                {label}
              </button>
            ))}
          </div>
        )}
        <label
          className={`${field} relative gap-1 px-3 text-[.93em] font-medium`}
        >
          Sort:
          <select
            aria-label={`Sort ${kind}`}
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="flex-1 cursor-pointer appearance-none bg-transparent py-2 pr-6"
          >
            {explore ? (
              <>
                <option value="featured">Featured</option>
                <option value="lowest">Price low to high</option>
                <option value="highest">Price high to low</option>
              </>
            ) : (
              <>
                <option value="latest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </>
            )}
            <option value="title">Name A–Z</option>
          </select>
          <ChevronDown
            aria-hidden
            size={17}
            className="pointer-events-none absolute right-3"
          />
        </label>
      </div>
      <ul
        className={
          explore
            ? `${gridClassName} grid grid-cols-2 gap-3 xl:grid-cols-3 sm:gap-[1.18em] [&_dialog]:overscroll-contain`
            : "grid gap-[1.2em] @min-[640px]/list:grid-cols-2 @min-[1010px]/list:grid-cols-3"
        }
      >
        {results.map((item) => (
          <li
            key={item.id}
            className={
              explore
                ? "@container mx-auto w-full min-w-0 max-sm:max-w-[284px]"
                : "min-w-0"
            }
          >
            {item.content}
          </li>
        ))}
        {!results.length && (
          <li className="col-span-full rounded-2xl border border-(--edge) bg-(--div-bg) p-8 text-center">
            <p role="status">No matching {kind}.</p>
            <button
              type="button"
              className="mt-3 cursor-pointer font-semibold text-(--accent) underline"
              onClick={() => {
                setQuery("");
                setFilter("All");
              }}
            >
              Clear filters
            </button>
          </li>
        )}
        {!term && filter === "All" && children && <li>{children}</li>}
      </ul>
    </div>
  );
}
