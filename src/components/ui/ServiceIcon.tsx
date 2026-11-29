import type { ServiceIcon as Kind } from "@/content/services";
import { cn } from "@/lib/cn";

/** Architectural line symbols — plan/section drawings rather than pictograms. */
const paths: Record<Kind, React.ReactNode> = {
  residential: (
    <>
      <path d="M6 42V20L24 6l18 14v22" />
      <path d="M6 42h36M18 42V28h12v14" />
      <path d="M24 6v8" strokeDasharray="2 3" />
    </>
  ),
  commercial: (
    <>
      <rect x="6" y="8" width="36" height="34" />
      <path d="M6 20h36M6 31h36M18 8v34M30 8v34" />
    </>
  ),
  kitchen: (
    <>
      <path d="M6 42V22h36v20" />
      <path d="M6 30h36M20 22v20M34 22v20" />
      <circle cx="13" cy="15" r="3" />
      <circle cx="23" cy="15" r="3" />
      <path d="M32 8v10M38 8v10" />
    </>
  ),
  planning: (
    <>
      <rect x="6" y="6" width="36" height="36" />
      <path d="M6 24h18v18M24 6v10M32 24h10" />
      <path d="M24 24a8 8 0 0 1 8-8" strokeDasharray="2 3" />
    </>
  ),
  turnkey: (
    <>
      <circle cx="16" cy="24" r="8" />
      <circle cx="16" cy="24" r="2.5" />
      <path d="M24 24h18v6M36 24v5" />
    </>
  ),
  renovation: (
    <>
      <path d="M8 40 30 18" />
      <path d="M26 10l12 12-6 6-12-12z" />
      <path d="M8 8h10M8 8v10M40 40H30M40 40V30" />
    </>
  ),
};

export function ServiceIcon({ kind, className }: { kind: Kind; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={cn("size-10", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="square"
    >
      {paths[kind]}
    </svg>
  );
}
