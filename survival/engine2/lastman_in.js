// engine2 — интерьеры эпизода «Every man on Earth disappeared except you» (мир теперь только женщины).
// Всё в настоящем 3D (store3d: cam/setCam/proj/poly3), единицы — сантиметры: X вправо, Y вверх от пола, Z вглубь комнаты.
// Каждая комната: fn(t, o). o.cam переопределяет камеру. Дальнее рисуется раньше, ближнее позже (stage из depth.js, ключ = z проекции).
// Люди ставятся на пол через personAt3 / heroAt3 (масштаб R = cam.f*27/z, в ту же очередь stage, что и мебель):
//   room(t, { actors: st => { personAt3(X, Z, look, { st, ... }); heroAt3(X, Z, { st, ... }); } })
//   либо room(t, { st })  — комната только ДОБАВИТ мебель в st (без flush); тогда вызови st.flush() сам и потом r.post() (свет/пыль).
// Кадр зависит только от t.
import { S, TAU, clamp, lerp, rnd, noise1, fbm1, mixC, rgba, shadeC, ell, eIO, eOut, smooth, ballistic, impactsOf, spring } from './core.js';
import { stage } from './depth.js';
import { shade, glow, contactShadow, puff, motes, beam, darkness, shards } from './fx.js';
import { cam, setCam, proj, poly3, toCam } from './store3d.js';
import { personDraw, look } from './people.js';
import { hero } from './hero.js';
import { drawStick } from '../styles/stick/stickman.js';

const NEAR = 15, INK = '#16181d';
const Lt = (h, k) => mixC('#04050a', h, clamp(k, 0, 1));                     // цвет при освещённости k (0 чёрный .. 1 как есть)
const rgbS = h => { const n = parseInt(h.slice(1), 16); return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; };
const flick = (t, seed = 1, a = .06) => 1 - a * (.5 + .5 * Math.sin(t * 47 + seed * 3.1)) * (noise1(t * 9, seed) > .55 ? 1 : .15);

// ================================================================ 3D-помощники
function face(pts, fill, line = 'rgba(6,8,12,.55)', lw = 1.5) {
  const c = S.c; if (!poly3(pts)) return false;
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
  return true;
}
// ящик: видимые грани (верх, боковая, передняя, задняя) — по положению камеры. k — освещённость.
export function box(x0, x1, y0, y1, z0, z1, base, o = {}) {
  const k = o.k ?? 1, ln = o.line === undefined ? 'rgba(6,8,12,.55)' : o.line, lw = o.lw || 1.5;
  if (cam.y > y1) face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], o.topC || Lt(base, k * (o.topK ?? 1.05)), ln, lw);
  if (cam.x < x0) face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], o.sideC || Lt(base, k * .56), ln, lw);
  if (cam.x > x1) face([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], o.sideC || Lt(base, k * .56), ln, lw);
  if (cam.z < z0) face([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], o.frontC || Lt(base, k * .82), ln, lw);
  if (cam.z > z1) face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], o.backC || Lt(base, k * .45), ln, lw);
  if (cam.y < y0) face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], o.botC || Lt(base, k * .5), ln, lw);   // снизу (потолочные трубы, балки)
}
function line3(A, B, col, lw = 1.5) {   // отрезок в 3D с отсечением по ближней плоскости
  let a = toCam(...A), b = toCam(...B); if (a[2] < NEAR && b[2] < NEAR) return;
  if (a[2] < NEAR) { const k = (NEAR - a[2]) / (b[2] - a[2]); a = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), NEAR]; }
  if (b[2] < NEAR) { const k = (NEAR - b[2]) / (a[2] - b[2]); b = [lerp(b[0], a[0], k), lerp(b[1], a[1], k), NEAR]; }
  const c = S.c, f = cam.f; c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
  c.moveTo(S.W / 2 + f * a[0] / a[2], S.H / 2 + cam.pitch - f * a[1] / a[2]); c.lineTo(S.W / 2 + f * b[0] / b[2], S.H / 2 + cam.pitch - f * b[1] / b[2]); c.stroke();
}
// плоскость в 3D с аффинным отображением (мелкие детали!). O — начало, U,V — единичные векторы осей, локальные единицы — см, v вверх.
export function P3(O, U, V, fn, Ln = 60) {
  const a = proj(...O); if (a[2] < 30) return;
  const pu = proj(O[0] + U[0] * Ln, O[1] + U[1] * Ln, O[2] + U[2] * Ln), pv = proj(O[0] + V[0] * Ln, O[1] + V[1] * Ln, O[2] + V[2] * Ln);
  if (pu[2] < 20 || pv[2] < 20) return;
  const c = S.c; c.save(); c.transform((pu[0] - a[0]) / Ln, (pu[1] - a[1]) / Ln, (pv[0] - a[0]) / Ln, (pv[1] - a[1]) / Ln, a[0], a[1]); fn(); c.restore();
}
// спрайт, стоящий в 3D: начало (x,y,z) -> экран, масштаб = cam.f/z пикселей на см, ось y вниз (как в 2D-рисунках)
export function SP(x, y, z, fn, sc = 1) {
  const p = proj(x, y, z); if (p[2] < 30) return; const s = cam.f / p[2] * sc, c = S.c;
  c.save(); c.translate(p[0], p[1]); c.scale(s, s); fn(s); c.restore();
}
// заливка грани градиентом от ближней точки A к дальней B
function gradFace(pts, base, k, A, B) {
  const c = S.c; if (!poly3(pts)) return;
  const a = proj(...A), b = proj(...B);
  if (a[2] > NEAR && b[2] > NEAR && Math.hypot(b[0] - a[0], b[1] - a[1]) > 4) { const g = c.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, Lt(base, k[0])); g.addColorStop(1, Lt(base, k[1])); c.fillStyle = g; }
  else c.fillStyle = Lt(base, (k[0] + k[1]) / 2);
  c.fill();
}
// оболочка комнаты: пол, потолок, две стены, задняя стена. k.{floor,wall,ceil}: [ближе, дальше]; k.back
function shell(s) {
  const { hw, h, z1 } = s, z0 = s.z0 ?? -700, K = s.k, zn = Math.max(z0, cam.z + 60), xl = s.xl ?? -hw, xr = s.xr ?? hw;
  gradFace([[xl, 0, z0], [xr, 0, z0], [xr, 0, z1], [xl, 0, z1]], s.floor, K.floor, [0, 0, zn], [0, 0, z1]);
  gradFace([[xl, h, z0], [xr, h, z0], [xr, h, z1], [xl, h, z1]], s.ceil, K.ceil, [0, h, zn], [0, h, z1]);
  gradFace([[xl, 0, z0], [xl, h, z0], [xl, h, z1], [xl, 0, z1]], s.wallL || s.wall, K.wall, [xl, h / 2, zn], [xl, h / 2, z1]);
  gradFace([[xr, 0, z0], [xr, h, z0], [xr, h, z1], [xr, 0, z1]], s.wallR || s.wall, K.wall, [xr, h / 2, zn], [xr, h / 2, z1]);
  const c = S.c; if (poly3([[xl, 0, z1], [xr, 0, z1], [xr, h, z1], [xl, h, z1]])) { c.fillStyle = Lt(s.back, K.back); c.fill(); }
}
function floorTiles(x0, x1, z0, z1, step, col, a = .1, checker = true) {   // шахматка/сетка на полу
  const c = S.c; z0 = Math.max(z0, cam.z + 40);
  for (let iz = Math.floor(z0 / step); iz * step < z1; iz++) for (let ix = Math.floor(x0 / step); ix * step < x1; ix++) {
    if (checker && (ix + iz) % 2) continue; const xa = Math.max(ix * step, x0), xb = Math.min((ix + 1) * step, x1), za = Math.max(iz * step, z0), zb = Math.min((iz + 1) * step, z1);
    if (xb > xa && zb > za && poly3([[xa, .2, za], [xb, .2, za], [xb, .2, zb], [xa, .2, zb]])) { c.fillStyle = rgba(col, a); c.fill(); } }
}
const NOT = null;
function ceilPanel(x, z, w, d, h, on, t, seed = 1) {   // потолочная лампа-панель; светится только если on
  const f = on * flick(t, seed + x * .01 + z * .01, .08);
  face([[x - w / 2, h - .5, z - d / 2], [x + w / 2, h - .5, z - d / 2], [x + w / 2, h - .5, z + d / 2], [x - w / 2, h - .5, z + d / 2]], mixC('#6a6e72', '#fbffff', f), 'rgba(0,0,0,.5)', 1.5);
  const p = proj(x, h - 6, z); if (p[2] > 40 && f > .05) glow(p[0], p[1], cam.f * 120 / p[2], '#f2f8ff', .22 * f);
}

// ================================================================ люди на полу
export const LOOKS = {
  cashier: { skin: '#eceae4', top: '#c8312b', topSh: '#9a241f', shoes: '#2a2420', hair: '#6b4426', kind: 'apron', apron: '#f1efe8', bun: 1 },
  waitress: { skin: '#e8e4dc', top: '#4ab0a8', topSh: '#378a83', shoes: '#f0efe8', hair: '#8a5a2a', kind: 'apron', apron: '#f6f1e6', pony: 1, skirt: '#4ab0a8', skirtL: .75 },
  guard: { skin: '#e6e0d6', top: '#1c1d22', topSh: '#101114', shoes: '#0c0c0e', hair: '#1a1614', kind: 'jacket', pony: 1 },
  guard2: { skin: '#dcd6cc', top: '#22242b', topSh: '#14151a', shoes: '#0c0c0e', hair: '#7a2a1a', kind: 'jacket', bun: 1 },
  suitGrey: { skin: '#eceae4', top: '#7a7f88', topSh: '#5a5f68', shoes: '#1a1a1c', hair: '#2a2a30', kind: 'jacket', bun: 1, skirt: '#6a6f78', skirtL: .8 },
  farmer: { skin: '#e6e0d6', top: '#9a5a3a', topSh: '#744228', shoes: '#3a2c24', hair: '#c8a050', kind: 'apron', apron: '#d8cfb0', long: 1.3 },
  scientist: { skin: '#eceae4', top: '#f2f2ee', topSh: '#c9cbcf', shoes: '#2a2a30', hair: '#3a2418', kind: 'jacket', pony: 1 },
  man: { skin: '#dcd6cc', top: '#2a3040', topSh: '#1c2230', shoes: '#101214', hair: '#2a2a30', kind: 'jacket' },
  sailor: { skin: '#d8d2c8', top: '#1d2a44', topSh: '#121c30', shoes: '#0c0c0e', hair: '#1a1614', kind: 'jacket' },
};
export const lookOf = (i, seed = 1) => look(i, seed, 'f');
function handOf(x, y, R, side, [s, e]) {   // кисть drawStick-куклы: плечо (side*.57R, -3.6R), плечо 0.95R, предплечье 0.9R
  const sh = [x + side * R * .57, y - R * 3.6], el = [sh[0] + Math.sin(s) * R * .95, sh[1] + Math.cos(s) * R * .95];
  return [el[0] + Math.sin(s + e) * R * .9, el[1] + Math.cos(s + e) * R * .9];
}
function figure(t, x, y, R, O, o) {   // кукла; если заданы руки/ноги — рисуем drawStick напрямую, иначе personDraw
  if (!(o.armL || o.armR || o.legL || o.legR)) return personDraw(t, x, y, R, O, o);
  const c = S.c, i = o.i || 0; c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.facing === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
  const sw = noise1(t * .7 + i * 3.1, i) * .06;
  drawStick(c, x, y, R, { outfit: O, mood: o.mood || 'neutral', look: o.look || [0, 0], blink: o.blink || 0, lean: o.lean || 0, back: o.back, ponySw: Math.sin(t * 3 + i) * .2,
    armL: o.armL || [-.15 + sw, 0], armR: o.armR || [.15 - sw, 0], legL: o.legL, legR: o.legR, tilt: o.tilt });
  c.restore();
}
// человек на полу в точке (X,Z): R = cam.f*27/z. o: st (очередь), y (высота ног над полом), facing, mood, walk, back, armL/armR, bias (сдвиг глубины), onDraw(px,py,R) — доп. рисование после.
export function personAt3(X, Z, O, o = {}) {
  const p = proj(X, o.y || 0, Z); if (p[2] < 40) return null; const R = cam.f * (o.r || 27) / p[2], t = S.t;
  const info = { x: p[0], y: p[1], R, z: p[2], s: R / 27, head: [p[0], p[1] - R * 4.95], hand: side => { const hh = handOf(p[0], p[1], R, side, side > 0 ? (o.armR || [.15, 0]) : (o.armL || [-.15, 0])); if (o.facing === -1) hh[0] = 2 * p[0] - hh[0]; return hh; } };
  const draw = () => { figure(t, p[0], p[1], R, O, { i: Math.round(X + Z), ...o, look: o.look || [(o.facing === -1 ? -1 : 1) * R * .05, 0] }); if (o.onDraw) o.onDraw(info); };
  if (o.st) o.st.add(p[2] + (o.bias || 0), draw, { kind: 'person', x: p[0], y: p[1], s: R }); else draw();
  return info;
}
// герой на полу. o: st, view ('front'|'side'|'back'), mood, lamp, facing, lamp-луч (beam) и т.д. — всё как у hero()
export function heroAt3(X, Z, o = {}) {
  const p = proj(X, o.y || 0, Z); if (p[2] < 40) return null; const R = cam.f * 27 / p[2];
  const info = { x: p[0], y: p[1], R, z: p[2], s: R / 27, head: [p[0], p[1] - R * 4.95], lamp: [p[0], p[1] - R * 5.64] };
  const draw = () => hero(p[0], p[1], R, { view: 'front', ...o, st: undefined });
  if (o.st) o.st.add(p[2] + (o.bias || 0), draw, { kind: 'hero', x: p[0], y: p[1], s: R }); else draw();
  return info;
}
// каркас комнаты: ставит камеру, даёт очередь глубины и «финиш» (actors -> flush -> post)
function begin(o, defCam) { setCam(o.cam || defCam); const st = o.st || stage(); return { st, own: !o.st }; }
function end(o, B, post) {
  if (o.actors) o.actors(B.st);
  if (B.own) { B.st.flush(); post(); }
  return { post, st: B.st };
}
const at = (x, y, z) => proj(x, y, z);
const dep = (x, y, z) => proj(x, y, z)[2];

// ================================================================ реквизит (2D, единицы — см; x,y — центр основания)
export function folder(x, y, s, rot = 0, open = 0, o = {}) {   // папка «PROGRAM»; open 0..1 — обложка раскрывается; o.flat — сжатие по вертикали (лежит на столе)
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s * (o.flat ?? 1)); c.rotate(rot);
  const W = 31, H = 23, w = W / 2;
  shade(() => { c.beginPath(); c.roundRect(-w, -H, W, H, 1); }, '#c8a45e', { bbox: [-w, -H, W, H], spec: 0, line: .9, lx: -.3, ly: -.7 });
  c.fillStyle = '#b08d4a'; c.beginPath(); c.moveTo(-w, -H); c.lineTo(-w + 2, -H - 2.6); c.lineTo(-w + 11, -H - 2.6); c.lineTo(-w + 13, -H); c.closePath(); c.fill(); c.strokeStyle = '#3a2a10'; c.lineWidth = .8; c.stroke();
  if (open > .02) {   // бумаги внутри
    c.fillStyle = '#f4f1e8'; for (let i = 0; i < 3; i++) { c.save(); c.translate(i * .5, -1 - i * .6); c.rotate((i - 1) * .02); c.fillRect(-w + 1.5, -H + 1.5, W - 3, H - 3); c.strokeStyle = '#8a8a86'; c.lineWidth = .3; c.strokeRect(-w + 1.5, -H + 1.5, W - 3, H - 3); c.restore(); }
    c.fillStyle = '#4a4a50'; for (let i = 0; i < 6; i++) c.fillRect(-w + 4, -H + 4 + i * 2.8, W - 8 - (i % 3) * 5, .7);
  }
  const k = Math.cos(open * Math.PI * .92);   // обложка: шарнир по левому краю
  c.save(); c.translate(-w, 0); c.scale(k, 1);
  c.fillStyle = k >= 0 ? '#d6b46c' : '#a68645'; c.beginPath(); c.roundRect(0, -H, W, H, 1); c.fill(); c.strokeStyle = '#3a2a10'; c.lineWidth = .9; c.stroke();
  if (k > 0) { c.fillStyle = '#b3262c'; c.fillRect(2.4, -H + 5.5, W - 4.8, 6.2); c.strokeStyle = '#fff'; c.lineWidth = .4; c.strokeRect(2.9, -H + 6, W - 5.8, 5.2);
    c.fillStyle = '#fff'; c.font = '4.4px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PROGRAM', W / 2, -H + 8.7);
    c.fillStyle = '#7a5c26'; c.fillRect(W / 2 - 4, -H + 14, 8, .6); c.fillRect(W / 2 - 6, -H + 15.6, 12, .6); c.fillStyle = '#b3262c'; c.fillRect(W - 8, -H + 17.5, 5, 2.2); }
  c.restore(); c.restore();
}
export function coolerBag(x, y, s, o = {}) {   // сумка-холодильник (мед. груз): синяя, белая крышка, ремень, снежинка
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); const w = 22, h = 24;
  contactShadow(0, 0, 40, 0, .4);
  c.strokeStyle = '#1b1d22'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-9, -h + 3); c.bezierCurveTo(-9, -h - 11, 9, -h - 11, 9, -h + 3); c.stroke();
  c.strokeStyle = '#d6d9dd'; c.lineWidth = .9; c.beginPath(); c.moveTo(-9, -h + 3); c.bezierCurveTo(-9, -h - 11, 9, -h - 11, 9, -h + 3); c.stroke();
  shade(() => { c.beginPath(); c.roundRect(-w, -h, w * 2, h, 3); }, '#2f6fb5', { bbox: [-w, -h, w * 2, h], line: 1.3, spec: .25 });
  shade(() => { c.beginPath(); c.roundRect(-w - .6, -h - 3, w * 2 + 1.2, 6.5, 2.5); }, '#eef2f4', { bbox: [-w, -h - 3, w * 2, 6.5], line: 1.1, spec: .2 });
  c.strokeStyle = '#1b2a44'; c.lineWidth = .8; c.setLineDash([1.4, 1]); c.beginPath(); c.moveTo(-w + 2, -h + 3.8); c.lineTo(w - 2, -h + 3.8); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#e8f2ff'; c.beginPath(); c.arc(0, -h * .45, 7, 0, TAU); c.fill(); c.strokeStyle = '#1b2a44'; c.lineWidth = 1; c.stroke();
  c.strokeStyle = '#2f6fb5'; c.lineWidth = .9; for (let i = 0; i < 3; i++) { const a = i * TAU / 6; c.beginPath(); c.moveTo(Math.cos(a) * 5.4, -h * .45 + Math.sin(a) * 5.4); c.lineTo(-Math.cos(a) * 5.4, -h * .45 - Math.sin(a) * 5.4); c.stroke(); }
  c.fillStyle = '#c8312b'; c.fillRect(w - 7, -h + 8, 5, 1.4); c.fillRect(w - 6.2, -h + 7.2, 1.4, 3);   // красный крест-метка
  c.restore();
}
export function microscope(x, y, s, o = {}) {   // световой микроскоп; o.on — подсветка столика
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); contactShadow(0, 0, 36, 0, .35);
  shade(() => { c.beginPath(); c.roundRect(-11, -4, 22, 4, 1.5); }, '#2c3036', { bbox: [-11, -4, 22, 4], line: 1, spec: .2 });
  shade(() => { c.beginPath(); c.moveTo(4, -4); c.bezierCurveTo(14, -6, 15, -30, 6, -37); c.lineTo(1, -33); c.bezierCurveTo(8, -26, 7, -12, 0, -4); c.closePath(); }, '#e9ebee', { bbox: [0, -37, 16, 33], line: 1, spec: .35 });
  shade(() => { c.beginPath(); c.roundRect(-8, -35, 11, 4, 1); }, '#3a3f47', { bbox: [-8, -35, 11, 4], line: .8, spec: .1 });
  shade(() => { c.beginPath(); c.moveTo(-5, -31); c.lineTo(1, -31); c.lineTo(.2, -17); c.lineTo(-4.2, -17); c.closePath(); }, '#d4d7db', { bbox: [-5, -31, 6, 14], line: .9, spec: .3 });
  c.save(); c.translate(-6, -35); c.rotate(-.5); shade(() => { c.beginPath(); c.roundRect(-2, -9, 4, 10, 1); }, '#23262b', { bbox: [-2, -9, 4, 10], line: .8, spec: .15 }); c.restore();
  shade(() => { c.beginPath(); c.roundRect(-9, -14, 16, 2.2, .8); }, '#2c3036', { bbox: [-9, -14, 16, 2.2], line: .8, spec: .1 });
  c.fillStyle = '#9fb3b6'; c.fillRect(-7, -15.2, 5, .9); c.fillStyle = '#23262b'; ell(2.5, -10, 2.8, 2.8); c.fill(); ell(2.5, -10, 1, 1); c.fillStyle = '#8a8f96'; c.fill();
  if (o.on) { glow(-2, -13, 14, '#fff6d0', .55); }
  c.restore();
}
export function burnerPhone(x, y, s, o = {}) {   // чёрный кнопочный «одноразовый» телефон. o.buzz — вибрирует; o.flat — сжатие (лежит на столе); o.t
  const c = S.c, t = o.t ?? S.t, b = o.buzz ? 1 : 0;
  c.save(); c.translate(x + b * Math.sin(t * 95) * .35 * s, y + b * Math.cos(t * 83) * .25 * s); c.scale(s, s * (o.flat ?? 1)); c.rotate((o.rot || 0) + b * Math.sin(t * 71) * .018);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(-3.2, -6.4, 7.2, 13.4, 1.6); c.fill();   // тень
  shade(() => { c.beginPath(); c.roundRect(-3.4, -6.8, 6.8, 13.6, 1.4); }, '#15171b', { bbox: [-3.4, -6.8, 6.8, 13.6], line: .5, lineC: '#000', spec: .12 });
  c.fillStyle = b ? '#7fe29a' : '#1d3a2a'; c.beginPath(); c.roundRect(-2.4, -5.8, 4.8, 3.6, .4); c.fill();
  if (b) { c.fillStyle = '#0c2a14'; c.font = '1.5px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NEW MSG', 0, -4.4); c.fillRect(-1.8, -3.6, 3.6, .35); }
  c.fillStyle = '#2b2e34'; for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { c.beginPath(); c.roundRect(-2.3 + q * 1.65, -1.4 + r * 1.7, 1.3, 1.1, .3); c.fill(); }
  c.restore();
  if (b) { glow(x, y - 2 * s * (o.flat ?? 1), 7 * s, '#9dffb0', .35 + .2 * Math.sin(t * 40)); const c2 = S.c; c2.save(); c2.strokeStyle = 'rgba(200,255,210,.45)'; c2.lineWidth = Math.max(1, .25 * s);
    for (let i = 1; i <= 2; i++) { c2.beginPath(); c2.arc(x, y, (5 + i * 2.6 + (t * 20 % 2.6)) * s, -.5, .5 + TAU * .0); c2.stroke(); } c2.restore(); }
}
export function noodleCup(x, y, s, o = {}) {   // стаканчик лапши с паром и палочками; o.lift — палочки подняты (лапша свисает)
  const c = S.c, t = o.t ?? S.t; c.save(); c.translate(x, y); c.scale(s, s);
  shade(() => { c.beginPath(); c.moveTo(-6.5, -10); c.lineTo(6.5, -10); c.lineTo(4.6, 0); c.lineTo(-4.6, 0); c.closePath(); }, '#d8312b', { bbox: [-6.5, -10, 13, 10], line: .6, spec: .15 });
  c.fillStyle = '#f4d23a'; c.fillRect(-5.6, -6.6, 11.2, 2.4);
  c.fillStyle = '#e9e4d2'; c.beginPath(); c.ellipse(0, -10, 6.6, 1.5, 0, 0, TAU); c.fill(); c.strokeStyle = '#2a1a10'; c.lineWidth = .5; c.stroke();
  c.fillStyle = '#e8c978'; c.beginPath(); c.ellipse(0, -10.2, 5.6, 1.1, 0, 0, TAU); c.fill();
  c.strokeStyle = '#d9b05a'; c.lineWidth = .5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-4 + i * 2, -10.2); c.quadraticCurveTo(-3 + i * 2, -12.4, -2 + i * 2, -10.2); c.stroke(); }
  if (o.lift) { c.strokeStyle = '#3a2a1a'; c.lineWidth = .7; c.beginPath(); c.moveTo(1, -11); c.lineTo(7, -24); c.moveTo(2.3, -11); c.lineTo(8.3, -24); c.stroke();
    c.strokeStyle = '#e8c978'; c.lineWidth = .5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(1.5 + i * .3, -11.2); c.bezierCurveTo(3 + i, -17 + Math.sin(t * 3 + i) * .6, 6 + i * .3, -17, 7.4 + i * .25, -22); c.stroke(); } }
  c.restore();
  for (let i = 0; i < 4; i++) { const ph = ((t * .5 + i * .25) % 1), px = x + Math.sin(t * 2 + i * 2) * 1.6 * s + ph * 2 * s, py = y - (11 + ph * 22) * s, r = (2.5 + ph * 5) * s, al = .28 * (1 - ph);
    const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(235,235,235,${al})`); g.addColorStop(1, 'rgba(235,235,235,0)'); c.fillStyle = g; c.fillRect(px - r, py - r, r * 2, r * 2); }
}
export function laundryCart(x, y, s, o = {}) {   // тележка с бельём, вид сбоку. o: dir ±1 (куда едет), speed (см/с) -> вращение колёс = S.t*speed/радиус, wheel (угол вручную), towels 0..1, tilt
  const c = S.c, t = o.t ?? S.t, dir = o.dir || 1, rW = 7, ang = o.wheel ?? ((o.speed || 0) * t / rW) * dir;
  c.save(); c.translate(x, y); c.scale(s * dir, s); if (o.tilt) c.rotate(o.tilt);
  contactShadow(0, 0, 130, 0, .45);
  const W = 46, H = 56, bot = -14;
  // куча белья сверху (за передней сеткой — но выступает над краем)
  const T = 1 + (o.towels ?? 1);
  for (let i = 0; i < 9; i++) { const tw = 24 + rnd(i, 2) * 8, tx = -W + 6 + (i % 5) * 17 + rnd(i, 3) * 4, ty = bot - H + 8 - Math.floor(i / 5) * 7 * T * .6 - (i % 2) * 2 + 3;
    const col = ['#f4f2ec', '#e8ecf2', '#f0ebe0', '#dfe8ea'][i % 4]; shade(() => { c.beginPath(); c.roundRect(tx, ty, tw, 9, 3); }, col, { bbox: [tx, ty, tw, 9], line: .9, spec: .1, dark: -.25 });
    c.fillStyle = i % 3 ? '#4a76b8' : '#b8c3d4'; c.fillRect(tx + 3, ty + 2.6, tw - 6, 1.1); }
  // проволочный кузов
  c.fillStyle = 'rgba(210,214,220,.16)'; c.beginPath(); c.moveTo(-W, bot - H); c.lineTo(W, bot - H); c.lineTo(W - 4, bot); c.lineTo(-W + 4, bot); c.closePath(); c.fill();
  c.strokeStyle = '#7a828c'; c.lineWidth = .6; for (let i = 1; i < 12; i++) { const u = i / 12; c.beginPath(); c.moveTo(lerp(-W, W, u), bot - H); c.lineTo(lerp(-W + 4, W - 4, u), bot); c.stroke(); } for (let j = 1; j < 5; j++) { const v = j / 5, yy = bot - H + H * v, dx = 4 * v; c.beginPath(); c.moveTo(-W + dx, yy); c.lineTo(W - dx, yy); c.stroke(); }
  c.strokeStyle = '#4a515a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-W, bot - H); c.lineTo(W, bot - H); c.lineTo(W - 4, bot); c.lineTo(-W + 4, bot); c.closePath(); c.stroke();
  c.fillStyle = '#5a626c'; c.fillRect(-W + 2, bot - 2, W * 2 - 4, 5);              // рама-платформа
  c.strokeStyle = '#2a2e34'; c.lineWidth = 1.3; c.strokeRect(-W + 2, bot - 2, W * 2 - 4, 5);
  c.strokeStyle = '#4a515a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-W + 1, bot - H); c.lineTo(-W - 9, bot - H - 22); c.lineTo(-W - 9, bot - H - 24); c.stroke();   // ручка
  c.strokeStyle = '#2a2e34'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-W - 9, bot - H - 20); c.lineTo(-W - 9, bot - H - 33); c.stroke(); c.strokeStyle = '#1c1f24'; c.lineWidth = 1; c.beginPath(); c.moveTo(-W - 9, bot - H - 20); c.lineTo(-W - 9, bot - H - 33); c.stroke();
  // колёса
  for (const wx of [-W + 10, W - 10]) {
    c.fillStyle = '#4a515a'; c.fillRect(wx - 1.2, bot + 2, 2.4, 3); c.save(); c.translate(wx, -rW); c.rotate(ang);
    c.fillStyle = '#1c1f24'; c.beginPath(); c.arc(0, 0, rW, 0, TAU); c.fill(); c.fillStyle = '#9aa1ab'; c.beginPath(); c.arc(0, 0, rW * .55, 0, TAU); c.fill();
    c.strokeStyle = '#3a3f47'; c.lineWidth = .9; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * rW * .55, Math.sin(a) * rW * .55); c.stroke(); }
    c.fillStyle = '#d8312b'; c.beginPath(); c.arc(rW * .32, 0, 1, 0, TAU); c.fill(); c.restore(); }
  c.restore();
}

// ================================================================ 1. ПЕЩЕРА / ТУННЕЛЬ
const CAVE_Z0 = -380;
function caveRings(o, zFar) {
  const rings = [], N = 20, nar = o.narrow || 0, zN = o.narrowZ ?? 760;
  for (let i = 0, z = CAVE_Z0; z <= zFar; i++, z += 70) {
    const g = Math.exp(-Math.pow((z - zN) / 240, 2)), cx = 40 * Math.sin(z * .0011 + .4), w = 1 - nar * .6 * g, hh = 1 - nar * .28 * g, pts = [];
    for (let j = 0; j < N; j++) {
      const th = j / N * TAU, n = 1 + noise1(j * .9 + i * .45, 3) * .13 + (rnd(i * 31 + j, 5) - .5) * .17 + nar * g * (rnd(i + j * 7, 8) - .3) * .25;
      let x = cx + 175 * w * Math.cos(th) * n, y = 112 + 128 * hh * Math.sin(th) * n;
      if (y < 5) y = 2 + rnd(i * 13 + j, 9) * 9;
      pts.push([x, y, z]);
    }
    rings.push(pts);
  }
  return rings;
}
const rockPoly = (cx, cy, r, seed, rot) => { const c = S.c, n = 9; c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + rot, rr = r * (.7 + rnd(i, seed) * .5); i ? c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .9) : c.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .9); } c.closePath(); };
// o: lamp (0..1 яркость фонаря героя, true=1), lampAge (0..1: белый->жёлтый->оранжевый, мерцает и тускнеет), heroAt:[X,Z] (где стоит герой: от него светит лампа),
//    aim:[x,y,z] (куда светит), collapse (время t НАЧАЛА обвала; нет -> без обвала), collapseK (0..1 сколько камней), narrow (0..1 узкий проход, narrowZ — где), dark (0..1, 0.94)
export function caveTunnel(t, o = {}) {
  const B = begin(o, { x: 0, y: 150, z: -300, f: 1000 }), c = S.c, { W, H } = S;
  const lamp = o.lamp === undefined ? 1 : o.lamp === true ? 1 : +o.lamp || 0, age = o.lampAge || 0, [HX, HZ] = o.heroAt || [0, 420];
  const lampCol = age < .5 ? mixC('#f4f8ff', '#ffd978', age * 2) : mixC('#ffd978', '#ff9a3c', (age - .5) * 2);
  const lk = lamp * (1 - age * .35) * (age > .3 ? 1 - .22 * Math.max(0, noise1(t * 7, 4)) * (age) - .06 * Math.sin(t * 31) * age : 1);
  const t0c = o.collapse, ck = o.collapseK ?? 1, tc = t0c == null ? -1 : t - t0c;
  c.fillStyle = '#020203'; c.fillRect(0, 0, W, H);
  c.save(); if (tc >= 0 && tc < 3.2) { const e = Math.exp(-tc * 1.6) * 14 + (tc < 2.2 ? 2.5 : 0), os = 1 + .06 * Math.min(1, e / 3); c.translate(W / 2 + Math.sin(t * 61) * e, H / 2 + Math.cos(t * 53) * e * .8); c.scale(os, os); c.translate(-W / 2, -H / 2); }
  const rings = caveRings(o, 2600), lcol = rgbS(lampCol);
  const bright = (z, up) => clamp(1.15 - Math.max(0, z - HZ + 150) / 1250 - Math.max(0, HZ - 150 - z) / 500, .06, 1.1) * lk * (up > .35 ? .7 : up < -.25 ? 1.05 : .9);
  for (let i = rings.length - 2; i >= 0; i--) {
    const A = rings[i], Bq = rings[i + 1], N = A.length, zc = (A[0][2] + Bq[0][2]) / 2;
    for (let j = 0; j < N; j++) {
      const j2 = (j + 1) % N, th = (j + .5) / N * TAU, up = Math.sin(th), r1 = rnd(i * 17 + j, 4), wet = rnd(i * 5 + j, 6) > .82, br = bright(zc, up);
      const v = clamp((.38 + r1 * .5 + noise1(i * .7 + j * 1.3, 2) * .2) * (r1 < .12 ? .35 : 1));        // тёмные трещины и светлые выступы
      const base = mixC(wet ? '#3a4650' : '#3a342e', wet ? '#8c99a4' : '#a39683', v), tint = mixC(base, lampCol, .22 * br), col = Lt(tint, .1 + br * .95);
      if (!poly3([A[j], A[j2], Bq[j2], Bq[j]])) continue;
      c.fillStyle = col; c.fill(); c.strokeStyle = col; c.lineWidth = 1.2; c.stroke();                      // перекрытие швов цветом самой грани
      if (r1 > .45 && br > .15) { const m = [0, 1, 2].map(k => (A[j][k] + A[j2][k] + Bq[j2][k] + Bq[j][k]) / 4), sh = (P, f) => P.map((q, k) => lerp(q, m[k], f));
        if (poly3([sh(A[j], .35), sh(A[j2], .5), sh(Bq[j2], .3), sh(Bq[j], .45)])) { c.fillStyle = Lt(mixC(tint, r1 > .75 ? '#ffffff' : '#000000', .14), .1 + br * .95); c.fill(); } }
      if (wet && br > .5) { const a = proj(...A[j]), b = proj(...A[j2]); if (a[2] > 40 && b[2] > 40) { c.strokeStyle = `rgba(215,235,255,${(.5 + .3 * Math.sin(t * 1.7 + i + j * 2)) * (br - .4)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
    }
    // валуны на полу
    for (let b = 0; b < 2; b++) if (rnd(i * 3 + b, 51) > .9) { const bx = Math.sin(i * 1.7 + b) * 90 + 40 * Math.sin(zc * .0011 + .4), r = 16 + rnd(i, 52 + b) * 28, p = proj(bx, r * .6, zc);
      if (p[2] > 60) B.st.add(p[2], () => { const s2 = cam.f / p[2], br2 = bright(zc, -1); c.save(); rockPoly(p[0], p[1], r * s2, i + b, i); c.fillStyle = Lt(mixC('#4a423a', lampCol, .2 * br2), .1 + br2 * 1.0); c.fill(); c.strokeStyle = `rgba(10,8,6,.35)`; c.lineWidth = 1.5; c.stroke(); c.clip(); c.fillStyle = `rgba(255,240,210,${.18 * br2})`; c.beginPath(); c.moveTo(p[0] - r * s2, p[1]); c.lineTo(p[0], p[1] - r * s2); c.lineTo(p[0] + r * s2 * .2, p[1] - r * s2 * .3); c.closePath(); c.fill(); c.restore(); contactShadow(p[0], proj(bx, 0, zc)[1], r * 2.4 * s2, 0, .5); }); }
  }
  // сталактиты (капли воды): тонкие конусы с потолка + падающая капля
  for (let i = 0; i < 9; i++) { const z = 300 + i * 260, x = Math.sin(i * 2.7) * 90 + 40 * Math.sin(z * .0011 + .4), p = proj(x, 235, z), q = proj(x, 205 - rnd(i, 3) * 25, z); if (p[2] < 60) continue;
    B.st.add(p[2], () => { c.fillStyle = '#5d554d'; c.strokeStyle = 'rgba(8,6,5,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(p[0] - 11 * cam.f / p[2], p[1]); c.lineTo(q[0], q[1]); c.lineTo(p[0] + 11 * cam.f / p[2], p[1]); c.closePath(); c.fill(); c.stroke();
      const ph = (t * .6 + rnd(i, 5)) % 1, dy = ph * ph * 200 * cam.f / p[2]; if (ph > .15) { c.fillStyle = 'rgba(190,225,255,.7)'; ell(q[0], q[1] + dy, 1.6, 3); c.fill(); } }); }
  // обвал: камни падают по баллистике с отскоками
  const rocks = [];
  if (t0c != null) for (let i = 0; i < Math.round(16 * ck); i++) {
    const rx = HX + (rnd(i, 11) - .5) * 230, rz = HZ + 30 + rnd(i, 12) * 420, rr = 12 + Math.pow(rnd(i, 13), 2) * 55, ts = t0c + rnd(i, 14) * 1.2 + (i < 3 ? 0 : .25);
    const p0 = [rx, -228], v0 = [(rnd(i, 15) - .5) * 70, 0], opt = { g: 1500, groundY: -rr * .8, bounce: .32, spin: (rnd(i, 16) - .5) * 9, fric: .45 };
    if (t < ts) continue; const b = ballistic(t, ts, p0, v0, opt), imp = impactsOf(ts, p0, v0, opt, 3);
    rocks.push({ i, x: rx + (b.x - rx), h: -b.y, z: rz, r: rr, rot: b.rot, ti: imp.length ? imp[0][0] : null, imp });
  }
  for (const k of rocks) { const p = proj(k.x, k.h, k.z); if (p[2] < 40) continue; const s = cam.f / p[2];
    B.st.add(p[2], () => {
      contactShadow(p[0] - 0, proj(k.x, 0, k.z)[1], k.r * 2.6 * s, Math.max(0, k.h - k.r) * s, .5);
      c.save(); rockPoly(p[0], p[1], k.r * s, k.i, k.rot); c.fillStyle = mixC('#4f4841', '#8c8272', .4 + rnd(k.i, 3) * .4); c.fill(); c.strokeStyle = 'rgba(8,6,5,.9)'; c.lineWidth = 2.2; c.stroke();
      c.clip(); c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(p[0] - k.r * s, p[1] - k.r * s * .2); c.lineTo(p[0], p[1] - k.r * s); c.lineTo(p[0] + k.r * s * .3, p[1] - k.r * s * .1); c.closePath(); c.fill(); c.restore();
      for (const [ti] of k.imp.slice(0, 2)) puff(t, ti, p[0], proj(k.x, 0, k.z)[1], { n: 9, spread: k.r * s * 5, size: k.r * s * .55, color: '150,138,124', a: .5, life: 1.8, seed: k.i + 3, up: .5 });
    }, { kind: 'rock', x: p[0], y: p[1], s });
  }
  const lampP = proj(HX, 152, HZ), aim = o.aim || [HX + Math.sin(t * .6) * 25 + 30 * Math.sin(HZ * .0011 + .4) * .5, 118, HZ + 760], hit = proj(...aim);
  const post = () => {
    const lr = Math.max(150, cam.f * 330 / hit[2]), hr = Math.max(60, cam.f * 27 * 5.4 / lampP[2]);
    darkness(o.dark ?? .955, lk > .02 ? [{ x: hit[0], y: hit[1], r: lr * 1.5, a: .98 * Math.min(1, lk * 1.15) }, { x: lampP[0], y: lampP[1] + hr * .3, r: hr * 2.2, a: .75 * lk }, { x: hit[0] * .5 + lampP[0] * .5, y: hit[1] * .5 + lampP[1] * .5, r: lr, a: .6 * lk }] : [], '1,2,5');
    if (lk > .02) {
      const ang = Math.atan2(hit[1] - lampP[1], hit[0] - lampP[0]), len = Math.hypot(hit[0] - lampP[0], hit[1] - lampP[1]) * 1.05;
      beam(t, lampP[0], lampP[1], ang, len, .13, { a: .5 * lk, color: rgbS(lampCol), motesN: 40, seed: 9 });
      glow(hit[0], hit[1], lr * .9, lampCol, .32 * lk); glow(lampP[0], lampP[1], 70, lampCol, .8 * lk);
      motes(t, hit[0] - lr, hit[1] - lr * .7, lr * 2, lr * 1.4, { n: 55, a: .8 * lk, size: 2.4, inLight: (x, y) => clamp(1 - Math.hypot(x - hit[0], y - hit[1]) / lr) });
    }
    if (t0c != null && tc > 0) { const veil = .3 * smooth(tc / .9) * Math.exp(-Math.max(0, tc - 1.2) / 2.2); if (veil > .01) { c.fillStyle = `rgba(128,115,100,${veil})`; c.fillRect(-60, -60, W + 120, H + 120); } }
    if (t0c != null && tc > 0) puff(t, t0c, hit[0], hit[1] + 80, { n: 10, spread: 900, size: 120, color: '128,115,100', a: .13, life: 5.0, seed: 7, up: .3, cone: 2.4, drag: 1.1, g: 20 });
    c.restore();
  };
  return end(o, B, post);
}

// ================================================================ 2. МАГАЗИН У ЗАПРАВКИ
function prodRowsZ(z, x0, x1, y0, y1, rows, seed, k) {   // полки на задней стене (плоскость z, грань к камере): ряды товаров
  const c = S.c, a = proj(x0, y1, z), b = proj(x1, y0, z); if (a[2] < 30) return; const s = cam.f / a[2], rh = (y1 - y0) / rows;
  c.save(); c.beginPath(); c.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.clip();
  c.fillStyle = Lt('#3a3d44', k); c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
  const pal = ['#c8312b', '#2f6fb5', '#e8a91f', '#3c8a3a', '#7b2f86', '#e2622a', '#f0efe8', '#1f3c66'];
  for (let r = 0; r < rows; r++) { const yb = b[1] - r * rh * s - 3 * s;
    for (let x = a[0] + 2 * s, i = 0; x < b[0] - 8 * s; i++) { const w = (8 + rnd(i + r * 40, seed) * 9) * s, h = (rh * (.45 + rnd(i + r * 40, seed + 1) * .35)) * s, col = pal[Math.floor(rnd(Math.floor(i / 3) + r * 9, seed + 2) * pal.length)];
      c.fillStyle = Lt(col, k); c.fillRect(x, yb - h, w - 1.5, h); c.fillStyle = Lt('#f4f0e0', k * .8); c.fillRect(x + w * .15, yb - h * .65, w * .55, h * .22); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.strokeRect(x, yb - h, w - 1.5, h); x += w; }
    c.fillStyle = Lt('#9aa0a8', k); c.fillRect(a[0], yb + 1, b[0] - a[0], 3.4 * s); }
  c.restore();
}
function prodRowsX(x, z0, z1, y0, y1, rows, seed, k, dir = 1) {   // полка вдоль боковой стены (плоскость x, грань смотрит в комнату)
  const c = S.c, pal = ['#c8312b', '#2f6fb5', '#e8a91f', '#3c8a3a', '#7b2f86', '#e2622a', '#f0efe8', '#1f3c66'], rh = (y1 - y0) / rows;
  face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], Lt('#3a3d44', k), 'rgba(6,8,12,.7)', 2);
  for (let r = 0; r < rows; r++) { const yb = y0 + r * rh + 3; let z = z0 + 3, i = 0;
    while (z < z1 - 12) { const w = 8 + rnd(i + r * 40, seed) * 9, h = rh * (.45 + rnd(i + r * 40, seed + 1) * .35), col = pal[Math.floor(rnd(Math.floor(i / 3) + r * 9, seed + 2) * pal.length)];
      face([[x, yb, z], [x, yb, z + w - 1.5], [x, yb + h, z + w - 1.5], [x, yb + h, z]], Lt(col, k * .8), 'rgba(0,0,0,.4)', 1); face([[x, yb + h * .35, z + w * .15], [x, yb + h * .35, z + w * .7], [x, yb + h * .58, z + w * .7], [x, yb + h * .58, z + w * .15]], Lt('#f4f0e0', k * .7), null);
      z += w; i++; }
    face([[x, yb - 3, z0], [x, yb - 3, z1], [x, yb, z1], [x, yb, z0]], Lt('#9aa0a8', k), null); }
}
function coffeePot(s, fill = .55) {   // стеклянный кофейник (локальные см, низ в 0,0)
  const c = S.c; c.save();
  c.fillStyle = 'rgba(210,235,250,.35)'; c.strokeStyle = '#d9eaf4'; c.lineWidth = .7; c.beginPath(); c.moveTo(-7.5, 0); c.lineTo(7.5, 0); c.lineTo(8.5, -17); c.lineTo(-8.5, -17); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#3a2210'; c.beginPath(); c.moveTo(-7.4, -.4); c.lineTo(7.4, -.4); c.lineTo(7.4 + (1 * fill), -17 * fill); c.lineTo(-7.4 - (1 * fill), -17 * fill); c.closePath(); c.fill();
  c.fillStyle = '#1b1d22'; c.beginPath(); c.roundRect(-9.2, -20.5, 18.4, 3.6, 1); c.fill();   // крышка
  c.strokeStyle = '#1b1d22'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(8.4, -15); c.bezierCurveTo(16, -15, 16, -4, 7.6, -3); c.stroke();   // ручка
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-5.2, -15); c.lineTo(-5.8, -2.5); c.stroke();
  c.restore();
}
// o: lights (0..1), drop (время падения кофейника; нет -> держит), cashier:false (убрать кассиршу), cashierX
export function gasShop(t, o = {}) {
  const B = begin(o, { x: 0, y: 150, z: -300, f: 1000 }), c = S.c, { W, H } = S, hw = 420, h = 290, z1 = 760, on = o.lights ?? 1, Lk = .3 + .7 * on, st = B.st;
  c.fillStyle = '#050608'; c.fillRect(0, 0, W, H);
  shell({ hw, h, z1, floor: '#b9b4a6', wall: '#dcd2b6', ceil: '#cfd0cc', back: '#d6cdb2', k: { floor: [Lk, Lk * .62], wall: [Lk * .95, Lk * .7], ceil: [Lk * .8, Lk * .8], back: Lk * .85 } });
  floorTiles(-hw, hw, -300, z1, 60, '#2a2a30', .13);
  for (let z = -300; z < z1; z += 60) line3([-hw, .3, z], [hw, .3, z], 'rgba(0,0,0,.07)', 1);
  for (const sd of [-1, 1]) { face([[sd * hw, 0, -300], [sd * hw, 18, -300], [sd * hw, 18, z1], [sd * hw, 0, z1]], Lt('#8a8478', Lk * .8), null); face([[sd * hw, 205, -300], [sd * hw, 222, -300], [sd * hw, 222, z1], [sd * hw, 205, z1]], Lt('#b3262c', Lk * .85), null); }   // плинтус и красная полоса
  face([[-hw, 18, z1], [hw, 18, z1], [hw, 0, z1], [-hw, 0, z1]], Lt('#8a8478', Lk * .8), null);
  for (const z of [60, 330, 600]) for (const x of [-240, 0, 240]) ceilPanel(x, z, 130, 26, h, on, t, z + x);
  // табличка OPEN 24H на дальней стене (светится только при питании)
  { const p = proj(0, 262, z1 - 1), s = cam.f / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(s, s); c.fillStyle = '#16181d'; c.beginPath(); c.roundRect(-70, -17, 140, 34, 5); c.fill(); c.strokeStyle = on ? '#ff5a4a' : '#4a2a2a'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = on ? '#ff6a58' : '#5a3030'; c.font = '25px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OPEN 24H', 0, 1); c.restore(); if (on) glow(p[0], p[1], 120 * s, '#ff4a3a', .3 * on); }
  // дальняя стена: холодильники (стекло светится изнутри) и стеллажи
  st.add(dep(-150, 100, z1 - 10), () => {
    for (let i = 0; i < 3; i++) { const x0 = -330 + i * 135, x1 = x0 + 128, a = proj(x0, 205, z1 - 14), b = proj(x1, 0, z1 - 14); if (a[2] < 30) continue;
      c.fillStyle = Lt('#e8ecef', Lk * .9); c.fillRect(a[0] - 4, a[1] - 4, b[0] - a[0] + 8, b[1] - a[1] + 4); c.strokeStyle = '#16181d'; c.lineWidth = 2; c.strokeRect(a[0] - 4, a[1] - 4, b[0] - a[0] + 8, b[1] - a[1] + 4);
      const g = c.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, mixC('#0a1018', '#9fd8ff', .35 * on + .08)); g.addColorStop(1, mixC('#0a1018', '#6aa8d0', .3 * on + .05)); c.fillStyle = g; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      c.save(); c.beginPath(); c.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.clip(); const s = cam.f / a[2], rows = 5, rh = (b[1] - a[1]) / rows;
      for (let r = 0; r < rows; r++) { for (let q = 0; q < 8; q++) { const col = ['#c8312b', '#2f9a4a', '#e8a91f', '#2f6fb5', '#e2622a'][Math.floor(rnd(q + i * 9 + r * 3, 4) * 5)]; c.fillStyle = Lt(col, Lk * .85); c.fillRect(a[0] + 3 + q * (b[0] - a[0] - 6) / 8, b[1] - r * rh - 17 * s - 3, (b[0] - a[0]) / 8 - 4, 17 * s); } c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(a[0], b[1] - r * rh - 2, b[0] - a[0], 2); }
      c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(a[0] + 10, a[1]); c.lineTo(a[0] + 40 * s, a[1]); c.lineTo(a[0] + 4, b[1]); c.lineTo(a[0], b[1]); c.fill(); c.restore();
      c.fillStyle = '#16181d'; c.fillRect(a[0] + (b[0] - a[0]) * .86, a[1] + (b[1] - a[1]) * .3, 3 * s, 30 * s); }
    prodRowsZ(z1 - 12, 70, 290, 0, 200, 5, 41, Lk * .9);
    const p0 = proj(-420, 200, z1 - 12); }, NOT);
  // стеллаж у левой стены (виден боковой гранью с товарами) — отдельная глубина
  st.add(dep(-380, 100, 380), () => { box(-420, -340, 0, 195, 120, 640, '#6a707a', { k: Lk, line: 'rgba(6,8,12,.6)', topC: Lt('#9aa0a8', Lk) }); prodRowsX(-340, 120, 640, 12, 190, 5, 7, Lk * .95); });
  // прилавок и касса
  st.add(dep(-100, 50, 340), () => {
    box(-340, 110, 0, 100, 295, 380, '#8a5a36', { k: Lk, topC: Lt('#e3ded1', Lk * .98), frontC: Lt('#8a5a36', Lk * .78) });
    for (let i = 0; i < 6; i++) { const x = -325 + i * 72; face([[x, 14, 294.5], [x + 60, 14, 294.5], [x + 60, 80, 294.5], [x, 80, 294.5]], Lt('#6d4528', Lk * .78), 'rgba(0,0,0,.35)', 1.2); }
    box(-70, -20, 100, 112, 315, 360, '#2a2d33', { k: Lk });                                                     // касса: основание
    box(-62, -28, 112, 140, 338, 352, '#1f2228', { k: Lk, frontC: Lt('#2a2d33', Lk * .6) });                       // экран
    const sp = proj(-45, 128, 337.4); if (sp[2] > 40) { c.fillStyle = Lt('#78e0a0', on * .9 + .04); c.fillRect(sp[0] - 16 * cam.f / sp[2], sp[1] - 10 * cam.f / sp[2], 32 * cam.f / sp[2], 18 * cam.f / sp[2]); if (on) glow(sp[0], sp[1], 90 * cam.f / sp[2], '#78e0a0', .12); }
    box(-300, -230, 100, 118, 330, 366, '#c8312b', { k: Lk });                                                   // стойка со жвачкой
    for (let i = 0; i < 5; i++) box(-296 + i * 13, -296 + i * 13 + 10, 118, 128, 336, 360, ['#f0efe8', '#e8a91f', '#3c8a3a', '#2f6fb5', '#7b2f86'][i], { k: Lk, line: 'rgba(0,0,0,.4)', lw: 1 });
    box(-190, -150, 100, 108, 326, 356, '#e8e2d2', { k: Lk, line: 'rgba(0,0,0,.4)' });                           // поднос с чипсами
  });
  // кофе-стойка у правой стены: машина, горячая плита
  st.add(dep(355, 60, 500), () => {
    box(290, hw, 0, 92, 400, 610, '#5a606a', { k: Lk, topC: Lt('#d9d4c8', Lk) });
    box(305, 410, 92, 172, 470, 600, '#8a1f26', { k: Lk, frontC: Lt('#8a1f26', Lk * .85), topC: Lt('#a8282f', Lk) });
    box(318, 396, 92, 128, 462, 470, '#1c1f24', { k: Lk });                                                     // поддон
    box(322, 392, 150, 160, 462, 470, '#c9ccd0', { k: Lk });
    const lp = proj(358, 168, 469.4), s = cam.f / lp[2]; c.save(); c.translate(lp[0], lp[1]); c.scale(s, s); c.fillStyle = '#16181d'; c.beginPath(); c.roundRect(-34, -3, 68, 17, 3); c.fill(); c.fillStyle = Lt('#f4d23a', on); c.font = '14px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('COFFEE', 0, 6); c.restore();
    for (let i = 0; i < 3; i++) { const dp = proj(330 + i * 18, 140, 469.4); if (dp[2] > 40) { c.fillStyle = on ? (i === 1 ? '#7fe29a' : '#e8a91f') : '#2a2a2a'; ell(dp[0], dp[1], 4 * cam.f / dp[2], 4 * cam.f / dp[2]); c.fill(); } }
    SP(335, 92, 462, () => { c.fillStyle = '#e9e4d2'; c.beginPath(); c.roundRect(-6, -9, 12, 9, 1.5); c.fill(); c.strokeStyle = '#2a1a10'; c.lineWidth = .6; c.stroke(); });   // стаканчик
    SP(372, 92, 462, () => { c.fillStyle = '#e9e4d2'; c.beginPath(); c.roundRect(-6, -9, 12, 9, 1.5); c.fill(); c.strokeStyle = '#2a1a10'; c.lineWidth = .6; c.stroke(); });
  });
  // кассирша и кофейник
  const CX = 150, CZ = 430, drop = o.drop, td = drop == null ? -1 : t - drop, tdn = clamp(td / .28);
  if (o.cashier !== false) {
    const armR = td < 0 ? [1.2 + Math.sin(t * 1.3) * .03, .15] : [lerp(1.2, 2.45, eOut(tdn)), lerp(.15, .3, tdn)], armL = td < 0 ? [-.2, 0] : [lerp(-.2, -2.45, eOut(tdn)), lerp(0, -.3, tdn)];
    const info = personAt3(CX, CZ, LOOKS.cashier, { st, armR, armL, mood: td < 0 ? 'neutral' : 'scared', facing: 1, look: [0, 0] });
    if (info && o.drop !== undefined || info) {
      const s = info.s, hand = info.hand(1);
      const hw0 = [CX + (hand[0] - info.x) / s, (info.y - hand[1]) / s + 6];      // мир: x, высота кисти
      const p0 = [hw0[0], -hw0[1] - 1], v0 = [14, -10], opt = { g: 980, groundY: 0, bounce: .12, spin: 2.2 };
      if (td < 0) st.add(info.z - .5, () => { c.save(); c.translate(hand[0], hand[1] + 4 * s); c.scale(s, s); c.rotate(Math.sin(t * 1.3) * .015); coffeePot(s, .55); c.restore(); });
      else {
        const b = ballistic(t, drop, p0, v0, opt), imp = impactsOf(drop, p0, v0, opt, 2), ti = imp.length ? imp[0][0] : 99, broke = t >= ti, X = b.x, Zp = CZ - 4;
        if (!broke) { const pp = proj(X, -b.y, Zp); st.add(pp[2] - .5, () => { c.save(); c.translate(pp[0], pp[1]); c.scale(cam.f / pp[2], cam.f / pp[2]); c.rotate(b.rot); c.translate(0, 10); coffeePot(s, .55); c.restore(); }); }
        else {
          const fp = proj(X, 0, Zp), s2 = cam.f / fp[2], tb = t - ti, pr = 50 * (1 - Math.exp(-tb * 2.8));
          st.add(fp[2] + 25, () => {   // лужа кофе на полу в перспективе + пар
            const pts = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, rr = pr * (1 + .18 * Math.sin(a * 3 + 1) + .1 * Math.sin(a * 5)); pts.push([X + Math.cos(a) * rr, .4, Zp + Math.sin(a) * rr * .9]); }
            if (poly3(pts)) { c.fillStyle = 'rgba(48,26,12,.92)'; c.fill(); c.strokeStyle = 'rgba(20,10,4,.7)'; c.lineWidth = 1.5; c.stroke(); const hp = proj(X - pr * .25, .6, Zp - pr * .3); c.fillStyle = 'rgba(255,230,190,.3)'; ell(hp[0], hp[1], pr * .22 * s2, pr * .06 * s2); c.fill(); } });
          st.add(fp[2] - 1, () => {
            shards(t, ti, fp[0], fp[1] - 2, { n: 16, floor: fp[1] + 4, size: 7 * s2, spread: 420 * s2, seed: 4 });
            for (let i = 0; i < 18; i++) { const vx = (rnd(i, 21) - .5) * 260, vy = -90 - rnd(i, 22) * 230, b2 = ballistic(t, ti, [X, 0], [vx, vy], { g: 980, groundY: 0, bounce: .0, fric: .1 }); if (b2.onGround && tb > .9) continue;
              const q = proj(b2.x, -b2.y, Zp + (rnd(i, 23) - .5) * 20); c.fillStyle = 'rgba(58,32,14,.9)'; ell(q[0], q[1], (1.6 + rnd(i, 24) * 1.8) * cam.f / q[2], (2.2 + rnd(i, 24) * 2) * cam.f / q[2]); c.fill(); }
            for (let i = 0; i < 6; i++) puff(t, ti + .25 + i * .5, fp[0] + (rnd(i, 3) - .5) * pr * s2, fp[1] - 8 * s2, { n: 4, spread: 24 * s2, size: 9 * s2, color: '235,235,235', a: .3, life: 1.6, seed: i + 8, up: 1.4, g: -30 });
          });
        }
      }
    }
  }
  const post = () => {
    for (const z of [60, 330, 600]) for (const x of [-240, 0, 240]) { if (on) { const p = proj(x, h - 4, z); if (p[2] > 40) glow(p[0], p[1] + 20, cam.f * 90 / p[2], '#eef6ff', .06 * on); } }
    if (on < .5) darkness(.55 * (1 - on * 2), [], '3,5,12');
  };
  return end(o, B, post);
}

// ================================================================ общие куски для окон
function winClip(pts, fn) {   // окно в стене: содержимое «снаружи» рисуется ДО рамы и обрезается по проёму
  const c = S.c; c.save(); if (!poly3(pts)) { c.restore(); return; } c.clip(); fn(); c.restore();
}
function cityNight(x0, y0, w, h, t, seed = 1, o = {}) {   // ночной город: небо, слои домов, редкие светящиеся окна
  const c = S.c, g = c.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, o.top || '#050a1a'); g.addColorStop(.65, o.mid || '#161c38'); g.addColorStop(1, o.bot || '#34283a'); c.fillStyle = g; c.fillRect(x0, y0, w, h);
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(235,240,255,${.25 + .5 * rnd(i, seed + 3) * (.6 + .4 * Math.sin(t * 2 + i))})`; c.fillRect(x0 + rnd(i, seed) * w, y0 + rnd(i, seed + 1) * h * .4, 1.6, 1.6); }
  for (let L = 0; L < 3; L++) {
    const base = y0 + h * (.78 + L * .06), col = ['#141a30', '#0e1324', '#080b16'][L], sc = h / 400 * (1 + L * .55);
    for (let x = x0 - 20, i = 0; x < x0 + w + 40; i++) { const bw = (38 + rnd(i + L * 50, seed + 4) * 52) * sc, bh = (70 + rnd(i + L * 50, seed + 5) * (170 - L * 25)) * sc;
      c.fillStyle = col; c.fillRect(x, base - bh, bw + 1, bh + h);
      if (L < 2 || o.lit) for (let wy = base - bh + 8 * sc; wy < base - 8 * sc; wy += 13 * sc) for (let wx = x + 5 * sc; wx < x + bw - 6 * sc; wx += 11 * sc) { const on = rnd(Math.floor(wx / 7) + Math.floor(wy / 7) * 99, seed + 6 + L) > (o.dim ?? .86) + L * .04;
          if (on) { c.fillStyle = rnd(Math.floor(wx / 9), seed + L) > .7 ? '#bfe0ff' : '#ffd88a'; c.fillRect(wx, wy, 5 * sc, 7 * sc); } }
      x += bw + 2 * sc; }
  }
}
function crowdSil(x0, y0, w, h, t, seed = 1, n = 18, k = 1) {   // силуэты толпы женщин (головы, плечи, телефоны/фонарики) — снизу в кадр
  const c = S.c, cnt = Math.round(n * k);
  for (let i = 0; i < cnt; i++) {
    const u = (rnd(i, seed) * 1.06 - .03), row = rnd(i, seed + 1), sc = h * (.13 + row * .1), x = x0 + u * w + Math.sin(t * 1.3 + i) * 1.5, y = y0 + h * (.9 + row * .12) + Math.sin(t * 2.1 + i * 2) * 1.5 * sc * .1;
    const lamp = rnd(i, seed + 2) > .6, arm = rnd(i, seed + 3) > .55;
    if (lamp) glow(x + sc * .55, y - sc * 2.2, sc * 2.2, '#ffcf80', .32 + .12 * Math.sin(t * 5 + i));
    c.fillStyle = '#07090d'; c.beginPath(); c.arc(x, y - sc * 1.8, sc * .42, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(x - sc * .75, y); c.quadraticCurveTo(x - sc * .8, y - sc * 1.4, x, y - sc * 1.4); c.quadraticCurveTo(x + sc * .8, y - sc * 1.4, x + sc * .75, y); c.closePath(); c.fill();
    if (rnd(i, seed + 4) > .5) { c.beginPath(); c.moveTo(x - sc * .4, y - sc * 2.1); c.quadraticCurveTo(x - sc * .7, y - sc * 1.2, x - sc * .35, y - sc * .9); c.lineTo(x - sc * .05, y - sc * 1.5); c.fill(); }   // волосы
    if (arm) { c.strokeStyle = '#07090d'; c.lineWidth = sc * .22; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + sc * .55, y - sc * 1.2); c.lineTo(x + sc * .8, y - sc * 2.2); c.stroke(); c.fillStyle = lamp ? '#ffe9b0' : '#cfe8ff'; c.fillRect(x + sc * .7, y - sc * 2.5, sc * .22, sc * .34); }
  }
}
function drapes(xa, xb, yt, yb, z, col, k, t, sway = 1, side = 1) {   // штора со складками: вертикальные полосы разной яркости, нижний край колышется
  const n = 9, w = (xb - xa) / n;
  for (let i = 0; i < n; i++) {
    const x0 = xa + i * w, x1 = x0 + w, f = .55 + .45 * Math.sin(i * 2.1 + 1) * Math.sin(i * 1.3 + .4), sw = Math.sin(t * .8 + i * .7) * sway * (yt - yb > 0 ? 0 : 1);
    face([[x0, yb + sw, z], [x1, yb - sw, z], [x1, yt, z], [x0, yt, z]], Lt(col, k * (.45 + .6 * f)), 'rgba(0,0,0,.25)', 1);
  }
}
function lampSprite(x, y, z, on, t, o = {}) {   // настольная лампа: основание, абажур; светится только on
  const k = on * (.94 + .06 * noise1(t * 3, 5)); SP(x, y, z, () => { const c = S.c;
    shade(() => { c.beginPath(); c.moveTo(-4, 0); c.lineTo(4, 0); c.lineTo(2.6, -16); c.lineTo(-2.6, -16); c.closePath(); }, o.base || '#6a4a30', { bbox: [-4, -16, 8, 16], line: .7, spec: .2 });
    c.fillStyle = mixC('#a8946a', '#ffe9b0', k); c.strokeStyle = '#2a1f10'; c.lineWidth = .8; c.beginPath(); c.moveTo(-8.5, -16); c.lineTo(8.5, -16); c.lineTo(5.6, -30); c.lineTo(-5.6, -30); c.closePath(); c.fill(); c.stroke(); });
  const p = proj(x, y + 24, z); if (k > .05 && p[2] > 40) glow(p[0], p[1], cam.f * (o.r || 150) / p[2], o.col || '#ffbe70', .5 * k);
}
const flatK = (y, z) => { const dy = Math.abs(cam.y - y), d = Math.max(30, proj(0, y, z)[2]); return clamp(dy / Math.hypot(dy, d), .12, 1); };

// ================================================================ 3. МОТЕЛЬ
// o: curtain (0 закрыта..1 открыта), glow (свет толпы снаружи 0..1), crowd (0..1), lamp (0/1 лампа на тумбочке), buzz (телефон вибрирует), tv
export function motelRoom(t, o = {}) {
  const B = begin(o, { x: 0, y: 140, z: -170, f: 1000 }), c = S.c, { W, H } = S, hw = 270, h = 250, z1 = 560, st = B.st;
  const lampOn = o.lamp ?? 1, cur = o.curtain ?? 0, gk = o.glow ?? 1, Ak = .55 + .25 * lampOn + .1 * gk;
  c.fillStyle = '#050608'; c.fillRect(0, 0, W, H);
  shell({ hw, h, z1, floor: '#5a4538', ceil: '#cfc8b8', wall: '#b9a98a', back: '#b9a98a', k: { floor: [Ak, Ak * .55], wall: [Ak, Ak * .62], ceil: [Ak * .7, Ak * .5], back: Ak * .8 } });
  for (let x = -hw + 20; x < hw; x += 30) line3([x, 0, z1], [x, h, z1], 'rgba(90,64,30,.14)', 3);
  for (const sd of [-1, 1]) for (let z = 0; z < z1; z += 32) line3([sd * hw, 0, z], [sd * hw, h, z], 'rgba(90,64,30,.12)', 3);
  for (const sd of [-1, 1]) face([[sd * hw, 0, -400], [sd * hw, 12, -400], [sd * hw, 12, z1], [sd * hw, 0, z1]], Lt('#3a2c20', Ak), null);
  face([[-hw, 0, z1], [hw, 0, z1], [hw, 12, z1], [-hw, 12, z1]], Lt('#3a2c20', Ak), null);
  floorTiles(-hw, hw, -300, z1, 40, '#000', .05);
  // окно (за стеклом — город, толпа; потом рама, портьеры)
  const WX = 112, WY0 = 95, WY1 = 205, wz = z1 - 1, a = proj(-WX, WY1, wz), b = proj(WX, WY0, wz), ww = b[0] - a[0], wh = b[1] - a[1];
  winClip([[-WX, WY0, wz], [WX, WY0, wz], [WX, WY1, wz], [-WX, WY1, wz]], () => {
    cityNight(a[0], a[1], ww, wh, t, 5, { lit: 0, dim: .9 });
    glow(a[0] + ww * .5, b[1] + wh * .2, ww * .8, '#ff8a3a', .55 * gk); crowdSil(a[0], a[1], ww, wh, t, 11, 22, o.crowd ?? 1);
    c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(a[0] + ww * .1, a[1]); c.lineTo(a[0] + ww * .35, a[1]); c.lineTo(a[0] + ww * .1, b[1]); c.lineTo(a[0] - ww * .1, b[1]); c.fill();
  });
  face([[-WX - 6, WY0 - 8, wz], [WX + 6, WY0 - 8, wz], [WX + 6, WY1 + 6, wz], [-WX - 6, WY1 + 6, wz]], null, Lt('#e8e2d2', Ak), 7);
  line3([0, WY0, wz], [0, WY1, wz], Lt('#e8e2d2', Ak), 5); line3([-WX, (WY0 + WY1) / 2, wz], [WX, (WY0 + WY1) / 2, wz], Lt('#e8e2d2', Ak), 4);
  box(-WX - 14, WX + 14, WY0 - 12, WY0 - 4, wz - 14, wz, '#e8e2d2', { k: Ak });                       // подоконник
  box(-WX - 40, WX + 40, 18, 62, wz - 14, wz - 2, '#8a8a86', { k: Ak * .8, line: 'rgba(0,0,0,.4)' });      // радиатор под окном
  // портьеры: closed -> закрывают проём; open -> собраны по краям
  { const open = eIO(cur), yT = 224, yB = 62, gap = lerp(0, 98, open);
    line3([-170, yT + 6, wz - 8], [170, yT + 6, wz - 8], Lt('#3a2c20', Ak), 5);
    drapes(-165, -gap - 4 + (open < .02 ? 4 : 0), yT, yB, wz - 10, '#8a2a2a', Ak, t, .5);
    drapes(gap + 4 - (open < .02 ? 4 : 0), 165, yT, yB, wz - 10, '#8a2a2a', Ak, t, .5); }
  // световое пятно от окна на полу (толпа снаружи светит) — только если окно не закрыто шторой
  { const op = smooth(cur) * gk; if (op > .02 && poly3([[-100, .6, wz - 20], [100, .6, wz - 20], [190, .6, wz - 330], [-190, .6, wz - 330]])) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,140,60,${.1 * op * (.85 + .15 * Math.sin(t * 3))})`; c.fill(); c.restore(); } }
  // дверь на левой стене (цепочка закрыта)
  { face([[-hw + .5, 0, 40], [-hw + .5, 208, 40], [-hw + .5, 208, 160], [-hw + .5, 0, 160]], Lt('#6a4a30', Ak * .8), 'rgba(0,0,0,.6)', 3);
    for (const [z0, z2, y0, y2] of [[56, 144, 120, 195], [56, 144, 18, 104]]) face([[-hw + .5, y0, z0], [-hw + .5, y2, z0], [-hw + .5, y2, z2], [-hw + .5, y0, z2]], Lt('#5a3c26', Ak * .8), 'rgba(0,0,0,.35)', 1.5);
    SP(-hw + 1, 104, 150, () => { c.fillStyle = '#d8c070'; c.beginPath(); c.arc(0, 0, 3.4, 0, TAU); c.fill(); c.strokeStyle = '#c0c4c8'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -20); c.lineTo(-7, -16); c.stroke(); });
    SP(-hw + 1, 178, 100, () => { c.fillStyle = '#e8d890'; c.font = '18px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('12', 0, 0); }); }
  // мебель: кровать, тумбочка, комод+ТВ, стул
  st.add(dep(140, 25, 410), () => {
    box(30, 252, 0, 108, 520, 530, '#5a3a22', { k: Ak, frontC: Lt('#6a4528', Ak * .8) });                       // изголовье (дальнее — первым)
    box(30, 252, 0, 38, 290, 520, '#4a2f1c', { k: Ak });                                                       // каркас
    box(34, 248, 38, 58, 292, 516, '#e8e2d2', { k: Ak * 1.05, topC: Lt('#efe9da', Ak * 1.05) });              // матрас
    box(32, 250, 58, 66, 292, 448, '#7a3a3a', { k: Ak * 1.05, topC: Lt('#8a4444', Ak * 1.05), line: 'rgba(30,8,8,.55)' });   // покрывало
    for (let i = 0; i < 5; i++) { const zz = 300 + i * 30; line3([32, 66.3, zz], [250, 66.3, zz], 'rgba(30,8,8,.25)', 1.5); }
    box(44, 130, 58, 78, 462, 512, '#f1ede2', { k: Ak * 1.1, line: 'rgba(20,20,20,.4)' }); box(150, 236, 58, 78, 462, 512, '#f1ede2', { k: Ak * 1.1, line: 'rgba(20,20,20,.4)' });  // подушки
  });
  st.add(dep(-45, 30, 500), () => {
    box(-80, -10, 0, 56, 470, 530, '#6a4a30', { k: Ak }); face([[-78, 10, 469.5], [-12, 10, 469.5], [-12, 44, 469.5], [-78, 44, 469.5]], Lt('#5a3c26', Ak * .8), 'rgba(0,0,0,.4)', 1.5);
    lampSprite(-60, 56, 505, lampOn, t, { r: 190 });
    SP(-24, 56, 492, () => burnerPhone(0, 0, 1.0, { buzz: o.buzz, flat: flatK(56, 492), rot: .3, t }));
  });
  st.add(dep(-235, 40, 300), () => {
    box(-270, -205, 0, 76, 200, 400, '#5a3c26', { k: Ak }); box(-266, -232, 76, 128, 232, 360, '#16181d', { k: Ak * .8, sideC: Lt('#16181d', Ak * .5) });
    const tv = o.tv ?? 0; if (tv > 0) { face([[-231.5, 82, 238], [-231.5, 124, 238], [-231.5, 124, 354], [-231.5, 82, 354]], mixC('#102030', '#6ab0e8', .5 + .3 * Math.sin(t * 5)), null); const p = proj(-231, 104, 296); glow(p[0], p[1], cam.f * 150 / p[2], '#8ac8ff', .3 * tv); }
    else face([[-231.5, 82, 238], [-231.5, 124, 238], [-231.5, 124, 354], [-231.5, 82, 354]], '#0c1016', 'rgba(255,255,255,.12)', 1);
  });
  st.add(dep(-60, 40, 120), () => { box(-110, -40, 0, 8, 100, 170, '#4a3a2c', { k: Ak, line: null }); });
  // картина над кроватью — на правой стене
  { const xr = hw - .5; face([[xr, 125, 330], [xr, 195, 330], [xr, 195, 470], [xr, 125, 470]], Lt('#2a3a4a', Ak * .85), Lt('#c9b88a', Ak), 5);
    face([[xr, 135, 345], [xr, 160, 345], [xr, 160, 400], [xr, 135, 400]], Lt('#1c2630', Ak * .9), null); face([[xr, 172, 420], [xr, 186, 420], [xr, 186, 434], [xr, 172, 434]], Lt('#e8a24a', Ak), null); }
  const post = () => {
    if (lampOn) { const p = proj(-60, 85, 500); glow(p[0], p[1], cam.f * 260 / p[2], '#ffb060', .12 * lampOn); }
    if (gk > .01) glow(S.W / 2, a[1] + wh * .5, 420, '#ff7a30', .05 * gk * smooth(cur));
  };
  return end(o, B, post);
}

// ================================================================ 4. ЛЮКС-НОМЕР
function giftBox(x, z, y, w, d, hh, col, rib, k, sc = 1) {   // подарок: коробка с лентой крест-накрест
  const c = S.c; if (sc < .02) return; const x0 = x - w / 2 * sc, x1 = x + w / 2 * sc, z0 = z - d / 2 * sc, z1 = z + d / 2 * sc, y1 = y + hh * sc;
  box(x0, x1, y, y1, z0, z1, col, { k, line: 'rgba(0,0,0,.45)', lw: 1.2 });
  const rr = w * .09 * sc;
  if (cam.y > y1) { face([[x - rr, y1 + .1, z0], [x + rr, y1 + .1, z0], [x + rr, y1 + .1, z1], [x - rr, y1 + .1, z1]], Lt(rib, k), null); face([[x0, y1 + .1, z - rr], [x1, y1 + .1, z - rr], [x1, y1 + .1, z + rr], [x0, y1 + .1, z + rr]], Lt(rib, k), null); }
  face([[x - rr, y, z0 - .2], [x + rr, y, z0 - .2], [x + rr, y1, z0 - .2], [x - rr, y1, z0 - .2]], Lt(rib, k * .9), null);
  const p = proj(x, y1 + 2 * sc, z); if (p[2] > 40) { c.fillStyle = Lt(rib, k); const s = cam.f / p[2] * sc; ell(p[0] - 5 * s, p[1] - 2 * s, 5 * s, 3 * s, -.4); c.fill(); ell(p[0] + 5 * s, p[1] - 2 * s, 5 * s, 3 * s, .4); c.fill(); }
}
function mailBag(x, y, z, k, sc = 1, seed = 1, o = {}) {   // мешок с почтой: холщовый, завязан сверху, бирка MAIL
  if (sc < .02) return; SP(x, y, z, () => { const c = S.c, w = 24 * sc, h = 38 * sc, lean = (rnd(seed, 2) - .5) * .35; c.save(); c.rotate(lean * (o.tilt ?? 1));
    contactShadow(0, 0, 70 * sc, 0, .35);
    shade(() => { c.beginPath(); c.moveTo(-w * .5, 0); c.bezierCurveTo(-w * .75, -h * .4, -w * .55, -h * .8, -w * .18, -h * .92); c.lineTo(w * .18, -h * .92); c.bezierCurveTo(w * .55, -h * .8, w * .75, -h * .4, w * .5, 0); c.closePath(); }, mixC('#7a7566', '#a29a82', rnd(seed, 3)), { bbox: [-w * .7, -h, w * 1.4, h], line: .9, dark: -.4, spec: .1 });
    c.fillStyle = '#4a3a22'; c.fillRect(-w * .22, -h * .94, w * .44, h * .06); c.strokeStyle = '#2a2014'; c.lineWidth = .8; c.beginPath(); c.moveTo(-w * .18, -h * .88); c.quadraticCurveTo(0, -h * .98, w * .18, -h * .88); c.stroke();
    c.fillStyle = '#d8d2b8'; c.fillRect(-w * .24, -h * .55, w * .48, h * .2); c.fillStyle = '#3a3a3a'; c.font = `${h * .15}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MAIL', 0, -h * .45); c.restore(); });
  const p = proj(x, y, z); if (p[2] > 40) { /* затемнение мешка в тени — через общий k */ }
}
// o: gifts (0..1 растёт куча мешков и подарков), knock (время первого стука в окно; силуэт на пожарной лестнице), lights (0..1), cakeCandle
export function hotelSuite(t, o = {}) {
  const B = begin(o, { x: 0, y: 150, z: -250, f: 1000 }), c = S.c, { W, H } = S, hw = 420, h = 300, z1 = 760, st = B.st, on = o.lights ?? 1, Ak = .5 + .45 * on;
  c.fillStyle = '#050608'; c.fillRect(0, 0, W, H);
  shell({ hw, h, z1, floor: '#6a2a30', ceil: '#d8d0bc', wall: '#cdbf98', back: '#cdbf98', k: { floor: [Ak, Ak * .55], wall: [Ak, Ak * .62], ceil: [Ak * .75, Ak * .55], back: Ak * .85 } });
  for (const sd of [-1, 1]) for (let z = -300; z < z1; z += 50) { line3([sd * hw, 0, z], [sd * hw, h, z], 'rgba(120,90,30,.13)', 5); }
  for (let x = -hw + 30; x < hw; x += 50) line3([x, 0, z1], [x, h, z1], 'rgba(120,90,30,.13)', 5);
  for (const sd of [-1, 1]) { face([[sd * hw, 0, -400], [sd * hw, 20, -400], [sd * hw, 20, z1], [sd * hw, 0, z1]], Lt('#4a3320', Ak), null); line3([sd * hw, 150, -400], [sd * hw, 150, z1], Lt('#c8a850', Ak), 3); }
  face([[-hw, 0, z1], [hw, 0, z1], [hw, 20, z1], [-hw, 20, z1]], Lt('#4a3320', Ak), null);
  // ковёр с золотой каймой
  face([[-300, .5, -200], [300, .5, -200], [300, .5, 700], [-300, .5, 700]], Lt('#2a2442', Ak), Lt('#c8a850', Ak), 4);
  // окно с городом ночью и пожарной лестницей
  const WX = 250, WY0 = 62, WY1 = 262, wz = z1 - 1, a = proj(-WX, WY1, wz), b = proj(WX, WY0, wz), ww = b[0] - a[0], wh = b[1] - a[1];
  winClip([[-WX, WY0, wz], [WX, WY0, wz], [WX, WY1, wz], [-WX, WY1, wz]], () => {
    cityNight(a[0], a[1], ww, wh, t, 8, { lit: 1, dim: .8 });
    // пожарная лестница (чёрный металл): площадка, перила, пролёт вправо
    const fy = a[1] + wh * .84, c2 = S.c; c2.fillStyle = '#05070b'; c2.fillRect(a[0], fy, ww, 8); c2.fillRect(a[0], fy + 8, ww, 4);
    c2.strokeStyle = '#05070b'; c2.lineWidth = 3.5; c2.beginPath(); c2.moveTo(a[0], fy - wh * .2); c2.lineTo(a[0] + ww, fy - wh * .2); c2.stroke();
    for (let x = a[0] + 10; x < a[0] + ww; x += 26) { c2.beginPath(); c2.moveTo(x, fy); c2.lineTo(x, fy - wh * .2); c2.lineWidth = 2; c2.stroke(); }
    for (let x = a[0]; x < a[0] + ww; x += 15) { c2.beginPath(); c2.moveTo(x, fy + 8); c2.lineTo(x + 10, fy + 20); c2.lineWidth = 1.6; c2.stroke(); }
    // силуэт стучит
    const kk = o.knock; if (kk != null && t > kk - .4) { const fa = clamp((t - kk + .4) / .4), sx = a[0] + ww * .36, sc = wh * .1, hy = fy - sc * 7.2;
      let arm = 0; for (const dk of [0, .34, .68]) { const x = t - kk - dk; if (x > 0 && x < .16) arm = Math.max(arm, Math.sin(x / .16 * Math.PI)); }
      c2.save(); c2.globalAlpha = fa; c2.fillStyle = '#04060a'; c2.strokeStyle = '#04060a'; c2.lineCap = 'round';
      c2.beginPath(); c2.arc(sx, hy - sc * 1.0, sc * .95, 0, TAU); c2.fill();                                    // голова
      c2.beginPath(); c2.moveTo(sx - sc * 1.7, fy); c2.quadraticCurveTo(sx - sc * 1.9, hy + sc * 1.3, sx - sc * .8, hy + sc * .6); c2.lineTo(sx + sc * .8, hy + sc * .6); c2.quadraticCurveTo(sx + sc * 1.9, hy + sc * 1.3, sx + sc * 1.7, fy); c2.closePath(); c2.fill();
      c2.lineWidth = sc * .55; c2.beginPath(); c2.moveTo(sx + sc * 1.1, hy + sc * 1.2); c2.lineTo(sx + sc * 2.5, hy + sc * 1.4 - arm * sc * .35); c2.lineTo(sx + sc * 3.3 + arm * sc * .5, hy + sc * .2 - arm * sc * .9); c2.stroke();   // рука у стекла
      c2.beginPath(); c2.moveTo(sx - sc * 1.4, hy + sc * 1.6); c2.lineTo(sx - sc * 1.6, hy + sc * 4.6); c2.lineWidth = sc * .5; c2.stroke();
      c2.beginPath(); c2.arc(sx - sc * 1.1, hy - sc * 1.7, sc * .6, Math.PI, 0); c2.fillStyle = '#04060a'; c2.fill();   // волосы
      if (arm > .8) { c2.strokeStyle = 'rgba(190,225,255,.5)'; c2.lineWidth = 1.6; c2.beginPath(); c2.arc(sx + sc * 3.4, hy - sc * .4, sc * .9 + (arm - .8) * 30, -1, 1); c2.stroke(); }
      c2.restore(); }
    c2.fillStyle = 'rgba(255,255,255,.04)'; c2.beginPath(); c2.moveTo(a[0] + ww * .55, a[1]); c2.lineTo(a[0] + ww * .8, a[1]); c2.lineTo(a[0] + ww * .5, b[1]); c2.lineTo(a[0] + ww * .25, b[1]); c2.fill();
  });
  face([[-WX - 8, WY0 - 8, wz], [WX + 8, WY0 - 8, wz], [WX + 8, WY1 + 8, wz], [-WX - 8, WY1 + 8, wz]], null, Lt('#e6dcc0', Ak), 8);
  for (const x of [-WX / 3 * 1, WX / 3 * 1, 0]) if (x) line3([x, WY0, wz], [x, WY1, wz], Lt('#e6dcc0', Ak), 5); line3([-WX, 160, wz], [WX, 160, wz], Lt('#e6dcc0', Ak), 4);
  box(-WX - 20, WX + 20, WY0 - 12, WY0 - 4, wz - 22, wz, '#e6dcc0', { k: Ak });
  drapes(-WX - 90, -WX + 10, 290, 8, wz - 10, '#7a1f33', Ak, t, .4); drapes(WX - 10, WX + 90, 290, 8, wz - 10, '#7a1f33', Ak, t, .4);
  box(-WX - 100, WX + 100, 285, 300, wz - 16, wz - 6, '#c8a850', { k: Ak });
  // люстра
  { const p = proj(0, h - 20, 380); if (p[2] > 60) { const s = cam.f / p[2], f = .94 + .06 * noise1(t * 4, 3); c.strokeStyle = '#3a2a10'; c.lineWidth = 3 * s / 2; c.beginPath(); c.moveTo(p[0], proj(0, h, 380)[1]); c.lineTo(p[0], p[1]); c.stroke();
      glow(p[0], p[1] + 30 * s, 330 * s, '#ffe2a0', .45 * on * f); c.save(); c.translate(p[0], p[1]); c.scale(s, s); c.fillStyle = Lt('#d8b860', 1); c.beginPath(); c.ellipse(0, 0, 44, 8, 0, 0, TAU); c.fill(); c.strokeStyle = '#6a5018'; c.lineWidth = 1.4; c.stroke();
      for (let i = 0; i < 12; i++) { const x = -40 + i * 7.3; c.fillStyle = on ? `rgba(255,${230 + (i % 3) * 8},170,${.75 + .2 * Math.sin(t * 4 + i)})` : '#6a6050'; c.beginPath(); c.moveTo(x - 1.4, 4); c.lineTo(x + 1.4, 4); c.lineTo(x, 22 + (i % 3) * 5); c.closePath(); c.fill(); } c.restore(); } }
  // кровать у левой стены (изголовье к задней стене)
  st.add(dep(-290, 30, 560), () => {
    box(-412, -168, 0, 135, 740, 752, '#4a2a22', { k: Ak, frontC: Lt('#6a3a2e', Ak * .85) });
    box(-410, -170, 0, 34, 380, 740, '#3a2418', { k: Ak }); box(-406, -174, 34, 60, 384, 736, '#f0eadc', { k: Ak * 1.05, topC: Lt('#f4efe2', Ak * 1.05) });
    box(-408, -172, 60, 68, 384, 600, '#c8a850', { k: Ak * 1.05, topC: Lt('#d9b95c', Ak * 1.05), line: 'rgba(60,40,10,.5)' });
    box(-400, -300, 60, 82, 650, 724, '#f6f1e4', { k: Ak * 1.1, line: 'rgba(20,20,20,.35)' }); box(-280, -180, 60, 82, 650, 724, '#f6f1e4', { k: Ak * 1.1, line: 'rgba(20,20,20,.35)' });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const p = proj(-380 + i * 60, 50 + j * 45, 739); if (p[2] > 40) { c.fillStyle = Lt('#8a4a3e', Ak * .6); ell(p[0], p[1], 4 * cam.f / p[2], 4 * cam.f / p[2]); c.fill(); } }
  });
  // диван и журнальный столик с тортом-«головой»
  st.add(dep(350, 40, 430), () => { box(388, 418, 0, 98, 300, 560, '#4a2a22', { k: Ak }); box(300, 388, 0, 40, 322, 538, '#7a3030', { k: Ak, topC: Lt('#8a3a3a', Ak) }); for (const zz of [326, 400, 474]) box(304, 386, 40, 54, zz, zz + 62, '#9a4646', { k: Ak, line: 'rgba(0,0,0,.4)' }); for (const zz of [300, 538]) box(300, 418, 0, 66, zz, zz + 22, '#4a2a22', { k: Ak }); });
  st.add(dep(150, 30, 430), () => {
    box(105, 195, 0, 52, 385, 475, '#2a1c14', { k: Ak, topC: Lt('#5a3a24', Ak * 1.05) }); box(112, 188, 0, 10, 392, 468, '#1c120c', { k: Ak, line: null });
    SP(150, 52, 430, () => { const c = S.c; c.scale(1.7, 1.7);   // торт-голова: белая глазурь, шапка из марципана, надпись глазурью-улыбка
      c.fillStyle = '#e8e2d2'; c.strokeStyle = '#2a2014'; c.lineWidth = .7; c.beginPath(); c.ellipse(0, -1, 17, 3.2, 0, 0, TAU); c.fill(); c.stroke();
      shade(() => { c.beginPath(); c.arc(0, -17, 13.6, 0, TAU); }, '#f6f4ee', { bbox: [-14, -31, 28, 28], line: .9, spec: .25 });
      shade(() => { c.beginPath(); c.moveTo(-14, -21); c.bezierCurveTo(-13, -34, 13, -34, 14, -21); c.lineTo(10, -21.5); c.bezierCurveTo(8, -26, -8, -26, -10, -21.5); c.closePath(); }, '#8c8a4e', { bbox: [-14, -34, 28, 13], line: .8, spec: .1 });
      shade(() => { c.beginPath(); c.roundRect(-16.5, -22.4, 33, 3.2, 1.4); }, '#6f6d3a', { bbox: [-16.5, -22.4, 33, 3.2], line: .7, spec: 0 });
      c.fillStyle = '#3a2418'; c.beginPath(); c.arc(-4.8, -14.4, 1.5, 0, TAU); c.fill(); c.beginPath(); c.arc(4.8, -14.4, 1.5, 0, TAU); c.fill();
      c.strokeStyle = '#8a2a22'; c.lineWidth = 1; c.beginPath(); c.arc(0, -11.8, 4.2, .35, Math.PI - .35); c.stroke();
      c.fillStyle = '#e8c84a'; c.beginPath(); c.arc(0, -25.2, 1.5, 0, TAU); c.fill(); });    // «налобный фонарь» из глазури
    SP(176, 52, 412, () => { const c = S.c; c.fillStyle = '#f2f0ea'; c.strokeStyle = '#2a2014'; c.lineWidth = .6; c.beginPath(); c.ellipse(0, -1, 6, 1.6, 0, 0, TAU); c.fill(); c.stroke(); });
    const cp = proj(150, 52 + 50, 430); if (o.cakeCandle !== 0 && cp[2] > 40) { glow(cp[0], cp[1], cam.f * 22 / cp[2], '#ffd070', .25); }
  });
  // куча мешков с почтой и подарков (растёт с o.gifts)
  { const N = 34, g = clamp(o.gifts ?? 0), cols = ['#b3262c', '#2f6fb5', '#3c8a3a', '#7b2f86', '#e8a91f', '#e2622a', '#d86a9a'], ribs = ['#f0e0a0', '#f4f0e8', '#e8c84a', '#f0efe8'];
    for (let i = 0; i < N; i++) { const th = i / N, sc = eOut(clamp((g - th * .94) / .06)); if (sc <= .01) continue;
      const layer = i < 14 ? 0 : i < 24 ? 1 : 2, ang = rnd(i, 31) * TAU, rad = rnd(i, 32) * (layer === 0 ? 150 : layer === 1 ? 95 : 50), x = -30 + Math.cos(ang) * rad * 1.05, z = 560 + Math.sin(ang) * rad * .55 + layer * 4, y = layer * 34 + (layer ? 8 : 0);
      const isBag = i % 3 === 0;
      st.add(dep(x, y, z) + (layer ? -.1 : 0), () => { if (isBag) mailBag(x, y, z, Ak, sc * 1.5, i); else giftBox(x, z, y, 30 + rnd(i, 33) * 26, 30 + rnd(i, 34) * 26, 22 + rnd(i, 35) * 22, cols[i % cols.length], ribs[i % ribs.length], Ak, sc); }); } }
  // торшер у окна
  st.add(dep(-340, 80, 700), () => { box(-346, -334, 0, 4, 694, 706, '#2a2014', { k: Ak }); box(-342, -338, 4, 150, 698, 702, '#c8a850', { k: Ak }); lampSprite(-340, 150, 700, on, t, { r: 220 }); });
  const post = () => { if (on > .01) { const p = proj(0, 120, 380); glow(p[0], p[1], 600, '#ffd890', .05 * on); } if (on < .4) darkness(.5 * (1 - on / .4), [], '4,6,14'); };
  return end(o, B, post);
}

// ================================================================ 5. ХОЛЛ ОТЕЛЯ
// o: bags (0..1 мешки с почтой растут), guards (число охранниц, по умолчанию 4)
export function hotelLobby(t, o = {}) {
  const B = begin(o, { x: 0, y: 165, z: -380, f: 1000 }), c = S.c, { W, H } = S, hw = 700, h = 640, z1 = 1760, st = B.st, on = o.lights ?? 1, Ak = .3 + .55 * on;
  c.fillStyle = '#050608'; c.fillRect(0, 0, W, H);
  shell({ hw, h, z1, floor: '#c9c2b2', ceil: '#d8cfba', wall: '#cbbf9c', back: '#c8bc98', k: { floor: [Ak * 1.05, Ak * .5], wall: [Ak, Ak * .55], ceil: [Ak * .8, Ak * .5], back: Ak * .7 } });
  floorTiles(-hw, hw, -300, z1, 100, '#2a2418', .2);
  face([[-150, .6, -300], [150, .6, -300], [150, .6, z1], [-150, .6, z1]], Lt('#7a1f2a', Ak), null); line3([-150, .7, -300], [-150, .7, z1], Lt('#d8b860', Ak), 4); line3([150, .7, -300], [150, .7, z1], Lt('#d8b860', Ak), 4);
  for (const sd of [-1, 1]) { line3([sd * hw, 120, -300], [sd * hw, 120, z1], Lt('#8a7a50', Ak), 4); line3([sd * hw, 560, -300], [sd * hw, 560, z1], Lt('#d8b860', Ak), 5);
    for (let z = 120; z < z1; z += 320) { const p0 = proj(sd * (hw - 2), 330, z), p1 = proj(sd * (hw - 2), 500, z); if (p0[2] > 60) { const s = cam.f / p0[2]; face([[sd * (hw - 1), 170, z - 70], [sd * (hw - 1), 460, z - 70], [sd * (hw - 1), 460, z + 70], [sd * (hw - 1), 170, z + 70]], Lt('#8a7a58', Ak * .8), Lt('#d8b860', Ak), 3); if (on) glow(p0[0] - sd * 10, p0[1], 90 * s, '#ffd890', .22 * on); } } }
  // задняя стена: вращающаяся дверь, табличка отеля, стойка ресепшн
  { const dx = 90; face([[-dx, 0, z1 - 1], [dx, 0, z1 - 1], [dx, 300, z1 - 1], [-dx, 300, z1 - 1]], '#0a1018', Lt('#d8b860', Ak), 5);
    const k = mixC('#1a2a44', '#8ab0d0', .35 + .15 * Math.sin(t * .2)); face([[-dx + 8, 8, z1 - 1.2], [dx - 8, 8, z1 - 1.2], [dx - 8, 292, z1 - 1.2], [-dx + 8, 292, z1 - 1.2]], Lt(k, Ak * .9), null);
    const cp = proj(0, 150, z1 - 2), s = cam.f / cp[2], rot = t * .4; c.save(); c.translate(cp[0], cp[1]); c.strokeStyle = 'rgba(210,220,230,.7)'; c.lineWidth = 3 * s / 1.5; for (let i = 0; i < 4; i++) { const a = rot + i * Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 70 * s, Math.sin(a) * 140 * s); c.stroke(); } c.restore(); }
  { const p = proj(0, 440, z1 - 1), s = cam.f / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(s, s); c.fillStyle = Lt('#16181d', Ak); c.beginPath(); c.roundRect(-150, -26, 300, 52, 6); c.fill(); c.strokeStyle = Lt('#d8b860', Ak); c.lineWidth = 3; c.stroke(); c.fillStyle = Lt('#e8c868', Ak + .15); c.font = '38px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GRAND HOTEL', 0, 2); c.restore(); }
  st.add(dep(0, 60, 1540), () => { box(-330, 330, 0, 112, 1500, 1580, '#5a3a22', { k: Ak, topC: Lt('#d8d2c0', Ak), frontC: Lt('#6a4528', Ak * .8) }); for (let i = 0; i < 7; i++) face([[-310 + i * 92, 14, 1499.5], [-240 + i * 92, 14, 1499.5], [-240 + i * 92, 96, 1499.5], [-310 + i * 92, 96, 1499.5]], Lt('#4a2f1c', Ak * .8), 'rgba(0,0,0,.4)', 1.5);
    box(-24, 24, 112, 128, 1520, 1550, '#c8a850', { k: Ak }); SP(-200, 112, 1520, () => { c.fillStyle = '#d8d2c0'; c.beginPath(); c.roundRect(-14, -16, 28, 16, 2); c.fill(); c.strokeStyle = '#2a2014'; c.lineWidth = .8; c.stroke(); c.fillStyle = '#c8a850'; c.fillRect(-9, -7, 18, 1.4); }); });
  // колонны
  for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const z = 260 + i * 330, x = sd * 440; st.add(dep(x, 300, z), () => {
    box(x - 45, x + 45, 0, 26, z - 45, z + 45, '#9a9280', { k: Ak }); box(x - 32, x + 32, 26, h - 34, z - 32, z + 32, '#d9d2c0', { k: Ak, line: 'rgba(60,50,30,.5)', sideC: Lt('#d9d2c0', Ak * .62), frontC: Lt('#d9d2c0', Ak * .86) });
    for (const yy of [120, 380]) box(x - 35, x + 35, yy, yy + 10, z - 35, z + 35, '#d8b860', { k: Ak * .95, line: 'rgba(60,40,10,.5)' });
    box(x - 48, x + 48, h - 34, h, z - 48, z + 48, '#c9bfa0', { k: Ak }); }); }
  // кресла и пальмы-горшки по краям
  for (const [x, z] of [[-600, 700], [-600, 1100], [600, 700], [600, 1100]]) st.add(dep(x, 40, z), () => { box(x - 45, x + 45, 0, 40, z - 40, z + 40, '#7a1f2a', { k: Ak }); box(x - 45, x + 45, 40, 90, x < 0 ? z + 30 : z + 30, z + 44, '#8a2a34', { k: Ak }); });
  for (const [x, z] of [[-250, 400], [250, 400], [-250, 1300], [250, 1300]]) st.add(dep(x, 90, z), () => { SP(x, 0, z, () => { const c = S.c; shade(() => { c.beginPath(); c.moveTo(-14, -30); c.lineTo(14, -30); c.lineTo(10, 0); c.lineTo(-10, 0); c.closePath(); }, '#8a5a3a', { bbox: [-14, -30, 28, 30], line: .9, spec: .2 });
    for (let i = 0; i < 9; i++) { const a = -2.6 + i * .52 + Math.sin(t * .7 + i) * .03; c.strokeStyle = '#1c4a2c'; c.fillStyle = i % 2 ? '#2f7a3f' : '#3c8a3a'; c.lineWidth = .8; c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(Math.cos(a) * 20, -30 + Math.sin(a) * 38 - 18, Math.cos(a) * 36, -30 + Math.sin(a) * 40 + 4); c.quadraticCurveTo(Math.cos(a) * 18, -30 + Math.sin(a) * 30 - 6, 0, -30); c.fill(); c.stroke(); } contactShadow(0, 0, 40, 0, .3); }); });
  // мешки с почтой наваливаются у левой и правой стены
  { const N = 48, g = clamp(o.bags ?? 0);
    for (let i = 0; i < N; i++) { const th = i / N, sc = eOut(clamp((g - th * .94) / .06)); if (sc <= .01) continue;
      const side = i % 2 ? 1 : -1, layer = Math.floor(i / 16), x = side * (560 - rnd(i, 41) * 90 - layer * 20), z = 380 + (i * 13 % 16) * 38 + rnd(i, 42) * 14, y = layer * 34;
      st.add(dep(x, y, z), () => mailBag(x, y, z, Ak, sc * 1.35, i)); } }
  // охранницы в тёмных костюмах
  const gN = o.guards ?? 4, spots = [[-330, 500], [330, 820], [-330, 1140], [330, 1380], [-60, 1450], [60, 1450]];
  for (let i = 0; i < gN; i++) personAt3(spots[i][0], spots[i][1], i % 2 ? LOOKS.guard2 : LOOKS.guard, { st, facing: spots[i][0] < 0 ? 1 : -1, mood: 'neutral', armL: [.16, 1.2], armR: [-.16, -1.2] });
  // люстры
  const post = () => { for (const z of [300, 900, 1500]) { const p = proj(0, h - 90, z); if (p[2] < 70) continue; const s = cam.f / p[2], f = .94 + .06 * noise1(t * 3 + z, 3); glow(p[0], p[1], 360 * s, '#ffe2a0', .3 * on * f);
      c.save(); c.translate(p[0], p[1]); c.scale(s, s); c.strokeStyle = '#3a2a10'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -60); c.lineTo(0, 0); c.stroke(); c.fillStyle = '#d8b860'; c.beginPath(); c.ellipse(0, 0, 60, 10, 0, 0, TAU); c.fill(); c.strokeStyle = '#6a5018'; c.lineWidth = 1.5; c.stroke();
      for (let i = 0; i < 16; i++) { const x = -56 + i * 7.5; c.fillStyle = `rgba(255,${235 + (i % 3) * 6},190,${.5 + .45 * Math.sin(t * 3 + i * 1.7 + z) * on})`; c.beginPath(); c.moveTo(x - 1.6, 5); c.lineTo(x + 1.6, 5); c.lineTo(x, 26 + (i % 4) * 6); c.closePath(); c.fill(); } c.restore(); }
    if (on < .4) darkness(.5 * (1 - on / .4), [], '4,6,14'); };
  return end(o, B, post);
}

// ================================================================ 6. ОФИС / ПЕРЕГОВОРНАЯ
// o: folder (0..1 папка раскрыта), buzz (телефон на столе вибрирует), woman:false, lights
export function office(t, o = {}) {
  const B = begin(o, { x: 0, y: 140, z: -230, f: 1000 }), c = S.c, { W, H } = S, hw = 350, h = 270, z1 = 680, st = B.st, on = o.lights ?? 1, Ak = .5 + .42 * on;
  c.fillStyle = '#050608'; c.fillRect(0, 0, W, H);
  shell({ hw, h, z1, floor: '#4a5260', ceil: '#e0ddd4', wall: '#d4cdb8', back: '#cfc8b0', k: { floor: [Ak, Ak * .6], wall: [Ak, Ak * .68], ceil: [Ak * .85, Ak * .7], back: Ak * .85 } });
  for (const sd of [-1, 1]) { face([[sd * hw, 0, -400], [sd * hw, 95, -400], [sd * hw, 95, z1], [sd * hw, 0, z1]], Lt('#6a4a30', Ak * .85), null); line3([sd * hw, 95, -400], [sd * hw, 95, z1], Lt('#3a2814', Ak), 3); }
  face([[-hw, 0, z1], [hw, 0, z1], [hw, 95, z1], [-hw, 95, z1]], Lt('#6a4a30', Ak * .85), null); line3([-hw, 95, z1], [hw, 95, z1], Lt('#3a2814', Ak), 3);
  for (const z of [80, 330, 580]) for (const x of [-200, 0, 200]) ceilPanel(x, z, 120, 40, h, on, t, x + z);
  // окно с жалюзи (дневной свет, город вдали)
  { const WX = 170, WY0 = 100, WY1 = 225, wz = z1 - 1, a = proj(-WX, WY1, wz), b = proj(WX, WY0, wz), ww = b[0] - a[0], wh = b[1] - a[1];
    winClip([[-WX, WY0, wz], [WX, WY0, wz], [WX, WY1, wz], [-WX, WY1, wz]], () => { const g = c.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, '#8fa6bd'); g.addColorStop(1, '#d6dde0'); c.fillStyle = g; c.fillRect(a[0], a[1], ww, wh);
      for (let i = 0; i < 12; i++) { const bw = ww / 12 * (1 + rnd(i, 4)), bx = a[0] + i * ww / 12, bh = wh * (.2 + rnd(i, 5) * .35); c.fillStyle = `rgba(70,84,104,${.35 + rnd(i, 6) * .3})`; c.fillRect(bx, b[1] - bh, bw, bh); } });
    for (let y = WY0 + 4; y < WY1; y += 9) { const sw = Math.sin(t * .5 + y * .1) * .5; face([[-WX, y + sw, wz - 2], [WX, y + sw, wz - 2], [WX, y + 5.5 + sw, wz - 2], [-WX, y + 5.5 + sw, wz - 2]], Lt('#e6e2d6', Ak * (.8 + .2 * Math.sin(y))), null); }
    face([[-WX - 5, WY0 - 5, wz], [WX + 5, WY0 - 5, wz], [WX + 5, WY1 + 5, wz], [-WX - 5, WY1 + 5, wz]], null, Lt('#4a3a28', Ak), 6); }
  // флаг/экран на левой стене, растение справа
  { const xl = -hw + .6; face([[xl, 110, 170], [xl, 230, 170], [xl, 230, 420], [xl, 110, 420]], Lt('#f4f4f0', Ak * .9), Lt('#3a3a3e', Ak), 4);
    for (let i = 0; i < 5; i++) face([[xl, 126 + i * 20, 190 + i * 8], [xl, 136 + i * 20, 190 + i * 8], [xl, 136 + i * 20, 260 + i * 25], [xl, 126 + i * 20, 260 + i * 25]], Lt(i % 2 ? '#2f6fb5' : '#c8312b', Ak * .8), null); }
  // стол, кресла, предметы
  st.add(dep(0, 70, 365), () => {
    box(-200, 200, 70, 77, 255, 475, '#5a3a22', { k: Ak, topC: Lt('#7a5030', Ak * 1.05), frontC: Lt('#4a2f1c', Ak * .8) });
    box(-178, -160, 0, 70, 275, 455, '#2a1c14', { k: Ak }); box(160, 178, 0, 70, 275, 455, '#2a1c14', { k: Ak });
    SP(0, 77, 372, () => folder(0, 0, 1, -.06, o.folder ?? 0, { flat: flatK(77, 372) }));
    SP(120, 77, 350, () => burnerPhone(0, 0, 1.0, { buzz: o.buzz, flat: flatK(77, 350), rot: .5, t }));
    SP(-130, 77, 420, () => { c.fillStyle = 'rgba(210,235,250,.5)'; c.strokeStyle = '#9fb8c8'; c.lineWidth = .7; c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(6, -22); c.lineTo(-6, -22); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(170,210,235,.6)'; c.fillRect(-4.6, -11, 9.2, 10);
      for (const gx of [14, 22]) { c.fillStyle = 'rgba(210,235,250,.45)'; c.beginPath(); c.moveTo(gx - 3, 0); c.lineTo(gx + 3, 0); c.lineTo(gx + 3.4, -9); c.lineTo(gx - 3.4, -9); c.closePath(); c.fill(); c.stroke(); } });
    box(-40, 20, 77, 80, 300, 345, '#2a2d33', { k: Ak, line: 'rgba(0,0,0,.5)' });   // ноутбук закрыт
  });
  for (const x of [-130, 0, 130]) st.add(dep(x, 40, 212), () => { box(x - 24, x + 24, 38, 46, 195, 240, '#2a2d33', { k: Ak }); box(x - 24, x + 24, 46, 108, 188, 196, '#2a2d33', { k: Ak, frontC: Lt('#3a3f4a', Ak * .8) }); box(x - 3, x + 3, 0, 38, 212, 218, '#16181d', { k: Ak, line: null }); });
  for (const x of [-120, 120]) st.add(dep(x, 40, 520), () => { box(x - 3, x + 3, 0, 38, 506, 512, '#16181d', { k: Ak, line: null }); box(x - 24, x + 24, 38, 46, 490, 535, '#2a2d33', { k: Ak }); box(x - 24, x + 24, 46, 108, 535, 543, '#2a2d33', { k: Ak, backC: Lt('#2a2d33', Ak * .6), frontC: Lt('#3a3f4a', Ak * .75) }); });
  if (o.woman !== false) personAt3(0, 560, LOOKS.suitGrey, { st, facing: 1, mood: 'neutral', armL: [-.5, .9], armR: [.5, -.9] });
  const post = () => { if (on < .4) darkness(.5 * (1 - on / .4), [], '4,6,14'); };
  return end(o, B, post);
}

// ================================================================ 7. СЛУЖЕБНЫЙ КОРИДОР ОТЕЛЯ
// o: cart {x,z,speed,dir} (тележка с бельём, вид сбоку; колёса вращаются по speed), guards (0/2), lights
export function serviceCorridor(t, o = {}) {
  const B = begin(o, { x: 0, y: 150, z: -300, f: 1000 }), c = S.c, { W, H } = S, hw = 240, h = 270, z1 = 2700, st = B.st, on = o.lights ?? 1, Ak = .5 + .45 * on;
  c.fillStyle = '#050608'; c.fillRect(0, 0, W, H);
  shell({ hw, h, z1, floor: '#7a7d78', ceil: '#8a8d88', wall: '#a8ad9e', back: '#8a8f86', k: { floor: [Ak, Ak * .4], wall: [Ak, Ak * .42], ceil: [Ak * .8, Ak * .4], back: Ak * .5 } });
  for (const sd of [-1, 1]) { face([[sd * hw, 0, -400], [sd * hw, 125, -400], [sd * hw, 125, z1], [sd * hw, 0, z1]], Lt('#6a7566', Ak * .8), null); line3([sd * hw, 125, -400], [sd * hw, 125, z1], Lt('#d8d2a0', Ak), 4); line3([sd * (hw - 28), .5, -400], [sd * (hw - 28), .5, z1], Lt('#e8c83a', Ak), 4); }
  for (let z = 0; z < z1; z += 260) line3([-hw, .4, z], [hw, .4, z], 'rgba(0,0,0,.12)', 1.5);
  for (const [x, col] of [[-214, '#b3262c'], [-198, '#2f6fb5'], [212, '#c8c8c0'], [196, '#b3262c']]) st.add(500, () => box(x - 4, x + 4, 250, 258, Math.max(-100, cam.z + 90), z1, col, { k: Ak, line: 'rgba(0,0,0,.4)' }));   // трубы под потолком
  for (let z = 100; z < z1; z += 380) { const f = z === 1240 ? flick(t, 2, .9) : 1; st.add(dep(0, 262, z) + 400, () => { box(-60, 60, 258, 266, z - 8, z + 8, '#d8dcd8', { k: Ak, botC: mixC('#7a7e7a', '#ffffff', on * f), line: 'rgba(0,0,0,.5)' }); const p = proj(0, 255, z); if (p[2] > 40 && on * f > .05) glow(p[0], p[1] + 12, cam.f * 170 / p[2], '#e8f4ff', .26 * on * f); }); }
  // двери: левая (STAFF ONLY), правая (B2), левая дальняя (LAUNDRY); огнетушитель; табличка выхода
  const door = (sd, z, txt, col, sub) => { const x = sd * (hw - .6); face([[x, 0, z], [x, 212, z], [x, 212, z + 100], [x, 0, z + 100]], Lt(col, Ak * .85), 'rgba(0,0,0,.6)', 3); face([[x, 140, z + 10], [x, 190, z + 10], [x, 190, z + 90], [x, 140, z + 90]], Lt(col, Ak * .65), 'rgba(0,0,0,.3)', 1.5);
    SP(x - sd * 1, 205, z + 50, () => { c.fillStyle = Lt('#e8e2d2', Ak); c.fillRect(-18, -10, 36, 12); c.fillStyle = sub || '#b3262c'; c.font = '5.4px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, -4); });
    SP(x - sd * 1, 100, z + 90, () => { c.fillStyle = '#c0c4c8'; c.fillRect(-1.2, -1.2, 5, 2.4); }); };
  door(-1, 520, 'STAFF ONLY', '#7a8088'); door(1, 1020, 'B2', '#6a7078', '#2f6fb5'); door(-1, 1560, 'LAUNDRY', '#7a8088', '#2f6fb5');
  st.add(dep(hw - 8, 70, 800), () => SP(hw - 8, 105, 800, () => { shade(() => { c.beginPath(); c.roundRect(-5, -40, 10, 40, 4); }, '#c8312b', { bbox: [-5, -40, 10, 40], line: .8, spec: .3 }); c.fillStyle = '#16181d'; c.fillRect(-2, -43, 4, 4); c.fillStyle = '#f0efe8'; c.fillRect(-3, -26, 6, 8); }));
  // конец коридора: двойные двери и лампа EXIT
  { for (const sd of [-1, 1]) face([[sd * 100 - (sd > 0 ? 0 : 100), 0, z1 - 1], [sd * 100 - (sd > 0 ? 0 : 100) + 100, 0, z1 - 1], [sd * 100 - (sd > 0 ? 0 : 100) + 100, 215, z1 - 1], [sd * 100 - (sd > 0 ? 0 : 100), 215, z1 - 1]], Lt('#8a9088', Ak * .6), 'rgba(0,0,0,.6)', 3);
    for (const x of [-60, 60]) face([[x - 14, 120, z1 - 1.5], [x + 14, 120, z1 - 1.5], [x + 14, 170, z1 - 1.5], [x - 14, 170, z1 - 1.5]], mixC('#0a1018', '#9fd0ff', .25), 'rgba(0,0,0,.6)', 2);
    const p = proj(0, 235, z1 - 2), s = cam.f / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(s, s); c.fillStyle = '#0a2a14'; c.beginPath(); c.roundRect(-22, -8, 44, 16, 2); c.fill(); c.fillStyle = on ? '#5adc7a' : '#2a4a30'; c.font = '13px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', 0, 1); c.restore(); if (on) glow(p[0], p[1], 40 * s, '#5adc7a', .4); }
  // мокрые блики на полу и сток
  for (const z of [700, 1500, 2200]) { const p = proj(40, 0, z); if (p[2] > 60) { c.fillStyle = 'rgba(210,225,235,.12)'; ell(p[0], p[1], cam.f * 70 / p[2], cam.f * 9 / p[2]); c.fill(); } }
  // тележка с бельём
  const cart = { x: -30, z: 900, speed: 0, dir: 1, ...(o.cart || {}) };
  st.add(dep(cart.x, 40, cart.z), () => SP(cart.x, 0, cart.z, () => laundryCart(0, 0, 1, { speed: cart.speed, dir: cart.dir, towels: 1, t })));
  // охранницы едят лапшу из стаканчиков
  const gN = o.guards ?? 2, G = [[120, 1400, -1, 0], [30, 1520, 1, 1.4]];
  for (let i = 0; i < gN; i++) { const [gx, gz, fc, ph] = G[i], lift = smooth(Math.sin(t * 1.6 + ph) * .5 + .5), armL = [-.2, 1.8], armR = [.2, lerp(-1.8, -3.15, lift)];
    personAt3(gx, gz, i ? LOOKS.guard2 : LOOKS.guard, { st, facing: fc, mood: 'neutral', armL, armR, onDraw: info => {
      const hl = info.hand(-1), hr = info.hand(1), s = info.s, cx = hl[0], cy = hl[1] + 5 * s;
      noodleCup(cx, cy, s * 1.0, { t: t + ph, lift: 0 });
      c.save(); c.strokeStyle = '#3a2a1a'; c.lineWidth = Math.max(1, .7 * s); c.beginPath(); c.moveTo(hr[0], hr[1]); c.lineTo(cx + 1 * s, cy - 10 * s); c.moveTo(hr[0] + 1.2 * s, hr[1] + .6 * s); c.lineTo(cx + 2.3 * s, cy - 10 * s); c.stroke();
      c.strokeStyle = '#e8c978'; c.lineWidth = Math.max(1, .5 * s); for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(hr[0] + k * .5 * s, hr[1] + 1 * s); c.quadraticCurveTo(hr[0] + (k - 1) * 2 * s, hr[1] + (7 + lift * 3) * s, (hr[0] + cx) / 2 + k * s, cy - 10.5 * s); c.stroke(); } c.restore(); } }); }
  const post = () => { if (on < .4) darkness(.55 * (1 - on / .4), [], '4,6,14'); };
  return end(o, B, post);
}

// ================================================================ 8. ПРИДОРОЖНАЯ ЗАКУСОЧНАЯ (DINER)
function neonText(x, y, txt, col, k, size = 34) {
  const c = S.c; c.save(); c.translate(x, y); c.font = `${size}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#16181d'; c.fillText(txt, 0, 2); c.strokeStyle = mixC('#3a2a2a', col, k); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeText(txt, 0, 0); c.fillStyle = mixC('#2a2020', '#fff4f0', k * .8); c.fillText(txt, 0, 0); c.restore();
  if (k > .05) glow(x, y, size * 3.2, col, .5 * k);
}
// o: lights, pour (1 — официантка наливает кофе), waitress:false
export function diner(t, o = {}) {
  const B = begin(o, { x: -30, y: 150, z: -150, f: 1000 }), c = S.c, { W, H } = S, hw = 520, h = 290, z1 = 900, st = B.st, on = o.lights ?? 1, Ak = .45 + .45 * on;
  c.fillStyle = '#050608'; c.fillRect(0, 0, W, H);
  shell({ hw, h, z1, floor: '#e8e4d8', ceil: '#d8d0b8', wall: '#e8dfc0', back: '#e0d6b4', k: { floor: [Ak, Ak * .6], wall: [Ak, Ak * .65], ceil: [Ak * .8, Ak * .6], back: Ak * .8 } });
  floorTiles(-hw, hw, -200, z1, 60, '#15171c', .92);
  for (const sd of [-1, 1]) { face([[sd * hw, 0, -300], [sd * hw, 105, -300], [sd * hw, 105, z1], [sd * hw, 0, z1]], Lt('#3aa098', Ak * .85), null); line3([sd * hw, 105, -300], [sd * hw, 105, z1], Lt('#d8dcdc', Ak), 5); }
  face([[-hw, 0, z1], [hw, 0, z1], [hw, 105, z1], [-hw, 105, z1]], Lt('#3aa098', Ak * .85), null); line3([-hw, 105, z1], [hw, 105, z1], Lt('#d8dcdc', Ak), 5);
  // дальняя стена: окно раздачи и полки с кружками, неоновая вывеска EAT, часы
  { const wz = z1 - 1; face([[-330, 115, wz], [-90, 115, wz], [-90, 200, wz], [-330, 200, wz]], Lt('#ffd890', on * .9 + .1), Lt('#d8dcdc', Ak), 6);
    for (let i = 0; i < 5; i++) face([[-310 + i * 46, 118, wz - .5], [-278 + i * 46, 118, wz - .5], [-278 + i * 46, 150 - (i % 2) * 6, wz - .5], [-310 + i * 46, 150 - (i % 2) * 6, wz - .5]], Lt('#8a5a36', Ak * .9), null);
    for (let r = 0; r < 2; r++) { line3([40, 132 + r * 55, wz - 3], [380, 132 + r * 55, wz - 3], Lt('#6a4a30', Ak), 5); for (let i = 0; i < 12; i++) { const p = proj(55 + i * 28, 132 + r * 55 + 7, wz - 4); if (p[2] > 60) { c.fillStyle = Lt(i % 3 ? '#f0efe8' : '#e8a91f', Ak); c.fillRect(p[0] - 7 * cam.f / p[2], p[1] - 7 * cam.f / p[2], 12 * cam.f / p[2], 14 * cam.f / p[2]); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.strokeRect(p[0] - 7 * cam.f / p[2], p[1] - 7 * cam.f / p[2], 12 * cam.f / p[2], 14 * cam.f / p[2]); } } }
    const ep = proj(-200, 245, wz - 2); if (ep[2] > 60) neonText(ep[0], ep[1], 'EAT', '#ff3a4a', on * flick(t, 5, .2), 58 * cam.f / ep[2] * 3);
    const cp = proj(250, 235, wz - 2), s = cam.f / cp[2]; c.save(); c.translate(cp[0], cp[1]); c.scale(s, s); c.fillStyle = '#f4f0e0'; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 2; c.stroke(); const m = t * .02 % 12; for (const [l, a, w2] of [[8, m * Math.PI / 6, 1.8], [11, m * Math.PI * 2 / 6 * 12 % TAU, 1]]) { c.lineWidth = w2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a) * l, -Math.cos(a) * l); c.stroke(); } c.restore(); }
  // окно на правой стене (за ним ночная парковка, неон), рама поверх
  { const xr = hw - .6, A = [[xr, 105, 250], [xr, 235, 250], [xr, 235, 780], [xr, 105, 780]], pa = proj(xr, 235, 250), pb = proj(xr, 105, 780);
    winClip(A, () => { const x0 = Math.min(pa[0], pb[0]) - 40, x1 = Math.max(pa[0], pb[0]) + 40, g = c.createLinearGradient(0, pa[1], 0, pb[1]); g.addColorStop(0, '#07101e'); g.addColorStop(1, '#1a2438'); c.fillStyle = g; c.fillRect(x0, pa[1] - 20, x1 - x0, pb[1] - pa[1] + 80);
      glow(x1 - 90, pb[1] - 50, 220, '#ff3a5a', .5); glow(x0 + 60, pb[1] - 40, 190, '#3a8aff', .4); c.fillStyle = '#05080e'; c.fillRect(x0, pb[1] + 4, x1 - x0, 60); for (let i = 0; i < 4; i++) { c.fillStyle = '#0c121c'; c.fillRect(x0 + 40 + i * 70, pb[1] - 16 - (i % 2) * 6, 56, 20); glow(x0 + 50 + i * 70, pb[1] - 6, 24, '#ffd890', .5); } });
    for (const z of [250, 515, 780]) line3([xr, 105, z], [xr, 235, z], Lt('#d8dcdc', Ak), 6); line3([xr, 105, 250], [xr, 105, 780], Lt('#d8dcdc', Ak), 6); line3([xr, 235, 250], [xr, 235, 780], Lt('#d8dcdc', Ak), 6); }
  // потолочные подвесные лампы над стойкой
  for (const x of [-300, -140, 20]) { const p = proj(x, 226, 510); if (p[2] > 60) { const s = cam.f / p[2]; c.strokeStyle = '#16181d'; c.lineWidth = 1.5 * s; c.beginPath(); c.moveTo(p[0], proj(x, h, 510)[1]); c.lineTo(p[0], p[1]); c.stroke(); } }
  // стойка + табуреты, задняя тумба, кофемашина
  st.add(dep(-180, 60, 830), () => { box(-430, 180, 0, 92, 770, 830, '#8a8f94', { k: Ak, topC: Lt('#2a2d33', Ak) }); box(-390, -320, 92, 150, 790, 825, '#c0c4c8', { k: Ak }); box(-300, -240, 92, 130, 795, 820, '#3a2a1a', { k: Ak }); });
  st.add(dep(-130, 60, 510), () => {
    box(-440, 190, 0, 104, 470, 548, '#b8c0c4', { k: Ak, topC: Lt('#2a2d33', Ak * 1.05), frontC: Lt('#b8c0c4', Ak * .85) });
    for (let i = 0; i < 7; i++) face([[-430 + i * 90, 12, 469.5], [-360 + i * 90, 12, 469.5], [-360 + i * 90, 92, 469.5], [-430 + i * 90, 92, 469.5]], Lt('#3aa098', Ak * .7), 'rgba(0,0,0,.3)', 1.5);
    line3([-440, 12, 469.4], [190, 12, 469.4], Lt('#e8ecec', Ak), 4);
    SP(110, 104, 510, () => { c.fillStyle = 'rgba(210,235,250,.3)'; c.strokeStyle = '#d8eaf4'; c.lineWidth = .8; c.beginPath(); c.arc(0, -10, 12, Math.PI, 0); c.lineTo(12, -3); c.lineTo(-12, -3); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d8b068'; c.beginPath(); c.moveTo(-8, -3); c.lineTo(8, -3); c.lineTo(0, -13); c.closePath(); c.fill(); c.strokeStyle = '#5a3a1a'; c.stroke(); c.fillStyle = '#e8ecec'; c.fillRect(-13, -3, 26, 3); });   // пирог под куполом
    SP(150, 104, 520, () => { c.fillStyle = '#c0c4c8'; c.fillRect(-3, -9, 6, 9); c.strokeStyle = '#2a2d33'; c.lineWidth = .6; c.strokeRect(-3, -9, 6, 9); });
    if (waitInfo && o.pour !== 0) { const hh = waitInfo.hand(1), s = waitInfo.s, mx = cam.x + (hh[0] + 11 * s - W / 2) * (520 - cam.z) / cam.f; const mp = proj(mx, 104, 515), ms = cam.f / mp[2];
      c.save(); c.strokeStyle = 'rgba(58,32,14,.95)'; c.lineWidth = Math.max(1.5, 1.1 * ms); c.beginPath(); c.moveTo(hh[0] + 11 * s, hh[1] - 6 * s); c.lineTo(mp[0], mp[1] - 6 * ms); c.stroke(); c.restore();
      c.save(); c.translate(mp[0], mp[1]); c.scale(ms, ms); c.fillStyle = '#f0efe8'; c.strokeStyle = '#2a1a10'; c.lineWidth = .8; c.beginPath(); c.roundRect(-4.4, -9, 8.8, 9, 1.4); c.fill(); c.stroke(); c.fillStyle = '#3a2210'; c.fillRect(-3.6, -8, 7.2, 1.6); c.restore(); }
  });
  for (let i = 0; i < 6; i++) { const x = -380 + i * 95; st.add(dep(x, 30, 420), () => SP(x, 0, 420, () => { contactShadow(0, 0, 36, 0, .35); c.strokeStyle = '#8a8f94'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -56); c.stroke(); c.fillStyle = '#6a6f74'; c.beginPath(); c.ellipse(0, -1, 14, 3, 0, 0, TAU); c.fill(); shade(() => { c.beginPath(); c.ellipse(0, -62, 17, 6, 0, 0, TAU); c.moveTo(-17, -62); c.lineTo(-17, -57); c.ellipse(0, -57, 17, 6, 0, Math.PI, 0, true); c.lineTo(17, -62); }, '#b3262c', { bbox: [-17, -68, 34, 12], line: .9, spec: .35 }); })); }
  // кабинка у окна: две скамьи и стол
  st.add(dep(430, 40, 520), () => {
    box(380, 508, 0, 44, 270, 365, '#b3262c', { k: Ak, topC: Lt('#c83c3c', Ak) }); box(498, 512, 44, 108, 270, 365, '#9a1f26', { k: Ak });   // скамья ближняя (спинка у окна)
    box(380, 508, 0, 44, 475, 570, '#b3262c', { k: Ak, topC: Lt('#c83c3c', Ak) });
    box(372, 508, 66, 72, 365, 475, '#e8e4d8', { k: Ak, topC: Lt('#f2eee2', Ak * 1.05) }); box(436, 444, 0, 66, 412, 428, '#6a6f74', { k: Ak, line: null });
    SP(450, 72, 420, () => { c.fillStyle = '#c0c4c8'; c.fillRect(-2.2, -9, 4.4, 9); c.fillStyle = '#c8312b'; c.fillRect(-2.2, -9, 4.4, 2); c.fillStyle = '#e8c84a'; c.fillRect(4, -7, 3.4, 7); });
  });
  st.add(dep(-495, 70, 340), () => {   // музыкальный автомат: арка, огни бегут
    box(-505, -440, 0, 125, 300, 380, '#8a3a1a', { k: Ak, topC: Lt('#a8481f', Ak) }); const P = proj(-440, 70, 340); if (P[2] > 60) { const s = cam.f / P[2];
      face([[-439.5, 70, 312], [-439.5, 108, 312], [-439.5, 108, 368], [-439.5, 70, 368]], mixC('#2a1a10', '#ffd890', on * .8), '#16181d', 2);
      for (let i = 0; i < 6; i++) { const q = proj(-439, 118, 306 + i * 12); c.fillStyle = `hsl(${(i * 60 + t * 90) % 360},90%,${on ? 62 : 25}%)`; ell(q[0], q[1], 3.2 * cam.f / q[2], 3.2 * cam.f / q[2]); c.fill(); } } });
  // официантка наливает кофе
  let waitInfo = null;
  if (o.waitress !== false) { const pour = o.pour ?? 1, tilt = pour * (.15 + .05 * Math.sin(t * 2));
    waitInfo = personAt3(-110, 690, LOOKS.waitress, { st, facing: 1, mood: 'happy', armR: [1.25 + tilt, .15], armL: [-.35, .5], onDraw: info => { const hh = info.hand(1), s = info.s; c.save(); c.translate(hh[0], hh[1] + 4 * s); c.scale(s, s); c.rotate(.45 * pour); c.translate(-8, 0); coffeePot(s, .6); c.restore(); } }); }
  for (const x of [-300, -140, 20]) st.add(dep(x, 216, 510) - 1, () => { const p = proj(x, 216, 510); if (p[2] > 60) { const s = cam.f / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(s, s); c.fillStyle = '#b3262c'; c.strokeStyle = '#16181d'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.lineTo(22, 16); c.lineTo(-22, 16); c.closePath(); c.fill(); c.stroke(); c.restore(); if (on) glow(p[0], p[1] + 30 * s, 130 * s, '#ffe0a0', .4 * on); } });
  const post = () => {
    if (on < .4) darkness(.5 * (1 - on / .4), [], '4,6,14'); };
  return end(o, B, post);
}

// ================================================================ 9. ФЕРМЕРСКАЯ КУХНЯ НОЧЬЮ
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
function outdoorSeason(x0, y0, w, h, t, s) {   // вид из окна: небо, луна, холмы, дерево, частицы сезона
  const c = S.c, sk = [['#16264a', '#3c4f72'], ['#08163a', '#2c3e62'], ['#18162a', '#54404a'], ['#0c1424', '#3a4960']][s], gr = [['#3c6a3c', '#244a28'], ['#52702a', '#2c4a1a'], ['#6a4426', '#3c2614'], ['#dde5ee', '#9fb0c4']][s];
  const g = c.createLinearGradient(0, y0, 0, y0 + h * .62); g.addColorStop(0, sk[0]); g.addColorStop(1, sk[1]); c.fillStyle = g; c.fillRect(x0, y0, w, h);
  for (let i = 0; i < (s === 1 ? 55 : 30); i++) { c.fillStyle = `rgba(240,244,255,${(.3 + .5 * rnd(i, 4)) * (.6 + .4 * Math.sin(t * 1.7 + i))})`; c.fillRect(x0 + rnd(i, 1) * w, y0 + rnd(i, 2) * h * .45, 1.6, 1.6); }
  const mx = x0 + w * .74, my = y0 + h * .2; glow(mx, my, h * .5, '#d8e4ff', .35); c.fillStyle = '#f4f0d8'; c.beginPath(); c.arc(mx, my, h * .065, 0, TAU); c.fill();
  c.fillStyle = s === 3 ? '#8a9ab4' : '#14203a'; c.beginPath(); c.moveTo(x0, y0 + h * .66); for (let x = 0; x <= w; x += 10) c.lineTo(x0 + x, y0 + h * (.6 + .05 * noise1(x * .01, 3) - .05 * Math.sin(x * .006))); c.lineTo(x0 + w, y0 + h); c.lineTo(x0, y0 + h); c.fill();
  const gg = c.createLinearGradient(0, y0 + h * .66, 0, y0 + h); gg.addColorStop(0, gr[0]); gg.addColorStop(1, gr[1]); c.fillStyle = gg; c.beginPath(); c.moveTo(x0, y0 + h * .72); for (let x = 0; x <= w; x += 10) c.lineTo(x0 + x, y0 + h * (.7 + .02 * noise1(x * .02, 8))); c.lineTo(x0 + w, y0 + h); c.lineTo(x0, y0 + h); c.fill();
  if (s === 1) { c.strokeStyle = 'rgba(190,170,70,.5)'; c.lineWidth = 1.6; for (let i = 0; i < 46; i++) { const x = x0 + rnd(i, 7) * w, y = y0 + h * (.74 + rnd(i, 8) * .22); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(t + i) * 2, y - h * .07); c.stroke(); } }
  // дерево справа
  const tx = x0 + w * .28, ty = y0 + h * .86; c.fillStyle = '#0a0c10'; c.fillRect(tx - h * .018, ty - h * .34, h * .036, h * .34);
  c.strokeStyle = '#0a0c10'; c.lineWidth = h * .012; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(tx, ty - h * (.2 + i * .035)); c.lineTo(tx + (i % 2 ? 1 : -1) * h * (.12 - i * .01), ty - h * (.34 + i * .02)); c.stroke(); }
  const leaf = [['#e8b8c8', 7], ['#2a5a2a', 9], ['#c8601f', 6], [null, 0]][s];
  if (leaf[0]) for (let i = 0; i < 26; i++) { const a = rnd(i, 3) * TAU, r = rnd(i, 4) * h * .14; c.fillStyle = leaf[0]; c.globalAlpha = .55 + .4 * rnd(i, 5); c.beginPath(); c.arc(tx + Math.cos(a) * r * 1.2, ty - h * .38 + Math.sin(a) * r * .8, h * (.02 + rnd(i, 6) * .03), 0, TAU); c.fill(); } c.globalAlpha = 1;
  // частицы
  for (let i = 0; i < 44; i++) { const ph = (rnd(i, 11) + t * (s === 1 ? .03 : s === 3 ? .09 : .06) * (.7 + rnd(i, 12) * .6)) % 1, px = x0 + ((rnd(i, 13) * w + Math.sin(t * .8 + i) * h * .04 + (s === 3 ? 0 : ph * w * .15)) % w + w) % w, py = y0 + (s === 1 ? h * (.55 + rnd(i, 14) * .4) + Math.sin(t * .9 + i) * h * .03 : ph * h * .96);
    if (s === 0) { c.fillStyle = 'rgba(255,200,215,.85)'; ell(px, py, 2.6, 1.6, t + i); c.fill(); }
    else if (s === 1) { const a = .5 + .5 * Math.sin(t * 2.4 + i * 1.7); glow(px, py, 11, '#d8ff80', a * .9); c.fillStyle = `rgba(240,255,170,${a})`; ell(px, py, 1.6, 1.6); c.fill(); }
    else if (s === 2) { c.fillStyle = i % 3 ? '#d8701f' : '#b8321f'; ell(px, py, 3.6, 2, t * 2 + i); c.fill(); }
    else { c.fillStyle = 'rgba(250,252,255,.9)'; ell(px, py, 1.8 + rnd(i, 15) * 1.4, 1.8 + rnd(i, 15) * 1.4); c.fill(); } }
  if (s === 3) { glow(x0 + w * .5, y0 + h * .95, w * .5, '#bcd0ff', .1); }
}
function oilLamp(x, y, z, on, t) {
  const f = on * (.9 + .1 * fbm1(t * 6, 3) + .05 * noise1(t * 17, 4));
  SP(x, y, z, () => { const c = S.c; shade(() => { c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.lineTo(4, -7); c.lineTo(-4, -7); c.closePath(); }, '#b8903a', { bbox: [-6, -7, 12, 7], line: .6, spec: .3 });
    shade(() => { c.beginPath(); c.arc(0, -13, 6, 0, TAU); }, 'rgba(235,240,230,.35)', { bbox: [-6, -19, 12, 12], line: .6, spec: .2 });
    c.fillStyle = '#b8903a'; c.fillRect(-2.6, -7.4, 5.2, 2); c.fillRect(-2.6, -26, 5.2, 1.6); c.fillStyle = 'rgba(235,240,230,.3)'; c.fillRect(-2.2, -26, 4.4, 9);
    if (on) { const fl = Math.sin(t * 13) * .5 + noise1(t * 8, 2); c.fillStyle = `rgba(255,${190 + fl * 20},60,${.95 * f})`; c.beginPath(); c.ellipse(fl * .4, -13.4, 1.5, 4.2 + fl * .5, 0, 0, TAU); c.fill(); c.fillStyle = '#fff4c0'; c.beginPath(); c.ellipse(fl * .3, -12.4, .7, 2, 0, 0, TAU); c.fill(); } });
  const p = proj(x, y + 13, z); if (on && p[2] > 40) glow(p[0], p[1], cam.f * 140 / p[2], '#ffb050', .55 * f);
  return f;
}
// o: season ('spring'|'summer'|'autumn'|'winter' или число 0..4 для плавной смены), lamp (0/1 лампа на столе), stove (0..1 огонь в печи)
export function farmKitchen(t, o = {}) {
  const B = begin(o, { x: 30, y: 140, z: -190, f: 1000 }), c = S.c, { W, H } = S, hw = 330, h = 270, z1 = 640, st = B.st, lampOn = o.lamp ?? 1, stoveK = o.stove ?? 1, Ak = .8;
  c.fillStyle = '#050608'; c.fillRect(0, 0, W, H);
  shell({ hw, h, z1, floor: '#6a4a2e', ceil: '#a89878', wall: '#c8b89a', back: '#c0b092', k: { floor: [Ak, Ak * .55], wall: [Ak, Ak * .6], ceil: [Ak * .7, Ak * .5], back: Ak * .75 } });
  for (let x = -hw + 24; x < hw; x += 24) line3([x, 0, -300], [x, 0, z1], 'rgba(30,16,6,.35)', 1.6);                                  // доски пола
  for (let z = -200; z < z1; z += 90) for (let x = -hw; x < hw; x += 144) line3([x + (z / 90 % 2) * 72, 0, z], [x + (z / 90 % 2) * 72 + 24, 0, z], 'rgba(30,16,6,.3)', 1.2);
  for (const sd of [-1, 1]) { face([[sd * hw, 0, -400], [sd * hw, 100, -400], [sd * hw, 100, z1], [sd * hw, 0, z1]], Lt('#7a5636', Ak * .8), null); line3([sd * hw, 100, -400], [sd * hw, 100, z1], Lt('#4a3018', Ak), 3); }
  face([[-hw, 0, z1], [hw, 0, z1], [hw, 100, z1], [-hw, 100, z1]], Lt('#7a5636', Ak * .8), null);
  for (let z = -100; z < z1; z += 170) st.add(dep(0, h, z) + 900, () => box(-hw, hw, 246, h, z, z + 26, '#3a2414', { k: Ak, line: 'rgba(0,0,0,.4)' }));   // потолочные балки
  // окно с видом на сезон
  { const WX0 = -250, WX1 = -80, WY0 = 105, WY1 = 205, wz = z1 - 1, a = proj(WX0, WY1, wz), b = proj(WX1, WY0, wz), ww = b[0] - a[0], wh = b[1] - a[1];
    winClip([[WX0, WY0, wz], [WX1, WY0, wz], [WX1, WY1, wz], [WX0, WY1, wz]], () => {
      let sv = typeof o.season === 'number' ? o.season : Math.max(0, SEASONS.indexOf(o.season || 'summer')); sv = ((sv % 4) + 4) % 4; const s0 = Math.floor(sv), f = smooth(sv - s0);
      outdoorSeason(a[0], a[1], ww, wh, t, s0); if (f > .01) { c.globalAlpha = f; outdoorSeason(a[0], a[1], ww, wh, t, (s0 + 1) % 4); c.globalAlpha = 1; } });
    face([[WX0 - 5, WY0 - 5, wz], [WX1 + 5, WY0 - 5, wz], [WX1 + 5, WY1 + 5, wz], [WX0 - 5, WY1 + 5, wz]], null, Lt('#5a3c22', Ak), 7);
    line3([(WX0 + WX1) / 2, WY0, wz], [(WX0 + WX1) / 2, WY1, wz], Lt('#5a3c22', Ak), 4); line3([WX0, (WY0 + WY1) / 2, wz], [WX1, (WY0 + WY1) / 2, wz], Lt('#5a3c22', Ak), 4);
    box(WX0 - 12, WX1 + 12, WY0 - 8, WY0 - 1, wz - 14, wz, '#5a3c22', { k: Ak }); for (const sx of [WX0 - 34, WX1 + 6]) face([[sx, WY0 - 6, wz - 1], [sx + 28, WY0 - 6, wz - 1], [sx + 28, WY1 + 6, wz - 1], [sx, WY1 + 6, wz - 1]], Lt('#4a6a58', Ak * .8), Lt('#2a3a30', Ak), 3);   // ставни
    // лунный свет на полу
    if (poly3([[WX0, .5, wz - 15], [WX1, .5, wz - 15], [WX1 + 90, .5, wz - 230], [WX0 + 70, .5, wz - 230]])) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(120,150,220,.10)'; c.fill(); c.restore(); } }
  // дровяная печь у правой стены: огонь за дверцей, труба, чайник с паром
  st.add(dep(300, 40, 440), () => {
    box(270, 330, 0, 84, 380, 500, '#1c1c20', { k: Ak, topC: Lt('#2a2a30', Ak) }); box(298, 326, 84, 270, 428, 456, '#26262c', { k: Ak });
    const fl = stoveK * (.8 + .2 * noise1(t * 9, 2)); face([[269.5, 24, 400], [269.5, 58, 400], [269.5, 58, 466], [269.5, 24, 466]], mixC('#2a1008', '#ff8a2a', fl * .9), '#0c0c10', 3);
    const p = proj(269, 41, 433); if (p[2] > 50 && stoveK > 0) { glow(p[0], p[1], cam.f * 150 / p[2], '#ff7a20', .55 * fl); }
    SP(300, 84, 470, () => { const c = S.c; shade(() => { c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.lineTo(8, -14); c.lineTo(-8, -14); c.closePath(); }, '#4a5058', { bbox: [-10, -14, 20, 14], line: .7, spec: .3 }); c.strokeStyle = '#2a2d33'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, -14, 7, Math.PI, 0); c.stroke(); c.beginPath(); c.moveTo(10, -9); c.lineTo(17, -15); c.lineTo(15, -16); c.lineTo(8, -11); c.fill();
      for (let i = 0; i < 4; i++) { const ph = (t * .6 + i * .25) % 1, r = 3 + ph * 7, al = .3 * (1 - ph); const g = c.createRadialGradient(15 + ph * 4, -18 - ph * 26, 0, 15 + ph * 4, -18 - ph * 26, r); g.addColorStop(0, `rgba(235,235,235,${al})`); g.addColorStop(1, 'rgba(235,235,235,0)'); c.fillStyle = g; c.fillRect(15 + ph * 4 - r, -18 - ph * 26 - r, r * 2, r * 2); } });
  });
  // буфет с посудой у задней стены справа
  st.add(dep(240, 90, 610), () => { box(150, 330, 0, 190, 580, 640, '#6a4a2e', { k: Ak, topC: Lt('#7a5636', Ak) }); face([[155, 100, 579.5], [325, 100, 579.5], [325, 184, 579.5], [155, 184, 579.5]], Lt('#3a2616', Ak * .8), null);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const p = proj(170 + i * 20, 118 + r * 38, 578); if (p[2] > 50) { c.fillStyle = Lt(['#e8e2d2', '#4a76b8', '#c8602a'][(i + r) % 3], Ak); ell(p[0], p[1], 7.5 * cam.f / p[2], 7.5 * cam.f / p[2]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.stroke(); } }
    face([[155, 20, 579.5], [240, 20, 579.5], [240, 92, 579.5], [155, 92, 579.5]], Lt('#5a3c22', Ak * .85), 'rgba(0,0,0,.4)', 1.5); face([[240, 20, 579.5], [325, 20, 579.5], [325, 92, 579.5], [240, 92, 579.5]], Lt('#5a3c22', Ak * .85), 'rgba(0,0,0,.4)', 1.5); });
  // стол с лампой, хлебом, чашками; два стула
  let lampF = 1;
  st.add(dep(30, 70, 350), () => {
    for (const [x, z] of [[-60, 305], [118, 305], [-60, 395], [118, 395]]) box(x - 4, x + 4, 0, 72, z - 4, z + 4, '#4a3018', { k: Ak, line: 'rgba(0,0,0,.4)' });
    box(-72, 132, 72, 78, 290, 410, '#7a5636', { k: Ak, topC: Lt('#8a6440', Ak * 1.05), frontC: Lt('#5a3c22', Ak * .8) });
    SP(-18, 78, 320, () => { shade(() => { c.beginPath(); c.ellipse(0, -5, 12, 5.4, 0, 0, TAU); }, '#c8903a', { bbox: [-12, -10.4, 24, 10.8], line: .7, spec: .2 }); c.strokeStyle = '#8a5a1a'; c.lineWidth = .6; c.beginPath(); c.moveTo(-5, -9); c.lineTo(-3, -4); c.moveTo(1, -10); c.lineTo(3, -4); c.stroke(); });
    SP(90, 78, 330, () => { c.fillStyle = '#e8e2d2'; c.strokeStyle = '#2a2014'; c.lineWidth = .6; c.beginPath(); c.roundRect(-5, -8, 10, 8, 1.4); c.fill(); c.stroke(); });
    lampF = oilLamp(30, 78, 355, lampOn, t);
  });
  for (const [x, z, dz] of [[-10, 262, -1], [80, 440, 1]]) st.add(dep(x, 40, z), () => { box(x - 22, x + 22, 40, 46, z - 22, z + 22, '#4a3018', { k: Ak }); for (const [lx, lz] of [[-19, -19], [19, -19], [19, 19], [-19, 19]]) box(x + lx - 2, x + lx + 2, 0, 40, z + lz - 2, z + lz + 2, '#4a3018', { k: Ak, line: null }); box(x - 22, x + 22, 46, 100, z + dz * 21 - 2, z + dz * 21 + 2, '#4a3018', { k: Ak, backC: Lt('#4a3018', Ak * .6), frontC: Lt('#5a3c22', Ak * .8) }); });
  const post = () => {
    const lp = proj(30, 92, 355), sp = proj(269, 41, 433), mp = proj(-165, 60, 560);
    const lights = []; if (lampOn) lights.push({ x: lp[0], y: lp[1], r: cam.f * 520 / lp[2] * (.96 + .04 * lampF), a: .97 * lampF }); if (stoveK > 0) lights.push({ x: sp[0], y: sp[1], r: cam.f * 330 / sp[2], a: .7 * stoveK });
    lights.push({ x: mp[0], y: mp[1], r: cam.f * 190 / mp[2], a: .22 });
    darkness(.64, lights, '6,8,18');
    if (lampOn) glow(lp[0], lp[1], 200 * cam.f / lp[2], '#ffb050', .12 * lampF);
  };
  return end(o, B, post);
}

// ================================================================ 10. ЛАБОРАТОРИЯ
function screenDNA(x, y, w, h, t, alarm) {   // монитор: двойная спираль ДНК (при тревоге — красный восклицательный знак)
  const c = S.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = alarm ? '#2a0608' : '#04141c'; c.fillRect(x, y, w, h);
  if (alarm) { const f = .5 + .5 * Math.sin(t * 9); c.fillStyle = `rgba(255,60,50,${.25 + .5 * f})`; c.fillRect(x, y, w, h); c.fillStyle = '#ffe8e0'; c.font = `${h * .8}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', x + w / 2, y + h * .54); c.restore(); return; }
  const mid = y + h / 2, A = h * .3, n = Math.floor(w / 4);
  for (let i = 0; i < n; i++) { const px = x + 4 + i * (w - 8) / n, ph = i * .35 + t * 1.6, y1 = mid + Math.sin(ph) * A, y2 = mid - Math.sin(ph) * A, d1 = Math.cos(ph);
    if (i % 3 === 0) { c.strokeStyle = 'rgba(160,230,255,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(px, y1); c.lineTo(px, y2); c.stroke(); }
    c.fillStyle = `rgba(80,220,255,${.5 + .4 * d1})`; ell(px, y1, 2 + d1, 2 + d1); c.fill(); c.fillStyle = `rgba(255,90,200,${.5 - .4 * d1})`; ell(px, y2, 2 - d1 * .8 + 1, 2 - d1 * .8 + 1); c.fill(); }
  c.restore();
}
function screenGraph(x, y, w, h, t, alarm) {   // монитор: график растущей кривой с мерцающим шумом
  const c = S.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = alarm ? '#2a0608' : '#05120e'; c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(120,255,170,.15)'; c.lineWidth = 1; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x, y + h * i / 6); c.lineTo(x + w, y + h * i / 6); c.stroke(); } for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(x + w * i / 9, y); c.lineTo(x + w * i / 9, y + h); c.stroke(); }
  c.strokeStyle = alarm ? '#ff6a5a' : '#7dffa8'; c.lineWidth = Math.max(1.5, h * .02); c.beginPath();
  for (let i = 0; i <= 60; i++) { const u = i / 60, v = Math.pow(u, 2.2) * .75 + .08 + noise1(u * 14 - t * 1.4, 3) * .05; i ? c.lineTo(x + u * w, y + h * (.94 - v * (alarm ? 1.1 : 1))) : c.moveTo(x, y + h * .9); } c.stroke();
  c.fillStyle = alarm ? '#ff6a5a' : '#7dffa8'; ell(x + w * (.5 + .5 * ((t * .3) % 1)), y + h * .5, 2, 2); c.restore();
}
// o: alarm (0..1 красная мигающая тревога), lights, microscopeOn
export function lab(t, o = {}) {
  const B = begin(o, { x: 0, y: 155, z: -330, f: 1000 }), c = S.c, { W, H } = S, hw = 520, h = 320, z1 = 1020, st = B.st, on = o.lights ?? 1, al = o.alarm ?? 0, Ak = .55 + .42 * on * (1 - al * .3);
  c.fillStyle = '#050608'; c.fillRect(0, 0, W, H);
  shell({ hw, h, z1, floor: '#d6dce0', ceil: '#eef1f2', wall: '#e8eef0', back: '#cfdae2', k: { floor: [Ak, Ak * .7], wall: [Ak, Ak * .72], ceil: [Ak * .9, Ak * .8], back: Ak * .8 } });
  floorTiles(-hw, hw, -300, z1, 80, '#8a98a4', .22);
  for (let z = -300; z < z1; z += 80) line3([-hw, .3, z], [hw, .3, z], 'rgba(60,80,100,.12)', 1);
  for (const sd of [-1, 1]) { face([[sd * hw, 0, -400], [sd * hw, 14, -400], [sd * hw, 14, z1], [sd * hw, 0, z1]], Lt('#7a8a96', Ak), null); line3([sd * hw, 150, -400], [sd * hw, 150, z1], Lt('#a8b8c4', Ak), 3); }
  for (const z of [0, 280, 560]) for (const x of [-260, 0, 260]) ceilPanel(x, z, 150, 70, h, on * (1 - al * .5 * (.5 + .5 * Math.sin(t * 9))), t, x + z);
  // плакат с таблицей на правой стене
  { const xr = hw - .6; face([[xr, 130, 120], [xr, 230, 120], [xr, 230, 300], [xr, 130, 300]], Lt('#f4f4f0', Ak), Lt('#6a7884', Ak), 4);
    for (let r = 0; r < 4; r++) for (let q = 0; q < 8; q++) face([[xr, 138 + r * 22, 128 + q * 21], [xr, 156 + r * 22, 128 + q * 21], [xr, 156 + r * 22, 145 + q * 21], [xr, 138 + r * 22, 145 + q * 21]], Lt(['#c8312b', '#2f6fb5', '#e8a91f', '#3c8a3a', '#7b2f86'][(r * 3 + q * 7) % 5], Ak * .9), null); }
  // за стеклянной перегородкой: дальняя комната (холодильники, стеллажи) — рисуется ДО перегородки
  st.add(dep(0, 100, 960), () => { for (let i = 0; i < 4; i++) { const x0 = -400 + i * 130; box(x0, x0 + 100, 0, 200, 940, 1000, '#c8d4dc', { k: Ak * .85, frontC: Lt('#b8c8d4', Ak * .8) }); face([[x0 + 10, 20, 939.5], [x0 + 90, 20, 939.5], [x0 + 90, 190, 939.5], [x0 + 10, 190, 939.5]], mixC('#1a2a38', '#7ab8e0', .45 * on), 'rgba(0,0,0,.5)', 2);
      for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) { const p = proj(x0 + 18 + q * 12, 40 + r * 38, 939); if (p[2] > 60) { c.fillStyle = Lt(['#c8312b', '#e8e2d2', '#2f9a4a', '#e8a91f'][(q + r) % 4], Ak * .8); c.fillRect(p[0] - 3 * cam.f / p[2], p[1] - 9 * cam.f / p[2], 6 * cam.f / p[2], 12 * cam.f / p[2]); } } }
    box(150, 480, 0, 110, 900, 960, '#d8e0e6', { k: Ak * .85, topC: Lt('#f0f4f6', Ak * .85) }); });
  st.add(dep(0, 130, 830), () => {   // перегородка: нижняя глухая часть, стёкла с бликами, стойки, дверь
    face([[-hw, 0, 830], [hw, 0, 830], [hw, 92, 830], [-hw, 92, 830]], Lt('#dfe6ea', Ak), 'rgba(40,60,80,.45)', 2);
    face([[-hw, 92, 830], [hw, 92, 830], [hw, 270, 830], [-hw, 270, 830]], 'rgba(150,200,225,.16)', null);
    for (let x = -hw; x <= hw; x += 130) face([[x - 4, 0, 829], [x + 4, 0, 829], [x + 4, 270, 829], [x - 4, 270, 829]], Lt('#9aa8b4', Ak), 'rgba(40,60,80,.5)', 1.5);
    line3([-hw, 270, 829], [hw, 270, 829], Lt('#9aa8b4', Ak), 6); line3([-hw, 92, 829], [hw, 92, 829], Lt('#9aa8b4', Ak), 5);
    const a = proj(-hw, 270, 829), b = proj(hw, 92, 829); c.save(); c.beginPath(); c.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.clip(); c.fillStyle = 'rgba(255,255,255,.09)'; for (let i = 0; i < 6; i++) { const x = a[0] + i * (b[0] - a[0]) / 6 + 40; c.beginPath(); c.moveTo(x, a[1]); c.lineTo(x + 70, a[1]); c.lineTo(x - 90, b[1]); c.lineTo(x - 160, b[1]); c.fill(); } c.restore();
    face([[-60, 0, 828], [60, 0, 828], [60, 215, 828], [-60, 215, 828]], 'rgba(170,215,235,.12)', Lt('#7a8a96', Ak), 5);
  });
  // центральный островной стол с мониторами (экраны смотрят в камеру), микроскоп
  st.add(dep(0, 60, 450), () => {
    box(-250, 250, 0, 88, 400, 500, '#e8eef0', { k: Ak, topC: Lt('#2a3138', Ak), frontC: Lt('#dfe6ea', Ak * .85) }); for (let i = 0; i < 5; i++) face([[-240 + i * 98, 10, 399.5], [-152 + i * 98, 10, 399.5], [-152 + i * 98, 78, 399.5], [-240 + i * 98, 78, 399.5]], Lt('#c8d2d8', Ak * .85), 'rgba(40,60,80,.35)', 1.5);
    for (const [mx, kind] of [[-130, 'dna'], [90, 'graph']]) { box(mx - 6, mx + 6, 88, 112, 452, 462, '#2a2d33', { k: Ak }); box(mx - 50, mx + 50, 112, 178, 440, 452, '#16181d', { k: Ak, frontC: Lt('#16181d', Ak) });
      const a = proj(mx - 45, 173, 439.5), b = proj(mx + 45, 117, 439.5); if (a[2] > 60) { (kind === 'dna' ? screenDNA : screenGraph)(a[0], a[1], b[0] - a[0], b[1] - a[1], t, al > .05); glow((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) * .9, al > .05 ? '#ff4a3a' : '#6ad8ff', .12 * on + .12 * al); } }
    SP(-20, 88, 430, () => microscope(0, 0, 1.15, { on: o.microscopeOn ?? 1 })); SP(185, 88, 440, () => { c.fillStyle = '#e8eef0'; c.strokeStyle = '#2a3138'; c.lineWidth = .7; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-4 + i * 9, 0); c.lineTo(-5 + i * 9, -14); c.lineTo(-1 + i * 9, -14); c.lineTo(0 + i * 9, 0); c.closePath(); c.fillStyle = ['#c8312b', '#2f9a4a', '#e8a91f'][i]; c.globalAlpha = .75; c.fill(); c.globalAlpha = 1; c.stroke(); } });
  });
  // боковые лабораторные столы: левый с центрифугой, правый с колбами
  st.add(dep(-430, 50, 520), () => { box(-505, -355, 0, 90, 200, 800, '#e8eef0', { k: Ak, topC: Lt('#2a3138', Ak), line: 'rgba(40,60,80,.4)' }); for (let z = 230; z < 790; z += 110) face([[-354.5, 10, z], [-354.5, 80, z], [-354.5, 80, z + 100], [-354.5, 10, z + 100]], Lt('#c8d2d8', Ak * .85), 'rgba(40,60,80,.35)', 1.5);
    box(-480, -420, 90, 112, 300, 380, '#cfd6dc', { k: Ak }); box(-472, -428, 112, 124, 308, 372, '#2a3138', { k: Ak }); const cp = proj(-450, 118, 340); if (cp[2] > 60 && al > .01) { glow(cp[0], cp[1], 60 * cam.f / cp[2], '#ff4a3a', .4 * al); } else if (cp[2] > 60) { c.fillStyle = '#5adc7a'; ell(cp[0], cp[1] + 10, 3, 3); c.fill(); }
    SP(-440, 90, 520, () => microscope(0, 0, 1.0, { on: 0 })); SP(-440, 90, 620, () => { for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(180,220,240,.35)'; c.strokeStyle = '#7a98a8'; c.lineWidth = .6; c.beginPath(); c.moveTo(-3 + i * 9, -2); c.lineTo(-7 + i * 9, 0); c.lineTo(1 + i * 9, 0); c.lineTo(-3 + i * 9, -2); c.moveTo(-5 + i * 9, 0); c.lineTo(-9 + i * 9, 0); c.lineTo(-3 + i * 9, -14 - i * 2); c.lineTo(3 + i * 9, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = ['#5adc7a', '#ff9a3a', '#6ad8ff'][i]; c.globalAlpha = .6; c.fillRect(-7 + i * 9, -5, 8, 4); c.globalAlpha = 1; } }); });
  st.add(dep(430, 50, 600), () => { box(355, 505, 0, 90, 300, 780, '#e8eef0', { k: Ak, topC: Lt('#2a3138', Ak), line: 'rgba(40,60,80,.4)' }); box(400, 490, 0, 200, 700, 780, '#d8e0e6', { k: Ak, topC: Lt('#f0f4f6', Ak) }); SP(400, 90, 520, () => microscope(0, 0, 1.0, { on: 0 })); SP(380, 90, 620, () => { for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(180,220,240,.4)'; c.strokeStyle = '#7a98a8'; c.lineWidth = .6; c.beginPath(); c.roundRect(-3 + i * 7, -16, 5, 16, 1); c.fill(); c.stroke(); c.fillStyle = ['#c8312b', '#2f6fb5', '#e8a91f', '#3c8a3a'][i]; c.fillRect(-2.4 + i * 7, -9, 3.8, 7); } }); });
  // тревожный маяк на потолке
  const post = () => {
    if (al > .01) { const bp = proj(0, h - 10, 640); if (bp[2] > 60) { const s = cam.f / bp[2], rot = t * 5;
      c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) { const a = rot + k * Math.PI; c.save(); c.translate(bp[0], bp[1]); c.rotate(0); const g = c.createLinearGradient(0, 0, Math.cos(a) * 900 * s, 160 * s); g.addColorStop(0, `rgba(255,50,40,${.5 * al})`); g.addColorStop(1, 'rgba(255,50,40,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 1100 * s - 160 * s, 360 * s); c.lineTo(Math.cos(a) * 1100 * s + 160 * s, 360 * s); c.closePath(); c.fill(); c.restore(); } c.restore();
      c.fillStyle = '#7a1010'; ell(bp[0], bp[1] - 2, 26 * s, 10 * s); c.fill(); c.fillStyle = `rgb(255,${60 + 60 * Math.sin(rot)},50)`; ell(bp[0], bp[1] + 3, 20 * s, 14 * s); c.fill(); glow(bp[0], bp[1], 260 * s, '#ff3a2a', .9 * al); }
      c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(255,${150 - 70 * al},${140 - 70 * al},${.35 + .25 * al * (.5 + .5 * Math.sin(t * 9))})`; c.fillRect(0, 0, W, H); c.restore(); }
    if (on < .4) darkness(.5 * (1 - on / .4), [], '4,6,14');
  };
  return end(o, B, post);
}

// ================================================================ 11. ПОДЛОДКА — ЦЕНТРАЛЬНЫЙ ПОСТ
function dialFace(t, seed, r = 7) {   // манометр (локальные см): корпус, шкала, красная зона, стрелка
  const c = S.c; c.fillStyle = '#16181d'; c.beginPath(); c.arc(0, 0, r + 1.4, 0, TAU); c.fill(); c.fillStyle = '#e8e4d2'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.strokeStyle = '#b3262c'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, r * .84, .55, 1.2); c.stroke();
  c.strokeStyle = '#2a2a2e'; c.lineWidth = .5; for (let i = 0; i <= 10; i++) { const a = Math.PI * .75 + i / 10 * Math.PI * 1.5; c.beginPath(); c.moveTo(Math.cos(a) * r * .72, Math.sin(a) * r * .72); c.lineTo(Math.cos(a) * r * .92, Math.sin(a) * r * .92); c.stroke(); }
  const u = .5 + .5 * noise1(t * .35 + seed * 7, seed), a = Math.PI * .75 + u * Math.PI * 1.5 + Math.sin(t * 17 + seed) * .015; c.strokeStyle = '#b3262c'; c.lineWidth = .9; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * .86, Math.sin(a) * r * .86); c.stroke(); c.fillStyle = '#16181d'; c.beginPath(); c.arc(0, 0, 1.2, 0, TAU); c.fill();
}
// o: red (0..1 аварийное красное освещение), pulse (мигание), men (число силуэтов мужчин, по умолчанию 2)
export function subRoom(t, o = {}) {
  const B = begin(o, { x: 0, y: 140, z: -230, f: 1000 }), c = S.c, { W, H } = S, hw = 260, h = 250, z1 = 1000, st = B.st, red = o.red ?? 1, pulse = o.pulse ?? 1, Ak = .75;
  c.fillStyle = '#050608'; c.fillRect(0, 0, W, H);
  shell({ hw, h, z1, floor: '#4a5058', ceil: '#505a56', wall: '#5e6b66', back: '#4c5752', k: { floor: [Ak, Ak * .55], wall: [Ak, Ak * .6], ceil: [Ak * .8, Ak * .55], back: Ak * .7 } });
  for (let z = -200; z < z1; z += 90) { line3([-hw, h - .5, z], [hw, h - .5, z], 'rgba(0,0,0,.3)', 3); for (const sd of [-1, 1]) line3([sd * hw, 0, z], [sd * hw, h, z], 'rgba(0,0,0,.22)', 2); line3([-hw, .4, z], [hw, .4, z], 'rgba(0,0,0,.2)', 1.5); }
  for (let x = -hw + 40; x < hw; x += 40) line3([x, .4, -200], [x, .4, z1], 'rgba(0,0,0,.14)', 1.2);
  // трубы и кабельные лотки под потолком (рисуются первыми: подвешены, видны снизу)
  for (const [x, col] of [[-200, '#8a8f94'], [-130, '#b3262c'], [130, '#2f6fb5'], [205, '#8a8f94']]) st.add(900, () => box(x - 8, x + 8, 218, 234, -150, z1, col, { k: Ak, line: 'rgba(0,0,0,.5)' }));
  for (let z = 120; z < z1; z += 260) for (const [x] of [[-130], [130]]) st.add(dep(x, 226, z) + 500, () => SP(x, 226, z, () => { c.fillStyle = '#b3262c'; c.strokeStyle = '#16181d'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.stroke(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + t * 0; c.beginPath(); c.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); c.lineTo(-Math.cos(a) * 9, -Math.sin(a) * 9); c.stroke(); } c.fillStyle = '#b3262c'; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); }));
  // люк на задней стене
  { const hz = z1 - 1, p = proj(0, 108, hz), s = cam.f / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(s, s); shade(() => { c.beginPath(); c.arc(0, 0, 66, 0, TAU); }, '#6a7570', { bbox: [-66, -66, 132, 132], line: 3, spec: .15 }); c.strokeStyle = '#3a4440'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 54, 0, TAU); c.stroke(); c.strokeStyle = '#8a948f'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + .3; c.beginPath(); c.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); c.lineTo(-Math.cos(a) * 40, -Math.sin(a) * 40); c.stroke(); } c.fillStyle = '#8a948f'; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.restore(); }
  // панели с манометрами на боковых стенах
  for (const sd of [-1, 1]) { const x = sd * (hw - .6); face([[x, 80, 150], [x, 205, 150], [x, 205, 620], [x, 80, 620]], Lt('#2a3030', Ak * .9), Lt('#16181d', Ak), 3);
    for (let r = 0; r < 2; r++) for (let q = 0; q < 8; q++) { const z = 175 + q * 55, y = 110 + r * 52; if (z < 620) P3([sd * (hw - 1), y, z], [0, 0, 1], [0, 1, 0], () => dialFace(t, q * 3 + r + (sd > 0 ? 11 : 0)), 20); }
    for (let q = 0; q < 6; q++) { const p = proj(x, 92, 180 + q * 70); if (p[2] > 60) { c.fillStyle = q % 2 ? (Math.sin(t * 3 + q) > 0 ? '#ffb030' : '#4a3a10') : '#3a7a40'; ell(p[0], p[1], 3.5 * cam.f / p[2], 3.5 * cam.f / p[2]); c.fill(); } } }
  // стол с картой слева
  st.add(dep(-185, 50, 480), () => { box(-258, -140, 0, 92, 380, 580, '#3a403e', { k: Ak, topC: Lt('#d8cfa8', Ak) }); const p0 = [-250, 92.4, 392], p1 = [-148, 92.4, 570]; face([p0, [p1[0], 92.4, p0[2]], p1, [p0[0], 92.4, p1[2]]], Lt('#e0d6ac', Ak), Lt('#4a4030', Ak), 2);
    for (let i = 0; i < 7; i++) line3([-244, 92.6, 402 + i * 24], [-156, 92.6, 402 + i * 24 + (i % 2 ? 8 : -4)], 'rgba(60,50,30,.4)', 1.4); line3([-230, 92.8, 410], [-170, 92.8, 540], 'rgba(179,38,44,.8)', 3); });
  // консоль справа с сонаром
  st.add(dep(190, 55, 420), () => { box(130, 258, 0, 100, 300, 560, '#3a403e', { k: Ak, topC: Lt('#2a3030', Ak) });
    P3([194, 100.6, 430], [1, 0, 0], [0, 0, 1], () => { c.fillStyle = '#04140a'; c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.fill(); c.strokeStyle = '#7dffa8'; c.lineWidth = 1; for (const r of [12, 24, 36]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } const a = t * 1.8; c.fillStyle = 'rgba(125,255,168,.18)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 38, a - .5, a); c.closePath(); c.fill(); c.strokeStyle = '#a8ffc8'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 38, Math.sin(a) * 38); c.stroke();
      c.fillStyle = '#d8ffe0'; ell(Math.cos(1.3) * 25, Math.sin(1.3) * 25, 2, 2); c.fill(); }, 30);
    for (let i = 0; i < 6; i++) { const p = proj(140 + i * 18, 101, 310); if (p[2] > 60) { c.fillStyle = Math.sin(t * 2.4 + i * 2) > 0 ? ['#ff3a3a', '#ffb030', '#4adc6a'][i % 3] : '#2a2a2a'; ell(p[0], p[1], 3 * cam.f / p[2], 2 * cam.f / p[2]); c.fill(); } } });
  // перископ (колонна от пола до потолка, рукоятки, окуляр)
  st.add(dep(0, 120, 620), () => SP(0, 0, 620, () => { const g = c.createLinearGradient(-7, 0, 7, 0); g.addColorStop(0, '#2a2f2c'); g.addColorStop(.4, '#8a948f'); g.addColorStop(1, '#2a2f2c'); c.fillStyle = g; c.strokeStyle = '#16181d'; c.lineWidth = .9; c.fillRect(-6, -250, 12, 250); c.strokeRect(-6, -250, 12, 250);
    shade(() => { c.beginPath(); c.roundRect(-10, -150, 20, 12, 2); }, '#5a625e', { bbox: [-10, -150, 20, 12], line: .8, spec: .2 }); c.strokeStyle = '#16181d'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-30, -140); c.lineTo(30, -140); c.stroke(); c.strokeStyle = '#8a948f'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#16181d'; c.beginPath(); c.arc(-30, -140, 3, 0, TAU); c.arc(30, -140, 3, 0, TAU); c.fill();
    shade(() => { c.beginPath(); c.roundRect(-9, -134, 18, 20, 2); }, '#3a403e', { bbox: [-9, -134, 18, 20], line: .8, spec: .1 }); c.fillStyle = '#16181d'; c.fillRect(-4, -122, 8, 6); contactShadow(0, 0, 40, 0, .4); }));
  // красная мигающая лампа над постом
  const lampZ = 380, lampP = proj(0, h - 14, lampZ);
  // силуэты мужчин (тёмные фигуры)
  const men = o.men ?? 2, MS = [[-90, 560, 1], [110, 520, -1], [30, 760, 1]];
  const DARK = { skin: '#3a2a2a', top: '#2e2226', topSh: '#1c1418', shoes: '#0c0808', hair: '#1a1212', kind: 'jacket' };
  for (let i = 0; i < men; i++) personAt3(MS[i][0], MS[i][1], DARK, { st, facing: MS[i][2], mood: 'neutral', armL: [.22, 1.5 + Math.sin(t * .8 + i) * .06], armR: [-.2, -1.1] });
  const post = () => {
    const f = pulse ? .55 + .45 * Math.sin(t * 4.2) : 1;
    if (lampP[2] > 60 && red > .01) { const s = cam.f / lampP[2]; c.save(); c.globalCompositeOperation = 'lighter'; const a = t * 3.4; for (let k = 0; k < 2; k++) { const dir = Math.cos(a + k * Math.PI); const g = c.createLinearGradient(lampP[0], lampP[1], lampP[0] + dir * 600 * s, lampP[1] + 300 * s); g.addColorStop(0, `rgba(255,40,30,${.4 * red})`); g.addColorStop(1, 'rgba(255,40,30,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(lampP[0], lampP[1]); c.lineTo(lampP[0] + dir * 900 * s - 130 * s, lampP[1] + 520 * s); c.lineTo(lampP[0] + dir * 900 * s + 130 * s, lampP[1] + 520 * s); c.closePath(); c.fill(); } c.restore();
      c.fillStyle = '#5a0a0a'; ell(lampP[0], lampP[1], 20 * s, 9 * s); c.fill(); c.fillStyle = `rgb(${200 + 55 * f},30,30)`; ell(lampP[0], lampP[1] + 3 * s, 15 * s, 11 * s); c.fill(); glow(lampP[0], lampP[1], 300 * s, '#ff2a1a', .8 * f * red); }
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(255,${Math.round(110 - 60 * red)},${Math.round(100 - 55 * red)},${(.5 - .1 * (1 - f)) * red})`; c.fillRect(0, 0, W, H); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(120,10,5,${.1 * red * f})`; c.fillRect(0, 0, W, H); c.restore();
    darkness(.12 * red, [{ x: W / 2, y: H * .5, r: 1100, a: .9 }], '20,0,0');
  };
  return end(o, B, post);
}
