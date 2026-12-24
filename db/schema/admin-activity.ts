import {
  foreignKey,
  pgTable,
  text,
  jsonb,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const adminActivity = pgTable(
  "admin_activity",
  {
    id: uuid().primaryKey().defaultRandom(),
    actor: uuid().notNull(),
    action: text().notNull(),
    reference: text().notNull(),
    revision: jsonb(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    foreignKey({
      columns: [table.actor],
      foreignColumns: [users.id],
      name: "admin_activity_actor_fkey",
    }),
  ],
).enableRLS();
