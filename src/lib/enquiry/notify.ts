import "server-only";
import type { Lead } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { escapeHtml, sendMail } from "@/lib/mail";
import { getSettings } from "@/lib/data/content";
import type { SiteInfo } from "@/lib/data/types";
import { BUDGET_RANGES, labelOf, PROJECT_TYPES, PROPERTY_TYPES, START_WINDOWS } from "./schema";

function rows(lead: Lead) {
  return [
    ["Reference", lead.reference],
    ["Name", lead.fullName],
    ["Phone", lead.phone],
    ["Email", lead.email ?? "—"],
    ["Project type", labelOf(PROJECT_TYPES, lead.projectType)],
    ["Property", labelOf(PROPERTY_TYPES, lead.propertyType)],
    ["Location", lead.location],
    ["Area", lead.areaSqft ? `${lead.areaSqft.toLocaleString("en-IN")} sq ft` : "—"],
    ["Budget", labelOf(BUDGET_RANGES, lead.budgetRange)],
    ["Start", labelOf(START_WINDOWS, lead.startWindow)],
    ["Source", [lead.source, lead.medium, lead.campaign].filter(Boolean).join(" / ") || "—"],
  ] as const;
}

function studioEmail(lead: Lead) {
  const r = rows(lead);
  const wa = `https://wa.me/${lead.phone.replace("+", "")}`;
  const text = [
    `New enquiry ${lead.reference}`,
    "",
    ...r.map(([k, v]) => `${k}: ${v}`),
    "",
    "Project description:",
    lead.description,
    "",
    `Call: ${lead.phone}  ·  WhatsApp: ${wa}`,
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;color:#111827;max-width:640px">
  <p style="font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#4B5563">New enquiry</p>
  <h1 style="font-size:22px;margin:0 0 16px">${escapeHtml(lead.fullName)} — ${escapeHtml(lead.reference)}</h1>
  <table style="border-collapse:collapse;width:100%;font-size:14px">${r
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#4B5563;border-bottom:1px solid #E2E4E6;white-space:nowrap">${escapeHtml(k)}</td><td style="padding:6px 0;border-bottom:1px solid #E2E4E6">${escapeHtml(String(v))}</td></tr>`,
    )
    .join("")}</table>
  <p style="font-size:14px;white-space:pre-wrap;margin-top:16px">${escapeHtml(lead.description)}</p>
  <p style="margin-top:20px"><a href="tel:${escapeHtml(lead.phone)}">Call</a> · <a href="${escapeHtml(wa)}">WhatsApp</a>${lead.email ? ` · <a href="mailto:${escapeHtml(lead.email)}">Email</a>` : ""}</p>
</div>`;
  return { subject: `New enquiry ${lead.reference} — ${lead.fullName} (${labelOf(PROJECT_TYPES, lead.projectType)})`, text, html };
}

function customerEmail(lead: Lead, site: SiteInfo) {
  const first = lead.fullName.split(/\s+/)[0];
  const text = [
    `Hello ${first},`,
    "",
    `Thank you for contacting ${site.name}. We have received your enquiry.`,
    `Your reference is ${lead.reference}.`,
    "",
    "A member of the studio will get in touch with you to discuss your project.",
    `If you'd like to reach us sooner, call ${site.contact.phonePrimary.display} or message us on WhatsApp: ${site.contact.whatsapp.href}`,
    "",
    site.name,
    `${site.location.city}, ${site.location.region}`,
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;color:#111827;max-width:560px;line-height:1.6">
  <p>Hello ${escapeHtml(first)},</p>
  <p>Thank you for contacting ${escapeHtml(site.name)}. We have received your enquiry.</p>
  <p style="font-size:13px;letter-spacing:.15em;text-transform:uppercase;color:#4B5563;margin-bottom:4px">Your reference</p>
  <p style="font-family:monospace;font-size:20px;margin-top:0">${escapeHtml(lead.reference)}</p>
  <p>A member of the studio will get in touch with you to discuss your project. If you'd like to reach us sooner, call <a href="${site.contact.phonePrimary.href}">${escapeHtml(site.contact.phonePrimary.display)}</a> or <a href="${site.contact.whatsapp.href}">message us on WhatsApp</a>.</p>
  <p style="color:#4B5563">${escapeHtml(site.name)}<br>${escapeHtml(site.location.city)}, ${escapeHtml(site.location.region)}</p>
</div>`;
  return { subject: `We've received your enquiry — ${lead.reference}`, text, html };
}

/**
 * Notify the studio and confirm to the customer. Runs after the response is
 * sent; every outcome is written to the lead's activity history.
 */
export async function notifyNewLead(lead: Lead) {
  const site = await getSettings();
  const studioTo = process.env.STUDIO_NOTIFY_EMAIL || site.contact.email;
  const jobs: { label: string; promise: ReturnType<typeof sendMail> }[] = [
    { label: `Studio notification to ${studioTo}`, promise: sendMail({ to: studioTo, replyTo: lead.email ?? undefined, ...studioEmail(lead) }) },
  ];
  if (lead.email) {
    jobs.push({ label: `Confirmation to ${lead.email}`, promise: sendMail({ to: lead.email, ...customerEmail(lead, site) }) });
  }
  const results = await Promise.all(jobs.map((j) => j.promise));
  await db().leadActivity.createMany({
    data: results.map((r, i) => ({
      leadId: lead.id,
      type: r.sent ? ("EMAIL_SENT" as const) : ("EMAIL_FAILED" as const),
      message: r.sent ? jobs[i].label : `${jobs[i].label}: ${r.reason}`,
    })),
  });
}
