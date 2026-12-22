"use client";
import { useId, useState } from "react";
import {
  ShoppingBag,
  Users,
  IndianRupee,
  Star,
  ChartColumn,
  Gift,
  Plus,
  Pencil,
  ChevronRight,
  Download,
} from "lucide-react";
import Link from "next/link";
import { currency, dayIST, type Report, type Point } from "@/lib/admin/model";
import { Heading, Export, Thumb, Badge, useData } from "./common";
const colors = ["#e23f83", "#ad7bf0", "#ffae6b", "#69cc92"];
function Graph({
  list,
  prior,
  sales,
}: {
  list: Point[];
  prior: Point[];
  sales: boolean;
}) {
  const id = useId();
  const values = (p: Point) => (sales ? p.revenue : p.visits);
  const max = Math.max(
    4,
    Math.ceil(Math.max(...list.map(values), ...prior.map(values)) / 4) * 4,
  );
  const x = (i: number) => 30 + (540 * i) / Math.max(1, list.length - 1);
  const y = (p: Point) => 204 - (values(p) * 173) / max;
  const path = (points: Point[]) =>
    points.map((p, i) => (i ? "L" : "M") + x(i) + " " + y(p)).join(" ");
  const fmt = (n: number) =>
    (sales ? "₹" : "") +
    new Intl.NumberFormat("en-IN", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(n);
  const [index, select] = useState<number>();
  const at =
    index !== undefined && index < list.length ? index : list.length - 1;
  return (
    <div className="chart">
      <div className="axis">
        {[4, 3, 2, 1, 0].map((i) => (
          <span key={i}>{fmt((max * i) / 4)}</span>
        ))}
      </div>
      <div className="plot">
        <svg
          viewBox="0 0 600 228"
          preserveAspectRatio="none"
          role="img"
          aria-label={sales ? "Revenue by day" : "Visits by day"}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            select(
              Math.min(
                list.length - 1,
                Math.max(
                  0,
                  Math.round(
                    ((((e.clientX - r.left) / r.width) * 600 - 30) / 540) *
                      (list.length - 1),
                  ),
                ),
              ),
            );
          }}
          onPointerLeave={() => select(undefined)}
        >
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#f884b5" stopOpacity=".42" />
              <stop offset="1" stopColor="#fff2f9" stopOpacity=".1" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={"M0 " + (204 - i * 43.25) + "h600"}
              stroke="#f6e0eb"
            />
          ))}
          <path d={path(list) + " L570 204 H30 Z"} fill={"url(#" + id + ")"} />
          {!!prior.length && (
            <path
              d={path(prior)}
              fill="none"
              stroke={colors[1]}
              strokeDasharray="6 6"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          )}
          <path
            d={path(list)}
            fill="none"
            stroke={colors[0]}
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {list.map((p, i) => (
          <div
            key={p.day}
            style={{ left: x(i) / 6 + "%", top: y(p) / 2.28 + "%" }}
            className="point"
          >
            {(list.length <= 8 || i === at) && <i />}
            {i === at && <span>{fmt(values(p))}</span>}
          </div>
        ))}
        <div className="dates">
          {list
            .filter(
              (_, i) =>
                i % Math.ceil((list.length - 1) / 6) === 0 ||
                i === list.length - 1,
            )
            .map((p) => (
              <span key={p.day}>
                {new Date(p.day).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  timeZone: "UTC",
                })}
              </span>
            ))}
        </div>
      </div>
    </div>
  );
}
export default function Reports({
  dashboard,
  name,
}: {
  dashboard: boolean;
  name: string;
}) {
  const [days, set] = useState(7),
    [day, end] = useState(dayIST),
    [template, filter] = useState(""),
    [compare, toggle] = useState(true);
  const { data: d, fallback } = useData<Report>(
    (dashboard ? "dashboard" : "analytics") +
      "?" +
      new URLSearchParams({ days: String(days), day, template }),
  );
  const list = d?.series.slice(-days) ?? [],
    prior = d?.series.slice(0, days) ?? [];
  const sum = (key: keyof Omit<Point, "day">, points = list) =>
    points.reduce((n, p) => n + p[key], 0);
  const visits = sum("visits"),
    paid = sum("paid"),
    converted = sum("converted"),
    conversion = visits ? ((converted * 100) / visits).toFixed(1) + "%" : "—";
  const ranges = (
    <div className="segment">
      {[7, 30, 90, 365].map((n) => (
        <button key={n} aria-pressed={days === n} onClick={() => set(n)}>
          {n === 365 ? "1Y" : n + "D"}
        </button>
      ))}
    </div>
  );
  const chart = (
    <section className="panel">
      <div className="between">
        <h2>
          <ChartColumn />
          {dashboard ? "Sales Overview" : "Daily visits"}
        </h2>
        {dashboard ? (
          ranges
        ) : (
          <small>
            <span className="accent">● Selected period</span>{" "}
            {compare && " · Previous period"}
          </small>
        )}
      </div>
      <Graph
        list={list}
        prior={!dashboard && compare ? prior : []}
        sales={dashboard}
      />
    </section>
  );
  const total = d?.sources.reduce((n, s) => n + s.count, 0) ?? 0;
  let offset = 0;
  const slices = d?.sources.map((s, i) => {
    const start = offset;
    offset += (100 * s.count) / total;
    return colors[i] + " " + start + "% " + offset + "%";
  });
  const stats = dashboard
    ? ([
        ["Total Orders", d?.totals.orders.toLocaleString("en-IN"), ShoppingBag],
        ["Total Customers", d?.totals.customers.toLocaleString("en-IN"), Users],
        ["Total Revenue", currency(d?.totals.revenue ?? 0), IndianRupee],
        ["Conversion Rate", conversion, Star],
      ] as const)
    : ([
        ["Visits", visits, Users, "visits"],
        ["Paid orders", paid, ShoppingBag, "paid"],
        ["Revenue", currency(sum("revenue")), IndianRupee, "revenue"],
      ] as const);
  return (
    <>
      {dashboard ? (
        <Heading
          title={
            <>
              Welcome back, <span className="accent">{name}!</span>
              <span className="wave"> 👋</span>
            </>
          }
          sub="Here’s what’s happening with Affinote today."
        />
      ) : (
        <Heading
          title="Analytics"
          sub="See how visitors become paying customers."
        >
          <Export
            get={async () => list}
            filename="analytics"
            label="Export report"
          />
        </Heading>
      )}
      {!dashboard && (
        <div className="tools">
          {ranges}
          <input
            type="date"
            aria-label="Period ending"
            value={day}
            max={dayIST()}
            onChange={(e) => end(e.target.value || dayIST())}
          />
          <select
            value={template}
            aria-label="Template"
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All templates</option>
            {d?.products.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
          <label className="line">
            Compare periods
            <input
              className="switch"
              type="checkbox"
              checked={compare}
              onChange={() => toggle(!compare)}
            />
          </label>
        </div>
      )}
      {!d ? (
        fallback
      ) : (
        <div className="stack">
          <div className={"metrics " + (!dashboard ? "three" : "")}>
            {stats.map(([label, value, Icon, key], i) => {
              const before = key ? sum(key, prior) : 0;
              return (
                <section className="metric" key={label}>
                  <Icon />
                  <div>
                    {label}
                    <strong>{value}</strong>
                    {Icon === IndianRupee && d.estimates > 0 && (
                      <small>
                        Includes {d.estimates.toLocaleString("en-IN")} estimated{" "}
                        {d.estimates === 1 ? "sale" : "sales"}
                      </small>
                    )}
                    {Icon === Star && (
                      <small>
                        {converted.toLocaleString("en-IN")} of{" "}
                        {visits.toLocaleString("en-IN")} visits · {days} days
                      </small>
                    )}
                  </div>
                  {compare && key && before > 0 && (
                    <span
                      style={{
                        color: sum(key) < before ? "#b42550" : undefined,
                      }}
                    >
                      {sum(key) >= before ? "+" : ""}
                      {((sum(key) / before - 1) * 100).toFixed(1)}%
                    </span>
                  )}
                  {dashboard && (
                    <svg className="spark" viewBox="0 0 90 34" aria-hidden>
                      <polyline
                        fill="none"
                        stroke={colors[i]}
                        strokeWidth="2.5"
                        points={list
                          .map((p, j) => {
                            const val = (r: Point) =>
                              [
                                r.paid,
                                r.customers,
                                r.revenue,
                                r.visits ? (100 * r.converted) / r.visits : 0,
                              ][i];
                            return (
                              2 +
                              (j * 85) / (list.length - 1) +
                              "," +
                              (31 -
                                (val(p) * 28) / Math.max(1, ...list.map(val)))
                            );
                          })
                          .join(" ")}
                      />
                    </svg>
                  )}
                </section>
              );
            })}
          </div>
          {dashboard ? (
            <>
              <div className="split reports">
                {chart}
                <section className="panel stack">
                  <div className="between">
                    <h2>
                      <Gift />
                      Top Templates
                    </h2>
                    <Link className="accent" href="/admin/templates">
                      View all →
                    </Link>
                  </div>
                  {d.top.map((r, i) => {
                    const item = d.products.find((t) => t.id === r.template);
                    return (
                      <div className="line rank" key={r.template}>
                        <b>{i + 1}</b>
                        <Thumb item={item} />
                        <div>
                          <b>{item?.title || r.template}</b>
                          <small>{r.sales.toLocaleString("en-IN")} sales</small>
                        </div>
                      </div>
                    );
                  })}
                  {!d.top.length && <p>No purchases yet.</p>}
                </section>
              </div>
              <div className="split">
                <section className="panel stack">
                  <div className="between">
                    <h2>Recent Orders</h2>
                    <Link href="/admin/orders" className="accent">
                      View all →
                    </Link>
                  </div>
                  {d.recent.map((r) => (
                    <Link
                      href={"/admin/orders?q=" + encodeURIComponent(r.ref)}
                      className="between recent"
                      key={r.id}
                    >
                      <span title={r.ref} className="clip accent">
                        #{r.ref.slice(-8)}
                      </span>
                      <span className="clip">{r.name}</span>
                      <b>{currency(r.amount, r.estimated)}</b>
                      <Badge value={r.status} />
                    </Link>
                  ))}
                  {!d.recent.length && <p>No orders yet.</p>}
                </section>
                <section className="panel quick">
                  <div className="stack">
                    <h2>Quick Actions</h2>
                    {[
                      ["New template", "templates?new=1", Plus],
                      ["Edit homepage", "content-editor", Pencil],
                      ["View reports", "analytics", Download],
                    ].map(([text, url, Icon]) => (
                      <Link
                        className="btn"
                        key={String(url)}
                        href={"/admin/" + url}
                      >
                        <Icon />
                        {String(text)}
                        <ChevronRight />
                      </Link>
                    ))}
                  </div>
                  <div className="mascot laptop" />
                </section>
              </div>
            </>
          ) : (
            <>
              {chart}
              <div className="split">
                <section className="panel stack">
                  <div className="between">
                    <h2>Conversion funnel</h2>
                    <b className="accent">{conversion}</b>
                  </div>
                  {[
                    "Visited store",
                    "Viewed a gift",
                    "Started checkout",
                    "Paid",
                  ].map((label, i) => {
                    const val = [
                      visits,
                      sum("viewed"),
                      sum("started"),
                      converted,
                    ][i];
                    return (
                      <div className="funnel" key={label}>
                        {label}
                        <div>
                          <i
                            style={{
                              background: colors[i],
                              width:
                                (100 * val) / Math.max(visits, val, 1) + "%",
                            }}
                          />
                        </div>
                        {val}
                      </div>
                    );
                  })}
                </section>
                <section className="panel stack">
                  <h2>Traffic sources</h2>
                  {total ? (
                    <div className="traffic">
                      <div
                        className="donut"
                        style={{
                          background:
                            "conic-gradient(" + slices?.join(",") + ")",
                        }}
                      >
                        <b>{total}</b>
                      </div>
                      <div className="stack">
                        {d.sources.map((s, i) => (
                          <div className="between" key={s.source}>
                            <span>
                              <i
                                className="dot"
                                style={{ background: colors[i] }}
                              />
                              {s.source}
                            </span>
                            <b>{Math.round((100 * s.count) / total)}%</b>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p>No visit data for this period.</p>
                  )}
                </section>
              </div>
            </>
          )}
          <small>
            Conversion counts tracked visits that led to a purchase, once per
            visit. Orders without a linked visit count toward sales only. Dates
            use IST.{" "}
            {d.estimates > 0 &&
              "Older purchases without a recorded amount use estimated template prices. "}
            {d.unknown > 0 &&
              d.unknown +
                " paid gifts have no available price and are excluded from revenue."}
          </small>
        </div>
      )}
    </>
  );
}
