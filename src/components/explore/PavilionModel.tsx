"use client";

import type {} from "@react-three/fiber"; // registers the R3F JSX elements
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { pavilionMaterials } from "@/content/hero";
import { PAVILION, type LightRig } from "./presets";

const { corner: O, reach: LEN, wing: W, height: H, slab: S, shell: T, cornerRadius: R, ribCount } = PAVILION;
/** inner corner radius of the shell band */
const RI = R - T;
/** the shell's front lip stops this far below the ceiling; glass fills beneath */
const LIP = 0.55;
/** glass line: inner face of the front lip */
const FRONT = O + W - T / 2;
/** far ends of the wings */
const END = O + LEN;

const color = (id: string, fallback: string) => pavilionMaterials.find((m) => m.id === id)?.color ?? fallback;
const C = {
  oak: color("oak", "#B07A45"),
  plaster: color("plaster", "#ECE8E2"),
  travertine: color("travertine", "#D8CDBE"),
  boucle: color("boucle", "#D6D2CB"),
  olive: color("olive", "#7D7A3E"),
  brass: color("brass", "#B58A4C"),
  glow: "#ffcf91",
  leaf: "#5b6b3a",
  mullion: "#2a2724",
};

type V3 = [number, number, number];

/**
 * Shell cross-section (u = across the wing from the back wall, v = height):
 * back wall, rounded corner, roof, rounded corner and a short front lip.
 */
function shellProfile() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0, H + T - R);
  s.absarc(R, H + T - R, R, Math.PI, Math.PI / 2, true);
  s.lineTo(W - R, H + T);
  s.absarc(W - R, H + T - R, R, Math.PI / 2, 0, true);
  s.lineTo(W, H - LIP);
  s.lineTo(W - T, H - LIP);
  s.lineTo(W - T, H - RI);
  s.absarc(W - T - RI, H - RI, RI, 0, Math.PI / 2, false);
  s.lineTo(T + RI, H);
  s.absarc(T + RI, H - RI, RI, Math.PI / 2, Math.PI, false);
  s.lineTo(T, 0);
  s.closePath();
  return s;
}

/** A rib following the inside of the shell, as a smooth curve in (u, v) at depth d. */
function ribCurve(d: number) {
  const e = 0.07;
  const pts: THREE.Vector3[] = [];
  const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
    for (let i = 0; i <= 10; i++) {
      const a = a0 + ((a1 - a0) * i) / 10;
      pts.push(new THREE.Vector3(cx + r * Math.cos(a), cy + r * Math.sin(a), d));
    }
  };
  pts.push(new THREE.Vector3(T + e, 0.02, d), new THREE.Vector3(T + e, (H - RI) / 2, d));
  arc(T + RI, H - RI, RI - e, Math.PI, Math.PI / 2);
  arc(W - T - RI, H - RI, RI - e, Math.PI / 2, 0);
  pts.push(new THREE.Vector3(W - T - e, H - LIP, d));
  return new THREE.CatmullRomCurve3(pts, false, "centripetal");
}

/** Rounded polygon in the floor plane (shape y = -world z). */
function roundedPlan(points: [number, number][], r: number) {
  const s = new THREE.Shape();
  const n = points.length;
  const p = (i: number) => new THREE.Vector2(points[(i + n) % n][0], -points[(i + n) % n][1]);
  for (let i = 0; i < n; i++) {
    const prev = p(i - 1);
    const cur = p(i);
    const next = p(i + 1);
    const a = cur.clone().add(prev.clone().sub(cur).setLength(r));
    const b = cur.clone().add(next.clone().sub(cur).setLength(r));
    if (i === 0) s.moveTo(a.x, a.y);
    else s.lineTo(a.x, a.y);
    s.quadraticCurveTo(cur.x, cur.y, b.x, b.y);
  }
  s.closePath();
  return s;
}

const FLOOR_PLAN: [number, number][] = [
  [O, O],
  [END, O],
  [END, FRONT],
  [FRONT, FRONT],
  [FRONT, END],
  [O, END],
];

function useGeometries() {
  return useMemo(() => {
    const m = 0.7;
    return {
      shell: new THREE.ExtrudeGeometry(shellProfile(), { depth: LEN, bevelEnabled: false, curveSegments: 16 }),
      base: new THREE.ExtrudeGeometry(
        roundedPlan(
          [
            [O - m, O - m],
            [END + m, O - m],
            [END + m, FRONT + 1.2],
            [FRONT + 1.2, FRONT + 1.2],
            [FRONT + 1.2, END + m],
            [O - m, END + m],
          ],
          0.9,
        ),
        { depth: S, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 12 },
      ),
      floor: new THREE.ShapeGeometry(roundedPlan(FLOOR_PLAN, 0.3), 12),
      ribs: Array.from({ length: ribCount }, (_, i) => new THREE.TubeGeometry(ribCurve(0.08 + i * 0.13), 64, 0.035, 6, false)),
    };
  }, []);
}

const FLAT = new THREE.Euler(-Math.PI / 2, 0, 0);
// The two wings are mitred along the diagonal through the back corner (x = z):
// wing A keeps x ≥ z, wing B keeps z ≥ x.
const CLIP_A = [new THREE.Plane(new THREE.Vector3(1, 0, -1).normalize(), 0)];
const CLIP_B = [new THREE.Plane(new THREE.Vector3(-1, 0, 1).normalize(), 0)];

function useMaterials(rig: LightRig) {
  const m = useMemo(() => {
    const shell = (clippingPlanes: THREE.Plane[]) =>
      new THREE.MeshStandardMaterial({ color: C.plaster, roughness: 0.9, clippingPlanes, side: THREE.DoubleSide });
    const depth = (clippingPlanes: THREE.Plane[]) =>
      new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, clippingPlanes });
    return {
      shellA: shell(CLIP_A),
      shellB: shell(CLIP_B),
      depthA: depth(CLIP_A),
      depthB: depth(CLIP_B),
      plaster: new THREE.MeshStandardMaterial({ color: C.plaster, roughness: 0.92 }),
      travertine: new THREE.MeshStandardMaterial({ color: C.travertine, roughness: 0.7 }),
      oak: new THREE.MeshStandardMaterial({ color: C.oak, roughness: 0.55 }),
      boucle: new THREE.MeshStandardMaterial({ color: C.boucle, roughness: 1 }),
      olive: new THREE.MeshStandardMaterial({ color: C.olive, roughness: 0.95 }),
      leaf: new THREE.MeshStandardMaterial({ color: C.leaf, roughness: 0.9 }),
      mullion: new THREE.MeshStandardMaterial({ color: C.mullion, roughness: 0.5, metalness: 0.4 }),
      glass: new THREE.MeshStandardMaterial({
        color: "#cfe3e8",
        transparent: true,
        opacity: 0.16,
        roughness: 0.05,
        metalness: 0.1,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    };
  }, []);
  // emissive finishes follow the lighting mood, so they are rebuilt per mood
  const lit = useMemo(
    () => ({
      brass: new THREE.MeshStandardMaterial({
        color: C.brass,
        roughness: 0.35,
        metalness: 0.8,
        emissive: C.glow,
        emissiveIntensity: rig.emissive * 0.6,
      }),
      glow: new THREE.MeshStandardMaterial({ color: C.glow, emissive: C.glow, emissiveIntensity: rig.emissive }),
    }),
    [rig.emissive],
  );
  useEffect(() => () => Object.values(m).forEach((mat) => mat.dispose()), [m]);
  useEffect(() => () => Object.values(lit).forEach((mat) => mat.dispose()), [lit]);
  return { ...m, ...lit };
}
type Mats = ReturnType<typeof useMaterials>;
type Geos = ReturnType<typeof useGeometries>;

const Box = ({
  args,
  position,
  rotation,
  material,
  shadow = true,
}: {
  args: V3;
  position: V3;
  rotation?: V3;
  material: THREE.Material;
  shadow?: boolean;
}) => (
  <mesh position={position} rotation={rotation} material={material} castShadow={shadow} receiveShadow>
    <boxGeometry args={args} />
  </mesh>
);

/**
 * One wing of the shell in its own frame: u (across) = local x, v = y,
 * extrusion depth = local z. `openAt` says which end of the extrusion is the
 * open, oak-lined end.
 */
function Wing({
  g,
  m,
  which,
  position,
  rotation,
  openAt,
}: {
  g: Geos;
  m: Mats;
  which: "A" | "B";
  position: V3;
  rotation: V3;
  openAt: "start" | "end";
}) {
  const ribsDepth = 0.16 + (ribCount - 1) * 0.13;
  return (
    <group position={position} rotation={rotation}>
      <mesh
        geometry={g.shell}
        material={which === "A" ? m.shellA : m.shellB}
        customDepthMaterial={which === "A" ? m.depthA : m.depthB}
        castShadow
        receiveShadow
      />
      <group position={[0, 0, openAt === "start" ? 0 : LEN - ribsDepth]}>
        {g.ribs.map((rib, i) => (
          <mesh key={i} geometry={rib} material={m.oak} castShadow />
        ))}
      </group>
    </group>
  );
}

/** Glass front of a wing with dark mullions, from the inner corner to the open end. */
function Facade({ m, axis }: { m: Mats; axis: "x" | "z" }) {
  const len = END - FRONT;
  const mid = (FRONT + END) / 2;
  const h = H - LIP;
  const along = (a: number, y: number): V3 => (axis === "x" ? [a, y, FRONT] : [FRONT, y, a]);
  const size = (l: number, y: number, t: number): V3 => (axis === "x" ? [l, y, t] : [t, y, l]);
  const posts = Array.from({ length: 5 }, (_, i) => FRONT + 0.05 + (i * (len - 0.1)) / 4);
  return (
    <group>
      <mesh position={along(mid, h / 2)} material={m.glass}>
        <boxGeometry args={size(len, h, 0.02)} />
      </mesh>
      {posts.map((a) => (
        <Box key={a} args={size(0.05, h, 0.06)} position={along(a, h / 2)} material={m.mullion} shadow={false} />
      ))}
      <Box args={size(len, 0.05, 0.08)} position={along(mid, 0.025)} material={m.mullion} shadow={false} />
    </group>
  );
}

function Living({ m, rig }: { m: Mats; rig: LightRig }) {
  return (
    <group name="living">
      <Box args={[2.4, 0.02, 2.4]} position={[-2.3, 0.01, 2]} material={m.boucle} shadow={false} />
      <Box args={[0.9, 0.42, 2.4]} position={[-3.15, 0.21, 2]} material={m.boucle} />
      <Box args={[0.2, 0.45, 2.4]} position={[-3.5, 0.63, 2]} material={m.boucle} />
      <mesh position={[-2.05, 0.18, 2]} material={m.oak} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.36, 40]} />
      </mesh>
      <mesh position={[-1.2, 0.25, 3.3]} material={m.travertine} castShadow>
        <cylinderGeometry args={[0.2, 0.16, 0.5, 20]} />
      </mesh>
      <mesh position={[-1.2, 0.9, 3.3]} material={m.leaf} castShadow>
        <sphereGeometry args={[0.45, 20, 16]} />
      </mesh>
      <pointLight position={[-2.3, 2.4, 2]} color={C.glow} intensity={rig.lamp * 5} distance={7} decay={2} />
    </group>
  );
}

function Chair({ position, facing, m }: { position: V3; facing: number; m: Mats }) {
  return (
    <group position={position} rotation={[0, facing, 0]}>
      <Box args={[0.45, 0.06, 0.45]} position={[0, 0.46, 0]} material={m.boucle} />
      <Box args={[0.45, 0.42, 0.05]} position={[0, 0.72, -0.21]} material={m.boucle} />
      <Box args={[0.4, 0.43, 0.4]} position={[0, 0.215, 0]} material={m.oak} />
    </group>
  );
}

function Dining({ m, rig }: { m: Mats; rig: LightRig }) {
  const chairs: { p: V3; f: number }[] = [
    ...[-0.75, 0, 0.75].flatMap((x) => [
      { p: [x, 0, -0.8] as V3, f: 0 },
      { p: [x, 0, 0.8] as V3, f: Math.PI },
    ]),
    { p: [-1.5, 0, 0], f: Math.PI / 2 },
    { p: [1.5, 0, 0], f: -Math.PI / 2 },
  ];
  return (
    <group name="dining" position={[-2, 0, -2]} rotation={[0, Math.PI / 4, 0]}>
      <Box args={[2.4, 0.06, 1]} position={[0, 0.75, 0]} material={m.oak} />
      <Box args={[0.08, 0.72, 0.8]} position={[-0.95, 0.36, 0]} material={m.oak} />
      <Box args={[0.08, 0.72, 0.8]} position={[0.95, 0.36, 0]} material={m.oak} />
      {chairs.map((c, i) => (
        <Chair key={i} position={c.p} facing={c.f} m={m} />
      ))}
      <mesh position={[0, 2.25, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.brass}>
        <torusGeometry args={[0.55, 0.025, 12, 64]} />
      </mesh>
      <mesh position={[0, 2.72, 0]} material={m.brass}>
        <cylinderGeometry args={[0.005, 0.005, 0.95, 6]} />
      </mesh>
      <pointLight position={[0, 2.05, 0]} color={C.glow} intensity={rig.lamp * 6} distance={8} decay={2} />
    </group>
  );
}

function Library({ m }: { m: Mats }) {
  const x = 1.6;
  const z = O + T + 0.19;
  const w = 3.2;
  const h = 2.6;
  return (
    <group name="library">
      <Box args={[w, h, 0.04]} position={[x, h / 2, z - 0.16]} material={m.oak} />
      {[0, 0.65, 1.3, 1.95, 2.58].map((y) => (
        <Box key={y} args={[w, 0.04, 0.34]} position={[x, y + 0.02, z]} material={m.oak} />
      ))}
      {[-1.58, -0.53, 0.53, 1.58].map((dx) => (
        <Box key={dx} args={[0.04, h, 0.34]} position={[x + dx, h / 2, z]} material={m.oak} />
      ))}
      {[0.63, 1.28, 1.93].map((y) => (
        <Box key={y} args={[w - 0.1, 0.015, 0.02]} position={[x, y, z + 0.14]} material={m.glow} shadow={false} />
      ))}
      {[x - 1.95, x + 1.95].map((px) => (
        <group key={px} position={[px, 0, z + 0.05]}>
          <mesh position={[0, 0.25, 0]} material={m.travertine} castShadow>
            <cylinderGeometry args={[0.22, 0.18, 0.5, 24]} />
          </mesh>
          <mesh position={[0, 0.85, 0]} material={m.leaf} castShadow>
            <sphereGeometry args={[0.4, 20, 16]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Armchair({ position, facing, m }: { position: V3; facing: number; m: Mats }) {
  return (
    <group position={position} rotation={[0, facing, 0]}>
      <Box args={[0.85, 0.42, 0.85]} position={[0, 0.21, 0]} material={m.olive} />
      <Box args={[0.85, 0.5, 0.18]} position={[0, 0.62, -0.34]} material={m.olive} />
      <Box args={[0.15, 0.25, 0.85]} position={[-0.42, 0.5, 0]} material={m.olive} />
      <Box args={[0.15, 0.25, 0.85]} position={[0.42, 0.5, 0]} material={m.olive} />
    </group>
  );
}

function Lounge({ m, rig }: { m: Mats; rig: LightRig }) {
  return (
    <group name="lounge">
      <Armchair position={[2.4, 0, -1.7]} facing={0.6} m={m} />
      <Armchair position={[3.4, 0, -2.6]} facing={1.2} m={m} />
      <group position={[3.5, 0, -1.3]}>
        <mesh position={[0, 0.8, 0]} material={m.brass}>
          <cylinderGeometry args={[0.015, 0.015, 1.6, 8]} />
        </mesh>
        <mesh position={[0, 1.6, 0]} material={m.glow}>
          <cylinderGeometry args={[0.16, 0.22, 0.28, 24, 1, true]} />
        </mesh>
        <pointLight position={[0, 1.5, 0]} color={C.glow} intensity={rig.lamp * 3} distance={6} decay={2} />
      </group>
    </group>
  );
}

/** The concept pavilion (L plan, as in the render), built from simple geometry. */
export function PavilionModel({ rig }: { rig: LightRig }) {
  const g = useGeometries();
  const m = useMaterials(rig);
  useEffect(() => () => Object.values(g).flat().forEach((geo) => geo.dispose()), [g]);
  return (
    <group>
      <mesh geometry={g.base} material={m.plaster} rotation={FLAT} position={[0, -S - 0.05, 0]} receiveShadow castShadow />
      <mesh geometry={g.floor} material={m.travertine} rotation={FLAT} position={[0, 0.002, 0]} receiveShadow />
      {/* wing A runs along x (open end at x = END); wing B along z (open end at z = END) */}
      <Wing g={g} m={m} which="A" position={[END, 0, O]} rotation={[0, -Math.PI / 2, 0]} openAt="start" />
      <Wing g={g} m={m} which="B" position={[O, 0, O]} rotation={[0, 0, 0]} openAt="end" />
      <Facade m={m} axis="x" />
      <Facade m={m} axis="z" />
      <Living m={m} rig={rig} />
      <Dining m={m} rig={rig} />
      <Library m={m} />
      <Lounge m={m} rig={rig} />
    </group>
  );
}
