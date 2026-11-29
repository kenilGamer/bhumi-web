"use client";

import Image from "next/image";
import { useState } from "react";
import type { TestimonialView } from "@/lib/data/types";

export function TestimonialCarousel({ items }: { items: TestimonialView[] }) {
  const [i, setI] = useState(0);
  const t = items[i];
  const go = (d: number) => setI((v) => (v + d + items.length) % items.length);
  return (
    <figure className="mt-12 grid gap-10 lg:grid-cols-12" aria-roledescription="carousel" aria-live="polite">
      {t.photo && (
        <div className="relative aspect-[4/5] overflow-hidden rounded-card lg:col-span-4">
          <Image src={t.photo.src} alt={t.photo.alt} fill sizes="(min-width: 1024px) 30vw, 92vw" className="object-cover" style={{ objectPosition: t.photo.focus }} />
        </div>
      )}
      <div className={t.photo ? "lg:col-span-7 lg:col-start-6" : "lg:col-span-10"}>
        <blockquote className="font-serif text-[clamp(1.75rem,1.2rem+2vw,3.25rem)] leading-[1.15] text-ink italic">“{t.quote}”</blockquote>
        <figcaption className="mt-8 flex items-center justify-between gap-6 border-t border-line pt-6">
          <span>
            <span className="block font-medium text-ink">{t.name}</span>
            {t.project && <span className="text-sm text-ink-2">{t.project}</span>}
          </span>
          {items.length > 1 && (
            <span className="flex items-center gap-3">
              <span className="font-mono text-xs text-ink-2">
                {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </span>
              <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className="size-11 rounded-full border border-line hover:border-ink">
                ←
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className="size-11 rounded-full border border-line hover:border-ink">
                →
              </button>
            </span>
          )}
        </figcaption>
      </div>
    </figure>
  );
}
