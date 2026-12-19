export function databaseUrl() {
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
