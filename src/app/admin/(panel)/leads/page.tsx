import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { EmptyState, LEAD_STATUS_LABEL, PageHeader, Pill, tdClass, thClass, timeAgo } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { BUDGET_RANGES, labelOf, PROJECT_TYPES } from "@/lib/enquiry/schema";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Leads" };

const STATUSES = ["NEW", "CONTACTED", "SITE_VISIT", "QUOTATION", "WON", "LOST"] as const;
const PAGE_SIZE = 25;

type Search = { status?: string; q?: string; assigned?: string; page?: string };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const user = await requireUser("leads.view");
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status as (typeof STATUSES)[number]) ? (sp.status as (typeof STATUSES)[number]) : undefined;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const assigned = sp.assigned === "me" || sp.assigned === "none" ? sp.assigned : undefined;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const where: Prisma.LeadWhereInput = {
    ...(status ? { status } : {}),
    ...(assigned === "me" ? { assignedToId: user.id } : assigned === "none" ? { assignedToId: null } : {}),
    ...(q
      ? {
          OR: [
            { fullName: { contains: q, mode: "insensitive" } },
            { reference: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q.replace(/[^\d+]/g, "") || q } },
            { location: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const prisma = db();
  const [rows, total, byStatus] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { assignedTo: { select: { name: true } } },
    }),
    prisma.lead.count({ where }),
    prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const counts = Object.fromEntries(byStatus.map((s) => [s.status, s._count._all])) as Record<string, number>;
  const all = Object.values(counts).reduce((a, b) => a + b, 0);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const href = (over: Partial<Search>) => {
    const p = new URLSearchParams();
    const merged = { status: status ?? undefined, q: q || undefined, assigned, ...over };
    for (const [k, v] of Object.entries(merged)) if (v && v !== "all") p.set(k, String(v));
    const s = p.toString();
    return `/admin/leads${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Leads"
        description="Every enquiry from the website. Open one to update its status, assign it or add notes."
        actions={
          can(user.role, "leads.export") && (
            <a href={`/admin/leads/export${href({ page: undefined }).replace("/admin/leads", "")}`} className="inline-flex min-h-10 items-center rounded-control border border-line bg-white px-4 text-sm hover:border-ink">
              Export CSV
            </a>
          )
        }
      />

      <nav aria-label="Filter by status" className="-mx-1 mb-4 flex flex-wrap gap-1">
        {[{ key: undefined, label: "All", n: all }, ...STATUSES.map((s) => ({ key: s, label: LEAD_STATUS_LABEL[s], n: counts[s] ?? 0 }))].map((t) => {
          const on = t.key === status;
          return (
            <Link
              key={t.label}
              href={href({ status: t.key ?? "all", page: undefined })}
              aria-current={on ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors",
                on ? "border-ink bg-ink text-ivory" : "border-line bg-white text-ink hover:border-ink",
              )}
            >
              {t.label}
              <span className={cn("font-mono text-[0.6875rem] tabular-nums", on ? "text-ivory/70" : "text-ink-2")}>{t.n}</span>
            </Link>
          );
        })}
      </nav>

      <form className="mb-6 flex flex-wrap items-end gap-3" action="/admin/leads">
        {status && <input type="hidden" name="status" value={status} />}
        <div className="min-w-64 flex-1">
          <label htmlFor="q" className="sr-only">
            Search
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Search name, reference, phone, email or location"
            className="block w-full rounded-control border border-line bg-white px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
          />
        </div>
        <select name="assigned" defaultValue={assigned ?? ""} aria-label="Assignment" className="rounded-control border border-line bg-white px-3 py-2.5 text-sm">
          <option value="">Anyone</option>
          <option value="me">Assigned to me</option>
          <option value="none">Unassigned</option>
        </select>
        <button type="submit" className="min-h-10 rounded-control bg-primary px-4 text-sm font-medium text-ivory">
          Search
        </button>
        {(q || assigned) && (
          <Link href={href({ q: undefined, assigned: undefined, page: undefined })} className="text-sm underline">
            Clear
          </Link>
        )}
      </form>

      {rows.length === 0 ? (
        <EmptyState title={all === 0 ? "No enquiries yet" : "No leads match these filters"}>
          {all === 0 ? "Enquiries from the contact form will appear here." : "Try a different status or search."}
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-card border border-line bg-white">
          <table className="w-full min-w-[56rem]">
            <thead className="border-b border-line bg-background/50">
              <tr>
                <th className={thClass}>Enquiry</th>
                <th className={thClass}>Contact</th>
                <th className={thClass}>Project</th>
                <th className={thClass}>Budget</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Assigned</th>
                <th className={thClass}>Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((l) => (
                <tr key={l.id} className="hover:bg-background/60">
                  <td className={tdClass}>
                    <Link href={`/admin/leads/${l.id}`} className="font-medium text-ink hover:underline">
                      {l.fullName}
                    </Link>
                    <span className="block font-mono text-xs text-ink-2">{l.reference}</span>
                  </td>
                  <td className={tdClass}>
                    <a href={`tel:${l.phone}`} className="hover:underline">
                      {l.phone}
                    </a>
                    {l.email && <span className="block max-w-48 truncate text-xs text-ink-2">{l.email}</span>}
                  </td>
                  <td className={tdClass}>
                    {labelOf(PROJECT_TYPES, l.projectType)}
                    <span className="block text-xs text-ink-2">{l.location}</span>
                  </td>
                  <td className={`${tdClass} whitespace-nowrap`}>{labelOf(BUDGET_RANGES, l.budgetRange)}</td>
                  <td className={tdClass}>
                    <Pill value={l.status} />
                  </td>
                  <td className={`${tdClass} text-ink-2`}>{l.assignedTo?.name ?? "—"}</td>
                  <td className={`${tdClass} whitespace-nowrap text-ink-2`}>{timeAgo(l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm">
          <span className="text-ink-2">
            Page {page} of {pages} · {total} leads
          </span>
          <span className="flex gap-2">
            {page > 1 && (
              <Link href={href({ page: String(page - 1) })} className="rounded-control border border-line bg-white px-3 py-2 hover:border-ink">
                Previous
              </Link>
            )}
            {page < pages && (
              <Link href={href({ page: String(page + 1) })} className="rounded-control border border-line bg-white px-3 py-2 hover:border-ink">
                Next
              </Link>
            )}
          </span>
        </nav>
      )}
    </>
  );
}
