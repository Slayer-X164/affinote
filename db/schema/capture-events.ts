import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const captureEvents = pgTable("capture_events", {
  eventId: text("event_id").primaryKey(),
  orderId: text("order_id").notNull(),
  paymentId: text("payment_id").notNull(),
  result: text().notNull(),
  receivedAt: timestamp("received_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
}).enableRLS();
