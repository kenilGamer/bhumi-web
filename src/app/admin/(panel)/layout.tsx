import { Suspense } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { logout } from "../login/actions";

/**
 * Signed-in admin shell. Reading the session cookie is request-time data, so
 * the shell (and the pages inside it) render within a Suspense boundary.
 * Every page and Server Action still checks the session and role itself.
 */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  const user = await requireUser(undefined, { allowPasswordChange: true });
  const newLeads = await db().lead.count({ where: { status: "NEW" } });
  return (
    <div className="min-h-svh lg:pl-64">
      <AdminNav user={user} newLeads={newLeads} logoutAction={logout} />
      <main id="admin-main" className="mx-auto max-w-7xl px-4 py-8 sm:px-8 lg:py-10">
        {children}
      </main>
    </div>
  );
}

function ShellFallback() {
  return (
    <div className="min-h-svh lg:pl-64" aria-busy="true">
      <div className="fixed inset-y-0 left-0 hidden w-64 bg-deep lg:block" />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        <div className="h-8 w-48 animate-pulse rounded-card bg-line/60" />
        <div className="mt-8 grid gap-4 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-card bg-white" />
          ))}
        </div>
      </div>
    </div>
  );
}
