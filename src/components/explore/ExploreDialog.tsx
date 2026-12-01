"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useHeroState } from "@/components/hero/HeroState";
import { useLenis } from "@/components/motion/SmoothScroll";
import { heroVisual, lightings, scenes } from "@/content/hero";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/gsap";
import { hasWebGL } from "./webgl";

const loadScene = () => import("./ExploreScene");
const ExploreScene = dynamic(loadScene, {
  ssr: false,
  loading: () => (
    <p className="absolute inset-0 flex items-center justify-center text-label text-on-dark-2">Loading 3D model…</p>
  ),
});

const CAPTION = "Concept model, simplified. Not a completed project.";

/** Shown when the device has no WebGL, or the 3D view fails to load or start. */
function Fallback() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-gutter">
      <Image
        src={heroVisual.src}
        alt={heroVisual.alt}
        width={heroVisual.width}
        height={heroVisual.height}
        sizes="(min-width: 1024px) 60vw, 92vw"
        className="h-auto w-full max-w-4xl"
      />
      <p className="text-on-dark-2">3D isn&apos;t supported on this device — here is the visualisation instead.</p>
    </div>
  );
}

/**
 * Keeps a failed 3D load (e.g. a stale chunk after a redeploy, or a WebGL
 * context the browser refuses) inside the dialog instead of the page's error screen.
 */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Fallback /> : this.props.children;
  }
}

/** Prefetch on intent; a failure here is handled when the dialog opens. */
const prefetchScene = () => {
  loadScene().catch(() => {});
};

function CubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M12 2.8 20 7v10l-8 4.2L4 17V7l8-4.2Z" />
      <path d="M4 7l8 4.2L20 7M12 11.2v10" />
    </svg>
  );
}

/**
 * "Explore in 3D": an opt-in full-screen dialog with a real-time model of the
 * concept pavilion. Three.js loads only when the dialog opens; zone and
 * lighting choices are shared with the hero (HeroState).
 */
export function ExploreDialog({ className }: { className?: string }) {
  const { sceneIndex, setScene, lighting, setLighting, setPaused } = useHeroState();
  const lenis = useLenis();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const radios = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [picked, setPicked] = useState(false);

  const show = useCallback(() => {
    setWebgl(hasWebGL());
    setReduced(prefersReducedMotion());
    setPicked(false);
    setOpen(true);
  }, []);

  // open / close side effects: modal, page scroll lock, hero autoplay
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open) {
      if (!d.open) d.showModal();
      setPaused(true);
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      return () => {
        setPaused(false);
        lenis?.start();
        document.documentElement.style.overflow = "";
      };
    }
    if (d.open) d.close();
  }, [open, lenis, setPaused]);

  // deep link: /#explore (on load or via an in-page link) opens the dialog
  useEffect(() => {
    const check = () => {
      if (window.location.hash === "#explore") show();
    };
    const frame = requestAnimationFrame(check);
    window.addEventListener("hashchange", check);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", check);
    };
  }, [show]);

  const onClose = () => {
    setOpen(false);
    if (window.location.hash === "#explore") {
      history.replaceState(history.state, "", window.location.pathname + window.location.search);
    }
    triggerRef.current?.focus();
  };

  const selectZone = (i: number) => {
    setPicked(true);
    setScene(i);
  };

  const onRadioKey = (e: KeyboardEvent, i: number) => {
    const d = ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + lightings.length) % lightings.length;
    setLighting(lightings[n].id);
    radios.current[n]?.focus();
  };

  const activeId = picked ? scenes[sceneIndex].id : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={show}
        onPointerEnter={prefetchScene}
        onFocus={prefetchScene}
        className={cn(
          "pointer-events-auto inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/30 bg-deep/60 px-4 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-deep",
          className,
        )}
      >
        <CubeIcon />
        Explore in 3D
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="explore-title"
        aria-describedby="explore-desc"
        // Lenis is stopped while open; without this it cancels touch swipes on the control rows
        data-lenis-prevent
        onClose={onClose}
        className="pointer-events-auto fixed inset-0 m-0 h-svh max-h-none w-screen max-w-none overflow-hidden bg-deep p-0 text-on-dark backdrop:bg-deep"
      >
        {open && (
          <div className="relative h-full w-full">
            {webgl ? (
              <SceneBoundary>
                <ExploreScene
                  sceneId={activeId}
                  lightingId={lighting.id}
                  reducedMotion={reduced}
                  onSelectZone={selectZone}
                />
              </SceneBoundary>
            ) : (
              <Fallback />
            )}

            {/* header */}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-4 lg:p-8">
              <div className="rounded-card bg-deep/80 px-4 py-3 backdrop-blur-md">
                <h2 id="explore-title" className="text-label text-white">
                  Concept pavilion — Explore in 3D
                </h2>
                <p className="mt-2 text-sm text-on-dark-2">{CAPTION}</p>
                <p id="explore-desc" className="sr-only">
                  A simplified model of the concept pavilion: a curved white shell with fluted oak ends and full-height glass,
                  containing a living area, an oak dining table under a halo pendant, a lit library wall and a reading lounge.
                  Choose a zone to move the camera there, and a lighting mood to relight the model.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close 3D view"
                onClick={() => dialogRef.current?.close()}
                className="pointer-events-auto flex size-11 shrink-0 items-center justify-center rounded-full border border-white/30 bg-deep/60 text-white backdrop-blur-sm transition-colors hover:border-white"
              >
                <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M3 3l10 10M13 3 3 13" />
                </svg>
              </button>
            </div>

            {/* controls */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-3 p-4 lg:flex-row lg:items-end lg:justify-between lg:p-8">
              <div className="pointer-events-auto min-w-0 rounded-card bg-deep/80 p-3 backdrop-blur-md lg:p-4">
                <p id="explore-zones" className="text-label mb-2 text-on-dark-2 lg:mb-3">
                  Zones
                </p>
                <ul aria-labelledby="explore-zones" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible">
                  {scenes.map((s, i) => {
                    const on = s.id === activeId;
                    return (
                      <li key={s.id}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => selectZone(i)}
                          className={cn(
                            "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm whitespace-nowrap transition-colors",
                            on ? "border-white bg-white text-ink" : "border-white/30 bg-deep/60 text-white hover:border-white",
                          )}
                        >
                          <span className="font-mono text-[0.6875rem]">{s.index}</span>
                          {s.title}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="pointer-events-auto min-w-0 rounded-card bg-deep/80 p-3 backdrop-blur-md lg:p-4">
                <p id="explore-light" className="text-label mb-2 text-on-dark-2 lg:mb-3">
                  Lighting
                </p>
                <div role="radiogroup" aria-labelledby="explore-light" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible">
                  {lightings.map((l, i) => {
                    const checked = l.id === lighting.id;
                    return (
                      <button
                        key={l.id}
                        ref={(el) => {
                          radios.current[i] = el;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        tabIndex={checked ? 0 : -1}
                        onClick={() => setLighting(l.id)}
                        onKeyDown={(e) => onRadioKey(e, i)}
                        className={cn(
                          "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm whitespace-nowrap transition-colors",
                          checked ? "border-white bg-white text-ink" : "border-white/30 bg-deep/60 text-white hover:border-white",
                        )}
                      >
                        {l.name}
                        <span className={cn("font-mono text-[0.6875rem]", checked ? "text-ink-2" : "text-on-dark-2")}>
                          {l.kelvin.toLocaleString("en-IN")}K
                        </span>
                      </button>
                    );
                  })}
                </div>
                {webgl && (
                  <p className="mt-3 hidden text-xs text-on-dark-2 lg:block">Drag to orbit · scroll to zoom · arrow keys rotate</p>
                )}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
