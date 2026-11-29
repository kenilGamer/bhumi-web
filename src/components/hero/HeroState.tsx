"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { lightings, scenes, type Lighting, type Scene } from "@/content/hero";

type HeroState = {
  scene: Scene;
  sceneIndex: number;
  lighting: Lighting;
  paused: boolean;
  setPaused: (v: boolean) => void;
  setLighting: (id: string) => void;
  setScene: (index: number) => void;
  next: () => void;
};

const Ctx = createContext<HeroState | null>(null);

/**
 * Shared hero state: active zone (scene) and lighting mood. Controls, hotspots
 * and the visual all read from here; a future 3D mode plugs into the same state.
 */
export function HeroStateProvider({ children }: { children: ReactNode }) {
  const [lightingId, setLightingId] = useState(lightings[0].id);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const value = useMemo<HeroState>(() => {
    const count = scenes.length;
    return {
      lighting: lightings.find((l) => l.id === lightingId) ?? lightings[0],
      scene: scenes[sceneIndex],
      sceneIndex,
      paused,
      setPaused,
      setLighting: setLightingId,
      setScene: (i) => setSceneIndex(((i % count) + count) % count),
      next: () => setSceneIndex((i) => (i + 1) % count),
    };
  }, [lightingId, sceneIndex, paused]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useHeroState() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useHeroState must be used inside HeroStateProvider");
  return v;
}
