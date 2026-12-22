import { pgTable, text, date, uuid, primaryKey } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
export const storeVisits = pgTable(
  "store_visits",
  {
    day: date()
      .notNull()
      .default(sql`(now() at time zone 'Asia/Kolkata')::date`),
    visit: uuid().notNull(),
    template: text().notNull(),
    source: text().notNull(),
  },
  (t) => [primaryKey({ columns: [t.day, t.visit, t.template] })],
).enableRLS();
