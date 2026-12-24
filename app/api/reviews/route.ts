import { and, eq, isNotNull, sql } from "drizzle-orm";
import { z } from "zod";
import { withDb } from "@/db";
import { reviews, templateInstance } from "@/db/schema";
import { api, buyer, RequestError } from "@/lib/checkout/access";
import { reviewLimiter } from "@/lib/ratelimit";

const reviewInput = z.strictObject({
  templateId: z.string().trim().min(1).max(100),
  stars: z.number().int().min(1).max(5),
  review: z.string().trim().min(1).max(1500),
  showProfile: z.boolean(),
});

export const POST = api(async (req) => {
  const user = await buyer();
  const limit = await reviewLimiter.limit(user.id);
  if (!limit.success)
    throw new RequestError(429, "Please wait before submitting another review.");

  const input = reviewInput.parse(await req.json());
  const [purchase] = await withDb((db) =>
    db
      .select({ id: templateInstance.id })
      .from(templateInstance)
      .where(
        and(
          eq(templateInstance.userId, user.id),
          eq(templateInstance.templateId, input.templateId),
          eq(templateInstance.paid, true),
          isNotNull(templateInstance.paymentId),
          sql`btrim(${templateInstance.paymentId}) <> ''`,
        ),
      )
      .limit(1),
  );
  if (!purchase)
    throw new RequestError(403, "You can only review a gift you purchased.");

  const [created] = await withDb((db) =>
    db
      .insert(reviews)
      .values({
        userId: user.id,
        templateId: input.templateId,
        stars: input.stars,
        review: input.review,
        showProfile: input.showProfile,
      })
      .onConflictDoNothing({
        target: [reviews.userId, reviews.templateId],
      })
      .returning({ id: reviews.id }),
  );
  if (!created)
    throw new RequestError(409, "You’ve already reviewed this gift.");

  return { success: true };
});
