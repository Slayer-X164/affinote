"use client";
import { useEffect, useState } from "react";
import { ChevronRight, Copy, Pause, Play, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import {
  currency,
  dayIST,
  type Page,
  type EventRow,
  type Customer,
  type Order,
  type Product,
} from "@/lib/admin/model";
import {
  Heading,
  Export,
  Tabs,
  SearchBox,
  Badge,
  Thumb,
  Pager,
  useData,
  api,
} from "./common";

type Row = Order | EventRow | Customer;
const names = { orders: "Orders", customers: "Customers", logs: "Logs" };
const subtitles = {
  orders: "Track payments and review gift orders.",
  customers: "View customer profiles and purchase history.",
  logs: "Review payments, delivery events and admin changes.",
};
function date(s: string, time = false) {
  return s
    ? new Date(s).toLocaleString("en-GB", {
        timeZone: "Asia/Kolkata",
        ...(time ? { timeStyle: "medium" } : { dateStyle: "medium" }),
      })
    : "—";
}
function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}
function product(items: Product[], id: string) {
  return items.find((t) => t.id === id);
}
function Profile({ user, items }: { user: Customer; items: Product[] }) {
  return (
    <aside className="panel profile">
      <div className="avatar-band">
        <span className="avatar">{initials(user.name)}</span>
      </div>
      <h2>{user.name}</h2>
      <p>
        {user.email}{" "}
        <button
          aria-label="Copy email"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(user.email);
              toast.success("Email copied");
            } catch {
              toast.error("Could not copy the email.");
            }
          }}
        >
          <Copy size={16} />
        </button>
      </p>
      <small>Customer since {date(user.joined)}</small>
      <div className="summary">
        <div>
          <strong>{user.orders}</strong>Paid orders
        </div>
        <div>
          <strong>{currency(user.spent, user.estimated)}</strong>Total spend
        </div>
      </div>
      <h3>Recent purchases</h3>
      {user.recent.map((r) => (
        <div className="line" key={r.id}>
          <Thumb item={product(items, r.template)} />
          <b>{product(items, r.template)?.title ?? r.template}</b>
          <strong>{currency(r.amount, r.estimated)}</strong>
        </div>
      ))}
      {!user.recent.length && <p>No paid orders yet.</p>}
      <Link className="accent" href={"/admin/orders?customer=" + user.id}>
        View all orders →
      </Link>
    </aside>
  );
}
export default function Records({
  kind,
  initial,
  customer,
  level,
}: {
  kind: keyof typeof names;
  initial: string;
  customer?: string;
  level: string;
}) {
  const logs = kind === "logs",
    customers = kind === "customers",
    limit = customers ? 6 : 7;
  const tabs = logs
    ? ["All events", "Payments", "Delivery", "Admin", "System"]
    : ["All orders", "Paid", "Pending", "Failed", "In review"];
  const [term, input] = useState(initial),
    [q, search] = useState(initial),
    [page, setPage] = useState(1),
    [filter, setFilter] = useState(""),
    [extra, setExtra] = useState(level),
    [period, setPeriod] = useState(logs && !initial && !level ? dayIST() : ""),
    [live, toggle] = useState(logs),
    [selected, select] = useState("");
  useEffect(() => {
    if (q === term) return;
    const id = setTimeout(() => {
      search(term);
      setPage(1);
      select("");
    }, 280);
    return () => clearTimeout(id);
  }, [q, term]);
  const query = new URLSearchParams({
    q,
    filter,
    [logs ? "level" : customers ? "sort" : "template"]: extra,
  });
  if (customer) query.set("customer", customer);
  if (period) query.set(logs ? "day" : "month", period);
  const path = kind + "?" + query;
  const { data, fallback } = useData<Page<Row>>(
    path + "&page=" + page + "&limit=" + limit,
    live && page === 1,
  );
  const items = data?.products ?? [];
  const current = data?.rows.find((r) => r.id === selected) ?? data?.rows[0];
  function update(set: (v: string) => void, value: string) {
    set(value);
    setPage(1);
    select("");
  }
  async function download() {
    const rows: Row[] = [];
    for (let i = 1; ; i++) {
      const part = await api<Page<Row>>(path + "&limit=500&page=" + i);
      rows.push(...part.rows);
      if (rows.length >= part.total || !part.rows.length) return rows;
    }
  }
  return (
    <>
      <Heading title={names[kind]} sub={subtitles[kind]}>
        <Export
          filename={kind}
          label={logs ? "Export logs" : "Export CSV"}
          get={download}
        />
      </Heading>
      {!customers && (
        <div className="tabs">
          <Tabs
            labels={tabs}
            active={filter || tabs[0]}
            onChange={(v) => update(setFilter, v === tabs[0] ? "" : v)}
          />
          {logs && (
            <button
              className="btn"
              onClick={() => {
                if (page !== 1) {
                  setPage(1);
                  toggle(true);
                } else toggle(!live);
              }}
            >
              {live && page === 1 ? (
                <>
                  <i className="dot" />
                  Live
                  <Pause />
                </>
              ) : (
                <>
                  Paused
                  <Play />
                </>
              )}
            </button>
          )}
        </div>
      )}
      <div className="tools">
        {customer && (
          <Link className="btn" href="/admin/orders">
            Clear customer filter ×
          </Link>
        )}
        <SearchBox
          value={term}
          set={input}
          hint={
            logs
              ? "Search by event or order ID…"
              : customers
                ? "Search name or email…"
                : "Search order ID or customer…"
          }
        />
        {customers && (
          <select
            aria-label="Customer type"
            value={filter}
            onChange={(e) => update(setFilter, e.target.value)}
          >
            <option value="">All customers</option>
            <option value="buyers">Paying customers</option>
            <option value="repeat">Repeat buyers</option>
          </select>
        )}
        <select
          aria-label={
            logs ? "Severity" : customers ? "Sort customers" : "Template"
          }
          value={extra}
          onChange={(e) => update(setExtra, e.target.value)}
        >
          {logs ? (
            <>
              <option value="">All levels</option>
              {["Success", "Info", "Warning", "Error"].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </>
          ) : customers ? (
            <>
              <option value="">Newest first</option>
              <option value="orders">Most orders</option>
              <option value="spent">Highest spend</option>
            </>
          ) : (
            <>
              <option value="">All templates</option>
              {items.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
              {!items.length && extra && <option value={extra}>{extra}</option>}
            </>
          )}
        </select>
        {!customers && (
          <input
            type={logs ? "date" : "month"}
            aria-label="Filter by date"
            value={period}
            onChange={(e) => update(setPeriod, e.target.value)}
          />
        )}
        {period && (
          <button className="btn" onClick={() => update(setPeriod, "")}>
            All dates
          </button>
        )}
      </div>
      {!data ? (
        fallback
      ) : (
        <div className={customers && current ? "split directory" : ""}>
          <div>
            <div className={"sheet " + kind}>
              <div className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      {(logs
                        ? [
                            "Time (IST)",
                            "Level",
                            "Source",
                            "Event",
                            "Reference",
                            "",
                          ]
                        : customers
                          ? ["Customer", "Orders", "Total spend", ""]
                          : [
                              "Order ID",
                              "Customer",
                              "Template",
                              "Date",
                              "Amount",
                              "Status",
                              "",
                            ]
                      ).map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  {data.rows.map((r) => {
                    const active = customers
                      ? current?.id === r.id
                      : selected === r.id;
                    const click = () =>
                      select(!customers && active ? "" : r.id);
                    const arrow = (
                      <td>
                        <button
                          className="arrow"
                          aria-expanded={active}
                          aria-label={
                            "View details for " + ("ref" in r ? r.ref : r.name)
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            click();
                          }}
                        >
                          <ChevronRight size={20} />
                        </button>
                      </td>
                    );
                    if ("joined" in r)
                      return (
                        <tbody key={r.id}>
                          <tr
                            className={active ? "selected" : ""}
                            onClick={click}
                          >
                            <td>
                              <div className="line">
                                <span className="avatar">
                                  {initials(r.name)}
                                </span>
                                <div>
                                  <b>{r.name}</b>
                                  <small>{r.email}</small>
                                </div>
                              </div>
                            </td>
                            <td>{r.orders}</td>
                            <td>{currency(r.spent, r.estimated)}</td>
                            {arrow}
                          </tr>
                        </tbody>
                      );
                    if ("message" in r)
                      return (
                        <tbody key={r.id}>
                          <tr
                            className={active ? "selected" : ""}
                            onClick={click}
                          >
                            <td className="font-mono">{date(r.date, true)}</td>
                            <td>
                              <Badge value={r.level} />
                            </td>
                            <td>{r.source}</td>
                            <td>{r.message}</td>
                            <td className="accent">
                              <span className="clip" title={r.ref}>
                                {r.ref}
                              </span>
                            </td>
                            {arrow}
                          </tr>
                          {active && (
                            <tr>
                              <td colSpan={6}>
                                <div className="details">
                                  <span>{date(r.date)}</span>
                                  <b>{r.ref}</b>
                                  <span>{r.detail}</span>
                                  {r.order_id && (
                                    <Link
                                      className="btn"
                                      href={
                                        "/admin/orders?q=" +
                                        encodeURIComponent(r.order_id)
                                      }
                                    >
                                      View order <ArrowUpRight />
                                    </Link>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      );
                    const t = product(items, r.template);
                    return (
                      <tbody key={r.id}>
                        <tr
                          className={active ? "selected" : ""}
                          onClick={click}
                        >
                          <td className="accent">
                            <span className="clip" title={r.ref}>
                              #{r.ref.slice(-10)}
                            </span>
                          </td>
                          <td>
                            <span className="clip">{r.name}</span>
                          </td>
                          <td>
                            <div className="line">
                              <Thumb item={t} />
                              {t?.title ?? r.template}
                            </div>
                          </td>
                          <td>{date(r.date)}</td>
                          <td>
                            <b>{currency(r.amount, r.estimated)}</b>
                          </td>
                          <td>
                            <Badge value={r.status} />
                          </td>
                          {arrow}
                        </tr>
                        {active && (
                          <tr>
                            <td colSpan={7}>
                              <div className="details">
                                <span>
                                  <small>Order</small>
                                  {r.ref}
                                </span>
                                <span>
                                  <small>Customer</small>
                                  {r.email || "Guest"}
                                </span>
                                <span>
                                  <small>Payment</small>
                                  {r.payment || "—"}
                                </span>
                                <Link
                                  className="btn"
                                  href={
                                    "/admin/logs?q=" + encodeURIComponent(r.ref)
                                  }
                                >
                                  View logs
                                </Link>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    );
                  })}
                </table>
              </div>
            </div>
            <Pager
              page={page}
              total={data.total}
              limit={limit}
              label={logs ? "events" : kind}
              set={(n) => {
                select("");
                setPage(n);
              }}
            />
            {kind !== "logs" && (
              <small>
                ≈ includes template price estimates for purchases with no
                recorded amount.
              </small>
            )}
          </div>
          {current && "joined" in current && (
            <Profile user={current} items={items} />
          )}
        </div>
      )}
    </>
  );
}
