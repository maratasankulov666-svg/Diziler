// БУНКЕР — раскадровка. Каждая строка озвучки = план (или два). Позиции актёров — функции времени; фаза шага считается заранее (без скольжения стоп).
import { GAITS, clamp, sm, lerp } from "../rig/motion.js";
import { MAIN } from "./cast.js";
export const FPS = 30; const K = 0.0023;
const arm = (e, h, front = true, hr = 1.5) => ({ e, h, front, hr });
const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const E = (u) => sm(clamp(u));
// ---------------- толпа: ~96 человек в зале, проходы оставлены
export const CROWD_POS = (() => { const P = []; let id = 0; let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const clear = (x, z) => { if (x > -0.6 && x < 2.2 && z > 0.6) return false; // место героя у входа
    const d = (ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
    if (d(0.8, 2.6, 4, 1.0) < 0.9 || d(4, 1.0, 7.4, -1.35) < 0.9) return false; // путь к шлюзу
    if (x > 5.6 && z > -7.6 && z < -1.6) return false; // у окна шлюза (там «зрители»)
    if (x < -3.6 && z < -12.2) return false; if (Math.abs(z + 3.0) < 0.45 && x > -5.6 && x < 3.4) return false; // проход охраны
    if (x > -3.0 && x < -0.2 && z > -0.2 && z < 1.6) return false; if (x > -3.3 && x < -0.7 && z > -3.6 && z < -1.4) return false; return true; };
  for (let z = -12.4; z <= 2.8; z += 1.05) for (let x = -6.2; x <= 6.9; x += 1.0) { const xx = x + (r() - 0.5) * 0.55, zz = z + (r() - 0.5) * 0.45; if (!clear(xx, zz) || r() < 0.12) continue; P.push([xx, zz, id++, "hall"]); }
  for (const [x, z] of [[7.1, -6.1], [6.5, -5.4], [7.2, -4.6], [6.4, -3.8], [7.1, -3.0], [6.0, -6.6], [5.9, -2.6], [6.6, -2.2]]) P.push([x, z, id++, "win"]);
  return P; })();

let LN, WORDS, CAPS; export function initShots(data) {
  LN = data.lines; WORDS = data.words; const end = LN[LN.length - 1].b + 1.4; const NF = Math.ceil(end * FPS);
  // субтитры: по 2 слова (3, если коротко), разрыв на знаках препинания
  CAPS = []; let cur = []; const YW = /^(сто|один|лишн|доступ|запрещ|кислород|девяност|людей|мест|пять|четыре|три|десять|две|минут)/i;
  const flush = () => { if (!cur.length) return; const text = cur.map((w) => w.w.replace(/[.,!?;:«»]/g, "")).join(" "); CAPS.push({ text, a: cur[0].a, b: cur[cur.length - 1].b, y: cur.some((w) => YW.test(w.w.replace(/[«»]/g, ""))) || cur[0].spk === "sys" }); cur = []; };
  WORDS.forEach((w, i) => { cur.push(w); const len = cur.reduce((s, x) => s + x.w.length, 0); const nx = WORDS[i + 1]; if (/[.,!?;:]$/.test(w.w) || cur.length >= 3 || (cur.length === 2 && len > 9) || !nx || nx.line !== w.line) flush(); }); flush();
  // фаза шага
  PRE = {}; for (const k of Object.keys(MAIN)) { const arr = []; let u = 0; const wm = MAIN[k].headW * K; for (let f = 0; f <= NF; f++) { const t = f / FPS; const a = actorsAt(t)[k]; if (!a) { arr.push(null); continue; } const p0 = actorsAt(t - 0.033)[k], p1 = actorsAt(t + 0.033)[k]; let vx = 0, vz = 0; if (p0 && p1) { vx = (p1.x - p0.x) / 0.066; vz = (p1.z - p0.z) / 0.066; } const vW = Math.hypot(vx, vz) / wm; const g = GAITS[a.gait || "walk"]; if (a.gait && vW > 0.25) { const S = g.S0 * Math.max(0.3, Math.min(1, vW / g.v0)); u = (u + (vW * g.c) / (2 * S) / FPS) % 1; } arr.push({ vx, vz, vW, gu: u }); } PRE[k] = arr; }
  return { NF };
}
let PRE = {};
const A = (i) => LN[i].a, B = (i) => LN[i].b;
// время внутри строки: u=0 начало фразы, 1 — конец
const U = (t, i, j = i) => clamp((t - A(i)) / (B(j) - A(i)));
// позиция слова: время начала n-го слова строки i
const WT = (i, n) => { const ws = WORDS.filter((w) => w.line === i); return ws[Math.min(n, ws.length - 1)].a; };
const sit = (pose) => pose;

// ---------------- актёры как функции времени
const HERO_SPOT = [0.8, 2.6];
function actorsAt(t) {
  const o = {}; if (!LN) return o;
  // ГЕРОЙ
  if (t < A(2)) { const u = clamp((t - 0.2) / (WT(0, 9) - 0.2)); o.hero = { x: lerp(0.15, HERO_SPOT[0], E(u)), z: lerp(10.5, HERO_SPOT[1] + 0.3, u < 1 ? u : 1), gait: "run", mood: u < 1 ? "strain" : "worry", sweat: 1 }; }
  else if (t < A(11)) o.hero = { x: HERO_SPOT[0], z: HERO_SPOT[1], mood: "deadpan" };
  else if (t < A(17)) { const u = U(t, 11, 12); const pts = [[0.8, 2.6], [-0.4, 1.0], [-1.8, -0.8], [-2.0, -2.5]]; const k = Math.min(2.999, E(clamp(u * 1.25)) * 3), i = Math.floor(k), f = k - i; o.hero = { x: lerp(pts[i][0], pts[i + 1][0], f), z: lerp(pts[i][1], pts[i + 1][1], f), gait: "walk", mood: "worry" };
    if (t > A(13)) { const u2 = U(t, 13, 16); o.hero = { x: lerp(-2.0, 0.8, E(u2)), z: lerp(-2.5, 2.4, E(u2)), gait: "walk", mood: "worry", sweat: 1 }; } }
  else if (t < A(18)) { const u = E(U(t, 17)); const path = (u) => u < 0.55 ? L3([0.8, 2.4], [4, 1.0], u / 0.55) : L3([4, 1.0], [7.3, -1.35], (u - 0.55) / 0.45); const p = path(u); o.hero = { x: p[0], z: p[1], gait: "walk", mood: "shout", sweat: 1.4, held: true };
    const n = (u) => { const a = path(Math.max(0, u - 0.01)), b = path(Math.min(1, u + 0.01)); const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; }; const nn = n(u);
    o.guardA = { x: p[0] + nn[0] * 0.62, z: p[1] + nn[1] * 0.62, gait: "walk", mood: "angry", grab: true }; o.guardB = { x: p[0] - nn[0] * 0.62, z: p[1] - nn[1] * 0.62, gait: "walk", mood: "angry", grab: true }; }
  else if (t < A(22)) { const u = E(U(t, 18)); o.hero = { x: lerp(8.4, 9.4, u), z: lerp(-1.35, -4.5, u), gait: "walk", mood: "worry", sweat: 1.3 }; if (t > A(20) - 0.2) o.hero = { x: 8.75, z: -4.4, mood: "shout", sweat: 1.6, bang: true }; else if (t > A(18) + 1.6) o.hero = { x: lerp(9.4, 8.75, E((t - A(18) - 1.6) / 1.2)), z: lerp(-4.5, -4.4, E((t - A(18) - 1.6) / 1.2)), gait: "walk", mood: "worry", sweat: 1.3 }; }
  else if (t < A(24)) o.hero = { x: 11.0, z: -3.7, mood: "worry", blink: true, squint: true };
  else if (t < A(25)) { const u = clamp((t - A(24) - 1.4) / 2.0); o.hero = { x: lerp(11.0, 12.9, E(u)), z: lerp(-3.7, -3.3, E(u)), gait: "walk", mood: t < A(24) + 0.5 ? "worry" : "shock", blink: t < A(24) + 0.45 }; }
  else o.hero = { x: 12.9, z: -3.3, mood: "shock" };
  // КОМАНДИР
  if (t >= A(7) - 0.2 && t < A(10)) o.commander = { x: -1.6, z: 0.8, mood: "angry", order: t > A(7) && t < B(7) + 0.4 };
  if (t >= A(13) - 0.2 && t < A(15)) o.commander = { x: -5.4, z: -13.5, mood: t > A(14) ? "shock" : "angry", type: t < A(14) };
  // ОХРАНА
  if (t >= A(8) - 0.2 && t < A(10)) { const u = clamp((t - A(8) + 0.2) / (B(9) - A(8) + 0.2)); o.guardA = { x: lerp(-4.8, 2.6, u), z: -3.0, gait: "walk", mood: "deadpan", scan: true }; o.guardB = { x: lerp(3.0, -3.0, u), z: -3.0 + 0.0, gait: "walk", mood: "deadpan", scan: true, far: true }; o.guardB.z = -3.1; o.guardB.x = lerp(3.2, 1.0, u); }
  if (t >= A(9) && t < A(10)) { o.guardA = { x: -0.4, z: 0.25, mood: "worry", shrug: true }; o.guardB = { x: -2.7, z: 0.35, mood: "worry", shrug: true }; o.commander = { x: -1.6, z: 0.8, mood: "worry" }; }
  // УЧЁНЫЕ
  if (t >= A(25) - 0.2) { o.sciA = { x: 9.3, z: 2.2, mood: t > A(26) ? "smirk" : "deadpan", write: t > A(26) - 0.2 && t < A(27) }; o.sciB = { x: 10.5, z: 2.4, mood: t > A(27) ? "smirk" : "deadpan", press: t > WT(27, 2) - 0.25 && t < A(28) }; }
  return o;
}

// ---------------- позы
const P_ = {
  pant: (p) => ({ ...p, lean: (p.fd || 1) * 0.12, sy: 0.97 + 0.03 * Math.sin(Date.now()), arms: { L: arm([-0.24, 0.3], [-0.18, 0.62]), R: arm([0.24, 0.3], [0.18, 0.62]) } }),
  showPass: (p, k) => ({ ...p, arms: { ...p.arms, R: arm([lerp(0.14, 0.32, k), lerp(0.42, 0.22, k)], [lerp(0.1, 0.44, k), lerp(0.8, 0.12, k)]) } }),
  point: (p, fd) => ({ ...p, arms: { ...p.arms, R: arm([0.32 * fd, 0.08], [0.72 * fd, -0.08]) } }),
  order: (p) => ({ ...p, arms: { ...p.arms, R: arm([0.32, -0.12], [0.36, -0.62]) } }),
  held: (p) => ({ ...p, arms: { L: arm([-0.34, 0.12], [-0.62, 0.0], false), R: arm([0.34, 0.12], [0.62, 0.0], false) }, lean: -0.05 }),
  grab: (p, side) => ({ ...p, arms: side < 0 ? { ...p.arms, L: arm([-0.32, 0.14], [-0.62, 0.1]) } : { ...p.arms, R: arm([0.32, 0.14], [0.62, 0.1]) } }),
  bang: (p, t) => { const a = Math.max(0, Math.sin(t * 15)), b = Math.max(0, Math.sin(t * 15 + Math.PI)); return { ...p, arms: { L: arm([-0.26, 0.05], [-0.22, -0.32 - 0.25 * a]), R: arm([0.26, 0.05], [0.22, -0.32 - 0.25 * b]) }, lean: 0.03 * Math.sin(t * 15) }; },
  scan: (p, fd) => ({ ...p, arms: { ...p.arms, R: arm([0.3 * fd, 0.2], [0.55 * fd, 0.28]) } }),
  shrug: (p) => ({ ...p, arms: { L: arm([-0.36, 0.2], [-0.5, -0.02]), R: arm([0.36, 0.2], [0.5, -0.02]) }, tilt: 0.06 }),
  write: (p, t) => ({ ...p, arms: { L: arm([-0.22, 0.3], [-0.06, 0.38]), R: arm([0.22, 0.3], [0.04 + 0.03 * Math.sin(t * 13), 0.32 + 0.02 * Math.sin(t * 9)]) }, tilt: 0.05 }),
  press: (p, fd) => ({ ...p, arms: { ...p.arms, R: arm([0.32, 0.25], [0.6, 0.42]) }, lean: 0.06 }),
  type: (p, t) => ({ ...p, arms: { L: arm([-0.24, 0.3], [-0.1, 0.5 + 0.03 * Math.sin(t * 17)]), R: arm([0.24, 0.3], [0.1, 0.5 + 0.03 * Math.sin(t * 17 + 2)]) } }),
};

// ---------------- камера по планам
const cam = (pos, look, fov = 45, extra = {}) => ({ pos, look, fov, roll: 0, ...extra });
const mv = (u, a, b) => cam(L3(a.pos, b.pos, E(u)), L3(a.look, b.look, E(u)), lerp(a.fov, b.fov, E(u)), { roll: lerp(a.roll || 0, b.roll || 0, E(u)) });
function shotOf(t) {
  // [начало плана, функция(t) -> {cam, loc, ...}]
  const S = [
    [0, (t) => { const u = clamp(t / A(2)); const shake = t > WT(0, 8) && t < WT(0, 8) + 0.5 ? 0.04 * Math.sin(t * 90) * (1 - (t - WT(0, 8)) / 0.5) : 0; return { loc: "hall", hideNear: 3.2, hallLight: 0.55, cam: mv(u, cam([-1.6, 1.5, -0.6], [0.2, 1.4, 6], 50), cam([-1.0, 1.35, 0.6], [0.6, 1.3, 4.5], 44)), shakeY: shake, doorClose: E((t - WT(0, 6)) / (WT(0, 9) - WT(0, 6) + 0.15)), alarm: 0.6 }; }],
    [A(1) - 0.1, (t) => ({ loc: "hall", hallLight: 0.5, alarm: 1, cam: mv(U(t, 1), cam([0.2, 2.1, 1.2], [1.8, 3.1, 5.9], 42), cam([0.6, 2.2, 1.9], [2.0, 3.2, 5.9], 36)), heroPose: "pant" })],
    [A(2) - 0.1, (t) => ({ loc: "hall", screen: "seats", cam: mv(U(t, 2), cam([0.9, 2.0, 1.8], [0.2, 2.2, -16], 46), cam([0.2, 2.9, -6.5], [0, 2.75, -16], 44)) })],
    [A(3) - 0.1, (t) => ({ loc: "hall", screen: t > B(3) - 0.2 ? "alert" : "seats", cam: mv(U(t, 3), cam([3.0, 1.55, -0.2], [0.8, 1.2, 2.6], 44), cam([2.6, 1.5, 0.3], [0.8, 1.2, 2.6], 40)), heroPose: "lean" })],
    [A(4) - 0.1, (t) => ({ loc: "hall", screen: "alert", alarm: 0.8, crowd: "look0", cam: mv(U(t, 4), cam([1.2, 1.3, -3.6], [0, 2.6, -16], 52), cam([0.6, 1.6, -7.2], [0, 2.75, -16], 46)), flash: t < A(4) + 0.12 ? 0.25 : 0 })],
    [A(5) - 0.1, (t) => ({ loc: "hall", hideNear: 2.2, screen: "alert", alarm: 0.5, crowd: t > A(5) + 0.7 ? "look" : "calm", cam: mv(U(t, 5), cam([0.4, 2.3, -6.5], [0.8, 1.3, 2.6], 44), cam([0.7, 1.75, -1.6], [0.8, 1.25, 2.6], 40)) })],
    [A(6) - 0.1, (t) => ({ loc: "hall", screen: "alert", alarm: 0.4, crowd: "look", crowdMix: t > WT(6, 6), cam: mv(U(t, 6), cam([1.5, 1.45, -0.4], [0.9, 1.35, 2.6], 44), cam([1.4, 1.42, -0.1], [0.9, 1.33, 2.6], 40)), heroPose: "pass" })],
    [A(7) - 0.1, (t) => ({ loc: "hall", screen: "alert", alarm: 0.4, crowd: "look", cam: mv(U(t, 7), cam([-0.2, 1.55, 3.4], [-1.6, 1.45, 0.8], 44), cam([-0.4, 1.5, 3.0], [-1.6, 1.45, 0.8], 40)) })],
    [A(8) - 0.1, (t) => { const u = U(t, 8); const gx = lerp(-4.8, 2.6, clamp((t - A(8) + 0.2) / (B(9) - A(8) + 0.2))); return { loc: "hall", screen: "alert", alarm: 0.3, crowd: "calm", cam: cam([gx + 0.4, 1.55, -0.9], [gx + 0.1, 1.15, -3.0], 44) }; }],
    [A(9) - 0.1, (t) => ({ loc: "hall", hideNear: 2.4, screen: "alert", alarm: 0.3, crowd: "worry", cam: mv(U(t, 9), cam([-1.4, 1.6, 3.8], [-1.5, 1.2, 0.5], 46), cam([-1.5, 1.5, 3.3], [-1.5, 1.2, 0.5], 42)) })],
    [A(10) - 0.1, (t) => ({ loc: "hall", screen: "alert", alarm: 0.6, cam: mv(U(t, 10), cam([0.3, 1.9, -9.6], [0, 2.1, -15.9], 34), cam([0.1, 1.9, -10.6], [0, 2.0, -15.9], 30)) })],
    [A(11) - 0.1, (t) => { const h = actorsAt(t).hero; return { loc: "hall", screen: "alert", alarm: 0.3, crowd: "look", heroPose: "point", cam: cam([h.x + 2.1, 1.65, h.z + 2.2], [h.x, 1.2, h.z], 46) }; }],
    [A(12) - 0.1, (t) => { const s = t < WT(12, 5) ? 0 : 1; return s === 0 ? { loc: "hall", screen: "alert", alarm: 0.3, crowd: "worry", cam: mv(U(t, 12), cam([-0.6, 1.45, -0.6], [-2.0, 1.25, -2.5], 42), cam([-0.8, 1.42, -0.9], [-2.0, 1.25, -2.5], 38)) } : { loc: "hall", screen: "alert", alarm: 0.5, cam: mv((t - WT(12, 5)) / 1.6, cam([0, 2.6, -10], [0, 2.75, -16], 44), cam([0, 2.7, -12], [0, 2.75, -16], 40)), flash: t < WT(12, 5) + 0.1 ? 0.2 : 0 }; }],
    [A(13) - 0.1, (t) => ({ loc: "hall", screen: "alert", term: t > A(14) - 0.15 ? "denied" : "ok", alarm: 0.4, cam: mv(U(t, 13), cam([-3.6, 1.8, -10.8], [-5.0, 1.3, -13.9], 48), cam([-3.9, 1.75, -11.3], [-5.1, 1.35, -14.0], 44)) })],
    [A(14) - 0.1, (t) => ({ loc: "hall", screen: "denied", term: "denied", alarm: 1, crowd: "shock", cam: mv(U(t, 14), cam([0.8, 1.9, -7.0], [0, 2.75, -16], 50), cam([0.4, 2.2, -8.6], [0, 2.75, -16], 46)), flash: t < A(14) + 0.12 ? 0.35 : 0, grade: [1.08, 0.92, 0.92] })],
    [A(15) - 0.1, (t) => ({ loc: "hall", screen: "alert", alarm: 1, cam: mv(U(t, 15), cam([-0.3, 1.9, -9.8], [0, 2.1, -15.9], 34), cam([-0.1, 1.9, -10.8], [0, 2.0, -15.9], 30)) })],
    [A(16) - 0.1, (t) => ({ loc: "hall", screen: "alert", alarm: 1, crowd: "shout", cam: mv(U(t, 16), cam([2.6, 1.45, -1.2], [0.8, 1.2, 2.4], 46), cam([2.2, 1.4, -0.4], [0.8, 1.2, 2.4], 40)), heroPose: "worry" })],
    [A(17) - 0.1, (t) => { const h = actorsAt(t).hero; return { loc: "hall", hideNear: 2.6, screen: "alert", alarm: 1, crowd: "shout", innerOpen: E((t - B(17) + 1.2) / 0.8), cam: cam([h.x - 2.4, 1.7, h.z + 3.2], [h.x + 0.4, 1.1, h.z], 46) }; }],
    [A(18) - 0.1, (t) => { const u = U(t, 18); return { loc: "air", alarm: 1, airAlarm: 0.25, crowd: "look", crowdVisWin: true, innerOpen: 1 - E((t - A(18)) / 0.9), cam: u < 0.45 ? mv(u / 0.45, cam([11.0, 1.7, -2.0], [9.0, 1.3, -2.8], 46), cam([11.0, 1.7, -2.4], [9.0, 1.3, -3.6], 46)) : mv((u - 0.45) / 0.55, cam([10.9, 1.6, -2.2], [8.2, 1.45, -4.6], 46), cam([10.7, 1.6, -2.6], [8.2, 1.45, -4.8], 42)) }; }],
    [A(19) - 0.1, (t) => ({ loc: "air", alarm: 1, airAlarm: 1, crowdVisWin: true, cd: 10, crowd: "look", cam: mv(U(t, 19), cam([8.9, 1.6, -1.6], [11.2, 2.0, -5.3], 60), cam([8.95, 1.6, -1.75], [11.2, 2.05, -5.3], 56)) })],
    [A(20) - 0.1, (t) => ({ loc: "air", alarm: 1, airAlarm: 1, crowdVisWin: true, cd: Math.max(6, 9 - Math.floor(t - A(20))), crowd: "look", cam: mv(U(t, 20), cam([10.4, 1.55, -2.7], [8.2, 1.5, -4.9], 44), cam([10.0, 1.55, -3.0], [8.2, 1.5, -4.8], 40)), shakeY: 0.012 * Math.sin(t * 30) })],
    [A(21) - 0.1, (t) => { const n = t < WT(21, 1) ? 5 : t < WT(21, 2) ? 4 : 3; return { loc: "air", alarm: 1, airAlarm: 1, crowdVisWin: true, cd: n, crowd: "look", cam: mv(U(t, 21), cam([9.4, 2.3, -5.45], [11.45, 2.5, -5.6], 44), cam([9.8, 2.4, -5.55], [11.45, 2.5, -5.6], 38)) }; }],
    [A(22) - 0.1, (t) => { const o = E((t - A(22) - 0.1) / 1.1); return { loc: o > 0.05 ? "out" : "air", airAlarm: 1 - o, crowdVisWin: true, cd: 0, outerOpen: o, flash: 0.85 * Math.max(0, Math.sin(Math.PI * clamp((t - A(22)) / 2.2))), cam: mv(U(t, 22), cam([8.6, 1.5, -2.6], [11.3, 1.4, -3.7], 50), cam([8.8, 1.48, -2.8], [11.3, 1.4, -3.7], 46)) }; }],
    [A(23) - 0.1, (t) => ({ loc: "out", outerOpen: 1, flash: 0.25 * (1 - U(t, 23)), cam: mv(U(t, 23), cam([13.6, 1.5, -3.1], [11.0, 1.3, -3.7], 38), cam([13.2, 1.48, -3.2], [11.0, 1.3, -3.7], 34)) })],
    [A(24) - 0.1, (t) => { const u = U(t, 24); return { loc: "out", outerOpen: 1, cam: u < 0.35 ? mv(u / 0.35, cam([13.1, 1.48, -3.2], [11.0, 1.35, -3.7], 34), cam([13.6, 1.6, -2.6], [11.4, 1.6, -3.5], 44)) : (u < 0.62 ? mv((u - 0.35) / 0.27, cam([14.8, 0.6, -1.6], [12.8, 2.0, -3.3], 62), cam([15.1, 0.65, -1.3], [12.9, 2.8, -3.4], 64)) : mv((u - 0.62) / 0.38, cam([16.5, 2.2, 1.5], [12.9, 1.4, -3.3], 52), cam([22.5, 6.5, 8.5], [16.5, 0.8, -6], 56))) }; }],
    [A(25) - 0.1, (t) => { const u = U(t, 25); return u < 0.5 ? { loc: "out", outerOpen: 1, cam: mv(u / 0.5, cam([17, 1.8, 3.2], [11.9, 1.8, 3.0], 40), cam([14.0, 1.8, 3.1], [11.9, 1.8, 3.0], 46)) } : { loc: "lab", outerOpen: 1, cam: mv((u - 0.5) / 0.5, cam([10.1, 1.65, 5.5], [9.9, 1.3, 1.5], 52), cam([10.05, 1.6, 5.1], [9.9, 1.3, 1.5], 48)) }; }],
    [A(26) - 0.1, (t) => ({ loc: "lab", outerOpen: 1, cam: mv(U(t, 26), cam([9.9, 1.5, 4.4], [9.4, 1.2, 2.2], 42), cam([9.85, 1.48, 4.1], [9.4, 1.2, 2.2], 38)), props: { clip: true } })],
    [A(27) - 0.1, (t) => ({ loc: "lab", outerOpen: 1, cam: t < WT(27, 2) - 0.3 ? mv(U(t, 27), cam([10.2, 1.5, 4.0], [10.6, 1.25, 2.4], 40), cam([10.3, 1.45, 3.7], [10.7, 1.2, 2.4], 36)) : mv((t - WT(27, 2) + 0.3) / 1.5, cam([10.4, 1.75, 3.9], [10.85, 1.1, 2.5], 44), cam([10.5, 1.7, 3.7], [10.9, 1.1, 2.5], 40)), btnPress: E((t - WT(27, 2) + 0.1) / 0.15) * (1 - E((t - WT(27, 2) - 0.6) / 0.2)) })],
    [WT(27, 6) - 0.1, (t) => ({ loc: "hall", screen: "alert", alarm: 0.3, crowd: "calm", cam: mv((t - WT(27, 6)) / 1.6, cam([3.2, 3.6, 3.5], [0, 1.0, -6], 50), cam([2.8, 3.4, 2.6], [0, 1.0, -7], 48)) })],
    [A(28) - 0.1, (t) => ({ loc: "hall", screen: "extra", alarm: 1, crowd: "shock", cam: mv(U(t, 28), cam([1.0, 1.4, -4.2], [0, 2.6, -16], 52), cam([0.6, 1.7, -7.0], [0, 2.75, -16], 46)), flash: t < A(28) + 0.12 ? 0.3 : 0 })],
    [A(29) - 0.1, (t) => ({ loc: "hall", screen: t < WT(29, 3) ? "extra" : "final", alarm: 1, crowd: "look", cam: mv(clamp((t - A(29)) / (B(29) - A(29) + 1.2)), cam([0.6, 2.0, -5.5], [0, 2.75, -16], 50), cam([0.2, 2.5, -8.8], [0, 2.75, -16], 46)) })],
  ];
  let i = 0; for (let k = 0; k < S.length; k++) if (t >= S[k][0]) i = k; return { i, st: S[i][0], next: S[i + 1]?.[0] ?? 1e9, s: S[i][1](t) };
}
// табло: таймер 10:00 при объявлении → 5:00 → 2:00 → ~0:40 в шлюзе (сжатое время)
function timerAt(t) { const P = [[A(4), 600], [A(10) + 0.2, 300], [A(15) + 0.2, 120], [A(18), 40], [A(22), 0]]; if (t < P[0][0]) return 600; for (let i = 0; i < P.length - 1; i++) if (t < P[i + 1][0]) return lerp(P[i][1], P[i + 1][1], (t - P[i][0]) / (P[i + 1][0] - P[i][0])); return 0; }

export function frameState(f) {
  const t = f / FPS; const sh = shotOf(t); const s = sh.s; const acts = actorsAt(t); const out = {};
  for (const [k, a] of Object.entries(acts)) { const pr = PRE[k]?.[f] || { vx: 0, vz: 0, vW: 0, gu: 0 }; const o = { ...a, vx: pr.vx, vz: pr.vz, vW: pr.vW, gu: pr.gu };
    // позы по смыслу
    if (k === "hero") { if (a.held) o.pose = P_.held; else if (a.bang) o.pose = (p) => P_.bang(p, t); else if (s.heroPose === "pant" && !a.gait) o.pose = (p) => ({ ...P_.pant(p), sy: 0.97 + 0.025 * Math.sin(t * 9) }); else if (s.heroPose === "pass") { const k2 = E((t - A(6) - 0.1) / 0.5); o.pose = (p) => P_.showPass(p, k2); o.mood = t > WT(6, 4) ? "worry" : "smile"; o.pass = k2; } else if (s.heroPose === "point") o.pose = (p, fd, SX) => P_.point(p, Math.sin(t * 2.2) > 0 ? 1 : -1); else if (s.heroPose === "lean") o.pose = (p) => ({ ...p, lean: 0.05, tilt: -0.06 }); if (t > A(12) - 0.1 && t < A(13)) o.mood = t < WT(12, 5) ? "shock" : "shock"; if (t > A(16) && t < A(17)) o.mood = "worry", o.sweat = 1.4; if (t > A(18) + 1.6 && t < A(20) - 0.2) o.mood = "shock"; if (a.squint) { o.mood = "worry"; o.blink = true; } }
    if (k === "commander" && a.order) o.pose = P_.order; if (k === "commander" && a.type) o.pose = (p) => P_.type(p, t);
    if ((k === "guardA" || k === "guardB") && a.scan) o.pose = (p, fd) => P_.scan(p, fd); if (a.shrug) o.pose = P_.shrug;
    if (a.grab) o.pose = (p, fd, SX) => P_.grab(p, (SX.hero ?? 0) < (SX[k] ?? 0) ? -1 : 1);
    if (a.write) o.pose = (p) => P_.write(p, t); if (a.press) o.pose = (p) => P_.press(p);
    if (k === "sciA" || k === "sciB") o.look = 0.6;
    out[k] = o; }
  // переход между планами: короткий размыв на склейке
  const dIn = t - sh.st, dOut = sh.next - t; const blur = Math.max(0, 6 * (1 - dIn / 0.1), 6 * (1 - dOut / 0.07));
  const c = s.cam; if (s.shakeY) c.pos = [c.pos[0], c.pos[1] + s.shakeY, c.pos[2]];
  // лёгкое «дыхание» камеры
  const br = [0.012 * Math.sin(t * 0.9), 0.01 * Math.sin(t * 1.3 + 1), 0]; c.pos = c.pos.map((v, i) => v + br[i]);
  let cap = null; for (const cp of CAPS) if (t >= cp.a - 0.05) cap = cp; if (cap && t > cap.b + 0.6) cap = null;
  const screenMode = s.screen || "seats"; const timer = timerAt(t);
  const winVis = !!s.crowdVisWin;
  return { ...s, cam: c, actors: out, blur, cap, screen: { mode: screenMode, count: 101, timer }, term: s.term || "ok", crowdVis: (n) => (CROWD_POS[n][3] === "win" ? winVis || t > A(17) : true) };
}
