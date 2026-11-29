"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession, getSessionUser } from "@/lib/auth/session";
import { clientIp, hashIp } from "@/lib/enquiry/guard";

export type LoginState = { error?: string; email?: string };

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_EMAIL = 5;
const MAX_PER_IP = 20;
// Verified against when the email is unknown, so timing doesn't reveal accounts.
const DUMMY_HASH = "scrypt$32768$8$1$AAAAAAAAAAAAAAAAAAAAAA$" + "A".repeat(86);

const schema = z.object({
  email: z.email().max(254).transform((v) => v.toLowerCase().trim()),
  password: z.string().min(1).max(200),
});

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({ email: form.get("email"), password: form.get("password") });
  const emailInput = String(form.get("email") ?? "");
  if (!parsed.success) return { error: "Enter your email and password.", email: emailInput };
  const { email, password } = parsed.data;

  const ipHash = hashIp(clientIp(await headers()));
  const since = new Date(Date.now() - WINDOW_MS);
  const [byEmail, byIp] = await Promise.all([
    db().authEvent.count({ where: { email, success: false, createdAt: { gte: since } } }),
    ipHash ? db().authEvent.count({ where: { ipHash, success: false, createdAt: { gte: since } } }) : 0,
  ]);
  if (byEmail >= MAX_PER_EMAIL || byIp >= MAX_PER_IP) {
    await db().authEvent.create({ data: { email, ipHash, success: false, reason: "locked" } });
    return { error: "Too many failed attempts. Please wait 15 minutes and try again.", email };
  }

  const user = await db().user.findUnique({ where: { email } });
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok || !user.active) {
    await db().authEvent.create({
      data: { email, ipHash, success: false, reason: !user ? "unknown" : !user.active ? "inactive" : "bad-password" },
    });
    return { error: "Incorrect email or password.", email };
  }

  await db().authEvent.create({ data: { email, ipHash, success: true } });
  await db().user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user.id);
  redirect(user.mustChangePassword ? "/admin/account?first=1" : "/admin");
}

export async function logout() {
  if (await getSessionUser()) await destroySession();
  redirect("/admin/login");
}
