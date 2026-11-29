import type { Metadata } from "next";
import { Card, EmptyState, PageHeader, Pill } from "@/components/admin/ui";
import { mediaOptions } from "@/lib/admin/content";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { TeamForm } from "../testimonials/PeopleForms";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  await requireUser("content.edit");
  const [rows, media] = await Promise.all([db().teamMember.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }), mediaOptions()]);
  return (
    <>
      <PageHeader title="Team" description="Profiles on the About page. Published profiles appear in the order set here." />
      <Card title="Add a team member" className="mb-6">
        <TeamForm values={{ name: "", role: "", bio: "", photoId: null, status: "DRAFT", sortOrder: rows.length }} media={media} />
      </Card>
      {rows.length === 0 ? (
        <EmptyState title="No team profiles yet" />
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((t) => (
            <details key={t.id} className="rounded-card border border-line bg-white">
              <summary className="flex cursor-pointer items-center gap-3 p-4">
                <span className="font-medium">{t.name}</span>
                <span className="text-sm text-ink-2">{t.role}</span>
                <Pill value={t.status} className="ml-auto" />
              </summary>
              <div className="border-t border-line p-4">
                <TeamForm values={{ id: t.id, name: t.name, role: t.role, bio: t.bio ?? "", photoId: t.photoId, status: t.status, sortOrder: t.sortOrder }} media={media} />
              </div>
            </details>
          ))}
        </div>
      )}
    </>
  );
}
