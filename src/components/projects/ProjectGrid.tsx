"use client";

import { useState } from "react";
import type { ProjectSummary } from "@/lib/data/types";
import { cn } from "@/lib/cn";
import { ProjectCard } from "./ProjectCard";

type Filter = string;

/**
 * Filterable asymmetric project grid. First item is the large feature; the
 * rest alternate wide/narrow with a vertical offset for an editorial rhythm.
 */
export function ProjectGrid({
  projects,
  categories,
  limit,
  headingAs = "h3",
  priorityLead = false,
}: {
  projects: ProjectSummary[];
  categories: string[];
  limit?: number;
  headingAs?: "h2" | "h3";
  /** Preload the lead image when the grid is the page's LCP (e.g. /projects). */
  priorityLead?: boolean;
}) {
  const [filter, setFilter] = useState<Filter>("All");
  const filters: Filter[] = ["All", ...categories.filter((c) => projects.some((p) => p.category === c))];
  const list = projects.filter((p) => filter === "All" || p.category === filter).slice(0, limit);
  const [lead, ...rest] = list;

  return (
    <div>
      <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const count = f === "All" ? projects.length : projects.filter((p) => p.category === f).length;
          const on = f === filter;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(f)}
              className={cn(
                "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors duration-300",
                on ? "border-ink bg-ink text-ivory" : "border-line text-ink hover:border-ink",
              )}
            >
              {f}
              <span className={cn("font-mono text-[0.6875rem]", on ? "text-ivory/70" : "text-ink-2")}>{count}</span>
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="sr-only">
        {list.length} projects shown
      </p>

      {lead && (
        <div key={filter} className="mt-12 grid gap-x-8 gap-y-16 lg:mt-16 lg:grid-cols-12 lg:gap-y-24">
          <div className="lg:col-span-12">
            <ProjectCard project={lead} size="lg" headingAs={headingAs} priority={priorityLead && filter === "All"} />
          </div>
          {rest.map((p, i) => {
            const pattern = i % 4;
            return (
              <div
                key={p.slug}
                className={cn(
                  pattern === 0 && "lg:col-span-7",
                  pattern === 1 && "lg:col-span-5 lg:mt-32",
                  pattern === 2 && "lg:col-span-5",
                  pattern === 3 && "lg:col-span-7 lg:mt-32",
                )}
              >
                <ProjectCard project={p} size={pattern === 1 || pattern === 2 ? "sm" : "md"} headingAs={headingAs} />
              </div>
            );
          })}
        </div>
      )}
      {!lead && <p className="mt-12 text-ink-2">No projects in this category yet.</p>}
    </div>
  );
}
