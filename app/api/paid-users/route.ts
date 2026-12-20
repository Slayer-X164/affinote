import { sql } from "drizzle-orm";
import { withDb } from "@/db";
import { api, RequestError } from "@/lib/checkout/access";
import { clientIp, publicLimiter, redis } from "@/lib/ratelimit";

const cacheKey = "affinote:paid-users:v1";
const ttlSeconds = 300;

async function cachedCount() {
  const value = await redis.get<number>(cacheKey).catch(() => null);
  return value !== null && Number.isSafeInteger(value) && value >= 0
    ? value
    : null;
}

async function paidCount() {
  const cached = await cachedCount();
  if (cached !== null) return cached;

  // Let one Worker fill a cold cache during a traffic spike. Bound the wait
  // in case it fails, and fall back to Postgres if the cache is unavailable.
  const refreshing = await redis
    .set(`${cacheKey}:refresh`, 1, { nx: true, ex: 5 })
    .catch(() => undefined);
  if (refreshing === null) {
    for (const delay of [150, 350, 700]) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      const count = await cachedCount();
      if (count !== null) return count;
    }
  }

  const {
    rows: [row],
  } = await withDb((db) =>
    db.execute<{ count: number }>(sql`
   select count(*)::int as count from public.template_instance
   where paid and nullif(btrim(payment_id),'') is not null`),
  );
  await redis.set(cacheKey, row.count, { ex: ttlSeconds }).catch(() => {});
  return row.count;
}

export const GET = api(async (req) => {
  if (!(await publicLimiter.limit(clientIp(req))).success)
    throw new RequestError(429, "Too many requests.");
  return { count: await paidCount() };
});
