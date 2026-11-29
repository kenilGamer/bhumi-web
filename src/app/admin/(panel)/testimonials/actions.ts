"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/components/admin/form";
import { fieldErrors, optionalText, requiredText } from "@/lib/admin/content";
import { authorize } from "@/lib/auth/guard";
import { TAGS } from "@/lib/data/tags";
import { db } from "@/lib/db";

const testimonialSchema = z.object({
  id: z.string().optional(),
  quote: requiredText(1500, 10, "Quote"),
  name: requiredText(120, 2, "Name"),
  project: optionalText(140),
  photoId: z.string().transform((v) => v || null),
  verified: z.boolean(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export async function saveTestimonial(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("content.edit");
  if ("error" in auth) return { error: auth.error };
  const parsed = testimonialSchema.safeParse({ ...Object.fromEntries(form), verified: form.get("verified") === "on" });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const { id, ...data } = parsed.data;
  if (id) await db().testimonial.update({ where: { id }, data });
  else await db().testimonial.create({ data });
  updateTag(TAGS.testimonials);
  revalidatePath("/admin/testimonials");
  const live = data.status === "PUBLISHED" && data.verified;
  return {
    ok: true,
    message: live ? "Saved and shown on the website." : data.status === "PUBLISHED" ? "Saved — hidden until marked verified." : "Saved (not public).",
  };
}

export async function deleteTestimonial(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("content.edit");
  if ("error" in auth) return { error: auth.error };
  await db().testimonial.delete({ where: { id: String(form.get("id") ?? "") } }).catch(() => null);
  updateTag(TAGS.testimonials);
  revalidatePath("/admin/testimonials");
  return { ok: true, message: "Deleted." };
}

const teamSchema = z.object({
  id: z.string().optional(),
  name: requiredText(120, 2, "Name"),
  role: requiredText(120, 2, "Role"),
  bio: optionalText(1000),
  photoId: z.string().transform((v) => v || null),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export async function saveTeamMember(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("content.edit");
  if ("error" in auth) return { error: auth.error };
  const parsed = teamSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const { id, ...data } = parsed.data;
  if (id) await db().teamMember.update({ where: { id }, data });
  else await db().teamMember.create({ data });
  updateTag(TAGS.team);
  revalidatePath("/admin/team");
  return { ok: true, message: data.status === "PUBLISHED" ? "Saved and shown on the About page." : "Saved (not public)." };
}

export async function deleteTeamMember(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("content.edit");
  if ("error" in auth) return { error: auth.error };
  await db().teamMember.delete({ where: { id: String(form.get("id") ?? "") } }).catch(() => null);
  updateTag(TAGS.team);
  revalidatePath("/admin/team");
  return { ok: true, message: "Deleted." };
}
