// «ПОСЛЕДНИЙ ЗВОНОК», серия 2 «Счётчик» — раскадровка. A(i)/B(i) — начало/конец реплики, WT(i,n) — начало n-го слова. Без случайностей.
import { clamp, sm, lerp } from "../rig/motion.js";
import { MAIN } from "./cast.js";
import { X } from "./world.js";
export const FPS = 30; const K = 0.0023;
let LN, WORDS, CAPS;
const A = (i) => LN[i].a, B = (i) => LN[i].b;
const E = (u) => sm(clamp(u)); const ramp = (t, t0, d = 0.3) => E((t - t0) / d); const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const WT = (i, n) => { const ws = WORDS.filter((w) => w.line === i); return ws[Math.min(n, ws.length - 1)].a; };
function path(t, t0, t1, pts) { const u = E((t - t0) / (t1 - t0)); const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; } let s = u * tot; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const k = seg[i] ? clamp(s / seg[i]) : 1; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } s -= seg[i]; } return pts[pts.length - 1]; }
function walker(name, t, t0, t1, pts, gait = "walk", o = {}) { const P = MAIN[name], Wm = P.headW * K, cyc = (gait === "run" ? 2 * 0.52 / 0.4 : 2 * 0.34 / 0.6) * Wm;
  const p = path(t, t0, t1, pts); let s = 0, prev = path(t0, t0, t1, pts); const n = 24; for (let k = 1; k <= n; k++) { const tt = t0 + (Math.min(t, t1) - t0) * k / n; if (tt < t0) break; const q = path(tt, t0, t1, pts); s += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; }
  const q2 = path(t + 0.05, t0, t1, pts); const v = Math.hypot(q2[0] - p[0], q2[1] - p[1]) / 0.05; return { x: p[0], z: p[1], gait, gu: (s / cyc) % 1, vW: v / Wm, vx: q2[0] - p[0], vz: q2[1] - p[1], ...o }; }
function camKeys(t, keys) { if (t <= keys[0][0]) return { pos: keys[0][1], look: keys[0][2], fov: keys[0][3] }; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, p0, l0, f0] = keys[i - 1], [t1, p1, l1, f1] = keys[i]; const u = E((t - t0) / (t1 - t0)); return { pos: L3(p0, p1, u), look: L3(l0, l1, u), fov: lerp(f0, f1, u) }; } const k = keys[keys.length - 1]; return { pos: k[1], look: k[2], fov: k[3] }; }
const C2 = (t0, p0, l0, f0, t1, p1, l1, f1) => (t) => camKeys(t, [[t0, p0, l0, f0], [t1, p1, l1, f1]]);
const okit = (v) => [v[0] + X.kit, v[1], v[2]];

// кто открывает рот на реплике i (think — никто)
export const TALK = { 0: "bug", 1: "ksu", 2: "shn", 3: "ksu", 4: "bug", 5: "hero", 6: "bug", 7: "hero", 8: "shn", 10: "hero", 11: "bug", 12: "hero", 13: "bug", 15: "bug", 16: "ksu", 17: "shn", 18: "ksu", 19: "heroHurt", 20: "ksu", 21: "heroHurt", 22: "ksu", 23: "heroHurt" };
// двор: точки
const KS = [-1.9, -4.8], SN = [-1.05, -4.35], BG = [-2.85, -4.25], HE = [0.25, -3.75], BG2 = [-0.42, -3.88], HF = [0.62, -3.55];
// кухня: герой на табурете за столом, Ксюша справа
const HK = [X.kit - 0.25, -1.95], KK = [X.kit + 0.62, -1.62];
let SH = [];
export function initShots(data) {
  LN = data.lines; WORDS = data.words;
  CAPS = []; for (const l of LN) { const ws = WORDS.filter((w) => w.line === l.i); for (let k = 0; k < ws.length; k += 2) { const g = ws.slice(k, k + 2); CAPS.push({ a: g[0].a, b: k + 2 < ws.length ? ws[k + 2].a : l.b + 0.15, text: g.map((w) => w.w.replace(/[«».,;:—…!?]/g, "")).join(" ").replace(/\s+/g, " ").trim(), y: l.spk === "think" }); } }
  const tP0 = WT(0, 6) + 0.12, tP = WT(13, 6) + 0.12; // удар (на слове «держи»)
  const tWalk = A(5) - 1.3, tRun = A(17) + 0.35, tDrop = tRun + 0.35;
  const runS = [SN, [-3.4, -3.2], [-10, -1.6]], runB = [BG2, [-2.2, -3.0], [-10, -0.8]];
  const ksuRun = [KS, [0.02, -3.25]];
  const dropAt = path(tDrop, tRun, tRun + 2.2, runS);
  const hk = (t, tp) => ({ // хук и удар: Бугай бьёт, учитель падает
    bug: { x: BG2[0], z: BG2[1], face: 0.7, mood: t < tp - 0.1 ? "smirk" : "shout", punch: ramp(t, tp - 0.22, 0.2) * (1 - ramp(t, tp + 0.35, 0.3)) },
    hero: { x: HE[0], z: HE[1], face: -0.6, mood: t < tp ? "angry" : "pain", knock: clamp((t - tp) / 0.55), knockTo: HF } });
  SH = [
    // ===== ХУК
    { a: 0, loc: "yard", hookTitle: 1, shakeT: tP0, cam: C2(0, [-0.05, 1.32, -0.6], [-0.08, 1.18, -3.8], 44, B(0), [0.05, 1.25, -1.1], [0.0, 1.05, -3.8], 42), act: (t) => hk(t, tP0) },
    { a: A(1) - 0.05, loc: "yard", hookTitle: 1, cam: C2(A(1), [-1.72, 1.3, -3.05], [-1.9, 1.22, -4.8], 38, B(1), [-1.75, 1.28, -3.35], [-1.9, 1.22, -4.8], 34),
      act: () => ({ ksu: { x: KS[0], z: KS[1], face: 0.6, mood: "shout" } }) },
    { a: B(1) + 0.1, loc: "yard", rewind: 1, cam: C2(B(1), [-1.75, 1.28, -3.35], [-1.9, 1.22, -4.8], 34, A(2), [2.0, 2.2, 2.4], [-1.4, 1.1, -4.6], 50), act: () => ({}) },
    // ===== ДВОР: коллекторы прижали Ксюшу
    { a: A(2) - 0.35, loc: "yard", cam: C2(A(2) - 0.35, [2.4, 1.9, 1.6], [-1.6, 1.2, -4.5], 46, WT(2, 5), [1.2, 1.6, 0.0], [-1.7, 1.15, -4.5], 42),
      act: (t) => ({ ksu: { x: KS[0], z: KS[1], face: 0.5, mood: "worry" }, shn: { x: SN[0], z: SN[1], face: -0.6, mood: "smirk", folder: 1 }, bug: { x: BG[0], z: BG[1], face: 0.4, mood: "smirk", cross: 1 } }) },
    { a: WT(2, 5), loc: "yard", cam: C2(WT(2, 5), [-0.55, 1.42, -2.55], [-1.1, 1.32, -4.35], 38, B(2) + 0.2, [-0.65, 1.42, -2.9], [-1.1, 1.34, -4.35], 34),
      act: (t) => ({ ksu: { x: KS[0], z: KS[1], face: 0.5, mood: "worry" }, shn: { x: SN[0], z: SN[1], face: -0.6, mood: t < WT(2, 14) ? "smirk" : "happy", folder: 1, tap: t > WT(2, 14) ? ramp(t, WT(2, 14), 0.25) * (1 - ramp(t, WT(2, 17), 0.3)) : 0 }, bug: { x: BG[0], z: BG[1], face: 0.4, mood: "smirk", cross: 1 } }) },
    { a: A(3) - 0.1, loc: "yard", cam: C2(A(3), [-1.35, 1.3, -2.95], [-1.95, 1.16, -4.8], 36, B(3), [-1.45, 1.28, -3.25], [-1.95, 1.18, -4.8], 33),
      act: (t) => ({ ksu: { x: KS[0], z: KS[1], face: 0.4, mood: t < WT(3, 3) ? "worry" : "shout", shrug: 0 }, shn: { x: SN[0], z: SN[1], face: -0.6, mood: "smirk", folder: 1 }, bug: { x: BG[0], z: BG[1], face: 0.4, mood: "smirk", cross: 1 } }) },
    { a: A(4) - 0.1, loc: "yard", cam: C2(A(4), [-2.25, 1.6, -2.55], [-2.85, 1.45, -4.25], 38, B(4) + 0.3, [-2.35, 1.58, -2.85], [-2.85, 1.47, -4.25], 34),
      act: () => ({ ksu: { x: KS[0], z: KS[1], face: 0.4, mood: "shock" }, bug: { x: BG[0], z: BG[1], face: 0.4, mood: "smirk", cross: 1 } }) },
    { a: B(4) + 0.35, loc: "yard", title: 1, cam: C2(B(4), [-2.35, 1.58, -2.85], [-2.85, 1.47, -4.25], 34, B(4) + 2, [-2.35, 1.58, -2.85], [-2.85, 1.47, -4.25], 34), act: () => ({}) },
    // учитель подходит
    { a: tWalk, loc: "yard", cam: C2(tWalk, [-1.6, 1.5, 0.6], [2.2, 1.1, -4.2], 46, A(5) + 1.2, [-1.8, 1.5, 0.4], [0.2, 1.1, -3.9], 44),
      act: (t) => ({ hero: walker("hero", t, tWalk, A(5) + 0.9, [[4.6, -4.7], HE], "walk", { mood: "angry", face: -0.6 }), ksu: { x: KS[0], z: KS[1], face: 0.6, mood: "shock" }, shn: { x: SN[0], z: SN[1], face: t < A(5) + 0.2 ? -0.6 : 0.6, mood: "deadpan", folder: 1 }, bug: { x: BG[0], z: BG[1], face: 0.5, mood: "deadpan", cross: 1 } }) },
    { a: A(5) + 1.2, loc: "yard", cam: C2(A(5) + 1.2, [0.72, 1.38, -1.95], [0.25, 1.3, -3.75], 36, B(5) + 0.3, [0.66, 1.36, -2.2], [0.25, 1.3, -3.75], 33),
      act: () => ({ hero: { x: HE[0], z: HE[1], face: -0.6, mood: "angry" } }) },
    { a: A(6) - 0.05, loc: "yard", cam: C2(A(6), [-2.0, 1.58, -2.45], [-2.85, 1.45, -4.25], 38, B(6), [-2.15, 1.56, -2.8], [-2.85, 1.47, -4.25], 35),
      act: (t) => ({ bug: { x: BG[0], z: BG[1], face: 0.7, mood: t < WT(6, 1) ? "shock" : "smirk", cross: t < WT(6, 1) ? 1 : 0, spread: t > WT(6, 6) ? ramp(t, WT(6, 6), 0.3) : 0 }, ksu: { x: KS[0], z: KS[1], face: 0.6, mood: "worry" } }) },
    { a: A(7) - 0.05, loc: "yard", cam: C2(A(7), [0.62, 1.34, -2.1], [0.25, 1.3, -3.75], 34, B(7), [0.58, 1.33, -2.35], [0.25, 1.3, -3.75], 31),
      act: () => ({ hero: { x: HE[0], z: HE[1], face: -0.6, mood: "deadpan" } }) },
    { a: A(8) - 0.05, loc: "yard", cam: C2(A(8), [-0.55, 1.45, -2.45], [-1.05, 1.36, -4.35], 36, B(8), [-0.62, 1.44, -2.8], [-1.05, 1.36, -4.35], 33),
      act: (t) => ({ shn: { x: SN[0], z: SN[1], face: 0.6, mood: t < WT(8, 1) ? "smirk" : "laugh", folder: 1 }, ksu: { x: KS[0], z: KS[1], face: 0.6, mood: "worry" } }) },
    { a: A(9) - 0.3, loc: "yard", tight: 1, cam: C2(A(9) - 0.3, [0.42, 1.33, -2.35], [0.25, 1.31, -3.75], 30, B(9) + 0.5, [0.33, 1.32, -2.85], [0.25, 1.31, -3.75], 26),
      act: () => ({ hero: { x: HE[0], z: HE[1], face: -0.5, mood: "angry" } }) },
    { a: A(10) - 0.05, loc: "yard", cam: C2(A(10), [-2.1, 1.55, -2.1], [0.25, 1.22, -3.75], 40, B(10), [-1.9, 1.52, -2.35], [0.2, 1.24, -3.75], 38),
      act: () => ({ hero: { x: HE[0], z: HE[1], face: -0.6, mood: "angry", point: { k: 1, dir: [-1, 0.1, 0.2] } }, bug: { x: BG[0], z: BG[1], face: 0.7, mood: "smirk", cross: 1 }, shn: { x: SN[0], z: SN[1], face: 0.6, mood: "smirk", folder: 1 }, ksu: { x: KS[0], z: KS[1], face: 0.6, mood: "worry" } }) },
    { a: A(11) - 0.6, loc: "yard", cam: C2(A(11) - 0.6, [-0.15, 1.42, -0.2], [-0.25, 1.22, -3.85], 44, B(11) + 0.2, [-0.12, 1.4, -0.6], [-0.15, 1.22, -3.85], 42),
      act: (t) => ({ bug: walker("bug", t, A(11) - 0.6, A(11) + 0.4, [BG, BG2], "walk", { mood: "smirk", face: 0.7 }), hero: { x: HE[0], z: HE[1], face: -0.6, mood: "deadpan" } }) },
    { a: A(12) - 0.05, loc: "yard", cam: C2(A(12), [0.55, 1.02, -2.3], [0.25, 1.36, -3.75], 36, B(12), [0.5, 1.02, -2.55], [0.25, 1.36, -3.75], 33),
      act: () => ({ hero: { x: HE[0], z: HE[1], face: -0.6, mood: "angry" } }) },
    // удар
    { a: A(13) - 0.05, loc: "yard", shakeT: tP, cam: C2(A(13), [0.35, 1.35, -0.8], [-0.12, 1.2, -3.8], 42, tP + 1.2, [0.4, 1.2, -1.2], [0.1, 0.95, -3.7], 40), act: (t) => hk(t, tP), flash: tP + 0.06 },
    { a: tP + 1.2, loc: "yard", cam: C2(tP + 1.2, [-1.45, 1.25, -3.05], [-1.9, 1.2, -4.8], 34, A(14), [-1.5, 1.25, -3.25], [-1.9, 1.2, -4.8], 32),
      act: () => ({ ksu: { x: KS[0], z: KS[1], face: 0.6, mood: "shock", handsMouth: 1 } }) },
    { a: A(14) - 0.05, loc: "yard", cam: C2(A(14), [1.0, 0.62, -2.45], [0.62, 0.62, -3.55], 40, B(14) + 0.3, [0.92, 0.6, -2.7], [0.62, 0.64, -3.55], 36),
      act: (t) => ({ hero: { x: HF[0], z: HF[1], y: -0.24, sit: 1, face: -0.3, mood: t < WT(14, 5) ? "pain" : "angry" } }) },
    { a: A(15) - 0.05, loc: "yard", pov: 1, cam: C2(A(15), [0.5, 0.55, -3.25], [-0.45, 1.25, -3.9], 48, B(15) + 0.3, [0.48, 0.55, -3.3], [-0.42, 1.15, -3.9], 44),
      act: (t) => ({ bug: { x: BG2[0], z: BG2[1], face: 0.4, mood: "angry", crouch: ramp(t, A(15) - 0.05, 0.4) * 0.45, point: { k: ramp(t, WT(15, 5), 0.3), dir: [1, -0.5, 0.6] } } }) },
    { a: A(16) - 0.25, loc: "yard", cam: C2(A(16) - 0.25, [-1.5, 1.28, -3.0], [-1.9, 1.18, -4.8], 36, B(16), [-1.58, 1.26, -3.3], [-1.9, 1.2, -4.8], 32),
      act: () => ({ ksu: { x: KS[0], z: KS[1], face: 0.4, mood: "shout", phoneEar: 1 } }) },
    // мигалки: бегство, папка падает
    { a: A(17) - 0.3, loc: "yard", cops: A(17) - 0.5, cam: C2(A(17) - 0.3, [2.2, 1.7, 0.9], [-1.4, 1.0, -3.9], 50, tRun + 2.0, [1.6, 1.6, 0.4], [-2.2, 1.0, -3.6], 52),
      act: (t) => ({ shn: walker("shn", t, tRun, tRun + 2.2, runS, "run", { mood: "shock", face: -0.7, folder: t < tDrop ? 1 : 0 }), bug: walker("bug", t, tRun + 0.15, tRun + 2.4, runB, "run", { mood: "shock", face: -0.7 }), hero: { x: HF[0], z: HF[1], y: -0.24, sit: 1, face: -0.3, mood: "pain" }, ksu: walker("ksu", t, tRun + 1.0, tRun + 2.2, ksuRun, "run", { mood: "worry", face: 0.6, phone: t < tRun + 1.0 ? 1 : 0 }) }),
      drop: { t: tDrop, at: dropAt } },
    { a: tRun + 2.0, loc: "yard", cops: A(17) - 0.5, cam: C2(tRun + 2.0, [1.45, 0.95, -1.55], [0.35, 0.7, -3.45], 44, A(18) - 0.5, [1.25, 0.92, -1.8], [0.35, 0.7, -3.45], 40),
      act: (t) => ({ hero: { x: HF[0], z: HF[1], y: -0.24, sit: 1, face: -0.4, mood: "pain" }, ksu: { x: ksuRun[1][0], z: ksuRun[1][1], face: 0.5, mood: "worry", crouch: ramp(t, tRun + 2.1, 0.4) * 0.8 } }), drop: { t: tDrop, at: dropAt } },
    // ===== КУХНЯ, ночь
    { a: A(18) - 0.5, loc: "kit", night: 1, cam: C2(A(18) - 0.5, okit([0.1, 1.5, 1.6]), okit([0.1, 1.05, -1.6]), 46, B(18), okit([0.15, 1.42, 0.7]), okit([0.15, 1.1, -1.7]), 42),
      act: () => ({ heroHurt: { x: HK[0], z: HK[1], y: 0.14, sit: 1, face: 0.3, mood: "worry", ice: 1 }, ksu: { x: KK[0], z: KK[1], face: -0.6, mood: "shout" } }) },
    { a: A(19) - 0.05, loc: "kit", night: 1, cam: C2(A(19), okit([-0.12, 1.28, -0.25]), okit([-0.25, 1.12, -1.95]), 36, B(19) + 0.3, okit([-0.14, 1.27, -0.5]), okit([-0.25, 1.13, -1.95]), 33),
      act: () => ({ heroHurt: { x: HK[0], z: HK[1], y: 0.14, sit: 1, face: 0.3, mood: "deadpan", ice: 1 } }) },
    { a: A(20) - 0.05, loc: "kit", night: 1, cam: C2(A(20), okit([0.35, 1.32, -0.25]), okit([0.62, 1.22, -1.62]), 36, B(20), okit([0.4, 1.3, -0.5]), okit([0.62, 1.24, -1.62]), 33),
      act: () => ({ ksu: { x: KK[0], z: KK[1], face: -0.6, mood: "worry" } }) },
    { a: A(21) - 0.05, loc: "kit", night: 1, cam: C2(A(21), okit([0.05, 1.35, 0.2]), okit([0.15, 1.1, -1.75]), 40, B(21) + 0.6, okit([0.08, 1.33, -0.2]), okit([0.15, 1.12, -1.75]), 38),
      act: (t) => ({ heroHurt: { x: HK[0], z: HK[1], y: 0.14, sit: 1, face: 0.4, mood: t < WT(21, 3) ? "deadpan" : "smile", ice: 1 - ramp(t, A(21), 0.4) }, ksu: { x: KK[0], z: KK[1], face: -0.6, mood: t < WT(21, 3) ? "worry" : "shock" } }) },
    { a: A(22) - 0.05, loc: "kit", night: 1, cam: C2(A(22), okit([0.38, 1.3, -0.35]), okit([0.62, 1.22, -1.62]), 35, B(22) + 0.3, okit([0.42, 1.29, -0.6]), okit([0.62, 1.24, -1.62]), 32),
      act: () => ({ ksu: { x: KK[0], z: KK[1], face: -0.6, mood: "worry", point: { k: 0.8, dir: [-0.6, -0.8, 0.4] } } }) },
    { a: A(23) - 0.3, loc: "kit", night: 1, read: 1, cam: C2(A(23) - 0.3, okit([0.12, 1.3, 0.0]), okit([0.0, 0.98, -1.4]), 42, B(23) + 0.3, okit([0.08, 1.28, -0.2]), okit([0.0, 0.98, -1.45]), 38),
      act: () => ({ heroHurt: { x: HK[0], z: HK[1], y: 0.14, sit: 1, face: 0.1, mood: "read", read: 1 }, ksu: { x: KK[0], z: KK[1], face: -0.6, mood: "worry" } }) },
    // макро: подпись в договоре → подпись в журнале
    { a: A(24) - 0.3, loc: "kit", night: 1, macro: 1, cam: (t) => camKeys(t, [[A(24) - 0.3, okit([0.08, 1.12, -0.7]), okit([0.06, 0.75, -1.0]), 40], [WT(24, 4) - 0.2, okit([0.1, 1.05, -0.78]), okit([0.1, 0.75, -0.98]), 34], [WT(24, 5), okit([0.36, 1.05, -0.86]), okit([0.45, 0.76, -1.08]), 34], [B(24) + 0.4, okit([0.37, 1.02, -0.88]), okit([0.45, 0.76, -1.08]), 30]]),
      act: () => ({}), circle: [WT(24, 1), 0.5] },
    { a: A(25) - 0.2, loc: "kit", night: 1, mem: 1, tight: 1, cam: C2(A(25) - 0.2, okit([-0.1, 1.22, -0.6]), okit([-0.25, 1.14, -1.95]), 32, B(25) + 1.0, okit([-0.2, 1.2, -1.2]), okit([-0.25, 1.15, -1.95]), 24),
      act: (t) => ({ heroHurt: { x: HK[0], z: HK[1], y: 0.14, sit: 1, face: 0, mood: t < WT(25, 4) ? "deadpan" : "angry" } }), fadeOut: [B(25) + 0.4, 0.9] },
    { a: B(25) + 1.3, loc: "kit", night: 1, end: 1, cam: C2(0, okit([-0.2, 1.2, -1.2]), okit([-0.25, 1.15, -1.95]), 24, 1, okit([-0.2, 1.2, -1.2]), okit([-0.25, 1.15, -1.95]), 24), act: () => ({}) },
  ];
  for (let i = 0; i < SH.length; i++) SH[i].b = i + 1 < SH.length ? SH[i + 1].a : 1e9;
  return { NF: Math.min(data.mouth.length, Math.ceil((B(25) + 4.4) * FPS)), tP, tP0, tDrop, dropAt };
}
export function frameState(f) {
  const t = f / FPS; const sh = SH.find((s) => t >= s.a && t < s.b) || SH[SH.length - 1];
  let cam = sh.cam(t); if (!sh.macro && !sh.pov) { const d = Math.hypot(...cam.pos.map((v, i) => v - cam.look[i])); const wmin = sh.tight ? 0.8 : 1.25; const dmin = wmin / (2 * Math.tan(cam.fov * Math.PI / 360) * 0.5625); const m = Math.max(1, dmin / d); cam = { ...cam, pos: cam.pos.map((v, i) => cam.look[i] + (v - cam.look[i]) * m) }; if (sh.loc === "kit") cam.pos[1] = Math.min(cam.pos[1], 2.35); }
  const actors = sh.act(t) || {}; const cap = CAPS.find((c) => t >= c.a && t < c.b) || null;
  const line = LN.find((l) => t >= l.a && t < l.b) || null;
  return { t, f, sh, loc: sh.loc, cam, actors, cap, line, lines: LN };
}
