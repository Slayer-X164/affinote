import "server-only";

import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import { runtimeDatabaseConfig } from "./connection";
import * as schema from "./schema";

export type Database = NodePgDatabase<typeof schema>;

// Keep the connection within the current Worker request.
export async function withDb<T>(run: (db: Database) => Promise<T>): Promise<T> {
  const client = new Client({
    ...(await runtimeDatabaseConfig()),
    connectionTimeoutMillis: 10_000,
  });
  await client.connect();
  try {
    return await run(drizzle(client, { schema }));
  } finally {
    await client.end();
  }
}
