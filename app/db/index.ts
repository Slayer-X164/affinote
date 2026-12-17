import "dotenv/config";
import { createPool, drizzle } from "drizzle-orm/postgres";

const pool = createPool(process.env.DATABASE_URL!);
export const db = drizzle({ client: pool });
