import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { db } from "@/lib/db";
import { clientIp, hashIp } from "@/lib/enquiry/guard";
import type { Role } from "./permissions";

/**
 * Database-backed sessions.
 *  - The cookie holds a 256-bit random token; the DB stores only its SHA-256.
 *  - httpOnly, SameSite=Lax, Secure in production, path=/.
 *  - 7-day lifetime, extended on activity (at most once an hour).
 */
export const SESSION_COOKIE = "bhumi_session";
const TTL_MS = 7 * 24 * 60 * 60 * 1000;
const TOUCH_MS = 60 * 60 * 1000;

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  mustChangePassword: boolean;
  sessionId: string;
};

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const h = await headers();
  const expiresAt = new Date(Date.now() + TTL_MS);
  await db().session.create({
    data: {
      tokenHash: sha256(token),
      userId,
      expiresAt,
      ipHash: hashIp(clientIp(h)),
      userAgent: h.get("user-agent")?.slice(0, 300) ?? null,
    },
  });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

/** The signed-in user for this request (deduplicated per request). */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const session = await db().session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date() || !session.user.active) return null;

  if (Date.now() - session.lastSeenAt.getTime() > TOUCH_MS) {
    await db().session.update({
      where: { id: session.id },
      data: { lastSeenAt: new Date(), expiresAt: new Date(Date.now() + TTL_MS) },
    });
  }
  const u = session.user;
  return { id: u.id, email: u.email, name: u.name, role: u.role, mustChangePassword: u.mustChangePassword, sessionId: session.id };
});

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db().session.deleteMany({ where: { tokenHash: sha256(token) } });
  jar.delete(SESSION_COOKIE);
}

/** Sign a user out everywhere (e.g. after a password change or deactivation). */
export async function destroyAllSessions(userId: string, exceptSessionId?: string) {
  await db().session.deleteMany({ where: { userId, ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}) } });
}
