import { z } from "zod";
import { api, RequestError } from "@/lib/checkout/access";
import { payment, validSignature } from "@/lib/checkout/provider";
import { confirmCapture } from "@/lib/checkout/payments";

export const POST = api(async (req) => {
  const body = new Uint8Array(await req.arrayBuffer());
  if (
    !validSignature(
      body,
      req.headers.get("x-razorpay-signature"),
      process.env.RAZORPAY_WEBHOOK_SECRET,
    )
  )
    throw new RequestError(400, "Invalid webhook signature.");
  const event = JSON.parse(new TextDecoder().decode(body));
  if (event?.event !== "payment.captured" && event?.event !== "order.paid")
    return { ignored: true };
  const p = payment.parse(event.payload?.payment?.entity);
  if (!p.captured || p.status !== "captured")
    throw new RequestError(400, "Invalid capture.");
  const eventId = z
    .string()
    .min(1)
    .max(200)
    .parse(req.headers.get("x-razorpay-event-id") ?? event.event + ":" + p.id);
  return confirmCapture(p, "webhook:" + eventId);
}, false);
