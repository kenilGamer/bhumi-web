import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Heading with an optional italic serif fragment: { before, italic, after }. */
export type RichHeading = { before?: string; italic?: string; after?: string };

export function Heading({
  as: Tag = "h2",
  value,
  className,
}: {
  as?: "h1" | "h2" | "h3";
  value: RichHeading | string;
  className?: string;
}) {
  const v = typeof value === "string" ? { before: value } : value;
  return (
    <Tag className={cn("text-ink", className)}>
      {v.before}
      {v.italic && (
        <>
          {v.before ? " " : ""}
          <em className="font-serif font-normal tracking-[-0.01em]">{v.italic}</em>
        </>
      )}
      {v.after && ` ${v.after}`}
    </Tag>
  );
}

/** Small tracked section label with leading rule: "—— 03 · SERVICES". */
export function Eyebrow({
  index,
  children,
  className,
  tone = "dark",
  as: Tag = "p",
}: {
  index?: string;
  children: ReactNode;
  className?: string;
  tone?: "dark" | "light";
  /** Use "h2" when the label is the section's title. */
  as?: "p" | "h2";
}) {
  return (
    <Tag
      data-reveal
      className={cn(
        "flex items-center gap-4 text-[0.75rem] font-medium tracking-[0.3em] uppercase",
        tone === "dark" ? "text-ink" : "text-on-dark",
        className,
      )}
    >
      <span aria-hidden="true" className="h-px w-10 bg-current" />
      {index && <span className={cn("font-mono tracking-normal", tone === "dark" ? "text-ink-2" : "text-on-dark-2")}>{index}</span>}
      <span>{children}</span>
    </Tag>
  );
}

/** Standard section wrapper with gutter and vertical rhythm. */
export function Section({
  id,
  className,
  children,
  label,
  tone = "light",
}: {
  id?: string;
  className?: string;
  children: ReactNode;
  label?: string;
  tone?: "light" | "ivory" | "dark";
}) {
  return (
    <section
      id={id}
      aria-label={label}
      className={cn(
        "relative px-gutter py-[clamp(4.5rem,3rem+5vw,9rem)] 2xl:px-16",
        tone === "light" && "bg-background",
        tone === "ivory" && "bg-ivory",
        tone === "dark" && "bg-deep text-on-dark",
        className,
      )}
    >
      {children}
    </section>
  );
}
