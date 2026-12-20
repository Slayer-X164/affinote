import "server-only";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getSessionUser, sessionCookie } from "@/lib/auth/session";
import { ownedGift, RequestError, uuid } from "./access";

export type CheckoutPageProps = {
  searchParams: Promise<{ instance?: string }>;
};

export async function checkoutPage(
  { searchParams }: CheckoutPageProps,
  page: "payment" | "success",
) {
  const { instance } = await searchParams;
  if (!uuid.safeParse(instance).success || !instance) notFound();
  const user = await getSessionUser(
    (await cookies()).get(sessionCookie)?.value,
  );
  if (!user)
    redirect(
      "/api/auth/google?returnTo=" +
        encodeURIComponent(`/${page}?instance=${instance}`),
    );
  try {
    return await ownedGift(user.id, instance);
  } catch (e) {
    if (e instanceof RequestError && e.status === 404) notFound();
    throw e;
  }
}
