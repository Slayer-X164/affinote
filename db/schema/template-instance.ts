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
    uniqueIndex("instance_checkout_key").using(
      "btree",
      table.userId.asc().nullsLast().op("uuid_ops"),
      table.checkoutKey.asc().nullsLast().op("uuid_ops"),
    ),
    uniqueIndex("instance_payment")
      .using("btree", table.paymentId.asc().nullsLast().op("text_ops"))
      .where(sql`(NULLIF(btrim(payment_id), ''::text) IS NOT NULL)`),
    uniqueIndex("instance_order")
      .using("btree", table.razorpayOrderId.asc().nullsLast().op("text_ops"))
      .where(sql`(NULLIF(btrim(razorpay_order_id), ''::text) IS NOT NULL)`),
    index("instance_history").using(
      "btree",
      table.userId.asc().nullsLast().op("uuid_ops"),
      table.createdAt.desc().nullsLast().op("timestamp_ops"),
      table.id.desc().nullsFirst().op("uuid_ops"),
    ),
    index("template_instance_user_id_idx").using(
      "btree",
      table.userId.asc().nullsLast().op("uuid_ops"),
    ),
    index("template_instance_unowned_email_idx")
      .using("btree", sql`lower(btrim(email))`)
      .where(sql`((user_id IS NULL) AND paid)`),
    index("template_instance_paid_idx").using(
      "btree",
      table.paid.asc().nullsLast().op("bool_ops"),
    ),
    index("template_instance_created_at_idx").using(
      "btree",
      table.createdAt.asc().nullsLast().op("timestamp_ops"),
    ),
    index("template_instance_template_id_idx").using(
      "btree",
      table.templateId.asc().nullsLast().op("text_ops"),
    ),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "template_instance_user_id_users_id_fkey",
    }).onDelete("restrict"),
  ],
).enableRLS();
