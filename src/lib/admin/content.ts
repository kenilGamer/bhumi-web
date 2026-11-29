import "server-only";
import { z } from "zod";
import type { MediaOption } from "@/components/admin/MediaPicker";
import { db } from "@/lib/db";

/** Helpers shared by the content editors. */

export async function mediaOptions(): Promise<MediaOption[]> {
  const rows = await db().media.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, url: true, alt: true, key: true, category: true } });
  return rows;
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** Textarea → trimmed non-empty lines. */
export const lines = (max = 30, maxLen = 200) =>
  z
    .string()
    .default("")
    .transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean))
    .pipe(z.array(z.string().max(maxLen, `Each line must be under ${maxLen} characters.`)).max(max, `At most ${max} lines.`));

/** Textarea of "A | B" lines → [{ [a]: A, [b]: B }]. */
export const pairs = <A extends string, B extends string>(a: A, b: B, max = 20) =>
  z
    .string()
    .default("")
    .transform((v, ctx) => {
      const out: Record<A | B, string>[] = [];
      for (const raw of v.split("\n").map((l) => l.trim()).filter(Boolean)) {
        const i = raw.indexOf("|");
        if (i === -1) {
          ctx.addIssue({ code: "custom", message: `Use “${a} | ${b}” on each line — couldn't read “${raw.slice(0, 40)}”.` });
          return z.NEVER;
        }
        out.push({ [a]: raw.slice(0, i).trim(), [b]: raw.slice(i + 1).trim() } as Record<A | B, string>);
      }
      if (out.length > max) {
        ctx.addIssue({ code: "custom", message: `At most ${max} lines.` });
        return z.NEVER;
      }
      return out;
    });

export const galleryJson = z
  .string()
  .default("[]")
  .transform((v, ctx) => {
    try {
      return JSON.parse(v) as unknown;
    } catch {
      ctx.addIssue({ code: "custom", message: "Gallery data was malformed." });
      return z.NEVER;
    }
  })
  .pipe(
    z
      .array(
        z.object({
          mediaId: z.string().min(1),
          space: z.string().trim().max(80).optional().default(""),
          caption: z.string().trim().max(200).optional().default(""),
        }),
      )
      .max(40, "At most 40 images."),
  );

export const optionalText = (max: number) => z.string().trim().max(max).transform((v) => v || null);
export const requiredText = (max: number, min = 1, label = "This field") =>
  z.string().trim().min(min, min > 1 ? `${label} is too short.` : `${label} is required.`).max(max, `Max ${max} characters.`);

export function fieldErrors(error: z.ZodError): Record<string, string | undefined> {
  const f = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
  return Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v?.[0]]));
}
