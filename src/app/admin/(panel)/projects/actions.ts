"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/components/admin/form";
import { fieldErrors, galleryJson, lines, optionalText, pairs, requiredText, slugify } from "@/lib/admin/content";
import { authorize } from "@/lib/auth/guard";
import { TAGS } from "@/lib/data/tags";
import { db } from "@/lib/db";

const schema = z.object({
  id: z.string().optional(),
  title: requiredText(140, 2, "Title"),
  slug: z.string().trim().max(100).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  categoryId: z.string().min(1, "Choose a category."),
  featured: z.boolean(),
  isSample: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  location: requiredText(120, 1, "Location"),
  propertyType: requiredText(80, 1, "Property type"),
  area: requiredText(60, 1, "Area"),
  style: requiredText(80, 1, "Style"),
  year: requiredText(20, 1, "Year"),
  summary: requiredText(1000, 20, "Summary"),
  coverId: z.string().transform((v) => v || null),
  requirements: lines(12, 300),
  concept: requiredText(3000, 20, "Design concept"),
  materials: pairs("name", "use", 20),
  execution: requiredText(3000, 10, "Execution"),
  result: requiredText(2000, 10, "Result"),
  services: z.array(z.string()).max(10),
  gallery: galleryJson,
  seoTitle: optionalText(120),
  seoDescription: optionalText(300),
});

export async function saveProject(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("content.edit");
  if ("error" in auth) return { error: auth.error };
  const parsed = schema.safeParse({
    ...Object.fromEntries(form),
    featured: form.get("featured") === "on",
    isSample: form.get("isSample") === "on",
    services: form.getAll("services").map(String),
  });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const { id, gallery, slug: rawSlug, ...data } = parsed.data;

  const slug = slugify(rawSlug || data.title);
  if (!slug) return { error: "Check the highlighted fields.", fields: { slug: "Enter a URL slug." } };
  const clash = await db().project.findFirst({ where: { slug, ...(id ? { NOT: { id } } : {}) }, select: { id: true } });
  if (clash) return { error: "Check the highlighted fields.", fields: { slug: "Another project already uses this URL." } };
  if (data.status === "PUBLISHED" && !data.coverId) return { error: "Check the highlighted fields.", fields: { coverId: "A published project needs a cover image." } };

  const existing = id ? await db().project.findUnique({ where: { id }, select: { publishedAt: true, slug: true } }) : null;
  const publishedAt = data.status === "PUBLISHED" ? (existing?.publishedAt ?? new Date()) : existing?.publishedAt ?? null;
  const images = gallery.map((g, i) => ({ mediaId: g.mediaId, space: g.space || "Interior", caption: g.caption || null, sortOrder: i }));

  const saved = await db().$transaction(async (tx) => {
    if (id) {
      await tx.projectImage.deleteMany({ where: { projectId: id } });
      return tx.project.update({ where: { id }, data: { ...data, slug, publishedAt, images: { create: images } } });
    }
    return tx.project.create({ data: { ...data, slug, publishedAt, images: { create: images } } });
  });

  updateTag(TAGS.projects);
  revalidatePath("/admin/projects");
  if (!id) redirect(`/admin/projects/${saved.id}?created=1`);
  return { ok: true, message: data.status === "PUBLISHED" ? "Saved and live on the website." : "Saved (not public)." };
}

export async function deleteProject(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("content.edit");
  if ("error" in auth) return { error: auth.error };
  const id = String(form.get("id") ?? "");
  if (form.get("confirm") !== "delete") return { error: "Type “delete” to confirm." };
  await db().project.delete({ where: { id } }).catch(() => null);
  updateTag(TAGS.projects);
  revalidatePath("/admin/projects");
  redirect("/admin/projects?deleted=1");
}
