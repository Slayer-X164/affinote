import { signInDestination, failedPath } from "@/lib/auth/return-path";
import { getOidcConfig, googleCallbackUrl } from "@/lib/auth/oidc";
import { createLoginSession, sessionCookie } from "@/lib/auth/session";
import { NextRequest, NextResponse } from "next/server";
import * as client from "openid-client";
import { z } from "zod";

const googleProfile = z.object({
  sub: z.string().min(1).max(255),
  email: z.email().max(255).toLowerCase(),
  email_verified: z.union([z.literal(true), z.literal("true")]),
  hd: z.string().min(1).optional(),
  name: z.string().max(255).optional(),
  picture: z.url({ protocol: /^https$/ }).optional(),
});

export async function GET(request: NextRequest) {
  const cookie = request.cookies;
  const target = cookie.get("oidc_return")?.value;
  const storedVerifier = cookie.get("oidc_code_verifier");
  const storedState = cookie.get("oidc_state");
  const storedNonce = cookie.get("oidc_nonce");

  const callback = googleCallbackUrl();
  callback.search = request.nextUrl.search;
  let response: NextResponse;

  try {
    if (!storedState || !storedVerifier || !storedNonce) {
      throw new Error("Missing OIDC session cookie");
    }
    const config = await getOidcConfig();
    const tokens = await client.authorizationCodeGrant(config, callback, {
      pkceCodeVerifier: storedVerifier.value,
      expectedState: storedState.value,
      expectedNonce: storedNonce.value,
    });

    const claims = googleProfile.parse(tokens.claims());
    const session = await createLoginSession(
      {
        provider: "google",
        providerUserId: claims.sub,
        email: claims.email,
        hostedDomain: claims.hd,
        name: claims.name,
        avatar: claims.picture,
      },
      cookie.get(sessionCookie)?.value,
    );

    const destination = signInDestination(session.role, target);
    response = NextResponse.redirect(new URL(destination, callback), 303);
    response.cookies.set(sessionCookie, session.token, {
      httpOnly: true,
      secure: callback.protocol === "https:",
      sameSite: "lax",
      path: "/",
      expires: session.expires,
    });
  } catch {
    response = NextResponse.redirect(
      new URL(failedPath(target), callback),
      303,
    );
  }

  response.cookies.delete("oidc_return");
  response.cookies.delete("oidc_code_verifier");
  response.cookies.delete("oidc_state");
  response.cookies.delete("oidc_nonce");
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
