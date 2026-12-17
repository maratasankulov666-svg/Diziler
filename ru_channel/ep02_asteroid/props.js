// Инфографика и предметы RU ep02 «Астероид» (надписи по-русски). f(t, lt, ...) рисуют на весь кадр 1920×1080.
import { S, TAU, clamp, lerp, ell, rr, rgba, spring, eOut, eIO, noise1 } from '../../engine2/core.js';
import { glow, stars as starField } from '../../engine2/fx.js';
import { outlined as T, UI } from '../../engine2/ui.js';
import { phoneScreen } from '../../engine2/lastman_ui.js';
import { hero } from '../../engine2/hero.js';
const W = 1920, H = 1080, c = () => S.c;
const ap = (lt, t0, d = .35) => clamp((lt - t0) / d);
const ln = (pts, w = 4, col = '#fff') => { const g = c(); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
const txt = (s, x, y, size, col = '#fff', align = 'center', font = 'Anton') => { const g = c(); g.font = `${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
export function infoBg(t, col = '#0e1220') { const g = c(), gr = g.createRadialGradient(960, 480, 100, 960, 540, 1200); gr.addColorStop(0, col); gr.addColorStop(1, '#030408'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.04)'; g.lineWidth = 2; for (let x = 0; x < W; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
export const big = (lt, t0, s, x, y, size, o = {}) => { const k = spring(lt, t0, 3, .45); if (lt < t0) return; T(s, x, y, size, { scale: .5 + .5 * k, ...o }); };
export const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// ---------- астероид: бугристая глыба с кратерами (детерминированная форма)
const ROCK = Array.from({ length: 22 }, (_, i) => 1 + .16 * Math.sin(i * 2.3) + .1 * Math.sin(i * 5.1 + 1) + .06 * Math.cos(i * 9.7));
export function rock(x, y, r, rot = 0, o = {}) { const g = c(); g.save(); g.translate(x, y); g.rotate(rot); g.scale(1.35, 1);
  g.beginPath(); ROCK.forEach((k, i) => { const a = i / ROCK.length * TAU; g.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k); }); g.closePath();
  const gr = g.createRadialGradient(-r * .4, -r * .4, r * .1, 0, 0, r * 1.2); gr.addColorStop(0, o.hot ? '#ffd9a0' : '#a59d92'); gr.addColorStop(.6, o.hot ? '#c8683a' : '#6e665c'); gr.addColorStop(1, '#2a2622');
  g.fillStyle = gr; g.fill(); g.strokeStyle = '#141210'; g.lineWidth = Math.max(2, r * .04); g.stroke(); g.clip();
  [[-.35, -.2, .22], [.3, .15, .3], [.05, -.45, .14], [-.2, .4, .16], [.55, -.3, .12]].forEach(([u, v, s]) => { g.fillStyle = 'rgba(30,26,22,.35)'; ell(u * r, v * r, s * r, s * r * .8); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; ell(u * r - s * r * .2, v * r - s * r * .2, s * r * .6, s * r * .45); g.fill(); });
  g.restore(); if (o.glow) glow(x, y, r * 3, '#ffb070', o.glow); }

// ---------- карта мира (Тихий океан в центре). lon/lat -> экран. view: {lon, lat, z} (z=1 — весь мир)
const CONT = {
  eur: [[-10, 36], [-9, 44], [-2, 48], [-4, 54], [5, 60], [10, 63], [20, 70], [40, 68], [60, 70], [80, 73], [100, 77], [120, 73], [140, 72], [160, 70], [180, 67], [190, 66], [180, 62], [170, 60], [163, 57], [161, 54], [157, 51], [156, 57], [150, 59], [140, 54], [140, 48], [135, 43], [130, 42], [127, 38], [122, 40], [121, 31], [118, 24], [108, 21], [106, 10], [100, 13], [103, 1], [98, 8], [92, 22], [88, 22], [80, 15], [77, 8], [72, 20], [67, 25], [57, 25], [52, 24], [56, 26], [59, 22], [52, 12], [43, 12], [39, 20], [35, 28], [33, 31], [36, 36], [28, 37], [26, 40], [23, 36], [20, 40], [15, 38], [12, 44], [8, 44], [3, 43], [-5, 36]],
  afr: [[-17, 21], [-16, 12], [-8, 4], [5, 4], [9, 4], [9, -1], [13, -12], [12, -18], [18, -34], [25, -34], [33, -26], [40, -15], [40, -5], [51, 11], [43, 12], [32, 30], [20, 32], [10, 37], [-6, 36], [-10, 30]],
  nam: [[-168, 66], [-160, 70], [-140, 70], [-125, 70], [-95, 72], [-80, 73], [-65, 60], [-60, 52], [-55, 48], [-67, 45], [-70, 42], [-76, 35], [-81, 30], [-80, 25], [-84, 30], [-90, 29], [-97, 26], [-97, 22], [-92, 18], [-88, 16], [-83, 9], [-78, 8], [-85, 11], [-90, 14], [-105, 20], [-110, 23], [-112, 30], [-117, 32], [-121, 35], [-124, 41], [-124, 48], [-130, 55], [-140, 60], [-152, 58], [-158, 56], [-165, 60]],
  sam: [[-80, 9], [-77, 8], [-72, 12], [-62, 10], [-52, 5], [-35, -6], [-39, -14], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -41], [-66, -46], [-68, -52], [-72, -53], [-75, -47], [-73, -37], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 1]],
  aus: [[114, -22], [114, -34], [118, -35], [130, -32], [138, -35], [146, -39], [150, -37], [153, -28], [146, -19], [142, -11], [136, -12], [130, -12], [122, -17]],
  nz: [[172, -34], [178, -38], [174, -41], [170, -46], [167, -46], [172, -41]],
  jp: [[130, 31], [135, 34], [140, 36], [141, 41], [145, 44], [141, 45], [139, 40], [136, 36], [131, 34]],
  ind: [[95, 5], [105, -6], [115, -8], [125, -9], [140, -8], [150, -10], [140, -3], [130, -2], [120, 0], [110, -2], [100, 0]],
  uk: [[-5, 50], [1, 52], [-2, 56], [-5, 58], [-6, 55]], mad: [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
};
export const PLACES = { kam: [158.6, 53], arg: [-64.5, -31.4], msk: [37.6, 55.7], ist: [29, 41], ba: [-58.4, -34.6], imp: [171, 47], chile: [-71.6, -33], nsk: [83, 55], vost: [128.3, 51.9], ural: [60, 57], yak: [130, 62] };
export function mapProj(o = {}) { const z = o.z || 1, lon0 = o.lon ?? 160, lat0 = o.lat ?? 5, k = 5.333 * z;
  return ([lon, lat]) => { let d = lon - lon0; while (d < -180) d += 360; while (d > 180) d -= 360; return [960 + d * k, 540 - (lat - lat0) * k]; }; }
// o: view {lon,lat,z}, line {pts, w(deg), a, col}, pins [{p:[lon,lat], label, col, pulse}], route {pts, k}, rings [{p, r(deg), a, col}], night
export function map(t, lt, o = {}) { const g = c(), v = o.view || {}, pr = mapProj(v), k = 5.333 * (v.z || 1);
  const sea = g.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, '#0c2a48'); sea.addColorStop(1, '#0a1e36'); g.fillStyle = sea; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(140,190,240,.08)'; g.lineWidth = 2; for (let lon = -180; lon < 180; lon += 30) { const [x] = pr([lon, 0]); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let lat = -60; lat <= 80; lat += 30) { const [, y] = pr([0, lat]); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // Антарктида
  { const [, y] = pr([0, -68]); g.fillStyle = '#dfe7ee'; g.fillRect(0, y, W, H); }
  for (const key in CONT) { const pts = CONT[key].map(pr); for (const dx of [0, -1920 * (v.z || 1), 1920 * (v.z || 1)]) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + dx, y) : g.moveTo(x + dx, y)); g.closePath();
    g.fillStyle = key === 'eur' && o.russia ? '#4f7a4a' : '#5f8a52'; g.fill(); g.strokeStyle = '#d8e8c8'; g.lineWidth = 3; g.stroke(); } }
  if (o.line) { const L = o.line, a = L.a ?? 1; if (a > 0) { const pts = L.pts.map(pr); g.save(); g.globalAlpha = a * (.75 + .25 * Math.sin(t * 4)); g.strokeStyle = L.col || 'rgba(255,60,40,.55)'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = (L.w || 6) * k;
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.globalAlpha = a; g.strokeStyle = '#ff4030'; g.lineWidth = 4; g.setLineDash([18, 12]); g.stroke(); g.setLineDash([]); g.restore(); } }
  (o.rings || []).forEach(R => { const [x, y] = pr(R.p); g.strokeStyle = rgba(R.col || '#ffffff', R.a ?? .7); g.lineWidth = R.lw || 5; g.beginPath(); g.ellipse(x, y, R.r * k, R.r * k, 0, 0, TAU); g.stroke(); });
  if (o.route) { const pts = o.route.pts.map(pr), kk = clamp(o.route.k ?? 1); let tot = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
    let rem = tot * kk; g.strokeStyle = '#ffd23f'; g.lineWidth = 6; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(...pts[0]); let end = pts[0];
    for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); end = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; g.lineTo(...end); rem -= seg[i - 1]; } g.stroke(); g.setLineDash([]);
    if (kk > 0 && kk < 1) { g.save(); g.translate(...end); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(16, 0); g.lineTo(-12, -11); g.lineTo(-6, 0); g.lineTo(-12, 11); g.closePath(); g.fill(); g.restore(); } }
  (o.pins || []).forEach(P => { const [x, y] = pr(P.p), a = P.a ?? 1; if (a <= 0) return; g.save(); g.globalAlpha = a; const col = P.col || '#ffd23f';
    if (P.pulse) { const q = (t * .8) % 1; g.strokeStyle = rgba(col, 1 - q); g.lineWidth = 4; g.beginPath(); g.arc(x, y, 14 + q * 60, 0, TAU); g.stroke(); }
    g.fillStyle = col; g.strokeStyle = '#111'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, P.r || 13, 0, TAU); g.fill(); g.stroke();
    if (P.label) T(P.label, x + (P.dx ?? 0), y + (P.dy ?? -46), P.size || 40, { fill: '#fff', shadow: false, sw: .14 }); g.restore(); });
  if (o.title) T(o.title, 960, 1000 - 860, 64, { fill: o.titleCol || '#fff' }); }

// ---------- телефон (переписка/звонок): msgs [{at, from:'me'|'them', text}]
export function phone(t, lt, title, msgs, o = {}) { phoneScreen(t, lt, { dark: true, title, msgs, buzz: o.buzz ?? (msgs.length ? msgs[0].at : .15) }); }
// входящий звонок: имя, пульс
export function call(t, lt, name, o = {}) { const g = c(); g.fillStyle = '#05070d'; g.fillRect(0, 0, W, H); glow(960, 480, 700, o.col || '#2a5fa8', .25);
  const sh = Math.sin(lt * 70) * 6 * (Math.sin(lt * 6) > 0 ? 1 : 0); g.save(); g.translate(960 + sh, 500); rr(-260, -400, 520, 820, 64); g.fillStyle = '#0c0e13'; g.fill(); g.strokeStyle = '#3a404c'; g.lineWidth = 6; g.stroke();
  rr(-236, -376, 472, 772, 48); g.fillStyle = '#121a2a'; g.fill(); txt(o.time || '00:00', 0, -300, 44, '#cfd6e6');
  g.fillStyle = '#5a6a8a'; g.beginPath(); g.arc(0, -120, 90, 0, TAU); g.fill(); txt(name[0], 0, -120, 90, '#fff'); txt(name, 0, 20, 64, '#fff'); txt(o.sub || 'входящий вызов', 0, 80, 34, '#9aa6c0', 'center', 'sans-serif');
  for (const [dx, col] of [[-130, '#e04a3a'], [130, '#3ac06a']]) { g.fillStyle = col; g.beginPath(); g.arc(dx, 280, 52, 0, TAU); g.fill(); } g.restore(); }

// ---------- монитор расчёта орбит: точки-наблюдения соединяются в путь; o.red — строка краснеет; o.odds — текст
export function screenPlot(t, lt, o = {}) { const g = c(); g.fillStyle = '#05080e'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(960, 520); rr(-820, -440, 1640, 880, 26); g.fillStyle = '#1a1d24'; g.fill(); rr(-790, -410, 1580, 820, 12); g.fillStyle = '#040a12'; g.fill(); g.clip();
  g.strokeStyle = 'rgba(80,200,140,.12)'; g.lineWidth = 2; for (let x = -780; x < 800; x += 60) { g.beginPath(); g.moveTo(x, -420); g.lineTo(x, 420); g.stroke(); } for (let y = -400; y < 420; y += 60) { g.beginPath(); g.moveTo(-790, y); g.lineTo(790, y); g.stroke(); }
  for (let i = 0; i < 90; i++) { const x = ((i * 397) % 1560) - 780, y = ((i * 211) % 600) - 400; g.fillStyle = 'rgba(200,220,255,.35)'; g.fillRect(x, y, 3, 3); }
  const pts = [[-600, 120], [-430, 60], [-260, 10], [-90, -30]], n = Math.min(pts.length, Math.floor(lt / .35) + 1);
  pts.slice(0, n).forEach(([x, y], i) => { g.strokeStyle = '#7dffb0'; g.lineWidth = 3; g.strokeRect(x - 14, y - 14, 28, 28); g.fillStyle = '#7dffb0'; g.fillRect(x - 4, y - 4, 8, 8); });
  if (n > 1) { const k = clamp((lt - .35) / 1.2); g.strokeStyle = o.red ? '#ff4a3a' : '#7dffb0'; g.lineWidth = 4; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(-600, 120); g.quadraticCurveTo(100, -100, lerp(-90, 560, k), lerp(-30, -60, k)); g.stroke(); g.setLineDash([]); }
  // список объектов
  const rows = o.rows || ['2026 RK  · 0.000', '2026 RL  · 0.000', '2026 RM  · 0.000', '2026 RQ  · 1/900'];
  g.font = '34px monospace'; g.textAlign = 'left'; g.textBaseline = 'middle';
  rows.forEach((s, i) => { const y = 200 + i * 48, hl = i === rows.length - 1; if (hl && o.red) { g.fillStyle = `rgba(255,50,40,${.35 + .2 * Math.sin(t * 6)})`; g.fillRect(-770, y - 22, 760, 44); } g.fillStyle = hl && o.red ? '#ffdcd6' : '#7dffb0'; g.fillText(s, -750, y); });
  if (o.odds) { T(o.odds, 470, 260, 120, { fill: o.red ? '#ff5a40' : '#7dffb0', shadow: false }); txt('ВЕРОЯТНОСТЬ УДАРА', 470, 350, 34, '#9ab'); }
  g.restore(); glow(960, 520, 900, o.red ? '#ff3020' : '#30ff90', .06); }

// ---------- сумерки: Солнце, Земля, телескоп на ночной стороне; камень со стороны Солнца в слепой зоне
export function twilight(t, lt, o = {}) { const g = c(); g.fillStyle = '#03050b'; g.fillRect(0, 0, W, H); starField(t, 0, 0, W, H, { n: 200, a: .6 });
  glow(200, 540, 700, '#ffd070', .55); g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(200, 540, 120, 0, TAU); g.fill();
  const ex = 1200, ey = 540, R = 190; g.fillStyle = '#2a6ab0'; g.beginPath(); g.arc(ex, ey, R, 0, TAU); g.fill(); g.fillStyle = '#3f8a4a'; ell(ex - 40, ey - 40, 90, 60, .4); g.fill(); ell(ex + 60, ey + 70, 70, 50); g.fill();
  g.fillStyle = 'rgba(0,0,20,.6)'; g.beginPath(); g.arc(ex, ey, R, -Math.PI / 2, Math.PI / 2); g.fill(); // ночная сторона справа
  // слепая зона (в сторону Солнца)
  const blind = ap(lt, .4, .6); g.fillStyle = `rgba(255,200,80,${.16 * blind})`; g.beginPath(); g.moveTo(ex - R, ey); g.lineTo(330, 200); g.lineTo(330, 880); g.closePath(); g.fill();
  if (blind > .5) T('СЛЕПАЯ ЗОНА', 700, 300, 56, { fill: '#ffd23f', alpha: (blind - .5) * 2 });
  // телескоп на линии день/ночь (сумерки) смотрит в сторону
  const tw = ap(lt, 1.4, .5); g.save(); g.translate(ex, ey - R); g.rotate(-.5); g.fillStyle = '#ddd'; g.fillRect(-10, -60, 20, 60); g.restore();
  if (tw > 0) { g.fillStyle = `rgba(150,220,255,${.25 * tw})`; g.beginPath(); g.moveTo(ex, ey - R); g.lineTo(ex - 520, ey - R - 420); g.lineTo(ex - 300, ey - R - 470); g.closePath(); g.fill(); T('СУМЕРКИ', ex - 420, ey - R - 500 + 30, 50, { fill: '#9fe0ff', alpha: tw }); }
  const rk = ap(lt, .2, 3); rock(lerp(400, 700, rk), lerp(470, 520, rk), 34, lt * .3); }

// ---------- облако неопределённости вокруг Земли: k — сжатие (0..1), inside — Земля остаётся внутри
export function cloud(t, lt, o = {}) { const g = c(); infoBg(t, '#0a1424'); const k = o.k0 != null ? lerp(o.k0, o.k1, eIO(clamp(lt / (o.d || 3)))) : (o.k || 0);
  const ex = 960, ey = 560; const rx = lerp(760, 170, k), ry = lerp(300, 70, k), cx = ex + (o.inside === false ? lerp(0, 420, k) : 0);
  g.fillStyle = 'rgba(255,170,60,.12)'; g.beginPath(); g.ellipse(cx, ey, rx, ry, -.15, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,190,90,.8)'; g.lineWidth = 4; g.setLineDash([16, 12]); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 70; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / 70); g.fillStyle = 'rgba(255,210,140,.6)'; g.fillRect(cx + Math.cos(a) * r * rx * .95 - 2, ey + Math.sin(a) * r * ry * .95 - 2, 4, 4); }
  g.fillStyle = '#2a6ab0'; g.beginPath(); g.arc(ex, ey, 46, 0, TAU); g.fill(); g.fillStyle = '#3f8a4a'; ell(ex - 10, ey - 10, 20, 14); g.fill(); T('ЗЕМЛЯ', ex, ey + 90, 40, { shadow: false });
  T(o.label || 'ГДЕ МОЖЕТ БЫТЬ КАМЕНЬ', 960, 150, 60, { fill: '#ffd23f' }); }

// ---------- открытая страница новых объектов; o.removed — строка исчезает
export function webPage(t, lt, o = {}) { const g = c(); g.fillStyle = '#1b2130'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(960, 540); rr(-640, -420, 1280, 840, 18); g.fillStyle = '#f3f5f8'; g.fill(); g.fillStyle = '#d9dee8'; g.fillRect(-640, -420, 1280, 70); g.fillStyle = '#fff'; rr(-520, -400, 900, 34, 17); g.fill(); txt('neo-objects.org/new', -500, -383, 24, '#667', 'left', 'sans-serif');
  txt('НОВЫЕ ОБЪЕКТЫ · ОТКРЫТЫЙ ДОСТУП', 0, -290, 48, '#1a2a44');
  const rows = ['2026 RK', '2026 RL', '2026 RM', '2026 RQ', '2026 RS', '2026 RT'];
  rows.forEach((r, i) => { let y = -200 + i * 90; const rm = o.removed && i === 3 ? ap(lt, o.removed, .6) : 0; const gone = o.removed && i > 3 ? -90 * ap(lt, o.removed + .4, .5) : 0; y += gone;
    if (o.removed && i === 3 && rm >= 1) return; g.save(); g.globalAlpha = 1 - rm;
    g.fillStyle = i === 3 && o.mark ? 'rgba(255,80,60,.25)' : i % 2 ? '#e8ecf2' : '#fff'; g.fillRect(-560, y - 36, 1120, 72); txt(r, -520, y, 38, '#223', 'left', 'monospace'); txt(i === 3 ? '1 : 25' : '0', 500, y, 38, i === 3 ? '#c0302a' : '#223', 'right', 'monospace');
    if (rm > 0) { g.strokeStyle = '#c0302a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-560, y); g.lineTo(-560 + 1120 * Math.min(1, rm * 2), y); g.stroke(); } g.restore(); });
  g.restore(); }

// ---------- документ: заголовок, строки, подпись (sign — время начала росчерка)
export function doc(t, lt, title, lines, o = {}) { const g = c(); g.fillStyle = o.bg || '#20242c'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(960, 540 + (1 - eOut(clamp(lt / .5))) * 260); g.rotate(o.rot ?? -.025); rr(-480, -460, 960, 920, 6); g.fillStyle = o.paper || '#f1ede2'; g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.stroke();
  txt(title, 0, -380, 46, '#1a1c22'); g.fillStyle = 'rgba(30,30,40,.25)'; for (let i = 0; i < 9; i++) g.fillRect(-400, -300 + i * 44, i % 3 === 2 ? 520 : 800, 12);
  lines.forEach((s, i) => txt(s, 0, 140 + i * 64, 44, '#1a1c22'));
  if (o.sign != null) { const k = ap(lt, o.sign, 1.1); g.strokeStyle = '#1b3a9a'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 60 * k; i++) { const u = i / 60, x = -150 + u * 300, y = 360 + Math.sin(u * 22) * 22 * (1 - u * .5) - u * 20; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = 'rgba(30,30,40,.5)'; g.fillRect(-200, 395, 400, 3); }
  if (o.stamp != null && lt > o.stamp) { const k = spring(lt, o.stamp, 4, .5); g.save(); g.translate(230, 300); g.rotate(-.25); g.scale(1.6 - .6 * k, 1.6 - .6 * k); g.strokeStyle = '#c0302a'; g.lineWidth = 8; rr(-170, -60, 340, 120, 14); g.stroke(); txt(o.stampText || 'СЕКРЕТНО', 0, 4, 64, '#c0302a'); g.restore(); }
  g.restore(); }

// ---------- видеозвонок: сетка окон с тёмными силуэтами-«должностями»
export function videoCall(t, lt, o = {}) { const g = c(); g.fillStyle = '#0d1016'; g.fillRect(0, 0, W, H);
  const cells = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]; cells.forEach(([i, j], n) => { const x = 140 + i * 560, y = 110 + j * 420; rr(x, y, 520, 380, 16); g.fillStyle = '#1a1f2a'; g.fill();
    if (n === 4 && o.me) { g.save(); rr(x, y, 520, 380, 16); g.clip(); hero(x + 260, y + 170 + 4.95 * 90, 90, { view: 'front', mood: o.meMood || 'worried', young: false, outfit: 'jacket', blink: 0 }); g.restore(); txt('ВЫ', x + 30, y + 350, 28, '#9ab', 'left'); return; }
    g.fillStyle = '#05070b'; g.beginPath(); g.arc(x + 260, y + 170, 70, 0, TAU); g.fill(); rr(x + 150, y + 250, 220, 160, 60); g.fill(); g.fillStyle = '#556'; g.fillRect(x + 26, y + 336, 160, 18);
    if (o.speak === n) { g.strokeStyle = '#3ac06a'; g.lineWidth = 6; rr(x, y, 520, 380, 16); g.stroke(); } });
  g.fillStyle = '#c0302a'; g.beginPath(); g.arc(960, 1000, 34, 0, TAU); g.fill(); }

// ---------- список-карточка: заголовок + пункты, hl — подсветка, cross — зачёркнутые
export function list(t, lt, title, items, o = {}) { infoBg(t, o.bg || '#101a2a'); T(title, 960, 170, 74, { fill: UI.key });
  items.forEach((s, i) => { const k = spring(lt, .3 + i * (o.gap ?? .45), 3, .5); if (lt < .3 + i * (o.gap ?? .45)) return; const y = 330 + i * (o.step || 120), hl = o.hl === i;
    T(s, 960, y, o.size || 64, { fill: hl ? '#ffd23f' : o.cross && o.cross.includes(i) ? '#7a8090' : '#fff', scale: .6 + .4 * k });
    if (o.cross && o.cross.includes(i)) ln([[660, y], [1260, y]], 8, '#ff5a40'); }); }

// ---------- деньги: строки с суммами и итог
export function money(t, lt, rows, total, o = {}) { infoBg(t, '#0c1a12'); T(o.title || 'ЧТО ЕСТЬ', 960, 150, 70, { fill: UI.key });
  rows.forEach(([a, b], i) => { if (lt < .3 + i * .6) return; const k = spring(lt, .3 + i * .6, 3, .5), y = 300 + i * 110; T(a, 520, y, 56, { align: 'left', scale: .7 + .3 * k }); T(b, 1400, y, 60, { align: 'right', fill: '#7dff9a', scale: .7 + .3 * k }); });
  if (total && lt > .3 + rows.length * .6) { const y = 330 + rows.length * 110; ln([[500, y - 40], [1420, y - 40]], 4, '#7dff9a'); big(lt, .3 + rows.length * .6, total, 960, y + 40, 96, { fill: '#7dff9a' }); } }

// ---------- УФ-индекс: шкала, бегунок к value
export function uv(t, lt, value, o = {}) { infoBg(t, '#1a0d08'); const x = 760, y0 = 900, y1 = 140, max = o.max || 55, yv = v => lerp(y0, y1, v / max);
  for (let v = 0; v < max; v += .5) { const col = v < 3 ? '#4caf50' : v < 6 ? '#f3d23a' : v < 8 ? '#f39a2a' : v < 11 ? '#e8452c' : '#9a3ab8'; g2(col, x, yv(v + .5), yv(v)); }
  function g2(col, x, ya, yb) { const g = c(); g.fillStyle = col; g.fillRect(x - 50, ya, 100, yb - ya + 1); }
  [0, 11, 20, 50].filter(v => v <= max).forEach(v => { T(String(v), x - 90, yv(v), 44, { align: 'right', shadow: false }); });
  T('11 = ЭКСТРЕМАЛЬНЫЙ', x + 90, yv(11), 46, { align: 'left', fill: '#ff8a6a' });
  const cur = lerp(0, value, eOut(clamp(lt / (o.d || 2)))); const g = c(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 70, yv(cur)); g.lineTo(x - 110, yv(cur) - 22); g.lineTo(x - 110, yv(cur) + 22); g.closePath(); g.fill();
  big(lt, (o.d || 2) * .9, (o.label || '') + Math.round(value), 1360, 520, 150, { fill: '#ffd23f' }); T('УФ-ИНДЕКС', 960, 80 + 0, 54, { fill: '#fff' }); }

// ---------- разрез удара в океан: k 0..1 (вход, кратер до дна, кольцо воды, обрушение)
export function impactSection(t, lt, o = {}) { const g = c(), k = clamp(lt / (o.d || 6));
  const sky = g.createLinearGradient(0, 0, 0, 520); sky.addColorStop(0, '#8fb8dc'); sky.addColorStop(1, '#e8dcc0'); g.fillStyle = sky; g.fillRect(0, 0, W, 520);
  const sea = 520, floor = 860; const cav = clamp((k - .15) / .25), ring = clamp((k - .3) / .3), fall = clamp((k - .62) / .35);
  const cw = 520 * eOut(cav) * (1 - .5 * fall), depth = (floor - sea) * eOut(cav) * (1 - fall * .8);
  g.fillStyle = '#5a4a3a'; g.fillRect(0, floor, W, H - floor); g.fillStyle = '#7a6650'; g.fillRect(0, floor, W, 14);
  g.fillStyle = '#1f5a8a'; g.beginPath(); g.moveTo(0, sea); const rh = 360 * Math.sin(Math.PI * ring) * (1 - fall * .6), rw = cw + 90;
  g.lineTo(960 - rw - 160, sea); g.quadraticCurveTo(960 - rw - 40, sea - rh * 1.1, 960 - rw, sea - rh); g.lineTo(960 - cw, sea - rh * .3); g.quadraticCurveTo(960 - cw * .7, sea + depth, 960, sea + depth); g.quadraticCurveTo(960 + cw * .7, sea + depth, 960 + cw, sea - rh * .3); g.lineTo(960 + rw, sea - rh); g.quadraticCurveTo(960 + rw + 40, sea - rh * 1.1, 960 + rw + 160, sea);
  g.lineTo(W, sea); g.lineTo(W, floor); g.lineTo(0, floor); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, sea - 4, 960 - rw - 160, 6); g.fillRect(960 + rw + 160, sea - 4, W, 6);
  if (k < .17) { const u = k / .17; rock(lerp(1500, 960, u), lerp(-80, sea, u), 40, u * 2, { hot: 1, glow: .6 }); g.strokeStyle = 'rgba(255,200,140,.6)'; g.lineWidth = 30; g.beginPath(); g.moveTo(lerp(1500, 960, u) + 200, lerp(-80, sea, u) - 120); g.lineTo(lerp(1500, 960, u), lerp(-80, sea, u)); g.stroke(); }
  if (k > .14 && k < .3) { const u = (k - .14) / .16; glow(960, sea, 900 * u, '#fff4d0', .9 * (1 - u)); }
  if (cav > .9 && fall < .3) T('ДНО ОКЕАНА', 960, floor - 40, 42, { fill: '#ffd23f' });
  if (ring > .4 && fall < .5) { T('≈ 1 КМ', 960 + rw + 230, sea - rh * .9, 54, { fill: '#fff' }); ln([[960 + rw + 120, sea], [960 + rw + 120, sea - rh]], 4, '#fff'); }
  if (cav > .6) T('20 КМ', 960, sea - 40 - (ring > .4 ? rh * .5 : 0) - 30, 50, { fill: '#fff', alpha: 1 - fall }); }

// ---------- отклонение: ракета/заряд у камня, вспышка, испарение, стрелка толчка
export function deflect(t, lt, o = {}) { const g = c(); g.fillStyle = '#02030a'; g.fillRect(0, 0, W, H); starField(t, 0, 0, W, H, { n: 240, a: .7 });
  const fl = o.flash ?? 1.2; const mx = lerp(-100, 900, clamp(lt / fl)), my = lerp(300, 470, clamp(lt / fl));
  if (lt < fl) { g.fillStyle = '#ddd'; g.save(); g.translate(mx, my); g.rotate(.17); g.fillRect(-40, -8, 80, 16); g.fillStyle = '#ffb04a'; g.beginPath(); g.moveTo(-40, -6); g.lineTo(-90 - Math.random() * 0, 0); g.lineTo(-40, 6); g.fill(); g.restore(); }
  const rx = 1100, ry = 540; const push = clamp((lt - fl - .4) / 3) * 26;
  if (lt > fl) { const u = lt - fl; glow(940, 480, 600 * Math.min(1, u * 4), '#ffffff', Math.max(0, 1 - u * .7)); }
  if (lt > fl + .2) { const u = clamp((lt - fl - .2) / 2); for (let i = 0; i < 30; i++) { const a = Math.PI + (i / 30 - .5) * 1.4, r = 60 + u * 360 * (.6 + .4 * Math.sin(i * 7)); g.fillStyle = `rgba(255,190,120,${.35 * (1 - u * .6)})`; g.beginPath(); g.arc(rx + push - 100 + Math.cos(a) * r, ry + Math.sin(a) * r * .6, 18 + u * 30, 0, TAU); g.fill(); } }
  rock(rx + push, ry, 150, .3, { hot: lt > fl ? clamp(1 - (lt - fl) / 4) : 0 });
  if (lt > fl + 1) { const u = ap(lt, fl + 1, .6); g.save(); g.globalAlpha = u; ln([[rx + 260, ry], [rx + 420, ry]], 10, '#7dff9a'); g.fillStyle = '#7dff9a'; g.beginPath(); g.moveTo(rx + 450, ry); g.lineTo(rx + 410, ry - 24); g.lineTo(rx + 410, ry + 24); g.fill(); g.restore(); T(o.label || '≈ 2 СМ/С', rx + 360, ry + 90, 54, { fill: '#7dff9a', alpha: u }); } }

// ---------- скорость Земли: Земля едет вправо, камень опаздывает на минуту — точка удара сдвигается
export function earthSpeed(t, lt, o = {}) { const g = c(); infoBg(t, '#0a1020'); ln([[100, 600], [1820, 600]], 3, 'rgba(255,255,255,.3)');
  const ex = lerp(500, 1300, clamp(lt / (o.d || 4))); g.fillStyle = '#2a6ab0'; g.beginPath(); g.arc(ex, 600, 150, 0, TAU); g.fill(); g.fillStyle = '#3f8a4a'; ell(ex - 30, 560, 60, 40); g.fill(); ell(ex + 50, 650, 50, 34); g.fill();
  ln([[ex + 170, 600], [ex + 280, 600]], 8, '#7dff9a'); T('30 КМ/С', ex + 330, 540, 50, { fill: '#7dff9a' });
  T(o.label || 'СВОЯ ШИРИНА ЗА 7 МИНУТ', 960, 200, 66, { fill: UI.key }); }

// ---------- DART: маленький камень и наш, сравнение
export function dart(t, lt, o = {}) { const g = c(); g.fillStyle = '#03040a'; g.fillRect(0, 0, W, H); starField(t, 0, 0, W, H, { n: 200, a: .6 });
  rock(420, 560, 40, .2); T('ДИМОРФ · 160 М', 420, 700, 44, { fill: '#9fe0ff' }); T('«ДАРТ»: −32 МИНУТЫ ОРБИТЫ', 420, 800, 40, { fill: '#fff' });
  if (lt < 1.2) { const u = lt / 1.2; g.fillStyle = '#ddd'; g.fillRect(lerp(60, 360, u), 545, 30, 14); } else glow(400, 560, 120, '#ffffff', Math.max(0, 1 - (lt - 1.2) * 2));
  if (lt > 1.6) { const k = spring(lt, 1.6, 2.5, .5); rock(1250, 540, 260 * (.4 + .6 * k), .5); T('ТВОЙ КАМЕНЬ · ~1 КМ', 1250, 900, 54, { fill: '#ffd23f' }); T('В СОТНИ РАЗ ТЯЖЕЛЕЕ', 1250, 980 - 0, 46, { fill: '#ff8a6a', alpha: ap(lt, 2.3) }); } }

// ---------- шкала времени: что нужно (10 лет) и что есть (30 дней)
export function timeline(t, lt, o = {}) { infoBg(t, '#0e1424'); const a = ap(lt, .2, 1.2), b = ap(lt, 1.2, .6);
  T('УВИДЕЛИ ЗА', 960, 200, 60, {}); const g = c(); g.fillStyle = '#ff5a40'; g.fillRect(200, 380, 1520 * (30 / 3650) * 6 * a, 70); T('30 ДНЕЙ', 300, 340, 56, { fill: '#ff8a6a', align: 'left' });
  if (b > 0) { g.fillStyle = '#7dff9a'; g.fillRect(200, 620, 1520 * b, 70); T('НАДО БЫЛО ЗА 10 ЛЕТ', 200, 580, 56, { fill: '#7dff9a', align: 'left' }); } }

// ---------- вопрос зрителю
export function question(t, lt, q, sub) { infoBg(t, '#1a1030'); big(lt, .1, q, 960, 440, 92, { fill: '#fff' }); if (sub) big(lt, .7, sub, 960, 620, 64, { fill: UI.key });
  if (lt > 1.2) { const g = c(); g.save(); g.translate(960, 820); g.globalAlpha = ap(lt, 1.2); rr(-360, -54, 720, 108, 54); g.fillStyle = '#e8452c'; g.fill(); T('ПИШИ В КОММЕНТАРИЯХ', 0, 4, 46, { shadow: false }); g.restore(); } }

// ---------- телевизор: ведущий + плашка
export function tv(t, lt, head, sub, o = {}) { const g = c(); g.fillStyle = o.room || '#2a2420'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(960, 500); rr(-760, -430, 1520, 860, 20); g.fillStyle = '#0a0a0c'; g.fill(); rr(-730, -400, 1460, 800, 8); g.fillStyle = o.screen || '#1a2a4a'; g.fill(); g.clip();
  const gr = g.createLinearGradient(0, -400, 0, 400); gr.addColorStop(0, '#24406e'); gr.addColorStop(1, '#0e1a30'); g.fillStyle = gr; g.fillRect(-730, -400, 1460, 800);
  if (o.map) { g.save(); g.translate(-960 + 0, -540); g.scale(1, 1); map(t, lt, o.map); g.restore(); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-730, -400, 1460, 800); }
  else if (o.anchor !== false) { hero(o.ax ?? 300, -150 + 4.95 * 150, 150, { view: 'front', young: !!o.fem, hairStyle: o.fem ? 'bob' : undefined, outfit: 'jacket', colors: { jacket: '#2a2e3a', jacketSh: '#1c1f28', hair: o.fem ? '#3a2a20' : '#55585f' }, mood: o.mood || 'stern', blink: 0 });
    if (o.inset) { rr(-640, -320, 620, 380, 10); g.fillStyle = '#0a1426'; g.fill(); o.inset(t, lt); } }
  g.fillStyle = '#c0302a'; g.fillRect(-730, 200, 1460, 90); T(head, -700, 245, 54, { align: 'left', shadow: false }); g.fillStyle = '#e8ecf4'; g.fillRect(-730, 290, 1460, 60);
  g.font = '34px Anton'; g.fillStyle = '#1a1c22'; g.textBaseline = 'middle'; g.textAlign = 'left'; const off = (lt * 160) % 2400; g.fillText(sub, -700 - off + 1460, 320); g.fillText(sub, -700 - off + 1460 + 2400, 320);
  if (o.live !== false) { rr(520, -370, 170, 56, 8); g.fillStyle = '#c0302a'; g.fill(); T('ПРЯМОЙ ЭФИР', 605, -340, 26, { shadow: false }); }
  g.restore(); }

// ---------- сейсмограф
export function seismo(t, lt, o = {}) { const g = c(); g.fillStyle = '#efeadc'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 2; for (let y = 80; y < H; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const hit = o.hit ?? 1.2; g.strokeStyle = '#1a2a6a'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= 1500; x += 3) { const tt = lt - (1500 - x) / 600; let a = 6 * noise1(x * .2, 3); if (tt > hit) a += 260 * Math.exp(-(tt - hit) * 1.3) * Math.sin(tt * 40) * noise1(tt * 9, 1); g.lineTo(x + 200, 540 + a); } g.stroke();
  g.fillStyle = '#444'; g.fillRect(1700, 520, 160, 40); txt(o.label || 'СЕЙСМОГРАФ · АРГЕНТИНА', 960, 120, 60, '#1a1c22'); }

// ---------- озон: Земля с тонкой оболочкой, лучи УФ проходят
export function ozone(t, lt, o = {}) { const g = c(); g.fillStyle = '#03050c'; g.fillRect(0, 0, W, H); starField(t, 0, 0, W, H, { n: 150, a: .5 });
  const k = clamp(lt / (o.d || 3)), th = lerp(40, 14, k * (o.thin ?? 1)), ex = 960, ey = 640, R = 300;
  g.strokeStyle = `rgba(120,200,255,${.55 - .25 * k})`; g.lineWidth = th; g.beginPath(); g.arc(ex, ey, R + 30, 0, TAU); g.stroke();
  g.fillStyle = '#2a6ab0'; g.beginPath(); g.arc(ex, ey, R, 0, TAU); g.fill(); g.fillStyle = '#3f8a4a'; ell(ex - 80, ey - 60, 120, 80, .3); g.fill(); ell(ex + 110, ey + 90, 100, 60); g.fill();
  for (let i = 0; i < 7; i++) { const x = 520 + i * 150, pass = i / 7 < .25 + .75 * k; const yEnd = pass ? ey - R * Math.sqrt(Math.max(0, 1 - ((x - ex) / R) ** 2)) : ey - R - 40;
    ln([[x - 60, 60], [x, yEnd]], 6, pass ? '#c060ff' : 'rgba(192,96,255,.4)'); if (!pass) { g.fillStyle = 'rgba(120,200,255,.8)'; g.beginPath(); g.arc(x, yEnd, 10, 0, TAU); g.fill(); } }
  T(o.label || 'ОЗОНОВЫЙ СЛОЙ', 960, 150, 64, { fill: '#9fe0ff' }); if (k > .5) T('−50%', 1500, 500, 110, { fill: '#c060ff', alpha: (k - .5) * 2 }); }

// ---------- письмо/записка от Ирины Павловны
export function email(t, lt, from, lines) { const g = c(); g.fillStyle = '#0d1016'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(960, 520); rr(-700, -380, 1400, 760, 20); g.fillStyle = '#f6f7fa'; g.fill(); g.fillStyle = '#e1e6ee'; g.fillRect(-700, -380, 1400, 120);
  txt('От: ' + from, -640, -320, 40, '#1a1f2b', 'left', 'sans-serif'); txt('Тема: (без темы)', -640, -270, 32, '#667', 'left', 'sans-serif');
  g.font = '56px Caveat'; lines.forEach((s, i) => { const k = clamp((lt - .5 - i * 1.2) / .9); if (k <= 0) return; g.fillStyle = '#1a1f2b'; g.textAlign = 'left'; g.fillText(s.slice(0, Math.ceil(s.length * k)), -620, -120 + i * 110); }); g.restore(); }

// ---------- барометр (стрелка прыгает)
export function baro(t, lt, o = {}) { const g = c(); g.fillStyle = '#6b4a30'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.15)'; for (let x = 0; x < W; x += 120) g.fillRect(x, 0, 4, H);
  const cx = 960, cy = 520, R = 330; g.fillStyle = '#c9a050'; g.beginPath(); g.arc(cx, cy, R + 40, 0, TAU); g.fill(); g.fillStyle = '#f3ecd8'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
  for (let i = 0; i <= 40; i++) { const a = -Math.PI * 1.25 + i / 40 * Math.PI * 1.5; ln([[cx + Math.cos(a) * R * .85, cy + Math.sin(a) * R * .85], [cx + Math.cos(a) * R * (i % 5 ? .92 : .78), cy + Math.sin(a) * R * (i % 5 ? .92 : .78)]], i % 5 ? 3 : 6, '#222'); }
  txt('ДАВЛЕНИЕ', cx, cy + 140, 44, '#333'); const j = o.jump ?? 1, u = lt - j; let a = -Math.PI / 2; if (u > 0) a += .5 * Math.exp(-u * 1.5) * Math.sin(u * 9) + .05 * Math.exp(-u);
  ln([[cx, cy], [cx + Math.cos(a) * R * .8, cy + Math.sin(a) * R * .8]], 10, '#8a1a12'); g.fillStyle = '#222'; g.beginPath(); g.arc(cx, cy, 22, 0, TAU); g.fill(); }

// ---------- запуск ракеты с Восточного (ночь, факел) k 0..1
export function launch(t, lt, o = {}) { const g = c(); const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0a1024'); sky.addColorStop(1, '#2a3050'); g.fillStyle = sky; g.fillRect(0, 0, W, H); starField(t, 0, 0, W, 700, { n: 160, a: .6 });
  g.fillStyle = '#10141c'; g.fillRect(0, 900, W, 180); for (let i = 0; i < 9; i++) { g.fillStyle = '#0a0d14'; g.beginPath(); g.moveTo(i * 240 - 60, 900); g.lineTo(i * 240 + 60, 840 - (i % 3) * 20); g.lineTo(i * 240 + 180, 900); g.fill(); }
  const k = clamp((lt - (o.go ?? .6)) / 4), y = 880 - 1200 * k * k; g.fillStyle = '#2a2e38'; g.fillRect(1100, 520, 30, 380); for (let i = 0; i < 8; i++) ln([[1100, 540 + i * 45], [1130, 560 + i * 45]], 3, '#4a505c');
  if (lt > (o.go ?? .6)) { glow(960, y + 40, 700, '#ffb060', .5); for (let i = 0; i < 26; i++) { const u = (i / 26 + lt * .8) % 1; g.fillStyle = `rgba(220,210,200,${.35 * (1 - u)})`; g.beginPath(); g.arc(960 + Math.sin(i * 7) * 120 * u, Math.min(900, y + 100 + u * 380), 40 + u * 120, 0, TAU); g.fill(); } }
  g.save(); g.translate(960, y); g.fillStyle = '#e8eaee'; g.fillRect(-26, -300, 52, 300); g.fillStyle = '#c9ccd2'; g.fillRect(-58, -170, 26, 170); g.fillRect(32, -170, 26, 170); g.beginPath(); g.moveTo(-26, -300); g.lineTo(0, -370); g.lineTo(26, -300); g.fill();
  if (lt > (o.go ?? .6)) { g.fillStyle = '#fff2c0'; g.beginPath(); g.moveTo(-40, 0); g.lineTo(0, 120 + Math.sin(lt * 40) * 15); g.lineTo(40, 0); g.fill(); } g.restore(); }

// ---------- календарь: дата перелистывается (для «часы отматываются»)
export function clock(t, lt, from, to, o = {}) { infoBg(t, '#101828'); const k = eIO(clamp((lt - .4) / 1.6)); const g = c();
  g.save(); g.translate(960, 500); g.fillStyle = '#f3f5f8'; g.beginPath(); g.arc(0, 0, 300, 0, TAU); g.fill(); g.strokeStyle = '#1a1f2b'; g.lineWidth = 12; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ln([[Math.cos(a) * 250, Math.sin(a) * 250], [Math.cos(a) * 280, Math.sin(a) * 280]], 8, '#1a1f2b'); }
  const hrs = lerp(from, to, k), ah = (hrs / 12) * TAU - Math.PI / 2, am = (hrs % 1) * TAU - Math.PI / 2; ln([[0, 0], [Math.cos(ah) * 160, Math.sin(ah) * 160]], 16, '#1a1f2b'); ln([[0, 0], [Math.cos(am) * 230, Math.sin(am) * 230]], 9, '#c0302a'); g.restore();
  T(o.label || '−15 ЧАСОВ', 960, 920, 80, { fill: UI.key, alpha: ap(lt, 1) }); }

// ---------- кольца ударной волны вокруг точки удара на карте (k 0..1 по времени)
export const blastRings = (k, n = 3) => Array.from({ length: n }, (_, i) => ({ p: PLACES.imp, r: Math.max(0, k * 180 - i * 8), a: .7 - i * .2, col: '#ffffff', lw: 6 - i }));
