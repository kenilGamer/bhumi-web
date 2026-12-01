import assert from "node:assert/strict";
import { test } from "node:test";
import { lightings, scenes } from "@/content/hero";
import { LIMITS, OVERVIEW, lightRig, zoneView, type CameraView } from "./presets";

const dist = (v: CameraView) => Math.hypot(...v.position.map((p, i) => p - v.target[i]));
const polar = (v: CameraView) => Math.acos((v.position[1] - v.target[1]) / dist(v));

test("every hero scene has a distinct view", () => {
  const views = scenes.map((s) => zoneView(s.id));
  views.forEach((v) => assert.notEqual(v, OVERVIEW));
  const keys = new Set(views.map((v) => v.position.join(",")));
  assert.equal(keys.size, scenes.length);
});

test("views stay inside orbit limits", () => {
  for (const v of [OVERVIEW, ...scenes.map((s) => zoneView(s.id))]) {
    const d = dist(v);
    assert.ok(d >= LIMITS.minDistance && d <= LIMITS.maxDistance, `distance ${d}`);
    const p = polar(v);
    assert.ok(p >= LIMITS.minPolar && p <= LIMITS.maxPolar, `polar ${p}`);
  }
});

test("every lighting mood has a rig, warmer moods have brighter lamps", () => {
  for (const l of lightings) assert.ok(lightRig(l.id));
  assert.ok(lightRig("evening").lamp > lightRig("golden").lamp);
  assert.ok(lightRig("golden").lamp > lightRig("day").lamp);
  assert.ok(lightRig("day").sun.intensity > lightRig("evening").sun.intensity);
});

test("unknown ids fall back", () => {
  assert.equal(zoneView("x"), OVERVIEW);
  assert.deepEqual(lightRig("x"), lightRig(lightings[0].id));
});
