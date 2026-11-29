// engine2 — улица: ночное небо (звёзды, сияние), фасад супермаркета, парковка с мокрым асфальтом (отражения), машины, фонари.
// Мир 3840x1080, земля на GY. Слои параллакса через layer(view, k, ref, fn) из fx.js.
import { S, TAU, clamp, lerp, rnd, fbm1, noise1, mixC, rgba, shadeC, ell, rr, offscreen } from './core.js';
import { glow, shade, aurora, stars, contactShadow, fire, fireFlicker } from './fx.js';
export const GY = 800;   // линия земли (фасад стоит на ней), дальше вниз — парковка

// ---------- небо ----------
export function sky(t, o = {}) {
  const c = S.c, x0 = -1200, x1 = 5200, top = -900;
  const g = c.createLinearGradient(0, top, 0, GY);
  if (o.day) { g.addColorStop(0, '#6f9fd0'); g.addColorStop(1, '#d8e4ea'); }
  else { g.addColorStop(0, '#02040c'); g.addColorStop(.6, '#071330'); g.addColorStop(1, o.glowC || '#10264a'); }
  c.fillStyle = g; c.fillRect(x0, top, x1 - x0, GY - top + 400);
  if (!o.day) stars(t, x0, top, x1 - x0, GY - top - 150, { n: 420, a: 1 - (o.aur || 0) * .35 });
  if (o.aur) { aurora(t, x0, x1, GY - 330, { k: o.aur, height: 640, bands: 3, seed: 4 });
    const gg = c.createLinearGradient(0, GY - 500, 0, GY); gg.addColorStop(0, 'rgba(40,255,140,0)'); gg.addColorStop(1, `rgba(40,200,130,${.16 * o.aur})`); c.fillStyle = gg; c.fillRect(x0, GY - 500, x1 - x0, 500); }
}
// дальний план: лес и крыши города с огоньками
export function skyline(t, o = {}) {
  const c = S.c;
  c.fillStyle = o.day ? '#7d8f8a' : '#050912';
  c.beginPath(); c.moveTo(-1200, GY + 10);
  for (let x = -1200; x <= 5200; x += 40) c.lineTo(x, GY - 90 - Math.abs(noise1(x * .01, 3)) * 110 - (rnd(Math.floor(x / 200), 4) > .7 ? 120 : 0));
  c.lineTo(5200, GY + 10); c.fill();
  if (!o.day && o.cityLights) for (let i = 0; i < 160; i++) { const x = -1100 + rnd(i, 8) * 6200, y = GY - 20 - rnd(i, 9) * 160; if (rnd(i, 10) > o.cityLights) continue; c.fillStyle = 'rgba(255,214,140,.85)'; c.fillRect(x, y, 4, 4); }
}
// ---------- фасад магазина ----------
// lit: 0..1 свет внутри; doorsOpen 0..1; sign: светится ли вывеска; tint — цвет освещения снаружи (сияние/огонь)
export function storefront(t, o = {}) {
  const c = S.c, x0 = 600, x1 = 3240, top = 330, lit = o.lit ?? 1, amb = o.amb || '#1b2640';
  // стена
  const wg = c.createLinearGradient(0, top, 0, GY); wg.addColorStop(0, mixC('#3a3f4a', '#c9c2b4', o.day ? .8 : lit * .25)); wg.addColorStop(1, mixC('#262a33', '#a89f90', o.day ? .8 : lit * .2));
  c.fillStyle = wg; c.fillRect(x0, top, x1 - x0, GY - top);
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; for (let x = x0; x < x1; x += 120) { c.beginPath(); c.moveTo(x, top + 120); c.lineTo(x, GY); c.stroke(); }
  // карниз и козырёк над входом
  c.fillStyle = mixC('#1d2129', '#7b7368', o.day ? .9 : .2); c.fillRect(x0 - 20, top - 26, x1 - x0 + 40, 40);
  c.fillStyle = mixC('#14171e', '#5a6069', o.day ? .9 : .2); rr(1560, 440, 720, 46, 6); c.fill();
  // вывеска
  const sOn = o.sign ?? lit; c.save(); c.font = '96px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (sOn > .05) { glow(1920, 390, 520, '#ff5a3a', .35 * sOn); }
  c.lineWidth = 10; c.strokeStyle = '#0b0c10'; c.strokeText('FRESHWAY MARKET', 1920, 392);
  c.fillStyle = mixC('#4a2a28', '#ff6a4a', sOn); c.fillText('FRESHWAY MARKET', 1920, 392); c.restore();
  // окна-витрины и вход: внутри — свет или тьма
  const win = (x, w) => {
    const g = c.createLinearGradient(0, 500, 0, GY); g.addColorStop(0, mixC('#0a0e18', '#fff2cf', lit)); g.addColorStop(1, mixC('#070a12', '#e8dcc0', lit)); c.fillStyle = g; c.fillRect(x, 500, w, GY - 500);
    if (lit > .05) { c.fillStyle = `rgba(80,70,60,${.5 * lit})`; for (let i = 0; i < w / 90; i++) c.fillRect(x + 20 + i * 90, 600, 60, GY - 600); }   // силуэты стеллажей внутри
    if (o.interiorFire) { const k = o.interiorFire; c.save(); c.beginPath(); c.rect(x, 500, w, GY - 500); c.clip(); fire(t, x + w / 2, GY, w * .9, 260 * k, { seed: Math.floor(x), k, smoke: false, embers: false }); c.restore(); }
    // отражение неба в стекле (сияние/звёзды)
    const rg = c.createLinearGradient(x, 500, x + w, GY); rg.addColorStop(0, rgba(o.reflect || '#3cff9a', o.reflectA || 0)); rg.addColorStop(.5, 'rgba(255,255,255,0)'); rg.addColorStop(1, rgba(o.reflect || '#3cff9a', (o.reflectA || 0) * .6)); c.fillStyle = rg; c.fillRect(x, 500, w, GY - 500);
    c.strokeStyle = '#0d1016'; c.lineWidth = 10; c.strokeRect(x, 500, w, GY - 500); c.lineWidth = 5; for (let k = 1; k < w / 160; k++) { c.beginPath(); c.moveTo(x + k * 160, 500); c.lineTo(x + k * 160, GY); c.stroke(); }
  };
  win(760, 640); win(2440, 640);
  // автоматические двери (раздвигаются)
  const dOpen = o.doorsOpen || 0, dx = 1640, dw = 560;
  const g = c.createLinearGradient(0, 500, 0, GY); g.addColorStop(0, mixC('#0a0e18', '#fff6dc', lit)); g.addColorStop(1, mixC('#060910', '#efe4c8', lit)); c.fillStyle = g; c.fillRect(dx, 500, dw, GY - 500);
  for (const s of [-1, 1]) { const px = dx + dw / 2 + s * (dw / 4 + dOpen * dw / 4) - dw / 4; c.fillStyle = `rgba(160,200,230,${.18 + .1 * lit})`; c.fillRect(px, 505, dw / 2, GY - 505); c.strokeStyle = '#1a1e26'; c.lineWidth = 8; c.strokeRect(px, 505, dw / 2, GY - 505); }
  if (o.chain) { c.strokeStyle = '#a8adb4'; c.lineWidth = 7; for (let i = 0; i < 9; i++) { ell(dx + dw / 2 - 64 + i * 16, 650 + Math.sin(i * .9) * 6, 10, 6, i % 2 ? 0 : 1.5); c.stroke(); } c.fillStyle = '#c9a23a'; rr(dx + dw / 2 - 18, 664, 36, 40, 6); c.fill(); }
  // тележки у входа
  for (let i = 0; i < 4; i++) cartSide(2320 + i * 34, GY, .9, o);
  // стена в тон окружения (ночь, сияние, огонь)
  if (o.tint) { c.fillStyle = rgba(o.tint[0], o.tint[1]); c.fillRect(x0 - 20, top - 30, x1 - x0 + 40, GY - top + 30); }
}
export function cartSide(x, y, s = 1, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = mixC('#55606c', '#c9d0d8', o.day ? 1 : .5); c.lineWidth = 4;
  c.beginPath(); c.moveTo(-60, -110); c.lineTo(60, -110); c.lineTo(48, -45); c.lineTo(-48, -45); c.closePath(); c.stroke();
  for (let i = -40; i <= 40; i += 16) { c.beginPath(); c.moveTo(i, -110); c.lineTo(i * .8, -45); c.stroke(); }
  c.beginPath(); c.moveTo(60, -110); c.lineTo(80, -140); c.stroke(); c.beginPath(); c.moveTo(-40, -45); c.lineTo(-40, -12); c.moveTo(40, -45); c.lineTo(40, -12); c.stroke();
  c.fillStyle = '#111'; ell(-40, -8, 9, 9); c.fill(); ell(40, -8, 9, 9); c.fill(); c.restore();
}
// ---------- машина (сбоку) ----------
export function car(t, x, y, w, col, o = {}) {
  const c = S.c, h = w * .36, sc = w / 400;
  contactShadow(x, y, w * 1.05, 0, .55);
  const body = () => { c.beginPath(); c.moveTo(x - w * .5, y - h * .25); c.quadraticCurveTo(x - w * .5, y - h * .55, x - w * .42, y - h * .6); c.lineTo(x - w * .25, y - h * .62);
    c.quadraticCurveTo(x - w * .15, y - h * 1.02, x + w * .05, y - h * 1.0); c.lineTo(x + w * .18, y - h * .98); c.quadraticCurveTo(x + w * .3, y - h * .65, x + w * .42, y - h * .6);
    c.quadraticCurveTo(x + w * .5, y - h * .55, x + w * .5, y - h * .25); c.lineTo(x + w * .5, y - h * .12); c.lineTo(x - w * .5, y - h * .12); c.closePath(); };
  shade(body, col, { bbox: [x - w * .5, y - h, w, h], spec: .25, line: 3 * sc, light: .25 });
  // окна с отражением неба
  c.save(); c.beginPath(); c.moveTo(x - w * .22, y - h * .62); c.quadraticCurveTo(x - w * .13, y - h * .93, x + w * .04, y - h * .92); c.lineTo(x + w * .15, y - h * .9); c.quadraticCurveTo(x + w * .25, y - h * .68, x + w * .3, y - h * .62); c.closePath(); c.clip();
  const g = c.createLinearGradient(x - w * .2, y - h, x + w * .3, y - h * .6); g.addColorStop(0, o.reflect || '#1a2a44'); g.addColorStop(1, '#05080f'); c.fillStyle = g; c.fillRect(x - w * .3, y - h, w * .65, h * .45);
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 6 * sc; c.beginPath(); c.moveTo(x - w * .1, y - h * .95); c.lineTo(x - w * .2, y - h * .6); c.stroke(); c.restore();
  c.fillStyle = shadeC(col, -.6); c.fillRect(x - w * .02, y - h * .92, 6 * sc, h * .3);
  for (const s of [-1, 1]) { const wx = x + s * w * .3, wy = y - h * .18; c.fillStyle = '#0c0d10'; ell(wx, wy, h * .2, h * .2); c.fill(); c.fillStyle = '#6a7280'; ell(wx, wy, h * .1, h * .1); c.fill(); c.fillStyle = '#9aa3ae'; ell(wx - h * .02, wy - h * .02, h * .04, h * .04); c.fill(); }
  if (o.lights) { glow(x + w * .5, y - h * .4, 120 * sc, '#fff2c0', .7); glow(x - w * .5, y - h * .4, 60 * sc, '#ff2020', .6); }
}
// фонарный столб (свет может погаснуть)
export function lampPost(t, x, y, on = 1) {
  const c = S.c; c.fillStyle = '#1b1f27'; c.fillRect(x - 6, y - 520, 12, 520); c.fillRect(x - 6, y - 520, 110, 10); c.fillStyle = '#2a2f38'; rr(x + 70, y - 520, 60, 20, 6); c.fill();
  if (on > .02) { glow(x + 100, y - 505, 160, '#ffe2a0', .8 * on); const g = c.createLinearGradient(0, y - 505, 0, y); g.addColorStop(0, `rgba(255,226,160,${.22 * on})`); g.addColorStop(1, 'rgba(255,226,160,0)');
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.moveTo(x + 80, y - 505); c.lineTo(x + 120, y - 505); c.lineTo(x + 280, y); c.lineTo(x - 80, y); c.fill(); c.restore();
    c.save(); c.translate(x + 100, y + 30); c.scale(1, .18); glow(0, 0, 260, '#ffe2a0', .35 * on); c.restore(); }
}
// ---------- парковка: асфальт, разметка, мокрые отражения (refl — функция, рисующая отражённое небо) ----------
export function parking(t, o = {}) {
  const c = S.c, y0 = GY, y1 = 1500;
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, o.day ? '#5c6066' : '#0d1018'); g.addColorStop(1, o.day ? '#3e4248' : '#07090e'); c.fillStyle = g; c.fillRect(-1200, y0, 6400, y1 - y0);
  for (let i = 0; i < 900; i++) { const x = -1200 + rnd(i, 3) * 6400, y = y0 + rnd(i, 4) * (y1 - y0); c.fillStyle = `rgba(255,255,255,${.04 + rnd(i, 5) * .05})`; c.fillRect(x, y, 3, 2); }
  if (o.refl) { c.save(); c.beginPath(); c.rect(-1200, y0, 6400, y1 - y0); c.clip(); c.translate(0, 2 * y0); c.scale(1, -1); c.globalAlpha = o.reflA ?? .28; o.refl(); c.restore();
    for (let i = 0; i < 26; i++) { const x = -1000 + rnd(i, 7) * 6000, y = y0 + 40 + rnd(i, 8) * 600, w = 120 + rnd(i, 9) * 300; c.fillStyle = 'rgba(5,7,12,.55)'; ell(x, y, w, w * .12); c.fill(); } }
  c.strokeStyle = o.day ? 'rgba(240,240,230,.8)' : 'rgba(220,220,200,.32)'; c.lineWidth = 6;
  for (let x = -800; x < 5000; x += 330) { c.beginPath(); c.moveTo(x, y0 + 70); c.lineTo(x - 160, y1); c.stroke(); }
}
