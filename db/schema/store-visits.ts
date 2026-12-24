import { pgTable, text, date, uuid, primaryKey } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
export const storeVisits = pgTable(
  "store_visits",
  {
    day: date()
      .notNull()
      .default(sql`((now() AT TIME ZONE 'Asia/Kolkata'::text))::date`),
    visit: uuid().notNull(),
    template: text().notNull(),
    source: text().notNull(),
  },
  (t) => [
    primaryKey({
      columns: [t.day, t.visit, t.template],
      name: "store_visits_pkey",
    }),
  ],
).enableRLS();
