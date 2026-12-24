import {
  foreignKey,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const giftDrafts = pgTable(
  "gift_drafts",
  {
    id: uuid().primaryKey(),
    userId: uuid("user_id").notNull(),
    templateId: text("template_id").notNull(),
    data: jsonb().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("gift_draft_owner").using(
      "btree",
      t.userId.asc().nullsLast().op("uuid_ops"),
      t.updatedAt.desc().nullsFirst().op("timestamptz_ops"),
    ),
    foreignKey({
      columns: [t.userId],
      foreignColumns: [users.id],
      name: "gift_drafts_user_id_fkey",
    }),
  ],
).enableRLS();
