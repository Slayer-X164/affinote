import { sql } from "drizzle-orm";
import { withDb } from "@/db";
import { api, RequestError } from "@/lib/checkout/access";
import { templateFor } from "@/lib/checkout/gift-data";
import { clientIp, publicLimiter } from "@/lib/ratelimit";

export const POST = api(async (req) => {
  if (!(await publicLimiter.limit(clientIp(req))).success)
    throw new RequestError(429, "Too many requests.");
  const template = templateFor((await req.json())?.template_id);
  const {
    rows: [row],
  } = await withDb((db) =>
    db.execute<{ price: number }>(
      sql`select price::float8 as price from public.templates where template_id=${template.id}`,
    ),
  );
  if (!row) throw new RequestError(404, "Price unavailable.");
  return row;
}, false);
