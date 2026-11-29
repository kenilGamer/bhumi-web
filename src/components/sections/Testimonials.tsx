"use client";

import Image from "next/image";
import { useState } from "react";
import { Eyebrow, Section } from "@/components/ui/Section";
import { getMedia } from "@/content/media";
import { verifiedTestimonials } from "@/content/studio";

/**
 * 07 — Testimonials. Renders only verified testimonials; with none on file
 * the section is omitted entirely rather than showing placeholder praise.
 */
export function Testimonials() {
  const items = verifiedTestimonials();
  const [i, setI] = useState(0);
  if (items.length === 0) return null;
  const t = items[i];
  const photo = t.photo ? getMedia(t.photo) : null;
  const go = (d: number) => setI((v) => (v + d + items.length) % items.length);

  return (
    <Section id="testimonials" label="Client testimonials" tone="ivory">
      <Eyebrow index="07">Client Words</Eyebrow>
      <figure className="mt-12 grid gap-10 lg:grid-cols-12" aria-live="polite">
        {photo && (
          <div className="relative aspect-[4/5] overflow-hidden rounded-card lg:col-span-4">
            <Image src={photo.src} alt={photo.alt} fill sizes="30vw" className="object-cover" />
          </div>
        )}
        <div className={photo ? "lg:col-span-7 lg:col-start-6" : "lg:col-span-10"}>
          <blockquote className="font-serif text-[clamp(1.75rem,1.2rem+2vw,3.25rem)] leading-[1.15] text-ink italic">
            “{t.quote}”
          </blockquote>
          <figcaption className="mt-8 flex items-center justify-between gap-6 border-t border-line pt-6">
            <span>
              <span className="block font-medium text-ink">{t.name}</span>
              <span className="text-sm text-ink-2">{t.project}</span>
            </span>
            {items.length > 1 && (
              <span className="flex gap-2">
                <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className="size-11 rounded-full border border-line">
                  ←
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className="size-11 rounded-full border border-line">
                  →
                </button>
              </span>
            )}
          </figcaption>
        </div>
      </figure>
    </Section>
  );
}
