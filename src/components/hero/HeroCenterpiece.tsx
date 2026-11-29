"use client";

import Image from "next/image";
import { heroVisual, scenes } from "@/content/hero";
import { cn } from "@/lib/cn";
import { useHeroState } from "./HeroState";

/**
 * Hero centrepiece: the concept pavilion visual with zone hotspots.
 *
 * Wrapper layers keep GSAP transforms independent of each other:
 *   [data-hero-model]  intro rise           (HeroMotion)
 *   [data-hero-scroll] scroll-linked drift  (ScrollTrigger, scrubbed)
 *   [data-hero-tilt]   pointer parallax     (quickTo, fine pointers only)
 *   [data-hero-float]  slow float           (yoyo)
 */
export function HeroCenterpiece({ className }: { className?: string }) {
  const { sceneIndex, setScene, lighting, setPaused } = useHeroState();

  return (
    <div data-hero-model className={cn("pointer-events-none", className)}>
      <div data-hero-scroll className="will-change-transform">
        <div data-hero-tilt className="[transform-style:preserve-3d]">
          <div data-hero-float className="relative">
            {/* grounding shadow + warm floor bounce, drawn under the slab */}
            <div
              aria-hidden="true"
              className="absolute inset-x-[6%] bottom-[-4%] h-[30%] rounded-[50%] bg-black/40 blur-[44px]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-[18%] bottom-[-8%] h-[22%] rounded-[50%] bg-[#e7a55c] blur-[60px] transition-opacity duration-700"
              style={{ opacity: 0.18 * lighting.glow }}
            />

            <Image
              src={heroVisual.src}
              alt={heroVisual.alt}
              width={heroVisual.width}
              height={heroVisual.height}
              preload
              fetchPriority="high"
              quality={90}
              sizes="(min-width: 1024px) 62vw, 96vw"
              className="relative h-auto w-full select-none transition-[filter] duration-700 ease-arch"
              style={{ filter: lighting.filter }}
              draggable={false}
            />

            {/* warm interior glow, scaled by lighting mood */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[12%_14%_22%_18%] rounded-[40%] bg-[radial-gradient(closest-side,rgb(255_190_120/0.55),transparent)] mix-blend-soft-light transition-opacity duration-700"
              style={{ opacity: lighting.glow }}
            />

            {/* zone hotspots */}
            <div role="group" aria-label="Pavilion zones" className="absolute inset-0">
              {scenes.map((s, i) => {
                const active = i === sceneIndex;
                const flip = s.pin.x > 70;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setScene(i)}
                    onPointerEnter={() => setPaused(true)}
                    onPointerLeave={() => setPaused(false)}
                    aria-pressed={active}
                    aria-label={`${s.index} ${s.title} — zone`}
                    className="group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 p-2"
                    style={{ left: `${s.pin.x}%`, top: `${s.pin.y}%` }}
                  >
                    <span data-hero-pin className="relative block">
                      <span
                        className={cn(
                          "block size-3.5 rounded-full border-2 shadow-[0_2px_10px_rgb(0_0_0/0.35)] transition-all duration-500 ease-arch lg:size-4",
                          active ? "scale-110 border-white bg-deep" : "border-deep/70 bg-white group-hover:scale-125",
                        )}
                      />
                      {active && (
                        <span aria-hidden="true" className="absolute -inset-2 rounded-full border border-white/70" />
                      )}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute top-1/2 hidden -translate-y-1/2 items-center gap-2 rounded-card border border-line bg-ivory/95 px-2.5 py-1.5 whitespace-nowrap text-ink shadow-[0_10px_30px_-10px_rgb(0_0_0/0.45)] backdrop-blur-sm transition-all duration-500 ease-arch sm:flex",
                          flip ? "right-[calc(100%+0.75rem)]" : "left-[calc(100%+0.75rem)]",
                          active ? "translate-x-0 opacity-100" : cn("opacity-0", flip ? "translate-x-2" : "-translate-x-2"),
                        )}
                      >
                        <span className="font-mono text-[0.625rem] font-semibold text-ink-2">{s.index}</span>{" "}
                        <span className="font-serif text-[0.9375rem] leading-none italic">{s.title}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
