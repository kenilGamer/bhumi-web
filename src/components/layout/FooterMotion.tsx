"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";

/**
 * Footer effects, attached to the enclosing <footer>:
 *  1. Wordmark rise — the BHUMI letters rise out of their masks and brighten,
 *     scrubbed over the last stretch of the page.
 *  2. Curtain — the page lifts off a footer held beneath it (sticky). Only when
 *     the footer fits the viewport (a taller footer could never show its top)
 *     and motion is allowed.
 *  3. Spotlight — a warm light follows the cursor across the footer and lights
 *     the wordmark (fine pointers only).
 * Reduced motion: no rise, no curtain; the wordmark shows at rest.
 */
export function FooterMotion() {
  const marker = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const footer = marker.current?.closest("footer");
    if (!footer) return;
    const reduced = prefersReducedMotion();
    const cleanups: (() => void)[] = [];

    // 2. curtain: a true sticky curtain when the footer fits the viewport;
    //    otherwise its content rises out from under the page edge (parallax).
    if (!reduced) {
      const layers = footer.querySelectorAll<HTMLElement>("[data-footer-layer]");
      let parallax: gsap.core.Tween | null = null;
      let mode: "sticky" | "parallax" | null = null;
      const fit = () => {
        const next = footer.offsetHeight <= window.innerHeight - 24 ? "sticky" : "parallax";
        if (next === mode) return;
        mode = next;
        footer.toggleAttribute("data-curtain", next === "sticky");
        footer.setAttribute("data-lift", "");
        parallax?.scrollTrigger?.kill();
        parallax?.revert();
        parallax = null;
        if (next === "parallax" && layers.length) {
          parallax = gsap.fromTo(
            layers,
            { y: () => -Math.min(footer.offsetHeight, window.innerHeight) * 0.35 },
            {
              y: 0,
              ease: "none",
              scrollTrigger: { trigger: footer, start: "top bottom", end: "top 15%", scrub: true, invalidateOnRefresh: true },
            },
          );
        }
      };
      fit();
      const ro = new ResizeObserver(fit);
      ro.observe(footer);
      window.addEventListener("resize", fit);
      // keyboard focus must never land on a link still covered by the page
      const reveal = () => {
        if (mode !== "sticky") return;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (window.scrollY < max - 1) window.scrollTo({ top: max });
      };
      footer.addEventListener("focusin", reveal);
      cleanups.push(() => {
        ro.disconnect();
        window.removeEventListener("resize", fit);
        footer.removeEventListener("focusin", reveal);
        parallax?.scrollTrigger?.kill();
        parallax?.revert();
        footer.removeAttribute("data-curtain");
        footer.removeAttribute("data-lift");
      });
    }

    // 1. wordmark rise
    const wordmark = footer.querySelector<HTMLElement>("[data-wordmark]");
    const letters = footer.querySelectorAll<HTMLElement>("[data-wm-letter]");
    if (!reduced && wordmark && letters.length) {
      const ctx = gsap.context(() => {
        const end = () => ScrollTrigger.maxScroll(window) - 8;
        const start = () => Math.max(0, end() - Math.min(footer.offsetHeight, window.innerHeight) * 0.9);
        gsap
          .timeline({ scrollTrigger: { start, end, scrub: 0.8, invalidateOnRefresh: true } })
          .fromTo(letters, { yPercent: 108 }, { yPercent: 0, duration: 1, stagger: 0.09, ease: "power3.out" }, 0)
          .fromTo(wordmark, { "--wm-a": 0.03 }, { "--wm-a": 0.11, duration: 1.36, ease: "none" }, 0);
      }, footer);
      cleanups.push(() => ctx.revert());
    }

    // 3. spotlight
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      let frame = 0;
      let x = 0;
      let y = 0;
      const paint = () => {
        frame = 0;
        const r = footer.getBoundingClientRect();
        footer.style.setProperty("--fx", `${x - r.left}px`);
        footer.style.setProperty("--fy", `${y - r.top}px`);
        letters.forEach((el) => {
          const lr = el.getBoundingClientRect();
          el.style.setProperty("--sx", `${x - lr.left}px`);
          el.style.setProperty("--sy", `${y - lr.top}px`);
        });
      };
      const move = (e: PointerEvent) => {
        x = e.clientX;
        y = e.clientY;
        if (!frame) frame = requestAnimationFrame(paint);
      };
      const enter = (e: PointerEvent) => {
        move(e);
        footer.setAttribute("data-spot", "");
      };
      const leave = () => footer.removeAttribute("data-spot");
      footer.addEventListener("pointermove", move);
      footer.addEventListener("pointerenter", enter);
      footer.addEventListener("pointerleave", leave);
      cleanups.push(() => {
        cancelAnimationFrame(frame);
        footer.removeEventListener("pointermove", move);
        footer.removeEventListener("pointerenter", enter);
        footer.removeEventListener("pointerleave", leave);
        leave();
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return <span ref={marker} hidden aria-hidden="true" />;
}
