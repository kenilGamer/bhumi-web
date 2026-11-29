"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { can, ROLE_LABEL, type Permission, type Role } from "@/lib/auth/permissions";
import { cn } from "@/lib/cn";

const NAV: { href: string; label: string; permission: Permission; group: string }[] = [
  { href: "/admin", label: "Dashboard", permission: "dashboard.view", group: "Overview" },
  { href: "/admin/leads", label: "Leads", permission: "leads.view", group: "Overview" },
  { href: "/admin/projects", label: "Projects", permission: "content.edit", group: "Content" },
  { href: "/admin/services", label: "Services", permission: "content.edit", group: "Content" },
  { href: "/admin/media", label: "Media library", permission: "media.edit", group: "Content" },
  { href: "/admin/testimonials", label: "Testimonials", permission: "content.edit", group: "Content" },
  { href: "/admin/team", label: "Team", permission: "content.edit", group: "Content" },
  { href: "/admin/settings", label: "Website settings", permission: "settings.edit", group: "Studio" },
  { href: "/admin/users", label: "Users", permission: "users.manage", group: "Studio" },
];

export function AdminNav({
  user,
  newLeads,
  logoutAction,
}: {
  user: { name: string; email: string; role: Role };
  newLeads: number;
  logoutAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = NAV.filter((n) => can(user.role, n.permission));
  const groups = [...new Set(items.map((i) => i.group))];
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <>
      {/* mobile bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line-dark bg-deep px-4 text-on-dark lg:hidden">
        <Logo className="scale-90 text-white" showDescriptor={false} />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="admin-nav"
          className="text-label min-h-10 rounded-control px-3"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <aside
        id="admin-nav"
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 flex-col bg-deep text-on-dark lg:flex",
          open ? "flex" : "hidden",
        )}
      >
        <div className="flex h-20 items-center border-b border-line-dark px-6">
          <Link href="/admin" className="text-white" onClick={() => setOpen(false)}>
            <Logo />
          </Link>
        </div>
        <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-5">
          {groups.map((g) => (
            <div key={g} className="mb-6">
              <p className="text-micro mb-2 px-3 text-on-dark-2 uppercase">{g}</p>
              <ul className="flex flex-col gap-0.5">
                {items
                  .filter((i) => i.group === g)
                  .map((i) => (
                    <li key={i.href}>
                      <Link
                        href={i.href}
                        onClick={() => setOpen(false)}
                        aria-current={active(i.href) ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between rounded-control px-3 py-2 text-sm transition-colors",
                          active(i.href) ? "bg-white/10 text-white" : "text-on-dark-2 hover:bg-white/5 hover:text-white",
                        )}
                      >
                        {i.label}
                        {i.href === "/admin/leads" && newLeads > 0 && (
                          <span className="rounded-full bg-ivory px-2 py-0.5 text-[0.6875rem] font-semibold text-ink tabular-nums">
                            {newLeads}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-line-dark p-4">
          <Link href="/admin/account" className="block rounded-control px-2 py-2 hover:bg-white/5" onClick={() => setOpen(false)}>
            <span className="block truncate text-sm text-white">{user.name}</span>
            <span className="text-micro block truncate text-on-dark-2">
              {ROLE_LABEL[user.role]} · {user.email}
            </span>
          </Link>
          <div className="mt-2 flex gap-2">
            <Link href="/" target="_blank" className="text-micro flex-1 rounded-control border border-line-dark px-2 py-2 text-center uppercase hover:border-on-dark-2">
              View site ↗
            </Link>
            <form action={logoutAction} className="flex-1">
              <button type="submit" className="text-micro w-full rounded-control border border-line-dark px-2 py-2 uppercase hover:border-on-dark-2">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}
