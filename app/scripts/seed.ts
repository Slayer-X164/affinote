import { users } from "../db/schema/users";
import {db} from "@/app/db/index"
export const seedUsers: (typeof users.$inferInsert)[] = [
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

await db.insert(users).values(seedUsers).onConflictDoNothing().returning();