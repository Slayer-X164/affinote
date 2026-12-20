import { and, eq } from "drizzle-orm";
import { withDb } from "@/db";
import { templateInstance as gifts } from "@/db/schema";
import { optionalBuyer, uuid } from "@/lib/checkout/access";
import { includesPhoto } from "@/lib/media/references";
import { photoOwner, readPhoto } from "@/lib/media/r2";
import { promoteGiftPhotos } from "@/lib/media/promote";

function unavailable(status = 404) {
  return new Response(null, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!uuid.safeParse(id).success) return unavailable();
  const query = new URL(req.url).searchParams;
  const gift = query.get("gift");
  try {
    let owner: string | undefined;
    let canPromote = false;
    if (gift !== null) {
      if (!uuid.safeParse(gift).success) return unavailable();
      const [row] = await withDb((db) =>
        db
          .select({
            template: gifts.templateId,
            data: gifts.data,
            userId: gifts.userId,
          })
          .from(gifts)
          .where(and(eq(gifts.id, gift), eq(gifts.paid, true))),
      );
      if (!row || !includesPhoto(row.template, row.data, "/api/media/" + id))
        return unavailable();
      canPromote = !!row.userId;
    } else {
      const user = await optionalBuyer();
      if (!user) return unavailable();
      owner = await photoOwner(user.id);
    }
    const thumb = query.get("thumb") === "1";
    let photo = await readPhoto(id, thumb);
    // Gifts paid before capture-promotion was deployed can still have valid
    // staged objects. Repair those references on the first recipient request.
    if (!photo.ok && gift !== null && canPromote) {
      await promoteGiftPhotos(gift);
      photo = await readPhoto(id, thumb);
    }
    if (
      !photo.ok ||
      (owner && photo.headers.get("x-amz-meta-owner") !== owner)
    ) {
      await photo.body?.cancel();
      return unavailable();
    }
    return new Response(photo.body, {
      headers: {
        "Content-Type": "image/webp",
        "X-Content-Type-Options": "nosniff",
        "Cross-Origin-Resource-Policy": "same-origin",
        "Cache-Control": gift ? "private, max-age=3600" : "private, no-store",
      },
    });
  } catch {
    console.error("gift_photo_unavailable");
    return unavailable(503);
  }
}
