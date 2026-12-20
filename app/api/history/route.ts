import { linkGooglePurchases } from "@/lib/account-gifts";
import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { withDb } from "@/db";
import { templateInstance } from "@/db/schema";
import { getSessionUser, sessionCookie } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const headers = { "Cache-Control": "private, no-store" };
  const user = await getSessionUser(request.cookies.get(sessionCookie)?.value);
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to view your gifts." },
      { status: 401, headers },
    );
  }

  const page = Number(request.nextUrl.searchParams.get("page") ?? 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 10000)
    return NextResponse.json(
      { error: "Invalid page" },
      { status: 400, headers },
    );
  const gifts = await withDb(async (db) => {
    await linkGooglePurchases(db, user.id, user.email);
    return db
      .select({
        id: templateInstance.id,
        template_id: templateInstance.templateId,
        created_at: templateInstance.createdAt,
      })
      .from(templateInstance)
      .where(
        and(
          eq(templateInstance.userId, user.id),
          eq(templateInstance.paid, true),
        ),
      )
      .orderBy(desc(templateInstance.createdAt), desc(templateInstance.id))
      .limit(25)
      .offset((page - 1) * 25);
  });
  return NextResponse.json(gifts, { headers });
}
