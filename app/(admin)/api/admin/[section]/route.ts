import { RequestError } from "@/lib/checkout/access";
import { withDb } from "@/db";
import { currentUser } from "@/lib/admin/access";
import { sections } from "@/lib/admin/model";
import { read } from "@/lib/admin/queries";
import { write } from "@/lib/admin/write";
import { z } from "zod";
type Context = { params: Promise<{ section: string }> };
async function handle(request: Request, context: Context) {
  const json = (body: unknown, status = 200) =>
    Response.json(body, {
      status,
      headers: { "Cache-Control": "private, no-store" },
    });
  try {
    const user = await currentUser();
    if (!user) return json({ error: "Sign in required." }, 401);
    if (user.role !== "ADMIN")
      return json({ error: "Admin access required." }, 403);
    const page = z.enum(sections).safeParse((await context.params).section);
    if (!page.success) return json({ error: "Page unavailable." }, 404);
    if (request.method === "GET" || request.method === "HEAD") {
      const data = await withDb((db) =>
        read(db, page.data, new URL(request.url).searchParams),
      );
      return json(data);
    }
    if (
      request.headers.get("origin") !==
      new URL(process.env.NEXT_PUBLIC_BASE_URL!).origin
    )
      return json({ error: "Invalid origin." }, 403);
    if (!request.headers.get("content-type")?.startsWith("application/json"))
      return json({ error: "Expected JSON." }, 415);
    const raw = await request.text();
    if (raw.length > 320000)
      return json({ error: "Upload a smaller file." }, 413);
    const body = JSON.parse(raw);
    return json(await withDb((db) => write(db, user.id, page.data, body)));
  } catch (e) {
    if (e instanceof SyntaxError || e instanceof z.ZodError)
      return json({ error: "Check the fields and try again." }, 400);
    if (e instanceof RequestError) return json({ error: e.message }, e.status);
    console.error(
      "admin_request_failed",
      e instanceof Error ? e.name : "unknown",
    );
    return json({ error: "Admin data is unavailable. Please retry." }, 503);
  }
}
export { handle as GET, handle as POST };
