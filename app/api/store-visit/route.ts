import { z } from "zod";
import { withDb } from "@/db";
import { storeVisits } from "@/db/schema";
import { api, RequestError } from "@/lib/checkout/access";
import { clientIp, publicLimiter } from "@/lib/ratelimit";
import { products } from "@/lib/admin/store";
export const POST = api(async (req) => {
  if (!(await publicLimiter.limit(clientIp(req))).success)
    throw new RequestError(429, "Try later.");
  const data = z
    .strictObject({
      visit: z.uuid(),
      source: z.enum(["Direct", "Instagram", "Google", "Other"]),
      template: z.string().max(100),
    })
    .parse(await req.json());
  await withDb(async (db) => {
    if (
      data.template &&
      !(await products(db)).some((t) => t.published && t.id === data.template)
    )
      throw new RequestError(404, "Unknown template.");
    await db.insert(storeVisits).values(data).onConflictDoNothing();
  });
  return { ok: true };
});
