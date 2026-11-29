import type { Metadata } from "next";
import Link from "next/link";
import { Card, EmptyState, LEAD_STATUS_LABEL, Notice, PageHeader, Pill, Stat, tdClass, thClass, timeAgo } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { labelOf, PROJECT_TYPES } from "@/lib/enquiry/schema";

export const metadata: Metadata = { title: "Dashboard" };

const STATUSES = ["NEW", "CONTACTED", "SITE_VISIT", "QUOTATION", "WON", "LOST"] as const;

function startOfMonthIST(now = new Date()) {
  const ist = new Date(now.getTime() + 5.5 * 3600_000);
  return new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), 1) - 5.5 * 3600_000);
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser("dashboard.view");
  const { denied } = await searchParams;
  const prisma = db();
  const monthStart = startOfMonthIST();

  const [total, fresh, thisMonth, byStatus, projects, published, media, recentLeads, activity] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.lead.count({ where: { createdAt: { gte: monthStart } } }),
    prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.project.count(),
    prisma.project.count({ where: { status: "PUBLISHED" } }),
    prisma.media.count(),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { assignedTo: { select: { name: true } } } }),
    prisma.leadActivity.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { lead: { select: { id: true, reference: true, fullName: true } }, author: { select: { name: true } } },
    }),
  ]);
  const counts = Object.fromEntries(byStatus.map((s) => [s.status, s._count._all])) as Record<string, number>;
  const max = Math.max(1, ...STATUSES.map((s) => counts[s] ?? 0));

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(" ")[0]}`} description="Enquiries and content at a glance." />
      {denied && <Notice tone="warn">Your role doesn&apos;t have access to that section.</Notice>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="New enquiries" value={fresh} hint="Waiting for first contact" href="/admin/leads?status=NEW" />
        <Stat label="This month" value={thisMonth} hint="Enquiries received" href="/admin/leads" />
        <Stat label="All enquiries" value={total} hint={`${counts.WON ?? 0} won · ${counts.LOST ?? 0} lost`} href="/admin/leads?status=all" />
        <Stat label="Projects" value={`${published}/${projects}`} hint={`Published · ${media} images in library`} href="/admin/projects" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Pipeline" className="xl:col-span-1">
          <ul className="flex flex-col gap-3">
            {STATUSES.map((s) => (
              <li key={s}>
                <Link href={`/admin/leads?status=${s}`} className="group block">
                  <span className="flex items-center justify-between text-sm">
                    <span className="text-ink group-hover:underline">{LEAD_STATUS_LABEL[s]}</span>
                    <span className="font-mono text-xs text-ink-2 tabular-nums">{counts[s] ?? 0}</span>
                  </span>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-background">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${((counts[s] ?? 0) / max) * 100}%` }} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Latest enquiries" className="xl:col-span-2" actions={<Link href="/admin/leads" className="text-xs underline">All leads</Link>}>
          {recentLeads.length === 0 ? (
            <EmptyState title="No enquiries yet">They appear here as soon as someone sends the contact form.</EmptyState>
          ) : (
            <div className="-mx-5 -my-5 overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-line">
                  <tr>
                    <th className={thClass}>Name</th>
                    <th className={thClass}>Project</th>
                    <th className={thClass}>Status</th>
                    <th className={thClass}>Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {recentLeads.map((l) => (
                    <tr key={l.id} className="hover:bg-background/60">
                      <td className={tdClass}>
                        <Link href={`/admin/leads/${l.id}`} className="font-medium text-ink hover:underline">
                          {l.fullName}
                        </Link>
                        <span className="block font-mono text-xs text-ink-2">{l.reference}</span>
                      </td>
                      <td className={tdClass}>
                        {labelOf(PROJECT_TYPES, l.projectType)}
                        <span className="block text-xs text-ink-2">{l.location}</span>
                      </td>
                      <td className={tdClass}>
                        <Pill value={l.status} />
                      </td>
                      <td className={`${tdClass} whitespace-nowrap text-ink-2`}>{timeAgo(l.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Card title="Recent activity" className="mt-6">
        {activity.length === 0 ? (
          <p className="text-sm text-ink-2">Nothing yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {activity.map((a) => (
              <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 text-sm">
                <span>
                  <Link href={`/admin/leads/${a.lead.id}`} className="font-mono text-xs text-ink-2 hover:underline">
                    {a.lead.reference}
                  </Link>{" "}
                  <span className="text-ink">
                    {a.type === "STATUS_CHANGED"
                      ? `${a.author?.name ?? "Someone"} moved ${a.lead.fullName} to ${LEAD_STATUS_LABEL[a.toStatus ?? ""] ?? a.toStatus}`
                      : a.type === "NOTE"
                        ? `${a.author?.name ?? "Someone"} added a note on ${a.lead.fullName}`
                        : a.type === "ASSIGNED"
                          ? `${a.lead.fullName}: ${a.message}`
                          : a.type === "CREATED"
                            ? `New enquiry from ${a.lead.fullName}`
                            : `${a.lead.fullName}: ${a.message}`}
                  </span>
                </span>
                <span className="text-xs text-ink-2">{timeAgo(a.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
