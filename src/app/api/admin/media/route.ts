import { randomBytes } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import sharp from "sharp";
import { can } from "@/lib/auth/permissions";
import { getSessionUser } from "@/lib/auth/session";
import { TAGS } from "@/lib/data/tags";
import { db } from "@/lib/db";
import { putFile } from "@/lib/storage";

const MAX_BYTES = 15 * 1024 * 1024;
const MAX_FILES = 20;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const CATEGORIES = new Set(["residential", "commercial", "kitchen", "living", "joinery", "team", "other"]);

const json = (status: number, body: unknown) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "image";

/**
 * POST /api/admin/media — upload images to the media library.
 * Each image is re-encoded with sharp (EXIF orientation applied, metadata
 * stripped, max 2400px, WebP) before storage, so uploaded files never carry
 * location data or oversized originals. Requires the media.edit permission.
 */
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return json(403, { error: "Forbidden" });
  const user = await getSessionUser();
  if (!user || !can(user.role, "media.edit")) return json(403, { error: "You don't have permission to upload." });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json(400, { error: "Expected a multipart upload." });
  }
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  const category = String(form.get("category") ?? "");
  if (files.length === 0) return json(400, { error: "No files received." });
  if (files.length > MAX_FILES) return json(400, { error: `Upload at most ${MAX_FILES} images at a time.` });

  const created = [];
  const failed: { name: string; error: string }[] = [];
  for (const file of files) {
    if (!TYPES.has(file.type)) {
      failed.push({ name: file.name, error: "Only JPEG, PNG, WebP or AVIF images." });
      continue;
    }
    if (file.size > MAX_BYTES) {
      failed.push({ name: file.name, error: "Larger than 15 MB." });
      continue;
    }
    try {
      const input = Buffer.from(await file.arrayBuffer());
      const { data, info } = await sharp(input, { failOn: "error" })
        .rotate()
        .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true });
      const base = slugify(file.name);
      const suffix = randomBytes(3).toString("hex");
      const now = new Date();
      const storageName = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${base}-${suffix}.webp`;
      const stored = await putFile(storageName, data, "image/webp");
      const media = await db().media.create({
        data: {
          key: `${base}-${suffix}`,
          url: stored.url,
          storageKey: stored.storageKey,
          width: info.width,
          height: info.height,
          bytes: info.size,
          mimeType: "image/webp",
          alt: base.replace(/-/g, " "),
          category: CATEGORIES.has(category) ? category : null,
          provenance: "verified",
          origin: `Uploaded by ${user.name}`,
          uploadedById: user.id,
        },
      });
      created.push({ id: media.id, key: media.key, url: media.url });
    } catch (err) {
      failed.push({ name: file.name, error: err instanceof Error ? err.message : "Could not process this image." });
    }
  }
  if (created.length) revalidateTag(TAGS.media, { expire: 0 });
  return json(created.length ? 201 : 400, { created, failed });
}
