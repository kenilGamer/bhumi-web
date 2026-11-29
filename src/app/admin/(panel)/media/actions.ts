"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/components/admin/form";
import { authorize } from "@/lib/auth/guard";
import { TAGS } from "@/lib/data/tags";
import { db } from "@/lib/db";
import { removeFile } from "@/lib/storage";

/** Media is embedded in every content type, so all their tags expire together. */
function expireContent() {
  for (const t of [TAGS.media, TAGS.projects, TAGS.services, TAGS.testimonials, TAGS.team]) updateTag(t);
  revalidatePath("/admin/media");
}

const schema = z.object({
  id: z.string().min(1),
  alt: z.string().trim().min(3, "Describe the image (at least 3 characters).").max(300),
  caption: z.string().trim().max(300).transform((v) => v || null),
  category: z.enum(["", "residential", "commercial", "kitchen", "living", "joinery", "team", "other"]).transform((v) => v || null),
  kind: z.enum(["PHOTO", "RENDER", "PLACEHOLDER"]),
  focus: z.string().trim().regex(/^\d{1,3}% \d{1,3}%$/, "Use the form “50% 50%”."),
  provenance: z.enum(["verified", "unverified"]),
  watermark: z.boolean(),
});

export async function updateMedia(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("media.edit");
  if ("error" in auth) return { error: auth.error };
  const parsed = schema.safeParse({ ...Object.fromEntries(form), watermark: form.get("watermark") === "on" });
  if (!parsed.success) {
    const f = z.flattenError(parsed.error).fieldErrors as Record<string, string[] | undefined>;
    return { error: "Check the highlighted fields.", fields: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v?.[0]])) };
  }
  const { id, ...data } = parsed.data;
  await db().media.update({ where: { id }, data });
  expireContent();
  return { ok: true, message: "Saved." };
}

export async function deleteMedia(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("media.edit");
  if ("error" in auth) return { error: auth.error };
  const id = String(form.get("id") ?? "");
  const m = await db().media.findUnique({
    where: { id },
    include: {
      _count: { select: { serviceCovers: true, serviceGallery: true, projectCovers: true, projectGallery: true, testimonials: true, team: true } },
    },
  });
  if (!m) return { error: "Already deleted." };
  const uses = Object.values(m._count).reduce((a, b) => a + b, 0);
  if (uses > 0) return { error: `In use in ${uses} place${uses === 1 ? "" : "s"}. Remove it from those projects/services first.` };
  await db().media.delete({ where: { id } });
  await removeFile(m.storageKey);
  expireContent();
  return { ok: true, message: "Deleted." };
}
