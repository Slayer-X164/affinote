import {
  foreignKey,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { templateInstance } from "./template-instance";

export const deliveryJobs = pgTable(
  "delivery_jobs",
  {
    instanceId: uuid("instance_id").primaryKey(),
    attempts: integer().notNull().default(0),
    nextTry: timestamp("next_try", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    lastError: text("last_error"),
  },
  (table) => [
    foreignKey({
      columns: [table.instanceId],
      foreignColumns: [templateInstance.id],
      name: "delivery_jobs_instance_id_fkey",
    }),
  ],
).enableRLS();
