import { z } from "zod";
import { getAccountOrders } from "@/lib/account-gifts";
import { api, buyer, RequestError, uuid } from "@/lib/checkout/access";
import {
  parseProvider,
  payment,
  paymentId,
  razorpay,
} from "@/lib/checkout/provider";
import { allowCheckout, invoiceLimiter } from "@/lib/ratelimit";

const invoicePayment = payment.extend({
  // Early guest purchases may only have a payment ID.
  order_id: payment.shape.order_id.nullish(),
  method: z.string().optional(),
});

const methods = new Map([
  ["upi", "UPI"],
  ["card", "Card"],
  ["netbanking", "Netbanking"],
  ["wallet", "Wallet"],
  ["emi", "EMI"],
  ["paylater", "Pay Later"],
]);

// Read only. Missing historical prices must never be inferred from the catalogue.
export const GET = api(async (req) => {
  const user = await buyer();
  const id = uuid.parse(new URL(req.url).searchParams.get("instance"));
  if (!(await allowCheckout(req, invoiceLimiter, user.id)))
    throw new RequestError(429, "Please wait before checking again.");
  const [order] = await getAccountOrders(user, id);
  if (!order || !paymentId.safeParse(order.paymentId).success)
    throw new RequestError(404, "Order not found.");

  const capture = parseProvider(
    invoicePayment,
    await razorpay("payments/" + order.paymentId),
  );
  if (
    !capture.captured ||
    capture.status !== "captured" ||
    capture.id !== order.paymentId ||
    (order.orderId && capture.order_id !== order.orderId) ||
    capture.currency !== "INR" ||
    (order.amount !== null && capture.amount !== order.amount)
  ) {
    throw new RequestError(409, "Unable to verify the payment details.");
  }
  return {
    amount: capture.amount,
    method: methods.get(capture.method ?? "") ?? null,
  };
});
