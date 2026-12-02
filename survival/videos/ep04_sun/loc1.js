// Локации части 1 ep04: улица Абердина (кафе, полдень июня; после абз. 9 — чёрное небо), ночная трасса.
// Перспектива: одна общая камера CM (горизонт, высота глаз 1.7 м), мир в метрах: X вбок, Y вверх, D вдаль. Дальнее рисуется раньше (stage).
import { S, TAU, clamp, lerp, eIO, eOut, rnd, noise1, fbm1, ell, rr, rgba, mixC, glow, stars, darkness, beam, fire, puff, stage, snow } from './kit.js';
import * as P from './props1.js';

export const CM = { h: 440, vx: 960, Hc: 1.7, camX: -4.4, F: 1000 };
export const P3 = (X, Y, D) => { const k = CM.F / Math.max(.3, D); return [CM.vx + (X - CM.camX) * k, CM.h + (CM.Hc - Y) * k]; };
export const ppm = D => CM.F / D;
export const Rof = D => 36 * (CM.F / D) / 123;
export const at = (X, D) => { const p = P3(X, 0, D); return { x: p[0], y: p[1], R: Rof(D), D, k: CM.F / D }; };
const quad = (a, b, c, d) => { const g = S.c; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); };
const hz = (col, D, k = 1) => mixC(col, '#cfdde8', clamp(D / 260) * .6 * k);
const GRAN = ['#9b9a97', '#8e8f93', '#a8a49a', '#85888c', '#9a958a'], ROOF = '#4b505a';
// ряд зданий по сторонам: [D0, D1, высота, цвет]
const LEFT = [[3, 15, 8.6, 0], [15, 31, 11, 2], [31, 52, 9.4, 1], [52, 82, 12.5, 3], [82, 120, 10, 0], [120, 170, 12, 4], [170, 230, 11, 1]];
const RIGHT = [[3, 14, 10, 1], [14, 21, 9, 3], [21, 62, 0, 0], [62, 90, 11.5, 2], [90, 130, 10, 0], [130, 200, 12, 3], [200, 260, 10, 4]];   // 21..62 — сквер
const FX = { L: -8.2, R: 9.6, kerbL: -3.2, kerbR: 4.5 };
function bldPoly(X, b) { const [d0, d1, h] = b; return [P3(X, 0, d0), P3(X, 0, d1), P3(X, h, d1), P3(X, h, d0)]; }
function facade(t, side, b, bi, night) {
  const g = S.c, X = side < 0 ? FX.L : FX.R, [d0, d1, h, ci] = b; if (h <= 0) return;
  const lit = side < 0 ? 1 : .72, base = hz(mixC(GRAN[ci % 5], '#000000', 1 - lit * .5 - .3 * 0), (d0 + d1) / 2);
  g.fillStyle = mixC(GRAN[ci % 5], '#1a1e26', side < 0 ? .0 : .22); quad(...bldPoly(X, b)); g.fillStyle = hz(g.fillStyle, (d0 + d1) / 2); g.fill();
  // карниз и крыша (скатная шиферная, видна как полоса)
  const rp = [P3(X, h, d0), P3(X, h, d1), P3(X + side * -1.2 * -1, h + 1.6, d1), P3(X + side * -1.2 * -1, h + 1.6, d0)];
  g.fillStyle = hz(ROOF, (d0 + d1) / 2); quad(P3(X, h, d0), P3(X, h, d1), P3(X - side * -1.3, h + 1.4, d1), P3(X - side * -1.3, h + 1.4, d0)); g.fill();
  g.fillStyle = hz('#d9d6cc', (d0 + d1) / 2); quad(P3(X, h - .3, d0), P3(X, h - .3, d1), P3(X, h, d1), P3(X, h, d0)); g.fill();
  // трубы
  for (let i = 0; i < Math.floor((d1 - d0) / 6); i++) { const D = d0 + 3 + i * 6, p = P3(X - side * -.8, h + 1.1, D), q = P3(X - side * -.8, h + 2.5, D), w = ppm(D) * .45; g.fillStyle = hz('#6a5448', D); g.fillRect(p[0] - w / 2, q[1], w, p[1] - q[1]); }
  // окна: этажи по 3 м, шаг 3.2 м
  const floors = Math.floor(h / 3.1);
  for (let f = f0(b); f < floors; f++) for (let D = d0 + 1.4; D < d1 - 1.4; D += 3.2) {
    const y0 = (f === 0 ? 0 : f) * 3.1 + 1.0, y1 = y0 + 1.7; if (f === 0) continue;
    const q = [P3(X, y0, D), P3(X, y0, D + 1.2), P3(X, y1, D + 1.2), P3(X, y1, D)];
    const on = night && WIN && rnd(Math.floor(D * 3) + f * 17 + bi * 5, 7) > .45;
    g.fillStyle = on ? '#ffd890' : hz('#2d3948', D, .6); quad(...q); g.fill(); g.strokeStyle = hz('#e8e6dc', D); g.lineWidth = Math.max(1, ppm(D) * .06); g.stroke();
    const mid = [P3(X, (y0 + y1) / 2, D), P3(X, (y0 + y1) / 2, D + 1.2)]; g.beginPath(); g.moveTo(...mid[0]); g.lineTo(...mid[1]); g.stroke();
    g.beginPath(); g.moveTo(...P3(X, y0, D + .6)); g.lineTo(...P3(X, y1, D + .6)); g.stroke();
  }
  // первый этаж: витрины/двери
  for (let D = d0 + 1.2; D < d1 - 2.4; D += 4.2) {
    const doorD = (Math.floor((D - d0) / 4.2) % 3 === 1), on = night && WIN && rnd(Math.floor(D) + bi * 3, 9) > .35;
    if (doorD) { g.fillStyle = hz(['#2b4a3a', '#5a2a2a', '#23324a'][bi % 3], D); quad(P3(X, 0, D), P3(X, 0, D + 1.3), P3(X, 2.5, D + 1.3), P3(X, 2.5, D)); g.fill(); }
    else { g.fillStyle = on ? '#ffd890' : hz('#26323f', D, .6); quad(P3(X, .5, D), P3(X, .5, D + 2.8), P3(X, 2.5, D + 2.8), P3(X, 2.5, D)); g.fill(); g.strokeStyle = hz('#efe9da', D); g.lineWidth = Math.max(1, ppm(D) * .07); g.stroke(); }
  }
}
const f0 = () => 0;
let WIN = 1;
// путь «не-небо» для клипа темноты
function groundPath(g) {
  const polys = [[P3(-60, 0, 3), P3(60, 0, 3), P3(60, 0, 300), P3(-60, 0, 300)]];
  LEFT.forEach(b => polys.push(bldPoly(FX.L, b))); RIGHT.forEach(b => { if (b[2] > 0) polys.push(bldPoly(FX.R, b)); });
  polys.push([P3(FX.L, 0, 3), P3(FX.L, 14, 3), P3(FX.L, 14, 15), P3(FX.L, 0, 15)]);
  g.beginPath(); for (const pl of polys) { const area = pl.reduce((s, p, i) => { const q = pl[(i + 1) % pl.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0); const q = area < 0 ? pl.slice().reverse() : pl; q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); }
}
// главная функция. o: night (0/1), sunlit (солнце на небе), hole (чёрный диск на месте Солнца), add(st), lights: [{x,y,r,a}|{cone}], lamps 0..1, dark (уровень темноты ночью), noClouds
export function street(t, o = {}) {
  const g = S.c, night = o.night ? 1 : 0, st = stage(); WIN = o.winLit ?? 1;
  // ---- небо
  const sy = g.createLinearGradient(0, -200, 0, CM.h + 20);
  if (night) { sy.addColorStop(0, '#000000'); sy.addColorStop(1, '#03060d'); } else { sy.addColorStop(0, '#5f9fe0'); sy.addColorStop(.7, '#a9cdee'); sy.addColorStop(1, '#dbe8f0'); }
  g.fillStyle = sy; g.fillRect(-300, -400, 2520, CM.h + 440);
  const SUN = [1430, 150];
  if (!night) {
    glow(SUN[0], SUN[1], 700, '#fff4c8', .55); glow(SUN[0], SUN[1], 240, '#fffbe8', .9); g.fillStyle = '#fffdf0'; ell(SUN[0], SUN[1], 70, 70); g.fill();
    if (!o.noClouds) { g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 5; i++) { const x = ((rnd(i, 1) * 2600 + t * (5 + i * 2)) % 2600) - 340, y = 90 + rnd(i, 3) * 230; ell(x, y, 140 + rnd(i, 4) * 120, 24 + rnd(i, 5) * 16); g.fill(); ell(x + 60, y - 18, 90, 26); g.fill(); } }
  } else {
    stars(t, -200, -300, 2320, CM.h + 280, { n: 520, a: o.starsA ?? 1, seed: 11 });
    if (o.hole !== false) P.sunHole(t, SUN[0], SUN[1], o.holeR ?? 78, { ring: o.ring ?? .22, a: o.holeA ?? 1 });
  }
  // ---- конец улицы: поперечное здание
  g.fillStyle = hz(night ? '#5a5c60' : '#9a9a98', 250); quad(P3(-60, 0, 260), P3(80, 0, 260), P3(80, 11, 260), P3(-60, 11, 260)); g.fill();
  // ---- земля
  const road = hz('#4a4d53', 40, .5), pav = hz('#c4bfb2', 40, .5);
  g.fillStyle = mixC(pav, '#999', .1); quad(P3(-60, 0, 3), P3(60, 0, 3), P3(60, 0, 300), P3(-60, 0, 300)); g.fill();
  g.fillStyle = '#4a4d53'; quad(P3(FX.kerbL, 0, 2.2), P3(FX.kerbR, 0, 2.2), P3(FX.kerbR, 0, 300), P3(FX.kerbL, 0, 300)); g.fill();
  g.fillStyle = '#8f8a80'; quad(P3(FX.kerbL - .25, 0, 2.2), P3(FX.kerbL, 0, 2.2), P3(FX.kerbL, 0, 300), P3(FX.kerbL - .25, 0, 300)); g.fill(); quad(P3(FX.kerbR, 0, 2.2), P3(FX.kerbR + .25, 0, 2.2), P3(FX.kerbR + .25, 0, 300), P3(FX.kerbR, 0, 300)); g.fill();
  // плитка тротуара
  g.strokeStyle = 'rgba(80,76,68,.28)'; g.lineWidth = 1.5; for (let D = 3; D < 60; D += 1.4) { g.beginPath(); g.moveTo(...P3(FX.L, 0, D)); g.lineTo(...P3(FX.kerbL - .25, 0, D)); g.stroke(); g.beginPath(); g.moveTo(...P3(FX.kerbR + .25, 0, D)); g.lineTo(...P3(FX.R, 0, D)); g.stroke(); }
  for (let X = FX.L + 1.2; X < FX.kerbL - .3; X += 1.4) { g.beginPath(); g.moveTo(...P3(X, 0, 3)); g.lineTo(...P3(X, 0, 90)); g.stroke(); }
  // разметка
  g.fillStyle = '#e8e6dc'; for (let D = 3; D < 200; D += 6) { quad(P3(.35, 0, D), P3(.55, 0, D), P3(.55, 0, D + 2.6), P3(.35, 0, D + 2.6)); g.fill(); }
  quad(P3(FX.kerbL + .3, 0, 2.2), P3(FX.kerbL + .42, 0, 2.2), P3(FX.kerbL + .42, 0, 300), P3(FX.kerbL + .3, 0, 300)); g.fill();
  // сквер справа (газон, забор) в просвете 21..62
  g.fillStyle = hz('#5f8a46', 40); quad(P3(FX.kerbR + .25, 0, 21), P3(40, 0, 21), P3(40, 0, 62), P3(FX.kerbR + .25, 0, 62)); g.fill();
  g.strokeStyle = hz('#2a2d33', 40); g.lineWidth = 2; g.beginPath(); g.moveTo(...P3(FX.kerbR + .6, .9, 21)); g.lineTo(...P3(FX.kerbR + .6, .9, 62)); g.stroke(); for (let D = 21; D < 62; D += 1.1) { g.beginPath(); g.moveTo(...P3(FX.kerbR + .6, 0, D)); g.lineTo(...P3(FX.kerbR + .6, .9, D)); g.stroke(); }
  // ---- фасады
  LEFT.forEach((b, i) => facade(t, -1, b, i, night)); RIGHT.forEach((b, i) => facade(t, 1, b, i + 7, night));
  // кафе: тёмно-зелёная витрина и вывеска, полосатый навес
  { const D0 = 4.2, D1 = 14.5; g.fillStyle = hz('#1f3a30', D0); quad(P3(FX.L, 0, D0), P3(FX.L, 0, D1), P3(FX.L, 3.2, D1), P3(FX.L, 3.2, D0)); g.fill();
    g.fillStyle = night && WIN ? '#ffd890' : '#2a3a46'; for (const [a, b] of [[4.7, 8.6], [9.1, 13.9]]) { quad(P3(FX.L, .6, a), P3(FX.L, .6, b), P3(FX.L, 2.5, b), P3(FX.L, 2.5, a)); g.fill(); g.strokeStyle = '#efe9da'; g.lineWidth = 3; g.stroke(); }
    g.fillStyle = night ? 'rgba(255,200,120,.35)' : 'rgba(255,255,255,.18)'; quad(P3(FX.L, .6, 5), P3(FX.L, .6, 6.4), P3(FX.L, 2.5, 6.4), P3(FX.L, 2.5, 5)); g.fill();
    for (let D = D0; D < D1; D += .9) { g.fillStyle = Math.floor((D - D0) / .9) % 2 ? '#efe7d2' : '#c4382c'; const a1 = Math.min(D + .9, D1); quad(P3(FX.L, 3.4, D), P3(FX.L, 3.4, a1), P3(FX.L + 1.8, 2.7, a1), P3(FX.L + 1.8, 2.7, D)); g.fill(); }
    g.fillStyle = '#c4382c'; quad(P3(FX.L + 1.8, 2.7, D0), P3(FX.L + 1.8, 2.7, D1), P3(FX.L + 1.8, 2.45, D1), P3(FX.L + 1.8, 2.45, D0)); g.fill();
    // вывеска «CAFE» на фасаде над навесом
    const sp = P3(FX.L, 4.3, 9.4), sq = P3(FX.L, 3.6, 9.4); g.save(); g.fillStyle = '#16231d'; quad(P3(FX.L, 3.55, 6), P3(FX.L, 3.55, 12.8), P3(FX.L, 4.7, 12.8), P3(FX.L, 4.7, 6)); g.fill(); g.restore(); }
  // ---- объекты по глубине
  const add = (D, fn, info) => st.add(D, fn, info);
  const lampXs = [[FX.kerbL - .15, 5.5], [FX.kerbL - .15, 17], [FX.kerbL - .15, 31], [FX.kerbL - .15, 50], [FX.kerbL - .15, 80], [FX.kerbR + .2, 11], [FX.kerbR + .2, 26], [FX.kerbR + .2, 44], [FX.kerbR + .2, 70]];
  const lampOn = o.lamps ?? night, lampLights = [];
  lampXs.forEach(([X, D], i) => { const base = P3(X, 0, D), top = P3(X, 5.1, D), k = ppm(D), headX = top[0] + (X < 0 ? 1 : -1) * k * .55, fl = o.flicker ? (noise1(t * 14 + i * 3, 2) > -.2 ? 1 : .15) : 1;
    add(D, () => { g.strokeStyle = night ? '#16191e' : hz('#2a2d33', D); g.lineWidth = Math.max(2, k * .12); g.lineCap = 'round'; g.beginPath(); g.moveTo(...base); g.lineTo(...top); g.lineTo(headX, top[1] + k * .05); g.stroke();
      g.fillStyle = lampOn ? '#fff0c0' : '#8c9097'; g.beginPath(); g.roundRect(headX - k * .3, top[1] + k * .03, k * .6, k * .18, k * .08); g.fill();
      if (lampOn && fl) glow(headX, top[1] + k * .2, k * 1.8, '#ffd890', .8 * fl); }, { kind: 'lamp', small: 1, big: 1 });
    if (lampOn) lampLights.push({ x: headX, y: top[1] + k * .3, r: k * 5.5, a: .85 * fl }, { x: base[0], y: base[1] - k * .5, r: k * 3.8, a: .6 * fl }); });
  // деревья в сквере
  [[8.5, 28, 7], [11, 36, 8], [7.5, 45, 7], [10, 54, 8.5], [14, 32, 9], [13, 46, 8]].forEach(([X, D, h]) => add(D, () => { const p = P3(X, 0, D), k = ppm(D); P.tree(t, p[0], p[1], h * k, night ? .25 : 1); }, { kind: 'tree', small: 1, big: 1 }));
  // качели в сквере (дети раскачиваются)
  if (o.swings !== false) add(36, () => { const p = P3(6.4, 0, 36), k = ppm(36), R = Rof(36) * 1.0 * .62; P.swingSet(t, p[0], p[1], 2.4 * k, [{ dx: -.6 * k, O: o.kidO1, R, amp: .5, w: 2.2, ph: 0 }, { dx: .7 * k, O: o.kidO2, R: R * .85, amp: .42, w: 2.45, ph: 1.4 }]); }, { kind: 'swing', big: 1 });
  if (o.add) o.add(st);
  st.flush();
  // ---- ночь: темнота с вырезами света
  if (night) {
    g.save(); groundPath(g); g.clip();
    darkness(o.dark ?? .8, [...lampLights, ...(o.lights || [])], '2,5,14'); g.restore();
    if (o.after) o.after();
  }
}
// ---------------------------------------------------------------- ночная трасса (вид сзади из-за машины)
// trav — пройденный путь в метрах; возвращает { cm }
export function nightRoad(t, o = {}) {
  const g = S.c, trav = o.trav ?? t * 22, h = 470, vx = 960, F = 1000, Hc = 2.4;
  const P3r = (X, Y, D) => { const k = F / Math.max(.4, D); return [vx + X * k, h + (Hc - Y) * k]; };
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#000'); sky.addColorStop(1, '#050a14'); g.fillStyle = sky; g.fillRect(-100, -100, 2120, h + 100);
  stars(t, -100, -100, 2120, h + 60, { n: 380, a: 1, seed: 13 }); P.sunHole(t, 1450, 140, 60, { ring: .2 });
  // горизонт: низкая линия холмов
  g.fillStyle = '#04060b'; g.beginPath(); g.moveTo(-100, h + 4); for (let x = -100; x <= 2020; x += 40) g.lineTo(x, h - 16 - Math.abs(fbm1(x * .004, 3)) * 40); g.lineTo(2020, h + 4); g.fill();
  g.fillStyle = '#05080d'; g.fillRect(-100, h, 2120, 700);
  const poly = (a, b, c, d) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); };
  // обочины с инеем и асфальт
  g.fillStyle = '#1a2230'; poly(P3r(-3.6, 0, 3), P3r(3.6, 0, 3), P3r(3.6, 0, 400), P3r(-3.6, 0, 400)); g.fill();
  g.fillStyle = '#0d1420'; for (const sd of [-1, 1]) { poly(P3r(sd * 3.6, 0, 3), P3r(sd * 8, 0, 3), P3r(sd * 8, 0, 400), P3r(sd * 3.6, 0, 400)); g.fill(); }
  g.fillStyle = 'rgba(190,210,230,.35)'; for (const sd of [-1, 1]) { poly(P3r(sd * 3.6, 0, 3), P3r(sd * 4.3, 0, 3), P3r(sd * 4.3, 0, 400), P3r(sd * 3.6, 0, 400)); g.fill(); }
  g.fillStyle = '#e8e6dc'; for (const sd of [-3.3, 3.2]) { poly(P3r(sd, 0, 3), P3r(sd + .15, 0, 3), P3r(sd + .15, 0, 300), P3r(sd, 0, 300)); g.fill(); }
  const L0 = (trav % 9 + 9) % 9; g.fillStyle = '#e8d890'; for (let D = 3 - L0; D < 220; D += 9) { if (D + 3.6 < 3) continue; const d0 = Math.max(3, D); poly(P3r(-.08, 0, d0), P3r(.08, 0, d0), P3r(.08, 0, D + 3.6), P3r(-.08, 0, D + 3.6)); g.fill(); }
  // пятно света фар перед машиной
  const st = stage();
  const cars = o.cars || [];
  for (const cr of cars) { const D = ((cr.D - trav * (cr.v ?? 1)) % 300 + 300) % 300 + 4, X = cr.X, w = 1.9 * F / D, p = P3r(X, 0, D); if (D > 260) continue;
    st.add(D, () => { P.carRear(t, p[0], p[1], w, cr.col || '#5a6a7a', { frost: .9, brake: 0 }); }, { kind: 'car', small: 1, big: 1 }); }
  // столбики и опоры по сторонам
  for (let i = 0; i < 40; i++) for (const sd of [-1, 1]) { const D = ((i * 14 - trav) % 560 + 560) % 560 + 3; if (D > 300) continue; st.add(D, () => { const p = P3r(sd * 4.6, 0, D), k = F / D; g.fillStyle = '#12161c'; g.fillRect(p[0] - k * .05, p[1] - k * .9, k * .1, k * .9); g.fillStyle = 'rgba(230,240,250,.7)'; g.fillRect(p[0] - k * .04, p[1] - k * .8, k * .08, k * .12); }, { kind: 'post', small: 1, big: 1 }); }
  for (let i = 0; i < 26; i++) for (const sd of [-1, 1]) { const D = ((i * 22 + (sd > 0 ? 11 : 0) - trav) % 580 + 580) % 580 + 3; if (D > 300) continue; const X = sd * (7 + rnd(i * 2 + (sd > 0), 2) * 12), hh = 5 + rnd(i, 4) * 5; st.add(D, () => { const p = P3r(X, 0, D), k = F / D; g.fillStyle = '#04070b'; g.beginPath(); g.moveTo(p[0], p[1] - hh * k); g.lineTo(p[0] - k * hh * .22, p[1]); g.lineTo(p[0] + k * hh * .22, p[1]); g.fill(); }, { kind: 'tree', small: 1, big: 1 }); }
  if (o.add) o.add(st, P3r);
  st.flush();
  return { P3r, h };
}
