import { returnPath, failedPath } from "@/lib/auth/return-path";
import { getOidcConfig, googleCallbackUrl } from "@/lib/auth/oidc";
import { NextResponse } from "next/server";
import * as client from "openid-client";

export async function GET(request: Request) {
  const target = returnPath(new URL(request.url).searchParams.get("returnTo"));
  const redirectUri = googleCallbackUrl();
  let config: client.Configuration;
  try {
    config = await getOidcConfig();
  } catch {
    const location = target.startsWith("/edit/")
      ? failedPath(target)
      : "/login?error=unavailable";
    const unavailable = NextResponse.redirect(
      new URL(location, redirectUri),
      303,
    );
    unavailable.headers.set("Cache-Control", "private, no-store");
    return unavailable;
  }
  const codeVerifier = client.randomPKCECodeVerifier();
  const state = client.randomState();
  const nonce = client.randomNonce();

  const authUrl = client.buildAuthorizationUrl(config, {
    redirect_uri: redirectUri.href,
    scope: "openid email profile",
    code_challenge: await client.calculatePKCECodeChallenge(codeVerifier),
    code_challenge_method: "S256",
    state,
    nonce,
  });

  const response = NextResponse.redirect(authUrl);
  response.headers.set("Cache-Control", "private, no-store");
  const options = {
    httpOnly: true,
    secure: redirectUri.protocol === "https:",
    sameSite: "lax" as const,
    maxAge: 60 * 10,
    path: "/",
  };
  response.cookies.set("oidc_return", target, options);
  response.cookies.set("oidc_code_verifier", codeVerifier, options);
  response.cookies.set("oidc_state", state, options);
  response.cookies.set("oidc_nonce", nonce, options);
  return response;
}
