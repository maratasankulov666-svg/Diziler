// Реквизит части 3 (ep03): люди с позой, кабина пикапа, боковая дорога, плакаты, пузыри, козёл и т.п. Всё — функция от времени.
import { S, TAU, clamp, lerp, eIO, eOut, rnd, noise1, fbm1, spring, wobble, ell, rr, rgba, mixC, glow, contactShadow, hero, CAST, OUT, outlined, UI, W, H, stars } from './kit.js';
import { drawStick } from '../../styles/stick/stickman.js';

// человек с полным управлением позой (руки/ноги/настроение/лицом влево-вправо). O — внешность (CAST.*, look()).
export function person(t, x, y, R, O, o = {}) {
  const c = S.c, i = o.i || 0, sw = noise1(t * .7 + i * 3.1, i) * .05;
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.facing === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
  drawStick(c, x, y, R, { outfit: O, mood: o.mood || 'neutral', look: o.look || [0, 0], blink: o.blink || 0, lean: o.lean || 0, back: o.back, ponySw: Math.sin(t * 3 + i) * .2,
    armL: o.armL || [-.15 + sw, 0], armR: o.armR || [.15 - sw, 0], legL: o.legL, legR: o.legR, tilt: o.tilt });
  c.restore();
}
export const lena = (t, x, y, R, o = {}) => person(t, x, y, R, CAST.lena, { i: 7, ...o });
// фаза ходьбы -> ноги/руки
export function walk(ph, k = 1) { const s = Math.sin(ph * TAU); return { legL: [s * .42 * k, Math.max(0, -s) * .55 * k], legR: [-s * .42 * k, Math.max(0, s) * .55 * k], armL: [-s * .4 * k, -.25], armR: [s * .4 * k, -.25], bob: Math.abs(Math.cos(ph * TAU)) * .12 }; }
export function walker(t, x, y, R, O, ph, o = {}) { const w = walk(ph, o.k || 1); person(t, x, y - w.bob * R, R, O, { ...o, legL: w.legL, legR: w.legR, armL: o.armL || w.armL, armR: o.armR || w.armR }); }
export function heroWalk(x, y, R, ph, o = {}) { const w = walk(ph, o.k || 1); return hero(x, y - w.bob * R, R, { legL: w.legL, legR: w.legR, armL: o.armL || w.armL, armR: o.armR || w.armR, ...o }); }

// ---------- общие мелочи ----------
export function bubble(x, y, w, h, text, { tail = [x, y + h / 2 + 50], fill = '#fff', ink = '#16181d', size = 48, a = 1, think = false } = {}) {
  const c = S.c; c.save(); c.globalAlpha *= a; c.fillStyle = fill; c.strokeStyle = ink; c.lineWidth = 6; c.lineJoin = 'round';
  rr(x - w / 2, y - h / 2, w, h, 40); c.fill(); c.stroke();
  if (think) { for (let i = 0; i < 3; i++) { const u = (i + 1) / 4, px = lerp(tail[0], x, u * .5), py = lerp(tail[1], y + h / 2, u * .6) + 10; c.beginPath(); c.arc(px, py, 20 - i * 5, 0, TAU); c.fill(); c.stroke(); } }
  else { c.beginPath(); c.moveTo(x - 34, y + h / 2 - 3); c.lineTo(tail[0], tail[1]); c.lineTo(x + 20, y + h / 2 - 3); c.closePath(); c.fill(); c.stroke(); c.fillRect(x - 32, y + h / 2 - 10, 50, 12); c.lineWidth = 0; }
  c.fillStyle = ink; c.font = `${size}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const words = text.split(' '), lines = []; let cur = ''; for (const wd of words) { const tst = cur ? cur + ' ' + wd : wd; if (c.measureText(tst).width > w - 50 && cur) { lines.push(cur); cur = wd; } else cur = tst; } lines.push(cur);
  lines.forEach((l, i) => c.fillText(l, x, y + (i - (lines.length - 1) / 2) * size * 1.1)); c.restore();
}
export function skyGrad(a, b, y1 = 760) { const c = S.c, g = c.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, y1 + 2); }
export function ridgeP(base, amp, seed, col, off = 0, f = .004, bot = 1080) { const c = S.c; c.fillStyle = col; c.beginPath(); c.moveTo(-20, bot); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, base - amp * (.5 + .5 * fbm1((x + off) * f + seed * 10, seed))); c.lineTo(W + 20, bot); c.closePath(); c.fill(); }
export function rain(t, { n = 220, a = .45, wind = .35, len = 60 } = {}) { const c = S.c; c.save(); c.strokeStyle = `rgba(190,205,225,${a})`; c.lineWidth = 2;
  for (let i = 0; i < n; i++) { const ph = (t * 1.7 + rnd(i, 3)) % 1, x = (rnd(i, 1) * 2300 - 200 + ph * 300 * wind), y = ph * 1250 - 120; c.beginPath(); c.moveTo(x, y); c.lineTo(x - len * wind, y + len); c.stroke(); } c.restore(); }
export const leaves = (t, { n = 60, cols = ['#c8602a', '#d89a2a', '#a8441e'] } = {}) => { const c = S.c; for (let i = 0; i < n; i++) { const ph = (t * .12 + rnd(i, 2)) % 1, x = (rnd(i, 1) * 2100 - 100 + Math.sin(t * 1.5 + i) * 40 + ph * 260) % 2100, y = ph * 1200 - 60; c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.fillStyle = cols[i % 3]; ell(0, 0, 9, 5); c.fill(); c.restore(); } };

// ---------- плакат с лицом (школьное фото с брекетами) ----------
export function posterFace(x, y, w, h, t = 0, o = {}) {
  const c = S.c; c.save(); c.translate(x, y);
  c.fillStyle = '#f3e6bc'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#2a5a9a'; c.fillRect(w * .04, h * .08, w * .4, h * .84);           // фон школьного фото
  const fx = w * .24, fy = h * .5, R = h * .26;
  c.fillStyle = '#4a2a1a'; ell(fx, fy - R * .55, R * 1.1, R * .8); c.fill(); for (let i = 0; i < 7; i++) { ell(fx - R * 1.0 + i * R * .33, fy - R * 1.05 + Math.sin(i) * 6, R * .28, R * .28); c.fill(); }  // кудри
  c.fillStyle = '#f1e8dc'; c.beginPath(); c.arc(fx, fy, R, 0, TAU); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#16181d'; c.beginPath(); c.arc(fx - R * .35, fy - R * .1, R * .09, 0, TAU); c.arc(fx + R * .35, fy - R * .1, R * .09, 0, TAU); c.fill();
  c.strokeStyle = '#16181d'; c.lineWidth = 5; c.beginPath(); c.arc(fx, fy + R * .1, R * .52, .25, Math.PI - .25); c.stroke();
  c.fillStyle = '#fff'; c.fillRect(fx - R * .45, fy + R * .38, R * .9, R * .16);                // зубы
  c.strokeStyle = '#8a929c'; c.lineWidth = 3; c.beginPath(); c.moveTo(fx - R * .46, fy + R * .46); c.lineTo(fx + R * .46, fy + R * .46); c.stroke(); for (let i = 0; i < 6; i++) c.strokeRect(fx - R * .44 + i * R * .15, fy + R * .4, R * .1, R * .12);  // брекеты
  c.fillStyle = '#e8e2d2'; c.fillRect(fx - R * .9, fy + R * 1.02, R * 1.8, h * .12);
  c.fillStyle = '#12121a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${h * .17}px Anton`; c.fillText('HAVE YOU SEEN', w * .73, h * .28, w * .5); c.fillText('THIS MAN?', w * .73, h * .52, w * .5);
  c.fillStyle = '#b3261e'; c.font = `${h * .1}px Anton`; c.fillText('REWARD $20,000,000', w * .73, h * .76, w * .5); c.fillRect(w * .48, h * .85, w * .5, h * .02);
  c.strokeStyle = '#2a3a5a'; c.lineWidth = h * .05; c.strokeRect(0, 0, w, h); c.restore();
}

// ---------- боковая дорога: пикап едет вправо, параллакс ----------
const TOD = { day: ['#6a9ad0', '#cfe0ee', 0], dawn: ['#3a4a7a', '#f0b080', .3], dusk: ['#5a4a7a', '#f0a070', .4], night: ['#02040a', '#18284a', .9], rain: ['#5a6672', '#a4adb4', .2] };
export const todNight = tod => TOD[tod][2];
// o: tod, speed (м/с), truck:{x, brake (0..1 тормоз), lights}, board (поставить плакат), pass (кадр без грузовика)
export function sideRoad(t, o = {}) {
  const c = S.c, tod = o.tod || 'day', [s0, s1, nk] = TOD[tod], sp = o.speed ?? 14, trav = o.trav ?? t * sp;
  skyGrad(s0, s1, 700); if (nk > .5) stars(t, 0, 0, W, 560, { n: 200, a: nk });
  if (tod === 'dawn' || tod === 'dusk') glow(1500, 700, 700, '#ffc890', .6);
  const hz = mixC('#7a9a6a', '#0a1420', nk * .85), hz2 = mixC('#8aa090', '#0a1220', nk * .85);
  ridgeP(690, 90, 4, mixC(hz2, s1, .35), trav * 2.5); ridgeP(700, 50, 9, mixC(hz, s1, .15), trav * 5, .007);
  c.fillStyle = mixC('#5a8a3a', '#08120c', nk * .85); c.fillRect(0, 700, W, 130);
  c.fillStyle = mixC('#6a9a44', '#0c1810', nk * .85); c.fillRect(0, 760, W, 70);
  // деревья среднего плана
  for (let i = 0; i < 9; i++) { const x = ((i * 290 - trav * 16) % 2600 + 2600) % 2600 - 340, h = 190 + rnd(i, 3) * 120;
    c.fillStyle = mixC('#3a2c20', '#05080a', nk * .9); c.fillRect(x - 7, 770 - h * .5, 14, h * .5); c.fillStyle = mixC(rnd(i, 4) > .5 ? '#3f6a2a' : '#4c7a30', '#06100a', nk * .9); ell(x, 770 - h * .62, h * .3, h * .3); c.fill(); }
  // дорога
  const rg = c.createLinearGradient(0, 830, 0, 1080); rg.addColorStop(0, mixC('#585b62', '#0a0c12', nk * .8)); rg.addColorStop(1, mixC('#3a3d44', '#05060a', nk * .8)); c.fillStyle = rg; c.fillRect(0, 830, W, 250);
  c.fillStyle = mixC('#c9c4b0', '#2a2c34', nk * .6); c.fillRect(0, 846, W, 6); c.fillRect(0, 1040, W, 6);
  for (let i = -1; i < 14; i++) { const x = ((i * 220 - trav * 70) % 3000 + 3000) % 3000 - 220; c.fillStyle = mixC('#e8c860', '#6a5a30', nk * .5); c.fillRect(x, 954, 120, 9); }
  if (o.board) { const bx = o.board.x - trav * 16; if (bx > -700 && bx < 2400) { const w = 560, h = 250, by = 330;
    c.fillStyle = mixC('#3a3d44', '#06080a', nk * .8); c.fillRect(bx - w * .3, by + h, 18, 770 - by - h); c.fillRect(bx + w * .3, by + h, 18, 770 - by - h);
    posterFace(bx - w / 2, by, w, h, t); } }
  // грузовик
  const tk = o.truck || {}, X = tk.x ?? 960, brake = tk.brake || 0;
  if (o.truck !== false) { const sq = (tk.squat || 0); c.save(); c.translate(X, 900); c.rotate(-brake * .02 + sq); c.translate(-X, -900);
    OUT.pickup(t, X, 900, tk.s ?? 1.7, { v: tk.v ?? sp, lights: nk > .4, on: { head: nk > .4 ? 1 : 0, tail: 1, brake: brake } }); c.restore(); }
  // передний план: столбы
  for (let i = 0; i < 4; i++) { const x = ((i * 700 - trav * 70) % 2800 + 2800) % 2800 - 400; c.fillStyle = mixC('#2a2018', '#030405', nk * .9); c.fillRect(x, 150, 22, 940); c.fillRect(x - 90, 190, 202, 14); }
  if (tod === 'rain') { c.fillStyle = 'rgba(40,50,64,.25)'; c.fillRect(0, 0, W, H); rain(t); }
  return { X, y: 900 };
}
// головы пассажиров в боковом окне пикапа: вызывать после sideRoad (s — масштаб грузовика, X — центр)
export function cabHeads(t, X, s, o = {}) {
  const c = S.c, wx0 = X - 44 * s, wy0 = 900 - 161 * s, ww = 188 * s, wh = 55 * s; c.save(); c.beginPath(); c.rect(wx0 + 6 * s, wy0 + 4 * s, ww - 12 * s, wh - 4 * s); c.clip();
  const R = 21 * s, Ly = 900 - 98 * s, Hx = X + 62 * s;
  lena(t, X + 106 * s, Ly + R * 4.95 * .0 + 0, R, { look: [R * .35, 0], mood: o.lena || 'happy', ...{} }); // голова в окне: рисуем всё тело, обрезка по окну оставит голову
  hero(Hx, Ly + R * 4.95 - 4 * s, R, { view: 'side', facing: 1, mood: o.hero || 'neutral', lamp: false });
  c.restore(); }

// ---------- кабина изнутри: вид спереди сквозь лобовое стекло ----------
// o: night 0..1, warm 0..1 (рассвет слева), speed, rain, hero:{mood,look,hood,sink,asleep}, lena:{mood,look,asleep,arms}, glow:{col,a,x,y} (экран телефона), seat:false
export function cabFront(t, o = {}) {
  const c = S.c, n = o.night ?? 0, warm = o.warm ?? 0, sp = o.speed ?? 14, trav = t * sp, hp = o.hero || {}, lp = o.lena || {};
  const sk0 = mixC(mixC('#6a9ad0', '#f0a878', warm), '#03060e', n), sk1 = mixC(mixC('#cfe0ee', '#ffd8a0', warm), '#10203a', n);
  c.fillStyle = mixC('#2a2830', '#05060a', n * .9); c.fillRect(0, 0, W, H);
  // заднее стекло: пейзаж, уходящий от машины
  c.save(); c.beginPath(); c.roundRect(430, 150, 1060, 420, 40); c.clip();
  const g = c.createLinearGradient(0, 150, 0, 570); g.addColorStop(0, sk0); g.addColorStop(1, sk1); c.fillStyle = g; c.fillRect(430, 150, 1060, 420);
  if (n > .5) stars(t, 430, 150, 1060, 260, { n: 90, a: n });
  ridgeP(430, 60, 5, mixC('#7a9090', '#0a1220', n * .85), trav * .6, .006, 570);
  c.fillStyle = mixC('#6a9a44', '#08120c', n * .85); c.fillRect(430, 440, 1060, 140);
  c.fillStyle = mixC('#585b62', '#0a0c12', n * .85); c.beginPath(); c.moveTo(930, 440); c.lineTo(990, 440); c.lineTo(1480, 580); c.lineTo(440, 580); c.closePath(); c.fill();
  for (let k = 0; k < 8; k++) { const ph = ((k / 8 + trav * .01) % 1), y = 440 + Math.pow(ph, 1.8) * 140, w = 2 + ph * 14, h = 2 + ph * 22; c.fillStyle = mixC('#e8c860', '#6a5a30', n * .5); c.fillRect(960 - w / 2, y, w, h); }
  c.restore();
  if (o.rain) { c.save(); c.beginPath(); c.roundRect(430, 150, 1060, 420, 40); c.clip(); rain(t, { n: 90, a: .3, len: 30 }); c.restore(); }
  // сиденья
  const seat = (x, col) => { c.fillStyle = col; rr(x - 190, 360, 380, 520, 60); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; rr(x - 100, 330, 200, 90, 30); c.fill(); };
  const sc = mixC('#6a5a48', '#0a0a10', n * .85); seat(700, sc); seat(1220, sc);
  // люди
  const tint = n > .01 ? [mixC('#0a1228', '#000', 0), n * .5] : null, rimC = warm > .3 ? { c: '#ffc080', a: warm * .6, dir: [-1, -.2] } : null;
  const gl = o.glow;
  if (hp.hood) { c.fillStyle = '#7a8088'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); c.arc(700, 500 - 20, 160, Math.PI * .85, Math.PI * .15 + TAU); c.lineTo(700 + 130, 640); c.lineTo(700 - 130, 640); c.closePath(); c.fill(); c.stroke(); }
  const sink = (hp.sink || 0) * 330, asl = hp.asleep ? Math.sin(t * 1.1) * .02 : 0;
  hero(700, 995 + sink, 100, { view: 'front', mood: hp.mood || 'neutral', look: hp.look || [0, 0], lamp: false, tint, rim: rimC, tilt: hp.asleep ? .16 + asl : (hp.tilt || 0), blink: hp.asleep ? 1 : undefined, armL: hp.armL, armR: hp.armR, lean: hp.lean || 0 });
  if (hp.hood) { c.fillStyle = '#7a8088'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); c.moveTo(700 - 150, 650 + sink); c.quadraticCurveTo(700 - 190, 560 + sink, 700 - 150, 470 + sink); c.lineTo(700 - 112, 520 + sink); c.quadraticCurveTo(700 - 120, 600 + sink, 700 - 110, 650 + sink); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(700 + 150, 650 + sink); c.quadraticCurveTo(700 + 190, 560 + sink, 700 + 150, 470 + sink); c.lineTo(700 + 112, 520 + sink); c.quadraticCurveTo(700 + 120, 600 + sink, 700 + 110, 650 + sink); c.closePath(); c.fill(); c.stroke(); }
  c.save(); if (lp.asleep) { c.translate(1220, 500); c.rotate(-.14 + Math.sin(t * 1.1) * .01); c.translate(-1220, -500); }
  lena(t, 1220, 995, 100, { look: lp.look || [0, 0], mood: lp.mood || 'neutral', armL: lp.armL || [-.65, .35], armR: lp.armR || [.65, .35], blink: lp.asleep ? 1 : undefined, ...(lp.o || {}) }); c.restore();
  if (n > .01) { c.fillStyle = rgba('#0a1228', n * .45); c.fillRect(230, 150, 1460, 560); }
  if (gl) glow(gl.x, gl.y, gl.r || 420, gl.col || '#7ab0ff', gl.a ?? .5);
  // приборная панель
  const dg = c.createLinearGradient(0, 740, 0, 1080); dg.addColorStop(0, mixC('#3a3a42', '#0a0a10', n * .85)); dg.addColorStop(1, mixC('#1c1c22', '#030306', n * .85));
  c.fillStyle = dg; c.beginPath(); c.moveTo(0, 1080); c.lineTo(0, 780); c.quadraticCurveTo(300, 735, 700, 745); c.quadraticCurveTo(960, 752, 1220, 745); c.quadraticCurveTo(1620, 735, 1920, 780); c.lineTo(1920, 1080); c.closePath(); c.fill();
  c.strokeStyle = mixC('#6a6a76', '#1a1c28', n * .8); c.lineWidth = 5; c.stroke();
  // руль
  c.save(); c.translate(1220, 830); c.strokeStyle = '#0c0c10'; c.lineWidth = 26; ell(0, 0, 150, 108); c.stroke(); c.strokeStyle = '#2a2a32'; c.lineWidth = 8; ell(0, 0, 150, 108); c.stroke();
  c.fillStyle = '#16161c'; ell(0, 0, 46, 33); c.fill(); c.restore();
  // кружка с паром и подвеска-собачка на зеркале
  const cup = (x, y, k) => { c.fillStyle = mixC('#e8e4d8', '#14141c', n * .7); rr(x - 34, y - 66, 68, 66, 10); c.fill(); c.fillStyle = '#8a4a2a'; c.fillRect(x - 30, y - 62, 60, 10); c.strokeStyle = mixC('#e8e4d8', '#14141c', n * .7); c.lineWidth = 8; c.beginPath(); c.arc(x + 38, y - 36, 18, -1.2, 1.2); c.stroke();
    if (k) for (let i = 0; i < 3; i++) { const ph = (t * .5 + i / 3) % 1; c.strokeStyle = `rgba(235,235,235,${.4 * (1 - ph)})`; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 12 + i * 12 + Math.sin(t * 3 + i) * 6, y - 70 - ph * 60); c.quadraticCurveTo(x - 4 + i * 12, y - 100 - ph * 60, x - 14 + i * 12, y - 130 - ph * 60); c.stroke(); } };
  if (o.cups !== false) { cup(520, 790, 1); cup(1500, 790, o.cold ? 0 : 1); }
  c.fillStyle = '#16181d'; rr(900, 118, 120, 40, 10); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 3; c.beginPath(); c.moveTo(980, 158); c.lineTo(980 + Math.sin(t * 2.2) * 8, 230); c.stroke();   // зеркало и ниточка
  c.save(); c.translate(980 + Math.sin(t * 2.2) * 8, 245); c.rotate(Math.sin(t * 2.2) * .12); c.fillStyle = '#b8803a'; ell(0, 8, 26, 16); c.fill(); ell(-22, -10, 14, 16); c.fill(); ell(-34, -16, 6, 12); c.fill(); c.fillStyle = '#16181d'; c.fillRect(-26, -14, 4, 4); c.restore();
  // блик на стекле
  c.fillStyle = `rgba(255,255,255,${.05 + .03 * (1 - n)})`; c.beginPath(); c.moveTo(250, 150); c.lineTo(620, 150); c.lineTo(330, 700); c.lineTo(230, 700); c.fill();
  // рама лобового
  c.fillStyle = mixC('#1c1b20', '#040408', n * .8); c.fillRect(0, 0, W, 150); c.fillRect(0, 0, 230, 780); c.fillRect(1690, 0, 230, 780);
  c.strokeStyle = mixC('#3a3a44', '#0c0c14', n * .8); c.lineWidth = 10; c.beginPath(); c.moveTo(230, 780); c.lineTo(230, 150); c.lineTo(1690, 150); c.lineTo(1690, 780); c.stroke();
  if (warm > 0) { const wg = c.createLinearGradient(0, 0, 900, 0); wg.addColorStop(0, `rgba(255,170,90,${.28 * warm})`); wg.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = wg; c.fillRect(0, 0, W, H); }
}
