import "server-only";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { Templates } from "@/data/template";
import { adminActivity, reviews, storeConfig } from "@/db/schema";
import type { Database } from "@/db";
import { RequestError } from "@/lib/checkout/access";
import {
  productSchema,
  settingsSchema,
  contentSchema,
  text,
  type Section,
} from "./model";
import { products } from "./store";

export async function write(
  db: Database,
  actor: string,
  section: Section,
  body: unknown,
) {
  return db.transaction(async (tx) => {
    async function save(key: string, value: unknown) {
      await tx
        .insert(storeConfig)
        .values({ key, value })
        .onConflictDoUpdate({
          target: storeConfig.key,
          set: { value, updatedAt: sql`now()` },
        });
    }
    async function log(action: string, reference: string, revision?: unknown) {
      await tx
        .insert(adminActivity)
        .values({ actor, action, reference, revision });
    }
    switch (section) {
      case "templates": {
        const { id, base, ...data } = productSchema
          .extend({ id: text(100).optional(), base: text(80).optional() })
          .parse(body);
        if (id) {
          const current = (await products(tx)).find((p) => p.id === id);
          if (!current) throw new RequestError(404, "Unknown template.");
          // Keep future catalog edits from changing guest revenue estimates.
          if (current.price !== data.price) {
            await tx
              .insert(storeConfig)
              .values({ key: "legacy-price:" + id, value: current.price })
              .onConflictDoNothing();
          }
          await tx.execute(
            sql`update public.templates set price=${data.price} where template_id=${id}`,
          );
        } else if (
          !base ||
          base === "christmas-together" ||
          !Templates.some((t) => t.id === base && !t.isFree)
        )
          throw new RequestError(400, "Choose a standard design.");
        const key =
          id ??
          base + "--" + crypto.randomUUID().replaceAll("-", "").slice(0, 16);
        if (!id)
          await tx.execute(
            sql`insert into public.templates(template_id,price,st_price,is_free) values(${key},${data.price},${data.price},false)`,
          );
        await save("template:" + key, data);
        await log(id ? "Template updated" : "Template created", key);
        return { id: key };
      }
      case "settings": {
        const prefs = settingsSchema.parse(body);
        await save("settings", prefs);
        await log("Store settings updated", "Settings");
        break;
      }
      case "content-editor": {
        const { publish, content } = z
          .strictObject({ publish: z.boolean(), content: contentSchema })
          .parse(body);
        const list = await products(tx);
        if (content.featured.some((id) => !list.some((p) => p.id === id)))
          throw new RequestError(400, "Unknown featured gift.");
        await save("draft", content);
        if (publish) await save("live", content);
        await log(
          publish ? "Homepage published" : "Homepage draft saved",
          "Homepage",
          content,
        );
        break;
      }
      case "reviews": {
        const { id, status } = z
          .strictObject({
            id: z.uuid(),
            status: z.enum(["approved", "rejected"]),
          })
          .parse(body);
        const [updated] = await tx
          .update(reviews)
          .set({ status, updatedAt: new Date() })
          .where(eq(reviews.id, id))
          .returning({ id: reviews.id });
        if (!updated) throw new RequestError(404, "Review not found.");
        await log(`Review ${status}`, id);
        return { success: true };
      }
      default:
        throw new RequestError(405, "Read only.");
    }
    return { success: true };
  });
}
