// ep06 «Насекомые ×100»: локации (2D, вид сбоку/в глубину), всё кодом. Кадр 1920×1080, земля улицы GY.
// Правила: engine2/RULES.md (дальнее раньше, размер = место на земле, свет логичен: города без электричества — окна тёмные).
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, poly } from '../../engine2/core.js';
import { glow, puff, fire, stars, beam, motes, contactShadow } from '../../engine2/fx.js';
import { hero } from '../../engine2/hero.js';
import { personDraw } from '../../engine2/people.js';
import { outlined as T, UI } from '../../engine2/ui.js';
import * as B from './bugs.js';
export const W = 1920, H = 1080, GY = 840;
const INK = '#0b0d12';

// ---------------------------------------------------------------- персонажи (одинаковы во всех частях)
export const CAST = {
  marisol: { skin: '#e2cdb6', top: '#2c4a6a', topSh: '#1f3650', shoes: '#1e1a18', hair: '#d8d6d0', kind: 'jacket', bun: 1 },          // 61 год, синий рабочий комбинезон, седой пучок
  mia:     { skin: '#efe2d4', top: '#f2a3c4', topSh: '#c97c9c', shoes: '#efe2d4', hair: '#5a3418', kind: 'hoodie', pony: 1, skirt: '#f2a3c4', skirtL: 1.1 },  // 7 лет, розовая пижама, босая
  dev:     { skin: '#c99a72', top: '#3c8a3a', topSh: '#2a6628', shoes: '#f0f0f0', hair: '#141210', kind: 'hoodie' },                  // 17, зелёное худи, белые кроссовки
  brandt:  { skin: '#e6d4c4', top: '#23262c', topSh: '#15171b', shoes: '#0c0c0e', hair: '#8a8680', kind: 'jacket' },                  // бывший коп, чёрная куртка, седой ёжик
  hana:    { skin: '#ecdccb', top: '#7aa0c0', topSh: '#5a7a96', shoes: '#2a2420', hair: '#3a2418', kind: 'jacket', long: 1.6 },        // мама Мии, голубой свитер, длинные тёмные волосы
  thief:   { skin: '#d8c4b0', top: '#6a6a70', topSh: '#4e4e54', shoes: '#2a2420', hair: '#2a1a12', kind: 'hoodie' },                  // вор, серое худи
  nurse:   { skin: '#e8d8c8', top: '#5ab0b0', topSh: '#3e8a8a', shoes: '#f0f0f0', hair: '#1a1410', kind: 'jacket', bun: 1 },
  pilot:   { skin: '#e2d2c0', top: '#4a5a3a', topSh: '#36442a', shoes: '#1a1a1a', hair: '#2a2420', kind: 'jacket' },
};
// крупные планы
export function bust(t, O, o = {}) { const R = o.R || 150; personDraw(t, o.x ?? W / 2, o.y ?? H + 300, R, O, { mood: o.mood || 'neutral', look: o.look || [0, 0], facing: o.facing || 1, i: o.i || 1, phone: o.phone, back: o.back }); }
export function heroBust(t, o = {}) { const R = o.R || 150; return hero(o.x ?? W / 2, o.y ?? H + 520, R, { view: o.view || 'front', facing: o.facing || 1, mood: o.mood || 'neutral', look: o.look || [0, 0], lamp: o.lamp, beam: o.beam ?? null, light: o.light ?? 1, tint: o.tint, rim: o.rim, armL: o.armL, armR: o.armR, propR: o.propR, propL: o.propL, age: o.age }); }
// бак-распылитель Марисоль (на спине / в руках): prop для hero/person
export const tank = (cc, [x, y], R) => { cc.fillStyle = '#c8ccd0'; cc.strokeStyle = '#3a3e44'; cc.lineWidth = R * .06; cc.beginPath(); cc.roundRect(x - R * .35, y - R * 1.3, R * .7, R * 1.3, R * .2); cc.fill(); cc.stroke();
  cc.fillStyle = '#d23a2a'; cc.fillRect(x - R * .35, y - R * .9, R * .7, R * .16); cc.strokeStyle = '#1a1a1a'; cc.lineWidth = R * .07; cc.beginPath(); cc.moveTo(x, y - R * 1.3); cc.quadraticCurveTo(x + R * .6, y - R * 1.6, x + R * .9, y - R * .6); cc.stroke(); };
export const wand = (cc, [x, y], R) => { cc.strokeStyle = '#2a2a2a'; cc.lineWidth = R * .1; cc.beginPath(); cc.moveTo(x, y); cc.lineTo(x + R * .9, y - R * .3); cc.stroke(); cc.fillStyle = '#d0a020'; cc.fillRect(x + R * .8, y - R * .38, R * .2, R * .14); };

// ---------------------------------------------------------------- небо
const SKY = {
  night: ['#03050c', '#0b1528', '#1a2a44'], dawn: ['#1c2a4a', '#7a5a78', '#f0a070'], day: ['#5a8ac0', '#9cc0de', '#dbe8ee'],
  dusk: ['#1a1a3a', '#6a3a5a', '#e07a4a'], fire: ['#1a0c08', '#5a2410', '#e0602a'], smoke: ['#2a2420', '#5a4a3a', '#a08060'], tunnel: ['#000', '#000', '#000'],
};
export function sky(t, tod = 'night', o = {}) {
  const c = S.c, s = SKY[tod] || SKY.night, g = c.createLinearGradient(0, -400, 0, o.hz || GY);
  g.addColorStop(0, s[0]); g.addColorStop(.6, s[1]); g.addColorStop(1, s[2]); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, (o.hz || GY) + 600);
  if (tod === 'night') stars(t, -600, -600, W + 1200, 900, { n: 220, a: .7, seed: 6 });
  if (tod === 'dawn' || tod === 'dusk') glow(o.sunX ?? 1400, (o.hz || GY) - 20, 700, tod === 'dawn' ? '#ffb070' : '#ff8050', .45);
  if (tod === 'day') { glow(o.sunX ?? 1500, 160, 260, '#fff8d0', .5); }
}
// силуэт города вдали (k — параллакс-сдвиг, lit — доля горящих окон)
export function skyline(t, o = {}) {
  const c = S.c, hz = o.hz || GY, off = o.off || 0, col = o.col || '#0d1424', lit = o.lit ?? 0;
  for (let L = 0; L < 2; L++) { const sc = L ? 1 : .6, base = hz - (L ? 0 : 40), cc = L ? col : mixC(col, o.fog || '#2a3a5a', .45);
    c.fillStyle = cc; c.beginPath(); c.moveTo(-600, hz + 10);
    let x = -600 - ((off * (L ? .3 : .15)) % 160); let i = 0;
    while (x < W + 600) { const w = (60 + rnd(i, 3 + L) * 120) * sc, h = (80 + rnd(i, 5 + L) ** 2 * 360) * sc * (o.hk || 1); c.lineTo(x, base - h); c.lineTo(x + w, base - h); x += w; i++; }
    c.lineTo(W + 600, hz + 10); c.closePath(); c.fill();
    if (lit > 0 && L) { x = -600 - ((off * .3) % 160); i = 0; while (x < W + 600) { const w = (60 + rnd(i, 4) * 120), h = (80 + rnd(i, 6) ** 2 * 360) * (o.hk || 1);
      for (let yy = base - h + 14; yy < base - 10; yy += 22) for (let xx = x + 8; xx < x + w - 8; xx += 16) if (rnd(xx * 3 + yy, 9) < lit * .5) { c.fillStyle = 'rgba(255,214,140,.75)'; c.fillRect(xx, yy, 6, 9); }
      x += w; i++; } }
  }
}
// фасады улицы (средний план): ряд домов с окнами; o.off — прокрутка (едем), o.lit — свет в окнах, o.broken — разбитые окна, o.burn — пожар
export function facades(t, o = {}) {
  const c = S.c, gy = o.gy || GY, off = o.off || 0, step = 300; let x0 = -600 - (off % step) - step;
  const i0 = Math.floor(off / step);
  for (let k = 0; k < 12; k++) {
    const i = i0 + k, x = x0 + k * step, w = 280 + rnd(i, 2) * 20, h = 380 + rnd(i, 3) * 320, cols = ['#2a2f3e', '#3a3040', '#2e3a3a', '#3e3428', '#30303a'];
    const col = cols[Math.floor(rnd(i, 4) * cols.length)], base = o.day ? mixC(col, '#8a8a8a', .45) : col;
    c.fillStyle = base; c.fillRect(x, gy - h, w, h); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + w - 18, gy - h, 18, h);
    c.fillStyle = mixC(base, '#000', .3); c.fillRect(x - 6, gy - h - 14, w + 12, 16);
    for (let yy = gy - h + 40; yy < gy - 130; yy += 86) for (let xx = x + 28; xx < x + w - 50; xx += 70) {
      const on = rnd(i * 31 + xx * .1 + yy, 7) < (o.lit ?? 0), br = o.broken && rnd(i * 13 + xx + yy, 8) < .3;
      c.fillStyle = on ? '#ffcf7a' : o.day ? '#5a6a7a' : '#0e1420'; c.fillRect(xx, yy, 38, 52);
      if (on) glow(xx + 19, yy + 26, 60, '#ffb050', .15);
      if (br) { c.strokeStyle = 'rgba(200,220,240,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(xx + 5, yy + 5); c.lineTo(xx + 20, yy + 30); c.lineTo(xx + 34, yy + 12); c.stroke(); }
      c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3; c.strokeRect(xx, yy, 38, 52);
    }
    // дверь подъезда, ступени
    c.fillStyle = '#16120e'; c.fillRect(x + w / 2 - 30, gy - 110, 60, 100); c.fillStyle = mixC(base, '#888', .25); c.fillRect(x + w / 2 - 60, gy - 12, 120, 12);
    if (o.burn && rnd(i, 11) < .5) fire(t, x + w * .5, gy - h * .5, w * .8, h * .6, { seed: i, k: o.burn, light: .8 });
  }
}
// улица: асфальт, тротуар, фонари (o.lamps: 1 горят, 0 погасли), разметка
export function street(t, o = {}) {
  const c = S.c, gy = o.gy || GY, off = o.off || 0;
  c.fillStyle = o.day ? '#6a6a6a' : '#1a1c22'; c.fillRect(-600, gy - 14, W + 1200, 26);
  const g = c.createLinearGradient(0, gy + 12, 0, H + 300); g.addColorStop(0, o.day ? '#4a4c50' : '#16181e'); g.addColorStop(1, o.day ? '#2a2c30' : '#07080c'); c.fillStyle = g; c.fillRect(-600, gy + 12, W + 1200, H + 400);
  c.fillStyle = o.day ? 'rgba(240,230,200,.6)' : 'rgba(200,190,160,.35)'; for (let x = -600 - (off % 240); x < W + 600; x += 240) c.fillRect(x, gy + 120, 120, 8);
  if (o.lampsAt !== null) for (let x = -600 - (off % 700) + 200; x < W + 600; x += 700) lamp(t, x, gy - 4, o.lamps ?? 0, o.day);
}
export function lamp(t, x, y, on = 1, day = false) {
  const c = S.c; c.fillStyle = '#20242c'; c.fillRect(x - 5, y - 330, 10, 330); c.fillRect(x - 5, y - 330, 80, 8); c.fillStyle = on ? '#fff2c0' : '#3a3e48'; rr(x + 50, y - 326, 40, 12, 4); c.fill();
  if (on && !day) { glow(x + 70, y - 316, 220, '#ffd890', .35 * on); c.fillStyle = `rgba(255,220,150,${.08 * on})`; c.beginPath(); c.moveTo(x + 52, y - 316); c.lineTo(x - 40, y); c.lineTo(x + 180, y); c.lineTo(x + 88, y - 316); c.fill(); }
}
// ---------------------------------------------------------------- мост ночью (для 4:17)
export function bridge(t, o = {}) {
  const c = S.c, gy = o.gy || 760;
  sky(t, o.tod || 'night', { hz: gy + 120 }); skyline(t, { hz: gy + 40, lit: o.lit ?? .5, off: o.off || 0, col: '#0a101c' });
  // река
  const g = c.createLinearGradient(0, gy, 0, H + 300); g.addColorStop(0, '#0e1a2c'); g.addColorStop(1, '#03060c'); c.fillStyle = g; c.fillRect(-600, gy + 40, W + 1200, H + 300);
  for (let i = 0; i < 40; i++) { const x = rnd(i, 3) * (W + 1200) - 600, y = gy + 60 + rnd(i, 4) * 300; c.fillStyle = `rgba(255,200,120,${.1 + .15 * Math.sin(t * 2 + i)})`; c.fillRect(x, y, 30 + rnd(i, 5) * 60, 2); }
  // пилоны и ванты
  for (const px of [200 - (o.off || 0) * .5, 1500 - (o.off || 0) * .5]) { c.fillStyle = '#1a2030'; c.fillRect(px - 20, gy - 520, 40, 560);
    c.strokeStyle = 'rgba(120,140,170,.45)'; c.lineWidth = 2; for (let k = 1; k < 9; k++) { c.beginPath(); c.moveTo(px, gy - 500); c.lineTo(px - k * 80, gy); c.stroke(); c.beginPath(); c.moveTo(px, gy - 500); c.lineTo(px + k * 80, gy); c.stroke(); }
    c.fillStyle = '#ff3a2a'; ell(px, gy - 525, 5, 5); c.fill(); glow(px, gy - 525, 30, '#ff3a2a', .5 + .4 * Math.sin(t * 3)); }
  // дорожное полотно + перила
  c.fillStyle = '#20242c'; c.fillRect(-600, gy, W + 1200, 46); c.fillStyle = '#12151a'; c.fillRect(-600, gy + 46, W + 1200, 20);
  c.strokeStyle = '#3a404c'; c.lineWidth = 4; c.beginPath(); c.moveTo(-600, gy - 50); c.lineTo(W + 600, gy - 50); c.stroke();
  for (let x = -600 - ((o.off || 0) % 60); x < W + 600; x += 60) { c.beginPath(); c.moveTo(x, gy - 50); c.lineTo(x, gy); c.stroke(); }
  if (o.lamps !== 0) for (let x = -600 - ((o.off || 0) % 600); x < W + 600; x += 600) lamp(t, x, gy, o.lamps ?? 1);
  if (o.trafficLight) { const x = o.trafficLight; c.fillStyle = '#16181c'; c.fillRect(x - 6, gy - 380, 12, 380); rr(x - 26, gy - 470, 52, 120, 10); c.fill();
    const red = o.red ?? 1; c.fillStyle = red ? '#ff3020' : '#3a1a18'; ell(x, gy - 440, 15, 15); c.fill(); if (red) glow(x, gy - 440, 90, '#ff3020', .5);
    c.fillStyle = red ? '#1a3a20' : '#30ff60'; ell(x, gy - 380, 15, 15); c.fill(); if (!red) glow(x, gy - 380, 90, '#30ff60', .5); }
}

// ---------------------------------------------------------------- АВТОБУС №47 (вид сбоку). x — центр, y — земля, s — масштаб (1 = 900 px длина)
// o: dist (путь для колёс), facing, lights, interior (свет салона), pax: [[x(-1..1), O, mood]], door 0..1, crack (трещины на лобовом), dmg (обгорел), sway (крен), roof: fn(x,y,s) — кто на крыше
export function bus(t, x, y, s = 1, o = {}) {
  const c = S.c, f = o.facing || 1, L = 900 * s, Hh = 290 * s, wr = 48 * s, sway = o.sway || 0, burnt = o.dmg || 0;
  contactShadow(x, y + 2, L * .55, 0, .5);
  c.save(); c.translate(x, y); c.scale(f, 1);
  // колёса
  const ang = (o.dist || 0) / wr;
  for (const wx of [-L * .3, L * .32]) { c.save(); c.translate(wx, -wr); c.fillStyle = '#0c0d10'; ell(0, 0, wr, wr); c.fill(); c.fillStyle = '#5a5e66'; ell(0, 0, wr * .5, wr * .5); c.fill();
    c.rotate(ang); c.strokeStyle = '#2a2c30'; c.lineWidth = 4 * s; for (let k = 0; k < 5; k++) { c.rotate(TAU / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(wr * .45, 0); c.stroke(); } c.restore(); }
  c.translate(0, -wr * .7); c.rotate(sway * .02);
  // кузов
  const body = mixC(o.col || '#e8b020', '#2a2018', burnt * .75);
  c.fillStyle = body; rr(-L / 2, -Hh, L, Hh, 26 * s); c.fill(); c.lineWidth = 4 * s; c.strokeStyle = INK; c.stroke();
  c.fillStyle = mixC('#1f5ea8', '#1a1410', burnt * .7); c.fillRect(-L / 2, -Hh * .3, L, Hh * .08);
  // окна салона
  const wy = -Hh * .86, wh = Hh * .42, lit = o.interior ?? 0;
  for (let i = 0; i < 6; i++) { const wx = -L * .44 + i * L * .128; c.fillStyle = lit ? `rgba(255,236,180,${.75 * lit})` : '#10161e'; rr(wx, wy, L * .11, wh, 8 * s); c.fill();
    if (lit) glow(wx + L * .055, wy + wh / 2, L * .09, '#ffe0a0', .12 * lit); c.strokeStyle = '#141414'; c.lineWidth = 5 * s; c.stroke(); }
  // пассажиры в окнах (силуэты)
  for (const [px, O, mood, lk] of (o.pax || [])) { c.save(); rr(-L * .44, wy, L * .78, wh, 8 * s); c.clip(); personDraw(t, px * L * .4, wy + wh * 1.55, 34 * s, O, { mood: mood || 'neutral', look: lk || [6, 0] }); c.restore(); }
  // кабина: лобовое стекло и дверь
  c.fillStyle = '#0e141c'; rr(L * .36, -Hh * .92, L * .12, Hh * .62, 10 * s); c.fill();
  if (lit) { c.fillStyle = `rgba(255,236,180,${.4 * lit})`; rr(L * .36, -Hh * .92, L * .12, Hh * .62, 10 * s); c.fill(); }
  if (o.crack) { c.strokeStyle = 'rgba(220,235,250,.8)'; c.lineWidth = 2 * s; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(L * .44, -Hh * .7); c.lineTo(L * .44 + Math.cos(k * .7) * L * .05 * o.crack, -Hh * .7 + Math.sin(k * .7) * Hh * .25 * o.crack); c.stroke(); } }
  const dO = clamp(o.door || 0); c.fillStyle = '#0e141c'; c.fillRect(L * .2, -Hh * .9, L * .12, Hh * .88);
  c.fillStyle = body; c.fillRect(L * .2 + dO * L * .05, -Hh * .9, L * .06 * (1 - dO * .8), Hh * .88); c.fillRect(L * .26 + dO * L * .02, -Hh * .9, L * .06 * (1 - dO * .8), Hh * .88);
  // табло маршрута
  c.fillStyle = '#0a0a0a'; rr(-L * .1, -Hh * .99, L * .3, Hh * .1, 6 * s); c.fill();
  c.fillStyle = burnt > .5 ? '#3a2a10' : '#ffb020'; c.font = `${Math.round(Hh * .085)}px Anton`; c.textAlign = 'center'; c.fillText('47  NIGHT', L * .05, -Hh * .915);
  if (burnt < .5) glow(L * .05, -Hh * .94, L * .15, '#ffb020', .12);
  // фары
  if (o.lights) { c.fillStyle = '#fff8d8'; ell(L * .49, -Hh * .18, 10 * s, 14 * s); c.fill(); glow(L * .5, -Hh * .18, 120 * s, '#fff0c0', .6 * o.lights);
    c.fillStyle = `rgba(255,245,210,${.12 * o.lights})`; c.beginPath(); c.moveTo(L * .5, -Hh * .22); c.lineTo(L * 1.6, -Hh * .4); c.lineTo(L * 1.6, Hh * .2); c.lineTo(L * .5, -Hh * .12); c.fill(); }
  c.fillStyle = '#ff2a1a'; c.fillRect(-L * .5, -Hh * .25, 8 * s, 30 * s);
  if (burnt) { c.fillStyle = `rgba(10,8,6,${.5 * burnt})`; for (let i = 0; i < 6; i++) { ell(-L * .4 + rnd(i, 3) * L * .8, -Hh * (.2 + rnd(i, 4) * .7), L * .08, Hh * .12); c.fill(); } }
  if (o.roof) o.roof(-L * .1, -Hh, s);
  c.restore();
}

// ---------------------------------------------------------------- САЛОН: вид из-за спины водителя на лобовое стекло
// o.outside(t) — что за стеклом (рисуется в своих координатах и обрезается по стеклу), o.crack 0..1, o.rules 0..4 (строки на потолке), o.lit — свет салона,
// o.driver — герой со спины, o.wiper, o.mosq: {k, x, y} — комар на стекле, o.fog — белый туман огнетушителя
export function busFront(t, o = {}) {
  const c = S.c;
  const glassP = () => { c.moveTo(160, 120); c.lineTo(1760, 120); c.lineTo(1840, 720); c.lineTo(80, 720); c.closePath(); }, glass = () => { c.beginPath(); glassP(); };
  c.save(); glass(); c.clip(); if (o.outside) o.outside(t); else { sky(t, 'night'); }
  // трещины
  if (o.crack) { const cx = o.crackX || 1180, cy = o.crackY || 360, n = 18; c.strokeStyle = 'rgba(225,240,255,.85)'; c.lineWidth = 2.2;
    for (let k = 0; k < n; k++) { const a = k / n * TAU + rnd(k, 3) * .3, r = (220 + rnd(k, 4) * 420) * o.crack; c.beginPath(); c.moveTo(cx, cy);
      let px = cx, py = cy; for (let j = 1; j <= 5; j++) { px = cx + Math.cos(a + (rnd(k * 9 + j, 5) - .5) * .25) * r * j / 5; py = cy + Math.sin(a + (rnd(k * 9 + j, 6) - .5) * .25) * r * j / 5; c.lineTo(px, py); } c.stroke(); }
    c.lineWidth = 1.2; for (let ring = 1; ring < 4; ring++) { c.beginPath(); for (let k = 0; k <= n; k++) { const a = k / n * TAU, r = ring * 70 * o.crack * (1 + rnd(k + ring * 30, 8) * .3); k ? c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.stroke(); }
    glow(cx, cy, 60, '#ffffff', .15 * o.crack); }
  if (o.mosq) { const m = o.mosq; B.mosquito(t, m.x ?? 1180, m.y ?? 380, 700, { facing: -1, land: 1, tilt: .3, pierce: m.pierce || 0, full: m.full }); }
  c.fillStyle = 'rgba(160,190,220,.05)'; c.fillRect(0, 0, W, H);   // блик стекла
  c.restore();
  // рама, потолок, приборка
  c.fillStyle = '#16181c'; c.beginPath(); c.moveTo(-400, -400); c.lineTo(W + 400, -400); c.lineTo(W + 400, H + 400); c.lineTo(-400, H + 400); c.closePath(); glassP(); c.fill('evenodd');
  const lit = o.lit ?? .5;
  c.fillStyle = mixC('#2a2d33', '#c8c0a8', lit * .4); c.fillRect(-400, -400, W + 800, 520); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-400, 100, W + 800, 20);
  // правила на потолке (маркером)
  const rules = ['1. SHADOW ABOVE YOU - FREEZE', '2. NO LIGHT AFTER DARK', '3. ANTS WALK ON SMELL - BREAK THE TRAIL', '4. SMELL LIKE FAMILY'];
  const nR = o.rules || 0; if (nR) { c.save(); c.font = '38px Caveat'; c.textAlign = 'left';
    for (let i = 0; i < Math.ceil(nR); i++) { const k = clamp(nR - i); const txt = rules[i].slice(0, Math.round(rules[i].length * k)); c.fillStyle = i === 3 ? '#d0302a' : '#101014'; c.fillText(txt, 200 + (i % 2) * 800, 44 + Math.floor(i / 2) * 46); } c.restore(); }
  c.fillStyle = '#0c0d10'; c.beginPath(); c.moveTo(-400, 760); c.quadraticCurveTo(W / 2, 690, W + 400, 760); c.lineTo(W + 400, H + 400); c.lineTo(-400, H + 400); c.fill();
  c.fillStyle = '#1e2228'; rr(560, 742, 520, 60, 12); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = i === 1 ? '#ff9a2a' : '#4ad07a'; ell(620 + i * 110, 772, 10, 10); c.fill(); glow(620 + i * 110, 772, 30, i === 1 ? '#ff9a2a' : '#4ad07a', .4); }
  if (o.wiper) { const a = -1.2 + Math.abs(Math.sin(t * 2.2)) * 1.6; c.strokeStyle = '#08090a'; c.lineWidth = 9; c.beginPath(); c.moveTo(700, 720); c.lineTo(700 + Math.cos(a) * 600, 720 + Math.sin(a) * 600); c.stroke(); }
  if (o.fog) { c.fillStyle = `rgba(235,240,245,${.85 * o.fog})`; c.fillRect(-400, -400, W + 800, H + 800); puff(t, o.fogT0 ?? 0, 1180, 380, { n: 30, spread: 700, life: 3, size: 120, color: '240,244,248', a: .6 * o.fog }); }
  if (o.driver !== false) { hero(o.dx ?? 760, H + 610, 150, { view: 'back', armL: [-.5, -.3], armR: [.5, .3], lamp: o.lamp, beam: o.beam ?? null });
    // руль
    c.strokeStyle = '#0a0a0c'; c.lineWidth = 26; ell(o.dx ?? 760, 960, 260, 60); c.stroke(); }
}
// САЛОН: вид вдоль прохода назад (сиденья, пассажиры). o.people: [{O, x, y, R, mood, look, i, back, phone}], o.lit, o.night (темно, свет только от o.lights)
export function busAisle(t, o = {}) {
  const c = S.c, lit = o.lit ?? .7;
  const vp = [960, 440];
  // потолок, пол, окна — перспектива к точке схода
  c.fillStyle = mixC('#1a1c22', '#c8c2b0', lit * .5); c.fillRect(-400, -400, W + 800, H + 800);
  c.fillStyle = mixC('#121418', '#8a8478', lit * .5); poly([[-400, H + 400], [W + 400, H + 400], [vp[0] + 160, vp[1] + 120], [vp[0] - 160, vp[1] + 120]]); c.fill();
  for (const sd of [-1, 1]) { c.fillStyle = mixC('#0a1018', '#2a3440', lit * .3); poly([[vp[0] + sd * 980, 60], [vp[0] + sd * 980, 560], [vp[0] + sd * 230, vp[1] + 40], [vp[0] + sd * 230, vp[1] - 160]]); c.fill();
    if (o.outside) { c.save(); poly([[vp[0] + sd * 980, 60], [vp[0] + sd * 980, 560], [vp[0] + sd * 230, vp[1] + 40], [vp[0] + sd * 230, vp[1] - 160]]); c.clip(); o.outside(t, sd); c.restore(); }
    for (let k = 0; k < 5; k++) { const u = k / 5, x = lerp(vp[0] + sd * 980, vp[0] + sd * 230, u ** .7); c.strokeStyle = '#0c0c0e'; c.lineWidth = lerp(18, 5, u); c.beginPath(); c.moveTo(x, lerp(60, vp[1] - 160, u ** .7)); c.lineTo(x, lerp(560, vp[1] + 40, u ** .7)); c.stroke(); } }
  // лампы потолка
  for (let k = 0; k < 5; k++) { const u = k / 5, y = lerp(-20, vp[1] - 200, u ** .7), w = lerp(260, 40, u ** .7); c.fillStyle = lit > .2 ? '#fff6d8' : '#3a3c40'; rr(vp[0] - w / 2, y, w, lerp(18, 4, u), 4); c.fill(); if (lit > .2) glow(vp[0], y, w, '#fff0c0', .2 * lit); }
  // сиденья: задние ряды раньше
  const seats = []; for (let k = 4; k >= 0; k--) for (const sd of [-1, 1]) { const u = k / 5, s = lerp(1, .3, u ** .7), x = vp[0] + sd * lerp(560, 150, u ** .7), y = lerp(900, vp[1] + 100, u ** .7); seats.push([u, x, y, s]); }
  const ppl = (o.people || []).slice().sort((a, b) => a.y - b.y);
  let pi = 0;
  for (const [u, x, y, s] of seats) {
    while (pi < ppl.length && ppl[pi].y < y - 60 * s) { const p = ppl[pi++]; personDraw(t, p.x, p.y, p.R, p.O, { mood: p.mood, look: p.look || [0, 0], i: p.i || pi, back: p.back, phone: p.phone, facing: p.facing || 1 }); if (p.after) p.after(); }
    c.fillStyle = '#2f4f8a'; rr(x - 150 * s, y - 230 * s, 300 * s, 230 * s, 30 * s); c.fill(); c.fillStyle = '#24406e'; rr(x - 150 * s, y - 60 * s, 300 * s, 60 * s, 16 * s); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3 * s; rr(x - 150 * s, y - 230 * s, 300 * s, 230 * s, 30 * s); c.stroke();
  }
  while (pi < ppl.length) { const p = ppl[pi++]; personDraw(t, p.x, p.y, p.R, p.O, { mood: p.mood, look: p.look || [0, 0], i: p.i || pi, back: p.back, phone: p.phone, facing: p.facing || 1 }); if (p.after) p.after(); }
  if (o.night) { c.fillStyle = `rgba(2,4,10,${o.night})`; c.fillRect(-400, -400, W + 800, H + 800); }
}

// ---------------------------------------------------------------- АВТОБУСНЫЙ ПАРК (внутри): бетон, рольставни, колонны. o.door 0..1 (ставня поднята), o.lit, o.bus (автобус стоит), o.thump (время стука по крыше)
export function depot(t, o = {}) {
  const c = S.c, gy = 860, lit = o.lit ?? .35;
  c.fillStyle = mixC('#121418', '#5a5a58', lit); c.fillRect(-600, -600, W + 1200, gy + 600);
  // задняя стена с рольставнями
  for (let i = 0; i < 3; i++) { const x = 200 + i * 560, w = 440, h = 460, y = gy - h, open = i === 1 ? clamp(o.door || 0) : 0;
    c.fillStyle = o.outside ? '#000' : '#05070c'; c.fillRect(x, y, w, h);
    if (open > 0 && o.outside) { c.save(); c.beginPath(); c.rect(x, y + h * (1 - open) * 0, w, h); c.clip(); o.outside(t, x, y, w, h); c.restore(); }
    c.fillStyle = mixC('#3a3e44', '#9a9a96', lit * .7); c.fillRect(x, y, w, h * (1 - open)); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3;
    for (let yy = y + 14; yy < y + h * (1 - open); yy += 18) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
    c.fillStyle = '#1a1c20'; c.fillRect(x - 12, y - 30, w + 24, 34); }
  // колонны
  for (const x of [80, 1840]) { c.fillStyle = mixC('#1a1c20', '#6a6a66', lit); c.fillRect(x - 40, -600, 80, gy + 600); }
  c.fillStyle = mixC('#0c0d10', '#4a4844', lit); c.fillRect(-600, gy, W + 1200, H + 400);
  c.strokeStyle = 'rgba(255,220,0,.35)'; c.lineWidth = 8; c.setLineDash([40, 30]); c.beginPath(); c.moveTo(-600, gy + 120); c.lineTo(W + 600, gy + 120); c.stroke(); c.setLineDash([]);
  if (lit > .15) { glow(960, 40, 500, '#f0e8c8', .25 * lit); c.fillStyle = '#f8f0d0'; rr(860, 30, 200, 14, 6); c.fill(); }
  if (o.thump != null) { const dt = t - o.thump; if (dt > 0 && dt < 3) for (let k = 0; k < 4; k++) { const tk = o.thump + k * .55, a = Math.exp(-(t - tk) * 4) * (t > tk ? 1 : 0); puff(t, tk, 500 + k * 280, -10, { n: 8, spread: 120, up: -.6, life: 1.2, size: 6, color: '120,110,100', a: .5 }); } }
}
// крыша (автопарка / парковки): o.view 'roof' | 'garage', o.tod
export function roof(t, o = {}) {
  const c = S.c, gy = o.gy || 800;
  sky(t, o.tod || 'day', { hz: gy - 40, sunX: o.sunX });
  skyline(t, { hz: gy - 40, lit: o.tod === 'night' ? 0 : 0, col: o.tod === 'night' ? '#070a12' : o.tod === 'dawn' ? '#2a2a3a' : '#5a6a80', fog: o.tod === 'day' ? '#a8c0d8' : '#2a3a5a' });
  if (o.park) { c.fillStyle = o.tod === 'night' ? '#060c08' : '#3a5a30'; c.fillRect(-600, gy - 60, W + 1200, 80);
    for (let i = 0; i < 30; i++) { const x = -500 + i * 100 + rnd(i, 2) * 40, r = 60 + rnd(i, 3) * 50; c.fillStyle = o.tod === 'night' ? '#081208' : '#2f5a2a'; ell(x, gy - 60, r, r * .8); c.fill(); } }
  c.fillStyle = o.tod === 'night' ? '#16181c' : '#7a7670'; c.fillRect(-600, gy, W + 1200, H + 400);
  c.fillStyle = o.tod === 'night' ? '#0c0d10' : '#5a5650'; c.fillRect(-600, gy, W + 1200, 22);
  if (o.rail) { c.strokeStyle = o.tod === 'night' ? '#2a2c30' : '#4a4844'; c.lineWidth = 8; c.beginPath(); c.moveTo(-600, gy - 70); c.lineTo(W + 600, gy - 70); c.stroke(); for (let x = -600; x < W + 600; x += 90) { c.beginPath(); c.moveTo(x, gy - 70); c.lineTo(x, gy); c.stroke(); } }
  if (o.barrels) for (const x of [1300, 1450]) { c.fillStyle = '#2a5a9a'; rr(x - 50, gy - 140, 100, 140, 10); c.fill(); c.strokeStyle = '#163a6a'; c.lineWidth = 4; c.stroke(); }
  if (o.nextRoof) { c.fillStyle = '#5a5650'; c.fillRect(o.nextRoof, gy - 80, 900, 80); }
}
// ---------------------------------------------------------------- ЗАПРАВКА: навес, колонки. o.tod, o.mantis: {turn, strike} (сидит на навесе)
export function gasStation(t, o = {}) {
  const c = S.c, gy = GY;
  sky(t, o.tod || 'dawn'); skyline(t, { col: '#1a1a2a' }); street(t, { lamps: 0, lampsAt: null });
  // магазин
  c.fillStyle = '#3a3e48'; c.fillRect(1250, gy - 300, 620, 300); c.fillStyle = '#0e1218'; c.fillRect(1300, gy - 230, 300, 200); c.fillStyle = '#c8302a'; c.fillRect(1250, gy - 330, 620, 40);
  c.fillStyle = '#fff'; c.font = '34px Anton'; c.textAlign = 'center'; c.fillText('FUEL  24/7', 1560, gy - 300);
  // навес
  c.fillStyle = '#c8302a'; c.fillRect(150, gy - 460, 1000, 60); c.fillStyle = '#e8e8e8'; c.fillRect(150, gy - 400, 1000, 18);
  for (const x of [260, 1040]) { c.fillStyle = '#c8c8c8'; c.fillRect(x - 18, gy - 400, 36, 400); }
  for (const x of [470, 830]) { c.fillStyle = '#d8d8d8'; rr(x - 50, gy - 200, 100, 200, 10); c.fill(); c.fillStyle = '#c8302a'; c.fillRect(x - 50, gy - 200, 100, 40); c.fillStyle = '#1a1a1a'; c.fillRect(x - 30, gy - 140, 60, 40);
    c.strokeStyle = '#111'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 50, gy - 120); c.quadraticCurveTo(x + 90, gy - 40, x + 60, gy - 20); c.stroke(); }
  if (o.mantis) B.mantis(t, o.mantis.x ?? 700, gy - 460, 520, { facing: o.mantis.f ?? -1, turn: o.mantis.turn || 0, strike: o.mantis.strike || 0 });
}
// ---------------------------------------------------------------- ТОРГОВЫЙ ЦЕНТР снаружи: ставни, вывеска. o.tod, o.shut (ставни), o.light (свет внутри)
export function mall(t, o = {}) {
  const c = S.c, gy = GY;
  sky(t, o.tod || 'dusk'); skyline(t, { col: '#120e18' }); street(t, { lampsAt: null });
  c.fillStyle = '#4a4a58'; c.fillRect(250, gy - 520, 1420, 520); c.fillStyle = '#3a3a48'; c.fillRect(250, gy - 560, 1420, 50);
  c.fillStyle = '#e8e0d0'; c.font = '78px Anton'; c.textAlign = 'center'; c.fillText('RIVERSIDE  MALL', 960, gy - 420);
  for (let i = 0; i < 4; i++) { const x = 340 + i * 330, w = 260, h = 300, y = gy - h; c.fillStyle = o.light ? '#ffcf7a' : '#0c0e14'; c.fillRect(x, y, w, h);
    c.fillStyle = '#6a6e76'; c.fillRect(x, y, w, h * (o.shut ?? 1)); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; for (let yy = y + 12; yy < y + h * (o.shut ?? 1); yy += 16) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); } }
  // проволока на крыше, часовой
  c.strokeStyle = '#2a2a2a'; c.lineWidth = 2; for (let x = 250; x < 1670; x += 24) { c.beginPath(); c.arc(x, gy - 575, 12, 0, TAU); c.stroke(); }
}
// внутри торгового центра: галерея, раскладушки, люди (crowd делается в части), стол Брандта
export function mallInside(t, o = {}) {
  const c = S.c, gy = 900;
  c.fillStyle = '#2a2830'; c.fillRect(-600, -600, W + 1200, H + 1200);
  c.fillStyle = '#3a3640'; c.fillRect(-600, 120, W + 1200, 30); c.fillStyle = '#4a4650'; c.fillRect(-600, 150, W + 1200, 300);
  for (let i = 0; i < 6; i++) { const x = -300 + i * 420; c.fillStyle = '#0e0e14'; c.fillRect(x, 180, 300, 240); c.fillStyle = ['#c8302a', '#2f6fb5', '#e8a91f', '#3c8a3a', '#7b2f86', '#e2622a'][i]; c.fillRect(x, 160, 300, 30); }
  c.fillStyle = '#5a5660'; c.fillRect(-600, 450, W + 1200, gy - 450); c.fillStyle = '#6a6670'; c.fillRect(-600, gy, W + 1200, H + 400);
  for (let i = 0; i < 6; i++) { const x = -200 + i * 380; c.fillStyle = '#3a5a3a'; rr(x, gy - 40, 240, 30, 6); c.fill(); }   // раскладушки
  glow(960, 100, 700, '#ffe8b0', .22); for (let i = 0; i < 5; i++) { c.fillStyle = '#fff4d0'; rr(200 + i * 380, 60, 120, 10, 4); c.fill(); }
  if (o.table) { c.fillStyle = '#5a3a22'; rr(o.table - 260, gy - 190, 520, 26, 6); c.fill(); c.fillRect(o.table - 240, gy - 170, 20, 170); c.fillRect(o.table + 220, gy - 170, 20, 170); }
}
// ---------------------------------------------------------------- СТАДИОН и вертолёты (вдали). o.heli: [[x,y,s,rise]]
export function stadium(t, o = {}) {
  const c = S.c, gy = GY;
  sky(t, o.tod || 'dawn'); skyline(t, { col: '#2a2a3a' });
  c.fillStyle = '#4a4a5a'; c.beginPath(); c.ellipse(960, gy - 40, 640, 200, 0, Math.PI, 0); c.fill(); c.fillStyle = '#3a3a48'; c.fillRect(320, gy - 40, 1280, 80);
  for (let i = 0; i < 4; i++) { const x = 400 + i * 370; c.fillStyle = '#2a2a30'; c.fillRect(x, gy - 420, 10, 300); c.fillStyle = '#fff8e0'; c.fillRect(x - 40, gy - 440, 90, 30); glow(x + 5, gy - 425, 160, '#fff8e0', .3); }
  for (const [x, y, s] of (o.heli || [])) heli(t, x, y, s);
}
export function heli(t, x, y, s = 1, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s * (o.facing || 1), s); c.rotate(o.tilt ?? -.08);
  c.fillStyle = '#3a4a2a'; ell(0, 0, 120, 50); c.fill(); c.fillRect(-260, -14, 160, 22); c.fillStyle = '#1a2230'; ell(70, -10, 40, 28); c.fill();
  c.fillStyle = '#2a3a20'; c.fillRect(-270, -50, 16, 50); c.strokeStyle = '#2a2a2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-60, 52); c.lineTo(80, 52); c.stroke();
  const r = 300, a = Math.sin(t * 40); c.fillStyle = 'rgba(30,30,30,.4)'; ell(0, -58, r, 10 * Math.abs(a) + 3); c.fill(); c.fillStyle = '#222'; c.fillRect(-6, -60, 12, 12);
  c.restore();
}
// ---------------------------------------------------------------- ПРОСПЕКТ с тропой муравьёв (вид в глубину: колонна идёт поперёк кадра)
// o.tod, o.trail (k — плотность), o.carry — функция груза, o.cars, o.metro (вход метро справа), o.items (ветки, велосипеды, дверь)
export function avenue(t, o = {}) {
  const c = S.c, gy = GY;
  sky(t, o.tod || 'dawn'); skyline(t, { col: o.tod === 'day' ? '#7a8090' : '#2a2a38', hk: 1.2 }); facades(t, { gy: gy - 120, lit: 0, day: o.tod === 'day', broken: true });
  street(t, { lampsAt: null, day: o.tod === 'day' });
  if (o.cars) for (const [x, col, rot] of o.cars) { c.save(); c.translate(x, gy + 70); c.rotate(rot || 0); c.fillStyle = col; rr(-160, -70, 320, 70, 18); c.fill(); rr(-100, -120, 200, 60, 16); c.fill(); c.fillStyle = '#0e141c'; rr(-86, -110, 172, 44, 10); c.fill();
    c.fillStyle = '#0c0c0e'; ell(-100, 0, 30, 30); c.fill(); ell(100, 0, 30, 30); c.fill(); c.restore(); }
  if (o.metro) metroEntrance(t, o.metro, gy + 20, 1, o);
}
// вход в метро «CENTRAL»: лестница вниз, павильон. x — центр
export function metroEntrance(t, x, y, s = 1, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#1a1c20'; c.fillRect(-220, -40, 440, 60); c.fillStyle = '#050608'; poly([[-180, -30], [180, -30], [130, 20], [-130, 20]]); c.fill();
  for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(90,90,96,${.6 - i * .1})`; c.fillRect(-170 + i * 10, -30 + i * 10, 340 - i * 20, 4); }
  c.fillStyle = '#2a2e36'; c.fillRect(-240, -300, 18, 270); c.fillRect(222, -300, 18, 270); c.fillStyle = '#1f3c66'; rr(-250, -340, 500, 70, 8); c.fill();
  c.fillStyle = '#fff'; c.font = '50px Anton'; c.textAlign = 'center'; c.fillText('CENTRAL', 0, -286); c.fillStyle = '#e8302a'; ell(-200, -305, 18, 18); c.fill(); c.fillStyle = '#fff'; c.font = '26px Anton'; c.fillText('M', -200, -296);
  c.restore();
}
// ---------------------------------------------------------------- ГНЕЗДО под метро: «собор» из жёваной земли и бетона. Тёмно: свет только красный фонарь (o.red) и свечение грибов
// o.kind: 'hall' | 'garden' | 'eggs' | 'people' | 'river', o.lamp [x,y] — центр красного света, o.depth (смещение глубины для параллакса)
export function nest(t, o = {}) {
  const c = S.c, kind = o.kind || 'hall', off = o.off || 0;
  c.fillStyle = '#0a0604'; c.fillRect(-600, -600, W + 1200, H + 1200);
  // арки-рёбра свода в глубину
  for (let k = 7; k >= 0; k--) { const u = k / 8, s = lerp(1.15, .25, u), y0 = lerp(1080, 560, u), cx = 960 + Math.sin(k * .7 + off * .002) * 60 * (1 - u);
    const col = mixC('#6a4a30', '#1a0e08', u * .85);
    c.fillStyle = col; c.beginPath(); c.moveTo(cx - 1100 * s, y0 + 200); c.quadraticCurveTo(cx - 1000 * s, y0 - 1400 * s, cx, y0 - 1500 * s); c.quadraticCurveTo(cx + 1000 * s, y0 - 1400 * s, cx + 1100 * s, y0 + 200);
    c.lineTo(cx + 900 * s, y0 + 200); c.quadraticCurveTo(cx + 820 * s, y0 - 1180 * s, cx, y0 - 1260 * s); c.quadraticCurveTo(cx - 820 * s, y0 - 1180 * s, cx - 900 * s, y0 + 200); c.fill();
    // фактура: комки земли и куски бетона, рельсы
    for (let i = 0; i < 14; i++) { const a = rnd(i + k * 20, 3) * Math.PI, r = lerp(900, 1050, rnd(i + k * 20, 4)) * s; c.fillStyle = rnd(i + k, 5) < .2 ? mixC('#8a8680', '#1a0e08', u) : mixC('#7a5236', '#1a0e08', u);
      ell(cx - Math.cos(a) * r, y0 - Math.sin(a) * r * 1.3, 40 * s, 26 * s); c.fill(); }
  }
  c.fillStyle = '#140c06'; c.fillRect(-600, 900, W + 1200, H); c.fillStyle = '#1e140c'; for (let i = 0; i < 40; i++) { ell(rnd(i, 7) * W, 920 + rnd(i, 8) * 160, 30 + rnd(i, 9) * 40, 8); c.fill(); }
  if (kind === 'garden') { // грибной сад: кучи листьев и белые грибы, светятся
    for (let i = 0; i < 26; i++) { const x = rnd(i, 11) * W, y = 700 + rnd(i, 12) * 260, s = .5 + (y - 700) / 300; c.fillStyle = '#2a3a18'; ell(x, y, 120 * s, 50 * s); c.fill();
      for (let j = 0; j < 4; j++) { const mx = x + (j - 1.5) * 40 * s, my = y - 30 * s; c.fillStyle = '#e8e4d8'; c.fillRect(mx - 4 * s, my, 8 * s, 30 * s); ell(mx, my, 22 * s, 12 * s); c.fill(); glow(mx, my, 50 * s, '#d8f0c8', .12); } } }
  if (kind === 'eggs') { for (let i = 0; i < 40; i++) { const x = rnd(i, 21) * W, y = 640 + rnd(i, 22) * 340, s = .4 + (y - 640) / 340 * .8;
    c.save(); c.translate(x, y); c.rotate((rnd(i, 23) - .5) * .8); c.fillStyle = '#efe6cf'; ell(0, 0, 70 * s, 46 * s); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; ell(-20 * s, -14 * s, 20 * s, 10 * s); c.fill(); c.strokeStyle = 'rgba(80,60,40,.4)'; c.lineWidth = 2; ell(0, 0, 70 * s, 46 * s); c.stroke(); c.restore(); } }
  if (kind === 'river') { const g = c.createRadialGradient(960, 520, 50, 960, 520, 600); g.addColorStop(0, `rgba(255,200,140,${o.daylight ?? .8})`); g.addColorStop(1, 'rgba(255,200,140,0)'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200); }
  // темнота + красный фонарь героя (o.red: [x, y, r])
  const dk = o.dark ?? .7, Ls = o.lights || [];
  if (dk > 0) { if (Ls.length) { const L = Ls[0], g = c.createRadialGradient(L[0], L[1], 0, L[0], L[1], L[2]); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, `rgba(0,0,0,${dk * .35})`); g.addColorStop(1, `rgba(0,0,0,${dk})`);
      c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200); } else { c.fillStyle = `rgba(0,0,0,${dk})`; c.fillRect(-600, -600, W + 1200, H + 1200); } }
  if (o.red) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(255,${o.red === true ? 110 : 150},100,1)`; c.fillRect(-600, -600, W + 1200, H + 1200); c.restore(); }
  motes(t, 0, 0, W, H, { n: 50, a: .25, seed: 4 });
}
// ---------------------------------------------------------------- БЕРЕГ РЕКИ на рассвете: старый мост, горящий город за спиной. o.fire 0..1, o.people (рисует часть), o.burst — выход из берега
export function riverbank(t, o = {}) {
  const c = S.c, gy = 820;
  sky(t, 'dawn', { hz: gy - 120, sunX: 1500 });
  // город горит на дальнем берегу (слева)
  skyline(t, { hz: gy - 120, col: '#1a0e0a', hk: 1.1 });
  if (o.fire) { for (let i = 0; i < 8; i++) fire(t, -200 + i * 220, gy - 140, 300, 260 * o.fire, { seed: i + 3, k: o.fire, light: .7, n: 5 });
    c.fillStyle = `rgba(60,40,30,${.35 * o.fire})`; for (let i = 0; i < 10; i++) { ell(-200 + i * 220 + Math.sin(t * .3 + i) * 40, gy - 500 - i * 20, 260, 120); c.fill(); } }
  // мост (старый, арочный) справа
  c.fillStyle = '#3a3028'; c.fillRect(900, gy - 360, 1300, 50); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(1060 + i * 320, gy - 310, 140, Math.PI, 0); c.lineWidth = 30; c.strokeStyle = '#3a3028'; c.stroke(); }
  // вода
  const g = c.createLinearGradient(0, gy - 120, 0, gy + 40); g.addColorStop(0, '#6a5a6a'); g.addColorStop(1, '#3a3a4a'); c.fillStyle = g; c.fillRect(-600, gy - 120, W + 1200, 160);
  for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(255,190,140,${.15 + .1 * Math.sin(t * 2 + i)})`; c.fillRect(rnd(i, 3) * W, gy - 110 + rnd(i, 4) * 140, 40 + rnd(i, 5) * 60, 3); }
  // берег (грязь)
  c.fillStyle = '#3a2e24'; c.beginPath(); c.moveTo(-600, gy + 20); c.quadraticCurveTo(960, gy - 20, W + 600, gy + 30); c.lineTo(W + 600, H + 400); c.lineTo(-600, H + 400); c.fill();
  if (o.burst != null) { const k = clamp(o.burst); c.fillStyle = '#0a0604'; ell(1300, gy + 40, 160 * k, 90 * k); c.fill(); puff(t, o.burstT0 ?? 0, 1300, gy + 20, { n: 24, spread: 400, life: 2, size: 30, color: '90,70,50', a: .5 }); }
}
// ---------------------------------------------------------------- город горит + бомбардировщики. o.planes 0..1 (пролёт), o.fire
export function burning(t, o = {}) {
  const c = S.c;
  sky(t, o.tod || 'dawn'); skyline(t, { col: '#120a08', hk: 1.3 });
  if (o.planes != null) for (let i = 0; i < 3; i++) { const x = lerp(-400, 2400, clamp(o.planes + i * .08)), y = 180 + i * 60; c.save(); c.translate(x, y); c.fillStyle = '#16181c';
    poly([[-90, 0], [90, 0], [70, 10], [-90, 10]]); c.fill(); poly([[-10, 0], [30, -60], [50, -60], [30, 0]]); c.fill(); poly([[-10, 10], [30, 70], [50, 70], [30, 10]]); c.fill(); c.restore(); }
  if (o.fire) facades(t, { gy: 1000, burn: o.fire });
}
// ---------------------------------------------------------------- из вертолёта: река, лес, тропа муравьёв уходит в лес
export function aerial(t, o = {}) {
  const c = S.c;
  c.fillStyle = '#3a5a30'; c.fillRect(-600, -600, W + 1200, H + 1200);
  for (let i = 0; i < 300; i++) { const x = rnd(i, 3) * (W + 400) - 200, y = rnd(i, 4) * (H + 200) - 100; c.fillStyle = rnd(i, 5) < .5 ? '#2a4a24' : '#4a6a36'; ell(x, y, 30 + rnd(i, 6) * 30, 24 + rnd(i, 7) * 20); c.fill(); }
  c.strokeStyle = '#5a7a9a'; c.lineWidth = 140; c.beginPath(); c.moveTo(-200, 900); c.bezierCurveTo(500, 700, 900, 1000, 2200, 600); c.stroke();
  c.strokeStyle = '#7a9aba'; c.lineWidth = 20; c.stroke();
  // тропа муравьёв: чёрная пунктирная лента
  c.strokeStyle = 'rgba(10,8,6,.9)'; c.lineWidth = 10; c.setLineDash([6, 6]); c.lineDashOffset = -t * 30; c.beginPath(); c.moveTo(800, 900); c.bezierCurveTo(900, 600, 1200, 400, 1500, 100); c.stroke(); c.setLineDash([]);
}
