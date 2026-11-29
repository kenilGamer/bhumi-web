"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/components/admin/form";
import { authorize } from "@/lib/auth/guard";
import { db } from "@/lib/db";

const STATUSES = ["NEW", "CONTACTED", "SITE_VISIT", "QUOTATION", "WON", "LOST"] as const;
const LABEL: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  SITE_VISIT: "Site visit",
  QUOTATION: "Quotation",
  WON: "Won",
  LOST: "Lost",
};

const refresh = (id: string) => {
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
};

export async function updateLeadStatus(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("leads.update");
  if ("error" in auth) return { error: auth.error };
  const parsed = z
    .object({ id: z.string().min(1), status: z.enum(STATUSES), note: z.string().trim().max(2000).optional() })
    .safeParse({ id: form.get("id"), status: form.get("status"), note: form.get("note") || undefined });
  if (!parsed.success) return { error: "Choose a valid status." };
  const { id, status, note } = parsed.data;

  const lead = await db().lead.findUnique({ where: { id }, select: { status: true } });
  if (!lead) return { error: "This lead no longer exists." };
  if (lead.status === status && !note) return { message: "No change." };

  await db().$transaction([
    db().lead.update({ where: { id }, data: { status } }),
    db().leadActivity.create({
      data: {
        leadId: id,
        type: lead.status === status ? "NOTE" : "STATUS_CHANGED",
        fromStatus: lead.status === status ? null : lead.status,
        toStatus: lead.status === status ? null : status,
        message: note ?? null,
        authorId: auth.user.id,
      },
    }),
  ]);
  refresh(id);
  return { ok: true, message: lead.status === status ? "Note added." : `Moved to ${LABEL[status]}.` };
}

export async function assignLead(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("leads.assign");
  if ("error" in auth) return { error: auth.error };
  const id = String(form.get("id") ?? "");
  const userId = String(form.get("userId") ?? "") || null;

  const lead = await db().lead.findUnique({ where: { id }, select: { assignedToId: true } });
  if (!lead) return { error: "This lead no longer exists." };
  if (lead.assignedToId === userId) return { message: "No change." };
  const assignee = userId ? await db().user.findFirst({ where: { id: userId, active: true }, select: { name: true } }) : null;
  if (userId && !assignee) return { error: "That user is not active." };

  await db().$transaction([
    db().lead.update({ where: { id }, data: { assignedToId: userId } }),
    db().leadActivity.create({
      data: {
        leadId: id,
        type: "ASSIGNED",
        message: assignee ? `Assigned to ${assignee.name} by ${auth.user.name}` : `Unassigned by ${auth.user.name}`,
        authorId: auth.user.id,
      },
    }),
  ]);
  refresh(id);
  return { ok: true, message: assignee ? `Assigned to ${assignee.name}.` : "Unassigned." };
}

export async function addLeadNote(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("leads.update");
  if ("error" in auth) return { error: auth.error };
  const parsed = z
    .object({ id: z.string().min(1), note: z.string().trim().min(1, "Write a note first.").max(2000, "Keep notes under 2000 characters.") })
    .safeParse({ id: form.get("id"), note: form.get("note") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid note.", fields: { note: parsed.error.issues[0]?.message } };
  const exists = await db().lead.count({ where: { id: parsed.data.id } });
  if (!exists) return { error: "This lead no longer exists." };
  await db().leadActivity.create({
    data: { leadId: parsed.data.id, type: "NOTE", message: parsed.data.note, authorId: auth.user.id },
  });
  refresh(parsed.data.id);
  return { ok: true, message: "Note added." };
}
