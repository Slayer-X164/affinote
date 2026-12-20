import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { templateInstance } from "./template-instance";

export const paymentAttempts = pgTable(
  "payment_attempts",
  {
    id: uuid().defaultRandom().primaryKey(),
    instanceId: uuid("instance_id")
      .notNull()
      .references(() => templateInstance.id),
    orderId: text("order_id").unique(),
    amount: integer(),
    currency: text().notNull().default("INR"),
    state: text().notNull(),
    legacy: boolean().notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    checkAfter: timestamp("check_after", { withTimezone: true })
      .notNull()
      .default(sql`now()+interval '2 minutes'`),
  },
  (t) => [
    check("payment_attempts_amount_check", sql`${t.amount}>0`),
    check("payment_attempts_currency_check", sql`${t.currency}='INR'`),
    check(
      "payment_attempts_state_check",
      sql`${t.state} in ('creating','pending','captured','failed','review')`,
    ),
    check(
      "payment_attempts_check",
      sql`${t.legacy} or ${t.amount} is not null`,
    ),
    uniqueIndex("active_attempt")
      .on(t.instanceId)
      .where(sql`${t.state} in ('creating','pending','captured','review')`),
    index("due_attempt")
      .on(t.checkAfter)
      .where(sql`${t.state} in ('creating','pending')`),
  ],
).enableRLS();
