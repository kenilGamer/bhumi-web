"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";

/**
 * Scroll reveals for the subtree this component sits in (its parent element).
 *
 *   data-reveal           → fade + rise
 *   data-reveal="image"   → masked clip reveal with a slow image settle
 *
 * Why scoped: GSAP writes inline styles. Doing that from a component in the
 * root layout can touch server-rendered nodes before React has hydrated them,
 * which causes hydration mismatches. A component's effects only run after its
 * own subtree has hydrated, so placing <RevealScope /> inside the content it
 * animates (end of each page, inside the footer) guarantees GSAP only touches
 * hydrated DOM. Everything is reverted on unmount (route change).
 *
 * Pre-paint hiding comes from `html.reveal` (inline bootstrap); this removes
 * it once the scope has taken over. Reduced motion: everything stays visible.
 */
export function RevealScope() {
  const marker = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const scope = marker.current?.parentElement;
    const html = document.documentElement;
    if (!scope) return;
    if (prefersReducedMotion()) {
      html.classList.remove("reveal");
      return;
    }

    const ctx = gsap.context(() => {
      const all = gsap.utils.toArray<HTMLElement>("[data-reveal]", scope).filter(
        // the hero and priority (LCP) images are never hidden or animated in
        (el) => !el.closest("#hero") && !el.querySelector('img[fetchpriority="high"]'),
      );
      const fades = all.filter((el) => el.dataset.reveal !== "image");
      const images = all.filter((el) => el.dataset.reveal === "image");

      if (fades.length) gsap.set(fades, { opacity: 0, y: 32 });
      if (images.length) gsap.set(images, { clipPath: "inset(14% 6% 14% 6%)", opacity: 0 });
      html.classList.remove("reveal");

      if (fades.length) {
        ScrollTrigger.batch(fades, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, overwrite: true }),
        });
      }
      if (images.length) {
        ScrollTrigger.batch(images, {
          start: "top 92%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              duration: 1.5,
              ease: "expo.out",
              stagger: 0.1,
              overwrite: true,
            });
            const imgs = batch.map((b) => (b as HTMLElement).querySelector("img")).filter(Boolean);
            if (imgs.length) gsap.fromTo(imgs, { scale: 1.14 }, { scale: 1, duration: 2, ease: "expo.out", stagger: 0.1, clearProps: "transform" });
          },
        });
      }
      ScrollTrigger.refresh();
    }, scope);

    return () => ctx.revert();
  }, []);

  return <span ref={marker} hidden aria-hidden="true" />;
}
