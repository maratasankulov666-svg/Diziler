// Часть 3 (абзацы 50–74): Лена, побег в тележке, дорога, награда, охота, близкие провалы, сомнение, ферма. Правила: engine2/RULES.md.
import { W, H, TAU, S, clamp, lerp, eIO, eOut, rnd, spring, wobble, ballistic, ell, rr, rgba, mixC, stars, glow, darkness, contactShadow, puff, sparks, snow, motes, flat, pan, push, hero, outlined, pill, UI, countUp, fmt,
  OUT, IN, UIX, CAST, look, proj, card } from './kit.js';
import * as P from './props3.js';
const { lena, person, bubble, cabFront, sideRoad, cabHeads, walk, heroWalk } = P;

// интерполяция камеры комнаты: a,b — {x,y,z,f,yaw}, u 0..1
const cmix = (a, b, u) => { const r = {}; for (const k in a) r[k] = lerp(a[k], b[k], u); return r; };
const dolly = (lt, d, a, b) => cmix(a, b, eIO(clamp(lt / d)));
const badge = (x, y, R) => { const c = S.c; c.strokeStyle = '#2a2a2e'; c.lineWidth = Math.max(2, R * .06); c.beginPath(); c.moveTo(x - R * .3, y - R * 3.9); c.lineTo(x, y - R * 2.9); c.lineTo(x + R * .3, y - R * 3.9); c.stroke();
  c.fillStyle = '#f4f0e4'; c.strokeStyle = '#16181d'; c.lineWidth = Math.max(1.5, R * .05); rr(x - R * .4, y - R * 3.0, R * .8, R * .62, R * .06); c.fill(); c.stroke(); c.fillStyle = '#b3261e'; c.fillRect(x - R * .4, y - R * 3.0, R * .8, R * .16);
  c.fillStyle = '#16181d'; c.font = `${R * .2}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PRESS', x, y - R * 2.58); };
// тележка с бельём в 3D-комнате
const cart3 = (st, x, z, o = {}) => st.add(proj(x, 40, z)[2], () => IN.SP(x, 0, z, () => IN.laundryCart(0, 0, 1, { dir: o.dir || 1, wheel: o.wheel || 0, towels: o.towels ?? 1, t: S.t })));
// иконки «не хочу»
function noPanel(t, lt, ts, labels) {
  const c = S.c, g = c.createRadialGradient(960, 480, 100, 960, 480, 1100); g.addColorStop(0, '#2a3248'); g.addColorStop(1, '#0c1018'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const xs = [420, 960, 1500], draw = [
    (x, y) => { c.fillStyle = '#16181d'; rr(x - 70, y - 110, 140, 220, 24); c.fill(); c.fillStyle = '#9ad0ff'; rr(x - 58, y - 92, 116, 170, 12); c.fill(); c.fillStyle = '#f1e8dc'; c.beginPath(); c.arc(x, y - 20, 40, 0, TAU); c.fill(); c.fillStyle = '#16181d'; c.fillRect(x - 18, y - 28, 8, 8); c.fillRect(x + 10, y - 28, 8, 8); c.strokeStyle = '#16181d'; c.lineWidth = 5; c.beginPath(); c.arc(x, y - 12, 18, .2, Math.PI - .2); c.stroke(); },
    (x, y) => { c.fillStyle = '#f1e8dc'; c.beginPath(); c.arc(x, y, 90, 0, TAU); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#16181d'; c.beginPath(); c.arc(x - 30, y - 12, 9, 0, TAU); c.arc(x + 30, y - 12, 9, 0, TAU); c.fill(); c.fillStyle = '#ff8fb0'; c.beginPath(); c.arc(x, y + 34, 22, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(x, y - 92, 20, Math.PI, 0); c.stroke(); },
    (x, y) => { c.strokeStyle = '#ffd23f'; c.lineWidth = 22; c.beginPath(); c.arc(x, y + 30, 62, 0, TAU); c.stroke(); c.fillStyle = '#9ad8ff'; c.beginPath(); c.moveTo(x, y - 90); c.lineTo(x + 36, y - 56); c.lineTo(x, y - 22); c.lineTo(x - 36, y - 56); c.closePath(); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 5; c.stroke(); }];
  xs.forEach((x, i) => { const k = spring(lt, ts[i] - .35, 3, .45), y = 470; if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y);
    c.fillStyle = '#e8e2d2'; c.strokeStyle = '#16181d'; c.lineWidth = 8; c.beginPath(); c.arc(x, y, 200, 0, TAU); c.fill(); c.stroke(); draw[i](x, y);
    const u = eOut(clamp((lt - ts[i]) / .22)); if (u > 0) { c.strokeStyle = '#e0261f'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 160, y - 160); c.lineTo(lerp(x - 160, x + 160, u), lerp(y - 160, y + 160, u)); c.stroke(); const u2 = clamp((lt - ts[i] - .15) / .2); if (u2 > 0) { c.beginPath(); c.moveTo(x + 160, y - 160); c.lineTo(lerp(x + 160, x - 160, u2), lerp(y - 160, y + 160, u2)); c.stroke(); } }
    c.restore(); outlined(labels[i], x, 770, 70, { scale: k, fill: lt > ts[i] ? '#ff6a5a' : '#fff' }); });
}
// боковой служебный коридор (мир x: 0..3200, пол y=900, 228 px/м): лифт, охранницы с лапшой
function corridorSide(t, o = {}) {
  const c = S.c; c.fillStyle = '#8a8f86'; c.fillRect(-400, 120, 3800, 800);
  c.fillStyle = '#a8ad9e'; c.fillRect(-400, 220, 3800, 400); c.fillStyle = '#6a7566'; c.fillRect(-400, 620, 3800, 280); c.fillStyle = '#d8d2a0'; c.fillRect(-400, 616, 3800, 8);
  c.fillStyle = '#7a7d78'; c.fillRect(-400, 900, 3800, 260); c.fillStyle = '#e8c83a'; c.fillRect(-400, 905, 3800, 8);
  for (const [y, col] of [[150, '#b3262c'], [172, '#2f6fb5'], [194, '#c8c8c0']]) { c.fillStyle = col; c.fillRect(-400, y, 3800, 11); }
  for (let x = 100; x < 3300; x += 520) { c.fillStyle = '#d8dcd8'; rr(x - 110, 238, 220, 20, 6); c.fill(); glow(x, 262, 200, '#fff6d8', .22); }
  const door = (x, txt, col) => { c.fillStyle = col; c.strokeStyle = '#2a2e34'; c.lineWidth = 6; rr(x - 120, 420, 240, 480, 6); c.fill(); c.stroke(); c.fillStyle = '#e8e2d2'; c.fillRect(x - 80, 450, 160, 44); c.fillStyle = '#b3262c'; c.font = '28px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, 473); c.fillStyle = '#c0c4c8'; c.fillRect(x + 80, 680, 14, 40); };
  door(380, 'LAUNDRY', '#7a8088'); door(1020, 'STAFF ONLY', '#7a8088'); door(2480, 'B2', '#6a7078');
  if (o.lift !== false) { const lx = o.liftX ?? 1700; c.fillStyle = '#9aa0a8'; c.strokeStyle = '#2a2e34'; c.lineWidth = 6; rr(lx - 150, 400, 300, 500, 6); c.fill(); c.stroke(); c.fillStyle = '#7a8088'; c.fillRect(lx - 4, 404, 8, 492);
    c.fillStyle = '#0a0c10'; rr(lx - 60, 350, 120, 44, 6); c.fill(); c.fillStyle = '#5adc7a'; c.font = '34px Anton'; c.fillText('B1', lx, 373); c.fillStyle = '#c0c4c8'; rr(lx + 170, 620, 22, 56, 6); c.fill(); }
  contactShadow(0, 0, 0, 0, 0);
}
// куча полотенец спереди (рисуется поверх героя, спрятанного в тележке)
function towelPile(x, y, s, t, o = {}) { const c = S.c;
  for (let i = 0; i < 7; i++) { const tx = x + (i - 3) * 38 * s + rnd(i, 3) * 10, ty = y - (i % 2) * 14 * s - rnd(i, 4) * 8; c.fillStyle = ['#f4f2ec', '#e8ecf2', '#f0ebe0', '#dfe8ea'][i % 4]; c.strokeStyle = '#16181d'; c.lineWidth = 2.5; rr(tx - 36 * s, ty - 30 * s, 76 * s, 38 * s, 12 * s); c.fill(); c.stroke(); c.fillStyle = i % 3 ? '#4a76b8' : '#b8c3d4'; c.fillRect(tx - 28 * s, ty - 16 * s, 56 * s, 5 * s); } }
// лифт спереди: o.open 0..1 (двери), floor — число на табло
function liftFront(t, open, floor, o = {}) { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a3e44'); g.addColorStop(1, '#1a1c20'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#6a6e74'; c.fillRect(300, 120, 1320, 900); c.fillStyle = '#d8d2b8'; c.fillRect(340, 160, 1240, 820);
  c.fillStyle = '#8a8e94'; c.fillRect(340, 160, 1240, 90); c.fillStyle = '#0a0c10'; rr(880, 176, 160, 60, 8); c.fill(); c.fillStyle = '#ff9a3a'; c.font = '52px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(floor, 960, 208);
  c.fillStyle = '#b8bcc2'; c.fillRect(340, 250, 1240, 730); c.fillStyle = '#9aa0a8'; for (let i = 0; i < 8; i++) c.fillRect(340 + i * 155, 250, 3, 730);
  o.inside && o.inside();
  const dw = 620 * (1 - open); c.fillStyle = '#8a9098'; c.strokeStyle = '#2a2e34'; c.lineWidth = 6; c.fillRect(340, 250, dw, 730); c.strokeRect(340, 250, dw, 730); c.fillRect(1580 - dw, 250, dw, 730); c.strokeRect(1580 - dw, 250, dw, 730);
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(360, 250, Math.max(0, dw - 40), 730); }
// ночной двор за отелем (служебный выезд): стена с дверью, лампа, асфальт
function alley(t, o = {}) { const c = S.c; P.skyGrad('#03060e', '#10203a', 640); stars(t, 0, 0, W, 400, { n: 120, a: .8 });
  c.fillStyle = '#2a2428'; c.fillRect(0, 280, 760, 640); c.fillStyle = '#3a3034'; for (let y = 300; y < 900; y += 40) for (let x = (y / 40 % 2) * 40; x < 760; x += 80) c.fillRect(x, y, 76, 36);
  c.fillStyle = '#16181d'; rr(180, 520, 260, 400, 6); c.fill(); c.fillStyle = o.doorOpen ? '#f0d890' : '#3a2a22'; rr(190, 530, 240, 390, 4); c.fill(); if (o.doorOpen) glow(310, 700, 420, '#ffd890', .5);
  c.fillStyle = '#1a1c22'; c.fillRect(560, 420, 10, 60); c.fillRect(500, 410, 80, 14); glow(510, 440, 340, '#ffd890', .5);
  const g = c.createLinearGradient(0, 880, 0, H); g.addColorStop(0, '#2a2c34'); g.addColorStop(1, '#14161c'); c.fillStyle = g; c.fillRect(0, 880, W, 200); c.fillStyle = '#1a2a24'; c.fillRect(760, 560, 1160, 320);
  for (let i = 0; i < 9; i++) { c.fillStyle = '#0a1812'; ell(820 + i * 130, 560, 70, 110); c.fill(); } c.fillStyle = '#2a2c34'; c.fillRect(0, 880, W, 6); }
export function part3(X) {
  const { A, P0, PE, AT, fx, shot, resAt, noSubAt } = X;
  const p = P0;
  const sh = (t0, fn, o) => shot(t0, (lt, d, t) => fn(lt, d, t, a => a - t0), o);
  resAt(p(50), { day: 14, men: 1 });
  // ================= 50. Лена в дверях =================
  fx(p(50), 'amb:hall'); fx(p(50), 'mus', .3); fx(p(50) + .3, 'knock', -4);
  sh(p(50) - .1, (lt, d, t, r) => {   // номер, Лена вкатывает тележку, ты стоишь у кровати
    const u = eIO(clamp(lt / 2.4)), lx = lerp(-440, -150, u), ph = (lx + 440) / 119;
    IN.hotelSuite(t, { cam: dolly(lt, d, { x: -40, y: 150, z: -150, f: 1000 }, { x: -20, y: 150, z: -90, f: 1000 }), actors: st => {
      cart3(st, lx + 100, 230, { wheel: (lx + 440) / 7 });
      IN.personAt3(lx, 230, CAST.lena, { st, walk: u < 1 ? ph : null, facing: 1, mood: 'neutral', onDraw: i => badge(i.x, i.y, i.R) });
      IN.heroAt3(190, 330, { st, view: 'front', mood: 'worried', look: [-6, 0] }); } });
    pill(t, A('lena', 50) - .05, A('lena', 50) + 1.5, 560, 300, "I'M LENA", { bg: '#2f6fb5', size: 64, rot: -.04 });
  }, { tr: 'dip' });
  fx(p(50) + 2.2, 'step', -8); fx(p(50) + 2.6, 'cart', -6);
  fx(A('selfie', 50), 'ping', -5); fx(A('baby', 50), 'ping', -5); fx(A('marry', 50), 'ping', -5);
  sh(A('selfie', 50) - .7, (lt, d, t, r) => noPanel(t, lt, [r(A('selfie', 50)), r(A('baby', 50)), r(A('marry', 50))], ['SELFIE', 'BABY', 'MARRIAGE']));
  fx(A('story', 50), 'pop', -5);
  sh(A('story', 50) - .5, (lt, d, t, r) => {   // блокнот и ручка: хочу историю
    flat(lt, push(d, 960, 540, 1.0, 1.1), { hits: [r(A('story', 50))] }, () => {
      const c = S.c; c.fillStyle = '#6a4a30'; c.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.03)'; c.fillRect(0, i * 80, W, 80); }
      c.save(); c.translate(900, 560); c.rotate(-.05); c.fillStyle = 'rgba(0,0,0,.35)'; rr(-420, -300, 860, 620, 14); c.fill(); c.fillStyle = '#f6efd8'; c.strokeStyle = '#16181d'; c.lineWidth = 6; rr(-430, -310, 860, 620, 14); c.fill(); c.stroke();
      c.strokeStyle = '#7aa0d8'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-400, -230 + i * 56); c.lineTo(400, -230 + i * 56); c.stroke(); }
      c.fillStyle = '#16181d'; c.font = '120px Anton'; c.textAlign = 'left'; c.textBaseline = 'middle'; const k = clamp((lt - r(A('story', 50) - .3)) / 1.2); c.save(); c.beginPath(); c.rect(-400, -300, 800 * k, 300); c.clip(); c.fillText('THE STORY', -380, -150); c.restore();
      c.strokeStyle = '#e0261f'; c.lineWidth = 10; c.beginPath(); c.moveTo(-380, -80); c.lineTo(-380 + 760 * k, -80); c.stroke(); c.restore();
      const px = 900 - 400 + 800 * k - 60, py = 560 - 210; c.save(); c.translate(px, py); c.rotate(.9); c.fillStyle = '#2f6fb5'; rr(-14, -160, 28, 240, 10); c.fill(); c.fillStyle = '#e8e2d2'; c.fillRect(-14, -160, 28, 40); c.fillStyle = '#16181d'; c.beginPath(); c.moveTo(-10, 80); c.lineTo(10, 80); c.lineTo(0, 110); c.fill(); c.restore();
      badge(1500, 330 + 300, 240); });
  }, { tr: 'whip', dir: 1 });
  sh(A('guessing', 50) - .3, (lt, d, t) => {   // крупно: ты, кивок — «хочешь выбраться»
    IN.hotelSuite(t, { cam: dolly(lt, d, { x: 40, y: 130, z: -150, f: 1000 }, { x: 40, y: 135, z: -135, f: 1000 }), actors: st => IN.heroAt3(40, 40, { st, view: 'front', mood: lt < 1.2 ? 'worried' : 'determined', lean: Math.sin(lt * 3) * .025, look: [lt > 1 ? 8 : 0, 0] }) });
    if (lt > 1.6) pill(t, A('out', 50) - .1, A('out', 50) + 1.4, 1450, 250, 'OUT', { bg: UI.good, size: 80, rot: .04 });
  });
  fx(A('first', 50), 'whoosh', -6);
  sh(A('first', 50) - .15, (lt, d, t, r) => {   // воспоминание: две недели толпы, всем что-то нужно
    flat(lt, pan(d, 900, 1000), {}, () => OUT.motelLot(t, { crowd: 150, night: .45, curtain: 11 }));
    S.c.fillStyle = 'rgba(10,10,30,.25)'; S.c.fillRect(0, 0, W, H);
    pill(t, A('two', 50) - .3, 1e9, 960, 220, 'TWO WEEKS OF "PICK ME"', { bg: '#d8286a', size: 70, rot: -.02 });
  }, { tr: 'whip', dir: -1 });
  fx(A("doesn't", 50), 'hit', -6);
  sh(A("doesn't", 50) - .25, (lt, d, t, r) => {   // Лена с пустыми ладонями: ничего не просит
    IN.hotelSuite(t, { cam: dolly(lt, d, { x: -70, y: 140, z: -170, f: 1000 }, { x: -70, y: 145, z: -140, f: 1000 }), actors: st => {
      const k = eOut(clamp(lt / .5)); IN.personAt3(-70, 40, CAST.lena, { st, mood: 'neutral', armL: [-.9 * k - .15, .3 * k], armR: [.9 * k + .15, -.3 * k], onDraw: i => badge(i.x, i.y, i.R) }); } });
    outlined('NOTHING', W / 2, 190, 120, { fill: UI.key, scale: spring(t, A('anything', 50) - .1, 3, .4) });
  });
  fx(A('think', 50) - .1, 'heartbeat', -3);
  sh(A('so', 50) - .1, (lt, d, t) => {   // «Or so you think»: Лена косится в сторону, лёгкая улыбка
    IN.hotelSuite(t, { cam: dolly(lt, d, { x: -70, y: 130, z: -150, f: 1000 }, { x: -70, y: 134, z: -120, f: 1000 }), actors: st => IN.personAt3(-70, 40, CAST.lena, { st, mood: lt > 1 ? 'happy' : 'neutral', look: [lt > .8 ? 12 : 0, 0] }) });
    S.c.fillStyle = `rgba(20,0,10,${.25 * clamp(lt / 1.5)})`; S.c.fillRect(0, 0, W, H);
  }, { tr: 'dip' });
  // ================= 51. побег в тележке =================
  resAt(p(51), { day: 14 });
  fx(p(51), 'cart', -4); fx(p(51), 'amb:hall');
  sh(p(51) - .15, (lt, d, t, r) => {   // служебный этаж: Лена катит тележку к лифту
    const x = lerp(300, 1560, eIO(clamp(lt / (d - .3)))), ph = (x - 300) / 190;
    flat(lt, [[0, x - 100, 560, 1.1], [d, x + 80, 560, 1.0]], {}, () => { corridorSide(t, { liftX: 1700 });
      P.walker(t, x - 120, 900, 70, CAST.lena, ph * .9, { facing: 1, mood: 'neutral', k: .8, armL: [.7, .25], armR: [.7, .25] });
      IN.laundryCart(x + 20, 902, 3.2, { dir: 1, wheel: x / 7, t, towels: 1 }); });
    outlined('LAUNDRY CART', W / 2, 150, 70, { fill: '#fff' });
  }, { tr: 'whip', dir: 1 });
  fx(A('wet', 51) - .2, 'whoosh', -8);
  sh(A('wet', 51) - .35, (lt, d, t, r) => {   // крупно: полотенца, из-под них торчит панама; запах хлорки
    flat(lt, push(d, 900, 640, 1.0, 1.12), { hits: [r(A('wet', 51))] }, () => {
      corridorSide(t, { lift: false }); const c = S.c; IN.laundryCart(800, 930, 7.5, { dir: 1, towels: 1, t });
      c.save(); c.translate(760, 500); c.rotate(.04 * Math.sin(t * 2)); c.fillStyle = '#8c8a4e'; c.strokeStyle = '#16181d'; c.lineWidth = 5; c.beginPath(); c.moveTo(-80, 40); c.bezierCurveTo(-80, -70, 80, -70, 80, 40); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#2b2b26'; c.fillRect(-80, 5, 160, 20); c.restore();
      towelPile(780, 590, 3.2, t);
      for (let i = 0; i < 5; i++) { const ph = (t * .5 + i / 5) % 1; c.strokeStyle = `rgba(150,230,160,${.55 * (1 - ph)})`; c.lineWidth = 8; c.beginPath(); c.moveTo(500 + i * 120 + Math.sin(t * 3 + i) * 14, 420 - ph * 200); c.quadraticCurveTo(520 + i * 120, 360 - ph * 200, 490 + i * 120, 300 - ph * 200); c.stroke(); } });
    pill(t, A('bleach', 51) - .6, 1e9, 1500, 330, 'BLEACH', { bg: '#3a9a5a', size: 70, rot: .05 });
  });
  fx(A('service', 51) - .1, 'ping', -4); fx(A('service', 51) + .5, 'door', -6); fx(A('lift', 51), 'motor', -6);
  sh(A('service', 51) - .3, (lt, d, t, r) => {   // лифт: двери закрываются, вниз
    const open = 1 - eIO(clamp((lt - .4) / .8)); const fl = lt < 1.5 ? 'B1' : lt < 2.2 ? '0' : lt < 3 ? '-1' : 'S2';
    liftFront(t, open, fl, { inside: () => { lena(t, 800, 960, 120, { mood: 'neutral', armL: [.9, .3], armR: [.9, .3] }); IN.laundryCart(1130, 962, 4.3, { dir: -1, towels: 1, t }); } });
  }, { tr: 'dip' });
  fx(A('guards', 51) - .1, 'step', -8);
  sh(A('past', 51) - .2, (lt, d, t, r) => {   // две охранницы едят лапшу, тележка проезжает мимо
    const x = lerp(250, 2300, eIO(clamp(lt / (d + .2)))), g1 = 1250, g2 = 1560;
    flat(lt, [[0, 600, 560, 1.0], [d, 1700, 560, 1.0]], {}, () => { corridorSide(t, { lift: false });
      [[g1, -1], [g2, 1]].forEach(([gx, fc], i) => { const lift = Math.sin(t * 1.6 + i) * .5 + .5, R = 70;
        person(t, gx, 900, R, i ? IN.LOOKS.guard2 : IN.LOOKS.guard, { facing: fc, look: [0, R * .2], armL: [-.2, 1.9], armR: [.2, lerp(-1.8, -3.0, lift)], i: i + 3 });
        IN.noodleCup(gx - fc * R * .55, 900 - R * 3.1, 3.2, { t: t + i }); });
      P.walker(t, x - 120, 900, 70, CAST.lena, x / 190, { facing: 1, mood: 'neutral', k: .8, armL: [.7, .25], armR: [.7, .25] });
      IN.laundryCart(x + 20, 902, 3.2, { dir: 1, wheel: x / 7, t, towels: 1 }); });
    pill(t, A('never', 51) - .3, 1e9, 960, 170, 'NEVER LOOK UP', { bg: '#3a3d44', size: 60 });
  }, { tr: 'whip', dir: 1 });
  fx(A('truck', 51) - .3, 'engine_start', -6); fx(A('truck', 51) + .8, 'thud', -5);
  sh(A('into', 51) - .2, (lt, d, t, r) => {   // двор: Лена опрокидывает тележку, ты перебираешься в кузов пикапа
    const u = clamp((lt - .5) / 1.3), hx = lerp(560, 1250, eIO(u)), hy = 880 - Math.sin(u * Math.PI) * 190;
    flat(lt, pan(d, 880, 1000, 540, 1.1, 1.05), {}, () => { alley(t, { doorOpen: true });
      IN.laundryCart(540, 900, 3.0, { dir: 1, towels: 1, t, tilt: -.25 * eOut(clamp(lt / .5)) });
      OUT.pickup(t, 1450, 892, 1.9, { v: 0 });
      lena(t, 760, 900, 78, { facing: 1, mood: 'worried', look: [10, 0], armL: [.4, .1], armR: [1.2, .3] });
      hero(hx, hy, 62, { view: 'side', facing: 1, mood: 'scared', lamp: false, legL: [.3 * Math.sin(u * 9), .2], legR: [-.3 * Math.sin(u * 9), .2] }); });
  }, { tr: 'dip' });
  fx(A('gone', 51) - .1, 'engine', -4); fx(A('gone', 51), 'whoosh', -3);
  sh(A('gone', 51) - .2, (lt, d, t) => { OUT.roadNight(t, { speed: 12 + lt * 6 }); }, { tr: 'whip', dir: 1 });
  // ================= 52. кассета =================
  resAt(p(52), { day: 15 });
  fx(p(52), 'amb:calm'); fx(p(52), 'engine', -10);
  const cab = (t, o) => cabFront(t, o);
  sh(p(52) - .1, (lt, d, t) => flat(lt, push(d, 960, 540, 1.0, 1.1), {}, () => cab(t, { night: .85, speed: 16, hero: { mood: 'neutral', look: [8, 0] }, lena: { mood: 'neutral', look: [-8, 0] } })), { tr: 'dip' });   // ночная кабина, кофе и собачка на зеркале
  fx(A('cassette', 52), 'click', -4); fx(A('song', 52), 'ping', -6);
  sh(A('cassette', 52) - .3, (lt, d, t, r) => {   // магнитола: кассета застряла, одна песня
    flat(lt, push(d, 960, 600, 1.0, 1.25), {}, () => { const c = S.c; c.fillStyle = '#14141a'; c.fillRect(0, 0, W, H); glow(960, 560, 700, '#ff9a3a', .25);
      c.fillStyle = '#2a2a32'; c.strokeStyle = '#0a0a0e'; c.lineWidth = 8; rr(460, 360, 1000, 360, 24); c.fill(); c.stroke(); c.fillStyle = '#0a0a0e'; rr(560, 450, 520, 100, 10); c.fill();
      c.fillStyle = '#e8c27a'; rr(580, 462, 480, 76, 6); c.fill(); for (const cx of [660, 980]) { c.save(); c.translate(cx, 500); c.rotate(t * 3); c.fillStyle = '#2a2a32'; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); c.fillStyle = '#e8c27a'; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.fillRect(-3, -26, 6, 14); } c.restore(); }
      c.fillStyle = '#c8312b'; c.fillRect(1120, 470, 70, 60); c.fillStyle = '#fff'; c.font = '30px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EJECT', 1155, 500); c.strokeStyle = '#ff5a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(1150, 640); c.lineTo(1230, 640); c.stroke();
      for (let i = 0; i < 5; i++) { const ph = (t * .5 + i / 5) % 1; c.fillStyle = `rgba(255,220,140,${1 - ph})`; c.font = '90px Anton'; c.fillText(i % 2 ? '♪' : '♫', 1020 + i * 80 + Math.sin(t * 3 + i) * 20, 330 - ph * 220); } });
    pill(t, A('stuck', 52) - .1, 1e9, 1450, 220, 'STUCK', { bg: '#c8312b', size: 70, rot: .04 });
  }, { tr: 'whip', dir: 1 });
  fx(A('midnight', 52), 'hit', -6);
  sh(A('over', 52) - .2, (lt, d, t, r) => {   // полночь: ты подпеваешь, ноты летают
    flat(lt, push(d, 700, 560, 1.15, 1.35), {}, () => { cab(t, { night: .9, speed: 16, glow: { x: 1000, y: 800, col: '#ff9a3a', a: .25 }, hero: { mood: 'happy', look: [10, 0] }, lena: { mood: 'happy', look: [-10, 0] } }); const c = S.c;
      for (let i = 0; i < 6; i++) { const ph = (t * .45 + i / 6) % 1; c.fillStyle = `rgba(255,220,140,${1 - ph})`; c.font = '80px Anton'; c.textAlign = 'center'; c.fillText(i % 2 ? '♪' : '♫', 600 + i * 90 + Math.sin(t * 3 + i) * 20, 330 - ph * 160); } });
    pill(t, A('midnight', 52) - .1, 1e9, 960, 190, '00:00', { bg: '#1a2a4a', size: 80, rot: -.02 });
  });
  fx(A('sunrise', 52), 'sparkle', -6);
  sh(A('sunrise', 52) - .3, (lt, d, t, r) => {   // рассвет: поёшь ужасно, Лена хохочет
    const k = eOut(clamp(lt / 2));
    flat(lt, [[0, 960, 540, 1.0], [d, 1000, 560, 1.2]], { hits: [r(A('laughing', 52))] }, () => cab(t, { night: lerp(.7, 0, k), warm: lerp(.2, 1, k), speed: 16, hero: { mood: 'happy', look: [10, 0], tilt: Math.sin(t * 8) * .05 }, lena: { mood: 'happy', tilt: Math.sin(t * 11) * .08, lean: Math.sin(t * 11) * .03 } }));
    pill(t, A('badly', 52) - .1, A('badly', 52) + 1.4, 1450, 230, 'BADLY', { bg: UI.hot, size: 70, rot: .05 });
  });
  fx(A('pull', 52), 'engine', -6); fx(A('pull', 52) + .8, 'thud', -6);
  sh(A('pull', 52) - .6, (lt, d, t, r) => {   // пикап тормозит и съезжает на обочину
    const x = lerp(700, 1300, eOut(clamp(lt / (d - .2)))), sp = 14 * (1 - eOut(clamp(lt / (d - .2))));
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.0]], {}, () => { sideRoad(t, { tod: 'dawn', trav: lt * 14 * (1 - .8 * eOut(clamp(lt / d))), truck: { x: 960, v: sp, brake: clamp(lt / 1.5) } }); cabHeads(t, 960, 1.7, { lena: 'happy', hero: 'happy' }); });
  }, { tr: 'whip', dir: 1 });
  // ================= 53. девять дней =================
  resAt(p(53), { day: 15 }); resAt(A('nine', 53), { day: 23 });
  fx(p(53), 'engine', -10);
  sh(p(53) - .1, (lt, d, t) => {   // девять дней: пикап по просёлку, календарь
    flat(lt, push(d, 960, 540, 1.0, 1.05), {}, () => { sideRoad(t, { tod: 'day', speed: 16, truck: { s: 1.7 } }); cabHeads(t, 960, 1.7); });
    for (let i = 0; i < 9; i++) { const k = spring(t, A('nine', 53) + .0 + i * .18 - .5, 3, .5); if (k > 0) { S.c.save(); S.c.translate(560 + i * 100, 150); S.c.scale(k, k); S.c.fillStyle = '#f6efd8'; S.c.strokeStyle = '#16181d'; S.c.lineWidth = 5; rr(-40, -40, 80, 80, 12); S.c.fill(); S.c.stroke(); S.c.fillStyle = '#16181d'; S.c.font = '56px Anton'; S.c.textAlign = 'center'; S.c.textBaseline = 'middle'; S.c.fillText(String(i + 1), 0, 4); S.c.restore(); } }
  });
  fx(A('empty', 53), 'door', -8);
  sh(A('back', 53) - .1, (lt, d, t) => {   // пустые мотели вечером, пикап на парковке
    flat(lt, pan(d, 900, 1000), {}, () => { const r = OUT.motelLot(t, { crowd: 0, night: .55, curtain: 5 }); OUT.pickup(t, 1250, 1000, 1.5, { v: 0, lights: true }); });
    pill(t, A('empty', 53), 1e9, 960, 200, 'EMPTY MOTELS', { bg: '#3a3d44', size: 70 });
  }, { tr: 'whip', dir: 1 });
  fx(A('hoodie', 53), 'pop', -5);
  sh(A('hoodie', 53) - .4, (lt, d, t, r) => {   // Лена протягивает огромную толстовку
    IN.motelRoom(t, { cam: { x: 0, y: 140, z: -140, f: 1000 }, actors: st => {
      IN.personAt3(-110, 90, CAST.lena, { st, facing: 1, mood: 'happy', armR: [1.3, .1], armL: [-.15, 0] });
      IN.heroAt3(90, 100, { st, view: 'front', mood: 'happy', armL: [.5, .3], armR: [.6, -.2], look: [-6, 0] }); } });
    const k = spring(t, A('hoodie', 53) - .2, 3, .5), c = S.c; c.save(); c.translate(960, 700); c.scale(k, k); c.fillStyle = '#7a8088'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); c.moveTo(-110, -150); c.lineTo(110, -150); c.lineTo(250, 60); c.lineTo(160, 90); c.lineTo(110, -10); c.lineTo(110, 240); c.lineTo(-110, 240); c.lineTo(-110, -10); c.lineTo(-160, 90); c.lineTo(-250, 60); c.closePath(); c.fill(); c.stroke(); c.restore();
    pill(t, A('sizes', 53) - .2, 1e9, 1450, 230, '2 SIZES TOO BIG', { bg: '#7a8088', size: 56, rot: .04 });
  });
  fx(A('night', 53), 'amb:night', -8);
  sh(A('night', 53) - .3, (lt, d, t, r) => {   // ночью говорите до рассвета
    const k = clamp(lt / (d - .2));
    flat(lt, push(d, 960, 540, 1.0, 1.12), {}, () => cab(t, { night: lerp(.9, .1, k), warm: lerp(0, .9, k), speed: 14, hero: { mood: 'happy', look: [8, 0], tilt: Math.sin(t * 1.5) * .03 }, lena: { mood: 'neutral', look: [-8, 0] } }));
    const c = S.c; bubble(560, 250, 380, 120, lt % 3 < 1.5 ? 'AND THEN...' : '...', { tail: [700, 380], size: 50, a: 1 });
  });
  fx(A('strangers', 53), 'sparkle', -6);
  sh(A('strangers', 53) - .5, (lt, d, t) => {   // вы уже не чужие: две головы близко
    flat(lt, [[0, 960, 480, 1.4], [d, 960, 470, 1.55]], {}, () => cab(t, { night: 0, warm: .8, speed: 14, hero: { mood: 'happy', look: [14, 0], tilt: .05 }, lena: { mood: 'happy', look: [-14, 0], tilt: -.05 } }));
  });
  // ================= 54. одна шутка =================
  resAt(p(54), { day: 23 });
  fx(p(54), 'amb:calm');
  sh(p(54) - .1, (lt, d, t) => {   // Лена с одним пальцем: одна шутка
    flat(lt, [[0, 1100, 480, 1.5], [d, 1100, 470, 1.65]], {}, () => cab(t, { night: 0, speed: 16, hero: { mood: 'neutral' }, lena: { mood: 'happy', armR: [2.6, .2], look: [-6, 0] } }));
    pill(t, A('exactly', 54) - .1, 1e9, 1300, 230, 'ONE JOKE', { bg: UI.key, fg: '#16181d', size: 80, rot: -.03 });
  }, { tr: 'dip' });
  fx(A('potatoes', 54), 'pop', -5);
  sh(A('worry', 54) - .3, (lt, d, t) => {   // шутка про картошку
    flat(lt, [[0, 1150, 480, 1.5], [d, 1150, 470, 1.6]], {}, () => { cab(t, { night: 0, speed: 16, hero: { mood: 'neutral' }, lena: { mood: 'happy', look: [-6, 0] } }); });
    bubble(1400, 300, 560, 220, "WORST CASE, WE'LL LIVE ON POTATOES", { tail: [1290, 430], size: 56 });
  });
  fx(A('groan', 54), 'groan', -4);
  sh(A('time', 54) - .2, (lt, d, t) => {   // ты стонешь
    flat(lt, [[0, 700, 520, 1.5], [d, 700, 520, 1.62]], { hits: [A('groan', 54) - A('time', 54) + .2] }, () => cab(t, { night: 0, speed: 16, hero: { mood: 'tired', tilt: -.08, look: [0, -4] }, lena: { mood: 'happy' } }));
    outlined('UGH', 560, 250, 150, { fill: UI.hot, rot: -.08, scale: spring(t, A('groan', 54), 3, .4) });
  });
  fx(A('grins', 54), 'sparkle', -6);
  sh(A('grins', 54) - .5, (lt, d, t) => {   // она ухмыляется
    flat(lt, [[0, 1250, 480, 1.7], [d, 1250, 480, 1.85]], {}, () => cab(t, { night: 0, speed: 16, hero: { mood: 'tired' }, lena: { mood: 'happy', look: [-8, 0] } }));
  });
  sh(A('nine', 54) - .4, (lt, d, t) => {   // на девятый день ты говоришь концовку, она обижается
    flat(lt, push(d, 960, 520, 1.1, 1.25), {}, () => { cab(t, { night: 0, speed: 16, hero: { mood: 'happy', look: [8, 0] }, lena: { mood: 'worried', look: [-6, -4], armR: [2.5, .6], tilt: -.08 } }); });
    bubble(560, 250, 460, 170, 'WE\'LL LIVE ON POTATOES!', { tail: [680, 360], size: 52 });
  });
  // ================= 55. стрижка =================
  resAt(p(55), { day: 18 });
  fx(p(55), 'amb:calm');
  const bath = (t, o = {}) => { const c = S.c; c.fillStyle = '#cfe0dc'; c.fillRect(0, 0, W, H); c.strokeStyle = '#a8c0ba'; c.lineWidth = 3; for (let x = 0; x < W; x += 120) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 800); c.stroke(); } for (let y = 0; y < 800; y += 120) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.fillStyle = '#7a6a58'; c.fillRect(0, 800, W, 280); c.fillStyle = '#e8ecef'; c.strokeStyle = '#16181d'; c.lineWidth = 6; rr(1300, 430, 440, 70, 20); c.fill(); c.stroke(); c.fillRect(1480, 500, 80, 300); c.strokeRect(1480, 500, 80, 300); rr(1400, 800, 280, 14, 4); c.fill(); c.fillStyle = '#9aa0a8'; c.fillRect(1500, 380, 40, 60);
    c.fillStyle = '#d8dcd8'; c.strokeStyle = '#6a6e74'; c.lineWidth = 12; rr(1180, 70, 560, 300, 20); c.fill(); c.stroke(); const g = c.createLinearGradient(1180, 70, 1740, 370); g.addColorStop(0, '#e8f2f6'); g.addColorStop(1, '#a8bcc4'); c.fillStyle = g; rr(1196, 86, 528, 268, 14); c.fill(); };
  const stool = (x, y) => { const c = S.c; c.fillStyle = '#8a5a30'; c.strokeStyle = '#16181d'; c.lineWidth = 5; rr(x - 110, y, 220, 30, 8); c.fill(); c.stroke(); c.fillRect(x - 90, y + 30, 14, 100); c.fillRect(x + 76, y + 30, 14, 100); };
  const scissors = (x, y, a, t) => { const c = S.c, o = Math.abs(Math.sin(t * 9)) * .35; c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#c0c4c8'; c.lineWidth = 9; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(70 * Math.cos(o * s), -70 * Math.sin(o * s) * -1 - 70 * .0); c.stroke(); } c.strokeStyle = '#e07a1a'; c.lineWidth = 12; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(-26, s * 22, 24, 15, 0, 0, TAU); c.stroke(); } c.restore(); };
  const curls = (t, x0, y0, t0) => { const c = S.c; for (let i = 0; i < 14; i++) { const u = t - t0 - i * .12; if (u < 0) continue; const y = y0 + 0.5 * 1500 * u * u, x = x0 + Math.sin(i * 5) * 40 + u * (i % 2 ? 60 : -60); if (y > 1000) continue; c.strokeStyle = '#4a2a1a'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 12, t * 3 + i, t * 3 + i + 4.4); c.stroke(); } };
  sh(p(55) - .1, (lt, d, t, r) => {   // мотельная ванная: табурет, полотенце на шее, кухонные ножницы
    flat(lt, push(d, 900, 540, 1.0, 1.1), {}, () => { bath(t); stool(760, 840); hero(760, 840, 130, { view: 'front', mood: 'worried', lamp: false });
      const c = S.c; c.fillStyle = '#f4f2ec'; c.strokeStyle = '#16181d'; c.lineWidth = 5; c.beginPath(); c.moveTo(620, 470); c.quadraticCurveTo(760, 560, 900, 470); c.lineTo(960, 640); c.lineTo(560, 640); c.closePath(); c.fill(); c.stroke();
      lena(t, 1080, 900, 135, { facing: -1, mood: 'neutral', armL: [-1.9, -.4], armR: [.3, 0] }); scissors(840 + Math.sin(t * 4) * 8, 360, -.5, t); });
    pill(t, A('four', 55) - .2, A('four', 55) + 1.5, 1450, 700, 'DAY FOUR', { bg: '#2f6fb5', size: 64, rot: .03 });
  }, { tr: 'dip' });
  fx(A('scissors', 55), 'click', -4); [0, .45, .9, 1.35].forEach(k => fx(A('scissors', 55) + k, 'click', -8));
  sh(A('curls', 55) - .5, (lt, d, t, r) => {   // кудри падают в раковину
    flat(lt, push(d, 1500, 640, 1.2, 1.5), {}, () => { bath(t); curls(t, 1500, 120, p(55) + 0 + (A('curls', 55) - .5 - p(55))); const c = S.c; for (let i = 0; i < 8; i++) { c.strokeStyle = '#4a2a1a'; c.lineWidth = 7; c.beginPath(); c.arc(1470 + i * 14, 430 - (i % 3) * 8, 14, 0, 4.4); c.stroke(); } scissors(1300, 220, .6, t); });
  }, { tr: 'whip', dir: 1 });
  fx(A('still', 55), 'hit', -8);
  sh(A('hold', 55) - .2, (lt, d, t) => {   // «Hold still» — Лена крупно, язык, сосредоточенность
    IN.motelRoom(t, { cam: dolly(lt, d, { x: 0, y: 130, z: -150, f: 1000 }, { x: 0, y: 134, z: -130, f: 1000 }), actors: st => IN.personAt3(0, 40, CAST.lena, { st, mood: 'determined', look: [0, 6], lean: Math.sin(lt * 5) * .02 }) });
    outlined('HOLD STILL', W / 2, 190, 110, { fill: '#fff', scale: spring(t, A('hold', 55), 3, .4) });
  });
  fx(A('crooked', 55), 'hit', -5);
  sh(A('crooked', 55) - .8, (lt, d, t, r) => {   // зеркало: кривая стрижка
    flat(lt, push(d, 960, 520, 1.0, 1.12), {}, () => { const c = S.c; bath(t); c.fillStyle = '#b8ccd4'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8f2f6'; rr(300, 60, 1320, 880, 30); c.fill(); c.strokeStyle = '#6a6e74'; c.lineWidth = 20; c.stroke();
      hero(960, 1100, 150, { view: 'front', mood: 'happy', lamp: false }); c.strokeStyle = '#3a1f10'; c.lineWidth = 16; c.lineCap = 'round'; const hy = 1100 - 150 * 4.95 + 30;
      for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(810, hy + i * 18); c.quadraticCurveTo(740 - i * 14, hy + 10 + i * 18, 760 - i * 8, hy + 60 + i * 20); c.stroke(); }
      for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(1110, hy + i * 18); c.quadraticCurveTo(1150, hy + 6 + i * 18, 1135, hy + 30 + i * 18); c.stroke(); } });
    pill(t, A('crooked', 55) - .1, 1e9, 1400, 200, 'CROOKED', { bg: UI.hot, size: 80, rot: .05 });
  }, { tr: 'flash' });
  fx(A('perfect', 55), 'sparkle', -4);
  sh(A('stranger', 55) - .4, (lt, d, t) => {   // «Perfect»: улыбка, Лена показывает большой палец
    flat(lt, [[0, 900, 560, 1.1], [d, 900, 560, 1.2]], {}, () => { bath(t); hero(800, 960, 150, { view: 'front', mood: 'happy', lamp: false }); lena(t, 1150, 980, 150, { facing: -1, mood: 'happy', armR: [2.7, .1], armL: [-.15, 0] }); });
    outlined('PERFECT', W / 2, 190, 130, { fill: UI.key, rot: -.03, scale: spring(t, A('perfect', 55), 3, .4) });
  });
}
