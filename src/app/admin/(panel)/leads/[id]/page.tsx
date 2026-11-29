import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, fmtDate, LEAD_STATUS_LABEL, PageHeader, Pill, timeAgo } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/guard";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { BUDGET_RANGES, labelOf, PROJECT_TYPES, PROPERTY_TYPES, START_WINDOWS } from "@/lib/enquiry/schema";
import { AssignForm, NoteForm, StatusForm } from "./LeadForms";

export const metadata: Metadata = { title: "Lead" };

const ACTIVITY_LABEL: Record<string, string> = {
  CREATED: "Enquiry received",
  STATUS_CHANGED: "Status changed",
  NOTE: "Note",
  ASSIGNED: "Assignment",
  EMAIL_SENT: "Email sent",
  EMAIL_FAILED: "Email not sent",
};

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser("leads.view");
  const { id } = await params;
  const [lead, users] = await Promise.all([
    db().lead.findUnique({
      where: { id },
      include: {
        assignedTo: { select: { id: true, name: true } },
        activities: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
      },
    }),
    db().user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!lead) notFound();
  const wa = `https://wa.me/${lead.phone.replace("+", "")}?text=${encodeURIComponent(`Hello ${lead.fullName.split(" ")[0]}, this is Bhumi Interior Design regarding your enquiry ${lead.reference}.`)}`;

  const details: [string, string][] = [
    ["Project type", labelOf(PROJECT_TYPES, lead.projectType)],
    ["Property", labelOf(PROPERTY_TYPES, lead.propertyType)],
    ["Location", lead.location],
    ["Area", lead.areaSqft ? `${lead.areaSqft.toLocaleString("en-IN")} sq ft` : "—"],
    ["Budget", labelOf(BUDGET_RANGES, lead.budgetRange)],
    ["Expected start", labelOf(START_WINDOWS, lead.startWindow)],
  ];
  const source: [string, string | null][] = [
    ["Source", lead.source],
    ["Medium", lead.medium],
    ["Campaign", lead.campaign],
    ["Term", lead.term],
    ["Referrer", lead.referrer],
    ["Landing page", lead.landingPage],
  ];

  return (
    <>
      <PageHeader
        back={{ href: "/admin/leads", label: "Leads" }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {lead.fullName} <Pill value={lead.status} />
          </span>
        }
        description={
          <>
            <span className="font-mono">{lead.reference}</span> · received {fmtDate(lead.createdAt, true)} ({timeAgo(lead.createdAt)})
          </>
        }
        actions={
          <>
            <a href={`tel:${lead.phone}`} className="inline-flex min-h-10 items-center rounded-control bg-primary px-4 text-sm font-medium text-ivory hover:bg-deep">
              Call {lead.phone}
            </a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center rounded-control border border-line bg-white px-4 text-sm hover:border-ink">
              WhatsApp
            </a>
            {lead.email && (
              <a href={`mailto:${lead.email}?subject=${encodeURIComponent(`Your enquiry ${lead.reference}`)}`} className="inline-flex min-h-10 items-center rounded-control border border-line bg-white px-4 text-sm hover:border-ink">
                Email
              </a>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card title="Project">
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-3">
              {details.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-ink-2">{k}</dt>
                  <dd className="mt-0.5 text-sm text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-xs text-ink-2">Description</p>
            <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-ink">{lead.description}</p>
          </Card>

          <Card title="Follow-up">
            {can(user.role, "leads.update") ? <NoteForm id={lead.id} /> : <p className="text-sm text-ink-2">You can view this lead but not add notes.</p>}
            <ol className="mt-8 flex flex-col">
              {lead.activities.map((a) => (
                <li key={a.id} className="relative border-l border-line pb-6 pl-5 last:pb-0">
                  <span aria-hidden="true" className="absolute top-1 -left-[5px] size-[9px] rounded-full border border-ink bg-white" />
                  <p className="text-xs text-ink-2">
                    <span className="font-semibold text-ink">{ACTIVITY_LABEL[a.type] ?? a.type}</span>
                    {a.type === "STATUS_CHANGED" && (
                      <>
                        {" "}
                        · {LEAD_STATUS_LABEL[a.fromStatus ?? ""] ?? "—"} → {LEAD_STATUS_LABEL[a.toStatus ?? ""] ?? "—"}
                      </>
                    )}{" "}
                    · {a.author?.name ?? "System"} · <time dateTime={a.createdAt.toISOString()}>{fmtDate(a.createdAt, true)}</time>
                  </p>
                  {a.message && <p className="mt-1 text-sm whitespace-pre-wrap text-ink">{a.message}</p>}
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card title="Manage">
            <div className="flex flex-col gap-8">
              {can(user.role, "leads.update") ? <StatusForm id={lead.id} status={lead.status} /> : <Pill value={lead.status} />}
              <AssignForm id={lead.id} assignedToId={lead.assignedTo?.id ?? null} users={users} canAssign={can(user.role, "leads.assign")} />
            </div>
          </Card>

          <Card title="Contact">
            <dl className="flex flex-col gap-3 text-sm">
              <div>
                <dt className="text-xs text-ink-2">Phone</dt>
                <dd>{lead.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-2">Email</dt>
                <dd className="break-all">{lead.email ?? "—"}</dd>
              </div>
            </dl>
          </Card>

          <Card title="Consent">
            <p className="text-sm text-ink">{lead.consentGiven ? "Given" : "Not given"} · {fmtDate(lead.consentAt, true)}</p>
            <p className="mt-2 text-xs text-ink-2">
              “{lead.consentText}” <span className="font-mono">({lead.consentVersion})</span>
            </p>
          </Card>

          <Card title="Source">
            <dl className="flex flex-col gap-2 text-sm">
              {source.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-ink-2">{k}</dt>
                  <dd className="max-w-[60%] truncate text-right" title={v ?? ""}>
                    {v || "—"}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
