import { sql } from "drizzle-orm";
import {
  boolean,
  foreignKey,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const templateInstance = pgTable(
  "template_instance",
  {
    id: uuid().defaultRandom().primaryKey(),
    templateId: text("template_id").notNull(),
    data: jsonb(),
    paid: boolean().default(false).notNull(),
    createdAt: timestamp("created_at", { mode: "string" }).defaultNow(),
    visitorId: text("visitor_id"),
    paymentId: text("payment_id"),
    razorpayOrderId: text("razorpay_order_id"),
    email: text(),
    userId: uuid("user_id"),
    checkoutKey: uuid("checkout_key"),
    legacyGuest: boolean("legacy_guest").notNull().default(false),
    linkedAt: timestamp("linked_at", { withTimezone: true }),
    linkReason: text("link_reason"),
  },
  (table) => [
    uniqueIndex("instance_checkout_key").on(table.userId, table.checkoutKey),
    uniqueIndex("instance_payment")
      .on(table.paymentId)
      .where(sql`nullif(btrim(${table.paymentId}),'') is not null`),
    uniqueIndex("instance_order")
      .on(table.razorpayOrderId)
      .where(sql`nullif(btrim(${table.razorpayOrderId}),'') is not null`),
    index("instance_history").on(
      table.userId,
      table.createdAt.desc().nullsLast(),
      table.id.desc(),
    ),
    index("template_instance_user_id_idx").on(table.userId),
    index("template_instance_unowned_email_idx")
      .on(sql`lower(btrim(${table.email}))`)
      .where(sql`${table.userId} is null and ${table.paid}`),
    index("template_instance_paid_idx").on(table.paid),
    index("template_instance_created_at_idx").on(table.createdAt),
    index("template_instance_template_id_idx").on(table.templateId),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "template_instance_user_id_users_id_fkey",
    }).onDelete("restrict"),
  ],
).enableRLS();
