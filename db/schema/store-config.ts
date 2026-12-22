import { pgTable, text, jsonb, timestamp } from "drizzle-orm/pg-core";
export const storeConfig = pgTable("store_config", {
  key: text().primaryKey(),
  value: jsonb().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
}).enableRLS();
