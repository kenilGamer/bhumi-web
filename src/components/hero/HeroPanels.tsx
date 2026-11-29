"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { lightings, pavilionConcept, pavilionMaterials } from "@/content/hero";
import { cn } from "@/lib/cn";
import { useHeroState } from "./HeroState";

type PanelId = "concept" | "materials" | "lighting";

const tabs: { id: PanelId; label: string }[] = [
  { id: "concept", label: "Concept" },
  { id: "materials", label: "Material Library" },
  { id: "lighting", label: "Lighting" },
];

function LightingOptions({ labelledBy }: { labelledBy: string }) {
  const { lighting, setLighting } = useHeroState();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const d = ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + lightings.length) % lightings.length;
    setLighting(lightings[n].id);
    refs.current[n]?.focus();
  };
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex flex-col">
      {lightings.map((l, i) => {
        const checked = l.id === lighting.id;
        return (
          <button
            key={l.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => setLighting(l.id)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              "flex min-h-11 items-center gap-3 border-b border-line py-2 text-left transition-colors last:border-b-0",
              checked ? "text-ink" : "text-ink-2 hover:text-ink",
            )}
          >
            <span className="text-micro w-12 shrink-0 text-ink-2 tabular-nums">{l.kelvin.toLocaleString("en-IN")}K</span>
            <span className="flex flex-col">
              <span className={cn(checked ? "font-serif text-[1.125rem] italic" : "text-[0.9375rem] font-medium")}>
                {l.name}
              </span>
              <span className="text-xs leading-snug text-ink-2">{l.note}</span>
            </span>
            <span
              aria-hidden="true"
              className={cn("ml-auto size-1.5 bg-ink transition-transform duration-300", checked ? "scale-100" : "scale-0")}
            />
          </button>
        );
      })}
    </div>
  );
}

/**
 * Concept 03 bottom-left labels as disclosure controls:
 * Concept (design intent), Material Library (palette) and Lighting (re-grades
 * the visual). Desktop: the panel floats beside the labels. Mobile: inline.
 */
export function HeroPanels({ className }: { className?: string }) {
  const { lighting } = useHeroState();
  const [open, setOpen] = useState<PanelId | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        document.getElementById(`${uid}-${open}-tab`)?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, uid]);

  const current: Record<PanelId, string> = {
    concept: `${pavilionConcept.index} — Pavilion`,
    materials: `${pavilionMaterials.length} finishes`,
    lighting: lighting.name,
  };

  return (
    <div ref={rootRef} data-hero-fade className={cn("relative text-ink", className)}>
      <span aria-hidden="true" className="mb-4 block h-px w-12 bg-ink lg:mb-5" />
      <ul className="flex flex-col">
        {tabs.map((t) => {
          const isOpen = open === t.id;
          return (
            <li key={t.id}>
              <button
                id={`${uid}-${t.id}-tab`}
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${uid}-${t.id}-panel`}
                onClick={() => setOpen(isOpen ? null : t.id)}
                className="group flex min-h-10 w-full items-center gap-4 text-left lg:min-h-9"
              >
                <span
                  className={cn(
                    "relative text-[0.8125rem] font-medium tracking-[0.32em] uppercase transition-colors",
                    isOpen ? "text-ink" : "text-ink/80 group-hover:text-ink",
                  )}
                >
                  {t.label}
                </span>
                <span className="text-micro text-ink-2 lg:hidden xl:inline">— {current[t.id]}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {tabs.map((t) => (
        <div
          key={t.id}
          id={`${uid}-${t.id}-panel`}
          role="region"
          aria-labelledby={`${uid}-${t.id}-tab`}
          hidden={open !== t.id}
          className="mt-4 rounded-card border border-line bg-ivory p-5 shadow-[0_24px_60px_-20px_rgb(23_25_29/0.35)] lg:absolute lg:bottom-0 lg:left-[calc(100%+2rem)] lg:mt-0 lg:w-[23rem] motion-safe:animate-[menu-in_400ms_var(--ease-arch)_both]"
        >
          <p id={`${uid}-${t.id}-title`} className="text-label mb-3 text-ink-2">
            {t.label}
          </p>

          {t.id === "concept" && (
            <>
              <p className="font-serif text-[1.375rem] leading-tight italic">
                {pavilionConcept.index} · {pavilionConcept.name}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{pavilionConcept.summary}</p>
              <ul className="mt-4 flex flex-col border-t border-line">
                {pavilionConcept.ideas.map((idea, i) => (
                  <li key={idea} className="flex min-h-9 items-center gap-3 border-b border-line py-1.5 text-sm last:border-b-0">
                    <span className="text-micro text-ink-2">{String(i + 1).padStart(2, "0")}</span>
                    {idea}
                  </li>
                ))}
              </ul>
            </>
          )}

          {t.id === "materials" && (
            <ul className="grid grid-cols-2 gap-x-4">
              {pavilionMaterials.map((m) => (
                <li key={m.id} className="flex min-h-12 items-center gap-3 border-b border-line py-2">
                  <span
                    aria-hidden="true"
                    className="size-6 shrink-0 rounded-card border border-ink/10"
                    style={{ backgroundColor: m.color }}
                  />
                  <span className="flex flex-col leading-tight">
                    <span className="text-sm text-ink">{m.name}</span>
                    <span className="text-micro text-ink-2 uppercase">
                      {m.role} · {m.finish}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {t.id === "lighting" && <LightingOptions labelledBy={`${uid}-${t.id}-title`} />}
        </div>
      ))}
    </div>
  );
}
