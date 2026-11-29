"use client";

import { heroCopy, lightings, scenes } from "@/content/hero";
import { cn } from "@/lib/cn";
import { useHeroState } from "./HeroState";

const icon = "size-6 text-on-dark lg:size-7";

/**
 * Technical statistics row (Concept 03, bottom right). Values describe the
 * concept visualisation itself — never company or project claims.
 */
export function ModelStats({ className }: { className?: string }) {
  const { lighting } = useHeroState();
  const stats = [
    {
      icon: (
        <svg viewBox="0 0 28 28" className={icon} fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <path d="M3 9V3h6M19 3h6v6M25 19v6h-6M9 25H3v-6" />
          <rect x="8" y="8" width="12" height="12" />
        </svg>
      ),
      value: String(scenes.length).padStart(2, "0"),
      unit: "",
      label: "Design zones",
    },
    {
      icon: (
        <svg viewBox="0 0 28 28" className={icon} fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <path d="M14 4a7 7 0 0 0-4 12.7V20h8v-3.3A7 7 0 0 0 14 4ZM11 24h6" />
        </svg>
      ),
      value: lighting.kelvin.toLocaleString("en-IN"),
      unit: "K",
      label: `${lighting.name} light`,
    },
    {
      icon: (
        <svg viewBox="0 0 28 28" className={icon} fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <circle cx="14" cy="14" r="10" />
          <path d="M14 4v20M4 14h20" />
        </svg>
      ),
      value: String(lightings.length).padStart(2, "0"),
      unit: "",
      label: "Light moods",
    },
  ];

  return (
    <div className={cn("text-on-dark", className)}>
      <ul className="grid grid-cols-3">
        {stats.map((s, i) => (
          <li
            key={i}
            data-hero-fade
            className={cn("flex flex-col gap-2 lg:gap-3", i > 0 && "border-l border-white/25 pl-4 lg:pl-6 2xl:pl-10")}
          >
            {s.icon}
            <div className="flex flex-col-reverse">
              <span className="mt-1 text-xs text-on-dark-2 lg:text-[0.9375rem]">{s.label}</span>
              <span className="text-xl font-semibold tracking-[-0.01em] text-white tabular-nums lg:text-[1.75rem] lg:leading-none">
                {s.value}
                {s.unit && <span className="ml-1.5 text-xs font-normal text-on-dark lg:text-base">{s.unit}</span>}
                <span className="sr-only"> — </span>
              </span>
            </div>
          </li>
        ))}
      </ul>
      <p data-hero-fade className="text-micro mt-4 text-on-dark-2 lg:mt-5">
        {heroCopy.modelLabel}
      </p>
    </div>
  );
}
