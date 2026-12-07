// Локации части 3 ep04: крыша и слип станции ночью, замёрзшее море (трещины, гряды, отвесный снег, звёзды, «дыра» на месте Солнца),
// палатка изнутри, майна с чёрной парящей водой (разрез), Фареры, метеостанция с генератором. Кадр = f(t); камера flat() снаружи.
import { S, TAU, clamp, lerp, inv, eIO, eOut, eIn, rnd, noise1, fbm1, spring, wobble, ell, rr, rgba, mixC,
  glow, puff, contactShadow, beam, sparks, motes, stars, stage, ground, W, H } from './kit.js';
import { vg, black, steam, snowfall, lin, tint } from './props3.js';

const INK = '#12151b';
export const HZ = 520;
export const gI = ground({ horizon: HZ, y0: 900, s0: 1 });          // ледовая равнина: на y=900 масштаб 1 (R0 = 42 px)
const X0 = -500, X1 = 2420;

// ---------------------------------------------------------------- небо: чёрное, звёзды, «дыра» без звёзд на месте Солнца
export function skyN(t, o = {}) {
  const c = S.c, hz = o.hz ?? HZ; vg([[0, '#000103'], [1, '#050a14']], null, -500, hz + 2);
  stars(t, X0, -300, X1 - X0, hz + 280, { n: 520, a: o.starA ?? .9, seed: 11 });
  if (o.hole) { const h = o.hole; c.save(); c.fillStyle = '#000'; c.beginPath(); c.arc(h.x, h.y, h.r * 1.04, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(150,185,240,.22)'; c.lineWidth = Math.max(2, h.r * .035); c.beginPath(); c.arc(h.x, h.y, h.r * 1.08, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(150,185,240,.07)'; c.lineWidth = h.r * .14; c.beginPath(); c.arc(h.x, h.y, h.r * 1.2, 0, TAU); c.stroke(); c.restore(); }
  const gh = c.createLinearGradient(0, hz - 110, 0, hz); gh.addColorStop(0, 'rgba(110,140,190,0)'); gh.addColorStop(1, `rgba(150,175,215,${o.haze ?? .26})`); c.fillStyle = gh; c.fillRect(X0, hz - 110, X1 - X0, 112);
}
// блоки торосов (одна полоса): y — линия основания, hMax — высота, k — масштаб по x, sc — скролл
export function ridgeBand(t, y, hMax, k, sc, seed, o = {}) {
  const c = S.c, w0 = 46 * k, per = 4800; c.save(); c.lineJoin = 'round';
  for (let x = X0 - 100; x < X1 + 100; x += w0 * .78) {
    const wx = ((x + sc) % per + per) % per, hh = hMax * (.25 + .75 * Math.pow(.5 + .5 * fbm1(wx * .004 / k, seed), 1.4)) * (.7 + .3 * rnd(Math.floor(wx / (w0 * .78)), seed)), w = w0 * (.8 + .6 * rnd(Math.floor(wx / (w0 * .78)), seed + 2)), l = rnd(Math.floor(wx / (w0 * .78)), seed + 3) * .5;
    c.fillStyle = o.lit || '#d4e2f2'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * (.15 + l * .2), y - hh); c.lineTo(x + w * .5, y - hh * (.7 + .25 * l)); c.lineTo(x + w * .45, y); c.closePath(); c.fill();
    c.fillStyle = o.shade || '#6a82a2'; c.beginPath(); c.moveTo(x + w * .45, y); c.lineTo(x + w * .5, y - hh * (.7 + .25 * l)); c.lineTo(x + w * .85, y - hh * .5); c.lineTo(x + w, y); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(20,32,52,.55)'; c.lineWidth = Math.max(1, 2 * k); c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * (.15 + l * .2), y - hh); c.lineTo(x + w * .5, y - hh * (.7 + .25 * l)); c.lineTo(x + w * .85, y - hh * .5); c.lineTo(x + w, y); c.stroke();
    c.fillStyle = 'rgba(250,253,255,.85)'; c.beginPath(); c.moveTo(x + w * (.15 + l * .2) - w * .08, y - hh + hh * .1); c.lineTo(x + w * (.15 + l * .2), y - hh); c.lineTo(x + w * .5, y - hh * (.7 + .25 * l)); c.lineTo(x + w * .45, y - hh * .62); c.closePath(); c.fill();
  }
  c.restore();
}
// замёрзшее море: небо + плоский белый лёд + дрейф снега + трещины; o: scroll, hole, ridge (0..1 — дальние гряды), wall (стена торосов на переднем плане), cracks, crack:{y,x0,x1,k}
export function iceSea(t, o = {}) {
  const c = S.c, hz = o.hz ?? HZ, sc = o.scroll || 0, sN = gI.s(800); skyN(t, { hz, hole: o.hole, starA: o.starA, haze: o.haze });
  const ig = c.createLinearGradient(0, hz, 0, 1300); ig.addColorStop(0, o.far || '#b6c7da'); ig.addColorStop(.12, '#8196b0'); ig.addColorStop(.5, o.mid || '#617893'); ig.addColorStop(1, o.near || '#43566f'); c.fillStyle = ig; c.fillRect(X0, hz, X1 - X0, 1300 - hz);
  if (o.ridge) for (let i = 0; i < 3; i++) ridgeBand(t, hz + 6 + i * 9, 26 + i * 14, .5 + i * .3, sc * (.1 + i * .08), 3 + i, { lit: '#c6d6e8', shade: '#7488a6' });
  const nF = 70; for (let i = 0; i < nF; i++) {            // дрейфы: светлые вытянутые пятна
    const u = Math.pow(rnd(i, 1), 1.5), y = hz + 10 + (1250 - hz) * u, s = gI.s(y), r = s / sN, per = 4400, x = (((rnd(i, 2) * per - sc * r) % per) + per) % per + X0 - 400, w = (50 + rnd(i, 3) * 190) * s * 1.1;
    c.fillStyle = 'rgba(222,235,248,.2)'; ell(x, y, w, w * .07 + 1.5); c.fill(); c.fillStyle = 'rgba(20,34,56,.16)'; ell(x + w * .15, y + w * .06 + 1, w * .9, w * .05 + 1); c.fill(); }
  const nC = Math.round(16 * (o.cracks ?? 1)); for (let i = 0; i < nC; i++) {          // трещины
    const u = Math.pow(rnd(i, 21), 1.2), y = hz + 40 + (1100 - hz) * u, s = gI.s(y), r = s / sN, per = 4400, x = (((rnd(i, 22) * per - sc * r) % per) + per) % per + X0 - 400, L = (120 + rnd(i, 23) * 320) * s;
    c.strokeStyle = 'rgba(12,22,40,.75)'; c.lineWidth = Math.max(1, 2.6 * s); c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); let px = x, py = y; for (let j = 1; j <= 9; j++) { px = x + L * j / 9; py = y + noise1(j * 1.3 + i * 7, i) * 14 * s; c.lineTo(px, py); } c.stroke();
    c.strokeStyle = 'rgba(235,245,255,.35)'; c.lineWidth = Math.max(.8, 1.2 * s); c.beginPath(); c.moveTo(x, y + 2 * s); for (let j = 1; j <= 9; j++) c.lineTo(x + L * j / 9, y + noise1(j * 1.3 + i * 7, i) * 14 * s + 2.5 * s); c.stroke(); }
  for (const k of (o.crack ? [].concat(o.crack) : [])) { const y = k.y, s = gI.s(y), n = 30, kk = clamp(k.k); c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    const pts = []; for (let j = 0; j <= n * kk; j++) pts.push([lerp(k.x0, k.x1, j / n), y + noise1(j * .9, 9) * 26 * s + Math.sin(j * .4) * 6]);
    for (const [w, col] of [[16 * s + 4, 'rgba(180,215,255,.25)'], [7 * s + 2, '#02050b'], [2.2, 'rgba(240,248,255,.6)']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
    if (kk > .05) glow(pts[pts.length - 1][0], pts[pts.length - 1][1], 90 * s + 30, '#bfe0ff', .35); c.restore(); }
  if (o.wall) { const w = o.wall; for (let i = 0; i < w.bands; i++) { const y = w.y - (w.bands - 1 - i) * 0 + i * w.step, f = (y - hz) / 300; ridgeBand(t, y, w.h * (.45 + .2 * i) * w.sc, .6 + i * .45, sc * (.35 + i * .3), 5 + i * 2); } }
}
// сугробы-заструги и снег под ногами на переднем плане (после людей): мелкая позёмка не нужна — ветра нет
export function frontSnow(t, o = {}) { const c = S.c; c.fillStyle = 'rgba(235,244,255,.1)'; for (let i = 0; i < 8; i++) { const x = (rnd(i, 5) * 2500 - 300 - (o.scroll || 0) * 1.6 % 2600 + 2600) % 2600 - 300; ell(x, 1010 + rnd(i, 6) * 60, 160 + rnd(i, 7) * 150, 12); c.fill(); } }

// ---------------------------------------------------------------- станция вдали (вид со льда): чёрный берег и оранжевое зарево
export function stationFar(t, o = {}) {
  const c = S.c, hz = o.hz ?? HZ, x = o.x ?? 1560, s = o.s ?? 1, gk = o.glow ?? 1;
  c.save(); c.fillStyle = '#05070b'; c.beginPath(); c.moveTo(x - 1100 * s, hz + 6); for (let i = -1100; i <= 1100; i += 60) c.lineTo(x + i * s, hz - (10 + 16 * (.5 + .5 * fbm1(i * .01, 4))) * s * (1 - Math.abs(i) / 1500)); c.lineTo(x + 1100 * s, hz + 6); c.closePath(); c.fill();
  // здания: машзал, купол реактора, градирня, трубы, огни
  c.fillStyle = '#080b10'; c.fillRect(x - 330 * s, hz - 46 * s, 260 * s, 50 * s); c.beginPath(); c.arc(x + 60 * s, hz - 6 * s, 74 * s, Math.PI, 0); c.fill(); c.fillRect(x - 14 * s, hz - 6 * s, 148 * s, 12 * s);
  c.beginPath(); c.moveTo(x + 220 * s, hz); c.quadraticCurveTo(x + 250 * s, hz - 40 * s, x + 238 * s, hz - 100 * s); c.lineTo(x + 300 * s, hz - 100 * s); c.quadraticCurveTo(x + 288 * s, hz - 40 * s, x + 320 * s, hz); c.fill();
  c.fillRect(x - 380 * s, hz - 80 * s, 10 * s, 80 * s); c.fillRect(x - 360 * s, hz - 62 * s, 8 * s, 62 * s);
  c.restore();
  if (gk > .01) { const fl = .9 + .1 * Math.sin(t * 9) + noise1(t * 3, 2) * .05; glow(x, hz - 6 * s, 560 * s, '#ff7a1a', .5 * gk * fl); glow(x - 100 * s, hz - 10 * s, 260 * s, '#ffb050', .55 * gk); glow(x + 120 * s, hz - 22 * s, 150 * s, '#ffd890', .5 * gk);
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const wx = x - 320 * s + i * 14 * s, on = rnd(i, 3) > .25; if (on) { c.fillStyle = `rgba(255,190,90,${.8 * gk})`; c.fillRect(wx, hz - 30 * s, 5 * s, 4 * s); if (i % 2) c.fillRect(wx, hz - 20 * s, 5 * s, 4 * s); } } c.fillStyle = `rgba(255,220,160,${.9 * gk})`; c.fillRect(x + 20 * s, hz - 120 * s, 4 * s, 4 * s); c.restore();
    steam(t, x + 255 * s, x + 285 * s, hz - 100 * s, 200 * s, { n: 10, a: .22 * gk, seed: 7, size: 36 * s, col: '255,200,150', drift: 12 }); }
}

// ---------------------------------------------------------------- слип станции ночью (вид сбоку): люди на рампе, внизу лёд. Идём влево и вниз.
export const SLIP = { xTop: 1520, yTop: 690, xBot: 960, yBot: 826 };
export const slipY = x => x >= SLIP.xTop ? SLIP.yTop : x <= SLIP.xBot ? SLIP.yBot : lerp(SLIP.yBot, SLIP.yTop, (x - SLIP.xBot) / (SLIP.xTop - SLIP.xBot));
export function slipway(t, o = {}) {
  const c = S.c, hz = 470; iceSea(t, { hz, hole: o.hole, scroll: 0, cracks: .5 });
  // причал/стена станции справа с воротами и прожектором
  c.fillStyle = '#10151d'; c.fillRect(1440, 250, 700, 460); c.fillStyle = '#171e29'; for (let i = 0; i < 8; i++) c.fillRect(1440, 270 + i * 54, 700, 3);
  c.fillStyle = '#05080c'; c.fillRect(1560, 450, 300, 250); glow(1710, 600, 520, '#ff8a2a', .5 * (o.door ?? 1)); c.fillStyle = `rgba(255,170,70,${.55 * (o.door ?? 1)})`; c.fillRect(1572, 462, 276, 238);   // ворота: тёплый свет изнутри
  for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(255,200,120,${.8 * (o.door ?? 1)})`; c.fillRect(1480 + i * 170, 330, 70, 40); }
  c.fillStyle = '#0b0f15'; c.fillRect(1428, 700, 700, 20);
  // фонарный столб с прожектором
  c.fillStyle = '#1a2029'; c.fillRect(1330, 380, 12, 330); c.fillRect(1290, 372, 90, 16); glow(1300, 380, 420, '#fff2cf', .55); glow(1300, 380, 90, '#ffffff', .8); beam(t, 1330, 384, Math.PI * .72, 640, .5, { a: .22, motesN: 8, color: '255,244,215' });
  // рампа
  const { xTop, yTop, xBot, yBot } = SLIP; c.fillStyle = '#323b47'; c.beginPath(); c.moveTo(xBot, yBot); c.lineTo(xTop, yTop); c.lineTo(2100, yTop); c.lineTo(2100, 1200); c.lineTo(xBot - 120, 1200); c.lineTo(xBot - 120, yBot + 14); c.closePath(); c.fill();
  c.fillStyle = '#4a5666'; c.beginPath(); c.moveTo(xBot - 4, yBot); c.lineTo(xTop, yTop); c.lineTo(2100, yTop); c.lineTo(2100, yTop + 14); c.lineTo(xTop, yTop + 14); c.lineTo(xBot - 4, yBot + 14); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { const x = xBot + 20 + i * 46; c.beginPath(); c.moveTo(x, slipY(x) + 14); c.lineTo(x - 40, slipY(x) + 150); c.stroke(); }
  c.fillStyle = 'rgba(235,244,255,.55)'; c.beginPath(); c.moveTo(xBot - 4, yBot); c.lineTo(xTop, yTop); c.lineTo(xTop, yTop - 5); c.lineTo(xBot + 6, yBot - 7); c.closePath(); c.fill();   // снег по краю
  // перила на рампе (за людьми, дальше)
  c.strokeStyle = '#1c232d'; c.lineWidth = 6; c.beginPath(); c.moveTo(xBot + 60, yBot - 150); c.lineTo(xTop, yTop - 150); c.stroke(); for (let i = 0; i < 6; i++) { const x = xBot + 80 + i * 90; lin(x, slipY(x) - 2, x, slipY(x) - 152, '#1c232d', 6); }
  // ограждение льда с красным фонарём
  glow(xBot - 90, yBot - 90, 120, '#ff3a30', .35 + .2 * Math.sin(t * 4)); c.fillStyle = '#c63a2a'; ell(xBot - 90, yBot - 90, 8, 8); c.fill(); lin(xBot - 90, yBot, xBot - 90, yBot - 88, '#1c232d', 6);
}

// ---------------------------------------------------------------- крыша станции (вид со спины героя): белое море до горизонта
export function roofView(t, o = {}) {
  const c = S.c, hz = 470; iceSea(t, { hz, hole: o.hole, scroll: 0, cracks: .4, far: '#c8d6e6', haze: .34 });
  // дальние мачты/купол слева-справа не нужны: только море и ровный горизонт
  const gl = c.createRadialGradient(560, 700, 0, 560, 700, 900); gl.addColorStop(0, 'rgba(255,240,205,.34)'); gl.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = gl; c.fillRect(X0, hz, X1 - X0, 700);
  // парапет и перила
  c.fillStyle = '#1b222c'; c.fillRect(X0, 770, X1 - X0, 80); c.fillStyle = '#2a3340'; c.fillRect(X0, 764, X1 - X0, 12); c.fillStyle = 'rgba(235,244,255,.7)'; c.fillRect(X0, 758, X1 - X0, 8);
  c.fillStyle = '#10151c'; for (let x = -100; x < 2100; x += 160) c.fillRect(x, 650, 10, 124); c.fillRect(X0, 646, X1 - X0, 9); c.fillRect(X0, 700, X1 - X0, 6);
  c.fillStyle = '#12171f'; c.fillRect(X0, 850, X1 - X0, 400); c.fillStyle = '#1c232d'; for (let i = 0; i < 9; i++) c.fillRect(X0, 870 + i * 28, X1 - X0, 2);
  // прожектор на мачте слева и вентиляция с паром справа
  c.fillStyle = '#0c1016'; c.fillRect(190, 120, 14, 740); c.fillRect(150, 110, 100, 26); glow(170, 125, 520, '#fff2cf', .6); glow(200, 125, 120, '#ffffff', .85); beam(t, 200, 128, Math.PI * .28, 760, .42, { a: .2, motesN: 8, color: '255,244,215' });
  c.fillStyle = '#222a35'; c.fillRect(1500, 740, 150, 120); c.fillStyle = '#10151c'; c.fillRect(1490, 730, 170, 20); steam(t, 1520, 1630, 735, 380, { n: 16, a: .26, seed: 4, size: 62, col: '235,242,250', drift: -14 });
  c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(X0, 850, X1 - X0, 10);
}

// ---------------------------------------------------------------- фасад станции (300 человек в окнах)
export function facade(t, o = {}) {
  const c = S.c; vg([[0, '#000104'], [1, '#080d16']], null, -300, 1300); stars(t, X0, -200, X1 - X0, 560, { n: 300, a: .8, seed: 5 });
  c.fillStyle = '#0a0e15'; c.beginPath(); c.arc(1380, 330, 380, Math.PI, 0); c.fill(); glow(1380, 330, 760, '#ff7a1a', .13);
  c.fillStyle = '#151b25'; c.fillRect(-100, 260, 1500, 900); c.fillStyle = '#10151d'; c.fillRect(-100, 240, 1500, 30);
  const cols = 18, rows = 7; for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const x = 40 + q * 78, y = 310 + r * 100, on = rnd(r * 31 + q, 9) > .18, fl = on ? .75 + .25 * Math.sin(t * (1 + rnd(q, r) * 2) + q) : .0; c.fillStyle = on ? `rgba(255,${180 + Math.round(rnd(q, r + 3) * 40)},90,${.85 * fl + .1})` : '#080b10'; c.fillRect(x, y, 56, 70);
    if (on && rnd(r * 7 + q, 4) > .45) { c.fillStyle = 'rgba(30,18,10,.85)'; c.beginPath(); c.arc(x + 28, y + 26, 11, 0, TAU); c.fill(); c.fillRect(x + 14, y + 36, 28, 34); } }
  glow(600, 640, 1000, '#ff8a2a', .13); c.fillStyle = '#05080c'; c.fillRect(-100, 1010, 1600, 200); steam(t, 1450, 1650, 340, 420, { n: 14, a: .18, seed: 8, size: 70, col: '255,200,150', drift: 16 });
}
// окно диспетчерской: Холт у рубильника
export function holtRoom(t, lt, o = {}) {
  const c = S.c; vg('#1a1410', '#0b0806'); c.fillStyle = '#231a14'; c.fillRect(-100, 760, W + 200, 400);
  c.fillStyle = '#0a0e14'; rr(1180, 160, 560, 440, 20); c.fill(); c.strokeStyle = '#3a2c20'; c.lineWidth = 14; c.stroke(); snowfall(t, { n: 60, a: .8, x0: 1180, x1: 1740, y0: 160, y1: 600, speed: 60 }); c.fillStyle = '#3a2c20'; c.fillRect(1455, 160, 12, 440);
  glow(500, 300, 520, '#ffb060', .4); c.fillStyle = '#ffd890'; ell(500, 160, 90, 16); c.fill(); lin(500, 0, 500, 150, '#1a1410', 5);
  // щит с рубильником на стене
  c.fillStyle = '#3a4350'; rr(240, 220, 380, 520, 12); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.fillStyle = '#1b2029'; rr(280, 270, 300, 420, 8); c.fill();
  c.fillStyle = '#c63a2a'; rr(310, 300, 240, 56, 8); c.fill(); outlinedLabel('MAIN', 430, 330, 40);
  const ang = lerp(-.1, .9, eIO(clamp((lt - (o.pull ?? 1.6)) / .5)) * (o.on ? 0 : 1)); c.save(); c.translate(430, 640); c.rotate(ang * 0 - (o.on ? 0 : 0)); c.restore();
  c.fillStyle = '#9aa4ae'; c.fillRect(398, 640, 64, 14); const lever = lerp(-.05, -.95, o.hand ?? 0); c.save(); c.translate(430, 650); c.rotate(lever); c.strokeStyle = INK; c.lineWidth = 6; c.fillStyle = '#c8d0d8'; rr(-12, -280, 24, 280, 8); c.fill(); c.stroke(); c.fillStyle = '#c63a2a'; c.beginPath(); c.arc(0, -290, 26, 0, TAU); c.fill(); c.stroke(); c.restore();
  c.fillStyle = '#0a0e14'; c.beginPath(); c.arc(430, 650, 24, 0, TAU); c.fill();
}
function outlinedLabel(s, x, y, size) { const c = S.c; c.save(); c.font = `${size}px Anton`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); c.restore(); }

// ---------------------------------------------------------------- щит рубильников (расщепление питания по проводам)
// o.n — сколько проводов переброшено слева направо (0..8), o.sparkAt
export function switchboard(t, o = {}) {
  const c = S.c, n = o.n ?? 0; vg('#10141b', '#070a0f'); c.fillStyle = '#1a212b'; rr(120, 90, 1680, 880, 22); c.fill(); c.strokeStyle = '#3a4656'; c.lineWidth = 8; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 12; i++) c.fillRect(150, 130 + i * 70, 1620, 3);
  const L = (x, y, w, h, lab, col, lv) => { c.fillStyle = '#0b0f15'; rr(x, y, w, h, 14); c.fill(); c.strokeStyle = col; c.lineWidth = 6; c.stroke(); c.fillStyle = col; c.font = '44px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, x + w / 2, y + 44); c.fillStyle = '#05080c'; c.fillRect(x + 40, y + 100, w - 80, 36); c.fillStyle = col; c.fillRect(x + 40, y + 100, (w - 80) * lv, 36); c.fillStyle = col; c.font = '40px Anton'; c.fillText(Math.round(lv * 100) + '%', x + w / 2, y + 172); };
  // входной кабель сверху и две ветки
  lin(960, 90, 960, 360, '#c63a2a', 30); lin(960, 90, 960, 360, 'rgba(255,255,255,.18)', 8); glow(960, 240, 160, '#ff5a3a', .25 + .1 * Math.sin(t * 6));
  c.fillStyle = '#2a3340'; rr(780, 330, 360, 120, 14); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.font = '40px Anton'; c.fillStyle = '#ffd23f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MAIN BUS', 960, 390);
  let cur = { x: 560, y: 650 };
  const wc = ['#e03a2a', '#e8a91f', '#3a8aff', '#3cc06a', '#f0f0f0', '#a04ad0', '#ff7a2a', '#40d0d0'];
  for (let i = 0; i < 8; i++) {                  // 8 проводов: слева (СТАРО) -> справа (НОВО). Провод i перекинут, если i < n (с анимацией)
    const k = clamp(n - i), x0 = 800 + i * 48, tL = [330, 270 + i * 0, 0], xs = 360 + i * 36, xe = 1250 + i * 36, yEnd = 700;
    const ex = lerp(xs, xe, eIO(k)), ey = yEnd - Math.sin(Math.PI * k) * 80;
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.moveTo(x0, 450); c.bezierCurveTo(x0, 520, ex, 560, ex, ey); c.stroke(); c.strokeStyle = wc[i]; c.lineWidth = 7; c.beginPath(); c.moveTo(x0, 450); c.bezierCurveTo(x0, 520, ex, 560, ex, ey); c.stroke();
    c.fillStyle = '#b8c0c8'; c.fillRect(xs - 10, 718, 20, 20); c.fillRect(xe - 10, 718, 20, 20);
    if (k > 0 && k < 1) { cur = { x: ex, y: ey }; sparks(t, t - clamp(n - i) * .5 + .01, ex, ey, { n: 8, speed: 380, life: .5, seed: i + 2, floor: 1e9 }); }
  }
  const tl = clamp(1 - n / 8 * .5), tr = clamp(n / 8 * .5); L(140, 760, 520, 200, 'GREENHOUSE', '#7bffb0', o.l ?? lerp(1, .5, clamp(n / 8))); L(1260, 760, 520, 200, 'HOSPITAL', '#7fd8ff', o.r ?? lerp(0, .5, clamp(n / 8)));
  return cur;
}

// ---------------------------------------------------------------- палатка изнутри: тёплая дуга ткани, лёд на потолке; людей добавляет часть через stage
export function tentInside(t, o = {}) {
  const c = S.c, warm = o.warm ?? .7; vg('#0a0705', '#0a0705', -300, 1300);
  const g = c.createRadialGradient(960, 620, 80, 960, 620, 1250); g.addColorStop(0, mixC('#e8a050', '#7a8aa8', 1 - warm)); g.addColorStop(.5, mixC('#a8602c', '#3a4a64', 1 - warm)); g.addColorStop(1, '#241209');
  c.fillStyle = g; c.beginPath(); c.moveTo(-200, 1000); c.lineTo(-200, 760); c.quadraticCurveTo(-120, 120, 960, 60); c.quadraticCurveTo(2040, 120, 2120, 760); c.lineTo(2120, 1000); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(30,14,6,.55)'; c.lineWidth = 5; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(960 + i * 20, 60); c.quadraticCurveTo(960 + i * 470, 250, 960 + i * 760, 1000); c.stroke(); }
  c.fillStyle = 'rgba(250,252,255,.8)'; for (let i = 0; i < 70; i++) { const a = rnd(i, 5), x = 120 + a * 1680, y = 120 + (1 - Math.abs(a - .5) * 1.3) * 100 + rnd(i, 6) * 380, tw = .5 + .5 * Math.sin(t * 2 + i * 3); ell(x, y, 3 + rnd(i, 7) * 3, 3 + rnd(i, 7) * 3); c.globalAlpha = .55 * tw; c.fill(); c.globalAlpha = 1; }   // иней на ткани
  c.fillStyle = '#17110c'; c.fillRect(-300, 880, W + 600, 400); c.fillStyle = '#2a2018'; c.fillRect(-300, 874, W + 600, 10);
  if (o.dark) { c.fillStyle = `rgba(0,0,6,${o.dark})`; c.fillRect(-300, -100, W + 600, 1300); }
}
export function sleepBag(x, y, w, h, col, o = {}) {      // спальник-кокон; o.head — голова торчит (рисует часть)
  const c = S.c; c.save(); c.lineJoin = 'round'; c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w / 2, y - h, x - w * .3, y - h); c.lineTo(x + w * .35, y - h * .85); c.quadraticCurveTo(x + w / 2, y - h * .8, x + w / 2, y); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 4; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - w / 2 + i * w / 4, y - h * .1); c.quadraticCurveTo(x - w / 2 + i * w / 4 + 6, y - h * .5, x - w / 2 + i * w / 4 + 2, y - h * .9); c.stroke(); } c.restore();
}

// ---------------------------------------------------------------- майна: разрез льда (вид сбоку). Лёд толщиной ~1 м, под ним чёрная вода.
// o: open (0..1 — угол «двери»), pivot x=PV; steam; hat; sink (глубина погружения) ; части рисуются в нужном порядке: leadBack, [объекты], leadFront
export const LEAD = { top: 690, th: 138, water: 800, ph: 880, xf: 1340 };      // ph — петля «двери» (слева, ближе к группе), xf — свободный край (справа)
export function leadBack(t, o = {}) {
  const c = S.c, { top, th } = LEAD; vg([[0, '#000104'], [1, '#060c16']], null, -400, 700); stars(t, X0, -300, X1 - X0, 700, { n: 360, a: .8, seed: 14 });
  const hz = 430; const ig = c.createLinearGradient(0, hz, 0, top); ig.addColorStop(0, '#9fb2c8'); ig.addColorStop(1, '#5a6e88'); c.fillStyle = ig; c.fillRect(X0, hz, X1 - X0, top - hz);
  for (let i = 0; i < 24; i++) { const u = Math.pow(rnd(i, 1), 1.5), y = hz + 8 + (top - hz - 20) * u, w = 30 + rnd(i, 3) * 120; c.fillStyle = 'rgba(225,238,250,.16)'; ell(rnd(i, 2) * 2800 - 400, y, w, 2 + u * 4); c.fill(); }
  c.fillStyle = '#02050a'; c.fillRect(X0, LEAD.water, X1 - X0, 700);                                    // вода
  c.strokeStyle = 'rgba(70,120,170,.28)'; c.lineWidth = 3; for (let i = 0; i < 7; i++) { c.beginPath(); for (let x = X0; x < X1; x += 40) c.lineTo(x, LEAD.water + 20 + i * 36 + Math.sin(x * .02 + t * 1.4 + i) * 4); c.stroke(); }
}
const slabFill = (xa, xb, y0, h) => { const c = S.c, gr = c.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#f4f9fd'); gr.addColorStop(.35, '#cfe2f4'); gr.addColorStop(1, '#7fa6cc'); c.fillStyle = gr; c.fillRect(xa, y0, xb - xa, h); c.strokeStyle = 'rgba(20,40,70,.55)'; c.lineWidth = 4; c.strokeRect(xa, y0, xb - xa, h);
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; for (let i = 0; i < Math.floor((xb - xa) / 90); i++) { const x = xa + 40 + i * 90; c.beginPath(); c.moveTo(x, y0 + 6); c.lineTo(x + noise1(i, 3) * 20, y0 + h * (.4 + .5 * rnd(i, 2))); c.stroke(); } c.fillStyle = '#eaf3fb'; c.fillRect(xa, y0 - 12, xb - xa, 14); };
// передний слой: целый лёд слева и справа (разрез), вода перед «дверью» (поглощает тонущее), пар
export function leadFront(t, o = {}) {
  const c = S.c, { top, th, water, ph, xf } = LEAD, gl = o.gapL ?? 0, gr = o.gapR ?? 0;
  slabFill(X0, ph - gl, top, th); slabFill(xf + gr, X1, top, th);
  c.fillStyle = `rgba(2,6,12,${o.waterA ?? .93})`; c.fillRect(ph - gl, water, xf + gr - (ph - gl), 400);
  c.strokeStyle = 'rgba(110,160,210,.35)'; c.lineWidth = 3; c.beginPath(); for (let x = ph; x <= xf; x += 20) c.lineTo(x, water + Math.sin(x * .04 + t * 3) * (o.ripple ?? 2)); c.stroke();
  if (o.steam !== false) steam(t, ph + 20, xf - 20, water + 6, 440, { n: 36, a: .32, seed: 5, size: 90, col: '215,228,240', drift: 14 });
}
// «дверь»: плита с петлёй слева; ang>0 — свободный край (справа) уходит вниз. Возвращает p(u,h): точка на плите (u 0..1 от петли, h над поверхностью)
export function leadDoor(t, ang) {
  const c = S.c, { top, th, ph, xf } = LEAD, len = xf - ph, hy = top + th * .5;
  c.save(); c.translate(ph, hy); c.rotate(ang); c.translate(-ph, -hy); slabFill(ph, xf, top, th); c.restore();
  return (u, h = 0) => { const dx = u * len, dy = top - h - hy; return [ph + dx * Math.cos(ang) - dy * Math.sin(ang), hy + dx * Math.sin(ang) + dy * Math.cos(ang)]; };
}

// ---------------------------------------------------------------- Фареры: чёрные скалы, цветные дома по окна в снегу, метеостанция на холме
export function faroe(t, o = {}) {
  const c = S.c, sc = o.scroll || 0, hz = 560; skyN(t, { hz: 600, hole: o.hole, haze: .12 });
  // скалы (базальт): вертикальные штрихи, снежные карнизы
  const cliff = (base, amp, seed, col, ox = 0, par = .1) => { c.fillStyle = col; c.beginPath(); c.moveTo(X0, 700); for (let x = X0; x <= X1; x += 14) c.lineTo(x, base - amp * Math.pow(.5 + .5 * fbm1((x + sc * par) * .0022 + seed * 10, seed), 1.1)); c.lineTo(X1, 700); c.closePath(); c.fill(); };
  cliff(500, 330, 3, '#070a10', 0, .05);
  c.save(); c.strokeStyle = 'rgba(180,200,225,.07)'; c.lineWidth = 3; for (let x = X0; x < X1; x += 18) { c.beginPath(); c.moveTo(x, 300 + 80 * noise1(x * .01, 2)); c.lineTo(x + 3, 640); c.stroke(); } c.restore();
  c.strokeStyle = 'rgba(235,245,255,.5)'; c.lineWidth = 5; for (let i = 0; i < 16; i++) { const y = 300 + rnd(i, 2) * 200, x = X0 + rnd(i, 3) * 2800 - sc * .05; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 80 + rnd(i, 4) * 160, y + 4); c.stroke(); }
  cliff(580, 220, 6, '#0c1018', 0, .1);
  // склон со снегом и домами
  c.fillStyle = '#dce8f4'; c.beginPath(); c.moveTo(X0, 760); for (let x = X0; x <= X1; x += 30) c.lineTo(x, 620 + 60 * (.5 + .5 * fbm1((x + sc * .3) * .003, 8)) + (x > 1000 ? (x - 1000) * .06 : 0)); c.lineTo(X1, 1000); c.lineTo(X0, 1000); c.closePath(); c.fill();
  const cols = ['#c63a2a', '#e8b02a', '#2f6aa8', '#3a8a4a', '#e8e8e0', '#a04a8a', '#d8602a'];
  const house = (x, y, w, h, col, i) => { c.save(); c.translate(x, y); c.lineJoin = 'round'; c.strokeStyle = '#0a0d12'; c.lineWidth = 4;
    c.fillStyle = col; c.fillRect(-w / 2, -h, w, h); c.strokeRect(-w / 2, -h, w, h); c.fillStyle = '#e8f0f8'; c.beginPath(); c.moveTo(-w * .6, -h); c.lineTo(0, -h - w * .42); c.lineTo(w * .6, -h); c.closePath(); c.fill(); c.stroke();   // крыша в снегу
    c.fillStyle = '#0a0d12'; for (const dx of [-w * .24, w * .24]) c.fillRect(dx - w * .08, -h * .72, w * .16, h * .3); c.fillStyle = '#f0f6fc'; c.beginPath(); c.moveTo(-w * .7, 6); c.quadraticCurveTo(-w * .3, -h * .46, 0, -h * .38); c.quadraticCurveTo(w * .3, -h * .5, w * .75, 6); c.closePath(); c.fill();   // сугроб по окна
    c.restore(); };
  const hs = [[160, 740, 150, 120, 0], [380, 770, 170, 130, 1], [610, 730, 140, 110, 2], [840, 790, 180, 140, 3], [1090, 750, 150, 120, 4], [1330, 800, 190, 150, 5], [1580, 760, 160, 120, 6], [1800, 810, 180, 140, 0], [1990, 770, 150, 120, 1]];
  for (const [x, y, w, h, i] of hs) { const px = x - sc * (.28 + (y - 700) * .002); house(((px % 2600) + 2600) % 2600 - 250, y, w, h, cols[i], i); }
  // метеостанция на холме справа
  if (o.station !== false) { const sx = (o.sx ?? 1550) - sc * .12, sy = 600; c.save(); c.translate(sx, sy); c.fillStyle = '#e8eef4'; c.strokeStyle = '#0a0d12'; c.lineWidth = 4; c.fillRect(-90, -100, 180, 100); c.strokeRect(-90, -100, 180, 100); c.fillStyle = '#c63a2a'; c.fillRect(-90, -58, 180, 14); c.fillStyle = '#0a0d12'; c.fillRect(-60, -82, 36, 28); c.fillRect(20, -82, 36, 28); c.fillStyle = '#f0f6fc'; c.fillRect(-100, -112, 200, 14);
    lin(60, -112, 60, -260, '#2a2f38', 6); lin(30, -230, 90, -230, '#2a2f38', 5); lin(40, -200, 80, -200, '#2a2f38', 5); c.fillStyle = '#ff3a30'; c.beginPath(); c.arc(60, -264, 5, 0, TAU); c.fill(); if (Math.sin(t * 3) > 0) glow(60, -264, 40, '#ff3a30', .4 * (o.beacon ?? 0));
    c.restore(); }
  // лёд бухты и снег на переднем плане
  const ig = c.createLinearGradient(0, 860, 0, 1200); ig.addColorStop(0, '#9db0c8'); ig.addColorStop(1, '#5c7088'); c.fillStyle = ig; c.fillRect(X0, 860, X1 - X0, 400); c.fillStyle = 'rgba(15,28,48,.14)'; for (let i = 0; i < 20; i++) { ell(rnd(i, 1) * 2600 - 300 - sc * .9 % 2600, 880 + rnd(i, 2) * 200, 80 + rnd(i, 3) * 160, 6); c.fill(); }
  c.fillStyle = '#e4eef8'; c.fillRect(X0, 852, X1 - X0, 14);
  if (!o.noOver) { c.fillStyle = 'rgba(6,10,26,.42)'; c.fillRect(X0, -300, X1 - X0, 1700); }
}

// ---------------------------------------------------------------- метеостанция изнутри: дизель-генератор. o: frost (0..1), lights (0..1), run (0..1), cover (кожух открыт)
export function genRoom(t, o = {}) {
  const c = S.c, fr = o.frost ?? 1, li = o.lights ?? 0, run = o.run ?? 0; const sh = run ? Math.sin(t * 90) * 1.6 * run : 0;
  vg(mixC('#10161c', '#46535c', li), mixC('#070a0e', '#2a343c', li), -300, 1300);
  c.fillStyle = mixC('#0a0e12', '#58676f', li); c.fillRect(-300, 220, W + 600, 20);
  c.fillStyle = mixC('#0c1116', '#3c4850', li); c.fillRect(-300, 850, W + 600, 400); c.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 8; i++) c.fillRect(-300, 872 + i * 30, W + 600, 2);
  // окно с инеем
  c.fillStyle = '#05080c'; rr(1500, 300, 300, 260, 10); c.fill(); c.strokeStyle = mixC('#1c242c', '#8a98a4', li); c.lineWidth = 12; c.stroke(); c.fillStyle = 'rgba(210,230,250,.5)'; c.fillRect(1506, 306, 288, 248);
  // верстак слева
  c.fillStyle = mixC('#1a1612', '#6a5a46', li); c.fillRect(60, 700, 440, 24); c.fillRect(80, 724, 20, 140); c.fillRect(460, 724, 20, 140); c.fillStyle = mixC('#0a0c10', '#3a4048', li); c.fillRect(110, 520, 340, 180); for (let i = 0; i < 6; i++) { lin(130 + i * 56, 540, 130 + i * 56, 640 - rnd(i, 2) * 40, mixC('#1a2028', '#8a96a2', li), 8); }
  // генератор
  c.save(); c.translate(sh, sh * .6); const gx = 640, gy = 860;
  contactShadow(gx + 330, gy + 4, 760, 0, .55); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = INK;
  const body = mixC('#243a2c', '#3f7a4a', li), body2 = mixC('#162418', '#2a5532', li);
  c.fillStyle = body; rr(gx, gy - 330, 440, 330, 14); c.fill(); c.stroke();                                // блок двигателя
  c.fillStyle = body2; c.fillRect(gx + 10, gy - 330, 420, 36); for (let i = 0; i < 5; i++) { c.fillStyle = body2; rr(gx + 30 + i * 80, gy - 400, 56, 70, 8); c.fill(); c.stroke(); }  // цилиндры
  c.fillStyle = mixC('#1a1e24', '#5a626c', li); rr(gx + 440, gy - 280, 300, 280, 14); c.fill(); c.stroke();                // генератор (статор)
  c.fillStyle = body2; for (let i = 0; i < 7; i++) c.fillRect(gx + 460 + i * 38, gy - 262, 12, 244);
  c.fillStyle = mixC('#2a3038', '#6a7480', li); rr(gx - 70, gy - 90, 70, 90, 8); c.fill(); c.stroke(); c.fillStyle = mixC('#181c22', '#4a525c', li); rr(gx - 140, gy - 230, 110, 60, 8); c.fill(); c.stroke();   // радиатор/бак
  c.fillStyle = '#c8302a'; rr(gx + 90, gy - 120, 130, 70, 8); c.fill(); c.stroke(); c.fillStyle = mixC('#6a1a14', '#ff6a50', li); c.fillRect(gx + 100, gy - 112, 110, 54);       // стартёр на блоке
  c.fillStyle = mixC('#2a3038', '#8a929c', li); rr(gx + 200, gy - 52, 220, 54, 8); c.fill(); c.stroke();             // поддон масла
  lin(gx + 150, gy - 400, gx + 150, gy - 520, mixC('#2a2f38', '#8a929c', li), 26); lin(gx + 150, gy - 520, gx + 880, gy - 520, mixC('#2a2f38', '#8a929c', li), 26); lin(gx + 880, gy - 520, gx + 880, gy - 700, mixC('#2a2f38', '#8a929c', li), 26);   // выхлоп
  c.restore();
  // инеевая корка и сосульки (зима: генератор замёрз)
  if (fr > .01) { c.save(); c.globalAlpha = fr; c.fillStyle = 'rgba(235,245,255,.82)'; c.beginPath(); c.moveTo(640 + sh, 530); for (let x = 640; x <= 1380; x += 30) c.lineTo(x + sh, 530 + noise1(x * .05, 2) * 10 + (x < 1080 ? 0 : 40)); c.lineTo(1380 + sh, 560); c.lineTo(640 + sh, 560); c.closePath(); c.fill();
    c.fillStyle = 'rgba(225,238,250,.9)'; for (let i = 0; i < 16; i++) { const x = 660 + i * 46 + sh, h = 20 + rnd(i, 4) * 60; c.beginPath(); c.moveTo(x - 6, 550); c.lineTo(x + 6, 550); c.lineTo(x, 550 + h); c.fill(); }
    for (let i = 0; i < 40; i++) { glow(700 + rnd(i, 2) * 700 + sh, 560 + rnd(i, 3) * 300, 16, '#e8f6ff', .22 * (.5 + .5 * Math.sin(t * 3 + i))); } c.restore(); }
  // потолочная лампа
  c.fillStyle = '#10151a'; c.fillRect(760, 220, 400, 18); c.fillStyle = mixC('#1a2028', '#f4fbff', li); c.fillRect(780, 238, 360, 12); if (li > 0) glow(960, 250, 900, '#f4fbff', .5 * li);
  if (li > 0) { glow(1050, 520, 700, '#fff6d8', .08 * li); }
  if (run) { steam(t, 1480, 1540, 140, 220, { n: 8, a: .12, seed: 3, size: 50, col: '120,120,126', drift: 20 }); }
  if (!o.noOver) { tint('#000008', (1 - li) * .26); }
}
// комната радио у Айлы (станция): стол, лампа, карта, окно со снегом
export function radioRoom(t, o = {}) {
  const c = S.c; vg('#1a1410', '#0a0806', -300, 1300); c.fillStyle = '#1e1812'; c.fillRect(-300, 780, W + 600, 400); c.fillStyle = '#2a2018'; c.fillRect(-300, 774, W + 600, 10);
  c.fillStyle = '#0a0e14'; rr(1300, 150, 420, 400, 14); c.fill(); c.strokeStyle = '#3a2c20'; c.lineWidth = 12; c.stroke(); snowfall(t, { n: 50, a: .85, x0: 1300, x1: 1720, y0: 150, y1: 550, speed: 60 });
  c.fillStyle = '#26303c'; rr(160, 170, 520, 360, 10); c.fill(); c.strokeStyle = '#4a5666'; c.lineWidth = 6; c.stroke(); c.strokeStyle = 'rgba(160,200,240,.35)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(180 + i * 62, 190); c.lineTo(180 + i * 62 + noise1(i, 4) * 30, 510); c.stroke(); }
  c.fillStyle = '#3a2c20'; c.fillRect(0, 700, 1200, 28); c.fillRect(60, 728, 24, 160); c.fillRect(1100, 728, 24, 160);
  glow(800, 360, 620, '#ffb060', .35); lin(800, 0, 800, 330, '#1a1410', 5); c.fillStyle = '#ffd890'; ell(800, 336, 80, 14); c.fill();
}
