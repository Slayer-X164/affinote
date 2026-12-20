import { revokeSession, sessionCookie } from "@/lib/auth/session";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const origin = new URL(process.env.NEXT_PUBLIC_BASE_URL!).origin;
  if (request.headers.get("origin") !== origin) {
    return new NextResponse(null, { status: 403 });
  }

  await revokeSession(request.cookies.get(sessionCookie)?.value);
  const response = new NextResponse(null, { status: 204 });
  response.headers.set("Cache-Control", "private, no-store");
  response.cookies.delete(sessionCookie);
  return response;
}
