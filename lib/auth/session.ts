import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { withDb } from "@/db";
import { authIdentities, sessions, users } from "@/db/schema";
import { linkGooglePurchases } from "@/lib/account-gifts";

export const sessionCookie = "session_id";
const sessionLifetimeMs = 30 * 24 * 60 * 60 * 1000;

type LoginProfile = {
  provider: string;
  providerUserId: string;
  email: string;
  hostedDomain?: string;
  name?: string;
  avatar?: string;
};

// Only the browser receives the raw bearer token.
export function sessionId(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function getSessionUser(token?: string) {
  if (!token || !/^[\w-]{43}$/.test(token)) return null;

  return withDb(async (db) => {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        avatar: users.avatar,
        role: users.role,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(
        and(
          eq(sessions.id, sessionId(token)),
          gt(sessions.expiresAt, sql`now()`),
          isNull(users.deletedAt),
        ),
      );
    return user ?? null;
  });
}

export async function revokeSession(token?: string) {
  if (!token) return;
  await withDb((db) =>
    db.delete(sessions).where(eq(sessions.id, sessionId(token))),
  );
}

export async function createLoginSession(
  { provider, providerUserId, hostedDomain, ...profile }: LoginProfile,
  previousToken?: string,
) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + sessionLifetimeMs);

  const role = await withDb((db) =>
    db.transaction(async (tx) => {
      // Serialize first logins for this identity across concurrent callbacks.
      const key = provider + ":" + providerUserId;
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtextextended(${key}, 0))`,
      );

      // Keep the exact Google-authoritative address for late captures and
      // retries. Clear it when the provider no longer asserts authority.
      const recoveryEmail =
        provider === "google" &&
        (profile.email.endsWith("@gmail.com") || hostedDomain)
          ? profile.email.trim().toLowerCase()
          : null;
      const [identity] = await tx
        .update(authIdentities)
        .set({ lastLoginAt: sql`now()`, recoveryEmail })
        .where(
          and(
            eq(authIdentities.provider, provider),
            eq(authIdentities.providerUserId, providerUserId),
          ),
        )
        .returning({ userId: authIdentities.userId });

      let userId: string;
      let userRole: typeof users.$inferSelect.role;
      if (identity) {
        userId = identity.userId;
        const [updated] = await tx
          .update(users)
          .set({ ...profile, updatedAt: sql`now()` })
          .where(and(eq(users.id, userId), isNull(users.deletedAt)))
          .returning({ role: users.role });
        if (!updated) throw new Error("Account unavailable");
        userRole = updated.role;
      } else {
        // A duplicate email must roll back, never link a different identity.
        const [user] = await tx
          .insert(users)
          .values(profile)
          .returning({ id: users.id, role: users.role });
        userId = user.id;
        userRole = user.role;
        await tx.insert(authIdentities).values({
          provider,
          providerUserId,
          userId,
          recoveryEmail,
          lastLoginAt: sql`now()`,
        });
      }

      if (provider === "google") {
        // A recovery error must not prevent authentication. The nested
        // transaction rolls back only the claim, leaving it eligible for retry.
        try {
          await tx.transaction((savepoint) =>
            linkGooglePurchases(savepoint, userId, profile.email),
          );
        } catch {
          console.error("purchase_recovery_deferred");
        }
      }
      if (previousToken) {
        await tx
          .delete(sessions)
          .where(eq(sessions.id, sessionId(previousToken)));
      }
      await tx.insert(sessions).values({
        id: sessionId(token),
        userId,
        expiresAt: expires.toISOString(),
      });
      return userRole;
    }),
  );

  return { token, expires, role };
}
