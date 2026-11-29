// Инфографика ep02: карта пепла, двигатель с пеплом, BA9, Лаки, вышка связи, НАТО «одно топливо», Миссисипи 1784, схема аэропорта.
import { S, TAU, clamp, lerp, eIO, eOut, rnd, fbm1, noise1, noise2, ell, rr, rgba, mixC, offscreen } from '../../engine2/core.js';
import { glow, shade, fire, puff, sparks, contactShadow } from '../../engine2/fx.js';
import { outlined, pill, UI } from '../../engine2/ui.js';
import * as AP from '../../engine2/airport.js';
const W = 1920, H = 1080;
const LL = (lon, lat) => [(lon + 30) / 60 * W, (72 - lat) / 27 * H];
const ICE = [[-24, 65.5], [-22, 66.4], [-18, 66.2], [-14.5, 66], [-13.5, 65], [-15, 64.3], [-18, 63.4], [-21, 63.8], [-22.7, 64], [-24, 64.8]];
const GB = [[-5.7, 50], [1.5, 51], [1.7, 52.8], [0, 53.5], [-.5, 54.5], [-1.6, 55.6], [-2, 57.6], [-1.8, 57.7], [-3.1, 58.6], [-5, 58.6], [-6.2, 57.5], [-5.6, 56.3], [-4.9, 55], [-3, 54], [-3.2, 53.4], [-4.6, 53.2], [-4.2, 52.3], [-5.2, 51.7], [-3.4, 51.4]];
const IE = [[-6, 52], [-6.2, 53.4], [-5.6, 54.6], [-7.3, 55.3], [-8.5, 54.5], [-10, 53.5], [-9.6, 51.6], [-8, 51.7]];
const SC = [[5, 58], [5.5, 62], [8, 63.5], [13, 66], [16, 68.5], [20, 70], [26, 71], [31, 70], [31, 62], [25, 60.5], [22, 60.2], [19.5, 63], [17.2, 61], [18.6, 59.3], [16.5, 56.5], [13, 55.5], [12.6, 57], [10.6, 59], [8, 58]];
const EU = [[-6, 43], [-1.5, 43.4], [-1.2, 46.5], [-2.5, 47.3], [-4.5, 48.5], [-1.5, 48.7], [1.5, 50], [3, 51.3], [4.5, 52.5], [5, 53.4], [8.5, 53.6], [8.6, 55.5], [8.2, 57], [10.5, 57.7], [10.5, 56], [12.5, 55.6], [12, 54.2], [14, 54], [18, 54.8], [21, 55.3], [21, 57], [23.5, 59.4], [28, 59.5], [31, 59.8], [31, 43]];
const GL = [[-30, 72], [-30, 68], [-26, 68.5], [-22, 70.5], [-20, 72]];
export const HOME = [-1.6, 55.0];
function land(pts, col) { const c = S.c; c.beginPath(); pts.forEach((p, i) => { const [x, y] = LL(...p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(20,24,30,.8)'; c.lineWidth = 4; c.stroke(); }
// карта: k — сколько облака пепла (0..1), pin — показать «YOU ARE HERE», year — подпись
export function ashMap(t, k, o = {}) {
  const c = S.c; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d3a52'); g.addColorStop(1, '#16304a'); c.fillStyle = g; c.fillRect(-400, -300, W + 800, H + 600);
  c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 2; for (let lon = -30; lon <= 30; lon += 10) { const [x] = LL(lon, 0); c.beginPath(); c.moveTo(x, -300); c.lineTo(x, H + 300); c.stroke(); } for (let lat = 45; lat <= 72; lat += 5) { const [, y] = LL(0, lat); c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); }
  for (const p of [GL, ICE, GB, IE, SC, EU]) land(p, '#c9c0a8');
  const [vx, vy] = LL(-18, 64.1);
  // облако: шумовые клубы вдоль направления на юго-восток
  if (k > 0) { c.save(); for (let i = 0; i < 160; i++) { const u = rnd(i, 3), along = u * k * 1.25, sp = (rnd(i, 4) - .5) * (180 + along * 700);
      const x = vx + along * 1250 + sp * .45 + fbm1(t * .2 + i, 2) * 30, y = vy + along * 520 + sp * .9 + fbm1(t * .2 + i * 3, 5) * 30;
      const r = 50 + along * 160 * (.5 + rnd(i, 5)), a = (o.a ?? .5) * (1 - u * .5) * (o.haze ? .9 : 1);
      const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, o.haze ? `rgba(120,100,70,${a})` : `rgba(40,36,34,${a})`); gr.addColorStop(1, 'rgba(40,36,34,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); } c.restore(); }
  fire(t, vx, vy, 60, 70, { n: 4, seed: 3, smoke: false });
  if (o.label !== false) outlined(o.vlabel || 'ICELAND', vx, vy - 110, 44, { fill: '#fff', sw: .14 });
  if (o.pin) { const [px, py] = LL(...HOME), b = eOut(clamp(o.pin)); c.fillStyle = '#e8402a'; c.beginPath(); c.arc(px, py - 60 * b, 26, Math.PI, 0); c.lineTo(px, py); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#fff'; ell(px, py - 60 * b, 9, 9); c.fill();
    pill(S.t, o.pinT ?? 0, 1e9, px + 260, py - 120, o.pinText || 'YOU ARE HERE', { bg: UI.hot, size: 44, to: [px, py - 40] }); }
}
// двигатель в разрезе: вентилятор крутится, пепел засасывается, в горячей части стекло плавится и залепляет турбину
export function engineAsh(t, lt, k) {
  const c = S.c; c.fillStyle = '#1b2430'; c.fillRect(-400, -300, W + 800, H + 600);
  const cx = 1000, cy = 560;
  shade(() => { c.beginPath(); c.moveTo(cx - 600, cy - 260); c.lineTo(cx + 500, cy - 200); c.lineTo(cx + 650, cy - 120); c.lineTo(cx + 650, cy + 120); c.lineTo(cx + 500, cy + 200); c.lineTo(cx - 600, cy + 260); c.closePath(); }, '#c9cfd5', { bbox: [cx - 600, cy - 260, 1250, 520], lx: 0, ly: -1, line: 5 });
  c.fillStyle = '#2a3038'; c.beginPath(); c.moveTo(cx - 560, cy - 220); c.lineTo(cx + 480, cy - 160); c.lineTo(cx + 620, cy - 90); c.lineTo(cx + 620, cy + 90); c.lineTo(cx + 480, cy + 160); c.lineTo(cx - 560, cy + 220); c.closePath(); c.fill();
  const spin = t * (14 * (1 - .85 * clamp(k * 1.4 - .2)));
  for (let i = 0; i < 14; i++) { const a = spin + i * TAU / 14, y = Math.sin(a) * 200; c.fillStyle = Math.cos(a) > 0 ? '#9aa3ae' : '#5a6370'; c.fillRect(cx - 520, cy + y - 14, 40, 28); }   // вентилятор (сбоку — полосы)
  for (let s = 0; s < 7; s++) { const x = cx - 380 + s * 80, hh = 170 - s * 14; c.strokeStyle = '#7a838e'; c.lineWidth = 8; for (let i = 0; i < 9; i++) { const y = cy - hh + i * hh / 4.5 + Math.sin(spin * 2 + s) * 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y + 10); c.stroke(); } }
  c.fillStyle = mixC('#5a2a14', '#ff8a2a', .6 + .4 * Math.sin(t * 9)); rr(cx + 180, cy - 90, 200, 180, 30); c.fill(); glow(cx + 280, cy, 260, '#ff7a20', .55);   // камера сгорания
  outlined('1 400°C', cx + 280, cy - 150, 44, { fill: '#ffb060', sw: .12 });
  for (let i = 0; i < 90; i++) { const ph = (t * .45 + rnd(i, 7)) % 1; if (ph > k * 1.2) continue; const x = cx - 900 + ph * 1300, y = cy + (rnd(i, 8) - .5) * 420 * (1 - ph * .6); c.fillStyle = x > cx + 150 ? '#ffcf70' : '#d8d0c0'; ell(x, y, 5, 4); c.fill(); }
  const melt = clamp(k * 1.3 - .3); if (melt > 0) { c.fillStyle = `rgba(255,140,40,${.8 * melt})`; for (let i = 0; i < 6; i++) { rr(cx + 400 + i * 22, cy - 120 * melt, 16, 240 * melt, 8); c.fill(); } glow(cx + 460, cy, 200, '#ffa040', .5 * melt);
    outlined('MOLTEN GLASS', cx + 460, cy + 230, 50, { fill: UI.hot, scale: clamp(melt * 2) }); }
}
// BA9: самолёт планирует ночью, высотомер падает
export function ba9(t, lt, d, o = {}) {
  const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#02040c'); g.addColorStop(1, '#10183a'); c.fillStyle = g; c.fillRect(-400, -300, W + 800, H + 600);
  for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(230,236,255,${.3 + .5 * rnd(i, 3)})`; ell(rnd(i, 1) * W * 1.4 - 200, rnd(i, 2) * H * .7, 1.3, 1.3); c.fill(); }
  c.fillStyle = 'rgba(90,70,60,.35)'; for (let i = 0; i < 40; i++) { const x = ((rnd(i, 5) * 2400 - t * 300) % 2400 + 2400) % 2400 - 200, y = 200 + rnd(i, 6) * 600; ell(x, y, 160, 60); c.fill(); }
  const u = clamp(lt / d), alt = Math.round(lerp(o.alt0 ?? 37000, o.alt1 ?? 12000, eIO(u)) / 100) * 100;
  AP.plane(t, 900, 520 + u * 140, .7, { facing: 1, lift: 0, gear: 0, pitch: .06, lights: 1, windows: .5 });
  if (o.glowEng) { for (const k of [0, 1]) glow(900 - 60 * .7 + k * 30, 520 + u * 140 - 50 * .7, 120, '#7ad0ff', .4 * Math.abs(Math.sin(t * 7 + k))); }
  c.fillStyle = 'rgba(0,0,0,.55)'; rr(1380, 120, 420, 220, 20); c.fill(); outlined('ALTITUDE', 1590, 170, 40, { fill: '#9fd8ff', sw: .1 }); outlined(alt.toLocaleString('en-US') + ' FT', 1590, 260, 74, { fill: '#fff', sw: .1 });
}
// трещина Лаки: фонтаны лавы вдоль разлома
export function laki(t, lt, k = 1) {
  const c = S.c; AP.skyDraw(t, 'dusk', { horizon: 700 }); c.fillStyle = '#1a1412'; c.beginPath(); c.moveTo(-400, 760); for (let x = -400; x <= 2400; x += 40) c.lineTo(x, 700 - 60 * Math.abs(noise1(x * .003, 4))); c.lineTo(2400, 1400); c.lineTo(-400, 1400); c.fill();
  c.strokeStyle = '#ff6a1a'; c.lineWidth = 10; c.beginPath(); for (let x = -300; x <= 2300; x += 30) { const y = 760 - (x / 2600) * 120 + noise1(x * .02, 7) * 10; x > -300 ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); glow(960, 720, 1400, '#ff5a1a', .3);
  for (let i = 0; i < 9; i++) { const x = -100 + i * 280, y = 760 - (x / 2600) * 120; fire(t, x, y, 140, (260 + 160 * rnd(i, 3)) * k, { n: 5, seed: i + 2, embers: true }); }
}
// вышка связи: батарея садится
export function cellTower(t, lt, bat) {
  const c = S.c; AP.skyDraw(t, 'ash', { horizon: 860 }); AP.ashGround(860); AP.ashFall(t, { n: 90 });
  c.strokeStyle = '#4a4e56'; c.lineWidth = 10; c.beginPath(); c.moveTo(800, 880); c.lineTo(900, 160); c.lineTo(1000, 880); c.stroke(); c.lineWidth = 4; for (let i = 0; i < 12; i++) { const y = 880 - i * 60; c.beginPath(); c.moveTo(800 + i * 8, y); c.lineTo(1000 - i * 8 - 8, y - 60); c.stroke(); }
  for (const a of [-1, 1]) { c.fillStyle = '#d8d4cc'; rr(900 + a * 60 - 14, 180, 28, 120, 6); c.fill(); }
  for (let i = 1; i < 4; i++) { c.strokeStyle = `rgba(160,220,255,${bat * (.6 - i * .12) * (.6 + .4 * Math.sin(t * 6 - i))})`; c.lineWidth = 6; c.beginPath(); c.arc(900, 200, 90 * i, -1, -.2); c.stroke(); c.beginPath(); c.arc(900, 200, 90 * i, Math.PI + .2, Math.PI + 1); c.stroke(); }
  const bx = 1250, by = 420; c.fillStyle = '#111'; rr(bx, by, 360, 170, 20); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; rr(bx, by, 360, 170, 20); c.stroke(); c.fillStyle = '#fff'; c.fillRect(bx + 360, by + 55, 24, 60);
  c.fillStyle = bat > .3 ? '#5adc7a' : bat > .12 ? '#e8a91f' : '#e24a3a'; rr(bx + 18, by + 18, 324 * clamp(bat), 134, 10); c.fill();
  outlined(Math.round(bat * 100) + '%', bx + 180, by + 85, 70, { sw: .1 });
}
// «одно топливо»: капля авиакеросина -> стрелка -> дизель
export function oneFuel(t, lt) {
  const c = S.c; c.fillStyle = '#1c2a24'; c.fillRect(-400, -300, W + 800, H + 600);
  const k1 = spring(lt, .2), k2 = spring(lt, 1.0), k3 = spring(lt, 1.8);
  c.save(); c.translate(420, 520); c.scale(k1, k1); c.fillStyle = '#e8c86a'; c.beginPath(); c.moveTo(0, -180); c.quadraticCurveTo(150, 30, 0, 140); c.quadraticCurveTo(-150, 30, 0, -180); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 8; c.stroke(); c.restore();
  outlined('JET FUEL', 420, 760, 64, { scale: k1 });
  c.save(); c.globalAlpha = clamp(k2); c.strokeStyle = '#fff'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(700, 500); c.lineTo(700 + 420 * clamp(k2), 500); c.stroke(); c.beginPath(); c.moveTo(1100, 450); c.lineTo(1140, 500); c.lineTo(1100, 550); c.stroke(); c.restore();
  c.save(); c.translate(1480, 0); c.scale(clamp(k3), clamp(k3)); c.translate(-1480, 0); AP.generator(t, 1480, 640, .8, { run: k3 > .9 ? 1 : 0 }); c.restore();
  outlined('DIESEL ENGINE', 1480, 760, 64, { scale: k3 });
  pill(t, S.t - lt + 2.4, 1e9, 960, 200, 'NATO: ONE FUEL FOR EVERYTHING', { bg: '#2f86d8', size: 54 });
}
function spring(lt, t0) { const x = lt - t0; if (x <= 0) return 0; return 1 - Math.exp(-6 * x) * Math.cos(14 * x); }
// Миссисипи 1784: река замерзает сверху вниз, льдины в Мексиканском заливе
export function mississippi(t, lt, k) {
  const c = S.c; c.fillStyle = '#1d3a52'; c.fillRect(-400, -300, W + 800, H + 600);
  c.fillStyle = '#c9c0a8'; c.strokeStyle = 'rgba(20,24,30,.8)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(150, 120); c.lineTo(1750, 100); c.lineTo(1800, 360); c.lineTo(1650, 520); c.lineTo(1500, 700); c.lineTo(1520, 900); c.lineTo(1400, 760); c.lineTo(1200, 780); c.lineTo(1050, 820); c.lineTo(900, 860); c.lineTo(760, 900); c.lineTo(600, 760); c.lineTo(400, 720); c.lineTo(250, 600); c.lineTo(120, 420); c.closePath(); c.fill(); c.stroke();
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([980 + Math.sin(u * 14) * 30 + noise1(u * 20, 3) * 20, 120 + u * 700]); }
  c.lineCap = 'round'; c.strokeStyle = '#3a8ad8'; c.lineWidth = 14; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke();
  const n = Math.floor(clamp(k) * 40); c.strokeStyle = '#eef6ff'; c.lineWidth = 18; c.beginPath(); pts.slice(0, n + 1).forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke();
  const [ex, ey] = pts[40]; c.fillStyle = '#ffd23f'; ell(ex, ey, 14, 14); c.fill(); outlined('NEW ORLEANS', ex - 200, ey + 10, 40, { sw: .12 });
  if (k > .95) for (let i = 0; i < 14; i++) { const ph = clamp((k - .95) * 20); const x = ex + 40 + rnd(i, 3) * 260 * ph, y = ey + 60 + rnd(i, 4) * 120 * ph; c.fillStyle = '#f2f8ff'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y - 6); c.lineTo(x + 26, y + 18); c.closePath(); c.fill(); }
  outlined('MISSISSIPPI RIVER', 1250, 260, 50, { fill: '#9fd8ff', sw: .12 });
}
// схема аэропорта сверху
export function airportMap(t, lt, o = {}) {
  const c = S.c; c.fillStyle = '#20262c'; c.fillRect(-400, -300, W + 800, H + 600);
  c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 2; for (let x = -400; x < 2400; x += 60) { c.beginPath(); c.moveTo(x, -300); c.lineTo(x, 1400); c.stroke(); } for (let y = -300; y < 1400; y += 60) { c.beginPath(); c.moveTo(-400, y); c.lineTo(2400, y); c.stroke(); }
  c.save(); c.translate(960, 540); c.rotate(-.12); c.fillStyle = '#3a4048'; rr(-850, -330, 1700, 110, 8); c.fill(); c.strokeStyle = '#e8e8e8'; c.lineWidth = 6; c.setLineDash([60, 40]); c.beginPath(); c.moveTo(-820, -275); c.lineTo(820, -275); c.stroke(); c.setLineDash([]);
  outlined('RUNWAY 3 KM', 0, -380, 40, { sw: .12, fill: '#cfd6dc' });
  const B = (x, y, w, h, col, label, key) => { const hi = o.hi === key; c.fillStyle = hi ? '#ffd23f' : col; rr(x, y, w, h, 10); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 4; c.stroke(); outlined(label, x + w / 2, y + h / 2, 30, { sw: .14, fill: hi ? '#111' : '#fff', stroke: hi ? '#fff' : '#111' }); if (hi) glow(x + w / 2, y + h / 2, 260, '#ffd23f', .3 + .1 * Math.sin(t * 5)); };
  B(-600, -40, 900, 170, '#4a6a8a', 'TERMINAL', 'term'); B(-560, 150, 300, 110, '#6a5a8a', 'BAGGAGE HALL', 'bag'); B(380, -60, 140, 140, '#8a6a3a', 'TOWER', 'tower');
  B(560, 60, 300, 140, '#2f6a4a', 'SKY KITCHEN', 'kitchen'); B(-860, 120, 250, 140, '#5a5a5a', 'CARGO / K9', 'k9'); B(600, 230, 260, 120, '#8a3a3a', 'FUEL FARM', 'fuel'); B(-220, 160, 300, 110, '#5a5a5a', 'HANGAR', 'hangar');
  for (let i = 0; i < 5; i++) { c.save(); c.translate(-520 + i * 200, -140); c.rotate(Math.PI / 2); c.fillStyle = '#d8dde2'; rr(-50, -9, 100, 18, 9); c.fill(); c.fillRect(-14, -50, 22, 100); c.restore(); }
  if (o.you) { const [x, y] = o.you; c.fillStyle = '#e8402a'; ell(x, y, 18 + 4 * Math.sin(t * 6), 18 + 4 * Math.sin(t * 6)); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); outlined('YOU', x, y - 44, 34, { fill: UI.hot, sw: .14 }); }
  c.restore();
}
// алфавит пилотов: плитки
export function alphabet(t, lt, words = ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA'], step = .55) {
  const c = S.c; c.fillStyle = '#121820'; c.fillRect(-400, -300, W + 800, H + 600);
  words.forEach((wd, i) => { const k = spring(lt, .15 + i * step), x = 260 + i * 470, y = 540; c.save(); c.translate(x, y); c.scale(clamp(k, 0, 1.2), clamp(k, 0, 1.2));
    c.fillStyle = ['#2f86d8', '#e8a91f', '#2f9e4f', '#c8312b'][i % 4]; rr(-200, -220, 400, 440, 30); c.fill(); c.strokeStyle = '#0b0d12'; c.lineWidth = 10; c.stroke();
    outlined(wd[0], 0, -50, 230, { sw: .08 }); outlined(wd, 0, 140, 64, { sw: .1 }); c.restore(); });
}
// термометр падает
export function thermo(t, lt, from, to, d) {
  const c = S.c, u = eIO(clamp(lt / d)), v = Math.round(lerp(from, to, u));
  c.fillStyle = '#e8eef4'; rr(860, 140, 200, 720, 100); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 10; c.stroke(); ell(960, 860, 150, 150); c.fill(); c.stroke();
  const lvl = clamp((v + 30) / 50); c.fillStyle = mixC('#2f86d8', '#e24a3a', lvl); ell(960, 860, 120, 120); c.fill(); rr(920, 820 - 620 * lvl, 80, 620 * lvl + 40, 40); c.fill();
  outlined(v + '°C', 1360, 500, 170, { fill: v < -10 ? '#9fd8ff' : '#fff', sw: .08 });
}
// салон как «термос»: силуэт фюзеляжа, внутри тепло, снаружи −50
export function planeTube(t, lt) {
  const c = S.c; c.fillStyle = '#0e1a28'; c.fillRect(-400, -300, W + 800, H + 600);
  AP.plane(t, 960, 760, 1.3, { facing: 1, gear: 1, windows: 1, ash: 0 });
  outlined('−50°C OUTSIDE', 520, 200, 70, { fill: '#9fd8ff', sw: .1, scale: spring(lt, .2) });
  outlined('+20°C INSIDE', 1400, 200, 70, { fill: '#ffb060', sw: .1, scale: spring(lt, 1.0) });
}
// заголовок «что если»
export function whatIf(t, lt) { const c = S.c; c.fillStyle = '#0d0c0c'; c.fillRect(-400, -300, W + 800, H + 600); outlined('WHAT IF…', W / 2, 420, 150, { fill: UI.key, scale: spring(lt, .1) }); outlined('THE SKY STAYED CLOSED FOR A YEAR?', W / 2, 600, 80, { scale: spring(lt, .6) }); }
