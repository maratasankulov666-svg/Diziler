// props4.js — предметы, группа героев и инфографика части 4 ep04 (абз. 80–96). Кадр = f(t, lt).
import { S, TAU, clamp, darkness, lerp, eIO, eOut, eIn, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, glow, puff, beam, sparks, motes, stars,
  outlined, pill, UI, stage, ground, scatter, hero, armTo, CAST, UIX, look, walkPose } from './kit.js';
import { sun, earth, spaceBg } from '../../engine2/space.js';
import { person2, STUD1, STUD2, breath, poly, line, vgrad, dim, add, panamaHat, radioSet, iceField, W, H, INK } from './loc4.js';
export { person2 };
const T = (s, x, y, size, o) => outlined(s, x, y, size, o);

// ---------------------------------------------------------------- группа из 7 человек (герой, медсестра, двое студентов, мама, двое детей)
// st, g — очередь глубины и земля; o: x,y (герой), facing ±1, dist (пройденный путь px: фазы шагов), moving, spread (сжатие колонны), sled, mood, point ('kidB'), lamps, tint
const ROSTER = [
  { id: 'student1', dx: -4.2, dy: 16, sc: 1, O: STUD1 }, { id: 'nurse', dx: -5.5, dy: -10, sc: 1, O: CAST.nurse }, { id: 'mother', dx: -6.9, dy: 12, sc: 1, O: CAST.mother },
  { id: 'kidA', dx: -7.8, dy: -4, sc: .6, O: CAST.kidA }, { id: 'kidB', dx: -8.6, dy: 18, sc: .5, O: CAST.kidB }, { id: 'student2', dx: -10, dy: -2, sc: 1, O: STUD2 }];
export function sled(x, y, m, f = 1) { const c = S.c; c.save(); c.translate(x, y); c.scale(f, 1); c.fillStyle = 'rgba(0,0,0,.35)'; ell(0, 2, 1.1 * m, .14 * m); c.fill();
  c.fillStyle = '#b8541c'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, .04 * m); c.beginPath(); c.moveTo(-1 * m, 0); c.lineTo(1.2 * m, 0); c.quadraticCurveTo(1.45 * m, -.05 * m, 1.35 * m, -.35 * m); c.lineTo(-1 * m, -.3 * m); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#4a5a3a'; rr(-.8 * m, -.78 * m, 1.2 * m, .5 * m, .1 * m); c.fill(); c.stroke(); c.fillStyle = '#7a6a4a'; rr(.3 * m, -.62 * m, .7 * m, .34 * m, .08 * m); c.fill(); c.stroke();
  c.strokeStyle = '#d8cfa8'; c.lineWidth = Math.max(1, .03 * m); c.beginPath(); c.moveTo(-.8 * m, -.5 * m); c.lineTo(.4 * m, -.5 * m); c.stroke(); c.restore(); }
export function party(st, g, t, o = {}) {
  const hx = o.x ?? 960, hy = o.y ?? 900, f = o.facing ?? 1, sp = o.spread ?? 1, dist = o.dist ?? 0, mv = o.moving ?? true, sH = g.s(hy), mH = 123 * sH, RH = 36 * sH, mood = o.mood || 'tired';
  const ph = (R, off) => dist / (4.4 * R) + off;
  st.add(g.z(hy), () => { const k = mv ? 1 : 0, pose = mv ? walkPose(ph(RH, 0), .9) : {};
    hero(hx, hy - (pose.bob || 0), RH, { view: 'side', facing: f, mood, lamp: true, beam: f > 0 ? .12 : Math.PI - .12, beamLen: RH * 18, tint: o.tint, rim: o.rim, light: o.light ?? .9, age: o.age, vel: mv ? f * 80 : 0, ...(mv ? { legL: pose.legL, legR: pose.legR, armL: pose.armL, armR: o.heroArm || pose.armR } : { armR: o.heroArm }) });
    if (mv) breath(t, hx + f * RH * 1.0, hy - RH * 4.7, 1.2 * sH, f);
  }, { kind: 'hero', x: hx, y: hy, s: sH });
  if (o.sled !== false) { const sx = hx - f * 2.4 * mH * sp, sy = hy + 6; st.add(g.z(sy), () => { sled(sx, sy, mH * .95, f); line(hx - f * RH * .1, hy - RH * 3.0, sx + f * mH * 1.2, sy - .35 * mH, 'rgba(216,207,168,.85)', Math.max(1.5, .03 * mH)); }); }
  ROSTER.forEach((r, i) => { const y = hy + r.dy * sH * 1.4, s = g.s(y), R = 36 * s * r.sc, x = hx + f * r.dx * mH * sp * (o.huddle ?? 1), pt = o.point === r.id;
    st.add(g.z(y), () => { const w = mv ? { walk: ph(R, i * .27), k: .75 } : {}; person2(t, x, y, R, r.O, { facing: f, mood: o.moods ? o.moods[r.id] || 'tired' : 'tired', i: i + 1, ...w, armR: pt ? [1.95, 0.0] : undefined, tint: undefined, look: pt ? [f * R * .2, -R * .15] : undefined });
      if (mv) breath(t + i * .37, x + f * R * 1.0, y - R * 4.7, .9 * s, f, i + 6); }, { kind: 'person', x, y, s, small: r.sc < 1 }); });
  return { mH, RH, sH };
}

// ---------------------------------------------------------------- крупные планы лиц
// bg(t) — фон; who: 'hero' | {O}; rim — оранжевое сияние на лице (0..1)
export function faceCU(t, lt, d, bg, who, o = {}, camFn) {
  const R = o.R ?? 175, Y = (o.y ?? 560) + 4.95 * R, X = o.x ?? W / 2;
  camFn(lt, d, () => { bg && bg(t);
    if (who === 'hero') hero(X, Y, R, { view: 'front', mood: o.mood || 'neutral', look: o.look, lamp: o.lamp ?? false, age: o.age, tint: o.tint, rim: o.rim, light: o.light });
    else person2(t, X, Y, R, o.O || who, { mood: o.mood || 'neutral', look: o.look || [0, 0], armL: [-.15, 0], armR: [.15, 0], sway: o.sway || 0, blink: o.blink });
    if (o.glowC) glow(X + (o.gx ?? -.5) * R, Y - 4.9 * R, R * 3.2, o.glowC, o.glowA ?? .5);
    if (o.after) o.after(X, Y, R); });
}
export function orangeFaces(t, lt) {   // три лица, залитые оранжевым светом зарева (свет справа)
  const c = S.c; vgrad(0, 1080, [[0, '#0a0608'], [.55, '#3a1608'], [1, '#e07a28']]); glow(1700, 900, 1500, '#ff8a30', .9);
  const k = 1 + .02 * Math.sin(t * 1.3);
  person2(t, 520, 1100, 112, CAST.kidA, { mood: 'relieved', look: [30, -12], armL: [-.15, 0], armR: [.15, 0] }); glow(580, 1100 - 4.95 * 112, 300, '#ffb060', .4);
  hero(1000, 1100, 168 * k, { view: 'front', mood: 'relieved', lamp: false, look: [10, -6], tint: ['#ff7a22', .2], rim: { c: '#ffb060', a: .9, dir: [1, -.2], w: .1 }, age: .1 }); glow(1100, 1100 - 4.95 * 168, 420, '#ffb060', .4);
  person2(t, 1500, 1100, 96, CAST.kidB, { mood: 'relieved', look: [30, -10], armL: [-.15, 0], armR: [.15, 0] }); glow(1540, 1100 - 4.95 * 96, 260, '#ffb060', .45);
}

// ---------------------------------------------------------------- счётчик «100 -> 40 000» (Фрейя: ждали сотню, пришло сорок тысяч)
export function counterInfo(t, lt, d, tf = 1.5) {
  const c = S.c; vgrad(0, 1080, [[0, '#0a0d16'], [1, '#14101a']], 0, W);
  const u = eOut(clamp((lt - tf) / 1.5)), n = Math.round(100 + (3200 - 100) * u), v = lt < tf ? 100 : 100 + (40000 - 100) * u;
  for (let i = 0; i < n; i++) { const x = 40 + rnd(i, 3) * (W - 80), y = 70 + rnd(i, 4) * (H - 200), r = 5 + rnd(i, 5) * 4, a = i < 100 ? 1 : .55, hot = i >= 100;
    c.fillStyle = hot ? `rgba(255,${130 + rnd(i, 6) * 60 | 0},60,${a * .5})` : 'rgba(230,240,255,.95)'; ell(x, y, r, r); c.fill(); c.fillRect(x - r * .8, y + r * .6, r * 1.6, r * 2.2); }
  c.fillStyle = 'rgba(5,7,14,.62)'; c.fillRect(0, 300, W, 330);
  T(lt < tf ? 'EXPECTED' : 'CAME', W / 2, 335, 64, { fill: lt < tf ? '#cfe0ff' : UI.hot, sw: .12 });
  UIX.odometer(W / 2, 470, 240, v, { fill: lt < tf ? '#fff' : UI.key });
  if (lt > tf + 1.5) { const a = Math.min(1, (lt - tf - 1.5) * 3); T('PEOPLE AT THE WALL', W / 2, 585, 46, { fill: '#c9d4ea', alpha: a, sw: .1 }); }
}
// «радио-голос» поверх плана: пузырь с репликой и волна
export function voiceBubble(t, lt, x, y, text, col = UI.key, o = {}) {
  const c = S.c, k = clamp(lt * 5); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(.7 + .3 * eOut(k), .7 + .3 * eOut(k)); c.globalAlpha = k;
  c.font = `${o.size ?? 120}px Anton`; const w = c.measureText(text).width + 90, h = (o.size ?? 120) * 1.5; c.fillStyle = 'rgba(8,10,16,.82)'; rr(-w / 2, -h / 2, w, h, 26); c.fill(); c.strokeStyle = col; c.lineWidth = 6; c.stroke();
  for (let i = 0; i < 18; i++) { const a = .5 + .5 * Math.sin(t * 14 + i * .8); c.fillStyle = rgba(col, .6); c.fillRect(-w / 2 + 30 + i * (w - 60) / 18, -h / 2 - 20 - a * 22, 8, a * 22 + 6); }
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 6); c.restore();
}
export function radioDial(t, lt, o = {}) {   // экран-радио: частота + волна, текст (старый эфир: COME / DON'T COME)
  const c = S.c; vgrad(0, 1080, [[0, '#0e1210'], [1, '#07090a']], 0, W); glow(960, 480, 1000, '#ff9a30', .2);
  c.fillStyle = '#2f372f'; c.strokeStyle = INK; c.lineWidth = 6; rr(260, 180, 1400, 640, 40); c.fill(); c.stroke(); c.fillStyle = '#0f130f'; rr(300, 230, 560, 540, 22); c.fill(); c.strokeStyle = '#6a746a'; c.lineWidth = 3; for (let k = 0; k < 14; k++) { c.beginPath(); c.moveTo(320, 260 + k * 36); c.lineTo(840, 260 + k * 36); c.stroke(); }
  const gg = c.createLinearGradient(0, 230, 0, 600); gg.addColorStop(0, '#ffd884'); gg.addColorStop(1, '#ff9a30'); c.fillStyle = gg; rr(900, 230, 720, 260, 16); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
  c.strokeStyle = 'rgba(80,40,0,.6)'; c.lineWidth = 2; for (let k = 0; k < 36; k++) { c.beginPath(); c.moveTo(930 + k * 19.5, 230); c.lineTo(930 + k * 19.5, 262 + (k % 5 === 0 ? 24 : 0)); c.stroke(); }
  c.fillStyle = 'rgba(80,40,0,.9)'; c.font = '34px Anton'; for (let k = 0; k < 7; k++) c.fillText(String(60 + k * 10), 925 + k * 112, 320);
  const nx = 930 + (o.at ?? .5) * 660 + Math.sin(t * 9) * (o.jit || 0); c.strokeStyle = '#ff2a10'; c.lineWidth = 6; c.beginPath(); c.moveTo(nx, 230); c.lineTo(nx, 490); c.stroke(); glow(nx, 360, 120, '#ff3a20', .5);
  c.beginPath(); c.moveTo(930, 430); for (let x = 0; x <= 660; x += 6) c.lineTo(930 + x, 430 + Math.sin(x * .09 + t * 20) * (o.amp ?? 24) * (.4 + .6 * Math.abs(noise1(x * .02 + t * 3, 2)))); c.strokeStyle = 'rgba(60,20,0,.8)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#16191a'; for (const kx of [1060, 1380]) { ell(kx, 660, 70, 70); c.fill(); c.strokeStyle = '#7a847a'; c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(kx, 660); c.lineTo(kx + 50 * Math.cos(kx * .01 + t * (kx > 1200 ? 0 : 1.5)), 660 + 50 * Math.sin(kx * .01 + t * (kx > 1200 ? 0 : 1.5))); c.stroke(); }
}

// ---------------------------------------------------------------- геотермальная станция: инфографика поломок
export function geoInfo(t, lt, d, tm = [.6, 1.8, 3.0]) {
  const c = S.c; vgrad(0, 1080, [[0, '#0b0f1a'], [.46, '#141a28'], [.46, '#2a1e18'], [1, '#6a2a10']], 0, W);
  glow(960, 1080, 1200, '#ff6a20', .6); c.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 40; k++) { ell(rnd(k, 3) * W, 520 + rnd(k, 4) * 540, 30 + rnd(k, 5) * 60, 12 + rnd(k, 6) * 20); c.fill(); }
  T('GEOTHERMAL POWER', 960, 90, 56, { fill: '#cfe0ff', sw: .1 });
  // здание станции
  c.fillStyle = '#394857'; c.strokeStyle = INK; c.lineWidth = 4; c.fillRect(760, 300, 400, 210); c.strokeRect(760, 300, 400, 210); poly([[740, 300], [960, 240], [1180, 300]], '#2a3744', INK, 4); for (let k = 0; k < 5; k++) { c.fillStyle = '#ffbc60'; c.fillRect(790 + k * 72, 350, 40, 60); }
  puff(t, 0, 0, 0, { n: 0 }); for (let k = 0; k < 3; k++) { const q = ((t * .35 + k / 3) % 1); c.fillStyle = `rgba(230,236,246,${.5 * (1 - q)})`; ell(930 + k * 30 + noise1(t + k, 3) * 14, 230 - q * 120, 26 + q * 40, 18 + q * 30); c.fill(); }
  // скважины: от насосов вниз к магме
  const wells = [[560, 'PUMP'], [1360, 'PUMP']]; const br1 = clamp((lt - tm[0]) * 4);
  for (const [x] of wells) { c.fillStyle = '#6a737c'; c.fillRect(x - 12, 480, 24, 560); c.fillStyle = 'rgba(255,170,70,.45)'; c.fillRect(x - 5, 480, 10, 560); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x - 12, 480, 24, 560);
    for (let k = 0; k < 6; k++) { const q = ((t * .6 + k / 6) % 1); c.fillStyle = 'rgba(255,230,200,.8)'; ell(x, 1040 - q * 560, 4, 4); c.fill(); } }
  for (const [x] of wells) { const cx = x, cy = 440, spin = lt < .6 ? t * 9 : (lt < 1.0 ? t * 9 * (1 - (lt - .6) / .4) : 0); c.save(); c.translate(cx, cy); c.fillStyle = lt < tm[0] ? '#4a5a6a' : mixC('#4a5a6a', '#8a2a20', br1); ell(0, 0, 54, 54); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.rotate(spin); c.fillStyle = '#cfd6dc'; for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.fillRect(-6, -44, 12, 44); } c.restore();
    if (lt > tm[0]) { sparks(t, tm[0] + Math.floor((lt - tm[0]) / .5) * .5, cx, cy - 40, { n: 10, speed: 300, floor: 520, g: 1300, life: .7, seed: 2, dir: -Math.PI / 2, cone: 2 }); } }
  // провода и трансформаторы
  const ty = 420, tx = [1540, 1760]; c.strokeStyle = '#222a34'; c.lineWidth = 5; c.beginPath(); c.moveTo(1160, 440); c.lineTo(1280, 440); c.stroke(); c.beginPath(); c.moveTo(1380, 440); c.lineTo(1540, 420); c.stroke();
  const cb = clamp((lt - tm[1]) * 4); c.strokeStyle = mixC('#222a34', '#ff5a1f', cb); c.setLineDash(cb > 0 ? [20, 18] : []); c.beginPath(); c.moveTo(1160, 380); c.quadraticCurveTo(1260, 360, 1340, 380); c.stroke(); c.setLineDash([]);
  if (lt > tm[1]) { sparks(t, tm[1] + Math.floor((lt - tm[1]) / .45) * .45, 1250, 375, { n: 14, speed: 260, floor: 700, g: 1300, life: .6, seed: 4, dir: -Math.PI / 2, cone: 2.6 }); glow(1250, 375, 120, '#9ad0ff', .5 * (.6 + .4 * Math.sin(t * 30))); }
  for (const x of tx) { c.fillStyle = '#3f4f45'; c.strokeStyle = INK; c.lineWidth = 4; c.fillRect(x - 60, ty - 20, 120, 100); c.strokeRect(x - 60, ty - 20, 120, 100); for (const dx of [-30, 0, 30]) { c.fillStyle = '#8a5a3a'; c.fillRect(x + dx - 8, ty - 70, 16, 52); c.strokeRect(x + dx - 8, ty - 70, 16, 52); } }
  const bt = clamp((lt - tm[2]) * 4); if (bt > 0) { for (let k = 0; k < 3; k++) { const q = ((t * .5 + k / 3) % 1); c.fillStyle = `rgba(40,40,46,${.6 * (1 - q) * bt})`; ell(tx[0] + noise1(t + k, 2) * 16, ty - 80 - q * 100, 20 + q * 30, 16 + q * 26); c.fill(); } sparks(t, tm[2] + Math.floor((lt - tm[2]) / .5) * .5, tx[0], ty - 30, { n: 12, speed: 300, floor: 520, g: 1300, life: .7, seed: 6, dir: -Math.PI / 2, cone: 2.4 }); }
  // город справа без света
  for (let k = 0; k < 6; k++) { c.fillStyle = '#10141c'; c.fillRect(1500 + k * 60, 560 - (k % 3) * 20, 46, 150 + (k % 3) * 20); }
  // метки поломок
  const tag = (t0, x, y, label) => { const a = clamp((lt - t0) * 5); if (a <= 0) return; const k = spring(lt, t0, 3, .4);
    c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#d0201f'; rr(-150, -42, 300, 84, 14); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); T(label, 0, -4, 52, { sw: .08, shadow: false }); T('BROKEN', 0, 74, 40, { fill: UI.key, sw: .12 }); c.restore();
  };
  const xm = (t0, x, y) => { const a = clamp((lt - t0) * 6); if (a <= 0) return; c.save(); c.globalAlpha = a; c.lineCap = 'round'; for (const [w, col] of [[22, '#fff'], [13, '#ff2a1a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x - 38, y - 38); c.lineTo(x + 38, y + 38); c.moveTo(x + 38, y - 38); c.lineTo(x - 38, y + 38); c.stroke(); } c.restore(); };
  xm(tm[0], 560, 440); xm(tm[0], 1360, 440); xm(tm[1], 1250, 378); xm(tm[2], 1540, 440); xm(tm[2], 1760, 440);
  tag(tm[0], 560, 250, 'PUMPS'); tag(tm[1], 1250, 215, 'CABLES'); tag(tm[2], 1650, 250, 'TRANSFORMERS');
}

// ---------------------------------------------------------------- рукопожатие (сделка): рука героя и рука Фрейи
export function handshake(t, lt, d, bgf) {
  const c = S.c; bgf && bgf(); const sh = Math.sin(clamp((lt - .5) * 2) * 5 * TAU) * 14 * clamp((lt - .5) * 3) * (lt < 2 ? 1 : 0), cx = 960, cy = 600 + sh, k = clamp(lt * 4);
  const arm = (side, sleeve, x0) => { const x1 = cx + side * 100, y1 = cy + 10, ex = lerp(x0, x1, .55), ey = lerp(900, y1, .55) + 40; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, col] of [[150, INK], [132, sleeve]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, 1000); c.lineTo(ex, ey); c.lineTo(x1, y1); c.stroke(); } c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, 0, 0); c.strokeStyle = side < 0 ? '#e8e2d0' : '#2a4058'; c.lineWidth = 140; c.beginPath(); c.moveTo(x1 - side * 160, y1 + 8); c.lineTo(x1 - side * 120, y1 + 6); c.stroke(); c.restore(); };
  arm(-1, '#2f6468', -200); arm(1, '#3a5a7a', 2120);
  c.save(); c.strokeStyle = INK; c.lineWidth = 6; c.fillStyle = '#f4f8f9'; rr(cx - 110, cy - 60, 150, 130, 50); c.fill(); c.stroke(); c.fillStyle = '#eee6d8'; rr(cx - 40, cy - 74, 150, 130, 50); c.fill(); c.stroke(); c.beginPath(); c.moveTo(cx - 40, cy - 74); c.lineTo(cx - 40, cy + 40); c.stroke();
  c.fillStyle = '#f4f8f9'; ell(cx - 30, cy - 66, 40, 22, -.2); c.fill(); c.stroke(); c.restore();
  if (lt > .5) puff(t, .5, cx, cy, { n: 0 });
}

// ---------------------------------------------------------------- будильник 03:00, радио-динамик
export function clock03(t, lt, d) {
  const c = S.c; vgrad(0, 1080, [[0, '#0a0706'], [1, '#1a0f0a']], 0, W); glow(1500, 560, 900, '#ff9a40', .16);
  c.fillStyle = '#22262b'; c.strokeStyle = INK; c.lineWidth = 7; rr(420, 280, 780, 420, 50); c.fill(); c.stroke(); c.fillStyle = '#0a0606'; rr(470, 330, 680, 320, 24); c.fill();
  const on = Math.sin(t * Math.PI * 2) > -.2, txt = '03:00', a = clamp(lt * 4); glow(810, 490, 520, '#ff2a1a', .55 * a);
  c.font = '300px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = `rgba(255,70,50,${a})`; c.fillText('03', 650, 500); c.fillText('00', 975, 500); c.fillStyle = on ? `rgba(255,70,50,${a})` : 'rgba(255,70,50,.15)'; c.fillText(':', 812, 488);
  c.fillStyle = '#16181b'; c.fillRect(480, 700, 40, 40); c.fillRect(1100, 700, 40, 40); T('AM', 1100, 395, 52, { fill: '#ff7060', sw: 0, shadow: false });
  radioSet(t, 1500, 780, 2.6, { on: 1, pulse: 0 });
}
export function radioBig(t, lt, d, o = {}) {   // динамик крупно: колебание + волны; голос Ислы
  const c = S.c; vgrad(0, 1080, [[0, '#120c08'], [1, '#2a1a10']], 0, W); glow(900, 620, 1000, '#ff9a40', .22);
  c.fillStyle = '#5a3a24'; c.fillRect(0, 880, W, 200); radioSet(t, 900, 920, 4.7, { on: 1, pulse: 1, seekOn: 0 });
  const sx = 900 - 43 * 4.7, sy = 920 - 54 * 4.7; for (let k = 0; k < 4; k++) { const q = ((t * .9 + k / 4) % 1); c.strokeStyle = `rgba(255,190,100,${.55 * (1 - q)})`; c.lineWidth = 8; c.beginPath(); c.arc(sx, sy, 140 + q * 420, Math.PI * .7, Math.PI * 1.3); c.stroke(); }
  if (o.tag) { T(o.tag, 1560, 220, 64, { fill: UI.key, sw: .1 }); c.strokeStyle = UI.key; c.lineWidth = 5; c.beginPath(); for (let x = 0; x <= 360; x += 6) c.lineTo(1380 + x, 320 + Math.sin(x * .12 + t * 24) * 24 * (.3 + .7 * Math.abs(noise1(x * .03 + t * 4, 1)))); c.stroke(); }
}

// ---------------------------------------------------------------- «ENOUGH FOR YEARS»: топливо 8 месяцев -> годы
export function fuelInfo(t, lt, d) {
  const c = S.c; vgrad(0, 1080, [[0, '#0a1620'], [1, '#101a26']], 0, W); T('REACTOR FUEL', 960, 150, 70, { fill: '#cfe0ff', sw: .1 });
  const x0 = 240, w = 1440, y0 = 330, h = 150, u = eIO(clamp((lt - 1.1) / 1.2)), fill = lt < 1.1 ? .1 : lerp(.1, 1, u);
  c.fillStyle = '#0a0e14'; c.strokeStyle = '#cfe0ff'; c.lineWidth = 8; rr(x0, y0, w, h, 24); c.fill(); c.stroke();
  const col = lt < 1.1 ? '#ff4a2a' : mixC('#ff4a2a', '#4ade80', u); const g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, mixC(col, '#fff', .3)); g.addColorStop(1, col); c.save(); rr(x0 + 8, y0 + 8, (w - 16) * fill, h - 16, 18); c.clip(); c.fillStyle = g; c.fillRect(x0, y0, w, h); c.restore(); rr(x0 + 8, y0 + 8, (w - 16) * fill, h - 16, 18); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 3; c.stroke();
  glow(x0 + 8 + (w - 16) * fill, y0 + h / 2, 160, col, .5);
  if (lt < 1.1) T('8 MONTHS', x0 + 190, y0 + h + 90, 90, { fill: '#ff6a4a', sw: .12 }); else T('YEARS', x0 + (w) * .5, y0 + h + 90, 90, { fill: '#6bf59a', sw: .12, scale: spring(lt, 1.6, 3, .4) });
  if (lt > 2.1) { const k = spring(lt, 2.1, 2.8, .4); T('ENOUGH FOR YEARS', 960, 760, 150, { fill: UI.key, scale: k, sw: .1, rot: -.03 }); }
  for (let i = 0; i < 9; i++) { const a = clamp((lt - 2.2 - i * .08) * 6); if (a > 0) { c.save(); c.globalAlpha = a; const gx = 330 + i * 160; c.fillStyle = '#aab4be'; c.fillRect(gx, 850, 40, 130); c.fillStyle = '#e1e8ee'; c.fillRect(gx, 850, 12, 130); c.fillStyle = '#454c54'; for (let k = 1; k < 5; k++) c.fillRect(gx - 3, 850 + k * 24, 46, 6); c.restore(); } }
}
// календарь + грузовик с топливом за неделю до погасания (флэшбэк, сепия)
export function deliveryInfo(t, lt, d) {
  const c = S.c; vgrad(0, 1080, [[0, '#6a5a48'], [.62, '#a08868'], [.62, '#4a4036'], [1, '#2a241e']], 0, W);
  c.fillStyle = '#665a4a'; for (let k = 0; k < 6; k++) c.fillRect(120 + k * 330, 430, 220, 270);   // склады
  const u = eOut(clamp(lt / 1.5)), x = lerp(-500, 820, u), wob = Math.sin(t * 20) * (1 - u) * 2;
  c.save(); c.translate(x, 800 + wob); c.fillStyle = 'rgba(0,0,0,.35)'; ell(280, 6, 360, 26); c.fill(); c.strokeStyle = INK; c.lineWidth = 6;
  c.fillStyle = '#d8d4c8'; c.fillRect(0, -300, 440, 270); c.strokeRect(0, -300, 440, 270); c.fillStyle = '#d6b52a'; c.fillRect(0, -190, 440, 44);
  c.fillStyle = '#3a4a5a'; c.fillRect(440, -210, 150, 180); c.strokeRect(440, -210, 150, 180); c.fillStyle = '#9ec4dc'; c.fillRect(520, -190, 56, 70);
  c.font = '48px Anton'; c.fillStyle = '#222'; c.textAlign = 'left'; c.fillText('FUEL', 150, -230); c.fillStyle = '#d6b52a'; poly([[360, -270], [400, -270], [380, -240]], '#d6b52a');
  for (const wx of [90, 240, 500]) { c.fillStyle = '#16181c'; ell(wx, 0, 56, 56); c.fill(); c.save(); c.translate(wx, 0); c.rotate(-t * 8 * (1 - u * .9)); c.fillStyle = '#8a8f96'; ell(0, 0, 24, 24); c.fill(); c.fillStyle = '#444'; c.fillRect(-4, -22, 8, 44); c.restore(); }
  c.restore();
  const k = spring(lt, .2, 2.6, .45); c.save(); c.translate(1500, 330); c.rotate(.04); c.scale(k, k); c.fillStyle = '#f2ece0'; c.strokeStyle = INK; c.lineWidth = 6; rr(-190, -210, 380, 420, 18); c.fill(); c.stroke(); c.fillStyle = '#c0302a'; rr(-190, -210, 380, 100, 18); c.fill(); c.stroke();
  T('DAY −7', 0, -160, 80, { sw: .1, shadow: false }); T('7', 0, 10, 240, { fill: '#2a2a2a', stroke: '#f2ece0', sw: .02, shadow: false, scale: 1 + .1 * Math.max(0, Math.sin(lt * 3)) }); T('DAYS BEFORE', 0, 130, 46, { fill: '#555', stroke: '#f2ece0', sw: .02, shadow: false }); T('THE SUN WENT OUT', 0, 178, 40, { fill: '#555', stroke: '#f2ece0', sw: .02, shadow: false }); c.restore();
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(210,170,120,.35)'; c.fillRect(0, 0, W, H); c.restore();
}

// ---------------------------------------------------------------- Холт: ключ на цепочке, папка в ящик (в тени)
export const keyOnChain = (x, y, s, t) => { const c = S.c, sw = Math.sin(t * 1.6) * .06; c.save(); c.translate(x, y); c.rotate(sw); c.scale(s, s);
  c.strokeStyle = '#b8a060'; c.lineWidth = 3; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(-40, -150); c.quadraticCurveTo(-30, -40, 0, 0); c.moveTo(40, -150); c.quadraticCurveTo(30, -40, 0, 0); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#e8c850'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(0, 18, 14, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#0a0a0a'; ell(0, 18, 5, 5); c.fill(); c.fillStyle = '#e8c850'; c.fillRect(-5, 30, 10, 54); c.strokeRect(-5, 30, 10, 54); c.fillRect(5, 62, 14, 8); c.strokeRect(5, 62, 14, 8); c.fillRect(5, 76, 10, 8); c.strokeRect(5, 76, 10, 8);
  c.restore(); const gl = Math.max(0, Math.sin(t * 2.4)) ** 6; glow(x, y + 55 * s, 90 * s, '#fff0b0', .8 * gl); };
export function holtOffice(t, lt, d) {
  const c = S.c; vgrad(0, 1080, [[0, '#08090c'], [1, '#14110e']], 0, W);
  c.fillStyle = '#1b1f26'; c.fillRect(1180, 160, 560, 420); c.strokeStyle = '#2a2f38'; c.lineWidth = 6; c.strokeRect(1180, 160, 560, 420);   // окно на реактор, отсвет
  glow(1460, 420, 380, '#ff9a30', .18); for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(255,190,100,.5)'; c.fillRect(1230 + k * 86, 470, 30, 40); }
  c.fillStyle = '#2a1f17'; c.fillRect(0, 800, W, 280); c.fillStyle = '#3a2a1e'; rr(200, 700, 1000, 60, 8); c.fill(); c.fillRect(260, 760, 40, 320); c.fillRect(1100, 760, 40, 320);   // стол
  c.fillStyle = '#20262d'; c.strokeStyle = INK; c.lineWidth = 4; rr(1230, 640, 330, 440, 8); c.fill(); c.stroke(); c.fillStyle = '#2c333b'; rr(1250, 680, 290, 170, 6); c.fill(); c.stroke(); c.fillStyle = '#c8a050'; ell(1395, 765, 10, 10); c.fill();   // шкаф с ящиком
  const slide = eOut(clamp((lt - .4) / 1.4)); c.save(); c.translate(lerp(1060, 1380, slide), 700 - 12); c.fillStyle = '#d8c488'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-90, -16, 180, 20); c.strokeRect(-90, -16, 180, 20); c.fillStyle = '#c0302a'; c.font = '20px Anton'; c.fillText('FUEL', -80, -2); c.restore();
  const R = 128, hx = 780, hy = 1130; person2(t, hx, hy, R, CAST.holt, { mood: 'neutral', look: [R * .35, 0], armL: [-.12, .05], armR: [1.38 + .05 * slide, .05] });
  keyOnChain(hx, hy - 3.7 * R, .8, t);
  c.fillStyle = '#e8c850'; ell(1010, 690, 40, 8); c.fill();
  // лампа на столе: свет снизу-слева, лицо в тени
  c.fillStyle = '#2b2f36'; c.fillRect(420, 640, 14, 60); poly([[390, 640], [464, 640], [440, 580], [414, 580]], '#394048', INK, 3); glow(430, 650, 560, '#ffcf88', .6); glow(800, 780, 520, '#ffcf88', .3);
  c.save(); c.globalAlpha = .88; const dg = c.createLinearGradient(0, 330, 0, 560); dg.addColorStop(0, 'rgba(2,2,4,.97)'); dg.addColorStop(.55, 'rgba(2,2,4,.9)'); dg.addColorStop(1, 'rgba(2,2,4,0)'); c.fillStyle = dg; c.fillRect(hx - 260, 250, 520, 310); c.restore();
  dim(.2, '0,0,0');
}
// безликая толпа спиной к нам, смотрит на человека со светом (obey)
export function backs(t, g, st, n, band, xr, R0, seed, o = {}) {
  const pts = scatter(g, n, { band, xRange: xr, w: R0 * 2.3, minGap: .8, seed });
  for (const p of pts) { const R = R0 * p.s, O = look(p.i, seed, rnd(p.i, 7) < .5 ? 'f' : 'm'); if (R < 1.2) continue;
    st.add(p.z, () => person2(t, p.x, p.y, R, O, { back: 1, facing: 1, mood: 'neutral', look: [0, -R * .2], armL: o.armsUp ? [2.8 + noise1(t * 2 + p.i, 1) * .2, .2] : undefined, i: p.i, tilt: 0 }), { kind: 'person', x: p.x, y: p.y, s: p.s }); }
  return pts;
}

// ---------------------------------------------------------------- карта: 900 км по замёрзшему океану
export function mapLine(t, lt, d) {
  const c = S.c, X = lon => (lon + 26) * 50 + 220, Y = lat => (67.2 - lat) * 80 + 20; vgrad(0, 1080, [[0, '#0b1424'], [1, '#13213a']], 0, W);
  c.strokeStyle = 'rgba(160,190,230,.08)'; c.lineWidth = 2; for (let k = 0; k < 20; k++) { c.beginPath(); c.moveTo(k * 100, 0); c.lineTo(k * 100, 1080); c.stroke(); c.beginPath(); c.moveTo(0, k * 80); c.lineTo(W, k * 80); c.stroke(); }
  c.fillStyle = 'rgba(200,225,255,.06)'; for (let k = 0; k < 80; k++) { c.save(); c.translate(rnd(k, 1) * W, 200 + rnd(k, 2) * 800); c.rotate(rnd(k, 3) * 3); c.fillRect(-30, -2, 60, 4); c.restore(); }
  const land = (pts, col) => { c.beginPath(); pts.forEach(([lo, la], i) => i ? c.lineTo(X(lo), Y(la)) : c.moveTo(X(lo), Y(la))); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#e8eef8'; c.lineWidth = 3; c.stroke(); };
  land([[-5, 58.6], [-3, 58.6], [-2, 57.5], [-1.8, 56.1], [-1.5, 55], [0, 53.5], [1.7, 52.8], [1.3, 51.4], [-1, 50.8], [-4.5, 50.3], [-3, 51.5], [-4, 53.3], [-3, 54.8], [-5, 54.8], [-5, 55.7], [-6, 56.5], [-6, 58]], '#26384e');
  land([[-24, 65.5], [-22, 66.4], [-18, 66.2], [-14.5, 66.3], [-13.5, 65], [-14.5, 64.2], [-18, 63.4], [-22, 63.8], [-24, 64.5]], '#26384e');
  c.fillStyle = '#26384e'; for (const [lo, la] of [[-6.9, 62], [-7.1, 62.1], [-6.8, 61.9]]) { ell(X(lo), Y(la), 10, 8); c.fill(); }
  const A = [X(-2.4), Y(56)], F = [X(-6.9), Y(62)], B = [X(-21.9), Y(64.1)], u = clamp((lt - .3) / 2.4), pts = []; for (let k = 0; k <= 60; k++) { const q = k / 60; let p = q < .5 ? [lerp(A[0], F[0], q * 2) + Math.sin(q * 2 * Math.PI) * 30, lerp(A[1], F[1], q * 2)] : [lerp(F[0], B[0], (q - .5) * 2), lerp(F[1], B[1], (q - .5) * 2) + Math.sin((q - .5) * 2 * Math.PI) * -30]; pts.push(p); }
  c.save(); c.setLineDash([22, 16]); c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 12; c.beginPath(); for (let k = 0; k <= u * 60; k++) k ? c.lineTo(pts[k][0], pts[k][1] + 4) : c.moveTo(pts[k][0], pts[k][1] + 4); c.stroke();
  c.strokeStyle = UI.key; c.lineWidth = 9; c.lineDashOffset = -t * 40; c.beginPath(); for (let k = 0; k <= u * 60; k++) k ? c.lineTo(pts[k][0], pts[k][1]) : c.moveTo(pts[k][0], pts[k][1]); c.stroke(); c.restore();
  const hp = pts[Math.min(60, Math.round(u * 60))]; glow(hp[0], hp[1], 60, '#ffd23f', .8); c.fillStyle = '#d8402a'; ell(hp[0], hp[1], 11, 11); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
  glow(B[0], B[1], 150, '#ff8a30', .8); c.fillStyle = '#ffb060'; ell(B[0], B[1], 9, 9); c.fill(); glow(A[0], A[1], 130, '#ffd890', .6); c.fillStyle = '#ffd890'; ell(A[0], A[1], 9, 9); c.fill();
  T('ICELAND', B[0] + 20, B[1] - 60, 54, { fill: '#ffb060', sw: .12, align: 'center' }); T('STATION', A[0] + 40, A[1] - 90, 54, { fill: '#ffd890', sw: .12 }); T('FAROES', F[0] + 20, F[1] - 50, 36, { fill: '#cfe0ff', sw: .12 });
  const v = Math.round(900 * eOut(clamp((lt - .3) / 2.6))); UIX.odometer(W / 2 + 120, 520, 200, v, { fill: UI.key, digits: 3 }); T('KM', W / 2 + 120 + 290, 535, 100, { fill: UI.key, sw: .1 });
  if (lt > 3.1) { const k = spring(lt, 3.1, 3, .4); T('FOR SOMETHING YOU ALREADY HAD', 960, 800, 62, { fill: '#ff6a4a', scale: k, sw: .12 }); }
}

// ---------------------------------------------------------------- шляпа Тома на чёрной воде (воспоминание)
export function hatWater(t, lt, d) {
  const c = S.c; vgrad(0, 1080, [[0, '#04070c'], [.4, '#070d16'], [1, '#02040a']], 0, W);
  for (let k = 0; k < 16; k++) { c.strokeStyle = `rgba(120,160,210,${.05 + .04 * Math.sin(t * .8 + k)})`; c.lineWidth = 2; c.beginPath(); const y = 420 + k * 44; for (let x = -20; x < 1960; x += 20) c.lineTo(x, y + Math.sin(x * .01 + t * .7 + k) * 5); c.stroke(); }
  const sink = clamp((lt - 2.2) / 1.6), hx = 960 + Math.sin(t * .8) * 10, hy = 640 + Math.sin(t * 1.1) * 7 + sink * 90, al = 1 - sink * .85;
  for (let k = 0; k < 4; k++) { const q = ((t * .45 + k / 4) % 1); c.strokeStyle = `rgba(150,190,240,${.35 * (1 - q)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(960, 690, 130 + q * 480, 22 + q * 95, 0, 0, TAU); c.stroke(); }
  c.save(); c.globalAlpha = al; c.translate(hx, hy); c.fillStyle = 'rgba(0,0,0,.5)'; ell(0, 40, 190, 20); c.fill();
  c.fillStyle = '#e8b81c'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(-100, 20); c.bezierCurveTo(-110, -130, 110, -130, 100, 20); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#c8960e'; c.beginPath(); c.moveTo(40, -90); c.bezierCurveTo(100, -70, 100, 0, 100, 20); c.lineTo(30, 20); c.closePath(); c.fill();
  c.fillStyle = '#e8b81c'; c.beginPath(); c.moveTo(-100, 20); c.quadraticCurveTo(-190, 40, -210, 70); c.quadraticCurveTo(-60, 60, 0, 36); c.quadraticCurveTo(100, 60, 200, 56); c.quadraticCurveTo(160, 30, 100, 20); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#7a5a10'; c.lineWidth = 4; c.beginPath(); c.moveTo(-60, 30); c.quadraticCurveTo(-50, 100, -20, 120); c.stroke(); c.restore();
  if (sink > 0) for (let k = 0; k < 14; k++) { const q = ((t * .6 + rnd(k, 3)) % 1); c.fillStyle = `rgba(190,220,250,${.5 * (1 - q) * sink})`; ell(940 + rnd(k, 4) * 60, 700 - q * 60, 3 + rnd(k, 5) * 4, 3 + rnd(k, 5) * 4); c.fill(); }
  add(() => glow(960, 520, 520, '#6a9ad0', .1 + .05 * Math.sin(t)));
  c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(128,128,128,.55)'; c.fillRect(0, 0, W, H); c.restore();
}

// ---------------------------------------------------------------- Исла по ту сторону моря: далёкий огонёк с крошечной фигурой
export function farIsla(t, lt, d) {
  const c = S.c, g = ground({ horizon: 610, y0: 1080, s0: 1.55 }), st = stage();
  vgrad(-300, 612, [[0, '#02030a'], [1, '#10131e']]); stars(t, -300, -300, W + 600, 900, { n: 360, a: .9, seed: 31 });
  vgrad(610, 1080, [[0, '#0e1420'], [1, '#05070c']]); c.strokeStyle = 'rgba(170,200,235,.09)'; c.lineWidth = 2; for (let k = 0; k < 16; k++) { const y0 = 640 + Math.pow(rnd(k, 3), 1.6) * 430, x0 = rnd(k, 4) * 2200 - 200; c.beginPath(); c.moveTo(x0, y0); for (let j = 1; j < 6; j++) c.lineTo(x0 + j * 40, y0 + noise1(k * 9 + j, 5) * 12); c.stroke(); }
  const fx0 = 1560, fy = 606; add(() => { glow(fx0, fy - 4, 160, '#ffd890', .9); glow(fx0, fy - 2, 600, '#ff9a40', .22); }); c.fillStyle = '#10141c'; c.fillRect(fx0 - 120, fy - 6, 240, 8);
  const R = 8; c.save(); person2(t, fx0 + 22, fy, R, CAST.isla, { facing: -1, mood: 'neutral', armR: [2.6 + Math.sin(t * 5) * .3, .2], look: [-1, 0] }); c.restore();
  c.fillStyle = '#ffd890'; ell(fx0 + 6, fy - 20, 4, 4); c.fill();
  // герой на переднем плане, спиной
  st.add(g.z(990), () => hero(520, 990, 60, { view: 'back', facing: 1, lamp: false, tint: ['#10141c', .25], light: .6, mood: 'neutral', age: 1 })); st.flush();
}

// ---------------------------------------------------------------- 4 возраста героя (борода растёт) — «годы идут»
export function ageStrip(t, lt, d) {
  const c = S.c; vgrad(0, 1080, [[0, '#10131c'], [1, '#1c1814']], 0, W); glow(960, 700, 1200, '#ff9a40', .12);
  c.fillStyle = '#16181f'; c.fillRect(0, 900, W, 200);
  const yrs = [['YEAR 1', .0], ['YEAR 3', .3], ['YEAR 6', .65], ['YEAR 10', 1]], R = 112;
  yrs.forEach(([lab, age], i) => { const a = clamp((lt - i * .3) * 5); if (a <= 0) return; const x = 330 + i * 420, k = spring(lt, i * .3, 3, .5);
    c.save(); c.translate(x, 880); c.scale(1, 1); c.globalAlpha = a; hero(0, 0, R * (.9 + .1 * k), { view: 'front', mood: i === 3 ? 'relieved' : 'neutral', lamp: false, age: age + (i ? .05 : 0), blink: 0 }); c.restore();
    T(lab, x, 930, 52, { fill: UI.key, alpha: a, sw: .1 }); });
}
// рост детей на стене: отметки карандашом, дети вытягиваются
export function heightChart(t, lt, d) {
  const c = S.c; vgrad(0, 1080, [[0, '#4a382c'], [1, '#6a5242']], 0, W); c.fillStyle = 'rgba(0,0,0,.14)'; for (let x = 0; x < W; x += 110) c.fillRect(x, 0, 3, 1080); vgrad(940, 1080, [[0, '#2c211a'], [1, '#150f0c']], 0, W);
  c.fillStyle = '#d9d1bf'; c.strokeStyle = INK; c.lineWidth = 5; c.fillRect(560, 130, 40, 830); c.fillRect(1400, 130, 40, 830); c.fillRect(560, 100, 880, 40); c.strokeRect(560, 100, 880, 40);     // косяк
  glow(1000, 300, 900, '#ffb060', .2);
  const GY = 950, base = 104, u = eIO(clamp(lt / (d - .3)));
  const marks = [[.18, 'Y1'], [.42, 'Y4'], [.68, 'Y7'], [.95, 'Y10']];
  for (const [at, lab] of marks) { if (u < at - .02) continue; const hA = base * .9 * (lerp(.6, .98, at)) * 5.5, hB = base * .9 * (lerp(.5, .94, at)) * 5.5; c.strokeStyle = '#d6c8a0'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(1000 - 150, GY - hA); c.lineTo(1000 - 90, GY - hA); c.stroke(); c.beginPath(); c.moveTo(1000 + 90, GY - hB); c.lineTo(1000 + 150, GY - hB); c.stroke(); T(lab, 1000 - 190, GY - hA, 30, { fill: '#d6c8a0', sw: .1, shadow: false }); T(lab, 1000 + 190, GY - hB, 30, { fill: '#d6c8a0', sw: .1, shadow: false }); }
  person2(t, 1000 - 170, GY, base * lerp(.6, .98, u) * .9, CAST.kidA, { mood: 'happy', i: 3, look: [0, 0] }); person2(t, 1000 + 170, GY, base * lerp(.5, .94, u) * .9, CAST.kidB, { mood: 'happy', i: 4, look: [0, 0] });
  c.fillStyle = '#d6b050'; c.fillRect(1480, 150, 90, 800); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(1480, 150, 90, 800); for (let k = 0; k <= 40; k++) { c.beginPath(); c.moveTo(1480, 950 - k * 20); c.lineTo(1480 + (k % 5 === 0 ? 50 : 26), 950 - k * 20); c.stroke(); }   // линейка
}
// воскресное радио: герой (старше) с наушниками, календарь SUN
export function sundayRadio(t, lt, d, tx = 1) {
  const c = S.c; vgrad(0, 1080, [[0, '#33261e'], [1, '#4a382c']], 0, W); glow(1500, 400, 900, '#ff9a40', .25); vgrad(850, 1080, [[0, '#2a1d16'], [1, '#150f0c']], 0, W);
  c.fillStyle = '#e8e2d0'; c.strokeStyle = INK; c.lineWidth = 5; rr(400, 260, 340, 330, 14); c.fill(); c.stroke(); c.fillStyle = '#b8302a'; rr(400, 260, 340, 76, 14); c.fill(); c.stroke(); T('SUN', 570, 298, 52, { shadow: false, sw: .08 }); T('7', 570, 440, 170, { fill: '#2a2a2a', stroke: '#e8e2d0', sw: .02, shadow: false }); c.strokeStyle = '#d0201f'; c.lineWidth = 7; ell(570, 440, 98, 98); c.stroke();
  c.fillStyle = '#6a4a2e'; c.fillRect(600, 780, 1100, 40); c.fillRect(660, 820, 40, 260); c.fillRect(1600, 820, 40, 260);
  hero(1020, 1135, 150, { view: 'front', mood: 'happy', lamp: false, age: .9, armL: [-.9, .6], armR: [.9, -.7] });
  const hx = 1020, hy = 1135 - 4.95 * 150; c.strokeStyle = '#1a1a1a'; c.lineWidth = 10; c.beginPath(); c.arc(hx, hy + 16, 164, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = '#2a2d30'; rr(hx + s * 160 - 20, hy - 6, 40, 70, 14); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); }
  radioSet(t, 1380, 780, 1.6, { on: 1, pulse: 1 }); T('COME HOME', 1380, 290, 80, { fill: UI.key, sw: .12, alpha: clamp((lt - tx) * 3) }); T("WHEN IT'S LIGHT", 1380, 380, 80, { fill: UI.key, sw: .12, alpha: clamp((lt - tx - .5) * 3) });
}
// наручные часы 12:00 в варежке на рукаве героя
export function watch12(t, lt, d) {
  const c = S.c; vgrad(0, 1080, [[0, '#06080e'], [1, '#12151d']], 0, W); stars(t, 0, 0, W, 600, { n: 120, a: .5 });
  c.save(); c.translate(1000, 620); c.rotate(-.35); c.strokeStyle = INK; c.lineWidth = 6; c.fillStyle = '#2f6468'; rr(-700, -150, 900, 300, 130); c.fill(); c.stroke(); c.fillStyle = '#234c50'; c.fillRect(-700, 40, 900, 110);
  c.fillStyle = '#16181b'; rr(-110, -170, 300, 340, 40); c.fill(); c.stroke(); c.fillStyle = '#0a1010'; rr(-80, -130, 240, 260, 24); c.fill();
  const sec = Math.floor(lt * 1.5), tt = 59 - 3 + sec; let txt = '11:59'; if (lt > 2.2) txt = '12:00'; glow(40, 0, 220, '#aef0ff', .4);
  T(txt, 40, -30, 96, { fill: '#aef0ff', stroke: '#0a1010', sw: .02, shadow: false }); T(lt > 2.2 ? '00' : String(57 + Math.min(2, Math.floor(lt / .7))).padStart(2, '0'), 40, 56, 56, { fill: '#6fe0ff', stroke: '#0a1010', sw: .02, shadow: false });
  c.fillStyle = '#f4f8f9'; rr(200, -110, 260, 230, 80); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.restore();
}
// свет Солнца идёт 8:20 -> таймер возвращается (зеркало хука)
export function sunTimer(t, lt, d) {
  const c = S.c; spaceBg(t); const u = clamp((lt - .4) / Math.max(1, d - 1.2)), sx = 330, ex = 1560, y = 500;
  sun(t, sx, y, 190); earth(t, ex, y, 120, {});
  const txt = '8:20';
  add(() => { for (let k = 0; k < 9; k++) { const q = (u * 1 - k * .045); if (q < 0 || q > 1) continue; const px = lerp(sx + 200, ex - 130, q); glow(px, y + (k % 3 - 1) * 20, 60, '#ffe08a', .85); } c.strokeStyle = 'rgba(255,220,130,.25)'; c.lineWidth = 6; c.beginPath(); c.moveTo(sx + 200, y); c.lineTo(lerp(sx + 200, ex - 130, u), y); c.stroke(); });
  c.fillStyle = 'rgba(4,6,12,.7)'; rr(660, 130, 600, 190, 30); c.fill(); c.strokeStyle = u >= 1 ? UI.good : '#cfe0ff'; c.lineWidth = 6; c.stroke();
  T(txt, 960, 224, 170, { fill: u >= 1 ? UI.good : '#fff', sw: .06, shadow: false }); T('LIGHT LEFT THE SUN 8 MIN 20 SEC AGO', 960, 380, 40, { fill: '#cfe0ff', sw: .1 });
  if (u >= 1) { const k = clamp((lt - (d - .8)) * 4); glow(ex, y, 420 * k, '#fff0b0', .8 * k); }
}
// финальная карточка: вопрос в комментарии
export function finalCard(t, lt, d) {
  const c = S.c; c.fillStyle = '#050505'; c.fillRect(0, 0, W, H); stars(t, 0, 0, W, H, { n: 160, a: .35, seed: 4 }); glow(960, 1200, 1100, '#ffb050', .2 * clamp(lt / 2));
  const k1 = spring(lt, .1, 2.6, .45), k2 = spring(lt, .5, 2.6, .45);
  T('WAS LEAVING', 960, 330, 230, { scale: .6 + .4 * k1, alpha: clamp(lt * 5), sw: .08 }); T('A MISTAKE?', 960, 560, 230, { fill: UI.key, scale: .6 + .4 * k2, alpha: clamp((lt - .4) * 5), sw: .08 });
  const a = clamp((lt - 1.4) * 3); c.save(); c.globalAlpha = a; for (const [x, lab, col] of [[640, 'YES', '#d0201f'], [1280, 'NO', '#2f6fb5']]) { c.fillStyle = col; rr(x - 150, 700, 300, 110, 55); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); T(lab, x, 758, 80, { sw: .06, shadow: false }); } c.restore();
  T('TELL ME IN THE COMMENTS', 960, 900, 62, { fill: '#e8e2d0', alpha: clamp((lt - 2.2) * 3), sw: .1 });
}
// лицо с улыбкой в тёплом свете (финал)
export function warmFace(t, lt, d, camFn) {
  const k = clamp(lt / 2.5);
  camFn(lt, d, () => { const c = S.c; vgrad(-300, 1080, [[0, mixC('#1a3a6a', '#4a98e8', k)], [1, mixC('#2a4a7a', '#d6edfc', k)]]); glow(300, 120, 1500, '#fff0b0', .5 + .5 * k); add(() => { for (let r = 0; r < 7; r++) { c.strokeStyle = `rgba(255,240,190,${.07 * k})`; c.lineWidth = 60; c.beginPath(); c.moveTo(300, 120); c.lineTo(300 + Math.cos(.2 + r * .22) * 2600, 120 + Math.sin(.2 + r * .22) * 2600); c.stroke(); } });
    hero(W / 2, 560 + 4.95 * 175, 175, { view: 'front', mood: 'happy', lamp: false, age: 1, tint: ['#ffd890', .12 + .1 * k], rim: { c: '#fff0c0', a: .9 * k, dir: [-1, -.5], w: .1 }, });
    glow(W / 2 - 80, 560 + 4.95 * 175 - 4.95 * 175 + 80, 520, '#ffe9b0', .3 * k); });
}

// ---------------------------------------------------------------- группа, идущая ОТ нас (вид со спины): к воротам / к стене
const AWAY = [{ id: 'student1', dx: -2.3, dy: 26, sc: 1, O: STUD1 }, { id: 'nurse', dx: 2.1, dy: 18, sc: 1, O: CAST.nurse }, { id: 'mother', dx: -1.1, dy: 52, sc: 1, O: CAST.mother },
  { id: 'kidA', dx: .9, dy: 46, sc: .6, O: CAST.kidA }, { id: 'kidB', dx: -.1, dy: 66, sc: .5, O: CAST.kidB }, { id: 'student2', dx: 2.9, dy: 62, sc: 1, O: STUD2 }];
export function partyAway(st, g, t, o = {}) {
  const hx = o.x ?? 960, hy = o.y ?? 900, sH = g.s(hy), mH = 123 * sH, RH = 36 * sH, ph = (R, off) => (o.dist ?? 0) / (4.4 * R) + off, mv = o.moving ?? true, sp = o.spread ?? 1;
  st.add(g.z(hy), () => { const pose = mv ? walkPose(ph(RH, 0), .8) : {}; hero(hx, hy - (pose.bob || 0), RH, { view: 'back', mood: 'neutral', lamp: true, beam: null, light: .8, tint: o.tint, age: o.age, ...(mv ? { legL: pose.legL, legR: pose.legR, armL: pose.armL, armR: pose.armR } : {}) }); }, { kind: 'hero', x: hx, y: hy, s: sH });
  AWAY.forEach((r, i) => { const y = hy + r.dy * sH * 1.3, s = g.s(y), R = 36 * s * r.sc, x = hx + r.dx * mH * sp;
    st.add(g.z(y), () => person2(t, x, y, R, r.O, { back: 1, mood: 'neutral', i: i + 1, ...(mv ? { walk: ph(R, i * .31), k: .7 } : {}), look: [0, -R * .1] }), { kind: 'person', x, y, s, small: r.sc < 1 }); });
}

// ---------------------------------------------------------------- гарнитура Фрейи (надеть поверх лица-куклы): X,Y — ноги, R — радиус головы
export function headset(X, Y, R) {
  const c = S.c, hy = Y - 4.95 * R; c.save(); c.strokeStyle = '#1a1c20'; c.lineWidth = R * .13; c.lineCap = 'round'; c.beginPath(); c.arc(X, hy - R * .05, R * 1.02, Math.PI * 1.08, Math.PI * 1.98); c.stroke();
  c.fillStyle = '#23272d'; c.strokeStyle = INK; c.lineWidth = R * .05; rr(X - R * 1.18, hy - R * .3, R * .3, R * .62, R * .1); c.fill(); c.stroke();
  c.strokeStyle = '#1a1c20'; c.lineWidth = R * .07; c.beginPath(); c.moveTo(X - R * 1.05, hy + R * .3); c.quadraticCurveTo(X - R * .9, hy + R * .85, X - R * .3, hy + R * .78); c.stroke(); c.fillStyle = '#23272d'; ell(X - R * .26, hy + R * .78, R * .1, R * .08); c.fill();
  c.fillStyle = '#ff3a2a'; ell(X - R * 1.03, hy - R * .15, R * .04, R * .04); c.fill(); c.restore();
}
// «каждый новый человек отнимает тепло»: дом с тёплым светом, шкала тепла падает, люди заходят
export function heatInfo(t, lt, d) {
  const c = S.c; vgrad(0, 1080, [[0, '#0b0f1a'], [1, '#12182a']], 0, W);
  const n = Math.min(9, Math.floor(lt * 2.6)), heat = clamp(1 - n * .1);
  c.fillStyle = '#2a3140'; c.strokeStyle = INK; c.lineWidth = 6; c.fillRect(500, 430, 920, 380); c.strokeRect(500, 430, 920, 380); poly([[460, 430], [960, 250], [1460, 430]], '#3a2c30', INK, 6);
  glow(960, 620, 700, '#ff9a40', .5 * heat + .08); c.fillStyle = mixC('#2a3a5a', '#ffd890', heat); c.fillRect(540, 480, 840, 280);
  for (let k = 0; k < 9; k++) { const q = k < n ? 1 : 0, x = 600 + k * 90, y = 710; if (!q) continue; c.fillStyle = '#10141c'; ell(x, y - 130, 22, 22); c.fill(); c.fillRect(x - 16, y - 108, 32, 100); }
  c.fillStyle = '#10141c'; c.fillRect(870, 640, 180, 170); T('1 MORE PERSON', 960, 130, 76, { fill: '#cfe0ff', sw: .1 }); T('= LESS HEAT', 960, 205, 76, { fill: '#ff8a5a', sw: .1 });
  rr(560, 880, 800, 56, 28); c.fillStyle = '#0a0d14'; c.fill(); c.strokeStyle = '#cfe0ff'; c.lineWidth = 5; c.stroke(); c.save(); rr(566, 886, 788 * heat, 44, 22); c.clip(); const g = c.createLinearGradient(566, 0, 1354, 0); g.addColorStop(0, '#4ab0ff'); g.addColorStop(1, '#ff7a30'); c.fillStyle = g; c.fillRect(560, 880, 800, 56); c.restore(); T('HEAT', 480, 908, 40, { fill: '#cfe0ff', sw: .1 });
}
// у стены с монитором «FUEL: 3 MONTHS», люди спиной
export function fuelBoard(t, lt, d) {
  const c = S.c, g = ground({ horizon: 560, y0: 1080, s0: 1.55 }), st = stage(); vgrad(0, 560, [[0, '#0a0c10'], [1, '#161a20']], 0, W); vgrad(560, 1080, [[0, '#1a1d22'], [1, '#0a0b0e']], 0, W);
  c.fillStyle = '#0a0c10'; rr(560, 130, 800, 400, 20); c.fill(); c.strokeStyle = '#3a4048'; c.lineWidth = 10; c.stroke(); const fl = .75 + .25 * Math.sin(t * 7); glow(960, 330, 800, '#ff3a20', .35 * fl);
  T('FUEL:', 960, 220, 90, { fill: '#ff6a4a', sw: .04, shadow: false }); T('3 MONTHS', 960, 380, 150, { fill: '#ff2a1a', sw: .04, shadow: false, scale: 1 + .04 * Math.sin(t * 7) });
  backs(t, g, st, 34, [700, 1040], [100, 1820], 36, 5, {}); st.flush(); add(() => glow(960, 700, 1100, '#ff3a20', .14 * fl));
}
// толпа в темноте смотрит на человека с лампой (Холт); raise 0..1 — лампа поднята
export function darkCrowd(t, lt, d, raise = 0, camFn) {
  const c = S.c, g = ground({ horizon: 520, y0: 1080, s0: 1.55 }), st = stage(); vgrad(-300, 520, [[0, '#02030a'], [1, '#0a0c14']]); vgrad(520, 1080, [[0, '#0e1118'], [1, '#05060a']]);
  backs(t, g, st, 64, [640, 1060], [-100, 2000], 36, 9, { armsUp: raise > .5 }); 
  const hx = 960, hy = 600, sH = g.s(hy), R = 36 * sH * 1.0;
  st.add(g.z(hy) - .2, () => { c.fillStyle = '#2a2420'; c.fillRect(hx - 60, hy - 18, 120, 18); person2(t, hx, hy - 18, R, CAST.holt, { mood: 'neutral', look: [0, 0], armR: [2.7 * raise + .2, .1], i: 3 }); const lx = hx + R * .7, ly = hy - 18 - R * (1.2 + 3.5 * raise + 1.4); c.fillStyle = '#e8c850'; c.fillRect(lx - 7, ly - 6, 14, 22);
    add(() => { glow(lx, ly, 900 * (.5 + .5 * raise) + 200, '#ffd890', .95); glow(lx, ly, 160, '#fff6d8', 1); }); });
  st.flush();
  S.c.save(); darkness(.93 - .12 * raise, [{ x: 960, y: 620, r: 850 + 250 * raise, a: 1 }, { x: 960, y: 580, r: 260, a: .8 }], '2,3,8'); S.c.restore();
}

// младший показывает на оранжевое небо: дети и мама спереди, рука поднимается; свет справа растёт
export function pointKid(t, lt, d, tp = 1) {
  const c = S.c, k = clamp((lt - tp - .2) / 2.2), up = eOut(clamp((lt - tp) / .5));
  iceField(t, { glow: .15 + .5 * k, gx: 1900, far: .8, hole: false, snow: 1 }); dim(.15);
  const Y = 1120, look = R => [R * .28 * clamp(lt - tp + .3), -R * .12 * clamp(lt - tp + .3)];
  person2(t, 430, Y, 140, CAST.mother, { mood: 'tired', look: look(150), armL: [-.1, 0], armR: [.12, 0], i: 2 });
  person2(t, 780, Y, 150 * .6, CAST.kidA, { mood: 'tired', look: look(90), armL: [-.15, 0], armR: [.15, 0], i: 3 });
  person2(t, 1180, Y, 150 * .5, CAST.kidB, { mood: lt > tp ? 'scared' : 'tired', look: look(75), armL: [-.15, 0], armR: [lerp(.15, 1.95, up), lerp(0, .0, up)], i: 4 });
  { const R = 75, x = 1180, s0 = lerp(.15, 1.95, up), P = (px, py, a, l) => [px + Math.sin(a) * l, py + Math.cos(a) * l], sh = [x + R * .57, Y - R * 3.6], el = P(sh[0], sh[1], s0, R * .95), hd = P(el[0], el[1], s0, R * .9);
    if (up > .05) { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, col] of [[R * .3, INK], [R * .2, '#d86a9a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(...sh); c.lineTo(...el); c.lineTo(...hd); c.stroke(); } c.fillStyle = '#f4f4f1'; c.strokeStyle = INK; c.lineWidth = R * .06; ell(hd[0], hd[1], R * .21, R * .21); c.fill(); c.stroke(); c.restore(); } }
  hero(1620, Y, 150, { view: 'front', mood: 'tired', lamp: true, look: look(150), light: .8, tint: ['#ff7a22', .18 * k] });
  for (const [x, R] of [[430, 140], [780, 90], [1180, 75], [1620, 150]]) breath(t, x + R * 1.0, Y - 4.4 * R, R / 120, 1, x | 0);
  glow(1900, 640, 900, '#ff8a30', .55 * k);
  if (up > .3) { const R = 75, hx = 1180 + R * .57 + Math.sin(1.95) * R * 1.85, hy = Y - R * 3.6 + Math.cos(1.95) * R * 1.85, a = clamp((lt - tp - .4) / .4); c.save(); c.globalAlpha = a; c.strokeStyle = UI.key; c.lineWidth = 8; c.setLineDash([22, 16]); c.lineDashOffset = -t * 60; c.beginPath(); c.moveTo(hx + 30, hy - 8); c.lineTo(1860, 700); c.stroke(); c.setLineDash([]); c.fillStyle = UI.key; c.beginPath(); c.moveTo(1890, 690); c.lineTo(1850, 668); c.lineTo(1852, 722); c.closePath(); c.fill(); c.restore(); }
}

// сплит: слева герой у окна в Исландии, справа Исла на станции у радио, между ними чёрное море
export function splitSea(t, lt, d) {
  const c = S.c, X0 = 760, X1 = 1160;
  vgrad(0, 1080, [[0, '#020308'], [1, '#05070c']], 0, W);
  c.strokeStyle = 'rgba(150,180,230,.1)'; c.lineWidth = 2; for (let k = 0; k < 18; k++) { c.beginPath(); const y = 380 + k * 38; for (let x = X0; x <= X1; x += 16) c.lineTo(x, y + Math.sin(x * .02 + t * .8 + k) * 4); c.stroke(); }
  c.save(); c.setLineDash([14, 18]); c.lineDashOffset = -t * 30; c.strokeStyle = 'rgba(255,210,120,.55)'; c.lineWidth = 4; c.beginPath(); c.moveTo(X0 - 40, 640); c.quadraticCurveTo(960, 590, X1 + 40, 640); c.stroke(); c.restore();
  // слева: комната, окно, герой спиной
  c.save(); c.beginPath(); c.rect(0, 0, X0, H); c.clip(); vgrad(0, 1080, [[0, '#2a1f1a'], [1, '#150f0c']], 0, X0); glow(380, 500, 520, '#ff9a40', .25);
  c.fillStyle = '#d9d1bf'; c.fillRect(120, 150, 520, 600); vgrad(166, 734, [[0, '#04060c'], [.8, '#0a0c16'], [1, '#2a140c']], 134, 492); stars(t, 134, 166, 492, 300, { n: 30, a: .6, seed: 8 }); glow(380, 730, 300, '#ff8a30', .5); c.strokeStyle = '#d9d1bf'; c.lineWidth = 10; c.beginPath(); c.moveTo(380, 160); c.lineTo(380, 740); c.stroke();
  c.fillStyle = '#b9b1a0'; c.fillRect(100, 750, 560, 22); hero(380, 1130, 120, { view: 'back', lamp: false, tint: ['#10141c', .25], light: .6, age: .2 }); c.restore();
  T('ICELAND', 380, 90, 56, { fill: '#ffb060', sw: .12 });
  // справа: станция, радиорубка, Исла
  c.save(); c.beginPath(); c.rect(X1, 0, W - X1, H); c.clip(); vgrad(0, 1080, [[0, '#2a323c'], [1, '#12161c']], X1, W - X1); glow(1540, 520, 560, '#ffcf88', .3);
  c.fillStyle = '#3a2a1e'; c.fillRect(X1, 880, W - X1, 200); c.fillStyle = '#5a4030'; c.fillRect(1340, 840, 540, 36); c.fillRect(1380, 876, 30, 204); c.fillRect(1820, 876, 30, 204);
  radioSet(t, 1740, 840, 1.5, { on: 1, pulse: .6 });
  person2(t, 1500, 1060, 105, CAST.isla, { mood: 'neutral', look: [18, 0], armR: [2.4, .5], i: 2 }); headset(1500, 1060, 105); c.restore();
  T('STATION', 1540, 90, 56, { fill: '#ffd890', sw: .12 });
}
