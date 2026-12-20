import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { templateInstance } from "./template-instance";

export const deliveryJobs = pgTable("delivery_jobs", {
  instanceId: uuid("instance_id")
    .primaryKey()
    .references(() => templateInstance.id),
  attempts: integer().notNull().default(0),
  nextTry: timestamp("next_try", { withTimezone: true }).notNull().defaultNow(),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  lastError: text("last_error"),
}).enableRLS();
