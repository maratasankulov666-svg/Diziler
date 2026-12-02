// Предметы и инфографика части 2 ep04: ключ Холта, фото с камеры, лампы, рубильники, вопросные карточки с иконкой комментария, топливо/18 месяцев/8 месяцев,
// выбор «теплица или больница», карта Исландии, кнопка подписки. Каждая функция рисует кадр или оверлей; lt — время от начала плана, d — длина.
import { S, TAU, clamp, lerp, inv, eIO, eOut, eIn, rnd, noise1, fbm1, spring, wobble, ell, rr, rgba, mixC, glow, stars, snow, motes, hero, outlined, pill, UI, countUp, fmt, CAST, beam, darkness, puff } from './kit.js';
import { drawStick } from '../../styles/stick/stickman.js';
import { W, H, INK, vgrad, pool, cone, steam, glint, shadowOn, waveform, radioBox, storeDoorArt, camFrame, breathPuff, frostEdge, snowGround, sky } from './loc2.js';

const T = (s, x, y, size, o = {}) => outlined(s, x, y, size, { sw: .1, ...o });
const fade = (lt, d, a = .2, b = .2) => clamp(lt / a) * clamp((d - lt) / b);
const bgGrad = (a, b) => vgrad(0, H, a, b);

// ------------------------------------------------------------------ лица и крупные планы
export function faceCU(t, who, cx, cy, R, o = {}) {   // крупный план лица стикмена: центр головы (cx,cy), радиус R
  const c = S.c, O = typeof who === 'string' ? CAST[who] : who, Y = cy + R * 4.95; c.save(); if (o.rot) { c.translate(cx, cy); c.rotate(o.rot); c.translate(-cx, -cy); }
  drawStick(c, cx, Y, R, { outfit: O, mood: o.mood || 'neutral', look: o.look || [0, 0], blink: o.blink || 0, tilt: o.tilt, armL: o.armL, armR: o.armR, ponySw: Math.sin(t * 3) * .2 }); c.restore();
  if (o.blue) { c.strokeStyle = '#4a6ad8'; c.lineWidth = R * .1; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - R * .2 + (o.look ? o.look[0] * .6 : 0), cy + R * .48); c.lineTo(cx + R * .2 + (o.look ? o.look[0] * .6 : 0), cy + R * .48); c.stroke(); }
  if (o.frost) { c.fillStyle = 'rgba(235,245,255,.7)'; for (let i = 0; i < 26; i++) { const a = rnd(i, 3) * TAU, r = R * (.5 + rnd(i, 4) * .6); ell(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .9, R * .03, R * .03); c.fill(); } }
}
export function heroCU(t, cx, cy, R, o = {}) { hero(cx, cy + R * 4.95, R, { view: 'front', ...o }); }

// ------------------------------------------------------------------ ключ Холта на цепочке (рисуется после фигуры; (x,y) — ноги, R — радиус головы)
export function holtKey(t, x, y, R, o = {}) {
  const c = S.c, sx = x, sy = y - R * 3.7, sw = Math.sin(t * 1.7 + 1) * R * .05 + (o.sway || 0) * R, kx = sx + sw, ky = sy + R * 1.35;
  c.save(); c.strokeStyle = '#c9ccd2'; c.lineWidth = Math.max(1.5, R * .05); c.beginPath(); c.moveTo(sx - R * .3, sy - R * .05); c.quadraticCurveTo(sx - R * .25 + sw * .3, ky - R * .2, kx, ky); c.quadraticCurveTo(sx + R * .25 + sw * .3, ky - R * .2, sx + R * .3, sy - R * .05); c.stroke();
  c.fillStyle = '#e8b923'; c.strokeStyle = INK; c.lineWidth = Math.max(1.2, R * .04); c.beginPath(); c.arc(kx, ky + R * .1, R * .13, 0, TAU); c.fill(); c.stroke(); c.fillRect(kx - R * .03, ky + R * .2, R * .06, R * .32); c.fillRect(kx, ky + R * .42, R * .12, R * .06); c.restore();
  glint(t, kx, ky + R * .15, Math.max(.35, R / 30), 2);
}
export function neckChainCU(t, cx, cy, s = 1) {   // крупно: шея/воротник Холта и ключ на цепочке, качается, бликует
  const c = S.c; c.save(); c.translate(cx, cy); c.scale(s, s);
  vgrad(-540, 540, '#10141a', '#1a1f27', -960, 960); c.fillStyle = '#1b1e23'; c.beginPath(); c.moveTo(-330, 540); c.lineTo(-250, -80); c.lineTo(250, -80); c.lineTo(330, 540); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#dcd6cc'; ell(0, -440, 200, 170); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-150, -420); c.lineTo(150, -420); c.lineTo(150, -60); c.lineTo(-150, -60); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d8d8d0'; c.beginPath(); c.moveTo(-200, -60); c.lineTo(0, 120); c.lineTo(200, -60); c.lineTo(110, -90); c.lineTo(0, 10); c.lineTo(-110, -90); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#2a2f38'; c.beginPath(); c.moveTo(0, 20); c.lineTo(36, 200); c.lineTo(0, 420); c.lineTo(-36, 200); c.closePath(); c.fill();
  const sw = Math.sin(t * 1.6) * 16, kx = sw, ky = 400; c.strokeStyle = '#d4d8de'; c.lineWidth = 6; c.beginPath(); c.moveTo(-170, -80); c.quadraticCurveTo(-120, 330, kx, ky); c.quadraticCurveTo(120, 330, 170, -80); c.stroke();
  c.fillStyle = '#e8b923'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(kx, ky + 30, 44, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#0c0e12'; ell(kx, ky + 30, 14, 14); c.fill(); c.fillStyle = '#e8b923'; c.fillRect(kx - 10, ky + 70, 20, 160); c.strokeRect(kx - 10, ky + 70, 20, 160); c.fillRect(kx, ky + 170, 46, 20); c.strokeRect(kx, ky + 170, 46, 20); c.fillRect(kx, ky + 205, 34, 20); c.strokeRect(kx, ky + 205, 34, 20);
  c.restore(); glint(t, cx + (Math.sin(t * 1.6) * 16 + 20) * s, cy + 440 * s, 2.4 * s, 1); shadowOn(cx - 300 * s, cy - 300 * s, 700 * s, .45);
}

// ------------------------------------------------------------------ предметы в руках (prop(c,[x,y],R))
export const clipboardP = (c, [x, y], R) => { c.save(); c.translate(x, y); c.rotate(-.1); c.fillStyle = '#8a6a3a'; c.strokeStyle = INK; c.lineWidth = R * .05; c.fillRect(-R * .1, -R * 1.1, R * 1.0, R * 1.3); c.strokeRect(-R * .1, -R * 1.1, R * 1.0, R * 1.3); c.fillStyle = '#f0ead8'; c.fillRect(0, -R * .98, R * .8, R * 1.1); c.fillStyle = '#9aa'; for (let i = 0; i < 6; i++) c.fillRect(R * .08, -R * .86 + i * R * .16, R * (.4 + (i % 3) * .12), R * .03); c.restore(); };
export const screwdriverP = (c, [x, y], R) => { c.save(); c.translate(x, y); c.rotate(-.9); c.fillStyle = '#d8312b'; c.strokeStyle = INK; c.lineWidth = R * .04; c.beginPath(); c.roundRect(-R * .15, -R * .2, R * .5, R * .4, R * .1); c.fill(); c.stroke(); c.fillStyle = '#c4c9d0'; c.fillRect(R * .35, -R * .05, R * .75, R * .1); c.restore(); };
export const scalpelP = (c, [x, y], R) => { c.save(); c.translate(x, y); c.rotate(-.5); c.fillStyle = '#9aa4b2'; c.strokeStyle = INK; c.lineWidth = R * .03; c.fillRect(-R * .1, -R * .06, R * .7, R * .12); c.beginPath(); c.moveTo(R * .6, -R * .08); c.lineTo(R * 1.0, 0); c.lineTo(R * .6, R * .08); c.closePath(); c.fillStyle = '#e8eef4'; c.fill(); c.stroke(); c.restore(); };
export const rifleP = (c, [x, y], R) => { c.save(); c.translate(x, y); c.rotate(-1.25); c.fillStyle = '#3a4048'; c.strokeStyle = '#c4ccd8'; c.lineWidth = Math.max(1.5, R * .06); c.fillRect(-R * .8, -R * .11, R * 3.1, R * .22); c.strokeRect(-R * .8, -R * .11, R * 3.1, R * .22); c.fillStyle = '#6a4a30'; c.fillRect(-R * .8, -R * .16, R * .95, R * .32); c.strokeRect(-R * .8, -R * .16, R * .95, R * .32); c.fillStyle = '#1a1c20'; c.fillRect(R * .05, R * .02, R * .35, R * .34); c.restore(); };
export const leafP = (c, [x, y], R) => { c.save(); c.translate(x, y - R * .2); c.rotate(-.4); c.fillStyle = '#6ad86a'; c.strokeStyle = '#1e5a2a'; c.lineWidth = R * .05; c.beginPath(); c.ellipse(0, 0, R * .42, R * .26, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-R * .4, 0); c.lineTo(R * .3, 0); c.stroke(); c.restore(); };
export const bowlP = (c, [x, y], R) => { c.save(); c.translate(x, y - R * .1); c.fillStyle = '#d8d2c0'; c.strokeStyle = INK; c.lineWidth = R * .05; c.beginPath(); c.moveTo(-R * .4, 0); c.lineTo(R * .4, 0); c.quadraticCurveTo(R * .35, R * .4, 0, R * .42); c.quadraticCurveTo(-R * .35, R * .4, -R * .4, 0); c.fill(); c.stroke(); c.fillStyle = '#c0762a'; c.fillRect(-R * .36, -R * .05, R * .72, R * .08); c.restore(); };
export const lampP = col => (c, [x, y], R) => { c.save(); c.translate(x, y); c.fillStyle = '#2a2f38'; c.strokeStyle = INK; c.lineWidth = R * .04; c.fillRect(-R * .8, -R * .1, R * 1.6, R * .22); c.fillStyle = col; c.fillRect(-R * .72, R * .1, R * 1.44, R * .08); c.restore(); glow(x, y + R * .2, R * 2, col, .5); };
export const torchP = (c, [x, y], R) => { c.save(); c.translate(x, y); c.fillStyle = '#1a1c20'; c.fillRect(-R * .15, -R * .2, R * .5, R * .4); c.fillStyle = '#ffe9a0'; c.fillRect(R * .35, -R * .26, R * .12, R * .52); c.restore(); };

// ------------------------------------------------------------------ значки
const bulb = (x, y, s, on, col = '#ffe9a0') => { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); if (on) glow(0, -30, 150, col, .6 * on);
  c.fillStyle = mixC('#3a3f48', col, on); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(0, -30, 56, Math.PI * .8, Math.PI * .2); c.lineTo(22, 30); c.lineTo(-22, 30); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#7a828c'; c.fillRect(-24, 30, 48, 34); c.strokeRect(-24, 30, 48, 34); c.restore(); };
const personIcon = (x, y, s, col, a = 1) => { const c = S.c; c.save(); c.globalAlpha *= a; c.fillStyle = col; ell(x, y - 7.5 * s, 3.6 * s, 3.6 * s); c.fill(); c.beginPath(); c.roundRect(x - 3.8 * s, y - 3.5 * s, 7.6 * s, 7 * s, 2 * s); c.fill(); c.fillRect(x - 3 * s, y + 3 * s, 2.4 * s, 5 * s); c.fillRect(x + .6 * s, y + 3 * s, 2.4 * s, 5 * s); c.restore(); };
const cross = (x, y, s, a = 1, col = '#ff3a2a', w = 22) => { const c = S.c; c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 90 * s, y - 90 * s); c.lineTo(x + 90 * s, y + 90 * s); c.moveTo(x + 90 * s, y - 90 * s); c.lineTo(x - 90 * s, y + 90 * s); c.stroke(); c.restore(); };
const commentIcon = (x, y, s, t, dots = true) => { const c = S.c, k = 1 + .06 * Math.sin(t * 5); c.save(); c.translate(x, y); c.scale(s * k, s * k); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.roundRect(-90, -70, 180, 120, 28); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-40, 48); c.lineTo(-62, 92); c.lineTo(0, 48); c.closePath(); c.fill(); c.stroke(); c.fillRect(-42, 38, 44, 14);
  if (dots) for (let i = 0; i < 3; i++) { c.fillStyle = i === Math.floor(t * 3) % 3 ? UI.hot : '#7a828c'; ell(-40 + i * 40, -10, 11, 11 + 4 * (i === Math.floor(t * 3) % 3 ? 1 : 0)); c.fill(); } c.restore(); };

// ------------------------------------------------------------------ карточки правил Холта
export function ruleCard(t, lt, d, n, l1, l2, icon) {
  const c = S.c; bgGrad('#0b1016', '#171d27'); const k = spring(lt, .08, 2.6, .4), sh = lt > .1 && lt < .4 ? Math.sin(lt * 90) * 8 * (1 - (lt - .1) / .3) : 0;
  c.save(); c.translate(sh, 0); c.fillStyle = '#1a2029'; c.beginPath(); c.moveTo(1180, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(1000, H); c.closePath(); c.fill(); c.restore();
  const O = CAST.holt, R = 230; drawStick(c, 1560 + Math.sin(t * .6) * 6, 520 + R * 4.95 + 40, R, { outfit: O, mood: 'neutral', armL: [.14, .05], armR: [-.14, -.05] }); shadowOn(1560, 380, 520, .6); shadowOn(1560, 700, 700, .35);
  T('RULE', 430, 250, 190, { fill: '#fff', scale: .5 + .5 * k, alpha: clamp(lt * 8) }); T(String(n), 790, 250, 260, { fill: UI.hot, scale: .4 + .6 * k, alpha: clamp(lt * 8) });
  const L1 = l1.slice(0, Math.floor(clamp((lt - .35) / .5) * l1.length)); T(L1, 120, 520, 92, { align: 'left', fill: UI.key }); if (l2) T(l2.slice(0, Math.floor(clamp((lt - .9) / .5) * l2.length)), 120, 640, 78, { align: 'left' });
  icon(t, lt, 500, 840);
}
export const iconLight = (t, lt, x, y) => { const k = clamp((lt - 1.0) / .5); for (let i = 0; i < 4; i++) { bulb(x - 300 + i * 200, y, .8, i === 0 ? k : 0, i === 0 ? '#c8ffb0' : '#ffe9a0'); if (i) cross(x - 300 + i * 200, y - 20, .5, clamp((lt - 1.2 - i * .12) * 5)); } const c = S.c; c.fillStyle = '#58d86a'; ell(x - 300, y - 28, 9, 12); c.fill(); outlined('GREENHOUSE', x - 300, y + 95, 36, { fill: '#9aff9a', sw: .12, alpha: k }); };
export const iconGate = (t, lt, x, y) => { const c = S.c, k = clamp((lt - 1.0) / .4); c.save(); c.globalAlpha = k; c.strokeStyle = '#a9b4c6'; c.lineWidth = 8; c.strokeRect(x - 150, y - 150, 300, 180); for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x - 150 + i * 50, y - 150); c.lineTo(x - 150 + i * 50, y + 30); c.stroke(); } c.restore(); personIcon(x - 220, y + 10, 5, '#e8e2d0', k); personIcon(x - 280, y + 10, 5, '#e8e2d0', k); cross(x, y - 60, 1.3, clamp((lt - 1.4) * 4)); outlined('AFTER TODAY', x, y + 70, 40, { fill: '#fff', sw: .12, alpha: k }); };
export const iconFuel = (t, lt, x, y) => { const c = S.c, k = clamp((lt - 1.0) / .4); c.save(); c.globalAlpha = k; c.fillStyle = '#e8e2d0'; c.fillRect(x - 130, y - 160, 220, 260); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(x - 130, y - 160, 220, 260); c.strokeStyle = '#ff6a2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 100, y + 40); for (let i = 1; i < 6; i++) c.lineTo(x - 100 + i * 36, y + 40 - i * 22 + (i % 2) * 24); c.stroke(); c.fillStyle = '#e8b923'; c.fillRect(x + 20, y + 20, 110, 90); c.strokeRect(x + 20, y + 20, 110, 90); c.strokeStyle = '#e8b923'; c.lineWidth = 12; c.beginPath(); c.arc(x + 75, y + 20, 34, Math.PI, TAU); c.stroke(); c.restore();
  outlined('ONLY HOLT', x + 330, y - 40, 56, { fill: UI.hot, sw: .12, alpha: k, scale: 1 + .06 * Math.sin(t * 6) }); };

// ------------------------------------------------------------------ вопрос зрителям с иконкой комментария (карточка на весь экран, субтитры внизу свободны)
export function questionCard(t, lt, d, lines, o = {}) {
  const c = S.c; bgGrad(o.a || '#0a0f1a', o.b || '#1a2236'); for (let i = 0; i < 9; i++) { const ph = (lt * .12 + rnd(i, 3)) % 1, x = rnd(i, 4) * W, y = H + 80 - ph * (H + 200), s = .35 + rnd(i, 5) * .45; c.globalAlpha = .1; commentIcon(x, y, s, t + i, false); c.globalAlpha = 1; }
  const k = spring(lt, .1, 2.4, .42); c.save(); c.translate(W / 2, 470 - (o.up || 0)); c.scale(.4 + .6 * k, .4 + .6 * k);
  const bw = 1500, bh = 120 + lines.length * 150; c.fillStyle = 'rgba(0,0,0,.4)'; rr(-bw / 2 + 10, -bh / 2 + 16, bw, bh, 70); c.fill(); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 10; rr(-bw / 2, -bh / 2, bw, bh, 70); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-340, bh / 2 - 4); c.lineTo(-420, bh / 2 + 110); c.lineTo(-200, bh / 2 - 4); c.closePath(); c.fill(); c.stroke(); c.fillRect(-330, bh / 2 - 14, 120, 20);
  lines.forEach((ln, i) => { const col = typeof ln === 'object' ? ln.col : (i === lines.length - 1 ? UI.hot : '#14171f'), tx = typeof ln === 'object' ? ln.t : ln; c.font = '120px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(tx.slice(0, Math.floor(clamp((lt - .25 - i * .45) / .6) * tx.length) + 1), 0, -bh / 2 + 120 + i * 150); });
  c.restore();
  commentIcon(430, 880 - 0, 1.1, t); outlined(o.sub || 'TELL ME IN THE COMMENTS', 1090, 880, 70, { fill: '#fff', sw: .12, alpha: clamp((lt - 1.0) * 3) });
  if (o.hearts !== false) for (let i = 0; i < 6; i++) { const ph = ((lt - 1.6 - i * .3) * .4) % 1; if (lt < 1.6 + i * .3) continue; c.globalAlpha = (1 - ph) * .9; c.fillStyle = '#ff4a6a'; const hx = 1480 + Math.sin(i * 2 + lt) * 40, hy = 850 - ph * 260; c.beginPath(); c.arc(hx - 9, hy, 11, 0, TAU); c.arc(hx + 9, hy, 11, 0, TAU); c.fill(); c.beginPath(); c.moveTo(hx - 19, hy + 4); c.lineTo(hx, hy + 24); c.lineTo(hx + 19, hy + 4); c.fill(); c.globalAlpha = 1; }
}
export function shelfTen(t, lt, d, o = {}) {   // 10 пустых слотов на полке магазина: товары «появляются» по одному
  const c = S.c; bgGrad('#12161e', '#1d232e'); const items = ['🥫', '🕯️', '💧', '🔋', '🍫', '🧣', '🔦', '🍞', '🧂', '🔥'];
  T('10 ITEMS', W / 2, 150, 130, { fill: UI.key, alpha: fade(lt, d) });
  for (let i = 0; i < 10; i++) { const x = 330 + (i % 5) * 315, y = 400 + Math.floor(i / 5) * 270, k = spring(lt, .3 + i * .22, 3, .5); c.save(); c.translate(x, y); c.fillStyle = '#242b38'; c.strokeStyle = '#4a5568'; c.lineWidth = 6; rr(-120, -105, 240, 210, 26); c.fill(); c.stroke();
    if (k > 0) { c.scale(k, k); c.fillStyle = ['#c8312b', '#e8a91f', '#2f6fb5', '#3c8a3a', '#7b2f86'][i % 5]; rr(-60, -70, 120, 140, 18); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); T('?', 0, 0, 120, { fill: '#fff' }); } c.restore(); }
}

// ------------------------------------------------------------------ 300 человек / листья
export function peopleGrid(t, lt, d, o = {}) {
  const c = S.c; bgGrad('#1a1208', '#2a1d0e'); glow(W / 2, 500, 1200, '#ffb060', .3); const n = Math.round(300 * eOut(clamp((lt - .2) / (d * .7))));
  for (let i = 0; i < 300; i++) { const cx = 210 + (i % 30) * 50, cy = 270 + Math.floor(i / 30) * 54, on = i < n; personIcon(cx, cy, 1.7, on ? '#ffd9a0' : '#3a2e20', on ? 1 : .6); }
  T(fmt(n), W / 2, 130, 150, { fill: UI.key }); T('PEOPLE LIVE HERE', W / 2, 880, 70, { alpha: clamp((lt - .6) * 3) });
}
export function lettuceCut(t, lt, d, o = {}) {   // один салат -> 300 кусочков
  const c = S.c; bgGrad('#1a1f26', '#242b34'); pool(W / 2, 760, 900, 120, '#c88cff', .2); c.fillStyle = '#c9ccd2'; c.fillRect(0, 760, W, 320); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 760); c.lineTo(W, 760); c.stroke(); vgrad(760, 1080, '#c9ccd2', '#8a909a');
  const cuts = clamp((lt - .3) / 2.4), nn = Math.round(300 * eOut(cuts)); c.save(); c.translate(760, 640);
  const L = (a, r, col, k = 1) => { c.fillStyle = col; c.strokeStyle = '#1e5a2a'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24 * TAU, rr_ = r * (1 + .12 * Math.sin(u * 7 + a)); i ? c.lineTo(Math.cos(u) * rr_, Math.sin(u) * rr_ * .72) : c.moveTo(Math.cos(u) * rr_, Math.sin(u) * rr_ * .72); } c.closePath(); c.fill(); c.stroke(); };
  const sp = cuts * 14; for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .5; c.save(); c.translate(Math.sin(a) * sp * (i - 2.5) * .6, 0); L(i, 190 - i * 18, ['#4cc45a', '#5ad86a', '#6ee67a', '#7ff08a', '#92f59c', '#a8fab0'][i]); c.restore(); }
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-40 + i * 20, 60); c.quadraticCurveTo(-20 + i * 24, -20, 0 + i * 30, -90); c.stroke(); } c.restore();
  const sx = 520 + cuts * 520, sy = 480 + Math.sin(lt * 18) * 40 * (cuts < 1 ? 1 : 0); c.save(); c.translate(sx, sy); c.rotate(.5); scalpelBig(); c.restore();
  for (let i = 0; i < Math.min(60, nn / 5); i++) { const fx = 1050 + (i % 10) * 60 + rnd(i, 3) * 20, fy = 800 + Math.floor(i / 10) * 24 - (rnd(i, 4) * 10); c.fillStyle = '#6ad86a'; c.strokeStyle = '#1e5a2a'; c.lineWidth = 2; c.beginPath(); c.ellipse(fx, fy, 16, 9, i, 0, TAU); c.fill(); c.stroke(); }
  T(fmt(nn), 1540, 300, 220, { fill: UI.key }); T('PIECES', 1540, 440, 70);
}
function scalpelBig() { const c = S.c; c.fillStyle = '#2a2f38'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(-30, -10, 240, 22, 8); c.fill(); c.stroke(); c.fillStyle = '#eef4fa'; c.beginPath(); c.moveTo(-30, -10); c.lineTo(-170, 8); c.lineTo(-30, 14); c.closePath(); c.fill(); c.stroke(); }

// ------------------------------------------------------------------ календарь, часы, термометр
export function dayFlip(t, lt, d, from, to, o = {}) {   // большой «DAY n», число набегает; сбоку термометр
  const c = S.c; bgGrad('#0a0d14', '#141a26'); const n = Math.round(lerp(from, to, eOut(clamp((lt - .1) / Math.max(.4, d * .6))))), k = spring(lt, .05, 3, .4);
  T('DAY', W / 2 - 330, 440, 200, { fill: UI.key, scale: .6 + .4 * k }); T(String(n), W / 2 + 150, 440, 330, { scale: .7 + .3 * k }); if (o.sub) T(o.sub, W / 2, 700, 76, { fill: o.subCol || '#c9c2b4', alpha: clamp((lt - .5) * 3) });
}
export function hourClock(t, lt, d, o = {}) {   // стена: часы, каждый «час» стрелка прыгает, из радио идёт вспышка волны
  const c = S.c; bgGrad('#10141a', '#1c222c'); const hours = Math.floor(lt / (o.every || .9)), ph = (lt % (o.every || .9)) / (o.every || .9), hr = (o.start ?? 1) + hours + eOut(clamp(ph * 5)) * 1 - 1 + 1;
  c.save(); c.translate(560, 520); c.fillStyle = '#e8e2d0'; ell(0, 0, 330, 330); c.fill(); c.strokeStyle = INK; c.lineWidth = 12; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.lineWidth = 8; c.beginPath(); c.moveTo(Math.sin(a) * 290, -Math.cos(a) * 290); c.lineTo(Math.sin(a) * 315, -Math.cos(a) * 315); c.stroke(); T(String(i || 12), Math.sin(a) * 235, -Math.cos(a) * 235, 56, { fill: '#20242c', stroke: 'transparent', shadow: false }); }
  const a = (hr % 12) / 12 * TAU; c.lineWidth = 16; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a) * 170, -Math.cos(a) * 170); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -270); c.stroke(); c.restore();
  const burst = ph < .35 ? 1 - ph / .35 : 0; waveform(t, 1380, 520, 640, 300, { amp: .15 + burst * 1.1, col: o.col || '#7dff9a', noise: o.red ? .25 : 0 }); T('EVERY HOUR', 1380, 330, 80, { fill: UI.key }); T('ON THE HOUR', 1380, 720, 80, { alpha: clamp((lt - .5) * 3) });
}
export function thermometer(t, lt, d, o = {}) {   // большой уличный термометр у ворот: ртуть падает до −41, иней, снег отвесно
  const c = S.c; vgrad(0, H, '#05080f', '#10192a'); stars(t, 0, 0, W, 500, { n: 120 }); glow(1500, 120, 700, '#fff0c8', .2); c.fillStyle = '#242b36'; c.fillRect(1280, 0, 120, H); c.fillStyle = '#10141b'; c.fillRect(0, 960, W, 120);
  const v = lerp(-30, o.to ?? -41, eOut(clamp((lt - .3) / 1.8))), x = 760, y0 = 200, y1 = 820; c.fillStyle = '#d8e0ea'; rr(x - 70, y0 - 40, 140, y1 - y0 + 150, 70); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.fillStyle = '#fff'; rr(x - 22, y0, 44, y1 - y0, 22); c.fill(); c.stroke();
  const mY = lerp(y0 + 40, y1 - 30, inv(-60, 20, v) * -1 + 1) ; c.fillStyle = '#e8312b'; rr(x - 14, mY, 28, y1 - mY + 30, 14); c.fill(); ell(x, y1 + 60, 54, 54); c.fill(); c.stroke();
  c.strokeStyle = '#20242c'; c.lineWidth = 4; c.fillStyle = '#20242c'; c.font = '40px Anton'; c.textAlign = 'right'; for (let i = 0; i <= 8; i++) { const yy = lerp(y0 + 40, y1 - 30, i / 8), val = 20 - i * 10; c.beginPath(); c.moveTo(x - 70, yy); c.lineTo(x - 40, yy); c.stroke(); c.fillText(String(val), x - 84, yy + 4); }
  T((v < 0 ? '−' : '') + Math.abs(Math.round(v)) + '°C', 1070, 520, 190, { fill: '#8fd0ff', scale: 1 + .04 * Math.sin(t * 5) }); c.fillStyle = 'rgba(225,240,255,.55)'; for (let i = 0; i < 24; i++) { ell(x - 40 + rnd(i, 3) * 80, y0 - 20 + rnd(i, 4) * 500, 14, 5); c.fill(); }
  c.fillStyle = 'rgba(235,245,255,.9)'; for (let i = 0; i < 90; i++) { const sx = rnd(i, 3) * W, sy = (rnd(i, 4) * H + t * 90 * (.5 + rnd(i, 5))) % H; ell(sx, sy, 2.2 + rnd(i, 6) * 2.4, 2.2 + rnd(i, 6) * 2.4); c.fill(); }
  breathPuff(t, 400, 900, 30, 1, .6);
}
export function anemometer(t, lt, d, o = {}) {   // три чашки крутятся всё медленнее — и встают; рядом флаг обвис
  const c = S.c; vgrad(0, H, '#05080f', '#0f1827'); stars(t, 0, 0, W, 600, { n: 120 }); glow(1500, 100, 800, '#fff0c8', .2); c.fillStyle = '#242b36'; c.fillRect(940, 400, 40, H); c.fillRect(900, 380, 120, 30);
  const w = Math.max(0, 1 - lt / Math.max(1.5, d * .8)), ang = (lt * 9 * (1 - (1 - w) * (1 - w) * .0) * w) + (1 - w) * 0; const a0 = Math.pow(w, 1.6) * 14 * lt * .8; c.save(); c.translate(960, 380); c.rotate(a0); for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * TAU / 3); c.strokeStyle = '#8a95a6'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -230); c.stroke(); c.fillStyle = '#c8312b'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(0, -250, 62, Math.PI * .5, Math.PI * 1.5); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.restore(); c.fillStyle = '#8a95a6'; ell(960, 380, 26, 26); c.fill();
  c.fillStyle = 'rgba(235,245,255,.7)'; c.fillRect(900, 400, 120, 10); frostEdge(930, 400, 60, .8);
  c.fillStyle = '#242b36'; c.fillRect(1420, 200, 16, 760); c.fillStyle = '#c8312b'; c.beginPath(); c.moveTo(1436, 220); c.quadraticCurveTo(1450, 400, 1442, 560); c.lineTo(1436, 560); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  T(w > .08 ? 'WIND' : 'WIND: 0', 1280, 160, 100, { fill: w > .08 ? '#fff' : UI.hot, alpha: .9 }); c.fillStyle = 'rgba(235,245,255,.9)'; for (let i = 0; i < 70; i++) { const sx = rnd(i, 3) * W, sy = (rnd(i, 4) * H + t * 85 * (.5 + rnd(i, 5))) % H; ell(sx, sy, 2.4 + rnd(i, 6) * 2, 2.4 + rnd(i, 6) * 2); c.fill(); }
}
export function deadTree(t, lt, d) {   // голое дерево с инеем, пустая ветка; птицы зачёркнуты
  const c = S.c; vgrad(0, H, '#05080f', '#0f1827'); stars(t, 0, 0, W, 600, { n: 150 }); snowGround(t, 800, H, { a: '#18202e', b: '#0a0f18' }); glow(380, 160, 700, '#fff0c8', .22);
  const br = (x, y, a, l, dep) => { if (dep > 5 || l < 12) return; const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; c.strokeStyle = '#1a1d24'; c.lineWidth = Math.max(2, (6 - dep) * 5); c.beginPath(); c.moveTo(x, y); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = 'rgba(235,245,255,.6)'; c.lineWidth = Math.max(1, (6 - dep) * 1.6); c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x1, y1 - 2); c.stroke();
    br(x1, y1, a - .5 + noise1(dep + x, 3) * .2, l * .72, dep + 1); br(x1, y1, a + .5 + noise1(dep + y, 4) * .2, l * .7, dep + 1); }; br(960, 840, -Math.PI / 2, 230, 0);
  c.fillStyle = '#10141b'; c.fillRect(940, 700, 40, 160); const k = spring(lt, .8, 3, .5); c.save(); c.translate(1380, 400); c.scale(.4 + .6 * k, .4 + .6 * k); c.fillStyle = '#d8d8d8'; ell(0, 0, 80, 56); c.fill(); c.beginPath(); c.moveTo(-80, 0); c.lineTo(-160, -50); c.lineTo(-100, 30); c.fill(); ell(70, -30, 28, 24); c.fill(); c.fillStyle = '#e8a91f'; c.beginPath(); c.moveTo(90, -30); c.lineTo(130, -20); c.lineTo(90, -16); c.fill(); cross(0, 0, 1.1, k); c.restore();
  T('NO BIRDS', 960, 200, 120, { alpha: clamp((lt - .5) * 3) }); c.fillStyle = 'rgba(235,245,255,.9)'; for (let i = 0; i < 80; i++) { const sx = rnd(i, 3) * W, sy = (rnd(i, 4) * H + t * 85 * (.5 + rnd(i, 5))) % H; ell(sx, sy, 2.4 + rnd(i, 6) * 2, 2.4 + rnd(i, 6) * 2); c.fill(); }
}
export function snowMacro(t, lt, d) {   // снег крупно в свете прожектора: хлопья падают строго вниз, как пепел
  const c = S.c; vgrad(0, H, '#04070d', '#0b121c'); cone(1500, 0, 800, 1900, H, '#fff0cc', .26); glow(1500, 0, 800, '#fff0cc', .4);
  for (let layerI = 0; layerI < 3; layerI++) for (let i = 0; i < 46; i++) { const z = 1 + layerI * .9, sx = (rnd(i, 3 + layerI) * W + Math.sin(t * .6 + i) * 8) % W, sy = (rnd(i, 4 + layerI) * H + t * 120 / z * (1 + layerI * .2)) % (H + 60) - 30, r = (10 + rnd(i, 5) * 12) / z;
    c.save(); c.translate(sx, sy); c.rotate(t * .4 + i); c.globalAlpha = .9 - layerI * .22; c.strokeStyle = '#eef6ff'; c.lineWidth = Math.max(1.5, r * .18); for (let k = 0; k < 3; k++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke(); c.beginPath(); c.moveTo(r * .5, 0); c.lineTo(r * .75, r * .25); c.moveTo(r * .5, 0); c.lineTo(r * .75, -r * .25); c.stroke(); } c.restore(); }
  c.fillStyle = 'rgba(200,205,215,.3)'; c.fillRect(0, 980, W, 100); T('LIKE ASH', 960, 560, 150, { alpha: clamp((lt - .6) * 3) * .9 });
}

// ------------------------------------------------------------------ Исландия
const ISL = [[-210, -10], [-190, -60], [-130, -85], [-60, -70], [-10, -100], [60, -90], [130, -70], [190, -30], [210, 20], [160, 70], [90, 80], [20, 66], [-50, 85], [-120, 70], [-190, 50]];
export function icelandMap(t, lt, d, o = {}) {
  const c = S.c, z = o.z ?? 1; vgrad(0, H, '#06101e', '#0a1a30'); c.strokeStyle = 'rgba(120,170,230,.1)'; c.lineWidth = 2; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(i * 90, 0); c.lineTo(i * 90, H); c.stroke(); } for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(0, i * 90); c.lineTo(W, i * 90); c.stroke(); }
  // Британия (слева внизу): Шотландия точкой АЭС
  c.fillStyle = '#1e2b3a'; c.strokeStyle = '#3a4c62'; c.lineWidth = 4; c.beginPath(); [[420, 1000], [520, 860], [470, 780], [560, 700], [640, 760], [620, 860], [700, 960], [640, 1100]].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); c.stroke(); glow(600, 780, 60, '#ffd890', .8); ell(600, 780, 8, 8); c.fillStyle = '#ffd890'; c.fill(); T('YOU', 600, 730, 44);
  const k = spring(lt, .2, 2.2, .5); c.save(); c.translate(1220, 330); c.scale(z * (.7 + .3 * k), z * (.7 + .3 * k)); const gl = .6 + .25 * Math.sin(t * 3); glow(0, 0, 420, '#ff6a2a', .5 * gl); c.fillStyle = '#3a2a28'; c.strokeStyle = '#ff8a3a'; c.lineWidth = 6; c.beginPath(); ISL.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); c.stroke();
  [[-110, 10, 1], [-20, -20, 1.4], [70, 5, 1.1], [130, -30, .9]].forEach(([vx, vy, s], i) => { glow(vx, vy - 16 * s, 90 * s, '#ff5a1a', .8 * gl); c.fillStyle = '#5a2a20'; c.strokeStyle = '#ffb060'; c.lineWidth = 3; c.beginPath(); c.moveTo(vx - 24 * s, vy + 20); c.lineTo(vx, vy - 30 * s); c.lineTo(vx + 24 * s, vy + 20); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff7a2a'; ell(vx, vy - 28 * s, 7 * s, 4 * s); c.fill(); });
  steam(t, -20, -26, 70, 180, { seed: 3, a: .5, n: 7, warm: '#ffb060', cold: '#c0c8d8' }); c.restore();
  if (o.label !== false) { T('ICELAND', 1220, 140, 120, { fill: '#ffb060', alpha: clamp((lt - .5) * 3) }); T('REYKJAVIK', 1030, 430, 44, { alpha: clamp((lt - .9) * 3) }); }
  if (o.line) { c.strokeStyle = 'rgba(255,200,120,.7)'; c.lineWidth = 5; c.setLineDash([2, 18]); c.lineCap = 'round'; c.beginPath(); c.moveTo(620, 760); c.quadraticCurveTo(900, 560, 1140, 400); c.stroke(); c.setLineDash([]); }
}
export function houses10(t, lt, d, o = {}) {   // 9 из 10 домов греются подземной водой
  const c = S.c; bgGrad('#0a1018', '#101a28'); const warm = Math.min(9, Math.floor(Math.max(0, lt - .3) / .22));
  for (let i = 0; i < 10; i++) { const x = 250 + (i % 5) * 350, y = 470 + Math.floor(i / 5) * 280, on = i < warm && i !== 6, k = spring(lt, .2 + i * .08, 3, .5); c.save(); c.translate(x, y); c.scale(k, k); if (on) glow(0, -50, 200, '#ff9a40', .5);
    c.fillStyle = on ? '#d8a070' : '#2a3140'; c.strokeStyle = INK; c.lineWidth = 6; c.fillRect(-90, -80, 180, 120); c.strokeRect(-90, -80, 180, 120); c.fillStyle = on ? '#b05a3a' : '#1a202c'; c.beginPath(); c.moveTo(-110, -80); c.lineTo(0, -160); c.lineTo(110, -80); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = on ? '#ffe2a0' : '#0a0d12'; c.fillRect(-60, -50, 40, 40); c.fillRect(20, -50, 40, 40); if (on) steam(t, 50, -150, 40, 90, { seed: i, a: .4, n: 4, warm: '#ffd0a0', cold: '#9fb4cc' }); else { c.fillStyle = 'rgba(235,245,255,.6)'; c.fillRect(-112, -84, 224, 8); }
    c.restore(); }
  T(String(Math.min(9, warm)), W / 2 - 100, 110, 170, { fill: '#ffb060' }); T('/ 10', W / 2 + 90, 120, 120, { fill: '#fff' }); T('HOMES HEATED BY THE EARTH', W / 2, 910, 60, { alpha: clamp((lt - 1) * 2) });
}
export function geoCross(t, lt, d) {   // разрез земли: магма → горячая вода → дом с батареей
  const c = S.c; vgrad(0, 500, '#0a1424', '#10203a'); stars(t, 0, 0, W, 300, { n: 80 }); vgrad(500, H, '#3a2e30', '#5a2a20'); const gl = .7 + .3 * Math.sin(t * 3); glow(960, H, 900, '#ff4a10', .55 * gl);
  c.fillStyle = '#e8f0f8'; c.fillRect(0, 470, W, 36); c.fillStyle = '#2a2220'; for (let i = 0; i < 18; i++) { ell(rnd(i, 3) * W, 560 + rnd(i, 4) * 300, 30 + rnd(i, 5) * 60, 14 + rnd(i, 6) * 20); c.fill(); }
  c.fillStyle = '#ff5a1a'; c.beginPath(); c.moveTo(300, H); c.quadraticCurveTo(960, 780, 1620, H); c.fill(); c.fillStyle = '#ffb040'; c.beginPath(); c.moveTo(560, H); c.quadraticCurveTo(960, 870, 1360, H); c.fill();
  c.fillStyle = '#3a8ae0'; rr(800, 680, 320, 100, 40); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#8ad0ff'; c.lineWidth = 36; c.beginPath(); c.moveTo(960, 690); c.lineTo(960, 520); c.lineTo(1400, 520); c.stroke(); c.strokeStyle = '#d8f0ff'; c.lineWidth = 8; c.setLineDash([30, 40]); c.lineDashOffset = -t * 160; c.beginPath(); c.moveTo(960, 690); c.lineTo(960, 520); c.lineTo(1400, 520); c.stroke(); c.setLineDash([]);
  for (let i = 0; i < 12; i++) { const ph = (t * .5 + i / 12) % 1; c.fillStyle = `rgba(210,240,255,${.7 * (1 - ph)})`; ell(840 + rnd(i, 3) * 240, 760 - ph * 80, 4 + rnd(i, 4) * 6, 4 + rnd(i, 4) * 6); c.fill(); }
  c.save(); c.translate(1400, 470); c.fillStyle = '#d8a070'; c.strokeStyle = INK; c.lineWidth = 6; c.fillRect(0, -220, 300, 220); c.strokeRect(0, -220, 300, 220); c.fillStyle = '#b05a3a'; c.beginPath(); c.moveTo(-30, -220); c.lineTo(150, -330); c.lineTo(330, -220); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffe2a0'; c.fillRect(30, -170, 90, 80); glow(75, -130, 200, '#ffd890', .5); c.fillStyle = '#e8e2d0'; c.fillRect(190, -150, 80, 110); c.strokeStyle = '#c8312b'; c.lineWidth = 6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(200 + i * 20, -140); c.lineTo(200 + i * 20, -50); c.stroke(); } c.restore();
  T('BOILING WATER FROM UNDERGROUND', W / 2, 150, 70, { alpha: clamp(lt * 3) });
}
export function sunDead(t, lt, d) {   // «ему не нужно Солнце»: чёрный диск с кольцом, перечёркнутая стрелка, тёплый дом
  const c = S.c; vgrad(0, H, '#04060c', '#0a1220'); stars(t, 0, 0, W, 700, { n: 220 }); const k = spring(lt, .1, 2.5, .5);
  c.fillStyle = '#000'; ell(560, 360, 190, 190); c.fill(); c.strokeStyle = 'rgba(190,205,235,.4)'; c.lineWidth = 6; ell(560, 360, 196, 196); c.stroke();
  c.strokeStyle = 'rgba(255,210,90,.5)'; c.lineWidth = 8; c.setLineDash([24, 20]); c.beginPath(); c.moveTo(760, 420); c.lineTo(1160, 520); c.stroke(); c.setLineDash([]); cross(960, 470, 1.1, clamp((lt - .5) * 4));
  c.save(); c.translate(1500, 640); c.scale(k, k); glow(0, -100, 400, '#ff9a40', .5); c.fillStyle = '#d8a070'; c.strokeStyle = INK; c.lineWidth = 7; c.fillRect(-170, -200, 340, 240); c.strokeRect(-170, -200, 340, 240); c.fillStyle = '#b05a3a'; c.beginPath(); c.moveTo(-210, -200); c.lineTo(0, -320); c.lineTo(210, -200); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffe2a0'; c.fillRect(-110, -150, 80, 90); c.fillRect(30, -150, 80, 90); steam(t, 100, -310, 80, 160, { seed: 5, a: .5, n: 6, warm: '#ffd0a0', cold: '#9fb4cc' }); c.restore();
  T('NO SUN NEEDED', 960, 830 - 120, 110, { fill: '#ffb060', alpha: clamp((lt - .6) * 3) });
}

// ------------------------------------------------------------------ топливо реактора
export function reactorCut(t, lt, d, o = {}) {   // разрез реактора: стержни с топливом светятся; o.fuel 0..1 (насколько заполнено), o.cold 0..1
  const c = S.c, f = o.fuel ?? 1, cold = o.cold || 0; vgrad(0, H, '#0b1018', '#151c28'); c.strokeStyle = 'rgba(120,170,230,.08)'; c.lineWidth = 2; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(i * 90, 0); c.lineTo(i * 90, H); c.stroke(); }
  const cx = 960, cy = 520, gl = (.7 + .3 * Math.sin(t * 2.4)) * f * (1 - cold); glow(cx, cy, 800, '#ff7a2a', .35 * gl);
  c.fillStyle = '#3a4352'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.roundRect(cx - 330, cy - 330, 660, 700, 160); c.fill(); c.stroke(); c.fillStyle = mixC('#2a5a8a', '#3a4a66', cold); c.beginPath(); c.roundRect(cx - 290, cy - 250, 580, 580, 120); c.fill();
  c.strokeStyle = '#8a95a6'; c.lineWidth = 34; c.beginPath(); c.moveTo(cx - 330, cy - 120); c.lineTo(cx - 620, cy - 120); c.moveTo(cx + 330, cy - 120); c.lineTo(cx + 620, cy - 120); c.stroke();
  for (let i = 0; i < 9; i++) { const x = cx - 200 + i * 50, hh = 340 * (.25 + .75 * f), y0 = cy + 300 - hh; c.fillStyle = mixC('#3a3030', '#ffb040', gl); c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(x - 14, y0, 28, hh); c.strokeRect(x - 14, y0, 28, hh); if (gl > .1) { glow(x, y0 + hh / 2, 90, '#ff8a2a', .4 * gl); }
    c.fillStyle = '#1a1c20'; c.fillRect(x - 6, cy - 300, 12, 300 - hh * .2 + 40); }
  for (let i = 0; i < 18; i++) { const ph = (t * .4 + i / 18) % 1; c.fillStyle = `rgba(210,240,255,${.5 * (1 - ph) * (1 - cold)})`; ell(cx - 250 + rnd(i, 3) * 500, cy + 300 - ph * 520, 3 + rnd(i, 4) * 5, 3 + rnd(i, 4) * 5); c.fill(); }
  if (cold > .1) { c.fillStyle = `rgba(230,244,255,${.5 * cold})`; c.fillRect(cx - 330, cy - 330, 660, 700); frostEdge(cx - 330, cy - 330, 660, cold * .8); }
  if (o.title !== false) T(cold > .2 ? 'REACTOR: COLD' : 'FUEL IN THE CORE', cx, 120, 90, { fill: cold > .2 ? '#8fd0ff' : '#ffb060' });
}
export function eighteen(t, lt, d) {   // «раз в 18 месяцев»: 18 клеток-месяцев заполняются, стрелка цикла, грузовик с топливом
  const c = S.c; bgGrad('#0a1018', '#141c2a'); const n = Math.min(18, Math.floor(lt / .2)), k = spring(lt, .1, 2.6, .5);
  T('NEW FUEL EVERY', W / 2, 150, 76, { alpha: clamp(lt * 4) }); T('18 MONTHS', W / 2, 300, 200 * (.7 + .3 * k), { fill: UI.key });
  for (let i = 0; i < 18; i++) { const x = 210 + i * 86, on = i < n; c.fillStyle = on ? '#ffb060' : '#242b38'; c.strokeStyle = INK; c.lineWidth = 4; rr(x, 480, 70, 100, 12); c.fill(); c.stroke(); if (on) { glow(x + 35, 530, 90, '#ff8a2a', .3); T(String(i + 1), x + 35, 530, 44, { fill: '#2a1a0a', stroke: 'transparent', shadow: false }); } }
  c.strokeStyle = '#ffd890'; c.lineWidth = 10; c.lineCap = 'round'; const a = clamp(lt / 3.6) * TAU; c.beginPath(); c.arc(W / 2, 800, 100, -Math.PI / 2, -Math.PI / 2 + a); c.stroke(); T('↻', W / 2, 800, 110, { fill: '#ffd890' });
}
export function lorry(t, lt, d, o = {}) {   // грузовик с жёлтым знаком радиации едет по дороге; cross — перечёркнут красным X
  const c = S.c, sp = o.speed ?? 360, cr = o.cross != null ? clamp((lt - o.cross) * 5) : 0, stop = o.stop ? clamp((lt - o.stop) / .6) : 0;
  vgrad(0, 620, '#05080f', '#0e1626'); stars(t, 0, 0, W, 500, { n: 140 }); c.fillStyle = '#050810'; c.beginPath(); c.moveTo(0, 620); for (let i = 0; i <= 20; i++) c.lineTo(i * 100, 580 - Math.abs(noise1(i * .7, 2)) * 70); c.lineTo(W, 620); c.fill();
  vgrad(620, H, '#1a2230', '#0c1018'); c.fillStyle = '#e8d890'; for (let i = 0; i < 12; i++) c.fillRect(((i * 220 - Math.min(lt * sp, (o.fixX ?? 1e9) + 300)) % (W + 220) + W + 220) % (W + 220) - 110, 860, 110, 10);
  const px = Math.min(-300 + lt * sp, o.fixX ?? 1e9);
  c.save(); c.translate(px, 760); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(260, 120, 360, 22, 0, 0, TAU); c.fill(); c.fillStyle = '#d8d2c0'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(0, -190, 420, 250, 14); c.fill(); c.stroke(); c.fillStyle = '#e8b923'; c.fillRect(120, -150, 160, 160); T('☢', 200, -70, 150, { fill: '#17191d', stroke: 'transparent', shadow: false }); T('FUEL', 330, -150, 40, { fill: '#c8312b', stroke: 'transparent', shadow: false });
  c.fillStyle = '#c8312b'; c.beginPath(); c.roundRect(430, -100, 170, 160, 16); c.fill(); c.stroke(); c.fillStyle = '#8fd0ff'; c.fillRect(520, -80, 64, 54); c.strokeRect(520, -80, 64, 54);
  for (const wx of [90, 190, 470, 560]) { c.save(); c.translate(wx, 70); c.rotate(px / 50); c.fillStyle = '#1a1c20'; ell(0, 0, 50, 50); c.fill(); c.stroke(); c.fillStyle = '#9aa4b2'; ell(0, 0, 22, 22); c.fill(); c.fillRect(-4, -22, 8, 44); c.restore(); }
  glow(600, 0, 400, '#fff0c0', .3); c.restore(); if (cr > 0) { cross(px + 300, 740, 3 * cr, 1, '#ff2a1a', 24); }
}
export function factory(t, lt, d, o = {}) {   // завод далеко: трубы дымят (или нет — мёртвый, в инее, зачёркнут)
  const c = S.c, dead = o.dead || 0; vgrad(0, H, '#05080f', '#0e1626'); stars(t, 0, 0, W, 600, { n: 160 }); snowGround(t, 780, H, { a: '#18202e', b: '#0a0f18' });
  c.fillStyle = '#1d2430'; c.strokeStyle = INK; c.lineWidth = 5; c.fillRect(500, 480, 900, 310); c.strokeRect(500, 480, 900, 310); for (let i = 0; i < 3; i++) { c.fillRect(600 + i * 250, 300, 80, 190); c.strokeRect(600 + i * 250, 300, 80, 190); if (!dead) steam(t, 640 + i * 250, 300, 120, 340, { seed: i + 2, a: .4, n: 9, warm: '#ffd0a0', cold: '#8a94a8' }); }
  for (let i = 0; i < 10; i++) { const on = !dead && Math.sin(i * 3.1) > -.5; c.fillStyle = on ? '#ffd88a' : '#0a0d12'; c.fillRect(540 + i * 82, 560, 44, 90); if (on) glow(562 + i * 82, 605, 60, '#ffd88a', .2); }
  if (dead) { frostEdge(500, 480, 900, .8); c.fillStyle = 'rgba(230,244,255,.12)'; c.fillRect(500, 480, 900, 310); cross(960, 560, 2.2, clamp((lt - (o.crossAt ?? .5)) * 4), '#ff2a1a', 24); }
  T(dead ? 'NO FACTORIES' : 'A FACTORY FAR AWAY', 960, 170, 90, { fill: dead ? UI.hot : '#fff' }); c.fillStyle = 'rgba(235,245,255,.9)'; for (let i = 0; i < 60; i++) { const sx = rnd(i, 3) * W, sy = (rnd(i, 4) * H + t * 85 * (.5 + rnd(i, 5))) % H; ell(sx, sy, 2.4, 2.4); c.fill(); }
}
export function monthsLeft(t, lt, d, o = {}) {   // топливо: 18 клеток, 10 гаснут — остаётся 8; гигантская «8»
  const c = S.c; bgGrad('#150a08', '#2a120c'); glow(W / 2, 520, 1000, '#ff4a1a', .22 + .08 * Math.sin(t * 4)); const k = spring(lt, .2, 2.8, .45), gone = Math.min(10, Math.floor(Math.max(0, lt - .5) / .18));
  for (let i = 0; i < 18; i++) { const x = 210 + i * 86, on = i >= gone; c.fillStyle = on ? '#ff9a3a' : '#2a1e1a'; c.strokeStyle = INK; c.lineWidth = 4; rr(x, 250, 70, 90, 12); c.fill(); c.stroke(); if (on) glow(x + 35, 295, 80, '#ff7a1a', .35); }
  c.save(); c.translate(W / 2 - 200, 600); c.scale(.5 + .5 * k, .5 + .5 * k); T('8', 0, 0, 480, { fill: '#ffd23f', sw: .06 }); c.restore(); T('MONTHS', W / 2 + 210, 560, 140, { fill: '#fff', alpha: clamp((lt - .9) * 3) }); T('OF FUEL', W / 2 + 210, 690, 90, { fill: '#ff9a3a', alpha: clamp((lt - 1.1) * 3) });
  if (o.coldAt != null && lt > o.coldAt) { c.fillStyle = `rgba(140,190,255,${.35 * clamp((lt - o.coldAt) * 1.2)})`; c.fillRect(0, 0, W, H); }
}

// ------------------------------------------------------------------ выбор: теплица или больница
function miniGreen(x, y, s, k, dead = 0) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); glow(0, -60, 300, '#c060ff', .35 * k); c.fillStyle = '#2a2f3a'; c.strokeStyle = INK; c.lineWidth = 6; c.fillRect(-190, -40, 380, 60); c.strokeRect(-190, -40, 380, 60); for (let i = 0; i < 6; i++) { c.strokeStyle = mixC('#2fa84a', '#8a8f70', dead); c.lineWidth = 8; c.beginPath(); c.moveTo(-150 + i * 60, -40); c.quadraticCurveTo(-150 + i * 60 + 10, -90 * k - 10, -140 + i * 60, -110 * k - 30); c.stroke(); c.fillStyle = mixC('#58d86a', '#a8a888', dead); ell(-140 + i * 60, -110 * k - 30, 20, 12); c.fill(); }
  c.fillStyle = k > .3 ? '#c060ff' : '#3a2a44'; c.fillRect(-200, -260, 400, 16); glow(0, -250, 260, '#c060ff', .5 * k); c.restore(); }
function miniHosp(x, y, s, k) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); glow(0, -80, 300, '#ff9a50', .3 * k); c.fillStyle = mixC('#2a3a50', '#e4e0d4', k); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-170, -190, 340, 210, 12); c.fill(); c.stroke(); c.fillStyle = '#c8312b'; c.fillRect(-26, -150, 52, 130); c.fillRect(-65, -111, 130, 52); c.fillStyle = mixC('#5a6a80', '#ffe2a0', k); c.fillRect(-150, -170, 60, 44); c.fillRect(90, -170, 60, 44); if (k < .3) { c.fillStyle = 'rgba(230,244,255,.5)'; c.fillRect(-170, -190, 340, 210); } c.restore(); }
export function choiceSplit(t, lt, d, o = {}) {   // o.hl: 'L'|'R'|null, o.out: 'L'|'R' (кто погас), o.res: показать последствия
  const c = S.c, hl = o.hl, res = o.res ?? 0, k = spring(lt, .05, 2.6, .5);
  for (const side of [0, 1]) { const x0 = side * W / 2, isL = side === 0, on = !hl || (hl === 'L') === isL; c.save(); c.beginPath(); c.rect(x0, 0, W / 2, H); c.clip(); vgrad(0, H, isL ? '#0c1a12' : '#0c1522', isL ? '#14281c' : '#16243a', x0, x0 + W / 2);
    const out = o.out === (isL ? 'L' : 'R'); glow(x0 + W / 4, 520, 700, isL ? '#58d86a' : '#ff9a50', on ? (out ? .06 : .22) : .04);
    if (isL) miniGreen(x0 + W / 4, 760, 1.2, out ? .1 : 1, out ? .8 : 0); else miniHosp(x0 + W / 4, 760, 1.2, out ? 0 : 1);
    T(isL ? 'GREENHOUSE' : 'HOSPITAL WING', x0 + W / 4, 360, 90, { fill: isL ? '#9aff9a' : '#ffb888', scale: (.8 + .2 * k) * (on ? 1 : .85), alpha: on ? 1 : .5 });
    if (res > 0) { const cnt = isL ? 300 : 11, rows = isL ? 10 : 1, per = isL ? 30 : 11, sz = isL ? 1.0 : 2.0, dead = out; for (let i = 0; i < cnt; i++) personIcon(x0 + 80 + (i % per) * (isL ? 25 : 62) + (isL ? 0 : 20), 850 + Math.floor(i / per) * (isL ? 24 : 0) - (isL ? 100 : 0), sz * (isL ? 1.6 : 1.9), dead ? '#6aa0e0' : (isL ? '#ffd9a0' : '#ffd9a0'), res); T(isL ? '300 EAT' : '11 WARM', x0 + W / 4, 460, 78, { fill: dead ? '#8fd0ff' : '#fff', alpha: res }); }
    c.restore(); }
  c.fillStyle = '#000'; c.fillRect(W / 2 - 6, 0, 12, H); c.fillStyle = '#ffd23f'; ell(W / 2, 540, 80, 80); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); T('OR', W / 2, 545, 80, { fill: '#14171f', stroke: 'transparent', shadow: false });
  if (hl) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(hl === 'L' ? W / 2 : 0, 0, W / 2, H); }
}
// 11 коек: иконки людей синеют (холод) — отдельная инфографика
export function elevenFreeze(t, lt, d) {
  const c = S.c; bgGrad('#0a1220', '#101c30'); const fr = clamp((lt - .6) / 2.4); for (let i = 0; i < 11; i++) { const x = 200 + (i % 6) * 300, y = 380 + Math.floor(i / 6) * 300; c.fillStyle = '#e4e0d4'; c.strokeStyle = INK; c.lineWidth = 5; rr(x - 100, y - 20, 200, 60, 10); c.fill(); c.stroke(); personIcon(x - 40, y - 30, 5, mixC('#ffd9a0', '#6aa0e0', fr)); if (fr > .3) { c.fillStyle = `rgba(235,245,255,${.6 * fr})`; rr(x - 100, y - 20, 200, 26, 8); c.fill(); } }
  T('11', W / 2 - 200, 160, 200, { fill: UI.key }); T('PEOPLE', W / 2 + 120, 175, 110); c.fillStyle = `rgba(120,170,255,${.22 * fr})`; c.fillRect(0, 0, W, H);
}
export function fewerDots(t, lt, d) {   // «меньше людей»: точки-люди гаснут, остаётся меньше
  const c = S.c; bgGrad('#0b0d14', '#161219'); glow(W / 2, 500, 900, '#6a1a1a', .2); const gone = Math.floor(Math.max(0, lt - .4) / d * 2.2 * 300);
  for (let i = 0; i < 300; i++) { const cx = 210 + (i % 30) * 50, cy = 280 + Math.floor(i / 30) * 62, dead = (i * 97) % 300 < gone; personIcon(cx, cy, 1.9, dead ? '#5a3a4a' : '#e8d8c0', dead ? .7 : 1); }
  T('FEWER PEOPLE', W / 2, 130, 120, { fill: UI.hot }); T('FEWER MOUTHS. FEWER BEDS.', W / 2, 930 - 150, 62, { alpha: clamp((lt - 1.2) * 2) });
}
export function thirdOption(t, lt, d) {
  const c = S.c; bgGrad('#08060c', '#140c1c'); const k = spring(lt, .15, 2.4, .45); for (const [x, txt, col] of [[480, 'GREENHOUSE', '#58d86a'], [1440, 'HOSPITAL', '#ff9a50']]) { c.save(); c.globalAlpha = .45 * (1 - clamp((lt - .3) * 1.2) * .5); c.translate(x, 540); c.fillStyle = 'rgba(255,255,255,.05)'; c.strokeStyle = col; c.lineWidth = 6; rr(-300, -260, 600, 520, 40); c.fill(); c.stroke(); T(txt, 0, 0, 90, { fill: col }); c.restore(); }
  c.save(); c.translate(W / 2, 540); c.scale(.2 + .8 * k, .2 + .8 * k); glow(0, 0, 520, '#a030ff', .5); c.fillStyle = '#120a1c'; c.strokeStyle = '#a030ff'; c.lineWidth = 10; rr(-250, -330, 500, 660, 50); c.fill(); c.stroke(); T('?', 0, -20, 420, { fill: '#c060ff' }); T('THIRD', 0, 230, 90, { fill: '#fff' }); c.restore();
}

// ------------------------------------------------------------------ подписка, фото, замок, руки
export function subscribe(t, lt, d) {
  const c = S.c; bgGrad('#0a0d14', '#161c28'); glow(W / 2, 540, 900, '#ff2a2a', .12); const k = spring(lt, .1, 2.6, .45), clicked = lt > 1.5, ck = clicked ? spring(lt, 1.5, 4, .4) : 0;
  c.save(); c.translate(W / 2, 480); c.scale((.6 + .4 * k) * (1 - .05 * wobble(lt, 1.5, 6, 6)), (.6 + .4 * k)); c.fillStyle = 'rgba(0,0,0,.4)'; rr(-400 + 10, -110 + 14, 800, 220, 110); c.fill(); c.fillStyle = clicked ? '#3a3f4a' : '#ff1f1f'; c.strokeStyle = INK; c.lineWidth = 10; rr(-400, -110, 800, 220, 110); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.25)'; rr(-340, -96, 680, 60, 30); c.fill(); T(clicked ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 8, 130, { fill: '#fff', sw: .06 }); c.restore();
  // колокольчик звонит после клика
  c.save(); c.translate(W / 2 + 520, 480); c.rotate(clicked ? Math.sin((lt - 1.5) * 22) * .4 * Math.exp(-(lt - 1.5) * 2) : 0); c.fillStyle = '#ffd23f'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(-60, 40); c.quadraticCurveTo(-60, -70, 0, -80); c.quadraticCurveTo(60, -70, 60, 40); c.lineTo(80, 60); c.lineTo(-80, 60); c.closePath(); c.fill(); c.stroke(); ell(0, 80, 18, 14); c.fill(); c.stroke(); c.restore();
  // курсор: подплывает и жмёт
  const cx = lerp(1300, W / 2 + 150, eIO(clamp(lt / 1.4))) , cy = lerp(800, 520, eIO(clamp(lt / 1.4))) + (clicked ? 10 * (1 - ck) : 0); c.save(); c.translate(cx, cy); c.rotate(-.15); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 120); c.lineTo(32, 94); c.lineTo(58, 150); c.lineTo(82, 138); c.lineTo(56, 84); c.lineTo(96, 80); c.closePath(); c.fill(); c.stroke(); c.restore();
  if (clicked) for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = (lt - 1.5) * 520 * (.6 + rnd(i, 3) * .6); c.fillStyle = ['#ffd23f', '#ff4a6a', '#5adc7a', '#7fd8ff'][i % 4]; c.globalAlpha = clamp(1 - (lt - 1.5) / 1.3); c.fillRect(W / 2 + Math.cos(a) * r, 480 + Math.sin(a) * r + (lt - 1.5) * (lt - 1.5) * 120, 14, 14); c.globalAlpha = 1; }
  T('SUBSCRIBE FOR PART 3', W / 2, 800, 80, { fill: UI.key, alpha: clamp((lt - 1.9) * 3) });
}
export function photoBig(t, lt, d, o = {}) {   // фото с камеры над воротами на столе Холта (вид сверху, шлёпается на стол) и крупно
  const c = S.c, k = o.slap != null ? clamp((lt - o.slap) / .22) : 1; vgrad(0, H, '#3a2a1c', '#24190f'); c.fillStyle = 'rgba(255,255,255,.03)'; for (let i = 0; i < 30; i++) c.fillRect(0, i * 38, W, 2);
  const z = o.z ?? 1, y = lerp(-400, 500, eOut(k)), sh = k > .95 ? wobble(lt, o.slap + .22, 18, 14) * 14 : 0; c.save(); c.translate(W / 2 + sh, y); c.rotate(-.06 + (1 - k) * .3); c.scale(z, z);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-470 + 18, -300 + 24, 940, 600); c.fillStyle = '#f4f0e6'; c.fillRect(-470, -300, 940, 600); c.save(); c.beginPath(); c.rect(-440, -270, 880, 510); c.clip(); photoScene(t, lt, o); c.restore();
  c.fillStyle = '#20242c'; c.font = '34px Caveat'; c.textAlign = 'center'; c.fillText('GATE · DAY 80 · 03:14', 0, 285); c.restore();
}
function photoScene(t, lt, o) {   // ч/б кадр: ворота ночью, двое у ворот, у героя в руке фонарь (луч), красный круг вокруг фонаря
  const c = S.c; c.save(); c.translate(-440, -270); camFrame(t, 0, 0, 880, 510, { torch: true, stamp: 'DAY 80  03:14', open: .6 }); c.restore();
  const k = clamp(((o.circleAt ?? 1.0) < 0 ? 1 : (lt - (o.circleAt ?? 1.0)) / .5)); if (k > 0) { c.strokeStyle = '#ff2a1a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.ellipse(-440 + 880 * .38, -270 + 510 * .66, 120, 90, -.2, -Math.PI / 2, -Math.PI / 2 + k * TAU * 1.05); c.stroke(); }
}
export function lockCU(t, lt, d, o = {}) {   // крупный план старого замка: отвёртка (в варежке) ковыряет, штифты щёлкают, кольцо «минута»
  const c = S.c; vgrad(0, H, '#1a1f27', '#0d1015'); c.fillStyle = '#3a4350'; c.fillRect(0, 0, W, H); for (let i = 0; i < 20; i++) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(rnd(i, 3) * W, rnd(i, 4) * H, 4 + rnd(i, 5) * 20, 2); }
  glow(960, 500, 700, '#fff0c0', .22); c.save(); c.translate(960, 540); c.fillStyle = '#7a6a3a'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.roundRect(-260, -200, 520, 400, 40); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-240, -190, 480, 50); c.fillStyle = '#12100a'; ell(0, -10, 74, 74); c.fill(); c.fillRect(-18, 40, 36, 90); c.strokeStyle = '#a89a5a'; c.lineWidth = 6; ell(0, -10, 74, 74); c.stroke();
  for (let i = 0; i < 5; i++) { const on = lt > .6 + i * .45, y = on ? -150 : -110; c.fillStyle = on ? '#9aff9a' : '#c8312b'; c.fillRect(-190 + i * 80, y, 44, 44); c.strokeRect(-190 + i * 80, y, 44, 44); }
  const jig = Math.sin(lt * 26) * 6 * (lt < 3 ? 1 : 0); c.save(); c.translate(380 + jig, 120 + jig * .5); c.rotate(Math.PI * 1.02); c.fillStyle = '#c4c9d0'; c.strokeStyle = INK; c.lineWidth = 6; c.fillRect(0, -10, 330, 20); c.strokeRect(0, -10, 330, 20); c.fillStyle = '#d8312b'; c.beginPath(); c.roundRect(330, -34, 250, 68, 16); c.fill(); c.stroke(); c.fillStyle = '#f4f8f9'; c.beginPath(); c.ellipse(600, 0, 110, 70, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); c.restore();
  const p = clamp(lt / 3.2); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 16; c.beginPath(); c.arc(1600, 240, 100, 0, TAU); c.stroke(); c.strokeStyle = UI.key; c.beginPath(); c.arc(1600, 240, 100, -Math.PI / 2, -Math.PI / 2 + p * TAU); c.stroke(); T('1:00', 1600, 240, 72, { fill: UI.key }); T('ONE MINUTE', 1600, 380, 44, { alpha: clamp((lt - .3) * 3) });
}
export function handOnShoulder(t, lt, d, o = {}) {   // рука Холта (рукав тёмного костюма + кисть) входит справа и ложится на плечо героя (вид сзади); герой замирает
  const c = S.c, at = o.at ?? .6, k = eOut(clamp((lt - at) / .28)), hit = lt > at + .22 ? wobble(lt, at + .22, 14, 9) : 0; const R = 175, hx = 1000 - hit * 14;
  hero(hx, 1330 + hit * 6, R, { view: 'back', lamp: true, tilt: .0, lean: -.02 * k, light: .8, armL: [-.12, .05], armR: [.12, -.05] });
  const sx = lerp(2300, 1000 + R * .85, k), sy = 1330 - R * 3.8 + (1 - k) * -120; c.save(); c.fillStyle = '#1b1e23'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(W + 400, sy - 160); c.lineTo(sx + 120, sy - 70); c.lineTo(sx + 60, sy + 70); c.lineTo(W + 400, sy + 240); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#dcd6cc'; c.beginPath(); c.ellipse(sx, sy, 96, 52, .2, 0, TAU); c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(sx - 62 + i * 22, sy + 36, 14, 38, .15 * (i - 1.5), 0, TAU); c.fill(); c.stroke(); } c.restore();
  if (lt > at + .2) { puff(t, o.t0 + at + .22, hx + 100, 1330 - R * 3.6, { n: 8, spread: 160, up: .3, life: .6, size: 14, a: .35, color: '230,235,245', seed: 3 }); }
}
