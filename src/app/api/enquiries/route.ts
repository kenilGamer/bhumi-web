import { after, NextResponse, type NextRequest } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { mailConfigured } from "@/lib/mail";
import { burstLimited, clientIp, hashIp, looksLikeSpam } from "@/lib/enquiry/guard";
import { notifyNewLead } from "@/lib/enquiry/notify";
import { newReference } from "@/lib/enquiry/reference";
import { CONSENT_TEXT, CONSENT_VERSION, enquirySchema, fieldErrors } from "@/lib/enquiry/schema";

const MAX_BODY_BYTES = 16 * 1024;
const HOURLY_LIMIT_PER_IP = 5;

const json = (status: number, body: Record<string, unknown>) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * POST /api/enquiries — receive a project enquiry.
 *
 * 1. Same-origin + JSON + size checks
 * 2. Server-side validation (zod; phone normalised to E.164, email checked)
 * 3. Spam protection: honeypot, minimum fill time, link heuristics
 * 4. Rate limiting: short burst limiter + hourly limit per hashed IP (DB)
 * 5. Save lead with a unique reference + consent and attribution
 * 6. Notify studio and confirm to customer after the response (logged)
 */
export async function POST(req: NextRequest) {
  // 1. Request shape
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.get("host")) return json(403, { ok: false, error: "Forbidden" });
    } catch {
      return json(403, { ok: false, error: "Forbidden" });
    }
  }
  if (!req.headers.get("content-type")?.includes("application/json")) {
    return json(415, { ok: false, error: "Expected JSON" });
  }
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return json(413, { ok: false, error: "Request too large" });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: "Invalid JSON" });
  }

  // 2. Validation
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return json(422, { ok: false, error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error) });
  }
  const data = parsed.data;

  // 3. Spam — respond like a success so bots learn nothing, but store nothing.
  const spam = looksLikeSpam(data);
  if (spam) {
    console.warn(`[enquiry] dropped as spam (${spam})`);
    return json(200, { ok: true, reference: null });
  }

  // 4. Rate limiting
  const ipHash = hashIp(clientIp(req.headers));
  if (ipHash) {
    if (burstLimited(ipHash)) {
      return json(429, { ok: false, error: "Too many attempts. Please wait a minute and try again." });
    }
    const recent = await db().lead.count({
      where: { ipHash, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
    });
    if (recent >= HOURLY_LIMIT_PER_IP) {
      return json(429, {
        ok: false,
        error: "We've already received several enquiries from this connection. Please call or WhatsApp the studio instead.",
      });
    }
  }

  // 5. Save (retry on the rare reference collision)
  const a = data.attribution ?? {};
  const now = new Date();
  let lead = null;
  for (let attempt = 0; attempt < 5 && !lead; attempt++) {
    try {
      lead = await db().lead.create({
        data: {
          reference: newReference(now),
          fullName: data.fullName,
          phone: data.phone,
          email: data.email ?? null,
          projectType: data.projectType,
          propertyType: data.propertyType,
          location: data.location,
          areaSqft: data.areaSqft ?? null,
          budgetRange: data.budgetRange,
          startWindow: data.startWindow,
          description: data.description,
          consentGiven: true,
          consentText: CONSENT_TEXT,
          consentVersion: CONSENT_VERSION,
          consentAt: now,
          source: a.source?.slice(0, 120) ?? "direct",
          medium: a.medium?.slice(0, 120),
          campaign: a.campaign?.slice(0, 160),
          term: a.term?.slice(0, 160),
          content: a.content?.slice(0, 160),
          referrer: a.referrer?.slice(0, 500),
          landingPage: a.landingPage?.slice(0, 500),
          ipHash,
          userAgent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
          activities: { create: { type: "CREATED", toStatus: "NEW", message: "Enquiry received via website" } },
        },
      });
    } catch (err) {
      const collision = err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
      if (!collision) {
        console.error("[enquiry] save failed", err);
        return json(500, { ok: false, error: "We couldn't save your enquiry. Please call or WhatsApp the studio." });
      }
    }
  }
  if (!lead) return json(500, { ok: false, error: "We couldn't save your enquiry. Please try again." });

  // 6. Notifications after the response
  const saved = lead;
  after(async () => {
    try {
      await notifyNewLead(saved);
    } catch (err) {
      console.error("[enquiry] notification step failed", err);
    }
  });

  return json(201, { ok: true, reference: lead.reference, confirmationEmail: Boolean(lead.email) && mailConfigured() });
}
