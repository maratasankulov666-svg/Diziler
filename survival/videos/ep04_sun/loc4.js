// loc4.js — локации части 4 ep04 (абз. 80–96): ночной берег Исландии, ворота, тёплая комната, склад STORE 4, крыши Рейкьявика,
// геотермальная станция, теплица, окно. Всё кодом, кадр = f(t). Глубина — только через stage()/ground() (RULES.md).
import { S, TAU, clamp, lerp, eIO, eOut, rnd, noise1, fbm1, ell, rr, rgba, mixC, glow, puff, beam, fire, stars, snow, motes, sparks, look,
  stage, ground, scatter, hero, CAST, walkPose } from './kit.js';
import { drawStick } from '../../styles/stick/stickman.js';

export const W = 1920, H = 1080, INK = '#14171f';
export const vgrad = (y0, y1, stops, x0 = -800, w = W + 1600) => { const c = S.c, g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, col]) => g.addColorStop(k, col)); c.fillStyle = g; c.fillRect(x0, y0, w, y1 - y0); };
export const poly = (pts, fill, stroke, lw = 3) => { const c = S.c; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } };
export const line = (x0, y0, x1, y1, col, w) => { const c = S.c; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
export const dim = (a, col = '0,0,0') => { S.c.fillStyle = `rgba(${col},${a})`; S.c.fillRect(-800, -400, W + 1600, H + 800); };
export const add = (fn) => { const c = S.c; c.save(); c.globalCompositeOperation = 'lighter'; fn(); c.restore(); };

// ---------------------------------------------------------------- люди (стикмен-куклы)
// o: facing ±1, mood, walk (фаза), k, armL/armR/legL/legR, propL/propR, lean, tilt, alpha, sway, look
export function person2(t, x, y, R, O, o = {}) {
  const c = S.c, i = o.i || 0; let pose = { outfit: O, mood: o.mood || 'neutral', look: o.look || [R * .12, 0], blink: o.blink || 0, lean: o.lean || 0, back: o.back, tilt: o.tilt,
    ponySw: Math.sin(t * 3 + i) * .2 + (o.sway || 0), armL: o.armL || [-.15 + noise1(t * .7 + i, i) * .05, 0], armR: o.armR || [.15 - noise1(t * .7 + i, i) * .05, 0], legL: o.legL, legR: o.legR, propL: o.propL, propR: o.propR };
  if (o.walk != null) { const wp = walkPose(o.walk, o.k || 1); pose = { ...pose, legL: wp.legL, legR: wp.legR, armL: o.armL || wp.armL, armR: o.armR || wp.armR }; y -= wp.bob * R / 36; }
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.facing === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
  drawStick(c, x, y, R, pose);
  if (o.back) { const hy = y - 4.95 * R + (o.walk != null ? 0 : 0); c.fillStyle = O.hair; c.strokeStyle = '#1b1b1f'; c.lineWidth = Math.max(2, R * .085); c.beginPath(); c.arc(x, hy, R * .99, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
export const STUD1 = { skin: '#e6e0d6', top: '#6a7fa8', topSh: '#4e6082', shoes: '#2a2420', hair: '#3a2418', kind: 'hoodie' };       // студент 1 (из группы с трассы)
export const STUD2 = { skin: '#e8e4dc', top: '#9a8f5a', topSh: '#766c40', shoes: '#2a2420', hair: '#d8b868', kind: 'jacket', pony: 1 };  // студентка 2
export const breath = (t, x, y, k = 1, dir = 1, seed = 4) => { const c0 = Math.floor(t / 2) * 2; puff(t, c0 + .3, x, y, { n: 8, spread: 60 * k, up: .4, life: 1.5, size: 20 * k, color: '230,236,244', a: .45, g: -20, dir: dir * 1.2, cone: .6, seed }); };
// «хвост» шапки/ключ/прочее — в props4.js; тут только окружение

// ---------------------------------------------------------------- небо и дыра на месте Солнца
// Чёрный диск без звёзд и еле заметное тонкое кольцо; fire 0..1 — тонкая линия огня на краю; blue 0..1 — небо стало голубым
export function holeDisc(t, x, y, r, o = {}) {
  const c = S.c, b = o.blue || 0, f = o.fire || 0; if (b >= 1) return;
  c.save(); c.globalAlpha = 1 - b; c.fillStyle = '#000'; ell(x, y, r + 2, r + 2); c.fill();
  c.strokeStyle = 'rgba(150,160,205,.2)'; c.lineWidth = 3; ell(x, y, r + 5, r + 5); c.stroke();
  c.strokeStyle = 'rgba(120,130,190,.07)'; c.lineWidth = 16; ell(x, y, r + 14, r + 14); c.stroke();
  if (f > 0) { const mid = -.5, sp = .12 + f * 1.4;
    c.globalCompositeOperation = 'lighter';
    for (const [w, col] of [[22 * f + 6, 'rgba(255,90,20,.22)'], [9 * f + 3, 'rgba(255,160,60,.6)'], [2.5 + 2 * f, 'rgba(255,246,215,.95)']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r + 3, mid - sp / 2, mid + sp / 2); c.stroke(); }
    glow(x + Math.cos(mid) * r, y + Math.sin(mid) * r, 140 + 340 * f, '#ff9a3a', .65 * f); }
  c.restore();
}
// небо: hz — горизонт, glow — оранжевое зарево у горизонта (gx — где), hole {x,y,r}, blue — голубое небо, low — цвет у горизонта ночью
export function nightSky(t, o = {}) {
  const c = S.c, hz = o.hz ?? 560, b = o.blue || 0;
  vgrad(-500, hz + 2, [[0, mixC('#02030a', '#2a76de', b)], [.6, mixC('#06070f', '#72b4f0', b)], [1, mixC(o.low || '#120d14', '#d6edfc', b)]]);
  if (b < 1) { c.save(); c.globalAlpha = 1 - b; stars(t, -500, -300, W + 1000, hz + 300, { n: 420, a: .9, seed: o.seed || 11 }); c.restore(); }
  if (o.glow) { const gx = o.gx ?? 960, k = o.glow * (1 - b); glow(gx, hz, 1200, '#ff7a22', .7 * k);
    const g = c.createLinearGradient(0, hz - 240, 0, hz); g.addColorStop(0, 'rgba(255,120,30,0)'); g.addColorStop(1, `rgba(255,140,50,${.6 * k})`); c.fillStyle = g; c.fillRect(-800, hz - 240, W + 1600, 240); }
  if (o.hole) { holeDisc(t, o.hole.x, o.hole.y, o.hole.r, { fire: o.fire || 0, blue: b });
    if (b > 0) { const sx = o.hole.x, sy = o.hole.y, sr = o.hole.r * 1.25; glow(sx, sy, 1300, '#ffe9a0', .9 * b); glow(sx, sy, 520, '#ffc860', .8 * b);
      add(() => { for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + t * .04, L = sr * (2.6 + 1.2 * (i % 3) / 2); const g = c.createLinearGradient(sx + Math.cos(a) * sr, sy + Math.sin(a) * sr, sx + Math.cos(a) * L, sy + Math.sin(a) * L); g.addColorStop(0, `rgba(255,236,160,${.6 * b})`); g.addColorStop(1, 'rgba(255,236,160,0)'); c.strokeStyle = g; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx + Math.cos(a) * sr, sy + Math.sin(a) * sr); c.lineTo(sx + Math.cos(a) * L, sy + Math.sin(a) * L); c.stroke(); } });
      const gr = c.createRadialGradient(sx, sy, 0, sx, sy, sr); gr.addColorStop(0, `rgba(255,255,240,${b})`); gr.addColorStop(.6, `rgba(255,226,120,${b})`); gr.addColorStop(1, `rgba(255,170,40,${b})`); c.fillStyle = gr; ell(sx, sy, sr, sr); c.fill(); } }
}
const ridge = (hz, amp, seed, col, k = .0034, rim = null, x0 = -800, x1 = W + 800) => { const c = S.c; c.beginPath(); c.moveTo(x0, hz + 4);
  for (let x = x0; x <= x1; x += 20) c.lineTo(x, hz - amp * (.35 + .65 * Math.abs(fbm1(x * k, seed))) * (1 + .5 * Math.max(0, fbm1(x * k * .4, seed + 3))));
  c.lineTo(x1, hz + 4); c.closePath(); c.fillStyle = col; c.fill();
  if (rim) { c.strokeStyle = rim; c.lineWidth = 2.5; c.beginPath(); for (let x = x0; x <= x1; x += 20) { const y = hz - amp * (.35 + .65 * Math.abs(fbm1(x * k, seed))) * (1 + .5 * Math.max(0, fbm1(x * k * .4, seed + 3))); x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); } };
export { ridge };

// ---------------------------------------------------------------- пар из земли (подсвечен снизу)
export function steamCol(t, x, y, h, w, seed = 1, o = {}) {
  const c = S.c, N = 24, lit = o.lit ?? 1; glow(x, y, w * 2.2, '#ff8a30', .5 * lit);
  for (let i = N - 1; i >= 0; i--) { const k = ((i / N + t * (o.sp ?? .06) + rnd(seed, 3)) % 1), yy = y - k * h, r = w * (.45 + k * 1.25), xx = x + noise1(t * .35 + i * .7, seed) * w * k * 1.2 + (o.lean || 0) * k * w;
    const a = (o.a ?? .5) * Math.pow(1 - k, .9) * Math.min(1, k * 18), col = mixC('#ffb870', '#8b97b4', clamp(k * 1.7)), cc = mixC('#fff0d0', '#c5cde0', clamp(k * 1.5));
    const g = c.createRadialGradient(xx, yy, 0, xx, yy, r); g.addColorStop(0, rgba(cc, a)); g.addColorStop(.6, rgba(col, a * .6)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(xx - r, yy - r, r * 2, r * 2); }
}

// ---------------------------------------------------------------- теплица-фонарь, контейнер, палатка, прожектор
export function ghouse(t, x, y, s, o = {}) {   // x центр, y земля; 10 м × 3,6 м; светится изнутри
  const c = S.c, m = 123 * s, w = (o.w ?? 10) * m, h = 2.6 * m, rh = 1.1 * m, led = o.led;
  glow(x, y - h * .5, w * .75, led ? '#e070ff' : '#ffb860', .45); glow(x, y + 2, w * .55, '#ffcf80', .3);
  const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, led ? '#fbe4ff' : '#fff3cc'); g.addColorStop(1, led ? '#d090f0' : '#ffbf60');
  c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h); poly([[x - w / 2, y - h], [x, y - h - rh], [x + w / 2, y - h]], led ? '#f0c8ff' : '#ffe9b0');
  c.fillStyle = 'rgba(70,150,60,.75)'; c.fillRect(x - w / 2, y - .7 * m, w, .7 * m);                       // грядки внутри
  c.fillStyle = 'rgba(30,20,10,.18)'; c.fillRect(x - w / 2, y - h, w, h * .12);
  c.strokeStyle = 'rgba(30,22,16,.75)'; c.lineWidth = Math.max(1, .06 * m); const n = Math.max(3, Math.round(w / (1.2 * m)));
  for (let i = 0; i <= n; i++) { const xx = x - w / 2 + i * w / n; c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y - h); c.stroke(); }
  c.beginPath(); c.moveTo(x - w / 2, y - h); c.lineTo(x, y - h - rh); c.lineTo(x + w / 2, y - h); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y - h); c.moveTo(x - w / 2, y - h * .5); c.lineTo(x + w / 2, y - h * .5); c.stroke();
}
const CPAL = ['#2f4358', '#6a2f2a', '#2d5a45', '#7a6a2c', '#3a3f55', '#7a4a24', '#33474a', '#4a4e54'];
export function container(x, y, s, col, i = 0, o = {}) {   // x левый край, y низ; 6,1 × 2,6 м
  const c = S.c, m = 123 * s, w = 6.1 * m, h = 2.6 * m;
  c.fillStyle = col; c.fillRect(x, y - h, w, h);
  c.fillStyle = 'rgba(0,0,0,.28)'; for (let k = 0; k < 20; k++) c.fillRect(x + (k + .55) * w / 20, y - h, w / 80 + .6, h);   // гофра
  c.fillStyle = 'rgba(255,255,255,.07)'; for (let k = 0; k < 20; k++) c.fillRect(x + (k + .1) * w / 20, y - h, w / 90 + .5, h);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y - h, w, .1 * m); c.fillRect(x, y - .1 * m, w, .1 * m);
  if (rnd(i, 21) < .4) { c.fillStyle = 'rgba(120,60,20,.35)'; ell(x + rnd(i, 22) * w, y - rnd(i, 23) * h, .5 * m, .25 * m); c.fill(); }   // ржавчина
  c.strokeStyle = 'rgba(8,10,16,.9)'; c.lineWidth = Math.max(1, .05 * m); c.strokeRect(x, y - h, w, h);
  c.fillStyle = 'rgba(255,150,60,.35)'; c.fillRect(x, y - h, w, Math.max(1.5, .07 * m));   // отсвет зарева сверху
}
export function tent(x, y, s, col, lit = 0) {
  const c = S.c, m = 123 * s, w = 3 * m, h = 1.7 * m; c.fillStyle = 'rgba(0,0,0,.35)'; ell(x + .2 * m, y + 1, w * .62, .16 * m); c.fill();
  poly([[x - w / 2, y], [x, y - h], [x + w / 2, y]], col); poly([[x, y - h], [x + w / 2, y], [x + .05 * w, y]], 'rgba(0,0,0,.32)');
  poly([[x - .13 * w, y], [x, y - .55 * h], [x + .13 * w, y]], lit ? '#ffc070' : '#0a0c12');
  c.strokeStyle = 'rgba(10,12,18,.8)'; c.lineWidth = Math.max(.8, .04 * m); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x, y - h); c.lineTo(x + w / 2, y); c.stroke();
  c.fillStyle = 'rgba(255,150,60,.5)'; c.fillRect(x - w * .03, y - h, w * .06, Math.max(1, .03 * m));
  if (lit) glow(x, y - .4 * m, 1.8 * m, '#ffb050', .5);
}
export function searchTower(t, x, y, s, i, o = {}) {   // башня-прожектор на стене: возвращает точку лампы
  const c = S.c, m = 123 * s, hh = o.h ?? 8 * m, lx = x, ly = y - hh;
  c.fillStyle = '#20252d'; c.fillRect(x - .12 * m, ly, .24 * m, hh); c.strokeStyle = '#0a0c10'; c.lineWidth = Math.max(1, .04 * m); c.strokeRect(x - .12 * m, ly, .24 * m, hh);
  for (let k = 0; k < 6; k++) line(x - .12 * m, ly + hh * k / 6, x + .12 * m, ly + hh * (k + 1) / 6, 'rgba(0,0,0,.6)', Math.max(1, .04 * m));
  c.fillStyle = '#2c323b'; c.fillRect(x - .6 * m, ly - .5 * m, 1.2 * m, .6 * m); glow(lx, ly - .2 * m, 2.4 * m, '#fff4d8', .9);
  return [lx, ly - .2 * m];
}
// прожектор: луч в точку на льду; sw — фаза качания
export function sweepBeam(t, lamp, i, o = {}) {
  const sw = Math.sin(t * (o.sp ?? .5) + i * 1.9), tx = lamp[0] + sw * (o.rx ?? 520), ty = o.ty ?? 930, dx = tx - lamp[0], dy = ty - lamp[1], ang = Math.atan2(dy, dx), len = Math.hypot(dx, dy);
  beam(t, lamp[0], lamp[1], ang, len, o.half ?? .075, { a: o.a ?? .5, color: '255,244,215', motesN: 24, seed: 3 + i });
  add(() => { const c = S.c, g = c.createRadialGradient(tx, ty, 0, tx, ty, 190); g.addColorStop(0, 'rgba(255,244,215,.5)'); g.addColorStop(1, 'rgba(255,244,215,0)'); c.save(); c.translate(tx, ty); c.scale(1, .22); c.translate(-tx, -ty); c.fillStyle = g; c.fillRect(tx - 190, ty - 190, 380, 380); c.restore(); });
  return [tx, ty];
}
const memo = {};
const mscatter = (g, key, n, band, xr, w, seed) => memo[key] || (memo[key] = scatter(g, n, { band, xRange: xr, w, minGap: .6, seed, tries: 10 }));

// ---------------------------------------------------------------- берег Исландии ночью (и ворота)
// o: hz, wy (линия стены), glow, gate:{x,w(м),open}, tents (кол-во), snow, actors(st,g), hole(false — скрыть), lights (прожекторы)
export function coast(t, o = {}) {
  const c = S.c, hz = o.hz ?? 520, wy = o.wy ?? 650, g = ground({ horizon: hz, y0: 1080, s0: 1.55 }), st = stage(), sw = g.s(wy), mw = 123 * sw, cw = 6.1 * mw;
  nightSky(t, { hz, glow: o.glow ?? 1, low: '#4a2214', hole: o.hole === false ? null : { x: o.hx ?? 1560, y: o.hy ?? 130, r: o.hr ?? 92 }, gx: o.gx });
  ridge(hz, 120, 3, '#0b0d14', .0031, 'rgba(255,120,40,.3)'); ridge(hz + 4, 60, 8, '#11131b', .006);
  // земля за стеной: тёмная лава с зареве
  vgrad(hz, wy, [[0, '#2a150f'], [1, '#150d0c']]);
  glow(o.gx ?? 960, hz + 30, 900, '#ff7a22', .35 * (o.glow ?? 1));
  // пар из земли (источники между горизонтом и стеной)
  const sp = [[-180, .15], [160, .55], [470, .3], [760, .7], [1050, .2], [1330, .5], [1620, .35], [1900, .6], [2200, .3]];
  sp.forEach(([x, f], i) => { const y = lerp(hz + 6, wy - 12, f), s = g.s(y); st.add(g.z(y), () => steamCol(t, x, y, 16 * 123 * s + 80, 2.6 * 123 * s + 14, i + 1, { a: .55 })); });
  // теплицы «миля за милей»
  const rowsF = o.rows ?? [.12, .45, .85]; rowsF.forEach((rf, r) => { const y = lerp(hz + 10, wy - 10, rf), s = g.s(y), step = 12.3 * 123 * s, n = Math.ceil((W + 1800) / step); for (let i = 0; i < n; i++) { const x = -900 + i * step + (r * 3.1) * 123 * s;
    if (s * 1230 < 4) continue; st.add(g.z(y) + .01, () => ghouse(t, x, y, s, { led: (i + r) % 4 === 1 })); } });
  // стена
  const gate = o.gate, gx = gate ? gate.x : 0, gwp = gate ? gate.w * mw : 0, gl = gx - gwp / 2, gr = gx + gwp / 2;
  if (gate) { st.add(g.z(wy) + .02, () => { vgrad(wy - 6.4 * mw, wy, [[0, '#6a3014'], [1, '#e8a860']], gl, gwp); glow(gx, wy - mw, gwp * 1.2, '#ffd890', .8);
      for (let k = 0; k < 6; k++) { const xx = gl + (k + .5) * gwp / 6, hh = (1.4 + rnd(k, 3) * 2.2) * mw; c.fillStyle = 'rgba(40,24,18,.55)'; c.fillRect(xx - .6 * mw, wy - hh, 1.2 * mw, hh); } }); }
  if (o.wall !== false) st.add(g.z(wy), () => { c.save(); if (gate) { c.beginPath(); c.rect(-1000, -100, 4000, 1600); c.rect(gl, -100, gr - gl, 1600); c.clip('evenodd'); }
    const x0 = -900, n = Math.ceil((W + 1900) / cw);
    for (let i = 0; i < n; i++) { const x = x0 + i * cw; container(x, wy, sw, CPAL[Math.floor(rnd(i, 5) * CPAL.length)], i);
      if (rnd(i, 6) < .88) container(x + (rnd(i, 7) - .5) * .25 * mw, wy - 2.6 * mw, sw, CPAL[Math.floor(rnd(i, 9) * CPAL.length)], i + 50);
      if (rnd(i, 8) < .35) container(x + (rnd(i, 12) - .5) * .4 * mw, wy - 5.2 * mw, sw, CPAL[Math.floor(rnd(i, 13) * CPAL.length)], i + 90); }
    c.restore(); });
  if (gate) st.add(g.z(wy) - .002, () => { const open = gate.open || 0, lw = gwp / 2, hh = 5.2 * mw;
    for (const sd of [-1, 1]) { const x0 = sd < 0 ? gl - open * lw * .98 : gx + open * lw * .98; c.save(); c.fillStyle = '#4b535a'; c.strokeStyle = INK; c.lineWidth = Math.max(2, .06 * mw); c.fillRect(x0, wy - hh, lw, hh); c.strokeRect(x0, wy - hh, lw, hh);
      c.fillStyle = 'rgba(0,0,0,.28)'; for (let k = 0; k < 9; k++) c.fillRect(x0 + (k + .4) * lw / 9, wy - hh, lw / 40, hh); c.fillStyle = '#d6b52a'; for (let k = 0; k < 8; k++) poly([[x0 + k * lw / 8, wy - hh * .55], [x0 + (k + .5) * lw / 8, wy - hh * .55], [x0 + (k + .25) * lw / 8, wy - hh * .5], [x0 + (k - .25) * lw / 8, wy - hh * .5]], 'rgba(214,181,42,.8)');
      c.strokeStyle = '#2a3036'; c.lineWidth = Math.max(2, .08 * mw); c.beginPath(); c.moveTo(x0, wy - hh); c.lineTo(x0 + lw, wy); c.moveTo(x0 + lw, wy - hh); c.lineTo(x0, wy); c.stroke(); c.restore(); }
    c.fillStyle = '#2a3036'; c.fillRect(gl - .35 * mw, wy - hh - .3 * mw, .35 * mw, hh + .3 * mw); c.fillRect(gr, wy - hh - .3 * mw, .35 * mw, hh + .3 * mw); c.fillRect(gl - .35 * mw, wy - hh - .3 * mw, gwp + .7 * mw, .3 * mw); });
  // прожекторы
  const lamps = []; if (o.lights !== 0) for (let i = 0; i < 6; i++) { const x = -600 + i * 5 * cw + 2.5 * cw; if (gate && Math.abs(x - gx) < gwp * .6) continue; st.add(g.z(wy) - .01, () => { lamps.push(searchTower(t, x, wy - 5.2 * mw, sw, i, { h: 5 * mw })); }); }
  // лёд впереди стены
  const ice = () => { vgrad(wy - (o.wall === false ? 1 : 0), 1080, [[0, '#1d2434'], [.35, '#10151f'], [1, '#07090f']]); glow(o.gx ?? 960, wy + 10, 1100, '#ff7a22', .22 * (o.glow ?? 1));
    c.strokeStyle = 'rgba(160,190,230,.1)'; c.lineWidth = 2; for (let k = 0; k < 14; k++) { const y0 = wy + 40 + rnd(k, 3) * (1080 - wy), x0 = rnd(k, 4) * 2400 - 300; c.beginPath(); c.moveTo(x0, y0); for (let j = 1; j < 6; j++) c.lineTo(x0 + j * 70 + noise1(k * 4 + j, 3) * 30, y0 + noise1(k * 9 + j, 5) * 26); c.stroke(); } };
  st.add(g.z(wy) + .005, () => { c.save(); c.beginPath(); c.rect(-1000, wy - 1, 4000, 1300); c.clip(); ice(); c.restore(); });
  // свет из ворот на лёд
  if (gate) st.add(g.z(wy + 4), () => add(() => { const k = .25 + .55 * (gate.open || 0), gg = c.createLinearGradient(0, wy, 0, 1080); gg.addColorStop(0, `rgba(255,200,120,${k})`); gg.addColorStop(1, 'rgba(255,200,120,0)'); poly([[gl, wy], [gr, wy], [gr + gwp * .9, 1080], [gl - gwp * .9, 1080]], null); c.fillStyle = gg; c.fill(); }));
  // палатки
  const nt = o.tents ?? 70;
  if (nt) { const far = mscatter(g, 'far' + hz + wy + nt, Math.round(nt * 1.1), [wy + 6, wy + (1080 - wy) * .22], [-500, 2400], 370, 7);
    for (const p of far) st.add(p.z, () => tent(p.x, p.y, p.s, ['#34424f', '#43363a', '#2c4238', '#51482f', '#35354a'][p.i % 5], rnd(p.i, 4) < .3));
    const near = mscatter(g, 'near' + hz + wy + nt, Math.round(nt * .3), [wy + (1080 - wy) * .2, o.nearY ?? 900], [-500, 2400], 400, 11);
    for (const p of near) st.add(p.z, () => tent(p.x, p.y, p.s, ['#3c4c5c', '#4d3d40', '#33493f', '#58502f', '#3a3a52'][p.i % 5], rnd(p.i, 4) < .45)); }
  if (o.actors) o.actors(st, g);
  st.flush();
  // лучи — поверх (аддитивный свет)
  lamps.forEach((l, i) => sweepBeam(t, l, i, { ty: lerp(wy + 120, 1000, rnd(i, 4)), rx: 420 + 160 * rnd(i, 2), a: o.beamA ?? .5, sp: .4 + .1 * (i % 3) }));
  if (o.snow) snow(t, { n: 80, a: .45, wind: 0, speed: 40, size: 2.2, seed: 9 });
  return { g, wy, hz, gl, gr, mw };
}

// ---------------------------------------------------------------- ледяная равнина (до Исландии): горизонт, звёзды, дыра, лёд
export function iceField(t, o = {}) {
  const c = S.c, hz = o.hz ?? 600, g = ground({ horizon: hz, y0: 1080, s0: 1.55 }), st = stage();
  nightSky(t, { hz, glow: o.glow || 0, gx: o.gx ?? 1560, low: mixC('#07070d', '#2a1208', Math.min(1, (o.glow || 0) * 1.6)), hole: o.hole === false ? null : { x: o.hx ?? 520, y: o.hy ?? 190, r: 90 } });
  if (o.glow) { c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createLinearGradient(0, hz - 30, 0, hz + 4); gg.addColorStop(0, 'rgba(255,140,40,0)'); gg.addColorStop(1, `rgba(255,170,70,${.95 * o.glow})`); c.fillStyle = gg; c.fillRect(-800, hz - 30, W + 1600, 34); c.restore(); }
  vgrad(hz, 1080, [[0, mixC('#0c121c', '#3a2418', (o.glow || 0) * .6)], [.25, '#0b101a'], [1, '#05070c']]);
  if (o.glow) glow(o.gx ?? 1560, hz + 8, 900, '#ff8a30', .28 * o.glow);
  c.strokeStyle = 'rgba(170,200,235,.09)'; c.lineWidth = 2; for (let k = 0; k < 22; k++) { const y0 = hz + 30 + Math.pow(rnd(k, 3), 1.6) * (1080 - hz), x0 = rnd(k, 4) * 2600 - 400, L = 40 + y0 * .2; c.beginPath(); c.moveTo(x0, y0); for (let j = 1; j < 6; j++) c.lineTo(x0 + j * L * .5 + noise1(k * 4 + j, 3) * 20, y0 + noise1(k * 9 + j, 5) * 18); c.stroke(); }
  if (o.far) { const k = o.far; for (let i = 0; i < 11; i++) { const x = 100 + i * 170 + rnd(i, 3) * 80; steamCol(t, x, hz + 2, (60 + rnd(i, 5) * 60) * k, 7 * k + 2, i + 1, { a: .5 }); }
    for (let i = 0; i < 24; i++) glow(rnd(i, 8) * W, hz - 1, 14 + 12 * k, i % 4 === 1 ? '#e070ff' : '#ffc070', .55); }
  // торосы вдали
  for (let k = 0; k < 14; k++) { const y = hz + 4 + rnd(k, 5) * 70, x = rnd(k, 6) * 2400 - 300, s = g.s(y), w = (20 + rnd(k, 7) * 40) * (s * 10 + .5), h = w * .5; st.add(g.z(y), () => { poly([[x - w, y], [x - w * .2, y - h], [x + w * .3, y - h * .6], [x + w, y]], '#161d2b'); poly([[x - w * .2, y - h], [x + w * .3, y - h * .6], [x, y - h * .4]], 'rgba(255,150,60,' + (.25 * (o.glow || 0) + .06) + ')'); }); }
  if (o.actors) o.actors(st, g);
  st.flush();
  if (o.snow !== 0) snow(t, { n: 70, a: .45, wind: 0, speed: 38, size: 2, seed: 4 });
  return { g, hz };
}

// ---------------------------------------------------------------- тёплая комната (кровать, радиатор, окно с инеем, радио Ислы на тумбочке)
// o: lamp (0..1 бра), radio (0..1 подсветка шкалы), eyes (0 закрыты .. 1 открыты), hero (false — пустая кровать)
export function panamaHat(x, y, s = 1, rot = 0) { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = '#8c8a4e'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-40, 0); c.bezierCurveTo(-40, -58, 40, -58, 40, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#2b2b26'; c.fillRect(-40, -18, 80, 14); c.fillStyle = '#8c8a4e'; c.beginPath(); c.ellipse(0, 2, 66, 14, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#3a3a36'; c.fillRect(-14, -12, 28, 16); c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(0, -4, 5, 0, TAU); c.fill(); c.restore(); }
export function radioSet(t, x, y, s, o = {}) {   // коротковолновое радио Ислы: x,y — низ корпуса по центру; o.on (0..1), o.pulse (динамик дрожит)
  const c = S.c, on = o.on ?? 0, pl = o.pulse || 0; c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#2a2e30'; c.lineWidth = 5; c.beginPath(); c.moveTo(60, -118); c.lineTo(150, -250 - Math.sin(t * 2) * 0); c.stroke(); c.fillStyle = '#c8ccd0'; ell(150, -252, 5, 5); c.fill();   // антенна
  c.fillStyle = '#394039'; c.strokeStyle = INK; c.lineWidth = 4; rr(-90, -120, 180, 120, 10); c.fill(); c.stroke();
  c.fillStyle = '#4a534a'; rr(-90, -120, 180, 20, 10); c.fill(); c.strokeStyle = INK; rr(-60, -138, 120, 22, 8); c.stroke();      // ручка
  c.fillStyle = '#151a16'; rr(-78, -90, 70, 72, 6); c.fill(); c.strokeStyle = '#6a746a'; c.lineWidth = 2; for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(-72, -84 + k * 9 + pl * Math.sin(t * 40 + k) * 1.5); c.lineTo(-14, -84 + k * 9 + pl * Math.sin(t * 40 + k) * 1.5); c.stroke(); }   // динамик
  const gg = c.createLinearGradient(0, -100, 0, -50); gg.addColorStop(0, mixC('#1a1c18', '#ffd27a', on)); gg.addColorStop(1, mixC('#14160f', '#ff9a30', on)); c.fillStyle = gg; rr(6, -100, 76, 36, 4); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.strokeStyle = `rgba(60,30,0,${.35 + .4 * on})`; c.lineWidth = 1.5; for (let k = 0; k < 10; k++) { c.beginPath(); c.moveTo(12 + k * 7, -100); c.lineTo(12 + k * 7, -92 - (k % 2) * 4); c.stroke(); }
  const nx = 12 + (.5 + .5 * Math.sin(t * .9 + (o.seek || 0))) * 62 * (o.seekOn ? 1 : 0) + (o.seekOn ? 0 : 36); c.strokeStyle = on ? '#ff3a20' : '#5a2a20'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(nx, -100); c.lineTo(nx, -66); c.stroke();
  c.fillStyle = '#181a1a'; ell(30, -42, 11, 11); c.fill(); ell(66, -42, 11, 11); c.fill(); c.strokeStyle = '#7a847a'; c.lineWidth = 2; c.beginPath(); c.moveTo(30, -42); c.lineTo(30 + 9 * Math.cos(o.knob || 0), -42 + 9 * Math.sin(o.knob || 0)); c.stroke();
  c.fillStyle = on ? '#ff3030' : '#4a1818'; ell(-82, -108, 3.5, 3.5); c.fill();
  c.restore(); if (on) glow(x + 40 * s, y - 70 * s, 190 * s, '#ffb050', .5 * on); }
function frost(x0, y0, w, h, seed, n = 60, a = .5) { const c = S.c; c.save(); c.strokeStyle = `rgba(225,238,255,${a})`; c.lineWidth = 1.5; c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const e = rnd(i, seed), px = x0 + (rnd(i, seed + 1) < .5 ? Math.pow(rnd(i, seed + 2), 2) * w * .45 : w - Math.pow(rnd(i, seed + 2), 2) * w * .45), py = y0 + (rnd(i, seed + 3) < .5 ? Math.pow(rnd(i, seed + 4), 2) * h * .4 : h - Math.pow(rnd(i, seed + 4), 2) * h * .5), L = 8 + e * 22;
    for (let k = 0; k < 3; k++) { const aa = k * Math.PI / 3 + e; c.beginPath(); c.moveTo(px - Math.cos(aa) * L, py - Math.sin(aa) * L); c.lineTo(px + Math.cos(aa) * L, py + Math.sin(aa) * L); c.stroke(); } }
  c.restore(); }
export function warmRoom(t, o = {}) {
  const c = S.c, lamp = o.lamp ?? 1, br = Math.sin(t * 1.6) * 2.5;
  vgrad(0, 840, [[0, '#46342b'], [1, '#6a5141']]); c.fillStyle = 'rgba(0,0,0,.16)'; for (let x = -800; x < 2700; x += 110) c.fillRect(x, 0, 3, 840);
  glow(1180, 330, 900, '#ff9a40', .4 * lamp);
  vgrad(840, 1080, [[0, '#33261e'], [1, '#1a130f']]); c.fillStyle = '#271c16'; c.fillRect(-800, 826, W + 1600, 18); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-800, 880 + k * 60); c.lineTo(2700, 880 + k * 60); c.stroke(); }
  // окно
  c.fillStyle = '#d9d1bf'; c.fillRect(150, 140, 440, 520); vgrad(160, 640, [[0, '#04060c'], [.7, '#0a0c16'], [1, '#2a140c']], 170, 400);
  stars(t, 170, 160, 400, 300, { n: 40, a: .5, seed: 5 }); glow(370, 640, 260, '#ff7a22', .35);
  c.fillStyle = 'rgba(210,226,250,.14)'; c.fillRect(170, 160, 400, 480); frost(170, 160, 400, 480, 3, 120, .55);
  c.strokeStyle = '#d9d1bf'; c.lineWidth = 12; c.beginPath(); c.moveTo(370, 160); c.lineTo(370, 640); c.moveTo(170, 400); c.lineTo(570, 400); c.stroke();
  c.fillStyle = '#b9b1a0'; c.fillRect(130, 660, 480, 22);
  // радиатор + тёплое марево
  c.fillStyle = '#dad8cc'; c.strokeStyle = INK; c.lineWidth = 3; rr(200, 700, 330, 126, 8); c.fill(); c.stroke(); c.strokeStyle = 'rgba(40,40,40,.5)'; c.lineWidth = 3; for (let k = 1; k < 13; k++) { c.beginPath(); c.moveTo(200 + k * 330 / 13, 708); c.lineTo(200 + k * 330 / 13, 818); c.stroke(); }
  glow(365, 780, 300, '#ff8a40', .3 * lamp);
  for (let k = 0; k < 5; k++) { c.strokeStyle = 'rgba(255,200,140,.16)'; c.lineWidth = 6; c.beginPath(); const x0 = 225 + k * 70; for (let j = 0; j <= 14; j++) { const q = ((t * .5 + k * .21) % 1), y = 690 - j * 18 - q * 30; j ? c.lineTo(x0 + Math.sin(j * .9 + t * 3 + k) * 8, y) : c.moveTo(x0, y); } c.stroke(); }
  // рюкзак у стены
  c.fillStyle = '#a0896a'; c.strokeStyle = INK; c.lineWidth = 4; rr(626, 664, 128, 38, 18); c.fill(); c.stroke(); c.fillStyle = '#d9802e'; rr(640, 690, 100, 140, 22); c.fill(); c.stroke(); c.fillStyle = '#ad5c22'; rr(652, 700, 76, 46, 10); c.fill(); c.stroke(); c.fillStyle = '#e8d8a0'; rr(682, 736, 16, 20, 3); c.fill(); c.stroke(); c.fillStyle = '#ad5c22'; rr(656, 770, 68, 44, 8); c.fill(); c.stroke(); c.strokeStyle = '#2b2b26'; c.lineWidth = 7; c.beginPath(); c.moveTo(652, 700); c.lineTo(644, 820); c.moveTo(728, 700); c.lineTo(736, 820); c.stroke();
  // кровать
  c.fillStyle = '#4a2e1c'; c.strokeStyle = INK; c.lineWidth = 4; rr(1500, 540, 70, 320, 8); c.fill(); c.stroke(); c.fillRect(1510, 835, 18, 40); c.fillRect(870, 835, 18, 40);
  c.fillStyle = '#3a2416'; c.fillRect(800, 780, 740, 60); c.strokeRect(800, 780, 740, 60);
  c.fillStyle = '#e4ddcc'; rr(790, 738, 740, 50, 10); c.fill(); c.stroke();
  c.fillStyle = '#f2eee4'; rr(1350, 668, 170, 74, 28); c.fill(); c.stroke();
  panamaHat(1535, 530, .7, .15);
  if (o.hero !== false) { const hx = 1445, hy = 692 + br * .3; c.save(); c.translate(hx, hy);
    c.fillStyle = '#c8473c'; c.strokeStyle = INK; c.lineWidth = 3; rr(-80, 28, 70, 24, 10); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, 0, 56, 0, TAU); c.fillStyle = '#f1f6f8'; c.fill(); c.save(); c.clip(); c.fillStyle = '#d6e2e8'; c.beginPath(); c.rect(-70, -70, 140, 140); c.arc(-14, -12, 60, 0, TAU); c.fill('evenodd'); c.restore(); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 56, 0, TAU); c.stroke();
    const ey = o.eyes ?? 0; c.lineWidth = 4; for (const ex of [-20, 20]) { if (ey > .5) { c.fillStyle = INK; c.beginPath(); c.ellipse(ex, -2, 6, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; ell(ex - 2, -5, 2, 2); c.fill(); } else { c.beginPath(); c.arc(ex, -2, 7, .3, Math.PI - .3); c.stroke(); } }
    c.beginPath(); c.moveTo(-10, 26); c.quadraticCurveTo(0, 30, 10, 25); c.stroke(); c.save(); c.translate(-36, 22); c.rotate(-.6); c.fillStyle = '#e6ebee'; rr(-10, -5, 20, 10, 3); c.fill(); c.stroke(); c.restore();
    c.restore(); }
  // одеяло (поверх тела героя)
  c.save(); c.beginPath(); c.moveTo(1400, 760); c.lineTo(1400, 720 + br); c.bezierCurveTo(1300, 706 + br, 1200, 724 + br, 1100, 716 + br); c.bezierCurveTo(1000, 708 + br, 900, 724 + br, 820, 740); c.lineTo(800, 792); c.lineTo(1400, 792); c.closePath(); c.fillStyle = '#8c3d33'; c.fill(); c.clip();
  c.fillStyle = '#d6c08a'; for (let k = 0; k < 5; k++) c.fillRect(820 + k * 120, 700, 18, 100); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(800, 770, 600, 30); c.restore();
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(1400, 720 + br); c.bezierCurveTo(1300, 706 + br, 1200, 724 + br, 1100, 716 + br); c.bezierCurveTo(1000, 708 + br, 900, 724 + br, 820, 740); c.lineTo(800, 792); c.lineTo(1400, 792); c.lineTo(1400, 720 + br); c.stroke();
  c.fillStyle = '#e8dcc0'; rr(1388, 716 + br, 26, 76, 8); c.fill(); c.stroke();
  // тумбочка и радио
  c.fillStyle = '#5a3a24'; c.strokeStyle = INK; c.lineWidth = 4; rr(1610, 770, 200, 110, 6); c.fill(); c.stroke(); c.fillStyle = '#4a2e1c'; rr(1626, 790, 168, 60, 4); c.fill(); c.stroke(); c.fillStyle = '#c8a050'; ell(1710, 820, 7, 7); c.fill();
  radioSet(t, 1710, 770, .95, { on: o.radio || 0, pulse: o.pulse || 0, seekOn: o.seekOn, knob: o.knob });
  glow(1180, 330, 200, '#ffd890', .5 * lamp);
  c.fillStyle = '#c8a050'; rr(1150, 310, 60, 40, 8); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  if (lamp < .99) dim(.35 * (1 - lamp), '10,6,14');
}

// ---------------------------------------------------------------- окно, за ним замёрзшее море (герой один)
export function windowRoom(t, o = {}) {
  const c = S.c;
  vgrad(0, 860, [[0, '#2a1f1a'], [1, '#3f2f26']]); vgrad(860, 1080, [[0, '#2a1d16'], [1, '#150f0c']]);
  glow(300, 400, 700, '#ff9a40', .22);
  const wx = 560, wy = 90, ww = 800, wh = 640;
  c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); c.translate(0, 120);
  const r = iceField(t, { hz: 470, glow: .0, hole: { x: 1180, y: 160, r: 80 }, snow: 0, actors: o.out });
  glow(520, 470, 260, '#ff8a30', .45);          // огни Рейкьявика слева
  for (let k = 0; k < 14; k++) glow(430 + rnd(k, 3) * 220, 462 + rnd(k, 4) * 10, 20, '#ffcf80', .5);
  c.restore();
  c.fillStyle = 'rgba(210,226,250,.08)'; c.fillRect(wx, wy, ww, wh); frost(wx, wy, ww, wh, 7, 90, .4);
  c.fillStyle = 'rgba(255,255,255,.05)'; poly([[wx + 80, wy], [wx + 200, wy], [wx + 20, wy + wh], [wx - 100, wy + wh]], 'rgba(255,255,255,.04)');
  c.strokeStyle = '#d9d1bf'; c.lineWidth = 22; c.strokeRect(wx, wy, ww, wh); c.lineWidth = 12; c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.moveTo(wx, wy + wh * .45); c.lineTo(wx + ww, wy + wh * .45); c.stroke();
  c.fillStyle = '#b9b1a0'; c.fillRect(wx - 40, wy + wh + 6, ww + 80, 30);
  if (o.cup !== false) { const cx = wx + ww - 120, cy = wy + wh + 6; c.fillStyle = '#e8e2d2'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - 24, cy - 40); c.lineTo(cx + 24, cy - 40); c.lineTo(cx + 18, cy); c.lineTo(cx - 18, cy); c.closePath(); c.fill(); c.stroke(); puff(t, Math.floor(t * .8) / .8, cx, cy - 44, { n: 6, spread: 36, up: 1, life: 1.2, size: 10, color: '240,236,226', a: .35, g: -30 }); }
}

// ---------------------------------------------------------------- склад топлива STORE 4: стеллажи со свежими тепловыделяющими сборками
export function fuelAssembly(x, y, m, i = 0, o = {}) {   // x центр, y низ; высота 4,2 м, ширина .42 м
  const c = S.c, w = .42 * m, h = (o.h ?? 4.2) * m, x0 = x - w / 2, g = c.createLinearGradient(x0, 0, x0 + w, 0);
  g.addColorStop(0, '#e1e8ee'); g.addColorStop(.3, '#aab4be'); g.addColorStop(1, '#5a636d'); c.fillStyle = g; c.fillRect(x0, y - h, w, h);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(.7, w * .03); for (let k = 1; k < 7; k++) { c.beginPath(); c.moveTo(x0 + w * k / 7, y - h); c.lineTo(x0 + w * k / 7, y); c.stroke(); }
  c.fillStyle = 'rgba(30,36,44,.8)'; for (let k = 1; k <= 6; k++) c.fillRect(x0 - w * .04, y - h * k / 7.4 - .05 * m, w * 1.08, .12 * m);
  c.fillStyle = '#7a848e'; c.fillRect(x0 + w * .12, y - h - .32 * m, w * .76, .32 * m); c.strokeStyle = '#3a424b'; c.lineWidth = Math.max(1, .03 * m); c.strokeRect(x0 + w * .12, y - h - .32 * m, w * .76, .32 * m);
  c.beginPath(); c.moveTo(x0 + w * .2, y - h - .32 * m); c.lineTo(x - w * .0, y - h - .62 * m); c.lineTo(x0 + w * .8, y - h - .32 * m); c.stroke();
  c.fillStyle = '#4a525b'; poly([[x0 + w * .1, y], [x0 + w * .9, y], [x0 + w * .65, y + .26 * m], [x0 + w * .35, y + .26 * m]], '#4a525b');
  const ph = (t0 => (t0 * .25 + rnd(i, 4)) % 1)(S.t); c.fillStyle = `rgba(255,255,255,${.5 * Math.max(0, 1 - Math.abs(ph - .5) * 8)})`; c.fillRect(x0 + w * .08, y - h * (.15 + .7 * ph), w * .22, .5 * m);   // блик скользит
}
export function store4(t, o = {}) {
  const c = S.c, hz = o.hz ?? 400, g = ground({ horizon: hz, y0: 1080, s0: 1.55 }), st = stage(), cx = 960;
  vgrad(-400, hz + 20, [[0, '#0c0f14'], [1, '#262e37']]); c.fillStyle = 'rgba(0,0,0,.25)'; for (let x = -800; x < 2700; x += 120) c.fillRect(x, -400, 3, hz + 420);
  c.font = '130px Anton'; c.textAlign = 'center'; c.fillStyle = 'rgba(225,196,60,.45)'; c.fillText('STORE 4', cx, hz - 205); c.textAlign = 'left';
  vgrad(hz, 1080, [[0, '#23272e'], [1, '#3b414a']]);
  c.strokeStyle = 'rgba(220,190,50,.55)'; c.lineWidth = 5; for (const X of [-2.0, 2.0]) { const p1 = [cx + X * 123 * g.s(1100), 1100], p2 = [cx + X * 123 * g.s(hz + 6), hz + 6]; c.beginPath(); c.moveTo(...p1); c.lineTo(...p2); c.stroke(); }
  // открытая стальная дверь в глубине + свет из коридора
  glow(cx, hz - 30, 360, '#fff0c0', .5 * (o.door ?? 1)); c.fillStyle = '#6a737c'; c.fillRect(cx - 74, hz - 100, 18, 104); c.fillStyle = '#fff6d8'; c.fillRect(cx - 56, hz - 100, 112, 104 * (o.door ?? 1)); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(cx - 74, hz - 100, 148, 104);
  const rows = [hz + 26, hz + 74, hz + 152, hz + 290, hz + 500, 1010];
  rows.forEach((y, ri) => { const s = g.s(y), m = 123 * s, dk = (rows.length - ri - 1) * .06;
    st.add(g.z(y), () => {
      const half = 11 * m; c.fillStyle = '#3a424a'; c.fillRect(cx - half, y, half * 2, .22 * m);
      for (let i = -22; i <= 22; i++) { const X = i * .62; if (Math.abs(X) < 1.6) continue; const x = cx + X * m; if (x < -120 || x > W + 120) continue; fuelAssembly(x, y, m, i + ri * 50); }
      c.fillStyle = '#c8a02a'; for (const X of [-9.6, -6.4, -3.2, 3.2, 6.4, 9.6]) c.fillRect(cx + X * m - .07 * m, y - 4.9 * m, .14 * m, 4.9 * m);
      c.fillRect(cx - half, y - 4.9 * m, Math.max(0, half - 1.6 * m), .13 * m); c.fillRect(cx + 1.6 * m, y - 4.9 * m, Math.max(0, half - 1.6 * m), .13 * m);
      c.fillStyle = `rgba(6,9,14,${dk})`; c.fillRect(cx - half, y - 5.3 * m, half * 2, 5.7 * m); });
  });
  for (let k = 0; k < 6; k++) { const y = lerp(hz + 20, 1010, Math.pow(k / 5, 1.5)), s = g.s(y), m = 123 * s; st.add(g.z(y) - .001, () => { add(() => { const gg = S.c.createLinearGradient(0, y - 5.6 * m, 0, y); for (const X of [-6, 0, 6]) { const lx = cx + X * m, ly = y - 5.6 * m; glow(lx, ly, 2.6 * m, '#fff4dc', .5); gg.addColorStop(0, 'rgba(255,244,220,.0)'); } }); }); }
  if (o.actors) o.actors(st, g);
  st.flush();
  add(() => { const gg = c.createLinearGradient(0, 0, 0, 1080); gg.addColorStop(0, 'rgba(255,240,205,.16)'); gg.addColorStop(.6, 'rgba(255,240,205,.03)'); gg.addColorStop(1, 'rgba(255,240,205,.1)'); c.fillStyle = gg; c.fillRect(-800, -300, W + 1600, 1500); });
  motes(t, 300, 100, 1400, 800, { n: 60, a: .5, seed: 6, size: 2.4 });
  return { g };
}
// стальная дверь STORE 4 (вид спереди); open 0..1; людей-силуэты передаёт actors(c)
export const silO = O => { const d = '#07090d'; return { ...O, skin: mixC(O.skin, d, .88), top: mixC(O.top, d, .86), topSh: mixC(O.topSh || O.top, d, .9), shoes: d, hair: mixC(O.hair, d, .8) }; };
export function door4(t, o = {}) {
  const c = S.c, open = o.open || 0, fx0 = 700, fw = 520, fy = 150, fh = 710, a = open * 1.3;
  vgrad(-300, 880, [[0, '#0e1218'], [1, '#1c222a']]); c.fillStyle = 'rgba(0,0,0,.3)'; for (let x = -800; x < 2700; x += 140) c.fillRect(x, -300, 3, 1200);
  vgrad(880, 1080, [[0, '#2a2f37'], [1, '#14171c']]);
  const ledc = open > .5 ? '#40ff70' : '#ff3030'; c.fillStyle = '#20252c'; rr(1290, 400, 70, 110, 8); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = ledc; ell(1325, 430, 9, 9); c.fill(); glow(1325, 430, 70, ledc, .6);
  for (let k = 0; k < 9; k++) { c.fillStyle = '#333a42'; rr(1300 + (k % 3) * 18, 455 + Math.floor(k / 3) * 15, 12, 10, 2); c.fill(); }
  c.fillStyle = '#313840'; c.fillRect(fx0 - 36, fy - 30, fw + 72, fh + 30); c.fillStyle = '#0a0d12'; c.fillRect(fx0, fy, fw, fh);
  if (open > 0) { const k = clamp(open * 1.6); vgrad(fy, fy + fh, [[0, mixC('#0a0d12', '#fff4cf', k)], [1, mixC('#0a0d12', '#ffe9a8', k)]], fx0, fw);
    c.save(); c.beginPath(); c.rect(fx0, fy, fw, fh); c.clip(); c.globalAlpha = k * .9; for (let i = 0; i < 9; i++) { const x = fx0 + 30 + i * 56; c.fillStyle = 'rgba(120,130,145,.55)'; c.fillRect(x, fy + 120, 26, 560); c.fillStyle = 'rgba(70,80,95,.8)'; c.fillRect(x + 18, fy + 120, 8, 560); } c.restore(); }
  const wd = fw * Math.cos(a), hh = fh * (1 - .2 * Math.sin(a));
  poly([[fx0, fy], [fx0 + wd, fy + (fh - hh) / 2], [fx0 + wd, fy + (fh + hh) / 2], [fx0, fy + fh]], '#59626b', INK, 4);
  c.save(); c.beginPath(); c.moveTo(fx0, fy); c.lineTo(fx0 + wd, fy + (fh - hh) / 2); c.lineTo(fx0 + wd, fy + (fh + hh) / 2); c.lineTo(fx0, fy + fh); c.closePath(); c.clip();
  c.translate(fx0, fy + fh / 2); c.scale(Math.max(.05, Math.cos(a)), 1);
  c.fillStyle = '#4b535c'; c.fillRect(20, 20 - fh / 2, fw - 40, fh - 40); c.fillStyle = '#d6b52a'; for (let k = 0; k < 10; k++) poly([[40 + k * 50, -60], [70 + k * 50, -60], [30 + k * 50, -20], [0 + k * 50 + 10, -20]], '#d6b52a'); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(30, -60, fw - 60, 6);
  c.font = '120px Anton'; c.textAlign = 'center'; c.fillStyle = '#e9d256'; c.fillText('STORE 4', fw / 2, 130); c.textAlign = 'left';
  c.fillStyle = '#2a3036'; for (const [bx, by] of [[40, 40], [fw - 40, 40], [40, fh - 40], [fw - 40, fh - 40]]) { ell(bx, by - fh / 2, 12, 12); c.fill(); }
  c.fillStyle = '#8a929a'; c.fillRect(fw - 110, -10, 70, 20); c.restore();
  if (open > 0) add(() => { const k = Math.min(1, open * 1.4); const gg = c.createLinearGradient(0, fy + fh * .5, 0, 1080); gg.addColorStop(0, `rgba(255,236,170,${.5 * k})`); gg.addColorStop(1, 'rgba(255,236,170,0)'); poly([[fx0 + 10, fy + fh], [fx0 + fw - 10, fy + fh], [fx0 + fw + 520 * k, 1080], [fx0 - 520 * k, 1080]], null); c.fillStyle = gg; c.fill();
    for (let r = 0; r < 9; r++) { const xx = fx0 + 40 + r * 55, gr = c.createLinearGradient(0, fy + 200, 0, 0); c.strokeStyle = `rgba(255,240,190,${.1 * k})`; c.lineWidth = 16; c.beginPath(); c.moveTo(xx, fy + 300); c.lineTo(xx + (xx - 960) * 1.4 * k, -100); c.stroke(); } glow(fx0 + fw / 2, fy + fh * .5, 700 * k, '#fff0c0', .6 * k); });
  if (o.actors) o.actors(c);
  motes(t, fx0 - 300, 100, fw + 600, 800, { n: 70, a: .5 * (open > 0 ? 1 : .3), seed: 4, size: 2.6 });
}

// ---------------------------------------------------------------- Рейкьявик: крыши (ночь -> день), церковь-ракета, люди на плоских крышах смотрят вверх
// o: hz, day (0..1 голубое небо), fire, people (0..1), up (взгляд вверх), actors(st,g), hx/hy
export function roofs(t, o = {}) {
  const c = S.c, hz = o.hz ?? 520, day = o.day || 0, g = ground({ horizon: hz, y0: 1080, s0: 1.55 }), st = stage(), dn = 1 - day;
  nightSky(t, { hz, blue: day, glow: dn * .6, gx: 260, low: '#2a130c', hole: o.hole === false ? null : { x: o.hx ?? 1450, y: o.hy ?? 150, r: 90 }, fire: o.fire || 0 });
  ridge(hz, 150, 5, mixC('#0a0d15', '#7d92ad', day), .0027, mixC('rgba(255,120,40,.3)', 'rgba(255,255,255,.5)', day)); ridge(hz + 2, 70, 9, mixC('#10131c', '#566e8a', day), .005);
  vgrad(hz, hz + 36, [[0, mixC('#080b12', '#3a86b8', day)], [1, mixC('#05070c', '#2c6f9c', day)]]);
  if (dn > .05) [[200, 20], [700, 12], [1250, 22], [1750, 16]].forEach(([x, y], i) => steamCol(t, x, hz + y, 260, 34, i + 2, { lit: dn, a: .4 * dn, sp: .05 }));
  const PAL = ['#b23a30', '#2f5f8a', '#2f7a4a', '#d0a030', '#7a7a82', '#c8c4b8', '#9a4a8a'];
  const rowsY = [hz + 36, hz + 62, hz + 92, hz + 128, hz + 170], pe = o.people ?? 0;
  // церковь-ракета: ступенчатые бетонные крылья и шпиль
  st.add(g.z(hz + 60) + .02, () => { const x = 1290, y = hz + 52, col = mixC('#171b24', '#ebe9e2', day), sh = mixC('#0e1118', '#b8b6b0', day);
    for (const [dx, hh, ww] of [[-60, 120, 20], [-36, 190, 20], [-12, 270, 24], [12, 270, 24], [38, 190, 20], [62, 120, 20]]) { c.fillStyle = col; c.fillRect(x + dx - ww / 2, y - hh, ww, hh); c.fillStyle = sh; c.fillRect(x + dx + ww * .1, y - hh, ww * .4, hh); }
    c.fillStyle = col; c.fillRect(x - 42, y - 360, 84, 360); c.fillStyle = sh; c.fillRect(x + 8, y - 360, 34, 360); poly([[x - 46, y - 360], [x, y - 440], [x + 46, y - 360]], col); c.fillStyle = mixC('#ffcf80', '#7aa4c8', day); for (let k = 0; k < 4; k++) c.fillRect(x - 6, y - 330 + k * 44, 12, 22); glow(x, y - 280, 130, '#ffb860', .3 * dn); });
  rowsY.forEach((y, r) => { const s = g.s(y), m = 123 * s, step = 10.5 * m, n = Math.ceil((W + 1600) / step);
    for (let i = 0; i < n; i++) { const x = -800 + i * step + (r % 2) * step * .5 + (rnd(i * 7 + r, 3) - .5) * step * .25, key = i * 13 + r * 5, flat = rnd(key, 15) < (pe > .6 ? .7 : .34), hw = (6 + rnd(key, 2) * 2.2) * m, wh = (4.2 + rnd(key, 3) * 1.8) * m, col = PAL[Math.floor(rnd(key * 13.7 + 5, 4) * PAL.length)];
      st.add(g.z(y) + .001 * i, () => { const wall = mixC(mixC(col, '#0a0c14', .86), mixC(col, '#fff', .55), day * 1);
        c.fillStyle = 'rgba(0,0,0,.3)'; ell(x, y + 1, hw * .6, .2 * m); c.fill(); c.fillStyle = mixC('#1c2028', '#e8e4da', day); c.fillRect(x - hw / 2, y - wh, hw, wh);
        c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x + hw * .15, y - wh, hw * .35, wh);
        if (flat) { c.fillStyle = mixC('#10141b', '#9aa2a8', day); c.fillRect(x - hw / 2 - .1 * m, y - wh - .35 * m, hw + .2 * m, .35 * m); }
        else poly([[x - hw / 2 - .4 * m, y - wh], [x - hw * .08, y - wh - 3.1 * m], [x + hw * .08, y - wh - 3.1 * m], [x + hw / 2 + .4 * m, y - wh]], wall, 'rgba(0,0,0,.4)', Math.max(1, .05 * m));
        for (let k = 0; k < 2; k++) { const wx = x - hw * .27 + k * hw * .54, on = rnd(key + k, 8) < .72; c.fillStyle = day > .5 ? 'rgba(170,205,230,.85)' : on ? '#ffbc60' : '#0a0c12'; c.fillRect(wx - .5 * m, y - wh * .7, 1 * m, 1.3 * m); if (on && dn > .3) glow(wx, y - wh * .5, 1.6 * m, '#ffb050', .35 * dn); }
        if (!flat && rnd(key, 9) < .5 && dn > .2) { c.fillStyle = '#20242c'; c.fillRect(x + hw * .18, y - wh - 2.8 * m, .35 * m, 1.2 * m); }
        if (flat && pe > 0 && rnd(key, 16) < pe && r >= 1) { const topY = y - wh - .35 * m, R = 36 * s * 1.5; for (let k = 0; k < 2; k++) { const px = x - hw * .2 + k * hw * .4 + (rnd(key + k, 20) - .5) * .8 * m;
            person2(t, px, topY, R, look(key + k * 3, 5, k ? 'm' : 'f'), { facing: rnd(key + k, 21) < .5 ? 1 : -1, mood: o.up ? 'neutral' : 'neutral', look: [0, -R * .38], armL: o.pointUp && k ? [2.7, .2] : undefined, i: key + k }); } }
      }); } });
  // передний план: плоская крыша-терраса с парапетом
  st.add(g.z(hz + 340) - .5, () => { vgrad(880, 1080, [[0, mixC('#171c25', '#8e969c', day)], [1, mixC('#0c1016', '#6b7379', day)]]); c.fillStyle = mixC('#222833', '#c6ccd0', day); c.fillRect(-800, 862, W + 1600, 30); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-800, 892, W + 1600, 8);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(-800, 892 + k * k * 6); c.lineTo(2700, 892 + k * k * 6); c.stroke(); } });
  if (o.actors) o.actors(st, g);
  st.flush();
  if (day > 0) add(() => { glow(o.hx ?? 1450, o.hy ?? 150, 1400, '#fff0c0', .35 * day); });
  if (day > 0) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = `rgba(255,220,150,${.35 * day})`; c.fillRect(-800, -300, W + 1600, 1600); c.restore(); }
  return { g };
}

// ---------------------------------------------------------------- геотермальная станция: паропроводы, градирня-пар, трансформаторы
export function transformer(t, x, y, s, o = {}) {   // x центр, y земля
  const c = S.c, m = 123 * s, w = 4.2 * m, h = 3.2 * m, br = o.broken || 0;
  c.fillStyle = 'rgba(0,0,0,.35)'; ell(x, y + 2, w * .62, .22 * m); c.fill();
  c.fillStyle = '#3f4f45'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, .06 * m); c.fillRect(x - w / 2, y - h, w, h); c.strokeRect(x - w / 2, y - h, w, h);
  c.fillStyle = 'rgba(0,0,0,.28)'; for (let k = 0; k < 14; k++) c.fillRect(x - w / 2 + (k + .4) * w / 14, y - h, w / 38, h);
  c.fillStyle = '#34423a'; c.fillRect(x - w / 2 - .5 * m, y - h * .85, .5 * m, h * .7); c.fillRect(x + w / 2, y - h * .85, .5 * m, h * .7);
  c.fillStyle = '#4a5a50'; c.fillRect(x - w / 2, y - h - .3 * m, w, .3 * m);
  c.fillStyle = '#586a5d'; rr(x - w * .4, y - h - 1.1 * m, w * .8, .8 * m, .35 * m); c.fill(); c.stroke();   // расширитель (цилиндр)
  for (const dx of [-.28, 0, .28]) { const bx = x + dx * w; c.fillStyle = '#8a5a3a'; poly([[bx - .16 * m, y - h - .3 * m], [bx - .08 * m, y - h - 1.7 * m], [bx + .08 * m, y - h - 1.7 * m], [bx + .16 * m, y - h - .3 * m]], '#8a5a3a', INK, Math.max(1, .04 * m)); for (let k = 0; k < 4; k++) { c.fillStyle = '#a56d46'; c.fillRect(bx - .2 * m, y - h - .5 * m - k * .28 * m, .4 * m, .1 * m); } }
  c.fillStyle = '#c8a02a'; poly([[x - w * .42, y - h * .3], [x - w * .42 + .5 * m, y - h * .3], [x - w * .42 + .25 * m, y - h * .3 - .44 * m]], '#c8a02a', INK, Math.max(1, .04 * m));
  if (o.panel) { const px = x - w * .28, py = y - h * .34, pw = .95 * m, ph = .95 * m; c.fillStyle = '#0a0c0e'; c.strokeStyle = INK; c.lineWidth = Math.max(1, .04 * m); c.fillRect(px - pw / 2, py - ph / 2, pw, ph); c.strokeRect(px - pw / 2, py - ph / 2, pw, ph);
    for (let k = 0; k < 5; k++) { c.strokeStyle = ['#d0302a', '#2f6fb5', '#e8c020', '#2fa05a', '#e8e2d0'][k]; c.lineWidth = Math.max(1.5, .05 * m); c.beginPath(); c.moveTo(px - pw * .4, py - ph * .35 + k * ph * .17); c.quadraticCurveTo(px, py - ph * .3 + k * ph * .17 + Math.sin(k * 3) * .1 * m, px + pw * .4, py - ph * .35 + k * ph * .17 + (k % 2 ? .06 : -.06) * m); c.stroke(); }
    poly([[px - pw / 2, py - ph / 2], [px - pw / 2 - .55 * m, py - ph / 2 + .12 * m], [px - pw / 2 - .55 * m, py + ph / 2 + .12 * m], [px - pw / 2, py + ph / 2]], '#4a5a50', INK, Math.max(1, .04 * m)); glow(px, py, 1.6 * m, '#9ad0ff', .25 * (.6 + .4 * Math.sin(t * 25))); }
  if (br) { const k = br; sparks(t, Math.floor(t * 1.7) / 1.7, x + .2 * m, y - h * .55, { n: Math.round(26 * k), speed: 420, floor: y, g: 1400, life: .9, seed: 3, dir: -Math.PI / 2, cone: 2.4 }); glow(x, y - h * .5, 3 * m, '#7ab0ff', .35 * k * (.6 + .4 * Math.sin(t * 40)));
    puff(t, Math.floor(t * .7) / .7, x, y - h - 1.2 * m, { n: 8, spread: 60, up: .9, life: 1.4, size: 24, color: '60,60,64', a: .45, g: -30 }); }
}
export function plant(t, o = {}) {
  const c = S.c, hz = o.hz ?? 470, g = ground({ horizon: hz, y0: 1080, s0: 1.55 }), st = stage(), trf = [];
  nightSky(t, { hz, glow: .7, gx: 700, low: '#3a1a10', hole: { x: 1500, y: 140, r: 90 } });
  ridge(hz, 140, 12, '#0b0d14', .003, 'rgba(255,120,40,.3)');
  vgrad(hz, 1080, [[0, '#2a150f'], [.3, '#171210'], [1, '#0b0908']]); glow(700, hz + 60, 1000, '#ff7a22', .22);
  [[160, .08], [1120, .1], [1720, .12]].forEach(([x, f], i) => { const y = hz + 10 + f * 150; steamCol(t, x, y, 340, 40, i + 7, { a: .5 }); });
  // турбинный зал + паропроводы
  const hy = 700, s = g.s(hy), m = 123 * s; st.add(g.z(hy), () => {
    c.fillStyle = '#2b3744'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(120, hy - 8 * m, 9 * m, 8 * m); c.strokeRect(120, hy - 8 * m, 9 * m, 8 * m); c.fillStyle = '#222c37'; c.fillRect(120, hy - 8.8 * m, 9 * m, .8 * m);
    for (let k = 0; k < 5; k++) { c.fillStyle = '#ffbc60'; c.fillRect(120 + (k + .5) * 9 * m / 5 - .5 * m, hy - 5.2 * m, 1 * m, 1.6 * m); glow(120 + (k + .5) * 9 * m / 5, hy - 4.4 * m, 2 * m, '#ffb050', .25); }
    c.fillStyle = 'rgba(255,170,80,.08)'; c.fillRect(120, hy - 8 * m, 9 * m, 8 * m);
    for (const [py, pw] of [[hy - 3 * m, .9 * m]]) { const g2 = c.createLinearGradient(0, py - pw, 0, py + pw); g2.addColorStop(0, '#dfe4e8'); g2.addColorStop(.5, '#8a929a'); g2.addColorStop(1, '#4a525a'); c.fillStyle = g2; c.fillRect(120 + 9 * m, py - pw / 2, 5 * m, pw); }
    c.fillStyle = '#8a929a'; for (const px of [10.5, 13.2]) c.fillRect(120 + px * m, hy - 3 * m + .45 * m, .35 * m, 3 * m - .45 * m);
    steamCol(t, 120 + 3 * m, hy - 8.8 * m, 6 * m + 200, 1.4 * m, 4, { a: .4 }); steamCol(t, 120 + 7 * m, hy - 8.8 * m, 5 * m + 180, 1.2 * m, 5, { a: .4 }); });
  // трансформаторная площадка
  [[1300, 800, o.b0 ?? 0], [1620, 800, o.b1 ?? 0], [1940, 800, o.b2 ?? 0]].forEach(([x, y, b], i) => { const sc = g.s(y); trf.push({ x, y, s: sc, px: x - 4.2 * 123 * sc * .28, py: y - 3.2 * 123 * sc * .34 }); st.add(g.z(y), () => transformer(t, x, y, sc, { broken: b, panel: o.panel === i })); });
  // провода и мачты
  st.add(g.z(790) + .1, () => { c.strokeStyle = 'rgba(8,10,14,.9)'; c.lineWidth = 3; for (const x of [1000, 1680, 2200]) { c.beginPath(); c.moveTo(x, 770); c.lineTo(x, 330); c.moveTo(x - 60, 380); c.lineTo(x + 60, 380); c.stroke(); }
    c.lineWidth = 2; for (const dy of [0, 22]) { c.beginPath(); c.moveTo(940, 380 + dy); c.quadraticCurveTo(1310, 470 + dy, 1620, 380 + dy); c.quadraticCurveTo(1900, 470 + dy, 2140, 380 + dy); c.stroke(); } });
  // прожекторы
  [[60, 900], [1980, 880]].forEach(([x, y]) => st.add(g.z(y), () => { c.fillStyle = '#20252d'; c.fillRect(x - 8, y - 420, 16, 420); c.fillStyle = '#2c323b'; c.fillRect(x - 50, y - 440, 100, 30); glow(x, y - 420, 380, '#ffd8a0', .55); }));
  if (o.actors) o.actors(st, g, trf);
  st.flush();
  add(() => { glow(1500, 700, 900, '#ffb060', .1); });
  return { g, trf };
}

// ---------------------------------------------------------------- теплица внутри: ряды растений под пурпурно-белыми лампами. grow 0..1
export function greenhouseInt(t, o = {}) {
  const c = S.c, hz = 380, g = ground({ horizon: hz, y0: 1080, s0: 1.15 }), st = stage(), grow = o.grow ?? 1, cx = 960, M = y => 123 * g.s(y);
  vgrad(-400, hz + 2, [[0, '#0a0610'], [1, '#2a1838']]); glow(cx, hz - 20, 700, '#d890ff', .5); vgrad(hz, 1080, [[0, '#2a2220'], [1, '#14100e']]);
  c.fillStyle = 'rgba(255,255,255,.06)'; for (let x = -200; x < 2200; x += 90) c.fillRect(x, -400, 3, hz + 400);
  // светодиодные линейки на потолке (сходятся к точке схода)
  for (const X of [-5.4, -2.6, 0, 2.6, 5.4]) { const y1 = hz + 6, y2 = 1090, h = 4.6, p = (y) => [cx + X * M(y), y - h * M(y)]; add(() => { for (const [w, a, col] of [[18, .1, '#d890ff'], [7, .35, '#f0b8ff'], [3, .95, '#fff2ff']]) { c.strokeStyle = rgba(col, a); c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(...p(y1)); c.lineTo(...p(y2)); c.stroke(); } }); }
  const ys = []; for (let k = 0; k < 26; k++) ys.push(hz + 8 + Math.pow(k / 25, 2.1) * (1060 - hz));
  // столы
  for (const sd of [-1, 1]) { const X1 = sd * 1.5, X2 = sd * 4.6, y1 = hz + 8, y2 = 1100, tp = (X, y) => [cx + X * M(y), y - .9 * M(y)];
    st.add(g.z(y1) + 1, () => { poly([tp(X1, y1), tp(X2, y1), tp(X2, y2), tp(X1, y2)], '#2a2d33'); const a = tp(X1, y2), b = tp(X2, y2); poly([a, b, [b[0], b[1] + .9 * M(y2)], [a[0], a[1] + .9 * M(y2)]], '#181a1f'); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; c.beginPath(); c.moveTo(...tp(X1, y2)); c.lineTo(...tp(X1, y1)); c.stroke(); }); }
  ys.forEach((y, k) => { const m = M(y), sc = g.s(y); for (const sd of [-1, 1]) for (const X of [1.95, 2.8, 3.65, 4.3]) { const key = k * 11 + (X * 10 | 0) + (sd > 0 ? 100 : 0), px = cx + sd * X * m, py = y - .9 * m, gr = clamp(grow * 1.6 - rnd(key, 3) * .6);
      st.add(g.z(y), () => { if (gr <= .02) { c.fillStyle = '#3a2a1e'; ell(px, py, .25 * m, .08 * m); c.fill(); return; }
        const hh = (.15 + .85 * gr) * 1.1 * m, nl = 7; c.save(); c.translate(px, py); for (let l = 0; l < nl; l++) { const a = -Math.PI / 2 + (l / (nl - 1) - .5) * 2.3 + noise1(t * .8 + l + key, 4) * .06, L = (.3 + .6 * rnd(key + l, 5)) * hh + .12 * m * gr, col = mixC('#2f7a34', '#7ad060', rnd(key + l, 6) * .8);
          c.strokeStyle = '#2a6a30'; c.lineWidth = Math.max(1, .04 * m); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * L * .6, Math.sin(a) * L * .6); c.stroke();
          c.fillStyle = col; c.save(); c.translate(Math.cos(a) * L * .62, Math.sin(a) * L * .62); c.rotate(a); c.beginPath(); c.ellipse(L * .2, 0, L * .3, L * .14, 0, 0, TAU); c.fill(); c.restore(); }
        c.restore(); glow(px, py - hh * .5, hh * .9, '#c8ff90', .08); }, { kind: 'plant' }); } });
  if (o.actors) o.actors(st, g);
  st.flush();
  add(() => { c.fillStyle = 'rgba(210,140,255,.06)'; c.fillRect(-800, -300, W + 1600, 1600); });
  motes(t, 200, 100, 1500, 800, { n: 50, a: .4, seed: 8 });
  return { g };
}

// ---------------------------------------------------------------- АЭС Торнесс ночью: тёплая, живая (окна, купол, теплица, пар)
export function stationNight(t, o = {}) {
  const c = S.c, hz = 560, g = ground({ horizon: hz, y0: 1080, s0: 1.55 }), st = stage();
  nightSky(t, { hz, glow: .15, gx: 1400, low: '#10131c', hole: { x: 1500, y: 160, r: 90 } });
  ridge(hz, 70, 4, '#0c0f16', .004); vgrad(hz, 1080, [[0, '#121823'], [1, '#07090d']]);
  vgrad(hz, hz + 70, [[0, '#0a1018'], [1, '#080c12']], 1500, 800);    // море справа
  const gy = 790, s = g.s(gy), m = 123 * s;
  st.add(g.z(gy) + .3, () => { glow(520, gy - 6 * m, 1400, '#ffb060', .22);
    // купол реактора
    const dx = 1140, dr = 7.5 * m; c.fillStyle = '#c8ccd0'; c.beginPath(); c.arc(dx, gy - 6 * m, dr, Math.PI, 0); c.lineTo(dx + dr, gy); c.lineTo(dx - dr, gy); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.save(); c.beginPath(); c.arc(dx, gy - 6 * m, dr, Math.PI, 0); c.lineTo(dx + dr, gy); c.lineTo(dx - dr, gy); c.closePath(); c.clip(); c.fillStyle = 'rgba(8,12,24,.55)'; c.fillRect(dx - dr, gy - 14 * m, dr * 2, 14 * m); const gg = c.createRadialGradient(dx - dr * .8, gy - 4 * m, 0, dx - dr * .8, gy - 4 * m, dr * 2); gg.addColorStop(0, 'rgba(255,190,110,.5)'); gg.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = gg; c.fillRect(dx - dr, gy - 14 * m, dr * 2, 14 * m); c.restore();
    // турбинный зал
    c.fillStyle = '#2a3340'; c.fillRect(-100, gy - 8 * m, 15 * m, 8 * m); c.strokeRect(-100, gy - 8 * m, 15 * m, 8 * m); c.fillStyle = '#1f2832'; c.fillRect(-100, gy - 9 * m, 15 * m, 1 * m);
    for (let k = 0; k < 8; k++) { const wx = -60 + k * 1.8 * m; c.fillStyle = '#ffc070'; c.fillRect(wx, gy - 5.8 * m, 1 * m, 1.7 * m); glow(wx + .5 * m, gy - 5 * m, 2 * m, '#ffb050', .3); }
    steamCol(t, 300, gy - 9 * m, 7 * m + 200, 1.4 * m, 3, { a: .45 });
    // теплица на крыше/рядом — пурпурно-белая
    ghouse(t, 1560, gy, s * 1.0, { w: 14, led: true }); glow(1560, gy - 2 * m, 5 * m, '#e070ff', .3); });
  st.add(g.z(gy + 50), () => { c.strokeStyle = 'rgba(8,10,14,.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-100, gy + 70); c.lineTo(2100, gy + 70); c.stroke(); for (let x = -80; x < 2100; x += 140) { c.beginPath(); c.moveTo(x, gy + 70); c.lineTo(x, gy + 32); c.stroke(); }
    c.fillStyle = '#20252d'; c.fillRect(870, gy - 280, 14, 350); glow(877, gy - 280, 320, '#ffe0b0', .5); });
  if (o.actors) o.actors(st, g);
  st.flush();
  return { g };
}
