// Реквизит ep02: капсула для сна, телевизор с новостями, телефон, кофе, детский ботинок, табличка, ящик бюро находок, плёнка, кресты.
import { S, TAU, clamp, lerp, rnd, fbm1, noise1, ell, rr, rgba, mixC, shadeC } from '../../engine2/core.js';
import { glow, shade, contactShadow, fire } from '../../engine2/fx.js';
import { outlined, UI } from '../../engine2/ui.js';
import * as AP from '../../engine2/airport.js';
const W = 1920, H = 1080;
// капсула для сна (вид сбоку): door 0..1 открыта, sign — табличка OUT OF ORDER (0..1 — качается)
export function pod(t, x, y, s, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); contactShadow(0, 4, 700, 0, .4);
  shade(() => { c.beginPath(); c.roundRect(-340, -330, 680, 330, 60); }, '#e6e2da', { bbox: [-340, -330, 680, 330], lx: -.5, ly: -1, spec: .4, line: 5 });
  c.fillStyle = o.lit ? '#ffe7b0' : '#2a2e36'; rr(-280, -280, 420, 220, 40); c.fill(); if (o.lit) glow(-70, -170, 300, '#ffd890', .4);
  c.fillStyle = '#5a8ad8'; rr(170, -280, 130, 40, 10); c.fill(); c.fillStyle = '#fff'; c.font = '24px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POD 7', 235, -259);
  const dk = o.door || 0; if (dk > 0) { c.fillStyle = 'rgba(15,18,24,.9)'; rr(-280, -280, 420 * dk, 220, 40); c.fill(); }
  if (o.sign != null) { const sw = Math.sin(t * 3) * .08 * (o.swing ?? 1); c.save(); c.translate(240, -200); c.rotate(sw); c.strokeStyle = '#333'; c.lineWidth = 3; c.beginPath(); c.moveTo(-40, 0); c.lineTo(0, -40); c.lineTo(40, 0); c.stroke();
    c.fillStyle = '#ffd23f'; rr(-120, 0, 240, 90, 8); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#111'; c.font = '36px Anton'; c.fillText('OUT OF', 0, 28); c.fillText('ORDER', 0, 66); c.restore(); }
  c.restore();
}
// телевизор на стене: новости (лава, карта)
export function tv(t, x, y, s, kind = 'lava', o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#0d0e10'; rr(-330, -200, 660, 400, 14); c.fill(); c.save(); rr(-310, -180, 620, 360, 6); c.clip();
  if (kind === 'lava') { const g = c.createLinearGradient(0, -180, 0, 180); g.addColorStop(0, '#2a1a1a'); g.addColorStop(1, '#5a2a14'); c.fillStyle = g; c.fillRect(-310, -180, 620, 360); for (let i = 0; i < 5; i++) fire(t, -250 + i * 125, 120, 70, 160 + 60 * Math.sin(i), { n: 4, seed: i + 5, smoke: false, embers: false }); c.fillStyle = '#1a1210'; c.fillRect(-310, 120, 620, 60); }
  if (kind === 'cloud') { c.fillStyle = '#6a7888'; c.fillRect(-310, -180, 620, 360); for (let i = 0; i < 12; i++) { const r = 70 + rnd(i, 3) * 60; c.fillStyle = `rgba(30,28,28,${.6})`; ell(-200 + i * 40 + Math.sin(t + i) * 8, -40 + rnd(i, 4) * 120 - i * 8, r, r * .8); c.fill(); } }
  c.fillStyle = '#c8231c'; c.fillRect(-310, 110, 620, 70); c.fillStyle = '#fff'; c.font = '34px Anton'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(o.text || 'BREAKING: ICELAND ERUPTION', -290, 145);
  c.fillStyle = '#fff'; rr(-300, -170, 90, 36, 4); c.fill(); c.fillStyle = '#c8231c'; c.font = '24px Anton'; c.fillText('LIVE', -280, -152);
  c.restore(); c.restore();
}
// телефон в руке: экран (kind) и батарея
export function phone(t, x, y, s, rot, kind = 'msg', o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(-104, -190, 220, 400, 30); c.fill(); c.fillStyle = '#111318'; rr(-110, -200, 220, 400, 30); c.fill(); c.strokeStyle = '#3a3f48'; c.lineWidth = 5; c.stroke();
  c.save(); rr(-98, -186, 196, 372, 20); c.clip(); const g = c.createLinearGradient(0, -186, 0, 186); g.addColorStop(0, '#1d2a44'); g.addColorStop(1, '#0d1220'); c.fillStyle = g; c.fillRect(-98, -186, 196, 372);
  c.fillStyle = '#fff'; c.font = '18px Anton'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(o.sig === 0 ? 'NO SIGNAL' : '▂▄▆█', -84, -168);
  const bat = o.bat ?? .8; c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(46, -176, 34, 16); c.fillStyle = bat < .2 ? '#e24a3a' : '#fff'; c.fillRect(48, -174, 30 * bat, 12);
  if (kind === 'msg') { c.fillStyle = '#2f86d8'; rr(-84, -120, 168, 110, 16); c.fill(); c.fillStyle = '#fff'; c.font = '22px Anton'; c.fillText('MUM:', -70, -98); c.font = '26px Caveat'; c.fillText('Wear the scarf!', -70, -66); c.fillText('See you at 6 ♥', -70, -36); }
  if (kind === 'nosig') { outlined('NO SIGNAL', 0, 0, 34, { fill: UI.hot, sw: .12 }); c.strokeStyle = '#e24a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-40, -80); c.lineTo(40, -40); c.stroke(); }
  if (kind === 'hotels') { for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,255,.1)'; rr(-84, -130 + i * 70, 168, 56, 8); c.fill(); c.fillStyle = '#fff'; c.font = '20px Anton'; c.fillText(['AIRPORT INN', 'SKY HOTEL', 'GATE LODGE', 'RUNWAY SUITES'][i], -74, -112 + i * 70); c.fillStyle = '#e24a3a'; c.fillText('NO ROOMS', -74, -88 + i * 70); } }
  if (kind === 'bat') { outlined(Math.round(bat * 100) + '%', 0, 20, 80, { fill: bat < .2 ? UI.hot : '#fff', sw: .1 }); }
  c.restore(); c.restore();
}
export function coffee(x, y, s) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); contactShadow(0, 2, 90, 0, .3);
  shade(() => { c.beginPath(); c.moveTo(-36, -100); c.lineTo(36, -100); c.lineTo(28, 0); c.lineTo(-28, 0); c.closePath(); }, '#f2efe6', { bbox: [-36, -100, 72, 100], lx: -1, ly: 0, line: 4 });
  c.fillStyle = '#7a4a2a'; c.fillRect(-32, -60, 64, 26); c.fillStyle = '#2a2d33'; rr(-40, -112, 80, 16, 4); c.fill(); c.restore(); }
export function shoe(x, y, s, rot = 0) { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); contactShadow(0, 2, 120, 0, .35);
  shade(() => { c.beginPath(); c.moveTo(-60, 0); c.lineTo(-60, -36); c.quadraticCurveTo(-40, -54, -10, -40); c.quadraticCurveTo(40, -36, 60, -12); c.lineTo(60, 0); c.closePath(); }, '#e84a8a', { bbox: [-60, -54, 120, 54], line: 4 });
  c.fillStyle = '#fff'; c.fillRect(-60, -8, 120, 8); c.strokeStyle = '#fff'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-24 + i * 10, -40); c.lineTo(-14 + i * 10, -30); c.stroke(); } c.restore(); }
export function tray(x, y, s) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#8a3a2a'; rr(-120, -14, 240, 14, 4); c.fill(); c.fillStyle = '#f2efe6'; ell(-40, -18, 50, 12); c.fill(); c.fillStyle = '#c8a050'; ell(-40, -22, 30, 8); c.fill(); c.restore(); coffee(x + 60 * s, y - 14 * s, .5 * s); }
// варежка с кровью (кашель)
export function bloodMitten(t, x, y, s, k) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  shade(() => { c.beginPath(); c.ellipse(0, 0, 160, 190, 0, 0, TAU); }, '#f4f8f9', { bbox: [-160, -190, 320, 380], line: 8, lineC: '#16181d', spec: .2 });
  shade(() => { c.beginPath(); c.ellipse(-140, -40, 60, 90, .5, 0, TAU); }, '#f4f8f9', { bbox: [-200, -130, 120, 180], line: 8, lineC: '#16181d', spec: 0 });
  c.fillStyle = '#2f6468'; rr(-150, 160, 300, 160, 20); c.fill();
  for (let i = 0; i < 9; i++) { const r = (10 + rnd(i, 3) * 26) * clamp(k * 3 - i * .15); if (r <= 0) continue; c.fillStyle = '#a3121a'; ell(-60 + rnd(i, 4) * 120, -50 + rnd(i, 5) * 100, r, r * .8); c.fill(); }
  c.restore(); }
// крупный план: пепел под лупой — осколки стекла
export function magnifier(t, x, y, r, k = 1) { const c = S.c; c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = '#3a3634'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  for (let i = 0; i < 60; i++) { const px = x + (rnd(i, 3) - .5) * 2 * r, py = y + (rnd(i, 4) - .5) * 2 * r, sz = 12 + rnd(i, 5) * 40; c.save(); c.translate(px, py); c.rotate(rnd(i, 6) * 6 + t * .05);
    c.fillStyle = `rgba(${200 + rnd(i, 7) * 40},${210 + rnd(i, 8) * 30},220,.75)`; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-sz, sz * .3); c.lineTo(sz * .1, -sz); c.lineTo(sz * .7, sz * .5); c.lineTo(-sz * .2, sz * .8); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  c.restore(); c.strokeStyle = '#1a1c20'; c.lineWidth = 26; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = '#6a6e74'; c.lineWidth = 8; c.stroke();
  c.save(); c.translate(x + r * .72, y + r * .72); c.rotate(-Math.PI / 4); c.fillStyle = '#2a1a10'; rr(-30, 0, 60, r * .9, 20); c.fill(); c.restore(); }
// воздушный фильтр: чистый -> забитый
export function airFilter(t, x, y, s, k) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#1a1c20'; rr(-280, -180, 560, 360, 20); c.fill(); c.fillStyle = mixC('#f2e8c8', '#5a554c', k); rr(-250, -150, 500, 300, 10); c.fill();
  c.strokeStyle = mixC('#c8b888', '#3a3630', k); c.lineWidth = 6; for (let x2 = -240; x2 < 250; x2 += 24) { c.beginPath(); c.moveTo(x2, -150); c.lineTo(x2 + 12, 150); c.stroke(); }
  c.fillStyle = `rgba(110,104,96,${k})`; for (let i = 0; i < 80 * k; i++) { ell(-240 + rnd(i, 3) * 480, -140 + rnd(i, 4) * 280, 10 + rnd(i, 5) * 16, 6 + rnd(i, 6) * 10); c.fill(); }
  c.restore(); }
// толпа силуэтов (пассажиры), исчезает (a)
export function crowd(t, n, x0, x1, y, R, a = 1, seed = 1) { const c = S.c; if (a <= .01) return; c.save(); c.globalAlpha = a;
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, rnd(i, seed)), dy = rnd(i, seed + 1) * R * 3, r = R * (.8 + rnd(i, seed + 2) * .4) * (1 + dy / (R * 12));
    const keyz = ['staff', 'staff2', 'kofi', 'pilot', 'henrik'][i % 5]; const P = { ...AP.PEOPLE[keyz], top: ['#5a4a7a', '#7a3a3a', '#3a5a7a', '#6a6a3a', '#3a6a5a', '#8a5a3a'][i % 6] };
    import_drawStick(c, x, y + dy, r, P, t, i); }
  c.restore(); }
import { drawStick } from '../../styles/stick/stickman.js';
function import_drawStick(c, x, y, r, P, t, i) { const sw = Math.sin(t * 2 + i) * .1; drawStick(c, x, y, r, { outfit: P, armL: [-.15 + sw, 0], armR: [.15 - sw, 0], mood: i % 3 ? 'neutral' : 'worried', look: [i % 2 ? 4 : -4, 0] }); if (i % 4 === 0) { c.fillStyle = AP.BAGCOL[i % 12]; rr(x + r * 1.1, y - r * 2, r * 1.1, r * 1.7, r * .2); c.fill(); } }
// крест из сломанной тележки + табличка с именем
export function cross(x, y, s, name) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); contactShadow(0, 2, 160, 0, .4);
  c.strokeStyle = '#7a8088'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -300); c.moveTo(-90, -210); c.lineTo(90, -210); c.stroke(); c.strokeStyle = '#3a3d44'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#d8d0bc'; rr(-80, -180, 160, 60, 6); c.fill(); c.fillStyle = '#2a2a2a'; c.font = '44px Caveat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, 0, -150); AP.ashCap(-60, 60, 0, 10, 4); c.restore(); }
// полоса плёнки, тянущаяся из машины
export function filmSheet(x0, y0, x1, y1, k, t) { const c = S.c; const x = lerp(x0, x1, k); c.save(); c.fillStyle = 'rgba(220,232,245,.35)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y0 + Math.sin(t * 3) * 6); c.lineTo(x, y1); c.lineTo(x0, y1); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { const yy = lerp(y0, y1, i / 8); c.beginPath(); c.moveTo(x0, yy); c.quadraticCurveTo((x0 + x) / 2, yy + 14 * Math.sin(i + t), x, yy + 4); c.stroke(); } c.restore(); }
export function wrapMachine(x, y, s, spin = 0) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); contactShadow(0, 4, 400, 0, .45);
  shade(() => { c.beginPath(); c.rect(-180, -120, 360, 120); }, '#2f6a8a', { bbox: [-180, -120, 360, 120], line: 4 }); c.fillStyle = '#d8d4cc'; ell(0, -126, 170, 30); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = '#5a5e66'; c.lineWidth = 14; c.beginPath(); c.moveTo(150, -120); c.lineTo(150, -420); c.stroke(); c.fillStyle = '#e8eef4'; rr(130 + Math.sin(spin) * 10, -300, 50, 120, 10); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#fff'; c.font = '30px Anton'; c.textAlign = 'center'; c.fillText('SECURE WRAP', 0, -50); c.restore(); }
// овца (падает от фтора): k — 0 стоит, 1 лежит
export function sheep(t, x, y, s, k = 0) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); contactShadow(0, 2, 200, 0, .35); c.rotate(k * 1.4); c.translate(0, -k * 20);
  c.strokeStyle = '#2a2420'; c.lineWidth = 10; for (const lx of [-40, -20, 30, 50]) { c.beginPath(); c.moveTo(lx, -40); c.lineTo(lx, 0); c.stroke(); }
  c.fillStyle = '#ece8dc'; for (let i = 0; i < 9; i++) { ell(-60 + (i % 5) * 30, -70 - Math.floor(i / 5) * 24 + Math.sin(i) * 6, 30, 26); c.fill(); }
  c.fillStyle = '#2a2420'; ell(84, -76, 24, 18, -.3); c.fill(); c.fillStyle = '#fff'; ell(92, -80, 3, 3); c.fill(); c.restore(); }
export function intercom(t, x, y, s, on = 0) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  shade(() => { c.beginPath(); c.roundRect(-110, -170, 220, 340, 18); }, '#9aa0a8', { bbox: [-110, -170, 220, 340], spec: .3, line: 5 });
  c.fillStyle = '#1a1c20'; for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { ell(-60 + j * 30, -110 + i * 26, 7, 7); c.fill(); }
  c.fillStyle = on ? '#5adc7a' : '#2a3a2a'; ell(0, 70, 16, 16); c.fill(); if (on) glow(0, 70, 60, '#5adc7a', .6 * on);
  c.fillStyle = '#c8312b'; rr(-50, 110, 100, 40, 10); c.fill(); c.restore();
  if (on) for (let i = 0; i < 3; i++) { const r = ((t * 200 + i * 60) % 180) + 130 * s; c.strokeStyle = `rgba(150,255,170,${.5 * (1 - (r - 130 * s) / 180)})`; c.lineWidth = 4; c.beginPath(); c.arc(x, y - 40 * s, r, -.6, .6); c.stroke(); c.beginPath(); c.arc(x, y - 40 * s, r, Math.PI - .6, Math.PI + .6); c.stroke(); } }
export function jerrycan(x, y, s, rot = 0) { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  shade(() => { c.beginPath(); c.roundRect(-70, -170, 140, 170, 12); }, '#c8231c', { bbox: [-70, -170, 140, 170], spec: .3, line: 4 }); c.strokeStyle = '#7a1410'; c.lineWidth = 6; c.beginPath(); c.moveTo(-50, -150); c.lineTo(50, -20); c.moveTo(50, -150); c.lineTo(-50, -20); c.stroke();
  c.fillStyle = '#2a2d33'; rr(30, -200, 30, 34, 4); c.fill(); c.restore(); }
export function heater(t, x, y, s, on = 1) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); contactShadow(0, 2, 160, 0, .4);
  shade(() => { c.beginPath(); c.roundRect(-70, -200, 140, 200, 20); }, '#5a5e66', { bbox: [-70, -200, 140, 200], line: 4 });
  for (let i = 0; i < 4; i++) { c.fillStyle = on ? mixC('#5a1a10', '#ff7a30', .6 + .4 * Math.sin(t * 3 + i)) : '#2a1a18'; rr(-50, -180 + i * 40, 100, 24, 8); c.fill(); }
  c.restore(); if (on) glow(x, y - 100 * s, 320 * s, '#ff8a3a', .45 * on); }
export function kettle(t, x, y, s, steam = 1) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); contactShadow(0, 2, 120, 0, .4);
  shade(() => { c.beginPath(); c.moveTo(-60, 0); c.lineTo(-50, -110); c.quadraticCurveTo(0, -140, 50, -110); c.lineTo(60, 0); c.closePath(); }, '#d8dde2', { bbox: [-60, -140, 120, 140], lx: -1, ly: 0, spec: .5, line: 4 });
  c.strokeStyle = '#2a2d33'; c.lineWidth = 8; c.beginPath(); c.moveTo(50, -90); c.quadraticCurveTo(100, -60, 60, -20); c.stroke(); c.restore();
  if (steam) for (let k = 0; k < 3; k++) { const ph = (t * .6 + k / 3) % 1; puff(t, t - ph * 1.6, x - 50 * s, y - 120 * s, { n: 5, spread: 60 * s, up: 1.3, life: 1.6, size: 14 * s, color: '240,244,250', a: .4 * steam, drag: 1.4, g: -60, seed: 70 + k, cone: .6 }); } }
import { puff } from '../../engine2/fx.js';
export function freezer(t, x, y, s, o = {}) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  shade(() => { c.beginPath(); c.rect(-200, -560, 400, 560); }, '#d8dde2', { bbox: [-200, -560, 400, 560], lx: -1, ly: 0, spec: .3, line: 5 });
  c.fillStyle = o.open ? '#2a3038' : '#c8ccd2'; c.fillRect(-180, -540, 360, 520);
  if (o.open) for (let r = 0; r < 6; r++) for (let i = 0; i < 4; i++) { c.fillStyle = ['#e8e2d2', '#c8b48a', '#d8d0bc'][(r + i) % 3]; rr(-170 + i * 88, -530 + r * 86, 80, 70, 6); c.fill(); c.fillStyle = '#2c5d8a'; c.fillRect(-170 + i * 88, -500 + r * 86, 80, 12); }
  if (o.drip) for (let i = 0; i < 5; i++) { const ph = (t * .8 + i * .2) % 1; c.fillStyle = 'rgba(150,210,255,.8)'; ell(-150 + i * 70, -20 + ph * 40, 5, 8); c.fill(); }
  c.restore(); }
export function drawing(x, y, s, rot) { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-290, -190, 600, 400); c.fillStyle = '#fbf8f0'; c.fillRect(-300, -200, 600, 400);
  c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = '#2f86d8'; c.beginPath(); c.moveTo(-240, 0); c.lineTo(200, -40); c.lineTo(240, -10); c.lineTo(-220, 30); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(160, -40); c.lineTo(210, -120); c.stroke();
  c.strokeStyle = '#ffb020'; c.beginPath(); c.arc(-200, -130, 40, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(-200 + Math.cos(a) * 55, -130 + Math.sin(a) * 55); c.lineTo(-200 + Math.cos(a) * 75, -130 + Math.sin(a) * 75); c.stroke(); }
  for (let i = 0; i < 3; i++) { const fx_ = -90 + i * 90, sz = i === 2 ? .7 : 1; c.strokeStyle = ['#c8312b', '#3c8a3a', '#7b2f86'][i]; c.beginPath(); c.arc(fx_, 70, 22 * sz, 0, TAU); c.moveTo(fx_, 92 * sz + (1 - sz) * 30); c.lineTo(fx_, 160); c.moveTo(fx_ - 30, 120); c.lineTo(fx_ + 30, 120); c.moveTo(fx_, 160); c.lineTo(fx_ - 20, 190); c.moveTo(fx_, 160); c.lineTo(fx_ + 20, 190); c.stroke(); }
  c.fillStyle = '#c8312b'; c.font = '44px Caveat'; c.textAlign = 'left'; c.fillText('Mum  Dad  me', -130, -110); c.restore(); }
export function letter(x, y, s, rot, k = 1) { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-250, -320, 520, 660); c.fillStyle = '#f2ecdc'; c.fillRect(-260, -330, 520, 660);
  c.fillStyle = '#2a2a4a'; c.font = '40px Caveat'; c.textAlign = 'left'; const L = ['My dear Anna,', 'if this letter finds you,', "I'm sorry I never said it.", 'I was wrong about everything.', 'Please come home.', '', '        — Dad'];
  L.forEach((ln, i) => { const kk = clamp(k * L.length - i); c.fillText(ln.slice(0, Math.ceil(ln.length * kk)), -220, -250 + i * 70 + Math.sin(i * 3) * 4); }); c.restore(); }
export function commentQ(t, lt, text) { const c = S.c; c.fillStyle = '#16191f'; c.fillRect(-200, -200, 2400, 1500);
  const k = clamp(lt * 2); c.save(); c.translate(960, 480); c.scale(k, k); c.fillStyle = '#2f86d8'; rr(-700, -200, 1400, 400, 50); c.fill(); c.beginPath(); c.moveTo(-500, 190); c.lineTo(-560, 320); c.lineTo(-380, 190); c.fill(); c.restore();
  const lines = text.split('\n'); lines.forEach((ln, i) => outlined(ln, 960, 420 + i * 110 - (lines.length - 1) * 30, 74, { scale: k, sw: .1 })); outlined('💬 TELL ME IN THE COMMENTS', 960, 880, 56, { fill: UI.key, scale: spring2(lt, .4) }); }
const spring2 = (lt, t0) => { const x = lt - t0; return x <= 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(14 * x); };
export function foundShelf(t, o = {}) { const c = S.c; c.fillStyle = '#2a2622'; c.fillRect(-300, -200, 2600, 1500);
  for (let r = 0; r < 4; r++) { c.fillStyle = '#6a5a44'; c.fillRect(-200, 200 + r * 220, 2400, 20); for (let i = 0; i < 12; i++) { c.fillStyle = ['#b8a07a', '#8a7a5a', '#c8b48a', '#5a6470'][(r + i) % 4]; rr(-160 + i * 200 + rnd(i, r) * 30, 80 + r * 220, 150, 120, 6); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 3; c.stroke(); } }
  c.fillStyle = '#ffd23f'; rr(660, 20, 600, 80, 8); c.fill(); c.fillStyle = '#111'; c.font = '54px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LOST & FOUND', 960, 62); }
