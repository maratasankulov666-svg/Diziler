// Локации ep05 «What If the Ocean Drained Away?»: вулканический остров посреди Атлантики, море уходит на 10 м в сутки.
// Всё — функции времени t и параметров (sea — сколько метров ушло, tod — время суток). Рисуется в координатах кадра 1920×1080
// внутри camera() (можно масштабировать). Глубина: дальнее раньше, ближнее позже; люди и лодки на земле — через ground()/stage().
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, poly } from '../../engine2/core.js';
import { glow, puff, stars, fire, beam, contactShadow, motes } from '../../engine2/fx.js';
import { stage, ground } from '../../engine2/depth.js';
import { personDraw } from '../../engine2/people.js';
import { hero } from '../../engine2/hero.js';
import { outlined as T, UI } from '../../engine2/ui.js';
import { gull } from '../ep04_sun/props1.js';
export { gull };
export const W = 1920, H = 1080;
const INK = '#16181d';

// ---------------------------------------------------------------- персонажи (одинаковы во всех частях)
export const CAST = {
  tom:   { skin: '#e2d6c6', top: '#e6b21e', topSh: '#b48a14', shoes: '#2a2420', hair: '#8f8f8a', kind: 'jacket' },            // отец: жёлтая непромокаемая куртка, седой
  ines:  { skin: '#eadfd0', top: '#2f5d4a', topSh: '#22473a', shoes: '#1e1a18', hair: '#2a1a12', kind: 'jacket', pony: 1 },  // Инес: тёмно-зелёная парка, тёмный хвост
  bran:  { skin: '#e4d8cc', top: '#1f2d4a', topSh: '#141e33', shoes: '#0c0c0e', hair: '#c7c2b8', kind: 'jacket' },            // Брэннок: тёмно-синий бушлат, седой
  mom:   { skin: '#ece2d6', top: '#b0466a', topSh: '#86344f', shoes: '#2a2420', hair: '#3a2418', kind: 'jacket', long: 1.4 },  // мать с младенцем
  lia:   { skin: '#eee6dc', top: '#e0602a', topSh: '#b04a1e', shoes: '#2a2420', hair: '#6b4426', kind: 'jacket', pony: 1 },   // девочка Лия
  old:   { skin: '#e0d6cc', top: '#6a5a4a', topSh: '#4e4236', shoes: '#2a2420', hair: '#e8e6e0', kind: 'jacket' },            // старик
  fish1: { skin: '#dccfbf', top: '#2f6fb5', topSh: '#1f5088', shoes: '#2a2420', hair: '#1a1614', kind: 'hoodie' },            // рыбак
  fish2: { skin: '#e6dccc', top: '#c8312b', topSh: '#962420', shoes: '#2a2420', hair: '#6b4426', kind: 'jacket' },            // рыбак
};

// ---------------------------------------------------------------- небо
const SKYC = {
  day:   ['#5f95c8', '#a9cbe2', '#e4ecee'],
  grey:  ['#6f7c88', '#a2adb4', '#cdd3d4'],
  dusk:  ['#232a4e', '#9a5a6a', '#f0a868'],
  dawn:  ['#2a3a62', '#b07a8a', '#f6c48e'],
  night: ['#02040b', '#060d20', '#0e1a34'],
  storm: ['#20262e', '#3a444e', '#5a646c'],
};
export function sky(t, tod = 'day', hz = 430, o = {}) {
  const c = S.c, C = SKYC[tod] || SKYC.day, g = c.createLinearGradient(0, -400, 0, hz + 40);
  g.addColorStop(0, C[0]); g.addColorStop(.62, C[1]); g.addColorStop(1, C[2]);
  c.fillStyle = g; c.fillRect(-900, -900, W + 1800, hz + 940);
  if (tod === 'night') stars(t, -900, -900, W + 1800, hz + 860, { n: 520, a: o.starsA ?? 1, seed: 21 });
  if (tod === 'dusk' || tod === 'dawn') { glow(o.sunX ?? 1400, hz - 10, 520, tod === 'dusk' ? '#ffb070' : '#ffd0a0', .55); }
  if (tod === 'day' || tod === 'grey' || tod === 'dusk') clouds(t, hz, tod, o.cloudA ?? 1);
}
function clouds(t, hz, tod, a = 1) {
  const c = S.c, col = tod === 'dusk' ? '255,190,160' : tod === 'grey' ? '210,214,216' : '255,255,255';
  for (let i = 0; i < 7; i++) {
    const x = ((rnd(i, 3) * 2600 + t * (6 + rnd(i, 4) * 8)) % 2900) - 500, y = 60 + rnd(i, 5) * (hz - 200), s = .6 + rnd(i, 6) * .9;
    c.fillStyle = `rgba(${col},${.5 * a})`;
    for (let k = 0; k < 6; k++) { ell(x + (k - 2.5) * 70 * s, y + Math.sin(k * 1.7 + i) * 10 * s, 90 * s, 34 * s); c.fill(); }
  }
}
// облака НИЖЕ острова (море ушло — остров стал горой): плоская пелена под горизонтом
export function cloudsBelow(t, y, a = 1, tod = 'day') {
  const c = S.c, col = tod === 'night' ? '70,80,100' : tod === 'dusk' ? '240,190,170' : '248,250,252';
  for (let i = 0; i < 16; i++) {
    const x = ((rnd(i, 13) * 3000 + t * 14) % 3300) - 700, yy = y + rnd(i, 14) * 90, s = .5 + rnd(i, 15) * .8;
    c.fillStyle = `rgba(${col},${.55 * a})`;
    for (let k = 0; k < 5; k++) { ell(x + (k - 2) * 80 * s, yy + Math.sin(k * 2.1 + i) * 6, 110 * s, 22 * s); c.fill(); }
  }
}
// молния в долине под ногами
export function lightning(t, x, y0, y1, t0, seed = 1) {
  const lt = t - t0; if (lt < 0 || lt > .35) return;
  const c = S.c, a = lt < .06 ? 1 : Math.max(0, 1 - (lt - .06) / .29) * (Math.sin(lt * 90) > -.2 ? 1 : .3);
  glow(x, (y0 + y1) / 2, 420, '#c8d8ff', .5 * a);
  c.strokeStyle = `rgba(235,240,255,${a})`; c.lineWidth = 4; c.beginPath(); let px = x, py = y0; c.moveTo(px, py);
  for (let i = 1; i <= 9; i++) { px += (rnd(i, seed) - .5) * 70; py = lerp(y0, y1, i / 9); c.lineTo(px, py); } c.stroke();
}

// ---------------------------------------------------------------- дальний вид: море внизу, склон, уровень по sea
// shore — экранная линия берега: чем больше ушло моря, тем дальше и ниже берег (ближе к горизонту), склон длиннее.
export const shoreY = (sea, hz = 430) => hz + lerp(430, 18, Math.pow(clamp(Math.log(1 + sea / 8) / Math.log(1 + 3650 / 8)), .7));
export function vista(t, o = {}) {
  const c = S.c, hz = o.hz ?? 430, sea = o.sea ?? 0, tod = o.tod || 'day', yS = o.shoreY ?? shoreY(sea, hz), yB = o.bottom ?? H + 200;
  sky(t, tod, hz, o);
  const night = tod === 'night', dk = night ? .82 : tod === 'dusk' ? .35 : tod === 'storm' ? .45 : 0;
  // море: от горизонта до берега
  const sg = c.createLinearGradient(0, hz, 0, yS + 4);
  sg.addColorStop(0, mixC('#7fa6c0', '#05080f', dk)); sg.addColorStop(1, mixC('#1f5a7e', '#03060c', dk));
  c.fillStyle = sg; c.fillRect(-900, hz, W + 1800, yS - hz + 4);
  // блики волн
  c.strokeStyle = night ? 'rgba(120,150,200,.12)' : 'rgba(255,255,255,.35)'; c.lineWidth = 1.5;
  for (let i = 0; i < 46; i++) { const yy = hz + 3 + Math.pow(rnd(i, 2), 1.6) * (yS - hz - 4), x = ((rnd(i, 1) * 2900 + t * 18 * (rnd(i, 3) - .5)) % 2900) - 500, w = 10 + (yy - hz) * .6;
    c.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 1.3 + i)); c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
  c.globalAlpha = 1;
  if (o.mist) { const mg = c.createLinearGradient(0, yS - 60, 0, yS + 10); mg.addColorStop(0, 'rgba(240,244,248,0)'); mg.addColorStop(1, `rgba(240,244,248,${o.mist})`); c.fillStyle = mg; c.fillRect(-900, yS - 60, W + 1800, 70); }
  // прибой у берега
  c.strokeStyle = night ? 'rgba(150,170,200,.25)' : 'rgba(255,255,255,.75)'; c.lineWidth = 2;
  c.beginPath(); for (let x = -900; x <= W + 900; x += 30) { const y = yS + Math.sin(x * .02 + t * 1.7) * 1.5; x === -900 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  // склон (бывшее дно): полосы-«ступени» каждого дня, ближе — светлее и суше
  const steps = Math.min(60, Math.max(1, Math.floor(sea / 10)));
  const top = mixC('#b9a68a', '#1c1a22', dk * .85), wetC = mixC('#4b4a44', '#08080c', dk);
  const lg = c.createLinearGradient(0, yS, 0, yB); lg.addColorStop(0, wetC); lg.addColorStop(.25, mixC('#7d7260', '#0c0b10', dk)); lg.addColorStop(1, top);
  c.fillStyle = lg; c.beginPath(); c.moveTo(-900, yB); c.lineTo(-900, yS);
  for (let x = -900; x <= W + 900; x += 40) c.lineTo(x, yS + noise1(x * .004, 7) * 2); c.lineTo(W + 900, yB); c.closePath(); c.fill();
  if (sea > 15) {
    c.strokeStyle = night ? 'rgba(200,200,220,.06)' : 'rgba(255,250,235,.18)'; c.lineWidth = 1.2;
    for (let i = 1; i <= steps; i++) { const k = i / (steps + 1), y = lerp(yS, yB, Math.pow(k, 2.2)); if (y > yB - 4) continue;
      c.beginPath(); for (let x = -900; x <= W + 900; x += 60) { const yy = y + noise1(x * .003 + i, 3) * (4 + (y - yS) * .05); x === -900 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
    // овраги-промоины, стекающие к воде
    c.strokeStyle = night ? 'rgba(0,0,0,.25)' : 'rgba(60,48,36,.28)'; c.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const x0 = rnd(i, 31) * (W + 1400) - 700; c.beginPath(); c.moveTo(x0, yB);
      for (let k = 1; k <= 8; k++) { const y = lerp(yB, yS + 4, k / 8); c.lineTo(x0 + noise1(k * .7 + i, 4) * 40 + (x0 - W / 2) * -.25 * (k / 8), y); } c.stroke(); }
  }
  if (o.cloudsBelow) cloudsBelow(t, lerp(hz, yS, .3) + 6, o.cloudsBelow, tod);
  if (o.lightBelow) lightDot(t, o.lightBelow);
}
// крошечный огонёк далеко внизу. o: {x, y, on (0..1), r}
export function lightDot(t, L) {
  const on = L.on ?? 1; if (on <= 0) return;
  glow(L.x, L.y, (L.r || 26) * (1 + on), '#ffcf7a', .35 * on); glow(L.x, L.y, (L.r || 26) * .3, '#fff6d8', .95 * on);
}
// код отца: три коротких, пауза, два длинных. u — секунды от начала, возвращает 0/1
export function dadCode(u, speed = 1) {
  const seq = [[.18, 1], [.22, 0], [.18, 1], [.22, 0], [.18, 1], [.75, 0], [.6, 1], [.3, 0], [.6, 1], [1.2, 0]];
  let tt = 0, x = (u * speed) % seq.reduce((a, s) => a + s[0], 0); if (u < 0) return 0;
  for (const [d, v] of seq) { if (x < tt + d) return v; tt += d; } return 0;
}
// морзянка: строка -> 0/1 по времени (точка .16 с)
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', Y: '-.--' };
export function morseAt(u, text, dot = .14) {
  if (u < 0) return 0; let tt = 0;
  for (const ch of text.toUpperCase()) { if (ch === ' ') { tt += dot * 7; continue; } const m = MORSE[ch] || '';
    for (const s of m) { const d = s === '.' ? dot : dot * 3; if (u < tt + d) return 1; tt += d; if (u < tt + dot) return 0; tt += dot; } tt += dot * 2; if (u < tt) return 0; }
  return 0;
}

// ---------------------------------------------------------------- предметы
// рыбацкая лодка: x,y — точка киля на грунте, s — масштаб (1 ≈ 8-м лодка шириной ~520 px), tilt — крен (рад), sink — насколько ушла в ил
export function boat(x, y, s, o = {}) {
  const c = S.c, col = o.col || '#2f5f9a', str = o.stripe || '#d8442f', tilt = o.tilt || 0, f = o.facing || 1;
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s * f, s); c.lineJoin = 'round';
  const lw = 4 / Math.max(.3, s) * .6;
  // корпус
  c.beginPath(); c.moveTo(-270, -120); c.lineTo(250, -130); c.quadraticCurveTo(300, -128, 290, -100); c.quadraticCurveTo(250, -10, 150, 0); c.lineTo(-210, 0); c.quadraticCurveTo(-262, -30, -270, -120); c.closePath();
  c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 2; c.stroke();
  c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(-300, -45, 620, 60);
  c.fillStyle = str; c.fillRect(-300, -112, 620, 14); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-300, -130, 620, 8);
  if (o.mud) { c.fillStyle = 'rgba(70,62,52,.85)'; c.fillRect(-300, -26, 620, 40); }
  c.restore();
  // рубка
  c.fillStyle = '#eef0ec'; c.beginPath(); c.rect(40, -230, 140, 102); c.fill(); c.stroke();
  c.fillStyle = '#20303c'; c.fillRect(62, -212, 40, 30); c.fillRect(120, -212, 40, 30);
  c.fillStyle = '#d0d4d0'; c.fillRect(30, -244, 162, 16); c.strokeRect(30, -244, 162, 16);
  // мачта
  c.strokeStyle = INK; c.lineWidth = lw * 2.4; c.beginPath(); c.moveTo(-90, -128); c.lineTo(-90, -380); c.stroke();
  c.lineWidth = lw; c.beginPath(); c.moveTo(-90, -370); c.lineTo(250, -130); c.moveTo(-90, -370); c.lineTo(-268, -124); c.stroke();
  if (o.name) { c.fillStyle = '#fff'; c.font = '30px Anton'; c.textAlign = 'center'; c.fillText(o.name, -150, -62); }
  if (o.lamp != null) { glow(-90, -385, 40 + 120 * o.lamp, '#ffe2a0', .9 * o.lamp); }
  c.restore();
}
// лодка на боку в иле
export function boatSide(x, y, s, o = {}) { boat(x, y, s, { ...o, tilt: (o.facing || 1) * (o.lean ?? .5), mud: 1 }); const c = S.c;
  c.fillStyle = o.mudC || '#5d5446'; ell(x, y + 4 * s, 300 * s, 26 * s); c.fill(); }
// чайка на земле/в полёте — gull(x, y, sc, t, {fly, dir, flap})
export function gulls(t, n, box, seed = 1, sc = .35) {
  for (let i = 0; i < n; i++) { const r = k => rnd(i * 5 + k, seed), x = box[0] + ((r(1) * box[2] + t * (40 + r(2) * 50) * (r(3) < .5 ? -1 : 1)) % box[2] + box[2]) % box[2],
    y = box[1] + r(4) * box[3] + Math.sin(t * (1 + r(5)) + i) * 14; gull(x, y, sc * (.6 + r(6) * .6), t, { fly: 1, dir: r(3) < .5 ? -1 : 1, flap: t * (3 + r(7) * 2) + i }); }
}
// рыба бьётся в луже
export function fishFlop(t, x, y, s, seed = 1) {
  const c = S.c, ph = t * 7 + seed * 3, hop = Math.max(0, Math.sin(ph)) * 14 * s * (rnd(Math.floor(t * 1.2), seed) > .4 ? 1 : .2), bend = Math.sin(ph * 2) * .4;
  c.save(); c.translate(x, y - hop); c.rotate(Math.sin(ph) * .3); c.scale(s, s);
  c.fillStyle = '#c9d4da'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, 0, 34, 12, 0, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(30, 0); c.lineTo(50, -14 + bend * 20); c.lineTo(50, 14 + bend * 20); c.closePath(); c.fillStyle = '#9fb0ba'; c.fill(); c.stroke();
  c.fillStyle = INK; ell(-22, -3, 3, 3); c.fill(); c.restore();
  if (hop > 6 * s) { c.fillStyle = 'rgba(200,220,235,.7)'; for (let k = 0; k < 4; k++) { ell(x + (k - 1.5) * 16 * s, y - 4 * s - k % 2 * 6 * s, 3 * s, 3 * s); c.fill(); } }
}
export function crab(t, x, y, s, seed = 1) {
  const c = S.c, dx = Math.sin(t * .9 + seed) * 40 * s, ph = t * 12 + seed;
  c.save(); c.translate(x + dx, y); c.scale(s, s); c.strokeStyle = '#7a2216'; c.lineWidth = 3;
  for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 10, -6 + k * 5); c.lineTo(sd * (22 + Math.sin(ph + k) * 3), -2 + k * 6); c.lineTo(sd * 26, 6 + k * 4); c.stroke(); }
  c.fillStyle = '#c8442a'; c.strokeStyle = INK; c.lineWidth = 2; ell(0, -6, 16, 10); c.fill(); c.stroke();
  for (const sd of [-1, 1]) { ell(sd * 22, -18, 7, 5); c.fill(); c.stroke(); }
  c.restore();
}
// лужа с бликом
export function puddle(t, x, y, rx, ry, night = 0) {
  const c = S.c; c.fillStyle = night ? '#0e1420' : '#6d8798'; ell(x, y, rx, ry); c.fill();
  c.fillStyle = night ? 'rgba(120,140,180,.2)' : 'rgba(255,255,255,.35)'; ell(x - rx * .3, y - ry * .2, rx * .35, ry * .25); c.fill();
}
// белая черта краской + номер дня (на камне)
export function paintLine(x, y, w, n, k = 1, s = 1, o = {}) {
  if (k <= 0) return; const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = o.col || '#f4f2ea'; c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * clamp(k), Math.sin(w * .02) * 2); c.stroke();
  for (let i = 0; i < 3; i++) { const dx = w * (.2 + .3 * i); if (dx < w * k) { c.lineWidth = 3; c.beginPath(); c.moveTo(dx, 3); c.lineTo(dx + 2, 12 + i * 3); c.stroke(); } }   // подтёки
  if (n != null && k >= 1) { c.fillStyle = o.col || '#f4f2ea'; c.font = `${o.size || 40}px Caveat`; c.textAlign = 'left'; c.fillText(String(n), w + 14, 12); }
  c.restore();
}
// маяк: x,y — основание, s — масштаб (1 ≈ высота 520 px)
export function lighthouse(t, x, y, s, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  const night = o.night;
  c.beginPath(); c.moveTo(-70, 0); c.lineTo(-46, -420); c.lineTo(46, -420); c.lineTo(70, 0); c.closePath();
  c.fillStyle = night ? '#4a5060' : '#eceae2'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
  c.save(); c.clip(); c.fillStyle = night ? '#5a2a2a' : '#c8392e'; c.fillRect(-80, -300, 160, 60); c.fillRect(-80, -150, 160, 60);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(10, -430, 80, 440); c.restore();
  c.fillStyle = '#1c232c'; c.fillRect(-12, -200, 24, 36); c.fillRect(-14, -50, 28, 50);
  // галерея
  c.fillStyle = '#2a2f36'; c.fillRect(-72, -428, 144, 14); c.strokeRect(-72, -428, 144, 14);
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-72, -460); c.lineTo(72, -460); for (let i = -72; i <= 72; i += 18) { c.moveTo(i, -460); c.lineTo(i, -428); } c.stroke();
  // фонарная
  c.fillStyle = o.lamp ? '#fff0b8' : (night ? '#1e2a38' : '#8fb0c4'); c.fillRect(-36, -500, 72, 72); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-36, -500, 72, 72);
  c.beginPath(); c.moveTo(-36, -470); c.lineTo(36, -470); c.moveTo(0, -500); c.lineTo(0, -428); c.stroke();
  c.fillStyle = '#c8392e'; c.beginPath(); c.moveTo(-46, -500); c.lineTo(0, -548); c.lineTo(46, -500); c.closePath(); c.fill(); c.stroke();
  if (o.scarf) { const sw = Math.sin(t * 3) * 8 + fbm1(t, 3) * 10; c.fillStyle = '#c8473c'; c.beginPath(); c.moveTo(50, -458); c.quadraticCurveTo(80, -450 + sw * .3, 96 + sw, -420); c.lineTo(86 + sw, -414); c.quadraticCurveTo(72, -440, 50, -446); c.closePath(); c.fill(); c.lineWidth = 2; c.stroke(); }
  c.restore();
  if (o.lamp) glow(x, y - 464 * s, 160 * s * (1 + o.lamp), '#fff0c0', .6 * o.lamp);
}
// трос (провисающий) от p0 к p1
export function cable(p0, p1, sag = 30, col = '#9aa2a8') {
  const c = S.c; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(...p0); c.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + sag, ...p1); c.stroke();
  c.strokeStyle = col; c.lineWidth = 3; c.stroke();
}
// дождь
export function rain(t, { n = 260, a = .55, seed = 4, slant = .18, speed = 1500, len = 34 } = {}) {
  const c = S.c; c.strokeStyle = `rgba(200,215,230,${a})`; c.lineWidth = 1.6; c.beginPath();
  for (let i = 0; i < n; i++) { const x = rnd(i, seed) * (W + 400) - 200, y = ((rnd(i, seed + 1) * (H + 200) + t * speed * (.8 + rnd(i, seed + 2) * .4)) % (H + 200)) - 100;
    c.moveTo(x, y); c.lineTo(x - len * slant, y + len); }
  c.stroke();
}
// газ (сероводород): жёлто-зелёная дымка в ложбине
export function gas(t, x, y, w, h, a = 1) {
  const c = S.c;
  for (let i = 0; i < 18; i++) { const px = x + (rnd(i, 41) - .5) * w + Math.sin(t * .3 + i) * 40, py = y + (rnd(i, 42) - .5) * h * .6 + Math.cos(t * .25 + i * 2) * 12, r = 120 + rnd(i, 43) * 180;
    const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(190,200,90,${.22 * a})`); g.addColorStop(1, 'rgba(190,200,90,0)'); c.fillStyle = g; c.fillRect(px - r, py - r, r * 2, r * 2); }
}
// палатка
export function tent(x, y, s, col = '#d9802e') {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-110, 0); c.lineTo(0, -120); c.lineTo(110, 0); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(0, -120); c.lineTo(-22, 0); c.lineTo(22, 0); c.closePath(); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); c.stroke();
  c.restore();
}
// камень с белыми чертами отца
export function rockLines(x, y, s, n, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-200, 0); c.lineTo(-180, -260); c.lineTo(-60, -330); c.lineTo(120, -300); c.lineTo(200, -180); c.lineTo(210, 0); c.closePath();
  c.fillStyle = o.col || '#4a4440'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
  c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(60, -340, 200, 360); c.restore();
  const rows = Math.min(n, 9);
  for (let i = 0; i < rows; i++) { c.strokeStyle = '#f2f0e8'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-120, -40 - i * 28); c.lineTo(40 + rnd(i, 3) * 30, -40 - i * 28 + 2); c.stroke(); }
  if (o.stop) { c.fillStyle = '#f2f0e8'; c.font = '64px Caveat'; c.textAlign = 'center'; c.globalAlpha = clamp(o.stop); c.fillText('STOP', -30, -60 - rows * 28); }
  c.restore();
}

// ---------------------------------------------------------------- ГАВАНЬ: вид с причала на чашу гавани и выход в море
// o: sea (м ушло), drain (0..1: ночью вода уходит из гавани), tod, boats (true), puddles, fish, crabs, gullsN, add(st, g) — свои фигуры
export const HZ = 400;
export function harbour(t, o = {}) {
  const c = S.c, sea = o.sea ?? 20, tod = o.tod || 'day', night = tod === 'night', dk = night ? .62 : tod === 'dusk' ? .3 : tod === 'grey' ? .15 : 0;
  vista(t, { ...o, hz: HZ, sea: Math.max(sea, 0), tod, bottom: 640, shoreY: sea <= 0 ? HZ + 300 : undefined });
  const g = ground({ horizon: HZ, y0: 1080, s0: 1 });
  // волноломы гавани (две руки к выходу)
  const wallC = mixC('#8a8478', '#0e0e14', dk), wallTop = mixC('#b4ad9e', '#1a1a22', dk);
  const brk = (pts) => { c.fillStyle = wallC; poly(pts); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); };
  brk([[-200, 560], [760, 520], [770, 540], [-200, 640]]); brk([[1180, 520], [2200, 560], [2200, 650], [1170, 540]]);
  c.fillStyle = wallTop; poly([[-200, 556], [760, 516], [764, 524], [-200, 566]]); c.fill(); poly([[1180, 516], [2200, 556], [2200, 566], [1176, 524]]); c.fill();
  // маячок на конце волнолома
  c.fillStyle = '#c8392e'; c.fillRect(1184, 470, 16, 48); c.fillStyle = '#eee'; c.fillRect(1184, 484, 16, 10);
  // чаша гавани
  const basinTop = 545, floorY = 1080;
  const mg = c.createLinearGradient(0, basinTop, 0, floorY); mg.addColorStop(0, mixC('#5f574a', '#0a0a10', dk)); mg.addColorStop(1, mixC('#7a6e5c', '#0c0b10', dk));
  c.fillStyle = mg; c.fillRect(-200, basinTop, W + 400, floorY - basinTop + 200);
  // влажные блестящие пятна ила (опасные)
  for (let i = 0; i < 10; i++) { const x = rnd(i, 61) * W, y = lerp(600, 1000, rnd(i, 62)), s = g.s(y);
    c.fillStyle = night ? 'rgba(60,70,90,.35)' : 'rgba(140,150,150,.45)'; ell(x, y, 160 * s, 22 * s); c.fill();
    c.fillStyle = night ? 'rgba(160,180,220,.12)' : 'rgba(255,255,255,.28)'; ell(x - 40 * s, y - 4 * s, 60 * s, 6 * s); c.fill(); }
  // вода в гавани (если ещё не ушла)
  const wl = o.drain != null ? lerp(560, 1100, eIO(o.drain)) : (sea <= 0 ? 560 : null);
  if (wl != null && wl < 1080) {
    const wg = c.createLinearGradient(0, wl, 0, 1080); wg.addColorStop(0, night ? '#0c1830' : '#2d6a8a'); wg.addColorStop(1, night ? '#050a16' : '#1d4a66');
    c.fillStyle = wg; c.fillRect(-200, wl, W + 400, 1300 - wl);
    c.strokeStyle = night ? 'rgba(150,180,230,.18)' : 'rgba(255,255,255,.35)'; c.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const y = wl + 6 + Math.pow(rnd(i, 71), 1.4) * (1080 - wl), x = (rnd(i, 72) * W + t * 15) % W, w = 20 + (y - HZ) * .12; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); }
  }
  const st = stage();
  // лодки
  if (o.boats !== false) {
    const B = [[420, 700, '#2f5f9a', '#d8442f', 1, 'MARIA'], [980, 640, '#3c7a4a', '#f2f0e8', -1], [1460, 760, '#e8e6e0', '#2f6fb5', 1], [1720, 650, '#d87a2a', '#1a1a1a', -1], [220, 900, '#9a3a2a', '#f2f0e8', -1]];
    B.forEach(([x, y, col, sr, f, nm], i) => { if (o.noMaria && nm) return; const s = g.s(y) * .62; st.add(g.z(y), () => {
      if (wl != null && wl < y) { const bob = Math.sin(t * 1.3 + i) * 4 * s; boat(x, wl + (y - 560) * .05 + 40 * s + bob, s, { col, stripe: sr, facing: f, tilt: Math.sin(t + i) * .02, lamp: o.lamps ? .6 : null, name: nm && s > .3 ? nm : null }); }
      else boatSide(x, y + 40 * s, s, { col, stripe: sr, facing: f, mudC: mixC('#4d463a', '#08080c', dk), lean: .42 + rnd(i, 5) * .18, name: nm && s > .3 ? nm : null }); }); });
  }
  if (o.puddles !== false && (wl == null || wl > 1000)) for (let i = 0; i < 7; i++) { const x = rnd(i, 81) * W, y = lerp(620, 1040, rnd(i, 82)), s = g.s(y);
    st.add(g.z(y) + .001, () => { puddle(t, x, y, 90 * s, 16 * s, night); if (o.fish) for (let k = 0; k < 2; k++) fishFlop(t, x + (k - .5) * 60 * s, y - 2 * s, s * .55, i * 3 + k); }); }
  if (o.crabs) for (let i = 0; i < 6; i++) { const x = rnd(i, 91) * W, y = lerp(640, 1040, rnd(i, 92)), s = g.s(y); st.add(g.z(y), () => crab(t, x, y, s * .7, i)); }
  if (o.add) o.add(st, g);
  st.flush();
  if (o.gullsN) gulls(t, o.gullsN, [-100, 120, W + 200, 380], 3, .45);
  if (night && !o.noDark) { c.fillStyle = 'rgba(2,4,12,.12)'; c.fillRect(-200, -200, W + 400, H + 400); }
}
// причал (передний план, с которого смотрим): каменная кромка + кнехт. y — верх кромки
export function quayEdge(t, y = 930, o = {}) {
  const c = S.c, dk = o.night ? .8 : 0;
  c.fillStyle = mixC('#9a9282', '#101016', dk); c.fillRect(-300, y, W + 600, H - y + 300);
  c.fillStyle = mixC('#b8b0a0', '#16161e', dk); c.fillRect(-300, y - 10, W + 600, 14);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(i * 150 - 60, y + 4); c.lineTo(i * 150 - 60, H + 100); c.stroke(); }
  // кнехт
  const bx = o.bollardX ?? 1580; c.fillStyle = '#2a2d33'; c.strokeStyle = INK; c.lineWidth = 3; rr(bx - 26, y - 70, 52, 70, 8); c.fill(); c.stroke(); ell(bx, y - 70, 36, 12); c.fill(); c.stroke();
}

// ---------------------------------------------------------------- СТЕНА ГАВАНИ крупно: черты дней
// o: n — сколько черт уже есть, k — прогресс текущей черты (0..1), day0 — номер первой черты на кадре, step — шаг строк, night
export function wall(t, o = {}) {
  const c = S.c, dk = o.night ? .78 : o.dusk ? .3 : 0;
  c.fillStyle = mixC('#8d8576', '#0d0d12', dk); c.fillRect(-300, -300, W + 600, H + 600);
  // кладка
  for (let r = -2; r < 18; r++) for (let k = -2; k < 14; k++) { const x = k * 180 + (r % 2) * 90 + noise1(r * 3 + k, 2) * 10, y = r * 80;
    c.fillStyle = mixC(mixC('#9b9384', '#7c7466', rnd(r * 31 + k, 4)), '#0d0d12', dk); rr(x + 4, y + 4, 172, 72, 10); c.fill();
    c.fillStyle = `rgba(0,0,0,${.12})`; rr(x + 4, y + 60, 172, 16, 6); c.fill(); }
  // мох/соль внизу
  c.fillStyle = o.night ? 'rgba(40,60,50,.3)' : 'rgba(90,120,80,.25)'; c.fillRect(-300, 820, W + 600, 400);
  const n = o.n ?? 1, step = o.step ?? 90, x0 = o.x0 ?? 760, y0 = o.y0 ?? 160, d0 = o.day0 ?? 1;
  for (let i = 0; i < n; i++) { const y = y0 + i * step; if (y > H + 100) break; paintLine(x0, y, 360, d0 + i, 1, 1, { size: 46 }); }
  if (o.k != null) paintLine(x0, y0 + n * step, 360, d0 + n, o.k, 1, { size: 46 });
  if (o.night) { c.fillStyle = 'rgba(2,4,12,.35)'; c.fillRect(-300, -300, W + 600, H + 600); }
}

// ---------------------------------------------------------------- МЕТЕОСТАНЦИЯ: экран мареографа
// o: mode 'turn' (ожидали поворот в 02:10, а линия падает), 'fall' (дни), 'flat' (остановилось), k (0..1 — прорисовка), night
export function gaugeScreen(t, lt, o = {}) {
  const c = S.c; c.fillStyle = '#0b1016'; c.fillRect(-300, -300, W + 600, H + 600);
  // рамка монитора
  c.fillStyle = '#1b2129'; rr(140, 80, 1640, 880, 30); c.fill(); c.fillStyle = '#04121a'; rr(180, 120, 1560, 800, 14); c.fill();
  const x0 = 300, x1 = 1660, y0 = 200, y1 = 820, k = clamp(o.k ?? 1);
  c.strokeStyle = 'rgba(80,200,220,.12)'; c.lineWidth = 2; for (let i = 0; i <= 10; i++) { const x = lerp(x0, x1, i / 10); c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); }
  for (let i = 0; i <= 6; i++) { const y = lerp(y0, y1, i / 6); c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
  c.font = '34px Anton'; c.fillStyle = '#6fd6e8'; c.textAlign = 'left'; c.fillText(o.title || 'TIDE GAUGE · HARBOUR', x0, 170);
  c.textAlign = 'right'; c.fillStyle = '#ff6a4a'; if (Math.sin(lt * 6) > 0 && o.alarm) c.fillText('● ALARM', x1, 170);
  const lab = o.labels || ['22:00', '00:00', '02:00', '04:00', '06:00'];
  c.textAlign = 'center'; c.fillStyle = '#5aa8b8'; c.font = '28px Anton'; lab.forEach((s, i) => c.fillText(s, lerp(x0, x1, i / (lab.length - 1)), y1 + 44));
  const f = o.fn || (u => o.mode === 'turn' ? (u < .55 ? .3 + .35 * Math.sin(u * 2.6) * 0 + u * .5 : .3 + .55 * .5 + (u - .55) * 1.6) : u);
  // ожидаемая кривая (пунктир)
  if (o.expect) { c.setLineDash([14, 12]); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 4; c.beginPath();
    for (let i = 0; i <= 80; i++) { const u = i / 80, y = lerp(y0, y1, o.expect(u)); i ? c.lineTo(lerp(x0, x1, u), y) : c.moveTo(lerp(x0, x1, u), y); } c.stroke(); c.setLineDash([]);
    if (o.expectLabel) { c.fillStyle = 'rgba(255,255,255,.7)'; c.font = '30px Anton'; c.fillText(o.expectLabel, lerp(x0, x1, o.expectAt || .55), y0 + 40); } }
  c.strokeStyle = '#3ef0ff'; c.lineWidth = 7; c.shadowColor = '#3ef0ff'; c.shadowBlur = 16; c.beginPath(); let last = [x0, y0];
  for (let i = 0; i <= 160 * k; i++) { const u = i / 160, y = lerp(y0, y1, clamp(f(u))); last = [lerp(x0, x1, u), y]; i ? c.lineTo(...last) : c.moveTo(...last); }
  c.stroke(); c.shadowBlur = 0; glow(last[0], last[1], 40, '#3ef0ff', .8);
  if (o.value) { T(o.value, x1 - 20, y0 + 90, 70, { align: 'right', fill: o.valueCol || UI.key, sw: .1, shadow: false }); }
}
// барометр: стрелка от 1013 к меньшему. p — давление в гПа
export function barometer(t, x, y, r, p) {
  const c = S.c; c.fillStyle = '#b88a3a'; ell(x, y, r * 1.12, r * 1.12); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#f4efe2'; ell(x, y, r, r); c.fill(); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 3; c.font = `${r * .14}px Anton`; c.fillStyle = INK; c.textAlign = 'center';
  for (let v = 650; v <= 1050; v += 50) { const a = lerp(-2.3, 2.3, (v - 650) / 400) - Math.PI / 2; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); c.lineTo(x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92); c.stroke();
    c.fillText(v, x + Math.cos(a) * r * .66, y + Math.sin(a) * r * .66 + r * .05); }
  c.fillText('hPa', x, y + r * .45);
  const a = lerp(-2.3, 2.3, (p - 650) / 400) - Math.PI / 2 + Math.sin(t * 7) * .004;
  c.strokeStyle = '#c8302a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - Math.cos(a) * r * .15, y - Math.sin(a) * r * .15); c.lineTo(x + Math.cos(a) * r * .82, y + Math.sin(a) * r * .82); c.stroke();
  c.fillStyle = INK; ell(x, y, r * .06, r * .06); c.fill();
}
// интерьер метеостанции (общий план): стол, монитор с линией, барометр, окно на море, доска AIR %
export function station(t, o = {}) {
  const c = S.c, night = o.night;
  c.fillStyle = night ? '#1a2230' : '#cfd6d2'; c.fillRect(-300, -300, W + 600, H + 600);
  // окно
  c.save(); rr(1180, 150, 560, 380, 10); c.clip(); c.translate(1180, 150); c.scale(.29, .35); vista(t, { tod: night ? 'night' : (o.tod || 'day'), sea: o.sea ?? 0, hz: 430 }); c.restore();
  c.strokeStyle = night ? '#0d1218' : '#6a7470'; c.lineWidth = 16; rr(1180, 150, 560, 380, 10); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(1460, 150); c.lineTo(1460, 530); c.stroke();
  // пол и стол
  c.fillStyle = night ? '#121820' : '#9aa49e'; c.fillRect(-300, 780, W + 600, 600);
  c.fillStyle = '#6a4e36'; c.fillRect(160, 640, 1000, 40); c.fillStyle = '#4e3a28'; c.fillRect(190, 680, 30, 260); c.fillRect(1100, 680, 30, 260);
  // монитор
  c.fillStyle = '#1b2129'; rr(300, 330, 560, 330, 12); c.fill(); c.fillStyle = '#04121a'; rr(318, 348, 524, 284, 6); c.fill(); c.fillStyle = '#1b2129'; c.fillRect(550, 660, 60, 20);
  c.strokeStyle = '#3ef0ff'; c.lineWidth = 4; c.beginPath();
  for (let i = 0; i <= 60; i++) { const u = i / 60, y = 380 + (o.flat ? u * 120 * (u < .8 ? 1 : .8 / u) : u * 220) + Math.sin(u * 12) * 4; i ? c.lineTo(330 + u * 500, y) : c.moveTo(330, y); } c.stroke();
  barometer(t, 1000, 300, 90, o.p ?? 1013);
  // доска
  if (o.board != null) { c.fillStyle = '#1e2a24'; rr(60, 120, 300, 200, 8); c.fill(); c.strokeStyle = '#6a4e36'; c.lineWidth = 10; c.stroke();
    c.fillStyle = '#eef2ea'; c.font = '44px Caveat'; c.textAlign = 'center'; c.fillText('AIR', 210, 180); c.font = '72px Caveat'; c.fillText(o.board + '%', 210, 270); }
}

// ---------------------------------------------------------------- МЫС С МАЯКОМ (вид сбоку): маяк на скале, внизу бездна
export function cape(t, o = {}) {
  const c = S.c, tod = o.tod || 'night', night = tod === 'night', dk = night ? .7 : tod === 'dusk' ? .3 : 0;
  vista(t, { tod, sea: o.sea ?? 2100, hz: 520, lightBelow: o.lightBelow, cloudsBelow: o.cloudsBelow, starsA: 1 });
  // скала мыса (слева), обрыв уходит вниз
  c.fillStyle = mixC('#5a5248', '#07070b', dk); c.beginPath(); c.moveTo(-300, 600); c.lineTo(420, 610); c.quadraticCurveTo(560, 640, 600, 760); c.lineTo(700, 1200); c.lineTo(-300, 1200); c.closePath(); c.fill();
  c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  c.fillStyle = mixC('#6f7a4a', '#08090a', dk); c.beginPath(); c.moveTo(-300, 600); c.lineTo(420, 610); c.lineTo(430, 626); c.lineTo(-300, 620); c.closePath(); c.fill();
  lighthouse(t, 230, 612, 1.05, { night, lamp: o.lamp, scarf: o.scarf });
  if (o.add) o.add();
}

// ---------------------------------------------------------------- ГАЛЕРЕЯ МАЯКА: со спины смотрим вниз, в черноту
export function gallery(t, o = {}) {
  const c = S.c, tod = o.tod || 'night', night = tod === 'night';
  vista(t, { tod, sea: o.sea ?? 2100, hz: 300, lightBelow: o.lightBelow, cloudsBelow: o.cloudsBelow, starsA: 1 });
  if (night) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-300, 300, W + 600, H); }
  // пол галереи и перила (передний план)
  c.fillStyle = night ? '#14171c' : '#3a3f46'; c.fillRect(-300, 960, W + 600, 400);
  c.strokeStyle = night ? '#2a2f38' : '#2a2f36'; c.lineWidth = 12; c.beginPath(); c.moveTo(-300, 780); c.lineTo(W + 300, 780); c.stroke();
  c.lineWidth = 7; for (let x = -280; x < W + 300; x += 120) { c.beginPath(); c.moveTo(x, 780); c.lineTo(x, 960); c.stroke(); }
  c.lineWidth = 5; c.beginPath(); c.moveTo(-300, 880); c.lineTo(W + 300, 880); c.stroke();
  if (o.scarf) { const sw = Math.sin(t * 2.6) * 18 + fbm1(t * .8, 3) * 20; c.fillStyle = '#c8473c'; c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.moveTo(1380, 770); c.lineTo(1420, 770); c.quadraticCurveTo(1450 + sw * .5, 860, 1440 + sw, 960); c.lineTo(1400 + sw, 960); c.quadraticCurveTo(1410 + sw * .4, 860, 1380, 790); c.closePath(); c.fill(); c.stroke(); }
  if (o.add) o.add();
}

// ---------------------------------------------------------------- СПУСК
// kind: 'cliff' (обрыв с тросом), 'ridges' (гребни и блестящий ил), 'hollow' (ложбина с газом), 'ship' (сухогруз на склоне), 'shore' (рассвет, море внизу)
export function descent(t, o = {}) {
  const c = S.c, kind = o.kind || 'ridges', tod = o.tod || 'night', night = tod === 'night', dk = night ? .78 : tod === 'dawn' ? .25 : 0;
  if (kind === 'cliff') {
    vista(t, { tod, sea: 2600, hz: 260, lightBelow: o.lightBelow });
    // стена обрыва справа, шрам оползня
    c.fillStyle = mixC('#6a5e50', '#08080c', dk); c.beginPath(); c.moveTo(900, -300); c.lineTo(2300, -300); c.lineTo(2300, 1400); c.lineTo(700, 1400); c.quadraticCurveTo(820, 700, 760, 300); c.closePath(); c.fill();
    c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    c.strokeStyle = night ? 'rgba(0,0,0,.35)' : 'rgba(60,40,30,.3)'; c.lineWidth = 3; for (let i = 0; i < 18; i++) { const y = -100 + i * 85; c.beginPath(); c.moveTo(820 + noise1(i, 3) * 40, y); c.lineTo(2300, y + 30 + noise1(i, 5) * 40); c.stroke(); }
    if (o.add) o.add();
    return;
  }
  const hz = kind === 'shore' ? 360 : 300;
  vista(t, { tod, sea: kind === 'shore' ? 3640 : 3000, hz, mist: kind === 'shore' ? .5 : 0, lightBelow: o.lightBelow, shoreY: kind === 'shore' ? 620 : undefined, bottom: kind === 'shore' ? 1080 : 760 });
  const g = ground({ horizon: hz, y0: 1080, s0: 1 });
  // гребни: светлые полосы камня и песка, между ними блестящий ил
  if (kind === 'ridges' || kind === 'hollow') {
    c.fillStyle = mixC('#5a5246', '#07070b', dk); c.fillRect(-300, 560, W + 600, 900);
    for (let i = 0; i < 5; i++) { const y = 600 + i * 110, s = g.s(y);
      c.fillStyle = night ? 'rgba(70,80,100,.35)' : 'rgba(150,160,160,.5)'; ell(300 + rnd(i, 7) * 1300, y + 40 * s, 280 * s, 26 * s); c.fill();
      c.fillStyle = night ? 'rgba(170,190,230,.14)' : 'rgba(255,255,255,.3)'; ell(250 + rnd(i, 7) * 1300, y + 34 * s, 100 * s, 6 * s); c.fill(); }
    c.fillStyle = mixC('#9a8a70', '#0e0d12', dk); c.beginPath(); c.moveTo(-300, 1200); c.lineTo(-300, 900); c.quadraticCurveTo(500, 700, 960, 610); c.quadraticCurveTo(1300, 560, 1500, 520); c.lineTo(1560, 540); c.quadraticCurveTo(1100, 700, 700, 1200); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    if (kind === 'hollow') gas(t, 1100, 760, 1600, 420, o.gasA ?? 1);
  }
  if (kind === 'ship') {
    c.fillStyle = mixC('#5a5246', '#07070b', dk); c.fillRect(-300, 640, W + 600, 900);
    c.save(); c.translate(980, 760); c.rotate(-.16);
    c.fillStyle = mixC('#7a3a26', '#0c0808', dk); c.beginPath(); c.moveTo(-760, -260); c.lineTo(720, -260); c.lineTo(820, -150); c.lineTo(640, 40); c.lineTo(-700, 40); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
    c.fillStyle = 'rgba(40,20,10,.4)'; for (let i = 0; i < 26; i++) { ell(-700 + rnd(i, 3) * 1400, -220 + rnd(i, 4) * 240, 30 + rnd(i, 5) * 60, 10 + rnd(i, 6) * 18); c.fill(); }
    c.fillStyle = mixC('#d8d2c4', '#101014', dk); c.fillRect(-640, -480, 300, 220); c.strokeRect(-640, -480, 300, 220);
    c.fillStyle = '#10141a'; for (let i = 0; i < 4; i++) c.fillRect(-620 + i * 70, -440, 44, 40);
    c.restore();
    if (o.fireOn) fire(t, 1180, 900, 70, 120, { seed: 3, k: o.fireOn });
  }
  if (kind === 'shore') {
    c.fillStyle = mixC('#8a7a62', '#0e0d12', dk); c.beginPath(); c.moveTo(-300, 1200); c.lineTo(-300, 640); c.quadraticCurveTo(700, 660, 1100, 760); c.quadraticCurveTo(1500, 860, 2300, 1200); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  }
  if (o.add) o.add(g);
}

// ---------------------------------------------------------------- БЕРЕГ ВНИЗУ: море, лагерь у родника, лодка отца
export function beach(t, o = {}) {
  const c = S.c, tod = o.tod || 'day', night = tod === 'night', dk = night ? .78 : tod === 'dusk' ? .3 : tod === 'grey' ? .1 : 0, hz = 420;
  sky(t, tod, hz, o);
  // дальний склон-стена острова слева (гора)
  c.fillStyle = mixC('#7a6c58', '#0c0b10', dk); c.beginPath(); c.moveTo(-300, hz + 40); c.lineTo(-300, -200); c.lineTo(80, -260); c.quadraticCurveTo(500, 120, 760, hz + 30); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,250,235,.14)'; c.lineWidth = 1.5; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(-300, -180 + i * 24); c.quadraticCurveTo(300, -100 + i * 22, 760, hz + 30 - (26 - i) * .5); c.stroke(); }
  if (o.lighthouseDot) { glow(110, -120, 30, '#fff0c0', .8 * o.lighthouseDot); }
  // море справа
  const sg = c.createLinearGradient(0, hz, 0, 1080); sg.addColorStop(0, mixC('#7fa6c0', '#05080f', dk)); sg.addColorStop(1, mixC('#1f5a7e', '#03060c', dk));
  c.fillStyle = sg; c.beginPath(); c.moveTo(600, hz); c.lineTo(W + 300, hz); c.lineTo(W + 300, 1200); c.lineTo(1500, 1200); c.quadraticCurveTo(1100, 700, 600, hz); c.closePath(); c.fill();
  // волны накатывают
  c.strokeStyle = night ? 'rgba(160,180,220,.25)' : 'rgba(255,255,255,.8)'; c.lineWidth = 3;
  for (let i = 0; i < 4; i++) { const u = ((t * .12 + i / 4) % 1); c.globalAlpha = Math.sin(u * Math.PI); c.beginPath();
    for (let k = 0; k <= 30; k++) { const v = k / 30, x = lerp(620, 1500, Math.pow(v, 1.2)) + 220 * u * v, y = lerp(hz, 1200, Math.pow(v, 1.6)) - 20 * u; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  c.globalAlpha = 1;
  // песок/галька
  c.fillStyle = mixC('#b8a888', '#121016', dk); c.beginPath(); c.moveTo(-300, 1200); c.lineTo(-300, hz + 40); c.lineTo(760, hz + 30); c.quadraticCurveTo(1100, 700, 1480, 1200); c.closePath(); c.fill();
  const g = ground({ horizon: hz, y0: 1080, s0: 1 }), st = stage();
  if (o.lines) st.add(g.z(700), () => rockLines(300, 720, g.s(720) * 1.7, o.lines, { stop: o.stop, col: mixC('#4a4440', '#0a0a0e', dk * .7) }));
  if (o.tents) [[420, 560, '#d9802e'], [620, 600, '#3c6a8a'], [180, 640, '#9a3a2a'], [760, 690, '#e8c62a']].forEach(([x, y, col]) => st.add(g.z(y), () => tent(x, y, g.s(y) * 1.6, mixC(col, '#08080c', dk * .6))));
  if (o.spring) st.add(g.z(780) + .01, () => { puddle(t, 980, 780, 120 * g.s(780), 24 * g.s(780), night); const ph = t * 2; c.fillStyle = 'rgba(220,235,245,.6)'; for (let k = 0; k < 5; k++) { ell(980 + Math.sin(ph + k) * 30, 776 - (k % 3) * 3, 6, 3); c.fill(); } });
  if (o.boat) st.add(g.z(o.boat.y || 900), () => boat(o.boat.x || 1300, o.boat.y || 900, g.s(o.boat.y || 900) * .45, { col: '#2f5f9a', stripe: '#d8442f', facing: -1, tilt: .04, name: 'MARIA', lamp: o.boat.lamp }));
  if (o.campfire) st.add(g.z(840), () => fire(t, 640, 840, 60 * g.s(840), 110 * g.s(840), { seed: 2, k: o.campfire }));
  if (o.add) o.add(st, g);
  st.flush();
  if (o.gullsN) gulls(t, o.gullsN, [600, 80, 1400, 300], 5, .4);
  if (o.rain) rain(t, { a: .5 * o.rain });
  if (night) { c.fillStyle = 'rgba(2,4,12,.2)'; c.fillRect(-300, -300, W + 600, H + 600); }
}

// ---------------------------------------------------------------- ВЗЛЁТНАЯ ПОЛОСА: последний самолёт
export function airstrip(t, o = {}) {
  const c = S.c, hz = 430;
  sky(t, o.tod || 'grey', hz);
  c.fillStyle = '#7a8a6a'; c.fillRect(-300, hz, W + 600, 900);
  c.fillStyle = '#5a5e62'; poly([[-300, 760], [W + 300, 640], [W + 300, 760], [-300, 900]]); c.fill();
  c.strokeStyle = '#e8e6e0'; c.lineWidth = 6; c.setLineDash([60, 50]); c.beginPath(); c.moveTo(-300, 830); c.lineTo(W + 300, 700); c.stroke(); c.setLineDash([]);
  // далеко внизу — сухое дно (край плато)
  c.fillStyle = '#b8a688'; c.fillRect(-300, hz, W + 600, 30);
  if (o.add) o.add(ground({ horizon: hz, y0: 1080, s0: 1 }));
}

// ---------------------------------------------------------------- крупный план персонажа (бюст) на фоне bg()
export function bust(t, O, o = {}) {
  const R = o.R || 150, x = o.x ?? W / 2, y = o.y ?? H + 340;
  personDraw(t, x, y, R, O, { mood: o.mood || 'neutral', look: o.look || [0, 0], facing: o.facing || 1, blink: o.blink, i: o.i || 1 });
}
// крупный план героя
export function heroBust(t, o = {}) {
  const R = o.R || 150, x = o.x ?? W / 2, y = o.y ?? H + 520;
  return hero(x, y, R, { view: o.view || 'front', facing: o.facing || 1, mood: o.mood || 'neutral', look: o.look || [0, 0], lamp: o.lamp, beam: o.beam ?? null, light: o.light ?? 1, tint: o.tint, rim: o.rim, armL: o.armL, armR: o.armR, propR: o.propR, propL: o.propL, age: o.age || 0, tilt: o.tilt || 0 });
}
