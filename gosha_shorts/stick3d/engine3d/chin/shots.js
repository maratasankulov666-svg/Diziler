// «ПОДПИСЬ», серия 1 — раскадровка. Время от реплик: A(i) начало, B(i) конец. Без случайностей; камера плавно внутри плана, склейки между планами.
import { clamp, sm, lerp } from "../rig/motion.js";
import { MAIN } from "./cast.js";
import { X, DESK_Y, DOC, DRAW_FLOOR } from "./world.js";
export const FPS = 30; const K = 0.0023;
let LN, WORDS, CAPS;
const A = (i) => LN[i].a, B = (i) => LN[i].b;
const E = (u) => sm(clamp(u)); const ramp = (t, t0, d = 0.3) => E((t - t0) / d); const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const WT = (i, n) => { const ws = WORDS.filter((w) => w.line === i); return ws[Math.min(n, ws.length - 1)].a; };
// ходьба по ломаной [[x,z],..] за t0..t1 с разгоном/торможением
function path(t, t0, t1, pts) { const u = E((t - t0) / (t1 - t0)); const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; } let s = u * tot; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const k = seg[i] ? clamp(s / seg[i]) : 1; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } s -= seg[i]; } return pts[pts.length - 1]; }
// фаза шага из пройденного пути (без скольжения стоп): цикл = 2·S0/c голов
function walker(name, t, t0, t1, pts, gait = "walk", o = {}) { const P = MAIN[name], Wm = P.headW * K, cyc = (gait === "run" ? 2 * 0.52 / 0.4 : 2 * 0.34 / 0.6) * Wm;
  const p = path(t, t0, t1, pts); let s = 0, prev = path(t0, t0, t1, pts); const n = 24; for (let k = 1; k <= n; k++) { const tt = t0 + (Math.min(t, t1) - t0) * k / n; if (tt < t0) break; const q = path(tt, t0, t1, pts); s += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; }
  const q2 = path(t + 0.05, t0, t1, pts); const v = Math.hypot(q2[0] - p[0], q2[1] - p[1]) / 0.05; return { x: p[0], z: p[1], gait, gu: (s / cyc) % 1, vW: v / Wm, vx: q2[0] - p[0], vz: q2[1] - p[1], ...o }; }
// камера: ключи [t, pos, look, fov]; между ключами — сглаженная интерполяция
function camKeys(t, keys) { if (t <= keys[0][0]) return { pos: keys[0][1], look: keys[0][2], fov: keys[0][3] }; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, p0, l0, f0] = keys[i - 1], [t1, p1, l1, f1] = keys[i]; const u = E((t - t0) / (t1 - t0)); return { pos: L3(p0, p1, u), look: L3(l0, l1, u), fov: lerp(f0, f1, u) }; } const k = keys[keys.length - 1]; return { pos: k[1], look: k[2], fov: k[3] }; }
const off = (x0, v) => [v[0] + x0, v[1], v[2]];

let SH = [];
// кто открывает рот на реплике i (голос Белякова в теле дворника → актёр mih/mihBed; голос Михалыча в теле Белякова → belBand)
export const TALK = { 0: "mih", 1: "stas", 2: "bel", 3: "korn", 4: "bel", 5: "dima", 6: "stas", 7: "bel", 8: "mih", 9: "bel", 10: "korn", 11: "mih", 12: "ser", 13: "bel", 14: "mihBed", 15: "mihBed", 18: "mihBed", 20: "mih", 21: "stas", 22: "mih", 23: "belBand" };
const BELP = (h) => [[h, -1.6], [h - 0.1, -0.5], [h - 0.25, 0.55], [h + 3, 1.3]];
export function initShots(data) {
  LN = data.lines; WORDS = data.words;
  // субтитры: по 2 слова
  CAPS = []; for (const l of LN) { const ws = WORDS.filter((w) => w.line === l.i); for (let k = 0; k < ws.length; k += 2) { const g = ws.slice(k, k + 2); CAPS.push({ a: g[0].a, b: k + 2 < ws.length ? ws[k + 2].a : l.b + 0.15, text: g.map((w) => w.w.replace(/[«».,;:—…]/g, "")).join(" ").replace(/\s+/g, " ").trim(), y: l.spk === "think" }); } }
  const c = X.cab, h = X.hall, r = X.road, R = X.room, ba = X.bath, ex = X.ext, ca = X.car;
  const T0 = B(1) + 0.15; // конец хука → «за день до этого»
  const tCrash = B(13) + 1.25, tArrive = B(21) + 0.2; const tw7 = A(7) + 0.2, tw7e = B(7) + 1.6;
  let tStep = tw7, best = 9; for (let tt = tw7; tt < tw7e; tt += 0.01) { const p = path(tt, tw7, tw7e, BELP(h)); const d = Math.hypot(p[0] - DRAW_FLOOR[0], p[1] - DRAW_FLOOR[2]); if (d < best) { best = d; tStep = tt; } }
  SH = [
    // ===== ХУК: мэрия, дворник рвётся внутрь
    { a: 0, loc: "ext", cam: (t) => camKeys(t, [[0, off(ex, [-1.0, 1.45, -2.6]), off(ex, [0.15, 1.35, -5.8]), 46], [B(0), off(ex, [-0.7, 1.45, -3.4]), off(ex, [0.15, 1.35, -5.8]), 42]]),
      act: (t) => ({ mih: { x: ex - 0.2, z: -5.25, face: 0.5, mood: "shout", point: { k: ramp(t, 0.3), dir: [1, 0.4, -1] } }, stas: { x: ex + 0.9, z: -7.05, face: -0.4, mood: "deadpan", cross: 1 } }), hookTitle: 1 },
    { a: A(1) - 0.1, loc: "ext", cam: (t) => camKeys(t, [[A(1), off(ex, [0.6, 1.75, -4.4]), off(ex, [0.9, 1.65, -7.05]), 40], [B(1), off(ex, [0.7, 1.72, -4.9]), off(ex, [0.9, 1.65, -7.05]), 38]]),
      act: (t) => ({ stas: { x: ex + 0.9, z: -7.05, face: -0.2, mood: "smirk", cross: 1 }, mih: { x: ex - 0.2, z: -5.25, face: 0.5, mood: "angry" } }), hookTitle: 1 },
    { a: B(1) + 0.05, loc: "ext", rewind: 1, cam: (t) => camKeys(t, [[B(1), off(ex, [0.7, 1.72, -4.9]), off(ex, [0.9, 1.65, -7.05]), 38], [A(2), off(ex, [-2, 3, 2]), off(ex, [0, 1.5, -6]), 60]]), act: () => ({}) },
    // ===== КАБИНЕТ: подпись (макро → общий)
    { a: A(2) - 0.15, loc: "cab", sign: (t) => clamp((t - A(2) - 0.6) / 2.2),
      cam: (t) => camKeys(t, [[A(2), off(c, [0.3, 1.22, 0.12]), off(c, [0.16, 0.79, -0.28]), 42], [A(2) + 2.4, off(c, [0.3, 1.12, 0.2]), off(c, [0.18, 0.79, -0.3]), 38], [B(2), off(c, [0.4, 1.35, 1.6]), off(c, [0, 1.0, -1.2]), 44]]),
      act: (t) => ({ bel: { x: c, z: -1.42, y: 0.14, sit: 1, face: 0, mood: t < A(2) + 2.8 ? "deadpan" : "smirk", sign: 1 }, korn: { x: c + 1.55, z: -1.15, face: -0.6, mood: "smile", tablet: 1 } }) },
    { a: A(3), loc: "cab", cam: (t) => camKeys(t, [[A(3), off(c, [1.0, 1.42, 1.5]), off(c, [1.45, 1.25, -1.15]), 40], [B(3), off(c, [1.15, 1.4, 1.1]), off(c, [1.5, 1.28, -1.15]), 38]]),
      act: (t) => ({ bel: { x: c, z: -1.42, y: 0.14, sit: 1, face: 0.5, mood: "deadpan" }, korn: { x: c + 1.55, z: -1.15, face: -0.6, mood: "smile", tablet: 1 } }) },
    { a: A(4), loc: "cab", cam: (t) => camKeys(t, [[A(4), off(c, [-0.3, 1.25, 1.3]), off(c, [0, 1.05, -1.4]), 42], [B(4) + 0.6, off(c, [-0.15, 1.15, 0.6]), off(c, [0, 1.08, -1.4]), 38]]),
      act: (t) => ({ bel: { x: c, z: -1.42, y: 0.14, sit: 1, face: t < WT(4, 4) ? 0.3 : -0.2, mood: t < WT(4, 4) ? "smirk" : "deadpan", wave: ramp(t, WT(4, 4) - 0.2) * (1 - ramp(t, B(4), 0.3)) }, korn: { x: c + 1.55, z: -1.15, face: -0.6, mood: "smirk", tablet: 1 } }) },
    // ===== КОРИДОР
    { a: A(5) - 0.4, loc: "hall", cam: (t) => { const d = walker("dima", t, A(5) - 0.4, B(5) - 0.4, [[h - 6, 0.6], [h - 0.6, 0.3]], "run"); const k = clamp((t - A(5) + 0.4) / (B(5) - A(5))); return { pos: [d.x + 0.5, 1.05, 3.0 - 0.3 * k], look: [d.x + 0.1, 0.85, 0.4], fov: lerp(46, 42, k) }; },
      act: (t) => ({ dima: walker("dima", t, A(5) - 0.4, B(5) - 0.4, [[h - 6, 0.6], [h - 0.6, 0.3]], "run", { mood: t < A(5) + 0.4 ? "worry" : "shout", drawing: 1, face: 0.6 }) }) },
    { a: A(6), loc: "hall", cam: (t) => camKeys(t, [[A(6), off(h, [0.2, 1.2, 3.4]), off(h, [0.1, 1.0, 0.1]), 46], [B(6), off(h, [0.25, 1.2, 3.0]), off(h, [0.15, 1.0, 0.1]), 44]]),
      act: (t) => ({ dima: { x: h - 0.6, z: 0.3, mood: "shock", drawing: 1, face: 0.7 }, stas: walker("stas", t, A(6) - 0.3, A(6) + 0.6, [[h + 2.6, 0.9], [h + 0.25, 0.5]], "walk", { mood: "angry", face: -0.7, grab: ramp(t, A(6) + 0.55, 0.3) }) }) },
    { a: A(7), loc: "hall", cam: (t) => camKeys(t, [[A(7), off(h, [0.8, 1.3, 3.6]), off(h, [-0.2, 1.1, -0.6]), 48], [tStep - 0.45, off(h, [0.4, 1.25, 3.3]), off(h, [-0.3, 1.0, -0.1]), 46]]),
      act: (t) => { const tg = WT(7, 3) - 0.1; return { bel: walker("bel", t, tw7, tw7e, BELP(h), "walk", { mood: t < tg ? "deadpan" : "angry", face: 0.5 }), dima: walker("dima", t, tg + 0.3, B(7) + 0.6, [[h - 0.6, 0.3], [h - 2.6, 0.9]], "walk", { mood: "worry", face: -0.6, drawing: t < tg ? 1 : 0 }), stas: walker("stas", t, tg + 0.3, B(7) + 0.6, [[h + 0.25, 0.5], [h - 1.9, 1.1]], "walk", { mood: "angry", face: -0.6, grab: 1 }), dropDraw: t >= tg ? clamp((t - tg) / 0.5) : -1, dropFrom: [h - 0.55, 0.85, 0.4] }; } },
    { a: tStep - 0.45, loc: "hall", cam: (t) => camKeys(t, [[tStep - 0.45, off(h, [-0.55, 0.32, 1.55]), off(h, [-0.25, 0.08, 0.55]), 46], [A(8) - 0.9, off(h, [-0.5, 0.3, 1.45]), off(h, [-0.25, 0.08, 0.55]), 42]]),
      act: (t) => ({ bel: walker("bel", t, tw7, tw7e, BELP(h), "walk", { mood: "angry", face: 0.5 }), dropDraw: 1 }) },
    { a: A(8) - 0.9, loc: "hall", cam: (t) => camKeys(t, [[A(8) - 0.9, off(h, [0.3, 1.05, 3.0]), off(h, [-0.25, 0.8, 0.5]), 44], [B(8) + 0.4, off(h, [0.15, 1.15, 2.3]), off(h, [-0.2, 1.0, 0.6]), 40]]),
      act: (t) => { const tp = A(8) + 0.9; return { mih: walker("mih", t, A(8) - 1.0, A(8) + 0.3, [[h - 2.4, 1.1], [h - 0.05, 0.75]], "walk", { mood: "worry", face: -0.4, crouch: ramp(t, A(8) + 0.25, 0.35) * (1 - ramp(t, tp + 0.3, 0.4)), pickDraw: ramp(t, A(8) + 0.35, 0.45), holdDraw: t > tp ? 1 : 0 }), dropDraw: t < tp ? 1 : -2 }; } },
    { a: B(8) + 0.3, loc: "hall", title: 1, cam: (t) => camKeys(t, [[B(8), off(h, [0.15, 1.15, 2.3]), off(h, [-0.2, 1.0, 0.6]), 40]]), act: () => ({ mih: { x: h - 0.05, z: 0.75, mood: "worry", holdDraw: 1, face: 0 }, dropDraw: -2 }) },
    // ===== НОЧЬ: машина и Корнеев
    { a: A(9) - 0.3, loc: "car", night: 1, cam: (t) => camKeys(t, [[A(9) - 0.3, off(ca, [0.28, 1.45, 0.15]), off(ca, [0.3, 1.25, 1.72]), 60], [B(9), off(ca, [0.3, 1.43, 0.3]), off(ca, [0.33, 1.25, 1.72]), 54]]),
      act: () => ({ ser: { x: ca - 0.37, z: 0.78, y: 0.32, sit: 1, mood: "deadpan", wheel: 1, face: 0 }, bel: { x: ca + 0.35, z: 1.72, y: 0.22, sit: 1, mood: "deadpan", phone: 1, face: -0.3 } }) },
    { a: A(10), loc: "cab", night: 1, cam: (t) => camKeys(t, [[A(10), off(c, [-0.7, 1.4, 0.6]), off(c, [-1.2, 1.3, -2.6]), 42], [B(10), off(c, [-0.85, 1.38, -0.4]), off(c, [-1.2, 1.33, -2.6]), 36]]),
      act: (t) => ({ korn: { x: c - 1.2, z: -2.75, face: 0.2, mood: t < WT(10, 6) ? "smile" : "smirk", phone: 1 } }) },
    // ===== РАССВЕТ: Михалыч метёт
    { a: A(11) - 0.4, loc: "road", dawn: 1, cam: (t) => camKeys(t, [[A(11) - 0.4, off(r, [-2.4, 1.6, 4.8]), off(r, [0, 1.0, 0.2]), 48], [B(11) + 0.3, off(r, [-0.6, 1.25, 3.0]), off(r, [0, 1.05, 0.2]), 40]]),
      act: (t) => ({ mih: { x: r, z: 0.2, y: 0.12, mood: "smile", broom: 1, sweep: 1, face: 0.3 } }) },
    { a: A(12), loc: "car", night: 1, shakeT: A(12), cam: (t) => camKeys(t, [[A(12), off(ca, [0.45, 1.5, 0.3]), off(ca, [-0.37, 1.3, 0.85]), 56], [B(12), off(ca, [0.4, 1.48, 0.38]), off(ca, [-0.37, 1.32, 0.85]), 50]]),
      act: () => ({ ser: { x: ca - 0.37, z: 0.78, y: 0.32, sit: 1, mood: "shout", wheel: 1, face: 0 }, bel: { x: ca + 0.35, z: 1.72, y: 0.22, sit: 1, mood: "shock", face: -0.3 } }) },
    { a: A(13), loc: "car", night: 1, shakeT: A(13), cam: (t) => camKeys(t, [[A(13), off(ca, [0.28, 1.45, 0.2]), off(ca, [0.33, 1.25, 1.72]), 58], [B(13), off(ca, [0.32, 1.42, 0.45]), off(ca, [0.35, 1.27, 1.72]), 50]]),
      act: () => ({ ser: { x: ca - 0.37, z: 0.78, y: 0.32, sit: 1, mood: "shout", wheel: 1, face: 0 }, bel: { x: ca + 0.35, z: 1.72, y: 0.22, sit: 1, mood: "shout", face: -0.4, shrug: 1 } }) },
    // удар: машина летит на Михалыча, рисунок на лобовое, вспышка
    { a: B(13) + 0.1, loc: "road", dawn: 1, crash: (t) => clamp((t - (B(13) + 0.1)) / (tCrash - B(13) - 0.1)), cam: (t) => camKeys(t, [[B(13) + 0.1, off(r, [2.2, 1.15, 0.75]), off(r, [-6, 0.9, 1.6]), 46], [tCrash, off(r, [2.0, 1.1, 0.8]), off(r, [-3, 0.95, 1.4]), 52]]),
      act: (t) => ({ mih: { x: r + 0.3, z: 0.4, y: 0.12, mood: t < B(13) + 0.5 ? "smile" : "shock", broom: 1, face: -0.8 } }), flash: tCrash },
    // ===== ХРУЩЁВКА
    { a: tCrash + 0.25, loc: "room", wake: 1, cam: (t) => camKeys(t, [[tCrash + 0.25, off(R, [-1.9, 1.5, 1.2]), off(R, [-2.0, 0.9, -2.0]), 46], [A(14), off(R, [-1.9, 1.35, 0.9]), off(R, [-2.0, 0.95, -2.0]), 42]]),
      act: (t) => ({ mihBed: { x: R - 2.0, z: -2.0, y: 0.3, sit: 1, mood: t < tCrash + 1.0 ? "deadpan" : "shock", blink: t < tCrash + 0.9, face: 0 } }), flashIn: tCrash + 0.25 },
    { a: A(14), loc: "room", roaches: 1, cam: (t) => camKeys(t, [[A(14), off(R, [-1.4, 1.4, 0.9]), off(R, [-1.9, 1.2, -2.2]), 44], [WT(14, 5), off(R, [-1.5, 1.5, 0.6]), off(R, [-1.6, 1.4, -2.6]), 46], [B(14), off(R, [-1.4, 1.55, 0.4]), off(R, [-1.2, 1.6, -2.9]), 44]]),
      act: (t) => ({ mihBed: { x: R - 2.0, z: -2.0, y: 0.3, sit: 1, mood: t < WT(14, 5) ? "shock" : "shout", face: t < WT(14, 5) ? 0 : 0.7 } }) },
    { a: A(15), loc: "bath", cam: (t) => camKeys(t, [[A(15), off(ba, [0, 1.55, 1.3]), off(ba, [0, 1.45, -2.2]), 46], [B(15), off(ba, [0, 1.5, 0.3]), off(ba, [0, 1.48, -2.2]), 40]]),
      act: (t) => ({ mihBed: { x: ba, z: -2.25, mood: t < WT(15, 3) ? "shock" : "shout", face: 0 } }) },
    { a: A(16), loc: "room", cam: (t) => camKeys(t, [[A(16), off(R, [2.2, 1.6, 0.7]), off(R, [3.9, 1.55, 0.6]), 42], [WT(16, 4), off(R, [2.5, 1.6, 0.65]), off(R, [3.9, 1.55, 0.6]), 38], [WT(16, 4) + 0.6, off(R, [1.6, 1.5, 1.5]), off(R, [2.4, 1.2, -0.2]), 46], [B(16) + 0.4, off(R, [1.5, 1.45, 1.4]), off(R, [2.4, 1.2, -0.2]), 42]]),
      act: (t) => ({ mihBed: { x: R + 2.4, z: -0.2, mood: t < WT(16, 5) ? "worry" : "shock", face: 0.8 } }) },
    { a: A(17) - 1.3, loc: "room", phoneMacro: 1, ring: [A(17) - 1.3, A(17) - 0.35], cam: (t) => camKeys(t, [[A(17) - 1.3, off(R, [-0.2, 1.05, -2.0]), off(R, [-0.2, 0.57, -2.55]), 40], [A(17) - 0.35, off(R, [-0.2, 0.95, -2.15]), off(R, [-0.2, 0.57, -2.55]), 36]]),
      act: (t) => ({ mihBed: { x: R + 0.5, z: -2.1, mood: "worry", face: -0.6, reachPhone: ramp(t, A(17) - 0.7, 0.35) } }) },
    { a: A(17) - 0.35, loc: "room", cam: (t) => camKeys(t, [[A(17) - 0.35, off(R, [0.9, 1.45, 1.6]), off(R, [0.5, 1.25, -2.1]), 42], [B(19), off(R, [0.7, 1.4, 0.4]), off(R, [0.5, 1.3, -2.1]), 36]]),
      act: (t) => ({ mihBed: { x: R + 0.5, z: -2.1, mood: t < A(18) ? "shock" : t < A(19) ? "shout" : "deadpan", face: 0.2, phoneEar: 1 } }) },
    // ===== МЭРИЯ
    { a: B(19) + 0.3, loc: "ext", cam: (t) => camKeys(t, [[B(19) + 0.3, off(ex, [-6, 2.6, 6]), off(ex, [0, 1.6, -6]), 50], [A(20) + 0.5, off(ex, [-1.6, 1.5, 0.2]), off(ex, [0.2, 1.3, -6.0]), 46]]),
      act: (t) => ({ mih: walker("mih", t, B(19) + 0.3, A(20) + 0.8, [[ex - 4, 0.4], [ex - 0.2, -5.25]], "walk", { mood: "angry", face: 0.5 }), stas: { x: ex + 0.9, z: -7.05, face: -0.4, mood: "deadpan", cross: 1 } }) },
    { a: A(20) + 0.9, loc: "ext", cam: (t) => camKeys(t, [[A(20) + 0.9, off(ex, [-1.2, 1.4, -2.0]), off(ex, [0.3, 1.3, -5.8]), 44]]),
      act: (t) => ({ mih: { x: ex - 0.2, z: -5.25, face: 0.5, mood: "shout", point: { k: ramp(t, A(20) + 1.0), dir: [1, 0.4, -1] } }, stas: { x: ex + 0.9, z: -7.05, face: -0.4, mood: "deadpan", cross: 1 } }) },
    { a: A(21), loc: "ext", cam: (t) => camKeys(t, [[A(21), off(ex, [0.6, 1.75, -4.3]), off(ex, [0.8, 1.6, -7.05]), 42], [B(21), off(ex, [0.4, 1.7, -3.6]), off(ex, [0.5, 1.45, -6.2]), 44]]),
      act: (t) => ({ stas: { x: ex + 0.9, z: -7.05, face: -0.4, mood: t < WT(21, 4) ? "smirk" : "angry", cross: t < WT(21, 4) ? 1 : 0, shove: ramp(t, WT(21, 4), 0.25) * (1 - ramp(t, B(21) + 0.2, 0.3)) }, mih: walker("mih", t, WT(21, 4) + 0.1, B(21) + 0.3, [[ex - 0.2, -5.25], [ex - 0.7, -4.4]], "walk", { mood: "shock", face: 0.5 }) }) },
    // машина подъезжает, выходят «Беляков» и Корнеев
    { a: tArrive, loc: "ext", cam: (t) => camKeys(t, [[tArrive, off(ex, [-1.3, 1.45, -3.6]), off(ex, [-10, 1.0, 2.0]), 50], [tArrive + 1.5, off(ex, [-1.2, 1.45, -3.7]), off(ex, [-3.0, 1.0, 1.8]), 48]]),
      act: () => ({ mih: { x: ex - 0.7, z: -4.4, face: -0.6, mood: "deadpan" } }) },
    { a: tArrive + 1.6, loc: "ext", cam: (t) => camKeys(t, [[tArrive + 1.6, off(ex, [-1.0, 1.5, -2.6]), off(ex, [-2.4, 1.2, 0.6]), 46], [A(22), off(ex, [-1.1, 1.5, -2.9]), off(ex, [-2.3, 1.25, 0.4]), 44]]),
      act: (t) => ({ belBand: walker("belBand", t, tArrive + 1.6, A(22) + 0.5, [[ex - 2.6, 0.95], [ex - 2.6, 0.2]], "walk", { mood: "worry", face: 0.3 }), korn: walker("korn", t, tArrive + 1.6, A(22) + 0.6, [[ex - 1.5, 0.95], [ex - 1.75, 0.3]], "walk", { mood: "smile", face: -0.3, tablet: 1 }) }) },
    { a: A(22), loc: "ext", cam: (t) => camKeys(t, [[A(22), off(ex, [-1.6, 1.55, -2.6]), off(ex, [-0.7, 1.35, -4.4]), 40], [B(22) + 0.5, off(ex, [-1.35, 1.5, -3.2]), off(ex, [-0.7, 1.38, -4.4]), 32]]),
      act: () => ({ mih: { x: ex - 0.7, z: -4.4, face: -0.6, mood: "shock" } }) },
    { a: A(23) - 0.6, loc: "ext", cam: (t) => camKeys(t, [[A(23) - 0.6, off(ex, [-3.4, 1.5, -2.4]), off(ex, [-2.25, 1.3, 0.25]), 44], [B(23), off(ex, [-3.0, 1.48, -1.7]), off(ex, [-2.4, 1.32, 0.22]), 38]]),
      act: (t) => ({ belBand: { x: ex - 2.6, z: 0.2, mood: t < A(23) + 0.6 ? "worry" : t < WT(23, 3) ? "deadpan" : "angry", face: -0.4, point: { k: ramp(t, WT(23, 2), 0.35), dir: [0.6, 0.3, -1] } }, korn: { x: ex - 1.75, z: 0.3, mood: "smirk", face: -0.8, whisper: ramp(t, A(23) - 0.6, 0.3) * (1 - ramp(t, A(23) - 0.05, 0.25)), tablet: 1 } }) },
    { a: A(24), loc: "ext", cam: (t) => camKeys(t, [[A(24), off(ex, [-1.25, 1.5, -2.7]), off(ex, [-0.7, 1.38, -4.4]), 40], [B(24) + 1.2, off(ex, [-0.95, 1.45, -3.6]), off(ex, [-0.7, 1.4, -4.4]), 26]]),
      act: () => ({ mih: { x: ex - 0.7, z: -4.4, face: -0.3, mood: "worry", look: 1 } }), fadeOut: [B(24) + 0.5, 0.9] },
    { a: B(24) + 1.4, loc: "ext", end: 1, cam: (t) => camKeys(t, [[0, off(ex, [-0.95, 1.45, -3.6]), off(ex, [-0.7, 1.4, -4.4]), 26]]), act: () => ({}) },
  ];
  for (let i = 0; i < SH.length; i++) SH[i].b = i + 1 < SH.length ? SH[i + 1].a : 1e9;
  return { NF: Math.min(data.mouth.length, Math.ceil((B(24) + 4.4) * FPS)), tCrash, tArrive, T0, tStep };
}
export function frameState(f) {
  const t = f / FPS; const sh = SH.find((s) => t >= s.a && t < s.b) || SH[SH.length - 1];
  const cam = sh.cam(t); const actors = sh.act(t) || {}; const cap = CAPS.find((c) => t >= c.a && t < c.b) || null;
  const line = LN.find((l) => t >= l.a && t < l.b) || null;
  return { t, f, sh, loc: sh.loc, cam, actors, cap, line, lines: LN };
}
