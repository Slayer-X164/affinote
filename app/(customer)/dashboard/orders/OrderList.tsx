"use client";

import {
  ArrowDownUp,
  Box,
  ChevronDown,
  ChevronRight,
  FileText,
  Funnel,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Skeleton from "@/components/ui/Skeleton";
import { StatusBadge } from "../_components/StatusBadge";
import type { Order, OrderHistory } from "../records";
import InvoiceDialog from "./InvoiceDialog";
import { formatAmount, invoiceAmount, type PaymentDetails } from "./invoice";

const field =
  "relative flex min-h-[max(42px,2.9em)] min-w-0 items-center gap-2 rounded-full border border-(--edge) bg-white px-[.92em] text-[#33272c] @max-[335px]/orders:px-[.72em] focus-within:border-[#bc3765] hover:border-[#e7baca] [&_svg]:size-[1.16em] [&_svg]:shrink-0";
const select =
  "absolute inset-0 w-full cursor-pointer appearance-none truncate rounded-full pr-[2.2em] pl-[2.8em] text-[.92em] font-semibold @max-[335px]/orders:text-xs";

export default function OrderList({ orders, buyer, asOf }: OrderHistory) {
  const [query, setQuery] = useState("");
  const [days, setDays] = useState(0);
  const [sort, setSort] = useState("newest");
  const [selected, setSelected] = useState<Order | null>(null);
  const [payments, setPayments] = useState<Record<string, PaymentDetails>>({});

  const loadPayment = useCallback(async (id: string) => {
    setPayments((prev) => ({ ...prev, [id]: "loading" }));
    let result: PaymentDetails;
    try {
      const response = await fetch(`/api/orders/payment?instance=${id}`, {
        cache: "no-store",
      });
      result = response.ok
        ? await response.json()
        : response.status === 409
          ? "conflict"
          : "error";
    } catch {
      result = "error";
    }
    setPayments((prev) => ({ ...prev, [id]: result }));
  }, []);

  if (!orders.length) {
    return (
      <div className="rounded-2xl border border-(--edge) bg-white px-4 py-12 text-center">
        <p>You haven’t made any purchases yet.</p>
        <Link
          href="/dashboard/explore"
          className="mt-3 inline-block font-semibold text-(--accent) underline"
        >
          Explore Gifts
        </Link>
      </div>
    );
  }

  const term = query.trim().toLowerCase();
  const results = orders.filter(
    (order) =>
      (!days || Date.parse(order.date) >= asOf - days * 86_400_000) &&
      `${order.title} Ref: ${order.reference} ${order.paymentId} ${order.displayDate}`
        .toLowerCase()
        .includes(term),
  );
  if (sort === "oldest") results.reverse();
  if (sort === "title") results.sort((a, b) => a.title.localeCompare(b.title));

  return (
    <div className="@container/orders text-[clamp(14px,2vw,17px)] lg:text-[clamp(15px,1.12vw,21px)]">
      <div className="mb-[1.65em] grid grid-cols-2 gap-2 @min-[610px]/orders:grid-cols-[minmax(0,1fr)_11.1em_11.1em] @min-[610px]/orders:gap-[1em] @min-[610px]/orders:text-[min(1em,1.96cqi)]">
        <label
          className={`${field} col-span-full @min-[610px]/orders:col-span-1`}
        >
          <Search aria-hidden />
          <input
            type="search"
            aria-label="Search orders"
            placeholder="Search orders (e.g. Flower Surprise)..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 py-2 text-[max(16px,1em)] text-ellipsis placeholder:text-[.9em] placeholder:text-[#766971] focus-visible:outline-none!"
          />
        </label>
        <label className={`${field} justify-between`}>
          <Funnel aria-hidden />
          <select
            aria-label="Filter orders by date"
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
            className={select}
          >
            <option value={0}>All Orders</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
            <option value={365}>Last 365 Days</option>
          </select>
          <ChevronDown aria-hidden />
        </label>
        <label className={`${field} justify-between`}>
          <ArrowDownUp aria-hidden />
          <select
            aria-label="Sort orders"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className={select}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Name A–Z</option>
          </select>
          <ChevronDown aria-hidden />
        </label>
      </div>
      <ul className="grid gap-[.55em]">
        {results.map((order) => (
          <OrderRow
            key={order.id}
            order={order}
            payment={payments[order.id]}
            loadPayment={loadPayment}
            onView={() => {
              setSelected(order);
              if (!payments[order.id] || payments[order.id] === "error")
                void loadPayment(order.id);
            }}
          />
        ))}
      </ul>
      {!results.length && (
        <div className="rounded-2xl border border-(--edge) bg-white px-4 py-10 text-center">
          <p role="status">No matching orders.</p>
          <button
            type="button"
            className="mt-3 cursor-pointer font-semibold text-(--accent) underline"
            onClick={() => {
              setQuery("");
              setDays(0);
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      {selected && (
        <InvoiceDialog
          order={selected}
          buyer={buyer}
          payment={payments[selected.id]}
          retry={() => void loadPayment(selected.id)}
          close={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function OrderRow({
  order,
  payment,
  loadPayment,
  onView,
}: {
  order: Order;
  payment?: PaymentDetails;
  loadPayment: (id: string) => Promise<void>;
  onView: () => void;
}) {
  const row = useRef<HTMLLIElement>(null);
  // Only visible legacy orders need a lookup before the invoice is opened.
  useEffect(() => {
    if (!row.current || order.amount !== null || payment) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        void loadPayment(order.id);
      }
    });
    observer.observe(row.current);
    return () => observer.disconnect();
  }, [loadPayment, order, payment]);

  const amount = invoiceAmount(order.amount, payment);
  return (
    <li
      ref={row}
      className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-[.8em] gap-y-3 rounded-[1.15em] border border-(--edge) bg-white p-[.85em] transition-colors hover:border-[#f05283] hover:bg-[#ffedf3] focus-within:border-[#f05283] focus-within:bg-[#ffedf3] @min-[650px]/orders:grid-cols-[auto_minmax(0,1fr)_auto_auto] @min-[650px]/orders:py-[.55em] @min-[650px]/orders:text-[min(1.95cqi,1em)] @min-[650px]/orders:gap-x-[.68em]"
    >
      <span className="grid size-[3.2em] place-items-center rounded-[1.3em] bg-[#ffeddf] text-[#bb4b00]">
        <Box aria-hidden className="size-[1.82em]" strokeWidth={1.65} />
      </span>
      <div className="min-w-0 wrap-anywhere">
        <h2 className="text-[1.08em] font-bold tracking-[-.02em] group-hover:text-[#730a22]">
          <Link href={order.href} prefetch={false} className="hover:underline">
            {order.title}
          </Link>
        </h2>
        <p className="mt-[.22em] flex flex-wrap items-center gap-x-[.48em] text-[max(11.5px,.88em)] text-[#493d43]">
          <span>Ref: {order.reference}</span>
          <span
            aria-hidden
            className="hidden size-[.28em] rounded-full bg-current @min-[650px]/orders:inline-block"
          />
          <time dateTime={order.date || undefined}>
            {order.displayDate}
            {order.displayTime && ` at ${order.displayTime}`}
          </time>
        </p>
      </div>
      <div className="col-span-full flex items-center @min-[650px]/orders:col-span-1">
        <StatusBadge status="Paid" />
        <span className="min-w-[5.2em] px-[.6em] text-center text-[1.15em] font-bold tabular-nums">
          {amount !== null ? (
            formatAmount(amount)
          ) : payment === "error" || payment === "conflict" ? (
            <span aria-label="Amount unavailable">—</span>
          ) : (
            <Skeleton className="mx-auto h-4 w-8 rounded" />
          )}
        </span>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={onView}
          className="ml-auto inline-flex min-h-[max(38px,2.75em)] cursor-pointer items-center justify-center gap-[.52em] rounded-[.84em] border border-[#e6dade] bg-white px-[.95em] text-[.91em] font-semibold whitespace-nowrap shadow-[0_2px_5px_#35061106] group-hover:border-[#edb5c8] hover:bg-[#fff8fb]"
        >
          <FileText aria-hidden className="size-[1.27em]" /> View Invoice
        </button>
      </div>
      <Link
        href={order.href}
        prefetch={false}
        aria-label={`Open gift: ${order.title}`}
        className="col-start-3 row-start-1 grid size-[max(32px,2.1em)] place-items-center rounded-full border border-[#f1e8eb] bg-white shadow-[0_2px_6px_#3a101008] hover:border-[#da91a9] @min-[650px]/orders:col-start-4"
      >
        <ChevronRight aria-hidden className="size-[1.2em]" />
      </Link>
    </li>
  );
}
