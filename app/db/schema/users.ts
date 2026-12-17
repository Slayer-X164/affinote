import {
  pgTable,
  timestamp,
  uuid,
  varchar,
  pgEnum,
  text
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role_enum", ["CUSTOMER", "ADMIN"]);
export const usersTable = pgTable.withRLS("users", {
  id: uuid("id")
    .primaryKey()
    .defaultRandom(),
  name: varchar({ length: 255 }),
  email: varchar({ length: 255 }).notNull().unique(),
  avatar: text(),
  role: userRoleEnum("role").notNull().default("CUSTOMER"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at", { withTimezone: true, mode: "date" }),
});
