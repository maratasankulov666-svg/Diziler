// Локации части 2 ep04 (АЭС на берегу после погасания Солнца): общие хелперы, актёры, снаружи, ворота, коридор, кабинет Холта,
// дверь STORE 4, теплица, радиорубка, щитовая, больничное крыло. Всё детерминировано от t, глубина — через stage()/ground().
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, fbm1, spring, wobble, ell, rr, rgba, mixC, glow, puff, stars, snow, motes, hero, handPos, stage, ground, crowd, personDraw, look, CAST, walkPose, darkness, beam } from './kit.js';
import { drawStick } from '../../styles/stick/stickman.js';
export const W = 1920, H = 1080, INK = '#0b0d12';

// ------------------------------------------------------------------ общие хелперы рисования
export function vgrad(y0, y1, a, b, x0 = 0, x1 = W) { const c = S.c, g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
export function pool(x, y, rx, ry, col, a) {   // световое пятно на земле/полу
  if (a <= 0) return; const c = S.c; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, rgba(col, a)); g.addColorStop(.55, rgba(col, a * .4)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
}
export function cone(x, y, x1, x2, yb, col, a) {   // конус света от лампы (x,y) на пол между x1..x2 на высоте yb
  const c = S.c; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, y, 0, yb); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, a * .12));
  c.fillStyle = g; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.lineTo(x2, yb); c.lineTo(x1, yb); c.closePath(); c.fill(); c.restore();
}
export function steam(t, x, y, w, h, { n = 16, seed = 1, speed = .22, warm = '#ffcf90', cold = '#9fb4cc', a = .5 } = {}) {   // пар, подсвеченный снизу
  const c = S.c; c.save();
  for (let i = 0; i < n; i++) {
    const ph = ((t * speed + i / n + rnd(i, seed) * .13) % 1), px = x + noise1(t * .35 + i * 2.3, seed) * w * .35 * ph + (rnd(i, seed + 2) - .5) * w * .3 * ph, py = y - ph * h, r = w * (.18 + ph * .6) * (.7 + rnd(i, seed + 3) * .6);
    const al = a * Math.sin(Math.PI * Math.min(1, ph * 1.05)) * (1 - ph * .4), col = mixC(warm, cold, clamp(ph * 1.3));
    const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, rgba(col, al)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(px - r, py - r, r * 2, r * 2);
  }
  c.restore();
}
export function breathPuff(t, x, y, R, seed = 1, a = .5) {   // пар изо рта: 2 клуба, расплываются вверх
  const c = S.c; for (let k = 0; k < 2; k++) { const ph = ((t * .55 + k * .5 + rnd(seed, 4) * 2) % 1); if (ph > .9) continue; const px = x + ph * R * 1.4 + Math.sin(t + k) * R * .1, py = y - ph * R * 1.2, r = R * (.16 + ph * .5);
    c.fillStyle = `rgba(235,244,255,${a * (1 - ph) * .7})`; ell(px, py, r, r * .8); c.fill(); }
}
export function frostEdge(x, y, w, a = .5, dir = 1) {   // снежная шапка/иней по верхней кромке
  const c = S.c; c.fillStyle = `rgba(235,244,252,${a})`; c.beginPath(); c.moveTo(x, y); for (let i = 0; i <= 12; i++) c.lineTo(x + w * i / 12, y - 3 - Math.abs(Math.sin(i * 1.9 + x)) * 7 * dir); c.lineTo(x + w, y + 5); c.lineTo(x, y + 5); c.closePath(); c.fill();
}
// затемнение вокруг точки: «Холт всегда чуть в тени» (мягкий тёмный пузырь поверх сцены, рисовать после актёра)
export function shadowOn(x, y, r, a = .5) { if (a <= 0) return; const c = S.c, g = c.createRadialGradient(x, y, r * .15, x, y, r); g.addColorStop(0, `rgba(2,3,8,${a})`); g.addColorStop(1, 'rgba(2,3,8,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
// блик на ключе: звёздочка-«искра»
export function glint(t, x, y, s = 1, seed = 2) {
  const k = Math.pow(Math.max(0, Math.sin(t * 2.3 + seed)), 6), a = .35 + .65 * k, c = S.c; glow(x, y, 26 * s, '#ffe9a8', .55 * a);
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,244,200,${.9 * a})`; c.lineWidth = 2 * s; const L = 15 * s * (.6 + k);
  c.beginPath(); c.moveTo(x - L, y); c.lineTo(x + L, y); c.moveTo(x, y - L); c.lineTo(x, y + L); c.stroke(); c.restore();
}

// ------------------------------------------------------------------ актёры
// who: 'hero' | ключ CAST | объект-одежда | 'crowdN'. Масштаб из ground(): R = 36 * g.s(y) * sc.
// o: face ±1, view (hero), mood, walk (фаза в циклах), k (амплитуда шага), lamp, beam, armL/armR/legL/legR, lean, propL/propR, back, alpha, sc, kind, cold (пар изо рта), bias, breath
const SC = { kidA: .62, kidB: .52 };
export function actor(st, g, who, x, y, o = {}) {
  const s = g.s(y), sc = o.sc ?? SC[who] ?? 1, R = 36 * s * sc; if (R < 1.6) return;
  const isH = who === 'hero', O = isH ? null : (typeof who === 'string' ? CAST[who] : who);
  st.add(g.z(y) + (o.bias || 0), () => {
    const t = S.t, c = S.c; let yy = y, pose = {};
    if (o.walk != null) { const w = walkPose(o.walk, o.k ?? 1); pose = { legL: w.legL, legR: w.legR, armL: w.armL, armR: w.armR }; yy -= w.bob * R / 36; }
    if (o.armL) pose.armL = o.armL; if (o.armR) pose.armR = o.armR; if (o.legL) pose.legL = o.legL; if (o.legR) pose.legR = o.legR;
    if (isH) hero(x, yy, R, { view: o.view || 'front', facing: o.face || 1, mood: o.mood || 'neutral', lamp: o.lamp, beam: o.beam, beamLen: o.beamLen, lean: o.lean, tilt: o.tilt, propL: o.propL, propR: o.propR, vel: o.vel, tint: o.tint, rim: o.rim, light: o.light, alpha: o.alpha, age: o.age, look: o.look, blink: o.blink, lift: o.lift, ...pose });
    else if (o.armL || o.armR || o.legL || o.legR || o.propL || o.propR || o.lean || o.tilt || o.walk != null) {
      c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha; if (o.face === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
      drawStick(c, x, yy, R, { outfit: O, mood: o.mood || 'neutral', look: o.look || [0, 0], blink: o.blink || 0, lean: o.lean || 0, tilt: o.tilt, back: o.back, ponySw: Math.sin(t * 3 + x) * .2, armL: pose.armL || [-.15, 0], armR: pose.armR || [.15, 0], legL: pose.legL, legR: pose.legR, propL: o.propL, propR: o.propR }); c.restore();
    } else personDraw(t, x, yy, R, O, { i: Math.round(x), mood: o.mood, facing: o.face || 1, look: o.look || [(o.face || 1) * R * .1, 0], alpha: o.alpha, back: o.back });
    if (o.wrap) { c.save(); c.fillStyle = o.wrap; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, R * .07); c.beginPath(); c.roundRect(x - R * .95, yy - R * 3.9, R * 1.9, R * 2.9, R * .55); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.22)'; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - R * .9, yy - R * 3.9 + i * R * .7); c.lineTo(x + R * .9, yy - R * 3.9 + i * R * .7); c.stroke(); } c.restore(); }
    if (o.torch && isH) { const hp = handPos(R, o.view || 'front', 1, pose.armR || [.12, -.05], o.face || 1), hx = x + hp[0], hy = yy + hp[1], a = o.torch.ang ?? 0;
      c.save(); c.translate(hx, hy); c.rotate(a); c.fillStyle = '#1a1c20'; c.fillRect(-R * .2, -R * .13, R * .6, R * .26); c.fillStyle = '#ffe9a0'; c.fillRect(R * .4, -R * .17, R * .12, R * .34); c.restore();
      beam(t, hx + Math.cos(a) * R * .5, hy + Math.sin(a) * R * .5, a, o.torch.len ?? R * 20, o.torch.half ?? .2, { a: o.torch.a ?? .6, motesN: 40 }); glow(hx + Math.cos(a) * R * .55, hy + Math.sin(a) * R * .55, R * 1.2, '#fff2c0', .6); }
    if (o.after) o.after(x, yy, R);
    if (o.cold) breathPuff(t, x + (o.face === -1 ? -1 : 1) * R * .45, yy - R * 4.6, R, Math.round(x), .5);
  }, { kind: o.kind || (isH ? 'hero' : 'person'), x, y, s });
  return { R, s };
}
// несколько человек сразу из ряда [{who,x,y,o}]
export const actors = (st, g, list) => list.forEach(a => actor(st, g, a.who, a.x, a.y, a.o || {}));
export const handS = (x, y, R, side, [s, e]) => { const sh = [x + side * R * .57, y - R * 3.6], el = [sh[0] + Math.sin(s) * R * .95, sh[1] + Math.cos(s) * R * .95]; return [el[0] + Math.sin(s + e) * R * .9, el[1] + Math.cos(s + e) * R * .9]; };

// ------------------------------------------------------------------ СНАРУЖИ: АЭС на берегу ночью
const SKY = '#02040a';
export function sky(t, o = {}) {
  const c = S.c, hz = o.hz ?? 640; vgrad(0, hz, SKY, o.low || '#0b1626'); stars(t, 0, 0, W, hz - 40, { n: o.stars ?? 300, a: .95 });
  // место Солнца: чёрный диск без звёзд с тонким еле заметным кольцом
  if (o.hole !== false) { const hx = o.hx ?? 1560, hy = o.hy ?? 190, r = 74; c.fillStyle = '#000'; ell(hx, hy, r, r); c.fill(); c.strokeStyle = 'rgba(190,205,235,.16)'; c.lineWidth = 3; ell(hx, hy, r + 3, r + 3); c.stroke(); }
}
export function seaStrip(t, y0, y1, o = {}) {
  const c = S.c; vgrad(y0, y1, '#04080f', '#02040a'); const lights = o.lights || [[700, '#ffd9a0'], [1100, '#ffe0b0'], [1500, '#ffd9a0']];
  for (const [x, col] of lights) for (let i = 0; i < 9; i++) { const yy = y0 + 6 + i * (y1 - y0) / 10, w = 40 + i * 16 + Math.sin(t * 1.2 + i + x) * 12; c.fillStyle = rgba(col, .2 - i * .018); c.fillRect(x - w / 2 + Math.sin(t * .8 + i * 1.7) * 14, yy, w, 2.2); }
  c.fillStyle = 'rgba(190,210,235,.05)'; for (let i = 0; i < 24; i++) c.fillRect(rnd(i, 3) * W, y0 + 4 + rnd(i, 5) * (y1 - y0 - 8), 40 + rnd(i, 7) * 80, 1.5);
}
export function dome(x, base, w, h, o = {}) {   // купол реактора + цилиндр
  const c = S.c, cyl = h * .45, top = base - cyl - h; c.save();
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#2c3646'); g.addColorStop(.35, '#58667a'); g.addColorStop(.7, '#3c485a'); g.addColorStop(1, '#222a37'); c.fillStyle = g;
  c.beginPath(); c.moveTo(x - w / 2, base); c.lineTo(x - w / 2, base - cyl); c.bezierCurveTo(x - w / 2, top - h * .32, x + w / 2, top - h * .32, x + w / 2, base - cyl); c.lineTo(x + w / 2, base); c.closePath(); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.clip(); c.strokeStyle = 'rgba(10,14,22,.5)'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.ellipse(x, base - cyl - h * .02, w / 2 * (1 - i * .01), h * .13 * i / 2 + 8, 0, 0, Math.PI); c.stroke(); }
  for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(x + i * w * .105, base); c.lineTo(x + i * w * .105, base - cyl); c.stroke(); }
  const lg = c.createLinearGradient(0, base - cyl - h, 0, base); lg.addColorStop(0, 'rgba(255,230,180,0)'); lg.addColorStop(1, `rgba(255,220,160,${o.lit ?? .5})`); c.fillStyle = lg; c.fillRect(x - w / 2, base - cyl - h, w, cyl + h);   // подсветка снизу прожекторами
  c.restore(); frostEdge(x - w * .22, top + h * .08, w * .44, .55);
  const on = Math.sin(S.t * 3.2) > 0; glow(x, top - h * .26 + 4, 40, '#ff3020', on ? .8 : .25); c.fillStyle = on ? '#ff5a40' : '#7a2018'; ell(x, top - h * .26 + 4, 5, 5); c.fill();
}
export function hall(x0, x1, base, h, o = {}) {   // турбинный зал: длинный корпус с рядом окон
  const c = S.c, t = S.t; vgrad(base - h, base, '#3a4558', '#1b222d', x0, x1); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x0, base - h, x1 - x0, h);
  c.fillStyle = '#262e3b'; c.fillRect(x0 - 8, base - h - 14, x1 - x0 + 16, 16); frostEdge(x0 - 8, base - h - 14, x1 - x0 + 16, .6);
  const n = Math.floor((x1 - x0) / 58); for (let i = 0; i < n; i++) { const wx = x0 + 22 + i * 58, k = o.win ?? 1, fl = .9 + .1 * Math.sin(t * 9 + i);
    c.fillStyle = mixC('#10151d', o.winC || '#ffd88a', k * fl); c.fillRect(wx, base - h * .78, 30, h * .34); glow(wx + 15, base - h * .6, 46, '#ffd88a', .16 * k); }
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let x = x0 + 120; x < x1; x += 232) { c.beginPath(); c.moveTo(x, base - h); c.lineTo(x, base); c.stroke(); }
  c.fillStyle = '#10141b'; c.fillRect(x0 + (x1 - x0) * .4, base - h * .34, 90, h * .34);   // ворота зала
  for (let i = 0; i < 14; i++) { const ix = x0 + 20 + i * ((x1 - x0 - 40) / 13), il = 10 + rnd(i, 4) * 22; c.fillStyle = 'rgba(220,235,250,.75)'; c.beginPath(); c.moveTo(ix - 3, base - h + 2); c.lineTo(ix + 3, base - h + 2); c.lineTo(ix, base - h + 2 + il); c.fill(); }   // сосульки
}
export function floodPole(t, x, yb, h, o = {}) {   // прожекторная мачта: блок ламп, ореол, конус на землю
  const c = S.c, k = o.k ?? 1, top = yb - h; c.fillStyle = '#12161d'; c.fillRect(x - 4, top, 8, h);
  c.fillStyle = '#1b2029'; c.fillRect(x - 40, top - 22, 80, 26); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x - 40, top - 22, 80, 26);
  for (let i = 0; i < 4; i++) { c.fillStyle = mixC('#40464f', '#fffbe8', k); ell(x - 28 + i * 18.7, top - 9, 7, 7); c.fill(); }
  glow(x, top - 9, 230 * k, '#fff0c8', .55 * k); glow(x, top - 9, 70, '#ffffff', .8 * k);
  const sp = o.spread ?? 230; cone(x, top, x - sp, x + sp, yb + (o.reach ?? 0), '#ffeec8', .16 * k); pool(x, yb + (o.reach ?? 0) * .6, sp * 1.1, sp * .24, '#fff0cc', .32 * k);
}
export function fence(st, g, yF, x0, x1, o = {}) {   // сетчатый забор вдоль линии yF с воротами (gx, gw, open 0..1)
  const gx = o.gx ?? 960, gw = o.gw ?? 250, op = o.open ?? 0, hF = o.h ?? 170, lit = o.lit ?? .5;
  st.add(g.z(yF), () => {
    const c = S.c, s = g.s(yF), post = 70 * s / .465 * .8 + 40; c.save(); c.lineCap = 'round';
    const seg = (a, b) => {
      c.fillStyle = `rgba(30,40,55,.2)`; c.fillRect(a, yF - hF, b - a, hF);
      c.strokeStyle = `rgba(190,205,225,${.22 + .18 * lit})`; c.lineWidth = 1.2; c.beginPath();
      for (let x = a - hF; x < b + hF; x += 16) { const xa = Math.max(a, x), xb = Math.min(b, x + hF); if (xb <= xa) continue; c.moveTo(xa, yF - hF + (xa - x)); c.lineTo(xb, yF - hF + (xb - x)); c.moveTo(xa, yF - (xa - x)); c.lineTo(xb, yF - (xb - x)); } c.stroke();
    };
    const ranges = [[x0, gx - gw / 2], [gx + gw / 2 + 0, x1]]; for (const [a, b] of ranges) if (b > a) seg(a, b);
    c.strokeStyle = '#8a95a6'; c.lineWidth = 4; for (const [a, b] of ranges) { c.beginPath(); c.moveTo(a, yF - hF); c.lineTo(b, yF - hF); c.stroke(); }
    c.strokeStyle = '#3a4350'; c.lineWidth = 2; for (const [a, b] of ranges) for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(a, yF - hF - 6 - k * 0); c.lineTo(b, yF - hF - 14); c.stroke(); break; }   // колючка
    c.fillStyle = '#9aa6b8'; for (let x = x0; x <= x1; x += 120) { if (x > gx - gw / 2 - 4 && x < gx + gw / 2 + 4) continue; c.fillRect(x - 3, yF - hF - 10, 6, hF + 10); }
    // ворота: створка уезжает вправо
    const sh = gw * op, x = gx - gw / 2 + sh; vgrad(yF - hF + 10, yF, '#2a3340', '#161b24', x, x + gw); c.strokeStyle = '#a9b4c6'; c.lineWidth = 3; c.strokeRect(x, yF - hF + 10, gw, hF - 10);
    c.strokeStyle = 'rgba(180,195,215,.35)'; c.lineWidth = 2; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(x + i * gw / 8, yF - hF + 10); c.lineTo(x + i * gw / 8, yF); c.stroke(); }
    c.fillStyle = '#c8d0dc'; c.fillRect(gx - gw / 2 - 8, yF - hF - 12, 10, hF + 12); c.fillRect(gx + gw / 2 - 2, yF - hF - 12, 10, hF + 12);   // стойки ворот
    c.fillStyle = '#d63a2a'; c.fillRect(x + gw * .4, yF - hF * .6, gw * .2, 6); c.restore();
    if (lit > .2) { c.fillStyle = `rgba(255,240,200,.08)`; c.fillRect(x0, yF - 3, x1 - x0, 4); }
  }, { kind: 'fence', y: yF, s: g.s(yF), big: true });
}
// вся станция: o.zoomOnly не нужен — камера снаружи фреймит через flat(). o.act(st,g) — люди; o.gate открытие ворот; o.steam интенсивность
export function plant(t, o = {}) {
  const c = S.c, g = ground({ horizon: 640, y0: 1040, s0: 1 }), st = stage(), hz = 640;
  sky(t, { hz }); seaStrip(t, 560, hz + 6);
  // дальний берег и сам комплекс на линии горизонта
  c.fillStyle = '#05080e'; c.beginPath(); c.moveTo(0, hz + 6); for (let x = 0; x <= W; x += 60) c.lineTo(x, hz - 14 - Math.abs(noise1(x * .01, 2)) * 22); c.lineTo(W, hz + 6); c.fill();
  steam(t, 1560, hz - 250, 150, 520, { seed: 2, a: .6 * (o.steam ?? 1), n: 20 }); steam(t, 1180, hz - 170, 110, 330, { seed: 7, a: .4 * (o.steam ?? 1), n: 14 });
  dome(640, hz + 10, 380, 250, { lit: .55 }); hall(860, 1500, hz + 10, 210, { win: 1 });
  c.fillStyle = '#2c3441'; c.fillRect(1540, hz - 300, 56, 310); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(1540, hz - 300, 56, 310); c.fillStyle = '#c93a2a'; for (let i = 0; i < 4; i++) c.fillRect(1540, hz - 300 + i * 78, 56, 18);   // труба
  glow(1568, hz - 2, 260, '#ffd090', .55 * (o.steam ?? 1));                                         // пар подсвечен снизу
  for (const x of [260, 1020, 1760]) floodPole(t, x, 740, 360, { k: o.flood ?? 1, spread: 260, reach: 40 });
  snowGround(t, hz + 6, H);
  pool(640, hz + 40, 520, 70, '#ffe2a8', .3); pool(1180, hz + 40, 720, 70, '#ffe2a8', .3);
  // будка охраны у ворот
  const gy = 800; st.add(g.z(gy) + .01, () => { const x = 1330; vgrad(gy - 96, gy, '#2a3240', '#161c26', x, x + 130); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, gy - 96, 130, 96); c.fillStyle = '#ffd88a'; c.fillRect(x + 14, gy - 76, 70, 34); glow(x + 49, gy - 59, 120, '#ffd88a', .3); frostEdge(x - 6, gy - 96, 142, .6); }, { kind: 'hut', y: gy, s: g.s(gy), big: true });
  fence(st, g, gy, 0, W, { gx: 1190, gw: 150, open: o.gate ?? 0, h: 110 });
  if (o.act) o.act(st, g); st.flush();
  snow(t, { n: o.snowN ?? 160, a: .85, seed: 3, wind: 0, speed: 85, size: 2.4 });
  return g;
}
export function snowGround(t, y0, y1, o = {}) {
  const c = S.c; vgrad(y0, y1, o.a || '#1a2434', o.b || '#0b111b'); c.fillStyle = 'rgba(220,235,250,.07)'; for (let i = 0; i < 60; i++) { const x = rnd(i, 4) * W, y = y0 + 6 + Math.pow(rnd(i, 5), 1.5) * (y1 - y0); c.fillRect(x, y, 30 + rnd(i, 6) * 120 * ((y - y0) / (y1 - y0) + .2), 2 + (y - y0) / 60); }
}
// ------------------------------------------------------------------ ВОРОТА: вид снаружи ('out': за забором светится станция) и изнутри ('in': за забором тёмная равнина с людьми)
export function gateView(t, o = {}) {
  const c = S.c, side = o.side || 'out', hz = 520, g = ground({ horizon: hz, y0: 1040, s0: 1.1 }), st = stage(), yF = o.yF ?? 740, gx = o.gx ?? 960;
  if (side === 'out') {
    sky(t, { hz, hx: 1620, hy: 130, hole: true }); seaStrip(t, 470, hz + 4, { lights: [[600, '#ffd9a0'], [1250, '#ffd9a0']] });
    c.fillStyle = '#05080e'; c.fillRect(0, hz - 4, W, 10); steam(t, 1480, hz - 150, 120, 330, { seed: 2, a: .5 * (o.steam ?? 1), n: 14 });
    dome(480, hz + 6, 300, 200, { lit: .6 }); hall(720, 1380, hz + 6, 170, { win: 1 });
    c.fillStyle = '#2c3441'; c.fillRect(1430, hz - 240, 44, 250); c.fillStyle = '#c93a2a'; for (let i = 0; i < 3; i++) c.fillRect(1430, hz - 240 + i * 80, 44, 16);
    glow(1452, hz, 220, '#ffd090', .5);
    snowGround(t, hz, H, { a: '#1c2738', b: '#0c121c' }); pool(960, hz + 60, 900, 80, '#ffe2a8', .26);
    floodPole(t, 220, yF + 14, 300, { spread: 240 }); floodPole(t, 1700, yF + 14, 300, { spread: 240 });
  } else {
    vgrad(0, hz, SKY, '#071022'); stars(t, 0, 0, W, hz, { n: 280, a: .95 }); c.fillStyle = '#000'; ell(1500, 150, 70, 70); c.fill(); c.strokeStyle = 'rgba(190,205,235,.16)'; c.lineWidth = 3; ell(1500, 150, 73, 73); c.stroke();
    vgrad(hz, H, '#101a28', '#0a1019'); c.fillStyle = '#05080e'; c.fillRect(0, hz - 2, W, 6);
    c.fillStyle = 'rgba(220,235,250,.06)'; for (let i = 0; i < 40; i++) c.fillRect(rnd(i, 4) * W, hz + 8 + Math.pow(rnd(i, 5), 1.4) * 260, 40 + rnd(i, 6) * 160, 2 + rnd(i, 5) * 4);
    // свет прожекторов падает на толпу у забора (от зрителя)
    pool(gx, yF - 40, 900, 120, '#fff0cc', .26);
  }
  const hut = o.hut !== false; if (hut && side === 'out') st.add(g.z(yF - 4) + .01, () => { const x = gx + 220; vgrad(yF - 150, yF - 14, '#2a3240', '#161c26', x, x + 150); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, yF - 150, 150, 136); c.fillStyle = '#ffd88a'; c.fillRect(x + 16, yF - 120, 82, 40); glow(x + 57, yF - 100, 140, '#ffd88a', .32); frostEdge(x - 6, yF - 150, 162, .6); }, { kind: 'hut', y: yF - 4, s: g.s(yF), big: true });
  fence(st, g, yF, 0, W, { gx, gw: o.gw ?? 250, open: o.open ?? 0, h: 190, lit: side === 'in' ? .9 : .4 });
  if (o.act) o.act(st, g); st.flush();
  if (side === 'in') { floodPole(t, 70, 1010, 900, { spread: 240, reach: 0, k: 1 }); }
  snow(t, { n: o.snowN ?? 150, a: .85, seed: 5, wind: 0, speed: 85, size: 2.6 });
  return g;
}

// ------------------------------------------------------------------ ИНТЕРЬЕРЫ: общие куски
function floor(hz, a, b, o = {}) {
  const c = S.c; vgrad(hz, H, a, b); c.strokeStyle = o.line || 'rgba(0,0,0,.22)'; c.lineWidth = 2;
  for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(960 + i * 40, hz); c.lineTo(960 + i * (o.spread ?? 190), H); c.stroke(); }
  for (let i = 1; i < 7; i++) { const y = hz + Math.pow(i / 7, 1.8) * (H - hz); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
}
function strip(t, x, y, w, col = '#fff6e0', a = 1, fl = 0) {   // потолочный светильник-панель с ореолом
  const c = S.c, k = a * (1 - fl * (Math.sin(t * 40 + x) > .7 ? .6 : 0)); c.fillStyle = mixC('#2a2f38', col, k); c.fillRect(x - w / 2, y, w, 10); glow(x, y + 6, w * .9, col, .36 * k); pool(x, y + 130, w * .9, 40, col, .12 * k);
}
function pipes(y, col = '#3b4452', n = 2) { const c = S.c; for (let i = 0; i < n; i++) { c.fillStyle = col; c.fillRect(0, y + i * 22, W, 14); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, y + i * 22 + 2, W, 3); } for (let x = 100; x < W; x += 340) { c.fillStyle = '#242b36'; c.fillRect(x, y - 4, 10, n * 22 + 8); } }
function doorArt(x, y, w, h, o = {}) {   // обычная дверь с табличкой и световой щелью; o.lit
  const c = S.c; vgrad(y - h, y, o.col || '#5a4a38', o.col2 || '#3a2f24', x, x + w); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y - h, w, h);
  c.fillStyle = '#c9b88a'; ell(x + w * .82, y - h * .45, 5, 5); c.fill(); if (o.num) { c.fillStyle = '#d8d2c0'; c.fillRect(x + w * .25, y - h * .82, w * .5, h * .12); outlined2(o.num, x + w / 2, y - h * .76, h * .09); }
  if (o.lit) { c.fillStyle = rgba('#ffe2a0', o.lit * .7); c.fillRect(x + 2, y - 4, w - 4, 4); glow(x + w / 2, y, w * 1.4, '#ffe2a0', .16 * o.lit); }
}
function outlined2(s, x, y, sz, fill = '#20242c') { const c = S.c; c.save(); c.font = `${sz}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(s, x, y); c.restore(); }
export function sleeper(st, g, x, y, col = '#c8312b', o = {}) {   // лежит на матрасе (голова слева): одеяло, подушка, голова
  const s = g.s(y); if (s < .05) return; st.add(g.z(y), () => {
    const c = S.c, R = 36 * s * (o.sc ?? 1), t = S.t, br = Math.sin(t * 1.6 + x) * R * .04; c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, R * .1, R * 3.9, R * .5, 0, 0, TAU); c.fill();
    c.fillStyle = o.mat || '#8c93a0'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, R * .07); c.beginPath(); c.roundRect(-R * 3.6, -R * .55, R * 7.2, R * .6, R * .2); c.fill(); c.stroke();
    c.fillStyle = '#eee6d8'; c.beginPath(); c.roundRect(-R * 3.5, -R * 1.25, R * 1.5, R * .8, R * .3); c.fill(); c.stroke();
    c.fillStyle = o.skin || '#eceae4'; c.beginPath(); c.arc(-R * 2.7, -R * 1.3, R * .72, 0, TAU); c.fill(); c.stroke(); c.fillStyle = o.hair || '#3a2418'; c.beginPath(); c.arc(-R * 2.8, -R * 1.55, R * .62, Math.PI, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = Math.max(1.2, R * .06); c.beginPath(); c.moveTo(-R * 2.95, -R * 1.25); c.lineTo(-R * 2.7, -R * 1.25); c.stroke();
    c.fillStyle = col; c.beginPath(); c.moveTo(-R * 2.0, -R * .55 - br); c.bezierCurveTo(-R * 1.6, -R * 1.5 - br, R * 1.2, -R * 1.45 - br, R * 3.4, -R * .55); c.lineTo(R * 3.4, -R * .1); c.lineTo(-R * 2.0, -R * .1); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-R * 1.5 + i * R * .9, -R * .5); c.lineTo(-R * 1.3 + i * R * .9, -R * 1.3 - br * .5); c.stroke(); }
    if (o.z !== false) { const k = (t * .5 + x) % 2; c.fillStyle = `rgba(255,255,255,${.7 * (1 - k / 2)})`; c.font = `${R * .7}px Anton`; c.fillText('z', -R * 2.0 + k * R * .3, -R * 2.2 - k * R * .8); }
    c.restore(); }, { kind: 'sleeper', x, y, s });
}
function stdNoise() { }

// ------------------------------------------------------------------ КОРИДОР с людьми (тёплый, жилой)
export function corridor(t, o = {}) {
  const c = S.c, hz = 560, g = ground({ horizon: hz, y0: 1040, s0: 1.15 }), st = stage(), w = o.warm ?? 1;
  vgrad(0, hz, '#59606c', '#6e7683'); pipes(46, '#3b4452', 3); c.fillStyle = '#7b8392'; c.fillRect(0, 330, W, 8);   // стена, трубы, плинтус-полоса
  c.fillStyle = '#4a515d'; c.fillRect(0, 470, W, hz - 470);
  floor(hz, '#8a7c66', '#4e4535', { line: 'rgba(0,0,0,.18)' });
  for (let i = 0; i < 6; i++) { const x = 170 + i * 330; doorArt(x, hz, 120, 270, { lit: w, num: ['101', '102', '104', '105', '107', '108'][i] }); if (i % 2) { c.fillStyle = '#c9c2a8'; c.fillRect(x + 180, 330, 100, 70); c.fillStyle = '#3a4a6a'; c.fillRect(x + 190, 340, 40, 28); c.fillStyle = '#c8312b'; c.fillRect(x + 240, 345, 30, 20); } }
  for (let i = 0; i < 7; i++) strip(t, 120 + i * 290, 30, 150, '#fff3d8', w, o.flicker || 0);
  // табло температуры на стене — ощущение «тепло»
  if (o.therm) { c.fillStyle = '#12161d'; rr(1590, 180, 200, 100, 10); c.fill(); outlined2('+21°C', 1690, 232, 58, '#7dff9a'); glow(1690, 232, 160, '#7dff9a', .18); }
  pool(960, 700, 1200, 90, '#ffe9b8', .2 * w);
  if (o.act) o.act(st, g); st.flush();
  if (w > 0) { c.fillStyle = `rgba(255,190,110,${.05 * w})`; c.fillRect(0, 0, W, H); }
  return g;
}
export function stairwell(t, o = {}) {   // лестничная клетка сбоку: два марша, дети бегут вверх-вниз
  const c = S.c, st = stage(); vgrad(0, H, '#4a515d', '#2f353f'); c.fillStyle = '#58606c'; c.fillRect(0, 0, 160, H); c.fillRect(W - 160, 0, 160, H);
  for (let i = 0; i < 5; i++) strip(t, 400 + i * 280, 40, 130, '#fff3d8', 1, o.flicker || 0);
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3; for (let x = 160; x < W - 160; x += 160) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  // марш: ступени по диагонали (низ слева -> верх справа), второй марш зеркально выше
  const flight = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n), sw = (x1 - x0) / n; c.fillStyle = '#6b7381'; c.fillRect(x, y, sw + 2, 16); c.fillStyle = '#383e49'; c.fillRect(x, y + 16, sw + 2, (y0 - y1) / n + 4); }
    c.strokeStyle = '#8a95a6'; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, y0 - 150); c.lineTo(x1, y1 - 150); c.stroke(); for (let i = 0; i <= n; i += 2) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 150); c.lineWidth = 3; c.stroke(); } };
  flight(220, 900, 1700, 560, 14); flight(1700, 560, 220, 240, 14);
  c.fillStyle = '#6b7381'; c.fillRect(1640, 556, 200, 16); c.fillRect(100, 236, 200, 16);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 920, W, 160); c.fillStyle = '#6b7381'; c.fillRect(0, 904, W, 18);
  const fg = { s: () => 1.1, z: y => 4000 - y }; if (o.act) o.act(st, fg); st.flush();
  c.fillStyle = 'rgba(255,190,110,.05)'; c.fillRect(0, 0, W, H);
}

// ------------------------------------------------------------------ КАБИНЕТ ХОЛТА
export function storeDoorArt(t, x, y, w, h, o = {}) {   // стальная дверь «STORE 4»: заклёпки, жёлто-чёрная полоса, табличка, замок
  const c = S.c, op = o.open || 0; c.save(); c.fillStyle = '#10141a'; c.fillRect(x - 14, y - h - 14, w + 28, h + 14); c.strokeStyle = '#3a424e'; c.lineWidth = 6; c.strokeRect(x - 14, y - h - 14, w + 28, h + 14);
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#59626f'); g.addColorStop(.5, '#7c8695'); g.addColorStop(1, '#4b5360'); c.fillStyle = g; c.fillRect(x, y - h, w, h);
  c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(x, y - h, w, h);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; c.strokeRect(x + w * .1, y - h * .92, w * .8, h * .38); c.strokeRect(x + w * .1, y - h * .46, w * .8, h * .42);
  c.fillStyle = '#8f99a8'; for (let i = 0; i < 8; i++) for (const yy of [y - h + h * .04, y - h * .04]) { ell(x + w * .08 + i * w * .84 / 7, yy, w * .014 + 1, w * .014 + 1); c.fill(); }
  for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(40,24,12,.18)'; c.fillRect(x + rnd(i, 3) * w * .9, y - h * (.2 + rnd(i, 5) * .7), 3 + rnd(i, 7) * 6, h * (.05 + rnd(i, 9) * .12)); }   // потёки ржавчины
  c.save(); c.beginPath(); c.rect(x + w * .05, y - h * .2, w * .9, h * .09); c.clip(); for (let i = -10; i < 20; i++) { c.fillStyle = i % 2 ? '#e8b923' : '#17191d'; c.beginPath(); c.moveTo(x + i * w * .06, y - h * .11); c.lineTo(x + i * w * .06 + w * .06, y - h * .11); c.lineTo(x + i * w * .06 + w * .12, y - h * .2); c.lineTo(x + i * w * .06 + w * .06, y - h * .2); c.fill(); } c.restore();
  c.fillStyle = '#d8d2c0'; c.fillRect(x + w * .22, y - h * .86, w * .56, h * .24); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x + w * .22, y - h * .86, w * .56, h * .24);
  outlined2('STORE', x + w / 2, y - h * .8, h * .09, '#14171d'); outlined2('4', x + w / 2, y - h * .68, h * .13, '#c8312b');
  c.fillStyle = '#22262d'; rr(x + w * .66, y - h * .45, w * .2, h * .12, 5); c.fill(); c.strokeStyle = '#9aa4b2'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#05070a'; ell(x + w * .76, y - h * .39, w * .02, w * .02); c.fill(); c.fillRect(x + w * .755, y - h * .39, w * .01, h * .035);   // замок
  if (o.lamp !== false) { const a = .7 + .3 * Math.sin(t * 2.4); glow(x + w / 2, y - h - 30, w * 1.3, '#ff3a20', .1 * a); }
  c.restore();
}
function windowNight(x, y, w, h, t, o = {}) {   // окно на ночную станцию: прожектор, падающий снег, звёзды
  const c = S.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); vgrad(y, y + h, '#02040a', '#0a1424', x, x + w); stars(t, x, y, w, h, { n: 40, a: .8 });
  glow(x + w * .7, y + h * .25, w * .7, '#fff0c8', .4); c.fillStyle = 'rgba(240,248,255,.85)'; for (let i = 0; i < 26; i++) { const sx = x + rnd(i, 3) * w, sy = y + (rnd(i, 4) * h + t * 70 * (.5 + rnd(i, 5))) % h; ell(sx, sy, 1.8, 1.8); c.fill(); }
  if (o.frost) { c.fillStyle = 'rgba(210,230,250,.18)'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(235,245,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(x + (i % 2) * w, y + h); c.lineTo(x + w * (.2 + rnd(i, 4) * .6), y + h * (.4 + rnd(i, 6) * .5)); c.stroke(); } }
  c.restore(); c.strokeStyle = '#1a1e26'; c.lineWidth = 10; c.strokeRect(x, y, w, h); c.lineWidth = 5; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
}
export function office(t, o = {}) {
  const c = S.c, hz = 600, g = ground({ horizon: hz, y0: 1040, s0: 1.2 }), st = stage(), dk = o.dark ?? .0;
  vgrad(0, hz, '#2e3a38', '#3d4a47'); c.fillStyle = '#1f2927'; c.fillRect(0, 440, W, 12); floor(hz, '#3a2f26', '#1c1712', { line: 'rgba(0,0,0,.3)', spread: 150 });
  windowNight(120, 120, 380, 300, t, { frost: true });
  // карта побережья с булавками и календарь с вычеркнутыми днями
  c.fillStyle = '#d9d2bd'; c.fillRect(640, 140, 300, 220); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(640, 140, 300, 220); c.strokeStyle = '#5b7a96'; c.lineWidth = 3; c.beginPath(); c.moveTo(660, 280); c.bezierCurveTo(740, 240, 700, 180, 800, 200); c.bezierCurveTo(880, 220, 860, 300, 920, 320); c.stroke(); c.fillStyle = '#c8312b'; ell(790, 210, 6, 6); c.fill();
  c.fillStyle = '#e8e2d0'; c.fillRect(1000, 160, 170, 200); c.strokeStyle = INK; c.strokeRect(1000, 160, 170, 200); c.strokeStyle = '#c8312b'; c.lineWidth = 3; for (let i = 0; i < 24; i++) { const cx = 1015 + (i % 6) * 25, cy = 200 + Math.floor(i / 6) * 34; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 16, cy + 22); c.moveTo(cx + 16, cy); c.lineTo(cx, cy + 22); c.stroke(); }
  c.fillStyle = '#e8e2d0'; ell(1260, 210, 54, 54); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(1260, 210); c.lineTo(1260 + Math.sin(t * .05) * 28, 210 - 28); c.moveTo(1260, 210); c.lineTo(1285, 225); c.stroke();   // часы
  c.fillStyle = '#26302d'; c.fillRect(1340, 330, 120, 270); c.strokeStyle = INK; c.strokeRect(1340, 330, 120, 270); for (let i = 0; i < 3; i++) { c.fillStyle = '#323d3a'; c.fillRect(1348, 340 + i * 86, 104, 76); c.fillStyle = '#9aa4a0'; c.fillRect(1386, 374 + i * 86, 28, 8); }   // шкаф
  storeDoorArt(t, 1560, hz, 260, 430, { lamp: true });
  if (o.act) o.act(st, g); 
  // стол: поверх ног Холта (ставится в очередь глубины)
  const dy = 760; st.add(g.z(dy), () => {
    const x = 560, w = 760; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x + w / 2, dy + 72, w * .6, 26, 0, 0, TAU); c.fill();
    vgrad(dy - 70, dy - 52, '#6e4a2c', '#5a3b22', x, x + w); c.fillStyle = '#3f2a1a'; c.fillRect(x, dy - 52, w, 120); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, dy - 70, w, 138);
    for (let i = 0; i < 2; i++) { c.strokeStyle = '#25190f'; c.strokeRect(x + 24 + i * 340, dy - 40, 320, 96); c.fillStyle = '#c9a23a'; c.fillRect(x + 164 + i * 340, dy - 6, 40, 8); }
    if (o.clip !== false) { c.save(); c.translate(x + 150, dy - 76); c.rotate(-.12); c.fillStyle = '#8a6a3a'; c.fillRect(-40, -52, 80, 56); c.fillStyle = '#f0ead8'; c.fillRect(-34, -46, 68, 46); c.fillStyle = '#9aa'; for (let i = 0; i < 5; i++) c.fillRect(-28, -38 + i * 8, 40 + (i % 2) * 10, 2); c.restore(); }
    c.fillStyle = '#e8e2d0'; c.fillRect(x + w - 150, dy - 100, 70, 36); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x + w - 150, dy - 100, 70, 36);
    const lx = x + w - 60; c.strokeStyle = '#1a1c20'; c.lineWidth = 6; c.beginPath(); c.moveTo(lx, dy - 70); c.lineTo(lx - 20, dy - 128); c.lineTo(lx - 60, dy - 140); c.stroke(); c.fillStyle = '#1e5a3a'; c.beginPath(); c.moveTo(lx - 80, dy - 138); c.lineTo(lx - 40, dy - 138); c.lineTo(lx - 30, dy - 118); c.lineTo(lx - 90, dy - 118); c.closePath(); c.fill(); c.stroke();
    cone(lx - 60, dy - 118, lx - 160, lx + 40, dy - 60, '#ffe2a0', .22 * (o.lamp ?? 1)); glow(lx - 60, dy - 120, 160, '#ffd890', .4 * (o.lamp ?? 1)); if (o.onDesk) o.onDesk(x, dy - 70, w);
  }, { kind: 'desk', y: dy, s: g.s(dy), big: true });
  st.flush(); darkness(dk, [{ x: 800, y: 560, r: 600, a: .5 }]);
  c.fillStyle = 'rgba(255,200,120,.04)'; c.fillRect(0, 0, W, H);
  return g;
}
export function storeDoorScene(t, o = {}) {   // коридор перед дверью: голая лампочка, тёмные углы, красная лампа
  const c = S.c, hz = 620, g = ground({ horizon: hz, y0: 1040, s0: 1.3 }), st = stage(); vgrad(0, hz, '#232a31', '#313943'); floor(hz, '#2c2a28', '#14120f', { line: 'rgba(0,0,0,.35)', spread: 220 });
  pipes(60, '#2a313b', 3); c.fillStyle = '#3d4552'; c.fillRect(0, 590, W, 14);
  storeDoorArt(t, 760, hz + 14, 400, 520, { lamp: true });
  const fl = o.flick ? (Math.sin(t * 31) > .85 ? .5 : 1) : 1; c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.moveTo(960, 0); c.lineTo(960, 70); c.stroke(); c.fillStyle = '#ffe9a8'; ell(960, 82, 14, 14); c.fill();
  glow(960, 82, 380, '#ffe0a0', .38 * fl); cone(960, 82, 640, 1280, hz + 200, '#ffe0a0', .14 * fl); pool(960, hz + 170, 460, 70, '#ffe0a0', .26 * fl);
  if (o.act) o.act(st, g); st.flush();
  c.save(); const vg = c.createRadialGradient(960, 520, 200, 960, 540, 1100); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${o.dark ?? .6})`); c.fillStyle = vg; c.fillRect(0, 0, W, H); c.restore();
  motes(t, 560, 150, 800, 700, { n: 50, a: .5, seed: 8 });
  return g;
}

// ------------------------------------------------------------------ ТЕПЛИЦА в турбинном зале
// o.lit 0..1 — доля включённых ламп (слева направо), o.grow 0..1 — рост рассады, o.dead 0..1 — увядание/иней
export function tray(st, g, x, y, o = {}) {   // лоток с землёй и рассадой на бетоне (глубина по y)
  const s = g.s(y); st.add(g.z(y) - .001, () => {
    const c = S.c, w = 150 * s * (o.sc ?? 1), h = 26 * s, gr = o.grow ?? 1, dd = o.dead || 0; c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 4 * s, w * .6, 8 * s, 0, 0, TAU); c.fill();
    c.fillStyle = '#4a3a2c'; c.strokeStyle = INK; c.lineWidth = Math.max(1, 2 * s); c.beginPath(); c.roundRect(-w / 2, -h, w, h, 3); c.fill(); c.stroke(); c.fillStyle = '#2a1f17'; c.fillRect(-w / 2 + 3, -h + 2, w - 6, 5 * s);
    const n = 9; for (let i = 0; i < n; i++) { const px = -w / 2 + 12 * s + i * (w - 24 * s) / (n - 1), hh = (6 + rnd(i, o.seed || 3) * 14) * s * 2.2 * gr * (1 - dd * .6), sw = Math.sin(S.t * 1.3 + i) * 1.5 * s;
      c.strokeStyle = mixC('#2fa84a', '#8a8f70', dd); c.lineWidth = Math.max(1.2, 2.2 * s); c.beginPath(); c.moveTo(px, -h); c.quadraticCurveTo(px + sw, -h - hh * .6, px + sw * 1.4 + (i % 2 ? 4 : -4) * s * gr, -h - hh); c.stroke();
      c.fillStyle = mixC('#58d86a', '#a8a888', dd); if (gr > .15) { ell(px + sw * 1.4 + (i % 2 ? 4 : -4) * s * gr, -h - hh, 4.5 * s * gr, 3 * s * gr); c.fill(); } }
    if (dd > .3) { c.fillStyle = `rgba(230,242,252,${.5 * dd})`; c.fillRect(-w / 2, -h - 18 * s, w, 20 * s); }
    c.restore(); }, { kind: 'tray', x, y, s });
}
export function growLight(t, x, y, len, k, col = '#c060ff') {   // подвесная лампа (на цепях от потолка), ореол + конус вниз
  const c = S.c; c.strokeStyle = '#2a2f38'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - len / 2 + 6, 0); c.lineTo(x - len / 2 + 6, y); c.moveTo(x + len / 2 - 6, 0); c.lineTo(x + len / 2 - 6, y); c.stroke();
  const fl = k >= 1 ? 1 : k * (Math.sin(t * 30 + x) > -.2 ? 1 : .3); c.fillStyle = mixC('#2a2f38', '#f4e8ff', fl); c.fillRect(x - len / 2, y, len, 9);
  if (fl > .05) { glow(x, y + 5, len * .9, col, .5 * fl); cone(x, y + 8, x - len * .9, x + len * .9, y + 8 + len * 1.7, col, .2 * fl); }
}
export function greenhouse(t, o = {}) {
  const c = S.c, hz = 520, g = ground({ horizon: hz, y0: 1040, s0: 1.15 }), st = stage(), lit = o.lit ?? 1, gr = o.grow ?? 1, dd = o.dead || 0;
  vgrad(0, hz, '#1e2630', '#2c3644'); c.fillStyle = '#161c25'; c.fillRect(0, 0, W, 60);
  for (let x = 60; x < W; x += 240) { c.fillStyle = '#3a4452'; c.fillRect(x, 60, 28, hz - 60); c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x + 4, 60, 6, hz - 60); }
  c.fillStyle = '#4d5766'; c.fillRect(0, 150, W, 14); c.fillStyle = '#9aa3b0'; for (let x = 20; x < W; x += 70) c.fillRect(x, 150, 4, 14);   // подкрановый путь
  for (let i = 0; i < 6; i++) windowNight(120 + i * 300, 80, 110, 60 + (i % 2) * 0, t);
  // турбина-генератор: длинный корпус с секциями и толстыми трубами
  const tx0 = 260, tx1 = 1660; vgrad(300, 480, '#56606f', '#2d3542', tx0, tx1); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(tx0, 300, tx1 - tx0, 180);
  for (let x = tx0 + 120; x < tx1; x += 175) { c.fillStyle = '#3a4351'; c.fillRect(x, 290, 26, 200); c.strokeRect(x, 290, 26, 200); }
  c.fillStyle = '#3a4351'; c.fillRect(tx0 - 40, 360, 40, 90); c.fillRect(tx1, 360, 40, 90); c.fillStyle = '#c04a2a'; c.fillRect(tx0 + 60, 262, 260, 40); c.strokeRect(tx0 + 60, 262, 260, 40);
  c.strokeStyle = '#4c566a'; c.lineWidth = 16; c.beginPath(); c.moveTo(tx0 + 380, 300); c.lineTo(tx0 + 380, 200); c.lineTo(tx0 + 900, 200); c.lineTo(tx0 + 900, 300); c.stroke();
  c.fillStyle = '#1a2029'; c.fillRect(0, hz - 14, W, 14); floor(hz, '#3b4048', '#1a1d22', { line: 'rgba(0,0,0,.3)' });
  // лампы: ряд за рядом, зажигаются слева направо по o.lit
  const rows = [[hz + 110, 170, 280], [hz + 230, 230, 420], [hz + 400, 320, 600]];
  rows.forEach(([yy, len, ly], r) => { const n = 5 - r; for (let i = 0; i < n; i++) { const lx = 200 + (i + (r % 2) * .5) * (W - 280) / (n - .5), k = clamp(lit * (n + 2) - i * 1.0 - r * .3); growLight(t, lx, ly - 120 - r * 20, len * .9, k, i % 2 ? '#c060ff' : '#e8d8ff'); } });
  // лотки в 3 рядов по глубине
  [[hz + 70, 7, 7], [hz + 170, 6, 8], [hz + 290, 5, 9], [hz + 440, 4, 10]].forEach(([yy, n, sd], r) => { for (let i = 0; i < n; i++) { const x = 140 + (i + (r % 2) * .5) * (W - 240) / (n - .5); tray(st, g, x, yy, { grow: gr * (.5 + rnd(i + r * 7, 4) * .5), dead: dd, seed: sd + i }); } });
  if (lit > .1) { pool(960, hz + 140, 1100, 90, '#c88cff', .2 * lit); pool(960, hz + 320, 1300, 120, '#e8d8ff', .16 * lit); }
  if (o.act) o.act(st, g); st.flush();
  if (lit > .1) { c.fillStyle = `rgba(160,80,255,${.05 * lit})`; c.fillRect(0, 0, W, H); }
  if (lit < 1) darkness(.55 * (1 - lit), [], '3,5,12');
  if (dd > 0) { c.fillStyle = `rgba(180,210,240,${.1 * dd})`; c.fillRect(0, 0, W, H); }
  motes(t, 100, 120, 1700, 800, { n: 50, a: .45 * lit, seed: 5 });
  return g;
}

// ------------------------------------------------------------------ РАДИОРУБКА и коротковолновое радио
export function radioBox(t, x, y, w, h, o = {}) {   // старое КВ-радио: тёмный корпус, шкала с янтарной подсветкой, стрелка, ручки, динамик; sig 0..1 — громкость сигнала
  const c = S.c, sg = o.sig ?? 0, red = o.red || 0, K = h / 300; c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(w / 2, 6, w * .56, 14, 0, 0, TAU); c.fill();
  const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#4a5360'); g.addColorStop(1, '#262c35'); c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(0, -h, w, h, 18 * K); c.fill(); c.stroke();
  // шкала
  const sx = w * .34, sy = -h * .88, sw = w * .62, sh = h * .4, amber = red ? '#ff4a30' : '#ffb84a'; c.fillStyle = '#0d0f13'; c.beginPath(); c.roundRect(sx, sy, sw, sh, 8 * K); c.fill(); c.stroke();
  glow(sx + sw / 2, sy + sh / 2, sw * .7, amber, (.35 + sg * .3 + (o.flick ? .15 * Math.sin(t * 40) : 0))); c.fillStyle = rgba(amber, .35 + sg * .25); c.fillRect(sx + 6, sy + 6, sw - 12, sh - 12);
  c.strokeStyle = 'rgba(30,15,0,.8)'; c.lineWidth = 1.5; for (let i = 0; i <= 40; i++) { const xx = sx + 14 + i * (sw - 28) / 40; c.beginPath(); c.moveTo(xx, sy + sh - 8); c.lineTo(xx, sy + sh - (i % 5 ? 18 : 28) * K * .9); c.stroke(); }
  c.fillStyle = 'rgba(30,15,0,.85)'; c.font = `${18 * K * 1.1}px Anton`; c.textAlign = 'center'; for (let i = 0; i < 6; i++) c.fillText(String(5 + i * 2), sx + 14 + i * (sw - 28) / 5, sy + sh * .42);
  const nx = sx + 14 + (o.freq ?? .55) * (sw - 28) + Math.sin(t * 30) * sg * 3; c.strokeStyle = '#c8312b'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(nx, sy + 6); c.lineTo(nx, sy + sh - 6); c.stroke();
  // динамик
  c.fillStyle = '#12151a'; c.beginPath(); c.roundRect(w * .05, -h * .88, w * .24, h * .72, 10 * K); c.fill(); c.stroke(); c.strokeStyle = '#2d343f'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(w * .07, -h * .84 + i * h * .058); c.lineTo(w * .27, -h * .84 + i * h * .058); c.stroke(); }
  // ручки и индикатор
  for (const kx of [.46, .66, .86]) { c.fillStyle = '#c0c6d0'; ell(w * kx, -h * .24, h * .095, h * .095); c.fill(); c.stroke(); c.strokeStyle = '#2a2f38'; c.lineWidth = 3; const a = -1 + kx * 2 + Math.sin(t * .3 + kx) * .05; c.beginPath(); c.moveTo(w * kx, -h * .24); c.lineTo(w * kx + Math.sin(a) * h * .08, -h * .24 - Math.cos(a) * h * .08); c.stroke(); }
  c.fillStyle = sg > .2 ? (red ? '#ff4a30' : '#7dff9a') : '#2a3a2e'; ell(w * .38, -h * .24, 7 * K, 7 * K); c.fill(); if (sg > .2) glow(w * .38, -h * .24, 40, red ? '#ff4a30' : '#7dff9a', .5);
  c.strokeStyle = '#8a95a6'; c.lineWidth = 3; c.beginPath(); c.moveTo(w * .9, -h); c.lineTo(w * 1.05, -h - h * .9); c.stroke();   // антенна
  c.restore();
}
export function waveform(t, x, y, w, h, o = {}) {   // осциллограмма голоса: o.amp 0..1, o.col, o.noise (помехи), o.n столбики/линия
  const c = S.c, amp = o.amp ?? 1, col = o.col || '#7dff9a', nz = o.noise || 0; c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(4,10,8,.82)'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 12); c.fill(); c.strokeStyle = rgba(col, .5); c.lineWidth = 2; c.stroke();
  c.strokeStyle = rgba(col, .12); c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(-w / 2 + i * w / 8, -h / 2); c.lineTo(-w / 2 + i * w / 8, h / 2); c.stroke(); } c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.stroke();
  const n = o.n || 56; c.fillStyle = col; for (let i = 0; i < n; i++) { const u = i / n, env = (.35 + .65 * Math.abs(noise1(t * 3.2 + u * 6.5, 4))) * Math.abs(Math.sin(u * 9 + t * 11) * .6 + .4) * amp + nz * Math.abs(noise1(t * 40 + i * 3, 9)), hh = Math.min(h * .46, env * h * .46);
    c.globalAlpha = .55 + .45 * (1 - Math.abs(u - .5)); c.fillRect(-w / 2 + 10 + u * (w - 20), -hh, (w - 20) / n * .62, hh * 2); } c.globalAlpha = 1; glow(0, 0, w * .5, col, .12 * amp); c.restore();
}
export function radioRoom(t, o = {}) {
  const c = S.c, hz = 600, g = ground({ horizon: hz, y0: 1040, s0: 1.2 }), st = stage(), sg = o.sig ?? 0, red = o.red || 0, dim = o.dim ?? .45;
  vgrad(0, hz, '#242c34', '#323c46'); c.fillStyle = '#171d24'; c.fillRect(0, 430, W, 10); floor(hz, '#2c2a26', '#14120f', { line: 'rgba(0,0,0,.35)', spread: 160 });
  // карта Атлантики с нитями, часы, полка с приборами
  c.fillStyle = '#c9c4b0'; c.fillRect(160, 110, 420, 270); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(160, 110, 420, 270); c.fillStyle = '#5a7896'; c.fillRect(170, 120, 400, 250); c.fillStyle = '#7a8a6a'; c.beginPath(); c.moveTo(430, 240); c.lineTo(520, 200); c.lineTo(560, 300); c.lineTo(470, 340); c.closePath(); c.fill(); c.beginPath(); c.moveTo(250, 130); c.lineTo(330, 150); c.lineTo(300, 210); c.closePath(); c.fill();
  c.strokeStyle = '#c8312b'; c.lineWidth = 2; c.beginPath(); c.moveTo(470, 250); c.lineTo(300, 165); c.stroke(); c.fillStyle = '#c8312b'; ell(300, 165, 6, 6); c.fill(); ell(470, 250, 6, 6); c.fill();
  c.fillStyle = '#e8e2d0'; ell(1560, 220, 68, 68); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.lineWidth = 3; c.beginPath(); c.moveTo(1560 + Math.sin(a) * 56, 220 - Math.cos(a) * 56); c.lineTo(1560 + Math.sin(a) * 63, 220 - Math.cos(a) * 63); c.stroke(); }
  const hr = (o.hour ?? 3) / 12 * TAU; c.lineWidth = 6; c.beginPath(); c.moveTo(1560, 220); c.lineTo(1560 + Math.sin(hr) * 34, 220 - Math.cos(hr) * 34); c.stroke(); c.lineWidth = 3.5; const mn = (o.min ?? 0) / 60 * TAU; c.beginPath(); c.moveTo(1560, 220); c.lineTo(1560 + Math.sin(mn) * 54, 220 - Math.cos(mn) * 54); c.stroke();
  c.fillStyle = '#10141a'; c.fillRect(700, 330, 700, 20); for (let i = 0; i < 3; i++) { c.fillStyle = '#2b323c'; c.fillRect(740 + i * 220, 190, 170, 140); c.strokeStyle = INK; c.strokeRect(740 + i * 220, 190, 170, 140); c.fillStyle = '#7dff9a'; for (let j = 0; j < 4; j++) { c.globalAlpha = .4 + .6 * ((Math.sin(t * (2 + j) + i * 3 + j) > 0) ? 1 : .2); ell(775 + j * 38 + i * 220, 360 - 150 + 40, 5, 5); c.fill(); } c.globalAlpha = 1; }
  waveform(t, 1240, 262, 220, 100, { amp: sg, col: red ? '#ff5a3a' : '#7dff9a', noise: red * .3, n: 24 });
  // стол с радио
  const dy = 770; st.add(g.z(dy), () => { const x = 560, w = 800; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x + w / 2, dy + 62, w * .6, 24, 0, 0, TAU); c.fill(); vgrad(dy - 70, dy - 54, '#5a4a38', '#4a3b2c', x, x + w); c.fillStyle = '#2f251c'; c.fillRect(x, dy - 54, w, 116); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, dy - 70, w, 132);
    radioBox(t, x + 120, dy - 70, 420, 250, { sig: sg, red, freq: o.freq ?? .55, flick: red }); c.fillStyle = '#e8e2d0'; c.fillRect(x + 590, dy - 92, 120, 22); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x + 590, dy - 92, 120, 22); c.fillStyle = '#c8312b'; c.fillRect(x + 600, dy - 86, 50, 3);
    c.strokeStyle = '#1a1c20'; c.lineWidth = 7; c.beginPath(); c.arc(x + 60, dy - 90, 26, Math.PI, TAU); c.stroke(); c.fillStyle = '#1a1c20'; rr(x + 28, dy - 92, 14, 24, 5); c.fill(); rr(x + 78, dy - 92, 14, 24, 5); c.fill();   // наушники
    const rg = sg * .4 + .1; pool(x + 330, dy - 40, 520, 50, red ? '#ff5030' : '#ffb84a', rg); glow(x + 330, dy - 160, 460, red ? '#ff4a30' : '#ffb84a', rg * .8); }, { kind: 'desk', y: dy, s: g.s(dy), big: true });
  if (o.act) o.act(st, g); st.flush(); if (dim > 0) darkness(dim, [{ x: 940, y: 600, r: 700, a: .6 * (1 - sg * .3) }], '3,6,12');
  c.fillStyle = red ? `rgba(255,40,20,${.05 + .05 * Math.sin(t * 6)})` : 'rgba(255,170,60,.03)'; c.fillRect(0, 0, W, H);
  return g;
}

// ------------------------------------------------------------------ ЩИТОВАЯ: большие рубильники
export const SB = { names: ['GATE', 'CORRIDORS', 'CANTEEN', 'GREENHOUSE', 'HOSPITAL', 'OFFICES', 'LAB'], x0: 260, dx: 232, y: 640 };
export const sbX = n => SB.x0 + SB.names.indexOf(n) * SB.dx;
export function breaker(t, x, y, label, on, o = {}) {   // on: 0..1 (рычаг вверху = включён), o.hot подсветка, o.shake
  const c = S.c, k = on, lw = 150, lh = 250; c.save(); c.translate(x + (o.shake ? Math.sin(t * 60) * 2 : 0), y);
  c.fillStyle = '#2b323d'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(-lw / 2, -lh, lw, lh, 14); c.fill(); c.stroke();
  c.fillStyle = '#1a1f27'; c.beginPath(); c.roundRect(-lw / 2 + 12, -lh + 70, lw - 24, lh - 100, 8); c.fill();
  c.fillStyle = '#d8d2c0'; c.fillRect(-lw / 2 + 10, -lh + 12, lw - 20, 44); c.strokeRect(-lw / 2 + 10, -lh + 12, lw - 20, 44); outlined2(label, 0, -lh + 36, label.length > 8 ? 26 : 32);
  const ly = lerp(-lh + 200, -lh + 100, k); c.strokeStyle = '#8a95a6'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -lh + 150); c.lineTo(0, ly); c.stroke(); c.fillStyle = '#c8312b'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(-26, ly - 30, 52, 50, 10); c.fill(); c.stroke();
  const led = k > .5 ? '#5adc7a' : '#ff4a30'; c.fillStyle = led; ell(lw / 2 - 26, -lh + 92, 8, 8); c.fill(); glow(lw / 2 - 26, -lh + 92, 40, led, .6);
  if (o.hot) { c.strokeStyle = rgba('#ffd23f', .8 + .2 * Math.sin(t * 8)); c.lineWidth = 6; c.beginPath(); c.roundRect(-lw / 2 - 8, -lh - 8, lw + 16, lh + 16, 18); c.stroke(); glow(0, -lh / 2, 200, '#ffd23f', .2); }
  c.restore();
}
export function switchboard(t, o = {}) {   // o.state {NAME: 0..1}; o.hot имя; o.lights 0..1 (яркость комнаты)
  const c = S.c, hz = 700, g = ground({ horizon: hz, y0: 1060, s0: 1.2 }), st = stage(), L = o.lights ?? 1, S_ = o.state || {};
  vgrad(0, hz, '#2a3139', '#39424d'); floor(hz, '#2a2c2e', '#141516', { line: 'rgba(0,0,0,.35)', spread: 170 });
  c.fillStyle = '#4a5360'; c.fillRect(120, 110, 1680, 590); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(120, 110, 1680, 590); c.fillStyle = '#323a45'; c.fillRect(140, 130, 1640, 40);
  outlined2('MAIN DISTRIBUTION — UNIT 1', 960, 150, 28, '#d8d2c0'); c.fillStyle = '#e8b923'; for (let i = 0; i < 20; i++) c.fillRect(150 + i * 82, 180, 40, 10);
  SB.names.forEach(n => { const v = S_[n] ?? 1; breaker(t, sbX(n), SB.y, n, v, { hot: o.hot === n, shake: o.shake === n }); });
  c.strokeStyle = '#1b1f25'; c.lineWidth = 10; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(sbX(SB.names[i]), 390); c.bezierCurveTo(sbX(SB.names[i]), 300, 400 + i * 160, 240, 960, 200); c.stroke(); }
  // манометр «доступная мощность»
  c.fillStyle = '#d8d2c0'; ell(1700, 260, 52, 52); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); const pa = lerp(-2, 2, o.power ?? .5); c.lineWidth = 4; c.beginPath(); c.moveTo(1700, 260); c.lineTo(1700 + Math.sin(pa) * 40, 260 - Math.cos(pa) * 40); c.stroke();
  for (const x of [320, 960, 1600]) strip(t, x, 30, 240, '#ffeccc', L, o.flicker || 0);
  if (o.act) o.act(st, g); st.flush();
  if (L < 1) darkness(.6 * (1 - L), [{ x: 960, y: 540, r: 900, a: .35 }], '2,4,10'); c.fillStyle = `rgba(255,190,100,${.04 * L})`; c.fillRect(0, 0, W, H);
  return g;
}

// ------------------------------------------------------------------ БОЛЬНИЧНОЕ КРЫЛО
export function bed(st, g, x, y, o = {}) {   // койка сбоку: рама, матрас, подушка, голова слева, одеяло; o.age (седой), o.cold 0..1 (иней и синева), o.col одеяло
  const s = g.s(y); st.add(g.z(y), () => {
    const c = S.c, R = 36 * s, t = S.t, cold = o.cold || 0, br = Math.sin(t * (1.5 - cold * .8) + x) * R * .035; c.save(); c.translate(x, y); c.lineWidth = Math.max(1.4, R * .07); c.strokeStyle = INK;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, R * .12, R * 4.4, R * .5, 0, 0, TAU); c.fill();
    c.fillStyle = '#c4c9d0'; c.fillRect(-R * 3.9, -R * 1.9, R * .25, R * 1.9); c.fillRect(R * 3.65, -R * 1.45, R * .25, R * 1.45); c.fillRect(-R * 3.6, -R * .5, R * 7.3, R * .22); c.strokeRect(-R * 3.9, -R * 1.9, R * .25, R * 1.9);
    c.fillStyle = '#e4e0d4'; c.beginPath(); c.roundRect(-R * 3.6, -R * 1.0, R * 7.2, R * .55, R * .15); c.fill(); c.stroke();
    c.fillStyle = '#f2efe6'; c.beginPath(); c.roundRect(-R * 3.5, -R * 1.62, R * 1.6, R * .7, R * .3); c.fill(); c.stroke();
    c.fillStyle = o.skin || '#e6dcd0'; c.beginPath(); c.arc(-R * 2.75, -R * 1.65, R * .72, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#d8d8d4'; c.beginPath(); c.arc(-R * 2.9, -R * 1.9, R * .6, Math.PI * .95, TAU * 1.02); c.fill();
    c.strokeStyle = INK; c.lineWidth = Math.max(1.2, R * .06); c.beginPath(); c.moveTo(-R * 2.95, -R * 1.65); c.lineTo(-R * 2.7, -R * 1.65); c.moveTo(-R * 2.6, -R * 1.5); c.lineTo(-R * 2.4, -R * 1.5); c.stroke();
    c.lineWidth = Math.max(1.4, R * .07); c.fillStyle = mixC(o.col || '#6a8fb0', '#9fb6d0', cold * .7); c.beginPath(); c.moveTo(-R * 2.0, -R * .95 - br); c.bezierCurveTo(-R * 1.6, -R * 1.9 - br, R * 1.4, -R * 1.85 - br, R * 3.5, -R * .95); c.lineTo(R * 3.5, -R * .5); c.lineTo(-R * 2.0, -R * .5); c.closePath(); c.fill(); c.stroke();
    if (cold > .02) { c.fillStyle = `rgba(235,245,255,${.55 * cold})`; c.beginPath(); c.moveTo(-R * 2.0, -R * .95 - br); c.bezierCurveTo(-R * 1.6, -R * 1.9 - br, R * 1.4, -R * 1.85 - br, R * 3.5, -R * .95); c.lineTo(R * 3.5, -R * 1.3); c.bezierCurveTo(R * 1.4, -R * 2.0, -R * 1.6, -R * 2.0, -R * 2.0, -R * 1.2); c.fill();
      const ph = ((t * .5 + x) % 1); c.fillStyle = `rgba(235,244,255,${.5 * (1 - ph) * cold})`; ell(-R * 2.1 + ph * R * .8, -R * 2.2 - ph * R, R * (.25 + ph * .4), R * (.2 + ph * .3)); c.fill(); }
    c.restore(); }, { kind: 'bed', x, y, s });
}
export function hospital(t, o = {}) {   // o.cold 0..1 (холодает), o.n коек
  const c = S.c, hz = 560, g = ground({ horizon: hz, y0: 1040, s0: 1.1 }), st = stage(), cold = o.cold || 0, w = o.warm ?? (1 - cold);
  vgrad(0, hz, mixC('#a8c4c0', '#6a7e90', cold), mixC('#c8dad4', '#8a9cae', cold)); c.fillStyle = mixC('#7a9a98', '#52667a', cold); c.fillRect(0, 380, W, 10); floor(hz, mixC('#a8b0a8', '#58687a', cold), mixC('#6a7068', '#2c3846', cold), { line: 'rgba(0,0,0,.15)', spread: 200 });
  windowNight(1330, 110, 420, 260, t, { frost: cold > .3 }); if (cold > .2) { c.fillStyle = `rgba(230,244,255,${.3 * cold})`; c.fillRect(1330, 110, 420, 260); }
  c.fillStyle = '#e8eeea'; c.fillRect(160, 120, 90, 40); c.fillStyle = '#c8312b'; c.fillRect(190, 126, 30, 28); c.fillRect(178, 138, 54, 4); outlined2('WARD 2', 205, 200, 40, '#2a3a38');
  for (let i = 0; i < 5; i++) strip(t, 230 + i * 360, 30, 180, '#f4fff8', w, 0);
  const beds = o.beds ?? [[300, 700], [820, 700], [1340, 700], [200, 880], [760, 880], [1320, 880]]; beds.forEach(([x, y], i) => bed(st, g, x, y, { cold, col: ['#6a8fb0', '#8aa6a0', '#9a8ab0'][i % 3] }));
  // капельница и монитор (звуки пикают) — на заднем ряду
  st.add(g.z(700) - .01, () => { const x = 560, y = 700; c.strokeStyle = '#8a95a6'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 190); c.lineTo(x + 30, y - 190); c.stroke(); c.fillStyle = '#d8ecf4'; c.beginPath(); c.roundRect(x + 20, y - 190, 26, 50, 6); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fillStyle = '#080a0d'; c.fillRect(x + 90, y - 200, 90, 60); const ph = (t * 1.2) % 1; c.strokeStyle = '#7dff9a'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 40; i++) { const u = i / 39, yy = y - 170 - (Math.abs(u - ph) < .05 ? 18 : 0) * (cold > .7 ? .3 : 1); c.lineTo(x + 96 + u * 78, yy); } c.stroke(); }, { kind: 'drip', y: 700, s: g.s(700) });
  if (o.act) o.act(st, g); st.flush();
  c.fillStyle = `rgba(255,190,110,${.06 * w})`; c.fillRect(0, 0, W, H); if (cold > 0) { c.fillStyle = `rgba(110,160,230,${.2 * cold})`; c.fillRect(0, 0, W, H); darkness(.35 * cold, [], '3,6,16'); }
  return g;
}

// ------------------------------------------------------------------ СТОРОЖКА (ключ от ворот, монитор камеры), ПУЛЬТ УПРАВЛЕНИЯ
export function guardRoom(t, o = {}) {
  const c = S.c, hz = 620, g = ground({ horizon: hz, y0: 1040, s0: 1.25 }), st = stage(); vgrad(0, hz, '#2d3330', '#3a423e'); floor(hz, '#2a2926', '#12110f', { line: 'rgba(0,0,0,.3)', spread: 150 });
  // доска с ключами
  c.fillStyle = '#4a3a28'; c.fillRect(160, 130, 420, 300); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(160, 130, 420, 300);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = 205 + i * 62, y = 190 + r * 90, gate = r === 0 && i === 2, gone = gate && (o.keyGone || 0) > .5; if (gone) { c.fillStyle = 'rgba(0,0,0,.4)'; ell(x, y, 6, 6); c.fill(); continue; }
    c.strokeStyle = '#c9b88a'; c.lineWidth = 3; ell(x, y + 24, 8, 8); c.stroke(); c.beginPath(); c.moveTo(x, y + 32); c.lineTo(x, y + 58); c.moveTo(x, y + 48); c.lineTo(x + 9, y + 48); c.stroke(); c.fillStyle = gate ? '#e8b923' : '#7a828c'; ell(x, y, 6, 6); c.fill();
    if (gate) { outlined2('GATE', x, y - 30, 22, '#e8b923'); glow(x, y + 30, 70, '#ffd23f', .35 + .15 * Math.sin(t * 5)); } }
  // монитор камеры над воротами
  c.fillStyle = '#111419'; c.fillRect(700, 150, 420, 260); c.strokeStyle = '#3a424e'; c.lineWidth = 8; c.strokeRect(700, 150, 420, 260); c.save(); c.beginPath(); c.rect(708, 158, 404, 244); c.clip(); camFrame(t, 708, 158, 404, 244, o.cam || {}); c.restore();
  c.fillStyle = '#e8e2d0'; c.fillRect(1250, 160, 120, 150); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(1250, 160, 120, 150); outlined2('ROTA', 1310, 190, 30, '#2a3a38');
  c.fillStyle = '#3a2f20'; c.fillRect(1560, 250, 22, 300); c.fillStyle = '#1a1a1a'; c.fillRect(1556, 240, 30, 120);   // винтовка на стене
  const dy = 800; st.add(g.z(dy), () => { const x = 500, w = 760; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x + w / 2, dy + 62, w * .6, 22, 0, 0, TAU); c.fill(); vgrad(dy - 66, dy - 50, '#6a6a60', '#58584e', x, x + w); c.fillStyle = '#3a3a34'; c.fillRect(x, dy - 50, w, 110); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, dy - 66, w, 126);
    c.fillStyle = '#e8e2d0'; c.beginPath(); c.roundRect(x + 600, dy - 100, 36, 34, 6); c.fill(); c.stroke(); const ph = (t * .4) % 1; c.fillStyle = `rgba(255,255,255,${.4 * (1 - ph)})`; ell(x + 618 + Math.sin(t * 2) * 4, dy - 110 - ph * 26, 6 + ph * 6, 6 + ph * 6); c.fill();   // кружка с паром
    const lx = x + 80; c.strokeStyle = '#1a1c20'; c.lineWidth = 6; c.beginPath(); c.moveTo(lx, dy - 66); c.lineTo(lx + 20, dy - 120); c.lineTo(lx + 60, dy - 134); c.stroke(); c.fillStyle = '#7a5a1e'; c.beginPath(); c.moveTo(lx + 40, dy - 132); c.lineTo(lx + 84, dy - 132); c.lineTo(lx + 92, dy - 112); c.lineTo(lx + 32, dy - 112); c.closePath(); c.fill(); c.stroke(); cone(lx + 60, dy - 112, lx - 40, lx + 160, dy - 60, '#ffd890', .2); glow(lx + 60, dy - 114, 150, '#ffd890', .35); }, { kind: 'desk', y: dy, s: g.s(dy), big: true });
  if (o.act) o.act(st, g); st.flush(); darkness(o.dim ?? .35, [{ x: 600, y: 700, r: 520, a: .5 }, { x: 910, y: 280, r: 300, a: .4 }], '2,4,8'); return g;
}
export function camFrame(t, x, y, w, h, o = {}) {   // кадр камеры наблюдения: зернистое ч/б, ворота, фигуры, тайм-код, REC; o.torch — героя с фонарём подсветило
  const c = S.c; c.save(); c.translate(x, y); vgrad(0, h, '#3a3f42', '#1e2224', 0, w); c.fillStyle = '#161a1c'; c.fillRect(0, h * .42, w, h * .58); c.fillStyle = '#4a5054'; c.fillRect(0, h * .4, w, 4);
  c.strokeStyle = 'rgba(200,210,215,.3)'; c.lineWidth = 1; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(i * w / 30, h * .4); c.lineTo(i * w / 30 + 10, h * .4 + 34); c.stroke(); }
  c.fillStyle = '#7a8084'; c.fillRect(w * .42, h * .3, w * .02, h * .12); c.fillRect(w * .66, h * .3, w * .02, h * .12); c.fillStyle = '#2b3033'; c.fillRect(w * .44 + (o.open || 0) * w * .18, h * .32, w * .22, h * .1);
  const fig = (px, py, k, col = '#d8dcdc') => { c.fillStyle = col; c.strokeStyle = '#000'; c.lineWidth = 1.5 * k; ell(px, py - 38 * k, 7 * k, 7 * k); c.fill(); c.stroke(); c.fillRect(px - 6 * k, py - 30 * k, 12 * k, 22 * k); c.fillRect(px - 5 * k, py - 8 * k, 4 * k, 12 * k); c.fillRect(px + 1 * k, py - 8 * k, 4 * k, 12 * k); };
  fig(w * .3, h * .8, 1.3); fig(w * .4, h * .78, 1.2); if (o.torch) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(w * .3 + 8, h * .8 - 45); c.lineTo(w * .58, h * .7); c.lineTo(w * .58, h * .9); c.closePath(); c.fill(); c.restore(); }
  for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(255,255,255,${.04 + .08 * rnd(i + Math.floor(t * 12) * 200, 3)})`; c.fillRect(rnd(i, 5 + Math.floor(t * 12)) * w, rnd(i, 7) * h, 2, 2); }
  c.fillStyle = '#e8e8e8'; c.font = `${Math.max(12, h * .075)}px Anton`; c.textAlign = 'left'; c.fillText('CAM 02  GATE', 10, h * .12); c.textAlign = 'right'; c.fillText(o.stamp || 'DAY 80  03:14', w - 10, h * .12);
  if (Math.sin(t * 3) > -.3) { c.fillStyle = '#ff3a2a'; ell(w - 18, h * .93, 6, 6); c.fill(); } c.restore();
}
export function controlRoom(t, o = {}) {   // ночная смена: стена мониторов с графиками, пульт; o.fuel 0..1 для центрального экрана
  const c = S.c, hz = 640, g = ground({ horizon: hz, y0: 1050, s0: 1.2 }), st = stage(); vgrad(0, hz, '#141a24', '#1e2733'); floor(hz, '#1c2128', '#0c0e11', { line: 'rgba(0,0,0,.4)', spread: 180 });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 150 + i * 280, y = 120 + r * 190, ctr = r === 0 && i === 2; c.fillStyle = '#0a0d12'; c.fillRect(x, y, 250, 165); c.strokeStyle = '#3a424e'; c.lineWidth = 5; c.strokeRect(x, y, 250, 165);
    const col = ctr ? '#ffb84a' : ['#7dff9a', '#7fd8ff', '#ff6a5a'][(i + r) % 3]; c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); for (let k = 0; k <= 36; k++) { const u = k / 36, yy = y + 82 + (ctr ? -u * 40 * (o.fuel ?? .5) * 2 + 30 : Math.sin(u * 9 + t * 2 + i * 2 + r) * 26 + noise1(u * 6 + t, i) * 12); k ? c.lineTo(x + 14 + u * 222, yy) : c.moveTo(x + 14 + u * 222, yy); } c.stroke(); glow(x + 125, y + 82, 220, col, .12);
    c.fillStyle = col; c.font = '20px Anton'; c.textAlign = 'left'; c.fillText(ctr ? 'FUEL BURNUP' : ['LOOP ' + (i + 1), 'TEMP', 'FLUX'][(i + r) % 3], x + 12, y + 28); }
  const dy = 830; st.add(g.z(dy), () => { const x = 300, w = 1320; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x + w / 2, dy + 52, w * .55, 20, 0, 0, TAU); c.fill(); vgrad(dy - 60, dy + 40, '#38404c', '#1e242d', x, x + w); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, dy - 60, w, 100);
    for (let i = 0; i < 18; i++) { c.fillStyle = (Math.sin(t * 1.3 + i * 2.1) > .2) ? ['#5adc7a', '#ffb84a', '#7fd8ff'][i % 3] : '#2a3038'; ell(x + 40 + i * 70, dy - 36, 6, 6); c.fill(); }
    if (o.laptop !== false) { c.fillStyle = '#1a1d23'; c.fillRect(x + 560, dy - 118, 190, 58); c.strokeStyle = '#5a6370'; c.lineWidth = 3; c.strokeRect(x + 560, dy - 118, 190, 58); c.fillStyle = '#0a1a10'; c.fillRect(x + 566, dy - 112, 178, 46); c.fillStyle = '#7dff9a'; c.font = '18px Anton'; c.textAlign = 'left'; c.fillText(o.calc || '= 8.0 MO', x + 576, dy - 86); } }, { kind: 'desk', y: dy, s: g.s(dy), big: true });
  if (o.act) o.act(st, g); st.flush(); darkness(.25, [{ x: 960, y: 500, r: 1000, a: .3 }], '2,4,12'); c.fillStyle = 'rgba(60,110,200,.05)'; c.fillRect(0, 0, W, H); return g;
}
// ------------------------------------------------------------------ КРЫША станции и замерзающее море
export function roofView(t, o = {}) {   // o.ice 0..1 доля моря подо льдом, o.glow — оранжевый отсвет Исландии на горизонте
  const c = S.c, hz = 520, ic = o.ice ?? 0; vgrad(0, hz, SKY, '#0a1424'); stars(t, 0, 0, W, hz, { n: 320 }); c.fillStyle = '#000'; ell(300, 150, 66, 66); c.fill(); c.strokeStyle = 'rgba(190,205,235,.15)'; c.lineWidth = 3; ell(300, 150, 69, 69); c.stroke();
  vgrad(hz, H, '#05080f', '#02040a'); if ((o.glow ?? 0) > 0) { glow(1500, hz, 380, '#ff6a2a', .55 * o.glow); glow(1500, hz, 120, '#ffb060', .5 * o.glow); }
  for (let i = 0; i < 26; i++) { const y = hz + 8 + Math.pow(i / 26, 1.6) * 400, ph = i / 26; c.fillStyle = `rgba(190,210,235,${.08 + .05 * Math.sin(t * 1.5 + i)})`; c.fillRect(rnd(i, 3) * W, y, 80 + rnd(i, 4) * 200 * (.3 + ph), 2 + ph * 3); }
  // лёд: пластины с трещинами расползаются от берега (снизу) к горизонту
  if (ic > 0) { const front = hz + (1 - ic) * 420; c.save(); c.beginPath(); c.rect(0, front, W, H - front); c.clip(); vgrad(front, H, 'rgba(160,190,220,.55)', 'rgba(120,150,190,.35)'); c.strokeStyle = 'rgba(235,245,255,.55)'; c.lineWidth = 2;
    for (let i = 0; i < 70; i++) { const x = rnd(i, 3) * W, y = front + rnd(i, 4) * (H - front), l = 50 + rnd(i, 5) * 160; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(i * 2.1) * l, y + Math.sin(i * 1.3) * l * .25 + 4); c.lineTo(x + Math.cos(i * 2.1) * l * 1.5 + 30, y + 10 + Math.sin(i) * 20); c.stroke(); }
    c.restore(); c.fillStyle = 'rgba(240,248,255,.5)'; c.fillRect(0, front - 1, W, 3); glow(960, front, 700, '#bfe0ff', .08 * ic); }
  // парапет крыши, труба и поручень — на переднем плане
  c.fillStyle = '#1a2029'; c.fillRect(0, 880, W, 200); c.fillStyle = '#2b3340'; c.fillRect(0, 860, W, 28); frostEdge(0, 860, W, .7); c.strokeStyle = '#6a7686'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 740); c.lineTo(W, 740); c.stroke(); for (let x = 60; x < W; x += 200) { c.beginPath(); c.moveTo(x, 740); c.lineTo(x, 862); c.stroke(); }
  c.fillStyle = '#242b36'; c.fillRect(1560, 640, 80, 230); c.fillRect(1540, 630, 120, 24); steam(t, 1600, 630, 80, 320, { seed: 4, a: .5, n: 10 });
  pool(960, 960, 1100, 100, '#ffe2a8', .18); glow(0, H, 700, '#ffe2a8', .2);
  return { y: 880, g: ground({ horizon: hz - 120, y0: 1010, s0: 1.4 }) };
}
