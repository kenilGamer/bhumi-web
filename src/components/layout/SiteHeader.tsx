"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { ArrowUpRightIcon } from "@/components/ui/Button";
import { isActive, primaryNav, quoteHref } from "@/content/navigation";
import { useSite } from "@/components/site/SiteContext";
import { cn } from "@/lib/cn";
import { useLenis } from "@/components/motion/SmoothScroll";
import { MobileMenu } from "./MobileMenu";

/**
 * Concept 03 header.
 *
 * Over the homepage hero it is transparent with `mix-blend-mode: difference`,
 * so the same white marks read dark on the ivory half and light on the
 * charcoal half of the diagonal split. Once the hero has scrolled away (and on
 * every other page) it becomes a solid ivory bar.
 *
 *  - lg+: logo · indexed nav · Rajkot · Get a Quote
 *  - < 1440px: Insights/Contact move into the full-screen menu
 */
export function SiteHeader() {
  const site = useSite();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [atTop, setAtTop] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();

  // Reset on route change (state-from-props pattern, no effect needed).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setHidden(false);
    if (open) setOpen(false);
  }

  // Transparent only at the very top; solid once scrolled. Hides while
  // scrolling down, returns on any upward scroll.
  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setAtTop(y < 16);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 240);
        lastY = y;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const main = document.getElementById("main");
    main?.setAttribute("inert", "");
    const footer = document.getElementById("site-footer");
    footer?.setAttribute("inert", "");
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();
    return () => {
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
      document.documentElement.style.overflow = prev;
      lenis?.start();
    };
  }, [open, lenis]);

  const mode = open ? "menu" : isHome && atTop ? "blend" : "solid";
  const headerRef = useRef<HTMLElement>(null);

  // Over the hero, give every header item a real colour for the background
  // it sits on (ivory or charcoal, split by the hero's diagonal), instead of
  // relying on mix-blend-mode — readable to contrast checkers and assistive
  // tech. The blend remains only as the pre-hydration fallback.
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (mode !== "blend" || !header) return;
    const measure = () => {
      const hero = document.getElementById("hero");
      const w = window.innerWidth;
      const h = hero?.offsetHeight || window.innerHeight;
      header.querySelectorAll<HTMLElement>("[data-tone-item]").forEach((el) => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const split = w * (0.53 - 0.21 * (cy / h));
        el.dataset.tone = w >= 1024 && cx > split ? "dark" : "light";
      });
      header.dataset.measured = "1";
    };
    measure();
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      delete header.dataset.measured;
    };
  }, [mode]);

  return (
    <>
      <header
        ref={headerRef}
        data-mode={mode}
        onFocusCapture={() => setHidden(false)}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,transform] duration-500 ease-arch",
          hidden && !open && "-translate-y-full",
          mode === "blend" && "border-b border-transparent text-white mix-blend-difference",
          mode === "solid" && "border-b border-line bg-ivory/95 text-ink backdrop-blur-md",
          mode === "menu" && "border-b border-line-dark bg-deep text-on-dark",
        )}
      >
        <div className={cn("flex h-16 items-center justify-between gap-6 px-gutter transition-[height] duration-500 ease-arch 2xl:px-16", atTop || open ? "lg:h-24" : "lg:h-20")}>
          <Link href="/" className="rounded-card" data-tone-item>
            <Logo />
            <span className="sr-only"> — home</span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-8 xl:gap-12">
              {primaryNav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href} className={cn(item.wide && "hidden min-[1440px]:block")}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      data-tone-item
                      className="group relative block py-2 text-[0.8125rem] font-medium tracking-[0.08em] uppercase"
                    >
                      {item.label}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-x-0 -bottom-0.5 h-0.5 origin-left bg-current transition-transform duration-300 ease-arch",
                          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/contact#studio"
              data-tone-item
              className="hidden min-h-12 items-center gap-2 rounded-card border border-current px-5 text-[0.9375rem] font-medium xl:inline-flex"
            >
              <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M10 18s5.5-5.2 5.5-9.5a5.5 5.5 0 1 0-11 0C4.5 12.8 10 18 10 18Z" />
                <circle cx="10" cy="8.5" r="2" />
              </svg>
              {site.location.city}
            </Link>
            <Link
              href={quoteHref}
              data-tone-item
              data-quote
              className={cn(
                "group/btn hidden min-h-10 items-center gap-2.5 rounded-card px-4 text-sm font-medium transition-colors sm:inline-flex lg:min-h-12 lg:px-6 lg:text-[0.9375rem]",
                mode === "blend" && "bg-white text-black",
                mode === "solid" && "bg-primary text-ivory hover:bg-deep",
                mode === "menu" && "bg-ivory text-ink",
              )}
            >
              Get a Quote
              <ArrowUpRightIcon />
            </Link>
            <button
              ref={buttonRef}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              data-tone-item
              className="text-label flex min-h-11 min-w-11 items-center justify-center gap-3 rounded-control px-2 min-[1440px]:hidden"
            >
              <span className="hidden sm:inline">{open ? "Close" : "Menu"}</span>
              <span aria-hidden="true" className="relative block h-3 w-6">
                <span
                  className={cn(
                    "absolute left-0 h-px w-6 bg-current transition-transform duration-300 ease-arch",
                    open ? "top-1.5 rotate-45" : "top-0",
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 h-px bg-current transition-all duration-300 ease-arch",
                    open ? "top-1.5 w-6 -rotate-45" : "top-3 w-4",
                  )}
                />
              </span>
              <span className="sr-only sm:hidden">{open ? "Close menu" : "Open menu"}</span>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={open} onClose={close} pathname={pathname} />
    </>
  );
}
