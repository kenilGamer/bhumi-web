"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="grid min-h-[70svh] content-center bg-ivory px-gutter pt-[var(--header-h)] 2xl:px-16">
      <p className="text-label text-ink-2">Something went wrong</p>
      <h1 className="mt-6 text-[clamp(2.5rem,1.6rem+4vw,6rem)] leading-[1] tracking-[-0.04em]">
        We couldn&apos;t load <em className="font-serif">this page.</em>
      </h1>
      <div className="mt-10 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="min-h-12 rounded-card bg-primary px-6 font-medium text-ivory">
          Try again
        </button>
        <Link href="/" className="inline-flex min-h-12 items-center rounded-card border border-primary px-6 font-medium">
          Go home
        </Link>
      </div>
    </section>
  );
}
