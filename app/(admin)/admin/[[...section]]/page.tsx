import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/access";
import { sections } from "@/lib/admin/model";
import { z } from "zod";
import Records from "../Records";
import Reports from "../Reports";
import Templates from "../Templates";
import { ContentEditor, Settings } from "../Preferences";
import Reviews from "../Reviews";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ section?: string[] }>;
  searchParams: Promise<{
    q?: string;
    new?: string;
    customer?: string;
    level?: string;
  }>;
}) {
  const user = await requireAdmin();
  const path = (await params).section ?? [];
  const section = z.enum(sections).safeParse(path[0] ?? "dashboard");
  if (!section.success || path.length > 1) notFound();
  const search = await searchParams;
  const page = section.data;
  const customer =
    page === "orders"
      ? z.uuid().optional().safeParse(search.customer)
      : undefined;
  if (customer && !customer.success) notFound();
  const level = page === "logs" && search.level === "Error" ? "Error" : "";
  const initial = typeof search.q === "string" ? search.q.slice(0, 255) : "";
  switch (page) {
    case "dashboard":
    case "analytics":
      return (
        <Reports
          key={page}
          dashboard={page === "dashboard"}
          name={(user.name || user.email.split("@")[0]).split(" ")[0]}
        />
      );
    case "orders":
    case "customers":
    case "logs":
      return (
        <Records
          key={JSON.stringify([page, initial, customer?.data, level])}
          kind={page}
          initial={initial}
          customer={customer?.data}
          level={level}
        />
      );
    case "reviews":
      return <Reviews />;
    case "templates":
      return <Templates create={search.new === "1"} />;
    case "settings":
      return <Settings />;
    case "content-editor":
      return <ContentEditor />;
  }
}
