"use client";

import { Calendar, ChevronDown, Clock, ImageIcon, Pencil, Search } from "lucide-react";
import { useState, type ReactNode } from "react";

const filters = {
  gifts: ["Live", "Draft", "Scheduled"],
  drafts: ["Recently edited", "Need photos", "Ready to publish"],
  orders: ["Paid", "Delivered", "Pending"],
};
const icons = {
  "Recently edited": Clock,
  "Need photos": ImageIcon,
  "Ready to publish": Pencil,
  Scheduled: Calendar,
};
const dots = {
  Live: "bg-green-600", Draft: "bg-gray-400", Paid: "bg-green-600",
  Delivered: "bg-purple-500", Pending: "bg-amber-500",
};

type Item = {
  id: string;
  title: string;
  date: string;
  tags: string[];
  content: ReactNode;
};

interface BrowserProps {
  kind: keyof typeof filters;
  items: Item[];
  children?: ReactNode;
}

function FilterIcon({ name }: { name: string }) {
  if (name in icons) {
    const Icon = icons[name as keyof typeof icons];
    return <Icon aria-hidden size={18} />;
  }
  if (name in dots) {
    return <span className={`size-2 rounded-full group-aria-pressed:bg-white ${dots[name as keyof typeof dots]}`} />;
  }
}

const field = "flex min-h-10 items-center gap-2 rounded-xl border border-(--edge) bg-(--div-bg)";

export default function CollectionBrowser({ kind, items, children }: BrowserProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("latest");
  const term = query.trim().toLowerCase();
  const results = items.filter(item =>
    (filter === "All" || item.tags.includes(filter)) &&
    `${item.title} ${item.id}`.toLowerCase().includes(term)
  ).sort((a, b) => {
    if (sort === "title") return a.title.localeCompare(b.title);
    if (sort === "oldest") return a.date.localeCompare(b.date);
    return b.date.localeCompare(a.date);
  });

  const isOrders = kind === "orders";
  const placeholder = isOrders ? "Search orders by name or order ID..." : `Search your ${kind}...`;

  return (
    <div className="@container/list text-[clamp(14px,1.08vw,17px)]">
      <div className="mb-5 grid grid-cols-[1fr_auto] items-center gap-3 rounded-[1.15em] border border-(--edge) bg-(--div-bg) p-[.9em]
        @min-[990px]/list:grid-cols-[1fr_auto_auto] @min-[990px]/list:gap-[1.15em] @max-[510px]/list:grid-cols-1">
        <label className={`${field} px-3 focus-within:border-(--accent)`}>
          <Search aria-hidden size={21} className="shrink-0"/>
          <input
            type="search" value={query} onChange={event => setQuery(event.target.value)}
            aria-label={placeholder} placeholder={placeholder}
            className="min-w-0 flex-1 py-2 text-base placeholder:text-neutral-500 focus-visible:outline-none!"
          />
        </label>
        <div role="group" aria-label={`Filter ${kind}`}
          className="col-span-full row-start-2 flex flex-wrap gap-2 @min-[990px]/list:col-span-1 @min-[990px]/list:row-auto @min-[990px]/list:border-l @min-[990px]/list:border-(--edge) @min-[990px]/list:pl-[1.15em] @min-[1080px]/list:gap-3">
          {["All", ...filters[kind]].map(label => (
            <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)}
              className={`${field} group min-w-14 cursor-pointer justify-center px-[.92em] text-[.94em] font-medium hover:bg-[#fdf0f5] aria-pressed:border-transparent aria-pressed:bg-[#b84e6c] aria-pressed:text-white @max-[510px]/list:flex-auto`}>
              <FilterIcon name={label} /> {label}
            </button>
          ))}
        </div>
        <label className={`${field} relative gap-1 px-3 text-[.93em] font-medium`}>
          Sort:
          <select aria-label={`Sort ${kind}`} value={sort} onChange={event=>setSort(event.target.value)}
            className="flex-1 cursor-pointer appearance-none bg-transparent py-2 pr-6">
            <option value="latest">{kind === "drafts" ? "Recently edited" : "Newest first"}</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Name A–Z</option>
          </select>
          <ChevronDown aria-hidden size={17} className="pointer-events-none absolute right-3" />
        </label>
      </div>
      <div className={isOrders ? "grid items-start gap-5 @min-[975px]/list:grid-cols-[minmax(0,2.62fr)_minmax(252px,1fr)]" : ""}>
        <div className={isOrders
          ? "grid min-w-0 gap-3 rounded-[1.2em] border border-(--edge) bg-(--div-bg) p-2.5 @min-[700px]/list:py-4"
          : "grid gap-5 @min-[640px]/list:grid-cols-2 @min-[1010px]/list:grid-cols-3"}>
          {results.map(item => <div key={item.id} className="min-w-0">{item.content}</div>)}
          {!results.length && (
            <div role="status" className="col-span-full rounded-2xl border border-(--edge) bg-(--div-bg) p-8 text-center">
              <p>No matching {kind}.</p>
              <button type="button" className="mt-3 cursor-pointer font-semibold text-(--accent) underline"
                onClick={()=>{setQuery("");setFilter("All")}}>Clear filters</button>
            </div>
          )}
          {!isOrders && !term && filter === "All" && children}
        </div>
        {isOrders && children}
      </div>
      <p className="mt-5 text-center text-sm text-(--muted)">Sample {kind} for preview.</p>
    </div>
  );
}
