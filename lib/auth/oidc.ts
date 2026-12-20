import "server-only";

import * as client from "openid-client";

let oidcConfig: client.Configuration | null = null;

export function googleCallbackUrl() {
  const url = new URL("/api/auth/google/callback", process.env.NEXT_PUBLIC_BASE_URL);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) {
    throw new Error("Google sign-in requires HTTPS outside local development.");
  }
  return url;
}

export async function getOidcConfig(): Promise<client.Configuration> {
  if (oidcConfig) return oidcConfig;

  const issuer = process.env.OIDC_ISSUER_URL || "https://accounts.google.com";
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("OIDC configuration is missing in environment variables.");
  }

  const issuerUrl = new URL(issuer);
  if (issuerUrl.href !== "https://accounts.google.com/") {
    throw new Error("Invalid Google OIDC issuer.");
  }

  oidcConfig = await client.discovery(issuerUrl, clientId, clientSecret);
  client.enableNonRepudiationChecks(oidcConfig);
  return oidcConfig;
}
