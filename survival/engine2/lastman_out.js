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
  const c = S.c, L = o.light || LIGHT, T = p => rotY(p, yaw, X, D, o.bob || 0), cam = [cm.camX, cm.Hc, 0], on = o.on || {}, glows = [];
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
  if (hit.after) hit.after(T, cm);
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
  if (doors >= .05) for (const sd of [-1, 1]) { const hx = sd * W * .97, hz = -2.8, lx = Math.cos(ang), lz = -Math.sin(ang);   // створка на петле у заднего угла, распахнута наружу
    const p = (u, y) => [hx - sd * u * lx * -1 * 0 + sd * (-u * (-1)) * 0, y, hz]; const w = W * .95;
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
