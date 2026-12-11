// engine2 — интерьеры эпизода 4 «What If the Sun Never Rose for 10 Years?» (Hollow Creek Nursery).
// Настоящий 3D (store3d: cam/setCam/proj/poly3), единицы — см: X вправо, Y вверх от пола, Z вглубь.
// Каждая комната: fn(t, o) -> { st, post, place(X,Z), proj, cam, ... }. Кадр зависит только от t.
// Актёры: o.actors = st => { personAt3(...); heroAt3(...); }   ИЛИ  массив [{ z, draw }] (z — глубина, как proj()[2]).
//   либо o.st (внешняя очередь): комната только ДОБАВИТ объекты, flush/post вызывает вызывающий.
// Свет в тёмных комнатах считается по точкам: lit(base, x,y,z) = base * (ambient + сумма ламп) — окрашенный свет (розовые grow-лампы, белые, свечи).
import { S, TAU, clamp, lerp, rnd, noise1, fbm1, mixC, rgba, ell, smooth, eIO, eOut, inv } from './core.js';
import { stage } from './depth.js';
import { glow, contactShadow, shade, motes, beam, darkness, shards, sparks, snow } from './fx.js';
import { cam, setCam, proj, poly3, toCam } from './store3d.js';
import { box, SP, P3, personAt3, heroAt3, LOOKS } from './lastman_in.js';
export { personAt3, heroAt3, LOOKS };

const NEAR = 15;
const rgbA = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const hex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const Lt = (h, k) => mixC('#04050a', h, clamp(k, 0, 1));
const dep = (x, y, z) => proj(x, y, z)[2];
const flick = (t, seed = 1, a = .06) => 1 - a * (.5 + .5 * Math.sin(t * 47 + seed * 3.1)) * (noise1(t * 9, seed) > .55 ? 1 : .15);

function face(pts, fill, line = 'rgba(4,6,10,.55)', lw = 1.5) {
  const c = S.c; if (!poly3(pts)) return false;
  if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } return true;
}
function line3(A, B, col, lw = 1.5) {
  let a = toCam(...A), b = toCam(...B); if (a[2] < NEAR && b[2] < NEAR) return;
  if (a[2] < NEAR) { const k = (NEAR - a[2]) / (b[2] - a[2]); a = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), NEAR]; }
  if (b[2] < NEAR) { const k = (NEAR - b[2]) / (a[2] - b[2]); b = [lerp(b[0], a[0], k), lerp(b[1], a[1], k), NEAR]; }
  const c = S.c, f = cam.f; c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
  c.moveTo(S.W / 2 + f * a[0] / a[2], S.H / 2 + cam.pitch - f * a[1] / a[2]); c.lineTo(S.W / 2 + f * b[0] / b[2], S.H / 2 + cam.pitch - f * b[1] / b[2]); c.stroke();
}
// эллипс-лужа света на горизонтальной плоскости y (радиус r см): центр/полуоси из проекции
function pool(x, y, z, r, col, a, c2 = null) {
  if (a <= .005) return; const p = proj(x, y, z); if (p[2] < 40) return;
  const pa = proj(x, y, z - r), pb = proj(x, y, z + r), px = proj(x + r, y, z), rx = Math.abs(px[0] - p[0]) , ry = Math.abs(pb[1] - pa[1]) / 2;
  if (pa[2] < 30) return; const c = S.c; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(p[0], (pa[1] + pb[1]) / 2); c.scale(1, Math.max(.02, ry / Math.max(1, rx)));
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, rgba(col, a)); g.addColorStop(.5, rgba(c2 || col, a * .38)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
}
// пятно света на вертикальной плоскости (стена x=const: ось в плоскости — z; стена z=const: ось — x)
function wallGlow(plane, v, y, z, r, col, a) {   // plane 'x': стена x=v, 'z': стена z=v (там z игнорируется, ось x -> z-аргумент)
  if (a <= .005) return; const p = plane === 'x' ? proj(v, y, z) : proj(z, y, v); if (p[2] < 40) return;
  const q = plane === 'x' ? proj(v, y, z + r) : proj(z + r, y, v), q2 = plane === 'x' ? proj(v, y, z - r) : proj(z - r, y, v);
  const rx = Math.abs(q[0] - q2[0]) / 2, ry = cam.f * r / p[2], c = S.c; if (q[2] < 25 || q2[2] < 25) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate((q[0] + q2[0]) / 2, p[1]); c.scale(1, ry / Math.max(1, rx));
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, rgba(col, a)); g.addColorStop(.5, rgba(col, a * .35)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
}
// каркас: камера + очередь глубины
function begin(o, defCam) { setCam(o.cam || defCam); const st = o.st || stage(); return { st, own: !o.st }; }
function addActors(o, st) {
  if (typeof o.actors === 'function') o.actors(st);
  else if (Array.isArray(o.actors)) for (const a of o.actors) {   // {z | X,Z[,Y], draw(place)}: place = {x,y,z,R,s} — экранная точка ног и масштаб (R = f*27/z)
    const p = a.Z != null ? proj(a.X ?? 0, a.Y ?? 0, a.Z) : null, z = a.z ?? (p ? p[2] : 1000);
    st.add(z, () => a.draw(p ? { x: p[0], y: p[1], z: p[2], R: cam.f * 27 / p[2], s: cam.f / p[2], X: a.X ?? 0, Z: a.Z } : { z }), a.info || { kind: 'actor' }); }
}
function finishRoom(o, B, post, extra = {}) {
  addActors(o, B.st);
  if (B.own) { B.st.flush(); post(); }
  // place(X,Z,y=0): экранная точка на полу + масштаб человека (R = f*27/z), как у personAt3
  const place = (X, Z, y = 0) => { const p = proj(X, y, Z); return { x: p[0], y: p[1], z: p[2], R: cam.f * 27 / p[2], s: cam.f / p[2] }; };
  return { st: B.st, post, place, proj, cam, ...extra };
}
// свет: набор точечных источников. lit(base, x,y,z) -> hex; litK -> [r,g,b] множитель
function makeLight(sources, amb) {
  const litK = (x, y, z) => {
    let r = amb[0], g = amb[1], b = amb[2];
    for (const L of sources) { const dx = x - L.x, dy = y - L.y, dz = z - L.z, d2 = dx * dx + dy * dy * (L.ky ?? 1) + dz * dz * (L.kz ?? 1), s = L.s || 170, f = L.k * Math.exp(-d2 / (2 * s * s)); if (f < .004) continue; r += f * L.col[0]; g += f * L.col[1]; b += f * L.col[2]; }
    return [r, g, b];
  };
  const lit = (base, x, y, z, boost = 1) => { const m = litK(x, y, z), B = rgbA(base); return hex([B[0] * Math.min(1.5, m[0] * boost), B[1] * Math.min(1.5, m[1] * boost), B[2] * Math.min(1.5, m[2] * boost)]); };
  return { litK, lit };
}
const PINK = [1, .52, .86], WHITE = [1, .96, .9], CANDLE = [1, .62, .26], COLD = [.7, .85, 1];

// ================================================================ ТЕПЛИЦА №1 (главная локация)
const GH = { hw: 300, wh: 200, rh: 360, z0: -700, z1: 3600, bedY: 75, rib: 150, lampY: 232, lampX: 165 };
const roofY = x => GH.wh + (GH.rh - GH.wh) * (1 - Math.min(1, Math.abs(x) / GH.hw));
const GVIEWS = {
  aisle: { x: 0, y: 150, z: -300, f: 1000 },
  low: { x: 0, y: 112, z: -150, f: 1050, pitch: 10 },
  wide: { x: 0, y: 165, z: -500, f: 760 },
  back: { x: 0, y: 150, z: 3400, yaw: Math.PI, f: 1000 },
  bed: { x: -40, y: 130, z: 260, yaw: .62, f: 1150, pitch: 40 },
  bedR: { x: 40, y: 130, z: 260, yaw: -.62, f: 1150, pitch: 40 },
  compost: { x: 70, y: 130, z: 2650, yaw: -.38, f: 1000 },
  tentOut: { x: 60, y: 140, z: 100, yaw: .22, f: 1000 },
  up: { x: 0, y: 140, z: 200, yaw: 0, f: 1000, pitch: 250 },
};
export const GH_LAMPS = Array.from({ length: 12 }, (_, i) => ({ i, x: (i % 2 ? 1 : -1) * GH.lampX, y: GH.lampY, z: 420 + Math.floor(i / 2) * 520, white: i % 4 === 3 }));

// ---- растения: спрайты в локальных см (y вниз), s — px/см
const LEAFC = { healthy: ['#2c7a30', '#5fb544'], frozen: ['#7aa9b8', '#d6f0f6'], yellow: ['#6f6c22', '#b3a53a'], dead: ['#32261a', '#54402a'] };
const DROOP = { healthy: 0, frozen: .55, yellow: .5, dead: 1 };
function plantCols(P) {
  const a = LEAFC[P.state] || LEAFC.healthy, b = LEAFC[P.state2 || P.state] || a, m = P.mix || 0;
  return { dk: mixC(a[0], b[0], m), lt: mixC(a[1], b[1], m), droop: lerp(DROOP[P.state] ?? 0, DROOP[P.state2 || P.state] ?? 0, m), fr: (P.state === 'frozen' ? 1 - m : 0) + (P.state2 === 'frozen' ? m : 0) };
}
function leaf(c, x, y, L, ang, w, dk, lt, vein = true) {   // лист-«линза» из точки (x,y) под углом ang (0 — вправо), длина L
  const ca = Math.cos(ang), sa = Math.sin(ang), tx = x + ca * L, ty = y + sa * L, nx = -sa * w, ny = ca * w, mx = x + ca * L * .45, my = y + sa * L * .45;
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx + nx, my + ny, tx, ty); c.quadraticCurveTo(mx - nx, my - ny, x, y);
  const g = c.createLinearGradient(mx + nx, my + ny, mx - nx, my - ny); g.addColorStop(0, lt); g.addColorStop(1, dk); c.fillStyle = g; c.fill();
  if (vein) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .35; c.beginPath(); c.moveTo(x, y); c.lineTo(tx - ca * L * .1, ty - sa * L * .1); c.stroke(); }
}
function drawPlant(c, kind, P, seed, t, M, L) {   // M: множитель света [r,g,b]; L: упрощение для дальних
  const C = plantCols(P), tint = h => hex(rgbA(h).map((v, i) => v * Math.min(1.4, M[i]))), dk = tint(C.dk), lt = tint(C.lt), stem = tint(P.state === 'dead' ? '#2a2014' : '#3a6a30'), dr = C.droop;
  const sway = (P.state === 'healthy' ? noise1(t * .5 + seed, seed) * .035 : 0);
  c.save(); c.rotate(sway);
  if (kind === 'potato') {
    c.strokeStyle = stem; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -14); c.stroke();
    const n = L ? 6 : 12; for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, a = -Math.PI / 2 + sd * (.35 + rnd(i, seed) * 1.0) + dr * sd * .5, y0 = -6 - rnd(i, seed + 2) * 14, len = 11 + rnd(i, seed + 1) * 7;
      leaf(c, 0, y0, len, a, 6.2, dk, lt, false); if (!L) leaf(c, Math.cos(a) * len * .6, y0 + Math.sin(a) * len * .6, 8, a + sd * .5, 4.5, dk, lt, false); }
  } else if (kind === 'kale') {
    c.strokeStyle = stem; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -12); c.stroke();
    const n = L ? 6 : 10; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + ((i + .5) / n - .5) * 3.3 + (rnd(i, seed) - .5) * .2, len = 15 + rnd(i, seed + 1) * 6, ex = Math.cos(a) * len, ey = -12 + Math.sin(a) * len * .9 + (dr ? Math.abs(Math.cos(a)) * dr * 9 : 0);
      c.fillStyle = i % 2 ? dk : lt; c.beginPath(); c.ellipse(ex * .62, -12 + (ey + 12) * .62, len * .5, 8.6, a + (a < -Math.PI / 2 ? -1 : 1) * dr * .7, 0, TAU); c.fill();
      if (!L) { c.fillStyle = dk; for (let q = 0; q < 5; q++) { const qa = q / 5 * TAU; c.beginPath(); c.arc(ex * .62 + Math.cos(qa + a) * len * .46, -12 + (ey + 12) * .62 + Math.sin(qa + a) * 8.2, 2.1, 0, TAU); c.fill(); }
        if (!dr) { c.strokeStyle = tint('#5a3a6a'); c.globalAlpha = .5; c.lineWidth = .5; c.beginPath(); c.moveTo(0, -12); c.lineTo(ex, ey); c.stroke(); c.globalAlpha = 1; } } }
  } else if (kind === 'beans') {
    c.strokeStyle = tint('#6a5236'); c.lineWidth = 1.2; for (const sx of [-9, 9]) { c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx * .25, -104); c.stroke(); }
    c.strokeStyle = tint('#8a8a80'); c.lineWidth = .35; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-8 + k * 1.5, -26 * k - 8); c.lineTo(8 - k, -26 * k - 8 - 6); c.stroke(); }
    c.strokeStyle = stem; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i <= 14; i++) { const y = -i * 6.6 * (1 - dr * .35), x = Math.sin(i * 1.3 + seed) * (7 - i * .2) + dr * Math.sin(i) * 3; i ? c.lineTo(x, y) : c.moveTo(0, 0); } c.stroke();
    const n = L ? 7 : 14; for (let i = 1; i < n; i++) { const y = -i * (L ? 13 : 6.6) * (1 - dr * .35) * (L ? 1 : 1), x = Math.sin(i * 1.3 + seed) * (7 - i * .2), sd = i % 2 ? 1 : -1;
      leaf(c, x, y, 10 - i * .12, (sd > 0 ? -.3 : Math.PI + .3) + dr * sd * .9, 4.6, dk, lt, false);
      if (!L && i % 3 === 0 && !(P.state === 'dead' && i > 8)) { c.strokeStyle = tint(P.state === 'frozen' ? '#bde0e8' : P.state === 'dead' ? '#3a2c1a' : '#6ab04a'); c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sd * 3, y + 9, x + sd * 1.5, y + 16); c.stroke(); } }
  } else if (kind === 'tomato') {
    c.strokeStyle = tint('#7a6240'); c.lineWidth = 1.4; c.beginPath(); c.moveTo(6, 0); c.lineTo(6, -112); c.stroke();
    c.strokeStyle = stem; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(5, -50, 4, -96 + dr * 20); c.stroke();
    const n = L ? 4 : 7; for (let i = 0; i < n; i++) { const y = -10 - i * (L ? 22 : 13) * (1 - dr * .2), sd = i % 2 ? 1 : -1, bx = 3 + i * .1;
      for (let k = 0; k < 3; k++) leaf(c, bx, y, 17 - i * .6, (sd > 0 ? -.35 : Math.PI + .35) + sd * (k - 1) * .5 + dr * sd * 1.0, 5, dk, lt, false);
      if (!L && i % 2 === 0) { const fc = P.state === 'frozen' ? '#bfe4ee' : P.state === 'dead' ? '#2a1c14' : P.state === 'yellow' ? '#a8b83a' : (i > 3 ? '#4a9a3a' : '#c8281f');
        c.fillStyle = tint(fc); c.beginPath(); c.arc(bx + sd * 6, y + 9 + dr * 4, 4.4, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(bx + sd * 5, y + 7.6 + dr * 4, 1.2, 0, TAU); c.fill(); } }
  } else if (kind === 'seedling') {
    c.fillStyle = tint('#101114'); c.fillRect(-18, -4, 36, 4); for (let i = 0; i < 6; i++) { const x = -14 + i * 5.6; c.strokeStyle = stem; c.lineWidth = .8; c.beginPath(); c.moveTo(x, -4); c.lineTo(x, -9); c.stroke(); leaf(c, x, -9, 4, -2.2, 1.5, dk, lt, false); leaf(c, x, -9, 4, -.9, 1.5, dk, lt, false); }
  }
  if (C.fr > .1 && !L) { c.fillStyle = `rgba(235,250,255,${.8 * C.fr})`; for (let i = 0; i < 7; i++) { const a = rnd(i, seed + 8) * TAU, r = rnd(i, seed + 9) * 22; c.fillRect(Math.cos(a) * r * .7 - .5, -10 - Math.abs(Math.sin(a)) * r * 1.3, 1.1, 1.1); } }
  c.restore();
}
function barrel(c, M, lit) {   // чёрная бочка с водой (локально, низ = 0): радиус 26, высота 88
  const tint = h => hex(rgbA(h).map((v, i) => v * Math.min(1.4, M[i])));
  c.save(); const g = c.createLinearGradient(-26, 0, 26, 0); g.addColorStop(0, tint('#0e1014')); g.addColorStop(.28, tint('#3a4150')); g.addColorStop(.5, tint('#1a1d24')); g.addColorStop(1, tint('#07080b'));
  c.fillStyle = g; c.beginPath(); c.moveTo(-26, -6); c.lineTo(-26, -82); c.lineTo(26, -82); c.lineTo(26, -6); c.ellipse(0, -6, 26, 6, 0, 0, Math.PI); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1.6; for (const y of [-24, -50, -72]) { c.beginPath(); c.ellipse(0, y, 26, 5.5, 0, 0, Math.PI); c.stroke(); }
  c.strokeStyle = 'rgba(200,215,240,.2)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-14, -78); c.lineTo(-14, -10); c.stroke();
  c.fillStyle = tint('#171a20'); c.beginPath(); c.ellipse(0, -82, 26, 6.2, 0, 0, TAU); c.fill(); c.fillStyle = tint('#1f2c3a'); c.beginPath(); c.ellipse(0, -82, 22.5, 4.9, 0, 0, TAU); c.fill();
  c.fillStyle = `rgba(190,220,255,${.12 + .35 * lit})`; c.beginPath(); c.ellipse(-4, -82.4, 12, 2, 0, 0, TAU); c.fill(); c.restore();
}
function steamPuffs(c, t, x, y, w, rise, n, seed, a, col = '215,225,235') {   // пар: мягкие шары, поднимаются, расширяются, сносятся
  for (let i = 0; i < n; i++) { const ph = ((t * .16 + rnd(i, seed)) % 1), yy = y - ph * rise, r = w * (.18 + ph * .55), xx = x + (rnd(i, seed + 1) - .5) * w * .9 + Math.sin(ph * 5 + i) * w * .22 * ph + ph * w * .3, al = a * Math.sin(Math.min(1, ph * 1.15) * Math.PI) * .9;
    const g = c.createRadialGradient(xx, yy, 0, xx, yy, r); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(xx - r, yy - r, r * 2, r * 2); }
}

function frostFans(sd, z, wA, wB, fr, seedK, lit) {   // морозные «папоротники» на стекле стены x=sd*hw между z=wA..wB
  if (fr <= .02) return; const c = S.c, x = sd * GH.hw * .997;
  for (let k = 0; k < 4; k++) {
    const sk = seedK * 13 + k, oz = lerp(wA, wB, rnd(1, sk)), oy = k < 2 ? 0 : rnd(2, sk) * 30 + 70 * (k - 2), n = 6 + Math.floor(rnd(3, sk) * 4), L0 = (34 + rnd(4, sk) * 40) * (.4 + .9 * fr);
    if (rnd(5, sk) > fr * 1.4) continue;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / (n - 1) - .5) * 2.6 + (k > 1 ? (k === 2 ? 1.1 : -1.1) : 0), L = L0 * (.6 + rnd(i, sk + 3) * .6), ex = oz + Math.cos(a) * L * .9, ey = oy + Math.sin(a) * -L;   // ось z-y
      const p = proj(x, oy, oz), q = proj(x, ey, ex); if (p[2] < 40 || q[2] < 40) continue;
      c.strokeStyle = rgba(lit, .26 * fr + .12); c.lineWidth = Math.max(.7, cam.f * .5 / p[2]); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
      for (let b = 1; b < 4; b++) { const u = b / 4, bz = lerp(oz, ex, u), by = lerp(oy, ey, u), bl = L * .28 * (1 - u * .5); for (const sg of [-1, 1]) { const ba = a + sg * .75, cz = bz + Math.cos(ba) * bl, cy = by - Math.sin(ba) * bl; const r1 = proj(x, by, bz), r2 = proj(x, cy, cz); if (r1[2] < 40 || r2[2] < 40) continue; c.beginPath(); c.moveTo(r1[0], r1[1]); c.lineTo(r2[0], r2[1]); c.stroke(); } }
    }
  }
}

function gh_shell(t, o, G) {   // стекло, пол, рёбра, плёнка, иней, снег на крыше. G: { lit, litK, lampK, lamps }
  const c = S.c, { hw, wh, rh, z0, z1 } = GH, dirZ = Math.cos(cam.yaw) >= 0 ? 1 : -1, zNear = cam.z + dirZ * 50;
  const frost = o.frost ?? .35, wrap = o.wrap ?? 0, snowR = o.snowRoof ?? 0.12, col = o.collapse ? (typeof o.collapse === 'number' ? { t0: t - o.collapse * 3, z: 1500, side: -1 } : { z: 1500, side: -1, ...o.collapse }) : null;
  c.fillStyle = '#02030a'; c.fillRect(0, 0, S.W, S.H);
  // торцевые стены (стекло, наружу — тёмная ночь со снегом)
  for (const z of [z1, z0]) { const pts = [[-hw, 0, z], [hw, 0, z], [hw, wh, z], [0, rh, z], [-hw, wh, z]];
    if (poly3(pts)) { const a = proj(0, 0, z), b = proj(0, rh, z), g = c.createLinearGradient(0, b[1], 0, a[1]); g.addColorStop(0, '#0a0f1a'); g.addColorStop(.7, '#18233a'); g.addColorStop(1, '#2d3f5e'); c.fillStyle = g; c.fill(); }
    for (let x = -hw; x <= hw; x += 100) line3([x, 0, z - .5 * Math.sign(z - 1000)], [x, x === 0 ? rh : roofY(x), z - .5 * Math.sign(z - 1000)], G.lit('#6a7584', x, 120, z), Math.max(1, cam.f * 2.5 / Math.max(80, proj(x, 100, z)[2])));
    line3([-hw, 100, z], [hw, 100, z], G.lit('#6a7584', 0, 100, z), Math.max(1, cam.f * 2.5 / Math.max(80, proj(0, 100, z)[2]))); }
  // пол: щебень + бетонная дорожка
  { const gp = [[-hw, 0, z0], [hw, 0, z0], [hw, 0, z1], [-hw, 0, z1]], a = proj(0, 0, Math.max(z0, zNear)), b = proj(0, 0, z1);
    if (poly3(gp)) { if (Math.abs(b[1] - a[1]) > 3) { const g = c.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, '#2b313b'); g.addColorStop(1, '#10141b'); c.fillStyle = g; } else c.fillStyle = '#1a1d22'; c.fill(); }
    if (poly3([[-62, .3, z0], [62, .3, z0], [62, .3, z1], [-62, .3, z1]])) { c.fillStyle = Math.abs(b[1] - a[1]) > 3 ? (() => { const g = c.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, '#3a3e45'); g.addColorStop(1, '#171a1f'); return g; })() : '#26292e'; c.fill(); }
    for (let z = Math.ceil(Math.max(z0, zNear - 1000) / 150) * 150; z < Math.min(z1, zNear + dirZ * 3000 + 3000); z += 150) line3([-62, .6, z], [62, .6, z], 'rgba(0,0,0,.35)', Math.max(.6, cam.f * 1.2 / Math.max(60, proj(0, 0, z)[2])));   // швы плит
  }
  // боковые стены: наружная ночь + сугроб у стекла
  for (const sd of [-1, 1]) {
    const x = sd * hw, wp = [[x, 0, z0], [x, wh, z0], [x, wh, z1], [x, 0, z1]], zm = clamp(cam.z + dirZ * 600, z0, z1), a = proj(x, 0, zm), b = proj(x, wh, zm);
    if (poly3(wp) && a[2] > 20) { const g = c.createLinearGradient(0, b[1], 0, a[1]); g.addColorStop(0, '#0b101c'); g.addColorStop(.55, '#17213a'); g.addColorStop(.82, '#26354f'); g.addColorStop(1, '#3a4d6e'); c.fillStyle = g; c.fill(); }
    // сугроб за стеклом: плавные холмы
    c.fillStyle = 'rgba(70,92,128,.6)'; c.beginPath(); let first = true, ok = false;
    for (let z = z0; z <= z1; z += 60) { const hh = 34 + 24 * fbm1(z * .006 + sd * 3, 4) + 12 * noise1(z * .02, 9), p = proj(x, hh, z); if (p[2] < 25) { first = true; continue; } ok = true; first ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]); first = false; }
    for (let z = z1; z >= z0; z -= 120) { const p = proj(x, 0, z); if (p[2] < 25) continue; c.lineTo(p[0], p[1]); } if (ok) { c.closePath(); c.fill(); }
  }
  // крыша: две плоскости (стекло/снег)
  const nP = Math.floor((z1 - z0) / GH.rib);
  for (let j = 0; j < nP; j++) { const za = z0 + j * GH.rib, zb = za + GH.rib; if (dirZ === 1 ? zb < cam.z - 100 : za > cam.z + 100) continue;
    for (const sd of [-1, 1]) {
      const hole = col && t >= col.t0 && col.side === sd && Math.abs((za + zb) / 2 - col.z) < 160;
      const quad = [[sd * hw, wh, za], [sd * hw, wh, zb], [0, rh, zb], [0, rh, za]];
      if (hole) { if (poly3(quad)) { const m1 = proj(sd * hw, wh, (za + zb) / 2), m2 = proj(0, rh, (za + zb) / 2), g = c.createLinearGradient(m1[0], m1[1], m2[0], m2[1]); g.addColorStop(0, '#34476c'); g.addColorStop(1, '#101a30'); c.fillStyle = g; c.fill(); }
        for (let q = 0; q < 6; q++) { const u = (q + rnd(j, q)) / 6, a = [sd * hw * (1 - u), lerp(wh, rh, u), za], b = [sd * hw * (1 - u) + (rnd(q, j + 3) - .5) * 40, lerp(wh, rh, u) - 12 - rnd(q, 5) * 26, za + 6 + rnd(q, 7) * 14]; line3(a, b, 'rgba(225,240,255,.8)', 2); }
        continue; }
      if (poly3(quad)) { const m = proj(sd * hw / 2, (wh + rh) / 2, (za + zb) / 2); const g = c.createLinearGradient(...[proj(sd * hw, wh, (za + zb) / 2), proj(0, rh, (za + zb) / 2)].flatMap(p => [p[0], p[1]])); g.addColorStop(0, '#16203a'); g.addColorStop(1, '#0a0f1c'); c.fillStyle = g; c.fill(); }
      const cover = clamp(snowR * 1.6 - rnd(j * 2 + (sd > 0), 71) * .55, 0, 1);
      if (cover > .02) { const u = cover; const sp = [[0, rh, za], [0, rh, zb], [sd * hw * u, lerp(rh, wh, u), zb], [sd * hw * u, lerp(rh, wh, u), za]];
        if (poly3(sp)) { c.fillStyle = G.lit('#7d8db0', sd * hw * .4, rh - 20, (za + zb) / 2, .55); c.fill(); c.strokeStyle = 'rgba(210,225,250,.35)'; c.lineWidth = 2; c.stroke(); } }
    } }
  // пупырчатая плёнка (стены, нижняя часть) — пузыри считаются по проекции
  if (wrap > .02) for (const sd of [-1, 1]) { const x = sd * hw * .995, hh = lerp(40, wh - 8, wrap), zA = Math.max(z0, cam.z + dirZ * 70), zB = Math.min(z1, cam.z + dirZ * 2600), stp = 12;
    const za = dirZ > 0 ? zA : Math.max(z0, cam.z - 2600), zb = dirZ > 0 ? zB : Math.min(z1, cam.z - 70);
    c.save(); for (let z = Math.ceil(za / stp) * stp; z < zb; z += stp) for (let y = 7 + ((Math.round(z / stp) % 2) * 6); y < hh; y += 12) {
      const p = proj(x, y, z), q = proj(x, y, z + 5.6); if (p[2] < 30) continue; const rx = Math.abs(q[0] - p[0]), ry = cam.f * 5.6 / p[2]; if (ry < .9) continue;
      const m = G.litK(x, y, z), lv = clamp((m[0] + m[1] + m[2]) / 3 * 1.2, 0, 1.2);
      c.fillStyle = `rgba(190,215,240,${.05 + .08 * lv})`; ell(p[0], p[1], Math.max(.5, rx), ry); c.fill(); c.strokeStyle = `rgba(215,235,255,${.1 + .3 * lv})`; c.lineWidth = .8; c.stroke();
      if (ry > 2.2) { c.fillStyle = `rgba(255,255,255,${.1 + .35 * lv})`; ell(p[0] - rx * .25, p[1] - ry * .3, Math.max(.4, rx * .2), ry * .22); c.fill(); } } c.restore(); }
  // иней
  if (frost > .02) for (const sd of [-1, 1]) for (let j = 0; j < nP; j++) { const za = z0 + j * GH.rib, zb = za + GH.rib; if (Math.abs((za + zb) / 2 - (cam.z + dirZ * 800)) > 1500) continue; frostFans(sd, 0, za, zb, frost, j * 2 + (sd > 0), '#dff0ff'); }
  // каркас: арки + прогоны
  for (let j = 0; j <= nP; j++) { const z = z0 + j * GH.rib, dz = proj(0, 100, z)[2]; if (dz < 30) continue; const lw = clamp(cam.f * 3.4 / dz, .8, 8);
    const pts = [[-hw, 0], [-hw, wh], [0, rh], [hw, wh], [hw, 0]];
    for (let k = 0; k < 4; k++) line3([pts[k][0], pts[k][1], z], [pts[k + 1][0], pts[k + 1][1], z], G.lit('#7d8896', pts[k][0], (pts[k][1] + pts[k + 1][1]) / 2, z, 1.2), lw); }
  for (const [x, y] of [[-hw, wh], [hw, wh], [0, rh], [-hw / 2, (wh + rh) / 2], [hw / 2, (wh + rh) / 2], [-hw, 100], [hw, 100]]) for (let z = z0; z < z1; z += 300) { const dz = proj(x, y, z + 150)[2]; if (dz < 30) continue; line3([x, y, z], [x, y, z + 300], G.lit('#7d8896', x, y, z + 150, 1.1), clamp(cam.f * 2.8 / dz, .7, 7)); }
  // пятна света ламп на стекле и на полу
  for (const L of G.lamps) if (L.k > .01) { const col = L.white ? '#e8f0ff' : '#ff5cc0';
    pool(L.x, 1, L.z, 150, col, .55 * L.k); wallGlow('x', Math.sign(L.x) * hw, 120, L.z, 150, col, .3 * L.k); }
  return { col };
}


function patchQuad(G, A, B, D, seed, nx, ny, shd, k = 1, boost = 1, soft = false) {   // лоскутное одеяло на плоскости: A — начало, B — конец по u, D — конец по v
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const f = (u, v) => [lerp(A[0], B[0], u) + (D[0] - A[0]) * v, lerp(A[1], B[1], u) + (D[1] - A[1]) * v, lerp(A[2], B[2], u) + (D[2] - A[2]) * v];
    const u0 = i / nx, u1 = (i + 1) / nx, v0 = j / ny, v1 = (j + 1) / ny, id = seed * 31 + i * 7 + j; if (rnd(id, 5) > k * 1.25 - .05) continue;
    const mid = f((u0 + u1) / 2, (v0 + v1) / 2), bc = G.lit(PATCH[Math.floor(rnd(id, 6) * PATCH.length)], mid[0], mid[1], mid[2], boost);
    face([f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)], mixC(bc, '#000000', 1 - shd), soft ? mixC(bc, '#000000', .3) : 'rgba(0,0,0,.5)', soft ? 1.1 : 1.4);
    if (!soft && rnd(id, 8) > .45) for (let q = 1; q < 4; q++) line3(f(u0, lerp(v0, v1, q / 4)), f(u1, lerp(v0, v1, q / 4)), 'rgba(0,0,0,.2)', 1);
    if (!soft && rnd(id, 9) > .6) for (let q = 1; q < 4; q++) line3(f(lerp(u0, u1, q / 4), v0), f(lerp(u0, u1, q / 4), v1), 'rgba(255,255,255,.06)', 1);
  }
}
const TENT = { x0: -255, x1: -15, z0: 760, z1: 1380, h: 188, ridge: 214 };
const PATCH = ['#4b3d36', '#33414d', '#563b38', '#2f3b30', '#5c4c3b', '#3e3646', '#44464a', '#4d3a2a'];
function tentExterior(o, G, st, t) {   // шатёр из одеял: каркас + лоскутные грани; щели светятся (o.leak)
  const k = o.tent === true ? 1 : o.tent, { x0, x1, z0, z1, h, ridge } = TENT, xm = (x0 + x1) / 2, leak = o.leak ?? 0, c = S.c;
  const quad = (A, B, D, seed, nx, ny, shd) => patchQuad(G, A, B, D, seed, nx, ny, shd, k, 2.2);
  // каркас-палки (виден при k<1)
  const pc = G.lit('#6a5538', xm, 100, z0);
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) line3([x, 0, z], [x, h, z], pc, Math.max(1.2, cam.f * 3 / dep(x, 100, z)));
  line3([xm, ridge, z0], [xm, ridge, z1], pc, 3);
  // видимые грани (камера справа: x>x1 — боковая грань x1; z<z0 — передняя)
  quad([x1, 0, z0], [x1, 0, z1], [x1, h, z0], 2, 4, 3, .72);
  quad([x1, h, z0], [x1, h, z1], [xm, ridge, z0], 3, 4, 2, 1);
  const fz = z0, door = o.tentOpen ?? .55;
  face([[x0, 0, fz], [x1, 0, fz], [x1, h, fz], [xm, ridge, fz], [x0, h, fz]], G.lit('#2b2530', xm, 60, fz), 'rgba(0,0,0,.6)', 2);
  quad([x0, 0, fz], [x1, 0, fz], [x0, h, fz], 4, 3, 3, .9);
  // вход: тёмный проём с розовым светом внутри
  const dx0 = x1 - 110, dx1 = x1 - 30, dy1 = 150 * door + 40;
  if (door > .05 && k > .6) { const gl = clamp(o.tentGlow ?? .55), dq = [[dx0, 0, fz - .4], [dx1, 0, fz - .4], [dx1, dy1, fz - .4], [dx0, dy1, fz - .4]];
    c.save(); if (poly3(dq)) { c.clip(); const p = proj((dx0 + dx1) / 2, dy1 * .45, fz), r = cam.f * 120 / p[2]; c.fillStyle = '#1c0a1a'; c.fillRect(p[0] - r * 2, p[1] - r * 2, r * 4, r * 4);
      const g = c.createRadialGradient(p[0], p[1] - r * .2, 0, p[0], p[1] - r * .2, r * 1.3); g.addColorStop(0, rgba('#ffc2ec', .95 * gl)); g.addColorStop(.45, rgba('#ff5cc0', .7 * gl)); g.addColorStop(1, rgba('#7a1a60', .5 * gl)); c.fillStyle = g; c.fillRect(p[0] - r * 2, p[1] - r * 2, r * 4, r * 4);
      c.fillStyle = 'rgba(10,6,12,.85)'; for (let i = 0; i < 9; i++) { const q = proj(lerp(dx0 + 8, dx1 - 8, i / 8), 0, fz + 30), lh = cam.f * (26 + rnd(i, 3) * 40) / q[2]; c.beginPath(); c.moveTo(q[0] - lh * .3, q[1]); c.quadraticCurveTo(q[0], q[1] - lh * 1.2, q[0] + lh * .3, q[1]); c.fill(); }
      const lp = proj((dx0 + dx1) / 2, dy1 - 6, fz + 40); c.fillStyle = `rgba(255,235,250,${.9 * gl})`; c.fillRect(lp[0] - r * .55, lp[1], r * 1.1, Math.max(2, r * .05)); }
    c.restore(); const p = proj((dx0 + dx1) / 2, dy1 * .45, fz); if (p[2] > 40) glow(p[0], p[1], cam.f * 190 / p[2], '#ff62c4', .45 * gl); pool((dx0 + dx1) / 2, 1, fz - 90, 110, '#ff62c4', .35 * gl); }
  // щели света
  if (leak > .01 || (k < .95 && (o.tentGlow ?? .55) > .05)) for (let i = 0; i < 7; i++) { const zz = lerp(z0 + 40, z1 - 40, rnd(i, 14)), hh = lerp(30, h, rnd(i, 15)); const a = proj(x1 + .3, hh, zz), b = proj(x1 + .3, hh + 26, zz + 6); if (a[2] < 40) continue; c.strokeStyle = `rgba(255,120,210,${.5 * Math.max(leak, (1 - k) * .8)})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
}

function compostMound(c, t, M, big) {   // горка компоста (локально, низ=0), w≈230 h≈140
  const tint = h => hex(rgbA(h).map((v, i) => v * Math.min(1.4, M[i])));
  const pts = []; for (let i = 0; i <= 28; i++) { const u = i / 28, x = lerp(-125, 125, u), hh = 140 * Math.pow(Math.sin(Math.PI * Math.pow(u, .9)), .8) * (.88 + .12 * noise1(u * 9, 4)) ; pts.push([x, -hh - noise1(u * 20, 8) * 4]); }
  c.beginPath(); c.moveTo(-130, 0); for (const p of pts) c.lineTo(p[0], p[1]); c.lineTo(130, 0); c.closePath();
  const g = c.createLinearGradient(0, -140, 0, 0); g.addColorStop(0, tint('#4a3626')); g.addColorStop(.5, tint('#2c2018')); g.addColorStop(1, tint('#150f0b')); c.fillStyle = g; c.fill();
  c.save(); c.clip(); for (let i = 0; i < 90; i++) { const x = lerp(-120, 120, rnd(i, 3)), y = -rnd(i, 4) * 120, a = rnd(i, 5) * 3.14, l = 6 + rnd(i, 6) * 12; c.strokeStyle = `rgba(${rnd(i, 7) > .5 ? '150,120,60' : '20,12,8'},${.25 + rnd(i, 9) * .3})`; c.lineWidth = .9 + rnd(i, 8) * 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * .5); c.stroke(); }
  const gl = c.createRadialGradient(10, -130, 0, 10, -120, 90); gl.addColorStop(0, 'rgba(255,130,50,.3)'); gl.addColorStop(1, 'rgba(255,130,50,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = gl; c.fillRect(-130, -150, 260, 160); c.restore();
  c.strokeStyle = tint('#9a8a70'); c.lineWidth = 2.2; c.beginPath(); c.moveTo(48, -85); c.lineTo(44, -170); c.stroke(); c.fillStyle = '#c0281f'; c.fillRect(41.5, -176, 5, 9);   // термометр-щуп
  c.strokeStyle = '#0d0e11'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-60, -112); c.lineTo(-76, -138); c.stroke(); c.lineCap = 'butt';   // труба-вентиляция
}

// ---- САМА ТЕПЛИЦА
// o: view ('aisle'|'low'|'wide'|'back'|'bed'|'bedR'|'compost'|'tentOut'|'up'|'tentIn'), cam,
//    lamps (0..12, дробное = включается следующая), broken [i..], smash [{i,t0}] (разбитие: вспышка, искры, осколки), flicker 0..1,
//    plants ('tomato'|'beans'|'potato'|'kale'|'seedling'|'mixed' или массив по 4 рядам), state ('healthy'|'frozen'|'yellow'|'dead'), state2+mix (плавный переход),
//    wrap 0..1 (пупырчатая плёнка), frost 0..1, snowRoof 0..1, collapse (число 0..1 или {t0,z,side}),
//    barrels (true), compost (true), steam 0..1, tent (0..1 или true), tentOpen, tentGlow, leak,
//    sweep 0..1 + sweepSide (луч фонаря снаружи по стеклу), lights [{x,y,z,k,col,s}] (доп. источники: фонарь героя), amb,
//    actors (fn(st) | [{z,draw}]), st (внешняя очередь).
export function greenhouse(t, o = {}) {
  if (o.view === 'tentIn') return tentInside(t, o);
  const B = begin(o, GVIEWS[o.view || 'aisle']), c = S.c, st = B.st, { hw, wh, z0, z1, bedY } = GH;
  const lampsN = o.lamps ?? 0, broken = new Set(o.broken || []), smash = o.smash || [], flk = o.flicker || 0, steamK = o.steam ?? 1;
  const lampK = i => { if (broken.has(i)) return 0; const sm = smash.find(s => s.i === i); if (sm && t >= sm.t0) return 0;
    let k = clamp(lampsN - i); if (k > 0 && k < 1) k *= noise1(t * 26 + i * 4, i) > -.2 ? .85 : .15; if (flk) k *= 1 - flk * (noise1(t * 21 + i * 5, i + 2) > .1 ? .75 : 0); return k * (.97 + .03 * Math.sin(t * 100 + i)); };
  const lamps = GH_LAMPS.map(L => ({ ...L, k: lampK(L.i) }));
  const sources = lamps.filter(L => L.k > .005).map(L => ({ x: L.x, y: L.y - 30, z: L.z, k: L.k * 1.1, col: L.white ? WHITE : PINK, s: 200, ky: .5 })).concat(o.lights || []);
  const A = o.amb ?? 1, G = makeLight(sources, [.15 * A, .18 * A, .3 * A]); G.lamps = lamps;
  const sh = gh_shell(t, o, G), col = sh.col;
  // ------- предметы в очередь глубины
  const dirZ = Math.cos(cam.yaw) >= 0 ? 1 : -1, zLo = dirZ > 0 ? cam.z - 60 : -9999, zHi = dirZ > 0 ? 9999 : cam.z + 60;
  const tentK = o.tent === true ? 1 : (o.tent || 0), inTent = (z, x) => tentK > .5 && x < TENT.x1 + 5 && z > TENT.z0 - 20 && z < TENT.z1 + 20;
  // грядки (по 100 см)
  for (let z = -100; z < 3300; z += 100) { if (z + 100 < zLo || z > zHi) continue; for (const sd of [-1, 1]) {
    const x0 = sd > 0 ? 65 : -235, x1 = sd > 0 ? 235 : -65, xc = (x0 + x1) / 2, zc = z + 50;
    st.add(dep(xc, bedY, zc), () => { const bc = G.lit('#4a515c', xc, 40, zc, 2.1), tc = G.lit('#43372a', xc, bedY, zc, 1.1);
      box(x0, x1, 30, bedY, z, z + 100, bc, { k: 1, topC: tc, line: 'rgba(0,0,0,.5)' }); if (z % 200 === 0) for (const lx of [x0 + 4, x1 - 8]) box(lx, lx + 5, 0, 30, z + 4, z + 9, G.lit('#2a2e35', xc, 15, zc), { k: 1, line: null });
      box(x0, x0 + 4, bedY, bedY + 5, z, z + 100, G.lit('#59606c', xc, bedY, zc), { k: 1, line: null, topC: G.lit('#59606c', xc, bedY, zc, 1.1) }); box(x1 - 4, x1, bedY, bedY + 5, z, z + 100, G.lit('#59606c', xc, bedY, zc), { k: 1, line: null, topC: G.lit('#59606c', xc, bedY, zc, 1.1) });
}); } }
  // растения по рядам
  const pl = o.plants ?? 'mixed', rows = Array.isArray(pl) ? pl : pl === 'mixed' ? ['potato', 'beans', 'kale', 'potato'] : [pl, pl, pl, pl];
  const RX = [-195, -105, 105, 195], P = { state: o.state || 'healthy', state2: o.state2, mix: o.mix || 0 };
  for (let ri = 0; ri < 4; ri++) { const kind = rows[ri % rows.length], stp = kind === 'seedling' ? 52 : kind === 'tomato' ? 46 : kind === 'beans' ? 34 : 40;
    for (let z = -90 + (ri % 2) * 15; z < 3280; z += stp) { if (z < zLo + 40 || z > zHi) continue; const x = RX[ri] + (rnd(z, ri) - .5) * 14, zz = z + (rnd(z, ri + 4) - .5) * 10;
      if (inTent(zz, x) || (o.compost !== false && x < -80 && zz > 3050)) continue;
      st.add(dep(x, bedY, zz), () => { const p = proj(x, bedY, zz); if (p[2] < 60) return; const m = G.litK(x, bedY + 40, zz), sc = cam.f / p[2]; if (sc * 60 < 4) return;
        c.save(); c.translate(p[0], p[1]); c.scale(sc, sc); drawPlant(c, kind, P, z * .13 + ri, t, m, sc < .22); c.restore(); }, { kind: 'prop' }); } }
  // бочки с водой вдоль стен
  if (o.barrels !== false) for (let z = 120; z < 3000; z += 270) for (const sd of [-1, 1]) { if (z < zLo + 40 || z > zHi) continue; if (inTent(z, sd * 272) && false) continue; const x = sd * 272;
    st.add(dep(x, 0, z), () => { const p = proj(x, 0, z); if (p[2] < 60) return; const m = G.litK(x, 50, z), sc = cam.f / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(sc, sc); barrel(c, m, clamp(m[0])); c.restore(); }, { kind: 'prop' }); }
  // труба от компоста к бочкам (по полу вдоль левой стены)
  if (o.compost !== false) { const pc = G.lit('#16181d', -246, 12, 2500); for (let z = 3020; z > 2300; z -= 80) { if (z < zLo || z > zHi) continue; st.add(dep(-246, 12, z), () => line3([-246, 12, z], [-246, 12, z - 80], pc, Math.max(1.5, cam.f * 9 / dep(-246, 12, z))), { kind: 'prop' }); } }
  // компост: куча, пар
  if (o.compost !== false) { const cx = -178, cz = 3330, p0 = proj(cx, 0, cz); if (p0[2] > 60) st.add(p0[2], () => { const p = proj(cx, 0, cz), sc = cam.f / p[2] * 1.35, m = G.litK(cx, 60, cz); c.save(); c.translate(p[0], p[1]); c.scale(sc, sc); compostMound(c, t, [m[0] + .08, m[1] + .05, m[2]], 1); c.restore();
    if (steamK > 0) { c.save(); c.translate(p[0], p[1] - 130 * sc); c.scale(sc, sc); steamPuffs(c, t, 0, 0, 150, 230, 14, 5, .17 * steamK, '205,215,230'); c.restore(); } }, { kind: 'prop' }); }
  // шатёр
  if (tentK > .02) st.add(dep((TENT.x0 + TENT.x1) / 2, 100, (TENT.z0 + TENT.z1) / 2) + 40, () => tentExterior({ ...o, tent: tentK }, G, st, t));
  // лампы
  for (const L of lamps) { const sm = smash.find(s => s.i === L.i), dead = broken.has(L.i) || (sm && t >= sm.t0), pre = sm && t < sm.t0 && sm.t0 - t < .12;
    st.add(dep(L.x, L.y, L.z), () => lampGH(t, L, G, o, dead, sm, pre), { kind: 'prop' }); }
  // осколки и искры: летят от разбитой лампы
  for (const s of smash) if (t >= s.t0) { const L = GH_LAMPS[s.i], p = proj(L.x, L.y - 4, L.z); if (p[2] < 50) continue;
    st.add(p[2] - 20, () => { const fl = proj(L.x, bedY + 3, L.z)[1], q = proj(L.x, L.y - 4, L.z), sc = cam.f / q[2]; shards(t, s.t0, q[0], q[1], { n: 26, floor: fl, seed: 11 + s.i, size: Math.max(3, 4.5 * sc), spread: 760 * sc }); sparks(t, s.t0, q[0], q[1], { n: 36, speed: 520 * sc * 1.8, floor: fl, life: 1.1, seed: 3 + s.i }); }); }
  // обрушение крыши
  let colInfo = null; if (col && t >= col.t0) { const sdx = col.side, zc = col.z, k = clamp((t - col.t0) / 1.2);
    colInfo = { k, zc, sd: sdx };
    st.add(dep(sdx * 160, 100, zc) - 10, () => { for (let i = 0; i < 4; i++) { const px = sdx * (60 + i * 55), pz = zc + (i - 1.5) * 55, base = proj(px, bedY, pz); if (base[2] < 60) continue; const sc = cam.f / base[2], h = 95 * Math.min(1, (t - col.t0) / 2.5) * (1 - Math.abs(i - 1.5) * .18);
      c.save(); c.translate(base[0], base[1]); c.scale(sc, sc); const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, G.lit('#e8f0ff', px, bedY + 30, pz, 2.2)); g.addColorStop(1, G.lit('#8aa0c8', px, bedY, pz, 1.6)); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 80, h * .5 + 1, 0, Math.PI, 0); c.lineTo(80, 0); c.lineTo(-80, 0); c.fill(); c.restore(); }
      const q = proj(sdx * 150, 290, zc); if (q[2] > 60) shards(t, col.t0, q[0], q[1], { n: 40, floor: proj(sdx * 150, bedY, zc)[1], seed: 41, size: Math.max(5, cam.f * 8 / q[2]), spread: 900 * cam.f / q[2] }); }); }
  // луч фонаря снаружи, скользящий по стеклу (стена на стороне sweepSide)
  const SW = (o.sweep != null && o.sweep >= 0) ? { sd: o.sweepSide ?? -1, zz: lerp(120, 2600, clamp(o.sweep)), yy: 150 + 22 * Math.sin(o.sweep * 9), col: o.sweepCol || '#eaf4ff' } : null;
  const post = () => {
    if (SW) { const { sd, zz, yy, col: sc } = SW, x = sd * hw;
      wallGlow('x', x, yy, zz, 190, sc, .5); wallGlow('x', x, yy, zz, 70, '#ffffff', .7);
      for (let k = -2; k <= 2; k++) { const zr = Math.round(zz / GH.rib) * GH.rib + k * GH.rib, a = Math.abs(zr - zz); if (a > 380) continue; line3([x, 0, zr], [x, wh, zr], `rgba(205,225,255,${.65 * (1 - a / 380)})`, Math.max(1.5, cam.f * 4 / dep(x, 100, zr))); }
      for (const j of [-1, 0, 1]) { const za = Math.floor(zz / GH.rib) * GH.rib + j * GH.rib, a = Math.abs(za + GH.rib / 2 - zz); if (a > 330) continue; const al = .5 * (1 - a / 330);
        if (poly3([[x, 0, za], [x, wh, za], [x, wh, za + GH.rib], [x, 0, za + GH.rib]])) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba(sc, al); c.fill(); c.restore(); } }
      pool(x - sd * 110, 1, zz + 70, 110, sc, .22);
      c.save(); c.globalCompositeOperation = 'lighter'; for (const j of [-1, 0, 1]) { const za = (Math.floor(zz / GH.rib) + j) * GH.rib; if (Math.abs(za + GH.rib / 2 - zz) < 300) frostFans(sd, 0, za, za + GH.rib, 1, Math.round((za - GH.z0) / GH.rib) * 2 + (sd > 0), '#ffffff'); } c.restore();
      const pa = proj(x, yy, zz), pb = proj(x - sd * 240, 30, zz + 200); if (pa[2] > 50 && pb[2] > 50) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(pa[0], pa[1], pb[0], pb[1]); g.addColorStop(0, rgba(sc, .34)); g.addColorStop(1, rgba(sc, 0)); c.fillStyle = g; const w = cam.f * 95 / pa[2];
        c.beginPath(); c.moveTo(pa[0], pa[1] - w * .8); c.lineTo(pb[0], pb[1] - w * .2); c.lineTo(pb[0], pb[1] + w * .8); c.lineTo(pa[0], pa[1] + w * .8); c.closePath(); c.fill(); c.restore();
        motes(t, Math.min(pa[0], pb[0]) - 20, Math.min(pa[1], pb[1]) - w, Math.abs(pb[0] - pa[0]) + 40, Math.abs(pb[1] - pa[1]) + 2 * w, { n: 24, a: .8, seed: 8, size: 1.8 }); } }
    // пылинки в конусах ламп + дымка
    for (const L of lamps) if (L.k > .05) { const p = proj(L.x, 100, L.z); if (p[2] < 80) continue; const r = cam.f * 130 / p[2]; motes(t, p[0] - r, p[1] - r * 1.3, r * 2, r * 2.6, { n: 14, a: .5 * L.k, seed: L.i + 5, size: 1.6 }); }
    if (colInfo) { const hole = proj(colInfo.sd * 150, 290, colInfo.zc); if (hole[2] > 60) { const r = cam.f * 170 / hole[2]; c.save(); c.beginPath(); c.rect(hole[0] - r * 1.6, hole[1] - r * 1.4, r * 3.2, r * 3); c.clip();
      for (let i = 0; i < 160; i++) { const ph = ((t - col.t0) * .35 * (.6 + rnd(i, 3)) + rnd(i, 1) * 3) % 1, px = colInfo.sd * (20 + rnd(i, 2) * 260), pz = colInfo.zc + (rnd(i, 4) - .5) * 300, py = lerp(roofY(px), bedY, ph), q = proj(px, py, pz); if (q[2] < 50) continue; c.fillStyle = `rgba(240,248,255,${.95 * (1 - ph * .25)})`; const rr = Math.max(1.1, cam.f * (1.1 + rnd(i, 5) * 1.5) / q[2]); ell(q[0] + Math.sin(ph * 9 + i) * 8, q[1], rr, rr); c.fill(); } c.restore(); } }
  };
  return finishRoom(o, B, post, { lamps, lit: G.lit, litK: G.litK, GH, lampPos: GH_LAMPS });
}

function lampGH(t, L, G, o, dead, sm, pre) {   // подвесная grow-лампа (панель 124×20 см на двух цепях)
  const c = S.c, { x, y, z } = L, k = L.k, col = L.white ? '#e8f2ff' : '#ff3fb0', core = L.white ? '#ffffff' : '#ffc4ec', hc = G.lit('#2f333b', x, y, z, 1.3), ch = G.lit('#6a7380', x, y, z);
  const ry = roofY(x), w = Math.max(1, cam.f * 1.4 / dep(x, y, z));
  if (!dead) {
    for (const dz of [-50, 50]) line3([x, y, z + dz], [x + (x > 0 ? -10 : 10) * .0, ry - 3, z + dz], ch, w);
    box(x - 11, x + 11, y - 7, y, z - 62, z + 62, hc, { k: 1, line: 'rgba(0,0,0,.55)', topC: hc });
    face([[x - 9, y - 7.3, z - 59], [x + 9, y - 7.3, z - 59], [x + 9, y - 7.3, z + 59], [x - 9, y - 7.3, z + 59]], mixC(L.white ? '#2a3038' : '#3a1230', col, clamp(k * 1.1)), null);
    if (k > .02) { face([[x - 3.5, y - 7.5, z - 57], [x + 3.5, y - 7.5, z - 57], [x + 3.5, y - 7.5, z + 57], [x - 3.5, y - 7.5, z + 57]], rgba(core, clamp(k)), null);
      const p = proj(x, y - 7, z); if (p[2] > 40) { glow(p[0], p[1], cam.f * 90 / p[2], col, .75 * k); glow(p[0], p[1], cam.f * 260 / p[2], col, .22 * k); }
      // конус света до грядки
      const a = proj(x, y - 7, z), b = proj(x, bedY0(), z);
      if (a[2] > 50 && b[2] > 50) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, rgba(col, .13 * k)); g.addColorStop(1, rgba(col, .03 * k));
        c.fillStyle = g; const wa = cam.f * 14 / a[2], wb = cam.f * 125 / b[2]; c.beginPath(); c.moveTo(a[0] - wa, a[1]); c.lineTo(a[0] + wa, a[1]); c.lineTo(b[0] + wb, b[1]); c.lineTo(b[0] - wb, b[1]); c.closePath(); c.fill(); c.restore(); }
      pool(x, bedY0() + .5, z, 135, col, .5 * k, L.white ? '#c8d8f0' : '#ff7ad0'); }
    if (pre) { const p = proj(x, y - 7, z); if (p[2] > 40) glow(p[0], p[1], cam.f * 500 / p[2], '#ffffff', .9); }
  } else {   // разбита: висит на одной цепи, перекошена, торчат осколки; искрит ещё ~1.2 с после удара
    const dt = sm ? t - sm.t0 : 9, tilt = sm ? 26 * (1 - Math.exp(-dt * 7)) * (1 + .12 * Math.sin(dt * 9) * Math.exp(-dt * 2)) : 26, a = tilt * Math.PI / 180, dz0 = -52, ln = 114;
    const P0 = [x, y, z + dz0], ex = z + dz0 + Math.cos(a) * ln, ey = y - Math.sin(a) * ln;
    line3([x, ry - 3, z + dz0], P0, ch, w);
    face([[x - 11, y, z + dz0], [x + 11, y, z + dz0], [x + 11, ey, ex], [x - 11, ey, ex]], hc, 'rgba(0,0,0,.6)', 1.4);
    face([[x - 11, y - 7, z + dz0], [x + 11, y - 7, z + dz0], [x + 11, ey - 7, ex], [x - 11, ey - 7, ex]], G.lit('#1b1d22', x, y, z), 'rgba(0,0,0,.6)', 1.4);
    const q = proj(x, ey - 4, ex); if (q[2] > 40) { c.strokeStyle = 'rgba(210,235,255,.8)'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 5; i++) { const sx = q[0] - cam.f * 8 / q[2] + i * cam.f * 4 / q[2], sz = cam.f * (3 + rnd(i, 3) * 6) / q[2]; c.moveTo(sx, q[1]); c.lineTo(sx + sz * .3, q[1] + sz); c.lineTo(sx + sz * .7, q[1] + sz * .2); } c.stroke();
      if (dt < 1.4) { const f = Math.max(0, 1 - dt / 1.4) * (noise1(t * 40, L.i) > -.3 ? 1 : .2); glow(q[0], q[1], cam.f * 60 / q[2], '#9fd0ff', .8 * f); } }
  }
}
const bedY0 = () => GH.bedY;

// ---- внутри шатра из одеял (4 лампы, один маленький огород)
function tentInside(t, o) {
  const B = begin(o, o.cam ? o.cam : { x: 0, y: 118, z: -70, f: 880 }), c = S.c, st = B.st, hw = 118, wh = 172, rh = 205, z0 = -130, z1 = 520, bedH = 58;
  const lampsN = o.lamps ?? 4, LP = [[-72, 120], [72, 120], [-72, 380], [72, 380]].map(([x, z], i) => ({ x, y: 168, z, i, k: clamp(lampsN - i) * (.97 + .03 * Math.sin(t * 90 + i)), white: i === 3 }));
  const sources = LP.filter(L => L.k > .01).map(L => ({ x: L.x, y: L.y - 20, z: L.z, k: L.k * .36, col: L.white ? WHITE : PINK, s: 150, ky: .5 })).concat(o.lights || []);
  const G = makeLight(sources, [.05, .05, .08]); G.lamps = LP;
  c.fillStyle = '#030206'; c.fillRect(0, 0, S.W, S.H);
  const zn = Math.max(z0, cam.z + 40);
  face([[-hw, 0, z0], [hw, 0, z0], [hw, 0, z1], [-hw, 0, z1]], '#0a0a0d', null);
  patchQuad(G, [-hw, 0, z0], [-hw, 0, z1], [-hw, wh, z0], 11, 8, 3, .75);
  patchQuad(G, [hw, 0, z0], [hw, 0, z1], [hw, wh, z0], 12, 8, 3, .75);
  patchQuad(G, [-hw, wh, z0], [-hw, wh, z1], [0, rh, z0], 13, 8, 2, .9);
  patchQuad(G, [hw, wh, z0], [hw, wh, z1], [0, rh, z0], 14, 8, 2, .9);
  face([[-hw, 0, z1], [hw, 0, z1], [hw, wh, z1], [0, rh, z1], [-hw, wh, z1]], G.lit('#4a3c36', 0, 100, z1, 1.2), 'rgba(0,0,0,.5)', 2);
  patchQuad(G, [-hw, 0, z1 - .5], [hw, 0, z1 - .5], [-hw, wh, z1 - .5], 15, 5, 3, .9);
  line3([0, rh, z0], [0, rh, z1], 'rgba(0,0,0,.5)', 3);
  // пол: фанера, свет
  for (const L of LP) if (L.k > .02) pool(L.x, 1, L.z, 160, L.white ? '#dfe8ff' : '#ff68c6', .5 * L.k);
  // грядки и растения
  for (const sd of [-1, 1]) for (let z = 20; z < 500; z += 60) { const x0 = sd > 0 ? 38 : -108, x1 = sd > 0 ? 108 : -38, xc = (x0 + x1) / 2, zc = z + 30;
    st.add(dep(xc, bedH, zc), () => box(x0, x1, 0, bedH, z, z + 60, G.lit('#3a3f48', xc, 30, zc), { k: 1, topC: G.lit('#2a1e16', xc, bedH, zc, 1.2), line: 'rgba(0,0,0,.5)' })); }
  const kinds = o.plants ?? ['potato', 'beans', 'kale', 'potato'], P = { state: o.state || 'healthy', state2: o.state2, mix: o.mix || 0 };
  [[-88, 0], [-58, 1], [58, 2], [88, 3]].forEach(([x, ri]) => { for (let z = 30; z < 505; z += 36) { const zz = z + (rnd(z, ri) - .5) * 8, kind = Array.isArray(kinds) ? kinds[ri % kinds.length] : kinds;
    st.add(dep(x, bedH, zz), () => { const p = proj(x, bedH, zz); if (p[2] < 50) return; const m = G.litK(x, bedH + 40, zz), sc = cam.f / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(sc * .85, sc * .85); drawPlant(c, kind, P, z * .13 + ri, t, m, sc < .3); c.restore(); }); } });
  for (const L of LP) st.add(dep(L.x, L.y, L.z), () => lampGH(t, { ...L, x: L.x, y: L.y, z: L.z }, G, { }, false, null, false));
  const post = () => { for (const L of LP) if (L.k > .05) { const p = proj(L.x, 100, L.z); if (p[2] > 60) { const r = cam.f * 90 / p[2]; motes(t, p[0] - r, p[1] - r, r * 2, r * 2.2, { n: 12, a: .5 * L.k, seed: L.i + 3, size: 1.5 }); } } };
  return finishRoom(o, B, post, { lamps: LP, lit: G.lit });
}

// ================================================================ общий набор для малых комнат
// оболочка комнаты с цветным светом: пол/потолок сеткой 4×N, стены полосами; R: {hw,h,z0,z1,floor,ceil,wall,dado,dadoH,back}
function shellL(G, R) {
  const { hw, h, z1 } = R, z0 = R.z0, xl = R.xl ?? -hw, xr = R.xr ?? hw, nz = Math.max(8, Math.ceil((z1 - z0) / 28)), nx = 12, dz = (z1 - z0) / nz, dx = (xr - xl) / nx, dh = R.dadoH ?? 0;
  const F = (pts, base, cx, cy, cz) => { const col = G.lit(base, cx, cy, cz); face(pts, col, col, 1.3); };
  for (let j = 0; j < nz; j++) { const za = z0 + j * dz, zb = za + dz, zc = za + dz / 2;
    if (zb < cam.z + 20) continue;
    for (let i = 0; i < nx; i++) { const xa = xl + i * dx, xb = xa + dx, xc = xa + dx / 2;
      F([[xa, 0, za], [xb, 0, za], [xb, 0, zb], [xa, 0, zb]], R.floor, xc, 0, zc); F([[xa, h, za], [xb, h, za], [xb, h, zb], [xa, h, zb]], R.ceil, xc, h, zc); }
    for (const [x, wc] of [[xl, R.wallL || R.wall], [xr, R.wallR || R.wall]]) {
      if (dh) { F([[x, 0, za], [x, dh, za], [x, dh, zb], [x, 0, zb]], R.dado, x, dh / 2, zc); for (let q = 0; q < 3; q++) { const ya = lerp(dh, h, q / 3), yb = lerp(dh, h, (q + 1) / 3); F([[x, ya, za], [x, yb, za], [x, yb, zb], [x, ya, zb]], wc, x, (ya + yb) / 2, zc); } }
      else for (let q = 0; q < 4; q++) F([[x, q * h / 4, za], [x, (q + 1) * h / 4, za], [x, (q + 1) * h / 4, zb], [x, q * h / 4, zb]], wc, x, (q + .5) * h / 4, zc); } }
  for (let i = 0; i < 20; i++) for (let j = 0; j < 8; j++) { const xa = xl + i * (xr - xl) / 20, xb = xl + (i + 1) * (xr - xl) / 20, ya = j * h / 8, yb = (j + 1) * h / 8, base = dh && yb <= dh + .1 ? R.dado : R.back;
    F([[xa, ya, z1], [xb, ya, z1], [xb, yb, z1], [xa, yb, z1]], base, (xa + xb) / 2, (ya + yb) / 2, z1); }
}
const bxl = (G, x0, x1, y0, y1, z0, z1, base, o = {}) => { const m = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]; box(x0, x1, y0, y1, z0, z1, G.lit(base, ...m, o.boost || 1), { k: 1, line: o.line === undefined ? 'rgba(0,0,0,.5)' : o.line, topC: o.top ? G.lit(o.top, x0 / 2 + x1 / 2, y1, m[2], o.boost || 1) : undefined, frontC: o.front ? G.lit(o.front, ...m) : undefined }); };
function lantern(t, x, y, z, on, G, o = {}) {   // светодиодный кемпинговый фонарь: тёплый свет, мерцание батареи
  const f = on * (.94 + .06 * noise1(t * 7, 3)) * (o.flick ? (1 - o.flick * (noise1(t * 20, 4) > .2 ? .6 : 0)) : 1);
  SP(x, y, z, () => { const c = S.c; c.fillStyle = G.lit('#1d1f24', x, y + 5, z); c.beginPath(); c.roundRect(-6, -3.4, 12, 3.4, 1); c.fill(); c.beginPath(); c.roundRect(-5, -23, 10, 2.6, 1); c.fill();
    const g = c.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, mixC('#6a665a', '#fff0c0', f * .5)); g.addColorStop(.5, mixC('#a8a090', '#fff6d6', f)); g.addColorStop(1, mixC('#4a463c', '#d8c080', f * .6)); c.fillStyle = g; c.beginPath(); c.roundRect(-5.8, -20.6, 11.6, 17.4, 4); c.fill();
    c.strokeStyle = G.lit('#2a2c32', x, y, z); c.lineWidth = 1.1; c.beginPath(); c.arc(0, -23, 6, Math.PI * 1.06, Math.PI * 1.94); c.stroke(); });
  const p = proj(x, y + 12, z); if (p[2] > 40 && f > .02) { glow(p[0], p[1], cam.f * 120 / p[2], '#ffc870', .7 * f * (o.k ?? 1)); glow(p[0], p[1], cam.f * 380 / p[2], '#ff9a40', .2 * f * (o.k ?? 1)); }
  return f;
}
const ptxt = (c, str, x, y) => { c.save(); c.translate(x, y); c.scale(1, -1); c.fillText(str, 0, 0); c.restore(); };
const sprC = (G, base, x, y, z, b = 1) => G.lit(base, x, y, z, b);
function darkHaze(c, k, col = '3,4,10') { if (k > 0) { c.save(); c.fillStyle = `rgba(${col},${k})`; c.fillRect(0, 0, S.W, S.H); c.restore(); } }
function steamAt(t, x, y, z, w, rise, a, seed = 3, n = 6) {
  const p = proj(x, y, z); if (p[2] < 40) return; const c = S.c, sc = cam.f / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(sc, sc); steamPuffs(c, t, 0, 0, w, rise, n, seed, a, '225,230,240'); c.restore();
}

// ================================================================ КОНТОРА
// o: talk 0..1 (CB-рация светится/говорит), stove 0..1 (походная плитка), curtain 0..1 (светомаскировка на окне), mug ('cold'|'hot'), lantern 0..1, haze 0..1 (угарный «туман»), radio 0..1 (приёмник включён), cam, actors
export function office(t, o = {}) {
  const B = begin(o, o.view === 'radio' ? { x: -125, y: 112, z: 290, f: 1250, yaw: -.18 } : { x: 40, y: 140, z: -70, f: 950 }), c = S.c, st = B.st, hw = 270, h = 255, z0 = -420, z1 = 520;
  const talk = o.talk ?? 0, stove = o.stove ?? 0, curtain = o.curtain ?? 1, lanternOn = o.lantern ?? 1, radioOn = o.radio ?? 0;
  const src = [{ x: -130, y: 110, z: 405, k: .95 * lanternOn, col: CANDLE, s: 230 }, { x: -170, y: 92, z: 440, k: .5 * (.5 + talk * .5), col: [.6, 1, .6], s: 70 }, { x: 150, y: 75, z: 270, k: stove * .8, col: [.5, .7, 1], s: 100 }, { x: -230, y: 140, z: 300, k: radioOn * .3, col: CANDLE, s: 60 }].concat(o.lights || []);
  const G = makeLight(src, [.06, .065, .1]);
  c.fillStyle = '#020306'; c.fillRect(0, 0, S.W, S.H);
  shellL(G, { hw, h, z0, z1, floor: '#55524a', ceil: '#6a665a', wall: '#8a8268', dado: '#2f4236', dadoH: 100, back: '#8a8268', wallL: '#85806a' });
  // окно со светомаскировкой на задней стене
  { const WX0 = 40, WX1 = 210, WY0 = 105, WY1 = 215, wz = z1 - .5, a = proj(WX0, WY1, wz), b = proj(WX1, WY0, wz);
    c.save(); if (poly3([[WX0, WY0, wz], [WX1, WY0, wz], [WX1, WY1, wz], [WX0, WY1, wz]])) { c.clip(); const g = c.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, '#0a1020'); g.addColorStop(1, '#2a3a58'); c.fillStyle = g; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      c.fillStyle = 'rgba(235,245,255,.5)'; for (let i = 0; i < 40; i++) { const px = a[0] + rnd(i, 3) * (b[0] - a[0]), py = a[1] + ((rnd(i, 4) * (b[1] - a[1]) + t * 40 * (.4 + rnd(i, 5))) % (b[1] - a[1])); c.fillRect(px, py, 2, 2); } } c.restore();
    // шторы: чёрная ткань с лентой; закрывается сверху вниз
    const cw = (WX1 - WX0) * curtain; if (curtain > .02) { const cf = (x0, x1) => { for (let i = 0; i < 9; i++) { const xa = lerp(x0, x1, i / 9), xb = lerp(x0, x1, (i + 1) / 9), sw = Math.sin(t * .7 + i) * 1.2 * (1 - curtain * .6); face([[xa, WY0 - 10 + sw, wz - 3], [xb, WY0 - 10 + sw, wz - 3], [xb, WY1 + 14, wz - 3], [xa, WY1 + 14, wz - 3]], G.lit(i % 2 ? '#101114' : '#1b1c20', xa, 160, wz), null); } };
      cf(WX0 - 12, WX0 - 12 + (WX1 - WX0 + 24) * curtain * .5 + 12); cf(WX1 + 12 - (WX1 - WX0 + 24) * curtain * .5 - 12, WX1 + 12); }
    face([[WX0 - 12, WY0 - 12, wz - 3.5], [WX1 + 12, WY0 - 12, wz - 3.5], [WX1 + 12, WY1 + 12, wz - 3.5], [WX0 - 12, WY1 + 12, wz - 3.5]], null, G.lit('#cfc8b4', 120, 160, wz), 6);
    if (curtain > .9) for (const [xa, ya, xb, yb] of [[WX0 - 14, WY0 - 14, WX1 + 14, WY0 - 14], [WX0 - 14, WY1 + 14, WX1 + 14, WY1 + 14], [WX0 - 14, WY0 - 14, WX0 - 14, WY1 + 14], [WX1 + 14, WY0 - 14, WX1 + 14, WY1 + 14]]) line3([xa, ya, wz - 4], [xb, yb, wz - 4], '#0a0a0c', 5); }
  // стеллаж с коробками семян и календарь на левой стене
  { const x = -hw + 2; for (let r = 0; r < 3; r++) { const y = 100 + r * 45; face([[x, y, 120], [x + 26, y, 120], [x + 26, y, 420], [x, y, 420]], G.lit('#5a4630', x, y, 270), 'rgba(0,0,0,.5)', 1.5);
      for (let i = 0; i < 9; i++) { const z = 135 + i * 32, hh = 14 + rnd(i + r * 9, 3) * 16; face([[x + 2, y, z], [x + 2, y + hh, z], [x + 2, y + hh, z + 26], [x + 2, y, z + 26]], G.lit(['#a8402a', '#3a6a9a', '#c8a030', '#4a8a4a', '#8a8a8a'][Math.floor(rnd(i + r * 9, 4) * 5)], x + 2, y + hh / 2, z + 13), 'rgba(0,0,0,.45)', 1); } }
    face([[x, 130, 40], [x, 200, 40], [x, 200, 100], [x, 130, 100]], G.lit('#e0dccb', x, 165, 70), 'rgba(0,0,0,.5)', 1.5); }
  // стол Агнес
  st.add(dep(-130, 74, 440), () => {
    bxl(G, -250, -30, 70, 76, 380, 510, '#6a4a2e', { top: '#7d5a38' });
    for (const [x, z] of [[-244, 386], [-36, 386], [-244, 504], [-36, 504]]) bxl(G, x, x + 6, 0, 70, z - 3, z + 3, '#3a2814', { line: null });
    bxl(G, -250, -190, 0, 70, 380, 510, '#4a3320');   // тумба
    // бумаги и тетрадь
    P3([-210, 76.4, 395], [1, 0, 0], [0, 0, 1], () => { c.fillStyle = G.lit('#e4dfcf', -190, 76, 410); c.fillRect(0, 0, 32, 24); c.strokeStyle = 'rgba(40,40,60,.5)'; c.lineWidth = .5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(2, 4 + i * 3.4); c.lineTo(30 - rnd(i, 3) * 8, 4 + i * 3.4); c.stroke(); } }, 40);
  });
  // CB-рация: корпус, дисплей, светодиоды (talk), микрофон на спиральном шнуре, антенна к потолку
  st.add(dep(-170, 90, 440), () => {
    const rx = -190, rz0 = 424, rz1 = 452, ry = 76, rf = rz0 - .3;
    bxl(G, rx, rx + 46, ry, ry + 17, rz0, rz1, '#1a1c20', { top: '#2a2c32' });
    P3([rx, ry, rf], [1, 0, 0], [0, 1, 0], () => { c.fillStyle = '#0a0b0d'; c.fillRect(1.5, 1.5, 43, 14);
      const act = Math.max(.25, talk); c.fillStyle = mixC('#2a2010', '#ffb830', .55 + .45 * act); c.fillRect(4, 8, 14, 6); c.fillStyle = '#1a1000'; for (let i = 0; i < 3; i++) c.fillRect(5 + i * 4.4, 9.4, 3, 3.4);
      for (let i = 0; i < 6; i++) { const on = talk > 0 && (noise1(t * 11 + i * 2.1, 5) * .5 + .5) * 1.1 > i / 6 + .1; c.fillStyle = on ? (i < 4 ? '#5bff6a' : '#ff5040') : '#1a2a1a'; c.fillRect(20 + i * 3.4, 9, 2.4, 4); }
      for (const kx of [30, 38]) { c.fillStyle = '#4a4d55'; c.beginPath(); c.arc(kx, 5, 3, 0, TAU); c.fill(); c.fillStyle = '#9aa0aa'; c.fillRect(kx - .4, 2.4, .8, 2.4); }
      c.fillStyle = '#2a2d35'; for (let i = 0; i < 5; i++) c.fillRect(4, 3 + i * 1.1, 12, .5); }, 50);
    line3([rx + 40, ry + 17, rz1 - 3], [rx + 40, 232, rz1 - 3], G.lit('#8a8e96', rx, 150, rz1), Math.max(1, cam.f * 1.2 / dep(rx, 150, rz1)));
    const mp = proj(rx + 62, ry + 1, rz0 + 12); if (mp[2] > 40) { c.save(); c.strokeStyle = '#15161a'; c.lineWidth = Math.max(1, cam.f * .9 / mp[2]); const a = proj(rx + 44, ry + 6, rz0 + 4); c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 1; i <= 14; i++) { const u = i / 14; c.lineTo(lerp(a[0], mp[0], u) + Math.sin(u * 40) * cam.f * .9 / mp[2] * 2, lerp(a[1], mp[1] - cam.f * 4 / mp[2], u) + Math.cos(u * 40) * 2); } c.stroke();
      c.fillStyle = '#16171b'; c.beginPath(); c.roundRect(mp[0] - cam.f * 3.5 / mp[2], mp[1] - cam.f * 8 / mp[2], cam.f * 7 / mp[2], cam.f * 9 / mp[2], 3); c.fill(); c.restore(); }
    const gp = proj(rx + 17, ry + 13, rf); if (gp[2] > 40) { glow(gp[0], gp[1], cam.f * 40 / gp[2], '#ffb040', .35 + .4 * talk); if (talk > 0) glow(gp[0] + cam.f * 12 / gp[2], gp[1], cam.f * 90 / gp[2], '#7dff80', .15 + .25 * (noise1(t * 11, 5) * .5 + .5) * talk); } });
  // приёмник (маленький радиоприёмник), кружка, мешок грунта
  st.add(dep(-95, 76, 470), () => { SP(-80, 76, 470, () => { shade(() => { c.beginPath(); c.roundRect(-14, -20, 28, 20, 3); }, G.lit('#7a3a2a', -80, 86, 470, 1.2), { bbox: [-14, -20, 28, 20], line: .8, spec: .2 });
      c.fillStyle = '#16171b'; c.beginPath(); c.arc(-5, -9, 7, 0, TAU); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(80,80,90,.9)'; c.fillRect(-9 + i * 3.4, -14, 1.6, 10); }
      c.fillStyle = radioOn ? '#ffc060' : '#3a3020'; c.fillRect(5, -16, 8, 3); c.strokeStyle = '#a8acb4'; c.lineWidth = .9; c.beginPath(); c.moveTo(11, -20); c.lineTo(4, -48); c.stroke(); });
    if (radioOn) { const p = proj(-76, 92, 470); glow(p[0], p[1], cam.f * 30 / p[2], '#ffb040', .35); } });
  st.add(dep(-60, 76, 410), () => { SP(-60, 76, 410, () => { shade(() => { c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(5.6, -9.4); c.lineTo(-5.6, -9.4); c.closePath(); }, G.lit('#d8d4c4', -60, 80, 410, 1.2), { bbox: [-6, -9.4, 12, 9.4], line: .7, spec: .3 });
      c.strokeStyle = G.lit('#c8c4b4', -60, 80, 410); c.lineWidth = 1.5; c.beginPath(); c.arc(7.4, -5, 3, -1.4, 1.4); c.stroke(); c.fillStyle = '#2a170d'; c.beginPath(); c.ellipse(0, -9, 5.2, 1.4, 0, 0, TAU); c.fill(); });
    if (o.mug === 'hot') steamAt(t, -60, 86, 410, 14, 26, .35, 4, 4); });
  st.add(dep(-215, 0, 340), () => { SP(-215, 0, 340, () => { const g = c.createLinearGradient(-19, 0, 19, 0); g.addColorStop(0, G.lit('#6a5a3a', -215, 20, 340)); g.addColorStop(.5, G.lit('#a8946a', -215, 20, 340, 1.1)); g.addColorStop(1, G.lit('#4a3e26', -215, 20, 340)); c.fillStyle = g; c.beginPath(); c.moveTo(-19, 0); c.lineTo(-21, -52); c.lineTo(-10, -58); c.lineTo(10, -58); c.lineTo(21, -52); c.lineTo(19, 0); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .8; c.stroke(); c.fillStyle = G.lit('#2a2014', -215, 30, 340); c.fillRect(-12, -40, 24, 12); c.fillStyle = '#c8bca0'; c.font = 'bold 6px sans-serif'; c.textAlign = 'center'; c.fillText('POTTING', 0, -35.5); c.fillText('SOIL', 0, -30); c.fillStyle = G.lit('#4a2f1c', -215, 58, 340); c.beginPath(); c.ellipse(0, -56, 11, 3, 0, 0, TAU); c.fill(); }); });
  // походная плитка на ящике
  st.add(dep(150, 40, 270), () => { bxl(G, 105, 195, 0, 46, 235, 305, '#4a3a28', { top: '#5a4632' });
    SP(150, 46, 270, () => { shade(() => { c.beginPath(); c.roundRect(-13, -9, 26, 9, 2); }, G.lit('#3a3d44', 150, 50, 270, 1.3), { bbox: [-13, -9, 26, 9], line: .7, spec: .3 }); c.fillStyle = '#16171b'; c.beginPath(); c.ellipse(0, -9.3, 9, 2.2, 0, 0, TAU); c.fill();
      if (stove > .02) { const w = 1 + .15 * noise1(t * 9, 2); c.fillStyle = `rgba(110,170,255,${.95 * stove})`; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, fx = Math.cos(a) * 6.5, fy = -9.6 + Math.sin(a) * 1.6, hh = (3.2 + 1.6 * noise1(t * 11 + i, 3)) * w; c.beginPath(); c.ellipse(fx, fy - hh / 2, 1.1, hh / 2, 0, 0, TAU); c.fill(); }
        c.fillStyle = `rgba(210,235,255,${.8 * stove})`; ell(0, -10, 6, 1.1); c.fill(); }
      shade(() => { c.beginPath(); c.moveTo(-9, -12); c.lineTo(9, -12); c.lineTo(8.4, -24); c.lineTo(-8.4, -24); c.closePath(); }, G.lit('#6a6e76', 150, 62, 270, 1.3), { bbox: [-9, -24, 18, 12], line: .7, spec: .3 }); c.fillStyle = '#9aa0a8'; c.fillRect(-9.4, -25.4, 18.8, 1.8); c.strokeStyle = '#2a2d33'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-8.4, -22); c.lineTo(-14, -20); c.stroke(); });
    if (stove > .05) { const p = proj(150, 48, 270); if (p[2] > 40) glow(p[0], p[1], cam.f * 80 / p[2], '#6aaaff', .5 * stove); steamAt(t, 150, 72, 270, 20, 30, .3 * stove, 6, 4); } });
  // крючок с рабочей курткой и сапоги у двери
  st.add(dep(-262, 0, 180), () => { SP(-259, 170, 180, () => { c.fillStyle = G.lit('#2f4a35', -259, 140, 180, 1.2); c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.lineTo(15, 60); c.lineTo(-15, 62); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .8; c.stroke(); c.fillStyle = G.lit('#2a3e2d', -259, 160, 180); c.beginPath(); c.roundRect(-8, -6, 16, 10, 3); c.fill(); c.fillStyle = '#9a9a96'; c.fillRect(-.6, 4, 1.2, 55); }); });
  st.add(dep(170, 0, 90), () => { for (const dx of [0, 17]) SP(170 + dx, 0, 90, () => { c.fillStyle = G.lit('#16181c', 40, 10, 60, 1.2); c.beginPath(); c.moveTo(-5, 0); c.lineTo(-5, -26); c.lineTo(5, -26); c.lineTo(8, -4); c.lineTo(14, -2); c.lineTo(14, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .7; c.stroke(); }); });
  const post = () => {
    const lp = proj(-130, 110, 405); if (lp[2] > 60 && lanternOn > .05) motes(t, lp[0] - 200, lp[1] - 160, 400, 320, { n: 18, a: .4, seed: 4, size: 1.6 });
    if (o.haze) darkHaze(c, o.haze * .3, '70,90,60'); };
  st.add(dep(-130, 76, 405) - 1, () => lantern(t, -130, 76, 405, lanternOn, G, { flick: o.flick }));
  return finishRoom(o, B, post, { lit: G.lit, radio: { x: -167, z: 438 } });
}

// ================================================================ САРАЙ (стена аккумуляторов)
// o: charge 0..1 (индикаторы: зелёный→жёлтый→красный), wrapped 0..1 (доля батарей, укутанных одеялами), bulb 0..1 (лампочка), frost 0..1, cam, actors
export function shed(t, o = {}) {
  const B = begin(o, { x: 0, y: 125, z: -90, f: 930 }), c = S.c, st = B.st, hw = 300, h = 255, z0 = -420, z1 = 440;
  const charge = o.charge ?? .8, wrapped = o.wrapped ?? 0, bulb = o.bulb ?? .9, frost = o.frost ?? .3;
  const LED = charge > .6 ? '#4dff6a' : charge > .3 ? '#ffc43a' : '#ff4430', LEDc = charge > .6 ? [.4, 1, .5] : charge > .3 ? [1, .75, .25] : [1, .3, .2];
  const src = [{ x: 0, y: 235, z: 200, k: bulb, col: CANDLE, s: 260, ky: .5 }, { x: -100, y: 120, z: 410, k: .3 * charge + .05, col: LEDc, s: 90 }, { x: 175, y: 110, z: 420, k: .25, col: [.5, 1, .6], s: 70 }].concat(o.lights || []);
  const G = makeLight(src, [.06, .065, .09]);
  c.fillStyle = '#020306'; c.fillRect(0, 0, S.W, S.H);
  shellL(G, { hw, h, z0, z1, floor: '#4a4c50', ceil: '#6a5a46', wall: '#7a6a52', back: '#6e6350', wallL: '#6a5c48' });
  // доски стен (вертикальные) и иней по углам
  for (let x = -hw; x < hw; x += 40) line3([x, 0, z1 - .4], [x, h, z1 - .4], 'rgba(10,8,6,.5)', Math.max(1, cam.f * 1.4 / dep(x, 100, z1)));
  for (const sd of [-1, 1]) for (let z = z0; z < z1; z += 80) line3([sd * hw, 0, z], [sd * hw, h, z], 'rgba(10,8,6,.35)', 1.2);
  if (frost > .02) for (let i = 0; i < 26; i++) { const x = lerp(-hw, hw, rnd(i, 3)), y = 30 + rnd(i, 4) * 200, r = (12 + rnd(i, 5) * 30) * frost, p = proj(x, y, z1 - .5); if (p[2] < 50) continue; c.save(); c.translate(p[0], p[1]); c.strokeStyle = `rgba(215,235,255,${.18 + frost * .22})`; c.lineWidth = 1; const R = cam.f * r / p[2];
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + rnd(i, 7); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); c.stroke(); for (const b of [.4, .7]) for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(Math.cos(a) * R * b, Math.sin(a) * R * b); c.lineTo(Math.cos(a + sg * .6) * R * (b + .22), Math.sin(a + sg * .6) * R * (b + .22)); c.stroke(); } } c.restore(); }
  // стойка из полок: 3 ряда × 5 батарей (60×40×28), справа — инверторный щит
  const COLS = 5, ROWS = 3, bx0 = -265, bw = 62, bh = 52, rz = 395, nW = Math.round(wrapped * COLS * ROWS), order = [];
  for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) order.push([r, q]);
  const wrapSet = new Set(order.map(([r, q]) => r * COLS + q).sort((a, b) => rnd(a, 9) - rnd(b, 9)).slice(0, nW));
  bxl(G, bx0 - 8, bx0 + COLS * bw + 8, 0, 8, rz - 8, 440, '#2a2d33');   // основание
  for (let r = 0; r < ROWS; r++) { const y = 8 + r * (bh + 24); bxl(G, bx0 - 8, bx0 + COLS * bw + 8, y + bh, y + bh + 5, rz - 10, 440, '#3a3e46', { top: '#4a4e58' }); }
  for (const x of [bx0 - 8, bx0 + COLS * bw + 4]) bxl(G, x, x + 4, 0, 8 + ROWS * (bh + 24), rz - 10, rz - 4, '#34383f', { line: null });
  for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) { const x = bx0 + q * bw, y = 8 + r * (bh + 24), idx = r * COLS + q, w = wrapSet.has(idx);
    st.add(dep(x + bw / 2, y, rz) + 5, () => {
      const lvl = clamp(charge * 4 - (3 - q % 4) * 0 + (rnd(idx, 7) - .5) * .5, 0, 4);
      bxl(G, x + 2, x + bw - 2, y, y + bh, rz, rz + 30, '#1f3a5a', { top: '#2c4e78', front: '#1d3552' });
      const zf = rz - .4; P3([x + 2, y, zf], [1, 0, 0], [0, 1, 0], () => { c.fillStyle = '#e8e4d4'; c.fillRect(6, 24, 46, 14); c.fillStyle = '#c8301f'; c.fillRect(6, 24, 46, 3); c.fillStyle = '#16181c'; c.font = 'bold 7px sans-serif'; c.textAlign = 'left'; ptxt(c, 'DEEP CYCLE', 12, 33);
        for (let i = 0; i < 4; i++) { c.fillStyle = i < Math.round(lvl) ? LED : '#1a1d22'; c.beginPath(); c.arc(12 + i * 9, 12, 2.6, 0, TAU); c.fill(); } }, 56);
      for (const [tx, col] of [[x + 9, '#c8301f'], [x + bw - 13, '#101114']]) bxl(G, tx, tx + 5, y + bh, y + bh + 4, rz + 8, rz + 13, col, { line: null });
      if (w) { const wc = ['#6f6a5c', '#5a5f66', '#6a5a4a'][idx % 3]; bxl(G, x - 1, x + bw + 1, y - 1, y + bh + 5, rz - 3, rz + 31, wc, { top: '#8a8574', boost: 1.1 });
        for (let f = 0; f < 4; f++) { const xx = x + 6 + f * 15; line3([xx, y, rz - 3.4], [xx + (rnd(f, idx) - .5) * 6, y + bh + 5, rz - 3.4], 'rgba(0,0,0,.28)', 1.6); } line3([x, y + 24, rz - 3.6], [x + bw, y + 24, rz - 3.6], 'rgba(20,15,10,.7)', 2.4); }
      else for (let i = 0; i < 4; i++) if (i < Math.round(lvl)) { const p = proj(x + 12 + i * 9, y + bh - 12, rz - 1); if (p[2] > 40) glow(p[0], p[1], cam.f * 9 / p[2], LED, .5); } }, { kind: 'prop' }); }
  // толстые кабели вдоль стойки и вверх к щиту
  const cb = G.lit('#8a1f18', 0, 80, 400), cb2 = G.lit('#16181c', 0, 80, 400);
  for (let q = 0; q < COLS; q++) { const x = bx0 + q * bw + 11; line3([x, 8 + ROWS * (bh + 24) - 20, rz - 2], [x + 36, 245, rz - 2], q % 2 ? cb : cb2, Math.max(2, cam.f * 3.2 / 420)); }
  // инверторный щит
  st.add(dep(215, 110, 425), () => { const x0 = 105, x1 = 275, y0 = 55, y1 = 215, z = 425;
    bxl(G, x0, x1, y0, y1, z, z + 14, '#8a9096', { top: '#9aa0a6', front: '#868c92' });
    P3([x0, y0, z - .5], [1, 0, 0], [0, 1, 0], () => { c.fillStyle = '#2a2d33'; c.fillRect(8, 98, 154, 54); c.fillStyle = '#0c1a10'; c.fillRect(12, 102, 70, 44);
      c.fillStyle = LED; c.font = 'bold 20px monospace'; c.textAlign = 'left'; ptxt(c, (11.2 + charge * 2.1).toFixed(1) + 'V', 16, 133); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(12, 102, 70, 12);
      for (let i = 0; i < 6; i++) { c.fillStyle = i < Math.round(charge * 6) ? LED : '#1a1d22'; c.fillRect(92 + i * 11, 108, 8, 32); }
      c.fillStyle = '#16181c'; c.fillRect(8, 60, 154, 30); for (let i = 0; i < 8; i++) { c.fillStyle = '#c8cdd2'; c.fillRect(12 + i * 18, 64, 12, 22); c.fillStyle = i % 3 ? '#4dff6a' : '#6a6e76'; c.fillRect(15 + i * 18, 68 + (i % 2) * 8, 6, 8); }
      c.fillStyle = '#d8d8d0'; c.fillRect(30, 12, 110, 28); c.fillStyle = '#16181c'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; ptxt(c, 'INVERTER', 85, 32); c.fillStyle = '#c8301f'; c.beginPath(); c.arc(16, 26, 6, 0, TAU); c.fill(); }, 170);
    const p = proj(x0 + 50, y0 + 125, z - .5); if (p[2] > 40) glow(p[0], p[1], cam.f * 90 / p[2], LED, .22 * (.8 + .2 * Math.sin(t * 3))); });
  // лестница к люку на крышу, ведро с солью/песком, лопата
  st.add(dep(-285, 100, 250), () => { const x = -283; for (const z of [215, 255]) line3([x, 0, z], [x, 240, z], G.lit('#8a6a42', x, 120, z), Math.max(1.4, cam.f * 3 / dep(x, 100, z)));
    for (let y = 25; y < 240; y += 32) line3([x, y, 215], [x, y, 255], G.lit('#8a6a42', x, y, 235), Math.max(1.2, cam.f * 2.4 / dep(x, y, 235))); });
  st.add(dep(80, 0, 120), () => { SP(80, 0, 120, () => { shade(() => { c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.lineTo(17, -34); c.lineTo(-17, -34); c.closePath(); }, G.lit('#c8a030', 80, 20, 120, 1.2), { bbox: [-17, -34, 34, 34], line: .9, spec: .25 }); c.fillStyle = '#2a2d33'; c.fillRect(-17, -36, 34, 3); }); });
  // снег, надутый под дверь
  { const p = proj(0, 0, z0 + 40); if (poly3([[-hw, .3, -420], [hw, .3, -420], [hw * .5, .3, -280], [-hw * .7, .3, -310]])) { c.fillStyle = G.lit('#aebbd2', 0, 0, -350, .6); c.fill(); } }
  st.add(dep(0, 235, 200), () => { const p = proj(0, 255, 200); if (p[2] < 40) return; c.strokeStyle = '#1a1c20'; c.lineWidth = Math.max(1, cam.f * 1 / p[2]); const q = proj(0, 232, 200); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
    c.fillStyle = mixC('#6a5a3a', '#fff0c0', bulb); c.beginPath(); c.arc(q[0], q[1] + cam.f * 4 / p[2], cam.f * 4.2 / p[2], 0, TAU); c.fill(); if (bulb > .02) glow(q[0], q[1], cam.f * 130 / p[2], '#ffc070', .6 * bulb * flick(t, 3, .1)); });
  const post = () => { const p = proj(0, 150, 200); if (bulb > .05 && p[2] > 60) motes(t, p[0] - 260, p[1] - 200, 520, 380, { n: 22, a: .35 * bulb, seed: 6, size: 1.5 }); };
  return finishRoom(o, B, post, { lit: G.lit });
}

// ================================================================ ТЁМНАЯ ЗАДНЯЯ КОМНАТА С ГРИБАМИ
// o: uv 0..1 (фиолетовая рептильная лампа над подносом), bulb 0..1 (тусклая лампочка), mist 0..1 (пар/влага), cam, actors
function mushCluster(c, x, y, s, seed, tint, t) {   // гроздь вёшенок: куполообразные шляпки с пластинками, короткие ножки (локальные см, y вниз)
  const caps = []; for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.0 + (rnd(i, seed) - .5) * .4; caps.push({ a, L: (6 + rnd(i, seed + 1) * 6) * s, r: (4.6 + rnd(i, seed + 2) * 3.4) * s }); }
  caps.sort((p, q) => Math.abs(q.a) - Math.abs(p.a));
  for (const { a, L, r } of caps) { const cx = x + Math.sin(a) * L * 1.1, cy = y - Math.cos(a) * L * .8;
    c.strokeStyle = tint('#cfc6b0'); c.lineWidth = 1.8 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(cx, cy + r * .25); c.stroke();
    c.save(); c.translate(cx, cy); c.rotate(a * .6);
    c.fillStyle = tint('#8e866f'); c.beginPath(); c.ellipse(0, .2 * r, r * 1.05, r * .34, 0, 0, Math.PI); c.fill();
    const g = c.createRadialGradient(-r * .3, -r * .5, 0, 0, 0, r * 1.2); g.addColorStop(0, tint('#f4eedd')); g.addColorStop(1, tint('#b3aa94')); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r * 1.1, r * .72, 0, Math.PI, TAU); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(70,60,45,.45)'; c.lineWidth = .45 * s; c.beginPath(); for (let k = -2; k <= 2; k++) { c.moveTo(k * r * .2, .2 * r); c.lineTo(k * r * .42, .3 * r); } c.stroke(); c.restore(); }
}
export function mushrooms(t, o = {}) {
  const B = begin(o, { x: 0, y: 118, z: -80, f: 900 }), c = S.c, st = B.st, hw = 230, h = 235, z0 = -380, z1 = 520, uv = o.uv ?? 0, bulb = o.bulb ?? .85, mist = o.mist ?? 1;
  const UVC = [.62, .28, 1];
  const src = [{ x: 0, y: 200, z: 330, k: bulb, col: [1, .72, .4], s: 200, ky: .5 }, { x: 0, y: 150, z: 330, k: uv * 1.5, col: UVC, s: 210 }, { x: 0, y: 190, z: 100, k: bulb * .3, col: [1, .72, .4], s: 120 }].concat(o.lights || []);
  const G = makeLight(src, [.05, .055, .08]);
  c.fillStyle = '#020306'; c.fillRect(0, 0, S.W, S.H);
  shellL(G, { hw, h, z0, z1, floor: '#3a3d40', ceil: '#4a4a48', wall: '#5a5a52', back: '#585a54' });
  // плёнка на стенах (капли) — вертикальные блики
  for (const x of [-hw, hw]) for (let z = z0; z < z1; z += 70) line3([x * .997, 8, z], [x * .997, h - 8, z + 25], 'rgba(200,220,235,.06)', 1.4);
  // стеллажи по обеим стенам и в глубине: 3 яруса, мешки с грибами
  const levels = [18, 92, 166];
  for (const sd of [-1, 1]) { const x0 = sd > 0 ? 135 : -205, x1 = x0 + 70;
    for (let z = -80; z < 480; z += 140) { st.add(dep((x0 + x1) / 2, 100, z + 70), () => {
      for (const px of [x0, x1 - 4]) for (const pz of [z, z + 136]) bxl(G, px, px + 4, 0, 195, pz, pz + 4, '#6a7078', { line: null });
      for (const [li, y] of levels.entries()) { bxl(G, x0, x1, y, y + 4, z, z + 140, '#5a6068', { top: '#6a727a' });
        for (let i = 0; i < 4; i++) { const bz = z + 18 + i * 33, bx = (x0 + x1) / 2 + (rnd(i + li * 4 + z, 5) - .5) * 8, sdd = z * .13 + i + li * 3 + sd * 7;
          SP(bx, y + 4, bz, () => { const tint = hh => G.lit(hh, bx, y + 24, bz, 1.2 + uv * .6);
            c.fillStyle = tint('#0e0f12'); const gr = c.createLinearGradient(-13, 0, 13, 0); gr.addColorStop(0, tint('#070809')); gr.addColorStop(.35, tint('#2a2d34')); gr.addColorStop(1, tint('#050607')); c.fillStyle = gr; c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(-15, -26, -9, -48); c.lineTo(9, -48); c.quadraticCurveTo(15, -26, 12, 0); c.closePath(); c.fill();
            c.fillStyle = tint('#1a1c22'); c.beginPath(); c.ellipse(0, -48, 9, 2.4, 0, 0, TAU); c.fill();
            if ((i + li + (sd > 0)) % 3 !== 0) mushCluster(c, -2 + rnd(i, sdd) * 6, -24 - rnd(i, sdd + 1) * 10, .85, sdd, tint, t);
            if (uv > .05) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(170,110,255,${.25 * uv})`; c.fillRect(-13, -48, 26, 48); c.globalCompositeOperation = 'source-over'; } }); } } }, { kind: 'prop' }); } }
  // центральный стол с поддонами кофейной гущи и УФ-лампой
  st.add(dep(0, 75, 340), () => { bxl(G, -80, 80, 70, 76, 270, 410, '#6a5a44', { top: '#7a6a52' }); for (const [x, z] of [[-76, 274], [72, 274], [-76, 402], [72, 402]]) bxl(G, x, x + 5, 0, 70, z, z + 5, '#3a3024', { line: null });
    for (let i = 0; i < 3; i++) { const x = -62 + i * 44; bxl(G, x, x + 38, 76, 82, 286, 394, '#14100c', { top: '#2a1c12' });
      P3([x + 1, 82.4, 288], [1, 0, 0], [0, 0, 1], () => { c.fillStyle = G.lit('#3a2616', x + 20, 82, 340, 1.1 + uv * .3); c.fillRect(0, 0, 36, 104); for (let k = 0; k < 90; k++) { c.fillStyle = `rgba(${k % 3 ? '240,235,220' : '70,48,28'},${.2 + rnd(k, 3) * .5})`; c.beginPath(); c.arc(rnd(k, 4) * 36, rnd(k, 5) * 104, .8 + rnd(k, 6) * 1.6, 0, TAU); c.fill(); } }, 40); }
    for (let i = 0; i < 3; i++) { const x = -43 + i * 44; SP(x, 82, 340 + (i - 1) * 20, () => { const tint = hh => G.lit(hh, x, 90, 340, 1.2 + uv * .8); mushCluster(c, 0, 0, .9, 40 + i, tint, t); if (uv > .05) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, -8, 0, 0, -8, 20); g.addColorStop(0, `rgba(200,150,255,${.5 * uv})`); g.addColorStop(1, 'rgba(120,60,255,0)'); c.fillStyle = g; c.fillRect(-20, -30, 40, 40); c.globalCompositeOperation = 'source-over'; } }); } });
  // УФ-лампа (рептильная): трубка в кожухе на цепях над подносом
  st.add(dep(0, 170, 340) - 5, () => { const y = 172, z = 340; for (const dz of [-60, 60]) line3([0, y, z + dz], [0, h, z + dz], G.lit('#6a7078', 0, 200, z), Math.max(1, cam.f * 1.2 / dep(0, y, z)));
    bxl(G, -64, 64, y - 6, y + 2, z - 12, z + 12, '#26282e', { top: '#3a3d44' });
    face([[-60, y - 6.4, z - 9], [60, y - 6.4, z - 9], [60, y - 6.4, z + 9], [-60, y - 6.4, z + 9]], mixC('#2a2430', '#c8a0ff', uv), null);
    if (uv > .02) { const p = proj(0, y - 6, z); glow(p[0], p[1], cam.f * 140 / p[2], '#a060ff', .8 * uv); glow(p[0], p[1], cam.f * 420 / p[2], '#7a3cff', .28 * uv);
      const a = proj(0, y - 6, z), b = proj(0, 82, z), g = c.createLinearGradient(0, a[1], 0, b[1]); c.save(); c.globalCompositeOperation = 'lighter'; g.addColorStop(0, `rgba(170,110,255,${.28 * uv})`); g.addColorStop(1, `rgba(140,80,255,${.08 * uv})`); c.fillStyle = g; const wa = cam.f * 60 / a[2], wb = cam.f * 120 / b[2]; c.beginPath(); c.moveTo(a[0] - wa, a[1]); c.lineTo(a[0] + wa, a[1]); c.lineTo(b[0] + wb, b[1]); c.lineTo(b[0] - wb, b[1]); c.closePath(); c.fill(); c.restore();
      pool(0, 77, z, 130, '#a070ff', .5 * uv); pool(0, 1, z, 230, '#7a46ff', .22 * uv); } });
  // лампочка и увлажнитель
  st.add(dep(0, 210, 330), () => { const p = proj(0, 214, 330); if (bulb > .02) { glow(p[0], p[1], cam.f * 110 / p[2], '#ffb868', .5 * bulb * flick(t, 2, .08)); } c.fillStyle = mixC('#4a3a24', '#ffd890', bulb); c.beginPath(); c.arc(p[0], p[1], cam.f * 3.4 / p[2], 0, TAU); c.fill(); });
  st.add(dep(-150, 0, 140), () => { SP(-150, 0, 140, () => { shade(() => { c.beginPath(); c.roundRect(-9, -24, 18, 24, 3); }, G.lit('#c8ccd0', -150, 14, 140, 1.3), { bbox: [-9, -24, 18, 24], line: .7, spec: .3 }); c.fillStyle = G.lit('#6a8aa8', -150, 14, 140); c.fillRect(-6, -18, 12, 5); }); if (mist > 0) steamAt(t, -150, 26, 140, 30, 70, .3 * mist, 9, 6); });
  const post = () => { if (uv > .05) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(110,60,230,${.08 * uv})`; c.fillRect(0, 0, S.W, S.H); c.restore(); const p = proj(0, 130, 340); motes(t, p[0] - 260, p[1] - 150, 520, 300, { n: 26, a: .6 * uv, seed: 12, size: 1.6 }); }
    else { const p = proj(0, 150, 330); motes(t, p[0] - 220, p[1] - 150, 440, 300, { n: 14, a: .3 * bulb, seed: 12, size: 1.4 }); } };
  return finishRoom(o, B, post, { lit: G.lit });
}

// ================================================================ СПАЛЬНЯ АГНЕС
// o: lamp 0..1 (фонарь на тумбе), agnes (по умолчанию — встроенная рисовка; false — не рисовать; fn(info) — дать свою: info {x,y,s,head,hand}),
//    breath, writing 0..1 (рука с ручкой над тетрадью), pale 0..1 (бледность), cam, actors
export function bedroom(t, o = {}) {
  const B = begin(o, { x: -60, y: 128, z: -20, f: 900 }), c = S.c, st = B.st, hw = 215, h = 240, z0 = -300, z1 = 440, lampOn = o.lamp ?? 1, pale = o.pale ?? .6;
  const LP = { x: 150, y: 78, z: 405 };
  const src = [{ x: LP.x, y: LP.y + 14, z: LP.z - 10, k: 1.15 * lampOn, col: CANDLE, s: 230 }, { x: -200, y: 150, z: 260, k: .1, col: COLD, s: 120 }].concat(o.lights || []);
  const G = makeLight(src, [.055, .06, .09]);
  c.fillStyle = '#020306'; c.fillRect(0, 0, S.W, S.H);
  shellL(G, { hw, h, z0, z1, floor: '#6a4c30', ceil: '#7a705e', wall: '#8a7a64', back: '#7e6e58', wallL: '#847560', dado: '#5a4636', dadoH: 85 });
  // окно в левой стене: иней и синий снег
  { const x = -hw + .5, za = 190, zb = 340, ya = 105, yb = 200; c.save(); if (poly3([[x, ya, za], [x, ya, zb], [x, yb, zb], [x, yb, za]])) { c.clip(); const a = proj(x, yb, za), b = proj(x, ya, zb), g = c.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, '#0e1626'); g.addColorStop(1, '#34476a'); c.fillStyle = g; c.fillRect(Math.min(a[0], b[0]) - 4, a[1], Math.abs(b[0] - a[0]) + 8, b[1] - a[1]);
      c.fillStyle = 'rgba(235,245,255,.6)'; for (let i = 0; i < 30; i++) { const px = lerp(a[0], b[0], rnd(i, 3)), py = a[1] + ((rnd(i, 4) * (b[1] - a[1]) + t * 36 * (.4 + rnd(i, 5))) % (b[1] - a[1])); c.fillRect(px, py, 2, 2); } } c.restore();
    for (let k = 0; k < 5; k++) { const zz = lerp(za, zb, rnd(k, 3)), p = proj(x, ya + 2, zz); if (p[2] < 50) continue; c.strokeStyle = 'rgba(225,240,255,.4)'; c.lineWidth = 1; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i / 5 - .5) * 2.4, L = cam.f * (20 + rnd(i, k) * 22) / p[2]; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + Math.cos(a) * L * .5, p[1] + Math.sin(a) * L); c.stroke(); } }
    face([[x, ya - 5, za - 5], [x, ya - 5, zb + 5], [x, yb + 5, zb + 5], [x, yb + 5, za - 5]], null, G.lit('#cfc4a8', x, 150, 260), 6); line3([x, ya, (za + zb) / 2], [x, yb, (za + zb) / 2], G.lit('#cfc4a8', x, 150, 260), 4); line3([x, (ya + yb) / 2, za], [x, (ya + yb) / 2, zb], G.lit('#cfc4a8', x, 150, 260), 4); }
  // коврик
  face([[-120, .6, 60], [60, .6, 60], [60, .6, 250], [-120, .6, 250]], G.lit('#6a3a30', -30, 0, 150, 1.1), G.lit('#3a1f1a', -30, 0, 150), 3);
  // кровать: ножки, рама, матрас, одеяло лоскутное, подушка
  st.add(dep(50, 40, 330), () => {
    bxl(G, -34, 124, 0, 38, 205, 440, '#4a3220', { top: '#5a3e28' });                                        // рама (короб)
    bxl(G, -38, 128, 38, 115, 436, 444, '#4a3220', { top: '#5a3e28' });                                      // изголовье
    bxl(G, -36, 126, 38, 52, 205, 209, '#4a3220', { top: '#5a3e28' });                                       // изножье
    bxl(G, -30, 120, 38, 56, 209, 436, '#d6d0c0', { top: '#dedacb', boost: 1.05 });                          // матрас
    bxl(G, -24, 114, 56, 66, 380, 432, '#e8e4d8', { top: '#f0ece0', boost: 1.1 });                             // подушка
  });
  const BS = dep(50, 66, 300);
  st.add(BS - 1, () => {   // одеяло: тело под одеялом — холм
    patchQuad(G, [-30, 56, 209], [120, 56, 209], [-30, 70, 209], 31, 5, 1, 1, 1, 1, true);                             // передняя кромка
    const up = o.breath ?? (Math.sin(t * 1.3) * .5 + .5);
    patchQuad(G, [-30, 70, 209], [120, 70, 209], [-30, 70, 372], 32, 5, 6, 1, 1, 1, true);                 // верх одеяла
    patchQuad(G, [-30, 56, 209], [-30, 56, 372], [-30, 70, 209], 33, 5, 1, .8, 1, 1, true); patchQuad(G, [120, 56, 209], [120, 56, 372], [120, 70, 209], 34, 5, 1, .8, 1, 1, true);
    // тело под одеялом: мягкие выпуклости (колени, живот, грудь) и складки
    P3([-30, 70.3, 209], [1, 0, 0], [0, 0, 1], () => { const bump = (cx, cy, rx, ry, a) => { const g = c.createRadialGradient(cx - rx * .2, cy - ry * .2, 0, cx, cy, Math.max(rx, ry)); g.addColorStop(0, `rgba(255,236,200,${a})`); g.addColorStop(1, 'rgba(255,236,200,0)'); c.save(); c.translate(cx, cy); c.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); c.translate(-cx, -cy); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, Math.max(rx, ry), 0, TAU); c.fill(); c.restore(); };
      bump(52, 40, 22, 38, .2 + up * .03); bump(98, 40, 22, 38, .2); bump(75, 120, 34, 54, .17 + up * .04); bump(75, 156, 36, 20, .17);
    }, 60); });
  // тетрадь на одеяле: клетчатая, столбики цифр
  st.add(BS - 2, () => { P3([8, 71.5, 290], [1, 0, 0], [0, 0, 1], () => { c.save(); c.rotate(-.12); c.fillStyle = G.lit('#e8e2d0', 40, 72, 310, 1.1); c.fillRect(0, 0, 54, 38); c.fillStyle = G.lit('#cfc8b4', 40, 72, 310); c.fillRect(26.4, 0, 1.2, 38); c.strokeStyle = 'rgba(60,70,110,.35)'; c.lineWidth = .35; for (let i = 1; i < 14; i++) { c.beginPath(); c.moveTo(0, i * 2.7); c.lineTo(54, i * 2.7); c.stroke(); }
    c.fillStyle = 'rgba(20,24,40,.85)'; c.font = '3px monospace'; for (let r = 0; r < 12; r++) for (let q = 0; q < 2; q++) c.fillText(String(Math.floor(rnd(r * 3 + q, 3) * 900 + 100)), 3 + q * 28, 4 + r * 2.7); c.restore(); }, 60);
    SP(52, 72, 322, () => { c.save(); c.rotate(.5); c.fillStyle = '#16181c'; c.fillRect(-6, -1, 12, 1.4); c.fillStyle = '#c8a030'; c.fillRect(-6, -1, 2, 1.4); c.restore(); }); });
  // Агнес: подушка, голова, очки, пучок; худая рука с ручкой
  const sp = proj(52, 66, 396);
  const ainfo = { x: sp[0], y: sp[1], z: sp[2], s: cam.f / sp[2], head: [sp[0], sp[1] - cam.f * 12 / sp[2]], hand: [proj(48, 74, 330)[0], proj(48, 74, 330)[1]] };
  if (o.agnes !== false) st.add(BS - 3, () => {
    if (typeof o.agnes === 'function') return o.agnes(ainfo);
    SP(52, 66, 396, () => { const sk = G.lit(mixC('#e2c8b0', '#cfd0cc', pale), 52, 80, 396, 1.15), skS = G.lit(mixC('#b8987e', '#98a0a4', pale), 52, 80, 396), hair = G.lit('#c4c4c4', 52, 90, 396, 1.15);
      c.fillStyle = G.lit('#3a4a3c', 52, 70, 380, 1.1); c.beginPath(); c.moveTo(-18, 6); c.quadraticCurveTo(-22, 0, -13, -4); c.lineTo(13, -4); c.quadraticCurveTo(22, 0, 18, 6); c.lineTo(20, 14); c.lineTo(-20, 14); c.closePath(); c.fill();   // плечи в кофте
      c.fillStyle = skS; c.fillRect(-4.2, -9, 8.4, 6);   // шея
      c.fillStyle = hair; c.beginPath(); c.arc(-2, -20, 6.5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, -14, 10.4, 11.2, 0, 0, TAU); c.fill();   // пучок и волосы
      c.fillStyle = sk; c.beginPath(); c.ellipse(0, -13, 8.8, 10.2, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(40,20,10,.5)'; c.lineWidth = .6; c.stroke();
      c.fillStyle = hair; c.beginPath(); c.ellipse(0, -21.6, 9.4, 4.6, 0, Math.PI, TAU); c.fill();
      c.fillStyle = 'rgba(80,60,60,.18)'; c.beginPath(); c.ellipse(-5.2, -9, 2.2, 3.4, .2, 0, TAU); c.fill(); c.beginPath(); c.ellipse(5.2, -9, 2.2, 3.4, -.2, 0, TAU); c.fill();   // впалые щёки
      const bl = (noise1(t * .6, 4) > .78) ? .2 : 1; c.fillStyle = '#2a2a30'; for (const ex of [-3.4, 3.4]) { c.beginPath(); c.ellipse(ex, -14, 1.1, 1.1 * bl + .12, 0, 0, TAU); c.fill(); }
      c.strokeStyle = '#3a3a40'; c.lineWidth = .7; for (const ex of [-3.4, 3.4]) { c.beginPath(); c.arc(ex, -14, 3.4, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-.1, -14); c.lineTo(.1, -14); c.stroke();
      c.strokeStyle = 'rgba(100,60,50,.8)'; c.lineWidth = .7; c.beginPath(); c.moveTo(-2, -6.2); c.quadraticCurveTo(0, -5.4, 2, -6.2); c.stroke(); });
    SP(46, 72, 338, () => { const sk = G.lit(mixC('#e2c8b0', '#cfd0cc', pale), 46, 74, 338, 1.1); c.fillStyle = G.lit('#3a4a3c', 46, 74, 338); c.beginPath(); c.roundRect(-18, -2, 14, 6, 3); c.fill(); c.fillStyle = sk; c.beginPath(); c.ellipse(-3, 1, 4, 2.6, -.3, 0, TAU); c.fill();
      c.strokeStyle = sk; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-1, 0); c.lineTo(3, 2); c.stroke(); }); });
  // тумбочка с лампой, стакан, пузырёк, часы
  st.add(dep(150, 40, 408), () => { bxl(G, 128, 176, 0, 62, 382, 432, '#4a3220', { top: '#5a3e28' }); bxl(G, 131, 173, 14, 36, 381.6, 382, '#2a1c12', { line: 'rgba(0,0,0,.6)' });
    SP(166, 62, 392, () => { c.fillStyle = 'rgba(190,215,235,.35)'; c.strokeStyle = 'rgba(220,235,250,.6)'; c.lineWidth = .6; c.beginPath(); c.moveTo(-3.5, 0); c.lineTo(3.5, 0); c.lineTo(4, -9); c.lineTo(-4, -9); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(150,190,220,.5)'; c.fillRect(-3.3, -6, 6.6, 5.2); });
    SP(140, 62, 394, () => { c.fillStyle = '#c8741a'; c.fillRect(-3, -9, 6, 9); c.fillStyle = '#e8e4d4'; c.fillRect(-3, -6.4, 6, 3); c.fillStyle = '#f0f0ea'; c.fillRect(-3.4, -11, 6.8, 2.2); }); });
  st.add(dep(LP.x, LP.y, LP.z), () => lantern(t, LP.x, 62, LP.z - 10, lampOn, G, { flick: o.flick }));
  // кресло/стул с одеждой слева и картина
  st.add(dep(-150, 40, 170), () => { for (const [x, z] of [[-175, 150], [-125, 150], [-175, 200], [-125, 200]]) bxl(G, x - 2.5, x + 2.5, 0, 42, z - 2.5, z + 2.5, '#4a3220', { line: null }); bxl(G, -180, -120, 42, 48, 145, 205, '#5a3e28', { top: '#6a4a30' }); bxl(G, -180, -176, 48, 100, 145, 205, '#5a3e28');
    SP(-150, 48, 175, () => { c.fillStyle = G.lit('#6a4a3a', -150, 56, 175, 1.1); c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(-24, -14, -10, -16); c.quadraticCurveTo(8, -20, 22, -10); c.lineTo(24, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .7; c.stroke(); }); });
  { const zx = 300, x = -hw + .5; face([[x, 120, 360], [x, 120, 410], [x, 175, 410], [x, 175, 360]], G.lit('#3a2a22', x, 150, 385), G.lit('#2a1c14', x, 150, 385), 4); face([[x, 126, 366], [x, 126, 404], [x, 169, 404], [x, 169, 366]], G.lit('#8a9a7a', x, 150, 385), null); }
  const post = () => { const p = proj(LP.x, LP.y + 14, LP.z - 10); if (p[2] > 60 && lampOn > .05) motes(t, p[0] - 230, p[1] - 200, 460, 340, { n: 20, a: .4, seed: 5, size: 1.5 }); };
  return finishRoom(o, B, post, { lit: G.lit, agnes: ainfo });
}

// ================================================================ КУХНЯ (все ужинают; часы на стене)
// o: time (часы на стене, десятичные часы, по умолчанию 19.0), lantern 0..1, stove 0..1, bowls (0..4 — сколько мисок), steam 0..1, cam, actors
//    возвращает seats: места для актёров [{X, Z, view}] (X,Z — пол; на стул садятся через personAt3 с y: 0 и сдвигом), clock {x,y,z}
function wallClock(t, x, y, z, hours, G) {
  SP(x, y, z, () => { const c = S.c, R = 17; shade(() => { c.beginPath(); c.arc(0, 0, R, 0, TAU); }, G.lit('#efe9d6', x, y, z, 1.25), { bbox: [-R, -R, 2 * R, 2 * R], line: 1.6, spec: .15, lineC: '#2a2118' });
    c.strokeStyle = '#2a2118'; c.lineWidth = .9; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r0 = i % 3 ? R * .84 : R * .76; c.beginPath(); c.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); c.lineTo(Math.sin(a) * R * .93, -Math.cos(a) * R * .93); c.lineWidth = i % 3 ? .6 : 1.4; c.stroke(); }
    c.fillStyle = '#2a2118'; c.font = 'bold 5.4px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [n, a] of [[12, 0], [3, 90], [6, 180], [9, 270]]) c.fillText(String(n), Math.sin(a * Math.PI / 180) * R * .62, -Math.cos(a * Math.PI / 180) * R * .62);
    const hh = (hours % 12) / 12 * TAU, mm = (hours % 1) * TAU; c.lineCap = 'round'; c.strokeStyle = '#16120e'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(hh) * R * .5, -Math.cos(hh) * R * .5); c.stroke(); c.lineWidth = 1.1; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(mm) * R * .78, -Math.cos(mm) * R * .78); c.stroke();
    c.fillStyle = '#16120e'; c.beginPath(); c.arc(0, 0, 1.3, 0, TAU); c.fill(); });
}
export function kitchen(t, o = {}) {
  const B = begin(o, { x: 0, y: 132, z: -40, f: 930 }), c = S.c, st = B.st, hw = 285, h = 250, z0 = -330, z1 = 560, lanternOn = o.lantern ?? 1, stoveK = o.stove ?? 1, bowls = o.bowls ?? 4, steamK = o.steam ?? 1;
  const src = [{ x: 0, y: 118, z: 330, k: 1.2 * lanternOn, col: CANDLE, s: 250 }, { x: 225, y: 55, z: 425, k: .85 * stoveK, col: [1, .5, .18], s: 140 }].concat(o.lights || []);
  const G = makeLight(src, [.055, .06, .085]);
  c.fillStyle = '#020306'; c.fillRect(0, 0, S.W, S.H);
  shellL(G, { hw, h, z0, z1, floor: '#5e4630', ceil: '#6a5e4a', wall: '#8a7c62', back: '#7e705a', dado: '#4a5a4a', dadoH: 90 });
  // окно со светомаскировкой
  { const WX0 = -200, WX1 = -70, WY0 = 105, WY1 = 205, wz = z1 - .5; face([[WX0, WY0, wz], [WX1, WY0, wz], [WX1, WY1, wz], [WX0, WY1, wz]], G.lit('#0e0e12', -135, 150, wz), null);
    for (let i = 0; i < 8; i++) { const xa = lerp(WX0 - 8, WX1 + 8, i / 8), xb = lerp(WX0 - 8, WX1 + 8, (i + 1) / 8); face([[xa, WY0 - 8, wz - 2], [xb, WY0 - 8, wz - 2], [xb, WY1 + 8, wz - 2], [xa, WY1 + 8, wz - 2]], G.lit(i % 2 ? '#141519' : '#202126', xa, 150, wz), null); }
    face([[WX0 - 10, WY0 - 10, wz - 2.5], [WX1 + 10, WY0 - 10, wz - 2.5], [WX1 + 10, WY1 + 10, wz - 2.5], [WX0 - 10, WY1 + 10, wz - 2.5]], null, G.lit('#cfc4a8', -135, 150, wz), 5); }
  // полки с банками и мешок муки
  for (let r = 0; r < 2; r++) { const y = 135 + r * 52, x0 = 20, x1 = 190; face([[x0, y, z1 - 24], [x1, y, z1 - 24], [x1, y, z1], [x0, y, z1]], G.lit('#5a4630', 100, y, 545), 'rgba(0,0,0,.5)', 1.5);
    for (let i = 0; i < 8; i++) { const bx = x0 + 10 + i * 20; st.add(dep(bx, y, z1 - 12), () => SP(bx, y, z1 - 12, () => { const hh = 16 + rnd(i + r * 8, 3) * 10, col = ['#c8a050', '#8a5a2a', '#a8b090', '#d0c8a8'][Math.floor(rnd(i + r * 8, 4) * 4)]; c.fillStyle = 'rgba(170,200,215,.28)'; c.strokeStyle = 'rgba(210,230,240,.45)'; c.lineWidth = .5; c.beginPath(); c.roundRect(-6, -hh, 12, hh, 2); c.fill(); c.stroke(); c.fillStyle = G.lit(col, bx, y + 10, z1, 1.2); c.fillRect(-5, -hh * .7, 10, hh * .6); c.fillStyle = G.lit('#6a6a64', bx, y + hh, z1); c.fillRect(-6.4, -hh - 2, 12.8, 2.6); })); } }
  st.add(dep(-230, 0, 480), () => SP(-230, 0, 480, () => { c.fillStyle = G.lit('#c8b890', -230, 20, 480, 1.2); c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(-24, -26, -14, -46); c.lineTo(14, -46); c.quadraticCurveTo(24, -26, 18, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .8; c.stroke(); c.fillStyle = G.lit('#b4402a', -230, 26, 480); c.fillRect(-14, -34, 28, 12); c.fillStyle = '#f0ead8'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('FLOUR', 0, -25); }));
  const ck = { x: 90, y: 190, z: z1 - 1 }; st.add(dep(ck.x, ck.y, ck.z) - 2, () => wallClock(t, ck.x, ck.y, ck.z - .5, o.time ?? 19, G)); 
  // печь-буржуйка справа с чайником
  st.add(dep(225, 45, 425), () => { bxl(G, 195, 255, 0, 96, 385, 465, '#25262a', { top: '#34363b' }); bxl(G, 223, 233, 96, 250, 415, 425, '#1c1d20', { line: null });
    face([[194.4, 28, 405], [194.4, 62, 405], [194.4, 62, 445], [194.4, 28, 445]], mixC('#1a0a06', '#ff9a30', stoveK * (.8 + .2 * noise1(t * 9, 2))), '#0a0a0c', 3);
    const p = proj(194, 45, 425); if (p[2] > 50 && stoveK > 0) glow(p[0], p[1], cam.f * 130 / p[2], '#ff7a20', .55 * stoveK * (.85 + .15 * noise1(t * 7, 1)));
    SP(225, 96, 440, () => { shade(() => { c.beginPath(); c.moveTo(-11, 0); c.lineTo(11, 0); c.lineTo(8, -14); c.lineTo(-8, -14); c.closePath(); }, G.lit('#6a6e76', 225, 106, 440, 1.2), { bbox: [-11, -14, 22, 14], line: .8, spec: .3 }); c.strokeStyle = '#2a2d33'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, -14, 8, Math.PI, 0); c.stroke(); c.beginPath(); c.moveTo(11, -9); c.lineTo(18, -16); c.lineTo(16, -17); c.lineTo(9, -11); c.fill(); });
    steamAt(t, 242, 118, 440, 18, 40, .3 * steamK * stoveK, 7, 5); });
  // стол: столешница, ножки; лампа, миски, хлеб, кружки
  const TX0 = -115, TX1 = 115, TZ0 = 270, TZ1 = 395, TY = 74;
  st.add(dep(0, TY, 332), () => { for (const [x, z] of [[TX0 + 4, TZ0 + 4], [TX1 - 8, TZ0 + 4], [TX0 + 4, TZ1 - 8], [TX1 - 8, TZ1 - 8]]) bxl(G, x, x + 5, 0, TY, z, z + 5, '#3a2814', { line: null });
    bxl(G, TX0, TX1, TY, TY + 5, TZ0, TZ1, '#7a5636', { top: '#8a6440', front: '#6a4a2e' });
    P3([TX0 + 2, TY + 5.4, TZ0 + 2], [1, 0, 0], [0, 0, 1], () => { c.strokeStyle = 'rgba(40,24,10,.3)'; c.lineWidth = .6; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, i * 20); c.lineTo(226, i * 20); c.stroke(); } }, 60); });
  const bowlPos = [[-62, 300], [62, 300], [-40, 362], [66, 362]];
  for (let i = 0; i < Math.min(4, bowls); i++) { const [bx, bz] = bowlPos[i]; st.add(dep(bx, TY + 5, bz), () => { SP(bx, TY + 5, bz, () => { c.scale(1.35, 1.35); shade(() => { c.beginPath(); c.moveTo(-9, -5); c.quadraticCurveTo(-8, 0, 0, 0); c.quadraticCurveTo(8, 0, 9, -5); c.closePath(); }, G.lit('#e8e4d4', bx, TY + 8, bz, 1.2), { bbox: [-9, -5, 18, 5], line: .7, spec: .3 });
      c.fillStyle = G.lit('#a8703a', bx, TY + 9, bz, 1.2); c.beginPath(); c.ellipse(0, -5, 8.4, 1.8, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,230,180,.35)'; c.beginPath(); c.ellipse(-2, -5.3, 3, .6, 0, 0, TAU); c.fill(); }); steamAt(t, bx, TY + 10, bz, 10, 22, .32 * steamK, 10 + i, 3); }); }
  st.add(dep(0, TY, 372), () => { SP(8, TY + 5, 372, () => { c.fillStyle = G.lit('#a88650', 8, TY + 8, 372, 1.2); c.beginPath(); c.ellipse(0, -2, 11, 3.2, 0, 0, TAU); c.fill(); c.fillStyle = G.lit('#c8a468', 8, TY + 8, 372, 1.2); c.beginPath(); c.ellipse(0, -3.4, 10, 2.6, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(80,50,20,.5)'; c.lineWidth = .5; c.beginPath(); c.moveTo(-3, -4); c.lineTo(-1, -2); c.moveTo(3, -4.4); c.lineTo(5, -2.4); c.stroke(); }); });
  st.add(dep(0, TY, 332), () => lantern(t, 0, TY + 5, 332, lanternOn, G, { flick: o.flick }));
  // стулья: места для актёров; спинки к краю стола
  const seats = [{ X: -150, Z: 332, view: 'side', facing: 1 }, { X: 150, Z: 332, view: 'side', facing: -1 }, { X: 0, Z: 430, view: 'front' }, { X: 0, Z: 235, view: 'back' }];
  const chairs = o.chairs ?? [0, 1, 2];
  for (const [i, s] of seats.entries()) if (chairs.includes(i)) st.add(dep(s.X, 40, s.Z) + 6, () => { const x = s.X, z = s.Z; for (const [dx, dz] of [[-17, -17], [17, -17], [-17, 17], [17, 17]]) bxl(G, x + dx - 2, x + dx + 2, 0, 42, z + dz - 2, z + dz + 2, '#4a3220', { line: null }); bxl(G, x - 20, x + 20, 42, 47, z - 20, z + 20, '#5a3e28', { top: '#6a4a30' });
    if (s.view === 'side') bxl(G, s.facing > 0 ? x - 22 : x + 18, s.facing > 0 ? x - 18 : x + 22, 47, 100, z - 20, z + 20, '#5a3e28'); else bxl(G, x - 20, x + 20, 47, 100, s.view === 'front' ? z + 18 : z - 22, s.view === 'front' ? z + 22 : z - 18, '#5a3e28'); });
  const post = () => { const p = proj(0, 125, 332); if (p[2] > 60 && lanternOn > .05) motes(t, p[0] - 300, p[1] - 220, 600, 400, { n: 26, a: .4, seed: 7, size: 1.5 }); };
  return finishRoom(o, B, post, { lit: G.lit, seats, clock: ck });
}
