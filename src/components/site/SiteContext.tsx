"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteInfo } from "@/lib/data/types";

const Ctx = createContext<SiteInfo | null>(null);

/** Business settings (from Admin → Settings) for client components. */
export function SiteProvider({ value, children }: { value: SiteInfo; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSite(): SiteInfo {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSite must be used inside SiteProvider");
  return v;
}
