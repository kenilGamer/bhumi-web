"use client";

import { CameraControls, ContactShadows } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type KeyboardEvent } from "react";
import * as THREE from "three";
import { scenes } from "@/content/hero";
import { PavilionModel } from "./PavilionModel";
import { LIMITS, OVERVIEW, PAVILION, lightRig, zoneTarget, zoneView } from "./presets";

type Props = {
  /** Active zone, or null for the overview. */
  sceneId: string | null;
  lightingId: string;
  reducedMotion: boolean;
  onSelectZone: (index: number) => void;
};

type Controls = CameraControls;

/** Writes test/debug hooks onto the wrapper: camera position and first-frame readiness. */
function Probe({ wrapperRef }: { wrapperRef: React.RefObject<HTMLDivElement | null> }) {
  const camera = useThree((s) => s.camera);
  const frame = useRef(0);
  useFrame(() => {
    const el = wrapperRef.current;
    if (!el) return;
    if (frame.current === 0) el.setAttribute("data-explore-ready", "");
    if (frame.current++ % 6) return;
    const v = camera.position.toArray().map((n) => n.toFixed(1)).join(",");
    if (el.dataset.exploreCamera !== v) el.dataset.exploreCamera = v;
  });
  return null;
}

function AutoOrbit({ controlsRef, activeRef }: { controlsRef: React.RefObject<Controls | null>; activeRef: React.RefObject<boolean> }) {
  useFrame((_, delta) => {
    const c = controlsRef.current;
    if (c && activeRef.current) c.azimuthAngle += 0.06 * delta;
  });
  return null;
}

/** Flies (or, with reduced motion, cuts) the camera to the chosen zone. Lives inside the Canvas so the controls exist. */
function Director({ controlsRef, sceneId, reducedMotion, orbitingRef }: { controlsRef: React.RefObject<Controls | null>; sceneId: string | null; reducedMotion: boolean; orbitingRef: React.RefObject<boolean> }) {
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  useEffect(() => {
    const c = controlsRef.current;
    if (!c) return;
    const v = sceneId ? zoneView(sceneId) : OVERVIEW;
    if (sceneId) orbitingRef.current = false;
    // portrait screens see less width: pull the camera back so the subject fits
    const f = aspect < 1 ? Math.min(2.2, 1 / Math.pow(aspect, 0.9)) : 1;
    const pos = v.position.map((p, i) => v.target[i] + (p - v.target[i]) * f) as [number, number, number];
    void c.setLookAt(...pos, ...v.target, !reducedMotion);
  }, [controlsRef, sceneId, reducedMotion, orbitingRef, aspect]);
  return null;
}

const MARKERS = scenes.flatMap((s, i) => {
  const t = zoneTarget(s.id);
  return t ? [{ scene: s, index: i, at: new THREE.Vector3(t[0], t[1] + 1.1, t[2]) }] : [];
});

/**
 * Projects each zone marker into screen space every frame. The markers are
 * plain DOM buttons rendered by ExploreScene (no nested React roots).
 */
function MarkerProjector({ markersRef }: { markersRef: React.RefObject<(HTMLButtonElement | null)[]> }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    MARKERS.forEach((m, i) => {
      const el = markersRef.current[i];
      if (!el) return;
      v.copy(m.at).project(camera);
      const visible = v.z < 1;
      el.style.visibility = visible ? "" : "hidden";
      el.style.transform = `translate3d(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px, 0) translate(-50%, -50%)`;
    });
  });
  return null;
}

export default function ExploreScene({ sceneId, lightingId, reducedMotion, onSelectZone }: Props) {
  const wrapper = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls | null>(null);
  const orbiting = useRef(!reducedMotion);
  const markers = useRef<(HTMLButtonElement | null)[]>([]);
  const rig = lightRig(lightingId);
  const ground = useMemo(() => "#" + new THREE.Color(rig.background).lerp(new THREE.Color("#8a8178"), 0.18).getHexString(), [rig.background]);
  const dpr: [number, number] = typeof window !== "undefined" && window.innerWidth < 768 ? [1, 1.25] : [1, 1.75];

  const onKey = (e: KeyboardEvent) => {
    const c = controls.current;
    if (!c) return;
    const step: Record<string, () => void> = {
      ArrowLeft: () => c.rotate(-0.25, 0, true),
      ArrowRight: () => c.rotate(0.25, 0, true),
      ArrowUp: () => c.rotate(0, -0.15, true),
      ArrowDown: () => c.rotate(0, 0.15, true),
      "+": () => c.dolly(1.5, true),
      "=": () => c.dolly(1.5, true),
      "-": () => c.dolly(-1.5, true),
    };
    if (!step[e.key]) return;
    e.preventDefault();
    orbiting.current = false;
    step[e.key]();
  };

  return (
    <div
      ref={wrapper}
      tabIndex={0}
      role="group"
      aria-roledescription="3D model"
      aria-label="Concept pavilion. Drag or use the arrow keys to rotate; scroll or press plus and minus to zoom."
      data-explore-lighting={lightingId}
      onKeyDown={onKey}
      className="absolute inset-0 touch-none outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-inset"
    >
      <Canvas
        shadows
        dpr={dpr}
        camera={{ fov: 40, position: OVERVIEW.position, near: 0.1, far: 200 }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          // the two shell wings are mitred with clipping planes
          gl.localClippingEnabled = true;
        }}
      >
        <color attach="background" args={[rig.background]} />
        <fog attach="fog" args={[rig.background, 22, 55]} />
        <hemisphereLight color="#ffffff" groundColor={ground} intensity={rig.ambient} />
        <directionalLight
          position={rig.sun.position}
          color={rig.sun.color}
          intensity={rig.sun.intensity}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />
        <PavilionModel rig={rig} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -PAVILION.slab - 0.06, 0]} receiveShadow>
          <circleGeometry args={[90, 64]} />
          <meshStandardMaterial color={ground} roughness={1} />
        </mesh>
        <ContactShadows position={[0, -PAVILION.slab - 0.05, 0]} scale={18} blur={2.4} opacity={0.45} far={4} frames={1} />
        <CameraControls
          ref={controls}
          makeDefault
          minDistance={LIMITS.minDistance}
          maxDistance={LIMITS.maxDistance}
          minPolarAngle={LIMITS.minPolar}
          maxPolarAngle={LIMITS.maxPolar}
          truckSpeed={0}
          smoothTime={reducedMotion ? 0 : 0.35}
          onStart={() => (orbiting.current = false)}
        />
        <Director controlsRef={controls} sceneId={sceneId} reducedMotion={reducedMotion} orbitingRef={orbiting} />
        <AutoOrbit controlsRef={controls} activeRef={orbiting} />
        <Probe wrapperRef={wrapper} />
        <MarkerProjector markersRef={markers} />
      </Canvas>
      {/* zone markers: mouse shortcuts only; keyboard and screen-reader users have the zone list */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {MARKERS.map((m, i) => {
          const on = m.scene.id === sceneId;
          return (
            <button
              key={m.scene.id}
              ref={(el) => {
                markers.current[i] = el;
              }}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => onSelectZone(m.index)}
              className={`pointer-events-auto absolute top-0 left-0 flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs whitespace-nowrap shadow-lg backdrop-blur-sm transition-colors ${
                on ? "border-white bg-white text-ink" : "border-white/40 bg-deep/70 text-white hover:bg-deep"
              }`}
              style={{ transform: "translate3d(-200px, -200px, 0)" }}
            >
              <span className="font-mono text-[0.625rem]">{m.scene.index}</span>
              {m.scene.title}
            </button>
          );
        })}
      </div>
    </div>
  );
}
