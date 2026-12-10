// Реквизит и мини-сцены части 1 (ep04): часы на запястье, термостат, лейка, листья со снегом, поле с инеем, провода с птицами,
// петухи, полки супермаркета, табличка «WHAT IF / REAL», окно с дождём, скотч на щели, свеча. Кадр = f(t), без Math.random.
import { S, TAU, clamp, lerp, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, glow, snow, motes, contactShadow, outlined, pill, UI, personDraw, look, hero, DC } from './kit.js';

export const W = 1920, H = 1080;
const INK = '#0c0f16', SKIN = '#f1f6f8', JAC = '#2f6468', JACSH = '#234c50';
const lin = (x0, y0, x1, y1, col, w) => { const c = S.c; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
export const grad = (a, b, y0 = 0, y1 = H) => { const c = S.c, g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-60, y0 - 60, W + 120, y1 - y0 + 120); };
// фон крупного плана: ночь/снег, тёплое пятно за спиной
export function nightBg(t, o = {}) {
  grad(o.top || '#04070e', o.bot || '#101828');
  glow(o.gx ?? 960, o.gy ?? 480, o.gr ?? 900, o.col || '#2a4a7a', o.ga ?? .22);
  if (o.warm) glow(o.wx ?? 1500, o.wy ?? 700, 700, '#ff9a4a', o.warm);
  if (o.snow !== false) { snow(t, { n: 80, a: .7, seed: 3, wind: o.wind ?? 30, speed: 70, size: 3.2 }); snow(t, { n: 14, a: .45, seed: 9, wind: (o.wind ?? 30) * 1.6, speed: 130, size: 6.5 }); }
}
// тепличный фон: розовая дымка и силуэты рядов
export function ghBg(t, o = {}) {
  grad('#150a24', '#3a1a46'); glow(960, 360, 1100, '#ff7cc0', .32 * (o.k ?? 1)); glow(960, 460, 500, '#ffe6f2', .16 * (o.k ?? 1));
  const c = S.c; for (let i = 0; i < 14; i++) { const x = i * 150 - 40, h = 160 + rnd(i, 2) * 90; c.fillStyle = rgba('#0c0716', .55); ell(x, 900, 110, h); c.fill(); }
  motes(t, 0, 200, W, 700, { n: 30, a: .35 });
}

// ---------------------------------------------------------------- ЧАСЫ НА ЗАПЯСТЬЕ (крупно)
// hh — часы (8, 9, 10), mm — минуты; tick — время с последнего скачка стрелок (для дрожи)
export function watchClose(t, o = {}) {
  const c = S.c, hh = o.hh ?? 8, mm = o.mm ?? 0, tk = o.tick ?? 9;
  nightBg(t, { gx: 1000, gy: 520, ga: .3, col: '#6a7aa0', snow: true });
  const cx = 980, cy = 560, ang = -.42;
  // предплечье из левого нижнего угла: рукав, манжета, запястье
  c.save(); c.translate(cx, cy); c.rotate(ang);
  c.fillStyle = JAC; c.strokeStyle = INK; c.lineWidth = 8; rr(-1500, -250, 1100, 500, 40); c.fill(); c.stroke();
  c.fillStyle = JACSH; c.fillRect(-1500, 60, 1100, 190); c.fillStyle = '#1b3a3e'; rr(-470, -262, 90, 524, 24); c.fill(); c.stroke();
  c.fillStyle = SKIN; c.beginPath(); c.moveTo(-390, -170); c.lineTo(1400, -150); c.lineTo(1400, 150); c.lineTo(-390, 170); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(150,175,190,.35)'; c.fillRect(-390, 70, 1790, 90);
  // ремешок
  c.fillStyle = '#2a2018'; c.fillRect(-150, -190, 300, 380); c.strokeStyle = '#120c08'; c.lineWidth = 6; c.strokeRect(-150, -190, 300, 380);
  for (let i = 0; i < 4; i++) { c.fillStyle = '#1a120c'; c.fillRect(-150, -150 + i * 90, 300, 8); }
  c.restore();
  // циферблат (прямо на зрителя, чуть повёрнут)
  c.save(); c.translate(cx, cy - 10); c.rotate(ang * .4);
  glow(0, 0, 330, '#ffe9b0', .12);
  c.fillStyle = '#7a8088'; c.beginPath(); c.arc(0, 0, 232, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke();
  c.fillStyle = '#f2eee2'; c.beginPath(); c.arc(0, 0, 204, 0, TAU); c.fill(); c.lineWidth = 5; c.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; lin(Math.sin(a) * (big ? 150 : 176), -Math.cos(a) * (big ? 150 : 176), Math.sin(a) * 194, -Math.cos(a) * 194, INK, big ? 9 : 3); }
  c.fillStyle = INK; c.font = '48px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [n, a] of [[12, 0], [3, 90], [6, 180], [9, 270]]) c.fillText(String(n), Math.sin(a * Math.PI / 180) * 116, -Math.cos(a * Math.PI / 180) * 116);
  const jit = Math.sin(tk * 60) * .06 * Math.exp(-tk * 9) * (tk < .6 ? 1 : 0);
  const ha = ((hh % 12) + mm / 60) / 12 * TAU + jit, ma = mm / 60 * TAU + jit * 1.4;
  lin(0, 0, Math.sin(ha) * 100, -Math.cos(ha) * 100, INK, 17); lin(0, 0, Math.sin(ma) * 158, -Math.cos(ma) * 158, INK, 10);
  const sa = (t * 6) % TAU; lin(-Math.sin(sa) * 24, Math.cos(sa) * 24, Math.sin(sa) * 170, -Math.cos(sa) * 170, '#c8362a', 4);
  c.fillStyle = '#c8362a'; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(-190, -60); c.quadraticCurveTo(-60, -210, 150, -150); c.lineTo(100, -120); c.quadraticCurveTo(-40, -150, -170, -30); c.closePath(); c.fill();
  c.restore();
}

// ---------------------------------------------------------------- ТЕРМОСТАТ на стене теплицы
export function thermostat(t, o = {}) {
  const c = S.c, v = o.v ?? 21.0;
  ghBg(t, { k: .8 });
  c.fillStyle = '#6a7a72'; c.fillRect(0, 140, W, 1000); for (let i = 0; i < 14; i++) lin(i * 150, 140, i * 150, H, 'rgba(0,0,0,.25)', 6);
  c.save(); c.translate(960, 500); c.fillStyle = 'rgba(0,0,0,.4)'; rr(-250 + 16, -300 + 24, 500, 600, 36); c.fill();
  c.fillStyle = '#e8e6dc'; c.strokeStyle = INK; c.lineWidth = 8; rr(-250, -300, 500, 600, 36); c.fill(); c.stroke();
  c.fillStyle = '#10241a'; rr(-190, -240, 380, 220, 18); c.fill(); c.stroke();
  const flick = .85 + .15 * noise1(t * 5, 2); c.fillStyle = rgba('#7dffb0', flick); c.font = '150px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v.toFixed(1) + '°', 0, -122);
  c.fillStyle = rgba('#7dffb0', .6); c.font = '38px Anton'; c.fillText('HEAT ON', -80, -52); c.fillText('FAN', 120, -52);
  c.fillStyle = '#b8b4a6'; c.beginPath(); c.arc(0, 150, 100, 0, TAU); c.fill(); c.stroke(); lin(0, 150, 50 * Math.sin(.7 + Math.sin(t * .6) * .08), 150 - 50 * Math.cos(.7), INK, 10);
  c.fillStyle = '#c8362a'; c.beginPath(); c.arc(-170, 250, 14, 0, TAU); c.fill(); glow(-170, 250, 40, '#ff3a22', .5 * (.6 + .4 * Math.sin(t * 3)));
  c.restore();
}

// ---------------------------------------------------------------- ЛЕЙКА и капли (рисуется поверх героя в 3D-сцене)
export function waterCan(t, x, y, R, o = {}) {   // (x,y) — рука, R — радиус головы героя
  const c = S.c, f = o.facing || 1, tilt = o.tilt ?? .5, k = R / 27 * 2.4;
  c.save(); c.translate(x, y); c.scale(f, 1); c.rotate(tilt);
  c.fillStyle = '#5a7a86'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, k * .8); c.beginPath(); c.roundRect(-9 * k, -8 * k, 18 * k, 15 * k, 3 * k); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(8 * k, -2 * k); c.lineTo(24 * k, -12 * k); c.lineTo(25 * k, -9 * k); c.lineTo(9 * k, 3 * k); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-6 * k, -8 * k); c.quadraticCurveTo(0, -17 * k, 6 * k, -8 * k); c.stroke();
  c.restore();
  if (o.drops !== false) { c.fillStyle = 'rgba(170,215,245,.85)'; const sx = x + f * 24 * k * Math.cos(tilt), sy = y - 11 * k * Math.cos(tilt) + 24 * k * Math.sin(tilt);
    for (let i = 0; i < 9; i++) { const u = ((t * 1.8 + i / 9) % 1), px = sx + f * u * 30 * k * .6, py = sy + u * u * 90 * k; c.beginPath(); c.arc(px, py, Math.max(1.4, k * .5) * (1 - u * .4), 0, TAU); c.fill(); } }
}

// ---------------------------------------------------------------- ЛИСТЬЯ ЛЕТОМ + СНЕГ
export function summerSnow(t, o = {}) {
  const c = S.c; grad('#1a2230', '#2a3a4a'); glow(960, 300, 1100, '#a8b8c8', .22);
  for (let i = 0; i < 26; i++) { const x = rnd(i, 1) * 2200 - 150, y = rnd(i, 2) * 760 + 40, s = 90 + rnd(i, 3) * 120, a = rnd(i, 4) * TAU + Math.sin(t * .8 + i) * .05;
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = mixC('#2c6a34', '#4c9a44', rnd(i, 5)); c.strokeStyle = '#0d2a14'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -s); c.bezierCurveTo(s * .7, -s * .5, s * .6, s * .5, 0, s); c.bezierCurveTo(-s * .6, s * .5, -s * .7, -s * .5, 0, -s); c.fill(); c.stroke();
    lin(0, -s, 0, s, '#1a4a22', 3); c.fillStyle = 'rgba(240,248,255,.7)'; c.beginPath(); c.ellipse(0, -s * .2 + noise1(i, 3) * s * .2, s * .26, s * .12, 0, 0, TAU); c.fill(); c.restore(); }
  snow(t, { n: 110, a: .95, seed: 3, wind: 20, speed: 90, size: 4 }); snow(t, { n: 24, a: .7, seed: 8, wind: 40, speed: 160, size: 9 });
}
// ладонь героя в варежке ловит снежинку
export function palmFlake(t, lt, o = {}) {
  const c = S.c; grad('#101826', '#243448'); snow(t, { n: 70, a: .8, seed: 5, wind: 20, speed: 80, size: 3.5 });
  const k = eOut(clamp(lt / .5)), x = 960, y = lerp(1300, 800, k) + Math.sin(t * 1.4) * 6;
  c.save(); c.translate(x, y); c.rotate(-.08);
  c.fillStyle = JAC; c.strokeStyle = INK; c.lineWidth = 8; rr(-150, 130, 300, 700, 30); c.fill(); c.stroke(); c.fillStyle = '#1b3a3e'; rr(-166, 110, 332, 70, 20); c.fill(); c.stroke();
  c.fillStyle = '#f4f8f9'; c.beginPath(); c.roundRect(-150, -150, 300, 290, 120); c.fill(); c.stroke();
  for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(-150 + i * 76, -300 + Math.abs(i - 1) * 24, 70, 220, 34); c.fill(); c.stroke(); }
  c.beginPath(); c.roundRect(-210, -40, 90, 170, 40); c.fill(); c.stroke();
  // снежинка садится на ладонь и тает
  const fy = lerp(-700, -60, eIO(clamp((lt - .1) / 1.3))), melt = clamp((lt - 1.6) / 1.4), fs = 52 * (1 - melt * .7);
  c.translate(30, fy); c.rotate(lt * .6); c.strokeStyle = `rgba(190,225,250,${1 - melt * .6})`; c.lineWidth = 7; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -fs); c.moveTo(0, -fs * .55); c.lineTo(fs * .28, -fs * .8); c.moveTo(0, -fs * .55); c.lineTo(-fs * .28, -fs * .8); c.stroke(); c.restore(); }
  c.restore();
}

// ---------------------------------------------------------------- ПОЛЕ: ростки покрываются инеем (k 0..1)
export function fieldFrost(t, o = {}) {
  const c = S.c, k = o.k ?? 0; grad(mixC('#4a5a6a', '#2a3440', k), mixC('#2a4a2a', '#34404a', k), 0, 620); glow(960, 560, 1200, '#c8d8e8', .18);
  c.fillStyle = mixC('#2c3c22', '#3c4650', k); c.fillRect(-20, 560, W + 40, 540);
  for (let r = 0; r < 9; r++) { const y = 600 + r * r * 5 + r * 20, s = .35 + r * .16, n = 12 + r;
    for (let i = 0; i < n; i++) { const x = (i + .5) / n * (W + 200) - 100 + (r % 2) * 40, h = 90 * s; c.strokeStyle = mixC('#1a3a16', '#26323a', k); c.lineWidth = 4 * s; lin(x, y, x + Math.sin(t + i) * 3, y - h, mixC('#2a6a28', '#5a6c76', k), 6 * s);
      for (const sd of [-1, 1]) { c.fillStyle = mixC('#3a8a30', '#9ab0bc', k); c.beginPath(); c.ellipse(x + sd * h * .26, y - h * .62, h * .3, h * .13, sd * -.5, 0, TAU); c.fill(); if (k > .2) { c.fillStyle = `rgba(235,245,255,${.75 * k})`; c.beginPath(); c.ellipse(x + sd * h * .26, y - h * .7, h * .28, h * .06, sd * -.5, 0, TAU); c.fill(); } } } }
  if (k > .1) for (let i = 0; i < 30; i++) { const x = rnd(i, 3) * W, y = 600 + rnd(i, 4) * 440; c.fillStyle = `rgba(230,240,255,${.35 * k})`; ell(x, y, 10 + rnd(i, 5) * 30, 3 + rnd(i, 6) * 5); c.fill(); }
  snow(t, { n: Math.round(90 * k), a: .9, seed: 4, wind: 30, speed: 80, size: 3.5 });
}

// ---------------------------------------------------------------- ПРОВОДА с птицами
export function wiresBirds(t, o = {}) {
  const c = S.c; grad('#1a1010', '#4a3020'); glow(1300, 760, 900, '#a86a34', .3);
  for (const [y, sag] of [[300, 50], [420, 70], [540, 60]]) { c.strokeStyle = '#06070a'; c.lineWidth = 5; c.beginPath(); for (let x = -40; x <= 1960; x += 40) { const u = x / 1920, yy = y + Math.sin(u * Math.PI) * sag; x < -39 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
  c.fillStyle = '#06070a'; c.fillRect(160, 120, 38, 1000); c.fillRect(1730, 120, 38, 1000); c.fillRect(70, 200, 230, 26); c.fillRect(1640, 200, 230, 26);
  for (let i = 0; i < 17; i++) { const wi = i % 3, y0 = [300, 420, 540][wi], sg = [50, 70, 60][wi], u = .08 + rnd(i, 1) * .84, x = u * 1920, y = y0 + Math.sin(u * Math.PI) * sg - 4, s = 1 + rnd(i, 2) * .6, fl = Math.floor(t * .5 + rnd(i, 4) * 9) % 5 === 0 ? 1 : 0, dir = rnd(i, 3) < .5 ? 1 : -1;
    c.save(); c.translate(x, y); c.scale(dir * s, s); c.fillStyle = '#05060a'; c.beginPath(); c.ellipse(0, -16, 22, 16, -.2, 0, TAU); c.fill(); c.beginPath(); c.arc(18, -28 - fl * 2, 10, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(27, -28); c.lineTo(38, -26); c.lineTo(27, -24); c.fill(); c.beginPath(); c.moveTo(-18, -20); c.lineTo(-46, -8); c.lineTo(-22, -10); c.fill(); c.fillRect(-4, -4, 3, 9); c.fillRect(5, -4, 3, 9); c.restore(); }
}
// ---------------------------------------------------------------- ПЕТУХИ молчат на заборе
export function roosters(t, o = {}) {
  const c = S.c; grad('#14100e', '#3a2a1e'); glow(900, 700, 1000, '#9a6a3a', .28);
  c.fillStyle = '#1a120c'; c.fillRect(0, 640, W, 440); for (let i = 0; i < 18; i++) { c.fillStyle = '#2a1c12'; c.fillRect(i * 118 - 20, 470, 70, 460); c.fillStyle = '#10090a'; c.fillRect(i * 118 + 22, 470, 8, 460); }
  c.fillStyle = '#2a1c12'; c.fillRect(0, 560, W, 36); c.fillRect(0, 760, W, 30);
  for (let i = 0; i < 3; i++) { const x = 420 + i * 500, y = 560, s = 2.6 + i * .15, tw = Math.sin(t * .5 + i * 2) * .06, tur = noise1(t * .4 + i * 5, i) * .12;
    c.save(); c.translate(x, y); c.scale(i % 2 ? -s : s, s);
    c.fillStyle = '#9a3a1a'; c.strokeStyle = '#0c0806'; c.lineWidth = 2; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(-36 + k * 3, -40 - k * 12 + tw * 40 * k, 7, 30, -.6 - k * .12, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = '#b8601e'; c.beginPath(); c.ellipse(0, -34, 38, 28, .1, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#5a2a14'; c.beginPath(); c.ellipse(8, -30, 22, 12, .3, 0, TAU); c.fill();
    c.save(); c.translate(26, -58); c.rotate(tur); c.fillStyle = '#b8601e'; c.beginPath(); c.ellipse(4, -10, 14, 22, .2, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#d82a1a'; c.beginPath(); c.moveTo(-2, -32); c.quadraticCurveTo(4, -48, 10, -32); c.quadraticCurveTo(14, -38, 16, -28); c.closePath(); c.fill();
    c.fillStyle = '#e8a020'; c.beginPath(); c.moveTo(16, -12); c.lineTo(32, -8); c.lineTo(16, -4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#0c0806'; c.beginPath(); c.arc(10, -14, 2.4, 0, TAU); c.fill(); c.fillStyle = '#d82a1a'; ell(18, 2, 4, 7); c.fill(); c.restore();
    c.strokeStyle = '#d8a020'; c.lineWidth = 5; c.beginPath(); c.moveTo(-6, -8); c.lineTo(-6, 22); c.moveTo(8, -8); c.lineTo(8, 22); c.stroke(); c.restore(); }
}

// ---------------------------------------------------------------- ПОЛКИ СУПЕРМАРКЕТА: свечи / батарейки / фонарики раскупают
export function shelves(t, o = {}) {   // e = [свечи, батарейки, фонарики] 0..1 — доля опустошения
  const c = S.c, e = o.e || [0, 0, 0]; grad('#2a2e30', '#161a1c'); c.fillStyle = '#d8d6c8'; for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(255,250,220,${.55 + .1 * noise1(t * 3 + i, 4)})`; rr(180 + i * 300, 40, 220, 26, 8); c.fill(); glow(290 + i * 300, 70, 260, '#fff6d0', .18); }
  const rows = [['CANDLES', '#e8c860', (x, y, i) => { c.fillStyle = '#f2ecd8'; rr(x - 11, y - 62, 22, 62, 4); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = '#e8a020'; ell(x, y - 72, 5, 9); c.fill(); }],
    ['BATTERIES', '#e86a3a', (x, y, i) => { c.fillStyle = i % 2 ? '#d8402a' : '#2a6ac8'; rr(x - 24, y - 90, 48, 90, 6); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = '#f0e8c8'; c.fillRect(x - 24, y - 56, 48, 22); }],
    ['FLASHLIGHTS', '#4ab0e8', (x, y, i) => { c.fillStyle = '#2a2e3a'; rr(x - 14, y - 100, 28, 100, 6); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = '#e8c020'; rr(x - 22, y - 124, 44, 30, 8); c.fill(); c.stroke(); }]];
  rows.forEach(([nm, col, draw], r) => {
    const y = 330 + r * 220; c.fillStyle = '#5a4a38'; c.fillRect(70, y, W - 140, 22); c.fillStyle = '#2a2018'; c.fillRect(70, y + 22, W - 140, 8);
    c.fillStyle = col; rr(120, y + 40, 360, 62, 12); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fillStyle = INK; c.font = '50px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, 300, y + 74);
    const n = 20; for (let i = 0; i < n; i++) { const x = 160 + i * 84, gone = clamp(e[r] * 1.25 - rnd(i, r + 3) * .25); if (gone >= 1) continue; c.save(); c.globalAlpha = 1 - gone; draw(x + 380 * (i < 5 ? 0 : 0), y, i); c.restore(); }
    if (e[r] > .9) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(70, y - 120, W - 140, 120); }
  });
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, 960, W, 120);
}

// ---------------------------------------------------------------- «WHAT IF» vs «REAL»
export function versus(t, o = {}) {
  const c = S.c, a = o.a ?? 1, b = o.b ?? 1; grad('#070a14', '#101828'); glow(960, 540, 1100, '#2a3a6a', .2);
  const panel = (x, k, title, col, lines) => { if (k <= .01) return; const sc = .85 + .15 * Math.min(1.1, spring(t, o.t0 ?? 0, 3, .45)); c.save(); c.translate(x, 500); c.scale(sc, sc); c.globalAlpha = clamp(k * 3);
    c.fillStyle = 'rgba(0,0,0,.5)'; rr(-420 + 12, -330 + 20, 840, 640, 36); c.fill(); c.fillStyle = '#e8eaf0'; c.strokeStyle = INK; c.lineWidth = 8; rr(-420, -330, 840, 640, 36); c.fill(); c.stroke();
    c.fillStyle = col; rr(-420, -330, 840, 130, 36); c.fill(); c.fillRect(-420, -260, 840, 60); c.strokeRect(-420, -330, 840, 130 + 0);
    outlined(title, 0, -265, 100, { fill: '#fff' }); lines.forEach((l, i) => { c.fillStyle = INK; c.font = '60px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = clamp(k * 3 - i * .4); c.fillText(l, 0, -120 + i * 110); }); c.restore(); };
  panel(480, a, 'WHAT IF', '#c0302a', ['SKY GOES BLACK', 'FOR 10 YEARS', 'NO SUN. NO HARVEST.']);
  panel(1440, b, 'REAL', '#2a8a4a', ['THE COLD', 'THE FOOD', 'THE PEOPLE']);
  if (a > .5 && b > .5) { c.save(); c.translate(960, 500); c.rotate(-.1); outlined('VS', 0, 0, 120, { fill: UI.key, scale: .8 + .2 * spring(t, (o.t0 ?? 0) + .2, 3, .4) }); c.restore(); }
}

// ---------------------------------------------------------------- ОКНО С ДОЖДЁМ (Швейцария 1816)
export function rainWindow(t, o = {}) {
  const c = S.c; grad('#10161e', '#2a3640'); glow(1400, 600, 900, '#ffc070', .22);
  c.fillStyle = '#1a2430'; c.fillRect(300, 120, 1320, 760);
  c.save(); c.beginPath(); c.rect(340, 160, 1240, 680); c.clip(); grad('#3a4a58', '#6a7a82', 160, 840);
  c.fillStyle = '#26343a'; c.beginPath(); c.moveTo(340, 600); for (let x = 340; x <= 1580; x += 40) c.lineTo(x, 560 + fbm1(x * .004, 3) * 80); c.lineTo(1580, 840); c.lineTo(340, 840); c.fill();
  for (let i = 0; i < 200; i++) { const x = ((rnd(i, 1) * 1400 + t * -90) % 1400 + 1400) % 1400 + 280, y = ((rnd(i, 2) * 900 + t * 1500 * (.6 + rnd(i, 3) * .6)) % 900) + 120; c.strokeStyle = `rgba(190,215,235,${.25 + .35 * rnd(i, 4)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 10, y + 40); c.stroke(); }
  for (let i = 0; i < 14; i++) { const x = 360 + rnd(i, 5) * 1200, y0 = 180 + rnd(i, 6) * 300, y = y0 + ((t * (40 + rnd(i, 7) * 50)) % 420); c.fillStyle = 'rgba(210,230,245,.35)'; ell(x, y, 6, 12); c.fill(); }
  c.restore(); c.strokeStyle = '#0c1016'; c.lineWidth = 22; c.strokeRect(340, 160, 1240, 680); lin(960, 160, 960, 840, '#0c1016', 18); lin(340, 500, 1580, 500, '#0c1016', 18);
  c.fillStyle = '#1a1208'; c.fillRect(0, 880, W, 200); c.fillStyle = '#3a2814'; c.fillRect(0, 870, W, 26);
  // свеча и перо на подоконнике
  c.fillStyle = '#efe6cc'; rr(1500, 760, 44, 114, 6); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); const fl = .85 + .15 * noise1(t * 9, 3); glow(1522, 738, 220, '#ffb050', .5 * fl); c.fillStyle = '#ffd890'; ell(1522, 738, 9 * fl, 22 * fl); c.fill();
  lin(430, 850, 700, 780, '#f0e8d8', 8); lin(700, 780, 760, 770, '#c8b890', 4);
}

// ---------------------------------------------------------------- ТРЕЩИНА В ОКНЕ: скотч заклеивает щель света
export function tapeCrack(t, o = {}) {
  const c = S.c, k = o.k ?? 0; grad('#1a1410', '#0a0806');
  c.fillStyle = '#2a2018'; c.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? 'rgba(255,200,140,.04)' : 'rgba(0,0,0,.14)'; c.fillRect(0, i * 92, W, 92); }
  c.fillStyle = '#0a0a0c'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2018'; c.fillRect(0, 0, 560, H); c.fillRect(1360, 0, 560, H);   // шторы
  const lx = 700, lw = 520, fy0 = 80;
  c.save(); c.fillStyle = '#1a1c24'; c.fillRect(lx, 0, lw, H);
  // щель света по краю шторы
  const leak = 1 - clamp(k * 1.05);
  if (leak > 0) { glow(960, 540, 700, '#ffc890', .55 * leak); c.fillStyle = `rgba(255,236,190,${leak})`; c.fillRect(940, 0, 38, H); }
  c.restore();
  // полосы скотча сверху вниз
  const n = 6; for (let i = 0; i < n; i++) { const u = clamp(k * n - i); if (u <= 0) continue; const y = 40 + i * 170, h = 170 * u; c.fillStyle = '#b8b4a4'; c.strokeStyle = '#5a5648'; c.lineWidth = 3; c.fillRect(920, y, 78, h); c.strokeRect(920, y, 78, h); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(924, y, 14, h); }
  // рука с мотком скотча
  const hy = 40 + clamp(k) * 1020; c.fillStyle = '#f4f8f9'; c.strokeStyle = INK; c.lineWidth = 8; rr(1050, hy - 90, 220, 170, 70); c.fill(); c.stroke();
  c.fillStyle = JAC; rr(1220, hy - 70, 720, 140, 24); c.fill(); c.stroke(); c.fillStyle = '#c8c4b0'; c.beginPath(); c.arc(1110, hy + 10, 62, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#2a2018'; c.beginPath(); c.arc(1110, hy + 10, 30, 0, TAU); c.fill(); c.stroke();
}

// ---------------------------------------------------------------- СВЕЧА гаснет (задули)
export function candleOut(t, lt, o = {}) {
  const c = S.c; grad('#06080e', '#10131c'); const out = clamp((lt - (o.at ?? .8)) / .25);
  c.fillStyle = '#eee4c6'; c.strokeStyle = INK; c.lineWidth = 6; rr(900, 520, 120, 420, 14); c.fill(); c.stroke(); c.fillStyle = '#c8b890'; rr(880, 930, 160, 40, 10); c.fill(); c.stroke();
  c.strokeStyle = '#201810'; c.lineWidth = 6; c.beginPath(); c.moveTo(960, 520); c.lineTo(960, 470); c.stroke();
  const fl = (1 - out) * (.9 + .1 * noise1(t * 11, 3)) * (lt < (o.at ?? .8) ? 1 + Math.sin(lt * 30) * .06 : 1);
  if (fl > .02) { glow(960, 400, 520 * fl, '#ffa850', .55 * fl); c.fillStyle = `rgba(255,200,110,${fl})`; c.beginPath(); c.ellipse(960, 410, 36 * fl, 82 * fl, Math.sin(lt * 20) * .05, 0, TAU); c.fill(); c.fillStyle = `rgba(255,248,220,${fl})`; c.beginPath(); c.ellipse(960, 430, 16 * fl, 40 * fl, 0, 0, TAU); c.fill(); }
  else { c.strokeStyle = 'rgba(200,200,210,.5)'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 40; i++) { const u = i / 40, y = 470 - u * 330 * clamp((lt - (o.at ?? .8)) / 1.4), x = 960 + Math.sin(u * 7 + lt * 3) * 18 * u; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
}

// ---------------------------------------------------------------- АГНЕС рядом с героем: мини-подпись возраста
export function stamp(t, lt, text, o = {}) {
  const a = clamp(lt * 6) * clamp(((o.d ?? 2) - lt) * 4);
  if (a <= 0) return; const k = spring(lt, 0, 3.4, .42);
  outlined(text, o.x ?? 960, o.y ?? 200, o.size ?? 150, { fill: o.fill || '#fff', alpha: a, scale: .6 + .4 * Math.min(1.1, k), sw: .1 });
}

// ---------------------------------------------------------------- Люди города (для планов 15, 14)
export function townPeople(st, cm, t, list) {   // list: [{X, D, i, sex, walk, mood, facing, back}]
  for (const a of list) st.add(a.D, () => { const p = cm.P(a.X, 0, a.D), s = cm.s(a.D), R = 36 * s, O = look(a.i, 7, a.sex || (a.i % 2 ? 'f' : 'm'));
    personDraw(t, p[0], p[1], R, O, { i: a.i, walk: a.walk, mood: a.mood, facing: a.facing || 1, back: a.back, look: [(a.facing || 1) * R * .1, 0] }); }, { kind: 'person', x: cm.P(a.X, 0, a.D)[0], y: cm.P(a.X, 0, a.D)[1], s: cm.s(a.D) });
}

// ---------------------------------------------------------------- ТИЗЕР: силуэт взбирается по ноге вышки (вид у основания, DOUT.tower base)
export function climber(t, lt) {
  const u = .2 + .5 * eIO(clamp(lt / 3.6)), hw = lerp(360, 125, u), x = 1010 - hw + 30, y = 770 - 900 * u, ph = lt * 1.6, sw = Math.sin(ph * TAU);
  DC.heroD(x, y, 21, { view: 'back', lamp: true, tint: ['#04060a', .72], light: .3, armL: [2.9 + sw * .25, .15], armR: [2.9 - sw * .25, .15], legL: [sw * .5, .6 * Math.max(0, -sw)], legR: [-sw * .5, .6 * Math.max(0, sw)] });
}
