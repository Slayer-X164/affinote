import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

// OpenNext initializes Wrangler's local proxy before it reads project .env files.
const binding = "CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE";
const [command, ...args] = process.argv.slice(2);

if (command === "preview") {
  const local = {};
  for (const file of [".env", ".env.local"]) {
    if (existsSync(file)) Object.assign(local, parseEnv(readFileSync(file, "utf8")));
  }
  const value =
    process.env[binding] || local[binding] || process.env.DATABASE_URL || local.DATABASE_URL;
  if (!value) {
    console.error(`Set DATABASE_URL or ${binding} in .env before running preview.`);
    process.exit(1);
  }

  const url = URL.canParse(value) ? new URL(value) : null;
  if (!url || !["postgres:", "postgresql:"].includes(url.protocol)) {
    console.error("Preview requires a valid PostgreSQL connection URL.");
    process.exit(1);
  }
  if (
    url.hostname.endsWith(".pooler.supabase.com") ||
    url.hostname.endsWith(".supabase.co")
  ) {
    // Miniflare handles TLS to the origin, with Node verifying the certificate.
    url.searchParams.set("sslmode", "require");
    process.env.NODE_EXTRA_CA_CERTS ||= "db/supabase-ca.crt";
  }
  process.env[binding] = url.href;
} else if (command === "deploy") {
  // Deployment only inspects the proxy. The deployed Worker uses the binding ID.
  process.env[binding] = "postgresql://unused:unused@127.0.0.1:5432/unused";
}

const result = spawnSync("opennextjs-cloudflare", [command, ...args], {
  stdio: "inherit",
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
