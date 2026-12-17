// Локации RU ep02 «Астероид». Новые: кухня в Петропавловске, автосервис у порта, Камчатка (бухта с вулканами), дом в горах под Кордовой.
// Остальное — из общей библиотеки (LIBRARY.md): пульт ночной смены, переговорная, фермерская кухня, спальня, аэропорт, салон, городок, трасса.
import { S, TAU, clamp, lerp, ell, rr, rgba, noise1 } from '../../engine2/core.js';
import { glow, stars, motes } from '../../engine2/fx.js';
import { outlined as T } from '../../engine2/ui.js';
import * as L2 from '../../videos/ep04_sun/loc2.js';
import * as LI from '../../engine2/lastman_in.js';
import * as LO from '../../engine2/lastman_out.js';
import * as A from '../../engine2/airport.js';
const W = 1920, H = 1080, c = () => S.c;
const fo = (col, lw = 4, sc = '#17181c') => { const g = c(); g.fillStyle = col; g.fill(); if (lw) { g.strokeStyle = sc; g.lineWidth = lw; g.stroke(); } };
const box = (x, y, w, h, col, lw = 4) => { c().beginPath(); c().rect(x, y, w, h); fo(col, lw); };

export const center = (t, o = {}) => L2.controlRoom(t, o);
export const meeting = (t, o = {}) => LI.office(t, { lights: 1, ...o });
export const kitchenAR = (t, o = {}) => LI.farmKitchen(t, { lamp: 1, stove: .6, season: 'spring', ...o });
export const bedroom = (t, o = {}) => LI.motelRoom(t, { lamp: 1, curtain: .3, ...o });
export const airport = (t, o = {}) => A.terminalHall(t, { lights: 1, day: 1, sky: 'day', ...o });
export const planeIn = (t, o = {}) => A.cabin(t, { lights: 1, warm: .3, ...o });
export const town = (t, o = {}) => LO.townStreet(t, o);
export const farmRoad = (t, o = {}) => LO.farm(t, o);
export const evac = (t, o = {}) => LO.highway(t, { drive: 1, ...o });

// ---------- небо по времени суток: tod 'night'|'dawn'|'day'|'dusk'
function skyFill(t, tod, y1 = 620) { const g = c(), C = { night: ['#060a18', '#1a2440'], dawn: ['#3a4a78', '#f0a878'], day: ['#6fb0e0', '#d8ecf6'], dusk: ['#2a2a58', '#e88a5a'], gray: ['#7a8594', '#c9cfd6'] }[tod] || ['#6fb0e0', '#d8ecf6'];
  const gr = g.createLinearGradient(0, 0, 0, y1); gr.addColorStop(0, C[0]); gr.addColorStop(1, C[1]); g.fillStyle = gr; g.fillRect(0, 0, W, y1 + 2); if (tod === 'night') stars(t, 0, 0, W, y1 - 100, { n: 180, a: .7 }); }

// ---------- вулкан-силуэт
function volcano(x, y, w, h, col, snow = 1, smoke = 0, t = 0) { const g = c(); g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x - w * .12, y - h * .7, x - w * .05, y - h); g.lineTo(x + w * .05, y - h); g.quadraticCurveTo(x + w * .12, y - h * .7, x + w / 2, y); g.closePath(); g.fillStyle = col; g.fill();
  if (snow) { g.save(); g.clip(); g.fillStyle = 'rgba(240,244,250,.92)'; g.beginPath(); g.moveTo(x - w * .2, y - h * .55); for (let i = 0; i <= 8; i++) g.lineTo(x - w * .2 + i * w * .05, y - h * .55 - (i % 2 ? 0 : h * .06)); g.lineTo(x + w * .2, y - h * 1.1); g.lineTo(x - w * .2, y - h * 1.1); g.fill(); g.restore(); }
  if (smoke) for (let i = 0; i < 6; i++) { const u = ((t * .05 + i / 6) % 1); g.fillStyle = `rgba(230,230,235,${.35 * (1 - u)})`; g.beginPath(); g.arc(x + u * 160, y - h - 20 - u * 160, 20 + u * 60, 0, TAU); g.fill(); } }

// ---------- Камчатка: бухта, город, вулканы. o: tod, evac (пробка вверх по сопке), wave 0..1 (вода заходит), empty
export function kamchatka(t, o = {}) { const g = c(), tod = o.tod || 'dawn', sea = 700; skyFill(t, tod, sea);
  const dk = tod === 'night' ? .25 : tod === 'dawn' ? .7 : 1, M = (a, b) => `rgb(${Math.round(a[0] * b)},${Math.round(a[1] * b)},${Math.round(a[2] * b)})`;
  volcano(520, sea - 40, 900, 470, M([96, 110, 132], dk), 1, 0, t); volcano(1180, sea - 30, 760, 420, M([86, 98, 120], dk), 1, 1, t); volcano(1640, sea - 40, 520, 300, M([80, 92, 110], dk), 1);
  g.fillStyle = M([60, 86, 70], dk); g.beginPath(); g.moveTo(0, sea - 20); for (let x = 0; x <= W; x += 60) g.lineTo(x, sea - 40 - 30 * Math.sin(x * .004) - 20 * noise1(x * .01, 4)); g.lineTo(W, sea + 10); g.lineTo(0, sea + 10); g.fill();
  const w = o.wave || 0, sy = sea + 40 - w * 120; const gs = g.createLinearGradient(0, sy, 0, H); gs.addColorStop(0, M([60, 110, 150], dk)); gs.addColorStop(1, M([20, 50, 80], dk)); g.fillStyle = gs; g.fillRect(0, sy, W, H - sy);
  for (let i = 0; i < 10; i++) { g.strokeStyle = `rgba(255,255,255,${.12 * dk})`; g.lineWidth = 2; g.beginPath(); g.moveTo(((i * 210 + t * 20) % 2100) - 100, sy + 30 + i * 30); g.lineTo(((i * 210 + t * 20) % 2100) + 40, sy + 30 + i * 30); g.stroke(); }
  // город на берегу (правый склон): пятиэтажки, порт с кранами
  const city = (x, y, n, hh) => { for (let i = 0; i < n; i++) { const bx = x + i * 70, bh = hh + (i * 37 % 60); if (w > .6 && y > sea) continue; g.fillStyle = M([200, 196, 186], dk); g.fillRect(bx, y - bh, 60, bh); g.fillStyle = tod === 'night' ? 'rgba(255,220,140,.8)' : M([120, 140, 160], dk); for (let r = 0; r < bh / 20 - 1; r++) for (let cc = 0; cc < 3; cc++) if (tod !== 'night' || (i * 7 + r * 3 + cc) % 4) g.fillRect(bx + 8 + cc * 18, y - bh + 8 + r * 20, 10, 10); } };
  city(1100, sea + 10, 9, 80); city(300, sea - 30, 6, 60);
  for (let i = 0; i < 3; i++) { const x = 1760 + i * 50 - (w > .5 ? 400 : 0); if (w > .7) break; g.strokeStyle = M([200, 80, 40], dk); g.lineWidth = 8; g.beginPath(); g.moveTo(x, sea + 20); g.lineTo(x, sea - 120); g.lineTo(x - 90, sea - 120); g.stroke(); }
  if (o.evac) { for (let i = 0; i < 26; i++) { const u = ((i / 26 + t * .01) % 1), x = lerp(1100, 1900, u), y = lerp(sea - 30, sea - 260, u) + 10 * Math.sin(u * 9); g.fillStyle = tod === 'night' ? '#ffdd88' : ['#c8312b', '#eee', '#2f6fb5', '#333'][i % 4]; g.fillRect(x, y, 16, 9); if (tod === 'night') glow(x, y, 20, '#ffd090', .5); } }
  if (w > 0) { g.fillStyle = `rgba(235,245,255,${.5 * w})`; for (let i = 0; i < 40; i++) { const x = (i * 53 + t * 120) % W; g.beginPath(); g.arc(x, sy + 6 * Math.sin(i), 10 + 8 * Math.sin(i * 3 + t * 4), 0, TAU); g.fill(); } }
  if (o.label) T(o.label, 960, 120, 60, {}); }

// ---------- кухня в Петропавловске (ночь, лампа над столом, окно с вулканом). o: night, lamp
export function kitchenRU(t, o = {}) { const g = c(), night = o.night ?? 1;
  g.fillStyle = night ? '#3a3a44' : '#c9c2b0'; g.fillRect(0, 0, W, H); g.fillStyle = night ? '#2c2c34' : '#a69f8c'; for (let x = 0; x < W; x += 60) g.fillRect(x, 0, 2, 760);
  // окно
  g.save(); g.beginPath(); g.rect(1180, 150, 560, 420); g.clip(); skyFill(t, night ? 'night' : 'day', 570); volcano(1460, 560, 560, 300, night ? '#1a2030' : '#7a8aa0', 1); g.restore();
  g.strokeStyle = '#e8e4da'; g.lineWidth = 22; g.strokeRect(1180, 150, 560, 420); g.lineWidth = 14; g.beginPath(); g.moveTo(1460, 150); g.lineTo(1460, 570); g.stroke(); g.fillStyle = '#e8e4da'; g.fillRect(1150, 570, 620, 30);
  // холодильник, плита, шкафчики
  box(80, 260, 260, 560, '#e9ecef'); box(90, 270, 240, 230, '#f4f6f8', 3); g.fillStyle = '#8a8f96'; g.fillRect(300, 330, 12, 80); g.fillRect(300, 560, 12, 80);
  box(380, 520, 360, 300, '#d8d2c4'); box(380, 500, 360, 30, '#8a7f6e'); g.fillStyle = '#222'; [430, 560].forEach(x => { g.beginPath(); g.ellipse(x + 40, 512, 46, 10, 0, 0, TAU); g.fill(); });
  box(380, 160, 360, 200, '#c8bea8'); g.fillStyle = '#e8d8a0'; g.fillRect(780, 330, 160, 40);
  // пол
  g.fillStyle = night ? '#4a3f36' : '#9a8670'; g.fillRect(0, 820, W, 260); g.strokeStyle = 'rgba(0,0,0,.15)'; for (let x = -400; x < W; x += 120) { g.beginPath(); g.moveTo(x, 820); g.lineTo(x + 300, H); g.stroke(); }
  // стол с клеёнкой и лампа
  const lx = 960; if (o.lamp !== 0) { g.strokeStyle = '#222'; g.lineWidth = 3; g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx, 230); g.stroke(); g.beginPath(); g.moveTo(lx - 90, 300); g.lineTo(lx - 40, 230); g.lineTo(lx + 40, 230); g.lineTo(lx + 90, 300); g.closePath(); fo('#c8652a', 3); glow(lx, 520, 700, '#ffd8a0', night ? .45 : .1); }
  g.fillStyle = 'rgba(0,0,0,.25)'; ell(lx, 900, 420, 40); g.fill(); box(lx - 380, 700, 760, 40, '#e8e2f0'); g.fillStyle = 'rgba(200,60,60,.35)'; for (let x = lx - 380; x < lx + 380; x += 60) g.fillRect(x, 700, 30, 40);
  g.fillStyle = '#5a4030'; g.fillRect(lx - 350, 740, 24, 150); g.fillRect(lx + 326, 740, 24, 150);
  if (o.cups) { [[-200, 0], [200, 1]].forEach(([dx]) => { box(lx + dx - 30, 650, 60, 50, '#f4f0e8', 3); }); }
  if (night) { g.fillStyle = 'rgba(10,12,30,.35)'; g.fillRect(0, 0, W, H); glow(lx, 520, 600, '#ffd8a0', .25); } }

// ---------- автосервис у порта: 4 бокса, подъёмник с машиной, компрессор, в воротах — портовые краны и море
export function garage(t, o = {}) { const g = c(); g.fillStyle = '#5a5e66'; g.fillRect(0, 0, W, H);
  // ворота: вид наружу
  g.save(); g.beginPath(); g.rect(1180, 180, 620, 560); g.clip(); skyFill(t, 'day', 600); g.fillStyle = '#3a6a90'; g.fillRect(1180, 560, 620, 200);
  for (let i = 0; i < 3; i++) { const x = 1300 + i * 170; g.strokeStyle = '#c8502a'; g.lineWidth = 12; g.beginPath(); g.moveTo(x, 600); g.lineTo(x, 300); g.lineTo(x - 110, 300); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(x - 100, 300); g.lineTo(x - 100, 420); g.stroke(); }
  g.fillStyle = '#7a7e86'; g.fillRect(1180, 600, 620, 140); g.restore();
  g.strokeStyle = '#c9a020'; g.lineWidth = 18; g.strokeRect(1180, 180, 620, 560); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#c9a020' : '#222'; g.fillRect(1160, 180 + i * 93, 20, 93); }
  // стена с инструментами
  box(120, 220, 600, 300, '#7a5a3a'); for (let i = 0; i < 12; i++) { g.fillStyle = '#c8ccd4'; g.fillRect(150 + i * 46, 260 + (i % 3) * 20, 12, 120 - (i % 4) * 20); }
  g.fillStyle = '#c0302a'; g.fillRect(140, 560, 260, 170); T('КОМПРЕССОР', 270, 645, 28, { shadow: false });
  // пол, подъёмник, машина
  g.fillStyle = '#4a4c52'; g.fillRect(0, 740, W, 340); g.fillStyle = 'rgba(0,0,0,.2)'; ell(800, 900, 300, 30); g.fill();
  g.fillStyle = '#d8b020'; g.fillRect(540, 600, 30, 300); g.fillRect(1030, 600, 30, 300); g.fillRect(560, 640, 480, 16);
  g.save(); g.translate(800, 560); g.fillStyle = '#2f5a8a'; rr(-280, -110, 560, 120, 30); g.fill(); rr(-170, -190, 320, 100, 30); g.fill(); g.fillStyle = '#9ac0e0'; rr(-150, -175, 130, 70, 10); g.fill(); rr(-5, -175, 130, 70, 10); g.fill();
  g.fillStyle = '#1a1a1c'; [-180, 180].forEach(x => { g.beginPath(); g.arc(x, 10, 52, 0, TAU); g.fill(); }); g.restore();
  // разобранная коробка передач на полу
  if (o.parts !== 0) { [[620, 960, 40], [700, 990, 28], [960, 975, 34], [1040, 950, 22]].forEach(([x, y, r]) => { g.fillStyle = '#8a8e96'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#333'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#4a4c52'; g.beginPath(); g.arc(x, y, r * .35, 0, TAU); g.fill(); }); }
  if (o.sign) { g.fillStyle = '#f2f2f2'; g.fillRect(140, 90, 520, 90); T('АВТОСЕРВИС «У МИШИ»', 400, 135, 40, { fill: '#c0302a', shadow: false }); } }

// ---------- дом в горах под Кордовой: холмы, дом с верандой, огород (o.shade — сетка над грядками), бак, велосипеды. tod, sun (жёсткое солнце)
export function cottage(t, o = {}) { const g = c(), tod = o.tod || 'day', hz = 560; skyFill(t, tod, hz);
  if (o.sun) { glow(1500, 160, 500, '#fff6d0', .7); g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(1500, 160, 70, 0, TAU); g.fill(); }
  const hill = (y, amp, col, s) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 40) g.lineTo(x, y - amp * (.5 + .5 * Math.sin(x * .003 + s)) - 30 * noise1(x * .01, s)); g.lineTo(W, H); g.fill(); };
  const dk = tod === 'night' ? .3 : tod === 'dawn' || tod === 'dusk' ? .7 : 1, M = (a) => `rgb(${a.map(v => Math.round(v * dk)).join(',')})`;
  hill(hz, 160, M([120, 140, 160]), 1); hill(hz + 60, 110, M([110, 140, 90]), 3); hill(hz + 140, 60, M([140, 165, 95]), 5);
  g.fillStyle = M([150, 170, 100]); g.fillRect(0, 760, W, 320);
  // дом
  const hx = 380, hy = 760; box(hx, hy - 260, 520, 260, M([230, 214, 186])); g.beginPath(); g.moveTo(hx - 40, hy - 250); g.lineTo(hx + 260, hy - 400); g.lineTo(hx + 560, hy - 250); g.closePath(); fo(M([168, 76, 52]));
  box(hx + 60, hy - 180, 100, 180, M([110, 80, 56])); [[hx + 220, hy - 200], [hx + 370, hy - 200]].forEach(([x, y]) => { box(x, y, 110, 90, tod === 'night' ? '#ffd88a' : M([140, 180, 210]), 4); if (o.curtains) { g.fillStyle = M([200, 80, 60]); g.fillRect(x + 4, y + 4, 102, 82); } });
  g.fillStyle = M([120, 90, 60]); g.fillRect(hx - 30, hy - 10, 580, 20);
  if (o.smoke) for (let i = 0; i < 6; i++) { const u = ((t * .12 + i / 6) % 1); g.fillStyle = `rgba(220,220,225,${.45 * (1 - u)})`; g.beginPath(); g.arc(hx + 420 + u * 60, hy - 380 - u * 160, 16 + u * 40, 0, TAU); g.fill(); }
  box(hx + 400, hy - 430, 40, 90, M([120, 100, 90]));
  // бак
  box(980, hy - 170, 150, 170, M([170, 170, 166])); g.strokeStyle = M([120, 120, 116]); g.lineWidth = 3; for (let y = hy - 150; y < hy; y += 34) { g.beginPath(); g.moveTo(980, y); g.lineTo(1130, y); g.stroke(); }
  // огород + сетка
  for (let r = 0; r < 4; r++) { const y = 850 + r * 50; g.fillStyle = M([110, 80, 54]); g.fillRect(1200, y, 600, 26); for (let i = 0; i < 12; i++) { g.fillStyle = M([70, 150, 60]); g.beginPath(); g.ellipse(1230 + i * 48, y, 14, 18 + (o.grow || 0) * 10, 0, 0, TAU); g.fill(); } }
  if (o.shade) { g.fillStyle = 'rgba(30,40,40,.55)'; g.fillRect(1180, 780, 640, 40); g.fillStyle = 'rgba(20,30,30,.25)'; g.fillRect(1180, 820, 640, 230); [1180, 1500, 1820].forEach(x => { g.fillStyle = M([100, 80, 60]); g.fillRect(x - 6, 780, 12, 280); }); }
  if (o.bikes) { [[1000, 1010], [1080, 1015], [1160, 1020]].forEach(([x, y]) => { g.strokeStyle = M([40, 40, 46]); g.lineWidth = 5; [-36, 36].forEach(d => { g.beginPath(); g.arc(x + d, y, 28, 0, TAU); g.stroke(); }); g.beginPath(); g.moveTo(x - 36, y); g.lineTo(x, y - 40); g.lineTo(x + 36, y); g.moveTo(x, y - 40); g.lineTo(x - 10, y - 60); g.stroke(); }); }
  if (o.wood) { for (let i = 0; i < 18; i++) { g.fillStyle = M([140, 100, 60]); g.beginPath(); g.ellipse(200 + (i % 6) * 34, 1010 - (i / 6 | 0) * 28, 18, 14, 0, 0, TAU); g.fill(); g.strokeStyle = M([90, 60, 40]); g.lineWidth = 3; g.stroke(); } }
  if (tod === 'night') { g.fillStyle = 'rgba(6,8,24,.35)'; g.fillRect(0, 0, W, H); }
  if (o.sun) { g.fillStyle = 'rgba(255,250,220,.12)'; g.fillRect(0, 0, W, H); } }

// ---------- океан с высоты: точка удара (k 0..1: свет, вспышка, столб, кольцо)
export function oceanImpact(t, lt, o = {}) { const g = c(), hz = 520, k = clamp(lt / (o.d || 5)); skyFill(t, 'dawn', hz);
  const gs = g.createLinearGradient(0, hz, 0, H); gs.addColorStop(0, '#5a7a98'); gs.addColorStop(1, '#1a3a5a'); g.fillStyle = gs; g.fillRect(0, hz, W, H - hz);
  for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.beginPath(); g.moveTo(((i * 170 + t * 15) % 2100) - 100, hz + 20 + i * 38); g.lineTo(((i * 170 + t * 15) % 2100) + 30, hz + 20 + i * 38); g.stroke(); }
  const hitT = .25; if (k < hitT) { const u = k / hitT, x = lerp(300, 1100, u), y = lerp(40, hz + 10, u); g.strokeStyle = 'rgba(255,230,190,.7)'; g.lineWidth = 18; g.beginPath(); g.moveTo(x - 300, y - 300 * (hz / 800)); g.lineTo(x, y); g.stroke(); glow(x, y, 120, '#fff0c0', .9); }
  else { const u = (k - hitT) / (1 - hitT); glow(1100, hz, 1400 * Math.min(1, u * 5), '#fff8e0', Math.max(0, .95 - u * 1.8));
    const ch = 600 * Math.sin(Math.min(1, u * 1.4) * Math.PI / 2) * (1 - Math.max(0, u - .6) * 1.5), cw = 120 + u * 420; g.fillStyle = 'rgba(235,240,245,.92)'; g.beginPath(); g.moveTo(1100 - cw, hz + 10); g.quadraticCurveTo(1100 - cw * .5, hz - ch, 1100, hz - ch * 1.05); g.quadraticCurveTo(1100 + cw * .5, hz - ch, 1100 + cw, hz + 10); g.fill();
    g.strokeStyle = `rgba(255,255,255,${.7 * (1 - u)})`; g.lineWidth = 8; g.beginPath(); g.ellipse(1100, hz + 30, u * 1400, u * 120, 0, 0, TAU); g.stroke(); } }
