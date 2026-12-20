import { Socket } from "node:net";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type HyperdriveBinding = {
  connectionString: string;
};

async function hyperdriveUrl() {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as unknown as { HYPERDRIVE?: HyperdriveBinding }).HYPERDRIVE
      ?.connectionString;
  } catch {
    // `next dev` and direct Node scripts do not have a Cloudflare context.
    return undefined;
  }
}

function directDatabaseUrl() {
  const value = process.env.DATABASE_URL;
  if (!value) throw new Error("DATABASE_URL is required to connect to Postgres");

  const url = new URL(value);
  if (url.hostname.endsWith(".pooler.supabase.com")) {
    url.searchParams.set("sslmode", "verify-full");
    // The local CLI uses Supabase's CA. Workers handle TLS through their socket API.
    if (globalThis.navigator?.userAgent !== "Cloudflare-Workers") {
      url.searchParams.set("sslrootcert", "./db/supabase-ca.crt");
    }
  }
  return url.toString();
}

// Synchronous local resolver used by Drizzle Kit and Node scripts.
export function databaseUrl() {
  return directDatabaseUrl();
}

export async function runtimeDatabaseConfig() {
  const connectionString = await hyperdriveUrl();
  if (!connectionString) return { connectionString: directDatabaseUrl() };

  // Hyperdrive handles origin TLS. Use the Worker's native TCP socket for
  // the local binding, avoiding pg-cloudflare's cancelled reads on close.
  return { connectionString, stream: () => new Socket() };
}
