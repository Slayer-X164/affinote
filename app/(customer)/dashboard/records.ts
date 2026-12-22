import "server-only";

import {products} from "@/lib/admin/store";
import {withDb} from "@/db";
import { getAccountGifts, type GiftView } from "@/lib/account-gifts";
import { getCustomer } from "./customer";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export async function getDashboardRecords(view: GiftView = "all") {
  const user = await getCustomer();
  const [rows,Templates]=await Promise.all([getAccountGifts(user,view),withDb(products)]);
  const gifts = rows.map(
    ({
      id,
      templateId,
      createdAt,
      recipient,
      paid,
      hasPayment,
      hasOrder,
      editable,
    }) => {
      const template = Templates.find((entry) => entry.id === templateId);
      const status = paid
        ? "Live"
        : hasOrder || hasPayment
          ? "Pending"
          : "Draft";
      const date = createdAt
        ? new Date(editable ? createdAt : createdAt.replace(" ", "T") + "Z")
        : null;
      const title = template?.title ?? templateId.replace(/[-_]/g, " ");
      return {
        id,
        editable,
        title: recipient?.trim() ? `${title} for ${recipient.trim()}` : title,
        image: !template
          ? "/dashboard/gift.svg"
          : templateId === "christmas-together"
            ? template.previewImg
            : template.image,
        date: date?.toISOString() ?? "",
        displayDate: date ? dateFormat.format(date) : "Date unavailable",
        status,
        purchase: paid && hasPayment,
        href: editable
          ? `/edit/${templateId}?from=dashboard&draft=${id}`
          : paid
            ? `/v/${id}`
            : status === "Pending"
              ? `/success?instance=${id}`
              : `/payment?instance=${id}&template_id=${encodeURIComponent(templateId)}`,
      } as const;
    },
  );
  return {
    gifts: gifts.filter((gift) => gift.status !== "Draft"),
    published: gifts.filter((gift) => gift.status === "Live"),
    drafts: gifts
      .filter((gift) => gift.status === "Draft")
      .sort((a, b) => b.date.localeCompare(a.date)),
    orders: gifts.filter((gift) => gift.purchase),
  };
}

export type GiftRecord = Awaited<
  ReturnType<typeof getDashboardRecords>
>["gifts"][number];
