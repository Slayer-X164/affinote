"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Heart,
  ChevronLeft,
  ChevronRight,
  X,
  Search,
  Download,
} from "lucide-react";
import { toast } from "react-hot-toast";
import Image from "next/image";
import type { Product, Section } from "@/lib/admin/model";

export async function api<T>(
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const res = await fetch("/api/admin/" + path, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
  const data = await res.json();
  if (
    res.status === 401 ||
    (res.status === 403 && data.error === "Admin access required.")
  )
    location.replace("/admin");
  if (!res.ok) throw new Error(data.error || "Unable to complete request.");
  return data;
}
export function useData<T>(path: string, live = false) {
  const [result, setResult] = useState<{
    key: string;
    value?: T;
    error?: string;
  }>();
  const [version, reload] = useState(0);
  const key = path + "#" + version;
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function load() {
      try {
        const value = await api<T>(path, undefined, controller.signal);
        if (!controller.signal.aborted) setResult({ key, value });
      } catch (e) {
        if (!controller.signal.aborted)
          setResult({
            key,
            error: e instanceof Error ? e.message : "Failed to load data.",
          });
      }
      if (live && !controller.signal.aborted) timer = setTimeout(load, 30000);
    }
    void load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [key, path, live]);
  const refresh = () => reload((n) => n + 1);
  const data = result?.key === key ? result : undefined;
  return {
    data: data?.value,
    refresh,
    fallback: data?.error ? (
      <section role="alert" className="panel">
        {data.error}{" "}
        <button className="btn" onClick={refresh}>
          Retry
        </button>
      </section>
    ) : (
      <Skeleton kind={path.split("?")[0] as Section} />
    ),
  };
}
export function useSave() {
  const [busy, set] = useState(false);
  async function save(
    path: string,
    body: unknown,
    done: () => void,
    message: string,
  ) {
    if (busy) return;
    set(true);
    try {
      await api(path, body);
      toast.success(message);
      done();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed.");
    } finally {
      set(false);
    }
  }
  return { busy, save };
}
export function Skeleton({ kind }: { kind?: Section }) {
  const grid = kind === "templates",
    chart = kind === "analytics" || kind === "dashboard",
    form = kind === "settings";
  if (kind === "content-editor")
    return (
      <div role="status" aria-label="Loading editor" className="ghost">
        <i style={{ height: 38, width: "70%" }} />
        <i style={{ height: 460 }} />
      </div>
    );
  return (
    <div role="status" aria-label="Loading admin data" className="ghost">
      <span className="sr-only">Loading…</span>
      {!kind && <i style={{ height: 90, width: "55%" }} />}
      <i style={{ width: "70%", height: 38 }} />
      <div
        className={
          grid ? "cards" : chart ? "metrics" : form ? "split" : "stack"
        }
      >
        {Array.from(
          {
            length: grid ? 6 : chart ? 4 : form ? 2 : 7,
          },
          (_, i) => (
            <i
              key={i}
              style={{ height: grid ? 260 : chart ? 136 : form ? 460 : 62 }}
            />
          ),
        )}
      </div>
      {chart && <i style={{ height: 330 }} />}
    </div>
  );
}
export function Heading({
  title,
  sub,
  children,
}: {
  title: ReactNode;
  sub: string;
  children?: ReactNode;
}) {
  return (
    <header className="heading">
      <div>
        <h1>
          {title}
          {typeof title === "string" && <Heart className="doodle" />}
        </h1>
        <p>{sub}</p>
      </div>
      <div className="mascot peek" />
      {children && <div className="actions">{children}</div>}
    </header>
  );
}
export function Tabs({
  labels,
  active,
  onChange,
}: {
  labels: string[];
  active: string;
  onChange: (s: string) => void;
}) {
  return (
    <div className="tabstrip">
      {labels.map((t) => (
        <button
          type="button"
          aria-pressed={active === t}
          key={t}
          onClick={() => onChange(t)}
        >
          {t.split("  ")[0]}
          {t.includes("  ") && (
            <span className="count">{t.split("  ")[1]}</span>
          )}
        </button>
      ))}
    </div>
  );
}
export function SearchBox({
  value,
  set,
  hint,
}: {
  value: string;
  set: (s: string) => void;
  hint: string;
}) {
  return (
    <label className="find">
      <Search size={20} />
      <input
        type="search"
        aria-label={hint}
        maxLength={255}
        value={value}
        onChange={(e) => set(e.target.value)}
        placeholder={hint}
      />
    </label>
  );
}
export function Badge({ value }: { value: string }) {
  return (
    <span className="pill" data-level={value}>
      {value}
    </span>
  );
}
export const illustrated = [
  "christmas-together",
  "five-reasons",
  "birthday",
  "memory-timeline",
  "flower-surprise",
  "envolope-letter",
];
export function Thumb({ item }: { item?: Product }) {
  const i = illustrated.indexOf(item?.id.split("--")[0] ?? "");
  if (i !== -1)
    return (
      <span
        aria-hidden
        className="thumb illustrated"
        style={{
          backgroundPosition: (i % 3) * 50 + "% " + (i < 3 ? "0" : "100") + "%",
        }}
      />
    );
  return (
    <Image
      unoptimized
      className="thumb"
      src={item?.image || "/dashboard/gift.svg"}
      width={92}
      height={58}
      alt=""
    />
  );
}
export function Pager({
  page,
  total,
  limit,
  label,
  set,
}: {
  page: number;
  total: number;
  limit: number;
  label: string;
  set: (n: number) => void;
}) {
  const last = Math.max(Math.ceil(total / limit), 1);
  const buttons = [...new Set([1, page - 1, page, page + 1, last])]
    .filter((n) => n > 0 && n <= last)
    .sort((a, b) => a - b);
  return (
    <div className="pager">
      <span>
        {total
          ? "Showing " +
            ((page - 1) * limit + 1) +
            "–" +
            Math.min(page * limit, total) +
            " of " +
            total.toLocaleString("en-IN") +
            " " +
            label
          : "No matching " + label}
      </span>
      <div className="actions">
        <button
          aria-label="Previous page"
          className="btn"
          disabled={page <= 1}
          onClick={() => set(page - 1)}
        >
          <ChevronLeft />
        </button>
        {buttons.map((n, i) => (
          <span key={n}>
            {i > 0 && n - buttons[i - 1] > 1 ? " … " : ""}
            <button
              className={"btn " + (n === page ? "primary" : "")}
              onClick={() => set(n)}
            >
              {n}
            </button>
          </span>
        ))}
        <button
          aria-label="Next page"
          className="btn"
          disabled={page >= last}
          onClick={() => set(page + 1)}
        >
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog className="modal" aria-label={title} ref={ref} onCancel={close}>
      <div className="between">
        <h2>{title}</h2>
        <button aria-label="Close" className="btn" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Export({
  filename,
  get,
  label = "Export CSV",
}: {
  filename: string;
  get: () => Promise<object[]>;
  label?: string;
}) {
  const [busy, set] = useState(false);
  return (
    <button
      disabled={busy}
      className="btn primary"
      onClick={async () => {
        set(true);
        try {
          const records = await get();
          if (!records.length) return toast.error("No matching records.");
          const keys = Object.keys(records[0]).filter(
            (k) =>
              typeof Reflect.get(records[0], k) !== "object" ||
              Reflect.get(records[0], k) === null,
          );
          const cell = (v: unknown) =>
            '"' +
            String(v ?? "")
              .replace(/^([\s]*[=+@-])/, "'$1")
              .replaceAll('"', '""') +
            '"';
          const csv = [
            keys,
            ...records.map((r) => keys.map((k) => Reflect.get(r, k))),
          ]
            .map((row) => row.map(cell).join(","))
            .join("\r\n");
          const link = document.createElement("a");
          link.href = URL.createObjectURL(
            new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }),
          );
          link.download = filename + ".csv";
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        } catch {
          toast.error("Could not export. Please retry.");
        } finally {
          set(false);
        }
      }}
    >
      <Download />
      {busy ? "Exporting…" : label}
    </button>
  );
}
