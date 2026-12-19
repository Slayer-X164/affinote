import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import { databaseUrl } from "./db/connection";

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema/index.ts",
  out: "./db/migrations",
  schemaFilter: ["public"],
  tablesFilter: ["users", "auth_identities", "sessions"],
  dbCredentials: process.env.DATABASE_URL ? { url: databaseUrl() } : undefined,
  strict: true,
});
