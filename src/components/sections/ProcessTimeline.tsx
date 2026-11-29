"use client";

import { useLayoutEffect, useRef } from "react";
import type { ProcessStep } from "@/content/studio";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Architectural timeline: a drawn line (scrubbed with scroll) connects five
 * stage markers; each marker fills as the line reaches it.
 * Horizontal on desktop, vertical on mobile.
 */
export function ProcessTimeline({ steps, detailed }: { steps: ProcessStep[]; detailed?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 64rem)", mobile: "(max-width: 63.99rem)" }, (c) => {
        const { desktop } = c.conditions as { desktop: boolean };
        const line = el.querySelector<HTMLElement>("[data-line-fill]");
        const markers = gsap.utils.toArray<HTMLElement>("[data-marker]", el);
        gsap.set(line, desktop ? { scaleX: 0, scaleY: 1, transformOrigin: "0% 50%" } : { scaleY: 0, scaleX: 1, transformOrigin: "50% 0%" });
        gsap.set(markers, { backgroundColor: "rgba(23,25,29,1)", borderColor: "rgba(255,255,255,0.35)" });
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top 75%", end: desktop ? "bottom 55%" : "bottom 70%", scrub: 0.8 },
        });
        tl.to(line, desktop ? { scaleX: 1, ease: "none", duration: 1 } : { scaleY: 1, ease: "none", duration: 1 }, 0);
        markers.forEach((m, i) => {
          tl.to(m, { backgroundColor: "#f5f3ef", borderColor: "#f5f3ef", duration: 0.05 }, (i / (markers.length - 1)) * 0.98);
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="relative mt-20 lg:mt-28">
      {/* track */}
      <div aria-hidden="true" className="absolute top-0 bottom-0 left-[7px] w-px bg-white/15 lg:top-[7px] lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto">
        <div data-line-fill className="absolute inset-0 bg-ivory" />
      </div>

      <ol className="relative grid gap-12 lg:grid-cols-5 lg:gap-8">
        {steps.map((s) => (
          <li key={s.index} data-reveal className="relative pl-10 lg:pt-12 lg:pl-0">
            <span
              data-marker
              aria-hidden="true"
              className="absolute top-0 left-0 size-[15px] rounded-full border border-ivory bg-ivory"
            />
            <p className="font-mono text-xs text-on-dark-2">{s.index}</p>
            <h3 className="mt-3 text-[clamp(1.375rem,1.15rem+0.6vw,1.75rem)] leading-tight tracking-[-0.01em] text-white">{s.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-on-dark-2">{s.summary}</p>
            {detailed && (
              <>
                <ul className="mt-5 flex flex-col gap-2 border-t border-line-dark pt-4 text-sm text-on-dark">
                  {s.details.map((d) => (
                    <li key={d} className="flex gap-2">
                      <span aria-hidden="true" className="mt-2 size-1 shrink-0 bg-on-dark-2" />
                      {d}
                    </li>
                  ))}
                </ul>
                <p className="text-micro mt-5 text-on-dark-2 uppercase">Outcome</p>
                <p className="mt-1 text-sm text-white">{s.outcome}</p>
              </>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
