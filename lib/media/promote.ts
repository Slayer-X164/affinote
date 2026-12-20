import "server-only";
import { and, eq } from "drizzle-orm";
import { withDb } from "@/db";
import { templateInstance as gifts } from "@/db/schema";
import { slug } from "@/components/templates/christmas-together/schema";
import { ensurePhoto, photoOwner } from "./r2";
import { photoRefs } from "./references";
import { RequestError } from "@/lib/checkout/access";

export async function promoteGiftPhotos(instanceId: string) {
  const [gift] = await withDb((db) =>
    db
      .select({
        templateId: gifts.templateId,
        data: gifts.data,
        userId: gifts.userId,
        paid: gifts.paid,
      })
      .from(gifts)
      .where(and(eq(gifts.id, instanceId), eq(gifts.paid, true))),
  );
  if (!gift) throw new RequestError(404, "Gift not found.");
  const refs = photoRefs(gift.templateId, gift.data);
  if (!refs.length) return;
  if (!gift.userId)
    throw new RequestError(422, "This gift cannot publish its private photos.");
  const owner = await photoOwner(gift.userId);
  await Promise.all(
    refs.map(async (id) => {
      await ensurePhoto(id, gift.templateId, owner, false);
      if (gift.templateId === slug)
        await ensurePhoto(id, gift.templateId, owner, true);
    }),
  );
}
