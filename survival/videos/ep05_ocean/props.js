// Предметы и инфографика ep05 (океан уходит). Всё — функции времени, координаты кадра 1920×1080.
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, poly } from '../../engine2/core.js';
import { glow, puff, fire, motes } from '../../engine2/fx.js';
import { outlined as T, UI, fmt } from '../../engine2/ui.js';
import { dadCode, morseAt, lightDot } from './loc.js';
export const W = 1920, H = 1080;
const INK = '#16181d';

// тёмный фон инфографики
export function infoBg(t, col = '#0b1624') {
  const c = S.c, g = c.createRadialGradient(W / 2, H * .45, 100, W / 2, H / 2, 1200); g.addColorStop(0, mixC(col, '#ffffff', .08)); g.addColorStop(1, '#03060c');
  c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
  c.strokeStyle = 'rgba(120,180,220,.05)'; c.lineWidth = 2; for (let x = -400; x < W + 400; x += 80) { c.beginPath(); c.moveTo(x, -400); c.lineTo(x, H + 400); c.stroke(); }
  for (let y = -400; y < H + 400; y += 80) { c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); }
}
// крупная надпись с пружинным появлением
export function bigText(lt, t0, text, x, y, size, o = {}) { const k = spring(lt, t0, 3, .42); if (k <= 0) return; T(text, x, y, size, { scale: .5 + .5 * k, alpha: clamp((lt - t0) * 5), fill: o.fill || '#fff', sw: o.sw ?? .1, rot: o.rot || 0 }); }

// ---- глобус: океаны уходят (k: 0 — полные, 1 — почти пусто)
const CONT = [[-.35, -.25, .32, .22], [-.2, .25, .18, .3], [.25, -.3, .4, .2], [.35, .1, .22, .28], [.05, -.05, .12, .1], [.55, .45, .14, .1]];
const DEEP = [[-.05, .1, .2, .3], [.6, -.1, .18, .35], [-.6, .05, .15, .3], [.2, .55, .3, .12]];
export function globe(t, x, y, r, k = 0, o = {}) {
  const c = S.c; glow(x, y, r * 1.5, '#4a9aff', .18);
  c.save(); ell(x, y, r, r); c.clip();
  c.fillStyle = mixC('#2b6aa5', '#8a7458', clamp(k * 1.2)); c.fillRect(x - r, y - r, 2 * r, 2 * r);
  const rot = (t * .05) % 2;
  const blob = (bx, by, rx, ry, col) => { for (const off of [0, -2, 2]) { const px = x + (bx + off - rot + 1) % 2 * r - r + (bx < -1 ? 0 : 0); c.fillStyle = col; ell(x + ((bx - rot + 3) % 2 - 1) * r * 1.0 + off * 0, y + by * r, rx * r, ry * r); c.fill(); break; } };
  DEEP.forEach(d => blob(d[0], d[1], d[2] * (1 - k * .55), d[3] * (1 - k * .55), mixC('#1c4f86', '#163e6a', k)));
  CONT.forEach(d => blob(d[0], d[1], d[2], d[3], '#5f8a48'));
  c.restore();
  const g = c.createRadialGradient(x - r * .4, y - r * .4, r * .1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(0,0,20,.45)'); c.fillStyle = g; ell(x, y, r, r); c.fill();
  c.strokeStyle = 'rgba(160,210,255,.5)'; c.lineWidth = 3; ell(x, y, r, r); c.stroke();
}
// ---- разрез Земли: кора, мантия, «губка» 410–660 км, вода уходит вниз
export function section(t, lt, o = {}) {
  const c = S.c, cx = W / 2, cy = 1500, R0 = 1200;
  const ring = (r, col) => { c.fillStyle = col; ell(cx, cy, r, r); c.fill(); };
  ring(R0, '#2c5f8e'); ring(R0 - 30, '#6b5a48'); ring(R0 - 60, '#a8502e'); ring(R0 - 330, '#8a3a24'); ring(R0 - 520, '#b04a2a'); ring(R0 - 800, '#e08a3a');
  // слой «губки»
  c.save(); ell(cx, cy, R0 - 330, R0 - 330); ell(cx, cy, R0 - 520, R0 - 520); c.restore();
  c.strokeStyle = 'rgba(120,200,255,.9)'; c.lineWidth = 4; c.setLineDash([10, 10]); ell(cx, cy, R0 - 330, R0 - 330); c.stroke(); ell(cx, cy, R0 - 520, R0 - 520); c.stroke(); c.setLineDash([]);
  // капли воды стекают по трещинам
  for (let i = 0; i < 40; i++) { const a = -Math.PI / 2 + (rnd(i, 3) - .5) * 1.4, u = ((lt * .35 + rnd(i, 4)) % 1), r = lerp(R0 - 20, R0 - 420, u);
    c.fillStyle = `rgba(140,210,255,${.9 * (1 - u * .5)})`; ell(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 7, 9); c.fill(); }
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .19; c.strokeStyle = 'rgba(10,10,14,.8)'; c.lineWidth = 5; c.beginPath();
    for (let k = 0; k <= 8; k++) { const r = lerp(R0, R0 - 330, k / 8); c.lineTo(cx + Math.cos(a + noise1(k + i * 3, 2) * .02) * r, cy + Math.sin(a + noise1(k + i * 3, 2) * .02) * r); } c.stroke(); }
  bigText(lt, .2, 'OCEAN', cx, cy - R0 - 30, 44, { fill: '#8fd0ff' });
  bigText(lt, .8, '410–660 KM: ROCK THAT HOLDS WATER', cx, cy - R0 + 420, 54, { fill: UI.key });
  if (o.diamond) bigText(lt, 1.6, 'FOUND INSIDE A DIAMOND, 2014', cx, 200, 64);
}
// ---- телефон с новостью
export function phone(t, lt, x, y, s, head, sub, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rot || 0);
  c.fillStyle = '#111317'; rr(-200, -400, 400, 800, 50); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#e9eef2'; rr(-180, -370, 360, 740, 34); c.fill();
  c.fillStyle = '#c8302a'; rr(-160, -330, 320, 60, 10); c.fill(); c.fillStyle = '#fff'; c.font = '34px Anton'; c.textAlign = 'center'; c.fillText(o.tag || 'BREAKING', 0, -288);
  c.fillStyle = '#1a2a3a'; rr(-160, -250, 320, 200, 10); c.fill();
  if (o.pic) o.pic(-160, -250, 320, 200);
  c.fillStyle = '#111'; c.font = '38px Anton'; c.textAlign = 'left';
  const lines = head.split('\n'); lines.forEach((l, i) => c.fillText(l, -160, -2 + i * 46));
  c.fillStyle = '#556'; c.font = '28px Anton'; (sub || '').split('\n').forEach((l, i) => c.fillText(l, -160, 30 + lines.length * 46 + i * 34));
  c.restore();
}
// ---- рация (VHF) крупно: o.talk — волна голоса, o.static — шипение
export function radio(t, lt, x, y, s, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#1d2024'; rr(-150, -380, 300, 640, 40); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#2a2e34'; c.fillRect(70, -560, 34, 190); c.strokeRect(70, -560, 34, 190);
  c.fillStyle = o.talk || o.static ? '#173a1c' : '#0b0d0c'; rr(-110, -330, 220, 110, 10); c.fill();
  if (o.talk || o.static) { c.fillStyle = '#7dff9a'; c.font = '44px Anton'; c.textAlign = 'center'; c.fillText('CH 16', 0, -258); glow(0, -275, 160, '#5adc7a', .25); }
  c.fillStyle = '#0e1012'; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { ell(-75 + j * 50, -150 + i * 44, 12, 12); c.fill(); }
  c.fillStyle = o.talk ? '#ff5040' : '#4a1410'; ell(0, -190, 12, 12); c.fill(); if (o.talk) glow(0, -190, 40, '#ff4030', .7);
  c.restore();
  if (o.talk || o.static) { c.strokeStyle = o.static ? 'rgba(200,220,210,.6)' : UI.key; c.lineWidth = 5; c.beginPath();
    for (let i = 0; i <= 120; i++) { const u = i / 120, xx = x + 260 * s + u * 700 * s, a = o.static ? (rnd(i + Math.floor(t * 30) * 131, 5) - .5) * 80 : Math.sin(u * 40 + t * 20) * 70 * (.3 + .7 * Math.abs(noise1(t * 6 + u * 3, 4))) * Math.sin(u * Math.PI);
      i ? c.lineTo(xx, y - 200 * s + a * s) : c.moveTo(xx, y - 200 * s + a * s); } c.stroke(); }
}
// ---- панель кода: ··· — — или морзянка; on — горит ли сейчас
export function codePanel(lt, x, y, seq, on, o = {}) {
  const c = S.c, n = seq.length, gap = 120;
  seq.forEach((s, i) => { const px = x + (i - (n - 1) / 2) * gap, vis = lt > (o.t0 || 0) + i * (o.step ?? .35);
    if (!vis) return; c.fillStyle = UI.key; if (s === '.') { ell(px, y, 26, 26); c.fill(); } else rr(px - 50, y - 18, 100, 36, 18), c.fill(); });
  if (o.label) bigText(lt, (o.t0 || 0) + n * (o.step ?? .35), o.label, x, y + 130, 80);
  if (on != null) glow(x, y - 220, 160, '#ffd890', on * .8);
}
// ---- лодка вдали ночью с огоньком кода
export function nightSea(t, lt, o = {}) {
  const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#02040b'); g.addColorStop(.55, '#0c1630'); g.addColorStop(1, '#040810');
  c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${.3 + .5 * rnd(i, 2)})`; c.fillRect(rnd(i, 3) * W, rnd(i, 4) * 520, 2, 2); }
  c.fillStyle = '#060c1a'; c.fillRect(-400, 560, W + 800, 900);
  c.strokeStyle = 'rgba(120,150,200,.18)'; c.lineWidth = 2; for (let i = 0; i < 50; i++) { const y = 570 + Math.pow(rnd(i, 7), 1.5) * 500, x = (rnd(i, 8) * W + t * 10) % W; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + (y - 560) * .1, y); c.stroke(); }
  const bx = o.x ?? 1200, by = 560 + Math.sin(t * 1.2) * 3;
  c.fillStyle = '#0a0d14'; poly([[bx - 60, by], [bx + 60, by], [bx + 45, by + 14], [bx - 50, by + 14]]); c.fill(); c.fillRect(bx - 10, by - 26, 26, 26); c.fillRect(bx - 30, by - 60, 3, 60);
  glow(bx + 3, by - 13, 30, '#ffd890', .5); const on = o.on ?? 0; if (on > 0) { glow(bx - 28, by - 64, 90, '#ffe0a0', on * .9); c.fillStyle = 'rgba(255,230,170,.25)'; c.fillRect(bx - 32, by + 16, 8, 120 * on); }
}
// ---- горшок с картошкой на огне/плитке
export function pot(t, x, y, s, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  if (o.fire !== false) fire(t, 0, 40, 160, 120, { seed: 4, k: .9, smoke: false });
  c.fillStyle = '#3a3e44'; c.beginPath(); c.moveTo(-200, -160); c.lineTo(200, -160); c.lineTo(180, 20); c.quadraticCurveTo(0, 60, -180, 20); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#8fb6c8'; ell(0, -160, 200, 40); c.fill(); c.stroke();
  for (let i = 0; i < 5; i++) { c.fillStyle = '#c9a25a'; ell(-110 + i * 55, -158 + Math.sin(t * 3 + i) * 3, 34, 16); c.fill(); }
  const b = o.boil ?? 1; c.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 26 * b; i++) { const u = (t * (1.5 + rnd(i, 3)) + rnd(i, 4)) % 1; ell(-170 + rnd(i, 5) * 340, -160 + (rnd(i, 6) - .5) * 50, 6 + u * 10, 4 + u * 6); c.fill(); }
  c.restore(); puff(t, 0, x, y - 180 * s, { n: 14, spread: 160 * s, up: .9, life: 2, size: 40 * s, a: .25 * (o.boil ?? 1), color: '230,235,240', seed: 6 });
}
// ---- коза (для «a lot of goats»)
export function goat(t, x, y, s, f = 1) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s * f, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4;
  const chew = Math.sin(t * 8) * 3;
  for (const lx of [-50, -30, 40, 60]) { c.beginPath(); c.moveTo(lx, -60); c.lineTo(lx, 0); c.stroke(); }
  c.fillStyle = '#efe9dc'; ell(0, -80, 80, 36); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(60, -100); c.lineTo(100, -150); c.lineTo(130, -120 + chew * .3); c.lineTo(80, -80); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#8a7a5a'; c.beginPath(); c.moveTo(100, -150); c.quadraticCurveTo(80, -190, 60, -180); c.stroke();
  c.fillStyle = INK; ell(108, -136, 4, 4); c.fill(); c.beginPath(); c.moveTo(122, -118); c.lineTo(118, -100 + chew); c.stroke();
  c.restore();
}
// ---- бинокль: чёрная маска с двумя кругами поверх кадра
export function binoMask(k = 1) {
  const c = S.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, 0, W, H); c.moveTo(W / 2 - 300 + 420, H / 2); c.arc(W / 2 - 300, H / 2, 420, 0, TAU); c.moveTo(W / 2 + 300 + 420, H / 2); c.arc(W / 2 + 300, H / 2, 420, 0, TAU);
  c.fillStyle = `rgba(0,0,0,${k})`; c.fill('evenodd'); c.restore();
}
// ---- ящик жеребьёвки и записка
export function lotteryNote(lt, x, y, s, text, k) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-.05);
  c.fillStyle = '#f4efe2'; rr(-260, -120, 520, 240, 8); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#1a1a1a'; c.font = '64px Caveat'; c.textAlign = 'center'; c.globalAlpha = clamp(k); c.fillText(text, 0, 20); c.restore();
}
// ---- шкала-полоса (вода/воздух)
export function gaugeBar(x, y, w, h, v, max, col, label, valTxt) {
  const c = S.c; c.fillStyle = 'rgba(255,255,255,.08)'; rr(x, y, w, h, 16); c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.stroke();
  const k = clamp(v / max); c.fillStyle = col; rr(x + 6, y + h - 6 - (h - 12) * k, w - 12, (h - 12) * k, 12); c.fill();
  T(label, x + w / 2, y + h + 56, 44, { sw: .1 }); if (valTxt) T(valTxt, x + w / 2, y - 40, 60, { fill: UI.key, sw: .1 });
}
// ---- карта: Британия + Европа (k — сколько суши проявилось между ними)
export function mapBridge(t, lt, k, o = {}) {
  const c = S.c; c.fillStyle = mixC('#2b6aa5', '#8a7458', k * .9); c.fillRect(-400, -400, W + 800, H + 800);
  c.fillStyle = '#5f8a48'; c.strokeStyle = INK; c.lineWidth = 4;
  poly([[520, 180], [640, 140], [700, 260], [660, 380], [760, 520], [700, 700], [560, 760], [500, 640], [540, 520], [470, 400], [520, 300]]); c.fill(); c.stroke();     // Британия
  poly([[380, 380], [460, 360], [470, 480], [400, 520], [350, 460]]); c.fill(); c.stroke();                                                                       // Ирландия
  poly([[900, 100], [1900, 60], [1950, 1100], [1000, 1100], [900, 860], [960, 700], [880, 560], [960, 420]]); c.fill(); c.stroke();                              // Европа
  if (k > 0) { c.fillStyle = rgba('#b8a070', clamp(k)); poly([[700, 300], [960, 300], [960, 760], [700, 760]]); c.fill(); }
  T(o.title || 'BRITAIN', 600, 470, 44, { sw: .1 }); T('EUROPE', 1400, 560, 54, { sw: .1 });
  if (o.label) bigText(lt, .6, o.label, W / 2, 940, 72, { fill: UI.key });
}
// ---- водолаз с кожаным мешком у подводного родника (Бахрейн)
export function diver(t, lt) {
  const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a6a8a'); g.addColorStop(1, '#06283a'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
  for (let i = 0; i < 40; i++) { const u = (lt * .3 + rnd(i, 2)) % 1; c.fillStyle = 'rgba(200,240,255,.5)'; ell(860 + Math.sin(i + lt * 2) * 30 + (rnd(i, 3) - .5) * 80, 900 - u * 900, 4 + rnd(i, 4) * 6, 4 + rnd(i, 4) * 6); c.fill(); }
  c.fillStyle = '#c8b890'; c.fillRect(-400, 920, W + 800, 400); c.fillStyle = '#7ad0e8'; ell(860, 930, 90, 20); c.fill();
  const x = 980 + Math.sin(lt * .8) * 20, y = 640 + Math.sin(lt * 1.3) * 12; c.save(); c.translate(x, y); c.rotate(.5); c.strokeStyle = INK; c.lineWidth = 6; c.fillStyle = '#d8b898';
  ell(0, 0, 40, 40); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 40); c.lineTo(0, 200); c.moveTo(0, 200); c.lineTo(-40 + Math.sin(lt * 4) * 20, 320); c.moveTo(0, 200); c.lineTo(40 - Math.sin(lt * 4) * 20, 320); c.moveTo(0, 90); c.lineTo(-90, 160); c.stroke(); c.restore();
  c.fillStyle = '#7a4a2a'; ell(880, 860, 60, 44); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
}
// ---- схема: склон, вода уходит, склон съезжает
export function slideDiagram(t, lt, k) {
  infoBg(t, '#1a1410'); const c = S.c;
  c.fillStyle = '#2b6aa5'; poly([[900, 600], [1900, 600], [1900, 1000], [1300, 1000]]); c.globalAlpha = 1 - k * .6; c.fill(); c.globalAlpha = 1;
  c.fillStyle = '#7a6a54'; poly([[0, 400], [500, 400], [1500, 1000], [0, 1000]]); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  const d = eIO(clamp(k * 1.4 - .3)); c.fillStyle = '#9a7a54'; poly([[600 + d * 300, 460 + d * 180], [950 + d * 300, 670 + d * 180], [1250 + d * 260, 860 + d * 120], [800 + d * 300, 860 + d * 120]]); c.fill(); c.stroke();
  if (d > 0) puff(t, 0, 1100 + d * 300, 800, { n: 20, spread: 400, up: .3, life: 2, size: 60, a: .3 * d, color: '180,160,130', seed: 8 });
}
