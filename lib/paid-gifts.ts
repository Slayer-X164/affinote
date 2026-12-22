import "server-only";
import { sql } from "drizzle-orm";
import { withDb, type Database } from "@/db";
import { redis } from "@/lib/ratelimit";

const cacheKey = "affinote:paid-users:v1";
const ttlSeconds = 300;

async function cachedCount() {
  const value = await redis.get<number>(cacheKey).catch(() => null);
  return value !== null && Number.isSafeInteger(value) && value >= 0
    ? value
    : null;
}

// Count each paid gift once, including guest purchases made before order IDs were stored.
export const paidGift = sql`g.paid is true and nullif(btrim(g.payment_id),'') is not null`;

async function readCount(db: Database) {
  const {
    rows: [row],
  } = await db.execute<{ count: number }>(
    sql`select count(*)::int as count from public.template_instance g where ${paidGift}`,
  );
  return row.count;
}

export async function paidGiftCount(db?: Database) {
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

  const count = await (db ? readCount(db) : withDb(readCount));
  await redis.set(cacheKey, count, { ex: ttlSeconds }).catch(() => {});
  return count;
}
