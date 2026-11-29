"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/components/admin/form";
import { authorize } from "@/lib/auth/guard";
import { generatePassword, hashPassword } from "@/lib/auth/password";
import { destroyAllSessions } from "@/lib/auth/session";
import { db } from "@/lib/db";

export type UserActionState = ActionState & { tempPassword?: string; forEmail?: string };

const ROLES = ["OWNER", "ADMIN", "STAFF"] as const;

const createSchema = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(120),
  email: z.email("Enter a valid email.").max(254).transform((v) => v.toLowerCase()),
  role: z.enum(ROLES),
});

export async function createUser(_: UserActionState, form: FormData): Promise<UserActionState> {
  const auth = await authorize("users.manage");
  if ("error" in auth) return { error: auth.error };
  const parsed = createSchema.safeParse({ name: form.get("name"), email: form.get("email"), role: form.get("role") });
  if (!parsed.success) {
    const f = z.flattenError(parsed.error).fieldErrors;
    return { error: "Check the highlighted fields.", fields: { name: f.name?.[0], email: f.email?.[0], role: f.role?.[0] } };
  }
  if (await db().user.findUnique({ where: { email: parsed.data.email } })) {
    return { error: "Check the highlighted fields.", fields: { email: "A user with this email already exists." } };
  }
  const temp = generatePassword();
  await db().user.create({
    data: { ...parsed.data, passwordHash: await hashPassword(temp), mustChangePassword: true },
  });
  revalidatePath("/admin/users");
  return { ok: true, message: `${parsed.data.name} can now sign in.`, tempPassword: temp, forEmail: parsed.data.email };
}

/** Owners can't lock themselves out, and the studio always keeps one active owner. */
async function wouldRemoveLastOwner(targetId: string, nextRole: string, nextActive: boolean) {
  const target = await db().user.findUnique({ where: { id: targetId }, select: { role: true, active: true } });
  if (!target || target.role !== "OWNER" || !target.active) return false;
  if (nextRole === "OWNER" && nextActive) return false;
  const owners = await db().user.count({ where: { role: "OWNER", active: true } });
  return owners <= 1;
}

export async function updateUser(_: UserActionState, form: FormData): Promise<UserActionState> {
  const auth = await authorize("users.manage");
  if ("error" in auth) return { error: auth.error };
  const id = String(form.get("id") ?? "");
  const role = z.enum(ROLES).safeParse(form.get("role"));
  const active = form.get("active") === "on";
  if (!role.success) return { error: "Choose a role." };
  if (id === auth.user.id && (role.data !== "OWNER" || !active)) {
    return { error: "You can't remove your own owner access. Ask another owner." };
  }
  if (await wouldRemoveLastOwner(id, role.data, active)) return { error: "The studio needs at least one active owner." };
  await db().user.update({ where: { id }, data: { role: role.data, active } });
  if (!active) await destroyAllSessions(id);
  revalidatePath("/admin/users");
  return { ok: true, message: "Saved." };
}

export async function resetPassword(_: UserActionState, form: FormData): Promise<UserActionState> {
  const auth = await authorize("users.manage");
  if ("error" in auth) return { error: auth.error };
  const id = String(form.get("id") ?? "");
  const target = await db().user.findUnique({ where: { id }, select: { email: true } });
  if (!target) return { error: "User not found." };
  if (id === auth.user.id) return { error: "Change your own password from Your account." };
  const temp = generatePassword();
  await db().user.update({ where: { id }, data: { passwordHash: await hashPassword(temp), mustChangePassword: true } });
  await destroyAllSessions(id);
  revalidatePath("/admin/users");
  return { ok: true, message: "Password reset. They have been signed out everywhere.", tempPassword: temp, forEmail: target.email };
}
