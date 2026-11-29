import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "inverse" | "ghost";

const base =
  "group/btn relative inline-flex min-h-12 items-center justify-center gap-3 rounded-control px-6 text-[0.9375rem] font-medium leading-none transition-[background-color,color,border-color] duration-300 ease-arch focus-visible:outline-2 focus-visible:outline-offset-3 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-ivory hover:bg-deep",
  outline: "border border-primary text-ink hover:bg-primary hover:text-ivory",
  inverse: "bg-ivory text-ink hover:bg-white",
  ghost: "px-0 text-ink hover:text-ink-2",
};

export function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={cn(
        "size-4 transition-transform duration-300 ease-arch group-hover/btn:translate-x-1",
        className,
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M3 10h13M11 5l5 5-5 5" />
    </svg>
  );
}

export function ArrowUpRightIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={cn(
        "size-3.5 transition-transform duration-300 ease-arch group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5",
        className,
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M6 14 14 6M7 6h7v7" />
    </svg>
  );
}

type Arrow = boolean | "up-right";
type CommonProps = { variant?: Variant; arrow?: Arrow; children: ReactNode; className?: string };

function ArrowFor({ arrow }: { arrow?: Arrow }) {
  if (!arrow) return null;
  return arrow === "up-right" ? <ArrowUpRightIcon /> : <ArrowIcon />;
}

export function ButtonLink({
  variant = "primary",
  arrow,
  children,
  className,
  ...props
}: CommonProps & ComponentProps<typeof Link>) {
  return (
    <Link className={cn(base, variants[variant], className)} {...props}>
      <span>{children}</span>
      <ArrowFor arrow={arrow} />
    </Link>
  );
}

export function Button({
  variant = "primary",
  arrow,
  children,
  className,
  type = "button",
  ...props
}: CommonProps & ComponentProps<"button">) {
  return (
    <button type={type} className={cn(base, variants[variant], className)} {...props}>
      <span>{children}</span>
      <ArrowFor arrow={arrow} />
    </button>
  );
}
