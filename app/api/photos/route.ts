import { z } from "zod";
import { slug } from "@/components/templates/christmas-together/schema";
import { api, buyer, optionalBuyer, RequestError } from "@/lib/checkout/access";
import { templateFor } from "@/lib/checkout/gift-data";
import { allowCheckout, photoLimiter } from "@/lib/ratelimit";
import {
  grantPhoto,
  photoOwner,
  maxPhotoBytes,
  maxThumbBytes,
} from "@/lib/media/r2";

export const POST = api(async (req) => {
  const body = await req.json();
  const template = templateFor(body?.template);
  const user = template.isFree ? await optionalBuyer() : await buyer();
  const { field, size, thumbSize } = z
    .object({
      field: z.string(),
      size: z.number().int().positive().max(maxPhotoBytes),
      thumbSize: z.number().int().positive().max(maxThumbBytes).optional(),
    })
    .parse(body);
  const allowed =
    template.id === slug
      ? /^memory-[01]$/.test(field) && !!thumbSize
      : !thumbSize &&
        template.fields.some((f) => f.name === field && f.type === "image");
  if (!allowed) throw new RequestError(400, "Unknown photo field.");
  if (!(await allowCheckout(req, photoLimiter, user?.id)))
    throw new RequestError(429, "Please wait before uploading more photos.");
  return grantPhoto(
    template.id,
    await photoOwner(user?.id, true),
    size,
    thumbSize,
  );
});
