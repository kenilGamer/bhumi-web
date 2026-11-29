"use client";

import Lenis from "lenis";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";

// Tiny external store so any component can read the single Lenis instance.
let current: Lenis | null = null;
const listeners = new Set<() => void>();
const setCurrent = (l: Lenis | null) => {
  current = l;
  listeners.forEach((fn) => fn());
};
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** The shared Lenis instance (null on the server and when reduced motion disables it). */
export function useLenis() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}

/**
 * The one Lenis instance for the app, driven by GSAP's ticker so Lenis and
 * ScrollTrigger share a single animation frame.
 *  - Reduced motion: Lenis is not created; native scrolling is used.
 *  - Touch devices keep native scrolling (syncTouch off) so mobile feels natural.
 *  - `anchors` keeps in-page anchor links working (smoothly, offset for the header).
 *  - Lenis drives the real window scroll position, so browser history and
 *    Next.js scroll restoration keep working.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (prefersReducedMotion() || current) return;
    const instance = new Lenis({
      autoRaf: false,
      lerp: 0.1,
      syncTouch: false,
      anchors: { offset: -96 },
    });
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setCurrent(instance);
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      setCurrent(null);
    };
  }, []);

  return <>{children}</>;
}
