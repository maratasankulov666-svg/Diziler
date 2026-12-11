// Shot plan of the short "The Power Went Out for 10 Years" (survival channel). Every cut lands on a WORD of the
// narration (data/words.json from the real voice), so re-making the voice re-times the film.
import * as THREE from "three";
import WORDS from "./data/words.json";
import { World, ActorPlace, V3, BREAK, TOWER, DOCK, EXIT, STORE } from "./world";
import type { Outfit, Expr, FrontOpts } from "./lib/toon";

export const FPS = 30;
type Word = { w: string; s: number; e: number; beat: number };
export const words = WORDS as Word[];
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
/** frame where the k-th `text` of script line `beat` starts */
export const B = (beat: number, text: string, k = 1) => {
  let c = 0;
  for (const w of words) if (w.beat === beat && norm(w.w) === norm(text) && ++c === k) return Math.round(w.s * FPS);
  throw new Error(`story: "${text}" #${k} not in line ${beat}`);
};
export const BE = (beat: number, text: string, k = 1) => {
  let c = 0;
  for (const w of words) if (w.beat === beat && norm(w.w) === norm(text) && ++c === k) return Math.round(w.e * FPS);
  throw new Error(`story: "${text}" #${k} not in line ${beat}`);
};
export const VOICE_END = Math.round(words[words.length - 1].e * FPS);
export const TOTAL = VOICE_END + 45;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lv = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const hh = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
const noise = (t: number, s: number) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(hh(i + s * 57), hh(i + 1 + s * 57), u) * 2 - 1; };

// ---------------- cast ----------------
export const HERO: Outfit = { jacket: "#1f8a8a", pants: "#2e3440", boots: "#6b4a2b", hat: "bucket", cap: "#7d8a3c", scarf: "#c8302c", gloves: "#ffffff", skin: "#f8f8f5" };
let lampK = 0;
const hero = (x: number, z: number, o: Partial<FrontOpts> & { expr?: Expr }, extra: Partial<ActorPlace> = {}): ActorPlace =>
  ({ o: HERO, x, z, opts: { mode: "stand", ...o }, lamp: lampK, ...extra });

// ---------------- lights ----------------
export type LightName = "store" | "dark" | "ext" | "dim";
type LP = { lit: V3; shade: V3; lift: V3; lambert: number; sideK: number; term: number; charTint: V3; charShade: number; sun: V3;
  fog: string; fogNear: number; fogFar: number; aur: number; grade: "day" | "night" | "golden"; bg: string };
export const LP: Record<LightName, LP> = {
  store: { lit: [1.32, 1.33, 1.3], shade: [0.66, 0.66, 0.74], lift: [0.04, 0.04, 0.06], lambert: 0.25, sideK: 0.9, term: 0.3,
    charTint: [1, 0.99, 0.97], charShade: 0.92, sun: [0.3, 1, 0.45], fog: "#cfd6dc", fogNear: 28, fogFar: 95, aur: 0.25, grade: "day", bg: "#cfd6dc" },
  dark: { lit: [0.2, 0.26, 0.5], shade: [0.07, 0.08, 0.17], lift: [0.015, 0.02, 0.05], lambert: 0.35, sideK: 0.85, term: 0.2,
    charTint: [0.52, 0.6, 0.9], charShade: 0.8, sun: [-0.3, 1, 0.6], fog: "#070a16", fogNear: 5, fogFar: 34, aur: 1, grade: "night", bg: "#070a16" },
  ext: { lit: [0.42, 0.95, 0.68], shade: [0.07, 0.1, 0.22], lift: [0.02, 0.03, 0.06], lambert: 0.35, sideK: 0.85, term: 0.2,
    charTint: [0.66, 0.98, 0.8], charShade: 0.82, sun: [-0.2, 0.8, 0.9], fog: "#101a3e", fogNear: 40, fogFar: 260, aur: 1, grade: "night", bg: "#101a3e" },
  dim: { lit: [0.62, 0.64, 0.8], shade: [0.2, 0.21, 0.32], lift: [0.03, 0.03, 0.05], lambert: 0.3, sideK: 0.88, term: 0.25,
    charTint: [0.82, 0.86, 0.98], charShade: 0.86, sun: [0.4, 1, 0.8], fog: "#1a2030", fogNear: 8, fogFar: 40, aur: 0.5, grade: "night", bg: "#1a2030" },
};

// ---------------- shot output ----------------
export type Cam = { pos: V3; look: V3; fov?: number; roll?: number };
export type ShotOut = {
  cam: Cam; light: LightName; actors: ActorPlace[];
  focus?: V3; coc?: number;           // depth of field: focus point (default = look), blur at infinity (px at 1080)
  beam?: { from: V3; to: V3; k?: number; spread?: number };
  pool?: { at: V3; r: number; peak: number };
  shake?: number; zoom?: number; flash?: number; hideRoof?: boolean; fogFar?: number;
};
type Shot = { a: number; name: string; fn: (f: number, t: number, w: World) => ShotOut };

/** camera keys [frameOffset, pos, look, fov] smooth-interpolated, plus a gentle handheld drift */
const camKeys = (t: number, keys: [number, V3, V3, number?][], drift = 0.02): Cam => {
  let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
  const [t0, p0, l0, f0 = 40] = keys[i], [t1, p1, l1, f1 = f0] = keys[Math.min(i + 1, keys.length - 1)];
  const u = t1 > t0 ? smooth((t - t0) / (t1 - t0)) : 0;
  const pos = lv(p0, p1, u), look = lv(l0, l1, u);
  const d: V3 = [noise(t / 40, 1) * drift, noise(t / 45, 2) * drift, noise(t / 50, 3) * drift];
  return { pos: [pos[0] + d[0], pos[1] + d[1], pos[2] + d[2]], look, fov: lerp(f0, f1, u) };
};
const K = (f: number, f0: number) => f - f0;
const walkPhase = (t: number, speed = 1) => (t / 18) * speed;

// headlamp helpers: the lamp sits on the hat, ~1.72 m up for a standing hero
const lampAt = (x: number, z: number, y = 1.72): V3 => [x, y, z];

// ---------------- the plan ----------------
const SH: Shot[] = [];
const add = (a: number, name: string, fn: Shot["fn"]) => SH.push({ a, name, fn });

// LINE 0 — hook: the green sky, the store goes dark, "ten years"
add(0, "hook_sky", (f, t, w) => {
  w.skyU.uAur.value = 0.35 + 0.75 * easeOut(t / 40);
  return { light: "ext", cam: camKeys(t, [[0, [3.2, 0.8, 36.5], [1.2, 8, 0]], [70, [3.0, 0.9, 34.6], [0.8, 11, 0]]], 0.03), actors: [
    hero(2.2, 31, { expr: "awe", look: -0.3, headTilt: -4 }, { scale: 1 })], coc: 6, focus: [2.2, 1.5, 31] };
});
add(B(0, "And") - 3, "hook_out", (f, t, w) => {
  const out = B(0, "out");
  const k = f < out ? 1 : (f - out) < 10 ? (hh(f) > 0.5 ? 1 : 0.1) : 0;
  w.sign.color.setRGB(2.2 * k + 0.05, 2.0 * k + 0.05, 1.6 * k + 0.05);
  w.lampHeads.forEach((m, i) => { const kk = f < out + 3 + i * 3 ? 1 : 0; m.color.setRGB(3 * kk + 0.04, 2.9 * kk + 0.04, 2.5 * kk + 0.04); });
  w.setPanels(() => k);
  w.sparks.at([4.5, 5.6, STORE.z1 + 0.8], (f - out) / FPS, 7);
  return { light: "ext", cam: camKeys(t, [[0, [-24, 7, 58], [0, 4, 16]], [60, [-21, 6.2, 53], [0, 4, 16]]], 0.03), actors: [hero(2.2, 31, { expr: "shock" })], coc: 0,
    shake: f >= out && f < out + 12 ? 0.25 * (1 - (f - out) / 12) : 0 };
});
add(B(0, "For") - 2, "hook_face", (f, t) => ({
  light: "ext", cam: camKeys(t, [[0, [2.7, 1.55, 33.6], [2.2, 1.5, 31]], [40, [2.5, 1.55, 32.6], [2.2, 1.5, 31]]], 0.01), coc: 14,
  actors: [hero(2.2, 31, { expr: "terror", look: 0.1 })], flash: f >= BE(0, "years") - 2 && f < BE(0, "years") + 4 ? 1 - (f - BE(0, "years") + 2) / 6 : 0,
}));

// LINE 1 — the night shift
add(B(1, "Imagine") - 2, "shift", (f, t, w) => {
  w.setPanels(() => 1);
  return { light: "store", cam: camKeys(t, [[0, [-2.7, 1.6, 4.8], [-4.3, 1.2, 0.2]], [70, [-3.2, 1.45, 2.7], [-4.4, 1.2, 0]]]), coc: 10,
    actors: [hero(-4.4, 0, { expr: "bored", prop: "box", facing: -1, lean: 2 * Math.sin(t / 9), armK: 1 })] };
});
add(B(1, "giant"), "giant", (f, t, w) => {
  w.setPanels(() => 1);
  return { light: "store", hideRoof: true, cam: camKeys(t, [[0, [8, 12, 22], [-2, 0, 0]], [60, [18, 26, 30], [-2, 0, -1]]], 0.05), coc: 0,
    actors: [hero(-4.4, 0, { expr: "bored", prop: "box", facing: -1 }, { scale: 1.6 })] };
});

// LINE 2 — midnight, buzz, explosion, black
add(B(2, "At") - 2, "clock", (f, t, w) => {
  w.setPanels(() => 1);
  w.setClock(f >= B(2, "midnight") ? [12, 0] : [11, 59]);
  return { light: "store", cam: camKeys(t, [[0, [-2, 4.1, -13.9], [-2, 4.2, -16]], [40, [-2, 4.15, -14.6], [-2, 4.2, -16]]], 0.01), coc: 8, actors: [] };
});
add(B(2, "the") - 2, "buzz", (f, t, w) => {
  const fl = (i: number, p: THREE.Mesh) => (Math.abs(p.position.x + 4) < 0.1 ? (hh(f * 3 + i) > 0.35 ? 1 : 0.35) : 1);
  w.setPanels(fl);
  return { light: "store", cam: camKeys(t, [[0, [-4.6, 1.3, 3.2], [-4, 5.4, -3]], [40, [-4.5, 1.25, 2.6], [-4, 5.4, -3.4]]], 0.02), coc: 0,
    actors: [hero(-4.4, -0.4, { expr: "puzzled", look: -0.2, headTilt: -6 })], shake: 0.02 };
});
add(B(2, "bulb") - 2, "explode", (f, t, w) => {
  const ex = B(2, "explodes");
  w.setPanels((i, p) => (Math.abs(p.position.x + 4) < 0.1 && Math.abs(p.position.z - 1.4) < 0.2 ? (f < ex ? (hh(f * 5) > 0.3 ? 1 : 0.4) : 0) : (Math.abs(p.position.x + 4) < 0.1 ? (hh(f * 3 + i) > 0.3 ? 1 : 0.5) : 1)));
  w.sparks.at([-4, 5.45, 1.4], (f - ex) / FPS, 3);
  return { light: "store", cam: camKeys(t, [[0, [-2.6, 1.5, 5.6], [-4, 2.3, 0.6]], [50, [-2.9, 1.45, 4.8], [-4, 2.4, 0.6]]]), coc: 0,
    actors: [hero(-4.2, 1.2, { expr: f < ex ? "puzzled" : "terror", look: -0.2, arm: f < ex ? undefined : "up", armK: 1 })], shake: f >= ex && f < ex + 14 ? 0.12 : 0, flash: f >= ex && f < ex + 3 ? 0.5 : 0 };
});
add(B(2, "Then") - 2, "black", (f, t, w) => {
  const a = B(2, "everything"), b = B(2, "black") + 4;
  w.setPanels((i, p) => { const z = p.position.z, x = p.position.x; const off = lerp(a, b, clamp01((10 - z) / 22 + Math.abs(x) / 60)); return f < off ? 1 : 0; });
  const dark = clamp01((f - a) / (b - a));
  return { light: dark > 0.6 ? "dark" : "store", cam: camKeys(t, [[0, [-4, 1.6, 7.8], [-4, 1.5, -9]], [70, [-4, 1.6, 6.6], [-4, 1.5, -9]]], 0.01), coc: 0,
    actors: [hero(-4.1, 3.2, { expr: "fear" })] };
});

// LINE 3 — doors, exit chained
add(B(3, "You") - 2, "run", (f, t, w) => {
  w.setPanels(() => 0); w.doorShake(0);
  const z = lerp(3, 11.6, easeOut(t / 55));
  return { light: "dark", cam: camKeys(t, [[0, [0.7, 1.45, 15.4], [0, 1.2, 4]], [55, [0.6, 1.4, 15.5], [0, 1.25, 10]]], 0.03), coc: 6, focus: [0, 1.4, z],
    actors: [hero(0.1, z, { mode: "march", phase: walkPhase(t, 1.6), expr: "fear", lift: 90 })], pool: { at: [0, 1, 15.5], r: 4, peak: 2.2 } };
});
add(B(3, "They're") - 2, "doors", (f, t, w) => {
  w.setPanels(() => 0);
  w.doorShake(f >= B(3, "won't") ? Math.sin(f * 2.2) * 0.012 : Math.sin(f * 1.7) * 0.006);
  return { light: "ext", cam: camKeys(t, [[0, [1.7, 1.6, 20.5], [0, 1.4, 15.2]], [60, [1.3, 1.55, 19.2], [0, 1.4, 15.2]]], 0.02), coc: 6, focus: [0, 1.5, 15.3],
    actors: [hero(0.15, 15.15, { expr: f >= B(3, "won't") ? "angry" : "worried", arm: "reach", armK: 1, lean: 6 })] };
});
add(B(3, "fire") - 4, "exit", (f, t, w) => {
  w.exitShake(f >= B(3, "chained") ? Math.sin(f * 2.5) * 0.02 : 0);
  return { light: "dark", cam: camKeys(t, [[0, [-7.6, 1.5, -11.4], [-8.1, 1.2, -15.6]], [65, [-7.8, 1.4, -12.6], [-8.1, 1.15, -15.6]]], 0.02), coc: 10, focus: [-8.2, 1.2, -14.8],
    actors: [hero(-8.2, -14.8, { expr: f >= B(3, "chained") ? "furious" : "vexed", arm: "fist", armK: 1, lean: 3 * Math.sin(t / 3) })], pool: { at: [-8, 1.2, -15.6], r: 3, peak: 2.5 } };
});

// LINE 4 — alone with 40,000 cans
add(B(4, "You're") - 2, "alone", (f, t, w) => {
  w.setPanels(() => 0);
  return { light: "dark", hideRoof: true, fogFar: 160, cam: camKeys(t, [[0, [0.5, 5, 4.5], [0, 0.5, 0]], [110, [12, 30, 26], [0, 0, 0]]], 0.03), coc: 0,
    actors: [hero(0, 0, { expr: "gloom" }, { scale: 1.3 })], pool: { at: [0, 0, 0], r: 3.5, peak: 3 } };
});

// LINE 5 — headlamp, shopping for free
add(B(5, "So") - 2, "headlamp", (f, t, w) => {
  const on = B(5, "headlamp") + 4; lampK = f >= on ? 1 : 0;
  const L = lampAt(12.0, 1.6);
  return { light: "dark", cam: camKeys(t, [[0, [13.4, 1.5, 4.3], [12, 1.45, 1.6]], [50, [13.0, 1.55, 3.4], [12, 1.5, 1.6]]], 0.015), coc: 12, focus: [12, 1.6, 1.6],
    actors: [hero(12.0, 1.6, { expr: f >= on ? "delighted" : "smirk", arm: f < on ? "up" : undefined, armK: 1 })],
    beam: lampK ? { from: L, to: [13.2, 0, 4.6], k: 1 } : undefined, pool: lampK ? { at: [13, 0.6, 4.2], r: 2.5, peak: 6 } : { at: [12, 1.5, 1.6], r: 2, peak: 1.6 } };
});
add(B(5, "and") - 2, "shopping", (f, t, w) => {
  lampK = 1;
  const z = lerp(-4, 2.5, t / 75), L = lampAt(12, z);
  return { light: "dark", cam: camKeys(t, [[0, [12.6, 1.4, 3.2], [12, 1.3, -4]], [75, [12.5, 1.4, 6.4], [12, 1.3, 1]]], 0.03), coc: 8, focus: [12, 1.5, z],
    actors: [hero(12, z, { mode: "stroll", phase: walkPhase(t), expr: f >= B(5, "For") ? "joy" : "smug_content", prop: f >= B(5, "free") - 10 ? "box" : null, armK: 1 })],
    beam: { from: L, to: [12.3, 0, z + 3.2] }, pool: { at: [12.2, 0.8, z + 2], r: 2.6, peak: 6 } };
});

// LINE 6 — ice cream, mattress, cart race
add(B(6, "Ice") - 2, "icecream", (f, t) => {
  lampK = 1;
  return { light: "dark", cam: camKeys(t, [[0, [-16.2, 1.5, 1.6], [-18.2, 1.35, 0]], [45, [-16.7, 1.5, 1.0], [-18.2, 1.35, 0]]], 0.02), coc: 12,
    actors: [hero(-18.0, 0.1, { expr: "joy", prop: "icecream", reach: 0.6 + 0.4 * Math.sin(t / 4), armK: 1 })],
    beam: { from: lampAt(-18, 0.1), to: [-16.5, 0, 2.2] }, pool: { at: [-17.4, 1, 0.6], r: 3, peak: 6 } };
});
add(B(6, "A") - 2, "mattress", (f, t) => {
  lampK = 0;
  return { light: "dark", cam: camKeys(t, [[0, [-15.45, 4.8, 14.7], [-15.45, 0.4, 12.5]], [50, [-15.45, 4.3, 14.2], [-15.45, 0.4, 12.5]]], 0.01), coc: 6,
    actors: [hero(-14.6, 12.5, { expr: "content", blink: 1 }, { y: 0.57, roll: Math.PI / 2, flat: true })], pool: { at: [-15.5, 0.6, 12.5], r: 2.5, peak: 3.5 } };
});
add(B(6, "Shopping") - 2, "cart", (f, t, w) => {
  lampK = 1;
  const z = lerp(-9, 8, clamp01(t / 70)) ;
  w.cart.position.set(8, 0, z); w.cart.rotation.y = 0;
  return { light: "dark", cam: { pos: [8.9, 0.9 + noise(t / 6, 4) * 0.05, z + 3.2], look: [8, 1.2, z - 2], fov: 50 }, coc: 6, focus: [8, 1.4, z],
    actors: [hero(8, z + 0.05, { expr: "laugh_xd", arm: "up", armK: 1 }, { y: 0.48, scale: 0.92 })],
    beam: { from: [8, 2.15, z], to: [8, 0, z - 5] }, pool: { at: [8, 0.8, z - 2.5], r: 3, peak: 6 }, shake: 0.03, zoom: 0.06 };
});

// LINE 7 — day four, the tap coughs air
add(B(7, "But") - 2, "tap", (f, t, w) => {
  lampK = 1;
  const c = B(7, "coughs");
  const [bx, , bz] = BREAK;
  w.setPanels(() => 0);
  const pk = f >= c ? (f - c) % 14 / 14 : -1;
  w.puffAt(pk >= 0 && f < c + 42 ? [bx, 1.24, bz - 3.45] : null, pk);
  return { light: "dim", cam: camKeys(t, [[0, [bx + 1.0, 1.5, bz + 0.2], [bx - 0.45, 1.25, bz - 3.0]], [60, [bx + 0.75, 1.45, bz - 0.7], [bx - 0.4, 1.25, bz - 3.0]]], 0.015), coc: 10, focus: [bx - 0.7, 1.4, bz - 2.8],
    actors: [hero(bx - 0.75, bz - 2.75, { expr: f >= c ? "confused" : "neutral", arm: "reach", armK: 1, facing: 1, lean: 4 })],
    beam: { from: lampAt(bx - 0.75, bz - 2.75), to: [bx, 0.9, bz - 3.6], k: 0.6 }, pool: { at: [bx - 0.2, 1.1, bz - 3.2], r: 2, peak: 2.2 },
    shake: f >= c && f < c + 30 ? 0.02 : 0 };
});

// LINE 8 — why: pumps and water towers
add(B(8, "You") - 2, "tower_wide", (f, t, w) => {
  const [tx] = TOWER; w.setFlow(t / FPS, 6, true); w.setWater(0.85); w.pumpLight.color.setRGB(0.4, 3, 1.2);
  return { light: "ext", cam: camKeys(t, [[0, [tx + 20, 5, 26], [tx - 3, 9, 0]], [90, [tx + 16, 7, 21], [tx - 3, 10, 0]]], 0.03), coc: 0, actors: [] };
});
add(B(8, "Electric") - 2, "tower_pump", (f, t, w) => {
  const [tx] = TOWER; w.setFlow(t / FPS, 6, true); w.setWater(0.85); w.pumpLight.color.setRGB(0.4, 3, 1.2);
  return { light: "ext", cam: camKeys(t, [[0, [tx - 4, 2.5, 11], [tx - 8, 1.8, 0]], [B(8, "up") - B(8, "Electric") + 2, [tx - 3, 3, 12], [tx - 3, 3, 0]], [B(8, "towers") - B(8, "Electric") + 12, [tx + 1, 12, 15], [tx - 1, 15, 0]]], 0.02), coc: 0, actors: [] };
});
add(B(8, "No") - 2, "tower_drain", (f, t, w) => {
  const [tx] = TOWER, p = B(8, "power"), q = B(8, "pumps", 2), r = B(8, "water", 3);
  w.pumpLight.color.setRGB(f < p ? 0.4 : 0.05, f < p ? 3 : 0.05, f < p ? 1.2 : 0.05);
  w.setFlow(t / FPS, f < q ? 6 * (1 - clamp01((f - p) / (q - p))) : 0, f < q + 4);
  w.setWater(lerp(0.85, 0.04, smooth((f - r + 6) / 30)));
  return { light: "ext", cam: camKeys(t, [[0, [tx + 6, 13, 26], [tx, 15.5, 0]], [80, [tx + 4.5, 13.5, 21], [tx, 15.5, 0]]], 0.02), coc: 0, actors: [],
    shake: (f >= p && f < p + 6) || (f >= q && f < q + 6) ? 0.06 : 0 };
});

// LINE 9 — count the bottles
add(B(9, "So") - 2, "count", (f, t) => {
  lampK = 1;
  const x = 2.6, z = -11.3;
  return { light: "dark", cam: camKeys(t, [[0, [4.4, 1.5, -8.6], [1.8, 1.1, -12.6]], [B(9, "Three") - B(9, "So"), [3.9, 1.5, -9.2], [1.8, 1.1, -12.6]], [B(9, "If") - B(9, "So") + 4, [3.15, 1.6, -9.9], [2.6, 1.55, -11.3], 34]], 0.015),
    coc: 10, focus: [x, 1.5, z], actors: [hero(x, z, { expr: f >= B(9, "If") ? "worried" : "count", arm: f < B(9, "Three") ? "point" : undefined, armK: 1, facing: -1 })],
    beam: { from: lampAt(x, z), to: [1.6, 0.6, -13.4], k: 0.8 }, pool: { at: [1.8, 1.0, -12.8], r: 2.6, peak: 6 } };
});

// LINE 10 — knocks at the back door
const knocks = () => [B(10, "Three"), B(10, "slow"), B(10, "knocks", 2)];
const knockK = (f: number) => { for (const k of [B(10, "knocks") - 4, ...knocks()]) if (f >= k && f < k + 7) return 1 - (f - k) / 7; return 0; };
add(B(10, "And") - 2, "dock", (f, t, w) => {
  lampK = 1; w.dockShake(knockK(f) * 0.04); w.underDoor.color.setRGB(0, 0, 0);
  return { light: "dark", cam: camKeys(t, [[0, [4.4, 1.6, -6.2], [7.6, 1.6, -15.8]], [50, [4.7, 1.6, -7.2], [7.6, 1.6, -15.8]]], 0.02), coc: 6, focus: [6, 1.5, -10.8],
    actors: [hero(6, -10.8, { expr: f >= B(10, "knocks") ? "alarmed" : "neutral", facing: 1 })],
    beam: { from: lampAt(6, -10.8), to: [8, 1, -15.8], k: 0.9 }, pool: { at: [7.4, 1.4, -15.2], r: 3, peak: 4 }, shake: knockK(f) * 0.05 };
});
add(B(10, "Three") - 3, "knock_close", (f, t, w) => {
  lampK = 1; w.dockShake(knockK(f) * 0.05);
  return { light: "dark", cam: camKeys(t, [[0, [7.0, 1.3, -13.0], [8, 1.2, -16]], [50, [7.3, 1.25, -13.8], [8, 1.2, -16]]], 0.01), coc: 4,
    actors: [], pool: { at: [8, 1.2, -15.8], r: 2.5, peak: 4 }, shake: knockK(f) * 0.08 };
});

// LINE 11 — the voice: light under the door, "I saw your light"
add(B(11, "Then") - 2, "underdoor", (f, t, w) => {
  lampK = 1; w.dockShake(0);
  const k = 0.6 + 0.4 * noise(t / 8, 9);
  w.underDoor.color.setRGB(3 * k, 2.6 * k, 1.6 * k);
  return { light: "dark", cam: camKeys(t, [[0, [8.6, 0.22, -13.4], [8, 0.05, -16]], [45, [8.4, 0.2, -14.1], [8, 0.05, -16]]], 0.01), coc: 14, focus: [8, 0.05, -15.9], actors: [] };
});
add(B(11, "I") - 2, "fear", (f, t, w) => {
  const off = B(11, "light") + 2; lampK = f >= off ? 0 : 1;
  w.underDoor.color.setRGB(2.4, 2.1, 1.3);
  return { light: "dark", cam: camKeys(t, [[0, [6.5, 1.55, -8.9], [6, 1.5, -10.8]], [60, [6.35, 1.55, -9.4], [6, 1.5, -10.8]]], 0.006), coc: 14, focus: [6, 1.5, -10.8],
    actors: [hero(6, -10.8, { expr: "terror", look: 0.4 })], pool: lampK ? { at: [6, 1.5, -10], r: 2, peak: 4 } : { at: [6, 1.4, -10.6], r: 1.4, peak: 2 } };
});

// LINE 12 — the question + call to action
add(B(12, "Would") - 2, "door_end", (f, t, w) => {
  lampK = 0; w.underDoor.color.setRGB(2.6, 2.2, 1.4);
  return { light: "dark", cam: camKeys(t, [[0, [5.5, 1.5, -8.4], [7.8, 1.0, -16]], [130, [6.6, 1.2, -11.6], [7.9, 0.8, -16]]], 0.01), coc: 10, focus: [8, 0.5, -15.9],
    actors: [hero(6, -10.8, { expr: "fear", look: 0.6, facing: 1 })], pool: { at: [7.4, 0.8, -14.2], r: 4.5, peak: 5 } };
});

export const SHOTS = SH.map((s, i) => ({ ...s, b: i + 1 < SH.length ? SH[i + 1].a : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- overlays (title cards) ----------------
export type Card = { f0: number; f1: number; text: string; sub?: string; col?: string; y?: string };
export const CARDS: Card[] = [
  { f0: B(0, "ten") - 2, f1: B(1, "Imagine") - 2, text: "10 YEARS", sub: "WITHOUT POWER", col: "#ffd23f", y: "18%" },
  { f0: B(4, "forty"), f1: B(5, "So") - 2, text: "40,000", sub: "CANS OF FOOD", col: "#7dff9a", y: "16%" },
  { f0: B(7, "day"), f1: B(7, "turn"), text: "DAY 4", col: "#ffffff", y: "16%" },
  { f0: B(9, "Three"), f1: B(9, "If") + 10, text: "3 YEARS", sub: "OF WATER", col: "#7fd0ff", y: "16%" },
];
export const KNOCKS = () => [B(10, "knocks") - 4, ...knocks()];
export const CTA_AT = B(12, "The", 2);
/** words drawn yellow in the captions */
export const HOT = new Set(["green", "ten", "years", "explodes", "black", "locked", "forty", "thousand", "free", "four", "air", "water", "three", "knocks", "light", "door", "channel"]);
