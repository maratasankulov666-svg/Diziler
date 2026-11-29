// engine2 — эпизод «Every man on Earth disappeared except you»: уличные локации (кадр 1920x1080, всё кодом, кадр = f(t)).
// Единая перспектива: mkCam() -> камера с горизонтом, высотой глаз Hc (м) и фокусом F; мировая точка (X м, Y высота м, D глубина м)
// проецируется в экран; ground() из depth.js согласован с ней (человек 1.75 м = 216*s px). Всё, что стоит на разной глубине,
// идёт через stage() (дальнее раньше). Машины — мини-3D (грани, нормали, свет, колёса-диски, фары).
import { S, TAU, clamp, lerp, rnd, noise1, fbm1, mixC, rgba, shadeC, ell, rr, smooth, eIO } from './core.js';
import { stage, ground } from './depth.js';
import { glow, shade, contactShadow, stars, snow } from './fx.js';
import { personDraw, look } from './people.js';

export const K = 123, F = 1000;          // px на метр при s=1 ; фокус
const sky3 = (y, a, b, c) => [y, a, b, c];

// ---------- камера ----------
export function mkCam({ h = 520, vx = 960, Hc = 1.7, x = 0, yb = 1080 } = {}) {
  const g = ground({ horizon: h, y0: yb, s0: (yb - h) / (Hc * K) });
  const cm = { h, vx, Hc, camX: x, f: F, g };
  cm.P = (X, Y, D) => { const k = F / Math.max(.3, D); return [vx + (X - cm.camX) * k, h + (Hc - Y) * k]; };
  cm.D = y => Hc * F / Math.max(.5, y - h);                 // глубина по экранному y земли
  cm.ppm = D => F / Math.max(.3, D);                         // px на метр
  cm.y = D => h + Hc * F / Math.max(.3, D);                  // экранный y земли на глубине D
  cm.X = (sx, D) => (sx - vx) * D / F + cm.camX;             // мировой X по экранному x на глубине D
  cm.s = D => F / Math.max(.3, D) / K;
  return cm;
}
// локальная камера для самостоятельных объектов (x,y — точка земли, s: 1 м = 100*s px)
function localCam(x, y, s) { const D0 = 10 / s, Hc = 1.7, cm = mkCam({ h: y - Hc * F / D0, vx: x, Hc }); cm.D0 = D0; return cm; }

// ---------- общие рисовалки ----------
function vgrad(y0, y1, stops, x = 0, w = 1920) { const c = S.c, g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, col]) => g.addColorStop(p, col)); c.fillStyle = g; c.fillRect(x, y0, w, y1 - y0); }
function ridge(base, amp, seed, col, { freq = .004, bot = 1080, x0 = -20, x1 = 1940, step = 16 } = {}) {
  const c = S.c; c.fillStyle = col; c.beginPath(); c.moveTo(x0, bot);
  for (let x = x0; x <= x1; x += step) c.lineTo(x, base - amp * (.5 + .5 * fbm1(x * freq + seed * 10, seed)));
  c.lineTo(x1, bot); c.closePath(); c.fill();
}
function pine(t, x, y, h, c1 = '#0b1a18', c2 = '#071210') {
  const c = S.c, w = h * .3, sw = Math.sin(t * 1.1 + x * .013) * h * .012;
  c.fillStyle = c2; c.fillRect(x - h * .02, y - h * .12, h * .04, h * .12);
  for (let i = 0; i < 5; i++) { const yy = y - h * (.1 + i * .17), ww = w * (1 - i * .17), hh = h * .3, sx = sw * i;
    c.fillStyle = c1; c.beginPath(); c.moveTo(x - ww, yy); c.lineTo(x + sx, yy - hh); c.lineTo(x + ww, yy); c.closePath(); c.fill();
    c.fillStyle = c2; c.beginPath(); c.moveTo(x + ww * .1, yy); c.lineTo(x + sx, yy - hh); c.lineTo(x + ww, yy); c.closePath(); c.fill(); }
}
function oak(t, x, y, h, c1, c2, trunk = '#2a2018') {
  const c = S.c, sw = Math.sin(t * .9 + x * .02) * h * .015;
  c.fillStyle = trunk; c.beginPath(); c.moveTo(x - h * .05, y); c.lineTo(x - h * .03, y - h * .5); c.lineTo(x + h * .03, y - h * .5); c.lineTo(x + h * .05, y); c.fill();
  const blob = (dx, dy, r, col) => { c.fillStyle = col; ell(x + dx + sw, y - h * .62 + dy, r, r * .85); c.fill(); };
  blob(-h * .2, h * .06, h * .26, c2); blob(h * .22, h * .06, h * .25, c2); blob(0, -h * .1, h * .3, c1); blob(-h * .1, -h * .05, h * .22, mixC(c1, '#fff6c0', .12)); blob(h * .14, -h * .14, h * .17, mixC(c1, '#fff6c0', .08));
}
function lampGlowGround(cx, cy, rx, ry, col, a) { const c = S.c; c.save(); c.translate(cx, cy); c.scale(1, ry / rx); glow(0, 0, rx, col, a); c.restore(); }
// плоская тень объекта на земле: прямоугольник опоры (локальные углы) по проекции
function footShadow(cm, pts, a = .35) {
  const c = S.c; c.save(); c.fillStyle = `rgba(3,5,10,${a})`; c.beginPath(); pts.forEach((p, i) => { const q = cm.P(p[0], 0, p[1]); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.fill(); c.restore();
}
// дым струёй: частицы по фазе, всплывают и расширяются
function smokeStream(t, x, y, { n = 10, dx = 0, dy = -40, size = 10, col = '170,175,185', a = .3, P = 2.2, seed = 1, drift = 0 } = {}) {
  const c = S.c; c.save();
  for (let i = 0; i < n; i++) { const ph = ((t / P + rnd(i, seed)) % 1), px = x + dx * ph + drift * ph * ph + noise1(t * .8 + i * 3, seed) * size * ph * 1.2, py = y + dy * ph, r = size * (.5 + ph * 2.2), al = a * Math.sin(Math.PI * Math.min(1, ph * 1.15)) * (1 - ph * .5);
    const gr = c.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, `rgba(${col},${al})`); gr.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gr; c.fillRect(px - r, py - r, r * 2, r * 2); }
  c.restore();
}
function text(str, x, y, px, col, { font = 'Anton', stroke = null, align = 'center', rot = 0 } = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.font = `${px}px ${font}`; c.textAlign = align; c.textBaseline = 'middle';
  if (stroke) { c.lineWidth = px * .14; c.lineJoin = 'round'; c.strokeStyle = stroke; c.strokeText(str, 0, 0); }
  c.fillStyle = col; c.fillText(str, 0, 0); c.restore();
}

// ---------- мини-3D: тела и грани ----------
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
export function frustum(y0, y1, b, t, col, deco = {}) {
  const B = [[b[0], y0, b[2]], [b[1], y0, b[2]], [b[1], y0, b[3]], [b[0], y0, b[3]]], T = [[t[0], y1, t[2]], [t[1], y1, t[2]], [t[1], y1, t[3]], [t[0], y1, t[3]]];
  const faces = [{ role: 'back', pts: [B[0], B[1], T[1], T[0]] }, { role: 'front', pts: [B[3], B[2], T[2], T[3]] }, { role: 'left', pts: [B[0], B[3], T[3], T[0]] },
    { role: 'right', pts: [B[1], B[2], T[2], T[1]] }, { role: 'top', pts: [T[0], T[1], T[2], T[3]] }];
  for (const f of faces) Object.assign(f, deco[f.role] || {});
  return { col, faces, cen: [(b[0] + b[1]) / 2, (y0 + y1) / 2, (b[2] + b[3]) / 2] };
}
export const box = (x0, x1, y0, y1, z0, z1, col, deco) => frustum(y0, y1, [x0, x1, z0, z1], [x0, x1, z0, z1], col, deco);
const bil = (q, u, v) => { const a = [lerp(q[0][0], q[1][0], u), lerp(q[0][1], q[1][1], u)], b = [lerp(q[3][0], q[2][0], u), lerp(q[3][1], q[2][1], u)]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; };
const quadPath = (c, q) => { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
const insetQ = (q, [u0, u1, v0, v1]) => [bil(q, u0, v0), bil(q, u1, v0), bil(q, u1, v1), bil(q, u0, v1)];
export const LIGHT = { amb: .34, sun: .8, dir: v3.norm([-.45, .75, -.5]), tint: null, glass: ['#3d5470', '#0a111b'], sh: '#070a14' };
const litC = (base, k, L) => { let c = k >= .72 ? mixC(base, '#fff6dc', (k - .72) * .5) : mixC(mixC(base, L.sh || '#070a14', .74), base, k / .72); return L.tint ? mixC(c, L.tint[0], L.tint[1]) : c; };
const rotY = (p, yaw, X, D, Y0 = 0) => { const cs = Math.cos(yaw), sn = Math.sin(yaw); return [p[0] * cs + p[2] * sn + X, p[1] + Y0, -p[0] * sn + p[2] * cs + D]; };

// рисует набор тел V.solids (+колёса V.wheels) в мире. o: light, yaw, X, D, bob, rot, on:{head,tail,hazL,hazR,brake}, interior, before(), after() (хуки для интерьера/двери)
export function drawVehicle(cm, V, X, D, yaw, o = {}) {
  const c = S.c, L = o.light || LIGHT, T = p => rotY(p, yaw, X, D, o.bob || 0), cam = [cm.camX, cm.Hc, 0], on = o.on || {}, glows = [], holes = [];
  const wv = (p) => { const cs = Math.cos(yaw), sn = Math.sin(yaw); return [p[0] * cs + p[2] * sn, p[1], -p[0] * sn + p[2] * cs]; };
  // тень
  if (!o.noShadow && V.foot) { const f = V.foot; footShadow(cm, [[f[0], f[2]], [f[1], f[2]], [f[1], f[3]], [f[0], f[3]]].map(p => { const w = rotY([p[0], 0, p[1]], yaw, X, D); return [w[0] + .25, w[2] - .1]; }), .38); }
  const drawWheel = w => {
    const pts = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; pts.push(T([w.c[0], w.c[1] + Math.cos(a) * w.r, w.c[2] + Math.sin(a) * w.r])); }
    const cen = T(w.c), nrm = wv([w.side, 0, 0]), vis = v3.dot(nrm, v3.sub(cam, cen)) > 0;
    return { cen, vis, draw: () => {
      const q = pts.map(p => cm.P(...p)), qc = cm.P(...cen);
      if (vis) { c.fillStyle = 'rgba(2,3,6,.9)'; c.beginPath(); q.forEach((p, i) => { const x = lerp(qc[0], p[0], 1.1), y = lerp(qc[1], p[1], 1.1); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fill(); }
      c.fillStyle = '#0a0b0e'; quadPathN(c, q); c.fill();
      if (vis) { const rim = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; rim.push(cm.P(...T([w.c[0] + w.side * .02, w.c[1] + Math.cos(a) * w.r * .6, w.c[2] + Math.sin(a) * w.r * .6]))); }
        c.fillStyle = litC('#9aa2ac', .5, L); quadPathN(c, rim); c.fill(); c.strokeStyle = 'rgba(20,24,30,.8)'; c.lineWidth = Math.max(1, w.r * cm.ppm(cen[2]) * .06); const rr0 = (o.rot || 0);
        for (let k = 0; k < 5; k++) { const a = rr0 + k / 5 * TAU; const p = cm.P(...T([w.c[0] + w.side * .02, w.c[1] + Math.cos(a) * w.r * .55, w.c[2] + Math.sin(a) * w.r * .55])); c.beginPath(); c.moveTo(qc[0], qc[1]); c.lineTo(p[0], p[1]); c.stroke(); }
        c.fillStyle = '#2a2e35'; const hub = cm.P(...T([w.c[0] + w.side * .03, w.c[1], w.c[2]])); ell(hub[0], hub[1], w.r * cm.ppm(cen[2]) * .14, w.r * cm.ppm(cen[2]) * .14); c.fill(); }
    } };
  };
  const wheels = (V.wheels || []).map(drawWheel); wheels.filter(w => !w.vis).forEach(w => w.draw());
  const sols = V.solids.map(s => ({ s, cen: T(s.cen) })).sort((a, b) => b.cen[2] - a.cen[2] + (a.s.order || 0) * 100 - (b.s.order || 0) * 100);
  const hit = o.hooks || {};
  for (const { s } of sols) {
    const sc = T(s.cen), list = [];
    for (const f of s.faces) {
      const w = f.pts.map(T), n0 = v3.norm(v3.cross(v3.sub(w[1], w[0]), v3.sub(w[2], w[0]))), cf = [0, 1, 2, 3].reduce((a, i) => [a[0] + w[i][0] / 4, a[1] + w[i][1] / 4, a[2] + w[i][2] / 4], [0, 0, 0]);
      const n = v3.dot(n0, v3.sub(cf, sc)) < 0 ? [-n0[0], -n0[1], -n0[2]] : n0;
      if (v3.dot(n, v3.sub(cam, cf)) <= 0) continue; list.push({ f, w, n, cf });
    }
    list.sort((a, b) => Math.hypot(b.cf[0] - cam[0], b.cf[1] - cam[1], b.cf[2]) - Math.hypot(a.cf[0] - cam[0], a.cf[1] - cam[1], a.cf[2]));
    for (const { f, w, n } of list) {
      const q = w.map(p => cm.P(...p)), k = clamp(L.amb + L.sun * Math.max(0, v3.dot(n, L.dir)) + (f.emit || 0)), base = f.col || s.col;
      const col = litC(base, k, L), top = bil(q, .5, 1), bot = bil(q, .5, 0), gg = c.createLinearGradient(top[0], top[1], bot[0], bot[1]);
      gg.addColorStop(0, litC(base, Math.min(1, k + .08), L)); gg.addColorStop(1, litC(base, Math.max(0, k - .1), L));
      quadPath(c, q); c.fillStyle = f.flat ? col : gg; c.fill();
      if (f.paint) f.paint(q, k);
      if (f.hole) { const hq = insetQ(q, f.hole); quadPath(c, hq); c.fillStyle = '#120d0a'; c.fill(); holes.push(hq); }
      if (f.glass) { const gq = insetQ(q, f.glass), a = bil(gq, 0, 1), b = bil(gq, 1, 0), g2 = c.createLinearGradient(a[0], a[1], b[0], b[1]), gl = L.glass, ii = o.interior || 0;
        g2.addColorStop(0, mixC(gl[0], '#ffd9a0', ii * .85)); g2.addColorStop(1, mixC(gl[1], '#a8681f', ii * .7)); quadPath(c, gq); c.fillStyle = g2; c.fill();
        if (!ii) { c.save(); quadPath(c, gq); c.clip(); c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); const m = bil(gq, .3, 0), m2 = bil(gq, .55, 1), m3 = bil(gq, .75, 1), m4 = bil(gq, .5, 0); c.moveTo(...m); c.lineTo(...m2); c.lineTo(...m3); c.lineTo(...m4); c.fill(); c.restore(); }
        if (hit.glass) hit.glass(gq, f); }
      if (f.lamps) for (const lp of f.lamps) { const lq = insetQ(q, [lp.u[0], lp.u[1], lp.v[0], lp.v[1]]), a = on[lp.kind] || 0; quadPath(c, lq);
        c.fillStyle = mixC(lp.off || '#6a2a2a', lp.col, a); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.2; c.stroke();
        if (a > .02) { const mid = bil(lq, .5, .5); glows.push({ x: mid[0], y: mid[1], r: lp.r * cm.ppm(w[0][2]), col: lp.col, a: a * (lp.ga ?? .8) }); } }
      if (f.line) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5; for (const [u, v0, v1] of f.line) { const p0 = bil(q, u, v0), p1 = bil(q, u, v1); c.beginPath(); c.moveTo(...p0); c.lineTo(...p1); c.stroke(); } }
      quadPath(c, q); c.strokeStyle = shadeC(base, -.78); c.lineWidth = Math.max(1.4, cm.ppm(cm.D(q[0][1])) * .035); c.lineJoin = 'round'; c.stroke();
    }
  }
  if (hit.interior && holes.length) { c.save(); c.beginPath(); for (const q of holes) { c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); } c.clip(); hit.interior(T, cm); c.restore(); }
  if (hit.after) hit.after(T, cm);
  for (const b of (V.beacons || [])) { const a = on[b.kind] || 0; if (a > .02) { const p = cm.P(...T(b.p)); glow(p[0], p[1], b.r * cm.ppm(T(b.p)[2]), b.col, a); } }
  wheels.filter(w => w.vis).forEach(w => w.draw());
  for (const g of glows) glow(g.x, g.y, g.r, g.col, g.a);
  return { T };
}
function quadPathN(c, q) { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }

// ---- модели машин (локально: x вправо, y вверх, z вперёд; центр на земле) ----
const HEAD = col => ({ u: [.05, .24], v: [.5, .86], col, off: '#aab4c0', kind: 'head', r: 2.4 }), HEAD2 = col => ({ u: [.76, .95], v: [.5, .86], col, off: '#aab4c0', kind: 'head', r: 2.4 });
const TAIL = { u: [.04, .22], v: [.52, .9], col: '#ff3a2a', off: '#5a1414', kind: 'tail', r: 1.3, ga: .55 }, TAIL2 = { ...TAIL, u: [.78, .96] };
const HAZ = (u, kind) => ({ u, v: [.18, .38], col: '#ffa81e', off: '#6a3a10', kind, r: 1.6, ga: .9 });
export function hatchback(col = '#c9d3d9') {
  const W = .89, glass = [.09, .93, .14, .86];
  return { foot: [-W, W, -2, 2], solids: [
    frustum(.3, .95, [-W, W, -2, 2], [-W * .98, W * .98, -1.98, 1.98], col, { front: { lamps: [HEAD('#fff6d8'), HEAD2('#fff6d8'), HAZ([.05, .24], 'hazL'), HAZ([.76, .95], 'hazR')] }, back: { lamps: [TAIL, TAIL2, HAZ([.04, .22], 'hazL'), HAZ([.78, .96], 'hazR')] } }),
    frustum(.95, 1.5, [-W * .96, W * .96, -1.2, 1.15], [-W * .8, W * .8, -1.0, .3], col, { front: { glass: [.1, .9, .12, .88] }, back: { glass: [.12, .88, .18, .86] }, left: { glass: [.06, .95, .12, .88], line: [[.5, .1, .9]] }, right: { glass: [.06, .95, .12, .88], line: [[.5, .1, .9]] }, top: { col: shadeC(col, .08) } })],
    wheels: [-1, 1].flatMap(s => [[s, 1.25], [s, -1.25]].map(([sd, z]) => ({ c: [sd * (W - .02), .33, z], r: .33, side: sd }))) };
}
export function sedan(col = '#7a2f2f') {
  const W = .9;
  return { foot: [-W, W, -2.25, 2.25], solids: [
    frustum(.3, .92, [-W, W, -2.25, 2.25], [-W * .98, W * .98, -2.23, 2.23], col, { front: { lamps: [HEAD('#fff6d8'), HEAD2('#fff6d8'), HAZ([.05, .24], 'hazL'), HAZ([.76, .95], 'hazR')] }, back: { lamps: [TAIL, TAIL2, HAZ([.04, .22], 'hazL'), HAZ([.78, .96], 'hazR')] } }),
    frustum(.92, 1.46, [-W * .95, W * .95, -1.3, 1.1], [-W * .78, W * .78, -.85, .35], col, { front: { glass: [.1, .9, .12, .88] }, back: { glass: [.12, .88, .18, .86] }, left: { glass: [.06, .95, .12, .88], line: [[.45, .1, .9]] }, right: { glass: [.06, .95, .12, .88], line: [[.45, .1, .9]] } })],
    wheels: [-1, 1].flatMap(s => [[s, 1.4], [s, -1.4]].map(([sd, z]) => ({ c: [sd * (W - .02), .33, z], r: .33, side: sd }))) };
}
export function suvModel(col = '#101216') {
  const W = .98;
  return { foot: [-W, W, -2.35, 2.35], solids: [
    frustum(.38, 1.12, [-W, W, -2.35, 2.35], [-W * .98, W * .98, -2.33, 2.33], col, { front: { lamps: [HEAD('#fff6d8'), HEAD2('#fff6d8')] }, back: { lamps: [TAIL, TAIL2] } }),
    frustum(1.12, 1.82, [-W * .96, W * .96, -2.1, 1.35], [-W * .85, W * .85, -1.95, .75], col, { front: { glass: [.1, .9, .15, .88] }, back: { glass: [.12, .88, .2, .85] }, left: { glass: [.05, .96, .14, .88], line: [[.35, .1, .9], [.68, .1, .9]] }, right: { glass: [.05, .96, .14, .88], line: [[.35, .1, .9], [.68, .1, .9]] } })],
    wheels: [-1, 1].flatMap(s => [[s, 1.45], [s, -1.45]].map(([sd, z]) => ({ c: [sd * (W - .02), .4, z], r: .4, side: sd }))) };
}
export function pickupModel(col = '#7d2a22') {
  const W = .98;
  return { foot: [-W, W, -2.8, 2.8], solids: [
    frustum(.4, 1.08, [-W, W, -2.8, 2.8], [-W * .99, W * .99, -2.78, 2.78], col, { front: { lamps: [HEAD('#fff6d8'), HEAD2('#fff6d8')] }, back: { lamps: [{ ...TAIL, v: [.55, .9] }, { ...TAIL2, v: [.55, .9] }], paint: null } }),
    frustum(1.08, 1.8, [-W * .95, W * .95, -.5, 1.4], [-W * .82, W * .82, -.3, .6], col, { front: { glass: [.1, .9, .12, .88] }, back: { glass: [.15, .85, .2, .85] }, left: { glass: [.07, .95, .12, .88], line: [[.5, .1, .9]] }, right: { glass: [.07, .95, .12, .88], line: [[.5, .1, .9]] } }),
    box(-W, -W + .1, 1.08, 1.32, -2.8, -.5, shadeC(col, -.1)), box(W - .1, W, 1.08, 1.32, -2.8, -.5, shadeC(col, -.1)), box(-W, W, 1.08, 1.34, -2.8, -2.7, shadeC(col, -.15)), box(-W + .1, W - .1, 1.04, 1.1, -2.7, -.5, '#14161a')],
    wheels: [-1, 1].flatMap(s => [[s, 1.65], [s, -1.6]].map(([sd, z]) => ({ c: [sd * (W - .02), .4, z], r: .4, side: sd }))) };
}
export function vanModel(col = '#eef0f2', doors = 0) {
  const W = 1.0, ang = doors * 1.8;
  const s = { foot: [-W, W, -2.8, 2.8], solids: [
    frustum(.35, 1.2, [-W, W, -2.8, 2.8], [-W * .99, W * .99, -2.78, 2.78], col, { front: { lamps: [HEAD('#fff6d8'), HEAD2('#fff6d8')] }, back: doors < .05 ? { lamps: [TAIL, TAIL2], line: [[.5, .05, 1]] } : { col: '#15171b' } }),
    frustum(1.2, 2.55, [-W * .98, W * .98, -2.8, 2.15], [-W * .94, W * .94, -2.8, 1.5], col, { front: { glass: [.08, .92, .45, .92] }, left: { glass: [.72, .96, .42, .9], line: [[.55, .02, .98]] }, right: { glass: [.72, .96, .42, .9], line: [[.55, .02, .98]] }, back: doors < .05 ? { line: [[.5, .02, 1]], glass: [.1, .9, .5, .85] } : { col: '#15171b' } })],
    wheels: [-1, 1].flatMap(sd => [[sd, 1.7], [sd, -1.7]].map(([sx, z]) => ({ c: [sx * (W - .02), .38, z], r: .38, side: sx }))) };
  if (doors >= .05) for (const sd of [-1, 1]) { const hx = sd * W * .97, hz = -2.8;   // створка на петле у заднего угла, распахнута наружу
    const w = W * .95;
    const pts = [[0, .35], [w, .35], [w, 2.5], [0, 2.5]].map(([u, y]) => [hx - sd * u * Math.cos(ang) , y, hz - u * Math.sin(ang) * 1]);
    const dd = { role: 'door', pts, col, flat: true }; s.solids.push({ col, order: 1, cen: [hx - sd * w / 2 * Math.cos(ang), 1.4, hz - w / 2 * Math.sin(ang)], faces: [dd, { ...dd, pts: [...pts].reverse(), col: '#cfd2d6' }] }); }
  return s;
}
// публичные вид-сбоку/3/4 версии: x,y — земля под центром, s — масштаб (1 => 1 м = 100 px). o: yaw (по умолч. боком вправо), v — скорость (м/с, вращает колёса),
// col, on:{head,tail,..}, light, facing(-1 зеркалит)
function vehicleAt(model, t, x, y, s, o = {}) {
  const c = S.c, cm = localCam(x, y, s), v = o.v || 0, bob = v ? Math.sin(t * 9 + x) * .012 + Math.sin(t * 2.3) * .008 : 0;
  c.save(); if (o.facing === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
  drawVehicle(cm, model, 0, cm.D0, o.yaw ?? Math.PI / 2, { light: o.light, bob, rot: -t * v / .4, on: o.on || { head: o.lights ? 1 : 0, tail: o.lights ? 1 : 0 }, interior: o.interior });
  c.restore();
}
export const pickup = (t, x, y, s = 1, o = {}) => vehicleAt(pickupModel(o.col), t, x, y, s, o);
export const suv = (t, x, y, s = 1, o = {}) => vehicleAt(suvModel(o.col), t, x, y, s, o);
export const van = (t, x, y, s = 1, o = {}) => vehicleAt(vanModel(o.col, o.doors || 0), t, x, y, s, { yaw: Math.PI + .55, ...o });

// ======================= люди =======================
import { drawStick } from '../styles/stick/stickman.js';
import { crowd } from './people.js';
import { scatter } from './depth.js';
const zD = (cm, D) => D / cm.Hc;     // глубина -> z очереди (совместима с g.z() людей)
function personX(t, x, y, R, O, o = {}) {
  const c = S.c, i = o.i || 0; let pose = { outfit: O, mood: o.mood || 'neutral', look: o.look || [0, 0], blink: o.blink || 0, lean: o.lean || 0, ponySw: Math.sin(t * 3 + i) * .2 };
  if (o.walk != null) { const s = Math.sin(o.walk * TAU), s2 = -s, b = Math.abs(Math.cos(o.walk * TAU)) * R * .12;
    pose = { ...pose, legL: [s * .42, Math.max(0, -s) * .55], legR: [s2 * .42, Math.max(0, -s2) * .55], armL: [-s * .4, -.3], armR: [-s2 * .4, -.3] }; y -= b; }
  else { const sw = noise1(t * .7 + i * 3.1, i) * .08; pose.armL = [-.15 + sw, 0]; pose.armR = [.15 - sw, 0]; }
  if (o.phone) pose.armR = [2.5 + Math.sin(t * 1.3 + i) * .04, .4];
  if (o.arms) Object.assign(pose, o.arms);
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.facing === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
  drawStick(c, x, y, R, pose);
  if (o.phone) { const sx = x + R * .57, sy = y - R * 3.6, a1 = pose.armR[0], a2 = a1 + pose.armR[1], hx = sx + Math.sin(a1) * R * .95 + Math.sin(a2) * R * .9, hy = sy + Math.cos(a1) * R * .95 + Math.cos(a2) * R * .9;
    c.fillStyle = '#15171c'; c.strokeStyle = '#000'; c.lineWidth = Math.max(1, R * .05); c.beginPath(); c.roundRect(hx - R * .05, hy - R * .75, R * .5, R * .85, R * .08); c.fill(); c.stroke();
    if (Math.sin(t * 2 + i * 1.7) > .5) { glow(hx + R * .2, hy - R * .4, R * 1.3, '#cfe4ff', .5); c.fillStyle = 'rgba(210,230,255,.95)'; c.fillRect(hx, hy - R * .68, R * .4, R * .7); } }
  if (o.after) o.after(c, x, y, R, i);
  c.restore();
}
// каска на голове (центр головы: y-4.95R)
const helmet = (col = '#e8b923') => (c, x, y, R) => { const hy = y - R * 4.95; c.fillStyle = col; c.strokeStyle = '#1b1b1f'; c.lineWidth = Math.max(1, R * .08);
  c.beginPath(); c.moveTo(x - R * 1.12, hy - R * .1); c.bezierCurveTo(x - R * 1.15, hy - R * 1.35, x + R * 1.15, hy - R * 1.35, x + R * 1.12, hy - R * .1); c.lineTo(x + R * 1.35, hy - R * .05); c.lineTo(x - R * 1.12, hy - R * .02); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x - R * .4, hy - R * .82, R * .3, R * .14, -.4, 0, TAU); c.fill(); c.fillStyle = '#c93a2a'; c.fillRect(x - R * .12, hy - R * 1.12, R * .24, R * .2); };
// плакат на палке над головой (рука поднята справа)
const signAfter = (txt, col, rot = 0) => (c, x, y, R, i) => { const hx = x + R * 1.44, hy = y - R * 5.2, top = y - R * 9.6, bw = R * 4.6, bh = R * 2.2;
  c.strokeStyle = '#7a5a3a'; c.lineWidth = Math.max(1.5, R * .12); c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, y - R * 4.7); c.lineTo(hx, top + bh * .6); c.stroke();
  c.save(); c.translate(hx - R * .5, top); c.rotate(rot + Math.sin(i * 3.1) * .05); c.fillStyle = '#f6f1e2'; c.strokeStyle = '#1b1b1f'; c.lineWidth = Math.max(1, R * .08); c.beginPath(); c.rect(-bw / 2, -bh / 2, bw, bh); c.fill(); c.stroke();
  c.fillStyle = col; c.font = `${Math.round(R * 1.2)}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, R * .05, bw * .92); c.restore(); };
function addPerson(st, cm, t, x, y, i, o = {}) {
  const s = cm.g.s(y), R = (o.R0 || 36) * s; if (R < 1.2) return;
  const O = look(i, o.seed || 1, o.sex || 'f'); if (o.top) { O.top = o.top; O.topSh = shadeC(o.top, -.3); } if (o.noSkirt) delete O.skirt;
  st.add(cm.g.z(y), () => personX(t, x, y, R, O, { i, ...o, look: [(o.facing || 1) * R * .12, 0] }), { kind: 'person', x, y, s });
}
// где стоять герою (экранные x,y) на глубине D, X метров; R — радиус головы
export const standAt = (cm, X, D) => { const p = cm.P(X, 0, D); return { x: p[0], y: p[1], R: 36 * cm.s(D), D }; };

// ======================= 1. выход из пещеры =======================
export function caveExit(t, o = {}) {
  const c = S.c, dw = clamp(o.dawn || 0), cm = mkCam({ h: 520, Hc: 3.4, vx: 1250 }), g = cm.g, mx = (a, b, k = dw) => mixC(a, b, k);
  vgrad(0, 540, [[0, mx('#02040c', '#3a4f7e')], [.55, mx('#071330', '#9a7f9c')], [1, mx('#10264a', '#f6b678')]]);
  stars(t, 0, 0, 1920, 470, { n: 260, a: 1 - dw * .95 });
  if (dw < .8) { glow(1480, 150, 280, '#9ab8e8', .3 * (1 - dw)); c.fillStyle = '#e9efff'; ell(1480, 150, 32, 32); c.fill(); c.fillStyle = 'rgba(120,140,180,.35)'; ell(1470, 142, 8, 7); c.fill(); }
  if (dw > 0) { glow(1560, 540, 800, '#ffb070', .65 * dw); glow(1560, 530, 220, '#fff0c0', .5 * dw); }
  ridge(470, 160, 2, mx('#0f1b36', '#8a6c86'), { freq: .0028, bot: 560 });
  ridge(520, 110, 5, mx('#0a1327', '#65506c'), { freq: .005, bot: 620 });
  // долина с туманом
  vgrad(520, 700, [[0, mx('#0a1224', '#6a5870')], [1, mx('#060b16', '#3a3040')]]);
  smokeStream(t, 1500, 560, { n: 8, dx: 120, dy: -10, size: 120, col: `${Math.round(lerp(120,255,dw))},${Math.round(lerp(140,200,dw))},${Math.round(lerp(180,170,dw))}`, a: .1 + .07 * dw, P: 14, seed: 4 });
  for (let i = 0; i < 26; i++) { const x = 1150 + rnd(i, 3) * 780, y = 540 + rnd(i, 4) * 120; pine(t, x, y, 40 + (y - 540) * .6, mx('#0a1a1a', '#3a4a3a'), mx('#06100f', '#2a3a2c')); }
  // скальная масса
  const base = x => 890 - (x + 30) * .1;
  const wall = () => { c.beginPath(); c.moveTo(-30, -30); c.lineTo(1180, -30); c.lineTo(1120, 190); c.lineTo(1190, 360); c.lineTo(1290, 520); c.lineTo(1420, 640);
    for (let x = 1420; x >= -30; x -= 40) c.lineTo(x, base(x) + noise1(x * .02, 5) * 8); c.closePath(); };
  shade(wall, mx('#2c3447', '#6d5f6e'), { bbox: [-30, -30, 1450, 930], lx: .7, ly: -.5, dark: -.6, light: .35, spec: 0, line: 0, rim: dw * .5, rimC: '#ffc890' });
  c.save(); wall(); c.clip();
  for (let i = 0; i < 46; i++) { const x = rnd(i, 1) * 1400, y = 20 + rnd(i, 2) * 800, w = 80 + rnd(i, 3) * 220, h = 40 + rnd(i, 4) * 120; c.fillStyle = `rgba(${rnd(i, 5) > .5 ? '4,8,18' : '150,170,210'},${.1 + rnd(i, 6) * .12 * (1 - dw * .3)})`;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y - h * .3); c.lineTo(x + w * .7, y + h); c.lineTo(x - w * .1, y + h * .6); c.closePath(); c.fill(); }
  c.strokeStyle = 'rgba(2,4,10,.5)'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { let x = rnd(i, 7) * 1300, y = rnd(i, 8) * 700; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd(i * 9 + k, 9) - .35) * 50; y += 30 + rnd(i * 9 + k, 10) * 40; c.lineTo(x, y); } c.stroke(); }
  c.fillStyle = `rgba(210,225,255,${.22 - dw * .1})`; for (let i = 0; i < 24; i++) { const x = rnd(i, 11) * 1250, y = 30 + rnd(i, 12) * 560; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + rnd(i, 13) * 60, y + 6); c.lineTo(x + 20, y + 16); c.closePath(); c.fill(); }   // снежок на уступах
  c.restore();
  // пещера: чёрный проём неправильной арки
  const cv = { x: 640, y: 815, w: 540, h: 430 }, arch = () => { c.beginPath(); c.moveTo(cv.x - cv.w / 2 - 10, cv.y + 6); c.bezierCurveTo(cv.x - cv.w / 2 - 40, cv.y - cv.h * .5, cv.x - cv.w * .3, cv.y - cv.h * .98, cv.x - 20, cv.y - cv.h);
    c.bezierCurveTo(cv.x + cv.w * .25, cv.y - cv.h * 1.04, cv.x + cv.w / 2 + 30, cv.y - cv.h * .55, cv.x + cv.w / 2 + 14, cv.y + 4); c.closePath(); };
  c.save(); arch(); c.clip(); const ig = c.createRadialGradient(cv.x, cv.y - cv.h * .35, 10, cv.x, cv.y - cv.h * .35, cv.w * .8); ig.addColorStop(0, '#05080f'); ig.addColorStop(.6, '#010204'); ig.addColorStop(1, '#000'); c.fillStyle = ig; c.fillRect(cv.x - 400, cv.y - 600, 800, 700);
  c.fillStyle = 'rgba(30,40,60,.25)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(cv.x - 220 + i * 55, cv.y - cv.h * .92 + rnd(i, 2) * 30); c.lineTo(cv.x - 205 + i * 55, cv.y - cv.h * .92 + 30 + rnd(i, 1) * 70); c.lineTo(cv.x - 190 + i * 55, cv.y - cv.h * .92 + rnd(i, 2) * 30); c.fill(); }
  smokeStream(t, cv.x, cv.y - 10, { n: 7, dx: 80, dy: -20, size: 70, col: '150,175,215', a: .09, P: 6, seed: 8, drift: 40 }); c.restore();
  arch(); c.lineWidth = 9; c.strokeStyle = mx('#1a2030', '#4a3c46'); c.stroke(); c.lineWidth = 3; c.strokeStyle = `rgba(190,210,255,${.28})`; c.translate(-3, -3); c.stroke(); c.translate(3, 3);
  // земля перед стеной и тропа
  const gp = () => { c.beginPath(); c.moveTo(-30, 890); for (let x = -30; x <= 1450; x += 40) c.lineTo(x, base(x) + noise1(x * .02, 5) * 8); c.lineTo(1960, 700); c.lineTo(1960, 1100); c.lineTo(-30, 1100); c.closePath(); };
  c.save(); gp(); const gg = c.createLinearGradient(0, 700, 0, 1080); gg.addColorStop(0, mx('#161c28', '#4a3c40')); gg.addColorStop(1, mx('#0a0e16', '#2a2228')); c.fillStyle = gg; c.fill(); c.clip();
  for (let i = 0; i < 400; i++) { const y = 740 + Math.pow(rnd(i, 3), 1.4) * 340, x = rnd(i, 4) * 1920; c.fillStyle = `rgba(${rnd(i, 5) > .5 ? '200,215,245' : '0,0,0'},${.05 + rnd(i, 6) * .07})`; ell(x, y, 1 + (y - 700) * .012 * (1 + rnd(i, 7)), .6 + (y - 700) * .006); c.fill(); }
  // тропа: от пола пещеры вниз-вправо, ширина растёт
  const pa = [[430, 818], [880, 812]], path = () => { c.beginPath(); c.moveTo(430, 822); c.bezierCurveTo(430, 900, 560, 960, 800, 1100); c.lineTo(1960, 1100); c.lineTo(1960, 1010); c.bezierCurveTo(1500, 960, 1100, 900, 890, 816); c.closePath(); };
  const pg = c.createLinearGradient(0, 810, 0, 1080); pg.addColorStop(0, mx('#2a2d36', '#6e5a50')); pg.addColorStop(1, mx('#4a4a50', '#9a8068')); path(); c.fillStyle = pg; c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; path(); c.stroke();
  for (let i = 0; i < 160; i++) { const y = 830 + Math.pow(rnd(i, 13), 1.3) * 250, x = 520 + rnd(i, 14) * 1200 * ((y - 800) / 280) * .7 + (y - 830) * .3; if (x < 520 + (y - 830) * .2) continue; const s = g.s(y); c.fillStyle = `rgba(${rnd(i, 15) > .5 ? '30,34,44' : '150,150,160'},.6)`; ell(x, y, 3 + s * 9 * rnd(i, 16), 2 + s * 4 * rnd(i, 16)); c.fill(); }
  c.restore();
  // камни и сосны на склоне через stage
  const st = stage(), rock = (x, y, sz, col) => st.add(cm.g.z(y), () => { const w = sz, h = sz * .62; shade(() => { c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * .8, y - h * .7); c.lineTo(x - w * .2, y - h); c.lineTo(x + w * .6, y - h * .85); c.lineTo(x + w, y - h * .1); c.lineTo(x + w * .9, y); c.closePath(); }, col, { bbox: [x - w, y - h, w * 2, h], lx: .6, ly: -.7, light: .3, dark: -.55, spec: 0, line: 2.5 }); contactShadow(x, y, w * 2.4, 0, .4); }, { kind: 'rock', x, y, s: g.s(y), small: 1 });
  for (let i = 0; i < 9; i++) { const y = 960 + rnd(i, 21) * 110; rock(60 + rnd(i, 22) * 340 + (i > 5 ? 1300 : 0), y, 25 + g.s(y) * 50, mx('#272e3e', '#665a64')); }
  rock(1560, 1050, 90, mx('#252c3a', '#625660')); rock(1750, 790, 36, mx('#252c3a', '#625660'));
  for (let i = 0; i < 10; i++) { const y = 700 + rnd(i, 31) * 150, x = 1450 + rnd(i, 32) * 480, h = 90 + (y - 650) * .95; st.add(cm.g.z(y), () => { pine(t, x, y, h, mx('#0c1c1c', '#4a5a42'), mx('#07120f', '#33402c')); }, { kind: 'pine', x, y, s: g.s(y) }); }
  st.flush();
  if (dw > .3) c.fillStyle = `rgba(255,170,110,${.1 * dw})`, c.fillRect(0, 0, 1920, 1080);
  return { g, cm, cave: cv, stand: { x: 760, y: 935, R: 36 * g.s(935) }, standFar: { x: 1000, y: 860, R: 36 * g.s(860) } };
}

// ======================= 2. парковка в горах =======================
export function carpark(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 440, Hc: 1.6, vx: 1000 }), g = cm.g, night = o.night ?? .75, st = stage();
  const L = { amb: .28 + (1 - night) * .3, sun: .35, dir: v3.norm([-.5, .6, -.6]), tint: ['#16204a', .35], glass: ['#2a3c56', '#080e18'], sh: '#05070f' };
  vgrad(0, 450, [[0, '#050813'], [.5, '#17204a'], [.85, '#6a4a6a'], [1, '#d88a6a']]);
  stars(t, 0, 0, 1920, 380, { n: 220, a: .9 }); glow(300, 460, 700, '#ff9a6a', .4);
  ridge(400, 130, 3, '#14193a', { freq: .003, bot: 470 }); ridge(430, 90, 8, '#0c1229', { freq: .005, bot: 480 });
  for (let i = 0; i < 70; i++) { const x = rnd(i, 1) * 1960 - 20, h = 36 + rnd(i, 2) * 40; pine(t, x, 452 + rnd(i, 3) * 8, h, '#080f18', '#050a10'); }
  // гравий
  const gg = c.createLinearGradient(0, 440, 0, 1080); gg.addColorStop(0, '#3a3a44'); gg.addColorStop(.3, '#4b4944'); gg.addColorStop(1, '#2f2b28'); c.fillStyle = gg; c.fillRect(0, 440, 1920, 640);
  for (let i = 0; i < 1500; i++) { const y = 444 + Math.pow(rnd(i, 3), 1.6) * 636, x = rnd(i, 4) * 1920, s = g.s(y); c.fillStyle = `rgba(${rnd(i, 5) > .5 ? '12,12,16' : '160,160,170'},${.08 + rnd(i, 6) * .12})`; ell(x, y, .8 + s * 3.5 * rnd(i, 7), .5 + s * 1.2 * rnd(i, 7)); c.fill(); }
  // колёсные следы и разметка-брёвна
  c.strokeStyle = 'rgba(15,14,16,.35)'; c.lineWidth = 3; for (let k = 0; k < 4; k++) { c.beginPath(); for (let D = 30; D > 3; D -= 1) { const p = cm.P(-6 + k * 1.1 + Math.sin(D * .1) * 1.2, 0, D); D === 30 ? c.moveTo(...p) : c.lineTo(...p); } c.stroke(); }
  // объекты
  const logRail = (X0, X1, D) => st.add(zD(cm, D), () => { const n = Math.round((X1 - X0) / 1.4); for (let i = 0; i < n; i++) { const X = X0 + i * 1.4, p = cm.P(X, 0, D), k = cm.ppm(D); shade(() => { c.beginPath(); c.roundRect(p[0], p[1] - k * .45, k * 1.3, k * .38, k * .12); }, '#4a3a2c', { bbox: [p[0], p[1] - k * .45, k * 1.3, k * .38], lx: 0, ly: -1, light: .25, dark: -.5, spec: 0, line: Math.max(1.5, k * .03) }); }
    for (let i = 0; i <= n; i += 2) { const p = cm.P(X0 + i * 1.4, 0, D), k = cm.ppm(D); c.fillStyle = '#2a2018'; c.fillRect(p[0] - k * .08, p[1] - k * .6, k * .16, k * .6); } }, { kind: 'rail', y: cm.y(D), s: cm.s(D), big: 1 });
  logRail(-34, -4, 34); logRail(8, 34, 34);
  st.add(zD(cm, 22), () => { const p = cm.P(-13, 0, 22), k = cm.ppm(22); c.fillStyle = '#2a2018'; c.fillRect(p[0] - k * .1, p[1] - k * 2.6, k * .2, k * 2.6); c.fillRect(p[0] + k * 1.6, p[1] - k * 2.6, k * .2, k * 2.6);
    c.fillStyle = '#2f4a38'; c.strokeStyle = '#0a0f0c'; c.lineWidth = 2; c.beginPath(); c.rect(p[0] - k * .3, p[1] - k * 2.9, k * 2.4, k * 1.2); c.fill(); c.stroke(); text('TRAILHEAD', p[0] + k * .9, p[1] - k * 2.55, k * .5, '#e8e4c8'); text('PARKING', p[0] + k * .9, p[1] - k * 2.05, k * .38, '#e8e4c8'); }, { kind: 'sign', y: cm.y(22), s: cm.s(22), big: 1 });
  for (const [X, D, sz] of [[-10, 17, 1.2], [14, 15, 1.6], [-3, 28, 1.5], [6, 25, 1]]) st.add(zD(cm, D), () => { const p = cm.P(X, 0, D), k = cm.ppm(D), w = sz * k, h = sz * .75 * k; shade(() => { c.beginPath(); c.moveTo(p[0] - w, p[1]); c.lineTo(p[0] - w * .8, p[1] - h * .7); c.lineTo(p[0] - w * .1, p[1] - h); c.lineTo(p[0] + w * .7, p[1] - h * .8); c.lineTo(p[0] + w, p[1]); c.closePath(); }, '#3a3d4a', { bbox: [p[0] - w, p[1] - h, w * 2, h], lx: -.6, ly: -.7, light: .3, dark: -.55, spec: 0, line: 2.5 }); contactShadow(p[0], p[1], w * 2.4, 0, .4); }, { kind: 'rock', y: cm.y(D), s: cm.s(D), small: 1 });
  // вторая машина (o.heroCar): седан побольше в стороне
  const CAR = { X: -.6, D: 7.4, yaw: -1.99 };
  if (o.heroCar) st.add(zD(cm, 13), () => { const on = { head: 0, tail: 0 }; drawVehicle(cm, sedan('#6a3a30'), 7.5, 13, 2.5, { light: L, on }); }, { kind: 'car2', y: cm.y(13), s: cm.s(13), big: 1 });
  // машина водителя — хэтчбек с открытой дверью
  const V = hatchback('#cfd6dc'); V.solids[1].faces.find(f => f.role === 'left').hole = [.3, .62, .1, .96]; V.solids[0].faces.find(f => f.role === 'left').hole = [.33, .66, .26, .96];
  V.solids[1].faces.find(f => f.role === 'left').glass = null; V.solids[1].faces.find(f => f.role === 'left').line = null;
  const idle = Math.sin(t * 43) * .004 + Math.sin(t * 71) * .003, vib = idle * (.6 + .4 * Math.sin(t * 5)), dome = 1;
  const hooks = { interior: T => interiorDraw(cm, T, t, o), after: T => doorDraw(cm, T, L, t) };
  st.add(zD(cm, CAR.D), () => {
    // свет из салона и фар на земле
    const wp = T0 => cm.P(...T0), f0 = rotY([0, 0, 0], CAR.yaw, CAR.X, CAR.D), dp = cm.P(f0[0] - 1.2, 0, f0[2] - .6);
    lampGlowGround(dp[0] - 60, dp[1] + 40, 520, 150, '#ffcf8a', .45);
    const fwd = [Math.sin(CAR.yaw), Math.cos(CAR.yaw)], hl = [-.55, .55].map(xx => rotY([xx, .6, 2], CAR.yaw, CAR.X, CAR.D));
    c.save(); c.globalCompositeOperation = 'lighter'; for (const h of hl) { const a = cm.P(h[0], h[1], h[2]), far = [h[0] + fwd[0] * 9, h[2] + fwd[1] * 9], l1 = cm.P(far[0] - .5, 0, far[1]), l2 = cm.P(far[0] + 3.5, 0, far[1] + .4), gr = c.createLinearGradient(a[0], a[1], l1[0], l1[1]); gr.addColorStop(0, 'rgba(255,240,200,.55)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(l1[0], l1[1]); c.lineTo(l2[0], l2[1]); c.closePath(); c.fill(); } c.restore();
    // выхлоп (сзади справа)
    const ex = rotY([.5, .3, -2.05], CAR.yaw, CAR.X, CAR.D + vib * 0), ep = cm.P(...ex);
    drawVehicle(cm, V, CAR.X, CAR.D, CAR.yaw, { light: L, bob: vib, rot: 0, on: { head: 1, tail: 0 }, interior: dome, hooks });
    smokeStream(t, ep[0], ep[1], { n: 12, dx: 90, dy: -55, size: 8, col: '190,195,210', a: .34, P: 2.4, seed: 5, drift: 40 });
    const rp = cm.P(...rotY([0, 1.4, 0], CAR.yaw, CAR.X, CAR.D)); glow(rp[0], rp[1], 340, '#ffd08a', .55);   // свет салона
  }, { kind: 'car', y: cm.y(CAR.D), s: cm.s(CAR.D), big: 1 });
  st.flush();
  c.fillStyle = 'rgba(6,10,32,.22)'; c.fillRect(0, 0, 1920, 1080);
  return { g, cm, horizon: 440, stand: { x: 560, y: 930, R: 36 * g.s(930) }, car: CAR };
}
function interiorDraw(cm, T, t, o) {
  const c = S.c, P = (x, y, z) => cm.P(...T([x, y, z])), ppm = cm.ppm(T([0, 0, 0])[2]);
  const bar = (a, b, w, col, hi) => { const p = P(...a), q = P(...b); c.lineCap = 'round'; c.strokeStyle = '#000'; c.lineWidth = w * ppm + 3; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); c.strokeStyle = col; c.lineWidth = w * ppm; c.stroke(); if (hi) { c.strokeStyle = hi; c.lineWidth = w * ppm * .25; c.beginPath(); c.moveTo(p[0] - w * ppm * .2, p[1] - w * ppm * .2); c.lineTo(q[0] - w * ppm * .2, q[1] - w * ppm * .2); c.stroke(); } };
  const blob = (pts, col) => { c.fillStyle = col; c.strokeStyle = '#0a0806'; c.lineWidth = 2; c.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.fill(); c.stroke(); };
  const warm = c.createLinearGradient(0, 0, 0, 1080); c.fillStyle = '#3a2a1c'; const f0 = P(0, 1, 0); c.fillRect(f0[0] - 600, f0[1] - 400, 1200, 800);   // стены салона
  glow(f0[0], f0[1] - 60, 520, '#ffcf90', .5);
  // приборная панель и руль
  blob([[-.85, .62, .55], [.85, .62, .55], [.85, 1.0, .9], [-.85, 1.0, .9]], '#1c1a1c'); blob([[-.85, .62, .55], [-.2, .62, .55], [-.2, .9, .6], [-.85, .9, .62]], '#2a2622');
  c.strokeStyle = '#0c0c0e'; c.lineWidth = .06 * ppm; c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, q = P(-.45 + Math.cos(a) * .19 * .45, 1.0 + Math.cos(a) * .19, .55 + Math.sin(a) * .19 * .9); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke();
  // сиденье
  blob([[-.82, .5, -.8], [-.1, .5, -.8], [-.1, .56, -.02], [-.82, .56, -.02]], '#4a403a'); blob([[-.82, .5, -.86], [-.1, .5, -.86], [-.1, 1.3, -.78], [-.82, 1.3, -.78]], '#5a4e46');
  if (o.clothes) {
    // джинсы: бёдра и голени к педалям, ботинки на педалях
    bar([-.55, .68, -.55], [-.5, .76, .1], .2, '#2f4a7e', '#4a6aa0'); bar([-.3, .68, -.55], [-.3, .74, .1], .2, '#2a4272', '#456196');
    bar([-.5, .76, .1], [-.5, .5, .5], .17, '#2f4a7e', '#4a6aa0'); bar([-.3, .74, .1], [-.3, .5, .55], .17, '#2a4272', '#456196');
    // рубашка и куртка осели на сиденье, рукава на руле
    bar([-.5, .8, -.62], [-.5, 1.12, -.72], .38, '#e6dfcf', '#fff6e0'); bar([-.5, .82, -.62], [-.5, 1.15, -.74], .46, '#6a4a30', '#8a6644');
    bar([-.78, 1.12, -.72], [-.72, .95, .1], .13, '#6a4a30', '#8a6644'); bar([-.22, 1.12, -.72], [-.3, .98, .2], .13, '#6a4a30', '#8a6644');
    const fx = c.fillStyle; blob([[-.7, 1.28, -.76], [-.3, 1.28, -.76], [-.34, 1.36, -.78], [-.66, 1.36, -.78]], '#e6dfcf');
    for (const sx of [-.5, -.3]) { bar([sx, .43, .5], [sx, .43, .76], .2, '#2a1c14', '#4a3224'); bar([sx, .45, .52], [sx, .72, .5], .16, '#2a1c14', '#4a3224'); bar([sx, .36, .5], [sx, .36, .78], .05, '#0c0806'); }
  } else { bar([-.5, .3, .6], [-.5, .5, .65], .04, '#222'); }
  // педали
  c.fillStyle = '#111'; for (const sx of [-.5, -.3]) { const a = P(sx - .06, .34, .7), b = P(sx + .06, .42, .72); c.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); }
}
function doorDraw(cm, T, L, t) {
  const c = S.c, th = 1.12, hz = .55, hx = -.9, col = '#cfd6dc', cam = [cm.camX, cm.Hc, 0];
  const pts = [[0, .42], [1.12, .42], [1.12, 1.0], [.95, 1.44], [.14, 1.44], [0, 1.0]].map(([u, y]) => T([hx - u * Math.sin(th), y, hz - u * Math.cos(th)]));
  const w = pts, n = v3.norm(v3.cross(v3.sub(w[1], w[0]), v3.sub(w[3], w[0]))), cf = w[2];
  const outer = T([hx - Math.cos(th), 1, hz + Math.sin(th)]), outerN = v3.sub(outer, T([hx, 1, hz])), vis = v3.dot(outerN, v3.sub(cam, cf)) > 0;   // видна ли внешняя сторона
  const q = pts.map(p => cm.P(...p)), k = vis ? .6 : .32;
  quadPathN(c, q); c.fillStyle = vis ? litC(col, k, L) : '#3a3532'; c.fill(); c.strokeStyle = '#1a1c20'; c.lineWidth = 3; c.stroke();
  const wi = [[.08, .98], [1.0, .98], [.86, 1.38], [.2, 1.38]].map(([u, y]) => cm.P(...T([hx - u * Math.sin(th), y, hz - u * Math.cos(th)])));
  quadPathN(c, wi); c.fillStyle = vis ? '#16222f' : 'rgba(255,215,160,.55)'; c.fill(); c.strokeStyle = '#111'; c.lineWidth = 2; c.stroke();
  if (!vis) { const a = cm.P(...T([hx - .3 * Math.sin(th), .78, hz - .3 * Math.cos(th)])), b = cm.P(...T([hx - .8 * Math.sin(th), .78, hz - .8 * Math.cos(th)])); c.strokeStyle = '#1a1816'; c.lineWidth = 6; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
  else { const a = cm.P(...T([hx - .8 * Math.sin(th), .82, hz - .8 * Math.cos(th)])), b = cm.P(...T([hx - .98 * Math.sin(th), .82, hz - .98 * Math.cos(th)])); c.strokeStyle = '#3a3d44'; c.lineWidth = 5; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
}

// ======================= общие куски дороги =======================
const hazeC = (col, D, far = 260, hz = '#c4ccd4', max = .75) => mixC(col, hz, clamp(D / far) * max);
function quadW(cm, a, b, D0, D1, Y = 0, Y1 = Y) { return [cm.P(a, Y, D0), cm.P(b, Y1, D0), cm.P(b, Y1, D1), cm.P(a, Y, D1)]; }   // полоса земли между lat a..b на глубинах D0..D1
function groundBand(cm, a, b, D0, D1, col, Y = 0, Y1 = Y, ya = Y) { const c = S.c, q = [cm.P(a, ya, D0), cm.P(b, Y1, D0), cm.P(b, Y1, D1), cm.P(a, ya, D1)]; quadPathN(c, q); c.fillStyle = col; c.fill(); }
// плоскость (дорога) с постоянным цветом: рисуем от дальнего к ближнему кусками, цвет туманом по глубине
function roadStrips(cm, a, b, Dn, Df, colFn, Y = 0, Y1 = Y, ya = Y, n = 40) {
  const c = S.c; let d0 = Df;
  for (let i = 1; i <= n; i++) { const d1 = Dn + (Df - Dn) * Math.pow(1 - i / n, 2.2); const q = [cm.P(a, ya, d1), cm.P(b, Y1, d1), cm.P(b, Y1, d0), cm.P(a, ya, d0)];
    quadPathN(c, q); c.fillStyle = colFn((d0 + d1) / 2); c.fill(); d0 = d1; }
}
// ======================= 3. шоссе =======================
const HWY = [   // [тип, lat, dist, yaw, цвет, опции]
  ['hatch', 1.8, 14, .04, '#c8ccd2'], ['sedan', -2.0, 22, 3.17, '#6a2a2a', { haz: 1 }], ['suv', 1.9, 31, -.06, '#2a3f5a', { haz: 1 }], ['sedan', 5.9, 40, 2.5, '#d8d2b8', { ditch: 1, haz: 1 }],
  ['hatch', -2.1, 52, 3.0, '#9a3a2a'], ['pickup', 1.6, 62, .1, '#4a5a44', { haz: 1 }], ['semi', 0, 84, Math.PI / 2 + .14, '#e8eaee', { haz: 1 }],
  ['sedan', -7.6, 100, -.9, '#3a4a6a', { tree: 1 }], ['suv', 2.0, 118, .02, '#8a8a90'], ['hatch', -6.4, 128, 2.2, '#caa63a', { ditch: 1 }], ['sedan', 1.8, 150, .03, '#b0b4ba', { haz: 1 }],
  ['pickup', -1.9, 165, 3.12, '#7a2a22'], ['sedan', 2.0, 190, .0, '#2a2a30'], ['suv', -2.0, 205, 3.16, '#ddd'], ['hatch', 1.8, 235, .02, '#6a8a6a', { haz: 1 }], ['sedan', -2.1, 255, 3.1, '#8a5a2a']];
function semiModel(col) {
  const W = 1.25, tc = '#c4281f';
  return { foot: [-W, W, -8.5, 6], solids: [
    box(-1.25, 1.25, 1.1, 4.0, -8.5, 3.4, col, { left: { line: [[.08, .02, .98], [.25, .02, .98], [.42, .02, .98], [.58, .02, .98], [.75, .02, .98], [.92, .02, .98]] }, right: { line: [[.08, .02, .98], [.25, .02, .98], [.42, .02, .98], [.58, .02, .98], [.75, .02, .98], [.92, .02, .98]] }, back: { lamps: [{ u: [.05, .15], v: [.1, .2], col: '#ff3a2a', off: '#5a1414', kind: 'tail', r: 1 }, { u: [.85, .95], v: [.1, .2], col: '#ff3a2a', off: '#5a1414', kind: 'tail', r: 1 }, { u: [.05, .15], v: [.28, .38], col: '#ffa81e', off: '#6a3a10', kind: 'hazL', r: 1.2 }, { u: [.85, .95], v: [.28, .38], col: '#ffa81e', off: '#6a3a10', kind: 'hazR', r: 1.2 }] } }),
    box(-.9, .9, .4, 1.1, -8, 3.2, '#222428'),
    box(-1.1, 1.1, .7, 1.6, 3.6, 6, tc, { front: { lamps: [HEAD('#fff6d8'), HEAD2('#fff6d8'), HAZ([.05, .24], 'hazL'), HAZ([.76, .95], 'hazR')], line: [[.5, .1, .9]] } }),
    frustum(1.6, 3.5, [-1.1, 1.1, 3.6, 5.6], [-1.05, 1.05, 3.6, 4.7], tc, { front: { glass: [.08, .92, .55, .92] }, left: { glass: [.5, .95, .5, .9] }, right: { glass: [.5, .95, .5, .9] } })],
    wheels: [[-1, 5], [1, 5], [-1, -6], [1, -6], [-1, -7.3], [1, -7.3], [-1, 3.3], [1, 3.3]].map(([sd, z]) => ({ c: [sd * (W - .15), .5, z], r: .5, side: sd })),
    beacons: [{ p: [0, 3.55, 4.5], kind: 'hazL', col: '#ffa81e', r: 1.4 }] };
}
const MODELS = { hatch: hatchback, sedan, suv: suvModel, pickup: pickupModel, semi: semiModel, van: vanModel };
function haz(t, i) { const ph = Math.sin(t * 6.6 + i * 2.1); return ph > 0 ? 1 : 0; }
export function highway(t, o = {}) {
  const c = S.c, dr = clamp(o.drive || 0), trav = dr * 130, cm = mkCam({ h: 470, vx: 980, Hc: 1.65, x: 1.8 }), g = cm.g, st = stage();
  const L = { amb: .42, sun: .72, dir: v3.norm([-.4, .7, -.5]), tint: null, glass: ['#6a8098', '#1a2430'], sh: '#1a2230' };
  const HZ = '#c8cfd6';
  vgrad(0, 480, [[0, '#7d8fa3'], [.6, '#b4c0cb'], [1, HZ]]);
  c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 7; i++) { const x = ((rnd(i, 1) * 2300 + t * 4 * (1 + rnd(i, 2))) % 2300) - 200, y = 60 + rnd(i, 3) * 240; ell(x, y, 160 + rnd(i, 4) * 200, 28 + rnd(i, 5) * 20); c.fill(); }
  ridge(455, 70, 4, '#8a9aa5', { freq: .0035, bot: 480 }); ridge(468, 40, 9, '#6f8187', { freq: .006, bot: 480 });
  // земля: трава, затем профиль обочина-кювет, дорога
  const grassC = D => hazeC('#53703a', D, 320, HZ, .85);
  c.fillStyle = grassC(400); c.fillRect(0, 470, 1920, 610);
  const Dn = cm.D(1100), Df = 700;
  for (const sd of [-1, 1]) {
    const prof = [[3.7, 0], [5, 0], [5.9, -.9], [7.5, -.9], [9.2, 0], [60, 0]];
    for (let i = 0; i < prof.length - 1; i++) { const [a, ya] = prof[i], [b, yb] = prof[i + 1], slope = ya !== yb;
      roadStrips(cm, sd * a, sd * b, Dn, Df, D => hazeC(i === 0 ? '#8a8272' : slope ? (sd * (yb - ya) * sd > 0 ? '#4a6234' : '#3a5028') : '#587a3c', D, 300, HZ, .85), ya, yb, ya, 30); }
  }
  roadStrips(cm, -3.7, 3.7, Dn, Df, D => hazeC('#4d5157', D, 300, HZ, .8), 0, 0, 0, 40);
  // разметка
  const lm = (a, b, d0, d1, col) => { const q = quadW(cm, a, b, Math.max(Dn, d0), d1); if (q[0][1] > 1100 && q[3][1] > 1100) return; quadPathN(c, q); c.fillStyle = col; c.fill(); };
  for (const sd of [-3.55, 3.4]) { let d0 = Dn; roadStrips(cm, sd, sd + .15, Dn, Df, D => hazeC('#e8e6dc', D, 300, HZ, .8), 0, 0, 0, 16); }
  for (let k = -1; k < 60; k++) { const d0 = k * 9 - (trav % 9) + 0, d1 = d0 + 3.5; if (d1 < Dn || d0 > Df) continue; lm(-.08, .08, d0, d1, hazeC('#f0d060', (d0 + d1) / 2, 300, HZ, .8)); }
  // трещины/пятна масла на асфальте
  c.fillStyle = 'rgba(10,12,16,.35)'; for (let i = 0; i < 6; i++) { const D = 8 + i * 9 - (trav % 54 + 54) % 54 + (i > 2 ? 54 : 0); if (D < Dn || D > 200) continue; const p = cm.P(-2 + rnd(i, 3) * 3, 0, D), k = cm.ppm(D); ell(p[0], p[1], k * 1.2, k * .18); c.fill(); }
  // объекты: деревья, столбы ЛЭП, машины
  const add = (D, fn, info) => { if (D < 2.2 || D > 420) return; st.add(zD(cm, D), fn, { y: cm.y(D), s: cm.s(D), ...info }); };
  for (let i = 0; i < 50; i++) for (const sd of [-1, 1]) { const D = i * 11 + (rnd(i * 2 + (sd > 0), 5) * 8) - trav, X = sd * (11 + rnd(i * 3 + (sd > 0), 6) * 14); if (X > 0 && i % 3 === 0) continue; add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D), h = 9 * k * (.8 + rnd(i, 8) * .5); oak(t, p[0], p[1], h, hazeC(rnd(i, 9) > .5 ? '#3f6a2a' : '#4c7a30', D, 300, HZ, .8), hazeC('#2f5420', D, 300, HZ, .8), hazeC('#3a2c20', D, 300, HZ, .6)); }, { kind: 'tree', small: 1 }); }
  for (let i = 0; i < 12; i++) { const D = i * 38 + 12 - trav; add(D, () => { const p = cm.P(7.2, 0, D), k = cm.ppm(D), h = 9 * k, col = hazeC('#3a2c20', D, 300, HZ, .5); c.fillStyle = col; c.fillRect(p[0] - k * .12, p[1] - h, k * .24, h); c.fillRect(p[0] - k * 1.1, p[1] - h + k * .3, k * 2.2, k * .14); c.fillRect(p[0] - k * .8, p[1] - h + k * 1.1, k * 1.6, k * .12);
    const nx = cm.P(7.2, 0, D + 38), nk = cm.ppm(D + 38); c.strokeStyle = hazeC('#15181c', D, 300, HZ, .4); c.lineWidth = Math.max(1, k * .03); for (const dx of [-1, 0, 1]) { const a = [p[0] + dx * k * .9, p[1] - h + k * .35], b = [nx[0] + dx * nk * .9, nx[1] - 9 * nk + nk * .35]; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (a[0] - b[0]) * 0 + k * .6, ...b); c.stroke(); } }, { kind: 'pole', big: 1 }); }
  HWY.forEach(([kind, lat, dist, yaw, col, op = {}], i) => {
    const D = dist - trav; if (D < 2.4 || D > 400) return; const Y0 = op.ditch ? -.85 : 0, V = MODELS[kind](col), on = { hazL: op.haz ? haz(t, i) : 0, hazR: op.haz ? haz(t, i) : 0, tail: 0 };
    if (op.tree) add(D - .6, () => { const p = cm.P(lat - 1.8, 0, D + 1.5), k = cm.ppm(D + 1.5), h = 12 * k; oak(t, p[0], p[1], h, '#44712c', '#2f5420'); }, { kind: 'tree', small: 1 });
    add(D, () => { drawVehicle(cm, V, lat, D, yaw, { light: { ...L, tint: [HZ, clamp(D / 300) * .6] }, bob: Y0, on, rot: 0 }); }, { kind: kind === 'semi' ? 'semi' : 'car', big: 1 });
  });
  // птицы на проводах/в небе
  st.flush();
  return { g, cm, horizon: 470, vx: 980, road: { x0: -3.7, x1: 3.7 } };
}
