import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  foreignKey,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { templateInstance } from "./template-instance";

export const paymentAttempts = pgTable(
  "payment_attempts",
  {
    id: uuid().defaultRandom().primaryKey(),
    instanceId: uuid("instance_id")
      .notNull(),
    orderId: text("order_id"),
    amount: integer(),
    currency: text().notNull().default("INR"),
    state: text().notNull(),
    legacy: boolean().notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    checkAfter: timestamp("check_after", { withTimezone: true })
      .notNull()
      .default(sql`(now() + '00:02:00'::interval)`),
  },
  (t) => [
    unique("payment_attempts_order_id_key").on(t.orderId),
    foreignKey({
      columns: [t.instanceId],
      foreignColumns: [templateInstance.id],
      name: "payment_attempts_instance_id_fkey",
    }),
    check("payment_attempts_amount_check", sql`amount > 0`),
    check(
      "payment_attempts_currency_check",
      sql`currency = 'INR'::text`,
    ),
    check(
      "payment_attempts_state_check",
      sql`state = ANY (ARRAY['creating'::text, 'pending'::text, 'captured'::text, 'failed'::text, 'review'::text])`,
    ),
    check(
      "payment_attempts_check",
      sql`legacy OR (amount IS NOT NULL)`,
    ),
    uniqueIndex("active_attempt")
      .using("btree", t.instanceId.asc().nullsLast().op("uuid_ops"))
      .where(
        sql`(state = ANY (ARRAY['creating'::text, 'pending'::text, 'captured'::text, 'review'::text]))`,
      ),
    index("due_attempt")
      .using("btree", t.checkAfter.asc().nullsLast().op("timestamptz_ops"))
      .where(sql`(state = ANY (ARRAY['creating'::text, 'pending'::text]))`),
  ],
).enableRLS();
