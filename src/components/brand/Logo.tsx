import { cn } from "@/lib/cn";

/**
 * Bhumi identity (Concept 03): a set "Bhumi" wordmark over a tracked
 * "INTERIOR DESIGN" descriptor. Replaces the legacy gold house-and-leaf mark.
 * No ® is shown unless the studio confirms a registered trademark.
 * Colour follows `currentColor`, so it works on ivory, charcoal and in the
 * blend-mode header.
 */
export function Logo({
  className,
  showDescriptor = true,
}: {
  className?: string;
  showDescriptor?: boolean;
}) {
  return (
    <span className={cn("inline-flex flex-col leading-none", className)}>
      <span className="text-[1.75rem] font-semibold tracking-[-0.035em] lg:text-[2rem]">Bhumi</span>
      {showDescriptor && " "}
      {showDescriptor && (
        <span className="mt-1 text-[0.625rem] font-medium tracking-[0.3em] uppercase lg:text-[0.6875rem]">
          Interior Design
        </span>
      )}
    </span>
  );
}

/** Square plan-view monogram — favicon / compact contexts. */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="0.75" y="0.75" width="30.5" height="30.5" />
      <path d="M10 7v18" />
      <path d="M10 7h8.5a4.25 4.25 0 0 1 0 8.5H10" />
      <path d="M10 15.5h9.5a4.75 4.75 0 0 1 0 9.5H10" />
    </svg>
  );
}
