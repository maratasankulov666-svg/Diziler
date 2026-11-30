// props4.js — мелкие сцены и предметы части 4 (ep03 «последний мужчина»): всё кодом, кадр = f(t, lt).
// Люди — стикмен-куклы (drawStick) и герой hero(); мир только женщины, мужчины — Виктор и его экипаж.
import { S, TAU, clamp, lerp, eIO, eOut, eIn, rnd, noise1, fbm1, spring, wobble, ell, rr, rgba, mixC, ballistic,
  glow, puff, contactShadow, darkness, sparks, motes, outlined, UI, pill, stage, ground, hero, armTo, walkPose, CAST, IN, OUT, look } from './kit.js';
import { shade, beam } from '../../engine2/fx.js';
import { shadeC } from '../../engine2/core.js';
import { drawStick } from '../../styles/stick/stickman.js';

export const W = 1920, H = 1080, INK = '#16181d';
const T = (s, x, y, size, o) => outlined(s, x, y, size, o);
const vgrad = (y0, y1, stops, x0 = 0, w = W) => { const c = S.c, g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, col]) => g.addColorStop(k, col)); c.fillStyle = g; c.fillRect(x0, y0, w, y1 - y0); };
const poly = (pts, fill, stroke, lw = 3) => { const c = S.c; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } };
const line = (x0, y0, x1, y1, col, w) => { const c = S.c; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
const vign = (a = .5) => { const c = S.c, g = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };

// ---------------------------------------------------------------- люди
// стикмен-кукла (мир: женщины; Виктор/экипаж — мужчины). o: facing ±1, mood, walk (фаза), k (шаг), armL/armR/legL/legR, propL/propR, lean, tilt, back, alpha, sway
export function person2(t, x, y, R, O, o = {}) {
  const c = S.c, i = o.i || 0; let pose = { outfit: O, mood: o.mood || 'neutral', look: o.look || [R * .12, 0], blink: o.blink || 0, lean: o.lean || 0, back: o.back, tilt: o.tilt,
    ponySw: Math.sin(t * 3 + i) * .2 + (o.sway || 0), armL: o.armL || [-.15 + noise1(t * .7 + i, i) * .05, 0], armR: o.armR || [.15 - noise1(t * .7 + i, i) * .05, 0], legL: o.legL, legR: o.legR, propL: o.propL, propR: o.propR };
  if (o.walk != null) { const wp = walkPose(o.walk, o.k || 1); pose = { ...pose, legL: wp.legL, legR: wp.legR, armL: o.armL || wp.armL, armR: o.armR || wp.armR }; y -= wp.bob * R / 36; }
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.facing === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
  drawStick(c, x, y, R, pose); c.restore();
}
// телефон в руке (prop для armR): рисуется у кисти
export const phoneProp = (on = 1) => (c, hd, R) => { c.fillStyle = '#15171c'; c.strokeStyle = '#000'; c.lineWidth = Math.max(1, R * .05); c.beginPath(); c.roundRect(hd[0] - R * .05, hd[1] - R * .75, R * .5, R * .85, R * .08); c.fill(); c.stroke();
  if (on) { c.fillStyle = 'rgba(200,225,255,.95)'; c.fillRect(hd[0], hd[1] - R * .68, R * .4, R * .7); } };
export function mitt(x, y, s = 1, rot = 0, fill = '#f4f8f9') {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6; c.fillStyle = fill;
  c.beginPath(); c.roundRect(-34, -40, 68, 84, 30); c.fill(); c.stroke(); c.beginPath(); c.ellipse(-36, -4, 15, 28, -.4, 0, TAU); c.fill(); c.stroke(); c.restore();
}
export const simCard = (x, y, s = 1, rot = 0) => { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(-36, -26, 76, 62, 8); c.fill();
  c.fillStyle = '#e8e4d8'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-36, -26); c.lineTo(20, -26); c.lineTo(40, -8); c.lineTo(40, 30); c.lineTo(-36, 30); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#d8a82a'; c.beginPath(); c.roundRect(-18, -8, 38, 30, 5); c.fill(); c.stroke(); c.strokeStyle = 'rgba(80,50,0,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, 7); c.lineTo(20, 7); c.moveTo(0, -8); c.lineTo(0, 22); c.stroke(); c.restore(); };

// ---------------------------------------------------------------- ферма: общий план двора (2D, ground)
// o: hero:{x,y,R,...hero opts}, lena:{...}, dusk, goat, actors(st,g); возвращает {g, porch:[x,y], door:[x,y], block:[x,y]}
const houseM = 56, barnM = 68;
export function farmYard(t, o = {}) {
  const c = S.c, g = ground({ horizon: 540, y0: 1080, s0: 1.55 }), st = stage(), mp = y => 123 * g.s(y);
  vgrad(0, 560, [[0, '#8fb0cc'], [.55, '#cfdce2'], [1, '#f1e8d4']]);
  c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 5; i++) { const x = ((rnd(i, 1) * 2300 + t * 5) % 2300) - 200; ell(x, 70 + rnd(i, 3) * 200, 160 + rnd(i, 4) * 160, 20 + rnd(i, 5) * 16); c.fill(); }
  c.fillStyle = '#9db08e'; c.beginPath(); c.moveTo(0, 540); for (let x = 0; x <= W; x += 40) c.lineTo(x, 500 + fbm1(x * .004, 3) * 36); c.lineTo(W, 545); c.lineTo(0, 545); c.fill();
  c.fillStyle = '#8aa070'; c.beginPath(); c.moveTo(0, 548); for (let x = 0; x <= W; x += 40) c.lineTo(x, 525 + fbm1(x * .006, 9) * 20); c.lineTo(W, 552); c.lineTo(0, 552); c.fill();
  vgrad(540, 1080, [[0, '#a8b880'], [.25, '#8a9c5e'], [1, '#6a7a44']]);
  c.fillStyle = 'rgba(150,122,86,.75)'; ell(1000, 880, 1050, 200); c.fill(); c.fillStyle = 'rgba(120,98,66,.35)'; ell(1000, 900, 800, 120); c.fill();   // утоптанный двор
  // дом + крыльцо
  const hy = 725, hx = 380, m = houseM;
  st.add(g.z(hy), () => { const w = 9 * m, h = 3 * m;
    c.fillStyle = 'rgba(0,0,0,.22)'; ell(hx + 20, hy + 6, w * .6, 12); c.fill();
    c.fillStyle = '#e9e1cd'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(hx - w / 2, hy - h, w, h); c.strokeRect(hx - w / 2, hy - h, w, h);
    c.strokeStyle = 'rgba(90,80,60,.25)'; c.lineWidth = 1.5; for (let k = 1; k < 9; k++) { c.beginPath(); c.moveTo(hx - w / 2, hy - h + k * h / 9); c.lineTo(hx + w / 2, hy - h + k * h / 9); c.stroke(); }
    poly([[hx - w / 2 - .5 * m, hy - h], [hx, hy - h - 2.2 * m], [hx + w / 2 + .5 * m, hy - h]], '#7a3a2a', INK, 3);
    c.fillStyle = '#8a8f96'; c.fillRect(hx + w * .28, hy - h - 2.6 * m, .6 * m, 1.8 * m);   // труба
    for (const wx of [-.34, .34]) { c.fillStyle = '#7ea0b4'; c.fillRect(hx + wx * w - .6 * m, hy - h * .78, 1.2 * m, 1.3 * m); c.strokeStyle = '#f4f0e4'; c.lineWidth = 4; c.strokeRect(hx + wx * w - .6 * m, hy - h * .78, 1.2 * m, 1.3 * m); line(hx + wx * w, hy - h * .78, hx + wx * w, hy - h * .78 + 1.3 * m, '#f4f0e4', 3); }
    c.fillStyle = '#4a3020'; c.fillRect(hx - .5 * m, hy - 2.1 * m, 1.0 * m, 2.1 * m); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(hx - .5 * m, hy - 2.1 * m, 1.0 * m, 2.1 * m);   // дверь
    c.fillStyle = '#7a5a3a'; c.fillRect(hx - 2.6 * m, hy - 2.7 * m, 5.2 * m, .22 * m); for (const px of [-2.5, 2.5]) c.fillRect(hx + px * m - .09 * m, hy - 2.7 * m, .18 * m, 2.7 * m);   // навес крыльца
  }, { kind: 'house', big: 1 });
  st.add(g.z(hy + 10), () => { const m2 = m; c.fillStyle = '#9a7a52'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(hx - 2.7 * m2, hy - .12 * m2, 5.4 * m2, .5 * m2); c.strokeRect(hx - 2.7 * m2, hy - .12 * m2, 5.4 * m2, .5 * m2);
    c.fillStyle = '#8a6a44'; c.fillRect(hx - 1.2 * m2, hy + .38 * m2, 2.4 * m2, .2 * m2);
    c.strokeStyle = '#6a4a2c'; c.lineWidth = 4; line(hx - 2.6 * m2, hy - .95 * m2, hx + 2.6 * m2, hy - .95 * m2, '#6a4a2c', 5); for (let k = 0; k <= 12; k++) { const px = hx - 2.6 * m2 + k * 5.2 * m2 / 12; line(px, hy - .95 * m2, px, hy - .12 * m2, '#6a4a2c', 3); } }, { kind: 'rail', small: 1 });
  // амбар
  const by = 735, bx = 1380, bm = barnM;
  st.add(g.z(by), () => { const w = 12 * bm, h = 5.2 * bm;
    c.fillStyle = 'rgba(0,0,0,.22)'; ell(bx + 20, by + 8, w * .6, 14); c.fill();
    c.fillStyle = '#8a3a2c'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(bx - w / 2, by - h, w, h); c.strokeRect(bx - w / 2, by - h, w, h);
    c.strokeStyle = 'rgba(40,10,6,.35)'; c.lineWidth = 2; for (let x = bx - w / 2 + bm * .5; x < bx + w / 2; x += bm * .5) { c.beginPath(); c.moveTo(x, by - h); c.lineTo(x, by); c.stroke(); }
    poly([[bx - w / 2 - .4 * bm, by - h], [bx - w * .36, by - h - 2.4 * bm], [bx + w * .36, by - h - 2.4 * bm], [bx + w / 2 + .4 * bm, by - h]], '#4a4a50', INK, 3);
    const dw = 3.6 * bm, dh = 4 * bm; c.fillStyle = '#6a2c20'; c.fillRect(bx - dw / 2, by - dh, dw, dh); c.strokeStyle = '#f0e6d2'; c.lineWidth = 5; c.strokeRect(bx - dw / 2, by - dh, dw, dh); line(bx - dw / 2, by - dh, bx + dw / 2, by, '#f0e6d2', 5); line(bx + dw / 2, by - dh, bx - dw / 2, by, '#f0e6d2', 5);
    c.fillStyle = '#2a1a12'; c.fillRect(bx - .7 * bm, by - h - 1.5 * bm, 1.4 * bm, 1.1 * bm);   // чердачный люк
    c.strokeStyle = 'rgba(235,225,200,.8)'; c.lineWidth = 2; for (let k = 0; k < 12; k++) { const gx = bx - dw / 2 + 10 + (k % 6) * 12, gy = by - dh * .9 + Math.floor(k / 6) * 18; line(gx, gy, gx, gy + 12, 'rgba(235,225,200,.8)', 2); } }, { kind: 'barn', big: 1 });
  // дальнее: деревья, силос
  for (const [x, y, h] of [[120, 660, 200], [690, 640, 170], [900, 600, 120], [1820, 650, 190], [1650, 610, 140]]) st.add(g.z(y), () => { const k = h; c.fillStyle = '#5a4030'; c.fillRect(x - k * .04, y - k * .45, k * .08, k * .45); c.fillStyle = '#4f7a38'; ell(x, y - k * .65, k * .34, k * .38); c.fill(); c.fillStyle = '#5f8a42'; ell(x - k * .12, y - k * .72, k * .2, k * .22); c.fill(); }, { kind: 'tree', small: 1 });
  // забор + пенёк-плаха + поленница
  st.add(g.z(800), () => { const mm = mp(800); c.strokeStyle = '#6a4e32'; c.lineWidth = 5; for (let k = 0; k < 24; k++) { const x = 20 + k * 2 * mm; if (x > 1000) break; line(x, 800, x, 800 - 1.2 * mm, '#6a4e32', 6); } for (const hh of [1.0, .6]) line(0, 800 - hh * mm, 1010, 800 - hh * mm, '#6a4e32', 5); }, { kind: 'fence', small: 1 });
  st.add(g.z(960), () => { const mm = mp(960), x = o.blockX ?? 720; contactShadow(x, 962, 3 * mm, 0, .45); c.fillStyle = '#8a6a44'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(x - .6 * mm, 960 - .55 * mm, 1.2 * mm, .55 * mm, 5); c.fill(); c.stroke(); c.fillStyle = '#c8a070'; ell(x, 960 - .55 * mm, .6 * mm, .16 * mm); c.fill(); c.stroke(); }, { kind: 'block', small: 1 });
  st.add(g.z(930), () => { const mm = mp(930), x0 = 1560; contactShadow(x0 + 2.2 * mm, 932, 5 * mm, 0, .4); for (let r = 0; r < 4; r++) for (let q = 0; q < 6 - r; q++) { c.fillStyle = (q + r) % 2 ? '#b58a58' : '#9a7448'; c.strokeStyle = INK; c.lineWidth = 2; const x = x0 + (q + r * .5) * .62 * mm, y = 930 - r * .5 * mm; c.beginPath(); c.arc(x, y - .26 * mm, .28 * mm, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#d8b888'; c.beginPath(); c.arc(x, y - .26 * mm, .15 * mm, 0, TAU); c.fill(); } }, { kind: 'woodpile', small: 1 });
  if (o.goat) st.add(g.z(o.goat[1]), () => goat(o.goat[0], o.goat[1], 1.0 * mp(o.goat[1]) / 100, t), { kind: 'goat', small: 1 });
  if (o.actors) o.actors(st, g);
  st.flush();
  if (o.dusk) { c.fillStyle = `rgba(40,30,70,${.45 * o.dusk})`; c.fillRect(0, 0, W, H); }
  return { g, porch: [hx, 728], door: [bx, by], block: [o.blockX ?? 720, 960] };
}
function goat(x, y, s, t) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s * 1.3, s * 1.3); contactShadow(0, 2, 120, 0, .4); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
  const nod = Math.sin(t * 1.3) * 4; c.fillStyle = '#e8e2d4'; for (const lx of [-36, -20, 22, 36]) { c.fillRect(lx - 3, -34, 6, 34); c.strokeRect(lx - 3, -34, 6, 34); }
  c.beginPath(); c.ellipse(0, -52, 52, 26, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(44, -62); c.lineTo(66, -84 + nod); c.lineTo(86, -50 + nod); c.lineTo(60, -44); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(70, -66 + nod, 3, 0, TAU); c.fill(); c.strokeStyle = '#6a5a3a'; c.lineWidth = 4; c.beginPath(); c.moveTo(60, -84 + nod); c.lineTo(54, -102 + nod); c.moveTo(68, -86 + nod); c.lineTo(68, -104 + nod); c.stroke(); c.restore();
}

// ---------------------------------------------------------------- топор / полено
export const axeProp = (a2) => (c, hd, R) => { const dx = Math.sin(a2), dy = Math.cos(a2), L = R * 1.5, e = [hd[0] + dx * L, hd[1] + dy * L]; c.save(); c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = R * .2; c.beginPath(); c.moveTo(hd[0] - dx * R * .3, hd[1] - dy * R * .3); c.lineTo(e[0], e[1]); c.stroke(); c.strokeStyle = '#a8794a'; c.lineWidth = R * .13; c.stroke();
  const nx = -dy, ny = dx, hx = e[0], hy = e[1]; c.fillStyle = '#aab2ba'; c.strokeStyle = INK; c.lineWidth = R * .07; c.beginPath(); c.moveTo(hx - dx * R * .3 + nx * R * .1, hy - dy * R * .3 + ny * R * .1); c.lineTo(hx + dx * R * .1 + nx * R * .6, hy + dy * R * .1 + ny * R * .6); c.lineTo(hx + dx * R * .16 - nx * R * .06, hy + dy * R * .16 - ny * R * .06); c.lineTo(hx - dx * R * .3 - nx * R * .1, hy - dy * R * .3 - ny * R * .1); c.closePath(); c.fill(); c.stroke(); c.restore(); };
export const keyProp = (c, hd, R) => { c.save(); c.translate(hd[0], hd[1]); c.strokeStyle = INK; c.lineWidth = R * .1; c.fillStyle = '#c8ccd2'; c.beginPath(); c.roundRect(-R * .08, -R * .5, R * .16, R * .6, 3); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -R * .62, R * .15, 0, TAU); c.fill(); c.stroke(); c.restore(); };
// цикл рубки: u — время внутри цикла T=1.7 с; возвращает углы руки и момент удара
export function chop(lt, T = 1.7) { const u = lt % T, n = Math.floor(lt / T); let s;
  if (u < .95) s = lerp(.9, 2.85, eIO(u / .95)); else if (u < 1.1) s = lerp(2.85, .55, eIn((u - .95) / .15)); else s = lerp(.55, .9, eOut((u - 1.1) / .5));
  return { s, e: .12, hit: u >= 1.1 ? n * T + 1.1 : null, u, n }; }

// ---------------------------------------------------------------- амбарная дверь с зарубками
const TX0 = 470, TY0 = 150, TDW = 980, TDH = 830;
export const tallyPos = k => { const g = Math.floor(k / 5), j = k % 5, row = Math.floor(g / 10), col = g % 10, x = TX0 + 70 + col * 88, y = TY0 + 90 + row * 118;
  return j < 4 ? { x0: x + j * 16, y0: y, x1: x + j * 16, y1: y + 88 } : { x0: x - 8, y0: y + 76, x1: x + 72, y1: y + 12 }; };
export function barnDoor(t, lt, o = {}) {
  const c = S.c, n = o.n ?? 299, p = o.p ?? 0;
  c.fillStyle = '#7c382a'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 74) { c.fillStyle = (x / 74) % 2 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.03)'; c.fillRect(x, 0, 74, H); c.fillStyle = 'rgba(30,8,4,.5)'; c.fillRect(x, 0, 3, H); }
  c.fillStyle = '#2a1812'; c.fillRect(TX0 - 22, TY0 - 22, TDW + 44, TDH + 44);
  for (let x = TX0; x < TX0 + TDW; x += 70) { c.fillStyle = ((x - TX0) / 70) % 2 ? '#8a6a48' : '#947450'; c.fillRect(x, TY0, 68, TDH); c.fillStyle = 'rgba(30,18,8,.35)'; c.fillRect(x + 66, TY0, 3, TDH); for (let k = 0; k < 5; k++) { c.fillStyle = 'rgba(50,30,10,.2)'; c.fillRect(x + 10 + rnd(k + x, 3) * 40, TY0 + rnd(k + x, 4) * TDH, 2, 30 + rnd(k, 5) * 70); } }
  c.fillStyle = '#6a4a2e'; c.fillRect(TX0, TY0 + 18, TDW, 34); c.fillRect(TX0, TY0 + TDH - 52, TDW, 34); poly([[TX0, TY0 + 52], [TX0 + 60, TY0 + 52], [TX0 + TDW, TY0 + TDH - 52], [TX0 + TDW - 60, TY0 + TDH - 52]], '#6a4a2e'); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 3; c.strokeRect(TX0, TY0 + 18, TDW, 34); c.strokeRect(TX0, TY0 + TDH - 52, TDW, 34);
  for (const [x, y] of [[TX0 + 20, TY0 + 35], [TX0 + TDW - 20, TY0 + 35], [TX0 + 20, TY0 + TDH - 35], [TX0 + TDW - 20, TY0 + TDH - 35]]) { c.fillStyle = '#2a2a2e'; ell(x, y, 7, 7); c.fill(); }
  // зарубки: светлое дерево в царапинах
  const stroke = (k, f = 1) => { const q = tallyPos(k), x1 = lerp(q.x0, q.x1, f), y1 = lerp(q.y0, q.y1, f); line(q.x0 + 2, q.y0 + 3, x1 + 2, y1 + 3, 'rgba(30,14,4,.55)', 6); line(q.x0, q.y0, x1, y1, '#ead2a2', 4); };
  for (let k = 0; k < n; k++) stroke(k); if (p > 0) stroke(n, clamp(p));
  const gl = c.createLinearGradient(0, 0, W, 0); gl.addColorStop(0, 'rgba(255,240,210,.14)'); gl.addColorStop(1, 'rgba(60,70,110,.2)'); c.fillStyle = gl; c.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- крыльцо крупно: Lena с телефоном
// o: lena {mood, armR, tilt}, wind, tears
export function porchClose(t, lt, o = {}) {
  const c = S.c;
  vgrad(0, 700, [[0, '#a9bfd0'], [1, '#e8dfc8']]); c.fillStyle = '#8a9c64'; c.fillRect(0, 640, W, 440);
  c.fillStyle = '#9db08a'; c.beginPath(); c.moveTo(0, 640); for (let x = 0; x <= W; x += 40) c.lineTo(x, 610 + fbm1(x * .005, 4) * 26); c.lineTo(W, 660); c.lineTo(0, 660); c.fill();
  // стена дома со стороны крыльца, дверь, окно
  c.fillStyle = '#e8dfca'; c.fillRect(0, 0, 560, 1080); c.fillStyle = '#e2d8c2'; c.fillRect(1500, 0, 420, 1080); for (let y = 30; y < 1080; y += 60) { c.fillStyle = 'rgba(90,80,60,.2)'; c.fillRect(0, y, 560, 3); c.fillRect(1500, y, 420, 3); }
  c.fillStyle = '#4a3020'; c.fillRect(1560, 260, 260, 640); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(1560, 260, 260, 640); c.fillStyle = '#d8d0b8'; c.fillRect(1600, 320, 180, 200); c.fillStyle = '#6a8aa0'; c.fillRect(1612, 332, 156, 176);
  // крыша навеса и столб
  c.fillStyle = '#7a5a3a'; c.fillRect(0, 0, W, 120); c.fillStyle = '#5a3c22'; c.fillRect(0, 100, W, 26); c.fillStyle = '#7a5a3a'; c.fillRect(1380, 100, 70, 900); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(1380, 100, 70, 900);
  // пол
  vgrad(900, 1080, [[0, '#a07e54'], [1, '#6a4e30']]); for (let x = -40; x < W; x += 130) { c.fillStyle = 'rgba(30,16,6,.35)'; c.fillRect(x, 900, 4, 180); }
  const wind = o.wind ?? 1, sw = Math.sin(t * 2.2) * .12 * wind + noise1(t * 3, 2) * .1 * wind;
  const R = o.R ?? 175, X = o.x ?? 880, Y = o.y ?? 1320, L = o.lena || {};
  person2(t, X, Y, R, CAST.lena, { facing: o.facing ?? 1, mood: L.mood || 'worried', armR: L.armR ?? [2.5, .45], armL: L.armL, propR: phoneProp(1), sway: sw + .15, tilt: L.tilt, look: L.look || [R * .12, 0], blink: L.blink });
  // перила спереди
  c.fillStyle = '#6a4a2c'; c.fillRect(0, 960, W, 30); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-4, 960, W + 8, 30); for (let x = 30; x < W; x += 96) { c.fillStyle = '#7a5a3a'; c.fillRect(x, 990, 22, 120); c.strokeRect(x, 990, 22, 120); }
  if (o.tears) for (let i = 0; i < 3; i++) { const k = ((t * .9 + i * .33) % 1), tx = X + (o.facing === -1 ? -1 : 1) * R * (-.34 + i * .0) + (i - 1) * R * .5, ty = Y - R * 4.8 + k * R * 1.1; if (i !== 1) { c.fillStyle = `rgba(170,215,240,${.9 * (1 - k * .6)})`; ell(tx, ty, R * .05, R * .09); c.fill(); } }
  for (let i = 0; i < 9; i++) { const k = (t * .35 + rnd(i, 1)) % 1, lx = ((1 - k) * 2200 - 100), ly = 700 + rnd(i, 2) * 300 + Math.sin(k * 9 + i) * 40; c.fillStyle = i % 2 ? '#b8742a' : '#8a6a2a'; c.save(); c.translate(lx, ly); c.rotate(k * 11 + i); ell(0, 0, 10, 5); c.fill(); c.restore(); }   // ветер несёт листья
}

// ---------------------------------------------------------------- ворона на заборе
export function crowFence(t, lt) {
  const c = S.c; vgrad(0, 640, [[0, '#9fb7cc'], [1, '#ecdfc8']]); vgrad(600, 1080, [[0, '#7f9560'], [1, '#56683a']]);
  c.fillStyle = '#9db08a'; c.beginPath(); c.moveTo(0, 620); for (let x = 0; x <= W; x += 40) c.lineTo(x, 585 + fbm1(x * .004, 6) * 36); c.lineTo(W, 640); c.lineTo(0, 640); c.fill();
  for (let i = 0; i < 4; i++) { const x = 160 + i * 560, y = 1080; c.fillStyle = '#6a4e32'; c.strokeStyle = INK; c.lineWidth = 4; c.fillRect(x - 38, 600, 76, y - 600); c.strokeRect(x - 38, 600, 76, y - 600); }
  for (const yy of [700, 880]) { c.fillStyle = '#7a5a3a'; c.fillRect(0, yy, W, 54); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-4, yy, W + 8, 54); }
  const px = 720, py = 600, k = eOut(clamp(lt / .7)), fx = lerp(1250, px, k), fy = lerp(260, py - 62, k) - Math.sin(k * Math.PI) * 120, flap = k < 1 ? Math.sin(lt * 34) : Math.sin(lt * .8) * .05;
  contactShadow(px, py + 4, 150, 0, .3 * k);
  c.save(); c.translate(fx, fy); c.scale(k < 1 ? -1 : -1, 1); c.fillStyle = '#17181c'; c.strokeStyle = '#000'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(0, 0, 64, 36, k < 1 ? -.3 : -.1, 0, TAU); c.fill(); c.beginPath(); c.arc(-56, -22, 24, 0, TAU); c.fill();   // тело, голова (смотрит влево после зеркала)
  c.fillStyle = '#2a2a30'; c.beginPath(); c.moveTo(-76, -26); c.lineTo(-108, -20); c.lineTo(-76, -12); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-60, -28, 4, 0, TAU); c.fill();
  c.fillStyle = '#101114'; c.beginPath(); c.moveTo(48, 0); c.lineTo(110, 14 + flap * 4); c.lineTo(50, 18); c.closePath(); c.fill();   // хвост
  c.save(); c.translate(-6, -12); c.rotate(-.4 + flap * (k < 1 ? 1.0 : .06)); c.fillStyle = '#0e0f12'; c.beginPath(); c.ellipse(24, -10, 64, 20, 0, 0, TAU); c.fill(); c.restore();
  if (k >= 1) { c.strokeStyle = '#8a6a2a'; c.lineWidth = 4; line(-12, 34, -12, 56, '#8a6a2a', 4); line(14, 34, 14, 56, '#8a6a2a', 4); }
  c.restore();
  if (lt > .9) { const b = Math.sin((lt - .9) * 22) * (lt < 1.9 ? 1 : 0); c.save(); c.translate(px + 66 - 56 * 0, py - 62 - 22); c.rotate(b * .06); c.restore(); }
}

// ---------------------------------------------------------------- рука-крупно: мытьё рук, кровь, пробирка
export function sinkHands(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#8a9a8a'], [.55, '#6e7f78'], [1, '#4a5750']]);
  c.fillStyle = 'rgba(20,26,28,.25)'; for (let x = 0; x < W; x += 160) c.fillRect(x, 0, 3, 640);   // плитка
  c.fillStyle = '#c6cdd2'; c.fillRect(0, 700, W, 380); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-4, 700, W + 8, 400); c.fillStyle = '#9aa4ac'; ell(960, 760, 560, 80); c.fill(); c.stroke();
  // кран
  c.fillStyle = '#d6dce0'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(900, 720); c.lineTo(900, 300); c.quadraticCurveTo(900, 200, 1000, 200); c.lineTo(1100, 200); c.lineTo(1100, 262); c.lineTo(1010, 262); c.quadraticCurveTo(972, 262, 972, 300); c.lineTo(972, 720); c.closePath(); c.fill(); c.stroke();
  const flow = o.flow ?? 1; if (flow > 0) { for (let i = 0; i < 14; i++) { const k = ((t * 2.4 + i / 14) % 1); c.fillStyle = `rgba(190,225,245,${.55 * flow})`; c.fillRect(1070 + Math.sin(i * 3 + t * 5) * 2, 262 + k * 430, 14, 60); } c.fillStyle = `rgba(210,235,250,${.4 * flow})`; ell(1076, 700, 70 + Math.sin(t * 9) * 6, 16); c.fill(); }
  // раковина спереди + две руки (рукава белые) входят снизу слева и справа, варежки трутся под краном
  const rub = Math.sin(t * 11) * 22 * (o.rub ?? 1), sl = o.sleeve || '#f2f2ee';
  for (const side of [-1, 1]) { const mx = 1076 + side * (46 - Math.abs(rub) * .3) + side * rub * .3, my = 585 + (side > 0 ? rub * .5 : -rub * .5), bx = 1076 + side * 520, by = 1120, ang = Math.atan2(my - by, mx - bx);
    c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 150; c.beginPath(); c.moveTo(bx, by); c.lineTo(mx, my + 40); c.stroke(); c.strokeStyle = sl; c.lineWidth = 134; c.stroke(); c.restore();
    mitt(mx, my, 1.7, side * .35, '#efe6dc'); }
  c.fillStyle = '#e8eef0'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(-10, 1010); c.quadraticCurveTo(960, 930, 1930, 1010); c.lineTo(1930, 1090); c.lineTo(-10, 1090); c.closePath(); c.fill(); c.stroke();
  for (let i = 0; i < 26; i++) { const k = (t * .8 + rnd(i, 1)) % 1, bx = 1076 + (rnd(i, 2) - .5) * 260, by = 540 - k * 120 + rnd(i, 3) * 60; c.fillStyle = `rgba(255,255,255,${.7 * (1 - k)})`; ell(bx, by, 8 + rnd(i, 4) * 12, 8 + rnd(i, 4) * 12); c.fill(); c.strokeStyle = 'rgba(150,190,220,.6)'; c.lineWidth = 2; c.stroke(); }
  vign(.4);
}
export function bloodDraw(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#5a4a38'], [1, '#3a2c20']]); c.fillStyle = '#7a5a3a'; c.fillRect(0, 600, W, 480);   // кухонный стол
  for (let x = 0; x < W; x += 200) { c.fillStyle = 'rgba(30,16,6,.3)'; c.fillRect(x, 600, 3, 480); }
  glow(1000, 520, 700, '#ffb050', .22);
  // рука героя: рукав бирюзовый закатан, предплечье на столе
  c.save(); c.translate(900, 700); c.fillStyle = '#2f6468'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(-760, -110, 560, 220, 70); c.fill(); c.stroke();
  c.fillStyle = '#f1f6f8'; c.beginPath(); c.roundRect(-230, -92, 470, 184, 80); c.fill(); c.stroke(); c.strokeStyle = 'rgba(150,170,180,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-100, -20); c.quadraticCurveTo(0, -40, 100, -18); c.stroke();
  c.fillStyle = '#c8473c'; c.beginPath(); c.roundRect(-250, -100, 40, 200, 14); c.fill(); c.stroke();   // жгут
  mitt(330, 0, 2.2, 1.57, '#f4f8f9'); c.restore();
  // игла и пробирка (рука врача — белый рукав)
  const k = eOut(clamp(lt / .8)), nx = lerp(1500, 1000, k), ny = lerp(300, 640, k);
  c.save(); c.translate(nx, ny); c.rotate(-.55); c.fillStyle = 'rgba(210,235,245,.8)'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(60, -48, 440, 96, 40); c.fill(); c.stroke();
  const fill = clamp((lt - .8) / 1.6); c.fillStyle = '#b3141c'; c.beginPath(); c.roundRect(64, -44, 436 * fill, 88, 36); c.fill(); c.fillStyle = '#e8e8e8'; c.fillRect(0, -16, 64, 32); c.strokeRect(0, -16, 64, 32); c.fillStyle = '#c8ccd2'; c.beginPath(); c.moveTo(0, -4); c.lineTo(-88, 0); c.lineTo(0, 4); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#f2f2ee'; c.strokeStyle = INK; c.beginPath(); c.roundRect(440, -80, 340, 160, 40); c.fill(); c.stroke(); mitt(430, 0, 1.8, -1.5, '#efe6dc'); c.restore();
  if (lt > .75 && lt < 1.2) { glow(1010, 650, 110, '#ff2a2a', .5 * (1 - (lt - .75) / .45)); }
  vign(.5);
}
export function labelVial(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#6a5a48'], [1, '#3a3026']]); c.fillStyle = '#8a6a44'; c.fillRect(0, 760, W, 320); glow(960, 500, 800, '#ffc880', .2);
  c.save(); c.translate(960, 560); c.rotate(-.12); c.fillStyle = 'rgba(0,0,0,.3)'; ell(30, 330, 140, 22); c.fill();
  c.fillStyle = 'rgba(200,228,240,.55)'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-70, -300, 140, 620, 62); c.fill(); c.stroke(); c.fillStyle = '#b3141c'; c.beginPath(); c.roundRect(-62, -70, 124, 380, 56); c.fill();
  c.fillStyle = '#e8c8c0'; c.fillRect(-62, -70, 124, 8); c.fillStyle = '#2a6fd0'; c.beginPath(); c.roundRect(-76, -350, 152, 70, 14); c.fill(); c.stroke();
  c.fillStyle = '#f6f2e6'; c.strokeStyle = '#6a6458'; c.lineWidth = 3; c.fillRect(-70, -200, 140, 190); c.strokeRect(-70, -200, 140, 190);
  const txt = 'SAMPLE', n = Math.floor(clamp((lt - .5) / 1.3) * txt.length); c.fillStyle = '#1a2a6a'; c.font = '46px Caveat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt.slice(0, n), 0, -150); c.fillText(n >= 6 ? '001' : '', 0, -100);
  c.strokeStyle = '#8a98b0'; c.lineWidth = 3; line(-50, -60, 50, -60, '#8a98b0', 3); c.restore();
  const pk = clamp((lt - .4) / 1.4); mitt(lerp(1500, 1090, eOut(pk)), 330 + Math.sin(lt * 14) * 4, 1.9, .3, '#efe6dc'); c.save(); c.translate(lerp(1500, 1090, eOut(pk)) - 120, 300 + Math.sin(lt * 14) * 4); c.rotate(.9); c.fillStyle = '#2a2a2e'; c.fillRect(-10, -8, 130, 16); c.fillStyle = '#c8ccd2'; c.fillRect(-60, -6, 52, 12); c.restore();
  vign(.5);
}
export function vialQuestion(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#101a24'], [1, '#04080c']]); glow(960, 560, 700, '#ff4a4a', .12 + .06 * Math.sin(t * 3));
  c.save(); c.translate(960, 620); c.rotate(Math.sin(t * .9) * .04); c.fillStyle = 'rgba(0,0,0,.35)'; ell(20, 330, 150, 24); c.fill();
  c.fillStyle = 'rgba(200,228,240,.5)'; c.strokeStyle = '#cfe4f0'; c.lineWidth = 6; c.beginPath(); c.roundRect(-80, -320, 160, 640, 70); c.fill(); c.stroke(); c.fillStyle = '#b3141c'; c.beginPath(); c.roundRect(-72, -60, 144, 372, 64); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-52, -250, 14, 400); c.restore();
  for (let i = 0; i < 5; i++) { const a = spring(lt, .3 + i * .22, 3.2, .4), x = 960 + [-420, 400, -250, 270, 0][i], y = [300, 330, 760, 770, 150][i] - 30 * Math.sin(t * 1.5 + i); T('?', x, y, [210, 170, 130, 150, 260][i], { fill: i === 4 ? UI.key : '#fff', scale: a, rot: (i - 2) * .1, alpha: Math.min(1, a * 1.5) }); }
  vign(.5);
}
export function clock312(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#1c2430'], [1, '#080c12']]); const cx = 960, cy = 500, r = 330, k = spring(lt, 0, 2.6, .5);
  c.save(); c.translate(cx, cy); c.scale(.7 + .3 * k, .7 + .3 * k); contactShadow(0, 330, 560, 0, .5);
  c.fillStyle = '#f4f2ee'; c.strokeStyle = INK; c.lineWidth = 14; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 4;
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, l = i % 5 ? 14 : 34; line(Math.sin(a) * (r - 20), -Math.cos(a) * (r - 20), Math.sin(a) * (r - 20 - l), -Math.cos(a) * (r - 20 - l), INK, i % 5 ? 3 : 8); }
  const mt = 12 + Math.max(0, 1 - lt * .8) * 0 , ha = (3 + 12 / 60) / 12 * TAU, ma = 12 / 60 * TAU, shake = lt > .8 ? wobble(lt, .8, 9, 4) * .05 : 0;
  line(0, 0, Math.sin(ha + shake) * 170, -Math.cos(ha + shake) * 170, INK, 20); line(0, 0, Math.sin(ma + shake) * 260, -Math.cos(ma + shake) * 260, INK, 13); c.fillStyle = '#c8312b'; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fill(); c.restore();
  T('3:12', 960, 920, 150, { fill: UI.key, alpha: clamp((lt - .5) * 3), scale: .8 + .2 * spring(lt, .5, 3, .4) });
  vign(.5);
}

// ---------------------------------------------------------------- шкала «300 м»
export function depthCard(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#6a5a48'], [.18, '#4a3e32'], [1, '#14100c']]); c.fillStyle = '#5a7a3a'; c.fillRect(0, 0, W, 60);
  for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(0,0,0,${.12 + rnd(i, 3) * .2})`; ell(rnd(i, 1) * W, 80 + rnd(i, 2) * 1000, 30 + rnd(i, 4) * 90, 8 + rnd(i, 5) * 20); c.fill(); }
  const y300 = 960, k = eOut(clamp(lt / 1.4)), yb = lerp(60, y300, k);
  c.strokeStyle = '#ffd23f'; c.lineWidth = 8; c.setLineDash([22, 14]); c.beginPath(); c.moveTo(300, 60); c.lineTo(300, yb); c.stroke(); c.setLineDash([]); c.fillStyle = '#ffd23f'; poly([[300, yb + 24], [270, yb - 16], [330, yb - 16]], '#ffd23f');
  T(Math.round(k * 300) + ' M', 700, 560, 220, { fill: UI.key, scale: .8 + .2 * spring(lt, .2, 3, .5) });
  const hx = 300, hy = y300 + 10; contactShadow(hx, hy, 120, 0, .5); hero(hx, hy + 20, 40, { view: 'front', mood: 'scared', lamp: true, beam: null, vel: 0 });
  glow(hx, hy - 150, 240, '#ffe9a0', .4);
  vign(.55);
}

// ---------------------------------------------------------------- голосовое сообщение
export function voiceMsg(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#0c1018'], [1, '#05070c']]); glow(960, 480, 720, '#2a5fa8', .2);
  const pw = 700, ph = 760, px = 960 - pw / 2, py = 160; c.fillStyle = 'rgba(0,0,0,.4)'; rr(px + 12, py + 18, pw, ph, 70); c.fill(); c.fillStyle = '#12161e'; rr(px, py, pw, ph, 70); c.fill(); c.strokeStyle = '#3a404c'; c.lineWidth = 6; c.stroke();
  c.save(); rr(px + 22, py + 22, pw - 44, ph - 44, 52); c.clip(); c.fillStyle = '#0b0e15'; c.fillRect(px, py, pw, ph);
  const av = spring(lt, .1, 3, .5); c.fillStyle = '#2a3140'; c.beginPath(); c.arc(960, py + 190, 90 * av, 0, TAU); c.fill(); c.fillStyle = '#8a93a6'; c.beginPath(); c.arc(960, py + 165, 34 * av, 0, TAU); c.fill(); c.beginPath(); c.ellipse(960, py + 245, 56 * av, 40 * av, 0, Math.PI, TAU); c.fill();
  c.font = '54px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e8ecf4'; c.globalAlpha = clamp((lt - (o.nameAt ?? .6)) * 4); c.fillText(o.name || 'UNKNOWN NUMBER', 960, py + 340); c.globalAlpha = 1;
  c.fillStyle = '#7a8498'; c.font = '36px Anton'; c.fillText('VOICE MESSAGE', 960, py + 395);
  const prog = o.prog ?? clamp(lt / 3), n = 38, amp = o.amp ?? 1;
  for (let i = 0; i < n; i++) { const u = i / n, on = u < prog, base = .25 + .75 * Math.abs(noise1(i * .7 + 3, 5)), live = on ? 1 : .5, a = base * (o.flat ? .08 : 1) * (1 + (on && Math.abs(u - prog) < .06 ? .5 * Math.sin(t * 20) : 0)) * amp;
    c.fillStyle = on ? '#6fb0ff' : '#3a4558'; rr(px + 70 + i * 15.2, py + 520 - 90 * a * live, 9, 180 * a * live, 4); c.fill(); }
  c.fillStyle = '#243040'; rr(px + 70, py + 650, pw - 140, 10, 5); c.fill(); c.fillStyle = '#6fb0ff'; rr(px + 70, py + 650, (pw - 140) * prog, 10, 5); c.fill(); c.beginPath(); c.arc(px + 70 + (pw - 140) * prog, py + 655, 14, 0, TAU); c.fill();
  c.fillStyle = '#9aa6bc'; c.font = '34px Anton'; c.textAlign = 'left'; c.fillText(Math.floor(prog * 47 / 60) + ':' + String(Math.floor(prog * 47) % 60).padStart(2, '0'), px + 70, py + 700); c.textAlign = 'right'; c.fillText('0:47', px + pw - 70, py + 700);
  c.restore(); vign(.55);
}

// ---------------------------------------------------------------- доска: Земля, плита породы, волна
// o: earthAt, slabAt, xAt, mAt (300 m), waveAt, bounceAt (всё в секундах lt); presenter: true — учёная слева
export function whiteboard(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#7e8a92'], [1, '#56626a']]);
  c.fillStyle = '#c8ced2'; c.fillRect(0, 880, W, 200); c.fillStyle = '#e8eaec'; rr(250, 80, 1500, 800, 20); c.fill(); c.strokeStyle = '#8a949c'; c.lineWidth = 14; c.stroke(); c.fillStyle = '#aab2b8'; c.fillRect(250, 866, 1500, 30);
  for (const [x, col] of [[1300, '#c8312b'], [1380, '#2f6fb5'], [1460, '#1a1a1a']]) { c.fillStyle = col; rr(x, 850, 60, 18, 6); c.fill(); }
  glow(960, 400, 900, '#ffffff', .08);
  const ink = '#1d2a6a', pen = (pts, p, col = ink, w = 8) => { const c2 = S.c; const n = Math.max(1, Math.floor(pts.length * clamp(p))); c2.strokeStyle = col; c2.lineWidth = w; c2.lineCap = 'round'; c2.lineJoin = 'round'; c2.beginPath(); pts.slice(0, n + 1).forEach((q, i) => i ? c2.lineTo(q[0], q[1]) : c2.moveTo(q[0], q[1])); c2.stroke(); };
  // Земля (круг), волны
  const ea = clamp((lt - (o.earthAt ?? .2)) / 1.0), ec = [640, 520], er = 230;
  if (ea > 0) { const pts = []; for (let i = 0; i <= 48; i++) { const a = -Math.PI / 2 + i / 48 * TAU; pts.push([ec[0] + Math.cos(a) * er + noise1(i * .5, 2) * 4, ec[1] + Math.sin(a) * er]); } pen(pts, ea, '#1d4a8a', 9);
    if (ea > .8) { c.fillStyle = 'rgba(60,150,90,.55)'; for (const [dx, dy, w, h] of [[-90, -60, 110, 80], [60, -20, 90, 120], [-30, 90, 70, 50]]) { c.beginPath(); c.ellipse(ec[0] + dx, ec[1] + dy, w, h, .3, 0, TAU); c.fill(); } } }
  // плита породы справа: разрез
  const sa = clamp((lt - (o.slabAt ?? 1.0)) / .8);
  if (sa > 0) { const sx = 1000, sy = 560, sw = 620, sh = 250; c.save(); c.globalAlpha = sa; c.fillStyle = '#8a8f96'; c.strokeStyle = ink; c.lineWidth = 8; c.beginPath(); c.roundRect(sx, sy, sw * sa, sh, 8); c.fill(); c.stroke(); c.clip(); c.fillStyle = 'rgba(40,44,52,.25)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(sx + rnd(i, 1) * sw, sy + rnd(i, 2) * sh, 4 + rnd(i, 3) * 10, 0, TAU); c.fill(); } c.restore(); }
  const xa = clamp((lt - (o.xAt ?? 1.8)) / .4); if (xa > 0) { const x0 = 1300, y0 = 690, k = spring(lt, o.xAt ?? 1.8, 3.5, .4); c.strokeStyle = '#c8312b'; c.lineWidth = 14; c.lineCap = 'round'; const s = 24 * k; line(x0 - s, y0 - s, x0 + s, y0 + s, '#c8312b', 14); line(x0 + s, y0 - s, x0 - s, y0 + s, '#c8312b', 14); }
  const ma = clamp((lt - (o.mAt ?? 2.4)) / .6); if (ma > 0) { c.globalAlpha = ma; line(1650, 560, 1650, 810, ink, 6); line(1630, 560, 1670, 560, ink, 6); line(1630, 810, 1670, 810, ink, 6); c.globalAlpha = 1; T('300 M', 1500, 460, 110, { fill: '#ffd23f', stroke: '#1d2a6a', sw: .12, alpha: ma, scale: .8 + .2 * spring(lt, o.mAt ?? 2.4, 3, .4), shadow: false }); }
  // волна сверху: дуги падают; после bounceAt отскакивают от плиты
  const wa = o.waveAt, ba = o.bounceAt;
  if (wa != null && lt > wa) { for (let i = 0; i < 4; i++) { const k = ((lt - wa) * .55 - i * .22); if (k < 0) continue; const x = 1030 + i * 150, hit = 540, y = lerp(120, hit, clamp(k));
      if (ba == null || lt < ba + i * .0 || k < 1) { c.strokeStyle = 'rgba(20,100,200,.85)'; c.lineWidth = 8; c.lineCap = 'round'; for (let j = 0; j < 3; j++) { const yy = y - j * 34; c.globalAlpha = 1 - j * .28; c.beginPath(); c.moveTo(x - 50, yy - 14); c.quadraticCurveTo(x, yy + 14, x + 50, yy - 14); c.stroke(); } c.globalAlpha = 1; }
      if (k >= 1) { const b = clamp((k - 1) * 1.4); c.strokeStyle = `rgba(200,50,50,${1 - b})`; c.lineWidth = 8; const yy = hit - b * 220; for (let j = 0; j < 2; j++) { c.beginPath(); c.moveTo(x - 50 - b * 40 * (j + 1), yy - 14 + j * 30); c.quadraticCurveTo(x, yy - 40 + j * 30, x + 50 + b * 40 * (j + 1), yy - 14 + j * 30); c.stroke(); } if (k < 1.2) { glow(x, 548, 140, '#ffffff', .6 * (1.2 - k) / .2); } } } }
  // человечек-X (ты) под плитой подпись
  if (o.shell) { const a = clamp((lt - o.shell) / 1.0); c.strokeStyle = '#6a6e76'; c.lineWidth = 34 * a; c.beginPath(); c.arc(ec[0], ec[1], er + 24, 0, TAU * a); c.stroke(); }
  vign(.45);
}

// ---------------------------------------------------------------- разрез океана: подлодка, сонар
export function oceanSection(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#a8c8d8'], [.12, '#2f6a8a'], [.5, '#0f2e46'], [1, '#02060c']]);
  c.fillStyle = '#d8ecf2'; c.fillRect(0, 0, W, 60); c.fillStyle = '#4a86a8'; c.beginPath(); c.moveTo(0, 70); for (let x = 0; x <= W; x += 30) c.lineTo(x, 70 + Math.sin(x * .02 + t * 1.4) * 8); c.lineTo(W, 120); c.lineTo(0, 120); c.fill();
  // шкала глубины
  for (let i = 0; i <= 4; i++) { const y = 140 + i * 210; c.strokeStyle = 'rgba(255,255,255,.2)'; c.setLineDash([16, 14]); c.lineWidth = 2; c.beginPath(); c.moveTo(150, y); c.lineTo(W, y); c.stroke(); c.setLineDash([]); T(i * 100 + ' M', 80, y, 40, { fill: '#cfe4f0', stroke: '#0a1a2a', shadow: false }); }
  if (o.rockMark) { const a = clamp((lt - o.rockMark) / .6); c.fillStyle = `rgba(120,120,130,${.5 * a})`; c.fillRect(150, 140, 360, 630 * a); T('ROCK', 330, 190, 60, { fill: '#e8e4d8', alpha: a, shadow: false }); T('300 M', 330, 760, 60, { fill: UI.key, alpha: a, shadow: false });
    c.fillStyle = `rgba(20,70,120,${.4 * a})`; c.fillRect(1100, 140, 800, 840 * a); T('DEEP WATER', 1500, 190, 70, { fill: '#9ad8ff', alpha: a, shadow: false }); }
  // подлодка
  const sx = o.subX ?? lerp(1300, 700, clamp(lt / 6)), sy = (o.subY ?? 690) + Math.sin(t * .9) * 10, s = o.subS ?? 1; c.save(); c.translate(sx, sy); c.scale(s, s);
  c.fillStyle = '#2a3238'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 300, 52, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#3a444c'; c.beginPath(); c.roundRect(-60, -112, 110, 80, 18); c.fill(); c.stroke(); c.strokeStyle = '#1a1e22'; c.lineWidth = 6; line(-20, -112, -20, -140, '#1a1e22', 6);
  c.fillStyle = '#12161a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect(-230 + i * 70, -12, 28, 14, 4); c.fill(); }
  c.fillStyle = '#ffd88a'; for (let i = 0; i < 3; i++) { ell(-140 + i * 90, 14, 6, 6); c.fill(); } c.fillStyle = '#2a3238'; c.beginPath(); c.moveTo(-300, 0); c.lineTo(-350, -42); c.lineTo(-350, 42); c.closePath(); c.fill(); c.stroke(); const pr = t * 12; c.save(); c.translate(-360, 0); c.rotate(pr); c.fillStyle = '#5a646c'; c.fillRect(-4, -34, 8, 68); c.restore();
  glow(-110, 14, 160, '#ffd88a', .22); c.restore();
  // пузырьки
  for (let i = 0; i < 26; i++) { const k = (t * .12 + rnd(i, 1)) % 1; c.fillStyle = `rgba(210,235,250,${.3 * (1 - k)})`; ell(sx - 380 - k * 220 + rnd(i, 2) * 40, sy + 10 - k * 300 + rnd(i, 3) * 30, 4 + rnd(i, 4) * 6, 4 + rnd(i, 4) * 6); c.fill(); }
  // сонар
  for (const pt of (o.pings || [])) { const k = lt - pt; if (k < 0 || k > 2.2) continue; for (let j = 0; j < 3; j++) { const kk = k - j * .22; if (kk < 0) continue; c.strokeStyle = `rgba(125,255,168,${.8 * (1 - kk / 2)})`; c.lineWidth = 6; ell(sx, sy, 60 + kk * 520, 40 + kk * 360); c.stroke(); } }
  vign(.5);
}

// ---------------------------------------------------------------- волна над планетой / сквозь стихии
export function wavePlanet(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#04060c'], [1, '#0a1626']]); stars0(t);
  const cx = 960, cy = 1400, r = 880; const g = c.createRadialGradient(cx, cy, r * .9, cx, cy, r * 1.05); g.addColorStop(0, '#2a6fb0'); g.addColorStop(1, '#8ac8f0'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
  c.fillStyle = 'rgba(70,150,90,.55)'; for (const [dx, dy, w, h] of [[-300, -700, 230, 90], [250, -760, 260, 70], [-60, -820, 130, 40]]) { c.beginPath(); c.ellipse(cx + dx, cy + dy, w, h, .1, 0, TAU); c.fill(); }
  glow(cx, 560, 520, '#8ac8f0', .15);
  // волна сверху вниз
  for (let i = 0; i < 6; i++) { const k = ((lt * .5 - i * .12)); if (k < 0 || k > 1.2) continue; const y = lerp(-80, 520, clamp(k)); for (let j = 0; j < 4; j++) { const rr2 = 120 + j * 50 + k * 520; c.strokeStyle = `rgba(255,${120 - j * 20},90,${.6 * (1 - clamp(k) * .5) * (1 - j * .2)})`; c.lineWidth = 10; c.beginPath(); c.ellipse(960, y, rr2, rr2 * .2, 0, 0, Math.PI); c.stroke(); } }
  const ar = clamp(lt / .6), bob = Math.sin(t * 3) * 10; c.fillStyle = '#ff5a3c'; poly([[960, 330 + bob], [880, 210 + bob], [930, 210 + bob], [930, 90 + bob], [990, 90 + bob], [990, 210 + bob], [1040, 210 + bob]], '#ff5a3c', INK, 5);
  vign(.5);
}
const stars0 = t => { const c = S.c; for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.3 + .5 * (.5 + .5 * Math.sin(t * 2 + i))})`; ell(rnd(i, 1) * W, rnd(i, 2) * 560, 1.6, 1.6); c.fill(); } };
// три стихии: воздух, стена, вода — волна проходит насквозь, затем упирается в плиту породы (o.stop)
export function waveThrough(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#1a2434'], [1, '#080c14']]); const names = ['AIR', 'WALLS', 'WATER'], xs = [380, 960, 1540], front = lerp(0, 3, clamp(lt / (o.dur ?? 3)));
  names.forEach((nm, i) => { const x = xs[i], y = 520, k = spring(lt, .15 + i * .3, 3, .45); c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = '#1e2a3c'; c.strokeStyle = '#4a5a74'; c.lineWidth = 6; rr(-240, -280, 480, 560, 36); c.fill(); c.stroke();
    if (i === 0) { c.strokeStyle = '#9ad8ff'; c.lineWidth = 8; c.lineCap = 'round'; for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(-170, -150 + j * 90); c.bezierCurveTo(-80, -190 + j * 90 + Math.sin(t * 2 + j) * 14, 80, -110 + j * 90, 170, -150 + j * 90); c.stroke(); } }
    if (i === 1) { for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) { c.fillStyle = (r + q) % 2 ? '#b0623e' : '#9a5232'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-180 + q * 120 + (r % 2) * 40 - 30, -220 + r * 84, 112, 76); c.strokeRect(-180 + q * 120 + (r % 2) * 40 - 30, -220 + r * 84, 112, 76); } }
    if (i === 2) { c.fillStyle = '#2f6fb5'; c.fillRect(-200, -200, 400, 400); c.strokeStyle = '#9ad8ff'; c.lineWidth = 7; for (let j = 0; j < 4; j++) { c.beginPath(); for (let q = -200; q <= 200; q += 10) { const yy = -140 + j * 90 + Math.sin(q * .05 + t * 3 + j) * 14; q === -200 ? c.moveTo(q, yy) : c.lineTo(q, yy); } c.stroke(); } }
    c.restore(); T(nm, x, 880, 70, { fill: '#cfe4f0', alpha: clamp((lt - .5 - i * .3) * 3) });
    const px = clamp((front - i) , 0, 1); if (px > 0 && px < 1.02) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(x - 240 + 480 * px - 60, 0, x - 240 + 480 * px + 10, 0); g.addColorStop(0, 'rgba(255,90,60,0)'); g.addColorStop(1, 'rgba(255,120,80,.8)'); c.fillStyle = g; c.fillRect(x - 240 + 480 * px - 60, 260, 70, 520); c.restore(); }
    if (px >= 1) { c.fillStyle = 'rgba(255,90,60,.18)'; rr(x - 240, 240, 480, 560, 36); c.fill(); } });
  if (o.stop) { const a = clamp((lt - o.stop) / .5), sx = 1840; c.fillStyle = `rgba(130,134,142,${a})`; c.fillRect(sx - 30, 240, 90 * a, 560); T('?', 960, 160, 120, { fill: UI.key, alpha: a }); }
  vign(.5);
}

// ---------------------------------------------------------------- Виктор: остров изнутри, домик и коптильня
export function hutInterior(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#2a2018'], [1, '#14100c']]); for (let x = 0; x < W; x += 120) { c.fillStyle = (x / 120) % 2 ? 'rgba(255,200,120,.05)' : 'rgba(0,0,0,.12)'; c.fillRect(x, 0, 120, 760); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x, 0, 3, 760); }
  vgrad(760, H, [[0, '#4a3620'], [1, '#2a1e12']]); c.fillStyle = 'rgba(0,0,0,.3)'; for (let x = -20; x < W; x += 150) c.fillRect(x, 760, 4, 320);
  // окно с морем
  c.fillStyle = '#0a1a24'; c.fillRect(1340, 120, 400, 300); const wg = c.createLinearGradient(0, 120, 0, 420); wg.addColorStop(0, '#2a4a60'); wg.addColorStop(.5, '#6a8a9a'); wg.addColorStop(.52, '#1a3a4a'); wg.addColorStop(1, '#0a1a24'); c.fillStyle = wg; c.fillRect(1346, 126, 388, 288); c.strokeStyle = '#4a3220'; c.lineWidth = 14; c.strokeRect(1340, 120, 400, 300); line(1540, 120, 1540, 420, '#4a3220', 10); line(1340, 270, 1740, 270, '#4a3220', 10);
  // карта на стене
  if (o.map !== false) { const mk = o.mapAt != null ? clamp((lt - o.mapAt) / .6) : 1; c.save(); c.translate(560, 330); c.rotate(-.02); c.fillStyle = `rgba(226,214,178,${mk})`; c.strokeStyle = '#4a3a24'; c.lineWidth = 5; c.fillRect(-280, -200, 560, 400); c.strokeRect(-280, -200, 560, 400);
    c.globalAlpha = mk; c.fillStyle = '#8aa8b4'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-190 + i * 80, -60 + Math.sin(i * 2) * 60, 60, 40, .4 * i, 0, TAU); c.fill(); } c.strokeStyle = '#4a3a24'; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { line(-280, i * 80, 280, i * 80, 'rgba(60,40,20,.35)', 2); line(i * 110, -200, i * 110, 200, 'rgba(60,40,20,.35)', 2); }
    const pins = [[-150, -80], [20, -20], [150, 70], [-60, 110], [110, -110]]; pins.forEach(([px, py], i) => { const a = clamp((lt - (o.mapAt ?? 0) - .6 - i * .3) / .3); if (a > 0) { c.fillStyle = '#c8312b'; c.beginPath(); c.arc(px, py, 12 * a, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); } if (i && a > 0) { const q = pins[i - 1]; line(q[0], q[1], lerp(q[0], px, a), lerp(q[1], py, a), '#c8312b', 3); } }); c.restore(); c.globalAlpha = 1; }
  // стол, телевизор
  c.fillStyle = '#6a4a2c'; c.strokeStyle = INK; c.lineWidth = 5; c.fillRect(700, 700, 800, 40); c.strokeRect(700, 700, 800, 40); c.fillRect(740, 740, 36, 300); c.fillRect(1424, 740, 36, 300);
  if (o.tv !== false) { c.fillStyle = '#2a2a2e'; c.beginPath(); c.roundRect(920, 470, 340, 230, 20); c.fill(); c.stroke(); c.fillStyle = '#0a1018'; c.beginPath(); c.roundRect(940, 488, 250, 194, 14); c.fill();
    c.save(); c.beginPath(); c.roundRect(940, 488, 250, 194, 14); c.clip(); c.fillStyle = '#1a2a40'; c.fillRect(940, 488, 250, 194); const fl = .8 + .2 * Math.sin(t * 20); c.globalAlpha = fl;
    // на экране: лицо героя (круг + панама) и бегущая строка
    c.fillStyle = '#f1f6f8'; c.beginPath(); c.arc(1065, 590, 46, 0, TAU); c.fill(); c.fillStyle = '#8c8a4e'; c.beginPath(); c.moveTo(1016, 580); c.bezierCurveTo(1018, 520, 1112, 520, 1114, 580); c.closePath(); c.fill(); c.fillStyle = INK; ell(1050, 592, 4, 5); c.fill(); ell(1080, 592, 4, 5); c.fill();
    c.fillStyle = '#d0201f'; c.fillRect(940, 640, 250, 42); T('LEGEND', 1065, 661, 34, { fill: '#fff', shadow: false, stroke: '#d0201f' }); c.restore(); glow(1065, 590, 300, '#7ab0ff', .25); c.fillStyle = '#3a3a3e'; c.beginPath(); c.arc(1225, 540, 12, 0, TAU); c.fill(); c.beginPath(); c.arc(1225, 580, 12, 0, TAU); c.fill(); }
  // радио
  if (o.radio) { c.fillStyle = '#6a4a2c'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(1330, 590, 190, 110, 14); c.fill(); c.stroke(); c.fillStyle = '#d8cfa8'; c.fillRect(1346, 606, 120, 36); const dx = 1346 + (.5 + .5 * Math.sin(t * .8)) * 120; line(dx, 606, dx, 642, '#c8312b', 3); c.fillStyle = '#2a2a2e'; ell(1490, 640, 16, 16); c.fill(); line(1500, 590, 1560, 480, '#aab2ba', 4); glow(1400, 620, 160, '#ffd88a', .25); for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1; c.strokeStyle = `rgba(255,230,160,${.5 * (1 - k)})`; c.lineWidth = 4; c.beginPath(); c.arc(1425, 645, 40 + k * 110, -.9, .9 - Math.PI / 2 + .9 - .9 + 0); c.stroke(); } }
  // лампа
  glow(300, 520, 520, '#ffb050', .28); c.fillStyle = '#c8b060'; c.fillRect(290, 560, 20, 40); c.fillStyle = '#ffe9a8'; ell(300, 540, 18, 24); c.fill();
  darkness(.28, [{ x: 300, y: 520, r: 760, a: .7 }, { x: 1065, y: 590, r: 520, a: .55 }], '6,4,2');
}
export function smokehouse(t, lt, o = {}) {
  const c = S.c; vgrad(0, 640, [[0, '#7a8c9c'], [.6, '#b8c4c8'], [1, '#dde2e0']]); c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 5; i++) { const x = ((rnd(i, 1) * 2300 + t * 6) % 2300) - 200; ell(x, 70 + rnd(i, 3) * 220, 190 + rnd(i, 4) * 160, 22 + rnd(i, 5) * 14); c.fill(); }
  vgrad(560, 760, [[0, '#7a98a4'], [1, '#2f5a6c']]); c.strokeStyle = 'rgba(235,245,250,.35)'; c.lineWidth = 3; for (let k = 0; k < 16; k++) { c.beginPath(); for (let x = 0; x <= W; x += 24) { const y = 580 + k * 12 + Math.sin(x * .02 + t * 1.3 + k) * 3; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  vgrad(740, H, [[0, '#6a6e68'], [1, '#3a3c38']]); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(0,0,0,${.08 + rnd(i, 1) * .12})`; ell(rnd(i, 2) * W, 760 + rnd(i, 3) * 320, 30 + rnd(i, 4) * 80, 10 + rnd(i, 5) * 22); c.fill(); }
  const hx = 760, hy = 800; c.fillStyle = 'rgba(0,0,0,.3)'; ell(hx + 40, hy + 14, 420, 26); c.fill();
  c.fillStyle = '#6a4a30'; c.strokeStyle = INK; c.lineWidth = 5; c.fillRect(hx - 280, hy - 300, 560, 300); c.strokeRect(hx - 280, hy - 300, 560, 300); for (let x = hx - 280; x < hx + 280; x += 40) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, hy - 300, 3, 300); }
  poly([[hx - 320, hy - 300], [hx, hy - 430], [hx + 320, hy - 300]], '#3a3c40', INK, 5); c.fillStyle = '#2a2a2e'; c.fillRect(hx + 130, hy - 500, 70, 140); c.strokeRect(hx + 130, hy - 500, 70, 140);
  c.fillStyle = '#1a1210'; c.fillRect(hx - 60, hy - 220, 120, 220); c.strokeRect(hx - 60, hy - 220, 120, 220); glow(hx, hy - 80, 180, '#ff8a2a', .35);
  for (let i = 0; i < 22; i++) { const k = (t * .22 + i / 22) % 1; c.fillStyle = `rgba(190,190,195,${.5 * (1 - k)})`; const r = 26 + k * 110; ell(hx + 165 + Math.sin(k * 6 + i) * 30 + k * 110, hy - 500 - k * 440, r, r); c.fill(); }
  // стойки с рыбой
  for (const rx of [hx + 360, hx + 500]) { c.strokeStyle = '#5a3c22'; c.lineWidth = 8; line(rx - 70, hy, rx - 70, hy - 250, '#5a3c22', 8); line(rx + 70, hy, rx + 70, hy - 250, '#5a3c22', 8); line(rx - 70, hy - 250, rx + 70, hy - 250, '#5a3c22', 8); for (let i = 0; i < 4; i++) { const fx = rx - 52 + i * 34, sw = Math.sin(t * 1.3 + i + rx) * 3; c.save(); c.translate(fx, hy - 244); c.rotate(sw * .02); c.fillStyle = '#b8a888'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 52, 13, 54, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#8a7a5a'; poly([[0, 100], [-12, 128], [12, 128]], '#8a7a5a', INK, 3); c.restore(); } }
  // флаг из простыни на мачте
  const fx = 1700, fy = 330; c.strokeStyle = '#4a3220'; c.lineWidth = 10; line(fx, hy + 20, fx, fy - 40, '#4a3220', 10);
  const waveY = x => Math.sin(x * .03 - t * 3.2) * (6 + x * .06); c.beginPath(); c.moveTo(fx, fy); for (let x = 0; x <= 230; x += 10) c.lineTo(fx + x, fy + waveY(x)); for (let x = 230; x >= 0; x -= 10) c.lineTo(fx + x, fy + 150 + waveY(x)); c.closePath(); c.fillStyle = '#efe9d8'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  c.strokeStyle = 'rgba(120,100,70,.55)'; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); for (let x = 0; x <= 230; x += 10) x ? c.lineTo(fx + x, fy + 76 + waveY(x)) : c.moveTo(fx + x, fy + 76 + waveY(x)); c.stroke(); c.setLineDash([]);
  vign(.45);
}
export function flagClose(t, lt) {
  const c = S.c; vgrad(0, H, [[0, '#8aa0b0'], [1, '#d8dedc']]); c.strokeStyle = '#4a3220'; c.lineWidth = 36; line(140, 1100, 140, 40, '#4a3220', 36);
  const wv = x => Math.sin(x * .006 - t * 3.4) * (14 + x * .09), x0 = 140, fy = 230; c.beginPath(); c.moveTo(x0, fy); for (let x = 0; x <= 1600; x += 20) c.lineTo(x0 + x, fy + wv(x)); for (let x = 1600; x >= 0; x -= 20) c.lineTo(x0 + x, fy + 640 + wv(x)); c.closePath();
  const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#f6f0de'); g.addColorStop(.5, '#e6dfca'); g.addColorStop(1, '#f2ecda'); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
  c.save(); c.clip(); c.strokeStyle = 'rgba(100,80,50,.6)'; c.lineWidth = 5; c.setLineDash([22, 14]); for (const dy of [160, 320, 480]) { c.beginPath(); for (let x = 0; x <= 1600; x += 20) { const y = fy + dy + wv(x); x ? c.lineTo(x0 + x, y) : c.moveTo(x0 + x, y); } c.stroke(); } c.setLineDash([]);
  c.fillStyle = 'rgba(160,130,90,.25)'; for (let i = 0; i < 6; i++) { ell(500 + i * 220, 420 + Math.sin(i * 3) * 80, 70, 50); c.fill(); } c.restore();
  vign(.4);
}

// ---------------------------------------------------------------- снимок фермы сверху (штамп с датой), кольцо машин
export function aerialPhoto(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#2a2f34'], [1, '#16191d']]); const k = spring(lt, 0, 2.6, .55);
  c.save(); c.translate(960, 480); c.rotate(-.04 + (1 - k) * .1); c.scale(.8 + .2 * k, .8 + .2 * k); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-668, -358, 1360, 760); c.fillStyle = '#f2efe6'; c.fillRect(-680, -370, 1360, 760);
  c.beginPath(); c.rect(-640, -330, 1280, 640); c.clip(); c.fillStyle = '#7a9a52'; c.fillRect(-640, -330, 1280, 640);
  for (let r = 0; r < 9; r++) { c.fillStyle = r % 2 ? '#8aa85a' : '#6e8e48'; c.fillRect(-640, -330 + r * 72, 1280, 72); } c.fillStyle = '#b8a070'; c.beginPath(); c.ellipse(0, 20, 330, 190, 0, 0, TAU); c.fill();   // двор
  c.strokeStyle = '#a08a64'; c.lineWidth = 36; c.beginPath(); c.moveTo(-640, 250); c.bezierCurveTo(-300, 200, -200, 330, 40, 200); c.stroke();   // дорога
  poly([[-250, -140], [-110, -140], [-110, -40], [-250, -40]], '#7a3a2a', INK, 4); poly([[-250, -140], [-180, -190], [-110, -140]], '#8a4a38', INK, 3);   // крыша дома сверху
  poly([[120, -170], [330, -170], [330, -50], [120, -50]], '#8a3a2c', INK, 4); line(225, -170, 225, -50, '#5a2018', 4);   // амбар
  const cars = Math.min(6, Math.floor(clamp((lt - .9) / .35) * 6 + (lt > 1.2 ? 0 : 0)));
  for (let i = 0; i < cars; i++) { const a = (lt * .9 + i / 6) * TAU, rx = 360 + (i % 2) * 40, ry = 200 + (i % 2) * 30, x = Math.cos(a) * rx * .8, y = 20 + Math.sin(a) * ry * .8; c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); c.fillStyle = '#101216'; c.beginPath(); c.roundRect(-26, -12, 52, 24, 6); c.fill(); c.fillStyle = '#3a4048'; c.fillRect(-8, -9, 18, 18); c.restore(); c.fillStyle = 'rgba(190,160,120,.25)'; ell(x - Math.cos(a + Math.PI / 2) * 50, y - Math.sin(a + Math.PI / 2) * 50, 40, 20); c.fill(); }
  c.strokeStyle = `rgba(230,40,40,${.9 * clamp((lt - .5) * 3)})`; c.lineWidth = 6; ell(-180, -90, 140 - 30 * clamp((lt - .5) * 2), 100 - 22 * clamp((lt - .5) * 2)); c.stroke(); line(-180 - 170, -90, -180 + 170, -90, c.strokeStyle, 3); line(-180, -90 - 130, -180, -90 + 130, c.strokeStyle, 3);
  c.restore();
  c.save(); c.translate(960, 480); c.rotate(-.04 + (1 - k) * .1); c.scale(.8 + .2 * k, .8 + .2 * k); c.fillStyle = '#ff9a2a'; c.font = '54px Anton'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.shadowColor = '#000'; c.shadowBlur = 6; c.fillText(o.stamp || 'DAY 300', 600, 270); c.restore();
  vign(.5);
}

// ---------------------------------------------------------------- координаты и карта связей
export function coordMap(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#06121c'], [1, '#02060a']]); c.strokeStyle = 'rgba(80,200,200,.14)'; c.lineWidth = 2; for (let x = 0; x <= W; x += 80) line(x, 0, x, H, c.strokeStyle, 2); for (let y = 0; y <= H; y += 80) line(0, y, W, y, c.strokeStyle, 2);
  c.fillStyle = 'rgba(40,110,120,.35)'; for (const [x, y, w, h, r] of [[480, 400, 330, 190, .3], [980, 330, 280, 170, -.2], [1360, 600, 250, 150, .2], [620, 740, 220, 100, 0]]) { c.beginPath(); c.ellipse(x, y, w, h, r, 0, TAU); c.fill(); }
  const hub = [1180, 520], pts = [[300, 300], [520, 640], [780, 220], [880, 760], [1500, 280], [1640, 700], [420, 520], [1060, 900], [1400, 860], [700, 480]];
  pts.forEach(([x, y], i) => { const a = clamp((lt - .3 - i * .22) / .3); if (a <= 0) return; line(x, y, lerp(x, hub[0], clamp((lt - .3 - i * .22) / .5)), lerp(y, hub[1], clamp((lt - .3 - i * .22) / .5)), 'rgba(255,210,63,.55)', 3); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, 10 * a, 0, TAU); c.fill(); glow(x, y, 40, '#ffd23f', .5 * a);
    T(`${(40 + i * 3.7 + rnd(i, 3) * 9).toFixed(3)}  ${(8 + i * 5.1 + rnd(i, 4) * 12).toFixed(3)}`, x + 20, y - 26, 28, { fill: '#9ad8d0', align: 'left', shadow: false, stroke: '#04121a', alpha: a }); });
  const ha = spring(lt, 2.2, 3, .4); for (let j = 0; j < 3; j++) { const k = ((t * .7 + j / 3) % 1); c.strokeStyle = `rgba(255,90,60,${.8 * (1 - k)})`; c.lineWidth = 6; ell(hub[0], hub[1], 30 + k * 130 * ha, 30 + k * 130 * ha); c.stroke(); }
  c.fillStyle = '#ff5a3c'; c.beginPath(); c.arc(hub[0], hub[1], 22 * ha, 0, TAU); c.fill(); glow(hub[0], hub[1], 200, '#ff5a3c', .6 * ha); T('VICTOR', hub[0], hub[1] + 80, 60, { fill: '#ff5a3c', alpha: ha, shadow: false });
  vign(.5);
}
export function linksMap(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#071626'], [1, '#02060c']]); c.strokeStyle = 'rgba(80,160,220,.14)'; for (let x = 0; x <= W; x += 100) line(x, 0, x, H, c.strokeStyle, 2); for (let y = 0; y <= H; y += 100) line(0, y, W, y, c.strokeStyle, 2);
  c.fillStyle = 'rgba(50,100,150,.35)'; for (const [x, y, w, h, r] of [[460, 420, 320, 200, .2], [1000, 360, 260, 170, -.3], [1400, 640, 280, 160, .2], [700, 760, 200, 110, 0]]) { c.beginPath(); c.ellipse(x, y, w, h, r, 0, TAU); c.fill(); }
  const isl = [1360, 560], you = [420, 520];
  for (let i = 0; i < 41; i++) { const a = rnd(i, 3) * TAU, r = 6 + Math.sqrt(rnd(i, 4)) * 78, x = isl[0] + Math.cos(a) * r, y = isl[1] + Math.sin(a) * r * .8, p = clamp((lt - .3 - i * .04) / .25); if (p <= 0) continue; c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, 6 * p, 0, TAU); c.fill(); if (i % 4 === 0) { const q = clamp((lt - 1.2 - i * .02) / .8); line(x, y, lerp(x, you[0], eOut(q)), lerp(y, you[1], eOut(q)), 'rgba(255,210,63,.4)', 2); } }
  c.strokeStyle = 'rgba(255,210,63,.75)'; c.lineWidth = 5; ell(isl[0], isl[1], 110, 90); c.stroke();
  const ya = spring(lt, 1.0, 3, .4); c.fillStyle = '#4aa8ff'; c.beginPath(); c.arc(you[0], you[1], 26 * ya, 0, TAU); c.fill(); glow(you[0], you[1], 160, '#4aa8ff', .6 * ya); T('YOU', you[0], you[1] - 70, 64, { fill: '#7fd8ff', alpha: ya, shadow: false });
  T('41', isl[0], isl[1] - 150, 110, { fill: UI.key, scale: .6 + .4 * spring(lt, .5, 3, .4), alpha: clamp(lt * 3) });
  vign(.5);
}

// ---------------------------------------------------------------- обрыв (метафора: прыжок с обрыва) / машина-сделка
export function cliffLena(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#2a2a4a'], [.5, '#c87a58'], [1, '#f0c890']]); glow(1500, 560, 520, '#fff0c0', .5); c.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 4; i++) { ell(300 + i * 480, 160 + rnd(i, 1) * 120, 260, 34); c.fill(); }
  c.fillStyle = '#1a1a24'; c.beginPath(); c.moveTo(0, 1080); c.lineTo(0, 700); c.lineTo(520, 700); c.lineTo(640, 740); c.lineTo(700, 860); c.lineTo(660, 1080); c.closePath(); c.fill();
  c.fillStyle = '#3a3a52'; c.beginPath(); c.moveTo(900, 1080); c.lineTo(980, 880); c.lineTo(1500, 850); c.lineTo(1920, 900); c.lineTo(1920, 1080); c.closePath(); c.fill();   // дальний берег провала
  const lean = clamp((lt - .3) / 1.6) * .22, arms = clamp((lt - .2) / 1.2);
  person2(t, 560, 706, 118, CAST.lena, { back: true, facing: 1, mood: 'scared', lean, armL: [-1.45 * arms - .1, .1], armR: [1.45 * arms + .1, -.1], sway: .35 + Math.sin(t * 3) * .1 });
  for (let i = 0; i < 24; i++) { const k = (t * .5 + rnd(i, 1)) % 1; c.strokeStyle = `rgba(255,255,255,${.25 * (1 - k)})`; c.lineWidth = 3; c.beginPath(); c.moveTo(1900 - k * 2200, 200 + rnd(i, 2) * 700); c.lineTo(1900 - k * 2200 - 90, 200 + rnd(i, 2) * 700); c.stroke(); }
  const ha = clamp((lt - 1.3) / 1.0); if (ha > 0) { const hx = lerp(1900, 870, eOut(ha)); c.save(); c.translate(hx, 640); c.rotate(-.08); c.fillStyle = '#2f6468'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(0, -50, 700, 100, 40); c.fill(); c.stroke(); mitt(-10, 0, 1.8, 1.57); c.restore(); }
  vign(.55);
}
export function carDeal(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#2a2a30'], [1, '#101216']]); for (let i = 0; i < 40; i++) { const k = (t * 1.4 + rnd(i, 1)) % 1; c.strokeStyle = 'rgba(160,190,220,.35)'; c.lineWidth = 2; const x = rnd(i, 2) * W, y = k * 1200 - 100; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 10, y + 40); c.stroke(); }
  // салон, вид из-за плеча: дверь с окном, оконная рама
  c.fillStyle = '#1a1c22'; c.fillRect(0, 0, W, H); c.fillStyle = '#0a0c12'; c.fillRect(120, 120, 1680, 520); const wg = c.createLinearGradient(0, 120, 0, 640); wg.addColorStop(0, '#2a3446'); wg.addColorStop(1, '#10151e'); c.fillStyle = wg; c.fillRect(140, 140, 1640, 480);
  glow(1450, 300, 380, '#ffd88a', .25); c.fillStyle = '#0e0f14'; c.beginPath(); c.moveTo(1100, 620); c.bezierCurveTo(1120, 260, 1380, 220, 1520, 280); c.bezierCurveTo(1640, 330, 1640, 520, 1700, 620); c.closePath(); c.fill();   // силуэт незнакомки
  c.fillStyle = '#0e0f14'; c.beginPath(); c.arc(1400, 290, 120, 0, TAU); c.fill();
  const ea = eOut(clamp((lt - .5) / 1.0)), ex = lerp(1200, 800, ea); c.save(); c.translate(ex, 560 - ea * 10); c.rotate(-.05); c.fillStyle = '#e8dcc0'; c.strokeStyle = INK; c.lineWidth = 5; c.fillRect(-90, -40, 180, 90); c.strokeRect(-90, -40, 180, 90); line(-90, -40, 0, 20, 'rgba(0,0,0,.5)', 3); line(90, -40, 0, 20, 'rgba(0,0,0,.5)', 3); c.fillStyle = '#c8e0a0'; c.fillRect(-82, -48, 164, 12); c.restore();
  person2(t, 480, 1180, 150, CAST.lena, { facing: 1, mood: 'worried', armR: [-1.2, -.2], look: [R0(150), 0] });
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 780, W, 300); vign(.6);
}
const R0 = R => R * .12;

// ---------------------------------------------------------------- руки: SIM-карта из ладони Лены в ладонь героя
export function simHands(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#3a4650'], [1, '#1a2026']]); c.fillStyle = '#e8eef0'; c.fillRect(0, 760, W, 320); glow(960, 460, 800, '#ffffff', .12);
  const k = eOut(clamp(lt / .9)), ax = lerp(-300, 500, k);
  c.save(); c.translate(ax, 560); c.rotate(.05); c.fillStyle = '#3f6a8f'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(-760, -90, 760, 180, 60); c.fill(); c.stroke();   // рукав Лены (рваный)
  c.fillStyle = '#e8e2d6'; c.beginPath(); c.moveTo(-40, 90); c.lineTo(-10, 140); c.lineTo(-70, 100); c.fill(); mitt(40, 0, 2.4, 1.57, '#ece6dc'); c.restore();
  const hx = 1250; c.save(); c.translate(hx, 640); c.rotate(-.06); c.fillStyle = '#2f6468'; c.beginPath(); c.roundRect(240, -80, 700, 160, 50); c.fill(); c.stroke(); c.fillStyle = '#f4f8f9'; c.beginPath(); c.roundRect(-90, -64, 340, 130, 60); c.fill(); c.stroke(); c.restore();   // ладонь героя
  const d = clamp((lt - .9) / .9), cx = lerp(ax + 180, hx - 10, eOut(d)), cy = lerp(560, 600 - spring(lt, 1.6, 3, .4) * 0, d); simCard(cx, cy, 1.6, .2 - d * .2);
  if (lt > 1.8) glow(hx, 600, 200, '#ffd23f', .5 * Math.max(0, 1 - (lt - 1.8) * 1.6));
  vign(.5);
}

// ---------------------------------------------------------------- выбор: TELL / HIDE, финальная карточка
export function pathsChoice(t, lt, o = {}) {
  const c = S.c, k = eOut(clamp(lt / .8));
  vgrad(0, H, [[0, '#2a1608'], [1, '#08040a']]); // левая половина: свет и вспышки
  c.save(); c.beginPath(); c.rect(0, 0, 960, H); c.clip(); vgrad(0, H, [[0, '#4a3a20'], [1, '#18100a']], 0, 960); for (let i = 0; i < 12; i++) { const fl = Math.max(0, Math.sin(t * 7 + i * 2.1)); glow(rnd(i, 1) * 900 + 30, 300 + rnd(i, 2) * 500, 160, '#ffffff', .6 * fl * fl); }
  for (let i = 0; i < 18; i++) { const x = 40 + (i % 9) * 100 + (Math.floor(i / 9) % 2) * 50, y = 760 + Math.floor(i / 9) * 130; person2(t, x, y, 26, look(i, 3, 'f'), { phone: 1, armR: [2.5, .4], propR: phoneProp(1), mood: 'happy', i }); } c.restore();
  c.save(); c.beginPath(); c.rect(960, 0, 960, H); c.clip(); vgrad(0, H, [[0, '#0a1018'], [1, '#04060a']], 960, 960); c.fillStyle = '#1a2a22'; c.beginPath(); c.moveTo(960, 840); c.lineTo(1400, 760); c.lineTo(1920, 840); c.lineTo(1920, 1080); c.lineTo(960, 1080); c.closePath(); c.fill();
  c.fillStyle = '#2a1e14'; c.fillRect(1380, 600, 240, 170); poly([[1360, 600], [1500, 520], [1640, 600]], '#14100c', INK, 3); c.fillStyle = '#ffd88a'; c.fillRect(1470, 650, 40, 50); glow(1490, 675, 160, '#ffb050', .35 + .1 * Math.sin(t * 3)); c.restore();
  line(960, 0, 960, H, '#ffd23f', 8 * k); glow(960, 540, 300, '#ffd23f', .15);
  T('TELL', 480, 300, 190, { fill: '#ffd23f', scale: spring(lt, .3, 3, .45), alpha: clamp(lt * 3) }); T('HIDE', 1440, 300, 190, { fill: '#7fd8ff', scale: spring(lt, .6, 3, .45), alpha: clamp(lt * 3) });
  vign(.55);
}
export function endCard(t, lt, o = {}) {
  const c = S.c; c.fillStyle = '#05060a'; c.fillRect(0, 0, W, H); glow(960, 540, 900, '#2a3a6a', .22);
  const k = spring(lt, .1, 2.6, .5); T('WHAT WOULD', 960, 330, 190, { fill: '#fff', scale: .6 + .4 * k, alpha: clamp(lt * 4) }); T('YOU DO?', 960, 520, 220, { fill: UI.key, scale: .6 + .4 * spring(lt, .35, 2.6, .5), alpha: clamp((lt - .2) * 4) });
  const msgs = [['TELL THE WORLD', 'l'], ['HIDE IT', 'r'], ['TRUST LENA?', 'l'], ['GO FIND VICTOR', 'r'], ['TELL!', 'l'], ['KEEP QUIET', 'r']];
  msgs.forEach(([m, side], i) => { const at = .9 + i * .38, q = eOut(clamp((lt - at) / .45)); if (q <= 0) return; const x = side === 'l' ? 290 + (i % 3) * 40 : 1630 - (i % 3) * 40, y = 760 + Math.floor(i / 2) * 100 - 120, off = (1 - q) * (side === 'l' ? -700 : 700);
    c.save(); c.translate(x + off, y); c.fillStyle = side === 'l' ? '#2f6fb5' : '#7b2f86'; const w = c.measureText(m).width; c.font = '44px Anton'; const tw = c.measureText(m).width + 70; rr(-tw / 2, -44, tw, 88, 44); c.fill(); c.beginPath(); c.moveTo(side === 'l' ? -tw / 2 + 24 : tw / 2 - 24, 40); c.lineTo(side === 'l' ? -tw / 2 + 4 : tw / 2 - 4, 74); c.lineTo(side === 'l' ? -tw / 2 + 60 : tw / 2 - 60, 40); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(m, 0, 2); c.restore(); });
}
// шахматная фигура, ставится на доску (тень, стук)
export function chessDrop(t, lt, o = {}) {
  const c = S.c; vgrad(0, H, [[0, '#2a2018'], [1, '#0e0a06']]); glow(960, 360, 900, '#ffb050', .18);
  const bx = 360, by = 640, cw = 150; c.save(); c.translate(0, 0); const sk = .45; for (let r = 0; r < 4; r++) for (let q = 0; q < 8; q++) { c.fillStyle = (r + q) % 2 ? '#2a2a2e' : '#d8cfb8'; const x0 = bx + q * cw + r * 40, y0 = by + r * 80; poly([[x0, y0], [x0 + cw, y0], [x0 + cw + 40, y0 + 80], [x0 + 40, y0 + 80]], c.fillStyle, 'rgba(0,0,0,.4)', 2); } c.restore();
  const g = ballistic(lt, .2, [1010, 120], [0, 0], { g: 4200, groundY: 600, bounce: .15 }), y = g.y, px = 1010; contactShadow(px, 620, 150, Math.max(0, 600 - y), .5);
  c.save(); c.translate(px, y); c.fillStyle = '#16181d'; c.strokeStyle = '#6a6e76'; c.lineWidth = 4; c.beginPath(); c.moveTo(-50, 20); c.lineTo(-34, -90); c.quadraticCurveTo(-60, -130, -30, -170); c.lineTo(30, -170); c.quadraticCurveTo(60, -130, 34, -90); c.lineTo(50, 20); c.closePath(); c.fill(); c.stroke(); c.fillRect(-12, -240, 24, 70); c.fillRect(-36, -216, 72, 22); c.strokeRect(-12, -240, 24, 70); c.restore();
  vign(.5);
}
export function hunterGroup(st, g, t, x0, y0, n, o = {}) { // группа охотниц в чёрном (женщины), стоят у машин
  for (let i = 0; i < n; i++) { const x = x0 + i * (o.dx ?? 140) + (i % 2) * 30, y = y0 + (i % 2) * 22, s = g.s(y), R = 36 * s;
    st.add(g.z(y), () => person2(t, x, y, R, { skin: '#e4ded4', top: '#101216', topSh: '#08090c', shoes: '#0a0a0c', hair: i % 2 ? '#2a2a30' : '#3a2418', kind: 'jacket', long: i % 3 ? 0 : 1.2, pony: i % 3 === 1 ? 1 : 0 }, { facing: o.facing ?? -1, mood: 'determined', i, look: [R * .12 * (o.facing ?? -1) * -1, 0] }), { kind: 'person', x, y, s }); } }
