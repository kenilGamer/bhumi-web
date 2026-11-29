import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s — Bhumi Admin" },
  robots: { index: false, follow: false, nocache: true },
};

/** Admin area: no public chrome, never indexed. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-svh bg-background text-ink">{children}</div>;
}
