"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/components/admin/form";
import { fieldErrors, galleryJson, lines, optionalText, pairs, requiredText, slugify } from "@/lib/admin/content";
import { authorize } from "@/lib/auth/guard";
import { SERVICE_ICONS } from "@/lib/data/types";
import { TAGS } from "@/lib/data/tags";
import { db } from "@/lib/db";

const schema = z.object({
  id: z.string().optional(),
  title: requiredText(120, 2, "Title"),
  slug: z.string().trim().max(80).optional(),
  icon: z.enum(SERVICE_ICONS),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  short: requiredText(300, 10, "Short description"),
  intro: requiredText(2000, 20, "Introduction"),
  imageId: z.string().transform((v) => v || null),
  includes: pairs("title", "text", 12),
  idealFor: lines(12, 120),
  deliverables: lines(15, 120),
  relatedCategories: z.array(z.string()).max(10),
  gallery: galleryJson,
  seoTitle: optionalText(120),
  seoDescription: optionalText(300),
});

const expire = () => {
  updateTag(TAGS.services);
  revalidatePath("/admin/services");
};

export async function saveService(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("content.edit");
  if ("error" in auth) return { error: auth.error };
  const parsed = schema.safeParse({ ...Object.fromEntries(form), relatedCategories: form.getAll("relatedCategories").map(String) });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const { id, gallery, slug: rawSlug, ...data } = parsed.data;
  const slug = slugify(rawSlug || data.title);
  const clash = await db().service.findFirst({ where: { slug, ...(id ? { NOT: { id } } : {}) }, select: { id: true } });
  if (clash) return { error: "Check the highlighted fields.", fields: { slug: "Another service already uses this URL." } };
  if (data.status === "PUBLISHED" && !data.imageId) return { error: "Check the highlighted fields.", fields: { imageId: "A published service needs an image." } };

  const images = gallery.map((g, i) => ({ mediaId: g.mediaId, sortOrder: i }));
  const saved = await db().$transaction(async (tx) => {
    if (id) {
      await tx.serviceImage.deleteMany({ where: { serviceId: id } });
      return tx.service.update({ where: { id }, data: { ...data, slug, gallery: { create: images } } });
    }
    const last = await tx.service.aggregate({ _max: { sortOrder: true } });
    return tx.service.create({ data: { ...data, slug, sortOrder: (last._max.sortOrder ?? -1) + 1, gallery: { create: images } } });
  });
  expire();
  if (!id) redirect(`/admin/services/${saved.id}?created=1`);
  return { ok: true, message: data.status === "PUBLISHED" ? "Saved and live on the website." : "Saved (not public)." };
}

export async function moveService(form: FormData) {
  const auth = await authorize("content.edit");
  if ("error" in auth) return;
  const id = String(form.get("id") ?? "");
  const dir = form.get("dir") === "up" ? -1 : 1;
  const all = await db().service.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }], select: { id: true } });
  const i = all.findIndex((s) => s.id === id);
  const j = i + dir;
  if (i === -1 || j < 0 || j >= all.length) return;
  [all[i], all[j]] = [all[j], all[i]];
  await db().$transaction(all.map((s, k) => db().service.update({ where: { id: s.id }, data: { sortOrder: k } })));
  expire();
}

export async function deleteService(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("content.edit");
  if ("error" in auth) return { error: auth.error };
  if (form.get("confirm") !== "delete") return { error: "Type “delete” to confirm." };
  await db().service.delete({ where: { id: String(form.get("id") ?? "") } }).catch(() => null);
  expire();
  redirect("/admin/services?deleted=1");
}
