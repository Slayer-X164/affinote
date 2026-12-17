import {
  pgTable,
  pgEnum,
  uuid,
  text,
  jsonb,
  boolean,
  timestamp,
  index,
  primaryKey,
  pgPolicy,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { usersTable } from "./users";

export const templateInstance = pgTable.withRLS(
  "template_instance",
  {
    id: uuid().defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => usersTable.id, {
      onDelete: "restrict",
    }),
    templateId: text("template_id").notNull(),
    data: jsonb(),
    paid: boolean().default(false).notNull(),
    createdAt: timestamp("created_at").default(sql`now()`),
    visitorId: text("visitor_id"),
    paymentId: text("payment_id"),
    razorpayOrderId: text("razorpay_order_id"),
    email: text(),
  },
  (table) => [
    index("template_instance_user_id_idx").on(table.userId),
    index("template_instance_created_at_idx").using(
      "btree",
      table.createdAt.asc().nullsLast(),
    ),
    index("template_instance_paid_idx").using(
      "btree",
      table.paid.asc().nullsLast(),
    ),
    index("template_instance_template_id_idx").using(
      "btree",
      table.templateId.asc().nullsLast(),
    ),

    pgPolicy("Anyone can read templates", {
      for: "select",
      to: ["anon"],
      using: sql`true`,
    }),
  ],
);
