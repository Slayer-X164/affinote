"use client";
import { useState } from "react";
import { toast } from "react-hot-toast";

import { Plus, LayoutGrid, List, Eye, Pencil, Ellipsis } from "lucide-react";
import { Preview } from "@/app/(customer)/dashboard/_components/Preview";
import { currency, type Product } from "@/lib/admin/model";
import {
  Thumb,
  illustrated,
  useData,
  Heading,
  SearchBox,
  Pager,
  Badge,
  Tabs,
  Modal,
  useSave,
} from "./common";
function rank(t: Product) {
  const i = illustrated.indexOf(t.id);
  return i < 0 ? illustrated.length : i;
}
function Form({
  item,
  all,
  close,
  done,
}: {
  item?: Product;
  all: Product[];
  close: () => void;
  done: () => void;
}) {
  const { save, busy } = useSave();
  return (
    <Modal title={item ? "Edit template" : "New template"} close={close}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const category = [
            ...new Set(
              String(f.get("categories"))
                .split(",")
                .map((s) => s.trim().toLowerCase())
                .filter(Boolean),
            ),
          ];
          if (
            !category.length ||
            category.length > 5 ||
            category.some((c) => c.length > 25)
          )
            return toast.error(
              "Enter 1 to 5 categories of up to 25 characters each.",
            );
          void save(
            "templates",
            {
              id: item?.id,
              base: f.get("base") ?? undefined,
              title: f.get("title"),
              description: f.get("description"),
              category,
              price: Number(f.get("price")),
              published: f.has("published"),
            },
            done,
            "Template saved",
          );
        }}
      >
        {!item && (
          <label>
            Start from a design
            <select required name="base">
              {all
                .filter(
                  (t) => !t.id.includes("--") && t.id !== "christmas-together",
                )
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
            </select>
            <small>Uses this design’s artwork, fields and animation.</small>
          </label>
        )}
        <label>
          Template name
          <input
            required
            name="title"
            maxLength={70}
            defaultValue={item?.title}
          />
        </label>
        <label>
          Description
          <textarea
            rows={3}
            required
            name="description"
            maxLength={350}
            defaultValue={item?.description}
          />
        </label>
        <label>
          Categories, separated by commas
          <input
            required
            name="categories"
            defaultValue={item?.category.join(", ") ?? "general"}
          />
        </label>
        <label>
          Price in rupees
          <input
            type="number"
            required
            min={1}
            max={100000}
            name="price"
            defaultValue={item?.price ?? 69}
          />
        </label>
        <label className="line">
          <input
            type="checkbox"
            className="switch"
            name="published"
            defaultChecked={item?.published}
          />
          Published
        </label>
        <button className="btn primary" disabled={busy}>
          Save template
        </button>
      </form>
    </Modal>
  );
}
export default function Templates({ create }: { create: boolean }) {
  const { data, fallback, refresh } = useData<Product[]>("templates");
  const [grid, view] = useState(true),
    [q, search] = useState(""),
    [category, filter] = useState(""),
    [sort, order] = useState("Newest first"),
    [tab, choose] = useState(0),
    [page, set] = useState(1),
    [edit, open] = useState<Product | "new" | null>(create ? "new" : null);
  const items = data ?? [],
    published = items.filter((t) => t.published).length;
  const labels = [
    "All templates  " + items.length,
    "Published  " + published,
    "Drafts  " + (items.length - published),
  ];
  const list = items
    .filter(
      (t) =>
        (!category || t.category.includes(category)) &&
        (!tab || t.published === (tab === 1)) &&
        t.title.toLowerCase().includes(q.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Price low to high"
        ? a.price - b.price
        : sort === "Price high to low"
          ? b.price - a.price
          : sort === "Name"
            ? a.title.localeCompare(b.title)
            : b.updated.localeCompare(a.updated) || rank(a) - rank(b),
    );
  return (
    <>
      <Heading
        title="Templates"
        sub="Manage your gift templates, pricing and visibility."
      >
        <button className="btn primary" onClick={() => open("new")}>
          <Plus /> New Template
        </button>
      </Heading>
      {!data ? (
        fallback
      ) : (
        <>
          <div className="tabs">
            <Tabs
              labels={labels}
              active={labels[tab]}
              onChange={(v) => {
                choose(labels.indexOf(v));
                set(1);
              }}
            />
            <div className="segment">
              <button
                aria-label="Grid"
                aria-pressed={grid}
                onClick={() => view(true)}
              >
                <LayoutGrid />
              </button>
              <button
                aria-label="List"
                aria-pressed={!grid}
                onClick={() => view(false)}
              >
                <List />
              </button>
            </div>
          </div>
          <div className="tools">
            <SearchBox
              value={q}
              set={(s) => {
                search(s);
                set(1);
              }}
              hint="Search templates…"
            />
            <select
              aria-label="Category"
              value={category}
              onChange={(e) => {
                filter(e.target.value);
                set(1);
              }}
            >
              <option value="">All categories</option>
              {[...new Set(items.flatMap((t) => t.category))].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              aria-label="Sort"
              value={sort}
              onChange={(e) => {
                order(e.target.value);
                set(1);
              }}
            >
              {[
                "Newest first",
                "Name",
                "Price low to high",
                "Price high to low",
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className={grid ? "cards" : "stack list"}>
            {list.slice((page - 1) * 6, page * 6).map((t) => (
              <article key={t.id} className="product">
                <div className="cover">
                  <Thumb item={t} />
                  <Badge value={t.published ? "Published" : "Draft"} />
                </div>
                <div className="caption">
                  <div className="between">
                    <h3>{t.title}</h3>
                    <details>
                      <summary aria-label="More options">
                        <Ellipsis />
                      </summary>
                      <div className="popover">
                        <button onClick={() => open(t)}>Edit template</button>
                        <a href={"/edit/" + t.id} hidden={!t.published}>
                          Open in store
                        </a>
                        <button
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(t.id);
                              toast.success("Template ID copied");
                            } catch {
                              toast.error("Could not copy the template ID.");
                            }
                          }}
                        >
                          Copy ID
                        </button>
                      </div>
                    </details>
                  </div>
                  <p className="capitalize">{t.category.join(", ")}</p>
                  <div className="between">
                    <strong>{currency(t.price)}</strong>
                    <div className="actions">
                      <Preview
                        gift={t}
                        published={t.published}
                        editHref={"/edit/" + t.id}
                        className="btn"
                      >
                        <Eye />
                      </Preview>
                      <button className="btn tint" onClick={() => open(t)}>
                        <Pencil />
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <Pager
            page={page}
            total={list.length}
            limit={6}
            set={set}
            label="templates"
          />
          {edit && (
            <Form
              all={items}
              item={edit === "new" ? undefined : edit}
              close={() => open(null)}
              done={() => {
                set(1);
                open(null);
                choose(0);
                filter("");
                search("");
                order("Newest first");
                refresh();
              }}
            />
          )}
        </>
      )}
    </>
  );
}
