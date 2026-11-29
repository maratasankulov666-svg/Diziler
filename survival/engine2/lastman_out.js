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
  for (let i = 0; i < n; i++) { const ph = (((t / P + rnd(i, seed)) % 1) + 1) % 1, px = x + dx * ph + drift * ph * ph + noise1(t * .8 + i * 3, seed) * size * ph * 1.2, py = y + dy * ph, r = size * (.5 + ph * 2.2), al = a * Math.sin(Math.PI * Math.min(1, ph * 1.15)) * (1 - ph * .5);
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
const rotY = (p, yaw, X, D, Y0 = 0, roll = 0) => { if (roll) { const cr = Math.cos(roll), sr = Math.sin(roll); p = [p[0] * cr - p[1] * sr, p[0] * sr + p[1] * cr, p[2]]; } const cs = Math.cos(yaw), sn = Math.sin(yaw); return [p[0] * cs + p[2] * sn + X, p[1] + Y0, -p[0] * sn + p[2] * cs + D]; };

// рисует набор тел V.solids (+колёса V.wheels) в мире. o: light, yaw, X, D, bob, rot, on:{head,tail,hazL,hazR,brake}, interior, before(), after() (хуки для интерьера/двери)
export function drawVehicle(cm, V, X, D, yaw, o = {}) {
  const c = S.c, L = o.light || LIGHT, T = p => rotY(p, yaw, X, D, o.bob || 0, o.roll || 0), cam = [cm.camX, cm.Hc, 0], on = o.on || {}, glows = [], holes = [];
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
const HEAD = col => ({ u: [.05, .24], v: [.5, .86], col, off: '#aab4c0', kind: 'head', r: 1.0, ga: .55 }), HEAD2 = col => ({ u: [.76, .95], v: [.5, .86], col, off: '#aab4c0', kind: 'head', r: 1.0, ga: .55 });
const TAIL = { u: [.04, .22], v: [.52, .9], col: '#ff3a2a', off: '#5a1414', kind: 'tail', r: 1.3, ga: .55 }, TAIL2 = { ...TAIL, u: [.78, .96] };
const HAZ = (u, kind) => ({ u, v: [.18, .38], col: '#ffa81e', off: '#6a3a10', kind, r: 1.6, ga: .9 });
export function hatchback(col = '#c9d3d9') {
  const W = .89, glass = [.09, .93, .14, .86];
  return { foot: [-W, W, -2, 2], solids: [
    frustum(.3, .95, [-W, W, -2, 2], [-W * .98, W * .98, -1.95, 1.72], col, { front: { lamps: [HEAD('#fff6d8'), HEAD2('#fff6d8'), HAZ([.05, .24], 'hazL'), HAZ([.76, .95], 'hazR')] }, back: { lamps: [TAIL, TAIL2, HAZ([.04, .22], 'hazL'), HAZ([.78, .96], 'hazR')] } }),
    frustum(.95, 1.55, [-W * .96, W * .96, -1.4, 1.0], [-W * .8, W * .8, -1.25, .15], col, { front: { glass: [.1, .9, .12, .88] }, back: { glass: [.12, .88, .18, .86] }, left: { glass: [.06, .95, .12, .88], line: [[.5, .1, .9]] }, right: { glass: [.06, .95, .12, .88], line: [[.5, .1, .9]] }, top: { col: shadeC(col, .08) } })],
    wheels: [-1, 1].flatMap(s => [[s, 1.25], [s, -1.25]].map(([sd, z]) => ({ c: [sd * (W - .02), .33, z], r: .33, side: sd }))) };
}
export function sedan(col = '#7a2f2f') {
  const W = .9;
  return { foot: [-W, W, -2.25, 2.25], solids: [
    frustum(.3, .92, [-W, W, -2.25, 2.25], [-W * .98, W * .98, -2.2, 1.95], col, { front: { lamps: [HEAD('#fff6d8'), HEAD2('#fff6d8'), HAZ([.05, .24], 'hazL'), HAZ([.76, .95], 'hazR')] }, back: { lamps: [TAIL, TAIL2, HAZ([.04, .22], 'hazL'), HAZ([.78, .96], 'hazR')] } }),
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
  if (o.after) o.after(c, x, y, R, i, o.facing);
  c.restore();
}
// каска на голове (центр головы: y-4.95R)
const helmet = (col = '#e8b923') => (c, x, y, R) => { const hy = y - R * 4.95; c.fillStyle = col; c.strokeStyle = '#1b1b1f'; c.lineWidth = Math.max(1, R * .08);
  c.beginPath(); c.moveTo(x - R * 1.12, hy - R * .1); c.bezierCurveTo(x - R * 1.15, hy - R * 1.35, x + R * 1.15, hy - R * 1.35, x + R * 1.12, hy - R * .1); c.lineTo(x + R * 1.35, hy - R * .05); c.lineTo(x - R * 1.12, hy - R * .02); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x - R * .4, hy - R * .82, R * .3, R * .14, -.4, 0, TAU); c.fill(); c.fillStyle = '#c93a2a'; c.fillRect(x - R * .12, hy - R * 1.12, R * .24, R * .2); };
// плакат на палке над головой (рука поднята справа)
const signAfter = (txt, col, rot = 0) => (c, x, y, R, i, flip) => { c.save(); if (flip === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); } const dr = flip === -1 ? -1 : 1, hx = x + dr * R * 1.44, top = y - R * 9.6, bw = R * 4.6, bh = R * 2.2;
  c.strokeStyle = '#7a5a3a'; c.lineWidth = Math.max(1.5, R * .12); c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, y - R * 4.7); c.lineTo(hx, top + bh * .6); c.stroke();
  c.save(); c.translate(hx - dr * R * .5, top); c.rotate(rot + Math.sin(i * 3.1) * .05); c.fillStyle = '#f6f1e2'; c.strokeStyle = '#1b1b1f'; c.lineWidth = Math.max(1, R * .08); c.beginPath(); c.rect(-bw / 2, -bh / 2, bw, bh); c.fill(); c.stroke();
  c.fillStyle = col; c.font = `${Math.round(R * 1.2)}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, R * .05, bw * .92); c.restore(); c.restore(); };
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
  const CAR = { X: -.3, D: 6.1, yaw: -1.68 };
  if (o.heroCar) st.add(zD(cm, 14), () => { const on = { head: 0, tail: 0 }; drawVehicle(cm, sedan('#8a4a38'), 8.5, 14, 2.5, { light: L, on }); }, { kind: 'car2', y: cm.y(13), s: cm.s(13), big: 1 });
  // машина водителя — хэтчбек с открытой дверью
  const V = hatchback('#7fa6bd'); V.solids[1].faces.find(f => f.role === 'left').hole = [.34, .8, .08, .96]; V.solids[0].faces.find(f => f.role === 'left').hole = [.33, .6, .26, .96];
  V.solids[1].faces.find(f => f.role === 'left').glass = null; V.solids[1].faces.find(f => f.role === 'left').line = null;
  V.solids[1].faces.find(f => f.role === 'left').paint = q => { const c2 = S.c; c2.fillStyle = '#16222f'; for (const r of [[.03, .3, .14, .86], [.83, .97, .14, .86]]) { quadPathN(c2, insetQ(q, r)); c2.fill(); } };
  V.solids[0].faces.find(f => f.role === 'left').line = [[.62, .02, .98]];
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
    smokeStream(t, ep[0], ep[1], { n: 12, dx: 90, dy: -55, size: 8, col: '190,195,210', a: .55, P: 2.4, seed: 5, drift: 40 });
    const rp = cm.P(...rotY([0, 1.4, 0], CAR.yaw, CAR.X, CAR.D)); glow(rp[0], rp[1], 340, '#ffd08a', .55);   // свет салона
  }, { kind: 'car', y: cm.y(CAR.D), s: cm.s(CAR.D), big: 1 });
  st.flush();
  c.fillStyle = 'rgba(6,10,32,.22)'; c.fillRect(0, 0, 1920, 1080);
  return { g, cm, horizon: 440, stand: standAt(cm, 3.4, 6.6), car: CAR };
}
function interiorDraw(cm, T, t, o) {
  const c = S.c, P = (x, y, z) => cm.P(...T([x, y, z])), ppm = cm.ppm(T([0, 0, 0])[2]);
  const bar = (a, b, w, col, hi) => { const p = P(...a), q = P(...b); c.lineCap = 'round'; c.strokeStyle = '#000'; c.lineWidth = w * ppm + 3; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); c.strokeStyle = col; c.lineWidth = w * ppm; c.stroke(); if (hi) { c.strokeStyle = hi; c.lineWidth = w * ppm * .25; c.beginPath(); c.moveTo(p[0] - w * ppm * .2, p[1] - w * ppm * .2); c.lineTo(q[0] - w * ppm * .2, q[1] - w * ppm * .2); c.stroke(); } };
  const blob = (pts, col) => { c.fillStyle = col; c.strokeStyle = '#0a0806'; c.lineWidth = 2; c.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.fill(); c.stroke(); };
  const warm = c.createLinearGradient(0, 0, 0, 1080); c.fillStyle = '#6a5038'; const f0 = P(0, 1, 0); c.fillRect(f0[0] - 600, f0[1] - 400, 1200, 800);   // стены салона
  glow(f0[0], f0[1] - 60, 520, '#ffe0a0', .55);
  // приборная панель и руль
  blob([[-.85, .62, .42], [.85, .62, .42], [.85, 1.0, .75], [-.85, 1.0, .75]], '#1c1a1c'); blob([[-.85, .62, .4], [-.2, .62, .4], [-.2, .9, .48], [-.85, .9, .5]], '#2a2622');
  c.strokeStyle = '#0c0c0e'; c.lineWidth = .06 * ppm; c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, q = P(-.5 + Math.cos(a) * .19 * .45, 1.0 + Math.cos(a) * .19, .3 + Math.sin(a) * .19 * .9); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke();
  // сиденье
  blob([[-.82, .5, -.82], [-.1, .5, -.82], [-.1, .56, -.02], [-.82, .56, -.02]], '#4a403a'); blob([[-.82, .5, -.88], [-.1, .5, -.88], [-.1, 1.3, -.8], [-.82, 1.3, -.8]], '#5a4e46');
  if (o.clothes) {
    bar([-.6, .7, -.5], [-.55, .8, -.1], .22, '#2f4a7e', '#4a6aa0'); bar([-.32, .7, -.5], [-.32, .78, -.1], .22, '#2a4272', '#456196');
    bar([-.55, .8, -.1], [-.55, .56, .22], .19, '#2f4a7e', '#4a6aa0'); bar([-.32, .78, -.1], [-.32, .56, .26], .19, '#2a4272', '#456196');
    bar([-.55, .84, -.62], [-.55, 1.12, -.72], .4, '#e6dfcf', '#fff6e0'); bar([-.55, .86, -.62], [-.55, 1.15, -.74], .48, '#6a4a30', '#8a6644');
    bar([-.82, 1.12, -.72], [-.76, .95, -.05], .14, '#6a4a30', '#8a6644'); bar([-.28, 1.12, -.72], [-.34, .98, .05], .14, '#6a4a30', '#8a6644');
    blob([[-.74, 1.28, -.76], [-.36, 1.28, -.76], [-.4, 1.37, -.78], [-.7, 1.37, -.78]], '#e6dfcf');
    for (const sx of [-.55, -.32]) { bar([sx, .4, .16], [sx, .4, .42], .2, '#2a1c14', '#5a4030'); bar([sx, .44, .2], [sx, .74, .2], .17, '#2a1c14', '#5a4030'); bar([sx, .31, .12], [sx, .31, .46], .06, '#0c0806'); }
  } else { bar([-.5, .3, .3], [-.5, .5, .35], .04, '#222'); }
  // педали
  c.fillStyle = '#111'; for (const sx of [-.5, -.3]) { const a = P(sx - .06, .3, .46), b = P(sx + .06, .4, .48); c.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); }
}
function doorDraw(cm, T, L, t) {
  const c = S.c, th = 1.62, hz = .4, hx = -.9, col = '#cfd6dc', cam = [cm.camX, cm.Hc, 0];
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
    quadPathN(c, q); c.fillStyle = colFn((d0 + d1) / 2); c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = 1.2; c.stroke(); d0 = d1; }
}
// ======================= 3. шоссе =======================
const HWY = [   // [тип, lat, dist, yaw, цвет, опции]
  ['sedan', -2.1, 9.5, 3.2, '#2f5a4a', { haz: 1 }], ['hatch', 1.8, 14, .04, '#c8ccd2'], ['suv', 1.5, 19.5, -.1, '#8a2a24'], ['sedan', -2.0, 22, 3.17, '#6a2a2a', { haz: 1 }], ['suv', 1.9, 31, -.06, '#2a3f5a', { haz: 1 }], ['sedan', 5.9, 40, 2.5, '#d8d2b8', { ditch: 1, haz: 1 }],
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
    c.fillStyle = hazeC('#53703a', 400, 320, HZ, .62); c.fillRect(0, 470, 1920, 610);
  const Dn = cm.D(1100), Df = 700;
  for (const sd of [-1, 1]) {
    const prof = [[3.7, 0], [5, 0], [5.9, -.9], [7.5, -.9], [9.2, 0], [60, 0]];
    for (let i = 0; i < prof.length - 1; i++) { const [a, ya] = prof[i], [b, yb] = prof[i + 1], slope = ya !== yb;
      roadStrips(cm, sd * a, sd * b, Dn, Df, D => hazeC(i === 0 ? '#8a8272' : slope ? (sd * (yb - ya) * sd > 0 ? '#4a6234' : '#3a5028') : '#587a3c', D, 300, HZ, .62), ya, yb, ya, 30); }
  }
  roadStrips(cm, -3.7, 3.7, Dn, Df, D => hazeC('#4d5157', D, 300, HZ, .62), 0, 0, 0, 40);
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
    add(D, () => { drawVehicle(cm, V, lat, D, yaw, { light: { ...L, tint: [HZ, clamp(D / 300) * .6] }, bob: Y0, on, rot: 0, roll: op.ditch ? (lat > 0 ? .2 : -.2) : 0 }); }, { kind: kind === 'semi' ? 'semi' : 'car', big: 1 });
  });
  // птицы на проводах/в небе
  st.flush();
  return { g, cm, horizon: 470, vx: 980, road: { x0: -3.7, x1: 3.7 } };
}

// текст на плоскости: TL,TR,BL — экранные углы (верх-лево, верх-право, низ-лево) прямоугольника
function quadText(TL, TR, BL, str, { col = '#fff', bg = null, Wu = 240, Hu = 60, font = 'Anton', fs = .72, stroke = null, align = 'center' } = {}) {
  const c = S.c; c.save(); c.transform((TR[0] - TL[0]) / Wu, (TR[1] - TL[1]) / Wu, (BL[0] - TL[0]) / Hu, (BL[1] - TL[1]) / Hu, TL[0], TL[1]);
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, Wu, Hu); }
  if (str) { c.font = `${Hu * fs}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; if (stroke) { c.lineWidth = Hu * .08; c.strokeStyle = stroke; c.lineJoin = 'round'; c.strokeText(str, align === 'center' ? Wu / 2 : 8, Hu * .52, Wu * .96); } c.fillStyle = col; c.fillText(str, align === 'center' ? Wu / 2 : 8, Hu * .52, Wu * .96); }
  c.restore();
}
// ======================= 4. место крушения =======================
function fuselage(c, x, y, ppm, { part = 'nose', rot = 0, soot = .5, t = 0, seed = 1 } = {}) {
  const Lm = part === 'nose' ? 26 : 15;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(ppm, ppm);
  const top = -4.1, bot = -.35, rad = 1.9;
  // насыпь земли у брюха
  c.fillStyle = '#5a4a32'; c.beginPath(); c.ellipse(Lm * .5, -.1, Lm * .62, .5, 0, 0, TAU); c.fill();
  const jag = (xx, sgn) => { const pts = []; for (let i = 0; i <= 10; i++) pts.push([xx + (rnd(i, seed) - .35) * 1.1 * sgn - (i % 2) * .4 * sgn, top + i * (bot - top) / 10]); return pts; };
  const body = () => { c.beginPath();
    if (part === 'nose') { c.moveTo(0, -1.8); c.bezierCurveTo(-.1, -3.0, 1.8, -3.95, 4.2, top); c.lineTo(Lm, top); const j = jag(Lm, 1); j.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(4.5, bot); c.bezierCurveTo(1.6, bot, 0, -.9, 0, -1.8); }
    else { const j = jag(0, -1); c.moveTo(j[0][0], j[0][1]); c.lineTo(Lm * .45, top); c.bezierCurveTo(Lm * .8, top + .1, Lm * .95, -5.4, Lm, -5.8); c.lineTo(Lm, -4.6); c.lineTo(Lm * .98, bot); for (let i = 10; i >= 0; i--) c.lineTo(j[i][0], j[i][1]); } c.closePath(); };
  // киль (хвост)
  if (part === 'tail') { shade(() => { c.beginPath(); c.moveTo(Lm * .62, top + .3); c.lineTo(Lm * .86, -11.5); c.lineTo(Lm * .98, -11.5); c.lineTo(Lm * .99, -4.6); c.closePath(); }, '#2c5d8a', { bbox: [Lm * .6, -11.5, Lm * .4, 7], lx: -.3, ly: -1, line: .06, spec: .1 });
    shade(() => { c.beginPath(); c.moveTo(Lm * .8, -5.3); c.lineTo(Lm * 1.06, -5.9); c.lineTo(Lm * 1.06, -5.4); c.lineTo(Lm * .85, -4.6); c.closePath(); }, '#cfd4d9', { bbox: [Lm * .8, -5.9, Lm * .3, 1.3], line: .05, spec: 0 }); }
  shade(body, '#dfe3e6', { bbox: [0, top, Lm + 2, bot - top], lx: 0, ly: -1, light: .22, dark: -.4, spec: .25, line: .07 });
  c.save(); body(); c.clip();
  c.fillStyle = '#2c5d8a'; c.fillRect(-1, -1.6, Lm + 3, .22); c.fillStyle = '#1b3550'; c.fillRect(-1, -1.38, Lm + 3, .06);
  if (part === 'nose') { c.fillStyle = '#18202a'; c.beginPath(); c.moveTo(.9, -3.3); c.lineTo(2.1, -3.8); c.lineTo(2.3, -3.2); c.lineTo(1.0, -2.8); c.closePath(); c.fill(); c.beginPath(); c.moveTo(2.4, -3.8); c.lineTo(3.6, -3.9); c.lineTo(3.6, -3.25); c.lineTo(2.5, -3.2); c.closePath(); c.fill(); }
  c.fillStyle = '#1f2833'; for (let wx = part === 'nose' ? 6 : 2; wx < Lm - 1; wx += .85) { c.beginPath(); c.roundRect(wx, -3.2, .42, .55, .15); c.fill(); }
  c.strokeStyle = 'rgba(40,50,60,.5)'; c.lineWidth = .05; c.strokeRect(part === 'nose' ? 8 : 4, -3.7, 1.4, 3.2);
  // копоть: тёмные потёки от разлома
  const sx = part === 'nose' ? Lm : 0, dir = part === 'nose' ? -1 : 1, sg = c.createLinearGradient(sx, 0, sx + dir * 9, 0); sg.addColorStop(0, `rgba(20,14,10,${.85 * soot})`); sg.addColorStop(1, 'rgba(20,14,10,0)'); c.fillStyle = sg; c.fillRect(-1, top, Lm + 3, bot - top);
  c.fillStyle = `rgba(30,22,16,${.35 * soot})`; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(sx + dir * (1 + rnd(i, 4) * 7), top + .4, 1.2 + rnd(i, 5), .5, 0, 0, TAU); c.fill(); }
  // тёмная внутренность у разлома: рёбра шпангоутов и провода
  c.fillStyle = '#0c0a0a'; c.beginPath(); c.rect(sx + dir * 2 - (dir > 0 ? 0 : 0), top, 2 * dir, bot - top); c.globalAlpha = .0; c.fill(); c.globalAlpha = 1;
  c.restore();
  const j = jag(part === 'nose' ? Lm : 0, part === 'nose' ? 1 : -1), gx = part === 'nose' ? Lm : 0;
  c.fillStyle = '#0b0908'; c.beginPath(); c.moveTo(gx, top); j.forEach(p => c.lineTo(p[0] + (part === 'nose' ? -.1 : .1), p[1])); c.lineTo(gx + (part === 'nose' ? -.9 : .9), bot); c.lineTo(gx + (part === 'nose' ? -.9 : .9), top); c.closePath(); c.fill();
  c.strokeStyle = '#3a3532'; c.lineWidth = .08; for (let i = 1; i < 5; i++) { const xx = gx + (part === 'nose' ? -i * .2 : i * .2); c.beginPath(); c.moveTo(xx, top + .2); c.quadraticCurveTo(xx + (part === 'nose' ? -.2 : .2), -2.2, xx, bot - .1); c.stroke(); }
  c.strokeStyle = '#242020'; c.lineWidth = .06; for (let i = 0; i < 7; i++) { const sw = Math.sin(t * 1.3 + i) * .12, x0 = gx + (rnd(i, 7) - .5) * .8; c.beginPath(); c.moveTo(x0, top + 1 + rnd(i, 8)); c.quadraticCurveTo(x0 + sw + (part === 'nose' ? .3 : -.3), top + 2.2, x0 + sw * 2 + (part === 'nose' ? .5 : -.5), top + 2.6 + rnd(i, 9)); c.stroke(); }
  c.restore();
}
function firetruckModel() {
  const W = 1.25, red = '#b3261e';
  const side = { line: [[.2, .1, .9], [.4, .1, .9], [.6, .1, .9], [.8, .1, .9]], paint: (q) => { const c = S.c; c.fillStyle = '#e8e8e0'; const a = insetQ(q, [0, 1, .45, .52]); quadPathN(c, a); c.fill(); } };
  return { foot: [-W, W, -4.5, 4], solids: [
    box(-W, W, .5, 2.4, -4.4, 1.2, red, { left: side, right: side, back: { lamps: [TAIL, TAIL2] } }),
    frustum(.5, 3.1, [-W, W, 1.3, 3.8], [-W * .98, W * .98, 1.3, 3.5], red, { front: { glass: [.08, .92, .5, .9], lamps: [HEAD('#fff6d8'), HEAD2('#fff6d8')] }, left: { glass: [.45, .95, .5, .9] }, right: { glass: [.45, .95, .5, .9] } }),
    box(-.3, .3, 2.4, 2.65, -4.2, 1.1, '#cfcfcf', { left: { line: [[.1, 0, 1], [.2, 0, 1], [.3, 0, 1], [.4, 0, 1], [.5, 0, 1], [.6, 0, 1], [.7, 0, 1], [.8, 0, 1], [.9, 0, 1]] }, right: { line: [[.1, 0, 1], [.2, 0, 1], [.3, 0, 1], [.4, 0, 1], [.5, 0, 1], [.6, 0, 1], [.7, 0, 1], [.8, 0, 1], [.9, 0, 1]] } }),
    box(-.6, .6, 3.1, 3.25, 2.0, 2.6, '#222')],
    wheels: [[-1, 2.6], [1, 2.6], [-1, -2.2], [1, -2.2], [-1, -3.4], [1, -3.4]].map(([sd, z]) => ({ c: [sd * (W - .05), .55, z], r: .55, side: sd })),
    beacons: [{ p: [-.45, 3.3, 2.3], kind: 'bl1', col: '#ff2a20', r: 1.6 }, { p: [.45, 3.3, 2.3], kind: 'bl2', col: '#2a70ff', r: 1.6 }] };
}
function corn(cm, t, Dfar, Dnear, lat0, lat1, clearA, clearB, seed = 1) {
  const c = S.c; let D = Dfar;
  while (D > Dnear) {
    const ppm = cm.ppm(D), yb = cm.y(D), hh = 2.6 * ppm, hz = '#b9b8a8', col = hazeC('#a39a42', D, 420, hz, .42), dk = hazeC('#4c4a1e', D, 420, hz, .42);
    for (const [a, b] of [[lat0, Math.min(lat1, clearA)], [Math.max(lat0, clearB), lat1]]) { if (b <= a) continue;
      const xa = cm.P(a, 0, D)[0], xb = cm.P(b, 0, D)[0], x0 = Math.max(-40, Math.min(xa, xb)), x1 = Math.min(1960, Math.max(xa, xb)); if (x1 <= x0) continue;
      const stp = Math.max(3, ppm * .38); c.fillStyle = col; c.beginPath(); c.moveTo(x0, yb + 2); for (let x = x0; x <= x1; x += stp) { const k = rnd(Math.floor(x / stp) + seed * 100, Math.floor(D)); c.lineTo(x, yb - hh * (.82 + .18 * k)); c.lineTo(x + stp * .5, yb - hh * (.62 + .15 * rnd(k * 9, 3)) - Math.sin(t * 1.4 + x * .02) * ppm * .02); } c.lineTo(x1, yb + 2); c.closePath(); c.fill();
      const gg = c.createLinearGradient(0, yb - hh, 0, yb); gg.addColorStop(0, 'rgba(255,250,200,.12)'); gg.addColorStop(.55, 'rgba(0,0,0,0)'); gg.addColorStop(1, rgba(dk, .75)); c.fillStyle = gg; c.fillRect(x0, yb - hh, x1 - x0, hh + 2);
      c.strokeStyle = rgba(dk, .45); c.lineWidth = Math.max(1, ppm * .04); c.beginPath(); for (let x = x0; x <= x1; x += stp * 1.7) { c.moveTo(x, yb - hh * .7); c.lineTo(x + ppm * .1, yb); } c.stroke(); }
    D *= .93;
  }
}
export function crashField(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 530, vx: 960, Hc: 1.7 }), g = cm.g, st = stage(), HZ = '#c2bcb0';
  const L = { amb: .46, sun: .6, dir: v3.norm([-.4, .6, -.5]), tint: ['#8a9aa8', .1], glass: ['#586a7c', '#161e28'], sh: '#1a1e26' };
  vgrad(0, 540, [[0, '#56687a'], [.6, '#a4a8a8'], [1, HZ]]);
  c.fillStyle = 'rgba(210,214,216,.4)'; for (let i = 0; i < 8; i++) { const x = ((rnd(i, 1) * 2300 + t * 3) % 2300) - 200; ell(x, 90 + rnd(i, 3) * 230, 220 + rnd(i, 4) * 200, 30 + rnd(i, 5) * 26); c.fill(); }
  ridge(532, 30, 5, '#7d8a86', { freq: .006, bot: 545 });
  // земля: стерня в расчищенной полосе, дальше стена кукурузы
  c.fillStyle = hazeC('#6a5a3c', 300, 300, HZ, .5); c.fillRect(0, 530, 1920, 550);
  roadStrips(cm, -80, 80, cm.D(1100), 600, D => hazeC('#6f603f', D, 300, HZ, .6), 0, 0, 0, 40);
  c.strokeStyle = 'rgba(30,22,14,.4)'; c.lineWidth = 3; for (let k = 0; k < 5; k++) { c.beginPath(); for (let D = 100; D > 9; D -= 3) { const p = cm.P(-2 + k * .9 + Math.sin(D * .08) * 1.2 + (100 - D) * .02, 0, D); D === 100 ? c.moveTo(...p) : c.lineTo(...p); } c.stroke(); }   // борозда от падения
  corn(cm, t, 400, 62, -90, 90, 99, 99, 1);                       // дальняя стена целиком
  corn(cm, t, 62, 4, -90, 90, -15, 15, 2);                        // по краям расчищенной поляны
  // обломки и техника через stage
  const add = (D, fn, info) => st.add(zD(cm, D), fn, { y: cm.y(D), s: cm.s(D), ...info });
  add(40, () => { const p = cm.P(10, 0, 40); fuselage(c, p[0], p[1], cm.ppm(40), { part: 'tail', rot: .06, soot: .8, t, seed: 3 }); }, { kind: 'wreck', big: 1 });
  add(29, () => { const p = cm.P(-11, 0, 29); fuselage(c, p[0] - 0, p[1], cm.ppm(29), { part: 'nose', rot: -.05, soot: .9, t, seed: 5 }); }, { kind: 'wreck2', big: 1 });
  add(19, () => { const p = cm.P(-7, 0, 19), k = cm.ppm(19); c.save(); c.translate(p[0], p[1]); c.scale(k, k);   // оторванное крыло
    shade(() => { c.beginPath(); c.moveTo(-6, -.2); c.lineTo(5, -.7); c.lineTo(6.5, -.2); c.lineTo(-4, .3); c.closePath(); }, '#c9cfd5', { bbox: [-6, -.7, 12.5, 1], lx: 0, ly: -1, line: .05, spec: 0 });
    shade(() => { c.beginPath(); c.roundRect(-2.2, -1.5, 3, 1.5, .7); }, '#b8bec4', { bbox: [-2.2, -1.5, 3, 1.5], lx: 0, ly: -1, line: .05, spec: .3 }); c.fillStyle = '#15181c'; ell(-2.1, -.75, .22, .62); c.fill(); c.fillStyle = 'rgba(25,18,12,.45)'; c.fillRect(-2, -1.4, 3, .5); c.restore(); }, { kind: 'wing', big: 1 });
  for (let i = 0; i < 26; i++) { const X = -20 + rnd(i, 1) * 34, D = 14 + rnd(i, 2) * 40; add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D), w = (.15 + rnd(i, 3) * .5) * k; c.fillStyle = rnd(i, 4) > .6 ? '#cfd4d8' : rnd(i, 4) > .3 ? '#2c5d8a' : '#3a3632'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + w, p[1] - w * .25); c.lineTo(p[0] + w * .6, p[1] - w * .1 + 2); c.closePath(); c.fill(); }, { kind: 'debris', small: 1 }); }
  // пожарные машины
  const trucks = [[-9.5, 16, 1.1], [11.5, 21, 2.05], [6.5, 34, 2.7]];
  trucks.forEach(([X, D, yaw], i) => add(D, () => { const V = firetruckModel(), ph = Math.sin(t * 7 + i * 2) > 0; drawVehicle(cm, V, X, D, yaw, { light: L, on: { bl1: ph ? 1 : .15, bl2: ph ? .15 : 1, tail: 0 } }); }, { kind: 'truck', big: 1 }));
  // женщины-пожарные в касках, лицом к самолёту
  const FF = [[-4, 13], [-1.5, 17], [2, 19.5], [-6, 20], [3.5, 25], [6, 17], [-3, 24], [-1, 31], [1.5, 11.5], [-7.5, 27], [5, 22]];
  FF.forEach(([X, D], i) => { const p = cm.P(X, 0, D); addPerson(st, cm, t, p[0], p[1], i + 3, { seed: 9, top: i % 3 ? '#b79a2c' : '#c9a227', noSkirt: 1, facing: X > -3 ? -1 : 1, mood: 'sad', after: helmet(i % 4 ? '#e8b923' : '#d9d9d2'), walk: undefined }); });
  // передний план: вещи из самолёта и стебли кукурузы, обрамляющие кадр
  for (const [X, D, kd] of [[-3.5, 6.5, 0], [2.4, 7.5, 1], [-6, 9, 2], [5.5, 10, 0], [-1, 12, 3]]) add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D);
    if (kd === 0) { shade(() => { c.beginPath(); c.roundRect(p[0] - .45 * k, p[1] - .6 * k, .9 * k, .6 * k, .06 * k); }, '#4a5a7a', { bbox: [p[0] - .45 * k, p[1] - .6 * k, .9 * k, .6 * k], lx: -.5, ly: -.8, spec: .1, line: Math.max(1.5, k * .03) }); c.strokeStyle = '#1a1f2a'; c.lineWidth = k * .03; c.beginPath(); c.moveTo(p[0] - .12 * k, p[1] - .6 * k); c.lineTo(p[0] - .12 * k, p[1]); c.moveTo(p[0] + .12 * k, p[1] - .6 * k); c.lineTo(p[0] + .12 * k, p[1]); c.stroke(); contactShadow(p[0], p[1], k * 1.1, 0, .4); }
    if (kd === 1) { shade(() => { c.beginPath(); c.roundRect(p[0] - .3 * k, p[1] - .45 * k, .6 * k, .45 * k, .08 * k); }, '#2c5d8a', { bbox: [p[0] - .3 * k, p[1] - .45 * k, .6 * k, .45 * k], lx: -.5, ly: -.8, spec: .1, line: Math.max(1.5, k * .03) }); contactShadow(p[0], p[1], k * .8, 0, .4); }
    if (kd === 2) { c.fillStyle = '#cfd4d8'; c.strokeStyle = '#2a2e34'; c.lineWidth = Math.max(1.5, k * .03); c.beginPath(); c.moveTo(p[0] - .5 * k, p[1]); c.lineTo(p[0] - .4 * k, p[1] - .5 * k); c.lineTo(p[0] + .3 * k, p[1] - .55 * k); c.lineTo(p[0] + .5 * k, p[1] - .05 * k); c.closePath(); c.fill(); c.stroke(); contactShadow(p[0], p[1], k * 1.1, 0, .35); }
    if (kd === 3) { c.fillStyle = '#6a5a8a'; c.strokeStyle = '#1a1a22'; c.lineWidth = Math.max(1.5, k * .03); c.beginPath(); c.ellipse(p[0], p[1] - .12 * k, .35 * k, .12 * k, .2, 0, TAU); c.fill(); c.stroke(); } }, { kind: 'prop', small: 1 });
  for (const [X, D] of [[-5.5, 3.2], [-4.6, 3.8], [5.2, 3.2], [6.2, 3.9], [4.2, 4.6]]) add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D), h = 2.6 * k, sw = Math.sin(t * 1.3 + X) * k * .05;
    c.strokeStyle = '#6a6a2a'; c.lineWidth = k * .06; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + sw, p[1] - h * .5, p[0] + sw * 2, p[1] - h); c.stroke();
    for (let i = 0; i < 6; i++) { const yy = p[1] - h * (.25 + i * .12), sd = i % 2 ? 1 : -1, ln = k * (.9 - i * .06); c.fillStyle = i % 2 ? '#8a8a3a' : '#7a7a30'; c.strokeStyle = '#3a3a14'; c.lineWidth = Math.max(1, k * .02); c.beginPath(); c.moveTo(p[0] + sw * (1 + i * .1), yy); c.quadraticCurveTo(p[0] + sd * ln * .6, yy - k * .5, p[0] + sd * ln, yy + k * .25 + Math.sin(t * 1.5 + i) * k * .02); c.quadraticCurveTo(p[0] + sd * ln * .5, yy - k * .15, p[0] + sw * (1 + i * .1), yy + k * .05); c.fill(); c.stroke(); }
    c.fillStyle = '#9a8a3a'; c.beginPath(); c.ellipse(p[0] + sw * 1.8, p[1] - h * .62, k * .09, k * .3, .1, 0, TAU); c.fill(); }, { kind: 'corn', small: 1 });
  st.flush();
  // холодный дым
  for (const [X, D, Hm, sc] of [[2, 29, 4, 1], [-6, 29, 3, .9], [10, 40, 5, .8], [-15, 29, 3.5, 1], [-7, 19, 1.5, .5]]) { const p = cm.P(X, Hm * 0, D), k = cm.ppm(D); smokeStream(t, p[0], p[1] - Hm * k * .6, { n: 9, dx: 40 * sc, dy: -k * 9, size: k * 1.2 * sc, col: '150,156,160', a: .2, P: 7, seed: Math.floor(X + 40), drift: k * 3 }); }
  c.fillStyle = 'rgba(190,196,200,.1)'; c.fillRect(0, 380, 1920, 120);
  return { g, cm, horizon: 430 };
}

// ======================= 5. главная улица городка =======================
const poly3 = (cm, pts) => pts.map(p => cm.P(...p));
function fillQ(q, col, line = null, lw = 1.5) { const c = S.c; quadPathN(c, q); c.fillStyle = col; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } }
const TOWN_L = [[4, 15, 7.5, '#b8694a', 'BAKERY', '#e8dcc0'], [15, 27, 9.2, '#7c8da0', 'HARDWARE', '#3f7a52'], [27, 38, 6.2, '#cdb98a', 'CAFE', '#c6483a'], [38, 51, 8.4, '#9a6f6f', 'BOOKS', '#3a5a8a'], [51, 63, 10.2, '#8a9a8a', 'FLOWERS', '#c05a86'], [63, 80, 7.4, '#c4a87c', 'TOYS', '#d8a62a'], [80, 100, 9, '#8a8f9c', 'MARKET', '#3f7a52'], [100, 125, 8, '#b4846a', 'INN', '#6a3a3a'], [125, 170, 9, '#8a96a2', '', '#555']];
const TOWN_R = [[4, 12, 8.4, '#cfc3a4', 'SALON', '#6a4a8a'], [28, 40, 8.6, '#a7a59a', 'PHARMACY', '#2f7a6a'], [40, 53, 9.8, '#8f5f5f', 'BANK', '#2a3a5a'], [53, 66, 6.8, '#6f8f90', 'DINER', '#c6483a'], [66, 84, 9.4, '#b79a78', 'SHOES', '#8a4a3a'], [84, 104, 8, '#8e94a0', 'POST', '#2a3a8a'], [104, 130, 10, '#a98a72', 'HOTEL', '#6a3a3a'], [130, 170, 8, '#8a96a2', '', '#555']];
function building(cm, sd, b, t, o = {}) {
  const c = S.c, [D0, D1, H, col, name, awn] = b, lat = sd * 9, Dm = (D0 + D1) / 2, lit = sd < 0 ? 1 : .78, base = hazeC(mixC(col, '#000', (1 - lit) * .55), Dm, 190, '#c3ccd4', .72);
  // торец дома, обращённый к камере (виден, если сосед ниже/есть просвет)
  fillQ(poly3(cm, [[lat, 0, D0], [lat + sd * 14, 0, D0], [lat + sd * 14, H, D0], [lat, H, D0]]), hazeC(mixC(col, '#000', .45), D0, 190, '#c3ccd4', .72), 'rgba(20,24,30,.35)');
  const W = poly3(cm, [[lat, 0, D0], [lat, 0, D1], [lat, H, D1], [lat, H, D0]]);
  fillQ(W, base, shadeC(col, -.7), 1.5);
  const S1 = (u0, u1, y0, y1, l = lat) => poly3(cm, [[l, y0, D0 + u0], [l, y0, D1 - u1], [l, y1, D1 - u1], [l, y1, D0 + u0]]);
  const w = D1 - D0, lamp = o.lit;
  // витрина и дверь
  const sf = S1(1.1, 3.3, .5, 2.6), gl = c.createLinearGradient(...sf[3], ...sf[0]); gl.addColorStop(0, hazeC(lamp ? '#cfae78' : '#46525e', Dm, 190, '#c3ccd4', .6)); gl.addColorStop(1, hazeC(lamp ? '#8a6a40' : '#222a34', Dm, 190, '#c3ccd4', .6));
  quadPathN(c, sf); c.fillStyle = gl; c.fill(); c.strokeStyle = shadeC(col, -.8); c.lineWidth = Math.max(1.2, cm.ppm(Dm) * .06); c.stroke();
  const rf = [[0, 0, 1, .4], [0, 0, .4, .3]]; c.save(); quadPathN(c, sf); c.clip(); c.fillStyle = 'rgba(255,255,255,.14)'; const m0 = bil(sf, .15, 0), m1 = bil(sf, .5, 1), m2 = bil(sf, .65, 1), m3 = bil(sf, .3, 0); c.beginPath(); c.moveTo(...m0); c.lineTo(...m1); c.lineTo(...m2); c.lineTo(...m3); c.fill(); c.restore();
  const dr = S1(w - 3.0, 1.1, 0, 2.3); fillQ(dr, hazeC(shadeC(col, -.55), Dm, 190, '#c3ccd4', .6), shadeC(col, -.85)); fillQ(insetQ(dr, [.2, .8, .35, .9]), hazeC('#33404c', Dm, 190, '#c3ccd4', .6));
  // навес с полосами
  const aw = [[lat, 2.95, D0 + .4], [lat, 2.95, D1 - .4], [lat - sd * 1.5, 2.45, D1 - .4], [lat - sd * 1.5, 2.45, D0 + .4]]; const nS = Math.max(4, Math.round(w / 1.2));
  for (let i = 0; i < nS; i++) { const a = i / nS, b2 = (i + 1) / nS, d0 = D0 + .4 + (w - .8) * a, d1 = D0 + .4 + (w - .8) * b2; fillQ(poly3(cm, [[lat, 2.95, d0], [lat, 2.95, d1], [lat - sd * 1.5, 2.45, d1], [lat - sd * 1.5, 2.45, d0]]), hazeC(i % 2 ? awn : '#f2eee2', Dm, 190, '#c3ccd4', .6), 'rgba(0,0,0,.25)', 1); }
  fillQ(poly3(cm, [[lat - sd * 1.5, 2.45, D0 + .4], [lat - sd * 1.5, 2.45, D1 - .4], [lat - sd * 1.5, 2.2, D1 - .4], [lat - sd * 1.5, 2.2, D0 + .4]]), hazeC(shadeC(awn, -.25), Dm, 190, '#c3ccd4', .6));
  // вывеска
  if (name) { const a = cm.P(lat, 4.2, sd < 0 ? D0 + .7 : D1 - .7), b2 = cm.P(lat, 4.2, sd < 0 ? D1 - .7 : D0 + .7), cc = cm.P(lat, 3.25, sd < 0 ? D0 + .7 : D1 - .7);
    quadText(a, b2, cc, name, { col: '#f6f0dc', bg: hazeC(shadeC(awn, -.45), Dm, 190, '#c3ccd4', .5), Wu: 260, Hu: 56, fs: .68 }); }
  // верхние окна
  const rows = H > 8.8 ? [[4.9, 6.5], [7.4, 9]] : [[4.9, 6.5]];
  for (const [y0, y1] of rows) if (y1 < H - .3) for (let d = D0 + 1.2; d < D1 - 1.8; d += 3) fillQ(S1(d - D0, D1 - d - 1.4, y0, y1), hazeC(rnd(Math.floor(d) + D0, 4) > .8 && lamp ? '#d9b676' : '#3c4a58', Dm, 190, '#c3ccd4', .6), shadeC(col, -.7), 1.2);
  // карниз
  fillQ(poly3(cm, [[lat, H - .5, D0], [lat, H - .5, D1], [lat - sd * .3, H, D1], [lat - sd * .3, H, D0]]).map(p => p), hazeC(shadeC(col, -.25), Dm, 190, '#c3ccd4', .6), 'rgba(0,0,0,.3)', 1);
}
function ferris(c, x, y, r, t, seed = 1) {
  c.save(); c.lineCap = 'round'; const lw = Math.max(1, r * .03);
  c.strokeStyle = '#7a828c'; c.lineWidth = lw * 1.6; c.beginPath(); c.moveTo(x - r * .55, y + r * 1.25); c.lineTo(x, y); c.lineTo(x + r * .55, y + r * 1.25); c.stroke();
  c.lineWidth = lw; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); }
  c.lineWidth = lw * 1.4; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, y, r * .72, 0, TAU); c.stroke();
  const cols = ['#c6483a', '#e8b02a', '#3f7aa8', '#4f9a5a', '#d8d2c0']; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, gx = x + Math.cos(a) * r, gy = y + Math.sin(a) * r + r * .09 + Math.sin(t * .8 + i) * r * .005, w = r * .13;
    c.fillStyle = cols[i % 5]; c.strokeStyle = '#2a2d33'; c.lineWidth = lw * .8; c.beginPath(); c.roundRect(gx - w / 2, gy - w * .3, w, w * .9, w * .2); c.fill(); c.stroke(); }
  c.fillStyle = '#5a626c'; c.beginPath(); c.arc(x, y, r * .07, 0, TAU); c.fill(); c.restore();
}
export function townStreet(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 480, vx: 960, Hc: 1.8 }), g = cm.g, st = stage(), HZ = '#c3ccd4', Dn = cm.D(1100), Df = 700;
  vgrad(0, 490, [[0, '#6f9ac8'], [.65, '#a9c6de'], [1, HZ]]);
  c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 6; i++) { const x = ((rnd(i, 1) * 2300 + t * 3) % 2300) - 200, y = 60 + rnd(i, 3) * 220; ell(x, y, 150 + rnd(i, 4) * 180, 26 + rnd(i, 5) * 18); c.fill(); }
  ridge(478, 40, 6, '#8fa4a6', { freq: .005, bot: 495 });
  c.fillStyle = hazeC('#5a7a44', 300, 300, HZ, .6); c.fillRect(0, 480, 1920, 600);
  roadStrips(cm, -6, 6, Dn, Df, D => hazeC('#4c4f55', D, 260, HZ, .7), 0, 0, 0, 40);
  for (const sd of [-1, 1]) { roadStrips(cm, sd * 6, sd * 9, Dn, Df, D => hazeC('#a9a79e', D, 260, HZ, .7), .15, .15, .15, 30); roadStrips(cm, sd * 5.92, sd * 6, Dn, Df, D => hazeC('#6a6860', D, 260, HZ, .7), 0, .15, 0, 20); }
  roadStrips(cm, -.12, .12, Dn, Df, D => hazeC('#e0c050', D, 260, HZ, .7), 0, 0, 0, 20);
  for (let k = 0; k < 8; k++) { const d0 = 13.5 + k * .0, x0 = -5.6 + k * 1.45; fillQ(quadW(cm, x0, x0 + .7, 12.5, 15.5), hazeC('#ecebe4', 14, 260, HZ, .5)); }   // зебра
  const add = (D, fn, info) => st.add(zD(cm, D), fn, { y: cm.y(D), s: cm.s(D), ...info });
  const lit = o.lit ?? 0;
  TOWN_L.forEach(b => add((b[0] + b[1]) / 2, () => building(cm, -1, b, t, { lit }), { kind: 'bld', big: 1 }));
  TOWN_R.forEach(b => add((b[0] + b[1]) / 2, () => building(cm, 1, b, t, { lit }), { kind: 'bld', big: 1 }));
  // парк на правой стороне (просвет D 12..28): газон, забор
  add(26, () => { fillQ(quadW(cm, 9, 40, 12, 28), hazeC('#5f8a46', 20, 260, HZ, .4)); fillQ(quadW(cm, 9, 40, 28, 60), hazeC('#5a8044', 40, 260, HZ, .5));
    c.strokeStyle = '#e6e2d6'; c.lineWidth = Math.max(1.5, cm.ppm(20) * .05); for (const [d0, d1] of [[12, 28]]) { const a = cm.P(9.1, .9, d0), b = cm.P(9.1, .9, d1), a0 = cm.P(9.1, .45, d0), b0 = cm.P(9.1, .45, d1); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.moveTo(...a0); c.lineTo(...b0); c.stroke();
      for (let d = d0; d <= d1; d += 2) { const p = cm.P(9.1, 0, d), q = cm.P(9.1, 1, d); c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); } } }, { kind: 'lawn', big: 1 });
  // деревья в парке
  [[16, 24, 7], [19, 14, 6], [24, 18, 8], [22, 27, 6.5]].forEach(([X, D, h], i) => add(D + 3, () => { const p = cm.P(X, 0, D + 3), k = cm.ppm(D + 3); oak(t, p[0], p[1], h * k, hazeC('#4a7a34', D, 260, HZ, .5), hazeC('#355c26', D, 260, HZ, .5)); }, { kind: 'tree', small: 1 }));
  // качели: каркас вдоль улицы, сиденья качаются поперёк
  add(20.5, () => { const X = 13.5, D0 = 18.5, col = '#c6483a', k = cm.ppm(20);
    const ln = (a, b, w, cl) => { const p = cm.P(...a), q = cm.P(...b); c.strokeStyle = cl; c.lineWidth = Math.max(1, w * cm.ppm((a[2] + b[2]) / 2)); c.lineCap = 'round'; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); };
    for (const [dd, sx] of [[D0, 1], [D0 + 3.6, 1]]) { ln([X - 1.2, 0, dd], [X, 2.5, dd], .09, col); ln([X + 1.2, 0, dd], [X, 2.5, dd], .09, col); }
    ln([X, 2.5, D0], [X, 2.5, D0 + 3.6], .12, col);
    [[D0 + 1.2, .2, 2.03, 0], [D0 + 2.5, .1, 1.9, 1.3]].forEach(([pd, amp, w, ph]) => { const a = amp * Math.sin(w * t + ph), L = 2.0, sx = X + Math.sin(a) * L, sy = 2.5 - Math.cos(a) * L;
      ln([X, 2.5, pd - .22], [sx, sy, pd - .22], .02, '#2a2d33'); ln([X, 2.5, pd + .22], [sx, sy, pd + .22], .02, '#2a2d33'); ln([sx, sy, pd - .27], [sx, sy, pd + .27], .07, '#2a2d33');
      const sp = cm.P(sx, 0, pd); c.fillStyle = 'rgba(0,0,0,.2)'; ell(sp[0], sp[1], .3 * cm.ppm(pd), .06 * cm.ppm(pd)); c.fill(); });
    const sp = cm.P(X + 2.5, 0, D0 + 1.8); c.fillStyle = '#c9b27a'; quadPathN(c, quadW(cm, X + 1.6, X + 3.6, D0 + .6, D0 + 3.0)); c.fill(); }, { kind: 'swing', big: 1 });
  // опоры ЛЭП справа и провода
  for (let i = 0; i < 8; i++) { const D = 24 + i * 30; add(D, () => { const p = cm.P(7.6, 0, D), k = cm.ppm(D), h = 9.5 * k, col = hazeC('#3a2c20', D, 260, HZ, .5); c.fillStyle = col; c.fillRect(p[0] - k * .13, p[1] - h, k * .26, h); c.fillRect(p[0] - k * 1.2, p[1] - h + k * .3, k * 2.4, k * .14);
    const nx = cm.P(7.6, 0, D + 30), nk = cm.ppm(D + 30); c.strokeStyle = hazeC('#15181c', D, 260, HZ, .4); c.lineWidth = Math.max(1, k * .03); for (const dx of [-1, 0, 1]) { const a = [p[0] + dx * k * .95, p[1] - h + k * .35], b2 = [nx[0] + dx * nk * .95, nx[1] - 9.5 * nk + nk * .35]; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2 + k * .9, ...b2); c.stroke(); } }, { kind: 'pole', big: 1 }); }
  // уличные фонари
  for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const D = 10 + i * 20 + (sd > 0 ? 8 : 0); add(D, () => { const p = cm.P(sd * 6.3, .15, D), k = cm.ppm(D), col = hazeC('#22262c', D, 260, HZ, .5); c.fillStyle = col; c.fillRect(p[0] - k * .07, p[1] - 5.2 * k, k * .14, 5.2 * k); c.fillRect(p[0] - (sd > 0 ? 0 : 0) - k * .07 - (sd > 0 ? k * .8 : -k * .0) * 0, p[1] - 5.2 * k, sd > 0 ? -k * .9 : k * .9, k * .1); }, { kind: 'lamp', big: 1 }); }
  // припаркованные машины
  [['sedan', -4.7, 11, .0, '#5a7a9a'], ['suv', -4.8, 32, .0, '#8a2a2a'], ['hatch', 4.7, 19, Math.PI, '#d8d0b0'], ['sedan', 4.7, 44, Math.PI, '#4a4a52'], ['pickup', -4.8, 58, .0, '#3a5a3a'], ['hatch', 4.7, 70, Math.PI, '#c8a24a'], ['sedan', 4.8, 6.8, Math.PI - .08, '#7a3a3a']].forEach(([kd, X, D, yaw, col]) => add(D, () => { drawVehicle(cm, MODELS[kd](col), X, D, yaw, { light: { amb: .5, sun: .7, dir: v3.norm([-.4, .7, -.5]), tint: [HZ, clamp(D / 200) * .6], glass: ['#6a8098', '#1a2430'] }, on: {} }); }, { kind: 'car', big: 1 }));
  for (const [X, D] of [[-1.7, 6], [2.2, 17], [-2.2, 33]]) add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D); c.fillStyle = hazeC('#2a2c30', D, 260, HZ, .5); ell(p[0], p[1], .5 * k, .5 * k * (cm.Hc / D)); c.fill(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.5; ell(p[0], p[1], .38 * k, .38 * k * (cm.Hc / D)); c.stroke(); }, { kind: 'manhole', small: 1 });
  // ремонтная машина с люлькой и женщина у проводов
  add(22, () => {
    const X = 3.6, D = 22.5, yaw = Math.PI + .45, col = '#e8e8e2', bp = [4.6, 8.5, 24.5], V = { foot: [-1.2, 1.2, -3.5, 3.5], solids: [box(-1.2, 1.2, .55, 1.3, -3.4, 1.2, '#dedcd2'), frustum(.55, 2.6, [-1.2, 1.2, 1.2, 3.2], [-1.15, 1.15, 1.2, 2.5], '#f0c418', { front: { glass: [.08, .92, .5, .92], lamps: [HEAD('#fff6d8'), HEAD2('#fff6d8')] }, left: { glass: [.45, .95, .5, .9] }, right: { glass: [.45, .95, .5, .9] } }), box(-1.15, 1.15, 1.3, 2.4, -3.4, 1.0, '#f0c418', { left: { line: [[.25, .1, .9], [.5, .1, .9], [.75, .1, .9]] }, right: { line: [[.25, .1, .9], [.5, .1, .9], [.75, .1, .9]] }, back: { lamps: [TAIL, TAIL2] } }), box(-.4, .4, 2.4, 2.7, -2.0, -1.0, '#555a60')],
      wheels: [[-1, 2.1], [1, 2.1], [-1, -1.7], [1, -1.7], [-1, -2.7], [1, -2.7]].map(([sd, z]) => ({ c: [sd * 1.15, .5, z], r: .5, side: sd })), beacons: [{ p: [0, 2.7, 2.0], kind: 'bl', col: '#ffa81e', r: 1.2 }] };
    const base = rotY([0, 2.7, -1.5], yaw, X, D), pB = cm.P(...base), pM = cm.P(lerp(base[0], bp[0], .5) - .6, 5.4, lerp(base[2], bp[2], .5)), pT = cm.P(bp[0], bp[1] - .7, bp[2]);
    drawVehicle(cm, V, X, D, yaw, { light: { amb: .5, sun: .7, dir: v3.norm([-.4, .7, -.5]), tint: [HZ, .12], glass: ['#6a8098', '#1a2430'] }, on: { bl: Math.sin(t * 8) > 0 ? 1 : .2 } });
    c.lineCap = 'round'; for (const [w, cl] of [[.34, '#222'], [.28, '#e8e8e2'], [.14, '#f0c418']]) { c.strokeStyle = cl; c.lineWidth = w * cm.ppm(D); c.beginPath(); c.moveTo(...pB); c.lineTo(...pM); c.lineTo(...pT); c.stroke(); }
    // женщина в люльке
    const bpp = cm.P(...bp), kk = cm.ppm(bp[2]), s = kk / K, R = 36 * s, O = look(7, 3, 'f'); O.top = '#e8782a'; O.topSh = '#b85a1a'; delete O.skirt;
    personX(t, bpp[0], bpp[1], R, O, { i: 7, arms: { armR: [2.6 + Math.sin(t * 1.2) * .08, .35], armL: [-.4, .4] }, mood: 'neutral', facing: 1, look: [R * .1, -R * .2], after: helmet('#f0c418') });
    shade(() => { c.beginPath(); c.roundRect(bpp[0] - .55 * kk, bpp[1] - .95 * kk, 1.1 * kk, .95 * kk, .08 * kk); }, '#e8e8e2', { bbox: [bpp[0] - .55 * kk, bpp[1] - .95 * kk, 1.1 * kk, .95 * kk], lx: -.6, ly: -.5, light: .2, dark: -.4, spec: 0, line: Math.max(1.5, kk * .03) });
    c.fillStyle = '#f0c418'; c.fillRect(bpp[0] - .55 * kk, bpp[1] - .98 * kk, 1.1 * kk, .08 * kk);
  }, { kind: 'bucket', big: 1 });
  // большое колесо вдали (стоит неподвижно)
  add(118, () => { const p = cm.P(9, 0, 118), k = cm.ppm(118), r = 16 * k; ferris(c, p[0], p[1] - 17.5 * k, r, t); }, { kind: 'ferris', big: 1 });
  // толпа женщин, идущих поперёк улицы
  const N = o.crowd || 0;
  for (let i = 0; i < N; i++) { const D = 7 + rnd(i, 1) * 40, dir = rnd(i, 2) > .5 ? 1 : -1, X = -7 + rnd(i, 3) * 14 + dir * t * 1.25, p = cm.P(X, 0, D); if (Math.abs(X - 0.5) < .8 && D < 11) continue;
    addPerson(st, cm, t, p[0], p[1], 20 + i, { seed: 4, facing: dir, walk: t * 1.1 + rnd(i, 4), phone: rnd(i, 5) > .8 }); }
  st.flush();
  return { g, cm, horizon: 480 };
}

// ======================= 6. заправка =======================
function skyNight(k, c0 = ['#6f9ac8', '#a9c6de', '#dfe8ee'], c1 = ['#1a1a40', '#6a4a6a', '#e08a60'], c2 = ['#02040c', '#071330', '#10264a']) { // k: 0 день, .5 сумерки, 1 ночь
  const m = (a, b, u) => a.map((v, i) => mixC(v, b[i], u)); return k < .5 ? m(c0, c1, k * 2) : m(c1, c2, (k - .5) * 2);
}
export function gasStation(t, o = {}) {
  const c = S.c, nt = typeof o.night === 'number' ? o.night : (o.night ? 1 : 0), cm = mkCam({ h: 500, vx: 960, Hc: 1.7 }), g = cm.g, st = stage(), dn = 1 - nt;
  const sk = skyNight(nt), HZ = mixC('#dfe8ee', '#10264a', nt * .9);
  vgrad(0, 510, [[0, sk[0]], [.6, sk[1]], [1, sk[2]]]); if (nt > .4) stars(t, 0, 0, 1920, 440, { n: 160, a: nt });
  if (nt > .3 && nt < .9) glow(1500, 500, 800, '#ff9a60', .3);
  ridge(495, 50, 3, mixC('#7d968c', '#0a1220', nt * .9), { freq: .004, bot: 520 });
  for (let i = 0; i < 40; i++) pine(t, rnd(i, 1) * 1960, 502, 40 + rnd(i, 2) * 40, mixC('#3a5a44', '#071014', nt * .9), mixC('#2a4434', '#04090c', nt * .9));
  const asph = mixC('#5c6066', '#12151c', nt * .85); c.fillStyle = asph; c.fillRect(0, 500, 1920, 580);
  const Dn = cm.D(1100); roadStrips(cm, -120, 120, 40, 60, D => mixC('#4a4d54', '#0c0f16', nt * .85)); for (let k = -20; k < 20; k++) fillQ(quadW(cm, k * 6, k * 6 + 2.2, 49.8, 50.2), mixC('#dcd8c0', '#4a4a50', nt * .6));
  roadStrips(cm, -120, 120, Dn, 40, D => mixC('#6a6e72', '#161a22', nt * .85), 0, 0, 0, 24);
  fillQ(quadW(cm, -11, 11, 11, 29), mixC('#9a9a94', '#262a34', nt * .85), 'rgba(0,0,0,.25)', 2);   // бетонная площадка под навесом
  for (let k = 0; k < 8; k++) fillQ(quadW(cm, -10 + k * 2.8, -9.9 + k * 2.8, 29, 40), 'rgba(230,230,210,.5)');
  const L = { amb: .5 * dn + .2, sun: .7 * dn + .1, dir: v3.norm([-.4, .7, -.5]), tint: nt > 0 ? ['#16204a', nt * .35] : null, glass: ['#6a8098', '#1a2430'], sh: '#0a0e18' }, add = (D, fn, info) => st.add(zD(cm, D), fn, { y: cm.y(D), s: cm.s(D), ...info });
  const warm = '#ffe2a8', canopyOn = nt > .2 ? 1 : 0;
  // магазин: фронтальная стена на D=34
  add(34, () => { const Dw = 34, q = poly3(cm, [[-13, 0, Dw], [7, 0, Dw], [7, 4.4, Dw], [-13, 4.4, Dw]]); fillQ(q, mixC('#c9bfa6', '#262230', nt * .75), '#1a1c22', 2);
    fillQ(poly3(cm, [[-13, 4.4, Dw], [7, 4.4, Dw], [7, 5.2, Dw], [-13, 5.2, Dw]]), mixC('#b02a22', '#3a1618', nt * .6), '#1a1c22', 2);
    const win = poly3(cm, [[-11.5, .6, Dw], [-1.5, .6, Dw], [-1.5, 3.2, Dw], [-11.5, 3.2, Dw]]), wg = c.createLinearGradient(...win[3], ...win[0]); wg.addColorStop(0, mixC('#46525e', warm, nt)); wg.addColorStop(1, mixC('#222a34', '#c98a48', nt)); quadPathN(c, win); c.fillStyle = wg; c.fill();
    c.save(); quadPathN(c, win); c.clip(); c.fillStyle = `rgba(30,24,20,${.5})`; for (let i = 0; i < 6; i++) { const a = bil(win, .06 + i * .15, .1), b = bil(win, .06 + i * .15 + .1, .75); c.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); } if (!nt) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(...bil(win, .1, 0)); c.lineTo(...bil(win, .4, 1)); c.lineTo(...bil(win, .55, 1)); c.lineTo(...bil(win, .25, 0)); c.fill(); } c.restore();
    c.strokeStyle = '#1a1c22'; c.lineWidth = 4; quadPathN(c, win); c.stroke(); for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(...bil(win, k / 4, 0)); c.lineTo(...bil(win, k / 4, 1)); c.stroke(); }
    const dr = poly3(cm, [[-.3, 0, Dw], [2.7, 0, Dw], [2.7, 3.0, Dw], [-.3, 3.0, Dw]]), dg = c.createLinearGradient(...dr[3], ...dr[0]); dg.addColorStop(0, mixC('#46525e', warm, nt)); dg.addColorStop(1, mixC('#222a34', '#c98a48', nt)); quadPathN(c, dr); c.fillStyle = dg; c.fill(); c.strokeStyle = '#1a1c22'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(...bil(dr, .5, 0)); c.lineTo(...bil(dr, .5, 1)); c.stroke();
    if (nt > .2) { const fl = .8 + .2 * Math.sin(t * 17) * (Math.sin(t * 2.1) > .6 ? 1 : 0), a = cm.P(-6.8, 2.6, Dw), k = cm.ppm(Dw); text('OPEN', a[0], a[1], k * .85, rgba('#ff4a3a', .5 + .5 * fl), { stroke: 'rgba(60,10,10,.8)' }); glow(a[0], a[1], k * 3.5, '#ff4a3a', .6 * fl); glow(...cm.P(-6.5, 2, Dw), k * 8, '#ffcf8a', .35); }
    const k = cm.ppm(Dw), a = cm.P(-6, 4.8, Dw); text('QUICK MART', a[0], a[1], k * .72, mixC('#f6efd8', '#ffe9b0', nt), { stroke: '#4a1210' }); }, { kind: 'shop', big: 1 });
  // столб-вывеска
  add(15, () => { const D = 15, p = cm.P(10.5, 0, D), k = cm.ppm(D); c.fillStyle = mixC('#6a6e78', '#14161c', nt * .8); c.fillRect(p[0] - k * .18, p[1] - 5.2 * k, k * .36, 5.2 * k);
    const bx = [[9.0, 3.0, D], [12.0, 3.0, D], [12.0, 6.6, D], [9.0, 6.6, D]], q = poly3(cm, bx); fillQ(q, mixC('#e8e4d4', '#a8a090', nt * .5), '#1a1c22', 3);
    if (nt > .2) glow(...bil(q, .5, .5), k * 4.2, '#fff2c0', .45 * nt);
    const rows = [['GAS', '#c83a2a', .78], ['REG  3.49', '#222', .55], ['PLUS 3.79', '#222', .42], ['DIESEL 3.99', '#222', .3]]; let vy = .06;
    for (const [tx, cl, hh] of rows) { const TL = bil(q, .06, 1 - vy), TR = bil(q, .94, 1 - vy), BL = bil(q, .06, 1 - vy - .2); quadText(TL, TR, BL, tx, { col: cl, Wu: 300, Hu: 64, fs: tx === 'GAS' ? .95 : .7 }); vy += tx === 'GAS' ? .3 : .22; } }, { kind: 'pylon', big: 1 });
  // навес: подбрюшье видно снизу, бортик спереди
  add(19, () => { const D0 = 13.5, D1 = 26, yb = 4.8, yt = 5.5;
    fillQ(poly3(cm, [[-9.5, yb, D0], [9.5, yb, D0], [9.5, yb, D1], [-9.5, yb, D1]]), mixC('#cfd2d6', '#3a3e48', nt * .6), 'rgba(0,0,0,.25)', 2);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const q = poly3(cm, [[-8 + i * 3.3, yb, 15 + j * 3.6], [-6.8 + i * 3.3, yb, 15 + j * 3.6], [-6.8 + i * 3.3, yb, 16.2 + j * 3.6], [-8 + i * 3.3, yb, 16.2 + j * 3.6]]); fillQ(q, mixC('#f4f2e8', '#fff6d8', canopyOn), 'rgba(0,0,0,.3)', 1.5); }
    fillQ(poly3(cm, [[-9.5, yb, D0], [9.5, yb, D0], [9.5, yt, D0], [-9.5, yt, D0]]), mixC('#e8e6e0', '#3e3a40', nt * .6), '#1a1c22', 2);
    fillQ(poly3(cm, [[-9.5, yb + .2, D0], [9.5, yb + .2, D0], [9.5, yb + .42, D0], [-9.5, yb + .42, D0]]), mixC('#c83a2a', '#5a1a16', nt * .5));
    fillQ(poly3(cm, [[-9.5, yb, D0], [-9.5, yb, D1], [-9.5, yt, D1], [-9.5, yt, D0]]), mixC('#c8c6c0', '#2a2a30', nt * .6), '#1a1c22', 2);
    if (canopyOn) { for (const [X, D] of [[-6, 20], [0, 20], [6, 20]]) glow(...cm.P(X, yb, D), cm.ppm(D) * 5, '#fff2c8', .55 * nt); lampGlowGround(...cm.P(0, 0, 20), 520, 90, '#fff2c8', .5 * nt); } }, { kind: 'canopy', big: 1 });
  // колонны и колонки
  for (const [X, D] of [[-8.5, 15.5], [8.5, 15.5], [-8.5, 24.5], [8.5, 24.5], [0, 15.5]]) add(D, () => { drawVehicle(cm, { solids: [box(-.35, .35, 0, 4.8, -.35, .35, '#d8d6d0', {})], wheels: [] }, X, D, 0, { light: L, noShadow: true }); }, { kind: 'post', big: 1 });
  const pumpPaint = q => { const c2 = S.c; c2.fillStyle = '#e8e6e0'; quadPathN(c2, insetQ(q, [0, 1, .0, .08])); c2.fill(); };
  for (const [X, D] of [[-4.5, 18], [-4.5, 21], [4.5, 18], [4.5, 21]]) add(D, () => {
    const pm = { solids: [box(-1, 1, 0, .18, -.9, .9, '#a8a8a0', {}), box(-.4, .4, .18, 1.55, -.28, .28, '#c83a2a', { back: { glass: [.15, .85, .62, .9], paint: pumpPaint }, front: { glass: [.15, .85, .62, .9] }, left: { line: [[.5, .05, .55]] } }), box(-.42, .42, 1.55, 1.7, -.3, .3, '#e8e6e0', {})], wheels: [] };
    drawVehicle(cm, pm, X, D, 0, { light: { ...L, glass: nt ? ['#bfe8c0', '#3a7a4a'] : L.glass }, noShadow: true }); const hp = cm.P(X + .45, 1.0, D); c.strokeStyle = '#1a1c22'; c.lineWidth = cm.ppm(D) * .04; c.beginPath(); c.moveTo(...cm.P(X + .4, 1.3, D)); c.quadraticCurveTo(hp[0] + cm.ppm(D) * .15, hp[1] + cm.ppm(D) * .5, ...cm.P(X + .55, .3, D - .1)); c.stroke(); }, { kind: 'pump', big: 1 });
  // брошенная машина у колонки: аварийка мигает (ночью — свет фар/габаритов)
  add(23, () => { const ph = Math.sin(t * 6.6) > 0 ? 1 : 0; drawVehicle(cm, hatchback('#b8452e'), 0, 23, .06, { light: L, on: { hazL: ph, hazR: ph, tail: nt > .3 ? .5 : 0 } }); }, { kind: 'car', big: 1 });
  add(8.5, () => { const ph = Math.sin(t * 6.6 + 1.5) > 0 ? 1 : 0; drawVehicle(cm, sedan('#3a4a68'), 6.2, 8.5, Math.PI + .3, { light: L, on: { hazL: ph, hazR: ph, tail: 0 } }); }, { kind: 'car', big: 1 });
  for (const [X, D, w] of [[-3, 9, 1.6], [1.5, 6.5, 2.2], [-7, 13, 2.6]]) add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D); c.save(); c.translate(p[0], p[1]); c.scale(1, cm.Hc / D); c.fillStyle = nt ? 'rgba(20,26,44,.8)' : 'rgba(40,46,58,.5)'; ell(0, 0, w * k, w * k * .6); c.fill(); if (nt) { c.fillStyle = 'rgba(255,240,200,.18)'; ell(-w * k * .2, 0, w * k * .5, w * k * .2); c.fill(); } c.restore(); }, { kind: 'puddle', small: 1 });
  st.flush();
  if (nt > 0) { c.fillStyle = `rgba(6,10,32,${.18 * nt})`; c.fillRect(0, 0, 1920, 1080); }
  return { g, cm, horizon: 500 };
}

// ======================= 7. мотель =======================
export function motelLot(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 540, vx: 960, Hc: 1.7 }), g = cm.g, st = stage(), nt = o.night ?? .45, N = o.crowd ?? 120, HZ = '#d9b898';
  const sk = skyNight(.38 + nt * .2, ['#6f9ac8', '#a9c6de', '#dfe8ee'], ['#2a2a50', '#8a5a6a', '#f0a070'], ['#02040c', '#071330', '#10264a']);
  vgrad(0, 550, [[0, sk[0]], [.6, sk[1]], [1, sk[2]]]); stars(t, 0, 0, 1920, 300, { n: 120, a: .6 }); glow(500, 545, 900, '#ffa06a', .35);
  ridge(540, 60, 7, '#2a2a46', { freq: .004, bot: 560 }); for (let i = 0; i < 50; i++) pine(t, rnd(i, 1) * 1960, 548, 36 + rnd(i, 2) * 30, '#10162a', '#0a0e1c');
  const gg = c.createLinearGradient(0, 540, 0, 1080); gg.addColorStop(0, '#4a4650'); gg.addColorStop(1, '#2c2a30'); c.fillStyle = gg; c.fillRect(0, 540, 1920, 540);
  // стоянка: разметка перпендикулярно зданию
  c.strokeStyle = 'rgba(230,226,205,.55)'; c.lineWidth = 3; for (let k = -12; k <= 12; k++) { const a = cm.P(k * 2.7, 0, 24), b = cm.P(k * 2.7, 0, cm.D(1100)); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
  const FD = 26, rooms = 8, rw = 4.25, X0 = -17, add = (D, fn, info) => st.add(zD(cm, D), fn, { y: cm.y(D), s: cm.s(D), ...info });
  const L = { amb: .46, sun: .5, dir: v3.norm([-.4, .7, -.5]), tint: ['#2a2040', .3], glass: ['#4a5a78', '#101822'], sh: '#0a0814' };
  add(FD, () => {
    // стена
    const wall = poly3(cm, [[X0 - .5, 0, FD], [-X0 + .5, 0, FD], [-X0 + .5, 7.2, FD], [X0 - .5, 7.2, FD]]), wg = c.createLinearGradient(...wall[3], ...wall[0]); wg.addColorStop(0, '#9a7a68'); wg.addColorStop(1, '#6a5448'); quadPathN(c, wall); c.fillStyle = wg; c.fill(); c.strokeStyle = '#1a1418'; c.lineWidth = 3; c.stroke();
    fillQ(poly3(cm, [[X0 - .5, 6.6, FD], [-X0 + .5, 6.6, FD], [-X0 + .5, 7.2, FD], [X0 - .5, 7.2, FD]]), '#c4503a', '#1a1418', 2);
    fillQ(poly3(cm, [[X0 - .5, 3.3, FD], [-X0 + .5, 3.3, FD], [-X0 + .5, 3.5, FD], [X0 - .5, 3.5, FD]]), '#4a3a36');
    for (let f = 0; f < 2; f++) for (let r = 0; r < rooms; r++) { const idx = f * 8 + r, x0 = X0 + r * rw, y0 = f * 3.5, k = cm.ppm(FD), lit = o.curtain === idx;
      const door = poly3(cm, [[x0 + .6, y0, FD], [x0 + 1.7, y0, FD], [x0 + 1.7, y0 + 2.2, FD], [x0 + .6, y0 + 2.2, FD]]); fillQ(door, '#5a2a24', '#12080a', 2); fillQ(insetQ(door, [.2, .8, .55, .8]), 'rgba(0,0,0,.2)');
      const num = String(f ? 200 + r + 1 : 100 + r + 1), nTL = cm.P(x0 + .9, y0 + 2.0, FD - .01), nTR = cm.P(x0 + 1.4, y0 + 2.0, FD - .01), nBL = cm.P(x0 + .9, y0 + 1.7, FD - .01); quadText(nTL, nTR, nBL, num, { col: '#f0e6c0', bg: '#2a1a18', Wu: 80, Hu: 50, fs: .8, font: 'Anton' });
      const win = poly3(cm, [[x0 + 2.2, y0 + .8, FD], [x0 + 3.7, y0 + .8, FD], [x0 + 3.7, y0 + 2.3, FD], [x0 + 2.2, y0 + 2.3, FD]]), wl = c.createLinearGradient(...win[3], ...win[0]);
      wl.addColorStop(0, lit ? '#ffe2a8' : '#2a3040'); wl.addColorStop(1, lit ? '#e0a860' : '#10141c'); quadPathN(c, win); c.fillStyle = wl; c.fill();
      if (!lit) { fillQ(insetQ(win, [0, .5, 0, 1]), 'rgba(150,130,120,.65)'); fillQ(insetQ(win, [.5, 1, 0, 1]), 'rgba(140,120,112,.65)'); }
      else { fillQ(insetQ(win, [0, .2, 0, 1]), 'rgba(160,60,50,.85)'); fillQ(insetQ(win, [.8, 1, 0, 1]), 'rgba(160,60,50,.85)'); glow(...bil(win, .5, .5), k * 3.2, '#ffcf8a', .75); lampGlowGround(...cm.P(x0 + 3, 0, FD - 1.5), k * 2.6, k * .5, '#ffcf8a', .25); }
      c.strokeStyle = '#1a1418'; c.lineWidth = 3; quadPathN(c, win); c.stroke(); c.beginPath(); c.moveTo(...bil(win, .5, 0)); c.lineTo(...bil(win, .5, 1)); c.stroke();
      if (f === 1 && r > 4 && rnd(r, 3) > .5 && !lit) { const w2 = bil(win, .5, .5); glow(w2[0], w2[1], k * 1.6, '#9ab8ff', .25 + .1 * Math.sin(t * 7 + r)); } }
    // навесной переход 2 этажа + перила
    const WK = 24.4; fillQ(poly3(cm, [[X0 - .5, 3.5, WK], [-X0 + .5, 3.5, WK], [-X0 + .5, 3.1, WK], [X0 - .5, 3.1, WK]]), '#b8a898', '#1a1418', 2); fillQ(poly3(cm, [[X0 - .5, 3.1, WK], [-X0 + .5, 3.1, WK], [-X0 + .5, 3.1, FD], [X0 - .5, 3.1, FD]]), '#3a322e');
    c.strokeStyle = '#1a1418'; c.lineWidth = Math.max(2, cm.ppm(WK) * .05); for (let x = X0; x <= -X0; x += .45) { c.beginPath(); c.moveTo(...cm.P(x, 3.5, WK)); c.lineTo(...cm.P(x, 4.5, WK)); c.stroke(); } c.lineWidth = Math.max(3, cm.ppm(WK) * .09); c.beginPath(); c.moveTo(...cm.P(X0 - .5, 4.55, WK)); c.lineTo(...cm.P(-X0 + .5, 4.55, WK)); c.stroke();
    for (let r = 0; r <= rooms; r++) { c.lineWidth = Math.max(3, cm.ppm(WK) * .12); c.beginPath(); c.moveTo(...cm.P(X0 + r * rw, 0, WK)); c.lineTo(...cm.P(X0 + r * rw, 3.1, WK)); c.stroke(); }
    // лестница слева
    c.lineWidth = Math.max(2, cm.ppm(WK) * .06); c.beginPath(); c.moveTo(...cm.P(X0 - 1.6, 0, WK)); c.lineTo(...cm.P(X0 - .5, 3.5, WK)); c.stroke(); c.beginPath(); c.moveTo(...cm.P(X0 - 1.6, 1.1, WK)); c.lineTo(...cm.P(X0 - .5, 4.5, WK)); c.stroke();
    // свет у дверей
    for (let r = 0; r < rooms; r++) for (let f = 0; f < 2; f++) glow(...cm.P(X0 + r * rw + 2, f * 3.5 + 2.4, FD), cm.ppm(FD) * 2, '#ffd89a', .35);
  }, { kind: 'motel', big: 1 });
  // неоновая вывеска на столбе справа
  add(17, () => { const D = 17, p = cm.P(13.5, 0, D), k = cm.ppm(D), fl = (Math.sin(t * 31) > .93 ? .3 : 1) * (.9 + .1 * Math.sin(t * 5)), fl2 = Math.sin(t * 2.3) > .8 ? .15 : 1;
    c.fillStyle = '#1a1c22'; c.fillRect(p[0] - k * .14, p[1] - 8 * k, k * .28, 8 * k);
    const bx = [p[0] - 2.8 * k, p[1] - 9.4 * k, 5.6 * k, 2.2 * k]; c.fillStyle = '#14101a'; c.strokeStyle = '#2a2830'; c.lineWidth = k * .1; c.beginPath(); c.roundRect(...bx, k * .2); c.fill(); c.stroke();
    glow(p[0], p[1] - 8.3 * k, k * 6, '#ff3a9a', .45 * fl); text('MOTEL', p[0], p[1] - 8.7 * k, k * 1.45, rgba('#ff5ab0', .55 + .45 * fl), { stroke: 'rgba(120,10,60,.9)' }); text('MOTEL', p[0], p[1] - 8.7 * k, k * 1.45, rgba('#ffd0ea', .5 * fl)); glow(p[0], p[1] - 8.7 * k, k * 3, '#ff7ac0', .4 * fl);
    text('VACANCY', p[0] - k * .2, p[1] - 7.75 * k, k * .55, rgba('#4acaff', .6 * fl2), { stroke: 'rgba(0,30,60,.9)' }); text('NO', p[0] - k * 1.9, p[1] - 7.75 * k, k * .5, rgba('#ff4a3a', .0 + .06), {}); }, { kind: 'neon', big: 1 });
  // фонари стоянки
  for (const X of [-10, 3, 12]) add(19, () => { const D = 19, p = cm.P(X, 0, D), k = cm.ppm(D); c.fillStyle = '#14161c'; c.fillRect(p[0] - k * .08, p[1] - 6.2 * k, k * .16, 6.2 * k); c.fillRect(p[0] - k * .08, p[1] - 6.2 * k, k * .9, k * .1); glow(p[0] + k * .8, p[1] - 6.1 * k, k * 3.2, '#ffd890', .5); lampGlowGround(p[0] + k * .6, p[1], k * 3, k * .5, '#ffd890', .3); }, { kind: 'lamp', big: 1 });
  [[-9, 19.5, '#8a3a2a'], [7.5, 19, '#4a6a8a']].forEach(([X, D, col]) => add(D, () => drawVehicle(cm, hatchback(col), X, D, .04, { light: L, on: {} }), { kind: 'car', big: 1 }));
  // толпа женщин с телефонами и плакатами: единая очередь глубины
  const pts = scatter(g, N, { band: [cm.y(20), 1030], xRange: [-300, 2220], vx: 960, seed: 8, w: 34 * 2.4, minGap: .8 }), SIGNS = ['MARRY ME', 'PICK ME', 'MARRY ME', 'I LOVE YOU', 'PICK ME'], tx = cm.P(((o.curtain ?? 11) % 8) * rw + X0 + 3, 0, FD)[0];
  pts.forEach(p => { const i = p.i, R = 31 * p.s, O = look(i, 6, 'f'), hasSign = rnd(i, 7) < .14, phone = !hasSign && rnd(i, 5) < .6, facing = tx < p.x ? -1 : 1; if (R < 1.2) return;
    st.add(p.z, () => personX(t, p.x, p.y, R, O, { i, phone, facing, mood: rnd(i, 9) > .5 ? 'happy' : 'neutral', look: [facing * R * .12, -R * .1], arms: hasSign ? { armR: [2.5 + Math.sin(t * 3 + i) * .1, .3], armL: [-.2, 0] } : undefined,
      after: hasSign ? signAfter(SIGNS[i % SIGNS.length], rnd(i, 3) > .5 ? '#d8286a' : '#1a1a1e', Math.sin(t * 2 + i) * .06) : undefined }), { kind: 'person', x: p.x, y: p.y, s: p.s }); });
  st.flush();
  c.fillStyle = 'rgba(20,10,40,.12)'; c.fillRect(0, 0, 1920, 1080);
  return { g, cm, horizon: 540, window: (idx) => { const r = idx % 8, f = Math.floor(idx / 8); return cm.P(X0 + r * rw + 3, f * 3.5 + 1.5, FD); } };
}

// ======================= 8. ферма =======================
const SEASON = {
  summer: { sky: ['#5f9ad0', '#b8d4e8', '#f0ead8'], hz: '#dbe4e6', grass: '#6fa04a', f1: '#c9b94a', f2: '#5a9a3c', leaf: ['#4a7a30', '#3a6a28'], road: '#a08a64', roof: '#7a3a2a', barnRoof: '#4a4a50', hills: '#8aa08a' },
  autumn: { sky: ['#6a7a92', '#c4aa94', '#f0c890'], hz: '#d8c4a8', grass: '#8a7a3a', f1: '#b8742a', f2: '#7a5a2a', leaf: ['#c8602a', '#d89a2a'], road: '#7e664a', roof: '#6a3a2a', barnRoof: '#4a4440', hills: '#9a8466' },
  winter: { sky: ['#8c98a6', '#c6ced6', '#e8ecef'], hz: '#e4e9ee', grass: '#e6edf2', f1: '#e2e9ef', f2: '#d2dbe4', leaf: ['#3a3028', '#2a2018'], road: '#9a958c', roof: '#eef2f6', barnRoof: '#eef2f6', hills: '#b8c4d0' } };
function houseModel(col, roof) {
  const win = { glass: [.1, .3, .25, .8] };
  return { foot: [-5.3, 5.3, -4, 4], solids: [
    box(-5, 5, 0, 3.2, -3.5, 3.5, col, { front: { glass: [.08, .24, .3, .85], line: [[.55, 0, .75]], paint: q => { const c = S.c, d = insetQ(q, [.42, .58, 0, .75]); quadPathN(c, d); c.fillStyle = '#5a3a2a'; c.fill(); const w2 = insetQ(q, [.68, .92, .3, .85]); quadPathN(c, w2); c.fillStyle = '#36445a'; c.fill(); c.strokeStyle = '#1a1612'; c.lineWidth = 2; c.stroke(); } }, left: { glass: [.25, .45, .3, .85] }, right: { glass: [.25, .45, .3, .85] }, back: { glass: [.25, .45, .3, .85] } }),
    frustum(3.2, 5.6, [-5.4, 5.4, -4, 4], [-5.4, 5.4, 0, 0], roof, {}), box(2.2, 3, 4.3, 7, -.3, .5, '#8a6a58', {})], wheels: [] };
}
function barnModel(roofC, snow) {
  const red = '#9a2f26', trim = '#efe9dc';
  const paintX = q => { const c = S.c, d = insetQ(q, [.3, .7, 0, .72]); quadPathN(c, d); c.fillStyle = '#7a2420'; c.fill(); c.strokeStyle = trim; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(...d[0]); c.lineTo(...d[2]); c.moveTo(...d[1]); c.lineTo(...d[3]); c.moveTo(...bil(d, .5, 0)); c.lineTo(...bil(d, .5, 1)); c.stroke(); const l = insetQ(q, [.4, .6, .78, .95]); quadPathN(c, l); c.fillStyle = '#4a1a16'; c.fill(); c.strokeStyle = trim; c.stroke(); };
  return { foot: [-6.3, 6.3, -5, 5], solids: [
    box(-6, 6, 0, 5, -4.5, 4.5, red, { front: { paint: paintX }, left: { line: [[.2, 0, 1], [.4, 0, 1], [.6, 0, 1], [.8, 0, 1]] }, right: { line: [[.2, 0, 1], [.4, 0, 1], [.6, 0, 1], [.8, 0, 1]] } }),
    frustum(5, 6.7, [-6.2, 6.2, -5, 5], [-6.2, 6.2, -3.3, 3.3], roofC, {}), frustum(6.7, 8.4, [-6.2, 6.2, -3.3, 3.3], [-6.2, 6.2, 0, 0], roofC, {})], wheels: [] };
}
export function farm(t, o = {}) {
  const c = S.c, sn = SEASON[o.season || 'summer'], win = (o.season === 'winter'), cm = mkCam({ h: 470, vx: 1000, Hc: 1.8 }), g = cm.g, st = stage(), HZ = sn.hz, Dn = cm.D(1100), Df = 800;
  const rc = D => 5 * Math.sin(D / 90) * Math.min(1, D / 45);
  const L = { amb: .5, sun: .7, dir: v3.norm([-.4, .7, -.5]), tint: null, glass: ['#6a8098', '#1a2430'], sh: win ? '#3a4a66' : '#1a2230' };
  vgrad(0, 480, [[0, sn.sky[0]], [.6, sn.sky[1]], [1, sn.sky[2]]]);
  if (o.season !== 'autumn') { c.fillStyle = win ? 'rgba(235,240,245,.7)' : 'rgba(255,255,255,.55)'; for (let i = 0; i < 6; i++) { const x = ((rnd(i, 1) * 2300 + t * 4 * (1 + rnd(i, 2))) % 2300) - 200, y = 50 + rnd(i, 3) * 230; ell(x, y, 160 + rnd(i, 4) * 200, 24 + rnd(i, 5) * 20); c.fill(); } }
  else { c.fillStyle = 'rgba(90,86,96,.35)'; for (let i = 0; i < 7; i++) { const x = ((rnd(i, 1) * 2300 + t * 5) % 2300) - 200; ell(x, 80 + rnd(i, 3) * 200, 240 + rnd(i, 4) * 200, 36 + rnd(i, 5) * 20); c.fill(); } }
  ridge(468, 45, 4, sn.hills, { freq: .004, bot: 490 }); ridge(474, 22, 9, mixC(sn.hills, HZ, .4), { freq: .008, bot: 490 });
  c.fillStyle = mixC(sn.grass, HZ, .5); c.fillRect(0, 470, 1920, 610);
  // поля рядами: полосы по lat, сходящиеся к точке схода
  for (const sd of [-1, 1]) for (let k = 0; k < 24; k++) { const a = sd * (9 + k * 3.2), b = sd * (9 + (k + 1) * 3.2); const q = [cm.P(a, 0, Dn), cm.P(b, 0, Dn), cm.P(b, 0, Df), cm.P(a, 0, Df)]; quadPathN(c, q);
    const gr = c.createLinearGradient(0, 1080, 0, 470), base = k % 2 ? sn.f1 : sn.f2; gr.addColorStop(0, base); gr.addColorStop(.7, mixC(base, HZ, .4)); gr.addColorStop(1, mixC(base, HZ, .88)); c.fillStyle = gr; c.fill(); }
  if (win) { c.strokeStyle = 'rgba(150,170,190,.35)'; c.lineWidth = 2; for (const sd of [-1, 1]) for (let k = 0; k < 24; k++) { const a = sd * (10.6 + k * 3.2); c.beginPath(); c.moveTo(...cm.P(a, 0, Dn)); c.lineTo(...cm.P(a, 0, Df)); c.stroke(); } }
  // грунтовая дорога с извилиной
  const roadPoly = (hw, col, y = 0) => { const L2 = [], R2 = []; for (let i = 0; i <= 50; i++) { const D = Dn + (Df - Dn) * Math.pow(i / 50, 2.2); L2.push(cm.P(rc(D) - hw, y, D)); R2.push(cm.P(rc(D) + hw, y, D)); } c.beginPath(); L2.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); for (let i = R2.length - 1; i >= 0; i--) c.lineTo(...R2[i]); c.closePath(); c.fillStyle = col; c.fill(); };
  roadPoly(3.1, win ? '#c8d2dc' : mixC(sn.road, '#3a2a1a', .3)); roadPoly(2.5, sn.road);
  c.save(); c.beginPath(); for (let i = 0; i <= 50; i++) { const D = Dn + (Df - Dn) * Math.pow(i / 50, 2.2), p = cm.P(rc(D) - 2.5, 0, D); i ? c.lineTo(...p) : c.moveTo(...p); } for (let i = 50; i >= 0; i--) { const D = Dn + (Df - Dn) * Math.pow(i / 50, 2.2); c.lineTo(...cm.P(rc(D) + 2.5, 0, D)); } c.closePath(); c.clip();
  c.strokeStyle = win ? 'rgba(110,120,132,.35)' : 'rgba(40,28,16,.28)'; c.lineWidth = 4; for (const off of [-.9, .9]) { c.beginPath(); for (let i = 0; i <= 50; i++) { const D = Dn + (Df - Dn) * Math.pow(i / 50, 2.2), p = cm.P(rc(D) + off, 0, D); i ? c.lineTo(...p) : c.moveTo(...p); } c.stroke(); } c.restore();
  const hz = c.createLinearGradient(0, 466, 0, 560); hz.addColorStop(0, rgba(HZ, .85)); hz.addColorStop(1, rgba(HZ, 0)); c.fillStyle = hz; c.fillRect(0, 466, 1920, 100);
  const add = (D, fn, info) => st.add(zD(cm, D), fn, { y: cm.y(D), s: cm.s(D), ...info });
  // пыль на горизонте (приближаются машины)
  const cars = o.cars || [], dust = o.dust || 0, cd = p => 12 + Math.pow(1 - clamp(p), 1.7) * 330;
  if (dust > 0) { const far = cars.length ? Math.max(...cars.map(q => cd(q.x))) : 300, pp = cm.P(rc(far), 0, far), k = cm.ppm(far); for (let i = 0; i < 6; i++) { const gx = pp[0] + (i - 2.5) * 26 + Math.sin(t * .4 + i) * 20, gy = pp[1] - 10 - i * 4; const r = 80 + 40 * dust + 15 * i; const gr = c.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, rgba('#c8b090', .5 * dust)); gr.addColorStop(1, rgba('#c8b090', 0)); c.fillStyle = gr; c.fillRect(gx - r, gy - r, r * 2, r * 2); } }
  // забор вдоль дороги слева
  for (let i = 0; i < 40; i++) { const D = 7 + i * 4.5, X = rc(D) - 4.4; add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D), n = cm.P(rc(D + 4.5) - 4.4, 0, D + 4.5), nk = cm.ppm(D + 4.5), col = hazeC(win ? '#8a7a68' : '#6a5238', D, 260, HZ, .6); c.fillStyle = col; c.fillRect(p[0] - k * .06, p[1] - 1.2 * k, k * .12, 1.2 * k);
    c.strokeStyle = col; c.lineWidth = Math.max(1, k * .05); for (const hh of [1.0, .6]) { c.beginPath(); c.moveTo(p[0], p[1] - hh * k); c.lineTo(n[0], n[1] - hh * nk); c.stroke(); } if (win) { c.fillStyle = 'rgba(250,252,255,.9)'; c.fillRect(p[0] - k * .08, p[1] - 1.26 * k, k * .16, k * .08); } }, { kind: 'fence', small: 1 }); }
  // деревья
  const leaf = (i) => win ? sn.leaf[0] : sn.leaf[i % 2];
  [[-12, 18, 8], [-9, 60, 9], [14, 24, 9], [24, 70, 10], [-28, 50, 10], [30, 36, 8], [-6, 90, 9], [12, 100, 8], [-18, 110, 10], [18, 130, 9], [-30, 90, 10], [8, 160, 9], [-10, 200, 9], [26, 200, 9]].forEach(([X, D, h], i) => add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D);
    if (win) { c.strokeStyle = hazeC('#3a3028', D, 260, HZ, .5); c.lineWidth = Math.max(1.5, k * .2); c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0], p[1] - h * k * .45); c.stroke(); for (let b = 0; b < 7; b++) { const a = -1.2 + b * .4, ln = h * k * (.3 + rnd(b + i, 3) * .22); c.lineWidth = Math.max(1, k * .09); c.beginPath(); c.moveTo(p[0], p[1] - h * k * (.4 + rnd(b, 4) * .12)); c.lineTo(p[0] + Math.sin(a) * ln, p[1] - h * k * .45 - Math.cos(a) * ln); c.stroke(); } }
    else oak(t, p[0], p[1], h * k, hazeC(leaf(i), D, 260, HZ, .55), hazeC(leaf(i + 1), D, 260, HZ, .55), hazeC('#3a2a1c', D, 260, HZ, .5)); }, { kind: 'tree', small: 1 }));
  // дом, амбар, силос, ветряк, тюки
  add(36, () => drawVehicle(cm, houseModel(win ? '#e6e2da' : '#e8dcc2', sn.roof), -19, 36, Math.PI - .55, { light: { ...L, tint: [HZ, .25] }, noShadow: false }), { kind: 'house', big: 1 });
  add(46, () => drawVehicle(cm, barnModel(sn.barnRoof), 17, 46, Math.PI + .5, { light: { ...L, tint: [HZ, .25] } }), { kind: 'barn', big: 1 });
  add(52, () => { const p = cm.P(8.5, 0, 56), k = cm.ppm(56); shade(() => { c.beginPath(); c.rect(p[0] - 1.8 * k, p[1] - 11 * k, 3.6 * k, 11 * k); c.moveTo(p[0] - 1.8 * k, p[1] - 11 * k); c.ellipse(p[0], p[1] - 11 * k, 1.8 * k, 1.4 * k, 0, Math.PI, TAU); }, hazeC(win ? '#d8dde2' : '#c8ccd0', 56, 260, HZ, .3), { bbox: [p[0] - 1.8 * k, p[1] - 12.4 * k, 3.6 * k, 12.4 * k], lx: -1, ly: 0, light: .2, dark: -.4, spec: 0, line: Math.max(1.5, k * .05) });
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = Math.max(1, k * .04); for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(p[0] - 1.8 * k, p[1] - i * 2 * k); c.lineTo(p[0] + 1.8 * k, p[1] - i * 2 * k); c.stroke(); } }, { kind: 'silo', big: 1 });
  add(95, () => { const p = cm.P(30, 0, 95), k = cm.ppm(95), top = [p[0], p[1] - 13 * k]; c.strokeStyle = hazeC('#5a5e66', 95, 260, HZ, .4); c.lineWidth = Math.max(1.5, k * .15); c.beginPath(); c.moveTo(p[0] - 1.2 * k, p[1]); c.lineTo(top[0], top[1]); c.lineTo(p[0] + 1.2 * k, p[1]); c.stroke();
    c.save(); c.translate(...top); c.rotate(t * .9); c.lineWidth = Math.max(1, k * .12); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -3.6 * k); c.stroke(); } c.beginPath(); c.arc(0, 0, 3.6 * k, 0, TAU); c.stroke(); c.restore(); }, { kind: 'windmill', big: 1 });
  [[-14, 22], [-8, 28], [11, 34], [-24, 44]].forEach(([X, D], i) => add(D, () => { if (win) { } const p = cm.P(X, 0, D), k = cm.ppm(D), r = 1.0 * k; contactShadow(p[0] + r * .3, p[1], r * 3, 0, .35); shade(() => { c.beginPath(); c.ellipse(p[0], p[1] - r, r, r, 0, 0, TAU); }, hazeC(win ? '#eef2f6' : '#c8a84a', D, 260, HZ, .3), { bbox: [p[0] - r, p[1] - 2 * r, 2 * r, 2 * r], lx: -.6, ly: -.7, light: .25, dark: -.45, spec: 0, line: Math.max(1.5, k * .04) });
    c.strokeStyle = 'rgba(60,40,10,.35)'; c.lineWidth = Math.max(1, k * .03); c.beginPath(); for (let a = 0; a < 7; a += .2) { const rr2 = a * r * .13; a ? c.lineTo(p[0] + Math.cos(a * 2) * rr2, p[1] - r + Math.sin(a * 2) * rr2) : c.moveTo(p[0], p[1] - r); } c.stroke(); }, { kind: 'bale', small: 1 }));
  // чёрные внедорожники по дороге, пыль за ними
  cars.forEach((q, i) => { const D = cd(q.x), X = rc(D) + .9 * (1 - clamp(q.x) * .0) - (i % 2) * .0 + (i % 2 ? .6 : 0);
    if (dust > 0) add(D + 2.5, () => { const p = cm.P(X, 0, D + 4), k = cm.ppm(D + 4); smokeStream(t, p[0], p[1] - k * .4, { n: 14, dx: k * .6, dy: -k * 2.6, size: k * 1.6, col: '196,170,130', a: .5 * dust, P: 2.6, seed: 3 + i, drift: k * 1.2 }); }, { kind: 'dust', small: 1 });
    add(D, () => { drawVehicle(cm, suvModel('#101216'), X, D, Math.PI + Math.sin(D * .02) * .02, { light: { ...L, tint: [HZ, clamp(D / 300) * .5] }, bob: Math.sin(t * 11 + i * 2) * .015, on: { head: 1, tail: 0 }, rot: 0 }); }, { kind: 'suv', big: 1 }); });
  st.flush();
  if (win) snow(t, { n: 140, a: .8, wind: 30, speed: 60 });
  return { g, cm, horizon: 470, rc };
}

// ======================= 9. ночная просёлочная дорога =======================
export function roadNight(t, o = {}) {
  const c = S.c, v = o.speed ?? 14, trav = t * v, cm = mkCam({ h: 440, vx: 960, Hc: 3.0 }), g = cm.g, st = stage(), Dn = cm.D(1100), Df = 400;
  vgrad(0, 450, [[0, '#02040a'], [.6, '#0a1430'], [1, '#18284a']]); stars(t, 0, 0, 1920, 420, { n: 300 }); glow(1500, 130, 260, '#8aa8d8', .3); c.fillStyle = '#e8eeff'; ell(1500, 130, 30, 30); c.fill();
  ridge(440, 60, 5, '#0a1220', { freq: .004, bot: 450 });
  c.fillStyle = '#04070c'; c.fillRect(0, 440, 1920, 640);
  roadStrips(cm, -3.2, 3.2, Dn, Df, D => mixC('#1a1e28', '#02030a', clamp(D / 120)), 0, 0, 0, 40);
  const Hp = pickupModel('#8a2f26'), PD = 12.5, hx = [-.7, .7];
  // свет фар: пятно на асфальте + конус в воздухе
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const x of hx) { const a = cm.P(x, .75, PD + 2.7), L1 = cm.P(x - .3, 0, PD + 3), R1 = cm.P(x + .3, 0, PD + 3), L2 = cm.P(x - 3.2, 0, PD + 70), R2 = cm.P(x + 3.2, 0, PD + 70);
    const gr = c.createLinearGradient(0, 800, 0, 450); gr.addColorStop(0, 'rgba(255,240,190,.75)'); gr.addColorStop(.4, 'rgba(255,240,190,.5)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = gr; quadPathN(c, [L1, R1, R2, L2]); c.fill(); lampGlowGround(...cm.P(x * 1.5, 0, PD + 24), 300, 120, '#fff0c0', .5);
    const air = c.createLinearGradient(...a, ...cm.P(x, 1.3, PD + 60)); air.addColorStop(0, 'rgba(255,244,210,.35)'); air.addColorStop(1, 'rgba(255,244,210,0)'); c.fillStyle = air; c.beginPath(); c.moveTo(...a); c.lineTo(...cm.P(x - 3.2, 3.2, PD + 60)); c.lineTo(...cm.P(x + 3.2, .0, PD + 60)); c.closePath(); c.fill(); }
  c.restore();
  // разметка, едет к камере
  const lm = (a, b, d0, d1, col, al) => { const q = quadW(cm, a, b, Math.max(Dn, d0), d1); if (d1 <= Dn) return; quadPathN(c, q); c.fillStyle = col; c.globalAlpha = al; c.fill(); c.globalAlpha = 1; };
  for (let k = -2; k < 45; k++) { const d0 = k * 9 - (trav % 9), d1 = d0 + 3.6, m = (d0 + d1) / 2, lit = clamp(1 - Math.max(0, m - PD - 6) / 70) * (m > PD + 2 ? 1 : .0) + (m < PD ? .1 : 0); if (d1 < Dn) continue; lm(-.08, .08, d0, d1, '#e8c860', .08 + .85 * lit); }
  for (const sd of [-3.0, 2.85]) for (let k = -2; k < 70; k++) { const d0 = k * 6 - (trav % 6) * 0, d1 = d0 + 6, m = (d0 + d1) / 2; if (m < PD + 3 && m > 1) { } const lit = m > PD + 2 ? clamp(1 - (m - PD) / 80) : .08; lm(sd, sd + .12, Math.max(Dn, d0), d1, '#e8e8e0', .05 + .8 * lit); }
  // деревья-силуэты вдоль, зацикленные по пути
  const add = (D, fn, info) => st.add(zD(cm, D), fn, { y: cm.y(D), s: cm.s(D), ...info });
  const NT = 46, SP = 9, LOOP = NT * SP;
  for (let i = 0; i < NT; i++) for (const sd of [-1, 1]) { const D0 = i * SP + rnd(i * 2 + (sd > 0), 3) * 6, D = ((D0 - trav) % LOOP + LOOP) % LOOP + 3, X = sd * (4.6 + rnd(i * 3 + (sd > 0), 4) * 7 + (i % 3) * 2.5), h = 8 + rnd(i * 5 + (sd > 0), 5) * 9; if (D > 360) continue;
    add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D), lit = D > PD + 2 ? clamp(1 - Math.abs(X) / 6) * clamp(1 - (D - PD) / 60) : 0; pine(t, p[0], p[1], h * k, mixC('#050b0f', '#2a4a3a', lit * .6), mixC('#02060a', '#1a3328', lit * .6)); }, { kind: 'tree', small: 1 }); }
  // отражатели на столбиках
  for (let i = 0; i < 30; i++) for (const sd of [-1, 1]) { const D = ((i * 16 - trav) % 480 + 480) % 480 + 3; add(D, () => { const p = cm.P(sd * 3.6, 0, D), k = cm.ppm(D), lit = D > PD + 2 ? clamp(1 - (D - PD) / 70) : 0; c.fillStyle = '#1a1c20'; c.fillRect(p[0] - k * .04, p[1] - k * .9, k * .08, k * .9); c.fillStyle = `rgba(255,${sd > 0 ? 80 : 190},60,${.2 + .8 * lit})`; c.fillRect(p[0] - k * .06, p[1] - k * .85, k * .12, k * .2); glow(p[0], p[1] - k * .75, k * .6, sd > 0 ? '#ff5a3a' : '#ffd070', .7 * lit); }, { kind: 'post', small: 1 }); }
  // пикап сзади: стоп-сигналы, лёгкая тряска
  add(PD, () => { const brake = o.brake ?? .75; drawVehicle(cm, Hp, 0, PD, 0, { light: { amb: .26, sun: .08, dir: v3.norm([0, .3, 1]), tint: ['#0a1020', .2], glass: ['#2a3a50', '#05080e'], sh: '#05070e' }, bob: Math.sin(t * 13) * .006 + Math.sin(t * 5.3) * .008, on: { tail: .6 + .4 * brake, head: 0 }, rot: 0, noShadow: true });
    lampGlowGround(...cm.P(0, 0, PD - 1.4), 340, 90, '#ff3a20', .35); const ep = cm.P(.6, .3, PD - 2.8); smokeStream(t, ep[0], ep[1], { n: 8, dx: -60, dy: -20, size: 9, col: '120,125,140', a: .18, P: 1.6, seed: 4 }); }, { kind: 'pickup', big: 1 });
  st.flush();
  // пыль и мошки в лучах
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const D = ((i * 5.3 - trav * 1.0) % 70 + 70) % 70 + PD + 4, X = (rnd(i, 3) - .5) * 5, p = cm.P(X, .3 + rnd(i, 4) * 1.4, D); c.fillStyle = `rgba(255,244,210,${.5 * clamp(1 - (D - PD) / 70)})`; ell(...p, 1.6, 1.6); c.fill(); } c.restore();
  return { g, cm, horizon: 470 };
}

// ======================= 10. рекламный щит =======================
export function billboard(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 560, vx: 1150, Hc: 1.7, x: 0 }), g = cm.g, st = stage(), dusk = o.dusk ?? .55, amount = o.amount || '$20,000,000', peel = clamp(o.peel || 0), HZ = mixC('#e8d8c0', '#6a5a7a', dusk * .6);
  const sk = skyNight(.15 + dusk * .35); vgrad(0, 570, [[0, sk[0]], [.6, sk[1]], [1, sk[2]]]);
  c.fillStyle = `rgba(255,255,255,${.4 - dusk * .2})`; for (let i = 0; i < 6; i++) { const x = ((rnd(i, 1) * 2300 + t * 4) % 2300) - 200; ell(x, 70 + rnd(i, 3) * 260, 180 + rnd(i, 4) * 200, 26 + rnd(i, 5) * 18); c.fill(); }
  if (dusk > .3) stars(t, 0, 0, 1920, 200, { n: 80, a: dusk - .3 });
  ridge(555, 60, 12, mixC('#7a8a8a', '#2a2a40', dusk), { freq: .004, bot: 580 });
  const Dn = cm.D(1100); c.fillStyle = mixC('#6a8a4a', '#2a3a2a', dusk * .7); c.fillRect(0, 560, 1920, 520);
  roadStrips(cm, 4, 11.5, Dn, 700, D => mixC(hazeC('#585b62', D, 300, '#bcb6ae', .6), '#1a1c26', dusk * .6), 0, 0, 0, 40);
  roadStrips(cm, 3.7, 4, Dn, 700, D => '#d8d4c4', 0, 0, 0, 12); roadStrips(cm, 11.5, 11.8, Dn, 700, D => '#d8d4c4', 0, 0, 0, 12);
  for (let k = 0; k < 40; k++) { const d0 = 5 + k * 9; fillQ(quadW(cm, 7.6, 7.84, d0, d0 + 3.5), mixC('#e8c860', '#6a5a30', dusk * .4)); }
  const add = (D, fn, info) => st.add(zD(cm, D), fn, { y: cm.y(D), s: cm.s(D), ...info });
  // щит: углы на плоскости с наклоном yaw
  const Xc = -3.5, Dc = 14, hw = 6, yaw = .28, y0 = 3.6, y1 = 8.2, pc = u => [Xc + u * Math.cos(yaw), 0, Dc + u * Math.sin(yaw)];
  const corner = (u, y) => { const p = pc(u); return cm.P(p[0], y, p[2]); };
  add(Dc + 2, () => { for (const u of [-3.6, 3.6]) { const a = pc(u), p = cm.P(a[0], 0, a[2]), k = cm.ppm(a[2]); shade(() => { c.beginPath(); c.rect(p[0] - k * .22, p[1] - y0 * k - k * .2, k * .44, y0 * k + k * .2); }, '#5a5e66', { bbox: [p[0] - k * .22, p[1] - y0 * k, k * .44, y0 * k], lx: -1, ly: 0, light: .25, dark: -.5, spec: 0, line: Math.max(1.5, k * .03) }); contactShadow(p[0], p[1], k * 1.4, 0, .4); } }, { kind: 'post', big: 1 });
  add(Dc, () => {
    const TL = corner(-hw, y1), TR = corner(hw, y1), BL = corner(-hw, y0), BR = corner(hw, y0);
    // помост, перила снизу
    c.strokeStyle = '#2a2d33'; c.lineWidth = Math.max(2, cm.ppm(Dc) * .07); const ca = corner(-hw, y0 - .1), cb = corner(hw, y0 - .1); c.beginPath(); c.moveTo(...ca); c.lineTo(...cb); c.stroke();
    // рама и плакат: рисуем в локальных координатах 1200x460
    const Wu = 1200, Hu = 460; c.save(); c.transform((TR[0] - TL[0]) / Wu, (TR[1] - TL[1]) / Wu, (BL[0] - TL[0]) / Hu, (BL[1] - TL[1]) / Hu, TL[0], TL[1]);
    c.fillStyle = '#16213a'; c.fillRect(-14, -14, Wu + 28, Hu + 28);
    const poster = () => { c.fillStyle = '#f3e6bc'; c.fillRect(0, 0, Wu, Hu);
      c.save(); c.beginPath(); c.rect(0, 0, 470, Hu); c.clip(); c.fillStyle = '#b3261e'; c.fillRect(0, 0, 470, Hu); c.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = 8; yy < Hu; yy += 20) for (let xx = (yy / 20 % 2) * 10; xx < 470; xx += 20) { const d = Math.hypot(xx - 235, yy - 200) / 330; c.beginPath(); c.arc(xx, yy, 2 + d * 5, 0, TAU); c.fill(); }
      // силуэт: голова и плечи, без лица
      c.fillStyle = '#12121a'; c.beginPath(); c.moveTo(40, Hu + 10); c.bezierCurveTo(40, 340, 110, 320, 180, 300); c.lineTo(190, 270); c.bezierCurveTo(130, 250, 130, 120, 235, 108); c.bezierCurveTo(340, 120, 340, 250, 280, 270); c.lineTo(290, 300); c.bezierCurveTo(360, 320, 430, 340, 430, Hu + 10); c.closePath(); c.fill();
      c.fillStyle = '#e8c860'; c.font = '120px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 235, 205); c.restore();
      c.fillStyle = '#12121a'; c.font = '104px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('REWARD', 835, 82);
      c.fillStyle = '#b3261e'; c.font = '150px Anton'; c.fillText(amount, 835, 236, 690); c.strokeStyle = '#12121a'; c.lineWidth = 4; c.strokeText(amount, 835, 236, 690);
      c.fillStyle = '#12121a'; c.font = '50px Anton'; c.fillText('FIND THE LAST MAN ON EARTH', 835, 370, 690); c.fillStyle = '#b3261e'; c.fillRect(500, 405, 670, 6);
      // старение: пятна, складки, выцветание
      c.fillStyle = 'rgba(80,60,30,.07)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(rnd(i, 1) * Wu, rnd(i, 2) * Hu, 40 + rnd(i, 3) * 120, 20 + rnd(i, 4) * 50, 0, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 2; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(i * 300 + 20, 0); c.lineTo(i * 300 - 10, Hu); c.stroke(); } };
    if (peel > 0) { const s = 40 + peel * 330, A = [Wu - s * 1.5, Hu], B = [Wu, Hu - s], dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
      // под плакатом — старая выцветшая реклама
      c.fillStyle = '#7f90a8'; c.fillRect(0, 0, Wu, Hu); c.fillStyle = 'rgba(255,255,255,.3)'; c.font = '90px Anton'; c.textAlign = 'center'; c.fillText('VISIT', 900, 330); c.fillText('LAKE ELMO', 900, 410);
      c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(Wu, 0); c.lineTo(B[0], B[1]); c.lineTo(A[0], A[1]); c.lineTo(0, Hu); c.closePath(); c.clip(); poster(); c.restore();
      const flut = Math.sin(t * 2.6) * 10 * peel, cc = [Wu, Hu], d = (cc[0] - A[0]) * nx + (cc[1] - A[1]) * ny, Cp = [cc[0] - 2 * d * nx + flut, cc[1] - 2 * d * ny - flut * .6];
      c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.moveTo(A[0] + 8, A[1] + 8); c.lineTo(B[0] + 8, B[1] + 8); c.lineTo(Cp[0] + 14, Cp[1] + 14); c.closePath(); c.fill();
      const fg = c.createLinearGradient(A[0], A[1], Cp[0], Cp[1]); fg.addColorStop(0, '#cfc6ae'); fg.addColorStop(1, '#efe6cc'); c.fillStyle = fg; c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.lineTo(...Cp); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.stroke(); }
    else poster();
    c.strokeStyle = '#2a3a5a'; c.lineWidth = 18; c.strokeRect(0, 0, Wu, Hu); c.restore();
    // прожекторы на кронштейнах: на закате горят
    for (const u of [-4.2, -1.4, 1.4, 4.2]) { const p = pc(u), a = cm.P(p[0], y1 + .15, p[2]), b = cm.P(p[0], y1 + 1.2, p[2] - .9), k = cm.ppm(Dc); c.strokeStyle = '#1a1c22'; c.lineWidth = Math.max(2, k * .06); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.fillStyle = '#2a2d33'; c.beginPath(); c.roundRect(b[0] - k * .22, b[1] - k * .1, k * .44, k * .2, 3); c.fill(); if (dusk > .25) { glow(b[0], b[1] + k * .1, k * 1.2, '#fff2c8', dusk * 1.1); } }
    if (dusk > .25) { const g2 = c.createLinearGradient(0, TL[1], 0, BL[1]); g2.addColorStop(0, `rgba(255,240,200,${.16 * dusk})`); g2.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g2; quadPathN(c, [TL, TR, BR, BL]); c.fill(); }
  }, { kind: 'board', big: 1 });
  // фонари/столбы и далёкие брошенные машины на шоссе
  [[22, '#4a6a8a', 0], [48, '#8a3a2a', Math.PI], [80, '#c8c4b8', 0.04]].forEach(([D, col, yaw]) => add(D, () => drawVehicle(cm, hatchback(col), yaw > 1 ? 9.2 : 6.2, D, yaw, { light: { amb: .5 - dusk * .2, sun: .6, dir: v3.norm([-.4, .7, -.5]), tint: [HZ, .3 + dusk * .3], glass: ['#6a8098', '#1a2430'] }, on: {} }), { kind: 'car', big: 1 }));
  for (let i = 0; i < 12; i++) add(10 + i * 35, () => { const D = 10 + i * 35, p = cm.P(12.6, 0, D), k = cm.ppm(D); c.fillStyle = hazeC('#3a2c20', D, 300, HZ, .4); c.fillRect(p[0] - k * .12, p[1] - 9 * k, k * .24, 9 * k); c.fillRect(p[0] - k * 1.1, p[1] - 8.7 * k, k * 2.2, k * .13); }, { kind: 'pole', big: 1 });
  [[-14, 30, 8], [-22, 55, 9], [-9, 70, 8]].forEach(([X, D, h]) => add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D); oak(t, p[0], p[1], h * k, mixC('#4a7a30', '#1a2a1a', dusk * .7), mixC('#2f5420', '#0a140a', dusk * .7)); }, { kind: 'tree', small: 1 }));
  st.flush();
  c.fillStyle = `rgba(30,16,50,${.2 * dusk})`; c.fillRect(0, 0, 1920, 1080);
  return { g, cm, horizon: 560 };
}

// ======================= 11. остров с подлодкой =======================
function addPersonAt(st, cm, t, X, Y, D, i, o = {}) {
  const s = cm.s(D), R = (o.R0 || 36) * s; if (R < 1) return; const p = cm.P(X, Y, D), O = look(i, o.seed || 1, o.sex || 'm'); if (o.top) { O.top = o.top; O.topSh = shadeC(o.top, -.3); }
  st.add(zD(cm, D), () => personX(t, p[0], p[1], R, O, { i, ...o, look: [(o.facing || 1) * R * .12, 0] }), { kind: 'person', x: p[0], y: p[1], s });
}
export function island(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 470, vx: 1000, Hc: 2.0, x: 0 }), g = cm.g, st = stage(), sea = (D) => mixC('#7c98a4', '#18394a', clamp(1 - D / 120) ** .8);
  vgrad(0, 480, [[0, '#8a9aa8'], [.55, '#c6ced2'], [1, '#e4e8ea']]); c.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 7; i++) { const x = ((rnd(i, 1) * 2300 + t * 6) % 2300) - 200; ell(x, 60 + rnd(i, 3) * 260, 200 + rnd(i, 4) * 200, 26 + rnd(i, 5) * 20); c.fill(); }
  // море: градиент по глубине (дальше светлее) + волны, масштаб растёт к зрителю
  { const gr = c.createLinearGradient(0, 470, 0, 1080); for (let i = 0; i <= 12; i++) { const y = 470 + i * 50.8, D = cm.D(Math.max(472, y)); gr.addColorStop(i / 12, sea(D)); } c.fillStyle = gr; c.fillRect(0, 468, 1920, 620); }
  for (let k = 0; k < 46; k++) { const D = 11 * Math.pow(1.085, k), y = cm.y(D), ppm = cm.ppm(D); if (y > 1100 || D > 900) continue; c.strokeStyle = `rgba(230,240,245,${.12 + .1 * clamp(1 - D / 200)})`; c.lineWidth = Math.max(1, ppm * .1); c.beginPath(); for (let x = -20; x <= 1940; x += Math.max(6, ppm * .6)) { const yy = y + Math.sin(x * .5 / Math.max(1, ppm) + t * 1.3 + k * 1.7) * ppm * .12 + Math.sin(x * .13 / Math.max(1, ppm) - t * .9 + k) * ppm * .1; x === -20 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
  // далёкие скалы-острова
  for (const [x, w, h] of [[140, 220, 26], [1700, 280, 32], [1450, 120, 14]]) { c.fillStyle = '#6a7a84'; c.beginPath(); c.moveTo(x - w, 472); c.lineTo(x - w * .5, 472 - h); c.lineTo(x - w * .1, 472 - h * 1.2); c.lineTo(x + w * .4, 472 - h * .7); c.lineTo(x + w, 472); c.fill(); }
  const add = (D, fn, info) => st.add(zD(cm, D), fn, { y: cm.y(D), s: cm.s(D), ...info });
  const L = { amb: .5, sun: .55, dir: v3.norm([-.4, .7, -.5]), tint: ['#a8b8c4', .12], glass: ['#4a5a68', '#10161c'], sh: '#1a2230' };
  // подлодка: корпус параллельно кадру на D=34, рубка, перископы
  add(34, () => { const D = 34, k = cm.ppm(D), wl = cm.y(D), bob = Math.sin(t * .9) * k * .06, top = wl - 3.4 * k + bob, hull = () => { c.beginPath(); c.moveTo(140, wl + k * .3); c.bezierCurveTo(90, wl - k * 1.2, 120, top + k * 1.3, 260, top + k * .7); c.bezierCurveTo(500, top - k * .05, 1500, top, 1980, top + k * .9); c.lineTo(1980, wl + k * .3); c.closePath(); };
    shade(hull, '#2a3238', { bbox: [90, top, 1900, wl - top + k * .3], lx: -.2, ly: -1, light: .22, dark: -.55, spec: .12, line: Math.max(2, k * .06) });
    c.save(); hull(); c.clip(); c.fillStyle = 'rgba(180,200,215,.12)'; c.fillRect(90, top + k * .2, 1900, k * .25); c.fillStyle = 'rgba(10,14,18,.5)'; c.fillRect(90, wl - k * .8, 1900, k * .9);   // водяная линия, чёрный низ
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = Math.max(1.5, k * .04); for (let x = 200; x < 1950; x += k * 2.4) { c.beginPath(); c.moveTo(x, top + k * .5); c.lineTo(x, wl); c.stroke(); } c.restore();
    c.fillStyle = '#12161a'; for (let x = 300; x < 1900; x += k * 6.5) { c.beginPath(); c.roundRect(x, top + k * .38, k * .9, k * .2, 3); c.fill(); }   // люки
    // рубка
    const sx = 1180, sw = 5.6 * k, sh = 6.2 * k, sy = top + k * .5 + bob * 0; shade(() => { c.beginPath(); c.moveTo(sx - sw / 2, sy); c.lineTo(sx - sw * .42, sy - sh); c.quadraticCurveTo(sx - sw * .35, sy - sh - k * .5, sx - sw * .2, sy - sh - k * .5); c.lineTo(sx + sw * .3, sy - sh - k * .5); c.lineTo(sx + sw * .5, sy - sh * .5); c.lineTo(sx + sw / 2, sy); c.closePath(); },
      '#323a42', { bbox: [sx - sw / 2, sy - sh - k * .5, sw, sh + k * .5], lx: -.3, ly: -1, light: .25, dark: -.55, spec: .12, line: Math.max(2, k * .06) });
    c.fillStyle = '#12161a'; for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(sx - sw * .3 + i * sw * .22, sy - sh * .78, k * .55, k * .45, 3); c.fill(); } text('K-52', sx, sy - sh * .35, k * .9, '#cfd6da', {});
    c.strokeStyle = '#1a1e22'; c.lineWidth = Math.max(2, k * .12); c.beginPath(); c.moveTo(sx - sw * .08, sy - sh - k * .5); c.lineTo(sx - sw * .08, sy - sh - k * 2.6); c.moveTo(sx + sw * .12, sy - sh - k * .5); c.lineTo(sx + sw * .12, sy - sh - k * 1.9); c.stroke(); c.fillStyle = '#1a1e22'; c.fillRect(sx - sw * .08 - k * .15, sy - sh - k * 2.7, k * .55, k * .2);
    c.fillStyle = '#242a30'; c.beginPath(); c.moveTo(sx - sw * .5, sy - sh * .35); c.lineTo(sx - sw * 1.0, sy - sh * .25); c.lineTo(sx - sw * .5, sy - sh * .1); c.fill();
    // пена и тень на воде, швартовые канаты к пирсу
    c.fillStyle = 'rgba(235,245,250,.5)'; for (let x = 110; x < 1960; x += 10) { c.beginPath(); ell(x, wl + Math.sin(x * .05 + t * 2) * k * .04, 12, k * .09); c.fill(); }
    c.strokeStyle = '#1a1c20'; c.lineWidth = Math.max(2, k * .05); for (const bx of [1040, 1360]) { const p = cm.P(4.6, 1.2, 33), q = cm.P(4.6, 1.2, 33); c.beginPath(); c.moveTo(bx, top + k * .6); c.quadraticCurveTo((bx + p[0]) / 2, wl - k * .2, p[0] + (bx > 1200 ? 140 : -60), p[1]); c.stroke(); } }, { kind: 'sub', big: 1 });
  // пирс: настил над водой, сваи, борт; идёт от берега к лодке
  add(20, () => { const Y = 1.0, X0 = 3.0, X1 = 6.2, Da = 6.6, Db = 33.2, deck = quadW(cm, X0, X1, Da, Db, Y);
    fillQ(poly3(cm, [[X0, 0, Da], [X0, 0, Db], [X0, Y, Db], [X0, Y, Da]]), '#3a3228', '#14100c', 2);   // боковая стенка слева (видна камере)
    fillQ(deck, '#8a7658', '#2a2218', 2);
    c.strokeStyle = 'rgba(40,30,20,.55)'; c.lineWidth = 1.5; for (let d = Da; d < Db; d += .7) { c.beginPath(); c.moveTo(...cm.P(X0, Y, d)); c.lineTo(...cm.P(X1, Y, d)); c.stroke(); }
    for (let d = Da + 1; d < Db; d += 3.2) { const p = cm.P(X0 - .05, 0, d), q = cm.P(X0 - .05, Y + .8, d); c.strokeStyle = '#2a2218'; c.lineWidth = Math.max(2, cm.ppm(d) * .22); c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); c.fillStyle = 'rgba(235,245,250,.35)'; ell(p[0], p[1], cm.ppm(d) * .34, cm.ppm(d) * .09); c.fill(); }
    for (const d of [10, 20, 30]) { const p = cm.P(X0 + .3, Y, d), k = cm.ppm(d); c.fillStyle = '#c8a020'; c.fillRect(p[0] - k * .12, p[1] - k * .5, k * .24, k * .5); } }, { kind: 'pier', big: 1 });
  // скалы переднего плана и обрыв справа (берег, на котором стоим)
  const rockShelf = () => { c.beginPath(); c.moveTo(-20, 1100); c.lineTo(-20, cm.y(7) + 8); for (let x = -20; x <= 2000; x += 40) c.lineTo(x, cm.y(7 + Math.max(0, x - 1500) * .002) + noise1(x * .02, 4) * 14 + (x < 400 ? (400 - x) * -.08 : 0)); c.lineTo(2000, 1100); c.closePath(); };
  add(5.5, () => { c.save(); rockShelf(); const gg = c.createLinearGradient(0, 700, 0, 1080); gg.addColorStop(0, '#4a4f55'); gg.addColorStop(1, '#2a2d32'); c.fillStyle = gg; c.fill(); c.clip(); c.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 60; i++) { const x = rnd(i, 1) * 1920, y = 740 + rnd(i, 2) * 340, w = 30 + rnd(i, 3) * 160; c.beginPath(); c.ellipse(x, y, w, w * .12, 0, 0, TAU); c.fill(); } c.fillStyle = 'rgba(210,225,235,.1)'; for (let i = 0; i < 40; i++) { const x = rnd(i, 4) * 1920, y = 740 + rnd(i, 5) * 340; c.beginPath(); c.ellipse(x, y, 20 + rnd(i, 6) * 60, 3, 0, 0, TAU); c.fill(); } c.restore(); c.strokeStyle = 'rgba(235,245,250,.5)'; c.lineWidth = 4; c.beginPath(); for (let x = -20; x <= 2000; x += 40) { const yy = cm.y(7 + Math.max(0, x - 1500) * .002) + noise1(x * .02, 4) * 14 + (x < 400 ? (400 - x) * -.08 : 0); x === -20 ? c.moveTo(x, yy - 4) : c.lineTo(x, yy - 4); } c.stroke(); }, { kind: 'shore', big: 1 });
  add(9, () => { for (const [x, y, w, h, tn] of [[1720, 640, 300, 210, '#3c4248'], [1500, 690, 160, 100, '#464c52'], [1850, 600, 160, 380, '#343a40']]) shade(() => { c.beginPath(); c.moveTo(x - w * .5, y + h * .2); c.lineTo(x - w * .4, y - h * .5); c.lineTo(x - w * .1, y - h); c.lineTo(x + w * .3, y - h * .9); c.lineTo(x + w * .5, y - h * .3); c.lineTo(x + w * .55, y + h * .2); c.closePath(); }, tn, { bbox: [x - w * .5, y - h, w * 1.1, h * 1.2], lx: -.7, ly: -.6, light: .25, dark: -.5, spec: 0, line: 3 }); }, { kind: 'rock', big: 1 });
  // скалистый мыс слева: стоять можно на его вершине (Y = 1.4)
  add(24, () => { const X0 = -17, X1 = -4.5, D0 = 12.5, D1 = 24, Yt = 1.4, pts = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12, X = lerp(X0, X1, u), yy = Yt * (1 - Math.pow(Math.abs(u - .55) * 1.1, 2.4)) + (i % 2 ? .2 : 0) * (0 < i && i < 12); pts.push(cm.P(X, Math.max(0, yy) + noise1(i * 1.3, 2) * .08, D0)); }
    c.beginPath(); c.moveTo(...cm.P(X0, 0, D0)); pts.forEach(p => c.lineTo(...p)); c.lineTo(...cm.P(X1, 0, D0)); c.closePath(); c.fillStyle = '#3e444b'; c.fill(); c.strokeStyle = '#1a1e22'; c.lineWidth = 3; c.stroke();
    fillQ(poly3(cm, [[X0, Yt * .35, D0], [X1, Yt * .35, D0], [X1, Yt * .35, D1], [X0, Yt * .35, D1]]), 'rgba(0,0,0,0)'); c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 12; i++) { const p = cm.P(lerp(X0, X1, rnd(i, 1)), Yt * rnd(i, 2), D0), k = cm.ppm(D0); c.beginPath(); c.ellipse(p[0], p[1], k * (.8 + rnd(i, 3) * 2), k * .12, 0, 0, TAU); c.fill(); } c.restore();
    // верхняя площадка (видна сверху, камера выше 1.4 м)
    const top = []; for (let i = 0; i <= 12; i++) { const u = i / 12, X = lerp(X0, X1, u), yy = Yt * (1 - Math.pow(Math.abs(u - .55) * 1.1, 2.4)); top.push(cm.P(X, Math.max(0, yy), D0)); } for (let i = 12; i >= 0; i--) { const u = i / 12, X = lerp(X0, X1, u), yy = Yt * (1 - Math.pow(Math.abs(u - .55) * 1.1, 2.4)); top.push(cm.P(X * .96, Math.max(0, yy) * .98, D1)); }
    c.beginPath(); top.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); const tg = c.createLinearGradient(0, top[12][1], 0, top[0][1]); tg.addColorStop(0, '#6a7468'); tg.addColorStop(1, '#4e5a50'); c.fillStyle = tg; c.fill(); }, { kind: 'cape', big: 1 });
  // моряки (мужчины) на пирсе и берегу: от дальних к ближним
  const men = [[4.4, 1.0, 30], [3.8, 1.0, 26.5], [5.2, 1.0, 22], [4.2, 1.0, 17], [5.0, 1.0, 13.5], [-10.5, 1.3, 16.5], [-7.4, 1.3, 19], [-13, 1.0, 20], [6.9, 0, 5.8]];
  men.forEach(([X, Y, D], i) => addPersonAt(st, cm, t, X, Y, D, 30 + i, { facing: i % 2 ? -1 : 1, top: ['#2a3a5a', '#3a3f44', '#5a4a30', '#2a4a3a'][i % 4], seed: 11, sex: 'm', mood: 'neutral' }));
  for (let i = 0; i < 3; i++) addPersonAt(st, cm, t, -4.6 + i * 1.5, 3.4, 33.9, 50 + i, { facing: -1, top: '#3a3f44', seed: 11, sex: 'm' });   // на палубе лодки у рубки
  st.flush();
  return { g, cm, horizon: 470 };
}
