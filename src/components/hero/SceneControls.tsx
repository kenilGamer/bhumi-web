"use client";

import { useEffect, useState } from "react";
import { scenes } from "@/content/hero";
import { cn } from "@/lib/cn";
import { useHeroState } from "./HeroState";

const AUTOPLAY_MS = 7000;
const pad = (n: number) => String(n).padStart(2, "0");

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * Concept 03 slide controls: "01 / 03" index, vertical dot indicators and a
 * large circular next button. Autoplays (paused on hover/focus, disabled for
 * reduced motion).
 */
export function SceneControls({
  indexClassName,
  nextClassName,
}: {
  indexClassName?: string;
  nextClassName?: string;
}) {
  const { scene, sceneIndex, setScene, next, paused, setPaused } = useHeroState();
  const reduced = useReducedMotion();
  const autoplay = !paused && !reduced;

  useEffect(() => {
    if (!autoplay) return;
    const id = window.setTimeout(next, AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [autoplay, next, sceneIndex]);

  const hold = {
    onPointerEnter: () => setPaused(true),
    onPointerLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  };

  return (
    <>
      <div data-hero-fade className={cn("pointer-events-auto flex items-center gap-3 text-on-dark lg:block", indexClassName)} {...hold}>
        <p aria-live="polite" className="flex flex-col items-start text-left lg:items-end lg:text-right">
          <span className="font-mono text-sm">
            <span className="font-semibold text-white">{scene.index}</span>
            <span className="text-on-dark-2"> / {pad(scenes.length)}</span>
          </span>
          <span className="mt-1 font-serif text-[1.0625rem] italic text-on-dark">{scene.title}</span>
        </p>
        <div role="group" aria-label="Choose a zone" className="flex items-center lg:mt-5 lg:-mr-3 lg:ml-0 lg:flex-col lg:items-end">
          {scenes.map((s, i) => {
            const active = i === sceneIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setScene(i)}
                aria-label={`Zone ${s.index}: ${s.title}`}
                aria-pressed={active}
                className="group flex size-10 items-center justify-center"
              >
                <span
                  className={cn(
                    "relative block size-2.5 rounded-full border border-white transition-colors duration-300",
                    active ? "bg-white" : "bg-transparent group-hover:bg-white/40",
                  )}
                >
                  {active && autoplay && (
                    <svg key={sceneIndex} viewBox="0 0 24 24" className="absolute -inset-[7px] size-6 -rotate-90" aria-hidden="true">
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        fill="none"
                        stroke="white"
                        strokeOpacity="0.6"
                        strokeWidth="1"
                        pathLength="1"
                        strokeDasharray="1"
                        className="animate-[ring_var(--hero-ms)_linear_both]"
                        style={{ ["--hero-ms" as string]: `${AUTOPLAY_MS}ms` }}
                      />
                    </svg>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={next}
        aria-label="Next zone"
        data-hero-fade
        {...hold}
        className={cn(
          "group pointer-events-auto flex items-center justify-center rounded-full border border-white/80 text-white transition-colors duration-300 hover:bg-white hover:text-deep",
          nextClassName,
        )}
      >
        <svg
          viewBox="0 0 20 20"
          className="size-5 transition-transform duration-300 ease-arch group-hover:translate-x-0.5 lg:size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          aria-hidden="true"
        >
          <path d="M3 10h13M11 5l5 5-5 5" />
        </svg>
      </button>
    </>
  );
}
