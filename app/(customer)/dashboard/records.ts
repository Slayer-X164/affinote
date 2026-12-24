import "server-only";

import { eq } from "drizzle-orm";
import { products } from "@/lib/admin/store";
import { withDb } from "@/db";
import { reviews } from "@/db/schema";
import {
  getAccountGifts,
  getAccountOrders,
  type GiftView,
} from "@/lib/account-gifts";
import { getCustomer } from "./customer";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function describeGift(
  templates: Awaited<ReturnType<typeof products>>,
  templateId: string,
  recipient: string | null,
) {
  const template = templates.find((entry) => entry.id === templateId);
  const title = template?.title ?? templateId.replace(/[-_]/g, " ");
  return {
    title: recipient?.trim() ? `${title} for ${recipient.trim()}` : title,
    image: template?.image ?? "/dashboard/gift.svg",
  };
}

const orderDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});
const orderTime = new Intl.DateTimeFormat("en-US", {
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export async function getDashboardOrders() {
  const user = await getCustomer();
  const [rows, templates] = await Promise.all([
    getAccountOrders(user),
    withDb(products),
  ]);
  const orders = rows.map(
    ({ id, templateId, recipient, createdAt, orderId, paymentId, amount }) => {
      const date = createdAt
        ? new Date(createdAt.replace(" ", "T") + "Z")
        : null;
      return {
        id,
        ...describeGift(templates, templateId, recipient),
        // Keep the provider's unique, case-sensitive reference across visits and filters.
        reference: (orderId || paymentId),
        paymentId,
        amount,
        date: date?.toISOString() ?? "",
        displayDate: date ? orderDate.format(date) : "Date unavailable",
        displayTime: date ? orderTime.format(date) : "",
        href: `/v/${id}`,
      };
    },
  );
  return {
    orders,
    buyer: { name: user.name, email: user.email },
    asOf: Date.now(),
  };
}

export type OrderHistory = Awaited<ReturnType<typeof getDashboardOrders>>;
export type Order = OrderHistory["orders"][number];

export async function getDashboardRecords(view: GiftView = "all") {
  const user = await getCustomer();
  const [rows, templates, submittedReviews] = await Promise.all([
    getAccountGifts(user, view),
    withDb(products),
    withDb((db) =>
      db
        .select({ templateId: reviews.templateId })
        .from(reviews)
        .where(eq(reviews.userId, user.id)),
    ),
  ]);
  const reviewable = new Map(
    rows
      .filter((gift) => gift.paid && gift.hasPayment)
      .map((gift) => [
        gift.templateId,
        {
          templateId: gift.templateId,
          title: describeGift(templates, gift.templateId, null).title,
        },
      ]),
  );
  const reviewedTemplateIds = new Set(
    submittedReviews.map(({ templateId }) => templateId),
  );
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
      const status = paid
        ? "Live"
        : hasOrder || hasPayment
          ? "Pending"
          : "Draft";
      const date = createdAt
        ? new Date(editable ? createdAt : createdAt.replace(" ", "T") + "Z")
        : null;
      return {
        id,
        editable,
        ...describeGift(templates, templateId, recipient),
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
    review: {
      options: [...reviewable.values()].map((option) => ({
        ...option,
        reviewed: reviewedTemplateIds.has(option.templateId),
      })),
    },
  };
}

export type GiftRecord = Awaited<
  ReturnType<typeof getDashboardRecords>
>["gifts"][number];
