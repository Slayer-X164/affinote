import { z } from "zod";
import {
  api,
  buyer,
  RequestError,
  requireCheckout,
  uuid,
} from "@/lib/checkout/access";
import { startOrder } from "@/lib/checkout/payments";
import { allowCheckout, paymentLimiter } from "@/lib/ratelimit";

export const POST = api(async (req) => {
  const user = await buyer();
  requireCheckout();
  if (!(await allowCheckout(req, paymentLimiter, user.id)))
    throw new RequestError(429, "Wait a minute before retrying.");
  const { instanceID, amount } = z
    .object({ instanceID: uuid, amount: z.number().int().positive() })
    .parse(await req.json());
  return startOrder(user.id, instanceID, amount);
});
