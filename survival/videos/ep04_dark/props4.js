// Мелкие предметы и самодельные планы для части 4 (абз. 77–103) эпизода 4. Всё детерминировано от t.
import { S, TAU, clamp, lerp, eIO, eOut, rnd, noise1, ell, rr, rgba, mixC, glow, contactShadow, motes, stars, outlined, UI, DC, DOUT, walkPose } from './kit.js';
const W = 1920, H = 1080;
const INK = '#0c0f16';

// радиус головы -> bust: (who, центр основания шеи, R головы)
export function bustR(who, cx, cy, R, o = {}) {
  const hg = who === 'agnes' ? (o.sick ? .86 : .88) : who === 'mila' ? .96 : (o.older ? .9 : .7);
  return DC.bust(who, cx, cy, R / (36 * hg), o);
}
// размытый фон: fn рисует локацию
export function blurBG(px, fn, dim = .3) {
  // фон рисуем в отдельный холст и размываем один раз: filter на основном холсте размывал каждый штрих отдельно (минута на кадр)
  const c = S.c, cv = blurBG.cv || (blurBG.cv = document.createElement('canvas')); cv.width = c.canvas.width; cv.height = c.canvas.height;
  const g = cv.getContext('2d'); g.setTransform(c.getTransform()); S.c = g;
  try { fn(); } finally { S.c = c; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${px}px)`; c.drawImage(cv, 0, 0); c.restore();
  c.fillStyle = `rgba(6,4,10,${dim})`; c.fillRect(0, 0, W, H);
}
export function tears(t, x, y, R, t0 = 0, n = 2) {   // слёзы из глаз бюста/головы (центр головы x,y)
  const c = S.c; for (let s = -1; s <= 1; s += 2) for (let i = 0; i < n; i++) {
    const u = ((t - t0) * .8 + i / n + (s > 0 ? .3 : 0)) % 1, k = clamp((t - t0) * 2); if (k <= 0) continue;
    const px = x + s * R * .36, py = y + R * .18 + u * R * .65;
    c.fillStyle = `rgba(190,225,255,${.85 * (1 - u * .6) * k})`; c.beginPath(); c.ellipse(px, py, R * .045, R * .075, 0, 0, TAU); c.fill(); }
}
// ------------------------------------------------------------ кровать сбоку (голова слева), Агнес лежит
export function bedSide(x, y, k, o = {}) {   // x центр, y пол, k px/см
  const c = S.c, t = S.t, br = Math.sin(t * 1.3) * (o.breath ?? 1);
  contactShadow(x, y + 4, 280 * k, 0, .5);
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = '#3a2618'; c.fillRect(-100, -34, 8, 34); c.fillRect(92, -34, 8, 34);
  c.fillStyle = '#4a3220'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(-108, -92, 14, 92, 3); c.fill(); c.stroke();   // изголовье
  c.beginPath(); c.roundRect(-100, -52, 204, 22, 3); c.fill(); c.stroke();
  c.fillStyle = '#d6d0c0'; c.beginPath(); c.roundRect(-96, -66, 196, 16, 6); c.fill(); c.stroke();        // матрас
  c.fillStyle = '#e4e0d2'; c.beginPath(); c.roundRect(-92, -86, 52, 26, 12); c.fill(); c.stroke();        // подушка
  // голова и плечи (лёжа на спине)
  c.save(); c.translate(-62, -84); c.rotate(-Math.PI / 2); const hg = o.sick == null ? .86 : .86; const s = 11 / (36 * hg);
  c.scale(1, 1); DC.bust('agnes', 0, 0, s, { sick: o.sick ?? 1, bed: true, eyes: o.eyes, mouth: o.mouth, mood: o.mood }); c.restore();
  // одеяло лоскутное
  const pc = ['#4b3d36', '#33414d', '#563b38', '#2f3b30', '#5c4c3b', '#3e3646'];
  c.save(); c.beginPath(); c.moveTo(-50, -66); c.quadraticCurveTo(-30, -92 - br * .6, -4, -86 - br); c.quadraticCurveTo(50, -82, 98, -70); c.lineTo(98, -48); c.lineTo(-50, -48); c.closePath(); c.clip();
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { c.fillStyle = pc[(i * 3 + j * 2) % 6]; c.fillRect(-52 + i * 18, -96 + j * 16, 18, 16); }
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-52 + i * 18, -96); c.lineTo(-52 + i * 18, -40); c.stroke(); }
  c.restore(); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-50, -66); c.quadraticCurveTo(-30, -92 - br * .6, -4, -86 - br); c.quadraticCurveTo(50, -82, 98, -70); c.stroke();
  if (o.hand) { const h = o.hand; c.fillStyle = '#cfd8d6'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.ellipse(h[0], h[1], 9, 4, -.1, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
// ------------------------------------------------------------ две руки: рука героя держит руку Агнес
export function hands(x, y, sc, t, o = {}) {
  const c = S.c, tr = noise1(t * 6, 3) * 2.4 * (o.shake ?? 1);
  c.save(); c.translate(x, y); c.scale(sc, sc);
  // одеяло
  const pc = ['#4b3d36', '#33414d', '#563b38', '#2f3b30', '#5c4c3b', '#3e3646'];
  c.save(); c.beginPath(); c.rect(-900, 40, 1800, 600); c.clip(); for (let i = -6; i < 8; i++) for (let j = 0; j < 4; j++) { c.fillStyle = pc[((i + 7) * 3 + j * 2) % 6]; c.fillRect(i * 140, 40 + j * 130, 140, 130); }
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-900, 40, 1800, 600); c.restore();
  c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'round';
  // рука Агнес справа: зелёный рукав, бледная худая кисть
  c.fillStyle = '#2b4a34'; c.lineWidth = 6; c.beginPath(); c.moveTo(900, -30 + tr); c.lineTo(250, -10 + tr); c.lineTo(240, 70 + tr); c.lineTo(900, 120 + tr); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#d8dcd6'; c.beginPath(); c.ellipse(120, 24 + tr, 150, 46, .06, 0, TAU); c.fill(); c.stroke();
  for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(-20 + i * 4, 4 + i * 20 + tr, 44, 13, .12, 0, TAU); c.fill(); c.stroke(); }
  // рука героя слева: бирюзовый рукав, кисть сверху
  c.fillStyle = '#2f9a9a'; c.beginPath(); c.moveTo(-900, -150); c.lineTo(-200, -120); c.lineTo(-170, -20); c.lineTo(-900, 60); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#d9a98c'; c.beginPath(); c.ellipse(-30, -40, 190, 64, .1, 0, TAU); c.fill(); c.stroke();
  for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(150 + i * 5, -34 + i * 20, 52, 15, .15, 0, TAU); c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(60, -92, 90, 24, .4, 0, TAU); c.fill(); c.stroke();   // большой палец
  c.restore();
}
// ------------------------------------------------------------ стетоскоп на шее
export function stethoscope(x, y, R, o = {}) {   // x,y — основание шеи, R — голова
  const c = S.c; c.save(); c.strokeStyle = '#1a1a1e'; c.lineWidth = Math.max(2, R * .07); c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - R * .55, y - R * .25); c.quadraticCurveTo(x - R * .7, y + R * 1.1, x, y + R * 1.25); c.quadraticCurveTo(x + R * .7, y + R * 1.1, x + R * .55, y - R * .25); c.stroke();
  c.fillStyle = '#9aa0a8'; c.beginPath(); c.arc(x, y + R * 1.3, R * .16, 0, TAU); c.fill(); c.stroke(); c.restore();
}
// ------------------------------------------------------------ санки (боком), dir ±1
export function sled2D(x, y, k, o = {}) {   // k px/м, (x,y) земля под серединой
  const c = S.c, w = 1.5 * k, h = .14 * k, dir = o.dir || 1; c.save(); c.translate(x, y); c.scale(dir, 1); contactShadow(0, 2, w * 1.2, 0, .45);
  c.strokeStyle = '#161a20'; c.lineWidth = Math.max(2, k * .05); c.lineCap = 'round'; c.beginPath(); c.moveTo(-w * .5, -h * .3); c.lineTo(w * .5, -h * .3); c.quadraticCurveTo(w * .62, -h * .3, w * .6, -h * 1.1); c.stroke();
  c.fillStyle = '#7a2a22'; c.beginPath(); c.roundRect(-w * .5, -h * 1.2, w, h * .9, h * .2); c.fill(); c.stroke();
  if (o.load !== 0) { c.fillStyle = '#3a4a32'; c.beginPath(); c.roundRect(-w * .42, -h * 2.4, w * .5, h * 1.25, h * .3); c.fill(); c.stroke();   // мешок/рюкзак
    c.fillStyle = '#c8802a'; c.beginPath(); c.roundRect(w * .1, -h * 2.0, w * .3, h * .8, h * .2); c.fill(); c.stroke();     // ящик
    c.strokeStyle = '#d8d0b8'; c.lineWidth = Math.max(1.5, k * .02); c.beginPath(); c.moveTo(-w * .45, -h * 1.3); c.lineTo(w * .42, -h * 1.3); c.stroke(); }
  c.restore();
}
export function flourSack(x, y, R, o = {}) {   // мешок муки за спиной: центр x,y; R — радиус головы носителя
  const c = S.c; c.save(); c.translate(x, y); c.rotate(o.rot ?? .15); const w = R * 1.2, h = R * 1.7;
  c.fillStyle = '#e8e2d2'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, R * .05); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, R * .22); c.fill(); c.stroke();
  c.fillStyle = '#b3262c'; c.fillRect(-w * .38, -h * .08, w * .76, h * .24); c.fillStyle = '#fff'; c.font = `${h * .17}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FLOUR', 0, h * .04);
  c.strokeStyle = '#6a5a3a'; c.lineWidth = Math.max(2, R * .07); c.beginPath(); c.moveTo(-w * .3, -h * .5); c.lineTo(w * .3, -h * .5); c.stroke(); c.restore();
}
// ------------------------------------------------------------ полярная ночь (воспоминание Агнес): o.man 0..1 путь, o.light 0..1 огонёк
export function polarNight(t, o = {}) {
  const c = S.c, hz = 640, man = o.man ?? 0, lk = o.light ?? 1, fl = .85 + .15 * noise1(t * 9, 2);
  let g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#03060f'); g.addColorStop(.7, '#0c1830'); g.addColorStop(1, '#1d3250'); c.fillStyle = g; c.fillRect(0, 0, W, hz + 4);
  stars(t, 0, 0, W, hz - 60, { n: 220, a: .9, seed: 4 });
  c.save(); c.globalCompositeOperation = 'lighter';   // слабое северное сияние
  for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(90,255,170,${.05 + .02 * k})`; c.lineWidth = 60 + k * 30; c.beginPath(); for (let x = 0; x <= W; x += 40) { const y = 150 + k * 60 + Math.sin(x * .004 + t * .25 + k * 2) * 60 + noise1(x * .01 + t * .1, k) * 30; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  c.restore();
  g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, '#6e8cae'); g.addColorStop(.3, '#2c4466'); g.addColorStop(1, '#0a1220'); c.fillStyle = g; c.fillRect(0, hz, W, H - hz);
  c.strokeStyle = 'rgba(210,235,255,.18)'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const y = hz + Math.pow(rnd(i, 3), 1.8) * (H - hz), x = rnd(i, 4) * W, L = 60 + rnd(i, 5) * 300 * (y - hz) / 300; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y + (rnd(i, 6) - .5) * 14); c.stroke(); }   // трещины льда
  // огонёк на льду
  const lx = 1260, ly = hz + 26;
  if (lk > 0) { glow(lx, ly, 260, '#ffc070', .55 * lk * fl); glow(lx, ly, 70, '#fff0c8', .9 * lk * fl); c.fillStyle = rgba('#fff4d8', lk); ell(lx, ly, 6, 6); c.fill();
    c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createLinearGradient(0, ly, 0, H); gr.addColorStop(0, `rgba(255,190,110,${.35 * lk * fl})`); gr.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(lx - 12, ly); c.lineTo(lx + 12, ly); c.lineTo(lx + 160, H); c.lineTo(lx - 160, H); c.closePath(); c.fill(); c.restore(); }
  // силуэт Эрика: идёт от камеры к огоньку
  const u = eIO(clamp(man)), px = lerp(380, lx - 60, u), py = lerp(960, ly + 30, u), sc = lerp(1, .22, Math.pow(u, .8)), ph = t * 1.6;
  if (u < .995 || o.man == null) { c.save(); c.translate(px, py); c.scale(sc, sc); contactShadow(0, 6, 150, 0, .5);
    const s = Math.sin(ph * TAU), bob = Math.abs(Math.cos(ph * TAU)) * 6;
    c.strokeStyle = '#05070c'; c.fillStyle = '#05070c'; c.lineCap = 'round'; c.lineWidth = 22;
    c.beginPath(); c.moveTo(-14, -190 + bob); c.lineTo(-14 + s * 32, -10); c.moveTo(14, -190 + bob); c.lineTo(14 - s * 32, -10); c.stroke();
    c.beginPath(); c.roundRect(-46, -430 + bob, 92, 250, 38); c.fill();    // парка со спины
    c.lineWidth = 18; c.beginPath(); c.moveTo(-40, -400 + bob); c.lineTo(-58 - s * 18, -250 + bob); c.moveTo(40, -400 + bob); c.lineTo(58 + s * 18, -250 + bob); c.stroke();
    c.beginPath(); c.arc(0, -470 + bob, 34, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -482 + bob, 42, Math.PI, 0); c.fill();   // капюшон
    c.restore(); // контровой свет огня
    c.save(); c.translate(px, py); c.scale(sc, sc); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,190,110,${.35 * lk})`; c.lineWidth = 4; c.beginPath(); c.arc(0, -470 + bob, 36, -.4, .5); c.stroke(); c.restore(); }
}
// ------------------------------------------------------------ подъём на Pike Hill (бок): o.prog 0..1, o.tight — крупно ноги
export function hillClimb(t, o = {}) {
  const c = S.c, prog = o.prog ?? 0, R = 62, phase = t * .62, tight = !!o.tight;
  DOUT.skyDark(t, o.sky || 'brownNoon', { horizon: 760 });
  const gy = x => 880 - (x * .17) - (tight ? 0 : 0);
  // красная полоса и далёкий холм
  c.fillStyle = '#120c0a'; c.beginPath(); c.moveTo(0, 700); for (let x = 0; x <= W; x += 40) c.lineTo(x, 640 - 60 * Math.exp(-Math.pow((x - 1500) / 520, 2)) - 18 * noise1(x * .004, 3)); c.lineTo(W, 760); c.lineTo(0, 760); c.closePath(); c.fill();
  // вышка на вершине
  const tx = 1640, ty = gy(1640) - 30 - 40, ts = 1 + prog * .9; c.save(); c.translate(tx, ty); c.scale(ts, ts); c.strokeStyle = '#06080d'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-34, 0); c.lineTo(-8, -250); c.moveTo(34, 0); c.lineTo(8, -250); for (let i = 0; i < 8; i++) { const y0 = -i * 31, y1 = -(i + 1) * 31, w0 = 34 - i * 3.2, w1 = 34 - (i + 1) * 3.2; c.moveTo(-w0, y0); c.lineTo(w1, y1); c.moveTo(w0, y0); c.lineTo(-w1, y1); c.moveTo(-w1, y1); c.lineTo(w1, y1); } c.stroke();
  const on = DOUT.sosOn(t); glow(0, -256, 150, '#ffd890', .4 * on); c.fillStyle = rgba('#fff0c0', .25 + .75 * on); ell(0, -256, 8, 8); c.fill(); c.restore();
  // снег: склон
  const g = c.createLinearGradient(0, 400, 0, H); g.addColorStop(0, '#5a5e6a'); g.addColorStop(1, '#262a34');
  const off = (t * 150 + prog * 600);
  // дальние сугробы и ёлки скользят влево (мы идём вправо-вверх)
  for (let i = 0; i < 14; i++) { const u = ((rnd(i, 3) * W * 1.5 - off * (.5 + rnd(i, 4) * .4)) % (W * 1.3) + W * 1.3) % (W * 1.3) - 100, y = gy(u) - 2, h = 90 + rnd(i, 5) * 120;
    c.fillStyle = '#05100f'; c.beginPath(); c.moveTo(u - h * .18, y + 4); c.lineTo(u, y - h); c.lineTo(u + h * .18, y + 4); c.closePath(); c.fill(); c.fillStyle = 'rgba(180,200,220,.3)'; c.beginPath(); c.moveTo(u - h * .08, y - h * .55); c.lineTo(u, y - h); c.lineTo(u + h * .04, y - h * .7); c.closePath(); c.fill(); }
  c.fillStyle = g; c.beginPath(); c.moveTo(0, H); c.lineTo(0, gy(0)); for (let x = 0; x <= W; x += 30) c.lineTo(x, gy(x) + 3 * Math.sin(x * .02)); c.lineTo(W, H); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(210,225,245,.35)'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= W; x += 30) { const y = gy(x); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  // след в снегу позади
  c.fillStyle = 'rgba(8,10,16,.35)'; c.beginPath(); c.moveTo(0, gy(0) + R * .2); for (let x = 0; x <= 1100; x += 30) c.lineTo(x, gy(x) - R * .35 + 3 * Math.sin(x * .03)); for (let x = 1100; x >= 0; x -= 30) c.lineTo(x, gy(x) + R * .1); c.closePath(); c.fill();
  // фигуры: Томас, санки, герой (дорогу тянут вправо-вверх)
  const hx = 1020, sx = 700, tx2 = 470, ang = -Math.atan(.17), wp = walkPose(phase, .55);
  const tomas = () => { const y = gy(tx2); DC.tomas(tx2, y, 1.72 * .9 * 1.12, { facing: 1, older: 1, walk: phase * .96 + .3, lean: .12, mood: 'tired' }); };
  const sledD = () => { const y = gy(sx); c.save(); c.translate(sx, y); c.rotate(ang); sled2D(0, 0, 150, { dir: 1 }); c.restore(); };
  const heroD = () => { const y = gy(hx), r = DC.heroD(hx, y - Math.abs(Math.cos(phase * TAU)) * 3, R, { view: 'side', facing: 1, red: true, beamOn: false, legL: wp.legL, legR: wp.legR, armL: [.5, -.4], armR: [-.6, -.7], lean: .1, vel: 80 });
    c.strokeStyle = '#2a2018'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx - 14, y - R * 2.6); c.lineTo(sx + 120, gy(sx + 120) - R * 1.55 + 4); c.stroke(); };
  tomas(); heroD();
  // снег по колено: поверхность выше ступней
  const sk = R * 1.55; c.fillStyle = g; c.beginPath(); c.moveTo(0, H); c.lineTo(0, gy(0) - sk); for (let x = 0; x <= W; x += 24) c.lineTo(x, gy(x) - sk + 7 * Math.sin(x * .021 + off * .01) + 4 * noise1(x * .02, 5)); c.lineTo(W, H); c.closePath();
  const g2 = c.createLinearGradient(0, 300, 0, H); g2.addColorStop(0, '#6c707c'); g2.addColorStop(1, '#2a2e38'); c.fillStyle = g2; c.fill();
  c.strokeStyle = 'rgba(225,235,250,.5)'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= W; x += 24) { const y = gy(x) - sk + 7 * Math.sin(x * .021 + off * .01) + 4 * noise1(x * .02, 5); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  { const y = gy(sx) - sk + 16; c.save(); c.translate(sx, y); c.rotate(ang); sled2D(0, 0, 150, { dir: 1 }); c.restore(); }
  // фонарь героя — красный отблеск на снегу впереди
  const lh = gy(hx) - R * 5.3; glow(hx + R * 1.3, lh + 30, 260, '#ff2a18', .25);
  // снежная пыль от шагов и позёмка
  c.fillStyle = 'rgba(235,242,255,.5)'; for (let i = 0; i < 40; i++) { const u = ((t * (60 + rnd(i, 1) * 80) + rnd(i, 2) * W) % W), y = gy(u) - sk * (.4 + rnd(i, 3) * .9) - ((t * 20 + i * 9) % 30); ell(u, y, 2 + rnd(i, 4) * 3, 2); c.fill(); }
}
// ------------------------------------------------------------ сравнение: Тамбора 1–2 года vs эта зима 7 лет
export function compareBars(t, o = {}) {
  const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0f1a'); g.addColorStop(1, '#171d2e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const k1 = eOut(clamp((t - (o.t1 ?? .5)) / .9)), k2 = eOut(clamp((t - (o.t2 ?? 2.2)) / 1.6)), x0 = 480, full = 1180, y1 = 330, y2 = 560, bh = 120;
  outlined('SKY CLEARS AFTER...', W / 2, 170, 70, { fill: UI.key });
  const bar = (y, k, len, col, label, big, ka) => { c.fillStyle = 'rgba(255,255,255,.07)'; rr(x0, y, full, bh, 28); c.fill(); if (k > 0.01) { c.fillStyle = col; rr(x0, y, Math.max(40, len * k), bh, 28); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; rr(x0 + 14, y + 10, Math.max(20, len * k - 28), 26, 13); c.fill(); }
    outlined(label, x0 + 10, y - 38, 52, { align: 'left', fill: '#dfe6f2', alpha: clamp(ka * 3) }); outlined(big, x0 + Math.max(40, len * k) + 30, y + bh / 2, 86, { align: 'left', fill: col, alpha: clamp(k * 3) }); };
  bar(y1, k1, full * .2, '#7adc8a', 'TAMBORA, 1815', '1–2 YEARS', k1);
  bar(y2, k2, full * .72, '#ff6a4a', 'THIS ONE', '7 YEARS', k2);
  // пепел падает
  c.fillStyle = 'rgba(180,150,130,.5)'; for (let i = 0; i < 60; i++) { const x = (rnd(i, 1) * W + t * 20) % W, y = ((rnd(i, 2) * H + t * (40 + rnd(i, 3) * 50)) % H); ell(x, y, 2 + rnd(i, 4) * 2, 2); c.fill(); }
  const vg = c.createRadialGradient(W / 2, H / 2, H * .4, W / 2, H / 2, H); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
}
// ------------------------------------------------------------ тетрадь Агнес на ступенях в луче
export function notebookSteps(t, o = {}) {
  const c = S.c, k = eOut(clamp(o.k ?? 1)), sun = o.sun ?? 1;
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2c3c'); g.addColorStop(.5, '#a7766a'); g.addColorStop(1, '#2a2430'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  glow(300, 220, 1300, '#ffd890', .55 * sun);
  // ступени: три горизонтальные плиты
  const steps = [[610, 150], [790, 190], [990, 230]];
  steps.forEach(([y, h], i) => { const gg = c.createLinearGradient(0, y, 0, y + h); gg.addColorStop(0, i === 0 ? '#ffe9b0' : '#d8c8a8'); gg.addColorStop(1, '#6a5a50'); c.fillStyle = gg; c.fillRect(0, y, W, h); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, y + h - 18, W, 18); c.fillStyle = `rgba(255,236,170,${.5 * sun})`; c.fillRect(0, y, W, 6); });
  // луч света наискосок
  c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createLinearGradient(0, 0, W, H); lg.addColorStop(0, `rgba(255,220,140,${.4 * sun})`); lg.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(0, 60); c.lineTo(520, 0); c.lineTo(W, 900); c.lineTo(W, H); c.lineTo(900, H); c.lineTo(0, 300); c.closePath(); c.fill(); c.restore();
  // тетрадь
  const bx = 960, by = 720 + (1 - k) * -40, bw = 560, bhh = 380; contactShadow(bx, by + 40, bw * 1.1, 0, .6);
  c.save(); c.translate(bx, by); c.rotate(-.05);
  c.fillStyle = '#3a2218'; c.strokeStyle = INK; c.lineWidth = 5; rr(-bw / 2, -bhh, bw, bhh, 14); c.fill(); c.stroke();
  c.fillStyle = '#4e2e20'; rr(-bw / 2 + 24, -bhh + 22, bw - 48, bhh - 44, 8); c.fill();
  c.fillStyle = '#c8a45a'; c.fillRect(bw / 2 - 90, -bhh, 22, bhh);  // ремешок
  c.fillStyle = '#efe0c0'; rr(-bw / 2 + 90, -bhh + 80, 280, 110, 6); c.fill(); c.fillStyle = '#2a3550'; c.font = '88px Caveat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Agnes', -bw / 2 + 230, -bhh + 138);
  c.save(); c.globalCompositeOperation = 'lighter'; const sg = c.createLinearGradient(-bw / 2, -bhh, bw / 2, 0); sg.addColorStop(0, `rgba(255,226,150,${.5 * sun})`); sg.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = sg; rr(-bw / 2, -bhh, bw, bhh, 14); c.fill(); c.restore();
  c.restore();
  // искры пыли в луче
  motes(t, 200, 100, 1500, 800, { n: 60, a: .7 * sun, seed: 5, size: 2.2 });
  // рука героя (рукав бирюзовый) убирается вправо за кадр после того как положила
  const hk = eIO(clamp((o.hand ?? 1))), hxx = lerp(bx - 180, -300, hk); if (hk < .99) { c.save(); c.translate(hxx, by - 190 + hk * -60); c.rotate(.1); c.fillStyle = '#2f9a9a'; c.strokeStyle = INK; c.lineWidth = 5; rr(-560, -60, 560, 120, 50); c.fill(); c.stroke(); c.fillStyle = '#d9a98c'; ell(20, 0, 80, 56); c.fill(); c.stroke(); c.restore(); }
}
export const lerpC = (a, b, k) => mixC(a, b, k);
