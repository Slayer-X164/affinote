import { usersTable } from "../db/schema/users";
import {db} from "@/app/db/index"
export const seedUsers: (typeof usersTable.$inferInsert)[] = [
  "Aarav Mehta",
  "Maya Chen",
  "Kabir Shah",
  "Sofia Reyes",
  "Ishaan Rao",
  "Zara Khan",
  "Noah Brooks",
  "Ananya Patel",
  "Leo Kim",
  "Priya Nair",
].map((name) => ({
  name,
  email: `${name.toLowerCase().replaceAll(" ", ".")}@example.com`,
  avatar: "/dashboard/avatar.webp",
}));

await db.insert(usersTable).values(seedUsers).onConflictDoNothing().returning();