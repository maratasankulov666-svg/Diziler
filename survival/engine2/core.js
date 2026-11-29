// engine2 — ядро (по образцу библиотеки Born Wild из Flower/video/animals/lib): чистые функции времени t.
// Кадр t всегда одинаковый (никаких Math.random/Date) -> рендер в любом порядке, правки без «дрожания».
export const S = { c: null, cv: null, W: 1920, H: 1080, t: 0 };
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const inv = (a, b, v) => clamp((v - a) / (b - a));
export const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const eIO = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const eOut = k => 1 - Math.pow(1 - clamp(k), 3);
export const eIn = k => Math.pow(clamp(k), 3);
// ключи [[t, v], ...] (v — число или массив)
export function keys(t, ks, ease = eIO) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) {
    const [t0, a] = ks[i - 1], [t1, b] = ks[i], u = ease((t - t0) / (t1 - t0));
    return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u);
  }
  return ks[ks.length - 1][1];
}
// ---------- шум ----------
const _h1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const rnd = (i, seed = 1) => _h1(i * 1.618 + seed * 9.31);
export function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(_h1(i + seed * 57.3), _h1(i + 1 + seed * 57.3), u) * 2 - 1; }
export const fbm1 = (x, seed = 0) => noise1(x, seed) * .6 + noise1(x * 2.1, seed + 3) * .28 + noise1(x * 4.3, seed + 7) * .12;
export function noise2(x, y, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const h = (a, b) => _h1(a * 157.31 + b * 311.7 + seed * 71.1);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v) * 2 - 1;
}
// ---------- физика (из Born Wild lib/10-physics.js) ----------
export function spring(t, t0, f = 3, z = .35) {
  const x = t - t0; if (x <= 0) return 0;
  const w = TAU * f, wd = w * Math.sqrt(Math.max(1e-4, 1 - z * z));
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + z * w / wd * Math.sin(wd * x));
}
export function wobble(t, t0, f = 5, decay = 6) { const x = t - t0; return x <= 0 ? 0 : Math.sin(TAU * f * x) * Math.exp(-decay * x); }
export const squash = k => { const sy = 1 - k; return [1 / Math.sqrt(Math.max(.2, sy)), sy]; };
// Баллистика с отскоками по полу groundY (детерминированное интегрирование от t0)
export function ballistic(t, t0, p0, v0, { g = 2400, groundY = 1e9, bounce = .35, drag = 0, spin = 0, fric = .6 } = {}) {
  let x = p0[0], y = p0[1], vx = v0[0], vy = v0[1], rot = 0, w = spin, tt = 0; const imp = []; const dt = 1 / 240;
  const T = Math.max(0, t - t0);
  while (tt < T) {
    const h = Math.min(dt, T - tt);
    vy += g * h; vx -= vx * drag * h; vy -= vy * drag * h; x += vx * h; y += vy * h; rot += w * h;
    if (y > groundY) { y = groundY; if (Math.abs(vy) > 60) { imp.push([t0 + tt, Math.abs(vy)]); vy = -vy * bounce; vx *= fric; w *= fric; } else { vy = 0; vx *= 1 - 6 * h; w *= 1 - 8 * h; } }
    tt += h;
  }
  return { x, y, vx, vy, rot, onGround: y >= groundY - .5 && Math.abs(vy) < 1, impacts: imp };
}
// моменты ударов о пол на всём полёте (для звука)
export const impactsOf = (t0, p0, v0, o, T = 4) => ballistic(t0 + T, t0, p0, v0, o).impacts;
// моргание
export function blink(t, seed = 1) {
  let s = seed * 9301 % 233280, at = .7;
  while (at < t + 1) { if (t >= at && t < at + .13) return 1; s = (s * 9301 + 49297) % 233280; at += 2.5 + 2 * s / 233280; }
  return 0;
}
// ---------- рисование ----------
export function ell(x, y, rx, ry, rot = 0) { S.c.beginPath(); S.c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); }
export function poly(pts, close = true) { const c = S.c; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); }
export function rr(x, y, w, h, r) { S.c.beginPath(); S.c.roundRect(x, y, w, h, r); }
export const withAlpha = (a, fn) => { const c = S.c; c.save(); c.globalAlpha *= a; fn(); c.restore(); };
export const additive = fn => { const c = S.c; c.save(); c.globalCompositeOperation = 'lighter'; fn(); c.restore(); };
export function offscreen(w, h, fn) { const k = document.createElement('canvas'); k.width = w; k.height = h; fn(k.getContext('2d'), k); return k; }
// ---------- цвет ----------
const _rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
export const mixC = (a, b, k) => { const A = _rgb(a), B = _rgb(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
export const rgba = (h, a) => { const [r, g, b] = _rgb(h); return `rgba(${r},${g},${b},${a})`; };
export const shadeC = (h, k) => k < 0 ? mixC(h, '#0a0612', -k) : mixC(h, '#fffbe8', k);
