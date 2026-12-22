import { storefront } from "@/lib/admin/store";
import { api, RequestError } from "@/lib/checkout/access";
import { templateFor } from "@/lib/checkout/gift-data";
import { clientIp, publicLimiter } from "@/lib/ratelimit";

export const POST = api(async (req) => {
  if (!(await publicLimiter.limit(clientIp(req))).success)
    throw new RequestError(429, "Too many requests.");
  const template = templateFor((await req.json())?.template_id);
  const { prefs, items } = await storefront();
  const item = items.find((entry) => entry.id === template.id);
  if (prefs.maintenance || !item)
    throw new RequestError(404, "Price unavailable.");
  return { price: item.price };
}, false);
