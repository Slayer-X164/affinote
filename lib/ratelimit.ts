import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export const createInstanceLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  prefix: "ratelimit_create_instance",
});

export const paymentLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  prefix: "ratelimit_payment",
});

export const invoiceLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(40, "1 m"),
  prefix: "ratelimit_invoice",
});

export const reviewLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 h"),
  prefix: "ratelimit_reviews",
});

export const contactLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "1 m"),
  prefix: "ratelimit_contact",
});

export const photoLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(15, "1 m"),
  prefix: "ratelimit_photos",
});
const checkoutIp = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(180, "1 m"),
  prefix: "checkout_ip",
});
export const publicLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(300, "1 m"),
  prefix: "catalog_ip",
});
export function clientIp(req: Request) {
  return (
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}
export async function allowCheckout(
  req: Request,
  limiter: Ratelimit,
  owner?: string,
) {
  const ip = clientIp(req);
  const [account, network] = await Promise.all([
    limiter.limit(owner ?? ip),
    checkoutIp.limit(ip),
  ]);
  return account.success && network.success;
}
