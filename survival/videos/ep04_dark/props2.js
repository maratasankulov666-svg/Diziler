// Реквизит части 2 (абзацы 30–52): макро-планы и мелкие сцены 2D. Всё — функция времени.
import { S, TAU, clamp, lerp, eIO, eOut, rnd, noise1, fbm1, ell, rr, rgba, mixC, glow, shards, sparks, motes, snow, contactShadow, hero, DC, DOUT } from './kit.js';

const W = 1920, H = 1080;
const clamp01 = clamp;
const vg = (stops, y0 = 0, y1 = H) => { const c = S.c, g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, col]) => g.addColorStop(p, col)); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); };
const bokeh = (t, n, col, a, seed = 1, y0 = 0, y1 = H) => { const c = S.c; for (let i = 0; i < n; i++) { const x = rnd(i, seed) * W, y = lerp(y0, y1, rnd(i, seed + 1)), r = 30 + rnd(i, seed + 2) * 90; glow(x + Math.sin(t * .2 + i) * 14, y, r, col, a * (.4 + .6 * rnd(i, seed + 3))); } };

// рукав + варежка героя из-за края кадра: от точки (ex,ey) к кисти (hx,hy)
export function arm(ex, ey, hx, hy, R = 70, o = {}) {
  const c = S.c, a = Math.atan2(hy - ey, hx - ex); c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#17383a'; c.lineWidth = R * 1.15; c.beginPath(); c.moveTo(ex, ey); c.lineTo(hx, hy); c.stroke();
  c.strokeStyle = o.sleeve || '#2f6468'; c.lineWidth = R * .98; c.beginPath(); c.moveTo(ex, ey); c.lineTo(hx, hy); c.stroke();
  c.translate(hx, hy); c.rotate(a); c.fillStyle = '#f4f8f9'; c.strokeStyle = '#1b1b1f'; c.lineWidth = Math.max(2, R * .06);
  c.beginPath(); c.ellipse(R * .35, 0, R * .62, R * .5, 0, 0, TAU); c.fill(); c.stroke();
  if (!o.fist) { c.beginPath(); c.ellipse(R * .85, -R * .3, R * .3, R * .17, -.25, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}

// ---- 30: лист мёрзлого томата трескается и рассыпается от касания ----
function leaflet(x, y, L, ang, col) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(L * .2, -L * .28, L * .75, -L * .3, L, 0); c.bezierCurveTo(L * .75, L * .3, L * .2, L * .28, 0, 0); c.closePath();
  const g = c.createLinearGradient(0, -L * .3, 0, L * .3); g.addColorStop(0, mixC(col, '#d8f4e8', .55)); g.addColorStop(.5, col); g.addColorStop(1, mixC(col, '#0a2a20', .5));
  c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(230,250,245,.7)'; c.lineWidth = 3; c.stroke();
  c.strokeStyle = 'rgba(240,255,250,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(L * .95, 0); for (let i = 1; i < 6; i++) { c.moveTo(L * i * .15, 0); c.lineTo(L * (i * .15 + .12), -L * .17); c.moveTo(L * i * .15, 0); c.lineTo(L * (i * .15 + .12), L * .17); } c.stroke();
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(245,252,255,${.2 + .4 * rnd(i, 4)})`; ell(L * (.08 + rnd(i, 1) * .84), (rnd(i, 2) - .5) * L * .4 * Math.sin(Math.PI * (.1 + rnd(i, 1) * .8)), 2 + rnd(i, 3) * 4, 2 + rnd(i, 3) * 3); c.fill(); }
  c.restore();
}
export function leafMacro(t, lt, tb) {
  const c = S.c; vg([[0, '#06121a'], [1, '#0d2a30']]); bokeh(t, 14, '#2f6a7a', .12, 3);
  const tx = 930, ty = 540, ang0 = -.18, breaking = lt >= tb;
  // стебель
  c.strokeStyle = '#6f8f78'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(250, 1100); c.bezierCurveTo(340, 800, 600, 700, 760, 600); c.stroke();
  c.strokeStyle = 'rgba(235,250,255,.6)'; c.lineWidth = 6; c.beginPath(); c.moveTo(256, 1060); c.bezierCurveTo(346, 790, 600, 690, 766, 590); c.stroke();
  const cols = '#4fa07a';
  leaflet(760, 600, 330, -.95, cols); leaflet(760, 600, 300, .75, cols); leaflet(760, 600, 300, .1, cols);
  const k = clamp01((lt - (tb - .5)) / .5);   // трещины ползут
  if (!breaking) { const sh = Math.sin(lt * 90) * 3 * clamp01((lt - (tb - .12)) / .12);
    c.save(); c.translate(sh, 0); leaflet(760, 600, 420, -.12 + ang0 * .2, cols); c.restore(); }
  else { const e = lt - tb;   // половинки оболочки падают, остальная часть листа остаётся без кончика
    leaflet(760, 600, 190, -.12, cols);
    for (let i = 0; i < 18; i++) { const x0 = 1000 + rnd(i, 1) * 180, y0 = 560 + (rnd(i, 2) - .5) * 120, vx = (rnd(i, 3) - .3) * 420, vy = -rnd(i, 4) * 260, g = 2600, tt = e;
      const x = x0 + vx * tt, y = Math.min(980, y0 + vy * tt + .5 * g * tt * tt), ra = (rnd(i, 5) - .5) * 14 * tt, s = 12 + rnd(i, 6) * 26; c.save(); c.translate(x, y); c.rotate(ra); if (y >= 980) c.scale(1, .4);
      c.fillStyle = mixC('#6fc8a0', '#c8f0e0', rnd(i, 7)); c.strokeStyle = 'rgba(240,255,250,.9)'; c.lineWidth = 2; c.globalAlpha = .9 - .3 * clamp01((e - 1) / 1.5); c.beginPath(); c.moveTo(-s, s * .4); c.lineTo(s * .2, -s); c.lineTo(s * .9, s * .5); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    shards(t, t - e, 1050, 560, { n: 16, floor: 980, seed: 5, size: 11, spread: 520 }); glow(1010, 560, 380, '#d8f6ff', .6 * Math.max(0, 1 - e * 5)); }
  // трещины на кончике перед ударом
  if (!breaking && k > 0) { c.strokeStyle = `rgba(255,255,255,${k})`; c.lineWidth = 3; for (let i = 0; i < 7; i++) { c.beginPath(); const a = (i / 7 - .45) * 1.3; c.moveTo(1040, 575); for (let s = 1; s <= 4; s++) c.lineTo(1040 + Math.cos(a) * s * 26 * k + (rnd(i + s, 2) - .5) * 10, 575 + Math.sin(a) * s * 26 * k + (rnd(i + s, 3) - .5) * 10); c.stroke(); } }
  // рука
  const reach = eIO(clamp01((lt - .3) / (tb - .3 - .35))), back = breaking ? eOut(clamp01((lt - tb) / .5)) : 0, hx = lerp(1760, 1085, reach) + back * 220, hy = lerp(720, 580, reach) + back * 40;
  arm(2150, 820, hx, hy, 74);
  snow(t, { n: 30, a: .5, seed: 4, wind: 8, speed: 20, size: 3 });
}

// ---- 32: бактерии в куче ----
export function bacteria(t, lt) {
  const c = S.c; vg([[0, '#2a1a10'], [1, '#4a2a14']]); glow(960, 540, 1100, '#ff7a2a', .28 + .05 * Math.sin(t * 2));
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${30 + rnd(i, 3) * 40},${16 + rnd(i, 4) * 20},8,.55)`; ell(rnd(i, 1) * W, rnd(i, 2) * H, 40 + rnd(i, 5) * 90, 18 + rnd(i, 6) * 40); c.fill(); }
  // крошки листьев (еда)
  for (let i = 0; i < 9; i++) { const x = 160 + rnd(i, 7) * 1600, y = 160 + rnd(i, 8) * 760; c.save(); c.translate(x, y); c.rotate(rnd(i, 9) * 6); c.fillStyle = mixC('#6a4a20', '#8a6a30', rnd(i, 10)); c.beginPath(); c.ellipse(0, 0, 90 + rnd(i, 11) * 60, 34, 0, 0, TAU); c.fill(); c.restore(); }
  for (let i = 0; i < 260; i++) {   // палочки: ползают и крутятся, «дышат» (мигающие бусинки CO2)
    const sd = i * 1.7, x = ((rnd(i, 1) * W + Math.sin(t * (.4 + rnd(i, 2)) + sd) * 90 + t * 12 * (rnd(i, 3) - .5)) % W + W) % W, y = (rnd(i, 4) * H + Math.cos(t * (.5 + rnd(i, 5)) + sd) * 70 + H) % H, a = t * (rnd(i, 6) - .5) * 1.2 + rnd(i, 7) * 6, L = 24 + rnd(i, 8) * 22, z = .6 + rnd(i, 9);
    c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z); const pulse = 1 + .12 * Math.sin(t * 6 + sd);
    c.fillStyle = i % 3 ? '#e8f0a0' : '#a8e8c0'; c.strokeStyle = 'rgba(20,30,10,.7)'; c.lineWidth = 2; c.beginPath(); c.roundRect(-L / 2 * pulse, -7, L * pulse, 14, 7); c.fill(); c.stroke(); c.restore();
    if (i % 5 === 0) { const u = ((t * .6 + rnd(i, 11)) % 1); c.fillStyle = `rgba(230,230,235,${.5 * (1 - u)})`; ell(x + 20 + u * 40, y - u * 70, 5 + u * 5, 5 + u * 5); c.fill(); } }
  for (let i = 0; i < 40; i++) { const u = ((t * .25 + rnd(i, 1)) % 1); glow(rnd(i, 2) * W, H - u * H, 24, '#ffb070', .25 * Math.sin(u * Math.PI)); }
}

// ---- 33: кофейная гуща из мешка в ящик с субстратом ----
export function coffeePour(t, lt) {
  const c = S.c; vg([[0, '#1a1410'], [1, '#2a2018']]); glow(900, 380, 900, '#ffb060', .25);
  c.fillStyle = '#3a2c20'; c.fillRect(0, 800, W, 280);
  // ящик (деревянный поддон)
  const bx = 640, by = 780, bw = 780, bh = 180; c.fillStyle = '#6a4a2a'; rr(bx, by, bw, bh, 10); c.fill(); c.strokeStyle = '#2a1a0e'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#4a3220'; c.fillRect(bx + 8, by + 8, bw - 16, 30);
  const fill = eOut(clamp01((lt - .6) / 1.8));   // гуща растёт горкой
  c.fillStyle = '#2a1a10'; c.beginPath(); c.moveTo(bx + 14, by + 8); for (let x = 0; x <= bw - 28; x += 20) c.lineTo(bx + 14 + x, by + 8 - fill * (50 + 30 * Math.sin(Math.PI * x / (bw - 28))) + 3 * Math.sin(x * .3)); c.lineTo(bx + bw - 14, by + 8); c.closePath(); c.fill();
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${70 + rnd(i, 2) * 50},${44 + rnd(i, 3) * 20},24,.7)`; ell(bx + 30 + rnd(i, 1) * (bw - 60), by - fill * 60 * rnd(i, 4) + 10, 4, 3); c.fill(); }
  // мешок «CAFÉ», наклоняется
  const tilt = eIO(clamp01((lt - .2) / .8)) * 1.0; c.save(); c.translate(1150, 330); c.rotate(-tilt * .0 + tilt * 1.2 - .1); c.fillStyle = '#c8b48a'; c.strokeStyle = '#2a1e12'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(-150, -200); c.lineTo(150, -200); c.lineTo(170, 220); c.lineTo(-170, 220); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#7a4a22'; c.fillRect(-120, -120, 240, 140); c.fillStyle = '#f4e8c8'; c.font = '96px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CAFÉ', 0, -50); c.fillStyle = '#2a1e12'; c.font = '34px Anton'; c.fillText('COFFEE GROUNDS', 0, 60);
  c.restore();
  // струя
  if (lt > .5) for (let i = 0; i < 50; i++) { const u = ((lt * 1.8 + rnd(i, 1)) % 1); const x = lerp(880, 1020, rnd(i, 2)) + Math.sin(i) * 8, y = lerp(520, by - fill * 60, u); c.fillStyle = `rgba(50,32,20,${.9})`; ell(x + (rnd(i, 3) - .5) * 24 * u, y, 5, 5); c.fill(); }
  arm(2150, 120, 1330, 250, 80); arm(2150, 640, 1290, 500, 80);   // руки держат мешок (правый край)
  motes(t, 300, 200, 1300, 500, { n: 30, a: .3, seed: 9 });
}

// ---- 34: Агнес с подносом грибов (крупно) ----
export function mushTray(c, x, y, w, t, o = {}) {   // поднос с вёшенками
  c.fillStyle = '#c8c4b8'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 5; c.beginPath(); c.roundRect(x - w / 2, y, w, 46, 8); c.fill(); c.stroke();
  c.fillStyle = '#2a1c12'; c.fillRect(x - w / 2 + 10, y + 4, w - 20, 14);
  for (let i = 0; i < 11; i++) { const px = x - w / 2 + 40 + i * (w - 80) / 10, h = (50 + rnd(i, 3) * 40) * (o.grow ?? 1), r = 34 + rnd(i, 4) * 22;
    c.strokeStyle = '#cfc6b0'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, y + 8); c.lineTo(px + (rnd(i, 5) - .5) * 14, y - h * .55); c.stroke();
    const cx = px + (rnd(i, 5) - .5) * 14, cy = y - h * .55; c.fillStyle = mixC('#d8cfba', '#f2ecdc', rnd(i, 6)); c.strokeStyle = '#2a2418'; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, cy, r, r * .55 * (o.grow ?? 1), (rnd(i, 7) - .5) * .4, Math.PI, TAU); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#8e866f'; c.beginPath(); c.ellipse(cx, cy, r, r * .16, 0, 0, Math.PI); c.fill(); }
}
export function agnesTray(t, lt) {
  const c = S.c; vg([[0, '#0a0805'], [1, '#1a140c']]); glow(1000, 300, 900, '#ffc070', .22); bokeh(t, 8, '#6a4a2a', .1, 5);
  c.fillStyle = '#241a12'; c.fillRect(0, 880, W, 200);   // полки позади
  for (let i = 0; i < 4; i++) { c.fillStyle = '#3a2a1c'; c.fillRect(i * 520 - 60, 560, 380, 18); mushTray(c, i * 520 + 130, 480, 340, t, {}); }
  const bob = Math.sin(lt * 1.6) * 6;
  DC.bust('agnes', 960, 640 + bob, 6.2, { mood: 'happy', look: [.15 * Math.sin(lt * .8), .25] });
  // поднос перед ней, руки в варежках по краям
  mushTray(c, 960, 860 + bob * 1.4, 880, t, { grow: 1 }); contactShadow(960, 920, 700, 0, .0);
  c.fillStyle = '#d8b898'; for (const sx of [-1, 1]) { c.strokeStyle = '#1b1b1f'; c.lineWidth = 5; c.beginPath(); c.ellipse(960 + sx * 460, 900 + bob * 1.4, 44, 34, 0, 0, TAU); c.fill(); c.stroke(); }
  motes(t, 200, 100, 1500, 800, { n: 24, a: .3, seed: 7 });
}

// ---- 34: грибы растут на мёртвом (времязаписью) ----
export function mushGrow(t, lt) {
  const c = S.c; vg([[0, '#0a0e12'], [1, '#161a1c']]); bokeh(t, 8, '#2a3a44', .1, 6);
  c.fillStyle = '#1a1612'; c.fillRect(0, 820, W, 260);
  // мёртвый почерневший куст томата
  c.strokeStyle = '#2a2218'; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { c.lineWidth = 22 - i; c.beginPath(); c.moveTo(900 + (i - 4) * 12, 840); c.bezierCurveTo(880 + (i - 4) * 70, 600, 940 + (i - 4) * 60, 450, 900 + (i - 4) * 120, 300 + Math.abs(i - 4) * 40); c.stroke(); }
  for (let i = 0; i < 22; i++) { const x = 760 + rnd(i, 1) * 280, y = 360 + rnd(i, 2) * 440; c.fillStyle = '#1e1a12'; c.save(); c.translate(x, y); c.rotate(rnd(i, 3) * 6); ell(0, 0, 34, 12); c.fill(); c.restore(); }
  c.fillStyle = '#e4eef4'; for (let i = 0; i < 14; i++) { ell(740 + rnd(i, 5) * 320, 380 + rnd(i, 6) * 430, 6, 4); c.fill(); }   // иней
  // грибы лезут из ствола и из земли
  const sp = [[880, 760, 1.4, 0], [930, 700, 1.0, .5], [850, 640, 1.2, 1.0], [960, 580, 1.0, 1.4], [810, 800, 1.6, .3], [1010, 800, 1.3, .8], [900, 500, 0.9, 1.8], [1060, 780, 1.1, 1.2]];
  for (const [x, y, s, d] of sp) { const k = eOut(clamp01((lt - .2 - d * .5) / 1.0)); if (k <= 0) continue; c.save(); c.translate(x, y); c.scale(s * k, s * k);
    c.strokeStyle = '#d8d0ba'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(10, -26); c.stroke(); c.fillStyle = '#efe8d6'; c.strokeStyle = '#2a2418'; c.lineWidth = 4; c.beginPath(); c.ellipse(10, -30, 58, 30, .1, Math.PI, TAU); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8e866f'; c.beginPath(); c.ellipse(10, -30, 58, 9, .1, 0, Math.PI); c.fill(); c.restore(); }
  for (let i = 0; i < 20; i++) { const u = ((t * .2 + rnd(i, 1)) % 1); glow(700 + rnd(i, 2) * 500, 800 - u * 500, 26, '#e8f0ff', .15 * Math.sin(u * Math.PI)); }
}

// ---- 36: крыша теплицы с героем (ночь, снег) ----
// mode 'climb': лестница и подъём; 'sweep': метёт; slip — поскальзывание; ang — наклон кровли
export function roofScene(t, lt, o = {}) {
  const c = S.c, ang = -.3; vg([[0, '#04060c'], [1, '#0e1624']]);
  snow(t, { n: 240, a: .8, seed: 3, wind: 90, speed: 140, size: 2.8 });
  c.save(); c.translate(960, 760); c.rotate(ang);
  // стекло с каркасом и сугробами
  const gl = c.createLinearGradient(0, -80, 0, 520); gl.addColorStop(0, '#1d3342'); gl.addColorStop(1, '#0c1822'); c.fillStyle = gl; c.fillRect(-1500, 0, 3000, 520);
  c.strokeStyle = '#05080c'; c.lineWidth = 8; for (let x = -1500; x <= 1500; x += 150) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 520); c.stroke(); } c.beginPath(); c.moveTo(-1500, 260); c.lineTo(1500, 260); c.stroke();
  const swept = o.swept ?? 0;   // доля очищенного слева
  c.fillStyle = '#dfe9f4'; c.beginPath(); c.moveTo(-1500, 0); for (let x = -1500; x <= 1500; x += 60) { const cl = x < lerp(-1500, 300, swept) ? .05 : 1; c.lineTo(x, -70 * cl - 26 * fbm1(x * .01, 3) * cl); } c.lineTo(1500, 0); c.closePath(); c.fill();
  c.fillStyle = '#9ab0c8'; for (let x = -1500; x <= 1500; x += 60) { const cl = x < lerp(-1500, 300, swept) ? .05 : 1; c.fillRect(x, -8, 40, 8 * cl); }
  // герой на кровле (стоит на ней, повёрнут по уклону): ноги в (hx,0)
  const hx = o.hx ?? -200, R = o.R ?? 74, sw = Math.sin(lt * 5), slip = o.slip ? Math.max(0, 1 - Math.abs(lt - o.slip) * 3) : 0;
  const prop = (cc, [x, y], r) => { cc.save(); cc.translate(x, y); cc.rotate(.7 + sw * .25); cc.strokeStyle = '#6a4a2a'; cc.lineWidth = r * .14; cc.lineCap = 'round'; cc.beginPath(); cc.moveTo(-r * .4, r * 1.1); cc.lineTo(r * 3.1, -r * 2.8); cc.stroke(); cc.fillStyle = '#c8b070'; cc.beginPath(); cc.moveTo(r * 2.7, -r * 2.5); cc.lineTo(r * 3.6, -r * 3.0); cc.lineTo(r * 3.5, -r * 3.6); cc.lineTo(r * 2.5, -r * 2.8); cc.closePath(); cc.fill(); cc.restore(); };
  hero(hx, 4, R, { view: 'side', facing: 1, lamp: true, beam: .55, beamLen: 900, mood: 'determined', lean: -.05 - slip * .35, armR: [1.0 + sw * .4, -.2], armL: [.8 + sw * .4, -.2], legL: [slip * .8, 0], legR: [-.3 - slip * .5, .3], propR: prop, light: .5 });
  // метёт: летит снег
  if (o.sweepFx !== false) for (let i = 0; i < 40; i++) { const u = ((lt * 1.6 + rnd(i, 1)) % 1); c.fillStyle = `rgba(235,245,255,${.8 * (1 - u)})`; ell(hx + 160 + u * 260, -60 - u * 90 + rnd(i, 2) * 70 + 80 * u * u, 6 + rnd(i, 3) * 6, 4); c.fill(); }
  if (o.ladder) { c.fillStyle = '#7a5a34'; c.fillRect(-640, -40, 14, 600); c.fillRect(-540, -40, 14, 600); for (let y = 20; y < 560; y += 70) c.fillRect(-640, y, 114, 10); }
  c.restore();
}

// ---- 38/39: перекос комнаты, зелёная дымка ----
export function hazeOverlay(t, k, col = '70,120,70') { const c = S.c; c.save(); c.fillStyle = `rgba(${col},${.22 * k})`; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1000); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${.7 * k})`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }

// ---- 39: Агнес тащит героя за воротник на снег (для DOUT.farmDoor/своего фона) ----
// рисуется в точке (x,y) — земля; hero лежит на спине головой к Агнес
export function dragPair(t, lt, x, y, s, o = {}) {
  const f = o.facing || -1, R = 36 * s, ph = o.ph ?? lt * .8, heroX = x - f * R * 4.2;
  c_lying(heroX, y - R * .5, R * .98, f);
  DC.agnes(x, y, s, { facing: f, walk: ph, armR: [-.55, -.3], armL: [-.45, -.3], lean: -f * .12, mood: 'determined', shadow: .5 });
}
function c_lying(x, y, R, f) {   // герой лежит на спине: повёрнут на 90°, ноги от головы по ходу
  const c = S.c; c.save(); c.translate(x, y); c.rotate(f * Math.PI / 2 * -1); hero(0, 0, R, { view: 'front', mood: 'tired', lamp: false, light: .6 }); c.restore();
  contactShadow(x, y + R * .5, R * 5, 0, .4);
}

// ---- 43: корабль в шторм (SOS лампой) ----
export function shipSOS(t, lt) {
  const c = S.c; vg([[0, '#04060c'], [.7, '#0e1a2c'], [1, '#162438']]);
  glow(1300, 300, 800, '#2a4a6a', .15);
  const rock = Math.sin(t * 1.1) * .06, bob = Math.sin(t * 1.3) * 14;
  for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(${14 + i * 4},${28 + i * 6},${44 + i * 8},1)`; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20) c.lineTo(x, 640 + i * 70 + 24 * Math.sin(x * .006 + t * (1 + i * .3) + i) + 10 * Math.sin(x * .02 - t * 2)); c.lineTo(W, H); c.closePath(); if (i === 2) { c.save(); c.translate(960, 760 + bob); c.rotate(rock); c.translate(-960, -760);   // корабль между волн 2 и 3
      c.fillStyle = '#1a2230'; c.beginPath(); c.moveTo(560, 700); c.lineTo(1400, 700); c.lineTo(1300, 790); c.lineTo(640, 790); c.closePath(); c.fill(); c.fillStyle = '#2a3446'; c.fillRect(760, 600, 300, 100); c.fillRect(840, 540, 120, 60); c.fillStyle = '#1a2230'; c.fillRect(1100, 480, 10, 220); c.fillRect(1190, 520, 8, 180);
      c.fillStyle = '#d8c070'; for (let k = 0; k < 4; k++) c.fillRect(780 + k * 64, 630, 30, 24);
      const on = DUI_on(lt); const lx = 1105, ly = 478; c.fillStyle = on ? '#fff6d8' : '#4a4028'; ell(lx, ly, 10, 10); c.fill(); if (on) { glow(lx, ly, 360, '#ffe8a0', .85); glow(lx, ly, 90, '#fff', .9); }
      c.restore(); }
    c.fillStyle = `rgba(${14 + i * 4},${28 + i * 6},${44 + i * 8},1)`; c.fill(); }
  snow(t, { n: 120, a: .6, seed: 2, wind: 120, speed: 160, size: 2.4 });
}
const DUI_on = lt => { const u = .22, seq = [[0, 1], [1, 1], [2, 1], [3, 3], [4, 3], [5, 3], [6, 1], [7, 1], [8, 1]]; let x = (lt % 6.2) - .3; if (x < 0) return false; let a = 0; for (const [i, d] of seq) { if (x >= a && x < a + d * u) return true; a += d * u + (i === 2 || i === 5 ? 3 : 1) * u; } return false; };
export const shipOn = DUI_on;

// ---- 44: часы 9:12 крупно ----
export function watchMacro(t, lt) {
  const c = S.c; vg([[0, '#06080e'], [1, '#101826']]); snow(t, { n: 50, a: .5, seed: 4, wind: 30, speed: 60, size: 3 });
  const cx = 900, cy = 540, R = 330; arm(2150, 1180, 1080, 790, 120);
  // ремешок и корпус
  c.fillStyle = '#2a2a30'; c.fillRect(cx - 100, cy - 620, 200, 1240); c.strokeStyle = '#0a0a0c'; c.lineWidth = 6; c.strokeRect(cx - 100, cy - 620, 200, 1240);
  c.fillStyle = '#9aa0aa'; c.beginPath(); c.arc(cx, cy, R + 36, 0, TAU); c.fill(); c.strokeStyle = '#1a1c20'; c.lineWidth = 8; c.stroke(); c.fillStyle = '#e8e4d8'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#16181d'; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; c.save(); c.translate(cx, cy); c.rotate(a); c.fillRect(-(big ? 6 : 2), -R + 10, big ? 12 : 4, big ? 44 : 20); c.restore(); }
  c.font = '84px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#16181d'; for (const n of [12, 3, 6, 9]) { const a = (n / 12) * TAU - Math.PI / 2; c.fillText(String(n), cx + Math.cos(a) * (R - 110), cy + Math.sin(a) * (R - 110)); }
  // стрелки «набегают» к 9:12
  const k = eOut(clamp01((lt - .3) / 1.4)), mins = lerp(33, 12, k) * 0 + lerp(0, 12, k) + 60 * (1 - k) * 0, hrs = 9 + 12 / 60;
  const mA = (lerp(40, 12, k) / 60) * TAU - Math.PI / 2, hA = ((9 + lerp(40, 12, k) / 60) / 12) * TAU - Math.PI / 2;
  c.strokeStyle = '#16181d'; c.lineCap = 'round'; c.lineWidth = 22; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(hA) * R * .5, cy + Math.sin(hA) * R * .5); c.stroke(); c.lineWidth = 14; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(mA) * R * .82, cy + Math.sin(mA) * R * .82); c.stroke();
  c.fillStyle = '#b3261e'; c.beginPath(); c.arc(cx, cy, 16, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.ellipse(cx - 120, cy - 150, 200, 100, -.6, 0, TAU); c.fill();
  // рукав
  arm(1700, 1250, 1230, 870, 150);
}

// ---- 47: стук по стеклу изнутри ----
export function glassKnock(t, lt, hits) {
  const c = S.c; vg([[0, '#0a1620'], [1, '#14202a']]);
  // вид изнутри: мутное морозное стекло, за ним тёмная ночь; тёмный силуэт руки/варежки бьёт по стеклу снаружи
  const fr = c.createRadialGradient(960, 540, 100, 960, 540, 1100); fr.addColorStop(0, 'rgba(200,225,240,.10)'); fr.addColorStop(1, 'rgba(235,245,255,.45)'); c.fillStyle = fr; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#05080c'; c.lineWidth = 16; c.beginPath(); c.moveTo(960, 0); c.lineTo(960, H); c.moveTo(0, 560); c.lineTo(W, 560); c.stroke();
  for (let i = 0; i < 30; i++) { c.strokeStyle = `rgba(235,248,255,${.25 + .3 * rnd(i, 3)})`; c.lineWidth = 2; const x = rnd(i, 1) * W, y = rnd(i, 2) * H; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 40, y + Math.sin(a) * 40); } c.stroke(); }
  let hit = 0, cx = 1240, cy = 470; for (const h of hits) { const e = lt - h; if (e >= 0 && e < .5) hit = Math.max(hit, Math.exp(-e * 9)); }
  // тёмный силуэт кулака снаружи (размыт морозом)
  const sc = 1 + hit * .08; c.save(); c.translate(cx, cy); c.scale(sc, sc); c.filter = 'blur(10px)'; c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(-110, -90, 220, 180, 70); c.fill(); c.fillStyle = 'rgba(10,14,20,.7)'; c.fillRect(100, -60, 360, 130); c.filter = 'none'; c.restore();
  if (hit > 0) { c.strokeStyle = `rgba(255,255,255,${hit})`; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.beginPath(); c.moveTo(cx + Math.cos(a) * 130, cy + Math.sin(a) * 110); c.lineTo(cx + Math.cos(a) * (180 + 90 * hit), cy + Math.sin(a) * (150 + 70 * hit)); c.stroke(); } glow(cx, cy, 420, '#cfe8ff', .35 * hit); }
  // светит с той стороны слабый красный отсвет налобника
  glow(cx + 60, cy - 20, 500, '#ff3a28', .08 + .04 * Math.sin(t * 3));
}

// ---- 47/49: ночной вид снаружи — стеклянная стена теплицы с дверью, свет изнутри ----
// open 0..1 — дверь открыта (свет льётся наружу), who — кто в кадре
export function glassDoor(t, lt, o = {}) {
  const c = S.c, sk = DOUT.skyDark(t, 'black', { horizon: 470 }); const open = o.open ?? 0, dx = 1010, dw = 250, gy = 800, dh = 470;
  // земля: снег
  const sg = c.createLinearGradient(0, 470, 0, H); sg.addColorStop(0, '#2a3446'); sg.addColorStop(.3, '#566680'); sg.addColorStop(1, '#8da0ba'); c.fillStyle = sg; c.fillRect(0, 470, W, H - 470);
  // стена теплицы: стойки и стекло, внутри розовый свет grow-ламп
  const wx0 = 0, wx1 = W, wy0 = 210, wy1 = gy; c.fillStyle = '#12091a'; c.fillRect(wx0, wy0, wx1, wy1 - wy0);
  const inner = c.createLinearGradient(0, wy0, 0, wy1); inner.addColorStop(0, 'rgba(255,150,210,.55)'); inner.addColorStop(1, 'rgba(255,215,235,.35)'); c.fillStyle = inner; c.fillRect(wx0, wy0, wx1, wy1 - wy0);
  for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(30,10,36,.55)'; for (let b = -1; b <= 1; b++) { ell(110 + i * 140 + b * 40, gy - 150 + Math.abs(b) * 20, 38, 80); c.fill(); } }   // силуэты растений
  c.fillStyle = 'rgba(235,245,255,.14)'; for (let i = 0; i < 80; i++) { ell(rnd(i, 1) * W, wy0 + rnd(i, 2) * (wy1 - wy0), 20 + rnd(i, 3) * 60, 6 + rnd(i, 3) * 20); c.fill(); }   // иней
  c.strokeStyle = '#07090e'; c.lineWidth = 12; for (let x = 0; x <= W; x += 160) { c.beginPath(); c.moveTo(x, wy0); c.lineTo(x, wy1); c.stroke(); } c.beginPath(); c.moveTo(0, 470); c.lineTo(W, 470); c.moveTo(0, wy0); c.lineTo(W, wy0); c.stroke();
  // дверь (в стене): свет из проёма
  c.fillStyle = '#ffe2f0'; c.fillRect(dx, gy - dh, dw, dh); const lk = Math.max(open, 0);
  c.fillStyle = `rgba(255,214,232,${.35 + .6 * lk})`; c.fillRect(dx, gy - dh, dw, dh);
  if (lk > .05) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(dx, 0, dx - 700, 0); g.addColorStop(0, `rgba(255,200,230,${.5 * lk})`); g.addColorStop(1, 'rgba(255,200,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(dx, gy - dh); c.lineTo(dx - 900, gy + 80); c.lineTo(dx - 900, gy + 330); c.lineTo(dx, gy); c.closePath(); c.fill(); c.restore(); }
  // створка: распахивается наружу (влево)
  const wp = dw * Math.cos(lerp(0, 1.25, open)); c.fillStyle = '#c9d8de'; c.strokeStyle = '#07090e'; c.lineWidth = 8; c.beginPath(); c.moveTo(dx, gy); c.lineTo(dx - wp * .9, gy + 18 * open); c.lineTo(dx - wp * .9, gy - dh - 12 * open); c.lineTo(dx, gy - dh); c.closePath(); c.globalAlpha = .55; c.fill(); c.globalAlpha = 1; c.stroke();
  c.strokeStyle = '#07090e'; c.lineWidth = 10; c.strokeRect(dx - 4, gy - dh - 4, dw + 8, dh + 8);
  // сугроб у порога + следы
  c.fillStyle = '#c8d6e6'; c.beginPath(); c.moveTo(0, gy + 40); c.quadraticCurveTo(500, gy - 40, dx - 80, gy + 8); c.lineTo(dx + dw + 80, gy + 8); c.quadraticCurveTo(1500, gy - 50, W, gy + 40); c.lineTo(W, gy + 130); c.lineTo(0, gy + 130); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(100,120,150,.4)'; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(dx + dw / 2 - 260 + i * 12 + (i % 2) * 40, 1080 - i * 22); c.lineTo(dx + dw / 2 - 240 + i * 12 + (i % 2) * 40, 1070 - i * 22); c.stroke(); }
  return { dx, dw, gy, dh, lk };
}

// ---- 48: мышь у дыры в шторе ----
export function mouseCurtain(t, lt) {
  const c = S.c; vg([[0, '#06080c'], [1, '#0c1018']]);
  // штора: тёмные складки; в ней рваная дырка, из дырки узкая полоска света
  const g = c.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, i % 2 ? '#1a1620' : '#0e0c12'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const gx = 960, gy2 = 560, k = eOut(clamp01((lt - .2) / 1.2)), hw = 36 + 56 * k;
  c.save(); c.beginPath(); c.moveTo(gx - hw, gy2 - 120); c.lineTo(gx + hw * .7, gy2 - 160); c.lineTo(gx + hw, gy2 + 90); c.lineTo(gx - hw * .6, gy2 + 140); c.closePath(); c.fillStyle = '#ffe0a0'; c.fill(); c.clip(); glow(gx, gy2, 420, '#fff0c0', .9); c.restore();
  c.strokeStyle = '#2a2430'; c.lineWidth = 6; c.beginPath(); c.moveTo(gx - hw, gy2 - 120); c.lineTo(gx + hw * .7, gy2 - 160); c.lineTo(gx + hw, gy2 + 90); c.lineTo(gx - hw * .6, gy2 + 140); c.closePath(); c.stroke();
  glow(gx, gy2, 700, '#ffc870', .25 * k);
  // мышь: серая, выглядывает снизу-слева, тянет ткань
  const mx = lerp(520, 800, eOut(clamp01((lt - .1) / .9))), my = 840 - 90 * eOut(clamp01((lt - .1) / .9)), tw = Math.sin(lt * 14) * .08, tail = Math.sin(t * 5) * 30;
  c.save(); c.translate(mx, my); c.rotate(-.35 + tw); c.fillStyle = '#8a8a92'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 130, 78, 0, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(120, -14, 70, 50, .2, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#d8a8b0'; c.beginPath(); c.arc(86, -70, 34, 0, TAU); c.fill(); c.strokeStyle = '#1b1b1f'; c.stroke(); c.fillStyle = '#8a8a92'; c.beginPath(); c.arc(86, -70, 28, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#1b1b1f'; ell(150, -26, 8, 8); c.fill(); c.fillStyle = '#e8a0a8'; ell(184, -8, 9, 7); c.fill(); c.strokeStyle = '#c8a0a8'; c.lineWidth = 6; c.beginPath(); c.moveTo(-124, 10); c.bezierCurveTo(-220, 30, -250, 80 + tail, -330, 70); c.stroke(); c.restore();
  motes(t, 400, 300, 1100, 500, { n: 20, a: .4, seed: 2 });
}

// ---- 50: бобовое растение крупно, рука Томаса тянется ----
export function beanMacro(t, lt, tt) {
  const c = S.c; vg([[0, '#2a0a24'], [1, '#52204a']]); glow(960, 120, 1200, '#ff80d0', .35); bokeh(t, 10, '#ff90d8', .12, 4);
  const sway = Math.sin(t * 1.3) * 6 + (lt > tt ? Math.exp(-(lt - tt) * 2) * Math.sin((lt - tt) * 22) * 10 : 0);
  c.strokeStyle = '#3f8a3a'; c.lineWidth = 30; c.lineCap = 'round'; c.beginPath(); c.moveTo(1180, 1100); c.bezierCurveTo(1160, 800, 1000, 600 + sway, 960 + sway, 380); c.stroke(); c.strokeStyle = '#7cc858'; c.lineWidth = 8; c.beginPath(); c.moveTo(1172, 1080); c.bezierCurveTo(1150, 800, 996, 610 + sway, 958 + sway, 390); c.stroke();
  const leaf = (x, y, L, a) => { c.save(); c.translate(x, y); c.rotate(a); const gg = c.createLinearGradient(0, -L * .4, 0, L * .4); gg.addColorStop(0, '#9be06a'); gg.addColorStop(1, '#2f8a34'); c.fillStyle = gg; c.strokeStyle = '#133a14'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * .25, -L * .45, L * .85, -L * .38, L, 0); c.bezierCurveTo(L * .85, L * .38, L * .25, L * .45, 0, 0); c.fill(); c.stroke(); c.strokeStyle = 'rgba(20,60,20,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(L * .92, 0); c.stroke(); c.restore(); };
  leaf(1100, 860, 380, -2.7 + sway * .002); leaf(1080, 700, 360, -.5 + sway * .003); leaf(1010, 560, 330, -2.4 + sway * .003); leaf(960 + sway, 400, 360, -1.0 + sway * .004); leaf(1170, 940, 300, -.2);
  // стручок
  c.fillStyle = '#6ec04a'; c.strokeStyle = '#133a14'; c.lineWidth = 5; c.beginPath(); c.ellipse(1250, 760, 120, 28, .9, 0, TAU); c.fill(); c.stroke();
  // рука Томаса (варежка, рукав синий-жёлтый): тянется медленно, касается листа
  const reach = eIO(clamp01((lt - .4) / (tt - .4)));
  const hx = lerp(100, 700, reach), hy = lerp(900, 520, reach) + (lt > tt ? Math.sin((lt - tt) * 5) * 4 : 0);
  arm(-300, 1200, hx, hy, 54, { sleeve: '#e0b020' });
  if (lt > tt) glow(hx + 90, hy - 30, 220, '#ffd0f0', .35);
}

// ---- 51: кость ребёнка размягчается (рахит) ----
export function bonesBend(t, lt) {
  const c = S.c; vg([[0, '#04121c'], [1, '#0a2638']]); bokeh(t, 6, '#2a7aa0', .12, 8);
  const k = eIO(clamp01((lt - 1.0) / 1.8)), pull = k * 130;
  const drawBone = (cx, cy, L, bend, col) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, a] of [[78, .18], [58, .32], [44, .9]]) { c.strokeStyle = rgba(col, a); c.lineWidth = w; c.beginPath(); c.moveTo(cx, cy - L / 2); c.quadraticCurveTo(cx - bend * 2, cy, cx, cy + L / 2); c.stroke(); }
    for (const sy of [-1, 1]) { c.fillStyle = rgba(col, .95); ell(cx - bend * .0 + (sy > 0 ? 0 : 0) - 24, cy + sy * L / 2, 50, 38); c.fill(); ell(cx + 24, cy + sy * L / 2, 50, 38); c.fill(); } c.restore(); };
  drawBone(560, 540, 600, 0, '#cfe8f8');   // взрослая — прямая
  drawBone(1360, 540, 600, pull, '#8ad0ff'); // детская — гнётся
  c.font = '64px Anton'; c.textAlign = 'center'; c.fillStyle = '#cfe8f8'; c.fillText('ADULT', 560, 940); c.fillStyle = '#8ad0ff'; c.fillText('CHILD', 1360, 940);
  if (lt > 2.2) { const a = clamp01((lt - 2.2) * 3); c.save(); c.globalAlpha = a; c.font = '150px Anton'; c.fillStyle = '#ffd23f'; c.strokeStyle = '#000'; c.lineWidth = 12; c.lineJoin = 'round'; c.strokeText('RICKETS', 960, 160); c.fillText('RICKETS', 960, 160); c.restore(); }
}
