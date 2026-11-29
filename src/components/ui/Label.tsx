import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Small uppercase technical label: "[ 01 ] — INTERIOR DESIGN STUDIO". */
export function TechLabel({
  index,
  children,
  className,
  as: Tag = "p",
}: {
  index?: string;
  children: ReactNode;
  className?: string;
  as?: "p" | "span" | "h2" | "h3";
}) {
  return (
    <Tag className={cn("text-label flex items-center gap-3", className)}>
      {index && (
        <>
          <span aria-hidden="true">[ {index} ]</span>
          <span aria-hidden="true" className="h-px w-8 bg-current opacity-40" />
        </>
      )}
      <span>{children}</span>
    </Tag>
  );
}

/** Label / value pair for technical metadata. */
export function MetaItem({
  label,
  value,
  className,
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <dt className="text-micro uppercase opacity-60">{label}</dt>
      <dd className="font-mono text-sm font-medium">{value}</dd>
    </div>
  );
}
