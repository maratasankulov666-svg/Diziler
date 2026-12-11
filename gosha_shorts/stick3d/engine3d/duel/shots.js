// ДУЭЛЬ — раскадровка и игра актёров. Всё — функции времени, привязанные к словам озвучки (WT).
// Правила эп. 2: никакой случайности при отрисовке (всё детерминировано от t), никакого «дыхания» камеры и размытия на склейках,
// рука реально на предмете (кобура, телефон, кружки), реакции с задержкой по словам.
import { GAITS, clamp, sm, lerp } from "../rig/motion.js";
import { MAIN } from "./cast.js";
import { TABLE } from "./world.js";
export const FPS = 30; const K = 0.0023;
const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const E = (u) => sm(clamp(u));
const T = TABLE;
let LN, WORDS, CAPS, PRE = {};
const A = (i) => LN[i].a, B = (i) => LN[i].b;
const WT = (i, n) => { const ws = WORDS.filter((w) => w.line === i); return ws[Math.min(n, ws.length - 1)].a; };
// ключевые моменты
export const EV = {};
function initEvents() {
  EV.grab = WT(4, 2) + 0.02;           // ты хватаешься за кобуру
  EV.billDraw = A(5) - 0.32;           // Билл выхватывает (раньше, чем ты вытащил)
  EV.shot1 = A(5) - 0.22;              // выстрел
  EV.heroFall = EV.shot1 + 0.06;
  EV.holster = A(6) + 0.1;             // Билл убирает револьвер
  EV.yawn = WT(6, 5);
  EV.duskDraw = WT(8, 9) - 0.1; EV.duskShots = [WT(8, 9), WT(8, 11), WT(8, 13)];
  EV.eyesDown = WT(9, 5) + 0.1;
  EV.slide0 = WT(10, 6); EV.drop = A(11) - 0.05; EV.catch = WT(11, 1) + 0.06; EV.realize = WT(11, 7);
  EV.lift = A(12) + 0.1; EV.happy = WT(12, 6);
  EV.twitch = WT(15, 9); EV.finalDraw = WT(15, 13) + 0.24; EV.finalShot = WT(15, 14) + 0.0; EV.smoke = B(15) + 0.25;
}
export function initShots(data) {
  LN = data.lines; WORDS = data.words; initEvents(); const end = LN[LN.length - 1].b + 1.6; const NF = Math.ceil(end * FPS);
  // субтитры: по 2 слова (3, если коротко), разрыв на знаках препинания
  CAPS = []; let cur = []; const YW = /^(перв|правил|билл|сонн|пыл|кобур|руку|рук|телефон|сам|решен|решать|ничего|стреля|никогда|быстр|пива|штат)/i;
  const flush = () => { if (!cur.length) return; const text = cur.map((w) => w.w.replace(/[.,!?;:«»]/g, "")).join(" "); CAPS.push({ text, a: cur[0].a, b: cur[cur.length - 1].b, y: cur.some((w) => YW.test(w.w.replace(/[«»]/g, ""))) }); cur = []; };
  WORDS.forEach((w, i) => { cur.push(w); const len = cur.reduce((s, x) => s + x.w.length, 0); const nx = WORDS[i + 1]; if (/[.,!?;:»]$/.test(w.w) || cur.length >= 3 || (cur.length === 2 && len > 9) || !nx || nx.line !== w.line) flush(); }); flush();
  // фаза шага по скорости (без скольжения стоп)
  PRE = {}; for (const k of Object.keys(MAIN)) { const arr = []; let u = 0; const wm = MAIN[k].headW * K; for (let f = 0; f <= NF; f++) { const t = f / FPS; const a = actorsAt(t)[k]; if (!a) { arr.push(null); continue; } const p0 = actorsAt(t - 0.033)[k], p1 = actorsAt(t + 0.033)[k]; let vx = 0, vz = 0; if (p0 && p1) { vx = (p1.x - p0.x) / 0.066; vz = (p1.z - p0.z) / 0.066; } const vW = Math.hypot(vx, vz) / wm; const g = GAITS[a.gait || "walk"]; if (a.gait && vW > 0.25) { const S = g.S0 * Math.max(0.3, Math.min(1, vW / g.v0)); u = (u + (vW * g.c) / (2 * S) / FPS) % 1; } arr.push({ vx, vz, vW, gu: u }); } PRE[k] = arr; }
  return { NF };
}

// ---------------- геометрия руки: цель в координатах SVG персонажа -> {e,h} в долях W от плеча
export function reach(P, side, tx, ty, out = 0.12, front = true) {
  const W = P.headW, torsoTop = -(0.06 * W + P.leg + P.torsoH), sy = torsoTop + 0.2 * P.torsoH, sxp = side * P.torsoProfile[1] * W / 2 * 0.92;
  const hx = (tx - sxp) / W, hy = (ty - sy) / W;
  return { e: [hx / 2 + side * out * 0.6, hy / 2 + out * 0.15], h: [hx, hy], front, hr: 1.5 };
}
// хват за рукоять в кобуре (side: +1 — справа, −1 — слева)
export function gripPt(P, side) { const W = P.headW, tb = -(0.06 * W + P.leg), hy = tb - 0.04 * P.torsoH; return [side * 0.37 * W, hy - 0.07 * W]; }
const lerpArm = (a, b, u) => ({ e: L3(a.e, b.e, u), h: L3(a.h, b.h, u), front: b.front ?? a.front, hr: 1.5 });
const REST = (s) => ({ e: [s * 0.14, 0.42], h: [s * 0.1, 0.8], hr: 1.5 });
// дрожь пальцев/руки — гладкая, от времени (не шум)
const twitch = (t, a) => a * (Math.sin(t * 31) * 0.6 + Math.sin(t * 47 + 1) * 0.4);
// моргание: детерминированно, у каждого своё смещение
const blinkAt = (t, k) => { const per = 3.1 + k * 0.37, ph = (t + k * 1.3) % per; return ph < 0.11; };

// ---------------- актёры как функции времени
const HERO_A = [-4.5, 0], BILL_A = [4.5, 0], HERO_B = [-1.5, 0], BILL_B = [1.5, 0];
function actorsAt(t) {
  const o = {}; if (!LN) return o;
  const day1 = t < A(7), race = t >= A(7) && t < A(8), dusk = t >= A(8) && t < A(9), duelB = t >= A(9) && t < A(10), saloon = t >= A(10) && t < A(13), duelC = t >= A(13);
  // ---- ГЕРОЙ
  if (day1 || race) { const fallen = t >= EV.heroFall; o.hero = { x: HERO_A[0], z: HERO_A[1], fd: 1, mood: t < A(2) ? "deadpan" : t < EV.grab - 0.05 ? "worry" : "strain", sweat: t > A(2) ? (t > EV.grab ? 1.2 : 0.6) : 0, act: "grabA" };
    if (fallen) { const u = clamp((t - EV.heroFall) / 0.5); o.hero.fall = E(u * u * 1.0) ; o.hero.fallT = t - EV.heroFall; o.hero.mood = u < 0.3 ? "shock" : "ko"; o.hero.sweat = 0; } }
  if (duelB) o.hero = { x: HERO_B[0], z: HERO_B[1], fd: 1, mood: "worry", sweat: 0.8, act: "hover" };
  if (saloon) o.hero = { x: T.x + 1.05, z: T.z + 0.4, fd: -1, mood: t < EV.realize ? "deadpan" : t < EV.happy ? "shock" : "happy", look: t < EV.realize ? -0.7 : -1, act: "phone" };
  if (duelC) { o.hero = { x: HERO_A[0], z: HERO_A[1], fd: 1, mood: t < A(14) ? "worry" : t < A(15) ? "strain" : "worry", sweat: 1.1, act: "decide", look: t < A(14) ? (Math.floor((t - A(13)) / 0.55) % 2 ? 1 : -1) : 0 };
    if (t >= EV.finalShot + 0.06) { const u = clamp((t - EV.finalShot - 0.06) / 0.5); o.hero.fall = E(u * u); o.hero.fallT = t - EV.finalShot - 0.06; o.hero.mood = u < 0.3 ? "shock" : "ko"; o.hero.sweat = 0; } }
  // ---- БИЛЛ
  if (day1) o.bill = { x: BILL_A[0], z: BILL_A[1], fd: -1, mood: t < WT(0, 12) ? "sleepy" : t < A(1) ? "sleepySmirk" : t < A(3) ? "sleepy" : t < A(4) ? "sleepySmirk" : t < EV.billDraw ? "handLook" : t < A(6) ? "sleepy" : t < EV.yawn ? "sleepy" : t < EV.yawn + 1.0 ? "laugh" : "sleepy", act: "billA" };
  if (race) { const u = clamp((t - A(7) + 0.2) / (B(7) - A(7) + 1.0)); o.bill = { x: lerp(6.6, 8.6, u), z: -3.2, gait: "walk", mood: "sleepy", act: "walk" }; o.barman = { x: lerp(3.0, 11.2, E(u * 1.05)), z: -2.6, gait: "walk", mood: "smile", act: "mugs" }; }
  if (dusk) { o.bill = { x: BILL_A[0], z: BILL_A[1], fd: -1, mood: t < EV.duskDraw ? "sleepy" : "handLook", act: "billDusk" };
    const ins = [["gunA", -1.5, 0.0], ["gunB", 0.0, 0.35], ["gunC", 1.5, 0.7]]; ins.forEach(([k, z, d], i) => { const u = clamp((t - A(8) + 0.3 - d) / 2.3); const x = lerp(-13 - i * 0.6, -4.6 - i * 0.5, E(u)); o[k] = { x, z, gait: "walk", fd: 1, mood: "angry", act: "chal", i };
      const sh = EV.duskShots[i]; if (t > sh - 0.18) o[k].reachG = clamp((t - sh + 0.18) / 0.12); if (t >= sh + 0.05) { const v = clamp((t - sh - 0.05) / 0.5); o[k].fall = E(v * v); o[k].fallT = t - sh - 0.05; o[k].mood = v < 0.3 ? "shock" : "ko"; } }); }
  if (duelB) o.bill = { x: BILL_B[0], z: BILL_B[1], fd: -1, mood: t < EV.eyesDown ? "sleepy" : "handLook", act: "idle" };
  if (saloon) {}
  if (duelC) o.bill = { x: BILL_A[0], z: BILL_A[1], fd: -1, mood: t < EV.finalShot ? "handLook" : t < EV.smoke ? "sleepy" : "sleepySmirk", act: "billC" };
  // моргание
  for (const [k, a] of Object.entries(o)) if (a.blink === undefined && !["ko", "laugh", "happy"].includes(a.mood)) a.blink = blinkAt(t, k.length + (k.charCodeAt(0) % 5));
  return o;
}

// ---------------- позы (p — базовая поза: idle или шаг)
function poseFor(k, a, t, p) {
  const P = MAIN[k]; const out = { ...p };
  const gun = {}; // {side, ang, out, flash, smoke}
  if (k === "hero") {
    if (a.act === "grabA" || a.act === "decide") { // рука к кобуре (справа)
      const g = gripPt(P, 1); const hover = reach(P, 1, g[0] + 0.03 * P.headW, g[1] - 0.16 * P.headW); const grip = reach(P, 1, g[0], g[1]);
      let arm = { ...REST(1), front: true };
      if (a.act === "grabA") { const u = clamp((t - EV.grab) / 0.13); arm = lerpArm(arm, grip, E(u)); if (t > EV.grab + 0.13 && t < EV.heroFall) { const pull = 0.04 * P.headW * clamp((t - EV.grab - 0.13) / 2.5); const pr = reach(P, 1, g[0], g[1] - pull); arm = pr; } }
      else { // фаза «решения»: рука зависла над кобурой, дрожит; в замедлении медленно опускается; на «дрогнет» — дёргается
        const h0 = lerpArm(REST(1), hover, E((t - A(13)) / 0.5));
        if (t < A(14)) arm = h0; else if (t < A(15)) { const u = clamp((t - A(14)) / (B(14) - A(14) + 0.2)); arm = lerpArm(hover, reach(P, 1, g[0] + 0.01 * P.headW, g[1] - 0.06 * P.headW), E(u) * 0.8); }
        else { arm = hover; if (t > EV.twitch && t < EV.twitch + 0.4) { const tw = reach(P, 1, g[0] + 0.03 * P.headW + twitch(t, 0.025 * P.headW), g[1] - 0.13 * P.headW + Math.abs(twitch(t * 1.3, 0.02 * P.headW))); arm = tw; }
          if (t > EV.finalDraw - 0.15) arm = lerpArm(hover, grip, E((t - EV.finalDraw + 0.15) / 0.12)); }
        if (t < A(14)) arm = { ...arm, h: [arm.h[0] + twitch(t, 0.006), arm.h[1]] }; }
      out.arms = { ...p.arms, R: arm };
      if (a.act === "grabA" && t > EV.grab && t < EV.heroFall) out.lean = 0.05;
    }
    if (a.act === "hover") { const g = gripPt(P, 1); const hv = reach(P, 1, g[0] + 0.03 * P.headW + twitch(t, 0.012 * P.headW), g[1] - 0.15 * P.headW); out.arms = { ...p.arms, R: lerpArm(REST(1), hv, E((t - A(9)) / 0.4)) }; }
    if (a.act === "phone") { // ловит телефон левой рукой у края стола
      const catchArm = { e: [-0.34, 0.5], h: [-0.36, 0.98], front: true, hr: 1.5 }; const chest = { e: [-0.3, 0.45], h: [-0.12, 0.34], front: true, hr: 1.5 };
      let arm = { ...REST(-1), front: true }; let lean = 0;
      if (t >= EV.catch - 0.12) { const u = clamp((t - EV.catch + 0.12) / 0.12); arm = lerpArm(arm, catchArm, E(u)); lean = -0.1 * E(u); }
      if (t >= EV.lift) { const u = clamp((t - EV.lift) / 0.6); arm = lerpArm(catchArm, chest, E(u)); lean = -0.1 * (1 - E(u)); }
      out.arms = { ...p.arms, L: arm }; out.lean = lean; out.catchArm = catchArm;
    }
  }
  if (k === "bill") {
    const g = gripPt(P, -1); const grip = reach(P, -1, g[0], g[1]); const aim = { e: [-0.34, 0.1], h: [-0.66, 0.06], front: true, hr: 1.5 };
    const draw = (td, tShots) => { let arm = REST(-1); let gn = null;
      if (t >= td) { const u1 = clamp((t - td) / 0.05), u2 = clamp((t - td - 0.05) / 0.07); arm = u2 > 0 ? lerpArm(grip, aim, E(u2)) : lerpArm(REST(-1), grip, E(u1)); if (u2 > 0) gn = { side: -1, ang: 70 * (1 - E(u2)) }; }
      if (gn) for (const ts of tShots) { const d = t - ts; if (d >= 0 && d < 0.35) { const r = Math.exp(-d * 12); gn.ang -= 28 * r; arm = { ...arm, h: [arm.h[0], arm.h[1] - 0.08 * r] }; if (d < 0.07) gn.flash = 1 - d / 0.07; } if (d >= 0) gn.smoke = d; }
      return { arm, gn }; };
    if (a.act === "billA") {
      let arm = REST(-1), gn = null;
      if (t > A(3) - 0.1 && t < A(4)) { const u = clamp((t - A(3) + 0.1) / 0.3) - clamp((t - B(3) - 0.05) / 0.3); arm = lerpArm(REST(-1), { e: [-0.32, 0.36], h: [-0.6, 0.42], front: true }, E(u)); out.tilt = -0.06 * E(u); }
      if (t >= EV.billDraw) { const d = draw(EV.billDraw, [EV.shot1]); arm = d.arm; gn = d.gn; }
      if (t >= EV.holster) { const u = clamp((t - EV.holster) / 0.45); if (u < 0.6) { arm = lerpArm(aim, grip, E(u / 0.6)); gn = { side: -1, ang: 70 * E(u / 0.6), smoke: t - EV.shot1 }; } else { arm = lerpArm(grip, REST(-1), E((u - 0.6) / 0.4)); gn = null; } }
      if (t >= EV.yawn - 0.1 && t < EV.yawn + 1.2) { const u = clamp((t - EV.yawn + 0.1) / 0.35) - clamp((t - EV.yawn - 0.85) / 0.35); out.arms = { ...p.arms, R: lerpArm(REST(1), { e: [0.3, -0.1], h: [0.22, -0.55], front: false }, E(u)) }; out.tilt = 0.05 * E(u); }
      out.arms = { ...(out.arms || p.arms), L: arm }; if (gn) Object.assign(gun, gn);
      // кивок на «кивает»
      const nd = t - WT(2, 10); if (nd > 0 && nd < 0.6) out.hoy = 0.05 * Math.sin(Math.PI * nd / 0.3) * (nd < 0.3 ? 1 : 0.4);
    }
    if (a.act === "billDusk") { const d = draw(EV.duskDraw, EV.duskShots); let arm = d.arm; const tgt = EV.duskShots.findIndex((s) => t < s + 0.1); if (d.gn) { d.gn.ang += [-3, 0, 4][tgt < 0 ? 2 : tgt]; Object.assign(gun, d.gn); } out.arms = { ...p.arms, L: arm }; }
    if (a.act === "billC") { const d = draw(EV.finalDraw, [EV.finalShot]); let arm = d.arm; let gn = d.gn;
      if (t >= EV.smoke) { const u = clamp((t - EV.smoke) / 0.4); arm = lerpArm(aim, { e: [-0.3, 0.3], h: [-0.24, -0.08], front: true }, E(u)); gn = { side: -1, ang: lerp(0, 82, E(u)), smoke: t - EV.finalShot, blow: clamp((t - EV.smoke - 0.4) / 0.6) }; out.arms = { ...p.arms, L: arm }; }
      out.arms = { ...(out.arms || p.arms), L: arm }; if (gn) Object.assign(gun, gn);
      if (t > EV.smoke + 1.0) { const u = clamp((t - EV.smoke - 1.0) / 0.3); out.arms.R = lerpArm(REST(1), { e: [0.3, 0.0], h: [0.12, -0.45], front: true }, E(u)); }
    }
  }
  if (k === "barman") { out.arms = { L: { e: [-0.3, 0.32], h: [-0.26, 0.56], front: true, hr: 1.5 }, R: { e: [0.3, 0.32], h: [0.26, 0.56], front: true, hr: 1.5 } }; out.mugs = true; }
  if (a.act === "chal" && a.reachG !== undefined && !a.fall) { const g = gripPt(P, 1); out.arms = { ...p.arms, R: lerpArm(REST(1), reach(P, 1, g[0], g[1]), E(a.reachG)) }; }
  if (Object.keys(gun).length) out.gun = gun;
  return out;
}

// ---------------- камера
const cam = (pos, look, fov = 45, extra = {}) => ({ pos, look, fov, roll: 0, ...extra });
const mv = (u, a, b) => cam(L3(a.pos, b.pos, E(u)), L3(a.look, b.look, E(u)), lerp(a.fov, b.fov, E(u)), { roll: lerp(a.roll || 0, b.roll || 0, E(u)) });
// путь из нескольких ключей [t, cam]
const path = (t, keys) => { if (t <= keys[0][0]) return { ...keys[0][1] }; for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) return mv((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]), keys[i][1], keys[i + 1][1]); return { ...keys[keys.length - 1][1] }; };
const hb = (x, y, z) => [x, y, z];
const cz = (k, pos, look, fov, ex) => cam(look.map((v, i) => v + (pos[i] - v) * k), look, fov, ex);
function shotList() {
  const S = [];
  // 0. Крючок: рука Билла у бедра -> кран вверх к лицу; перекати-поле
  S.push([0, "day", (t) => path(t, [[0, cz(1.5, [3.75, 0.62, 1.7], [4.25, 0.66, 0], 34)], [0.9, cz(1.5, [3.75, 0.66, 1.75], [4.25, 0.7, 0], 34)], [3.3, cz(1.5, [3.45, 1.4, 2.9], [4.5, 1.42, 0], 38)], [A(1), cz(1.5, [3.65, 1.45, 2.45], [4.5, 1.44, 0], 34)]])]);
  // 1. Полдень: макро часов (фронтально) -> пролёт вниз на ось улицы за спину героя
  S.push([A(1) - 0.05, "day", (t) => path(t, [[A(1), cam([0, 7.75, -3.6], [0, 7.75, -7.2], 30)], [WT(1, 2), cam([0, 7.55, -3.2], [0, 7.6, -7.2], 34)], [WT(1, 5), cam([-9.6, 1.7, 1.6], [3, 1.0, -0.4], 44)], [B(1) - 0.5, cam([-8.3, 1.45, 0.75], [4.5, 1.1, -0.35], 36)], [A(2), cam([-8.2, 1.45, 0.72], [4.5, 1.15, -0.35], 32)]])]);
  // 2. Билл средним: руки опущены, кивок
  S.push([A(2), "day", (t) => path(t, [[A(2), cz(1.4, [2.6, 1.25, 3.3], [4.5, 1.05, 0], 40)], [A(3), cz(1.4, [3.3, 1.35, 3.1], [4.5, 1.12, 0], 38)]])]);
  // 3. «Только после вас» — крупно
  S.push([A(3) - 0.05, "day", (t) => path(t, [[A(3), cz(1.6, [3.75, 1.45, 2.2], [4.42, 1.33, 0], 36)], [A(4), cz(1.6, [3.85, 1.46, 2.0], [4.42, 1.35, 0], 34)]])]);
  // 4. Ты хватаешься — облёт героя
  S.push([A(4) - 0.1, "day", (t) => path(t, [[A(4), cz(1.6, [-3.55, 1.0, 2.35], [-4.38, 0.9, 0], 40)], [EV.billDraw - 0.25, cz(1.6, [-2.95, 0.95, 2.05], [-4.36, 0.88, 0], 40)]])]);
  // 5. Ось: Билл выхватывает и стреляет, ты падаешь на переднем плане
  S.push([EV.billDraw - 0.25, "day", (t) => path(t, [[EV.billDraw - 0.25, cam([-8.0, 1.2, 0.7], [4.5, 1.05, -0.35], 36)], [A(5) + 0.6, cam([-8.3, 1.15, 0.75], [3.0, 0.8, -0.35], 38)]])]);
  // 6. Лицом в пыли -> вдоль тела к кобуре
  S.push([A(5) + 0.6, "day", (t) => path(t, [[A(5) + 0.6, cz(1.3, [-2.2, 0.32, 1.35], [-3.25, 0.2, 0], 40)], [WT(5, 6) - 0.1, cz(1.3, [-2.4, 0.33, 1.3], [-3.35, 0.2, 0], 40)], [WT(5, 8), cz(1.3, [-3.5, 0.42, 1.15], [-4.0, 0.2, 0], 34)], [A(6), cz(1.3, [-3.55, 0.44, 1.05], [-4.02, 0.2, 0], 32)]])]);
  // 7. Как такое возможно? Билл убирает револьвер, зевает
  S.push([A(6), "day", (t) => path(t, [[A(6), cam([-2.4, 0.9, 3.4], [3.0, 0.95, 0], 40)], [WT(6, 3), cam([-1.6, 1.0, 3.3], [3.4, 1.0, 0], 38)], [B(6), cam([2.7, 1.3, 2.9], [4.5, 1.25, 0], 38)]])]);
  // 8. Гонка до салуна: профиль, камера ведёт середину пары
  S.push([A(7), "day", (t) => { const a = actorsAt(t); const mx = (a.bill.x + a.barman.x) / 2; return cam([mx - 0.3, 1.25, 3.5], [mx, 0.95, -2.9], 50); }]);
  // 9. Закат: стрелки входят в город -> ось из-за Билла, выстрелы
  S.push([A(8), "dusk", (t) => path(t, [[A(8), cam([-11.5, 1.2, 6.0], [-10.5, 0.95, 0], 46)], [WT(8, 8), cam([-7.6, 1.25, 5.6], [-6.0, 0.95, 0], 46)]])]);
  S.push([WT(8, 9) - 0.35, "dusk", (t) => path(t, [[WT(8, 9) - 0.35, cam([8.3, 1.55, 0.6], [-4.5, 0.85, 0.3], 42)], [A(9), cam([8.5, 1.5, 0.62], [-4.5, 0.6, 0.3], 40)]])]);
  // 10. Все замечают… — зеваки на террасе -> крупно Билл, взгляд вниз -> рука героя
  S.push([A(9), "day", (t) => path(t, [[A(9), cam([-3.0, 1.55, 0.6], [-4.6, 1.2, -6.2], 44)], [WT(9, 5) - 0.25, cam([-2.0, 1.5, 0.2], [-2.6, 1.2, -6.2], 42)]])]);
  S.push([WT(9, 5) - 0.25, "day", (t) => path(t, [[WT(9, 5) - 0.25, cz(1.5, [0.75, 1.48, 2.0], [1.42, 1.38, 0], 34)], [WT(9, 12), cz(1.5, [0.8, 1.45, 1.9], [1.42, 1.36, 0], 32)], [WT(9, 13) + 0.15, cam([-1.05, 0.55, 1.05], [-1.3, 0.5, 0], 40)], [A(10), cam([-1.05, 0.55, 0.98], [-1.3, 0.5, 0], 38)]])]);
  // 11. Салун: телефон на столе
  S.push([A(10), "in", (t) => path(t, [[A(10), cam([T.x + 0.4, 1.3, T.z + 3.4], [T.x + 0.6, 0.66, T.z + 0.3], 46)], [EV.drop - 0.25, cam([T.x + 0.75, 1.0, T.z + 2.8], [T.x + 0.75, 0.6, T.z + 0.35], 46)]])]);
  S.push([EV.drop - 0.25, "in", (t) => path(t, [[EV.drop - 0.25, cam([T.x + 1.0, 0.72, T.z + 2.5], [T.x + 0.88, 0.52, T.z + 0.4], 50)], [A(12), cam([T.x + 1.02, 0.74, T.z + 2.4], [T.x + 0.9, 0.54, T.z + 0.4], 48)], [B(12), cam([T.x + 1.1, 0.95, T.z + 2.3], [T.x + 1.0, 0.82, T.z + 0.4], 44)]])]);
  // 12. Снова дуэль: решение (пузырь мыслей), замедление
  S.push([A(13), "day", (t) => path(t, [[A(13), cz(1.6, [-3.85, 1.05, 2.15], [-4.42, 0.98, 0], 38)], [A(14), cz(1.6, [-3.75, 1.0, 2.05], [-4.38, 0.95, 0], 38)], [B(14), cz(1.6, [-3.95, 0.86, 1.75], [-4.3, 0.8, 0], 38)]])]);
  // 13. Билл не решает ничего — крупно, взгляд на руку
  S.push([A(15), "day", (t) => path(t, [[A(15), cz(1.6, [3.8, 1.47, 1.95], [4.42, 1.38, 0], 34)], [EV.twitch - 0.1, cz(1.6, [3.86, 1.46, 1.8], [4.42, 1.37, 0], 32)]])]);
  // 14. Рука дрогнула
  S.push([EV.twitch - 0.1, "day", (t) => path(t, [[EV.twitch - 0.1, cam([-4.05, 0.55, 1.05], [-4.25, 0.5, 0], 40)], [WT(15, 12), cam([-4.05, 0.55, 0.98], [-4.25, 0.5, 0], 38)]])]);
  // 15. Ось из-за Билла: тело стреляет само
  S.push([WT(15, 12), "day", (t) => path(t, [[WT(15, 12), cam([8.3, 1.55, 0.6], [-4.5, 0.85, 0.3], 36)], [EV.smoke, cam([8.45, 1.5, 0.62], [-4.5, 0.6, 0.3], 35)]])]);
  // 16. Финал: Билл сдувает дымок
  S.push([EV.smoke, "day", (t) => path(t, [[EV.smoke, cz(1.6, [3.7, 1.48, 2.1], [4.42, 1.36, 0], 36)], [EV.smoke + 2, cz(1.6, [3.8, 1.5, 1.85], [4.42, 1.4, 0], 33)]])]);
  return S;
}
let SHOTS = null;
export function frameState(f) {
  const t = f / FPS; SHOTS ??= shotList();
  let si = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) si = i; const [st, loc, cf] = SHOTS[si];
  const c = cf(t);
  // тряска камеры только в момент выстрела (гладкая, затухающая)
  for (const ts of [EV.shot1, ...EV.duskShots, EV.finalShot]) { const d = t - ts; if (d >= 0 && d < 0.3) { const k = Math.exp(-d * 14) * 0.035; c.pos = [c.pos[0] + k * Math.sin(d * 70), c.pos[1] + k * Math.sin(d * 90 + 1), c.pos[2]]; } }
  const raw = actorsAt(t); const actors = {};
  for (const [k, a] of Object.entries(raw)) { const pre = PRE[k]?.[f] || { vx: 0, vz: 0, vW: 0, gu: 0 }; actors[k] = { ...a, vx: pre.vx, vz: pre.vz, vW: pre.vW, gu: pre.gu, poseFn: (p) => poseFor(k, a, t, p) }; }
  // выстрелы: вспышка экрана
  let flash = 0; for (const ts of [EV.shot1, ...EV.duskShots, EV.finalShot]) { const d = t - ts; if (d >= 0 && d < 0.08) flash = Math.max(flash, 0.35 * (1 - d / 0.08)); }
  let cap = null; for (const cp of CAPS) if (t >= cp.a - 0.05) cap = cp; if (cap && t > cap.b + 0.6) cap = null;
  // накладки: линии скорости, пузырь мыслей, «загрузка решения»
  const fx = {};
  if (t > EV.grab && t < EV.billDraw - 0.25) fx.speed = clamp((t - EV.grab) / 0.15) * (1 - clamp((t - EV.billDraw + 0.45) / 0.2));
  if (t > A(13) + 0.1 && t < A(14)) { const k = t - A(13); fx.bubble = { text: k < 1.05 ? "СЕЙЧАС?" : k < 2.1 ? "ИЛИ СЕЙЧАС?" : "А МОЖЕТ… СЕЙЧАС?", k: clamp((k - 0.0) / 0.2), anchor: [-4.5, 1.95, 0] }; }
  if (t >= A(14) && t < B(14) + 0.2) fx.loading = { p: clamp((t - A(14)) / (B(14) - A(14))), k: clamp((t - A(14)) / 0.2) };
  const slow = t >= A(14) && t < B(14) + 0.2 ? 1 : 0;
  const grade = slow ? [0.82, 0.92, 1.12] : loc === "dusk" ? [1.06, 0.92, 0.84] : loc === "in" ? [1.04, 0.96, 0.86] : [1, 1, 1];
  const tint = loc === "dusk" ? [1.0, 0.8, 0.66] : loc === "in" ? [1.0, 0.88, 0.74] : [1, 1, 1];
  const town = loc === "day" && t < A(10) ? (t > EV.shot1 && t < A(7) ? "shock" : t >= A(9) && t < WT(9, 5) ? "look" : "calm") : null;
  return { t, loc, cam: c, actors, flash, cap, fx, grade, tint, sat: slow ? 0.55 : 1.12, town, shotStart: st, tumble: t < A(2) + 1 ? t : null, ev: EV };
}
export const PHONE = () => ({ slide0: EV.slide0, drop: EV.drop, catch: EV.catch, lift: EV.lift });
