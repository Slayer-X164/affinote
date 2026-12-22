import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { getSessionUser, sessionCookie } from "@/lib/auth/session";

export async function currentUser() {
  return getSessionUser((await cookies()).get(sessionCookie)?.value);
}
export const requireAdmin = cache(async () => {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") notFound();
  return user;
});
