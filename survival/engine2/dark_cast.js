// engine2 — «What if the Sun Never Rose»: общий CAST эпизода 4. Одни и те же облики везде (улица, интерьеры).
// DCAST — outfit-объекты для personDraw/personAt3/drawStick (+ поля hgt — рост относительно взрослого, deco — аксессуары).
// Функции agnes/mila/tomas/lantern(x, y, s, o): x,y — точка между ступнями, s — МАСШТАБ СЦЕНЫ (как g.s(y) / cm.s(D) / personAt3.info.s;
//   радиус головы взрослого R = 36*s, роста 1.75 м). Рост персонажа учитывается внутри (Agnes .88, Mila .96, Tomas .7 / older .9).
// Опции o (общие):
//   facing ±1 (взгляд/движение вправо = 1), walk — фаза шага (0..1, растёт со временем; null/undefined — стоит), speed (для маятника стоя не нужен),
//   armL / armR — [плечо, локоть] (углы от вертикали вниз, как в drawStick), legL / legR, mood ('neutral'|'worried'|'scared'|'determined'|'happy'|'tired'),
//   look [dx,dy] в долях R, lean, tilt, blink (0|1), back (спиной), alpha, lift (над землёй), shadow (0..1, контактная тень), seed,
//   rim { c, a, dir } — контровой свет (светящийся край силуэта), tint [color, a] — тон среды, light (0..1 объём),
//   headlamp: true | { color:'white'|'red'|'#hex', on:1, beam: угол вниз (рад, def .12), len, a } — налобный фонарь с лучом,
//   hood (Mila: капюшон поднят; по умолчанию true), carry:'lantern' (в руке фонарь).
//   agnes: sick (0..1) — бледная, сутулая, дрожащая; cane. tomas: older (0..1: 0 = 8 лет, 1 = 15 лет). lantern: i (вариант), lamp 'R'|'L', lit (0..1), swing.
// Все функции возвращают { x, y, R, head:[x,y], hand(side) -> [x,y] (side -1 левая / +1 правая в экранных координатах), lamp:[x,y] }.
// Дополнительно: agnesBust / bust(who, x, y, s, o) — Агнес/Мила/Тома до плеч (для кровати, окна, крупного плана), heroD — герой с красным режимом.
import { S, TAU, clamp, lerp, mixC, rgba, noise1, fbm1, rnd, ell, blink as blinkF } from './core.js';
import { glow, beam as beamFx, contactShadow } from './fx.js';
import { drawStick } from '../styles/stick/stickman.js';
import { hero } from './hero.js';

const INK = '#1b1b1f';
export const DCAST = {
  agnes: { skin: '#e6dfd4', top: '#2b4a34', topSh: '#1e3626', shoes: '#2e2620', hair: '#dcdad4', kind: 'jacket', bun: 1, hgt: .88, pants: '#6a6d72', deco: ['glasses', 'patch'] },
  agnesSick: { skin: '#d6dcd8', top: '#2b4a34', topSh: '#1e3626', shoes: '#2e2620', hair: '#e8e8e4', kind: 'jacket', bun: 1, hgt: .86, pants: '#6a6d72', deco: ['glasses', 'patch', 'blanket'] },
  mila: { skin: '#e8e0d6', top: '#7c1f33', topSh: '#5a1626', shoes: '#241c18', hair: '#241a16', kind: 'jacket', pony: 1, hgt: .96, pants: '#26262e', deco: ['hood', 'pack'] },
  tomas: { skin: '#eadfd2', top: '#e0b020', topSh: '#b88a14', shoes: '#2a3a5a', hair: '#5a3a22', hat: '#2f5fb0', hatSh: '#244a8a', kind: 'jacket', hgt: .7, pants: '#2a3550', deco: ['pompom'] },
  tomas15: { skin: '#e4d8cb', top: '#d9aa1c', topSh: '#b08412', shoes: '#2a3a5a', hair: '#4a3020', hat: '#2f5fb0', hatSh: '#244a8a', kind: 'jacket', hgt: .9, pants: '#2a3550', deco: ['pompom'] },
  lantern: [
    { skin: '#141418', top: '#1e2228', topSh: '#12151a', shoes: '#0d0d10', hair: '#16181c', hat: '#22262c', hatSh: '#171a1f', kind: 'jacket', hgt: 1.0, pants: '#14161a', deco: ['mask'] },
    { skin: '#141418', top: '#2a2c2a', topSh: '#1a1c1a', shoes: '#0d0d10', hair: '#1a1a18', hat: '#30322e', hatSh: '#20221e', kind: 'jacket', hgt: 1.04, pants: '#16181a', deco: ['mask'] },
    { skin: '#141418', top: '#1c2630', topSh: '#10181f', shoes: '#0d0d10', hair: '#14161a', hat: '#1c2128', hatSh: '#12161b', kind: 'hoodie', hgt: .97, pants: '#12151a', deco: ['mask'] },
    { skin: '#141418', top: '#2c2520', topSh: '#1c1612', shoes: '#0d0d10', hair: '#1a1612', hat: '#2a2420', hatSh: '#1a1612', kind: 'jacket', hgt: 1.02, pants: '#18140f', deco: ['mask'] },
  ],
};
export const R36 = 36;     // R = 36 * s (как в lastman_out.standAt)

// -------------------------------------------------------------- позы
function pose(t, o, R, O) {
  const p = { outfit: O, mood: o.mood || 'neutral', look: [(o.look?.[0] ?? .1) * R, (o.look?.[1] ?? 0) * R], blink: o.blink ?? blinkF(t, (o.seed || 1) + 2), lean: o.lean || 0, back: o.back, tilt: o.tilt || 0,
    ponySw: Math.sin(t * 2.4 + (o.seed || 0)) * .25 + (o.walk != null ? .25 : 0), noShadow: true };
  let dy = 0;
  if (o.walk != null) { const s = Math.sin(o.walk * TAU), s2 = -s; dy = Math.abs(Math.cos(o.walk * TAU)) * R * .12;
    Object.assign(p, { legL: [s * .42, Math.max(0, -s) * .55], legR: [s2 * .42, Math.max(0, -s2) * .55], armL: [-s * .4, -.3], armR: [-s2 * .4, -.3] }); }
  else { const sw = noise1(t * .7 + (o.seed || 0) * 3.1, 2) * .07; p.armL = [-.15 + sw, 0]; p.armR = [.15 - sw, 0]; p.lean += noise1(t * .4 + (o.seed || 0), 9) * .02; }
  if (o.armL) p.armL = o.armL; if (o.armR) p.armR = o.armR; if (o.legL) p.legL = o.legL; if (o.legR) p.legR = o.legR;
  return { p, dy };
}
// положение кисти (экранные координаты) по рисунку drawStick (плечо (±.57R, -3.6R), плечо руки .95R, предплечье .9R)
function handScr(x, y, R, side, [a, e], facing, lean = 0) {
  const sh = [side * R * .57, -R * 3.6], el = [sh[0] + Math.sin(a) * R * .95, sh[1] + Math.cos(a) * R * .95], hd = [el[0] + Math.sin(a + e) * R * .9, el[1] + Math.cos(a + e) * R * .9];
  const cs = Math.cos(lean), sn = Math.sin(lean), lx = hd[0] * cs - hd[1] * sn, ly = hd[0] * sn + hd[1] * cs;
  return [x + lx * facing, y + ly];
}

// -------------------------------------------------------------- налобный фонарь
const LAMPC = { white: '255,240,200', red: '255,40,28' };
function lampOf(x, y, R, facing) { return [x + facing * R * .86, y - R * 5.28]; }
function drawLamp(c, x, y, R, facing, hl, t) {
  const [lx, ly] = lampOf(x, y, R, facing), col = typeof hl === 'object' && hl.color ? hl.color : 'white', rgb = LAMPC[col] || col, on = (typeof hl === 'object' ? hl.on : 1) ?? 1;
  c.save(); c.fillStyle = '#2a2c30'; c.strokeStyle = INK; c.lineWidth = Math.max(1, R * .05); c.beginPath(); c.roundRect(lx - R * .14, ly - R * .1, R * .28, R * .2, R * .05); c.fill(); c.stroke();
  const hex = col === 'red' ? '#ff4030' : col === 'white' ? '#fff0c0' : col; c.fillStyle = mixC('#2a2c30', hex, on); ell(lx + facing * R * .08, ly, R * .07, R * .07); c.fill(); c.restore();
  if (on > 0) { glow(lx + facing * R * .1, ly, R * (col === 'red' ? .8 : 1.1), col === 'red' ? '#ff3020' : '#fff0c0', .5 * on);
    const ang = (typeof hl === 'object' && hl.beam != null ? hl.beam : .12), a = facing > 0 ? ang : Math.PI - ang;
    beamFx(t, lx, ly, a, (typeof hl === 'object' && hl.len) || R * 26, .26, { a: ((typeof hl === 'object' && hl.a) ?? .5) * on, color: rgb, motesN: 40 }); }
  return [lx, ly];
}

// -------------------------------------------------------------- общая отрисовка куклы с аксессуарами
function figure(x, y, s, O, o = {}) {
  const c = S.c, t = S.t, f = o.facing === -1 ? -1 : 1, hg = (o.hgt ?? O.hgt ?? 1), R = R36 * s * hg, { p, dy } = pose(t, o, R, O);
  const lift = o.lift || 0, Y = y - dy - lift;
  const headY = Y - R * 4.95;
  if (o.shadow !== 0) contactShadow(x, y + 2, R * 2.6, lift, (o.shadow ?? .45));
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  // буфер для rim/tint: рисуем фигуру отдельно, когда они нужны
  const needFx = o.rim || o.tint || o.light;
  let tgt = c, buf = null, bx = x, by = Y;
  if (needFx) { buf = document.createElement('canvas'); const W = Math.ceil(R * 12), H = Math.ceil(R * 10); buf.width = W; buf.height = H; tgt = buf.getContext('2d'); bx = W / 2; by = H - R * 1.2; }
  const T = tgt;
  T.save();
  if (f === -1) { T.translate(bx, 0); T.scale(-1, 1); T.translate(-bx, 0); }
  const dc = O.deco || [];
  // за телом: рюкзак (Mila), одеяло-плед не за телом
  if (dc.includes('pack') && !p.back) { T.fillStyle = '#3c4a3a'; T.strokeStyle = INK; T.lineWidth = Math.max(1, R * .07); T.beginPath(); T.roundRect(bx - R * 1.45, by - R * 3.85, R * .95, R * 1.65, R * .22); T.fill(); T.stroke();
    T.fillStyle = '#2e3a2c'; T.beginPath(); T.roundRect(bx - R * 1.38, by - R * 2.9, R * .6, R * .6, R * .1); T.fill(); T.stroke();
    T.fillStyle = '#a0603a'; T.beginPath(); T.roundRect(bx - R * 1.5, by - R * 4.0, R * 1.0, R * .36, R * .18); T.fill(); T.stroke(); }
  if (p.back && dc.includes('pack')) { T.fillStyle = '#3c4a3a'; T.strokeStyle = INK; T.lineWidth = Math.max(1, R * .07); T.beginPath(); T.roundRect(bx - R * .75, by - R * 3.9, R * 1.5, R * 1.8, R * .26); T.fill(); T.stroke();
    T.fillStyle = '#a0603a'; T.beginPath(); T.roundRect(bx - R * .85, by - R * 4.1, R * 1.7, R * .4, R * .2); T.fill(); T.stroke(); }
  // штаны Агнес: серые (drawStick рисует ноги линиями INK; поверх — серые штанины)
  drawStick(T, bx, by, R, p);
  const hy = by - R * 4.95, lx = p.look[0], ly = p.look[1];
  // куртка: низ/молния/карманы, воротник
  if (dc.includes('patch')) { T.fillStyle = '#c8b27a'; T.strokeStyle = INK; T.lineWidth = Math.max(1, R * .05); T.beginPath(); T.roundRect(bx + R * .16, by - R * 3.1, R * .34, R * .3, R * .04); T.fill(); T.stroke(); }
  if (O.pants) { for (const sd of [-1, 1]) { const [h, k] = sd < 0 ? p.legL || [.06, -.04] : p.legR || [-.06, .04], hip = [bx + sd * R * .22, by - R * 2.25], kn = [hip[0] + Math.sin(h) * R * 1.12, hip[1] + Math.cos(h) * R * 1.12], ft = [kn[0] + Math.sin(h + k) * R * 1.12, kn[1] + Math.cos(h + k) * R * 1.12];
      T.strokeStyle = O.pants; T.lineWidth = Math.max(3, R * .2); T.lineCap = 'round'; T.beginPath(); T.moveTo(...hip); T.lineTo(...kn); T.lineTo(ft[0], ft[1] - R * .1); T.stroke(); } }
  if (!p.back) {
    if (dc.includes('glasses')) { T.strokeStyle = '#1a1a1e'; T.lineWidth = Math.max(1, R * .06); for (const sd of [-1, 1]) { T.beginPath(); T.arc(bx + sd * R * .32 + lx, hy + R * .05 + ly, R * .24, 0, TAU); T.stroke(); T.fillStyle = 'rgba(200,225,255,.22)'; T.fill(); }
      T.beginPath(); T.moveTo(bx - R * .08 + lx, hy + R * .03 + ly); T.lineTo(bx + R * .08 + lx, hy + R * .03 + ly); T.stroke(); }
    if (dc.includes('mask')) { T.fillStyle = '#0d0e11'; T.beginPath(); T.moveTo(bx - R * 1.0, hy + R * .05); T.lineTo(bx + R * 1.0, hy + R * .05); T.quadraticCurveTo(bx + R * 1.0, hy + R * 1.05, bx, hy + R * 1.1); T.quadraticCurveTo(bx - R * 1.0, hy + R * 1.05, bx - R * 1.0, hy + R * .05); T.fill();
      T.fillStyle = '#0a0b0d'; T.beginPath(); T.arc(bx, hy - R * .05, R * 1.02, 0, TAU); T.fill();   // лицо — тень
      T.fillStyle = O.hat; T.beginPath(); T.moveTo(bx - R * 1.1, hy - R * .15); T.bezierCurveTo(bx - R * 1.15, hy - R * 1.6, bx + R * 1.15, hy - R * 1.6, bx + R * 1.1, hy - R * .15); T.lineTo(bx + R * .9, hy + R * .12); T.lineTo(bx - R * .9, hy + R * .12); T.closePath(); T.fill();
      T.strokeStyle = INK; T.lineWidth = Math.max(1, R * .06); T.stroke(); }
    if (dc.includes('hood') && o.hood !== false) { T.strokeStyle = '#6a1a2c'; T.lineWidth = R * .34; T.lineCap = 'round'; T.beginPath(); T.arc(bx, hy + R * .06, R * 1.12, Math.PI * .98, Math.PI * 2.02); T.stroke();
      T.strokeStyle = '#8a3a4a'; T.lineWidth = R * .1; T.beginPath(); T.arc(bx, hy + R * .06, R * 1.0, Math.PI * 1.08, Math.PI * 1.92); T.stroke();
      T.strokeStyle = INK; T.lineWidth = Math.max(1, R * .05); T.beginPath(); T.arc(bx, hy + R * .06, R * 1.29, Math.PI * .98, Math.PI * 2.02); T.stroke(); }
    if (dc.includes('pompom')) { const k = o.older ? 1 + .0 : 1; T.fillStyle = '#e8eaf0'; T.strokeStyle = INK; T.lineWidth = Math.max(1, R * .05); T.beginPath(); T.arc(bx, hy - R * 1.2 + Math.sin(t * 3) * R * .02, R * .3 * k, 0, TAU); T.fill(); T.stroke(); }
    if (dc.includes('blanket')) { T.fillStyle = '#6a4a3a'; T.strokeStyle = INK; T.lineWidth = Math.max(1, R * .06); T.beginPath(); T.moveTo(bx - R * .95, by - R * 3.85); T.quadraticCurveTo(bx, by - R * 4.15, bx + R * .95, by - R * 3.85); T.lineTo(bx + R * 1.2, by - R * 2.5); T.lineTo(bx - R * 1.2, by - R * 2.5); T.closePath(); T.fill(); T.stroke();
      T.strokeStyle = '#8a6a50'; T.lineWidth = R * .05; for (let i = 0; i < 4; i++) { T.beginPath(); T.moveTo(bx - R * 1.15 + i * R * .12, by - R * 2.6); T.lineTo(bx - R * .9 + i * R * .06, by - R * 3.8); T.stroke(); } }
  } else if (dc.includes('hood') && o.hood !== false) { T.fillStyle = '#6a1a2c'; T.strokeStyle = INK; T.lineWidth = Math.max(1, R * .06); T.beginPath(); T.arc(bx, hy, R * 1.12, 0, TAU); T.fill(); T.stroke(); }
  T.restore();
  // объём/контровой свет/тон — на буфере
  if (needFx) {
    const g = tgt; g.globalCompositeOperation = 'source-atop';
    if (o.light != null || true) { const L = o.light ?? .8, gr = g.createLinearGradient(bx - R * 3, by - R * 7, bx + R * 3, by); gr.addColorStop(0, `rgba(255,240,215,${.12 * L})`); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(6,10,26,${.34 * L})`); g.fillStyle = gr; g.fillRect(0, 0, buf.width, buf.height); }
    if (o.tint) { g.fillStyle = rgba(o.tint[0], o.tint[1]); g.fillRect(0, 0, buf.width, buf.height); }
    if (o.rim && o.rim.a > 0) { const b2 = document.createElement('canvas'); b2.width = buf.width; b2.height = buf.height; const b = b2.getContext('2d'), [dx, dy] = o.rim.dir || [-1, -.3], w = Math.max(1.5, R * (o.rim.w || .09));
      b.drawImage(buf, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = rgba(o.rim.c, Math.min(1, o.rim.a)); b.fillRect(0, 0, buf.width, buf.height);
      b.globalCompositeOperation = 'destination-out'; b.drawImage(buf, -dx * w, -dy * w); g.globalCompositeOperation = 'lighter'; g.drawImage(b2, 0, 0); }
    g.globalCompositeOperation = 'source-over';
    c.drawImage(buf, x - bx, Y - by);
  }
  c.restore();
  // налобный фонарь (поверх, с лучом)
  let lamp = lampOf(x, Y, R, f);
  if (o.headlamp) { c.save(); lamp = drawLamp(c, x, Y, R, f, o.headlamp === true ? {} : o.headlamp, t); c.restore(); }
  const arms = [p.armL || [-.15, 0], p.armR || [.15, 0]];
  const info = { x, y, R, s, head: [x, headY], lamp, hand: side => handScr(x, Y, R, side, side > 0 ? arms[1] : arms[0], f, p.lean) };
  return info;
}

// -------------------------------------------------------------- фонарь в руке (керосиновая/аккумуляторная лампа)
export function lanternObj(x, y, s, o = {}) {   // сам фонарь: подвес в точке (x,y) = верх ручки; s — масштаб сцены (высота корпуса ≈ .3 м)
  const c = S.c, t = S.t, lit = o.lit ?? 1, col = o.color || '#ffcf80', k = 36 * s, sw = (o.swing ?? 1) * Math.sin(t * 2.2 + (o.seed || 0)) * .05;
  c.save(); c.translate(x, y); c.rotate(sw + (o.rot || 0));
  c.strokeStyle = '#1a1a1e'; c.lineWidth = Math.max(1, k * .06); c.beginPath(); c.arc(0, 0, k * .26, Math.PI, 0); c.stroke();
  const w = k * .4, h = k * .62, y0 = k * .02;
  c.fillStyle = '#26282c'; c.beginPath(); c.roundRect(-w * .5, y0, w, k * .08, 2); c.fill(); c.beginPath(); c.roundRect(-w * .5, y0 + h, w, k * .08, 2); c.fill();
  c.fillStyle = mixC('#2a2420', col, lit); c.globalAlpha *= 1; c.beginPath(); c.roundRect(-w * .42, y0 + k * .08, w * .84, h - k * .08, k * .06); c.fill();
  c.fillStyle = mixC('#2a2420', '#fff6d8', lit * .85); c.beginPath(); c.roundRect(-w * .2, y0 + k * .2, w * .4, h - k * .3, k * .1); c.fill();
  c.strokeStyle = '#141418'; c.lineWidth = Math.max(1, k * .04); for (const dx of [-.25, 0, .25]) { c.beginPath(); c.moveTo(w * dx, y0 + k * .08); c.lineTo(w * dx, y0 + h); c.stroke(); }
  c.restore();
  const fl = .86 + .14 * fbm1(t * 7, (o.seed || 0) + 3);
  if (lit > 0) { glow(x, y + k * .35, k * (o.glowR || 7), '#ffb860', .6 * lit * fl); glow(x, y + k * .35, k * 1.3, '#fff0c0', .6 * lit * fl); }
}

// -------------------------------------------------------------- персонажи
export function agnes(x, y, s, o = {}) {
  const sick = clamp(o.sick || 0), O = sick > .02 ? { ...DCAST.agnesSick, skin: mixC(DCAST.agnes.skin, '#cfd8d6', sick), hgt: lerp(.88, .85, sick) } : DCAST.agnes;
  const oo = { ...o }; if (sick > 0) { oo.lean = (oo.lean || 0) + .06 * sick; oo.tilt = (oo.tilt ?? 0) + .05 * sick; oo.mood = oo.mood || 'tired';
    if (!oo.armR && oo.walk == null) oo.armR = [.15 + noise1(S.t * 9, 4) * .04 * sick, 0]; }
  const info = figure(x, y, s, O, oo);
  if (o.cane) { const h = info.hand(1), c = S.c; c.strokeStyle = '#5a3a22'; c.lineWidth = Math.max(2, info.R * .12); c.lineCap = 'round'; c.beginPath(); c.moveTo(h[0], h[1] + info.R * .1); c.lineTo(h[0] + info.R * .2, y); c.stroke(); }
  return info;
}
export function mila(x, y, s, o = {}) { return figure(x, y, s, DCAST.mila, o); }
export function tomas(x, y, s, o = {}) {
  const k = clamp(o.older || 0), O = { ...DCAST.tomas, hgt: lerp(.7, .9, k), skin: k > 0 ? DCAST.tomas15.skin : DCAST.tomas.skin, top: k > 0 ? DCAST.tomas15.top : DCAST.tomas.top };
  return figure(x, y, s, O, { mood: 'neutral', ...o });
}
// люди Cole: силуэт в тёмной парке, лицо скрыто. o.i — вариант (0..3+), o.lit — свет фонаря (0 — не горит), lamp 'R'|'L'
export function lantern(x, y, s, o = {}) {
  const i = o.i || 0, O = DCAST.lantern[Math.abs(i) % DCAST.lantern.length], side = o.lamp === 'L' ? -1 : 1, f = o.facing === -1 ? -1 : 1, lit = o.lit ?? 1;
  const oo = { mood: 'neutral', seed: i, shadow: .5, ...o }; if (o.carry !== false) { oo[side > 0 ? 'armR' : 'armL'] = o.arm || [side * 1.05, .45]; }
  const R = 36 * s * O.hgt;
  const info = figure(x, y, s, O, oo);
  if (o.carry !== false) { const h = info.hand(side); lanternObj(h[0], h[1] + R * .08, s, { lit, swing: o.swing ?? 1, seed: i, glowR: o.glowR }); info.lamp = [h[0], h[1] + R * .35]; }
  return info;
}

// -------------------------------------------------------------- по пояс / до плеч (кровать, окно, крупный план)
// who: 'agnes' | 'mila' | 'tomas'. (x,y) — центр основания шеи, s — масштаб как у фигур (R = 36*s*hgt)
export function bust(who, x, y, s, o = {}) {
  const c = S.c, t = S.t, O = who === 'agnes' ? (o.sick ? DCAST.agnesSick : DCAST.agnes) : who === 'mila' ? DCAST.mila : (o.older ? DCAST.tomas15 : DCAST.tomas), R = 36 * s * (o.hgt ?? O.hgt), f = o.facing === -1 ? -1 : 1, tilt = o.tilt || 0;
  const sick = clamp(o.sick || 0), skin = who === 'agnes' ? mixC(DCAST.agnes.skin, '#cfd8d6', sick) : O.skin;
  c.save(); c.translate(x, y); c.scale(f, 1);
  const fs = (fill, lw = Math.max(1, R * .07)) => { c.fillStyle = fill; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); };
  // плечи
  c.beginPath(); c.moveTo(-R * 1.5, R * 1.7); c.quadraticCurveTo(-R * 1.5, R * .45, -R * .7, R * .38); c.lineTo(R * .7, R * .38); c.quadraticCurveTo(R * 1.5, R * .45, R * 1.5, R * 1.7); c.closePath(); fs(o.top || (o.bed ? '#cdd2c8' : O.top));
  c.save(); c.translate(0, -R * 1.05); c.rotate(tilt);   // голова
  if (O.long && !o.back) { }
  c.beginPath(); c.arc(0, 0, R, 0, TAU); fs(skin);
  const hairC = O.hair;
  if (O.hat) { c.beginPath(); c.moveTo(-R * 1.02, -R * .28); c.bezierCurveTo(-R * 1.05, -R * 1.45, R * 1.05, -R * 1.45, R * 1.02, -R * .28); c.closePath(); fs(O.hat); c.beginPath(); c.roundRect(-R * 1.08, -R * .52, R * 2.16, R * .36, R * .14); fs(O.hatSh);
    c.fillStyle = '#e8eaf0'; c.beginPath(); c.arc(0, -R * 1.2, R * .3, 0, TAU); c.fill(); c.stroke(); }
  else { c.beginPath(); c.moveTo(-R * .98, -R * .1); c.bezierCurveTo(-R * 1.1, -R * 1.25, R * 1.1, -R * 1.25, R * .98, -R * .1); c.quadraticCurveTo(R * .4, -R * .62, -R * .2, -R * .55); c.quadraticCurveTo(-R * .7, -R * .5, -R * .98, -R * .1); c.closePath(); fs(hairC);
    if (O.bun) { c.beginPath(); c.arc(-R * .1, -R * 1.12, R * .38, 0, TAU); fs(hairC); }
    if (O.pony) { c.beginPath(); c.moveTo(R * .7, -R * .6); c.quadraticCurveTo(R * 1.6, -R * .4, R * 1.25, R * .9); c.quadraticCurveTo(R * 1.15, R * .1, R * .8, -R * .2); c.closePath(); fs(hairC); } }
  const ey = R * .05, lx = (o.look?.[0] ?? .1) * R, ly = (o.look?.[1] ?? 0) * R, closed = o.eyes === 'closed' || (o.blink ?? blinkF(t, 5)) > .5, mood = o.mood || (sick > .2 ? 'tired' : 'neutral');
  for (const sd of [-1, 1]) { if (closed || mood === 'tired') { c.strokeStyle = INK; c.lineWidth = Math.max(1, R * .07); c.beginPath(); c.moveTo(sd * R * .32 + lx - R * .1, ey + (closed ? R * .03 : 0)); c.lineTo(sd * R * .32 + lx + R * .1, ey + (closed ? R * .03 : 0)); c.stroke(); }
    else { c.fillStyle = INK; ell(sd * R * .32 + lx, ey + ly, R * .075, R * .086); c.fill(); } }
  const [up, dn] = { neutral: [0, 0], worried: [.12, .04], scared: [.2, 0], determined: [-.1, -.06], happy: [.05, 0], tired: [0, .06] }[mood] || [0, 0];
  c.strokeStyle = INK; c.lineWidth = Math.max(1, R * .07); for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * R * .54 + lx, -R * .24 + dn * R); c.lineTo(sd * R * .15 + lx, -R * .26 - up * R); c.stroke(); }
  c.beginPath(); const my = R * .48; if (o.mouth === 'open') ell(lx * .6, my, R * .13, R * .1); else if (mood === 'happy') c.arc(lx * .6, my - R * .15, R * .22, .4, Math.PI - .4); else { c.moveTo(lx * .6 - R * .15, my); c.lineTo(lx * .6 + R * .15, my); } c.stroke();
  if ((O.deco || []).includes('glasses')) { c.strokeStyle = '#1a1a1e'; c.lineWidth = Math.max(1, R * .06); for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * R * .32 + lx, ey, R * .24, 0, TAU); c.stroke(); c.fillStyle = 'rgba(200,225,255,.22)'; c.fill(); } c.beginPath(); c.moveTo(-R * .08 + lx, ey); c.lineTo(R * .08 + lx, ey); c.stroke(); }
  if (who === 'mila' && o.hood) { c.strokeStyle = '#6a1a2c'; c.lineWidth = R * .34; c.lineCap = 'round'; c.beginPath(); c.arc(0, R * .06, R * 1.12, Math.PI * .98, Math.PI * 2.02); c.stroke(); }
  if (sick > .3) { c.fillStyle = `rgba(120,130,150,${.18 * sick})`; ell(-R * .32 + lx, R * .28, R * .3, R * .12); c.fill(); ell(R * .32 + lx, R * .28, R * .3, R * .12); c.fill(); }   // круги под глазами
  c.restore(); c.restore();
  return { x, y, R, head: [x, y - R * 1.05] };
}
export const agnesBust = (x, y, s, o = {}) => bust('agnes', x, y, s, o);

// -------------------------------------------------------------- герой с красным режимом фонаря
// heroD(x, y, R, o): как hero(), но o.red — красный налобный (лампа и луч), по умолчанию луч вниз-вперёд
export function heroD(x, y, R, o = {}) {
  const oo = { view: 'side', facing: 1, ...o };
  if (o.red) { oo.lamp = true; oo.colors = { ...(o.colors || {}), lamp: '#ff3a28' }; oo.beamColor = '255,44,30'; oo.beamA = o.beamA ?? .45; if (oo.beam == null && o.beamOn !== false) oo.beam = oo.facing === -1 ? Math.PI - .25 : .25; }
  const r = hero(x, y, R, oo);
  if (o.red && r.lamp) glow(r.lamp[0], r.lamp[1], R * 1.1, '#ff2a18', .55);
  return r;
}
