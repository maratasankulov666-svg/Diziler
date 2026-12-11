// engine2 — эпизод 4 «What if the Sun Never Rose for 10 Years?»: уличные локации (1920x1080, всё кодом, кадр = f(t)).
// Перспектива: mkCam() из lastman_out (горизонт h, высота камеры Hc м, фокус F; cm.P(X, Y, D) -> экран; cm.s(D) — масштаб людей).
// Люди — через dark_cast.js (DCAST: agnes/mila/tomas/lantern/heroD). Все локации принимают o.actors:
//   массив [{ who:'hero'|'agnes'|'mila'|'tomas'|'lantern', X, D, ...опции позы }] или функция (st, cm) => {...}; люди идут в общую очередь глубины.
//   Каждая локация возвращает { cm, stand(X, D) -> {x, y, R, s, D}, horizon }.
// Общие опции: sky ('day'|'sunset'|'purple'|'brown'|'orangeSun'|'black'|'brownNoon'|'redline'|'dawn'|'sunrise'), skyMix {to, k}, snowN (число хлопьев), wind.
// Список: skyDark, nursery, town, townFromHill, tower (far/base), sosOn, ridge, farmDoor, bridge, mine, gate, grave.
import { S, TAU, clamp, lerp, rnd, noise1, fbm1, mixC, rgba, ell, rr, smooth, eIO, eOut, inv } from './core.js';
import { stage, scatter } from './depth.js';
import { glow, snow, beam as beamFx, contactShadow, fire, motes } from './fx.js';
import { mkCam } from './lastman_out.js';
import { agnes, mila, tomas, lantern, lanternObj, heroD, DCAST } from './dark_cast.js';
import { personDraw, look } from './people.js';
import { sosLight, dog } from './airport.js';

const K = 123;
const INK = '#0c0f16';
const clamp01 = v => clamp(v, 0, 1);
const vg = (y0, y1, stops, x = 0, w = 1920) => { const c = S.c, g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, col]) => g.addColorStop(p, col)); c.fillStyle = g; c.fillRect(x, y0, w, y1 - y0); };
const poly = (pts) => { const c = S.c; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
const P3 = (cm, arr) => arr.map(p => cm.P(p[0], p[1], p[2]));
const quad3 = (cm, a, b, c2, d) => P3(cm, [a, b, c2, d]);
const lerpP = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const bilQ = (q, u, v) => lerpP(lerpP(q[0], q[1], u), lerpP(q[3], q[2], u), v);   // q: [левый-низ, правый-низ, правый-верх, левый-верх]
const flick = (t, seed = 1, a = .12) => 1 - a * (.5 + .5 * Math.sin(t * 37 + seed * 3.1)) * (noise1(t * 7, seed) > .4 ? 1 : .2);

// ============================================================ НЕБО
export const SKYM = {
  day: { c: ['#7f98b6', '#b0c0cf', '#dde3e8'], lum: .85 },
  sunset: { c: ['#32060f', '#8a1a1c', '#e8501e'], lum: .42 },
  purple: { c: ['#12082a', '#47205a', '#a8466a'], lum: .28 },
  brown: { c: ['#150b08', '#442618', '#80522e'], lum: .2 },
  orangeSun: { c: ['#241a14', '#5e4128', '#b9772c'], lum: .38 },
  black: { c: ['#020306', '#07080c', '#0f1018'], lum: .05 },
  brownNoon: { c: ['#100906', '#2c1a10', '#4a2c1a'], lum: .17 },
  redline: { c: ['#0e0806', '#27160e', '#4c2a1a'], lum: .15 },
  dawn: { c: ['#262a3a', '#675f78', '#d29a96'], lum: .38 },
  sunrise: { c: ['#26324e', '#b58478', '#ffd88e'], lum: .62 },
};
function skyMixOf(mode, o) { let to = null, k = 0; const m = o.skyMix || o.mix; if (m && typeof m === 'object') { to = m.to; k = clamp01(m.k ?? 0); } else if (typeof m === 'number') { to = o.to; k = clamp01(m); } return { to: to && SKYM[to] ? to : null, k: to ? k : 0 }; }
// небо в зоне y 0..hz(+запас). Возвращает { hz, top, lum } для подбора цвета земли.
export function skyDark(t, mode = 'black', o = {}) {
  const c = S.c, hz = o.horizon ?? 600, A = SKYM[mode] || SKYM.black, { to, k } = skyMixOf(mode, o), B = to ? SKYM[to] : A;
  const cols = A.c.map((v, i) => mixC(v, B.c[i], k)), lum = lerp(A.lum, B.lum, k);
  vg(-20, hz + 40, [[0, cols[0]], [.62, cols[1]], [1, cols[2]]]);
  const w = m => (mode === m ? 1 - k : 0) + (to === m ? k : 0), sx = o.sunX ?? 1280;
  // слои облаков/дымки (медленно ползут) — для окрашенных небес
  const cl = clamp01(w('sunset') + w('purple') + w('brown') + w('dawn') * .8 + w('orangeSun') * .5 + w('sunrise') * .5);
  if (cl > .01) { const tint = mixC(mixC('#240612', '#1a0a20', w('purple')), '#0a0504', clamp01(w('brown') + w('orangeSun') * .4));
    for (let i = 0; i < 7; i++) { const y = hz * (.15 + i * .12), sp = (i % 2 ? 1 : -1) * (5 + i * 1.5);
      c.fillStyle = rgba(tint, .22 * cl); c.beginPath(); c.moveTo(-40, y + 90); for (let x = -40; x <= 1980; x += 40) c.lineTo(x, y + fbm1(x * .0021 + t * sp * .0012 + i * 4, i) * 55); c.lineTo(1980, y + 120); c.closePath(); c.fill(); } }
  const hy = hz - 4;
  if (w('sunset') > .01) { const a = w('sunset'); glow(sx, hy - 10, 900, '#ff4a1e', .7 * a); glow(sx, hy - 4, 380, '#ffb050', .55 * a);
    c.fillStyle = rgba('#ff9a50', .9 * a); c.beginPath(); c.ellipse(sx, hy + 6, 120, 38, 0, Math.PI, 0); c.fill(); }
  if (w('purple') > .01) { const a = w('purple'); glow(sx, hy, 1000, '#c04878', .5 * a); }
  if (w('brown') > .01) { const a = w('brown'); glow(sx, hy, 900, '#a86a34', .4 * a); }
  if (w('orangeSun') > .01) { const a = w('orangeSun'), sy = o.sunY ?? hz - 250; glow(sx, sy, 520, '#e8883a', .5 * a); glow(sx, sy, 170, '#ffc070', .55 * a); c.fillStyle = rgba('#f09a3c', .98 * a); ell(sx, sy, 54, 54); c.fill(); c.fillStyle = rgba('#ffd080', .6 * a); ell(sx - 8, sy - 8, 38, 38); c.fill(); }
  if (w('black') > .01 || w('brownNoon') > .01 || w('redline') > .01) {   // пепельная текстура: едва видимые клочья, дрейфуют
    const a = clamp01(w('black') + w('brownNoon') * .6 + w('redline') * .6);
    for (let i = 0; i < 9; i++) { const y = 40 + i * (hz / 9) + noise1(t * .05 + i, 3) * 20, x = ((rnd(i, 4) * 2600 + t * (6 + i * 2)) % 2600) - 340;
      const g = c.createRadialGradient(x, y, 0, x, y, 420); g.addColorStop(0, rgba(w('black') > .5 ? '#2c2c34' : '#5a3a28', .13 * a)); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 420, y - 420, 840, 840); } }
  if (w('redline') > .01) { const a = w('redline'), lx = o.lineX ?? 700;   // грязно-красная полоса у горизонта на юге
    const g = c.createLinearGradient(0, hz - 150, 0, hz + 6); g.addColorStop(0, 'rgba(140,40,24,0)'); g.addColorStop(.6, rgba('#8a2a1a', .6 * a)); g.addColorStop(1, rgba('#c0462a', .85 * a)); c.fillStyle = g;
    c.beginPath(); c.moveTo(-40, hz + 6); for (let x = -40; x <= 1980; x += 30) c.lineTo(x, hz - 120 * clamp01(1 - Math.abs(x - lineXc(lx)) / 1250) * (.75 + .25 * fbm1(x * .006 + t * .02, 9)) - 14); c.lineTo(1980, hz + 6); c.closePath(); c.fill();
    glow(lx, hz - 8, 700, '#b0402a', .35 * a); }
  if (w('dawn') > .01) { const a = w('dawn'); glow(sx, hy, 1100, '#f0a0a0', .45 * a); glow(sx, hy, 420, '#ffd0b0', .35 * a); }
  if (w('sunrise') > .01) { const a = w('sunrise'); glow(sx, hy, 1300, '#ffd078', .8 * a); glow(sx, hy, 460, '#fff0c0', .85 * a);
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const ang = -Math.PI / 2 + (i - 4) * .16 + Math.sin(t * .3 + i) * .015, L = 1100 + rnd(i, 2) * 500, hw = .035 + rnd(i, 3) * .03;
      const g = c.createLinearGradient(sx, hy, sx + Math.cos(ang) * L, hy + Math.sin(ang) * L); g.addColorStop(0, `rgba(255,220,140,${.2 * a})`); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g;
      c.beginPath(); c.moveTo(sx, hy); c.lineTo(sx + Math.cos(ang - hw) * L, hy + Math.sin(ang - hw) * L); c.lineTo(sx + Math.cos(ang + hw) * L, hy + Math.sin(ang + hw) * L); c.closePath(); c.fill(); } c.restore(); }
  return { hz: cols[2], mid: cols[1], top: cols[0], lum };
}
const lineXc = x => x;
// цвета земли/снега по яркости неба
const snowC = (lum, k = 1) => mixC('#141c32', '#dfe8f2', clamp01(lum * 1.05 + .1) * k);
const snowSh = (lum) => mixC('#05070e', '#7d90aa', clamp01(lum * 1.1 + .04));
const fogC = (sk, k) => mixC(sk.hz, '#0b1020', k ?? 0);

// ============================================================ ОБЩИЕ ПРИМИТИВЫ
function groundSnow(cm, sk, o = {}) {
  const c = S.c, h = cm.h, sc = snowC(sk.lum), far = mixC(sk.hz, sc, .45), near = mixC(sc, '#02040a', o.dark ?? .25);
  vg(h - 1, 1080, [[0, far], [.12, sc], [1, near]]);
  // барханы-сугробы: полосы по глубине с подсвеченной кромкой
  const seed = o.seed || 1, rows = o.rows ?? 16;
  for (let i = 0; i < rows; i++) { const D = lerp(o.Dn ?? 5, o.Df ?? 220, Math.pow(i / rows, 1.7)), y = cm.y(D), amp = cm.ppm(D) * .45, a = o.drift ?? .5;
    c.fillStyle = rgba(snowSh(sk.lum), .22 * a); c.beginPath(); c.moveTo(0, y + amp * 1.5);
    for (let x = 0; x <= 1920; x += 40) c.lineTo(x, y - amp * (.5 + .5 * fbm1(x * .0036 + i * 7.3, seed + i))); c.lineTo(1920, y + amp * 1.5); c.closePath(); c.fill();
    c.strokeStyle = rgba(mixC(sc, '#ffffff', .4), .1 * a * (.4 + sk.lum)); c.lineWidth = Math.max(1, amp * .07); c.beginPath();
    for (let x = 0; x <= 1920; x += 40) { const yy = y - amp * (.5 + .5 * fbm1(x * .0036 + i * 7.3, seed + i)); x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
}
// пятно света на снегу (эллипс в перспективе)
function pool(x, y, rx, ry, col, a) { const c = S.c; if (a <= 0) return; c.save(); c.translate(x, y); c.scale(1, ry / rx); glow(0, 0, rx, col, a); c.restore(); }
function pine(t, x, y, h, o = {}) {
  const c = S.c, w = h * .3, sw = Math.sin(t * 1.1 + x * .013) * h * .01, sn = o.snow ?? .7, c1 = o.c1 || '#08141a', c2 = o.c2 || '#050c10', hi = o.hi || '#b8c8d8';
  c.fillStyle = c2; c.fillRect(x - h * .02, y - h * .12, h * .04, h * .12);
  for (let i = 0; i < 5; i++) { const yy = y - h * (.1 + i * .17), ww = w * (1 - i * .17), hh = h * .3, sx = sw * i;
    c.fillStyle = c1; c.beginPath(); c.moveTo(x - ww, yy); c.lineTo(x + sx, yy - hh); c.lineTo(x + ww, yy); c.closePath(); c.fill();
    c.fillStyle = c2; c.beginPath(); c.moveTo(x + ww * .1, yy); c.lineTo(x + sx, yy - hh); c.lineTo(x + ww, yy); c.closePath(); c.fill();
    if (sn > 0) { c.fillStyle = rgba(hi, .5 * sn * (o.lit ?? 1)); c.beginPath(); c.moveTo(x - ww * .78, yy - hh * .2); c.lineTo(x + sx, yy - hh); c.lineTo(x + sx + ww * .1, yy - hh * .86); c.lineTo(x - ww * .45, yy - hh * .1); c.closePath(); c.fill(); } }
}
function treeRow(cm, st, t, sk, o = {}) {   // лес-стена на глубине D от X0 до X1
  const { D = 90, X0 = -90, X1 = 90, n = 40, h = [8, 14], seed = 1, fog = .45, snow: sn = .7 } = o;
  for (let i = 0; i < n; i++) { const X = lerp(X0, X1, rnd(i, seed)), d = D + (rnd(i, seed + 1) - .5) * (o.depth ?? 14), hh = lerp(h[0], h[1], rnd(i, seed + 2));
    st.add(d, () => { const p = cm.P(X, 0, d), k = cm.ppm(d); pine(t, p[0], p[1] + 2, hh * k, { c1: mixC('#07131a', sk.hz, fog * clamp01(d / 160)), c2: mixC('#040a0e', sk.hz, fog * .8 * clamp01(d / 160)), hi: snowC(sk.lum, 1.1), snow: sn, lit: .6 + sk.lum }); }, { kind: 'tree', small: 1 }); }
}
// горы/холмы силуэтом
function hills(cm, sk, base, amp, seed, col, o = {}) {
  const c = S.c; c.fillStyle = col; c.beginPath(); c.moveTo(-20, 1080); const f = o.freq ?? .0035;
  for (let x = -20; x <= 1940; x += 20) c.lineTo(x, base - amp * (.5 + .5 * fbm1(x * f + seed * 9, seed)) - (o.tilt || 0) * (x / 1920));
  c.lineTo(1940, 1080); c.closePath(); c.fill();
  if (o.cap) { c.strokeStyle = rgba(snowC(sk.lum, 1.2), o.cap); c.lineWidth = 2.5; c.beginPath(); for (let x = -20; x <= 1940; x += 20) { const y = base - amp * (.5 + .5 * fbm1(x * f + seed * 9, seed)) - (o.tilt || 0) * (x / 1920); x < -19 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
}
// снежные хлопья: два слоя (мелкие + крупные у камеры)
function flakes(t, o = {}) { snow(t, { n: o.snowN ?? 130, a: .75, seed: 3, wind: o.wind ?? 38, speed: 62, size: 2.3 }); snow(t, { n: Math.round((o.snowN ?? 130) * .22), a: .5, seed: 8, wind: (o.wind ?? 38) * 1.5, speed: 110, size: 4.4 }); }
function placeActors(st, cm, o, sk) {
  const list = o.actors; if (!list) return;
  const make = a => { const s = cm.s(a.D), p = cm.P(a.X ?? 0, 0, a.D), R = 36 * s, oo = { ...a };
    return () => { const rim = a.rim === false ? undefined : (a.rim || o.rim);
      if (a.who === 'hero') heroD(p[0], p[1], R, { view: 'side', facing: 1, light: .6, ...oo, rim });
      else { const fn = { agnes, mila, tomas, lantern }[a.who] || lantern; fn(p[0], p[1], s, { ...oo, rim }); } }; };
  if (typeof list === 'function') list(st, cm, make); else for (const a of list) st.add(a.D, make(a), { kind: 'person', x: cm.P(a.X ?? 0, 0, a.D)[0], y: cm.P(a.X ?? 0, 0, a.D)[1], s: cm.s(a.D) });
}
const standOf = cm => (X, D) => { const p = cm.P(X, 0, D); return { x: p[0], y: p[1], R: 36 * cm.s(D), s: cm.s(D), D }; };
// ---- окно с огнём/свечой ----
function windowLit(x, y, w, h, o = {}) {   // x,y — левый верх; свечи, занавеска, переплёт
  const c = S.c, t = S.t, lit = o.lit ?? 0, fl = flick(t, o.seed || 1, .25);
  c.fillStyle = lit > 0 ? mixC('#10141c', o.col || '#ffb060', lit * .55 * fl) : '#0a0d14'; c.fillRect(x, y, w, h);
  if (lit > 0) { const g = c.createRadialGradient(x + w * .5, y + h * .7, 0, x + w * .5, y + h * .7, Math.max(w, h)); g.addColorStop(0, rgba(o.col || '#ffd890', .8 * lit * fl)); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = rgba('#fff4d0', lit * fl); ell(x + w * .5, y + h * .72, w * .035, h * .09); c.fill(); }
  c.strokeStyle = '#06080c'; c.lineWidth = Math.max(1.5, w * .06); c.strokeRect(x, y, w, h); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
  c.fillStyle = 'rgba(220,235,250,.18)'; c.fillRect(x + w * .05, y + h * .05, w * .3, h * .12);   // иней
  if (lit > 0) glow(x + w / 2, y + h / 2, w * 2.2, o.col || '#ffa850', .3 * lit * fl);
}
// ---- машина боком, засыпанная снегом. (x,y) — земля под центром, w — длина px ----
function carSide(x, y, w, col, o = {}) {
  const c = S.c, h = w * .27, dir = o.dir || 1, sk = o.sk || { lum: .05 }, bc = mixC(col, '#05080e', clamp01(.82 - sk.lum * .7)), gl = mixC('#1a2430', '#6a8098', sk.lum);
  c.save(); c.translate(x, y); c.scale(dir, 1);
  contactShadow(0, 3, w * 1.05, 0, .5);
  c.fillStyle = bc; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, w * .008);
  c.beginPath(); c.moveTo(-w * .5, -h * .22); c.quadraticCurveTo(-w * .5, -h * .62, -w * .4, -h * .64); c.lineTo(-w * .22, -h * .66); c.lineTo(-w * .1, -h * 1.1); c.lineTo(w * .2, -h * 1.1); c.lineTo(w * .32, -h * .68); c.lineTo(w * .46, -h * .6); c.quadraticCurveTo(w * .5, -h * .5, w * .5, -h * .22); c.lineTo(w * .5, -h * .08); c.lineTo(-w * .5, -h * .08); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = gl; c.beginPath(); c.moveTo(-w * .2, -h * .7); c.lineTo(-w * .09, -h * 1.04); c.lineTo(w * .03, -h * 1.04); c.lineTo(w * .03, -h * .7); c.closePath(); c.fill(); c.beginPath(); c.moveTo(w * .06, -h * .7); c.lineTo(w * .06, -h * 1.04); c.lineTo(w * .19, -h * 1.04); c.lineTo(w * .29, -h * .7); c.closePath(); c.fill();
  c.fillStyle = 'rgba(225,238,250,.14)'; c.fillRect(-w * .18, -h * 1.0, w * .1, h * .1);   // иней
  for (const wx of [-.3, .3]) { c.fillStyle = '#05070b'; ell(wx * w, -h * .08, h * .26, h * .26); c.fill(); c.fillStyle = '#20252d'; ell(wx * w, -h * .08, h * .12, h * .12); c.fill(); }
  // снег на крыше, капоте, багажнике
  const sn = o.snow ?? .8, sc = mixC(snowC(sk.lum, 1.05), '#ffffff', .1);
  c.fillStyle = sc; c.beginPath(); c.moveTo(-w * .12, -h * 1.1); c.quadraticCurveTo(w * .05, -h * (1.1 + .22 * sn), w * .21, -h * 1.1); c.lineTo(w * .23, -h * 1.0); c.lineTo(-w * .14, -h * 1.0); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(w * .3, -h * .68); c.quadraticCurveTo(w * .4, -h * (.68 + .16 * sn), w * .48, -h * .6); c.lineTo(w * .48, -h * .5); c.lineTo(w * .3, -h * .6); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-w * .48, -h * .3); c.quadraticCurveTo(-w * .42, -h * (.68 + .12 * sn), -w * .24, -h * .66); c.lineTo(-w * .24, -h * .55); c.closePath(); c.fill();
  // сугроб у колёс
  c.fillStyle = rgba(sc, .9); c.beginPath(); c.moveTo(-w * .56, 0); c.quadraticCurveTo(-w * .3, -h * .35 * sn, 0, -h * .1); c.quadraticCurveTo(w * .3, -h * .38 * sn, w * .56, 0); c.closePath(); c.fill();
  if (o.lights) { glow(w * .5, -h * .35, w * .2, '#fff0c0', .7 * o.lights); }
  c.restore();
}
// ---- столб фонаря; lit 0..1 ----
function streetLamp(x, y, h, lit, o = {}) {
  const c = S.c, t = S.t, fl = flick(t, o.seed || 1, .05);
  c.strokeStyle = '#0b0e14'; c.lineWidth = Math.max(1.5, h * .03); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.quadraticCurveTo(x, y - h * 1.04, x + h * .12, y - h * 1.04); c.stroke();
  c.fillStyle = mixC('#1b1f27', '#fff0c8', lit * fl); ell(x + h * .13, y - h * 1.03, h * .05, h * .02); c.fill();
  if (lit > 0) { glow(x + h * .13, y - h * 1.02, h * .7, '#ffd890', .55 * lit * fl); const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, `rgba(255,220,150,${.14 * lit * fl})`); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g;
    c.beginPath(); c.moveTo(x + h * .1, y - h * 1.0); c.lineTo(x + h * .5, y); c.lineTo(x - h * .26, y); c.closePath(); c.fill(); pool(x + h * .12, y, h * .62, h * .12, '#ffd890', .5 * lit * fl); }
}
// ---- дымок из трубы ----
function smoke(t, x, y, o = {}) {
  const c = S.c, n = o.n ?? 8, size = o.size ?? 10, a = o.a ?? .22, P = o.P ?? 3; c.save();
  for (let i = 0; i < n; i++) { const ph = (((t / P + rnd(i, o.seed || 1)) % 1) + 1) % 1, px = x + (o.dx ?? 20) * ph + noise1(t * .6 + i * 3, o.seed || 1) * size * ph, py = y - (o.up ?? 120) * ph, r = size * (.5 + ph * 2.4), al = a * Math.sin(Math.PI * Math.min(1, ph * 1.2)) * (1 - ph * .4);
    const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${o.col || '150,152,160'},${al})`); g.addColorStop(1, `rgba(${o.col || '150,152,160'},0)`); c.fillStyle = g; c.fillRect(px - r, py - r, 2 * r, 2 * r); }
  c.restore();
}
// ---- домик-фасад (фронтально) ----
function houseFront(x, y, w, h, o = {}) {   // x центр, y земля
  const c = S.c, t = S.t, sk = o.sk || { lum: .05 }, base = mixC(o.col || '#4a4038', '#05080e', clamp01(.78 - sk.lum * .65)), roofH = h * .32, sn = snowC(sk.lum, 1.1);
  contactShadow(x, y + 2, w * 1.1, 0, .45);
  c.fillStyle = base; c.fillRect(x - w / 2, y - h, w, h); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x - w / 2, y - h, w, h);
  c.fillStyle = mixC(base, '#000', .35); c.fillRect(x - w / 2, y - h, w, h * .04);
  // крыша со снегом
  c.fillStyle = mixC('#1c1a1c', '#05060a', .4); c.beginPath(); c.moveTo(x - w * .56, y - h); c.lineTo(x, y - h - roofH); c.lineTo(x + w * .56, y - h); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = sn; c.beginPath(); c.moveTo(x - w * .58, y - h + 3); c.lineTo(x, y - h - roofH - 3); c.lineTo(x + w * .58, y - h + 3); c.quadraticCurveTo(x + w * .3, y - h - roofH * .25, x, y - h - roofH * .15); c.quadraticCurveTo(x - w * .3, y - h - roofH * .25, x - w * .58, y - h + 3); c.fill();
  const nw = o.win ?? 2, ww = w * .17, wh = h * .3, lit = o.lit || [];
  for (let i = 0; i < nw; i++) windowLit(x - w / 2 + w * (.14 + i * (.72 / Math.max(1, nw - 1 || 1))) - (nw === 1 ? -w * .3 : 0), y - h * .72, ww, wh, { lit: lit[i] ?? 0, seed: (o.seed || 1) + i, col: o.cand });
  c.fillStyle = mixC(base, '#000', .4); c.fillRect(x + (o.doorX ?? 0) - w * .08, y - h * .52, w * .16, h * .52);
  if (o.chimney) { c.fillStyle = mixC(base, '#000', .3); c.fillRect(x + w * .25, y - h - roofH * .9, w * .07, h * .25); if (o.smoke) smoke(t, x + w * .285, y - h - roofH * .9, { size: w * .04, up: h * .9, a: .24, seed: o.seed }); }
  // сугроб у фундамента
  c.fillStyle = sn; c.beginPath(); c.moveTo(x - w * .6, y + 2); c.quadraticCurveTo(x - w * .3, y - h * .12, x, y - h * .03); c.quadraticCurveTo(x + w * .3, y - h * .14, x + w * .6, y + 2); c.closePath(); c.fill();
}

// ============================================================ ПИТОМНИК
// Теплицы: 4 длинных стеклянных зала в ряд по глубине (сверху-спереди), нижняя - №1 (она «живая»). Камера с холма: Hc 11 м.
const GH = { x0: -8, x1: 18, dep: 9, wall: 2.6, ridge: 4.6, D: [26, 42, 58, 74] };
function greenhouse(cm, t, i, sk, o) {
  const c = S.c, { x0, x1, dep, wall, ridge } = GH, D0 = GH.D[i], D1 = D0 + dep, Dm = (D0 + D1) / 2, dead = (o.dead || []).includes(i + 1), lit = i === 0 ? clamp01(o.lit ?? 0) : (o.litAll ?? 0), cur = !!o.curtained, col2 = i === 1 && o.collapsed2;
  const snowK = clamp01(o.snow ?? .7), wallQ = quad3(cm, [x0, 0, D0], [x1, 0, D0], [x1, wall, D0], [x0, wall, D0]), fr = quad3(cm, [x0, wall, D0], [x1, wall, D0], [x1, ridge, Dm], [x0, ridge, Dm]), bk = quad3(cm, [x0, wall, D1], [x1, wall, D1], [x1, ridge, Dm], [x0, ridge, Dm]);
  const fl = flick(t, i + 1, .1), glass = (q, lv, dd) => { const a = bilQ(q, .5, 1), b = bilQ(q, .5, 0), g = c.createLinearGradient(a[0], a[1], b[0], b[1]);
    const dark = mixC('#0b1420', mixC(sk.mid, '#1a2a3a', .5), .35 + sk.lum * .4);
    if (lv > 0) { g.addColorStop(0, mixC(dark, '#ff7ab8', lv * .6 * fl)); g.addColorStop(1, mixC(dark, '#ffe2f0', lv * .85 * fl)); } else { g.addColorStop(0, dark); g.addColorStop(1, mixC(dark, '#3a5068', .5)); }
    c.fillStyle = g; poly(q); c.fill(); };
  // задний скат, передний скат, передняя стена
  const slope = (q, lv, front) => { glass(q, lv * (front ? 1 : .8)); c.strokeStyle = `rgba(8,12,18,${.75})`; c.lineWidth = Math.max(1, cm.ppm(D0) * .035);
    const n = 18; for (let k = 0; k <= n; k++) { const u = k / n, a = bilQ(q, u, 0), b = bilQ(q, u, 1); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
    c.beginPath(); const a = bilQ(q, 0, .5), b = bilQ(q, 1, .5); c.moveTo(...a); c.lineTo(...b); c.stroke(); poly(q); c.stroke(); };
  slope(bk, lit * .7, false);
  if (col2) { // провалившаяся крыша: тёмная пасть, обломки, сугроб внутри
    slope(fr, 0, true); const hole = [bilQ(fr, .18, .25), bilQ(fr, .5, .15), bilQ(fr, .84, .3), bilQ(fr, .8, .95), bilQ(fr, .5, 1), bilQ(fr, .2, .9)];
    c.fillStyle = '#05080d'; poly(hole); c.fill(); c.fillStyle = snowC(sk.lum, 1.05); c.beginPath(); c.moveTo(...bilQ(fr, .2, .3)); for (let k = 0; k <= 10; k++) { const u = .2 + k * .06; c.lineTo(...bilQ(fr, u, .45 + .18 * Math.abs(noise1(k * 1.3, 4)))); } c.lineTo(...bilQ(fr, .8, .3)); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(190,215,235,.7)'; c.lineWidth = 1.6; for (let k = 0; k < 14; k++) { const u = .12 + rnd(k, 2) * .76, v = .15 + rnd(k, 3) * .75, a = bilQ(fr, u, v); c.beginPath(); c.moveTo(...a); c.lineTo(a[0] + (rnd(k, 4) - .5) * 40, a[1] + (rnd(k, 5) - .3) * 26); c.stroke(); } }
  else slope(fr, lit, true);
  glass(wallQ, lit); // стена
  c.strokeStyle = 'rgba(8,12,18,.85)'; c.lineWidth = Math.max(1, cm.ppm(D0) * .04); for (let k = 0; k <= 26; k++) { const u = k / 26, a = bilQ(wallQ, u, 0), b = bilQ(wallQ, u, 1); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
  c.beginPath(); c.moveTo(...bilQ(wallQ, 0, .5)); c.lineTo(...bilQ(wallQ, 1, .5)); c.stroke(); poly(wallQ); c.stroke();
  if (lit > 0) { // grow-лампы цепочкой внутри + свечение сквозь стекло на снег и в воздух
    for (let k = 0; k < 12; k++) { const u = (k + .5) / 12, p = bilQ(wallQ, u, .78); c.fillStyle = rgba('#ffe0f4', .95 * lit * fl); ell(p[0], p[1], cm.ppm(D0) * .32, cm.ppm(D0) * .07); c.fill(); }
    for (let k = 0; k < 14; k++) { const u = (k + .5) / 14, p = bilQ(wallQ, u, .22); const kk = cm.ppm(D0); c.fillStyle = rgba('#240c26', .6 * lit); for (let b = -1; b <= 1; b++) { ell(p[0] + b * kk * .32, p[1] + Math.abs(b) * kk * .05, kk * .3, kk * .36); c.fill(); } c.fillStyle = rgba('#5a2a5a', .25 * lit); ell(p[0] - kk * .1, p[1] - kk * .1, kk * .22, kk * .2); c.fill(); }   // грядки/растения силуэтом
    const mid = P3(cm, [[(x0 + x1) / 2, 2, D0]])[0]; glow(mid[0], mid[1], cm.ppm(D0) * 22, '#ff7cc0', .45 * lit * fl); glow(mid[0], mid[1] + 20, cm.ppm(D0) * 14, '#ffe6f2', .3 * lit * fl);
    pool(mid[0], cm.y(D0 - 3), cm.ppm(D0) * 14, cm.ppm(D0) * 2.6, '#ff90c8', .55 * lit * fl); }
  if (cur) { c.fillStyle = 'rgba(4,6,10,.88)'; poly(wallQ); c.fill(); poly(fr); c.fill();
    const lk = i === 0 ? clamp01(o.leak ?? 0) : 0, lx = o.leakX ?? .62; if (lk > 0) { const p = bilQ(wallQ, lx, .5), w = Math.max(2, cm.ppm(D0) * .08); c.fillStyle = rgba('#ffd0a0', .95 * lk); c.fillRect(p[0] - w / 2, bilQ(wallQ, lx, 0)[1], w, bilQ(wallQ, lx, 1)[1] - bilQ(wallQ, lx, 0)[1]);
      glow(p[0], p[1], cm.ppm(D0) * 3, '#ffc080', .5 * lk); } }
  if (dead && !cur) { // иней: белёсые пятна, тёмная пустота
    for (let k = 0; k < 150; k++) { const p = bilQ(wallQ, rnd(k, i + 3), Math.pow(rnd(k, i + 5), 1.4) * .9 + .04); c.fillStyle = `rgba(215,232,248,${.08 + .16 * rnd(k, 7)})`; ell(p[0], p[1], cm.ppm(D0) * (.06 + rnd(k, 9) * .2), cm.ppm(D0) * (.04 + rnd(k, 11) * .08)); c.fill(); } }
  // снег на крыше: верхняя часть скатов, неровная кромка
  const capSnow = (q, seed) => { const sc = snowC(sk.lum, 1.12); c.fillStyle = sc; c.beginPath(); c.moveTo(...bilQ(q, 0, 1)); for (let k = 0; k <= 26; k++) { const u = k / 26; c.lineTo(...bilQ(q, u, 1)); }
    for (let k = 26; k >= 0; k--) { const u = k / 26, v = 1 - snowK * (.35 + .35 * Math.abs(fbm1(u * 9 + seed, seed)) + .12 * Math.sin(u * 40 + seed)); c.lineTo(...bilQ(q, u, clamp01(v))); } c.closePath(); c.fill(); };
  if (!col2) { capSnow(fr, i * 3 + 1); } capSnow(bk, i * 3 + 2);
  // иней по периметру
  if (!cur && lit > 0) { c.strokeStyle = 'rgba(255,230,245,.25)'; c.lineWidth = 1; poly(wallQ); c.stroke(); }
  // сугроб вдоль стены
  c.fillStyle = snowC(sk.lum, 1.05); c.beginPath(); const a0 = cm.P(x0 - 1, 0, D0 - .6), a1 = cm.P(x1 + 1, 0, D0 - .6); c.moveTo(a0[0], a0[1] + 3); for (let k = 0; k <= 30; k++) { const u = k / 30, x = lerp(a0[0], a1[0], u); c.lineTo(x, a0[1] - cm.ppm(D0) * (.35 + .25 * Math.abs(fbm1(u * 8 + i, i + 2)))); } c.lineTo(a1[0], a1[1] + 3); c.closePath(); c.fill();
  if (lit > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba('#ff8cc8', .22 * lit * fl); c.beginPath(); const e0 = cm.P(x0 - 1, 0, D0 - .6), e1 = cm.P(x1 + 1, 0, D0 - .6); c.moveTo(e0[0], e0[1] + 3); for (let k = 0; k <= 30; k++) { const u = k / 30, x = lerp(e0[0], e1[0], u); c.lineTo(x, e0[1] - cm.ppm(D0) * (.35 + .25 * Math.abs(fbm1(u * 8 + i, i + 2)))); } c.lineTo(e1[0], e1[1] + 3); c.closePath(); c.fill(); c.restore(); }
}
function turbine(cm, t, X, D, o, sk) {
  const c = S.c, base = cm.P(X, 0, D), k = cm.ppm(D), Hm = 12 * k, cut = clamp01(o.turbineCut ?? 0), wind = o.wind ?? 1, spd = wind * 2.2 * (1 - eOut(cut)), ang0 = t * spd + (o.turbPhase || 0);
  c.strokeStyle = mixC('#c8d0d8', sk.hz, .3); c.lineWidth = Math.max(2, k * .28); c.lineCap = 'round'; const tw = mixC('#aab4be', '#04070c', .72 - sk.lum * .4); c.strokeStyle = tw;
  c.beginPath(); c.moveTo(base[0], base[1]); c.lineTo(base[0], base[1] - Hm); c.stroke();
  const hx = base[0], hy = base[1] - Hm; c.fillStyle = tw; ell(hx + k * .3, hy, k * .9, k * .4); c.fill();
  for (let b = 0; b < 3; b++) { const a = ang0 + b * TAU / 3, L = k * 5.6; c.fillStyle = mixC('#dfe5ea', '#04070c', .72 - sk.lum * .4); c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.sin(a) * L + Math.cos(a) * k * .35, hy - Math.cos(a) * L + Math.sin(a) * k * .35); c.lineTo(hx + Math.sin(a) * L - Math.cos(a) * k * .12, hy - Math.cos(a) * L - Math.sin(a) * k * .12); c.lineTo(hx - Math.cos(a) * k * .3, hy - Math.sin(a) * k * .3); c.closePath(); c.fill(); }
  c.fillStyle = tw; ell(hx, hy, k * .32, k * .32); c.fill();
  if (o.turbineCut != null) { /* кабель перерублен: рисуется в nursery */ }
}
export function nursery(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 330, vx: 960, Hc: 12, x: 6 }), st = stage(), skm = o.sky || 'black', sk = skyDark(t, skm, { ...o, horizon: 330 });
  hills(cm, sk, 380, 120, 4, mixC('#0a0f1a', sk.hz, .25 + sk.lum * .3), { cap: .25 + sk.lum * .4, freq: .0025 });
  groundSnow(cm, sk, { seed: 2, Dn: 16, Df: 200, rows: 18, drift: .6 });
  // дальний гребень (дорога по гребню + колонна)
  const rdg = (x) => 312 - 30 * (.5 + .5 * fbm1(x * .0022 + 3, 11)) - 14 * Math.sin(x * .0025 + 1);
  c.fillStyle = mixC('#0b101a', sk.hz, .4 + sk.lum * .2); c.beginPath(); c.moveTo(-20, 335); for (let x = -20; x <= 1940; x += 20) c.lineTo(x, rdg(x)); c.lineTo(1940, 335); c.closePath(); c.fill();
  c.strokeStyle = rgba(snowC(sk.lum, 1.1), .45); c.lineWidth = 2; c.beginPath(); for (let x = -20; x <= 1940; x += 20) { x < -19 ? c.moveTo(x, rdg(x)) : c.lineTo(x, rdg(x)); } c.stroke();
  if (o.headlights) { const hl = o.headlights, n = hl.n ?? 4, pr = clamp01(hl.progress ?? 0);
    for (let i = 0; i < n; i++) { const u = pr * 1.25 - i * .065 - .0; if (u < 0 || u > 1) continue; const x = lerp(1900, 120, u), y = rdg(x) + 2, tilt = Math.atan2(rdg(x - 8) - rdg(x + 8), 16);
      glow(x, y - 2, 42, '#fff0c8', .8); glow(x, y - 2, 14, '#ffffff', .8); if (hl.beacons !== false) { const bl = Math.sin(t * 9 + i * 2) > 0; glow(x + 4, y - 9, 26, bl ? '#ffa020' : '#ff6020', bl ? .9 : .25); }
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(x, y, x - 160, y + 4); g.addColorStop(0, 'rgba(255,240,200,.28)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x - 160, y - 18 + tilt * 80); c.lineTo(x - 160, y + 14 + tilt * 80); c.closePath(); c.fill(); c.restore(); } }
  // ветряк на холме за теплицей №4
  const hl2 = (x) => 372 - 78 * Math.exp(-Math.pow((x - 1130) / 280, 2));   // холм
  c.fillStyle = mixC('#0c121e', sk.hz, .3 + sk.lum * .2); c.beginPath(); c.moveTo(500, 400); for (let x = 500; x <= 1900; x += 20) c.lineTo(x, hl2(x)); c.lineTo(1900, 400); c.closePath(); c.fill();
  c.strokeStyle = rgba(snowC(sk.lum, 1.1), .5); c.lineWidth = 2.5; c.beginPath(); for (let x = 700; x <= 1560; x += 20) x < 701 ? c.moveTo(x, hl2(x)) : c.lineTo(x, hl2(x)); c.stroke();
  const tb = { X: 6 + (1130 - 960) / (1000 / 130), D: 130 };   // экранная база ветряка в (1130, hl2) — рисуем напрямую
  { const bx = 1130, by = hl2(1130) + 4, k = 5.2, Hm = 12 * k, cut = clamp01(o.turbineCut ?? 0), spd = (o.wind ?? 1) * 2.2 * (1 - eOut(cut)), a0 = t * spd, tw = mixC('#b4bec8', '#04070c', .7 - sk.lum * .4);
    c.strokeStyle = tw; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by - Hm); c.stroke(); c.fillStyle = tw; ell(bx + 3, by - Hm, 7, 3.4); c.fill();
    for (let b = 0; b < 3; b++) { const a = a0 + b * TAU / 3, L = k * 5.6; c.fillStyle = mixC('#e0e6ea', '#05080e', .66 - sk.lum * .4); c.beginPath(); c.moveTo(bx, by - Hm); c.lineTo(bx + Math.sin(a) * L + Math.cos(a) * 2.8, by - Hm - Math.cos(a) * L + Math.sin(a) * 2.8); c.lineTo(bx + Math.sin(a) * L - Math.cos(a) * 1, by - Hm - Math.cos(a) * L - Math.sin(a) * 1); c.lineTo(bx - Math.cos(a) * 2.4, by - Hm - Math.sin(a) * 2.4); c.closePath(); c.fill(); }
    c.fillStyle = tw; ell(bx, by - Hm, 3, 3); c.fill();
    // кабель от мачты вниз к сараю; перерублен — обрывок и искры
    const sh = cm.P(23.5, 3.6, 26), cb = [bx + 40, by + 120]; c.strokeStyle = '#0a0d12'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(bx, by - 2); c.quadraticCurveTo(cb[0], cb[1] + 120, sh[0], sh[1]); c.stroke(); const mid = [(bx + 2 * cb[0] + sh[0]) / 4, (by - 2 + 2 * (cb[1] + 120) + sh[1]) / 4];
    if (o.turbineCut > 0) { c.strokeStyle = sk.hz; c.lineWidth = 5; c.beginPath(); c.moveTo(mid[0] - 10, mid[1] - 4); c.lineTo(mid[0] + 10, mid[1] + 6); c.stroke(); const sp = (t * 3) % 1; if (sp < .6) glow(mid[0], mid[1], 22 * (1 - sp), '#bfe0ff', .8 * (1 - sp)); } }
  // лес вдали (дальше теплиц) слева/справа
  treeRow(cm, st, t, sk, { D: 120, X0: -60, X1: -2, n: 18, h: [9, 14], seed: 2, fog: .5 }); treeRow(cm, st, t, sk, { D: 100, X0: 30, X1: 80, n: 12, h: [9, 13], seed: 3, fog: .5 });
  // питомник: теплицы дальше -> ближе
  for (let i = 3; i >= 0; i--) st.add(GH.D[i] + 4.5, () => greenhouse(cm, t, i, sk, o), { kind: 'gh', big: 1 });
  // сарай с аккумуляторами (справа) и контора (слева)
  st.add(31, () => { const q = quad3(cm, [20.5, 0, 24], [26.5, 0, 24], [26.5, 2.8, 24], [20.5, 2.8, 24]), qs = quad3(cm, [20.5, 2.8, 24], [26.5, 2.8, 24], [26.5, 3.6, 28], [20.5, 3.6, 28]);
    contactShadow(...cm.P(23.5, 0, 24.4), cm.ppm(24) * 8, 0, .5); c.fillStyle = mixC('#3c322a', '#04060a', .74 - sk.lum * .5); poly(q); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fillStyle = mixC('#2a2420', '#04060a', .6); poly(qs); c.fill(); c.stroke();
    c.fillStyle = snowC(sk.lum, 1.1); poly(qs); c.fill(); const d = bilQ(q, .4, .5); c.fillStyle = '#06080c'; c.fillRect(d[0] - 12, bilQ(q, .4, 0)[1] - cm.ppm(24) * 2, cm.ppm(24) * 1.6, cm.ppm(24) * 2);
    c.fillStyle = rgba('#8ab0ff', .25 + .2 * Math.sin(t * 2)); const ind = bilQ(q, .75, .6); for (let k = 0; k < 4; k++) { c.fillRect(ind[0] + k * 8, ind[1], 4, 4); } }, { kind: 'shed', big: 1 });
  st.add(36, () => { const q = quad3(cm, [-17, 0, 27], [-10.5, 0, 27], [-10.5, 2.6, 27], [-17, 2.6, 27]), qs = quad3(cm, [-17.4, 2.6, 27], [-10.1, 2.6, 27], [-10.1, 3.6, 31], [-17.4, 3.6, 31]);
    contactShadow(...cm.P(-13.5, 0, 27.4), cm.ppm(27) * 8, 0, .5); c.fillStyle = mixC('#58463a', '#04060a', .72 - sk.lum * .5); poly(q); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fillStyle = mixC('#2a2020', '#04060a', .5); poly(qs); c.fill(); c.stroke(); c.fillStyle = snowC(sk.lum, 1.1); poly(qs); c.fill();
    const w = bilQ(q, .3, .55), wl = o.officeLit ?? (o.lit > .3 ? .6 : 0); windowLit(w[0], w[1] - cm.ppm(27) * .5, cm.ppm(27) * 1.1, cm.ppm(27) * 1, { lit: wl, seed: 3 }); const ch = cm.P(-12.2, 3.6, 29.5); smoke(t, ch[0], ch[1], { size: 7, up: 80, a: .18, seed: 4 }); }, { kind: 'office', big: 1 });
  // ворота у дороги и дорога спереди
  st.add(40, () => { c.fillStyle = mixC('#0a0f1a', snowC(sk.lum), .35 + sk.lum * .3); const y0 = cm.y(17.4), y1 = cm.y(21.4); c.beginPath(); c.moveTo(0, y0 + 10); c.lineTo(1920, y0 + 10 - 8); c.lineTo(1920, y1 - 8); c.lineTo(0, y1 + 12); c.closePath(); c.fill();
    c.strokeStyle = rgba(snowSh(sk.lum), .5); c.lineWidth = 3; for (const dy of [.35, .65]) { c.beginPath(); c.moveTo(0, lerp(y0, y1, dy) + 6); c.lineTo(1920, lerp(y0, y1, dy) - 4); c.stroke(); } }, { kind: 'road', big: 1 });
  st.add(16.5, () => {
    for (const X of [-13.6, -10.4]) { const p = cm.P(X, 0, 16.5); c.fillStyle = '#0a0d12'; c.fillRect(p[0] - cm.ppm(16.5) * .18, p[1] - cm.ppm(16.5) * 2.2, cm.ppm(16.5) * .36, cm.ppm(16.5) * 2.2); c.fillStyle = snowC(sk.lum, 1.1); c.fillRect(p[0] - cm.ppm(16.5) * .22, p[1] - cm.ppm(16.5) * 2.3, cm.ppm(16.5) * .44, cm.ppm(16.5) * .18); }
    c.strokeStyle = '#0a0d12'; c.lineWidth = Math.max(1.5, cm.ppm(16.5) * .08); const g1 = cm.P(-13.4, 1.6, 16.5), g2 = cm.P(-10.6, 1.6, 16.5), g3 = cm.P(-13.4, .5, 16.5), g4 = cm.P(-10.6, .5, 16.5); c.beginPath(); c.moveTo(...g1); c.lineTo(...g2); c.moveTo(...g3); c.lineTo(...g4); c.stroke(); }, { kind: 'road', big: 1 });
  // сосны у ворот / рядом
  for (const [X, D, h] of [[-19, 24, 11], [24, 20, 12], [30, 30, 10], [-22, 36, 12]]) st.add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D); pine(t, p[0], p[1] + 2, h * k, { c1: mixC('#07131a', sk.hz, .1), hi: snowC(sk.lum, 1.1), lit: .6 + sk.lum }); }, { kind: 'tree', small: 1 });
  placeActors(st, cm, o, sk); st.flush();
  // свет колонны на снегу и дым из трубы конторы
  flakes(t, o);
  return { cm, stand: standOf(cm), horizon: 330, sk };
}

// ============================================================ ГОРОД НОЧЬЮ
const walkPose = ph => { const s = Math.sin(ph * TAU); return { legL: [s * .42, Math.max(0, -s) * .55], legR: [-s * .42, Math.max(0, s) * .55], armL: [-s * .35, -.25], armR: [s * .35, -.25] }; };
function sledObj(x, y, k, o = {}) {   // k — px на метр; (x,y) — земля под серединой санок; load: набор груза
  const c = S.c, w = 1.5 * k, h = .14 * k, dir = o.dir || 1, sc = o.snowC || '#c8d4e2'; c.save(); c.translate(x, y); c.scale(dir, 1); contactShadow(0, 2, w * 1.2, 0, .45);
  c.strokeStyle = '#161a20'; c.lineWidth = Math.max(2, k * .05); c.lineCap = 'round'; c.beginPath(); c.moveTo(-w * .5, -h * .3); c.lineTo(w * .5, -h * .3); c.quadraticCurveTo(w * .62, -h * .3, w * .6, -h * 1.1); c.stroke();
  c.fillStyle = '#7a2a22'; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.roundRect(-w * .5, -h * 1.2, w, h * .9, h * .2); c.fill(); c.stroke();
  const ld = o.load ?? 1; if (ld > 0) { // ящики и мешки: кофейная гуща, семена, аккумуляторы
    c.fillStyle = '#6b5436'; c.beginPath(); c.roundRect(-w * .44, -h * 1.2 - k * .38, k * .6, k * .38, 3); c.fill(); c.stroke(); c.fillStyle = '#d8d0b8'; c.beginPath(); c.roundRect(-w * .1, -h * 1.2 - k * .3, k * .5, k * .3, 5); c.fill(); c.stroke();
    c.fillStyle = '#26303c'; c.beginPath(); c.roundRect(w * .22, -h * 1.2 - k * .26, k * .4, k * .26, 3); c.fill(); c.stroke(); c.fillStyle = '#c93a2a'; c.fillRect(w * .26, -h * 1.2 - k * .2, k * .06, k * .05);
    c.strokeStyle = '#2a2a2e'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-w * .44, -h * 1.2 - k * .1); c.lineTo(w * .62, -h * 1.2 - k * .1); c.stroke(); }
  c.restore();
}
export function town(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 470, vx: 960, Hc: 1.7 }), st = stage(), sk = skyDark(t, o.sky || 'black', { ...o, horizon: 470 }), power = clamp01(o.power ?? 0), cands = o.candles || [];
  hills(cm, sk, 470, 50, 5, mixC('#0a0f19', sk.hz, .3), { cap: .2 });
  groundSnow(cm, sk, { seed: 5, Dn: 4, Df: 120, rows: 14, drift: .45 });
  // дорога: утоптанный снег с колеями
  c.fillStyle = rgba(snowSh(sk.lum), .3); c.beginPath(); c.moveTo(0, cm.y(6.5)); c.lineTo(1920, cm.y(6.5)); c.lineTo(1920, cm.y(10.5)); c.lineTo(0, cm.y(10.5)); c.closePath(); c.fill();
  for (const dd of [7.4, 9.6]) { c.strokeStyle = rgba(snowSh(sk.lum), .5); c.lineWidth = 6; c.beginPath(); for (let x = -20; x <= 1940; x += 40) { const y = cm.y(dd) + noise1(x * .01, 3) * 2; x < -19 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
  // дальний лес
  treeRow(cm, st, t, sk, { D: 60, X0: -60, X1: 60, n: 30, h: [8, 13], seed: 4, fog: .5, depth: 10 });
  // дома: ряд за дорогой (D=17), зоомагазин/кафе/хозмагазин — со вывесками
  const bl = [[-14.5, 6.5, 4.4, '#5a4636', 2, 'house'], [-7.2, 6.8, 4.8, '#3c4e5a', 2, 'CAFE'], [.4, 8.2, 5, '#6a3c34', 3, 'HARDWARE'], [8.6, 7.4, 4.6, '#4a5a3c', 2, 'PETS'], [16, 6.4, 4.2, '#52483c', 2, 'house'], [23, 7, 4.4, '#44485a', 2, 'house']];
  let wi = 0;
  bl.forEach(([X, w, h, col, nw, nm], i) => { const lit = []; for (let k = 0; k < nw; k++) lit.push(cands.includes(wi + k) ? 1 : 0); wi += nw;
    st.add(17 + i * .01, () => { const p = cm.P(X, 0, 17), k = cm.ppm(17); houseFront(p[0], p[1], w * k, h * k, { col, win: nw, lit, seed: i, sk, chimney: i % 2 === 0, smoke: lit.some(v => v), cand: '#ffb868' });
      if (nm !== 'house') { c.save(); c.font = `${Math.round(k * .5)}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = rgba('#d8d0c0', .3 + .15 * sk.lum); c.fillText(nm, p[0], p[1] - h * k * .88); c.restore(); } }, { kind: 'bld', big: 1 }); });
  // фонари улиц: гаснут по очереди слева направо при росте power -> (power 1 = все горят)
  for (let i = 0; i < 6; i++) { const X = -12 + i * 7.6, D = 12.5, thr = (i + .5) / 6, lit = clamp01((power * 1.05 - (1 - thr) * .95) * 6) * (power > .02 ? 1 : 0); st.add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D); streetLamp(p[0], p[1], 4.8 * k, lit, { seed: i }); }, { kind: 'lamp', small: 1 }); }
  // замёрзшие машины, полицейская
  const cars = [[-2.4, 11.2, '#8a2a2a', -1], [5.5, 10.2, '#caa24a', 1], [14.2, 10.8, '#3a5a3a', -1]];
  cars.forEach(([X, D, col, dir], i) => st.add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D); carSide(p[0], p[1], 4.5 * k, col, { dir, sk, snow: .8 }); }, { kind: 'car', big: 1 }));
  if (o.police !== false) st.add(10.5, () => { const X = o.policeX ?? -9, p = cm.P(X, 0, 10.5), k = cm.ppm(10.5), w = 4.7 * k; carSide(p[0], p[1], w, '#e8ecf0', { dir: -1, sk, snow: .75 });
    c.fillStyle = '#0a0e14'; c.fillRect(p[0] - w * .05, p[1] - w * .36, w * .13, w * .035); c.fillStyle = '#1a3a7a'; c.fillRect(p[0] - w * .05, p[1] - w * .365, w * .05, w * .03); c.fillStyle = '#7a1a1a'; c.fillRect(p[0] + w * .0, p[1] - w * .365, w * .05, w * .03); }, { kind: 'car', big: 1 });
  // зоомагазин: клетка у витрины (малый реквизит) / урна / почтовый ящик
  st.add(15, () => { const p = cm.P(-4.8, 0, 14.8), k = cm.ppm(14.8); c.fillStyle = '#10161e'; c.fillRect(p[0] - k * .3, p[1] - k * 1.1, k * .6, k * 1.1); c.fillStyle = snowC(sk.lum, 1.1); c.fillRect(p[0] - k * .34, p[1] - k * 1.16, k * .68, k * .1); }, { kind: 'bin', small: 1 });
  // собака и герой с санками
  const hx = o.heroX ?? 0, hD = o.heroD ?? 5.2, wph = o.walk ?? (o.sled ? t * .8 : null);
  if (o.dog) st.add((o.dogD ?? 6.2) + .05, () => { const dd = o.dogD ?? 6.2, dx = o.dogX ?? hx - 3.2, p = cm.P(dx, 0, dd), mode = o.dog === 2 ? 'sit' : 'walk'; dog(t, p[0], p[1] + (mode === 'sit' ? cm.s(dd) * 17 : 0), cm.s(dd) * .62, { pose: mode, facing: o.dogFace ?? 1, wag: mode === 'sit' ? .1 : undefined }); }, { kind: 'dog', small: 1 });
  if (o.sled) st.add(hD, () => { const p = cm.P(hx, 0, hD), s = cm.s(hD), R = 36 * s, f = o.facing || 1, k = cm.ppm(hD), sx = p[0] - f * R * 4.6;
    const wp = wph != null ? walkPose(wph) : {}; sledObj(sx, p[1] + 2, k, { dir: f, snowC: snowC(sk.lum), load: o.load ?? 1 });
    c.strokeStyle = '#2a2420'; c.lineWidth = Math.max(1.5, R * .06); c.beginPath(); c.moveTo(p[0] - f * R * .5, p[1] - R * 2.6); c.quadraticCurveTo((p[0] + sx) / 2, p[1] - R * .8, sx + f * k * .62, p[1] - k * .2); c.stroke();
    heroD(p[0], p[1], R, { view: 'side', facing: f, red: true, light: .55, ...wp, vel: -f * 80, rim: { c: '#9fb4d8', a: .4, dir: [-.7, -.3] } }); }, { kind: 'hero', x: 0, y: 0, s: 1 });
  st.add(6.6, () => { const p = cm.P(o.lightX ?? 8.2, 0, 6.6), k = cm.ppm(6.6); c.fillStyle = '#0a0d12'; c.fillRect(p[0] - k * .08, p[1] - k * 4.6, k * .16, k * 4.6); c.beginPath(); c.roundRect(p[0] - k * .26, p[1] - k * 5.7, k * .52, k * 1.3, k * .08); c.fill();
    for (let i = 0; i < 3; i++) { c.fillStyle = '#161a22'; ell(p[0], p[1] - k * (5.45 - i * .4), k * .13, k * .13); c.fill(); } c.fillStyle = snowC(sk.lum, 1.1); c.beginPath(); c.roundRect(p[0] - k * .3, p[1] - k * 5.8, k * .6, k * .16, k * .06); c.fill(); }, { kind: 'pole', small: 1 });
  if (o.sled) { c.strokeStyle = rgba(snowSh(sk.lum), .55); c.lineWidth = 4; const p = cm.P(hx, 0, hD), s = cm.s(hD) * 36, f = o.facing || 1; for (const dy of [.0, .5]) { c.beginPath(); c.moveTo(p[0] - f * s * 6, p[1] + 3 + dy * s * .3); c.lineTo(f > 0 ? -20 : 1940, p[1] + 3 + dy * s * .3); c.stroke(); } }
  placeActors(st, cm, o, sk); st.flush();
  flakes(t, o);
  return { cm, stand: standOf(cm), horizon: 470, sk };
}

// ============================================================ ГОРОД С ХОЛМА: огни гаснут улица за улицей
export function townFromHill(t, o = {}) {
  const c = S.c, bo = clamp01(o.blackout ?? 0), sk = skyDark(t, o.sky || 'black', { ...o, horizon: 430 }), cm = mkCam({ h: 430, vx: 960, Hc: 2.6 }), st = stage();
  hills(cm, sk, 430, 40, 8, mixC('#0a0f19', sk.hz, .3), { cap: .15 });
  // долина: тёмный снег, уходит вниз к зрителю
  const fl = c.createLinearGradient(0, 430, 0, 1080); fl.addColorStop(0, mixC('#0e1424', sk.hz, .3)); fl.addColorStop(.35, snowC(sk.lum * .8)); fl.addColorStop(1, mixC(snowC(sk.lum), '#02040a', .55)); c.fillStyle = fl; c.fillRect(0, 430, 1920, 650);
  // Pike Hill и вышка вдали
  const ph = x => 430 - 120 * Math.exp(-Math.pow((x - 1260) / 230, 2)); c.fillStyle = mixC('#0b101a', sk.hz, .3); c.beginPath(); c.moveTo(900, 440); for (let x = 900; x <= 1700; x += 15) c.lineTo(x, ph(x)); c.lineTo(1700, 440); c.closePath(); c.fill();
  { const bx = 1260, by = ph(1260) + 2; lattice(bx, by, 150, 26, 7, '#1a2232', 3, { n: 9 }); if (o.sos) { const on = sosOn(o.sosT ?? t); glow(bx, by - 152, 46, '#fff0c0', on * .8); glow(bx, by - 152, 12, '#ffffff', on); } else glow(bx, by - 152, 12, '#ff3020', .35 + .3 * Math.sin(t * 3)); }
  // улицы: ряды домов по глубине (дальний ряд мелкий, ближний крупный); каждая улица гаснет при своём пороге; больница гаснет последней
  const rows = 8, hospRow = 3;
  for (let r = 0; r < rows; r++) { const u = r / (rows - 1), y = 452 + 400 * Math.pow(u, 1.45), sc = .42 + 1.5 * u, thr = ((r * 3) % rows + .5) / (rows + 1) * .85 + .02;
    c.fillStyle = rgba(snowSh(sk.lum), .22); c.fillRect(0, y - 1, 1920, Math.max(2, sc * 3));
    let x = -30 + rnd(r, 5) * 40, j = 0;
    while (x < 1960) { const w = (46 + rnd(j, r + 3) * 60) * sc, h = (30 + rnd(j, r + 5) * 36) * sc, cx = x + w / 2;
      const jit = rnd(j, r + 7) * .13, on = clamp01((thr + jit - bo) * 9 + .03), fk = flick(t, j + r * 9, .2);
      const hosp = r === hospRow && Math.abs(cx - 800) < w * .8 + 40;
      if (!hosp) { c.fillStyle = '#080b12'; c.fillRect(x, y - h, w, h); c.fillStyle = snowC(sk.lum + .08, 1.15); c.fillRect(x - 1, y - h - 5 * sc, w + 2, 7 * sc); c.fillStyle = rgba(snowC(sk.lum + .1, 1.2), .35); c.fillRect(x + w - 3 * sc, y - h, 3 * sc, h);
        if (on > .02) { c.fillStyle = rgba(rnd(j, r) > .5 ? '#ffd890' : '#ffb868', .9 * on * fk); const ws = Math.max(2, 8 * sc); c.fillRect(x + w * .2, y - h * .7, ws, ws * 1.1); if (w > 70 * sc) c.fillRect(x + w * .6, y - h * .7, ws, ws * 1.1); c.fillRect(x + w * .2, y - h * .35, ws, ws * 1.1); }
        if (j % 3 === 0) { const lk = clamp01((thr + rnd(j, r + 9) * .1 - bo) * 9 + .03); if (lk > .02) { glow(x - 8 * sc, y - 3 * sc, 36 * sc, '#ffe0a0', .55 * lk * fk); pool(x - 8 * sc, y + 2, 70 * sc, 9 * sc, '#ffd890', .22 * lk); } } }
      x += w + (6 + rnd(j, r + 11) * 40) * sc; j++; }
    if (r === hospRow) { const on = clamp01((.97 - bo) * 18 + .03), w = 190 * sc, h = 95 * sc, x = 800 - w / 2; c.fillStyle = '#0a0d14'; c.fillRect(x, y - h, w, h); c.fillStyle = snowC(sk.lum, 1.1); c.fillRect(x - 2, y - h - 4 * sc, w + 4, 5 * sc);
      for (let q = 0; q < 6; q++) for (let rr2 = 0; rr2 < 2; rr2++) { c.fillStyle = rgba('#d8f0ff', .92 * on * flick(t, q + rr2, .08)); c.fillRect(x + w * .08 + q * w * .15, y - h * (.8 - rr2 * .4), w * .08, h * .2); }
      c.fillStyle = rgba('#ff3a30', .95 * on); c.fillRect(800 - 3 * sc, y - h - 28 * sc, 6 * sc, 24 * sc); c.fillRect(800 - 12 * sc, y - h - 19 * sc, 24 * sc, 6 * sc); glow(800, y - h * .55, w * .9, '#cfe8ff', .45 * on); } }
  // передний план: сосны и склон
  treeRow(cm, st, t, sk, { D: 19, X0: -24, X1: -11, n: 4, h: [9, 12], seed: 5, fog: 0, depth: 4 }); treeRow(cm, st, t, sk, { D: 17, X0: 9, X1: 22, n: 4, h: [9, 12], seed: 9, fog: 0, depth: 4 });
  placeActors(st, cm, o, sk); st.flush();
  // тёмный склон-слой снизу
  c.fillStyle = mixC('#040710', snowC(sk.lum), .22); c.beginPath(); c.moveTo(0, 1080); c.lineTo(0, 930); c.quadraticCurveTo(480, 880, 960, 950); c.quadraticCurveTo(1440, 1010, 1920, 920); c.lineTo(1920, 1080); c.closePath(); c.fill();
  flakes(t, o);
  return { cm, stand: standOf(cm), horizon: 430, sk };
}

// ============================================================ ВЫШКА Pike Hill + SOS
// Азбука: · · · — — — · · · (точка .25 с, тире .75 с, пауза .25 с, затем 2 с тишины). sosOn(t) — 0..1 в реальный тайм-код (с краями ~.04 с).
export const SOS_CYCLE = 8;
export function sosOn(t) { const u = ((t % SOS_CYCLE) + SOS_CYCLE) % SOS_CYCLE; return (sosLight(u - .03) + sosLight(u) + sosLight(u + .03)) / 3; }
function lattice(x, y, h, wb, wt, col, lw, o = {}) {   // решётчатая мачта, ноги от основания к верху
  const c = S.c, n = o.n ?? 12; c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = lw; c.beginPath(); c.moveTo(x - wb / 2, y); c.lineTo(x - wt / 2, y - h); c.moveTo(x + wb / 2, y); c.lineTo(x + wt / 2, y - h); c.stroke();
  c.lineWidth = lw * .55; c.beginPath(); for (let i = 0; i < n; i++) { const k0 = i / n, k1 = (i + 1) / n, w0 = lerp(wb, wt, k0), w1 = lerp(wb, wt, k1), y0 = y - h * k0, y1 = y - h * k1;
    c.moveTo(x - w0 / 2, y0); c.lineTo(x + w1 / 2, y1); c.moveTo(x + w0 / 2, y0); c.lineTo(x - w1 / 2, y1); c.moveTo(x - w1 / 2, y1); c.lineTo(x + w1 / 2, y1); } c.stroke();
}
export function tower(t, o = {}) {
  const c = S.c, base = !!o.base, tt = o.sosT ?? t, on = o.on ?? sosOn(tt), sk = skyDark(t, o.sky || 'black', { ...o, horizon: base ? 700 : 560 });
  if (!base) { // вид издалека: холм, вышка, мигающая лампа; впереди долина и лес
    const cm = mkCam({ h: 560, vx: 960, Hc: 1.8 }), st = stage(), hx = o.hillX ?? 1180, hy = x => 560 - 230 * Math.exp(-Math.pow((x - hx) / 420, 2)) + 8 * fbm1(x * .01, 4);
    hills(cm, sk, 560, 40, 6, mixC('#090e18', sk.hz, .2), { cap: .15 });
    c.fillStyle = mixC('#0b111c', sk.hz, .2 + sk.lum * .3); c.beginPath(); c.moveTo(0, 620); for (let x = 0; x <= 1920; x += 16) c.lineTo(x, hy(x)); c.lineTo(1920, 620); c.closePath(); c.fill();
    // свет лампы красит верх холма и снег
    const bx = hx, by = hy(hx) + 4, H = o.h ?? 300; 
    c.save(); c.beginPath(); c.moveTo(0, 620); for (let x = 0; x <= 1920; x += 16) c.lineTo(x, hy(x)); c.lineTo(1920, 620); c.closePath(); c.clip(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(bx, by - H, 0, bx, by - H, 900); gg.addColorStop(0, `rgba(255,230,170,${.28 * on})`); gg.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = gg; c.fillRect(0, 0, 1920, 700); c.restore();
    c.strokeStyle = rgba(snowC(sk.lum, 1.2), .55 + .3 * on); c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= 1920; x += 16) x ? c.lineTo(x, hy(x)) : c.moveTo(x, hy(x)); c.stroke();
    // вышка
    lattice(bx, by, H, 56, 14, mixC('#0a0d14', '#8a98b0', on * .35), 4, { n: 14 }); c.fillStyle = '#0a0d14'; c.fillRect(bx - 8, by - H - 18, 16, 20); c.fillRect(bx - 2, by - H - 54, 4, 40);
    for (const hh of [.45, .75]) { c.fillStyle = '#0a0d14'; c.fillRect(bx - lerp(26, 8, hh) - 8, by - H * hh, 16 + lerp(26, 8, hh) * 2, 3); }
    c.fillStyle = mixC('#2a2420', '#fff4c8', on); ell(bx, by - H - 8, 7, 7); c.fill(); glow(bx, by - H - 8, 200 * (.5 + .5 * on), '#fff0b8', .95 * on); glow(bx, by - H - 8, 60, '#ffffff', on);
    if (on > .1) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = t * .0 + i * Math.PI / 2 + .35; c.strokeStyle = `rgba(255,240,190,${.5 * on})`; c.lineWidth = 2; c.beginPath(); c.moveTo(bx + Math.cos(a) * 18, by - H - 8 + Math.sin(a) * 18); c.lineTo(bx + Math.cos(a) * 80, by - H - 8 + Math.sin(a) * 80); c.stroke(); } c.restore(); }
    groundSnow(cm, sk, { seed: 9, Dn: 6, Df: 200, rows: 12, drift: .5 });
    c.fillStyle = mixC('#0a0f18', snowC(sk.lum), .3); c.fillRect(0, 618, 1920, 12);
    treeRow(cm, st, t, sk, { D: 55, X0: -30, X1: 40, n: 36, h: [8, 13], seed: 6, fog: .4, depth: 16 }); treeRow(cm, st, t, sk, { D: 24, X0: -14, X1: -6, n: 4, h: [9, 12], seed: 7, fog: 0, depth: 4 });
    // отблеск на снегу под деревьями
    pool(1000, 700, 700, 60, '#ffe6a8', .14 * on);
    placeActors(st, cm, o, sk); st.flush(); flakes(t, o); return { cm, stand: standOf(cm), horizon: 560, sk, on };
  }
  // вид у основания: ноги вышки уходят вверх за кадр, ящик, аккумулятор, таймер, кабель, свежие следы
  const cm = mkCam({ h: 520, vx: 960, Hc: 1.6 }), st = stage();
  vg(0, 700, [[0, '#010204'], [1, mixC('#06080e', sk.hz, .4)]]);
  c.fillStyle = mixC('#0a0f18', sk.hz, .25); c.fillRect(0, 640, 1920, 60);
  const gl = c.createLinearGradient(0, 640, 0, 1080); gl.addColorStop(0, snowC(sk.lum + .06, .9)); gl.addColorStop(1, mixC(snowC(sk.lum), '#02040a', .5)); c.fillStyle = gl; c.fillRect(0, 640, 1920, 440);
  groundSnow({ h: 640, y: D => 640 + 1.6 * 1000 / D, ppm: D => 1000 / D }, sk, { seed: 12, Dn: 3, Df: 40, rows: 8, drift: .7 });
  // красный отсвет лампы сверху: пульсирует по SOS
  const bx = 1010, by = 790, legW = 720; c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createRadialGradient(bx, 0, 0, bx, 0, 1200); lg.addColorStop(0, `rgba(255,236,180,${.22 * on})`); lg.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = lg; c.fillRect(0, 0, 1920, 1080); c.restore();
  // 4 «ноги» (две видны широко, две за ними) + раскосы, уходят вверх
  const legC = mixC('#0b0e15', '#6a7890', .25 * on);
  lattice(bx, by - 20, 900, legW, 250, legC, 22, { n: 7 });
  c.save(); c.globalAlpha = .7; lattice(bx, by - 62, 860, legW * .6, 200, mixC('#06080c', '#4a5668', .2 * on), 14, { n: 7 }); c.restore();
  // бетонное основание ног
  for (const sx of [-1, 1]) { const x = bx + sx * legW / 2; c.fillStyle = '#10141c'; c.fillRect(x - 38, by - 36, 76, 40); c.fillStyle = snowC(sk.lum, 1.15); c.beginPath(); c.moveTo(x - 46, by + 4); c.quadraticCurveTo(x, by - 52, x + 46, by + 4); c.closePath(); c.fill(); }
  // металлический ящик под вышкой, аккумулятор, таймер
  const bw = 330, bh = 220, bxl = bx - 250, byl = by - 10; contactShadow(bxl + bw / 2, byl + 8, bw * 1.2, 0, .5);
  c.fillStyle = '#2b323c'; c.strokeStyle = '#06080c'; c.lineWidth = 4; c.beginPath(); c.roundRect(bxl, byl - bh, bw, bh, 8); c.fill(); c.stroke();
  c.fillStyle = '#39424e'; c.fillRect(bxl + 14, byl - bh + 14, bw - 28, 8);
  c.fillStyle = '#0b0e14'; c.fillRect(bxl + 28, byl - bh + 46, bw - 56, bh - 78);   // открытая дверца-проём
  c.fillStyle = '#242a33'; c.beginPath(); c.moveTo(bxl + bw - 14, byl - bh + 26); c.lineTo(bxl + bw + 96, byl - bh + 10); c.lineTo(bxl + bw + 96, byl - 38); c.lineTo(bxl + bw - 14, byl - 14); c.closePath(); c.fill(); c.stroke();   // дверца открыта
  c.fillStyle = snowC(sk.lum, 1.15); c.beginPath(); c.moveTo(bxl - 8, byl - bh + 4); c.quadraticCurveTo(bxl + bw / 2, byl - bh - 40, bxl + bw + 8, byl - bh + 4); c.closePath(); c.fill();
  // аккумулятор (внутри)
  const ax = bxl + 44, ay = byl - 112; c.fillStyle = '#1a2a3a'; c.strokeStyle = '#05070a'; c.lineWidth = 3; c.beginPath(); c.roundRect(ax, ay, 150, 86, 5); c.fill(); c.stroke(); c.fillStyle = '#c8a020'; c.fillRect(ax + 14, ay - 10, 24, 12); c.fillRect(ax + 112, ay - 10, 24, 12); c.fillStyle = '#8a98aa'; c.font = '16px Anton'; c.textAlign = 'center'; c.fillText('12V 100Ah', ax + 75, ay + 50);
  // таймер: цифровой блок на дверце ящика
  const tx = bxl + 210, ty = byl - 180; c.fillStyle = '#10141a'; c.beginPath(); c.roundRect(tx, ty, 100, 58, 5); c.fill(); c.stroke(); c.fillStyle = '#041208'; c.fillRect(tx + 8, ty + 8, 84, 30);
  c.fillStyle = rgba('#7aff9a', .85); c.font = '28px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('21:12', tx + 50, ty + 24); c.fillStyle = rgba('#ff3a2a', .4 + .6 * on); ell(tx + 14, ty + 48, 4, 4); c.fill(); c.fillStyle = '#5a6270'; ell(tx + 56, ty + 47, 5, 5); c.fill(); ell(tx + 76, ty + 47, 5, 5); c.fill(); glow(tx + 50, ty + 24, 90, '#7aff9a', .22);
  // кабели: от аккумулятора вверх по ноге вышки
  c.strokeStyle = '#05070b'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax + 25, ay - 10); c.quadraticCurveTo(ax + 20, byl - bh - 80, bx - legW / 2 + 40, by - 380); c.lineTo(bx - legW / 2 + 12 + 90 * .15, -60); c.stroke();
  c.strokeStyle = '#a02020'; c.lineWidth = 3; c.beginPath(); c.moveTo(ax + 125, ay - 10); c.quadraticCurveTo(ax + 200, byl - bh - 60, bx - legW / 2 + 70, by - 330); c.stroke();
  // свежие следы: идут из глубины к ящику (вытянутые овалы по перспективе), слева-направо след в снегу
  for (let i = 0; i < 14; i++) { const d = 3.2 + i * .9, y = 640 + 1.6 * 1000 / d, k = 1000 / d, x = 700 + (i % 2 ? 1 : -1) * k * .13 - i * 26, a = .55 - i * .02; c.fillStyle = rgba(snowSh(sk.lum), clamp01(a) * .9); ell(x, y, k * .14, k * .05); c.fill(); c.fillStyle = rgba(snowC(sk.lum, 1.1), .35); ell(x, y - k * .02, k * .1, k * .02); c.fill(); }
  placeActors(st, cm, o, sk); st.flush();
  // блик лампы на кадре и снег
  glow(bx, 20, 700, '#fff0c0', .25 * on); flakes(t, o);
  return { cm, stand: standOf(cm), horizon: 640, sk, on };
}

// ============================================================ ГРЕБЕНЬ: колонна снегоуборочных грузовиков
function plowTruck(t, x, y, w, dir, o = {}) {   // side-on; (x,y) земля под серединой, w — длина px (≈8 м)
  const c = S.c, k = w / 8, f = dir, bob = Math.sin(t * 9 + (o.seed || 0)) * k * .015; c.save(); c.translate(x, y + bob); c.scale(f, 1);
  contactShadow(0, 3 - bob, w * 1.15, 0, .55);
  const ln = Math.max(1.2, k * .035), edge = () => { c.strokeStyle = INK; c.lineWidth = ln; c.stroke(); };
  // фары: свет вперёд (+x в локале) и на снег
  const lit = o.lit ?? 1;
  if (lit > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const hx = w * .55, hy = -k * 1.25, g = c.createLinearGradient(hx, hy, hx + k * 14, hy + k * 1.2); g.addColorStop(0, `rgba(255,244,210,${.55 * lit})`); g.addColorStop(1, 'rgba(255,244,210,0)'); c.fillStyle = g;
    c.beginPath(); c.moveTo(hx, hy - 2); c.lineTo(hx + k * 14, hy - k * 1.8); c.lineTo(hx + k * 14, hy + k * 1.6); c.lineTo(hx, hy + 3); c.closePath(); c.fill();
    const g2 = c.createRadialGradient(hx + k * 6, 0, 0, hx + k * 6, 0, k * 7); g2.addColorStop(0, `rgba(255,236,190,${.3 * lit})`); g2.addColorStop(1, 'rgba(255,236,190,0)'); c.save(); c.translate(hx + k * 6, 0); c.scale(1, .12); c.translate(-hx - k * 6, 0); c.fillStyle = g2; c.fillRect(hx - k * 2, -k * 8, k * 16, k * 16); c.restore(); c.restore(); }
  // колёса
  for (const wx of [-.28, .12, .38]) { c.fillStyle = '#07090c'; ell(w * wx, -k * .62, k * .62, k * .62); c.fill(); c.fillStyle = '#2a2f38'; ell(w * wx, -k * .62, k * .3, k * .3); c.fill(); c.strokeStyle = '#1a1e26'; c.lineWidth = 1; c.beginPath(); for (let a = 0; a < 5; a++) { const an = a * TAU / 5 + t * (o.spin ?? 6); c.moveTo(w * wx, -k * .62); c.lineTo(w * wx + Math.cos(an) * k * .26, -k * .62 + Math.sin(an) * k * .26); } c.stroke(); }
  // рама + кузов с пескоразбрасывателем
  c.fillStyle = '#20252e'; c.beginPath(); c.roundRect(-w * .5, -k * 1.5, w * 1.0, k * .6, k * .1); c.fill(); edge();
  c.fillStyle = '#d4801a'; c.beginPath(); c.moveTo(-w * .5, -k * 1.45); c.lineTo(-w * .5, -k * 2.55); c.lineTo(-w * .08, -k * 2.55); c.lineTo(-w * .02, -k * 1.45); c.closePath(); c.fill(); edge();
  c.fillStyle = rgba('#ffffff', .6); c.fillRect(-w * .46, -k * 2.1, w * .36, k * .1);
  c.fillStyle = snowC(.1, 1.2); c.beginPath(); c.moveTo(-w * .5, -k * 2.52); c.quadraticCurveTo(-w * .3, -k * 2.8, -w * .08, -k * 2.52); c.closePath(); c.fill();
  // кабина
  c.fillStyle = '#e09020'; c.beginPath(); c.moveTo(w * .02, -k * 1.5); c.lineTo(w * .02, -k * 3.0); c.quadraticCurveTo(w * .03, -k * 3.35, w * .1, -k * 3.35); c.lineTo(w * .3, -k * 3.3); c.lineTo(w * .36, -k * 2.4); c.lineTo(w * .5, -k * 2.3); c.lineTo(w * .5, -k * 1.5); c.closePath(); c.fill(); edge();
  c.fillStyle = '#18222c'; c.beginPath(); c.moveTo(w * .08, -k * 2.4); c.lineTo(w * .09, -k * 3.15); c.lineTo(w * .28, -k * 3.1); c.lineTo(w * .33, -k * 2.45); c.closePath(); c.fill(); edge();
  c.fillStyle = rgba('#ffe8b0', lit * .15); c.fill();
  c.fillStyle = snowC(.1, 1.2); c.beginPath(); c.moveTo(w * .04, -k * 3.0); c.quadraticCurveTo(w * .12, -k * 3.5, w * .3, -k * 3.32); c.lineTo(w * .3, -k * 3.26); c.lineTo(w * .04, -k * 3.0); c.closePath(); c.fill();
  // плуг-отвал впереди: наклонная плита с косой полосой
  c.fillStyle = '#c8a020'; c.beginPath(); c.moveTo(w * .46, -k * .35); c.lineTo(w * .74, -k * .15); c.lineTo(w * .7, -k * 1.9); c.lineTo(w * .5, -k * 1.9); c.closePath(); c.fill(); edge();
  c.fillStyle = '#16181c'; c.beginPath(); c.moveTo(w * .5, -k * 1.75); c.lineTo(w * .7, -k * 1.7); c.lineTo(w * .71, -k * 1.4); c.lineTo(w * .5, -k * 1.45); c.closePath(); c.fill();
  c.strokeStyle = '#8a98a8'; c.lineWidth = ln * 2; c.beginPath(); c.moveTo(w * .74, -k * .16); c.lineTo(w * .74, -k * .16); c.moveTo(w * .46, -k * .3); c.lineTo(w * .72, -k * .12); c.stroke();
  // фары, габариты, мигалки
  if (lit > 0) { glow(w * .5, -k * 1.25, k * 2.4, '#fff0c8', .85 * lit); c.fillStyle = rgba('#fffbe8', lit); ell(w * .5, -k * 1.25, k * .18, k * .14); c.fill(); }
  c.fillStyle = '#7a1414'; ell(-w * .5, -k * 1.2, k * .12, k * .12); c.fill(); glow(-w * .5, -k * 1.2, k * 1.2, '#ff2a1a', .5 * lit);
  const bl = Math.sin(t * 11 + (o.seed || 0) * 2) > 0 ? 1 : .15; c.fillStyle = '#6a3a08'; c.fillRect(w * .13, -k * 3.5, k * .5, k * .16); glow(w * .13 + k * .25, -k * 3.55, k * 2.8, '#ffa010', .75 * bl * lit); c.fillStyle = rgba('#ffc040', bl); ell(w * .13 + k * .25, -k * 3.5, k * .24, k * .16); c.fill();
  // снежная струя от отвала
  c.fillStyle = rgba('#dfe9f6', .5); for (let i = 0; i < 10; i++) { const ph = ((t * 1.6 + rnd(i, o.seed || 1)) % 1), sx = w * .72 + ph * k * 2.6, sy = -k * .6 - ph * k * (.8 + rnd(i, 4) * 1.6); ell(sx, sy, k * .12 * (1 - ph * .5), k * .1); c.fill(); }
  c.restore();
}
function truckRear(t, x, y, k, o = {}) {   // вид сзади (уходит в долину): k — px/м
  const c = S.c, w = 2.5 * k, h = 3.2 * k; c.save(); c.translate(x, y); contactShadow(0, 2, w * 1.4, 0, .5);
  c.fillStyle = '#c8760f'; c.beginPath(); c.roundRect(-w / 2, -h, w, h * .78, k * .1); c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1, k * .04); c.stroke();
  c.fillStyle = '#15191f'; c.fillRect(-w * .46, -h * .22, w * .92, h * .2); c.fillStyle = '#e09020'; c.fillRect(-w * .3, -h * 1.12, w * .6, h * .16);
  c.fillStyle = snowC(.1, 1.2); c.beginPath(); c.moveTo(-w * .5, -h); c.quadraticCurveTo(0, -h * 1.12, w * .5, -h); c.closePath(); c.fill();
  for (const sx of [-1, 1]) { c.fillStyle = '#ff2a18'; ell(sx * w * .38, -h * .5, k * .13, k * .13); c.fill(); glow(sx * w * .38, -h * .5, k * 1.4, '#ff2a18', .8); c.fillStyle = '#05070a'; c.fillRect(sx * w * .4 - k * .2, -h * .12, k * .4, h * .12); }
  const bl = Math.sin(t * 11 + (o.seed || 0) * 2) > 0 ? 1 : .15; glow(0, -h * 1.17, k * 2.2, '#ffa010', .8 * bl); c.fillStyle = rgba('#ffc040', bl); ell(0, -h * 1.15, k * .22, k * .14); c.fill();
  c.restore();
}
export function ridge(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 470, vx: 960, Hc: 1.7 }), st = stage(), sk = skyDark(t, o.sky || 'black', { ...o, horizon: 470 }), n = o.n ?? 4, pr = o.progress ?? .3, turn = clamp01(o.turn ?? .3);
  hills(cm, sk, 478, 16, 9, mixC('#0a0f19', sk.hz, .3), { cap: .2, freq: .006 });
  groundSnow(cm, sk, { seed: 3, Dn: 5, Df: 80, rows: 10, drift: .5 });
  // долина внизу за гребнем: дальний тёмный снег, огни города, розовое пятно питомника
  vg(470, 538, [[0, mixC('#0a0f19', sk.hz, .3)], [1, mixC('#141c30', snowC(sk.lum), .5)]]);
  for (let i = 0; i < 40; i++) { const x = 100 + rnd(i, 3) * 1700, y = 476 + rnd(i, 4) * 36, on = o.townLights ?? .35; c.fillStyle = rgba('#ffcf90', .5 * on * flick(t, i)); c.fillRect(x, y, 2, 2); }
  glow(o.nurseryX ?? 260, 520, 90, '#ff7cc0', (o.nurseryGlow ?? .7)); glow(o.nurseryX ?? 260, 520, 30, '#ffe0f0', (o.nurseryGlow ?? .7) * .8);
  // дорога по гребню (боковой вид) + съезд в долину влево-вниз-вдаль
  const yR = cm.y(24), rw = cm.ppm(24) * 3.4;
  c.fillStyle = mixC('#10151f', snowC(sk.lum), .25); c.beginPath(); c.moveTo(0, yR - rw * .5); c.lineTo(640, yR - rw * .5); c.quadraticCurveTo(520, yR - rw * .6, 330, cm.y(80) - 6); c.lineTo(230, cm.y(80) - 6); c.quadraticCurveTo(330, yR + rw * .3, 560, yR + rw * .55); c.lineTo(0, yR + rw * .55); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(560, yR - rw * .5); c.lineTo(1920, yR - rw * .5); c.lineTo(1920, yR + rw * .55); c.lineTo(560, yR + rw * .55); c.closePath(); c.fill();
  c.strokeStyle = rgba(snowSh(sk.lum), .6); c.lineWidth = 5; c.beginPath(); c.moveTo(0, yR + rw * .6); c.lineTo(1920, yR + rw * .6); c.stroke();
  c.fillStyle = rgba(snowC(sk.lum, 1.1), .5); c.fillRect(0, yR - rw * .5 - 6, 1920, 8);
  c.strokeStyle = rgba('#e0c050', .25); c.lineWidth = 4; c.setLineDash([36, 28]); c.beginPath(); c.moveTo(0, yR); c.lineTo(1900, yR); c.stroke(); c.setLineDash([]);
  // колонна: путь = прямая (x от 2300 до 600 по D=24) затем съезд (x 600 -> 280, D 24 -> 100)
  const spacing = .19, L1 = 1 - turn;
  for (let i = 0; i < n; i++) { const u = clamp01(pr * (1 + n * spacing) - i * spacing); if (u <= 0 && pr < .001) continue; const uu = pr * (1 + n * spacing) - i * spacing; if (uu < 0) continue;
    if (uu <= L1) { const x = lerp(2400, 600, uu / L1); st.add(24 - i * .01, () => plowTruck(t, x, yR + rw * .18, cm.ppm(24) * 8, -1, { seed: i, lit: 1, spin: 5 + i }), { kind: 'truck', big: 1 }); }
    else { const k2 = clamp01((uu - L1) / turn), D = lerp(24, 100, eIO(k2)), x = lerp(600, 280, eIO(k2)), y = cm.y(D); st.add(D, () => truckRear(t, x, y, cm.ppm(D), { seed: i }), { kind: 'truck', big: 1 }); } }
  // сосны на переднем плане и гребень
  treeRow(cm, st, t, sk, { D: 14, X0: -19, X1: -11, n: 4, h: [9, 12], seed: 2, fog: 0, depth: 3 }); treeRow(cm, st, t, sk, { D: 12, X0: 11, X1: 18, n: 4, h: [9, 12], seed: 5, fog: 0, depth: 3 });
  for (let i = 0; i < 18; i++) { const X = -26 + i * 3.1, D = 15; st.add(D, () => { const p = cm.P(X, 0, D), k = cm.ppm(D); c.strokeStyle = '#0a0d12'; c.lineWidth = Math.max(2, k * .06); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0], p[1] - 1.6 * k); c.stroke(); c.fillStyle = '#d4601a'; c.fillRect(p[0] - k * .05, p[1] - 1.6 * k, k * .1, k * .35); }, { kind: 'pole', small: 1 }); }
  placeActors(st, cm, o, sk); st.flush();
  // бликующий снег под колонной
  flakes(t, o);
  return { cm, stand: standOf(cm), horizon: 470, sk };
}

// ============================================================ ФЕРМА ХАНСЕНОВ: дверь с красным фонарём
export function farmDoor(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 500, vx: 960, Hc: 1.6 }), st = stage(), sk = skyDark(t, o.sky || 'black', { ...o, horizon: 500 }), D = 4.2, k = cm.ppm(D), gy = cm.y(D), dx = o.doorX ?? 1020, dw = 1.15 * k, dh = 2.2 * k, op = clamp01(o.open ?? 1), red = clamp01(o.red ?? .5);
  vg(0, 520, [[0, '#010204'], [1, mixC('#07090f', sk.hz, .3)]]);
  hills(cm, sk, 500, 40, 3, mixC('#0a0f18', sk.hz, .3), { cap: .2 });
  groundSnow(cm, sk, { seed: 14, Dn: 2, Df: 80, rows: 12, drift: .5 });
  // стена: горизонтальная обшивка, тёмное дерево
  const wl = -20, wr = 1940, wt = gy - 3.1 * k, wb = gy; c.fillStyle = mixC('#4a3426', '#05070c', .6 - sk.lum * .3); c.fillRect(wl, wt, wr - wl, wb - wt);
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2; for (let y = wt + k * .22; y < wb; y += k * .22) { c.beginPath(); c.moveTo(wl, y); c.lineTo(wr, y); c.stroke(); }
  c.strokeStyle = 'rgba(255,230,200,.04)'; for (let y = wt + k * .22; y < wb; y += k * .22) { c.beginPath(); c.moveTo(wl, y + 2); c.lineTo(wr, y + 2); c.stroke(); }
  // крыша-свес со снегом
  c.fillStyle = '#0c0f16'; c.fillRect(wl, wt - k * .3, wr - wl, k * .32); c.fillStyle = snowC(sk.lum, 1.15); c.beginPath(); c.moveTo(wl, wt - k * .28); for (let x = wl; x <= wr; x += 30) c.lineTo(x, wt - k * (.3 + .18 * Math.abs(fbm1(x * .006, 2)))); c.lineTo(wr, wt - k * .1); c.lineTo(wl, wt - k * .1); c.closePath(); c.fill();
  c.fillStyle = snowC(sk.lum, 1.1); for (let x = wl + 20; x < wr; x += 110) { const h2 = k * (.15 + .25 * rnd(x, 9)); c.beginPath(); c.moveTo(x - 4, wt + 2); c.lineTo(x + 3, wt + h2); c.lineTo(x + 10, wt + 2); c.closePath(); c.fill(); }   // сосульки
  // окна слева и справа: тёмные, в инее
  for (const wx of [dx - 3.6 * k, dx + 3.1 * k]) { const x = wx, y = gy - 2.35 * k; c.fillStyle = '#080b10'; c.fillRect(x, y, 1.1 * k, 1.15 * k); c.strokeStyle = '#2a2018'; c.lineWidth = k * .07; c.strokeRect(x, y, 1.1 * k, 1.15 * k); c.beginPath(); c.moveTo(x + .55 * k, y); c.lineTo(x + .55 * k, y + 1.15 * k); c.moveTo(x, y + .575 * k); c.lineTo(x + 1.1 * k, y + .575 * k); c.stroke(); c.fillStyle = 'rgba(200,225,245,.16)'; c.fillRect(x + .05 * k, y + .05 * k, .35 * k, .2 * k); }
  // проём двери: внутри тёмная пустая комната, пол в перспективе, следы волочения
  c.save(); c.beginPath(); c.rect(dx, gy - dh, dw, dh); c.clip();
  c.fillStyle = '#04060a'; c.fillRect(dx, gy - dh, dw, dh); const vpx = dx + dw * .52, vpy = gy - dh * .52, bw = dw * .62, bh = dh * .5;
  c.fillStyle = '#0a0d13'; c.fillRect(vpx - bw / 2, vpy - bh / 2, bw, bh);
  c.fillStyle = '#0c0f16'; c.beginPath(); c.moveTo(dx, gy); c.lineTo(dx + dw, gy); c.lineTo(vpx + bw / 2, vpy + bh / 2); c.lineTo(vpx - bw / 2, vpy + bh / 2); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(40,50,64,.5)'; c.lineWidth = 1.5; for (let i = 0; i <= 6; i++) { const u = i / 6; c.beginPath(); c.moveTo(dx + dw * u, gy); c.lineTo(vpx - bw / 2 + bw * u, vpy + bh / 2); c.stroke(); } for (let i = 1; i < 6; i++) { const y = lerp(gy, vpy + bh / 2, Math.pow(i / 6, .8)); c.beginPath(); c.moveTo(dx, y); c.lineTo(dx + dw, y); c.stroke(); }
  // следы волочения: две полосы от дальней стены к порогу
  c.strokeStyle = 'rgba(2,3,5,.8)'; c.lineWidth = k * .06; for (const off of [-.07, .07]) { c.beginPath(); c.moveTo(vpx + off * bw * .6, vpy + bh / 2); c.bezierCurveTo(vpx + off * bw + dw * .12, lerp(vpy + bh / 2, gy, .35), dx + dw * (.44 + off), lerp(vpy + bh / 2, gy, .7), dx + dw * (.4 + off * 1.8), gy + 4); c.stroke(); }
  c.fillStyle = '#10141c'; c.beginPath(); c.moveTo(vpx - bw * .42, vpy + bh * .5); c.lineTo(vpx - bw * .3, vpy + bh * .05); c.lineTo(vpx - bw * .18, vpy + bh * .5); c.closePath(); c.fill();   // опрокинутый стул
  c.fillStyle = '#10141c'; c.fillRect(vpx - bw * .46, vpy + bh * .1, bw * .35, 2); c.fillStyle = '#12161e'; ell(vpx + bw * .25, vpy + bh * .42, bw * .18, bh * .06); c.fill();
  c.fillStyle = rgba('#1c2c44', .25 * (1 - red)); c.fillRect(dx, gy - dh, dw, dh);
  if (red > 0) { const gr = c.createRadialGradient(dx - 100, gy - dh * .5, 0, dx - 100, gy - dh * .5, dh * 1.1); gr.addColorStop(0, rgba('#ff3020', .35 * red)); gr.addColorStop(1, 'rgba(255,48,32,0)'); c.fillStyle = gr; c.fillRect(dx, gy - dh, dw, dh); }
  c.restore();
  c.strokeStyle = '#1a120c'; c.lineWidth = k * .1; c.strokeRect(dx, gy - dh, dw, dh);
  c.fillStyle = '#2a1e14'; c.fillRect(dx - k * .12, gy - dh - k * .16, dw + k * .24, k * .18);
  // створка двери: распахнута внутрь (угол op), видна наружная сторона со скошенной перспективой + красный фонарь
  { const ang = lerp(0, 1.15, op), wproj = dw * Math.cos(ang), far = lerp(1, .8, Math.sin(ang)), x0 = dx, x1 = dx + wproj, h0 = dh, h1 = dh * far;
    const yb1 = 500 + (gy - 500) * far, yt1 = 500 + (gy - dh - 500) * far; c.fillStyle = mixC('#6a5038', '#05070c', .55 - sk.lum * .3); c.beginPath(); c.moveTo(x0, gy); c.lineTo(x1, yb1); c.lineTo(x1, yt1); c.lineTo(x0, gy - h0); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { const u = i / 5; c.beginPath(); c.moveTo(lerp(x0, x1, u), lerp(gy, yb1, u)); c.lineTo(lerp(x0, x1, u), lerp(gy - h0, yt1, u)); c.stroke(); }
    // красный нарисованный фонарь (мазки краски): трансформ по ширине створки
    c.save(); c.translate(x0, gy - dh * .52); c.transform(wproj / dw, 0, 0, 1, 0, 0); const lx = dw * .5, ly = 0, ls = k * .5;
    c.strokeStyle = '#d02418'; c.lineWidth = ls * .09; c.lineCap = 'round'; c.beginPath(); c.arc(lx, ly - ls * .7, ls * .22, Math.PI, 0); c.stroke();
    c.fillStyle = '#c42216'; c.beginPath(); c.moveTo(lx - ls * .3, ly - ls * .6); c.lineTo(lx + ls * .3, ly - ls * .6); c.lineTo(lx + ls * .36, ly + ls * .45); c.lineTo(lx - ls * .36, ly + ls * .45); c.closePath(); c.fill();
    c.fillStyle = '#e8501e'; c.fillRect(lx - ls * .14, ly - ls * .35, ls * .28, ls * .62); c.strokeStyle = '#8a1208'; c.lineWidth = ls * .06; for (const xx of [-.18, 0, .18]) { c.beginPath(); c.moveTo(lx + xx * ls, ly - ls * .6); c.lineTo(lx + xx * ls * 1.2, ly + ls * .45); c.stroke(); } c.fillRect(lx - ls * .4, ly + ls * .45, ls * .8, ls * .07);
    c.fillStyle = 'rgba(208,36,24,.55)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(lx - ls * .3 + i * ls * .12, ly + ls * .5); c.lineTo(lx - ls * .3 + i * ls * .12 + 3, ly + ls * .5 + ls * (.12 + rnd(i, 3) * .22)); c.lineTo(lx - ls * .24 + i * ls * .12, ly + ls * .5); c.fill(); }   // подтёки краски
    c.restore(); if (red > 0) glow(x0 + wproj * .5, gy - dh * .52, k * 1.2, '#ff3a28', .3 * red); }
  // сугроб, нанесённый на порог и внутрь; ступени
  c.fillStyle = snowC(sk.lum, 1.12); c.beginPath(); c.moveTo(dx - k * .6, gy + 4); c.quadraticCurveTo(dx + dw * .2, gy - k * .5, dx + dw * .5, gy - k * .1); c.quadraticCurveTo(dx + dw * .9, gy - k * .45, dx + dw + k * .8, gy + 4); c.closePath(); c.fill();
  c.fillStyle = '#1a140e'; c.fillRect(dx - k * .3, gy - 2, dw + k * .6, k * .14);
  // следы волочения на снегу: две борозды от порога к камере
  c.strokeStyle = rgba(snowSh(sk.lum), .8); c.lineWidth = k * .09; c.lineCap = 'round'; for (const off of [-.07, .07]) { c.beginPath(); c.moveTo(dx + dw * (.42 + off * 1.8), gy + 6); c.bezierCurveTo(dx + dw * .2, gy + 100, dx - k * .4, gy + 200, dx - k * 1.6 + off * 200, 1090); c.stroke(); }
  c.strokeStyle = rgba('#ffffff', .1); c.lineWidth = k * .03; for (const off of [-.07, .07]) { c.beginPath(); c.moveTo(dx + dw * (.42 + off * 1.8) + 3, gy + 6); c.bezierCurveTo(dx + dw * .2, gy + 100, dx - k * .4, gy + 200, dx - k * 1.6 + off * 200 + 3, 1090); c.stroke(); }
  // красный свет налобного (слева) на стене
  if (red > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, gy - dh * .6, 0, 0, gy - dh * .6, 1500); g.addColorStop(0, `rgba(255,40,24,${.3 * red})`); g.addColorStop(1, 'rgba(255,40,24,0)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); c.restore(); }
  placeActors(st, cm, o, sk); st.flush(); flakes(t, o);
  return { cm, stand: standOf(cm), horizon: 500, sk };
}

// ============================================================ МОСТ НА ЗАКАТЕ (день 1, снега ещё нет)
function carRear(x, y, s, col, o = {}) {   // вид сзади; s — масштаб (K px/м)
  const c = S.c, t = S.t, k = K * s, w = 1.8 * k, h = 1.45 * k; c.save(); c.translate(x, y); contactShadow(0, 2, w * 1.3, 0, .45);
  c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = Math.max(1, k * .03); c.beginPath(); c.roundRect(-w / 2, -h * .62, w, h * .5, k * .1); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-w * .4, -h * .6); c.lineTo(-w * .3, -h); c.lineTo(w * .3, -h); c.lineTo(w * .4, -h * .6); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = mixC('#1a2430', '#a04a38', .35); c.beginPath(); c.moveTo(-w * .33, -h * .62); c.lineTo(-w * .26, -h * .94); c.lineTo(w * .26, -h * .94); c.lineTo(w * .33, -h * .62); c.closePath(); c.fill();
  const hz = o.hazard ? (Math.sin(t * 7 + (o.i || 0)) > 0 ? 1 : .2) : 0;
  for (const sx of [-1, 1]) { c.fillStyle = mixC('#6a1414', '#ff3a22', o.brake ?? .5); c.fillRect(sx * w * .4 - k * .13, -h * .55, k * .26, k * .12); if (hz) { c.fillStyle = rgba('#ffa020', hz); c.fillRect(sx * w * .4 - k * .13, -h * .55 + k * .13, k * .26, k * .08); glow(sx * w * .4, -h * .5, k * .5, '#ffa020', .5 * hz); } glow(sx * w * .4, -h * .5, k * .5, '#ff3a22', .35 * (o.brake ?? .5)); c.fillStyle = '#060709'; c.fillRect(sx * w * .38 - k * .13, -h * .12, k * .26, h * .12); }
  c.fillStyle = '#d8d8d0'; c.fillRect(-k * .22, -h * .36, k * .44, k * .14);
  c.restore();
}
export function bridge(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 500, vx: 960, Hc: 1.7 }), st = stage(), sx = o.sunX ?? 560, sk = skyDark(t, o.sky || 'sunset', { ...o, horizon: 500, sunX: sx }), g = cm.g, lum = Math.max(sk.lum, .3);
  // дальний берег и вода
  hills(cm, sk, 500, 34, 2, mixC('#1a0c10', sk.hz, .15), { freq: .005 });
  for (let i = 0; i < 34; i++) { const x = rnd(i, 1) * 1920, h = 14 + rnd(i, 2) * 26; pine(t, x, 504, h, { c1: mixC('#0e0a0c', sk.hz, .1), c2: '#080506', snow: 0 }); }
  vg(498, 1080, [[0, mixC(sk.hz, '#2a1018', .15)], [.4, mixC(sk.hz, '#15101c', .6)], [1, '#0a0810']]);
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const y = 504 + Math.pow(i / 60, 1.8) * 300, hw = 20 + i * 4.5 * (.5 + rnd(i, 2)), x = sx + noise1(t * .5 + i * .7, i) * 30 * (1 + i * .05); c.fillStyle = rgba('#ff8a40', .18 * (1 - i / 80) * (.5 + .5 * Math.sin(t * 1.8 + i))); c.fillRect(x - hw, y, hw * 2, 2 + i * .08); } c.restore();
  // дальние ограждение моста/фермы
  const Dn = 2.9, Dfar = 400, deckC = mixC('#2a2a30', '#6a3a30', .18);
  const Q = (X0, X1, D0, D1, Y = 0) => [cm.P(X0, Y, D0), cm.P(X1, Y, D0), cm.P(X1, Y, D1), cm.P(X0, Y, D1)];
  c.fillStyle = deckC; poly(Q(-5.2, 5.2, Dn, Dfar)); c.fill();
  c.fillStyle = mixC('#4a4a50', '#9a5a40', .2); poly(Q(-5.6, -5.2, Dn, Dfar)); c.fill(); poly(Q(5.2, 5.6, Dn, Dfar)); c.fill();
  c.strokeStyle = rgba('#e0c050', .6); c.lineWidth = 3; for (let D = 4; D < 200; D += 6) { const a = cm.P(-.06, 0, D), b = cm.P(-.06, 0, D + 3), a2 = cm.P(.06, 0, D), b2 = cm.P(.06, 0, D + 3); poly([a, a2, b2, b]); c.fillStyle = rgba('#e0c050', .55); c.fill(); }
  c.fillStyle = rgba('#e8e0d0', .4); for (const X of [-4.8, 4.8]) { const a = cm.P(X, 0, Dn), b = cm.P(X, 0, 200); c.fillRect(Math.min(a[0], b[0]) - 1, 0, 0, 0); }
  // фермы: стойки и верхний пояс по бокам
  for (const sd of [-1, 1]) { const X = sd * 5.6; c.strokeStyle = mixC('#2a1a1c', sk.hz, .1); c.lineCap = 'round';
    for (const [Y, w] of [[1.1, .09], [.55, .05]]) { const a = cm.P(X, Y, Dn), b = cm.P(X, Y, Dfar); c.lineWidth = Math.max(1, w * cm.ppm(8)); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
    for (let D = 4; D < 180; D += 2.5) { const a = cm.P(X, 0, D), b = cm.P(X, 1.1, D); c.lineWidth = Math.max(1, .05 * cm.ppm(D)); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
    c.strokeStyle = mixC('#3a2a2c', sk.hz, .12); for (let D = 6; D < 150; D += 7) { const a = cm.P(X, 0, D), b = cm.P(X, 5.2, D), n2 = cm.P(X, 5.2, D + 7); c.lineWidth = Math.max(1, .14 * cm.ppm(D)); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...n2); c.stroke(); c.lineWidth = Math.max(1, .08 * cm.ppm(D)); const m = cm.P(X, 0, D + 7); c.beginPath(); c.moveTo(...b); c.lineTo(...m); c.stroke(); } }
  // уличные фонари на перилах (включены, ещё без нужды)
  for (const D of [9, 34, 66]) st.add(D, () => { const p = cm.P(5.4, 0, D), k = cm.ppm(D); streetLamp(p[0], p[1], 4.5 * k, .35, { seed: D }); }, { kind: 'lamp', small: 1 });
  // машины, остановленные на мосту: вид сзади, аварийки мигают
  const cars = [[-2.6, 8.5, '#2a4a7a'], [2.6, 12, '#c8c0b0'], [-2.6, 17, '#7a2a2a'], [2.6, 22, '#3a5a3a'], [-2.6, 27, '#d8d0b0'], [2.6, 34, '#444a54'], [-2.6, 40, '#8a4a2a'], [2.6, 48, '#2a2a30'], [-2.6, 56, '#b8b8c0'], [2.6, 66, '#6a2a4a']];
  cars.forEach(([X, D, col], i) => st.add(D, () => { const p = cm.P(X, 0, D); carRear(p[0], p[1], cm.s(D), col, { hazard: i % 3 !== 1, i, brake: .4 }); }, { kind: 'car', big: 1 }));
  // люди смотрят на закат (спиной к камере) и фотографируют, часть боком
  const n = o.people ?? 14, pts = scatter(g, n, { band: [cm.y(34), cm.y(6)], xRange: [300, 1650], vx: 960, w: 80, seed: 6, minGap: .9 });
  for (const p of pts) { const i = p.i, R = 36 * p.s; if (R < 1.5) continue; const O = look(i + 3, 7, i % 2 ? 'f' : 'm'); const back = rnd(i, 3) < .65, ph = rnd(i, 5) < .75;
    st.add(p.z, () => personDraw(t, p.x, p.y, R, O, { i, back, phone: ph, facing: p.x > sx ? -1 : 1, look: [-R * .1, 0] }), { kind: 'person', x: p.x, y: p.y, s: p.s }); }
  placeActors(st, cm, o, sk); st.flush();
  // закатный тон поверх
  { const m = skyMixOf('', o), sw = (o.sky || 'sunset') === 'sunset' ? 1 - m.k : (m.to === 'sunset' ? m.k : 0); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = sw; vg(0, 1080, [[0, 'rgba(255,200,170,1)'], [1, 'rgba(255,170,140,1)']]); c.restore(); }
  c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(sx, 500, 0, sx, 500, 1100); gg.addColorStop(0, `rgba(255,110,50,${.22 * (1 - (skyMixOf('', o).k || 0))})`); gg.addColorStop(1, 'rgba(255,110,50,0)'); c.fillStyle = gg; c.fillRect(0, 0, 1920, 1080); c.restore();
  return { cm, stand: standOf(cm), horizon: 500, sk };
}

// ============================================================ ШАХТА (20 км): людям тепло и светло
export function mine(t, o = {}) {
  const c = S.c, sr = clamp01(o.sunrise ?? 0), cm = mkCam({ h: 520, vx: 960, Hc: 1.7 }), st = stage(), sx = o.sunX ?? 300;
  const sk = skyDark(t, 'black', { ...o, horizon: 520, sunX: sx, skyMix: { to: 'sunrise', k: sr } });
  // скальный склон с порталом
  const rk = x => 360 - 210 * Math.exp(-Math.pow((x - 420) / 520, 2)) + 22 * fbm1(x * .004, 3);
  c.fillStyle = mixC('#10131c', '#3a2e34', sr * .5); c.beginPath(); c.moveTo(-20, 540); for (let x = -20; x <= 1940; x += 16) c.lineTo(x, rk(x)); c.lineTo(1940, 540); c.closePath(); c.fill();
  c.strokeStyle = rgba(snowC(sk.lum, 1.2), .6); c.lineWidth = 3; c.beginPath(); for (let x = -20; x <= 1940; x += 16) x < -19 ? c.moveTo(x, rk(x)) : c.lineTo(x, rk(x)); c.stroke();
  c.fillStyle = rgba(snowC(sk.lum, 1.15), .22); for (let i = 0; i < 24; i++) { const x = rnd(i, 3) * 1900, y = rk(x) + 14 + rnd(i, 4) * 150; ell(x, y, 40 + rnd(i, 5) * 90, 5 + rnd(i, 6) * 7); c.fill(); }
  groundSnow(cm, sk, { seed: 8, Dn: 4, Df: 90, rows: 10, drift: .55 });
  // портал: тёплый свет из штольни
  { const px = 215, py = cm.y(30), k = cm.ppm(30), w = 6 * k, h = 5.4 * k, fl = flick(t, 4, .1); c.fillStyle = '#05070a'; c.beginPath(); c.moveTo(px - w / 2, py); c.lineTo(px - w / 2, py - h * .7); c.quadraticCurveTo(px, py - h * 1.2, px + w / 2, py - h * .7); c.lineTo(px + w / 2, py); c.closePath(); c.fill();
    const gr = c.createRadialGradient(px, py - h * .3, 0, px, py - h * .3, w * 1.3); gr.addColorStop(0, rgba('#ffb860', .9 * fl)); gr.addColorStop(.5, rgba('#ff8a3a', .35 * fl)); gr.addColorStop(1, 'rgba(255,138,58,0)'); c.fillStyle = gr; c.fillRect(px - w * 1.5, py - h * 1.5, w * 3, h * 2);
    c.strokeStyle = '#3a2a1c'; c.lineWidth = k * .35; c.beginPath(); c.moveTo(px - w / 2, py); c.lineTo(px - w / 2, py - h * .7); c.quadraticCurveTo(px, py - h * 1.2, px + w / 2, py - h * .7); c.lineTo(px + w / 2, py); c.stroke();
    c.strokeStyle = rgba('#ffd890', .5 * fl); c.lineWidth = k * .1; c.beginPath(); c.moveTo(px - w * .46, py); c.lineTo(px - w * .46, py - h * .68); c.quadraticCurveTo(px, py - h * 1.12, px + w * .46, py - h * .68); c.lineTo(px + w * .46, py); c.stroke();
    for (let q = 0; q < 5; q++) { const d = ((q / 5 + t * .08) % 1), y2 = py - h * .08 - d * h * .1, w2 = w * (.55 - d * .3); c.strokeStyle = rgba('#5a4a38', .6); c.lineWidth = 2; c.beginPath(); c.moveTo(px - w2 / 2, y2); c.lineTo(px + w2 / 2, y2); c.stroke(); } glow(px, py - h * .3, w * 2, '#ff9a40', .3 * fl);
    pool(px, py + 8, w * 1.6, w * .14, '#ffb060', .45 * fl); }
  // копёр (башня с колёсами) справа
  { const bx = 1540, by = cm.y(34), k = cm.ppm(34), H = 12.5 * k, w = 4.6 * k; c.strokeStyle = mixC('#2a1c18', '#7a4a38', sr * .3 + sk.lum * .5); c.lineCap = 'round'; c.lineWidth = k * .35; c.beginPath(); c.moveTo(bx - w / 2, by); c.lineTo(bx - w * .12, by - H); c.moveTo(bx + w / 2, by); c.lineTo(bx + w * .12, by - H); c.stroke();
    c.lineWidth = k * .14; c.beginPath(); for (let i = 0; i < 8; i++) { const k0 = i / 8, k1 = (i + 1) / 8, w0 = lerp(w, w * .24, k0), w1 = lerp(w, w * .24, k1); c.moveTo(bx - w0 / 2, by - H * k0); c.lineTo(bx + w1 / 2, by - H * k1); c.moveTo(bx + w0 / 2, by - H * k0); c.lineTo(bx - w1 / 2, by - H * k1); } c.stroke();
    const wx = [bx - w * .1, bx + w * .1], wy = by - H - k * .8; for (const x of wx) { c.fillStyle = '#1a1210'; ell(x, wy, k * 1.5, k * 1.5); c.fill(); c.strokeStyle = '#7a5a40'; c.lineWidth = k * .1; ell(x, wy, k * 1.35, k * 1.35); c.stroke(); for (let a = 0; a < 6; a++) { const an = a * TAU / 6 + t * .6 * (x < bx ? 1 : -1); c.beginPath(); c.moveTo(x, wy); c.lineTo(x + Math.cos(an) * k * 1.3, wy + Math.sin(an) * k * 1.3); c.stroke(); } }
    c.strokeStyle = '#0c0a08'; c.lineWidth = Math.max(1.5, k * .05); c.beginPath(); c.moveTo(wx[0], wy + k * 1.5); c.lineTo(wx[0] - w * 1.2, by - k * .6); c.moveTo(wx[1], wy + k * 1.5); c.lineTo(wx[1], by - k * 3); c.stroke(); c.fillStyle = '#1a1412'; c.fillRect(wx[1] - k * .5, by - k * 3, k, k * 1.2);
    for (const hh of [.3, .62, .92]) glow(bx + (hh % .2 > .1 ? 1 : -1) * w * .2 * (1 - hh), by - H * hh, k * 1.6, '#ffc070', .55 * flick(t, hh * 9, .1)); glow(bx, by - H - k * 2.6, k * 2, '#ff3a20', .3 + .3 * Math.sin(t * 2)); }
  // здание конторы шахты и ступени
  const Y1 = 1.0, F = 15, Q = (X0, X1, D0, D1, Y = 0) => [cm.P(X0, Y, D0), cm.P(X1, Y, D0), cm.P(X1, Y, D1), cm.P(X0, Y, D1)];
  st.add(F + 1, () => { const wall = [cm.P(-8, Y1, F), cm.P(8, Y1, F), cm.P(8, Y1 + 4.4, F), cm.P(-8, Y1 + 4.4, F)], k = cm.ppm(F); c.fillStyle = mixC('#5a3a2c', '#05070c', .66 - sk.lum * .4 + sr * -.1); poly(wall); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#1a1210'; const rf = [cm.P(-8.4, Y1 + 4.4, F), cm.P(8.4, Y1 + 4.4, F), cm.P(7.4, Y1 + 5.4, F), cm.P(-7.4, Y1 + 5.4, F)]; poly(rf); c.fill(); c.fillStyle = snowC(sk.lum, 1.12); const rs = [cm.P(-8.5, Y1 + 5.2, F), cm.P(8.5, Y1 + 5.2, F), cm.P(7.4, Y1 + 5.5, F), cm.P(-7.4, Y1 + 5.5, F)]; poly(rs); c.fill(); poly([cm.P(-8.6, Y1 + 4.5, F), cm.P(8.6, Y1 + 4.5, F), cm.P(8.4, Y1 + 4.9, F), cm.P(-8.4, Y1 + 4.9, F)]); c.fill();
    for (const X of [-6, -3.6, 3.6, 6]) { const p = cm.P(X - .6, Y1 + 3.2, F), fk = flick(t, X, .1); windowLit(p[0], p[1], 1.2 * k, 1.5 * k, { lit: (o.windowsLit ?? 1) * (1 - sr * .6), seed: X, col: '#ffc070' }); }
    const dp = cm.P(-1, Y1, F); c.fillStyle = '#10090a'; c.fillRect(dp[0], dp[1] - 2.5 * k, 2 * k, 2.5 * k); c.fillStyle = rgba('#ffb868', .55 * (1 - sr * .6)); c.fillRect(dp[0] + k * .1, dp[1] - 2.4 * k, 1.8 * k, 2.3 * k); c.strokeStyle = '#2a1a12'; c.lineWidth = k * .08; c.beginPath(); c.moveTo(dp[0] + k, dp[1] - 2.4 * k); c.lineTo(dp[0] + k, dp[1]); c.stroke(); glow(dp[0] + k, dp[1] - k * 1.3, k * 3.5, '#ffb060', .4 * (1 - sr * .6));
    for (const X of [-1.7, 1.7]) { const l = cm.P(X, Y1 + 2.9, F); glow(l[0], l[1], k * 2, '#ffd890', .6 * (1 - sr * .5)); c.fillStyle = '#ffe8b0'; ell(l[0], l[1], k * .12, k * .12); c.fill(); } }, { kind: 'bld', big: 1 });
  // ступени: 5 ступеней, подъём 0.2 м, между D=10 и D=15
  st.add(12.5, () => { for (let i = 0; i < 5; i++) { const D0 = 10 + i, Y = .2 * (i + 1), tread = Q(-7, 7, D0, D0 + 1, Y), riser = [cm.P(-7, Y - .2, D0), cm.P(7, Y - .2, D0), cm.P(7, Y, D0), cm.P(-7, Y, D0)];
      c.fillStyle = mixC('#6a6a70', '#04060a', .62 - sk.lum * .5); poly(riser); c.fill(); c.fillStyle = mixC('#8a8a90', '#0a0c12', .58 - sk.lum * .5 - sr * .1); poly(tread); c.fill(); c.fillStyle = rgba(snowC(sk.lum, 1.15), .7); c.beginPath(); const a = cm.P(-7, Y, D0 + .2), b = cm.P(-2.2 - i * .3, Y, D0 + .2), a2 = cm.P(-7, Y, D0 + .9), b2 = cm.P(-2.8 - i * .3, Y, D0 + .9); poly([a, b, b2, a2]); c.fill(); }
    if (sr > 0) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const D0 = 10 + i, Y = .2 * (i + 1); c.fillStyle = rgba('#ffd070', .55 * sr * (0.6 + .1 * i)); poly(Q(-7, 7, D0, D0 + 1, Y)); c.fill(); } glow(960, cm.P(0, 1, 12)[1], 600, '#ffd070', .35 * sr); c.restore(); } }, { kind: 'steps', big: 1 });
  // толпа: на площадке и на ступенях; при sunrise выходят из штольни
  const NP = o.crowd ?? 18, exit = o.exit, ppl = [];
  for (let i = 0; i < NP; i++) { const onSt = i % 3 === 0, D = onSt ? 10.5 + rnd(i, 2) * 3.8 : 6.8 + rnd(i, 3) * 3.2, Y = onSt ? .2 * Math.max(1, Math.floor(D - 10) + 1) : 0; let X = (rnd(i, 4) - .5) * (onSt ? 11 : 14); if (!onSt && Math.abs(X) < 2.2 && D < 9) X += X < 0 ? -2.6 : 2.6;
    let px = X, pd = D, py = Y, wk = null;
    if (exit != null) { const e = smooth(clamp(exit * 1.4 - rnd(i, 7) * .4)); px = lerp(-22.8 + rnd(i, 8) * 2, X, e); pd = lerp(30, D, e); py = Y * e; if (e > .02 && e < .98) wk = t * .9 + rnd(i, 9); }
    ppl.push({ X: px, D: pd, Y: py, i, wk }); }
  for (const q of ppl) { const p = cm.P(q.X, q.Y, q.D), s = cm.s(q.D), v = q.i % 4, fc = q.X > 0 ? -1 : 1;
    st.add(q.D, () => { if (q.i % 7 === 3) tomas(p[0], p[1], s, { facing: fc, walk: q.wk ?? undefined, rim: sr > 0 ? { c: '#ffc060', a: .8 * sr, dir: [-1, -.2] } : undefined });
      else lantern(p[0], p[1], s, { i: v, facing: fc, walk: q.wk ?? undefined, lit: (o.lanterns ?? 1) * (1 - sr * .8), carry: q.i % 5 !== 1, rim: sr > 0 ? { c: '#ffc060', a: .8 * sr, dir: [-1, -.2] } : { c: '#ffb868', a: .25, dir: [1, -.2] }, headlamp: q.i % 6 === 2 ? { color: 'white', beam: .1, len: 160, a: .3 } : undefined }); }, { kind: 'person', x: p[0], y: p[1], s }); }
  placeActors(st, cm, o, sk); st.flush();
  // золотой луч на ступени
  if (sr > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const y0 = 520, tx = 960, ty = cm.P(0, 1, 12)[1]; const g = c.createLinearGradient(sx, y0, tx, ty); g.addColorStop(0, `rgba(255,214,120,${.45 * sr})`); g.addColorStop(1, `rgba(255,214,120,${.1 * sr})`); c.fillStyle = g; c.beginPath(); c.moveTo(sx - 30, y0 - 8); c.lineTo(sx + 30, y0 + 6); c.lineTo(1700, ty + 330); c.lineTo(230, ty + 20); c.closePath(); c.fill(); c.restore(); }
  flakes(t, { ...o, snowN: (o.snowN ?? 120) * (1 - sr * .6) });
  return { cm, stand: standOf(cm), horizon: 520, sk };
}

// ============================================================ ВОРОТА ПИТОМНИКА КРУПНО: подарки в снегу
export function gate(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 470, vx: 960, Hc: 1.1 }), st = stage(), sk = skyDark(t, o.sky || 'black', { ...o, horizon: 470 }), red = clamp01(o.red ?? .0);
  hills(cm, sk, 470, 30, 7, mixC('#0a0f18', sk.hz, .3), { cap: .2 });
  // за воротами: тёмные теплицы, одна щель света
  { const k = cm.ppm(22), y = cm.y(22); for (let i = 0; i < 3; i++) { const x0 = 240 + i * 560, w = 520; c.fillStyle = mixC('#0b1119', sk.hz, .12); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0, y - 2.6 * k); c.lineTo(x0 + w / 2, y - 4.4 * k); c.lineTo(x0 + w, y - 2.6 * k); c.lineTo(x0 + w, y); c.closePath(); c.fill();
      c.fillStyle = rgba(snowC(sk.lum, 1.1), .6); c.beginPath(); c.moveTo(x0, y - 2.6 * k); c.lineTo(x0 + w / 2, y - 4.4 * k); c.lineTo(x0 + w, y - 2.6 * k); c.lineTo(x0 + w, y - 2.9 * k); c.lineTo(x0 + w / 2, y - 4.7 * k); c.lineTo(x0, y - 2.9 * k); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(80,100,125,.35)'; c.lineWidth = 1.5; for (let q = 0; q <= 20; q++) { c.beginPath(); c.moveTo(x0 + q * w / 20, y); c.lineTo(x0 + q * w / 20, y - 2.6 * k); c.stroke(); } }
    const lk = o.leak ?? 0.6; glow(520 + 3 * 560 * 0 + 180, y - 1.2 * k, 40, '#ffc080', .5 * lk); c.fillStyle = rgba('#ffd8a0', .9 * lk); c.fillRect(698, y - 2.2 * k, 3, 2 * k); }
  groundSnow(cm, sk, { seed: 21, Dn: 1.5, Df: 80, rows: 12, drift: .7 });
  // ворота: два столба, створки-решётка, цепь (D=6)
  { const D = 6, k = cm.ppm(D), y = cm.y(D), cx = 960; const ps = [cx - 2.6 * k, cx + 2.6 * k];
    for (const x of ps) { c.fillStyle = '#0c0f14'; c.fillRect(x - k * .17, y - 2.2 * k, k * .34, 2.2 * k); c.fillStyle = snowC(sk.lum, 1.15); c.beginPath(); c.moveTo(x - k * .24, y - 2.15 * k); c.quadraticCurveTo(x, y - 2.5 * k, x + k * .24, y - 2.15 * k); c.fill(); c.fillStyle = rgba('#ffffff', .1); c.fillRect(x - k * .15, y - 2.1 * k, k * .05, 2 * k); }
    c.strokeStyle = '#0a0d12'; c.lineWidth = k * .07; c.lineCap = 'round'; for (const [xa, xb] of [[ps[0] + k * .17, cx - k * .02], [cx + k * .02, ps[1] - k * .17]]) { for (const yy of [.35, .8, 1.25, 1.7]) { c.beginPath(); c.moveTo(xa, y - yy * k); c.lineTo(xb, y - yy * k); c.stroke(); } c.lineWidth = k * .045; for (let x = xa + k * .2; x < xb; x += k * .3) { c.beginPath(); c.moveTo(x, y - .35 * k); c.lineTo(x, y - 1.7 * k); c.stroke(); } c.lineWidth = k * .07; c.beginPath(); c.moveTo(xa, y - .35 * k); c.lineTo(xb, y - 1.7 * k); c.stroke(); }
    c.strokeStyle = '#2a2d34'; c.lineWidth = k * .06; c.beginPath(); c.moveTo(cx - k * .15, y - 1.0 * k); c.quadraticCurveTo(cx, y - .8 * k, cx + k * .15, y - 1.0 * k); c.stroke();
    c.fillStyle = snowC(sk.lum, 1.1); for (const yy of [1.7, 1.25]) { c.beginPath(); c.moveTo(ps[0] + k * .2, y - yy * k); for (let x = ps[0] + k * .2; x < ps[1]; x += 20) c.lineTo(x, y - yy * k - k * (.03 + .05 * Math.abs(fbm1(x * .02, yy)))); c.lineTo(ps[1] - k * .2, y - yy * k); c.closePath(); c.fill(); }
    // красный бумажный фонарь на воротах — знак «здесь живут»
    }
  // следы: две цепочки (ботинки) приходят из глубины к воротам и уходят
  for (let q = 0; q < 16; q++) { const D = 4.2 + q * .55, k = cm.ppm(D), y = cm.y(D), x = 960 + (q % 2 ? .09 : -.09) * k + Math.sin(q * .45) * k * .5 + (q > 6 ? (q - 6) * -6 : 0); c.fillStyle = rgba(snowSh(sk.lum), .55); ell(x, y, k * .11, k * .055); c.fill(); c.fillStyle = rgba(snowC(sk.lum, 1.12), .35); ell(x, y - k * .02, k * .09, k * .02); c.fill(); }
  // подарки в снегу на переднем плане
  const D0 = 2.6, K0 = cm.ppm(D0), Y0 = cm.y(D0);
  const rim = (x, y, r) => { pool(x, y + 4, r, r * .14, '#8aa4d8', .2); };
  if (o.flour) st.add(D0, () => { const x = o.flourX ?? 640, w = .62 * K0, h = .95 * K0; rim(x, Y0, w); contactShadow(x, Y0 + 5, w * 1.6, 0, .55);
    c.save(); c.translate(x, Y0); c.rotate(.05); c.translate(-x, -Y0); c.fillStyle = '#e9e4d6'; c.strokeStyle = '#0a0c10'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w * .46, Y0); c.quadraticCurveTo(x - w * .66, Y0 - h * .4, x - w * .5, Y0 - h * .86); c.lineTo(x - w * .56, Y0 - h * 1.02); c.lineTo(x - w * .3, Y0 - h * .94); c.lineTo(x - w * .05, Y0 - h * 1.0); c.lineTo(x + w * .26, Y0 - h * .94); c.lineTo(x + w * .56, Y0 - h * 1.03); c.lineTo(x + w * .5, Y0 - h * .86); c.quadraticCurveTo(x + w * .66, Y0 - h * .4, x + w * .46, Y0); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(60,50,40,.5)'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(x - w * .5, Y0 - h * .86); c.lineTo(x + w * .5, Y0 - h * .86); c.stroke(); c.setLineDash([]);
    c.fillStyle = mixC('#c8c0b0', '#2a3a58', .3); c.fillRect(x - w * .5, Y0 - h * .6, w, h * .22); c.fillStyle = '#b02a22'; c.font = `${Math.round(h * .17)}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FLOUR', x, Y0 - h * .49);
    c.fillStyle = '#7a6a48'; c.font = `${Math.round(h * .07)}px Anton`; c.fillText('25 KG', x, Y0 - h * .72); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w * .4, Y0 - h * .3); c.lineTo(x + w * .3, Y0 - h * .32); c.stroke(); c.restore();
    c.fillStyle = snowC(sk.lum, 1.2); c.beginPath(); c.moveTo(x - w * .6, Y0 + 2); c.quadraticCurveTo(x - w * .3, Y0 - h * .2, x, Y0 - h * .08); c.quadraticCurveTo(x + w * .3, Y0 - h * .22, x + w * .62, Y0 + 2); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x - w * .44, Y0 - h * .94); c.quadraticCurveTo(x - w * .1, Y0 - h * 1.06, x + w * .38, Y0 - h * .96); c.lineTo(x + w * .3, Y0 - h * .9); c.quadraticCurveTo(x, Y0 - h * .98, x - w * .4, Y0 - h * .88); c.closePath(); c.fill(); }, { kind: 'item', small: 1 });
  if (o.seeds) st.add(D0 + .1, () => { const x = o.seedsX ?? 1010, w = .62 * K0, h = .36 * K0; rim(x, Y0 - 4, w); contactShadow(x, Y0 + 1, w * 1.5, 0, .5);
    c.fillStyle = '#b08a52'; c.strokeStyle = '#0a0c10'; c.lineWidth = 3; c.beginPath(); c.roundRect(x - w / 2, Y0 - h - 4, w, h, 4); c.fill(); c.stroke(); c.fillStyle = '#d8b878'; c.fillRect(x - w / 2 + 4, Y0 - h - 4, w - 8, h * .22);
    c.fillStyle = '#2f6f3a'; c.font = `${Math.round(h * .3)}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SEEDS', x, Y0 - h * .45 - 4);
    for (let i = 0; i < 3; i++) { c.fillStyle = ['#c8412a', '#e0b020', '#4a8a3a'][i]; c.beginPath(); c.roundRect(x - w * .4 + i * w * .27, Y0 - h - 4 - h * .35, w * .22, h * .45, 3); c.fill(); c.stroke(); }
    c.fillStyle = snowC(sk.lum, 1.2); c.beginPath(); c.moveTo(x - w * .6, Y0 + 2); c.quadraticCurveTo(x, Y0 - h * .6, x + w * .6, Y0 + 2); c.closePath(); c.fill(); }, { kind: 'item', small: 1 });
  if (o.mitten) st.add(D0 - .3, () => { const D = 2.1, k = cm.ppm(D), y = cm.y(D), x = o.mittenX ?? 1320, w = .15 * k; rim(x, y, w * 3); contactShadow(x, y + 2, w * 3, 0, .5);
    c.save(); c.translate(x, y - w * .5); c.rotate(-.3); c.fillStyle = '#c93a2a'; c.strokeStyle = '#0a0c10'; c.lineWidth = 2.4; c.beginPath(); c.roundRect(-w * .9, -w * .55, w * 1.5, w * 1.2, w * .5); c.fill(); c.stroke(); c.beginPath(); c.ellipse(w * .45, -w * .72, w * .32, w * .5, .3, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#f0e6d8'; c.beginPath(); c.roundRect(-w * 1.1, -w * .6, w * .5, w * 1.3, w * .1); c.fill(); c.stroke(); c.strokeStyle = '#f0e6d8'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-w * .2 + i * w * .3, -w * .3); c.lineTo(-w * .2 + i * w * .3, w * .3); c.stroke(); } c.restore();
    c.fillStyle = snowC(sk.lum, 1.2); c.beginPath(); c.moveTo(x - w * 1.5, y + 2); c.quadraticCurveTo(x - w * .4, y - w * .5, x + w * .4, y - w * .3); c.quadraticCurveTo(x + w * 1.2, y - w * .2, x + w * 1.7, y + 2); c.closePath(); c.fill(); }, { kind: 'item', small: 1 });
  placeActors(st, cm, o, sk); st.flush();
  if (red > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(100, 900, 0, 100, 900, 1300); g.addColorStop(0, `rgba(255,40,24,${.22 * red})`); g.addColorStop(1, 'rgba(255,40,24,0)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); c.restore(); }
  flakes(t, { ...o, snowN: (o.snowN ?? 130) * 1.2 });
  return { cm, stand: standOf(cm), horizon: 470, sk };
}

// ============================================================ МОГИЛА АГНЕС: крест из двух сломанных стоек ламп
export function grave(t, o = {}) {
  const c = S.c, cm = mkCam({ h: 470, vx: 960, Hc: 1.5 }), st = stage(), sk = skyDark(t, o.sky || 'black', { ...o, horizon: 470 }), lit = clamp01(o.lit ?? .25), fl = flick(t, 3, .1);
  hills(cm, sk, 470, 36, 4, mixC('#0a0f18', sk.hz, .3), { cap: .2 });
  // стена теплицы позади: стекло с иском/инеем, переплёты, слабый розовый свет
  { const D = 10, k = cm.ppm(D), y = cm.y(D), x0 = -40, x1 = 1960, h = 2.6 * k; const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, mixC('#0b1420', '#ff7ab8', lit * .35 * fl)); g.addColorStop(1, mixC('#14202e', '#ffd0e8', lit * .5 * fl)); c.fillStyle = g; c.fillRect(x0, y - h, x1 - x0, h);
    c.strokeStyle = 'rgba(8,12,18,.85)'; c.lineWidth = k * .045; for (let x = x0; x < x1; x += k * 1.3) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); } c.beginPath(); c.moveTo(x0, y - h * .5); c.lineTo(x1, y - h * .5); c.stroke();
    for (let i = 0; i < 260; i++) { const fx = rnd(i, 3) * 1920, fy = y - Math.pow(rnd(i, 4), 1.6) * h; c.fillStyle = `rgba(215,232,248,${.05 + .12 * rnd(i, 6)})`; ell(fx, fy, k * (.04 + rnd(i, 5) * .12), k * (.03 + rnd(i, 7) * .06)); c.fill(); } c.strokeStyle = 'rgba(215,232,248,.12)'; c.lineWidth = 1.5; for (let i = 0; i < 60; i++) { const fx = rnd(i, 8) * 1920, fy = y - rnd(i, 9) * h * .4; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + (rnd(i, 10) - .5) * 14, fy - k * (.2 + rnd(i, 11) * .5)); c.stroke(); }
    c.fillStyle = snowC(sk.lum, 1.1); c.beginPath(); c.moveTo(x0, y - h - 2); for (let x = x0; x <= x1; x += 24) c.lineTo(x, y - h - k * (.25 + .2 * Math.abs(fbm1(x * .008, 3)))); c.lineTo(x1, y - h + k * .1); c.lineTo(x0, y - h + k * .1); c.closePath(); c.fill();
    if (lit > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(1300, y - h * .4, 0, 1300, y - h * .4, 700); gg.addColorStop(0, rgba('#ff7cc0', .25 * lit * fl)); gg.addColorStop(1, 'rgba(255,124,192,0)'); c.fillStyle = gg; c.fillRect(0, 0, 1920, 1080); c.restore(); } }
  groundSnow(cm, sk, { seed: 31, Dn: 2, Df: 60, rows: 12, drift: .6 });
  pool(960, cm.y(10) + 20, 900, 80, '#ff90c8', .14 * lit * fl);
  // холмик и крест
  st.add(6, () => { const D = 6, k = cm.ppm(D), y = cm.y(D), cx = o.graveX ?? 960; contactShadow(cx, y + 6, 3.4 * k, 0, .55);
    c.fillStyle = mixC(snowC(sk.lum, 1.15), '#ffd8ec', lit * .15); c.beginPath(); c.moveTo(cx - 1.9 * k, y + 4); c.bezierCurveTo(cx - 1.5 * k, y - .55 * k, cx - .6 * k, y - .72 * k, cx, y - .72 * k); c.bezierCurveTo(cx + .7 * k, y - .72 * k, cx + 1.5 * k, y - .5 * k, cx + 1.9 * k, y + 4); c.closePath(); c.fill();
    c.strokeStyle = rgba('#ffffff', .18); c.lineWidth = 3; c.beginPath(); c.moveTo(cx - 1.2 * k, y - .3 * k); c.quadraticCurveTo(cx - .3 * k, y - .66 * k, cx + .3 * k, y - .66 * k); c.stroke();
    c.fillStyle = rgba(snowSh(sk.lum), .4); c.beginPath(); c.moveTo(cx + .2 * k, y + 2); c.quadraticCurveTo(cx + 1.2 * k, y - .3 * k, cx + 1.8 * k, y + 2); c.closePath(); c.fill();
    // крест: стойка + перекладина — трубы ламп, сломанные, перевязаны проводом
    const vx = cx, vy0 = y - .5 * k, vy1 = y - 2.7 * k, hy = y - 2.05 * k, tube = (a, b, w) => { c.strokeStyle = '#06080c'; c.lineWidth = w + 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.strokeStyle = '#4a5260'; c.lineWidth = w; c.stroke(); c.strokeStyle = rgba('#d8e4f2', .4); c.lineWidth = Math.max(1, w * .22); c.beginPath(); c.moveTo(a[0] - w * .25, a[1]); c.lineTo(b[0] - w * .25, b[1]); c.stroke(); };
    tube([vx, vy0], [vx + .03 * k, vy1], k * .1); c.save(); c.translate(vx, hy); c.rotate(-.06); tube([-.75 * k, 0], [.8 * k, 0], k * .09); c.restore();
    c.strokeStyle = '#b02a22'; c.lineWidth = k * .045; c.beginPath(); c.moveTo(vx - k * .09, hy - k * .1); c.lineTo(vx + k * .09, hy + k * .08); c.moveTo(vx + k * .09, hy - k * .1); c.lineTo(vx - k * .09, hy + k * .08); c.stroke();
    // сломанная лампа: головка на проводе у конца перекладины
    c.strokeStyle = '#06080c'; c.lineWidth = k * .03; c.beginPath(); c.moveTo(vx + .78 * k, hy - .05 * k); c.quadraticCurveTo(vx + .86 * k, hy + .3 * k, vx + .92 * k, hy + .42 * k); c.stroke(); c.fillStyle = '#1a2028'; c.strokeStyle = '#06080c'; c.lineWidth = 3; c.beginPath(); c.roundRect(vx + .78 * k, hy + .38 * k, .34 * k, .14 * k, 4); c.fill(); c.stroke(); c.fillStyle = rgba('#ff9ad0', .3 * lit); c.fillRect(vx + .82 * k, hy + .42 * k, .26 * k, .06 * k);
    c.fillStyle = snowC(sk.lum, 1.2); c.beginPath(); c.moveTo(vx - .8 * k, hy - k * .06); c.quadraticCurveTo(vx, hy - k * .22, vx + .8 * k, hy - k * .06); c.lineTo(vx + .78 * k, hy - k * .02); c.lineTo(vx - .78 * k, hy - k * .02); c.closePath(); c.fill();
    c.fillStyle = '#c93a2a'; c.beginPath(); c.roundRect(vx - .75 * k, hy + .02 * k, .1 * k, .26 * k, 3); c.fill();   // красный лоскут (шарф)
    // свет на кресте: слабый тёплый от свечи / розовый
    const fk = flick(t, 7, .3); glow(vx - 1.0 * k, y - .35 * k, k * .7, '#ffb060', .5 * (o.candle ?? 1) * fk); c.fillStyle = '#e8e0d0'; c.beginPath(); c.roundRect(vx - 1.12 * k, y - .38 * k, .14 * k, .22 * k, 3); c.fill(); c.fillStyle = rgba('#fff0c0', fk); ell(vx - 1.05 * k, y - .42 * k, k * .03, k * .05); c.fill(); }, { kind: 'grave', big: 1 });
  treeRow(cm, st, t, sk, { D: 22, X0: -26, X1: -10, n: 5, h: [8, 11], seed: 4, fog: .2, depth: 6 }); treeRow(cm, st, t, sk, { D: 22, X0: 10, X1: 26, n: 5, h: [8, 11], seed: 8, fog: .2, depth: 6 });
  placeActors(st, cm, o, sk); st.flush(); flakes(t, o);
  return { cm, stand: standOf(cm), horizon: 470, sk };
}
