import { and, eq, isNull } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { withDb } from "@/db";
import { templateInstance as gifts } from "@/db/schema";
import { uuid } from "@/lib/checkout/access";
import type { CheckoutPageProps } from "@/lib/checkout/page";
import Success from "./component/Success";

export default async function FreeGift({ searchParams }: CheckoutPageProps) {
  const { instance } = await searchParams;
  if (!instance || !uuid.safeParse(instance).success) notFound();
  const [gift] = await withDb((db) =>
    db
      .select({ id: gifts.id })
      .from(gifts)
      .where(
        and(
          eq(gifts.id, instance),
          eq(gifts.paid, true),
          isNull(gifts.paymentId),
          isNull(gifts.razorpayOrderId),
        ),
      ),
  );
  if (!gift) notFound();
  return (
    <Suspense>
      <Success />
    </Suspense>
  );
}
