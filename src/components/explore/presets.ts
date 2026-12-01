import { lightings } from "@/content/hero";

/**
 * Data for the Explore in 3D pavilion: dimensions, camera viewpoints per zone
 * and a light rig per lighting mood. Pure data, so it is unit tested
 * (presets.test.ts) and tuned here without touching the scene code.
 *
 * Coordinates are metres, floor at y = 0. The pavilion is an L (as in the
 * render): two glazed wings meet at the back corner (-4, -4). Wing A runs
 * along x with its back wall at z = -4; wing B runs along z with its back
 * wall at x = -4; both open (glass) towards +x/+z, where the camera sits.
 */

export type Vec3 = [number, number, number];
export type CameraView = { position: Vec3; target: Vec3 };
export type LightRig = {
  background: string;
  sun: { position: Vec3; color: string; intensity: number };
  /** hemisphere (sky/ground) light intensity */
  ambient: number;
  /** interior lamp (point light) intensity */
  lamp: number;
  /** emissive strength of pendant, shelf strips and lamp shades */
  emissive: number;
};

export const PAVILION = {
  /** back corner of the L (x and z) */
  corner: -4,
  /** wing length from the back corner to its open end */
  reach: 8,
  /** wing width, back wall to glass front */
  wing: 3.5,
  height: 3.2,
  slab: 0.35,
  /** shell band thickness and outer corner radius */
  shell: 0.28,
  cornerRadius: 0.8,
  /** fluted oak ribs lining each open end */
  ribCount: 7,
} as const;

export const LIMITS = { minDistance: 6, maxDistance: 40, minPolar: 0.35, maxPolar: 1.45 } as const;

export const OVERVIEW: CameraView = { position: [11, 8.5, 11], target: [-0.5, 1, -0.5] };

const ZONE_VIEWS: Record<string, CameraView> = {
  living: { position: [4.5, 4.2, 6.5], target: [-2.3, 0.6, 2] },
  dining: { position: [3.4, 2.5, 3.4], target: [-2, 0.9, -2] },
  library: { position: [2, 3.6, 3.8], target: [1.6, 1.4, -3.5] },
  lounge: { position: [8, 4, 3], target: [2.9, 0.7, -1.9] },
};

/** Where each zone's furniture group sits (its camera target). */
export function zoneTarget(sceneId: string): Vec3 | null {
  return ZONE_VIEWS[sceneId]?.target ?? null;
}

export function zoneView(sceneId: string): CameraView {
  return ZONE_VIEWS[sceneId] ?? OVERVIEW;
}

const RIGS: Record<string, LightRig> = {
  evening: {
    background: "#17191d",
    sun: { position: [-8, 6, -6], color: "#8fa3c7", intensity: 0.35 },
    ambient: 0.75,
    lamp: 3,
    emissive: 2.2,
  },
  golden: {
    background: "#3a2f27",
    sun: { position: [-12, 4, 8], color: "#ffb46b", intensity: 2.2 },
    ambient: 0.95,
    lamp: 1.4,
    emissive: 1,
  },
  day: {
    background: "#dfe3e6",
    sun: { position: [6, 14, 10], color: "#fff6ea", intensity: 3 },
    ambient: 1.4,
    lamp: 0.15,
    emissive: 0.15,
  },
};

export function lightRig(lightingId: string): LightRig {
  return RIGS[lightingId] ?? RIGS[lightings[0].id];
}
