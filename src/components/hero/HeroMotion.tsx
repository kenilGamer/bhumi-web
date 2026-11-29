"use client";

import { useEffect } from "react";
import { gsap } from "@/lib/gsap";

const DESKTOP = "(min-width: 64rem)";
const PLANE = {
  desktop: {
    from: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)",
    to: "polygon(53% 0%, 100% 0%, 100% 100%, 32% 100%)",
  },
  mobile: {
    from: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
    to: "polygon(0% 6%, 100% 0%, 100% 100%, 0% 100%)",
  },
};

/**
 * Hero choreography (GSAP + ScrollTrigger). Renders nothing.
 *
 * Initial hidden states come from `html.motion` CSS (set by an inline script
 * before first paint) so server-rendered content never flashes. On mount the
 * timeline takes over, removes the class and clears its inline styles when
 * done. Everything is scoped to #hero in a gsap.context / matchMedia and
 * reverted on unmount, so re-renders and route changes never duplicate
 * ScrollTriggers. Reduced motion: nothing runs and the content is static.
 */
export function HeroMotion() {
  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const root = document.documentElement;
    const mm = gsap.matchMedia(hero);
    // matchMedia re-runs on breakpoint changes; only the first run plays the intro.
    let introPlayed = false;

    mm.add(
      { desktop: DESKTOP, mobile: "(max-width: 63.99rem)", motion: "(prefers-reduced-motion: no-preference)" },
      (ctx) => {
        const { desktop, motion } = ctx.conditions as { desktop: boolean; motion: boolean };
        if (!motion) {
          root.classList.remove("motion");
          return;
        }
        const q = gsap.utils.selector(hero);
        const plane = desktop ? PLANE.desktop : PLANE.mobile;

        if (!introPlayed) {
        introPlayed = true;
        // Take over the CSS pre-paint states as inline styles, then drop the class.
        // LCP-sized text is never hidden: on mobile the headline and copy only
        // rise (transform), so they paint on the first frame. The masked line
        // reveal runs on desktop, where the pavilion render is the LCP element.
        gsap.set(q("[data-hero-model]"), { y: 90, scale: 0.94 });
        if (desktop) gsap.set(q("[data-hero-line] > span"), { yPercent: 110 });
        gsap.set(q("[data-hero-letter]"), { yPercent: 110 });
        gsap.set(q("[data-hero-rise]"), { y: 22 });
        gsap.set(q("[data-hero-fade]"), { opacity: 0, y: 18 });
        gsap.set(q("[data-hero-rule]"), { scaleX: 0, transformOrigin: "0% 50%" });
        gsap.set(q("[data-hero-pin]"), { scale: 0 });
        gsap.set(q("[data-hero-plane]"), { clipPath: plane.from });
        root.classList.remove("motion");

        const tl = gsap.timeline({ defaults: { ease: "expo.out", duration: 1.3 } });
        tl.to(q("[data-hero-plane]"), { clipPath: plane.to, duration: 1.5, ease: "expo.inOut" }, 0)
          .to(q("[data-hero-rule]"), { scaleX: 1, duration: 1, stagger: 0.1 }, 0.35)
          .to(q("[data-hero-rise]"), { y: 0, stagger: 0.06, duration: 1.2 }, 0.1)
          .to(q("[data-hero-letter]"), { yPercent: 0, stagger: 0.05, duration: 1.4 }, 0.7)
          .to(q("[data-hero-model]"), { y: 0, scale: 1, duration: 1.8 }, 0.55)
          .to(q("[data-hero-fade]"), { opacity: 1, y: 0, stagger: 0.05, duration: 1 }, 0.9)
          .to(q("[data-hero-pin]"), { scale: 1, stagger: 0.08, duration: 0.8, ease: "back.out(2)" }, 1.6);
        if (desktop) tl.to(q("[data-hero-line] > span"), { yPercent: 0, stagger: 0.09 }, 0.45);
        tl          .add(() => {
            gsap.set(q("[data-hero-plane]"), { clearProps: "clipPath" });
            gsap.set(q("[data-hero-line] > span, [data-hero-letter], [data-hero-rise], [data-hero-fade], [data-hero-rule], [data-hero-pin], [data-hero-model]"), {
              clearProps: "transform,opacity",
            });
          });
        }

        // Slow float — the only ambient loop; it pauses when the hero is off-screen.
        const float = gsap.to(q("[data-hero-float]"), {
          y: -10,
          duration: 3.6,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });

        // Hold the float while the pointer is over the visual so hotspots are easy to hit.
        const floatEl = q("[data-hero-float]")[0];
        const holdFloat = () => float.pause();
        const releaseFloat = () => float.resume();
        floatEl?.addEventListener("pointerenter", holdFloat);
        floatEl?.addEventListener("pointerleave", releaseFloat);

        // Scroll-linked depth: model drifts up and recedes; BHUMI type moves faster.
        const st = { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 };
        gsap.to(q("[data-hero-scroll]"), { yPercent: -14, scale: 0.94, ease: "none", scrollTrigger: st });
        gsap.to(q("[data-hero-bhumi]"), { yPercent: -45, ease: "none", scrollTrigger: { ...st } });
        gsap.to(q("[data-hero-copy]"), { y: -60, ease: "none", scrollTrigger: { ...st } });
        gsap.to(float, {
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            onLeave: () => float.pause(),
            onEnterBack: () => float.resume(),
          },
        });

        // Pointer parallax (desktop, fine pointers only): the model tilts toward
        // the cursor, the type drifts the opposite way for depth.
        if (desktop && window.matchMedia("(pointer: fine)").matches) {
          const tilt = q("[data-hero-tilt]")[0];
          const type = q("[data-hero-bhumi-inner]")[0];
          gsap.set(tilt, { transformPerspective: 1400 });
          const rx = gsap.quickTo(tilt, "rotationX", { duration: 1.2, ease: "power3.out" });
          const ry = gsap.quickTo(tilt, "rotationY", { duration: 1.2, ease: "power3.out" });
          const tx = gsap.quickTo(tilt, "x", { duration: 1.2, ease: "power3.out" });
          const ty = gsap.quickTo(tilt, "y", { duration: 1.2, ease: "power3.out" });
          const bx = gsap.quickTo(type, "x", { duration: 1.6, ease: "power3.out" });
          const onMove = (e: PointerEvent) => {
            const r = hero.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            ry(nx * 6);
            rx(-ny * 4);
            tx(nx * 18);
            ty(ny * 12);
            bx(-nx * 24);
          };
          const onLeave = () => {
            rx(0);
            ry(0);
            tx(0);
            ty(0);
            bx(0);
          };
          hero.addEventListener("pointermove", onMove);
          hero.addEventListener("pointerleave", onLeave);
          return () => {
            hero.removeEventListener("pointermove", onMove);
            hero.removeEventListener("pointerleave", onLeave);
            floatEl?.removeEventListener("pointerenter", holdFloat);
            floatEl?.removeEventListener("pointerleave", releaseFloat);
          };
        }
        return () => {
          floatEl?.removeEventListener("pointerenter", holdFloat);
          floatEl?.removeEventListener("pointerleave", releaseFloat);
        };
      },
    );

    return () => {
      mm.revert();
      root.classList.remove("motion");
    };
  }, []);

  return null;
}
