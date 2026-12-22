import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { checkoutPolicy } from "@/lib/admin/store";
import { withDb } from "@/db";
import { giftDrafts, templateInstance as gifts } from "@/db/schema";
import {
  api,
  buyer,
  optionalBuyer,
  uuid,
  RequestError,
  requireCheckout,
} from "@/lib/checkout/access";
import { giftData, templateFor } from "@/lib/checkout/gift-data";
import { allowCheckout, createInstanceLimiter } from "@/lib/ratelimit";

export const POST = api(async (req) => {
  const body = z
    .object({
      template_id: z.string(),
      data: z.unknown(),
      checkoutKey: uuid,
      draftId: uuid.optional(),
      visit: uuid.optional().catch(undefined),
    })
    .parse(await req.json());
  const template = templateFor(body.template_id);
  const account = template.isFree ? await optionalBuyer() : await buyer();
  const user = template.isFree ? null : account;
  if (user) requireCheckout();
  if (!(await allowCheckout(req, createInstanceLimiter, user?.id)))
    throw new RequestError(429, "Please wait a minute and try again.");
  // Free gifts are complete immediately. Paid gifts stay in R2 staging until
  // the payment capture is accepted by the server.
  const data = await giftData(
    template,
    body.data,
    account?.id,
    false,
    template.isFree,
  );
  return withDb((db) =>
    db.transaction(async (tx) => {
      const policy = await checkoutPolicy(tx, template.id);
      if (!policy)
        throw new RequestError(409, "This gift is temporarily unavailable.");
      const [created] = await tx
        .insert(gifts)
        .values({
          // Delivery during rollout uses only the authenticated address.
          email:
            !policy.delivery || process.env.CHECKOUT_DELIVERY_EMAILS === "false"
              ? null
              : (user?.email ?? null),
          templateId: template.id,
          data,
          userId: user?.id ?? null,
          visitorId: body.visit ?? null,
          paid: template.isFree,
          checkoutKey: body.checkoutKey,
        })
        .onConflictDoNothing({ target: [gifts.userId, gifts.checkoutKey] })
        .returning({ id: gifts.id });
      if (!created) {
        if (!user) throw new RequestError(409, "Please try again.");
        const [previous] = await tx
          .select({ id: gifts.id })
          .from(gifts)
          .where(
            and(
              eq(gifts.userId, user.id),
              eq(gifts.checkoutKey, body.checkoutKey),
              eq(gifts.templateId, template.id),
              eq(gifts.data, data),
            ),
          );
        if (!previous)
          throw new RequestError(
            409,
            "This checkout has changed. Return to My Gifts.",
          );
        return { id: previous.id, template_id: template.id };
      }
      if (body.draftId && user) {
        const [removed] = await tx
          .delete(giftDrafts)
          .where(
            and(
              eq(giftDrafts.id, body.draftId),
              eq(giftDrafts.userId, user.id),
              eq(giftDrafts.templateId, template.id),
            ),
          )
          .returning({ id: giftDrafts.id });
        if (!removed)
          throw new RequestError(404, "Draft unavailable. Check My Gifts.");
      }
      return { id: created.id, template_id: template.id };
    }),
  );
});
