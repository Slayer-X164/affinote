import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const orderId = z.string().regex(/^order_[a-zA-Z0-9]{1,80}$/);
export const paymentId = z.string().regex(/^pay_[a-zA-Z0-9]{1,80}$/);
export const providerOrder = z.object({
  id: orderId,
  amount: z.number().int().positive(),
  currency: z.string(),
  receipt: z.string(),
  status: z.string(),
});
export const payment = z.object({
  id: paymentId,
  order_id: orderId,
  status: z.string(),
  captured: z.boolean(),
  amount: z.number().int().positive().max(2147483647),
  currency: z.string(),
});
export function validSignature(
  body: string | Uint8Array,
  signature: string | null,
  secret?: string,
) {
  if (!secret) throw new Error("Missing provider configuration");
  if (!signature || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  return timingSafeEqual(
    createHmac("sha256", secret).update(body).digest(),
    Buffer.from(signature, "hex"),
  );
}

export class OrderRejected extends Error {}

export async function razorpay(path: string, body?: object) {
  const key = process.env.RAZORPAY_KEY_ID,
    secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key || !secret) throw new Error("Missing provider credentials");
  const res = await fetch("https://api.razorpay.com/v1/" + path, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: "Basic " + btoa(key + ":" + secret),
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  // Only an explicit rejection is safe to release. Preserve the
  // reservation on timeouts, ambiguous responses and server errors.
  if (body && [400, 401, 403, 422].includes(res.status))
    throw new OrderRejected();
  if (!res.ok) throw new Error("Provider unavailable");
  return (await res.json().catch(() => {
    throw new Error("Invalid provider response");
  })) as unknown;
}
export function parseProvider<T>(schema: z.ZodType<T>, value: unknown) {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new Error("Invalid provider response");
  return parsed.data;
}
