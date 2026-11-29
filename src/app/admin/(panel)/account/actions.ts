"use server";

import { redirect } from "next/navigation";
import type { ActionState } from "@/components/admin/form";
import { hashPassword, passwordOk, verifyPassword } from "@/lib/auth/password";
import { destroyAllSessions, getSessionUser } from "@/lib/auth/session";
import { db } from "@/lib/db";

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user) return { error: "Your session has expired. Please sign in again." };
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  const record = await db().user.findUnique({ where: { id: user.id }, select: { passwordHash: true, mustChangePassword: true } });
  if (!record || !(await verifyPassword(current, record.passwordHash))) {
    return { error: "Check the highlighted fields.", fields: { current: "That isn't your current password." } };
  }
  if (!passwordOk(next)) return { error: "Check the highlighted fields.", fields: { next: "Use at least 12 characters." } };
  if (next === current) return { error: "Check the highlighted fields.", fields: { next: "Choose a password you haven't used here." } };
  if (next !== confirm) return { error: "Check the highlighted fields.", fields: { confirm: "The passwords don't match." } };

  await db().user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(next), mustChangePassword: false },
  });
  await destroyAllSessions(user.id, user.sessionId);
  if (record.mustChangePassword) redirect("/admin");
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}
