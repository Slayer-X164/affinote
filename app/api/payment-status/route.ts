import {
  api,
  buyer,
  ownedGift,
  RequestError,
  uuid,
} from "@/lib/checkout/access";
import { checkPayments } from "@/lib/checkout/payments";
import { allowCheckout, paymentLimiter } from "@/lib/ratelimit";

// Poll the database only. A deliberate refresh can recover a missed callback
// immediately, without starting a second checkout or waiting for the cron.
const status = api(async (req) => {
  const user = await buyer();
  const id = uuid.parse(new URL(req.url).searchParams.get("instance"));
  const gift = await ownedGift(user.id, id);
  if (req.method === "POST" && !gift.paid && gift.orderId) {
    if (!(await allowCheckout(req, paymentLimiter, user.id)))
      throw new RequestError(429, "Please wait before checking again.");
    const paid = (await checkPayments(gift.orderId, id)) === "captured";
    return { paid, pending: !paid };
  }
  return { paid: gift.paid, pending: !!gift.orderId && !gift.paid };
});

export { status as GET, status as POST };
