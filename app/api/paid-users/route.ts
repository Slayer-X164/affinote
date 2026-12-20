import { sql } from "drizzle-orm";
import { withDb } from "@/db";
import { api, RequestError } from "@/lib/checkout/access";
import { clientIp, publicLimiter } from "@/lib/ratelimit";

export const GET = api(async (req) => {
  if (!(await publicLimiter.limit(clientIp(req))).success)
    throw new RequestError(429, "Too many requests.");
  const {
    rows: [row],
  } = await withDb((db) =>
    db.execute<{ count: number }>(sql`
   select count(*)::int as count from public.template_instance
   where paid and nullif(btrim(payment_id),'') is not null`),
  );
  return row;
});
