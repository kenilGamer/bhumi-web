import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLinkAdmin, EmptyState, fmtDate, Notice, PageHeader, Pill, tdClass, thClass } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsAdminPage({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  await requireUser("content.edit");
  const { deleted } = await searchParams;
  const rows = await db().project.findMany({
    orderBy: [{ status: "asc" }, { featured: "desc" }, { sortOrder: "asc" }],
    include: { category: true, cover: true, _count: { select: { images: true } } },
  });
  const samples = rows.filter((r) => r.isSample).length;

  return (
    <>
      <PageHeader
        title="Projects"
        description="Case studies shown on the website. Only published projects are public."
        actions={<ButtonLinkAdmin href="/admin/projects/new">New project</ButtonLinkAdmin>}
      />
      {deleted && <Notice tone="success">Project deleted.</Notice>}
      {samples > 0 && (
        <Notice tone="warn">
          {samples} project{samples === 1 ? " is" : "s are"} marked as sample placeholders. Replace them with real projects (or untick “Sample”) before launch.
        </Notice>
      )}
      {rows.length === 0 ? (
        <EmptyState title="No projects yet" />
      ) : (
        <div className="overflow-x-auto rounded-card border border-line bg-white">
          <table className="w-full min-w-[48rem]">
            <thead className="border-b border-line bg-background/50">
              <tr>
                <th className={thClass}>Project</th>
                <th className={thClass}>Category</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Images</th>
                <th className={thClass}>Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-background/60">
                  <td className={tdClass}>
                    <Link href={`/admin/projects/${p.id}`} className="flex items-center gap-3">
                      <span className="relative block aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-card bg-background">
                        {p.cover && <Image src={p.cover.url} alt="" fill sizes="64px" className="object-cover" />}
                      </span>
                      <span>
                        <span className="font-medium text-ink hover:underline">{p.title}</span>
                        <span className="block text-xs text-ink-2">
                          /projects/{p.slug}
                          {p.featured && " · featured"}
                          {p.isSample && " · sample"}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className={tdClass}>{p.category.name}</td>
                  <td className={tdClass}>
                    <Pill value={p.status} />
                  </td>
                  <td className={tdClass}>{p._count.images}</td>
                  <td className={`${tdClass} text-ink-2`}>{fmtDate(p.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
