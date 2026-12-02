// Shot plan for short01 "Don't Save Your Water". Everything is timed to the narration (words.json):
// S(i)/E(i) = start/end of script sentence i, W(i, "word") = onset of that word inside sentence i.
// Camera grammar from the cartoon-3d-short bible: cuts on place changes, smootherstep glides of 18-40 f,
// every hold creeps in, rolls of 4-5 deg, impact flip-shakes, visual reactions 0-3 f before their word.
import WORDS from "./words.json";
import { State, Cam, V3, FxCard, groundY } from "./world";
import { Pen, Expr, FrontOpts, fxBurst } from "./toon";
import type { Light } from "./lights";

export const FPS = 30;
type Word = { w: string; s: number; e: number };
const words = WORDS as Word[];
const LINES = [
  "Lost in the desert with one bottle of water, the worst thing you can do is save it.",
  "Your car dies on a dirt road. It's forty-three degrees, and there's no shade for miles.",
  "So you do the smart thing. One tiny sip an hour.",
  "Then you start walking. At noon. In the sun.",
  "By two, your head is pounding. By three, you've stopped sweating.",
  "Wait. Isn't that good?",
  "You see, sweat is your radiator. When it stops, your body starts to cook.",
  "The army's survival manual says hard work in that heat burns through nineteen liters of water a day.",
  "Your bottle holds one.",
  "So the manual says it plainly: do not ration your water. Conserve your sweat.",
  "Water in the bottle can't cool you down. Water inside you can.",
  "So you drink it, sit in the shadow of your car, and walk only at night.",
  "Because out here, the bottle you saved is the one that gets you.",
];
const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9' -]/g, "").replace(/-/g, " ").split(/\s+/).filter(Boolean);
// sentence i owns words [first[i], first[i+1]) of words.json (counts from the script; numbers spelled out)
const counts = LINES.map((l) => norm(l).length);
const first: number[] = []; counts.reduce((a, n, i) => { first[i] = a; return a + n; }, 0);
const idx = (i: number, k: number) => Math.min(words.length - 1, first[i] + k);
export const S = (i: number) => words[idx(i, 0)].s;
export const E = (i: number) => words[idx(i, counts[i] - 1)].e;
export const W = (i: number, w: string, nth = 0) => {
  const toks = norm(LINES[i]); let n = 0;
  for (let k = 0; k < toks.length; k++) if (toks[k] === w && n++ === nth) return words[idx(i, k)].s;
  return S(i);
};
export const TOTAL = Math.ceil((E(12) + 0.7) * FPS);

// ---------------- helpers ----------------
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
const L3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const LEAD = 2 / FPS;
/** camera keys: glide from key to key with smootherstep over `dur` seconds starting at `t` */
type Key = { t: number; dur?: number; c: Cam };
const glide = (keys: Key[], t: number): Cam => {
  let c = keys[0].c;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i], u = ss(k.t, k.t + (k.dur ?? 0.9), t);
    if (u <= 0) break;
    c = { pos: L3(c.pos, k.c.pos, u), look: L3(c.look, k.c.look, u), fov: c.fov + (k.c.fov - c.fov) * u, roll: c.roll + (k.c.roll - c.roll) * u };
  }
  return c;
};
/** creeping push toward the look point: frac of the distance per second */
const creep = (c: Cam, t0: number, t: number, rate = 0.07): Cam => {
  const u = Math.max(0, t - t0) * rate;
  return { ...c, pos: L3(c.pos, c.look, Math.min(0.4, u)) };
};
/** impact flip-shake: sign flips every frame, decays over 7 f */
const kick = (c: Cam, t: number, at: number[], amp = 0.05): Cam => {
  let dx = 0, dy = 0;
  for (const a of at) { const f = Math.round((t - a) * FPS); if (f >= 0 && f < 7) { const k = amp * (1 - f / 7) * (f % 2 ? -1 : 1); dx += k; dy += k * 0.6; } }
  return dx || dy ? { ...c, pos: [c.pos[0] + dx, c.pos[1] + dy, c.pos[2]], look: [c.look[0] + dx, c.look[1] + dy, c.look[2]] } : c;
};
const cam = (pos: V3, look: V3, fov = 36, roll = 0): Cam => ({ pos, look, fov, roll });
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** blink: 4-frame lid curve every 0.5-2.3 s */
const lid = (t: number) => {
  const f = Math.round(t * FPS); let s = 8;
  for (let n = 0; s <= f && n < 400; n++) { const k = f - s; if (k >= 0 && k < 4) return [0.5, 1, 1, 0.5][k]; s += Math.round(15 + 54 * hh(n, 13)); }
  return 0;
};
const HY = (x: number, z: number) => groundY(x, z);
/** the world's camera-relative sun (same formula as world.ts) for a shot whose view axis is (fx, fz) */
const sunVec = (f: [number, number], azD: number, elD: number): V3 => {
  const n = Math.hypot(f[0], f[1]), fx = f[0] / n, fz = f[1] / n, az = (azD * Math.PI) / 180, el = (elD * Math.PI) / 180;
  const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
  return [hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)];
};

// ---------------- fx drawings ----------------
const steamDraw = (p: Pen) => {
  const g = p.g;
  for (const [x, y, r] of [[128, 150, 70], [88, 120, 50], [170, 115, 55], [128, 80, 52]]) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.6, "rgba(250,250,250,0.7)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
};
/** rising steam from a point: n puffs on a loop, each grows and fades */
const steam = (out: FxCard[], t: number, x: number, y: number, z: number, rate = 1, size = 1, n = 6) => {
  for (let i = 0; i < n; i++) {
    const age = ((t * rate * 0.7 + i / n) % 1);
    const w = size * (0.35 + 1.1 * age), a = Math.sin(Math.PI * Math.min(1, age * 1.15));
    if (a < 0.05) continue;
    const q = Math.round(a * 8) / 8;
    out.push({ key: `steam${q}`, cw: 256, ch: 256, draw: (p) => { p.g.globalAlpha = q; steamDraw(p); p.g.globalAlpha = 1; }, x: x + 0.25 * size * Math.sin(i * 2.1 + age * 3), y: y + 1.6 * size * age, z, w, h: w, soft: true });
  }
};
const throb = (out: FxCard[], t: number, x: number, y: number, z: number) => {
  const u = (t * 2.2) % 1, q = Math.round(u * 12) / 12;
  out.push({ key: `throb${q}`, cw: 500, ch: 500, draw: (p) => { for (let i = 0; i < 8; i++) { const an = (i / 8) * Math.PI * 2 + 0.2, r0 = 165 + 25 * q, r1 = r0 + 45 + 30 * (1 - q); p.line([[250 + r0 * Math.cos(an), 250 + r0 * Math.sin(an)], [250 + r1 * Math.cos(an), 250 + r1 * Math.sin(an)]], "#ff5a3c", 14); } }, x, y, z, w: 1.25, h: 1.25 });
};

// ---------------- shots ----------------
type Shot = { a: number; b: number; light: Light; sunAz: number; sunEl: number; dof: number; run: (t: number) => Omit<State, "light" | "sunAz" | "sunEl"> };
const base = (c: Cam): Omit<State, "light" | "sunAz" | "sunEl"> => ({ cam: c, hero: null, hood: 1, bottles: [], saved: false, fx: [], lamp: false });
const hero = (x: number, z: number, o: FrontOpts, t: number, y?: number) => ({ x, z, y, o: { blink: lid(t), ...o } });
const at = (t: number, list: [number, Expr][], def: Expr): Expr => { let e = def; for (const [s, x] of list) if (t >= s - LEAD) e = x; return e; };

const CAR: V3 = [1.2, 0, 0];
const ENGINE: V3 = [1.2, 1.25, -1.7];

export const SHOTS: Shot[] = [];
const build = () => {
  const s = (a: number, b: number, light: Light, sunAz: number, sunEl: number, dof: number, run: Shot["run"]) =>
    SHOTS.push({ a: Math.round(a * FPS), b: Math.round(b * FPS), light, sunAz, sunEl, dof, run });
  const T1 = S(1), T2 = S(2), T3 = S(3), T4 = S(4), T5 = S(5), T6 = S(6), T7 = S(7), T9 = S(9), T10 = S(10), T11 = S(11), T12 = S(12);
  // 1 hook: close-up, hero hugging his one full bottle; the road and the dead car blurred behind
  s(0, T1, "day", 125, 52, 15, (t) => {
    const H = hero(-0.3, 6, { mode: "stand", prop: ["bottle", 1], expr: at(t, [[W(0, "worst"), "aha"], [W(0, "save"), "nervous"]], "smile"), facing: 0 }, t);
    return { ...base(creep(cam([0.5, 1.35, 9.6], [-0.3, 1.35, 6], 34, -0.05), 0, t, 0.06)), hero: H };
  });
  // 2 wide: hood up, steam; the camera cranes down, then tilts up into the sun on "forty-three"
  const sun1 = W(1, "forty");
  s(T1, T2, "day", 18, 30, 0, (t) => {
    const p2: V3 = [-5, 1.4, 4.2], sv = sunVec([0.4 + 7.5, -2 - 7], 18, 30);
    const keys: Key[] = [
      { t: T1, c: cam([-7.5, 6, 7], [0.4, 0.8, -2], 40, 0) },
      { t: T1, dur: sun1 - T1 - 0.1, c: cam([-5, 1.7, 4.2], [0.4, 1.0, -2], 38, 0.03) },
      { t: sun1 - LEAD, dur: 0.9, c: cam(p2, [p2[0] + sv[0] * 30, p2[1] + sv[1] * 30 - 4, p2[2] + sv[2] * 30], 44, 0.07) },
    ];
    const out = base(glide(keys, t)); steam(out.fx, t, ENGINE[0], ENGINE[1], ENGINE[2], 1, 1);
    out.hero = hero(-0.2, -3.0, { mode: "stand", expr: at(t, [[sun1, "pained"]], "nervous"), look: 1, facing: 1 }, t);
    return out;
  });
  // 3 medium: one tiny sip
  const sip0 = W(2, "one"), sip1 = W(2, "an");
  s(T2, T3, "day", 110, 50, 11, (t) => {
    const sipping = t >= sip0 - LEAD && t < sip1 + 0.3;
    const lvl = t < sip0 ? 1 : 0.97;
    const o: FrontOpts = sipping ? { mode: "stand", prop: ["sip", lvl], expr: "whistle", headTilt: -6 } : { mode: "stand", prop: ["bottle", lvl], expr: at(t, [[W(2, "smart"), "smile"]], "neutral") };
    const c = creep(cam([-3.0, 1.45, 1.3], [-0.6, 1.5, -1.6], 34, 0.04), T2, t, 0.08);
    return { ...base(c), hero: hero(-0.6, -1.6, o, t) };
  });
  // 4 he walks off down the road (back view); on "At noon" the camera cranes up: a tiny man, an endless road
  const noon = W(3, "at");
  s(T3, T4, "day", 170, 72, 0, (t) => {
    const d = Math.max(0, t - T3 + 0.3) * 1.25, z = -2.6 - d, ph = d / 1.3;
    const keys: Key[] = [
      { t: T3, c: cam([-1.0, 1.15, z + 3.6], [-0.45, 1.3, z - 3], 38, 0) },
      { t: noon - LEAD, dur: 1.3, c: cam([4.5, 11, z + 13], [-0.2, 0.5, z - 6], 40, 0.04) },
    ];
    const c = glide(keys, t);
    // the low camera rides with him until the crane starts
    return { ...base(c), hero: hero(-0.2, z, { mode: "stroll", phase: ph, back: true }, t) };
  });
  // 5 front, walking toward the lens: pounding head, then no sweat at all (dutch tilt grows)
  const three = W(4, "by", 1);
  s(T4, T5, "day", 150, 66, 10, (t) => {
    const d = (t - T4) * 0.9, z = -14 - d, ph = d / 1.3;
    const dry = t >= three - LEAD;
    const c = cam([-0.1, 1.45, z - 3.4], [-0.2, 1.55, z], 34, dry ? -0.08 * ss(three, three + 0.8, t) : 0);
    const out = base(creep(c, T4, t, 0.05));
    out.hero = hero(-0.2, z, { mode: "stroll", phase: ph, expr: dry ? "dazed" : "pained", sweat: !dry, facing: 0, tilt: dry ? 4 * Math.sin(t * 2.5) : 0 }, t);
    if (!dry) throb(out.fx, t, -0.2, HY(-0.2, z) + 2.05, z - 0.05);
    out.hood = 1;
    return out;
  });
  // 6 "Wait. Isn't that good?" he stops, looks at us; punch-in
  s(T5, T6, "day", 150, 66, 13, (t) => {
    const z = -14 - (T5 - T4) * 0.9;
    const u = ss(T5, T5 + 0.35, t);
    const c = cam([-0.1, 1.5, z - 3.4 + 1.1 * u], [-0.2, 1.62, z], 34 - 4 * u, -0.08 * (1 - u));
    return { ...base(kick(c, t, [W(5, "isn't")], 0.03)), hero: hero(-0.2, z, { mode: "stand", expr: at(t, [[W(5, "isn't"), "nervous"]], "aha"), look: 0 }, t) };
  });
  // 7a the analogy: the radiator. Steam, then a burst on "stops"
  const stops = W(6, "stops"), cook = W(6, "body");
  s(T6, cook - 0.15, "day", 40, 55, 12, (t) => {
    const c = creep(cam([3.4, 1.9, -6.4], [1.2, 1.15, -1.9], 36, 0.05), T6, t, 0.06);
    const out = base(kick(c, t, [stops], 0.06));
    steam(out.fx, t, ENGINE[0], ENGINE[1] - 0.15, -2.1, t > stops ? 2.4 : 1, t > stops ? 1.5 : 0.8, t > stops ? 9 : 5);
    return out;
  });
  // 7b ... and his body starts to cook: steam off the head
  s(cook - 0.15, T7, "day", 150, 66, 13, (t) => {
    const z = -14 - (T5 - T4) * 0.9;
    const c = creep(cam([-0.1, 1.55, z - 2.6], [-0.2, 1.65, z], 32, 0.06), cook, t, 0.08);
    const out = base(c);
    out.hero = hero(-0.2, z, { mode: "stand", expr: "dazed", tilt: 3 * Math.sin(t * 2) }, t);
    steam(out.fx, t, -0.2, HY(-0.2, z) + 2.15, z, 1.6, 0.55, 6);
    return out;
  });
  // 8 nineteen litres a day: bottles rain down into a stack beside him; then "Your bottle holds one."
  const ninet = W(7, "nineteen"), one = S(8);
  s(T7, T9, "day", 120, 55, 9, (t) => {
    const keys: Key[] = [
      { t: T7, c: cam([0.1, 1.8, -6.0], [-1.5, 1.0, -12], 40, 0) },
      { t: one - LEAD, dur: 0.8, c: cam([0.25, 1.4, -8.3], [-1.0, 1.1, -12.15], 34, 0.05) },
    ];
    const c = creep(glide(keys, t), T7, t, 0.03);
    const bottles: number[] = [];
    for (let i = 0; i < 19; i++) { const t0 = ninet - 0.4 + i * 0.11; bottles.push(t < t0 ? -1 : Math.min(1, (t - t0) / 0.28)); }
    const lands = bottles.map((u, i) => (u >= 1 ? ninet - 0.4 + i * 0.11 + 0.28 : -9)).filter((x) => x > 0 && x > t - 0.3);
    const out = base(kick(c, t, lands.slice(0, 1), 0.012));
    out.bottles = bottles;
    const look = t > ninet ? -1 : 0;
    out.hero = hero(-0.85, -12.15, { mode: "stand", prop: ["bottle", 0.97], expr: at(t, [[ninet, "shock"], [one, "nervous"]], "neutral"), look, facing: -1 }, t);
    return out;
  });
  // 9 "do not ration your water": he drinks it all, then sits down
  const drink = W(9, "do"), sit = W(9, "conserve");
  s(T9, T10, "day", 115, 55, 11, (t) => {
    const lvl = 0.97 - 0.85 * ss(drink, sit - 0.2, t);
    const drinking = t >= drink - LEAD && t < sit - 0.15;
    const sitting = t >= sit - LEAD;
    const o: FrontOpts = sitting ? { mode: "sit", prop: ["bottle", lvl], expr: "relief" } : drinking ? { mode: "stand", prop: ["sip", lvl], expr: "whistle", headTilt: -12 } : { mode: "stand", prop: ["bottle", lvl], expr: "smile" };
    const c = creep(cam([-2.4, 1.35, -17.5], [-0.3, 1.25 - 0.35 * ss(sit, sit + 0.5, t), -20.2], 34, 0.03), T9, t, 0.06);
    return { ...base(c), hero: hero(-0.3, -20.2, o, t) };
  });
  // 10 water inside you cools you: close-up, he sweats again, relieved
  const inside = W(10, "inside");
  s(T10, T11, "day", 110, 55, 14, (t) => {
    const c = creep(cam([-1.5, 1.0, -17.6], [-0.3, 0.8, -20.2], 32, -0.03), T10, t, 0.06);
    return { ...base(c), hero: hero(-0.3, -20.2, { mode: "sit", prop: ["bottle", 0.12], expr: at(t, [[inside, "smile_closed"]], "relief"), sweat: t >= inside - LEAD }, t) };
  });
  // 11a golden: sitting in the shade of the car (real car shadow)
  const night = W(11, "walk");
  s(T11, night - 0.1, "golden", 15, 9, 7, (t) => {
    const c = creep(cam([-5.2, 1.0, 3.2], [-0.2, 0.9, 0.2], 36, 0), T11, t, 0.05);
    return { ...base(c), hero: hero(-0.3, 0.4, { mode: "sit", prop: ["bottle", 0.12], expr: "smile_closed" }, t) };
  });
  // 11b night: walking under the stars, head lamp on
  s(night - 0.1, T12, "night", 150, 40, 0, (t) => {
    const d = (t - night) * 1.2, z = -9 - d, ph = d / 1.3;
    const c = cam([-1.3, 1.6, z + 5.0], [-0.2, 1.3, z - 4], 40, 0.03);
    const out = base(c); out.lamp = true; out.hood = 0;
    out.hero = hero(-0.2, z, { mode: "stroll", phase: ph, back: true }, t);
    return out;
  });
  // 12 the payoff: the full bottle somebody saved, lying in the sand at sunset; the camera settles down to it
  s(T12, TOTAL / FPS + 0.01, "golden", 25, 8, 8, (t) => {
    const keys: Key[] = [
      { t: T12, c: cam([-3.2, 3.2, -24.0], [-1.0, 0.3, -30], 40, 0.0) },
      { t: T12, dur: E(12) - T12, c: cam([-2.0, 1.05, -28.1], [-1.0, 0.12, -30], 34, 0.06) },
    ];
    const out = base(glide(keys, t)); out.saved = true; out.hood = 1;
    return out;
  });
};
build();

const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const stateAt = (f: number): State & { dof: number } => {
  const s = shotAt(f), t = f / FPS, r = s.run(t), c0 = s.run(s.a / FPS).cam;
  const fx = c0.look[0] - c0.pos[0], fz = c0.look[2] - c0.pos[2], n = Math.hypot(fx, fz) || 1;
  return { ...r, light: s.light, sunAz: s.sunAz, sunEl: s.sunEl, dof: s.dof, sunFwd: [fx / n, fz / n] };
};
/** 4-frame white flash after the hook; 6-frame dissolve into the night */
export const FLASH_AT = SHOTS[1].a;
export const XFADE = [SHOTS[11].a];
