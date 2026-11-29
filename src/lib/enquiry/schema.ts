/**
 * Enquiry form contract — shared by the browser form (instant feedback) and
 * the route handler (authoritative validation). No server-only imports here.
 */
import { z } from "zod";

export const PROJECT_TYPES = [
  { value: "RESIDENTIAL", label: "Residential" },
  { value: "COMMERCIAL", label: "Commercial" },
  { value: "RENOVATION", label: "Renovation" },
  { value: "MODULAR_KITCHEN", label: "Modular Kitchen" },
  { value: "OTHER", label: "Other" },
] as const;

export const PROPERTY_TYPES = [
  { value: "apartment", label: "Apartment / Flat" },
  { value: "bungalow", label: "Bungalow / Villa" },
  { value: "office", label: "Office" },
  { value: "retail", label: "Shop / Showroom" },
  { value: "hospitality", label: "Café / Restaurant / Hotel" },
  { value: "other", label: "Other" },
] as const;

export const BUDGET_RANGES = [
  { value: "under-5l", label: "Under ₹5 lakh" },
  { value: "5-10l", label: "₹5 – 10 lakh" },
  { value: "10-25l", label: "₹10 – 25 lakh" },
  { value: "25-50l", label: "₹25 – 50 lakh" },
  { value: "50l-plus", label: "₹50 lakh +" },
  { value: "undecided", label: "Not sure yet" },
] as const;

export const START_WINDOWS = [
  { value: "asap", label: "As soon as possible" },
  { value: "1-month", label: "Within a month" },
  { value: "1-3-months", label: "In 1 – 3 months" },
  { value: "3-6-months", label: "In 3 – 6 months" },
  { value: "later", label: "6 months or later" },
  { value: "exploring", label: "Just exploring" },
] as const;

export const CONSENT_VERSION = "2026-11-v1";
export const CONSENT_TEXT =
  "I agree that Bhumi Interior Design may store the details I have shared and contact me by phone, WhatsApp or email about this enquiry.";

const values = <T extends readonly { value: string }[]>(list: T) =>
  list.map((o) => o.value) as [T[number]["value"], ...T[number]["value"][]];

export const labelOf = (list: readonly { value: string; label: string }[], value: string | null | undefined) =>
  list.find((o) => o.value === value)?.label ?? value ?? "—";

/**
 * Normalise an Indian or international phone number to E.164.
 * Accepts "96245 38770", "096245-38770", "+91 96245 38770", "+44 20 7946 0958".
 * Returns null when it can't be a valid number.
 */
export function normalisePhone(input: string): string | null {
  const raw = input.trim();
  const digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) {
    if (digits.startsWith("91")) return /^91[2-9]\d{9}$/.test(digits) ? `+${digits}` : null;
    return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
  }
  if (/^[2-9]\d{9}$/.test(digits)) return `+91${digits}`;
  if (/^0[2-9]\d{9}$/.test(digits)) return `+91${digits.slice(1)}`;
  if (/^91[2-9]\d{9}$/.test(digits)) return `+${digits}`;
  return null;
}

const text = (min: number, max: number, label: string) =>
  z
    .string({ error: `Please enter your ${label}.` })
    .trim()
    .min(1, `Please enter your ${label}.`)
    .min(min, `${label[0].toUpperCase() + label.slice(1)} looks too short — please add a little more.`)
    .max(max, `Please keep this under ${max} characters.`);

const short = z.string().trim().max(500).optional();

export const enquirySchema = z.object({
  fullName: text(2, 120, "full name"),
  phone: z
    .string({ error: "Please enter your phone number." })
    .trim()
    .min(1, "Please enter your phone number.")
    .transform((v, ctx) => {
      const n = normalisePhone(v);
      if (!n) {
        ctx.addIssue({ code: "custom", message: "Please enter a valid phone number, e.g. 96245 38770." });
        return z.NEVER;
      }
      return n;
    }),
  email: z
    .union([z.literal(""), z.email("Please enter a valid email address.").max(254)])
    .optional()
    .transform((v) => (v ? v.toLowerCase() : undefined)),
  projectType: z.enum(values(PROJECT_TYPES), { error: "Please choose a project type." }),
  propertyType: z.enum(values(PROPERTY_TYPES), { error: "Please choose a property type." }),
  location: text(2, 120, "project location"),
  areaSqft: z
    .union([z.literal(""), z.coerce.number().int("Please enter a whole number.").min(50, "That looks too small — please check.").max(1_000_000)])
    .optional()
    .transform((v) => (v === "" || v === undefined ? undefined : v)),
  budgetRange: z.enum(values(BUDGET_RANGES), { error: "Please choose a budget range." }),
  startWindow: z.enum(values(START_WINDOWS), { error: "Please choose when you'd like to start." }),
  description: text(10, 2000, "project description"),
  consent: z.literal(true, { error: "Please confirm we may contact you about this enquiry." }),

  // Anti-spam (not shown to people)
  website: z.string().max(200).optional(), // honeypot — must stay empty
  elapsedMs: z.number().int().nonnegative().optional(),

  // First-touch attribution captured in the browser
  attribution: z
    .object({
      source: short,
      medium: short,
      campaign: short,
      term: short,
      content: short,
      referrer: short,
      landingPage: short,
    })
    .partial()
    .optional(),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;
export type FieldErrors = Partial<Record<keyof EnquiryInput, string>>;

export function fieldErrors(error: z.ZodError): FieldErrors {
  const flat = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
  const out: FieldErrors = {};
  for (const [k, v] of Object.entries(flat)) if (v?.[0]) out[k as keyof EnquiryInput] = v[0];
  return out;
}
