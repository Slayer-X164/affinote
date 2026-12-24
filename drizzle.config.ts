import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import { databaseUrl } from "./db/connection";

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema/index.ts",
  out: "./db/migrations",
  schemaFilter: ["public"],
  tablesFilter: [
    "users", "store_config", "store_visits", "admin_activity",
    "auth_identities",
    "sessions",
    "template_instance",
    "reviews",
    "gift_drafts",
    "payment_attempts",
    "capture_events",
    "delivery_jobs",
  ],
  dbCredentials: process.env.DATABASE_URL ? { url: databaseUrl() } : undefined,
  strict: true,
});
