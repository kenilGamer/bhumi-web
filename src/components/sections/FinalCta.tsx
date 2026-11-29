import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { heroVisual } from "@/content/hero";
import { quoteHref } from "@/content/navigation";

/** 08 — Final CTA over a drafting-grid background with plan arcs and the pavilion. */
export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="relative isolate overflow-hidden bg-ivory px-gutter py-[clamp(5rem,3rem+7vw,11rem)] 2xl:px-16">
      {/* drafting grid + plan arcs */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(to_right,#c9c9c5_1px,transparent_1px),linear-gradient(to_bottom,#c9c9c5_1px,transparent_1px)] [background-size:80px_80px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent)]"
      />
      <svg aria-hidden="true" viewBox="0 0 800 800" className="absolute top-1/2 left-1/2 -z-10 w-[min(120vw,70rem)] -translate-x-1/2 -translate-y-1/2 text-ink/15" fill="none" stroke="currentColor">
        <circle cx="400" cy="400" r="380" />
        <circle cx="400" cy="400" r="260" strokeDasharray="4 8" />
        <path d="M20 400h760M400 20v760" />
      </svg>

      <div className="mx-auto max-w-5xl text-center">
        <p data-reveal className="text-[0.75rem] font-medium tracking-[0.35em] text-ink uppercase">
          Start a project
        </p>
        <h2
          id="cta-title"
          data-reveal
          className="mt-8 text-[clamp(3rem,1.6rem+6vw,8.5rem)] leading-[0.95] font-normal tracking-[-0.045em] text-ink"
        >
          Let&apos;s Design Your <em className="font-serif">Space.</em>
        </h2>
        <p data-reveal className="text-lead mx-auto mt-8 max-w-[40ch] text-ink-2">
          Share your vision with us and let&apos;s create a space you&apos;ll love.
        </p>
        <div data-reveal className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <ButtonLink href={quoteHref} arrow="up-right" className="min-h-14 rounded-card px-8">
            Start Your Project
          </ButtonLink>
          <ButtonLink href="/contact" variant="outline" className="min-h-14 rounded-card px-8">
            Contact Studio
          </ButtonLink>
        </div>
      </div>

      <div data-reveal className="pointer-events-none mx-auto mt-16 w-[min(92%,46rem)] opacity-95">
        <Image src={heroVisual.src} alt="" width={heroVisual.width} height={heroVisual.height} sizes="(min-width: 768px) 46rem, 92vw" className="h-auto w-full" />
      </div>
    </section>
  );
}
