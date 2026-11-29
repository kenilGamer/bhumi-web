import type { NextRequest } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import { can } from "@/lib/auth/permissions";
import { getSessionUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { BUDGET_RANGES, labelOf, PROJECT_TYPES, PROPERTY_TYPES, START_WINDOWS } from "@/lib/enquiry/schema";

const STATUSES = ["NEW", "CONTACTED", "SITE_VISIT", "QUOTATION", "WON", "LOST"];

/** CSV export of leads (respects the status filter). Admin and Owner only. */
export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !can(user.role, "leads.export")) return new Response("Forbidden", { status: 403 });

  const status = req.nextUrl.searchParams.get("status");
  const where: Prisma.LeadWhereInput = status && STATUSES.includes(status) ? { status: status as Prisma.LeadWhereInput["status"] } : {};
  const leads = await db().lead.findMany({ where, orderBy: { createdAt: "desc" }, include: { assignedTo: { select: { name: true } } } });

  // Neutralise spreadsheet formula injection and quote every cell.
  const cell = (v: unknown) => {
    let s = v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replaceAll('"', '""')}"`;
  };
  const header = ["Reference", "Received", "Status", "Name", "Phone", "Email", "Project type", "Property", "Location", "Area (sq ft)", "Budget", "Start", "Description", "Assigned to", "Source", "Medium", "Campaign", "Landing page"];
  const lines = leads.map((l) =>
    [
      l.reference,
      l.createdAt.toISOString(),
      l.status,
      l.fullName,
      l.phone,
      l.email,
      labelOf(PROJECT_TYPES, l.projectType),
      labelOf(PROPERTY_TYPES, l.propertyType),
      l.location,
      l.areaSqft,
      labelOf(BUDGET_RANGES, l.budgetRange),
      labelOf(START_WINDOWS, l.startWindow),
      l.description,
      l.assignedTo?.name,
      l.source,
      l.medium,
      l.campaign,
      l.landingPage,
    ]
      .map(cell)
      .join(","),
  );
  const body = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bhumi-leads-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
