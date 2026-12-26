import "server-only";
import { sql, eq } from "drizzle-orm";
import { withDb, type Database } from "@/db";
import { storeConfig } from "@/db/schema";
import { Templates } from "@/data/template";
import {
  contentSchema,
  defaults,
  initial,
  settingsSchema,
  type Product,
} from "./model";

export async function config(db: Database, key: string) {
  const [row] = await db
    .select()
    .from(storeConfig)
    .where(eq(storeConfig.key, key));
  return row?.value;
}
export async function settings(db: Database) {
  return settingsSchema.parse((await config(db, "settings")) ?? defaults);
}
export async function products(db: Database) {
  const { rows } = await db.execute<{
    id: string;
    price: number;
    st_price: number;
    meta: Product | null;
    updated: string;
  }>(sql`
 select t.template_id id,t.price::int price,t.st_price,c.value meta,c.updated_at::text updated from public.templates t
 left join store_config c on c.key='template:'||t.template_id where t.price>0 order by c.updated_at desc nulls last,t.template_id`);
  // Existing entries retain the storefront's original order until edited.
  const order = new Map(Templates.map((t, i) => [t.id, i]));
  return rows
    .sort(
      (a, b) =>
        (b.updated ?? "").localeCompare(a.updated ?? "") ||
        (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0),
    )
    .flatMap((r) => {
      const base = Templates.find((t) => t.id === r.id.split("--")[0]);
      if (!base) return [];
      return [
        {
          ...base,
          ...r.meta,
          id: r.id,
          price: r.price,
          st_price: r.st_price ?? base.st_price,
          published: r.meta?.published ?? true,
          updated: r.updated ?? "",
          image:
            base.id === "christmas-together" || base.id === "year-wrap"
              ? base.previewImg
              : "/landing/gifts/" + base.id + ".webp",
        },
      ];
    });
}
export async function storefront() {
  return withDb(async (db) => {
    const prefs = await settings(db);
    const content = contentSchema.parse((await config(db, "live")) ?? initial);
    const items = (await products(db)).filter((p) => p.published);
    return { prefs, content, items };
  });
}
export async function checkoutPolicy(db: Database, id: string) {
  const prefs = await settings(db);
  const meta = (await config(db, "template:" + id)) as Product | undefined;
  if (
    !prefs.orders ||
    prefs.maintenance ||
    meta?.published === false ||
    (id.includes("--") && !meta)
  )
    return null;
  return prefs;
}
