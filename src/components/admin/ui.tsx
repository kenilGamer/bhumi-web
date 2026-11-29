import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Admin UI primitives (server-safe). Same tokens as the site, denser layout. */

export function PageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back && (
          <Link href={back.href} className="text-micro mb-3 inline-block text-ink-2 uppercase hover:text-ink">
            ← {back.label}
          </Link>
        )}
        <h1 className="text-[1.75rem] leading-tight tracking-[-0.02em] text-ink">{title}</h1>
        {description && <p className="mt-1 max-w-[70ch] text-sm text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ title, children, className, actions }: { title?: ReactNode; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={cn("rounded-card border border-line bg-white", className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
          {title && <h2 className="text-label text-ink-2">{title}</h2>}
          {actions}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Stat({ label, value, hint, href }: { label: string; value: ReactNode; hint?: ReactNode; href?: string }) {
  const body = (
    <>
      <p className="text-label text-ink-2">{label}</p>
      <p className="mt-3 text-[2rem] leading-none font-medium tracking-[-0.02em] text-ink tabular-nums">{value}</p>
      {hint && <p className="mt-2 text-xs text-ink-2">{hint}</p>}
    </>
  );
  return href ? (
    <Link href={href} className="block rounded-card border border-line bg-white p-5 transition-colors hover:border-ink">
      {body}
    </Link>
  ) : (
    <div className="rounded-card border border-line bg-white p-5">{body}</div>
  );
}

const PILL: Record<string, string> = {
  NEW: "bg-[#1f4b99]/10 text-[#1f4b99] ring-[#1f4b99]/25",
  CONTACTED: "bg-[#7a5a00]/10 text-[#7a5a00] ring-[#7a5a00]/25",
  SITE_VISIT: "bg-[#5b3f8f]/10 text-[#5b3f8f] ring-[#5b3f8f]/25",
  QUOTATION: "bg-[#0f6b6b]/10 text-[#0f6b6b] ring-[#0f6b6b]/25",
  WON: "bg-[#1d6b2f]/10 text-[#1d6b2f] ring-[#1d6b2f]/25",
  LOST: "bg-ink/5 text-ink-2 ring-ink/15",
  PUBLISHED: "bg-[#1d6b2f]/10 text-[#1d6b2f] ring-[#1d6b2f]/25",
  DRAFT: "bg-[#7a5a00]/10 text-[#7a5a00] ring-[#7a5a00]/25",
  ARCHIVED: "bg-ink/5 text-ink-2 ring-ink/15",
};

export const LEAD_STATUS_LABEL: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  SITE_VISIT: "Site visit",
  QUOTATION: "Quotation",
  WON: "Won",
  LOST: "Lost",
};

export function Pill({ value, label, className }: { value: string; label?: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        PILL[value] ?? "bg-ink/5 text-ink-2 ring-ink/15",
        className,
      )}
    >
      {label ?? LEAD_STATUS_LABEL[value] ?? value.charAt(0) + value.slice(1).toLowerCase()}
    </span>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-line px-6 py-14 text-center">
      <p className="font-medium text-ink">{title}</p>
      {children && <div className="mt-2 text-sm text-ink-2">{children}</div>}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "warn" | "error" | "success"; children: ReactNode }) {
  const tones = {
    info: "border-[#1f4b99]/25 bg-[#1f4b99]/5 text-[#1f4b99]",
    warn: "border-[#7a5a00]/25 bg-[#7a5a00]/5 text-[#7a5a00]",
    error: "border-[#b42318]/25 bg-[#b42318]/5 text-[#b42318]",
    success: "border-[#1d6b2f]/25 bg-[#1d6b2f]/5 text-[#1d6b2f]",
  };
  return <div className={cn("mb-6 rounded-card border px-4 py-3 text-sm", tones[tone])}>{children}</div>;
}

export function ButtonLinkAdmin({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "outline" }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-10 items-center rounded-control px-4 text-sm font-medium transition-colors",
        variant === "primary" ? "bg-primary text-ivory hover:bg-deep" : "border border-line bg-white text-ink hover:border-ink",
      )}
    >
      {children}
    </Link>
  );
}

export const thClass = "text-label px-4 py-3 text-left font-semibold text-ink-2";
export const tdClass = "px-4 py-3 align-top text-sm";

export function fmtDate(d: Date | string, withTime = false) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Asia/Kolkata",
  }).format(new Date(d));
}

export function timeAgo(d: Date | string, now = Date.now()) {
  const s = Math.max(0, Math.round((now - new Date(d).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.round(h / 24);
  return days < 30 ? `${days} d ago` : fmtDate(d);
}
