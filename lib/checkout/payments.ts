import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { withDb } from "@/db";
import {
  paymentAttempts as attempts,
  templateInstance as gifts,
} from "@/db/schema";
import {checkoutPolicy} from "@/lib/admin/store";
import { RequestError } from "./access";
import { promoteGiftPhotos } from "@/lib/media/promote";
import {
  OrderRejected,
  parseProvider,
  payment,
  providerOrder,
  razorpay,
} from "./provider";

type Attempt = typeof attempts.$inferSelect;

// Reserve the receipt before contacting Razorpay. Never hold a database
// connection across a provider request or create a second order on timeout.
export async function startOrder(
  userId: string,
  instanceId: string,
  amount: number,
) {
  const reservation = await withDb((db) =>
    db.transaction(async (tx) => {
      const [gift] = await tx
        .select({
          templateId:gifts.templateId,
          paid: gifts.paid,
          order: gifts.razorpayOrderId,
          price: sql<number>`(select round(price::numeric*100)::int from public.templates where template_id=template_instance.template_id)`,
        })
        .from(gifts)
        .where(and(eq(gifts.id, instanceId), eq(gifts.userId, userId)))
        .for("update");
      if (!gift) throw new RequestError(404, "Gift not found.");
      if (gift.paid) return { paid: true };
      if(!(await checkoutPolicy(tx,gift.templateId))) throw new RequestError(409,"This gift is temporarily unavailable.");
      const [active] = await tx
        .select()
        .from(attempts)
        .where(
          and(eq(attempts.instanceId, instanceId), sql`state <> 'failed'`),
        );
      if (active) {
        if (active.state !== "pending" || !active.orderId || !active.amount)
          throw new RequestError(
            409,
            "We’re confirming this order. Check My Gifts before paying.",
          );
        if (active.amount !== amount)
          return { priceChanged: true, amount: active.amount };
        return { active };
      }
      if (gift.order) throw new RequestError(409, "This order needs review.");
      if (!Number.isSafeInteger(gift.price) || gift.price < 1)
        throw new RequestError(409, "Price unavailable.");
      if (gift.price !== amount)
        return { priceChanged: true, amount: gift.price };
      const [attempt] = await tx
        .insert(attempts)
        .values({ instanceId, amount, state: "creating" })
        .returning();
      return { attempt };
    }),
  );
  if (reservation.active) {
    const active = reservation.active;
    const state = await checkPayments(active.orderId!, instanceId);
    if (state !== "unpaid")
      return { paid: state === "captured", pending: state === "authorized" };
    return {
      id: active.orderId,
      amount: active.amount,
      currency: active.currency,
    };
  }
  if (!reservation.attempt) return reservation;
  const attempt = reservation.attempt;
  const response = await razorpay("orders", {
    receipt: attempt.id,
    amount,
    currency: "INR",
  }).catch(async (error) => {
    if (error instanceof OrderRejected) {
      await withDb((db) =>
        db
          .update(attempts)
          .set({ state: "failed" })
          .where(
            and(eq(attempts.id, attempt.id), eq(attempts.state, "creating")),
          ),
      );
    }
    throw error;
  });
  const order = parseProvider(providerOrder, response);
  if (order.status !== "created") throw new Error("Unexpected order state");
  return bindOrder(attempt, order);
}

async function bindOrder(
  attempt: Attempt,
  order: z.infer<typeof providerOrder>,
) {
  if (
    order.receipt !== attempt.id ||
    order.amount !== attempt.amount ||
    order.currency !== attempt.currency
  )
    throw new Error("Order mismatch");
  await withDb((db) =>
    db.transaction(async (tx) => {
      const [gift] = await tx
        .update(gifts)
        .set({ razorpayOrderId: order.id })
        .where(
          and(
            eq(gifts.id, attempt.instanceId),
            eq(gifts.paid, false),
            sql`${gifts.razorpayOrderId} is null`,
          ),
        )
        .returning({ id: gifts.id });
      if (!gift) throw new Error("Order already bound");
      const [saved] = await tx
        .update(attempts)
        .set({ state: "pending", orderId: order.id })
        .where(and(eq(attempts.id, attempt.id), eq(attempts.state, "creating")))
        .returning({ id: attempts.id });
      if (!saved) throw new Error("Reservation lost");
    }),
  );
  return { id: order.id, amount: order.amount, currency: order.currency };
}

export async function confirmCapture(
  p: z.infer<typeof payment>,
  event: string,
  instanceId?: string,
) {
  if (!p.captured || p.status !== "captured") return { paid: false };
  const [attempt] = await withDb((db) =>
    db.select().from(attempts).where(eq(attempts.orderId, p.order_id)),
  );
  if (!attempt) throw new RequestError(503, "Order awaiting reconciliation.");
  if (
    attempt.legacy &&
    attempt.amount === null &&
    attempt.state !== "captured"
  ) {
    const order = parseProvider(
      providerOrder,
      await razorpay("orders/" + p.order_id),
    );
    if (
      order.receipt !== attempt.instanceId ||
      order.id !== p.order_id ||
      order.currency !== "INR"
    ) {
      console.error("legacy_order_conflict", attempt.id);
      throw new RequestError(409, "Legacy order needs review.");
    }
    await withDb((db) =>
      db
        .update(attempts)
        .set({ amount: order.amount })
        .where(and(eq(attempts.id, attempt.id), sql`amount is null`)),
    );
  }
  const {
    rows: [row],
  } = await withDb((db) =>
    db.execute<{ result: string }>(sql`
 select public.confirm_capture(${p.order_id},${p.id},${p.amount},${p.currency},${event},${instanceId ?? null}) as result`),
  );
  if (row.result !== "paid") {
    console.error("capture_conflict", attempt.id);
    throw new RequestError(409, "Payment needs review.");
  }
  await promoteGiftPhotos(attempt.instanceId);
  return { paid: true, instanceId: attempt.instanceId };
}

export async function reconcile(attempt: Attempt) {
  let orderId = attempt.orderId;
  if (!orderId && attempt.state === "creating") {
    // A lost POST response may still have created a real order. Only
    // recover an exact receipt from the original creation window.
    const from = Math.floor(attempt.createdAt.getTime() / 1000) - 60;
    let order: z.infer<typeof providerOrder> | undefined;
    for (let skip = 0; skip < 500; skip += 100) {
      const data = parseProvider(
        z.object({ items: z.array(z.unknown()) }),
        await razorpay(
          `orders?from=${from}&to=${from + 180}&count=100&skip=${skip}`,
        ),
      );
      for (const item of data.items) {
        const parsed = providerOrder.safeParse(item);
        if (parsed.success && parsed.data.receipt === attempt.id) {
          if (order) throw new Error("Duplicate order receipt");
          order = parsed.data;
        }
      }
      if (data.items.length < 100) break;
      if (skip === 400) throw new Error("Review high-volume order window");
    }
    if (!order) throw new Error("Reservation needs review");
    orderId = (await bindOrder(attempt, order)).id;
  }
  if (!orderId) return false;
  return (await checkPayments(orderId, attempt.instanceId)) === "captured";
}

export async function checkPayments(orderId: string, instanceId: string) {
  let authorized = false;
  const data = parseProvider(
    z.object({ items: z.array(payment) }),
    await razorpay("orders/" + orderId + "/payments"),
  );
  for (const p of data.items) {
    if (p.order_id !== orderId) throw new Error("Mismatched order");
    if (p.captured && p.status === "captured") {
      await confirmCapture(p, "reconcile:" + p.id, instanceId);
      return "captured";
    }
    if (p.status === "authorized") authorized = true;
  }
  return authorized ? "authorized" : "unpaid";
}
