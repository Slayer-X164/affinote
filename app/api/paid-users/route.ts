import { paidGiftCount } from "@/lib/paid-gifts";
import { api, RequestError } from "@/lib/checkout/access";
import { clientIp, publicLimiter } from "@/lib/ratelimit";

export const GET = api(async (req) => {
  if (!(await publicLimiter.limit(clientIp(req))).success)
    throw new RequestError(429, "Too many requests.");
  return { count: await paidGiftCount() };
});
