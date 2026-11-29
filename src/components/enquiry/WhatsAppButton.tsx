"use client";

import { useEffect, useState } from "react";
import { useSite } from "@/components/site/SiteContext";
import { cn } from "@/lib/cn";

/**
 * Floating WhatsApp shortcut. Appears once the visitor has scrolled past the
 * first screen, so it never competes with the hero. Number is configurable
 * (site settings / NEXT_PUBLIC_WHATSAPP_NUMBER).
 */
export function WhatsAppButton() {
  const site = useSite();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const text = encodeURIComponent(`Hello ${site.shortName}, I'd like to discuss an interior project.`);
  return (
    <a
      href={`${site.contact.whatsapp.href}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with the studio on WhatsApp"
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={cn(
        "group fixed right-4 bottom-4 z-40 flex h-14 items-center gap-3 rounded-full bg-deep pr-5 pl-4 text-ivory shadow-[0_12px_40px_-12px_rgb(0_0_0/0.6)] ring-1 ring-white/10 transition-all duration-500 ease-arch sm:right-6 sm:bottom-6",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.2-.3-.2-.5-.3Z" />
      </svg>
      <span className="text-sm font-medium">WhatsApp</span>
    </a>
  );
}
