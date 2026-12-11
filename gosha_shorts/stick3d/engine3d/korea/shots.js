// КОРЕЯ — раскадровка. Позиции актёров — функции времени (фаза шага считается заранее, без скольжения стоп).
// Никаких случайностей и Date.now: каждый кадр детерминирован. Камера без тряски и «дыхания», склейки без размытия.
import { GAITS, clamp, sm, lerp } from "../rig/motion.js";
import { MAIN } from "./cast.js";
import { STAIR_YS, CALL_BTN, CAR_PANEL, ROOM } from "./world.js";
export const FPS = 30; const K = 0.0023;
const E = (u) => sm(clamp(u)); const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
let LN, WORDS, CAPS, PRE = {};
const A = (i) => LN[i].a, B = (i) => LN[i].b;
const U = (t, i, j = i) => clamp((t - A(i)) / (B(j) - A(i)));
const WT = (i, n) => { const ws = WORDS.filter((w) => w.line === i); return ws[Math.min(n, ws.length - 1)].a; };
// движение по ломаной с разгоном/торможением: pts [[x,z],...], время t0..t1
function walk(t, t0, t1, pts, ease = true) { const u = clamp((t - t0) / (t1 - t0)); const k = ease ? E(u) : u; const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; } let s = k * tot; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const f = seg[i] ? clamp(s / seg[i]) : 1; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } s -= seg[i]; } return pts[pts.length - 1]; }
const ramp = (t, t0, d = 0.35) => E((t - t0) / d); // плавный переход 0→1
const turn = (t, t0, from, to, d = 0.4) => lerp(from, to, ramp(t, t0, d));
export const LOBBY_X = 60;
export const PEDS = [0, 1, 2, 3];

// ---------------- актёры
function actorsAt(t) {
  const o = {}; if (!LN) return o;
  // ===== ГЕРОЙ
  if (t < A(1) - 0.1) { /* hook — героя нет */ }
  else if (t < A(3) - 0.1) { // улица: идёт с чемоданом к дому, на «пишет» достаёт телефон
    const p = walk(t, A(1) - 0.1, A(2) + 0.15, [[-13, 3.2], [-2.6, 3.2]]); o.hero = { x: p[0], z: p[1], gait: "walk", face: 0.75, mood: t < A(2) ? "smile" : "smile", suitcase: true, phone: ramp(t, A(2) + 0.1, 0.4) };
  } else if (t < A(4) - 0.1) { // холл: от середины к кнопке вызова, нажимает, двери открываются, входит
    const tb = WT(3, 4) - 0.35; const p = t < tb ? walk(t, A(3) - 0.1, tb, [[LOBBY_X - 1.8, 1.4], [LOBBY_X + 0.75, -5.42]]) : t < WT(3, 7) ? [LOBBY_X + 0.75, -5.42] : walk(t, WT(3, 7), B(3) + 0.1, [[LOBBY_X + 0.75, -5.42], [LOBBY_X + 0.05, -5.6], [LOBBY_X + 0.05, -6.95]]);
    o.hero = { x: p[0], z: p[1], gait: "walk", face: t < tb ? 0.6 : t < WT(3, 7) ? 0.7 : -0.3, mood: "smile", reach: { hand: "R", target: CALL_BTN, k: ramp(t, tb, 0.3) * (1 - ramp(t, WT(3, 7) - 0.25, 0.25)) } };
  } else if (t < A(7) - 0.1) { // в кабине: ищет 4
    const lookPanel = t > A(4) + 0.3; o.hero = { x: LOBBY_X + 0.05, z: -6.95, face: t < A(6) ? turn(t, A(4) + 0.2, -0.2, 0.8) : turn(t, A(6) - 0.15, 0.8, 0, 0.2), mood: t < A(5) ? "worry" : t < A(6) - 0.1 ? "deadpan" : "shock", sweat: t > A(6) ? 1.3 : 0, reach: lookPanel && t < A(6) - 0.1 ? { hand: "R", target: [CAR_PANEL.x - 0.05, 1.2, CAR_PANEL.z], k: 0.55 * ramp(t, A(4) + 0.35, 0.4) } : null };
  } else if (t < A(8) - 0.1) { // выходит и идёт к двери на лестницу
    const p = walk(t, A(7), B(7) - 0.35, [[LOBBY_X + 0.05, -6.95], [LOBBY_X + 0.05, -5.3], [LOBBY_X + 4.1, -5.25]]); o.hero = { x: p[0], z: p[1], gait: "walk", face: t < A(7) + 0.5 ? 0 : 0.7, mood: "deadpan", reach: { hand: "R", target: [LOBBY_X + 4.4 + 0.34, 0.99, -5.86], k: ramp(t, B(7) - 0.45, 0.3) } };
  } else if (t < A(9) - 0.1) { // лестница: мимо «3», вверх по маршу
    const p = walk(t, A(8) - 0.1, B(8) + 0.05, [[117.0, 0.3], [120.0, 0.3], [125.1, 0.3], [126.6, 0.3]]); o.hero = { x: p[0], y: STAIR_YS(p[0]), z: p[1], gait: "run", face: 0.8, mood: t < WT(8, 3) ? "deadpan" : "strain" };
  } else if (t < A(14) - 0.1) { // коридор
    const t9 = A(9) - 0.1; let p = walk(t, t9, B(9) - 0.1, [[126.6, 0.3], [128.1, -0.6], [128.1, -4.4]]);
    let face = t < A(10) ? -0.2 : t < A(11) ? Math.sin((t - A(10)) * 3.2) * 0.8 : t < A(12) ? turn(t, A(11) + 0.1, 0.3, -0.85) : t < A(13) ? turn(t, A(12), -0.85, 0, 0.3) : 0;
    o.hero = { x: p[0], y: 3, z: p[1], gait: "walk", face, mood: t < A(10) ? "smile" : t < A(11) ? "happy" : t < A(12) ? "shock" : t < A(13) ? "worry" : "angry", sweat: t > A(12) && t < A(13) ? 1.2 : 0, scratch: ramp(t, A(12) + 0.1, 0.25) * (1 - ramp(t, B(12) - 0.2, 0.3)), shrug: ramp(t, A(13) - 0.05, 0.3) };
  } else if (t < A(16) - 0.1) { // холл: подходит к охраннику
    const p = walk(t, A(14) - 0.1, WT(14, 3) + 0.3, [[LOBBY_X + 2.2, -3.4], [LOBBY_X + 0.6, -1.6], [LOBBY_X - 1.5, -0.65]]); o.hero = { x: p[0], z: p[1], gait: "walk", face: t < WT(14, 3) ? -0.6 : -0.75, mood: t < WT(14, 8) ? "worry" : t < A(15) ? "shock" : "deadpan" };
  } else if (t < A(17) - 0.1) { // улица: выходит из дома, смотрит на дома напротив
    const p = walk(t, A(16) - 0.1, B(16), [[0, 0.8], [0.4, 3.6]]); o.hero = { x: p[0], z: p[1], gait: "walk", face: turn(t, A(16) + 1.2, 0, 0.4), mood: "worry" };
  } else if (t < A(18) - 0.1) { /* монтаж отель/больница — герой не нужен */ }
  else if (t < A(22) - 0.1) { // класс
    o.hero = { x: ROOM.x + 3.6, z: -0.5, face: t < A(19) ? -0.6 : t < A(20) ? -0.85 : t < A(21) ? turn(t, A(20) + 0.2, -0.85, -0.3) : -0.6, mood: t < A(19) ? "shock" : t < A(20) ? "deadpan" : t < A(21) ? "shock" : "worry", sweat: t > A(20) && t < A(21) ? 1.3 : 0 };
  } else if (t < A(23) - 0.1) { // жуткая дверь «4»: пятится
    const p = walk(t, A(22) + 0.4, B(22) + 0.1, [[128.4, -13.6], [128.4, -11.2]]); o.hero = { x: p[0], y: 3, z: p[1], gait: "walk", face: -0.85, mood: "shock", sweat: 1.4 };
  } else if (t < A(24) - 0.1) { /* макро панели */ }
  else if (t < A(25) - 0.1) { // друг открывает дверь
    o.hero = { x: 127.75, y: 3, z: -8.0, face: 0.7, mood: t < A(24) + 0.6 ? "smile" : "happy" };
  }
  // ===== ДРУГ
  if (t >= A(24) - 0.1 && t < A(25) - 0.1) o.friend = { x: 129.1, y: 3, z: -8.95, face: -0.6, mood: "happy", wave: t > A(24) + 0.5 };
  // ===== ОХРАННИК (сидит за стойкой)
  if (t >= A(14) - 0.1 && t < A(16) - 0.1) { const tt = WT(14, 3) - 0.2; o.guard = { x: LOBBY_X - 3.7, z: -2.45, sit: true, face: t < tt ? -0.85 : turn(t, tt, -0.85, 0.8, 0.45), mood: t < tt ? "deadpan" : t < A(15) ? "smile" : t < WT(15, 3) ? "smile" : "happy", point: ramp(t, WT(14, 8) - 0.4, 0.3) * (1 - ramp(t, B(14) + 0.15, 0.3)), tea: t > A(15) - 0.1 }; }
  // ===== УЧИТЕЛЬНИЦА
  if (t >= A(18) - 0.1 && t < A(22) - 0.1) o.teacher = { x: ROOM.x - 2.05, z: -4.25, face: t < A(19) ? 0.4 : t < A(21) ? 0.75 : Math.sin((t - A(21)) * 5.5) * 0.7 * (1 - ramp(t, B(21) - 0.4, 0.4)), mood: t < A(19) ? "smile" : t < A(20) ? "smile" : t < A(21) ? "deadpan" : "worry", pointer: t > A(18) - 0.1, pointAt: t < A(20) ? "sa" : t < A(21) ? "death" : "four" };
  // ===== МЕДСЕСТРА + БАБУШКА (кресло-каталка у больницы)
  if (t >= WT(17, 6) - 0.4 && t < A(18) - 0.1) { const x = lerp(7.6, 10.4, clamp((t - WT(17, 6) + 0.4) / 3.0)); o.chairX = x; o.granny = { x: x + 0.05, z: 15.9, sit: true, face: 0.6, mood: "smile", inChair: true }; o.nurse = { x: x - 0.58, z: 15.9, gait: "walk", face: 0.6, mood: "smile", push: true }; }
  // ===== ПРОХОЖИЕ (улица)
  for (const i of PEDS) { const dir = i % 2 ? 1 : -1, z = i < 2 ? 15.6 : 16.6, v = 1.25 + i * 0.12; const x = dir * (-26 + ((t * v + i * 9) % 52)); o["ped" + i] = { x, z, gait: "walk", face: dir * 0.75, mood: ["smile", "deadpan", "smile", "deadpan"][i], ped: true }; }
  return o;
}

// ---------------- камера
const cam = (pos, look, fov = 45, extra = {}) => ({ pos, look, fov, roll: 0, ...extra });
const mv = (u, a, b) => cam(L3(a.pos, b.pos, E(u)), L3(a.look, b.look, E(u)), lerp(a.fov, b.fov, E(u)));
// кривая Безье по 3 точкам для «пролётов»
const bz = (u, p0, p1, p2) => p0.map((v, i) => (1 - u) * (1 - u) * v + 2 * (1 - u) * u * p1[i] + u * u * p2[i]);
function shotOf(t) {
  const h = actorsAt(t).hero;
  const S = [
    [0, (t) => { const u = E(clamp((t - 0.0) / (B(0) - 0.0))); return { loc: "ext", plateFlip: ramp(t, WT(0, 6) - 0.05, 0.5), cam: cam(bz(u, [1.2, 1.7, 13.5], [2.0, 5.5, 10.5], [3.6, 10.3, 4.8]), bz(u, [2.5, 6.0, 0], [5.2, 9.0, 0], [6.25, 10.6, 0.2]), lerp(52, 36, u)) }; }],
    [A(1) - 0.1, (t) => ({ loc: "ext", plateFlip: 1, cam: cam([h.x + 1.6, 1.6, 7.6], [h.x + 0.1, 1.15, 2.8], 46) })],
    [A(2) - 0.05, (t) => ({ loc: "ext", plateFlip: 1, phoneCam: t > WT(2, 2) - 0.1 ? ramp(t, WT(2, 2) - 0.1, 0.01) : 0, cam: mv(U(t, 2), cam([h.x + 1.1, 1.6, 6.0], [h.x + 0.3, 0.95, 3.2], 48), cam([h.x + 0.95, 1.55, 5.6], [h.x + 0.35, 1.0, 3.2], 42)) })],
    [A(3) - 0.1, (t) => ({ loc: "lobby", cam: mv(U(t, 3), cam([LOBBY_X + 3.3, 1.65, 1.8], [LOBBY_X + 0.2, 1.05, -3.0], 50), cam([LOBBY_X + 2.4, 1.6, -1.6], [LOBBY_X + 0.3, 1.1, -5.4], 46)), liftOpen: ramp(t, WT(3, 5) + 0.25, 0.7) })],
    [A(4) - 0.1, (t) => ({ loc: "lobby", liftOpen: 1, cam: mv(U(t, 4), cam([LOBBY_X - 0.25, 1.55, -4.4], [LOBBY_X + 0.15, 1.3, -7.0], 46), cam([LOBBY_X - 0.15, 1.5, -4.8], [LOBBY_X + 0.2, 1.3, -7.0], 40)) })],
    [A(5) - 0.15, (t) => ({ loc: "lobby", liftOpen: 1, hideHero: true, macro: "count", cam: mv(U(t, 5), cam([LOBBY_X + 0.04, 1.3, -6.6], [CAR_PANEL.x, 1.24, CAR_PANEL.z], 44), cam([LOBBY_X + 0.1, 1.3, -6.64], [CAR_PANEL.x, 1.24, CAR_PANEL.z], 42)) })],
    [A(6) - 0.12, (t) => ({ loc: "lobby", liftOpen: 1, cam: mv(clamp((t - A(6) + 0.12) / 0.6), cam([LOBBY_X + 0.05, 1.45, -4.4], [LOBBY_X + 0.05, 1.05, -7.0], 46), cam([LOBBY_X + 0.05, 1.45, -4.8], [LOBBY_X + 0.05, 1.08, -7.0], 40)) })],
    [A(7) - 0.1, (t) => ({ loc: "lobby", liftOpen: 1 - ramp(t, B(7) - 0.6, 0.6), cam: cam([LOBBY_X + 1.4 + 0.5 * U(t, 7), 1.7, 0.8], [lerp(LOBBY_X + 0.3, LOBBY_X + 3.2, E(U(t, 7))), 1.0, -5.4], 50) })],
    [A(8) - 0.1, (t) => ({ loc: "stair", cam: cam([h.x + 0.8, (h.y || 0) + 1.7, 5.6], [h.x - 0.1, (h.y || 0) + 1.05, -0.5], 50) })],
    [A(9) - 0.1, (t) => { const u = E(U(t, 9)); return { loc: "stair", cam: cam(L3([127.0, 4.45, 1.6], [128.1, 4.35, -1.2], u), L3([128.1, 3.85, -8], [128.1, 3.95, -12], u), lerp(56, 60, u)) }; }],
    [A(10) - 0.1, (t) => ({ loc: "stair", cam: mv(U(t, 10), cam([128.3, 4.6, -8.2], [128.1, 3.95, -4.4], 48), cam([128.3, 4.55, -7.6], [128.1, 3.98, -4.4], 44)) })],
    [A(11) - 0.1, (t) => { const u = U(t, 11); return { loc: "stair", fGlow: ramp(t, WT(11, 4) - 0.1, 0.3), cam: u < 0.45 ? cam([129.25, 4.6, -7.6], [127.2, 4.45, -3.0], 54) : mv((u - 0.45) / 0.55, cam([129.25, 4.6, -7.6], [127.2, 4.45, -3.0], 54), cam([128.6, 4.75, -4.6], [126.6, 4.75, -3.0], 40)) }; }],
    [A(12) - 0.1, (t) => ({ loc: "stair", qmarks: true, cam: mv(U(t, 12), cam([128.2, 4.5, -7.0], [128.1, 4.0, -4.4], 44), cam([128.15, 4.5, -6.5], [128.1, 4.05, -4.4], 38)) })],
    [A(13) - 0.1, (t) => ({ loc: "stair", cam: mv(U(t, 13), cam([128.15, 4.5, -6.5], [128.1, 4.05, -4.4], 38), cam([128.6, 5.2, -11.5], [128.1, 3.85, -4.4], 52)) })],
    [A(14) - 0.1, (t) => ({ loc: "lobby", cam: t < WT(14, 3) ? mv((t - A(14) + 0.1) / (WT(14, 3) - A(14)), cam([LOBBY_X + 1.4, 1.75, 3.0], [LOBBY_X + 1.6, 1.0, -3.0], 52), cam([LOBBY_X - 0.2, 1.7, 3.1], [LOBBY_X - 2.7, 0.95, -1.7], 52)) : mv((t - WT(14, 3)) / (B(14) - WT(14, 3)), cam([LOBBY_X - 0.2, 1.7, 3.1], [LOBBY_X - 2.7, 0.95, -1.7], 52), cam([LOBBY_X - 0.5, 1.65, 2.6], [LOBBY_X - 2.75, 1.0, -1.7], 48)) })],
    [A(15) - 0.1, (t) => ({ loc: "lobby", cam: mv(U(t, 15), cam([LOBBY_X - 3.0, 1.6, 0.9], [LOBBY_X - 3.6, 1.15, -2.6], 44), cam([LOBBY_X - 3.1, 1.6, 0.5], [LOBBY_X - 3.65, 1.2, -2.6], 38)) })],
    [A(16) - 0.1, (t) => { const u = E(U(t, 16)); return { loc: "ext", plateFlip: 1, cam: cam(bz(u, [-1.2, 1.6, 7.0], [-0.5, 4.0, 6.0], [0.5, 9.5, 3.4]), bz(u, [0.2, 1.4, 2.0], [0, 4.5, 14], [0, 8.5, 22]), lerp(48, 58, u)) }; }],
    [A(17) - 0.1, (t) => { const tw = WT(17, 6) - 0.4; if (t < tw) { const u = clamp((t - A(17) + 0.1) / (tw - A(17) + 0.1)); return { loc: "ext", plateFlip: 1, cam: cam([-12.6, lerp(3.0, 13.0, E(u)), 9.6], [-15.8, lerp(4.6, 17.0, E(u)), 17.8], 46) }; } const u = clamp((t - tw) / (B(17) + 0.25 - tw)); const cx = actorsAt(Math.min(t, tw + 1.6)).chairX ?? 8; const c1 = cam([cx - 1.9, 1.45, 12.2], [cx - 0.35, 0.9, 15.9], 46); return { loc: "ext", plateFlip: 1, cam: u < 0.5 ? c1 : mv((u - 0.5) / 0.5, c1, cam([11.0, 5.5, 9.0], [15.6, 10.6, 17.6], 46)) }; }],
    [A(18) - 0.1, (t) => { const u = E(U(t, 18)), a = lerp(-0.5, 0.35, u); return { loc: "room", spin4: true, board: "blank", cam: cam([ROOM.x + 3.0 + Math.sin(a) * 3.6, 1.6, -1.1 + Math.cos(a) * 3.6], [ROOM.x + 3.15, 1.0, -1.1], 52) }; }],
    [A(19) - 0.1, (t) => ({ loc: "room", board: "sa", cam: mv(U(t, 19), cam([ROOM.x - 0.9, 1.7, 1.2], [ROOM.x - 1.2, 1.45, -4.4], 50), cam([ROOM.x - 1.0, 1.7, 0.4], [ROOM.x - 1.2, 1.5, -4.4], 46)) })],
    [A(20) - 0.1, (t) => ({ loc: "room", board: "death", tomb: ramp(t, WT(20, 6) - 0.5, 0.7), spooky: ramp(t, WT(20, 6) - 0.4, 0.5), cam: t < WT(20, 6) - 0.6 ? mv(U(t, 20) * 2, cam([ROOM.x - 1.0, 1.8, 1.8], [ROOM.x - 1.0, 1.45, -4.2], 52), cam([ROOM.x - 0.9, 1.8, 1.4], [ROOM.x - 0.9, 1.45, -4.2], 50)) : mv((t - WT(20, 6) + 0.6) / 0.9, cam([ROOM.x - 0.9, 1.8, 1.4], [ROOM.x - 0.9, 1.45, -4.2], 50), cam([ROOM.x + 1.4, 1.65, 1.9], [ROOM.x + 2.1, 1.1, -3.3], 50)) })],
    [A(21) - 0.1, (t) => ({ loc: "room", board: "four", tomb: 1, spooky: 1 - ramp(t, A(21), 0.6) * 0.6, ban: ramp(t, WT(21, 4) - 0.2, 0.35), spin4: true, cam: mv(U(t, 21), cam([ROOM.x + 2.0, 1.6, 2.6], [ROOM.x + 2.3, 1.15, -1.8], 50), cam([ROOM.x + 2.3, 1.55, 1.4], [ROOM.x + 2.35, 1.15, -1.7], 44)) })],
    [A(22) - 0.1, (t) => ({ loc: "stair", door4: 1, flicker: true, cam: mv(U(t, 22), cam([128.9, 4.6, -7.6], [127.7, 3.95, -14.8], 52), cam([128.9, 4.55, -8.2], [127.9, 3.9, -14.2], 48)) })],
    [A(23) - 0.1, (t) => ({ loc: "lobby", liftOpen: 1, hideHero: true, macro: "pressF", cam: mv(U(t, 23), cam([LOBBY_X + 0.06, 1.36, -6.56], [CAR_PANEL.x, 1.3, CAR_PANEL.z - 0.1], 46), cam([LOBBY_X + 0.16, 1.36, -6.62], [CAR_PANEL.x, 1.32, CAR_PANEL.z - 0.11], 42)) })],
    [A(24) - 0.1, (t) => ({ loc: "stair", friendDoor: ramp(t, A(24) - 0.1, 0.5), cam: mv(U(t, 24), cam([127.3, 4.6, -4.9], [128.5, 3.95, -8.6], 50), cam([127.35, 4.55, -5.5], [128.5, 4.0, -8.6], 46)) })],
    [A(25) - 0.1, (t) => { const u = E(clamp((t - A(25) + 0.1) / (B(25) - A(25) + 1.5))); return { loc: "ext", plateFlip: 1, plateGlow: 0.5 * (1 - u), dusk: u, cam: cam(bz(u, [4.6, 10.5, 4.6], [3.6, 10.0, 10.0], [-2.0, 8.5, 24.0]), bz(u, [6.25, 10.65, 0.2], [4.5, 9.5, 0], [1.5, 7.0, 0]), lerp(38, 52, u)) }; }],
  ];
  const SUBJ = [[], ["hero"], ["hero"], ["hero"], ["hero"], [], ["hero"], ["hero"], ["hero"], ["hero"], ["hero"], ["hero"], ["hero"], ["hero"], ["hero", "guard"], ["guard"], [], ["nurse", "granny"], ["hero"], ["teacher"], ["teacher"], [], ["hero"], [], ["hero", "friend"], []];
  let i = 0; for (let k = 0; k < S.length; k++) if (t >= S[k][0]) i = k; const s = S[i][1](t); s.subj = SUBJ[i]; return { i, st: S[i][0], s };
}

// ---------------- позы-действия (в единицах W, y вниз от плеча)
const arm = (e, h, front = true, hr = 1.5) => ({ e, h, front, hr });
export const ACTS = {
  scratch: (p, t) => ({ ...p, arms: { ...p.arms, R: arm([0.36, -0.12], [0.12 + 0.03 * Math.sin(t * 22), -0.6], true) }, tilt: -0.08 }),
  shrug: (p) => ({ ...p, arms: { L: arm([-0.36, 0.22], [-0.56, -0.02]), R: arm([0.36, 0.22], [0.56, -0.02]) }, tilt: 0.06 }),
  wave: (p, t) => ({ ...p, arms: { ...p.arms, R: arm([0.36, -0.02], [0.36 + 0.12 * Math.sin(t * 11), -0.5], true) } }),
};

export function initShots(data) {
  LN = data.lines; WORDS = data.words; const end = LN[LN.length - 1].b + 1.6; const NF = Math.ceil(end * FPS);
  // субтитры по 2 слова; «эф» → F, «фо» → FOUR
  CAPS = []; let cur = []; const YW = /^(четв|эф|f$|са$|смерт|сеул|четыре|лифт|нет|four)/i;
  const fix = (w) => w.replace(/[.,!?;:]/g, "").replace(/^эф$/i, "F").replace(/«фо»/i, "«FOUR»").replace(/^«са»$/i, "«СА»");
  const flush = () => { if (!cur.length) return; const text = cur.map((w) => fix(w.w)).join(" "); CAPS.push({ text, a: cur[0].a, b: cur[cur.length - 1].b, y: cur.some((w) => YW.test(fix(w.w).replace(/[«»]/g, ""))) }); cur = []; };
  WORDS.forEach((w, i) => { cur.push(w); const len = cur.reduce((s, x) => s + x.w.length, 0); const nx = WORDS[i + 1]; if (/[.,!?;:]$/.test(w.w) || cur.length >= 3 || (cur.length === 2 && len > 9) || !nx || nx.line !== w.line) flush(); }); flush();
  // фаза шага (по скорости в единицах W/с)
  PRE = {}; const names = [...Object.keys(MAIN), ...PEDS.map((i) => "ped" + i)];
  for (const k of names) { const arr = []; let u = 0; const wm = (MAIN[k]?.headW ?? 230) * K; for (let f = 0; f <= NF; f++) { const t = f / FPS; const a = actorsAt(t)[k]; if (!a) { arr.push(null); continue; } const p0 = actorsAt(t - 0.033)[k], p1 = actorsAt(t + 0.033)[k]; let vx = 0, vz = 0, vy = 0; if (p0 && p1) { vx = (p1.x - p0.x) / 0.066; vz = (p1.z - p0.z) / 0.066; vy = ((p1.y || 0) - (p0.y || 0)) / 0.066; } const vW = Math.hypot(vx, vz) / wm; const g = GAITS[a.gait || "walk"]; if (a.gait && vW > 0.25) { const S = g.S0 * Math.max(0.3, Math.min(1, vW / g.v0)); u = (u + (vW * g.c) / (2 * S) / FPS) % 1; } arr.push({ vx, vz, vy, vW, gu: u }); } PRE[k] = arr; }
  return { NF };
}

export function frameState(f) {
  const t = f / FPS; const sh = shotOf(t); const s = sh.s; const acts = actorsAt(t); const out = {};
  for (const [k, a] of Object.entries(acts)) { if (k === "chairX") continue; const pr = PRE[k]?.[f] || { vx: 0, vz: 0, vW: 0, gu: 0 }; out[k] = { ...a, vx: pr.vx, vz: pr.vz, vW: pr.vW, gu: pr.gu }; }
  if (s.hideHero) delete out.hero;
  let cap = null; for (const cp of CAPS) if (t >= cp.a - 0.05) cap = cp; if (cap && t > cap.b + 0.6) cap = null;
  // макро панели: какие кнопки горят, где палец
  let macro = null; if (s.macro === "count") { const ks = ["1", "2", "3", "F", "5"]; const lit = {}; let tip = null; for (let n = 0; n < 5; n++) { const tw = WT(5, n); if (t >= tw - 0.05) lit[ks[n]] = 1; if (t >= tw - 0.35) tip = ks[n]; } const n0 = ks.indexOf(tip ?? "1"); const tw = WT(5, Math.max(0, n0)); const prev = ks[Math.max(0, n0 - 1)]; const k2 = E((t - (tw - 0.35)) / 0.3); macro = { lit, from: prev, to: tip ?? "1", k: tip ? k2 : 0, press: 0, hunt: t > WT(5, 4) + 0.3 ? Math.sin((t - WT(5, 4) - 0.3) * 4.5) : null }; }
  if (s.macro === "pressF") { const tp = WT(23, 5) - 0.1; macro = { lit: t > tp + 0.12 ? { F: 1 } : {}, from: "3", to: "F", k: E((t - A(23) - 0.2) / 0.6), press: E((t - tp) / 0.12) * (1 - E((t - tp - 0.5) / 0.2)), label: ramp(t, WT(23, 7) - 0.2, 0.4) }; }
  return { ...s, t, cam: s.cam, actors: out, chairX: acts.chairX, cap, macro, lines: LN };
}
