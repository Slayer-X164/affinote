import "server-only";
import { cookies } from "next/headers";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { withDb } from "@/db";
import { templateInstance as instance } from "@/db/schema";
import { getSessionUser, sessionCookie } from "@/lib/auth/session";

export const uuid = z.uuid();
export class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function api(
  handler: (req: Request) => Promise<unknown>,
  checkOrigin = true,
) {
  return async (req: Request) => {
    const headers = { "Cache-Control": "private, no-store" };
    try {
      if (
        checkOrigin &&
        req.method !== "GET" &&
        req.headers.get("origin") !==
          new URL(process.env.NEXT_PUBLIC_BASE_URL!).origin
      )
        throw new RequestError(403, "Invalid origin.");
      const result = await handler(req);
      return Response.json(result, { headers });
    } catch (e) {
      if (e instanceof RequestError)
        return Response.json(
          { error: e.message },
          { status: e.status, headers },
        );
      if (e instanceof z.ZodError || e instanceof SyntaxError)
        return Response.json(
          { error: "Check your request." },
          { status: 400, headers },
        );
      const message =
        e instanceof Error
          ? e.message.replace(/postgres(?:ql)?:\/\/\S+/gi, "postgres://[redacted]")
          : String(e);
      console.error("checkout_request_failed", {
        path: new URL(req.url).pathname,
        name: e instanceof Error ? e.name : "UnknownError",
        code:
          e && typeof e === "object" && "code" in e
            ? String((e as { code?: unknown }).code)
            : undefined,
        message: message.slice(0, 500),
      });
      return Response.json(
        { error: "Unable to confirm this request. Please retry." },
        { status: 503, headers },
      );
    }
  };
}
export async function optionalBuyer() {
  return getSessionUser((await cookies()).get(sessionCookie)?.value);
}
export async function buyer() {
  const user = await optionalBuyer();
  if (!user) throw new RequestError(401, "Sign in to continue.");
  return user;
}
export async function ownedGift(userId: string, id: string) {
  const [row] = await withDb((db) =>
    db
      .select({
        id: instance.id,
        templateId: instance.templateId,
        title:sql<string|null>`(select value->>'title' from store_config where key='template:'||template_instance.template_id)`,
        paid: instance.paid,
        orderId: instance.razorpayOrderId,
        price: sql<number>`coalesce(
   (select amount from public.payment_attempts where order_id=template_instance.razorpay_order_id),
   (select round(price::numeric*100)::int from public.templates where template_id=template_instance.template_id)
  )`,
      })
      .from(instance)
      .where(and(eq(instance.id, id), eq(instance.userId, userId))),
  );
  if (!row) throw new RequestError(404, "Gift not found.");
  return row;
}
export function requireCheckout() {
  if (process.env.CHECKOUT_PAUSED === "true")
    throw new RequestError(503, "Checkout is paused. Please try later.");
}
