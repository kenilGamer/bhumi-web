"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/components/admin/form";
import { authorize } from "@/lib/auth/guard";
import { TAGS } from "@/lib/data/tags";
import { db } from "@/lib/db";
import { normalisePhone } from "@/lib/enquiry/schema";

const requiredPhone = (label: string) =>
  z
    .string()
    .trim()
    .transform((v, ctx) => {
      const n = normalisePhone(v);
      if (!n) {
        ctx.addIssue({ code: "custom", message: `Enter a valid ${label}, e.g. +91 96245 38770.` });
        return z.NEVER;
      }
      return n;
    });

const optionalPhone = z
  .string()
  .trim()
  .transform((v, ctx): string | null => {
    if (!v) return null;
    const n = normalisePhone(v);
    if (!n) {
      ctx.addIssue({ code: "custom", message: "Enter a valid phone number, or leave it empty." });
      return z.NEVER;
    }
    return n;
  });

const text = (max: number, min = 1) => z.string().trim().min(min, "Required.").max(max, `Max ${max} characters.`);
const optional = (max: number) => z.string().trim().max(max).transform((v) => v || null);

const schema = z.object({
  businessName: text(120, 2),
  tagline: text(120),
  description: text(300, 20),
  phonePrimary: requiredPhone("phone number"),
  phoneSecondary: optionalPhone,
  whatsapp: requiredPhone("WhatsApp number").transform((v) => v.replace("+", "")),
  email: z.email("Enter a valid email.").max(254),
  hours: text(120),
  addressLine: optional(200),
  city: text(80),
  region: text(80),
  country: text(80),
  socials: z
    .string()
    .max(2000)
    .transform((v, ctx) => {
      const rows = v.split("\n").map((l) => l.trim()).filter(Boolean);
      const out: { label: string; href: string }[] = [];
      for (const row of rows) {
        const [label, href] = row.split("|").map((s) => s.trim());
        try {
          const u = new URL(href);
          if (!label || !/^https?:$/.test(u.protocol)) throw new Error();
          out.push({ label, href: u.toString() });
        } catch {
          ctx.addIssue({ code: "custom", message: `Couldn't read “${row}”. Use: Label | https://…` });
          return z.NEVER;
        }
      }
      return out;
    }),
  seoTitle: optional(120),
  seoDescription: optional(300),
});

export async function saveSettings(_: ActionState, form: FormData): Promise<ActionState> {
  const auth = await authorize("settings.edit");
  if ("error" in auth) return { error: auth.error };
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const fields = Object.fromEntries(
      Object.entries(z.flattenError(parsed.error).fieldErrors).map(([k, v]) => [k, (v as string[] | undefined)?.[0]]),
    );
    return { error: "Check the highlighted fields.", fields };
  }
  await db().siteSettings.upsert({ where: { id: 1 }, update: parsed.data, create: { id: 1, ...parsed.data } });
  updateTag(TAGS.settings);
  return { ok: true, message: "Saved — the website now shows these details." };
}
