import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import { withDb, type Database } from "@/db";
import { giftDrafts, templateInstance as instances } from "@/db/schema";

// Eligibility comes from the latest verified Google identity, including on retry.
export async function linkGooglePurchases(
  db: Pick<Database, "execute">,
  userId: string,
  email: string,
) {
  const address = email.trim().toLowerCase();

  // Never transfer an owned gift or claim a free / incomplete guest checkout.
  await db.execute(sql`
    update public.template_instance as gift
    set user_id = buyer.id, linked_at=now(),link_reason='verified_google_delivery_address'
    from public.users as buyer
    where buyer.id = ${userId} and buyer.deleted_at is null
      and lower(btrim(buyer.email)) = ${address}
      and exists (
        select 1 from public.auth_identities
        where user_id = buyer.id and provider = 'google'
          and (recovery_email = ${address} or
            (recovery_email is null and ${address.endsWith("@gmail.com")}))
      )
      and not exists (
        select 1 from public.users as other
        where other.id <> buyer.id and lower(btrim(other.email)) = ${address}
      )
      and gift.legacy_guest and gift.user_id is null and lower(btrim(gift.email)) = ${address}
      and gift.paid
      and nullif(btrim(gift.payment_id), '') is not null
      and nullif(btrim(gift.razorpay_order_id), '') is not null
  `);
}

export type GiftView = "all" | "gifts" | "drafts" | "orders";

export async function getAccountGifts(
  user: { id: string; email: string },
  view: GiftView = "all",
) {
  return withDb(async (db) => {
    if (view !== "drafts") await linkGooglePurchases(db, user.id, user.email);
    const instancesForUser = await db
      .select({
        id: instances.id,
        templateId: instances.templateId,
        createdAt: instances.createdAt,
        paid: instances.paid,
        hasPayment: sql<boolean>`nullif(btrim(${instances.paymentId}), '') is not null`,
        hasOrder: sql<boolean>`nullif(btrim(${instances.razorpayOrderId}), '') is not null or exists (
            select 1 from public.payment_attempts a where a.instance_id=template_instance.id and a.state in ('creating','review')
          )`,
        recipient: sql<string | null>`left(coalesce(
          ${instances.data}->>'recipient',
          ${instances.data}->>'recipientName', ${instances.data}->>'receiver_name',
          ${instances.data}->>'receiverName', ${instances.data}->>'person_name',
          ${instances.data}->>'name'
        ), 64)`,
      })
      .from(instances)
      .where(
        and(
          eq(instances.userId, user.id),
          view === "orders" ? eq(instances.paid, true) : undefined,
          view === "drafts" ? sql`${instances.paid} is not true` : undefined,
        ),
      )
      .orderBy(sql`${instances.createdAt} desc nulls last`, desc(instances.id));
    const gifts = instancesForUser.map((row) => ({ ...row, editable: false }));
    if (view === "gifts" || view === "orders") return gifts;

    const saved = await db
      .select({
        id: giftDrafts.id,
        templateId: giftDrafts.templateId,
        createdAt: giftDrafts.updatedAt,
        recipient: sql<
          string | null
        >`left(coalesce(${giftDrafts.data}->>'recipient',${giftDrafts.data}->>'receiver_name',${giftDrafts.data}->>'name'),64)`,
      })
      .from(giftDrafts)
      .where(eq(giftDrafts.userId, user.id))
      .orderBy(desc(giftDrafts.updatedAt));
    return [
      ...gifts,
      ...saved.map((row) => ({
        ...row,
        editable: true,
        paid: false,
        hasOrder: false,
        hasPayment: false,
      })),
    ];
  });
}
