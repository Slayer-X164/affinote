import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const reviews = pgTable(
  "reviews",
  {
    id: uuid().defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    templateId: text("template_id").notNull(),
    review: text().notNull(),
    stars: smallint().notNull(),
    status: text({ enum: ["pending", "approved", "rejected"] })
      .notNull()
      .default("pending"),
    showProfile: boolean("show_profile").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    unique("reviews_user_template_unique").on(t.userId, t.templateId),
    check("reviews_stars_check", sql`${t.stars} between 1 and 5`),
    check("reviews_text_check", sql`${t.review} ~ '[^[:space:]]'`),
    check(
      "reviews_status_check",
      sql`${t.status} in ('pending', 'approved', 'rejected')`,
    ),
    index("reviews_status_created_at_idx").on(t.status, t.createdAt.desc()),
    index("reviews_template_status_idx").on(t.templateId, t.status),
  ],
).enableRLS();
