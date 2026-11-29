import type { Metadata } from "next";
import { Card, fmtDate, PageHeader, Pill } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/guard";
import { ROLE_LABEL } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { CreateUserForm, EditUserForm } from "./UserForms";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const me = await requireUser("users.manage");
  const users = await db().user.findMany({
    orderBy: [{ active: "desc" }, { role: "asc" }, { name: "asc" }],
    include: { _count: { select: { assignedLeads: true } } },
  });

  return (
    <>
      <PageHeader title="Users" description="Who can sign in to the admin, and what they can do." />
      <Card title="Add a user" className="mb-6">
        <CreateUserForm />
      </Card>
      <div className="flex flex-col gap-4">
        {users.map((u) => (
          <Card key={u.id}>
            <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="flex flex-wrap items-center gap-2 text-ink">
                  <span className="font-medium">{u.name}</span>
                  <Pill value={u.active ? "PUBLISHED" : "ARCHIVED"} label={u.active ? ROLE_LABEL[u.role] : "Deactivated"} />
                  {u.mustChangePassword && <Pill value="DRAFT" label="Must change password" />}
                  {u.id === me.id && <span className="text-xs text-ink-2">(you)</span>}
                </p>
                <p className="mt-1 text-sm text-ink-2">{u.email}</p>
                <p className="mt-1 text-xs text-ink-2">
                  {u.lastLoginAt ? `Last sign-in ${fmtDate(u.lastLoginAt, true)}` : "Never signed in"} · {u._count.assignedLeads} assigned leads
                </p>
              </div>
              <EditUserForm id={u.id} role={u.role} active={u.active} self={u.id === me.id} />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
