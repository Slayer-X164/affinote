import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { withDb } from "@/db";
import { giftDrafts as drafts } from "@/db/schema";
import { api, buyer, uuid, RequestError } from "@/lib/checkout/access";
import { giftData, templateFor } from "@/lib/checkout/gift-data";
import { allowCheckout, createInstanceLimiter } from "@/lib/ratelimit";

async function owned(req: Request) {
  const user = await buyer();
  const id = uuid.parse(new URL(req.url).searchParams.get("id"));
  return and(eq(drafts.id, id), eq(drafts.userId, user.id));
}
export const GET = api(async (req) => {
  const where = await owned(req);
  const [draft] = await withDb((db) =>
    db
      .select({
        id: drafts.id,
        data: drafts.data,
        templateId: drafts.templateId,
        userId: drafts.userId,
      })
      .from(drafts)
      .where(where),
  );
  if (!draft) throw new RequestError(404, "Draft not found.");
  return draft;
});
export const DELETE = api(async (req) => {
  const where = await owned(req);
  const [deleted] = await withDb((db) =>
    db.delete(drafts).where(where).returning({ id: drafts.id }),
  );
  if (!deleted) throw new RequestError(404, "Draft not found.");
  return deleted;
});
export const POST = api(async (req) => {
  const user = await buyer();
  if (!(await allowCheckout(req, createInstanceLimiter, user.id)))
    throw new RequestError(429, "Please wait a minute and try again.");
  const body = z
    .object({ id: uuid.optional(), template_id: z.string(), data: z.unknown() })
    .parse(await req.json());
  const template = templateFor(body.template_id);
  const data = await giftData(template, body.data, user.id, true);
  const [row] = await withDb((db) =>
    body.id
      ? db
          .update(drafts)
          .set({ data, updatedAt: sql`now()` })
          .where(
            and(
              eq(drafts.id, body.id),
              eq(drafts.userId, user.id),
              eq(drafts.templateId, template.id),
            ),
          )
          .returning({ id: drafts.id })
      : db
          .insert(drafts)
          .values({
            id: crypto.randomUUID(),
            userId: user.id,
            templateId: template.id,
            data,
          })
          .returning({ id: drafts.id }),
  );
  if (!row) throw new RequestError(404, "Draft not found.");
  return row;
});
