import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const token = request.cookies.get("session_id")?.value;
  if (!token || !/^[\w-]{43}$/.test(token)) {
    return NextResponse.json(
      { user: null },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }

  try {
    const { getSessionUser } = await import("@/lib/auth/session");
    const user = await getSessionUser(token);
    return NextResponse.json(
      { user },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("auth_session_failed", error);
    return NextResponse.json(
      {
        error: "Authentication is temporarily unavailable.",
      },
      {
        status: 503,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  }
}
