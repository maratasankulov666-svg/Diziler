// Реквизит и мини-сцены части 1 (ep03): крупные планы пещеры, часы, телефон, радио, инфографика-иллюстрации, интерьеры-заглушки.
// Всё кадр = f(t), без Math.random. Крупные планы рисуются на экране 1920x1080 (камера flat() увеличивает).
import { S, TAU, clamp, lerp, inv, eIO, eOut, eIn, rnd, noise1, fbm1, spring, wobble, ballistic, impactsOf, ell, rr, rgba, mixC,
  glow, puff, contactShadow, sparks, stars, motes, hero, outlined, pill, UI, stage, ground, look, personDraw, OUT, CAST } from './kit.js';
import { drawStick } from '../../styles/stick/stickman.js';

export const W = 1920, H = 1080;
const INK = '#16181d', SKIN = '#f1f6f8', MIT = '#f4f8f9', JAC = '#2f6468';
const lin = (x0, y0, x1, y1, col, w) => { const c = S.c; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
const fillRect = (a, b) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-100, -100, W + 200, H + 200); };
export const vg = fillRect;
// отображение времени: piecewise-linear [[tReal, tLocal],...]
export const warp = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0])); } return pts[pts.length - 1][1]; };

// ---------------------------------------------------------------- ЧЁРНЫЕ КАРТОЧКИ / ХУК
export function black() { S.c.fillStyle = '#000'; S.c.fillRect(-50, -50, W + 100, H + 100); }
export function clockFace(t, lt, o = {}) {   // крупные часы: минутная стрелка тикает от 0 до 12 минут (по тику в секунду*k), стрелки к 3:12
  const c = S.c, cx = o.x ?? W / 2, cy = o.y ?? H / 2 - 20, r = o.r ?? 330, steps = o.steps ?? 12, rate = o.rate ?? 7, mins = Math.min(steps, Math.floor(lt * rate)), part = clamp(lt * rate - mins, 0, 1);
  c.save(); glow(cx, cy, r * 1.7, '#ffffff', .1);
  c.fillStyle = '#f4f2ee'; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 18; c.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; lin(cx + Math.sin(a) * (r - (big ? 52 : 28)), cy - Math.cos(a) * (r - (big ? 52 : 28)), cx + Math.sin(a) * (r - 14), cy - Math.cos(a) * (r - 14), INK, big ? 12 : 5); }
  const tick = mins >= steps ? 0 : Math.sin(part * Math.PI) * .02, ma = (mins + (mins >= steps ? 0 : eOut(part * 2)) * 0) / 60 * TAU + tick * 0, ha = (3 + mins / 60) / 12 * TAU;
  const ms = o.settle ? (12 / 60 * TAU + Math.sin(lt * 40) * .03 * Math.exp(-(lt - o.settle) * 6) * (lt > o.settle ? 1 : 0)) : ma;
  lin(cx, cy, cx + Math.sin(ha) * r * .5, cy - Math.cos(ha) * r * .5, INK, 26); lin(cx, cy, cx + Math.sin(ms) * r * .78, cy - Math.cos(ms) * r * .78, INK, 16);
  c.fillStyle = '#d9473b'; c.beginPath(); c.arc(cx, cy, 20, 0, TAU); c.fill(); c.restore();
}
export function crossHair() {}
export function spotlight(t, lt, o = {}) {   // герой один в луче света, вокруг тьма; маленький
  const c = S.c, x = o.x ?? W / 2, y = o.y ?? 880, R = o.R ?? 34;
  black();
  const g = c.createLinearGradient(0, 0, 0, y); g.addColorStop(0, 'rgba(255,248,220,.0)'); g.addColorStop(.5, 'rgba(255,248,220,.10)'); g.addColorStop(1, 'rgba(255,248,220,.34)');
  c.fillStyle = g; c.beginPath(); c.moveTo(x - 60, -20); c.lineTo(x + 60, -20); c.lineTo(x + 360, y + 20); c.lineTo(x - 360, y + 20); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,248,220,.2)'; ell(x, y + 6, 360, 52); c.fill(); c.fillStyle = 'rgba(255,248,220,.12)'; ell(x, y + 6, 250, 34); c.fill();
  motes(t, x - 300, 0, 600, y, { n: 40, a: .5, inLight: (px, py) => clamp(1 - Math.abs(px - x) / (70 + py * .4)) });
  hero(x, y, R, { view: 'front', mood: o.mood || 'worried', look: [Math.sin(lt * 1.2) * 4, -2], light: 1, alpha: clamp(lt * 12) });
}
export function cupFall(t, lt, o = {}) {   // кофейный стакан падает на асфальт и разливается; фон — улица
  const c = S.c, gy = 800, x0 = 960;
  const b = ballistic(lt, 0, [x0, 250], [60, -250], { g: 2600, groundY: gy - 36, bounce: .28, spin: 7, fric: .5 });
  c.fillStyle = '#4a4d55'; c.fillRect(-100, gy - 40, W + 200, 400); c.fillStyle = '#8a8c92'; c.fillRect(-100, gy - 46, W + 200, 8);
  for (let i = 0; i < 18; i++) { c.fillStyle = 'rgba(0,0,0,.12)'; ell(rnd(i, 4) * W, gy + 20 + rnd(i, 5) * 260, 40 + rnd(i, 6) * 80, 6 + rnd(i, 7) * 8); c.fill(); }
  const land = b.impacts[0] ? b.impacts[0][0] : 99, sp = clamp((lt - land) / .9);
  if (lt > land) { c.fillStyle = 'rgba(70,40,20,.92)'; ell(b.x + 20, gy + 8, 30 + sp * 150, 8 + sp * 22); c.fill(); c.fillStyle = 'rgba(120,80,45,.5)'; ell(b.x + 10, gy + 5, 18 + sp * 100, 4 + sp * 12); c.fill(); }
  contactShadow(b.x, gy, 90, Math.max(0, gy - 36 - b.y), .45);
  c.save(); c.translate(b.x, b.y); c.rotate(b.rot);
  c.fillStyle = '#f2efe8'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(-34, -48); c.lineTo(34, -48); c.lineTo(26, 40); c.lineTo(-26, 40); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#7a4a2a'; c.fillRect(-31, -4, 62, 30); c.fillStyle = '#c8312b'; c.fillRect(-29, -20, 58, 22); c.fillStyle = '#222'; rr(-38, -62, 76, 16, 6); c.fill(); c.restore();
  if (lt > land) puff(lt, land, b.x + 20, gy, { n: 10, spread: 160, size: 10, color: '110,70,40', a: .6, life: .9, seed: 3, up: .4 });
  return land;
}
export function ecgFlat(t, lt, o = {}) {   // монитор сердца: нормальные удары и обрыв в прямую
  const c = S.c, cut = o.cut ?? .9; vg('#06121a', '#020a10');
  c.fillStyle = '#0a1d26'; rr(180, 230, 1560, 560, 36); c.fill(); c.strokeStyle = '#2a5a68'; c.lineWidth = 8; c.stroke();
  c.strokeStyle = 'rgba(80,200,200,.12)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(220 + i * 100, 260); c.lineTo(220 + i * 100, 760); c.stroke(); } for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(210, 270 + i * 100); c.lineTo(1710, 270 + i * 100); c.stroke(); }
  const head = 220 + clamp(lt / 1.4) * 1480, y0 = 520, beat = x => { const u = (x - 220) / 330, f = u - Math.floor(u); return f < .1 ? 0 : f < .16 ? -(f - .1) / .06 * 40 : f < .22 ? -40 + (f - .16) / .06 * 40 : f < .28 ? (f - .22) / .06 * 280 * -1 + 0 : 0; };
  const pk = x => { const u = (x - 220) / 330, f = u - Math.floor(u); if (f < .12) return 0; if (f < .18) return -(f - .12) / .06 * 230; if (f < .24) return -230 + (f - .18) / .06 * 330; if (f < .3) return 100 - (f - .24) / .06 * 100; return 0; };
  const cx = 220 + (o.cutX ?? 960);
  c.strokeStyle = '#5cf0b0'; c.lineWidth = 8; c.lineJoin = 'round'; c.beginPath();
  for (let x = 220; x < head; x += 4) { const y = y0 + (x < cx ? pk(x) : 0); x === 220 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  glow(head, y0 + (head < cx ? pk(head) : 0), 90, '#5cf0b0', .5);
  const flat = head > cx; outlined(flat ? '--' : String(72), 1540, 340, 120, { fill: flat ? '#ff5a1f' : '#5cf0b0' }); outlined('BPM', 1540, 440, 48, { fill: '#9fc' });
}
export function phoneLine(t, lt, o = {}) {   // телефон на асфальте, речь обрывается на полуслове
  const c = S.c; c.fillStyle = '#4a4d55'; c.fillRect(-100, 0, W + 200, H + 200); for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(0,0,0,.1)'; ell(rnd(i, 3) * W, rnd(i, 4) * H, 60 + rnd(i, 5) * 80, 8); c.fill(); }
  c.save(); c.translate(W / 2 - 120, 640); c.rotate(-.18); c.fillStyle = 'rgba(0,0,0,.4)'; rr(-210, -330, 440, 700, 60); c.fill(); c.fillStyle = '#0c0e13'; rr(-220, -340, 440, 700, 58); c.fill(); c.strokeStyle = '#3a404c'; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#16405e'; rr(-196, -316, 392, 652, 40); c.fill(); outlined('MOM', 0, -190, 80, { fill: '#fff' }); c.fillStyle = '#3ac15a'; c.beginPath(); c.arc(0, 150, 56, 0, TAU); c.fill(); outlined('04:12', 0, -90, 70, { fill: '#9fd0ff' });
  c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-4, 120, 8, 52); c.restore();
  const k = clamp((lt - .25) / .3), cut = lt > o.cut; const txt = 'I\'LL BE RIGHT BA';
  if (k > 0) { c.save(); c.globalAlpha = (1 - clamp((lt - (o.cut || 9)) / .4)) * k; outlined(txt, W / 2 + 480, 330, 70, { fill: '#fff', align: 'center', rot: .05 }); c.restore(); }
  glow(W / 2 - 120, 560, 480, '#7ab0ff', .18);
}
export function calendarWeek(t, lt, o = {}) {   // «неделя»: клетки дней заполняются, у героя на силуэте
  const c = S.c, n = o.n ?? 7, big = o.big; vg('#151a26', '#0a0d16');
  const cw = 190, x0 = W / 2 - n * cw / 2;
  for (let i = 0; i < n; i++) { const k = spring(lt, .1 + i * .13, 3.4, .5), a = clamp((lt - .1 - i * .13) * 6); c.save(); c.globalAlpha = a; c.translate(x0 + i * cw + cw / 2, 440); c.scale(k, k);
    c.fillStyle = '#f4f1ea'; rr(-82, -110, 164, 220, 14); c.fill(); c.fillStyle = '#d9473b'; rr(-82, -110, 164, 52, 14); c.fill(); c.fillRect(-82, -80, 164, 22); outlined(String(i + 1), 0, 28, 110, { fill: '#20242c', stroke: '#f4f1ea', sw: .02, shadow: false });
    c.restore(); }
  outlined(o.label || '1 WEEK', W / 2, 760, 150, { fill: UI.key, alpha: clamp(lt * 4) });
}
export function monthCalendar(t, lt, o = {}) {   // календарь месяца (30 клеток) листается
  const c = S.c; vg('#151a26', '#0a0d16'); const cols = 7, rows = 5, cw = 150, ch = 110, x0 = W / 2 - cols * cw / 2, y0 = 270;
  c.fillStyle = '#f4f1ea'; rr(x0 - 30, y0 - 110, cols * cw + 60, rows * ch + 160, 26); c.fill(); c.fillStyle = '#d9473b'; rr(x0 - 30, y0 - 110, cols * cw + 60, 90, 26); c.fill(); c.fillRect(x0 - 30, y0 - 60, cols * cw + 60, 40);
  outlined(o.label || 'MONTH', W / 2, y0 - 66, 64, { fill: '#fff' });
  const n = Math.floor(lt * 24);
  for (let i = 0; i < 30; i++) { const x = x0 + (i % cols) * cw + cw / 2, y = y0 + 20 + Math.floor(i / cols) * ch + ch / 2; outlined(String(i + 1), x, y, 56, { fill: i < n ? '#b0a89a' : '#20242c', stroke: '#f4f1ea', sw: .02, shadow: false });
    if (i < n) { lin(x - 40, y - 28, x + 40, y + 28, '#d9473b', 8); lin(x + 40, y - 28, x - 40, y + 28, '#d9473b', 8); } }
}
function seal(x, y, r, col, rot, kind, a = 1) {
  const c = S.c; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(8, 12, r, 0, TAU); c.fill();
  c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); for (let i = 0; i < 28; i++) { const q = i / 28 * TAU, rr2 = r * (i % 2 ? .93 : 1); i ? c.lineTo(Math.cos(q) * rr2, Math.sin(q) * rr2) : c.moveTo(Math.cos(q) * rr2, Math.sin(q) * rr2); } c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, r * .72, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)';
  if (kind === 0) { c.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i / 10 * TAU, rr2 = i % 2 ? r * .2 : r * .5; i ? c.lineTo(Math.cos(q) * rr2, Math.sin(q) * rr2) : c.moveTo(Math.cos(q) * rr2, Math.sin(q) * rr2); } c.closePath(); c.fill(); }
  else if (kind === 1) { c.fillRect(-r * .1, -r * .5, r * .2, r); c.fillRect(-r * .5, -r * .1, r, r * .2); c.beginPath(); c.arc(0, 0, r * .3, 0, TAU); c.fill(); }
  else { c.beginPath(); c.moveTo(-r * .5, r * .3); c.lineTo(0, -r * .5); c.lineTo(r * .5, r * .3); c.closePath(); c.fill(); c.fillRect(-r * .5, r * .34, r, r * .12); }
  c.restore();
}
export function govSeals(t, lt, o = {}) {   // три печати «приземляются» на силуэт героя
  const c = S.c, x = W / 2, y = 930; vg('#1a1218', '#0a0709');
  glow(x, 560, 700, '#ffd8a0', .16);
  c.fillStyle = '#05050a'; c.beginPath(); c.arc(x, 470, 92, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - 160, y); c.quadraticCurveTo(x - 170, 600, x - 80, 580); c.lineTo(x + 80, 580); c.quadraticCurveTo(x + 170, 600, x + 160, y); c.closePath(); c.fill();
  const T3 = o.at || [.3, .9, 1.5], cols = ['#b8322c', '#2e5fa8', '#3a8a4a'], pos = [[x - 170, 540], [x + 170, 690], [x - 20, 830]];
  T3.forEach((ta, i) => { const k = clamp((lt - ta) / .22), land = eIn(k), sc = lerp(2.6, 1, land), a = clamp((lt - ta) * 10); if (lt < ta) return;
    seal(pos[i][0], pos[i][1], 150 * sc, cols[i], (i - 1) * .3, i, a); if (lt - ta < .5) { glow(pos[i][0], pos[i][1], 380 * (1 - (lt - ta)), '#fff', .5 * (1 - (lt - ta) / .5)); } });
}
export function lockText(t, lt, o = {}) {}

// ---------------------------------------------------------------- ТОЛПА НА УЛИЦЕ
// town = результат OUT.townStreet(); людей ставим в метрах (X, D) через cm.P; мужчины растворяются в момент vanish (локальное время).
export function streetPeople(t, town, o = {}) {
  const cm = town.cm, g = cm.g, st = stage(), N = o.n ?? 12, sp = o.speed ?? 1.2;
  for (let i = 0; i < N; i++) {
    const D = (o.d0 ?? 5) + rnd(i, 1) * (o.d1 ?? 30), dir = rnd(i, 2) > .5 ? 1 : -1, X0 = (o.x0 ?? -3.2) + rnd(i, 3) * ((o.x1 ?? 3.2) - (o.x0 ?? -3.2));
    const man = o.men != null && rnd(i, 9) < o.men, gone = man && o.vanish != null && t >= o.vanish; if (gone && t > o.vanish + .35) continue;
    const X = X0 + dir * (man && gone ? 0 : t) * sp * (o.freeze && t > o.vanish ? 0 : 1) * .6, p = cm.P(X, 0, D), s = g.s(p[1]), R = 36 * s; if (R < 1.5) continue;
    const O = look(i + (o.seed || 20), 4, man ? 'm' : 'f'), a = gone ? clamp(1 - (t - o.vanish) / .3) : 1;
    st.add(g.z(p[1]), () => personDraw(t, p[0], p[1], R, O, { i, facing: dir, walk: gone ? null : t * 1.1 * sp + rnd(i, 4), alpha: a, phone: rnd(i, 5) > .85, look: [dir * R * .12, 0] }), { kind: 'person', x: p[0], y: p[1], s });
    if (gone && t - o.vanish < .5) { st.add(g.z(p[1]) - .01, () => puff(t, o.vanish, p[0], p[1] - R * 3, { n: 8, spread: R * 3, size: R * .5, color: '255,255,255', a: .5, life: .6, seed: i, up: .8, g: -40 }), {}); }
  }
  st.flush();
}
export function gapFigure(x, y, R, t, a = 1) {   // пунктирный силуэт «пустое место человека»
  const c = S.c; c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(2, R * .06); c.setLineDash([R * .25, R * .2]); c.lineDashOffset = -t * 10;
  c.beginPath(); c.arc(x, y - R * 4.95, R, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(x - R * .66, y - R * 3.8); c.lineTo(x + R * .66, y - R * 3.8); c.lineTo(x + R * .66, y - R * 2.2); c.lineTo(x + R * .22, y - R * 2.2); c.lineTo(x + R * .22, y); c.lineTo(x - R * .22, y); c.lineTo(x - R * .22, y - R * 2.2); c.lineTo(x - R * .66, y - R * 2.2); c.closePath(); c.stroke(); c.setLineDash([]); c.restore();
}

// ---------------------------------------------------------------- ЧАСТИ ТЕЛА / ПРЕДМЕТЫ (крупно)
export function mitt(x, y, s = 1, rot = 0, o = {}) {   // варежка героя с рукавом куртки, которая тянется за кадр (рукав в направлении rot+PI)
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = 8; c.fillStyle = JAC; c.beginPath(); c.roundRect(-30 - (o.sleeve ?? 1800), -62, (o.sleeve ?? 1800) + 22, 124, 40); c.fill(); c.stroke();
  c.fillStyle = '#e6edef'; c.fillRect(-26, -58, 6, 116);
  c.fillStyle = MIT; c.beginPath(); c.ellipse(52, 4, 76, 62, 0, 0, TAU); c.fill(); c.stroke();
  if (o.thumb !== false) { c.beginPath(); c.ellipse(34, -56, 32, 22, -.5 + (o.thumbA || 0), 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
export function watch(t, lt, o = {}) {   // наручные часы крупно, остановились на 3:12, треснувшее стекло
  const c = S.c, cx = o.x ?? W / 2, cy = o.y ?? H / 2, r = 250;
  vg('#2a241f', '#17120f');
  c.save(); c.translate(cx, cy); c.rotate(-.12);
  c.fillStyle = JAC; c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.roundRect(-1100, -150, 2200, 300, 30); c.fill(); c.stroke();
  c.fillStyle = '#2a2018'; rr(-r - 36, -r - 36, 2 * r + 72, 2 * r + 72, r + 36); c.fill(); c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#e9e6dc'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = '#6a625a'; c.lineWidth = 12; c.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; lin(Math.sin(a) * (r - 50), -Math.cos(a) * (r - 50), Math.sin(a) * (r - 18), -Math.cos(a) * (r - 18), INK, i % 3 ? 8 : 16); }
  const run = o.run, m = run ? (run.from + (run.to - run.from) * clamp(lt / run.d)) : 12, ha = (3 + m / 60) / 12 * TAU, ma = m / 60 * TAU;
  lin(0, 0, Math.sin(ha) * r * .5, -Math.cos(ha) * r * .5, INK, 22); lin(0, 0, Math.sin(ma) * r * .78, -Math.cos(ma) * r * .78, INK, 13);
  c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill();
  if (o.cracked) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; for (const [a, b, d, e] of [[-120, -190, -20, 10], [-20, 10, 90, 80], [-20, 10, 40, -120], [90, 80, 170, 120], [-20, 10, -110, 110], [40, -120, 120, -170]]) lin(a, b, d, e, 'rgba(255,255,255,.8)', 4); }
  c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(-r, -r * .1); c.quadraticCurveTo(-r * .4, -r * 1.05, r * .5, -r * .9); c.lineTo(r * .2, -r * .3); c.closePath(); c.fill();
  c.restore();
  if (o.stopped) outlined('STOPPED', cx + 380, cy - 330, 80, { fill: UI.hot, rot: .06, alpha: clamp((lt - o.stopped) * 5) });
}
export function bottle(x, y, s = 1, fill = 1, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.28)'; ell(10, 6, 80, 14); c.fill();
  c.beginPath(); c.moveTo(-50, 0); c.lineTo(50, 0); c.lineTo(52, -170); c.quadraticCurveTo(54, -230, 22, -250); c.lineTo(22, -285); c.lineTo(-22, -285); c.lineTo(-22, -250); c.quadraticCurveTo(-54, -230, -52, -170); c.closePath();
  c.fillStyle = 'rgba(190,225,245,.35)'; c.fill(); c.strokeStyle = '#d8ecf6'; c.lineWidth = 6; c.stroke();
  if (fill > 0) { c.save(); c.clip(); c.fillStyle = 'rgba(80,150,210,.75)'; c.fillRect(-60, -250 * fill + 0, 120, 250 * fill + 6); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-60, -250 * fill, 120, 5); c.restore(); }
  c.fillStyle = '#d96a2a'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-26, -318, 52, 36, 8); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-34, -190); c.lineTo(-34, -30); c.stroke(); c.restore();
}
export function energyBar(x, y, s = 1, bites = 0, rot = 0) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.25)'; ell(6, 40, 190, 18); c.fill();
  c.fillStyle = '#c95a1e'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(-170, -34, 340, 68, 16); c.fill(); c.stroke();
  c.fillStyle = '#f0c030'; c.fillRect(-170, -12, 340, 24); c.fillStyle = '#fff'; c.font = '34px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ENERGY', 0, 0);
  for (let i = 0; i < 4; i++) lin(-130 + i * 90, -34, -150 + i * 90, 34, 'rgba(0,0,0,.3)', 4);
  c.restore();
}
export function batteryAAA(x, y, s = 1, rot = 0, col = '#d8b020', dead = 0) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round';
  c.fillStyle = '#b0b4ba'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(-14, -118, 28, 14, 4); c.fill(); c.stroke();
  c.fillStyle = mixC(col, '#555', dead); c.beginPath(); c.roundRect(-34, -106, 68, 212, 14); c.fill(); c.stroke();
  c.fillStyle = '#16181d'; c.fillRect(-34, -40, 68, 70); c.fillStyle = '#fff'; c.font = '30px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AAA', 0, -4);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-26, -92, 8, 180); c.restore();
}
export function ropeCoil(x, y, s = 1, col = '#d9473b') {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  for (let i = 0; i < 6; i++) { c.strokeStyle = INK; c.lineWidth = 30; c.beginPath(); c.ellipse(0, -i * 6, 120 - i * 4, 52 - i * 2, 0, 0, TAU); c.stroke(); c.strokeStyle = i % 2 ? col : '#f0c030'; c.lineWidth = 22; c.stroke(); }
  c.restore();
}
export function thermos(t, x, y, s = 1, steam = true) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.3)'; ell(10, 8, 110, 16); c.fill();
  c.fillStyle = '#c8312b'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(-62, -270, 124, 270, 28); c.fill(); c.stroke();
  c.fillStyle = '#8a8f98'; c.beginPath(); c.roundRect(-62, -300, 124, 40, 12); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-44, -250, 14, 220);
  c.restore();
  if (steam) for (let i = 0; i < 7; i++) { const ph = (t * .5 + i / 7) % 1, sx = x + Math.sin(ph * 6 + i) * 26 * s, sy = y - 300 * s - ph * 260 * s; c.fillStyle = `rgba(235,240,245,${.4 * (1 - ph)})`; ell(sx, sy, (20 + ph * 36) * s, (26 + ph * 34) * s); c.fill(); }
}
export function carKey(x, y, s = 1, rot = 0) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round';
  c.fillStyle = '#c4c8ce'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(0, -14, 210, 28, 8); c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { c.fillStyle = INK; c.fillRect(90 + i * 30, 6, 14, 12 + (i % 2) * 6); }
  c.fillStyle = '#2a2d33'; c.beginPath(); c.roundRect(-110, -52, 120, 104, 36); c.fill(); c.stroke(); c.fillStyle = '#c8312b'; c.beginPath(); c.arc(-50, 0, 20, 0, TAU); c.fill();
  c.restore();
}
export function headlamp(t, x, y, s = 1, on = 1, o = {}) {   // налобный фонарь крупно (обод + корпус)
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  c.strokeStyle = INK; c.lineWidth = 8; c.fillStyle = '#2b2b26'; c.beginPath(); c.roundRect(-300, -26, 600, 52, 20); c.fill(); c.stroke();
  c.fillStyle = '#3a3a34'; c.beginPath(); c.roundRect(-130, -110, 260, 130, 30); c.fill(); c.stroke();
  c.fillStyle = on > .02 ? mixC('#6a6a60', o.col || '#ffe9a0', on) : '#6a6a60'; c.beginPath(); c.arc(0, -46, 46, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#c8312b'; c.beginPath(); c.roundRect(70, -92, 36, 20, 6); c.fill(); c.restore();
  if (on > .02) glow(x, y - 46 * s, 520 * s * on, o.col || '#ffe9a0', .55 * on);
}
export function phoneNoSignal(t, lt, o = {}) {
  const c = S.c, x = o.x ?? W / 2, y = o.y ?? H / 2; c.save(); c.translate(x, y); c.rotate(.04);
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(-280 + 14, -450 + 20, 560, 900, 70); c.fill(); c.fillStyle = '#0c0e13'; rr(-280, -450, 560, 900, 70); c.fill(); c.strokeStyle = '#3a404c'; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#10151e'; rr(-256, -426, 512, 852, 52); c.fill();
  outlined('3:04', 0, -240, 130, { fill: '#e6ecf4' }); outlined('SUNDAY', 0, -150, 46, { fill: '#9aa6b8' });
  for (let i = 0; i < 4; i++) { c.fillStyle = i === 0 ? '#ff5a1f' : '#3a4250'; c.fillRect(-200 + i * 30, 210 - i * 22, 20, 30 + i * 22); }
  const blink = Math.sin(lt * 6) > -.2 ? 1 : .35; lin(-210, 150, -110, 250, '#ff5a1f', 10 * blink); outlined('NO SIGNAL', 0, 60, 74, { fill: '#ff5a1f', alpha: blink });
  c.restore();
}
// ---------------------------------------------------------------- ПЕЩЕРА: стена, свет
export function rockWall(t, lx, ly, r, o = {}) {
  const c = S.c, col = o.col || '#ffe9b0', k = o.k ?? 1, seed = o.seed || 1;
  c.fillStyle = '#231d18'; c.fillRect(-200, -200, W + 400, H + 400);
  for (let i = 0; i < 170; i++) { const x = rnd(i, seed) * (W + 300) - 150, y = rnd(i, seed + 1) * (H + 300) - 150, w = 70 + rnd(i, seed + 2) * 260, h = 50 + rnd(i, seed + 3) * 160, v = rnd(i, seed + 4);
    c.fillStyle = v < .4 ? 'rgba(10,8,6,.35)' : v < .75 ? 'rgba(88,76,62,.30)' : 'rgba(140,124,100,.24)';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y - h * .3); c.lineTo(x + w * .8, y + h * .8); c.lineTo(x - w * .1, y + h); c.closePath(); c.fill(); }
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3; for (let i = 0; i < 26; i++) { let x = rnd(i, seed + 9) * W, y = rnd(i, seed + 10) * H; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (rnd(i * 9 + j, 11) - .45) * 90; y += 40 + rnd(i * 9 + j, 12) * 60; c.lineTo(x, y); } c.stroke(); }
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(lx, ly, 0, lx, ly, r); g.addColorStop(0, rgba(col, .34 * k)); g.addColorStop(.6, rgba(col, .12 * k)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  const g2 = c.createRadialGradient(lx, ly, r * .35, lx, ly, r * 1.5); g2.addColorStop(0, 'rgba(1,1,2,0)'); g2.addColorStop(1, `rgba(1,1,2,${o.dark ?? .96})`); c.fillStyle = g2; c.fillRect(-100, -100, W + 200, H + 200);
  if (o.motes !== false) motes(t, lx - r, ly - r * .7, r * 2, r * 1.4, { n: 40, a: .7 * k, size: 2.4, inLight: (x, y) => clamp(1 - Math.hypot(x - lx, y - ly) / r) });
}
export function tallyMarks(x, y, n, s = 1, col = 'rgba(220,205,170,.85)', grow = 1) {
  const c = S.c; c.save(); c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = 9 * s;
  for (let i = 0; i < n; i++) { const grp = Math.floor(i / 5), k = i % 5, gx = x + grp * 130 * s + k * 24 * s; const u = i === n - 1 ? grow : 1; if (k < 4) lin(gx, y, gx + 4 * s, y + 90 * s * u, col, 9 * s); else lin(x + grp * 130 * s - 12 * s, y + 70 * s, gx + 12 * s, y + 20 * s, col, 9 * s); }
  c.restore();
}
export function arrowScratch(x, y, s, p, col = 'rgba(235,222,190,.95)') {   // стрелка, процарапывается на p=0..1
  const c = S.c, pts = [[0, 0, 260, 0], [260, 0, 190, -62], [260, 0, 190, 62]], tot = 3; c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = 12;
  pts.forEach(([a, b, d, e], i) => { const k = clamp(p * tot - i); if (k <= 0) return; c.beginPath(); c.moveTo(a, b); c.lineTo(lerp(a, d, k), lerp(b, e, k)); c.stroke(); }); c.restore();
  const k = clamp(p * tot), i = Math.min(2, Math.floor(p * tot)); const q = pts[i], u = clamp(p * tot - i); return [x + lerp(q[0], q[2], u) * s, y + lerp(q[1], q[3], u) * s];
}
export function energyDust(t, x, y, n = 30) {}
// ---------------------------------------------------------------- ШОССЕ-ЭФФЕКТЫ
export function dashboard(t, lt, o = {}) {   // приборка внутри машины: низ кадра. Рисуется поверх вида «из лобового»
  const c = S.c; c.save();
  const g = c.createLinearGradient(0, 640, 0, H); g.addColorStop(0, '#2a2c33'); g.addColorStop(1, '#0c0d10'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-50, 800); c.quadraticCurveTo(480, 640, 960, 670); c.quadraticCurveTo(1440, 640, 1970, 800); c.lineTo(1970, H + 50); c.lineTo(-50, H + 50); c.closePath(); c.fill();
  c.strokeStyle = '#0a0b0d'; c.lineWidth = 6; c.stroke();
  // щиток
  c.fillStyle = '#0b0d11'; rr(250, 820, 520, 190, 60); c.fill(); c.strokeStyle = '#3a404c'; c.lineWidth = 5; c.stroke();
  c.strokeStyle = '#5cf0b0'; c.lineWidth = 4; c.beginPath(); c.arc(430, 920, 64, Math.PI * .8, Math.PI * 2.2); c.stroke(); c.beginPath(); c.arc(610, 920, 64, Math.PI * .8, Math.PI * 2.2); c.stroke();
  const a = -2.3 + (o.speed ?? .3) * 4, a2 = -2.3 + .5 * 4; lin(430, 920, 430 + Math.cos(a) * 52, 920 + Math.sin(a) * 52, '#ff5a1f', 5); lin(610, 920, 610 + Math.cos(a2) * 52, 920 + Math.sin(a2) * 52, '#ff5a1f', 5);
  // руль
  c.strokeStyle = '#08090b'; c.lineWidth = 46; c.beginPath(); c.ellipse(480, 1010, 330, 170, 0, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); c.strokeStyle = '#2a2c33'; c.lineWidth = 30; c.stroke();
  // магнитола
  const rx = 1230, ry = 810, rw = 420, rh = 150; c.fillStyle = '#16181d'; rr(rx, ry, rw, rh, 20); c.fill(); c.strokeStyle = '#4a505c'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#05140f'; rr(rx + 24, ry + 22, 250, 80, 10); c.fill();
  const f = o.freq ?? 98.4; outlined(f.toFixed(1), rx + 150, ry + 64, 58, { fill: o.static ? '#ff9a3a' : '#5cf0b0', stroke: '#02120c', sw: .08, shadow: false }); outlined('FM', rx + 52, ry + 38, 20, { fill: '#5cf0b0', stroke: '#02120c', sw: .08, shadow: false });
  const da = o.dial ?? 0; c.save(); c.translate(rx + 340, ry + 78); c.rotate(da); c.fillStyle = '#2a2d34'; c.strokeStyle = '#0a0b0d'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 54, 0, TAU); c.fill(); c.stroke(); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; lin(Math.cos(q) * 40, Math.sin(q) * 40, Math.cos(q) * 52, Math.sin(q) * 52, '#555b66', 4); } lin(0, -52, 0, -26, '#f0c030', 8); c.restore();
  c.restore();
}
export function eqBars(t, x, y, w, h, n = 22, on = 1, col = '#5cf0b0', seed = 1) {
  const c = S.c; for (let i = 0; i < n; i++) { const v = on * (.25 + .75 * Math.abs(noise1(t * 7 + i * .9, seed + i))); c.fillStyle = col; c.fillRect(x + i * (w / n), y + h - v * h, w / n * .7, v * h); }
}
export function staticNoise(t, x, y, w, h, a = .5) {
  const c = S.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < 90; i++) { const px = x + rnd(i + Math.floor(t * 30) * 7, 3) * w, py = y + rnd(i + Math.floor(t * 30) * 7, 4) * h; c.fillStyle = `rgba(255,255,255,${a * rnd(i, 5)})`; c.fillRect(px, py, 6 + rnd(i, 6) * 40, 2 + rnd(i, 7) * 3); } c.restore();
}
