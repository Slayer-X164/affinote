import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser, sessionCookie } from "@/lib/auth/session";

export const getCustomer = cache(async () => {
  const token = (await cookies()).get(sessionCookie)?.value;
  const user = await getSessionUser(token);
  if (!user) redirect("/login");
  return user;
});
