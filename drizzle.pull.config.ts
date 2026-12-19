import { defineConfig } from "drizzle-kit";
import config from "./drizzle.config";

// Drizzle Kit writes a single schema.ts on pull. Keep it outside the split schema.
export default defineConfig({ ...config, out: "./.drizzle" });
