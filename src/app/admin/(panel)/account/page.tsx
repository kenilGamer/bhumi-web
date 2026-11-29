import type { Metadata } from "next";
import { Card, fmtDate, Notice, PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/guard";
import { ROLE_LABEL } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { PasswordForm } from "./PasswordForm";

export const metadata: Metadata = { title: "Your account" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ first?: string }> }) {
  const user = await requireUser(undefined, { allowPasswordChange: true });
  const { first } = await searchParams;
  const sessions = await db().session.findMany({
    where: { userId: user.id, expiresAt: { gt: new Date() } },
    orderBy: { lastSeenAt: "desc" },
    select: { id: true, userAgent: true, lastSeenAt: true, createdAt: true },
  });

  return (
    <>
      <PageHeader title="Your account" description={`${user.name} · ${user.email} · ${ROLE_LABEL[user.role]}`} />
      {(user.mustChangePassword || first) && (
        <Notice tone="warn">Please choose a new password before continuing. Your current password was set by someone else.</Notice>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Change password">
          <PasswordForm />
        </Card>
        <Card title="Signed-in devices">
          <ul className="divide-y divide-line text-sm">
            {sessions.map((s) => (
              <li key={s.id} className="py-3">
                <p className="truncate text-ink" title={s.userAgent ?? ""}>
                  {s.userAgent ?? "Unknown browser"}
                  {s.id === user.sessionId && <span className="ml-2 text-xs text-[#1d6b2f]">· this device</span>}
                </p>
                <p className="text-xs text-ink-2">
                  Signed in {fmtDate(s.createdAt, true)} · last active {fmtDate(s.lastSeenAt, true)}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-ink-2">Changing your password signs out every other device.</p>
        </Card>
      </div>
    </>
  );
}
