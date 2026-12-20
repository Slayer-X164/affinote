import { z } from "zod";
import {
  api,
  buyer,
  ownedGift,
  RequestError,
  uuid,
} from "@/lib/checkout/access";
import {
  orderId,
  paymentId,
  validSignature,
  razorpay,
  parseProvider,
  payment,
} from "@/lib/checkout/provider";
import { confirmCapture } from "@/lib/checkout/payments";

export const POST = api(async (req) => {
  const user = await buyer();
  const body = z
    .object({
      instanceID: uuid,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: z.string(),
    })
    .parse(await req.json());
  const gift = await ownedGift(user.id, body.instanceID);
  const id = body.razorpay_payment_id;
  if (
    !gift.orderId ||
    gift.orderId !== body.razorpay_order_id ||
    !validSignature(
      gift.orderId + "|" + id,
      body.razorpay_signature,
      process.env.RAZORPAY_KEY_SECRET,
    )
  )
    throw new RequestError(400, "Invalid payment confirmation.");
  const p = parseProvider(payment, await razorpay("payments/" + id));
  if (p.id !== id || p.order_id !== gift.orderId)
    throw new RequestError(409, "Payment does not match this order.");
  return confirmCapture(p, "checkout:" + id, gift.id);
});
