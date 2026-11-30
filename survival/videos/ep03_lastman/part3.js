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
  xs.forEach((x, i) => { const k = spring(lt, i ? ts[i] - .35 : 0, 5, .45), y = 470; if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y);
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
  const cab = (t, o) => cabFront(t, o);
  // ================= 52. кассета =================
  resAt(p(52), { day: 15 });
  fx(p(52), 'amb:calm'); fx(p(52), 'engine', -10);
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
  resAt(p(55), { day: 23 });
  fx(p(55), 'amb:calm');
  const bath = (t, o = {}) => { const c = S.c; c.fillStyle = '#cfe0dc'; c.fillRect(0, 0, W, H); c.strokeStyle = '#a8c0ba'; c.lineWidth = 3; for (let x = 0; x < W; x += 120) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 800); c.stroke(); } for (let y = 0; y < 800; y += 120) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.fillStyle = '#7a6a58'; c.fillRect(0, 800, W, 280); c.fillStyle = '#e8ecef'; c.strokeStyle = '#16181d'; c.lineWidth = 6; rr(1300, 430, 440, 70, 20); c.fill(); c.stroke(); c.fillRect(1480, 500, 80, 300); c.strokeRect(1480, 500, 80, 300); rr(1400, 800, 280, 14, 4); c.fill(); c.fillStyle = '#9aa0a8'; c.fillRect(1500, 380, 40, 60);
    c.fillStyle = '#d8dcd8'; c.strokeStyle = '#6a6e74'; c.lineWidth = 12; rr(1180, 70, 560, 300, 20); c.fill(); c.stroke(); const g = c.createLinearGradient(1180, 70, 1740, 370); g.addColorStop(0, '#e8f2f6'); g.addColorStop(1, '#a8bcc4'); c.fillStyle = g; rr(1196, 86, 528, 268, 14); c.fill(); };
  const stool = (x, y) => { const c = S.c; c.fillStyle = '#8a5a30'; c.strokeStyle = '#16181d'; c.lineWidth = 5; rr(x - 110, y, 220, 30, 8); c.fill(); c.stroke(); c.fillRect(x - 90, y + 30, 14, 100); c.fillRect(x + 76, y + 30, 14, 100); };
  const scissors = (x, y, a, t) => { const c = S.c, o = Math.abs(Math.sin(t * 9)) * .35; c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#c0c4c8'; c.lineWidth = 9; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(70 * Math.cos(o * s), -70 * Math.sin(o * s) * -1 - 70 * .0); c.stroke(); } c.strokeStyle = '#e07a1a'; c.lineWidth = 12; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(-26, s * 22, 24, 15, 0, 0, TAU); c.stroke(); } c.restore(); };
  const curls = (t, x0, y0, t0) => { const c = S.c; for (let i = 0; i < 14; i++) { const u = t - t0 - i * .12; if (u < 0) continue; const y = y0 + 0.5 * 1500 * u * u, x = x0 + Math.sin(i * 5) * 40 + u * (i % 2 ? 60 : -60); if (y > 1000) continue; c.strokeStyle = '#4a2a1a'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 12, t * 3 + i, t * 3 + i + 4.4); c.stroke(); } };
  sh(p(55) - .1, (lt, d, t, r) => {   // мотельная ванная: табурет, полотенце на шее, кухонные ножницы
    flat(lt, push(d, 900, 540, 1.0, 1.1), {}, () => { bath(t); stool(760, 880); hero(760, 880, 105, { view: 'front', mood: 'worried', lamp: false });
      const c = S.c; c.fillStyle = '#f4f2ec'; c.strokeStyle = '#16181d'; c.lineWidth = 5; c.beginPath(); c.moveTo(680, 540); c.quadraticCurveTo(760, 600, 840, 540); c.lineTo(900, 680); c.lineTo(620, 680); c.closePath(); c.fill(); c.stroke();
      lena(t, 1080, 940, 110, { facing: -1, mood: 'neutral', armL: [-1.9, -.4], armR: [.3, 0] }); scissors(850 + Math.sin(t * 4) * 8, 430, -.5, t); });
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
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.06]], {}, () => { bath(t); hero(800, 1040, 150, { view: 'front', mood: 'happy', lamp: false }); lena(t, 1150, 1060, 150, { facing: -1, mood: 'happy', armR: [2.7, .1], armL: [-.15, 0] }); });
    outlined('PERFECT', W / 2, 190, 130, { fill: UI.key, rot: -.03, scale: spring(t, A('perfect', 55), 3, .4) });
  });
  // ================= 56. чёрный телефон =================
  fx(p(56) - 1.6, 'hit', -6); noSubAt(p(56) - 1.7, p(56) - .1); resAt(p(56), { day: 24 });
  shot(p(56) - 1.7, (lt, d, t) => card(t, lt, d, 'DAY 24', 'NIGHT 10', null), { tr: 'dip' });
  fx(p(56), 'amb:night', -8); fx(A('buzzes', 56), 'buzz', -3);
  sh(p(56) - .1, (lt, d, t, r) => {   // ночь, стоянка; Лена спит, у тебя в куртке вибрирует
    const b = lt > r(A('buzzes', 56)) ? Math.sin(lt * 90) * 3 : 0;
    flat(lt, push(d, 960, 540, 1.0, 1.15), {}, () => cab(t, { night: .95, speed: 0, hero: { mood: lt > r(A('buzzes', 56)) ? 'scared' : 'tired', asleep: lt < r(A('buzzes', 56)), lean: b * .01 }, lena: { asleep: true } }));
  });
  fx(A('phone', 56), 'pop', -5);
  sh(A('phone', 56) - .3, (lt, d, t, r) => {   // чужой дешёвый чёрный телефон в варежке
    flat(lt, push(d, 960, 560, 1.0, 1.2), {}, () => { const c = S.c; c.fillStyle = '#05070c'; c.fillRect(0, 0, W, H); glow(960, 560, 500, '#4a7ab8', .25);
      c.fillStyle = '#f4f8f9'; c.strokeStyle = '#16181d'; c.lineWidth = 6; rr(740, 880, 440, 260, 100); c.fill(); c.stroke(); IN.burnerPhone(960, 900, 7, { buzz: true, t }); });
    pill(t, A('your', 56), 1e9, 1450, 220, 'NOT YOURS', { bg: UI.hot, size: 70, rot: .04 });
  }, { tr: 'whip', dir: 1 });
  sh(A('dinner', 56) - .6, (lt, d, t) => {   // за ужином его не было
    IN.diner(t, { cam: { x: 0, y: 150, z: -180, f: 1000 }, actors: st => { IN.heroAt3(90, 200, { st, view: 'back' }); IN.personAt3(-70, 200, CAST.lena, { st, back: true }); } });
    pill(t, A('dinner', 56) - .3, 1e9, 960, 200, 'AT DINNER: POCKET EMPTY', { bg: '#3a3d44', size: 60 });
  });
  // ================= 57. «I know what you are» =================
  resAt(p(57), { day: 24 });
  fx(A('message', 57), 'ping', -4); fx(A('know', 57), 'hit', -3);
  sh(p(57) - .1, (lt, d, t, r) => UIX.phoneScreen(t, lt, { dark: true, title: '(no name)', buzz: .2, msgs: [{ at: r(A('know', 57)) - .3, text: 'I know what you are.', from: 'x' }] }));
  sh(A('sleeps', 57) - .4, (lt, d, t) => {   // Лена спит, экран освещает её лицо синим
    flat(lt, push(d, 1220, 520, 1.1, 1.5), {}, () => cab(t, { night: .95, speed: 0, glow: { x: 1220, y: 520, r: 380, col: '#6aa8ff', a: .55 }, hero: { mood: 'scared', look: [0, 6] }, lena: { asleep: true } }));
  }, { tr: 'dip' });
  // ================= 58. три силы =================
  resAt(p(58), { day: 25 });
  fx(p(58), 'riser', -6, 2);
  const zones = [['GOVERNMENT', '#d8302a', 380, 330], ['PHARMA', '#e8a020', 1500, 360], ['CHURCH', '#a050d0', 1150, 880]];
  sh(p(58) - .1, (lt, d, t, r) => {   // карта: три красных зоны сходятся на точке
    const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2a3a'); g.addColorStop(1, '#0c1620'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(120,160,200,.18)'; c.lineWidth = 2; for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo(i * 100, 0); c.lineTo(i * 100, H); c.stroke(); c.beginPath(); c.moveTo(0, i * 60); c.lineTo(W, i * 60); c.stroke(); }
    c.fillStyle = '#2a4a5a'; c.beginPath(); c.moveTo(300, 380); c.bezierCurveTo(600, 250, 1100, 300, 1500, 350); c.bezierCurveTo(1700, 500, 1620, 700, 1400, 820); c.bezierCurveTo(1100, 900, 700, 860, 440, 760); c.bezierCurveTo(260, 640, 240, 480, 300, 380); c.fill();
    const cx = 960, cy = 590; zones.forEach(([nm, col, x, y], i) => { const k = eOut(clamp((lt - .3 - i * .5) / 1.8)), zx = lerp(x, cx, k * .75), zy = lerp(y, cy, k * .75), rad = lerp(260, 110, k);
      c.save(); c.globalAlpha = .55; glow(zx, zy, rad * 1.5, col, .8); c.restore(); c.fillStyle = rgba(col, .3); c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.arc(zx, zy, rad, 0, TAU); c.fill(); c.stroke(); });
    c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(cx, cy, 16 + Math.sin(t * 6) * 3, 0, TAU); c.fill(); c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, 34 + (t * 30) % 30, 0, TAU); c.stroke();
    outlined('3 FORCES', W / 2, 160, 100, { fill: UI.hot });
  }, { tr: 'dip' });
  const forceShot = (word, k) => {
    fx(A(word, 58) - .1, 'whoosh', -6);
    sh(A(word, 58) - .45, (lt, d, t, r) => {
      const [nm, col] = zones[k];
      flat(lt, [[0, 800, 540, 1.1], [d, 1000, 540, 1.0]], {}, () => {
        if (k === 0) { const R = OUT.highway(t, { drive: .0 }); [0, 1].forEach(i => OUT.suv(t, lerp(-300, 1500, eIO(clamp((lt + i * .3) / (d + .6)))) + i * 0, 940 - i * 20, 1.5 - i * .2, { col: '#101216', v: 14, lights: true })); }
        else if (k === 1) { OUT.motelLot(t, { crowd: 0, night: .3 }); OUT.van(t, lerp(-200, 1300, eOut(clamp(lt / (d - .3)))), 1010, 1.5, { col: '#eef0f2', v: 8 }); }
        else { OUT.billboard(t, { dusk: .8, amount: '$20,000,000' }); const c = S.c; for (let i = 0; i < 9; i++) { const x = lerp(-100, 1000, eIO(clamp(lt / (d + .3)))) + i * 150 - 600, y = 960 + (i % 2) * 40; lena(t, x, y, 60, { facing: 1, mood: 'neutral' }); const O = { ...CAST.lena, top: '#f4f0e4', topSh: '#d8d2c2', skirt: '#f4f0e4', skirtL: 1.4, hair: '#d8c8a0' }; person(t, x, y, 60, O, { facing: 1, i: i + 20 }); glow(x + 40, y - 150, 80, '#ffd890', .8); } } });
      pill(t, A(word, 58), 1e9, 960, 170, nm, { bg: col, size: 80, rot: -.03 }); }, { tr: 'whip', dir: 1 }); };
  forceShot('government', 0); forceShot('pharmaceutical', 1); forceShot('church', 2);
  fx(A('chosen', 58), 'hit', -5);
  sh(A('chosen', 58) - .5, (lt, d, t) => {   // кто-то наблюдает с холма
    flat(lt, push(d, 900, 540, 1.0, 1.15), {}, () => { sideRoad(t, { tod: 'dusk', speed: 8, truck: { x: 1300, s: .8 } }); const c = S.c; c.fillStyle = '#0a0e14'; c.beginPath(); c.moveTo(-50, 1080); c.quadraticCurveTo(300, 560, 700, 1080); c.fill(); lena(t, 330, 700, 34, { back: true, armL: [2.4, .5] }); c.fillStyle = '#05070a'; ell(330, 660, 6, 6); c.fill(); });
    pill(t, A('belong', 58) - .2, 1e9, 960, 200, 'YOU BELONG TO THEM', { bg: '#a050d0', size: 64 });
  });
  // ================= 59. награда =================
  resAt(p(59), { day: 25 }); resAt(A('million', 59) - .2, { bounty: 1000000 }); resAt(A('five', 59), { bounty: 5000000 }); resAt(A('twenty', 59), { bounty: 20000000 });
  fx(A('million', 59), 'stamp', -4); fx(A('five', 59), 'stamp', -3); fx(A('twenty', 59), 'stamp', -2);
  sh(p(59) - .1, (lt, d, t, r) => UIX.rewardCounter(t, lt, { steps: [{ at: r(A('million', 59)) - .2, v: 1000000 }, { at: r(A('five', 59)) - .1, v: 5000000 }, { at: r(A('twenty', 59)) - .1, v: 20000000 }] }), { tr: 'flash' });
  fx(A('billboards', 59), 'whoosh', -5);
  sh(A('billboards', 59) - .3, (lt, d, t) => flat(lt, push(d, 1000, 540, 1.0, 1.1), {}, () => OUT.billboard(t, { dusk: .3, amount: '$20,000,000' })), { tr: 'whip', dir: 1 });
  sh(A('supermarkets', 59) - .3, (lt, d, t) => {   // магазин: плакат на стене, покупательница замерла
    IN.gasShop(t, { cam: { x: 0, y: 150, z: -300, f: 1000 }, cashier: false, actors: st => { IN.personAt3(-120, 200, look(4, 3, 'f'), { st, facing: 1, mood: 'worried', look: [10, -6] }); IN.personAt3(200, 150, look(9, 3, 'f'), { st, facing: -1 }); } });
    P.posterFace(1100, 230, 340, 150, t); pill(t, A('supermarkets', 59) - .1, 1e9, 960, 170, 'SUPERMARKETS', { bg: '#2f6fb5', size: 64 });
  }, { tr: 'whip', dir: 1 });
  fx(A('cereal', 59), 'pop', -5);
  sh(A('cereal', 59) - .6, (lt, d, t) => {   // коробка хлопьев с твоим лицом
    flat(lt, push(d, 960, 560, 1.0, 1.15), {}, () => { const c = S.c; c.fillStyle = '#c8a878'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8d8b8'; c.fillRect(0, 700, W, 380);
      c.save(); c.translate(960, 540); c.rotate(Math.sin(t) * .01); c.fillStyle = '#f0b020'; c.strokeStyle = '#16181d'; c.lineWidth = 8; rr(-260, -400, 520, 760, 20); c.fill(); c.stroke(); c.fillStyle = '#e04020'; c.fillRect(-250, -390, 500, 120); c.fillStyle = '#fff'; c.font = '90px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CRUNCH-O', 0, -330);
      c.translate(-190, -230); P.posterFace(0, 0, 380, 250, t); c.restore(); c.fillStyle = '#fff'; c.strokeStyle = '#16181d'; c.lineWidth = 6; ell(1380, 760, 260, 70); c.fill(); c.stroke(); c.fillStyle = '#d8d0b0'; ell(1380, 750, 220, 40); c.fill(); });
    pill(t, A('back', 59) - .2, 1e9, 1450, 220, '$20,000,000', { bg: '#a8161b', size: 70, rot: .04 });
  }, { tr: 'dip' });
  fx(A('phone', 59, 0), 'ping', -4);
  sh(A('every', 59) - .3, (lt, d, t, r) => {   // женщина смотрит на плакат: один звонок — дом оплачен
    flat(lt, push(d, 700, 560, 1.0, 1.12), {}, () => { OUT.townStreet(t, {}); const c = S.c; person(t, 700, 1180, 220, look(12, 4, 'f'), { facing: 1, mood: 'happy', look: [30, -10], armR: [2.6, .5], i: 12 }); });
    const k = spring(t, A('house', 59) - .3, 3, .4), c = S.c; bubble(1350, 330, 460, 300, '', { tail: [900, 480], think: true });
    c.save(); c.translate(1350, 340); c.scale(k, k); c.fillStyle = '#d8b878'; c.fillRect(-90, -30, 180, 120); c.fillStyle = '#a83a2a'; c.beginPath(); c.moveTo(-120, -30); c.lineTo(0, -120); c.lineTo(120, -30); c.closePath(); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#5adc7a'; c.font = '60px Anton'; c.textAlign = 'center'; c.fillText('PAID', 0, 50); c.restore();
  });
  // ================= 60. щит с лицом =================
  resAt(p(60), { day: 26 });
  fx(p(60), 'engine', -10);
  sh(p(60) - .1, (lt, d, t, r) => {   // шоссе: пикап едет, плакат приближается
    flat(lt, push(d, 960, 540, 1.0, 1.05), {}, () => { sideRoad(t, { tod: 'day', speed: 16, board: { x: 2600 }, truck: { x: 720, s: 1.6 } }); cabHeads(t, 720, 1.6); });
  }, { tr: 'dip' });
  fx(A('face', 60), 'hit', -4);
  sh(A('face', 60) - .5, (lt, d, t, r) => {   // крупно: твоё школьное фото с брекетами
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 560, 1.12]], { hits: [r(A('giant', 60))] }, () => { const c = S.c; P.skyGrad('#6a9ad0', '#cfe0ee', 1080); P.posterFace(110, 90, 1700, 880, t); });
    pill(t, A('braces', 60), 1e9, 1500, 1010 - 90, 'BRACES', { bg: UI.hot, size: 60, rot: .04 });
  }, { tr: 'whip', dir: 1 });
  fx(A('honks', 60), 'beep', -2); fx(A('honks', 60) + .3, 'beep', -2);
  sh(A('honks', 60) - .5, (lt, d, t, r) => {   // Лена гудит и ликует
    flat(lt, [[0, 1220, 500, 1.5], [d, 1220, 500, 1.65]], { hits: [r(A('honks', 60)), r(A('honks', 60)) + .3] }, () => cab(t, { night: 0, speed: 18, hero: { mood: 'scared' }, lena: { mood: 'happy', armR: [2.7, .2], tilt: Math.sin(t * 12) * .05 } }));
    outlined('HONK!', 640, 260, 150, { fill: UI.key, rot: -.1, scale: spring(t, A('honks', 60), 3, .4) });
  });
  fx(A('slide', 60), 'groan', -5);
  sh(A('slide', 60) - .3, (lt, d, t, r) => {   // ты сползаешь вниз, колени упираются в панель
    const k = eIO(clamp((lt - .2) / 1.6));
    flat(lt, [[0, 700, 520, 1.3], [d, 700, 600, 1.4]], {}, () => cab(t, { night: 0, speed: 18, hero: { mood: 'scared', sink: k * .9 }, lena: { mood: 'happy', armR: [2.7, .2] } }));
  });
  // ================= 61. блокпост =================
  resAt(p(61), { day: 28 });
  fx(p(61), 'amb:calm'); fx(A('roadblock', 61), 'radio', -6);
  sh(p(61) - .1, (lt, d, t, r) => {   // чуть не поймали раз за разом; блокпост
    flat(lt, push(d, 960, 540, 1.0, 1.1), {}, () => { const R = OUT.highway(t, {}); const c = S.c, fl = Math.sin(t * 9) > 0;
      for (let i = 0; i < 3; i++) { const x = 560 + i * 380; OUT.suv(t, x, 760 + i * 8, .8, { col: '#1a2a5a', lights: false }); glow(x, 650, 120, fl ? '#ff3a2a' : '#3a6aff', .7); }
      c.fillStyle = '#e8e2d2'; c.strokeStyle = '#c8312b'; c.lineWidth = 6; rr(300, 790, 1300, 26, 6); c.fill(); c.stroke();
      for (let i = 0; i < 3; i++) person(t, 760 + i * 260, 820, 30, look(30 + i, 2, 'f'), { facing: -1, i: 30 + i }); });
    pill(t, A('again', 61), A('first', 61) - .1, 960, 200, 'ALMOST CAUGHT', { bg: UI.hot, size: 70 }); pill(t, A('first', 61), 1e9, 960, 200, 'NEAR MISS 1: ROADBLOCK', { bg: '#1a2a5a', size: 60 });
  }, { tr: 'dip' });
  fx(A('coffee', 61), 'pour', -6);
  sh(A('coffee', 61) - .6, (lt, d, t, r) => {   // Лена у окна: улыбка и термос офицеру
    flat(lt, push(d, 900, 540, 1.0, 1.1), {}, () => { const c = S.c, fl = Math.sin(t * 9) > 0; c.fillStyle = '#1a2230'; c.fillRect(0, 0, W, H); glow(1500, 200, 700, fl ? '#ff3a2a' : '#3a6aff', .5);
      c.fillStyle = '#7d2a22'; c.fillRect(0, 700, 1000, 380); c.fillStyle = '#243040'; rr(120, 150, 720, 520, 40); c.fill(); lena(t, 480, 1250, 190, { mood: 'happy', look: [10, 0], armR: [1.4, .2] }); c.fillStyle = '#c8312b'; rr(600, 480, 60, 150, 14); c.fill();
      person(t, 1330, 1250, 190, look(31, 2, 'f'), { facing: -1, mood: 'neutral', look: [-20, 0], armL: [.2, 0], armR: [-1.4, .3], i: 31 }); c.fillStyle = '#1a2a5a'; rr(1190, 140, 280, 60, 10); c.fill(); });
    pill(t, A('smiling', 61) - .2, 1e9, 1450, 900, 'COFFEE?', { bg: '#7a4a2a', size: 70, rot: -.04 });
  });
  fx(A('blanket', 61), 'heartbeat', -2); fx(A('slamming', 61), 'heartbeat', -2);
  sh(A('blanket', 61) - .5, (lt, d, t, r) => {   // под одеялом, сердце колотится
    flat(lt, push(d, 960, 560, 1.0, 1.2), {}, () => { cab(t, { night: .2, speed: 0, hero: { mood: 'scared' }, lena: { mood: 'happy', armR: [1.2, .2] } }); const c = S.c; c.fillStyle = '#7a5a3a'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); c.moveTo(500, 900); c.bezierCurveTo(480, 380, 920, 380, 900, 900); c.closePath(); c.fill(); c.stroke(); });
    const k = 1 + .25 * Math.max(0, Math.sin(t * 9)); const c = S.c; c.save(); c.translate(1560, 300); c.scale(k, k); c.fillStyle = '#e0261f'; c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-110, -40, -50, -110, 0, -50); c.bezierCurveTo(50, -110, 110, -40, 0, 40); c.fill(); c.restore();
  });
  // ================= 62. закусочная =================
  resAt(p(62), { day: 31 });
  fx(p(62), 'amb:store'); fx(A('refilling', 62), 'pour', -6);
  const dn = (t, o = {}) => IN.diner(t, { cam: o.cam, pour: o.pour, actors: st => { IN.personAt3(-20, 360, IN.LOOKS.waitress, { st, facing: -1, mood: 'neutral', look: [8, 4] }); IN.heroAt3(110, 220, { st, view: 'back', ...(o.h || {}) }); IN.personAt3(-110, 220, CAST.lena, { st, back: true }); } });
  sh(p(62) - .1, (lt, d, t) => { dn(t, { pour: 1, cam: dolly(lt, d, { x: -20, y: 150, z: -160, f: 1000 }, { x: 0, y: 150, z: -120, f: 1000 }) }); pill(t, A('second', 62), 1e9, 960, 170, 'NEAR MISS 2: DINER', { bg: '#3a9a98', size: 60 }); }, { tr: 'dip' });
  fx(A('staring', 62), 'hit', -6);
  sh(A('staring', 62) - .5, (lt, d, t) => {   // крупно: варежки на кружке, взгляд официантки сверху
    flat(lt, push(d, 960, 560, 1.0, 1.15), {}, () => { const c = S.c; c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, W, H); c.fillStyle = '#3aa098'; c.fillRect(0, 700, W, 380); c.fillStyle = '#f4f2ee'; rr(640, 620, 640, 40, 10); c.fill();
      c.fillStyle = '#fff'; c.strokeStyle = '#16181d'; c.lineWidth = 8; rr(790, 380, 340, 300, 40); c.fill(); c.stroke(); c.fillStyle = '#4a2a1a'; ell(960, 410, 160, 30); c.fill();
      for (let i = 0; i < 3; i++) { const ph = (t * .5 + i / 3) % 1; c.strokeStyle = `rgba(200,200,200,${1 - ph})`; c.lineWidth = 8; c.beginPath(); c.moveTo(900 + i * 60, 360 - ph * 120); c.quadraticCurveTo(920 + i * 60, 300 - ph * 120, 900 + i * 60, 260 - ph * 120); c.stroke(); }
      for (const s of [-1, 1]) { c.fillStyle = '#f4f8f9'; c.strokeStyle = '#16181d'; c.lineWidth = 7; rr(960 + s * 210 - 80, 480, 160, 220, 70); c.fill(); c.stroke(); }
      c.fillStyle = '#fff'; ell(1500, 140, 130, 90); c.fill(); c.fillStyle = '#16181d'; ell(1500 - 40 + Math.sin(t) * 6, 160, 16, 16); c.fill(); ell(1500 + 40 + Math.sin(t) * 6, 160, 16, 16); c.fill(); });
    pill(t, A('hands', 62), 1e9, 960, 170, 'YOUR HANDS', { bg: UI.hot, size: 70 });
  });
  fx(A('video', 62), 'pop', -5);
  sh(A('video', 62) - .5, (lt, d, t) => {   // те самые руки из ролика с сэндвичем
    flat(lt, push(d, 960, 540, 1.0, 1.1), {}, () => { const c = S.c; c.fillStyle = '#1a1c24'; c.fillRect(0, 0, W, H); c.fillStyle = '#0c0e13'; c.strokeStyle = '#3a404c'; c.lineWidth = 8; rr(560, 90, 800, 880, 60); c.fill(); c.stroke(); c.fillStyle = '#e8e4d8'; rr(590, 120, 740, 820, 40); c.fill();
      c.fillStyle = '#d8a860'; rr(800, 500, 320, 100, 30); c.fill(); c.fillStyle = '#5a9a3a'; c.fillRect(810, 520, 300, 22); for (const s of [-1, 1]) { c.fillStyle = '#f4f8f9'; c.strokeStyle = '#16181d'; c.lineWidth = 6; rr(960 + s * 190 - 60, 500, 120, 160, 55); c.fill(); c.stroke(); }
      c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(590, 120, 740, 60); c.fillStyle = '#fff'; c.font = '36px Anton'; c.textAlign = 'left'; c.fillText('40,000,000 VIEWS', 620, 152); });
  }, { tr: 'whip', dir: 1 });
  fx(A('reaches', 62), 'click', -4);
  sh(A('reaches', 62) - .5, (lt, d, t) => {   // официантка тянется к телефону
    IN.diner(t, { cam: { x: -20, y: 150, z: 20, f: 1000 }, actors: st => IN.personAt3(-20, 360, IN.LOOKS.waitress, { st, facing: -1, mood: 'worried', armR: [-.8 - Math.min(1, lt) * .8, -.3], look: [8, 6] }) });
    pill(t, A('phone', 62) - .1, 1e9, 1450, 230, 'PHONE', { bg: '#c8312b', size: 70, rot: .04 });
  });
  fx(A('fifty', 62), 'stamp', -5);
  sh(A('drops', 62) - .3, (lt, d, t) => {   // Лена бросает полтинник и берёт тебя за рукав
    flat(lt, push(d, 960, 540, 1.0, 1.05), { hits: [A('fifty', 62) - A('drops', 62) + .3] }, () => { const c = S.c; c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, W, H); c.fillStyle = '#3aa098'; c.fillRect(0, 760, W, 320);
      hero(700, 1090, 150, { view: 'front', mood: 'worried', lamp: false, armR: [-.9, .2] }); lena(t, 1180, 1110, 150, { facing: -1, mood: 'determined', armL: [-1.4, .3], armR: [.1, 0] });
      const y = Math.min(840, -200 + 4000 * Math.pow(Math.max(0, lt - .3), 2) * .5); c.save(); c.translate(1500, y); c.rotate(.2); c.fillStyle = '#7ab87a'; c.strokeStyle = '#16181d'; c.lineWidth = 5; rr(-90, -45, 180, 90, 8); c.fill(); c.stroke(); c.fillStyle = '#16181d'; c.font = '60px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('50', 0, 4); c.restore(); });
  });
  fx(A('walk', 62), 'step', -6);
  sh(A('walk', 62) - .5, (lt, d, t) => {   // вы уходите не спеша; официантка с телефоном позади
    const u = lt / d, ph = lt * 1.1;
    IN.diner(t, { cam: { x: 0, y: 150, z: -150, f: 1000 }, actors: st => { IN.personAt3(-20, 380, IN.LOOKS.waitress, { st, facing: 1, mood: 'worried', armR: [2.4, .4], look: [6, 0] });
      IN.heroAt3(lerp(40, 160, u), lerp(140, 560, u), { st, view: 'back', ...walk(ph * .7, .6) }); IN.personAt3(lerp(-40, 80, u), lerp(140, 560, u), CAST.lena, { st, back: true, walk: ph * .7 }); } });
  }, { tr: 'whip', dir: 1 });
  // ================= 63. заправка, самый тяжёлый промах =================
  resAt(p(63), { day: 35 });
  fx(p(63), 'amb:calm');
  sh(p(63) - .1, (lt, d, t) => {   // заправка: пикап у колонки, ты в кабине
    flat(lt, push(d, 960, 560, 1.0, 1.08), {}, () => { const r = OUT.gasStation(t, {}); OUT.pickup(t, 560, 1000, 1.4, { v: 0 }); cabHeads(t, 560, 1.4, { hero: 'scared' }); lena(t, 1000, 1010, 80, { mood: 'happy', armR: [.5, .3] }); });
    pill(t, A('third', 63), 1e9, 960, 170, 'NEAR MISS 3: THE WORST', { bg: '#c8312b', size: 60 });
  }, { tr: 'dip' });
  fx(A('hood', 63), 'heartbeat', -3);
  sh(A('hood', 63) - .5, (lt, d, t) => {   // капюшон: глаза бегают, капля пота
    flat(lt, [[0, 700, 520, 1.5], [d, 700, 520, 1.62]], {}, () => { cab(t, { night: 0, speed: 0, hero: { mood: 'scared', hood: true, look: [Math.sin(t * 3) * 8, 0] }, lena: { mood: 'neutral' } }); const c = S.c; c.fillStyle = '#7ad0ff'; const y = 330 + (t * 120) % 120; ell(800, y, 8, 12); c.fill(); });
  });
  fx(A('steps', 63), 'door', -6);
  sh(A('cashier', 63) - .3, (lt, d, t) => {   // кассирша выходит и смотрит
    flat(lt, push(d, 960, 560, 1.0, 1.15), {}, () => { OUT.gasStation(t, {}); const c = S.c, k = eOut(clamp(lt / 1.2)); person(t, lerp(1000, 1150, k), 1400, 200, CAST.cashier, { facing: -1, mood: 'neutral', look: [-30, 0], i: 41, armR: [2.5 * clamp((lt - 1.4) / .6), .4] });
      if (lt > 2) { c.strokeStyle = '#fff'; c.lineWidth = 6; rr(560, 380, 500, 360, 20); c.stroke(); } });
  }, { tr: 'whip', dir: 1 });
  fx(A('phone', 63), 'click', -4);
  sh(A('lifts', 63) - .2, (lt, d, t) => {   // телефон поднят: рамка наведения на тебя
    flat(lt, push(d, 960, 540, 1.0, 1.12), {}, () => { OUT.gasStation(t, {}); OUT.pickup(t, 900, 1000, 1.8, { v: 0 }); cabHeads(t, 900, 1.8, { hero: 'scared' }); const c = S.c; c.strokeStyle = '#fff'; c.lineWidth = 8; const k = eOut(clamp(lt / .6)); const s = lerp(1100, 560, k); c.strokeRect(900 - s / 2, 760 - s / 3, s, s * .66); c.fillStyle = '#e0261f'; c.beginPath(); c.arc(900 - s / 2 + 40, 760 - s / 3 + 40, 14, 0, TAU); c.fill(); });
  });
  sh(A('hey', 63) - .2, (lt, d, t) => {   // «Hey. That guy looks exactly like...»
    flat(lt, push(d, 960, 540, 1.0, 1.06), {}, () => { OUT.gasStation(t, {}); person(t, 960, 1420, 200, CAST.cashier, { facing: 1, mood: 'worried', look: [0, 0], armR: [2.6, .5], i: 41 }); });
    bubble(1500, 260, 520, 140, 'THAT GUY LOOKS LIKE...', { tail: [1220, 420], size: 52 });
  });
  fx(A('haircut', 63), 'pop', -5);
  sh(A('everybody', 63) - .3, (lt, d, t) => {   // Лена подходит: «Terrible haircut, right?»
    flat(lt, [[0, 960, 540, 1.1], [d, 960, 540, 1.15]], {}, () => { OUT.gasStation(t, {}); person(t, 1300, 1060, 150, CAST.cashier, { facing: -1, mood: 'worried', armR: [2.6, .5], i: 41 }); lena(t, 700, 1070, 150, { facing: 1, mood: 'happy', armR: [2.8, .3] }); });
    bubble(560, 300, 520, 150, 'TERRIBLE HAIRCUT, RIGHT?', { tail: [680, 440], size: 52 });
  });
  fx(A('laughs', 63), 'sparkle', -5);
  sh(A('laughs', 63) - .3, (lt, d, t) => {   // она смеётся, ты смеёшься через силу
    flat(lt, [[0, 900, 540, 1.3], [d, 900, 540, 1.4]], {}, () => { cab(t, { night: 0, speed: 0, hero: { mood: 'happy', hood: true, tilt: Math.sin(t * 9) * .05 }, lena: { mood: 'happy' } }); const c = S.c; c.fillStyle = '#7ad0ff'; ell(820, 380 + (t * 90) % 90, 8, 12); c.fill(); });
  });
  fx(A('drive', 63), 'engine', -6);
  sh(A('drive', 63) - .3, (lt, d, t, r) => {   // медленно уезжаете, не дышишь милю
    flat(lt, push(d, 960, 540, 1.0, 1.06), {}, () => { sideRoad(t, { tod: 'day', speed: 6, truck: { s: 1.7, x: 960 } }); cabHeads(t, 960, 1.7, { hero: 'scared' }); });
    const k = clamp(lt / (d - .3)); outlined(`NOT BREATHING: ${(k * 1).toFixed(1)} MILE`, W / 2, 190, 70, { fill: UI.key });
  }, { tr: 'whip', dir: 1 });
  // ================= 64. сообщения =================
  resAt(p(64), { day: 40 });
  fx(A('buzzes', 64), 'buzz', -3);
  sh(p(64) - .1, (lt, d, t, r) => UIX.phoneScreen(t, lt, { dark: true, title: '(no name)', buzz: .2, msgs: [{ at: r(A('left', 64)) - .2, text: 'Turn left at the next junction.', from: 'x' }, { at: r(A('sleep', 64)) - .2, text: "Don't sleep in Clarksville tonight.", from: 'x' }, { at: r(A('coffee', 64)) - .2, text: 'Your coffee is getting cold.', from: 'x' }] }), { tr: 'dip' });
  sh(A('left', 64) - .2, (lt, d, t) => {   // пикап поворачивает налево на развилке
    flat(lt, push(d, 960, 540, 1.0, 1.05), {}, () => { sideRoad(t, { tod: 'dusk', speed: 12, truck: { s: 1.7, x: 960, brake: .5 } }); cabHeads(t, 960, 1.7); const c = S.c; c.fillStyle = '#2a6a3a'; c.strokeStyle = '#fff'; c.lineWidth = 6; rr(1400, 260, 360, 130, 10); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = '60px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('◄ LEFT', 1580, 325); });
  });
  fx(A('clarksville', 64), 'hit', -5);
  sh(A('clarksville', 64) - .5, (lt, d, t) => {   // знак Clarksville мимо
    flat(lt, push(d, 960, 540, 1.0, 1.05), {}, () => { sideRoad(t, { tod: 'night', speed: 14, truck: { s: 1.7, x: 700 } }); cabHeads(t, 700, 1.7); const c = S.c, x = 1500 - lt * 160; c.fillStyle = '#2a6a3a'; c.strokeStyle = '#fff'; c.lineWidth = 6; rr(x, 300, 480, 170, 10); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = '62px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CLARKSVILLE 12', x + 240, 385); });
  });
  sh(A('coffee', 64) - .4, (lt, d, t) => {   // остывший кофе; ты оглядываешься
    flat(lt, [[0, 700, 520, 1.4], [d, 700, 520, 1.5]], {}, () => cab(t, { night: .8, speed: 14, cold: true, hero: { mood: 'scared', look: [Math.sin(t * 2) * 14, 0] }, lena: { mood: 'neutral' } }));
    pill(t, A('coffee', 64), 1e9, 1450, 250, 'COLD', { bg: '#3a6aff', size: 70 });
  });
  fx(A('right', 64), 'stamp', -4);
  sh(A('whoever', 64) - .3, (lt, d, t) => {   // они наблюдают; всегда правы
    flat(lt, push(d, 960, 540, 1.0, 1.12), {}, () => { sideRoad(t, { tod: 'night', speed: 14, truck: { s: 1.7, x: 960 } }); cabHeads(t, 960, 1.7); const c = S.c; for (let i = 0; i < 3; i++) { const e = 0.3 + i * .6; c.fillStyle = `rgba(255,60,40,${Math.sin(t * 3 + i) > 0 ? .9 : .2})`; ell(300 + i * 700, 300 + i * 40, 20, 12); c.fill(); } });
    const k = spring(t, A('right', 64) - .1, 3, .4); outlined('ALWAYS RIGHT', W / 2, 190, 100, { fill: UI.good, scale: k, rot: -.03 });
  });
  // ================= 65. подписка и сообщение Лене =================
  fx(A('subscribe', 65), 'pop', -3);
  sh(p(65) - .1, (lt, d, t, r) => {   // кнопка Subscribe
    flat(lt, push(d, 960, 540, 1.0, 1.06), {}, () => cab(t, { night: .3, speed: 14, hero: { mood: 'neutral' }, lena: { mood: 'neutral' } }));
    const c = S.c; c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, W, H); const k = spring(t, A('subscribe', 65) - .6, 3, .45), u = clamp((lt - r(A('subscribe', 65))) / .2);
    c.save(); c.translate(900, 460); c.scale(k * (1 - .05 * Math.sin(u * Math.PI)), k * (1 - .05 * Math.sin(u * Math.PI))); c.fillStyle = u > .5 ? '#7a7a7a' : '#e0261f'; c.strokeStyle = '#fff'; c.lineWidth = 8; rr(-300, -80, 600, 160, 30); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = '90px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(u > .5 ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 6); c.restore();
    const bx = lerp(1500, 1000, eOut(clamp((lt - .5) / .9))), by = lerp(900, 540, eOut(clamp((lt - .5) / .9))); c.fillStyle = '#fff'; c.strokeStyle = '#16181d'; c.lineWidth = 4; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 40, by + 120); c.lineTo(bx + 62, by + 86); c.lineTo(bx + 110, by + 100); c.closePath(); c.fill(); c.stroke();
    c.save(); c.translate(1300, 460); c.rotate(Math.sin(t * 8) * .12 * (u > .5 ? 1 : 0)); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, 0, 50, Math.PI, 0); c.lineTo(60, 40); c.lineTo(-60, 40); c.closePath(); c.fill(); c.restore();
  }, { tr: 'dip' });
  fx(A('lena', 65) , 'buzz', -4);
  sh(A('lena', 65) - .4, (lt, d, t) => {   // Лена получила сообщение: подсвечено лицо
    flat(lt, [[0, 1220, 500, 1.4], [d, 1220, 500, 1.55]], {}, () => cab(t, { night: .7, speed: 14, glow: { x: 1220, y: 640, r: 320, col: '#6aa8ff', a: .5 }, hero: { mood: 'worried', look: [14, 0] }, lena: { mood: 'neutral', look: [0, 8], armR: [1.7, .5] } }));
  });
  sh(A('thumb', 65) - .3, (lt, d, t) => {   // палец закрывает экран; ты смотришь краем глаза
    flat(lt, push(d, 960, 540, 1.0, 1.1), {}, () => { const c = S.c; c.fillStyle = '#05070c'; c.fillRect(0, 0, W, H); glow(960, 560, 600, '#6aa8ff', .3); c.fillStyle = '#16181d'; c.strokeStyle = '#3a404c'; c.lineWidth = 6; rr(620, 140, 680, 800, 60); c.fill(); c.stroke(); c.fillStyle = '#1c2432'; rr(650, 170, 620, 740, 40); c.fill();
      c.fillStyle = '#ece6dc'; c.strokeStyle = '#16181d'; c.lineWidth = 6; rr(760, 420, 420, 560, 120); c.fill(); c.stroke();
      c.fillStyle = '#fff'; ell(1560, 220, 110, 50); c.fill(); c.fillStyle = '#16181d'; ell(1560 - Math.sin(t * 2) * 20, 220, 18, 18); c.fill(); });
  });
  // ================= 66. «Is he still with you?» =================
  resAt(p(66), { day: 44 });
  sh(p(66) - .1, (lt, d, t) => {   // ночью: Лена спит, телефон светится у неё на коленях
    flat(lt, push(d, 1000, 600, 1.1, 1.3), {}, () => cab(t, { night: .95, speed: 0, glow: { x: 1220, y: 760, r: 360, col: '#6aa8ff', a: .5 }, hero: { mood: 'worried', look: [14, 24] }, lena: { asleep: true } }));
  }, { tr: 'dip' });
  fx(A('still', 66), 'ping', -4); fx(A('yes', 66), 'hit', -3);
  sh(A('message', 66) - .5, (lt, d, t, r) => UIX.phoneScreen(t, lt, { dark: true, title: 'Unknown', msgs: [{ at: r(A('still', 66)) - .4, text: 'Is he still with you?', from: 'x' }, { at: r(A('yes', 66)) - .1, text: 'Yes. Same plan.', from: 'me' }] }));
  fx(A('plan', 66), 'heartbeat', -2);
  sh(A('plan', 66) - .1, (lt, d, t) => {   // ты задерживаешь дыхание
    flat(lt, [[0, 700, 520, 1.6], [d, 700, 520, 1.8]], {}, () => cab(t, { night: .95, speed: 0, glow: { x: 700, y: 640, r: 360, col: '#6aa8ff', a: .3 }, hero: { mood: 'scared', look: [0, 10] }, lena: { asleep: true } }));
  });
  // ================= 67. сумка Лены =================
  resAt(p(67), { day: 45 });
  const tableBg = t => { const c = S.c; c.fillStyle = '#7a5a3a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.04)'; c.fillRect(0, i * 90, W, 90); } };
  sh(p(67) - .1, (lt, d, t) => {   // утро: ты роешься в её сумке
    flat(lt, push(d, 700, 560, 1.1, 1.3), {}, () => cab(t, { night: 0, warm: .8, speed: 0, hero: { mood: 'worried', look: [0, 30], armR: [.6, .5], armL: [.6, .5] }, lena: { asleep: true } }));
  }, { tr: 'dip' });
  fx(A('second', 67), 'pop', -4);
  sh(A('second', 67) - .4, (lt, d, t) => {   // второй телефон
    flat(lt, push(d, 960, 560, 1.0, 1.1), {}, () => { tableBg(t); const k = spring(t, A('second', 67) - .2, 3, .5), c = S.c; c.save(); c.translate(960, 560); c.scale(k, k); c.rotate(-.1); IN.burnerPhone(0, 160, 7, { t }); c.restore(); });
    pill(t, A('second', 67), 1e9, 960, 170, 'SECOND PHONE', { bg: UI.hot, size: 70 });
  }, { tr: 'whip', dir: 1 });
  fx(A('passports', 67), 'stamp', -4);
  sh(A('passports', 67) - .4, (lt, d, t) => {   // два паспорта с разными именами
    flat(lt, push(d, 960, 560, 1.0, 1.1), {}, () => { tableBg(t); const c = S.c; [['ANNA KOWAL', -330, -.12], ['MARIA VOSS', 330, .1]].forEach(([nm, x, rot], i) => { const k = spring(t, A('passports', 67) - .2 + i * .35, 3, .5); c.save(); c.translate(960 + x, 560); c.scale(k, k); c.rotate(rot); c.fillStyle = i ? '#1a3a2a' : '#1a2a5a'; c.strokeStyle = '#e8c860'; c.lineWidth = 6; rr(-230, -300, 460, 600, 20); c.fill(); c.stroke(); c.fillStyle = '#e8c860'; c.font = '50px Anton'; c.textAlign = 'center'; c.fillText('PASSPORT', 0, -230);
      c.fillStyle = '#f4efe0'; rr(-170, -170, 340, 260, 10); c.fill(); c.save(); c.translate(-90, -40); c.scale(.55, .55); lena(t, 0, 90, 60, { i: i + 2, mood: 'neutral', hair: 1 }); c.restore(); c.fillStyle = '#16181d'; c.font = '44px Anton'; c.fillText(nm, 0, 180); c.restore(); }); });
    pill(t, A('different', 67) - .1, 1e9, 960, 150, 'TWO DIFFERENT NAMES', { bg: '#c8312b', size: 60 });
  });
  fx(A('map', 67), 'whoosh', -5);
  sh(A('map', 67) - .4, (lt, d, t) => {   // распечатанная карта маршрута с датами
    flat(lt, push(d, 960, 540, 1.0, 1.12), {}, () => { tableBg(t); const c = S.c; c.save(); c.translate(960, 540); c.rotate(-.03); c.fillStyle = '#f4efe0'; c.strokeStyle = '#16181d'; c.lineWidth = 6; rr(-600, -420, 1200, 840, 12); c.fill(); c.stroke();
      c.strokeStyle = '#c8312b'; c.lineWidth = 10; c.setLineDash([22, 14]); c.beginPath(); c.moveTo(-500, 250); c.bezierCurveTo(-300, -300, 0, 300, 200, -100); c.bezierCurveTo(300, -250, 450, 100, 520, -300); c.stroke(); c.setLineDash([]);
      [[-500, 250, 'MAR 3'], [-130, 40, 'MAR 9'], [200, -100, 'MAR 14'], [520, -300, 'MAR 20']].forEach(([x, y, s]) => { c.fillStyle = '#c8312b'; c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fill(); c.fillStyle = '#16181d'; c.font = '48px Anton'; c.textAlign = 'center'; c.fillText(s, x, y - 34); }); c.restore(); });
    pill(t, A('before', 67) - .1, 1e9, 960, 150, 'MADE BEFORE YOU MET', { bg: '#16181d', size: 60 });
  });
  // ================= 68. «Я могу объяснить» =================
  resAt(p(68), { day: 45 });
  sh(p(68) - .1, (lt, d, t) => {   // у обочины: Лена с поднятыми руками, ты держишь карту
    flat(lt, push(d, 960, 560, 1.0, 1.1), {}, () => { const R = OUT.highway(t, {}); const c = S.c; lena(t, 1250, 1090, 150, { facing: -1, mood: 'worried', armL: [-2.2, .2], armR: [2.2, .2], i: 7 }); hero(640, 1090, 150, { view: 'front', mood: 'determined', lamp: false, armR: [-.3, .5] }); c.fillStyle = '#f4efe0'; c.strokeStyle = '#16181d'; c.lineWidth = 5; rr(560, 700, 200, 140, 6); c.fill(); c.stroke(); });
    bubble(1450, 260, 460, 130, 'I CAN EXPLAIN. PLEASE.', { tail: [1300, 400], size: 48 });
  }, { tr: 'dip' });
  fx(A('trust', 68), 'hit', -5);
  sh(A('trust', 68) - .5, (lt, d, t) => {   // ты разрываешься: крупно лицо
    flat(lt, push(d, 960, 540, 1.0, 1.08), {}, () => { const R = OUT.highway(t, {}); hero(960, 1140, 150, { view: 'front', mood: 'worried', lamp: false, look: [Math.sin(t * 2.5) * 10, 0] }); });
  });
  sh(A('selling', 68) - .5, (lt, d, t) => {   // «так сказал бы тот, кто тебя продаёт»: ценник над Лениной головой
    flat(lt, push(d, 1100, 540, 1.0, 1.06), {}, () => { OUT.highway(t, {}); lena(t, 1250, 1140, 150, { facing: -1, mood: 'worried', armL: [-2.2, .2], armR: [2.2, .2] }); const c = S.c, k = spring(t, A('selling', 68) - .3, 3, .4); c.save(); c.translate(1250, 90); c.scale(k, k); c.rotate(Math.sin(t * 3) * .05); c.fillStyle = '#ffd23f'; c.strokeStyle = '#16181d'; c.lineWidth = 6; rr(-250, -60, 500, 120, 14); c.fill(); c.stroke(); c.fillStyle = '#a8161b'; c.font = '80px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$20,000,000', 0, 6); c.restore(); });
  });
  // ================= 69. шаг прочь и назад =================
  resAt(p(69), { day: 45 });
  fx(p(69), 'amb:wind', -8);
  sh(p(69) - .1, (lt, d, t) => {   // ты уходишь по шоссе под дождём
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.0]], {}, () => { const R = OUT.highway(t, {}); const D = 6 + lt * 3.2, X = 4.4; const px = R.cm.P(X, 0, D), s = R.cm.ppm(D) / 123 * 36 / 36; heroWalk(px[0], px[1], 36 * R.cm.s(D) * 1.0, lt * 1.1, { view: 'back', lamp: false, mood: 'tired' }); P.rain(t); S.c.fillStyle = 'rgba(30,40,56,.35)'; S.c.fillRect(0, 0, W, H); });
    pill(t, A('three', 69), 1e9, 960, 170, '3 KM', { bg: '#3a3d44', size: 80 });
  }, { tr: 'dip' });
  fx(A('look', 69), 'hit', -5);
  sh(A('look', 69) - .4, (lt, d, t) => {   // оборачиваешься: крупно в дожде
    flat(lt, push(d, 960, 540, 1.0, 1.08), {}, () => { OUT.highway(t, {}); hero(960, 1140, 150, { view: lt < 1 ? 'back' : 'front', mood: 'worried', lamp: false }); P.rain(t); S.c.fillStyle = 'rgba(30,40,56,.35)'; S.c.fillRect(0, 0, W, H); });
  });
  sh(A('standing', 69) - .5, (lt, d, t) => {   // вдали Лена у пикапа, никому не звонит
    flat(lt, push(d, 960, 540, 1.0, 1.15), {}, () => { const R = OUT.highway(t, {}); const p0 = R.cm.P(3.5, 0, 30), s = R.cm.ppm(30) / 100; OUT.pickup(t, p0[0] + 100, p0[1], s * 1.0, { v: 0, yaw: Math.PI / 2 }); lena(t, p0[0] - 20, p0[1], 36 * R.cm.s(30), { mood: 'neutral', armL: [-.1, 0], armR: [.1, 0] }); P.rain(t); S.c.fillStyle = 'rgba(30,40,56,.35)'; S.c.fillRect(0, 0, W, H); });
    pill(t, A('calling', 69), 1e9, 960, 170, 'NOT CALLING ANYONE', { bg: UI.good, size: 60 });
  }, { tr: 'whip', dir: 1 });
  fx(A('walk', 69, 1), 'step', -6);
  sh(A('walk', 69, 1) - .4, (lt, d, t) => {   // идёшь обратно
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.0]], {}, () => { const R = OUT.highway(t, {}); const D = 40 - lt * 3.2, px = R.cm.P(4.4, 0, D); heroWalk(px[0], px[1], 36 * R.cm.s(D), lt * 1.1, { view: 'front', lamp: false, mood: 'worried' }); P.rain(t); S.c.fillStyle = 'rgba(30,40,56,.35)'; S.c.fillRect(0, 0, W, H); });
  });
  sh(A('know', 69) - .3, (lt, d, t) => {   // «не знаешь почему»
    flat(lt, push(d, 960, 540, 1.0, 1.08), {}, () => { OUT.highway(t, {}); hero(960, 1140, 150, { view: 'front', mood: 'tired', lamp: false, look: [0, -6] }); P.rain(t); S.c.fillStyle = 'rgba(30,40,56,.3)'; S.c.fillRect(0, 0, W, H); });
  });
  // ================= фермa: общие мелочи =================
  const fm = (R, X, D) => { const q = R.cm.P(X, 0, D); return [q[0], q[1], 36 * R.cm.s(D)]; };
  const goat = (t, x, y, s, o = {}) => { const c = S.c, f = o.facing || 1; c.save(); c.translate(x, y); c.scale(f * s, s); contactShadow(0, 0, 150, 0, .4);
    c.strokeStyle = '#16181d'; c.lineWidth = 5; c.fillStyle = '#f0ebe0'; for (const lx of [-60, -30, 40, 70]) { c.fillRect(lx - 7, -80, 14, 80); c.strokeRect(lx - 7, -80, 14, 80); }
    c.beginPath(); ell(0, -120, 100, 52); c.fill(); c.stroke();
    if (o.sweater) { c.fillStyle = '#c8312b'; c.beginPath(); ell(-5, -118, 72, 46); c.fill(); c.stroke(); c.fillStyle = '#f4d23a'; for (let i = 0; i < 4; i++) c.fillRect(-60 + i * 28, -152, 14, 66); }
    c.beginPath(); ell(98, -165, 36, 30); c.fill(); c.stroke(); c.beginPath(); c.moveTo(100, -136); c.lineTo(122, -196); c.lineTo(136, -138); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#6a6a60'; c.lineWidth = 7; c.beginPath(); c.moveTo(92, -190); c.quadraticCurveTo(80, -230, 100, -240); c.moveTo(112, -190); c.quadraticCurveTo(116, -232, 136, -236); c.stroke();
    c.fillStyle = '#16181d'; c.beginPath(); c.arc(112, -172, 6, 0, TAU); c.fill(); c.lineWidth = 6; c.beginPath(); c.moveTo(98, -184); c.lineTo(124, -176); c.stroke();
    c.fillStyle = '#e8e2d2'; c.beginPath(); c.moveTo(108, -138); c.lineTo(100, -96); c.lineTo(122, -136); c.fill(); c.restore(); };
  const warmK = (a, col = '255,170,80') => { S.c.fillStyle = `rgba(${col},${a})`; S.c.fillRect(0, 0, W, H); };
  const season = (txt, col, t0) => pill(S.t, t0, t0 + 2.2, 1560, 170, txt, { bg: col, size: 64, rot: .03 });
  // ================= 70. ферма, лето =================
  fx(p(70) - 1.6, 'hit', -6); noSubAt(p(70) - 1.7, p(70) - .1); resAt(p(70), { day: 90 });
  shot(p(70) - 1.7, (lt, d, t) => card(t, lt, d, 'MONTHS 3 TO 9', 'THE FARM', null), { tr: 'dip' });
  fx(p(70), 'amb:calm'); fx(p(70), 'wind', -10);
  sh(p(70) - .1, (lt, d, t) => {   // заброшенная ферма: вы идёте к дому по двору
    flat(lt, pan(d, 900, 1000, 540, 1.1, 1.0), {}, () => { const R = OUT.farm(t, { season: 'summer' }); const a = fm(R, -.4, 20 - lt * 1.1), b = fm(R, 1.2, 20 - lt * 1.1);
      heroWalk(a[0], a[1], a[2], lt * 1.0, { view: 'back', lamp: false }); P.walker(t, b[0], b[1], b[2], CAST.lena, lt * 1.0, { back: true }); });
    pill(t, p(70) + .3, p(70) + 3, 960, 170, 'ABANDONED FARM', { bg: '#6a8a3a', size: 64, rot: -.02 });
  }, { tr: 'dip' });
  fx(A('roof', 70), 'thud', -5); [0, .6, 1.2].forEach(k => fx(A('roof', 70) + k, 'knock', -8));
  sh(A('fix', 70) - .3, (lt, d, t, r) => {   // крыша: ты кладёшь плитку за плиткой
    flat(lt, push(d, 960, 540, 1.0, 1.1), { hits: [.5, 1.3, 2.1] }, () => { const c = S.c; P.skyGrad('#5f9ad0', '#f0ead8', 1080);
      c.fillStyle = '#7a3a2a'; c.beginPath(); c.moveTo(-50, 1000); c.lineTo(1970, 330); c.lineTo(1970, 1100); c.lineTo(-50, 1100); c.closePath(); c.fill();
      for (let row = 0; row < 9; row++) for (let i = 0; i < 16; i++) { const x = i * 140 + (row % 2) * 70, y = 1000 - x * .332 + row * 85 - 120; if (y > 1080) continue; c.fillStyle = (i + row) % 7 === 3 && row < 4 ? '#12100e' : ((i + row) % 2 ? '#8a4434' : '#74332a'); c.strokeStyle = '#2a120e'; c.lineWidth = 3; rr(x, y, 134, 80, 10); c.fill(); c.stroke(); }
      const k = (lt * .7) % 1; hero(1000, 710, 120, { view: 'side', facing: 1, mood: 'determined', lean: -.28, lamp: false, armR: [1.2 + Math.sin(lt * 9) * .35, .5] });
      const tx = lerp(1100, 1180, k), ty = lerp(560, 640, k); c.fillStyle = '#8a4434'; c.strokeStyle = '#2a120e'; c.lineWidth = 3; rr(tx, ty, 100, 60, 8); c.fill(); c.stroke(); });
  });
  fx(A('goat', 70), 'groan', -4);
  sh(A('learn', 70) - .3, (lt, d, t) => {   // доишь козу, которая тебя ненавидит
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.1]], { hits: [A('hates', 70) - A('learn', 70) + .3] }, () => { const c = S.c; c.fillStyle = '#c8a878'; c.fillRect(0, 0, W, 800); c.fillStyle = '#9a7a50'; for (let i = 0; i < 12; i++) c.fillRect(i * 170, 0, 8, 800); c.fillStyle = '#8a6a3a'; c.fillRect(0, 800, W, 280);
      goat(t, 1200, 940, 2.1, { facing: -1 }); hero(700, 960, 120, { view: 'side', facing: 1, mood: 'worried', lamp: false, armR: [.8, .5] }); c.fillStyle = '#b8bcc4'; c.strokeStyle = '#16181d'; c.lineWidth = 5; rr(900, 880, 120, 100, 12); c.fill(); c.stroke();
      lena(t, 1650, 960, 100, { facing: -1, mood: 'happy', tilt: Math.sin(t * 10) * .06 }); });
    pill(t, A('hates', 70) - .2, 1e9, 1450, 220, 'GOAT: HATES YOU', { bg: UI.hot, size: 60, rot: .04 });
  }, { tr: 'whip', dir: 1 });
  sh(A('normal', 70) - .5, (lt, d, t) => {   // почти обычная жизнь: вечер на крыльце
    flat(lt, push(d, 900, 540, 1.0, 1.1), {}, () => { const R = OUT.farm(t, { season: 'summer' }); warmK(.25); const a = fm(R, -.5, 9), b = fm(R, .8, 9); hero(a[0], a[1], a[2] * 1.2, { view: 'side', facing: 1, mood: 'happy', lamp: false }); lena(t, b[0], b[1], b[2] * 1.2, { facing: -1, mood: 'happy' }); });
  });
  // ================= 71. осень =================
  resAt(p(71), { day: 150 });
  sh(p(71) - .1, (lt, d, t) => {   // осень: оранжевые листья, дым из трубы
    flat(lt, pan(d, 900, 1000, 540, 1.1, 1.0), {}, () => { OUT.farm(t, { season: 'autumn' }); P.leaves(t); });
    season('AUTUMN', '#c8602a', p(71) + .2);
  }, { tr: 'dip' });
  fx(A('wood', 71), 'thud', -6); [.5, 1.1, 1.7].forEach(k => fx(A('wood', 71) + k, 'thud', -8));
  sh(A('stack', 71) - .3, (lt, d, t) => {   // дрова: носишь поленья, поленница растёт
    const logs = Math.floor(3 + lt * 2.5);
    flat(lt, push(d, 960, 560, 1.0, 1.1), {}, () => { const c = S.c; P.skyGrad('#6a7a92', '#f0c890', 760); c.fillStyle = '#8a7a3a'; c.fillRect(0, 760, W, 320); P.leaves(t, { n: 20 });
      for (let i = 0; i < logs; i++) { const x = 1250 + (i % 6) * 84, y = 930 - Math.floor(i / 6) * 76; c.fillStyle = '#8a5a30'; c.strokeStyle = '#16181d'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 38, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#d8b078'; c.beginPath(); c.arc(x, y, 24, 0, TAU); c.fill(); }
      hero(760, 980, 130, { view: 'side', facing: 1, mood: 'tired', lamp: false, armL: [.9, .6], armR: [.9, .6] }); c.fillStyle = '#8a5a30'; c.strokeStyle = '#16181d'; c.lineWidth = 4; rr(790, 640, 150, 60, 14); c.fill(); c.stroke(); });
    const k = spring(t, A('blister', 71) - .3, 3, .4), c = S.c; if (k > 0) { c.save(); c.translate(1500, 330); c.scale(k, k); c.fillStyle = '#f4f8f9'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#f0c8b0'; rr(-80, -90, 160, 170, 50); c.fill(); c.stroke(); c.fillStyle = '#e8908a'; for (const [x, y] of [[-30, -30], [30, -10], [0, 40]]) { c.beginPath(); c.arc(x, y, 20, 0, TAU); c.fill(); c.stroke(); } c.restore(); }
  }, { tr: 'whip', dir: 1 });
  fx(A('cans', 71), 'glass', -8);
  sh(A('cans', 71) - .5, (lt, d, t) => {   // Лена консервирует яблоки: банки с кривыми этикетками
    flat(lt, push(d, 960, 560, 1.0, 1.1), {}, () => { const c = S.c; c.fillStyle = '#c8b89a'; c.fillRect(0, 0, W, H); c.fillStyle = '#6a4a2e'; c.fillRect(0, 760, W, 320); warmK(.15);
      for (let i = 0; i < 5; i++) { const x = 560 + i * 200, y = 780; c.fillStyle = 'rgba(220,240,230,.6)'; c.strokeStyle = '#16181d'; c.lineWidth = 5; rr(x - 70, y - 220, 140, 220, 20); c.fill(); c.stroke(); c.fillStyle = '#c8312b'; for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(x - 30 + j * 30, y - 40 - (j % 2) * 40, 26, 0, TAU); c.fill(); } c.fillStyle = '#9a9aa0'; rr(x - 76, y - 240, 152, 30, 8); c.fill(); c.stroke();
        c.save(); c.translate(x, y - 130); c.rotate((i % 2 ? .12 : -.1) - i * .02); c.fillStyle = '#f6efd8'; rr(-50, -30, 100, 60, 4); c.fill(); c.stroke(); c.fillStyle = '#16181d'; c.font = '26px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('APPLES', 0, 2); c.restore(); }
      lena(t, 1560, 1000, 130, { facing: -1, mood: 'happy', armL: [-.8, -.4] }); });
    pill(t, A('crooked', 71) - .2, 1e9, 1450, 230, 'CROOKED LABELS', { bg: '#c8602a', size: 56, rot: .04 });
  });
  fx(A('scratch', 71), 'crunch', -4); fx(A('scratch', 71) + .5, 'crunch', -4);
  sh(A('barn', 71) - .3, (lt, d, t, r) => {   // амбарная дверь: насечка за каждый день, как в пещере
    flat(lt, push(d, 960, 540, 1.0, 1.15), {}, () => { const c = S.c; c.fillStyle = '#7a2420'; c.fillRect(0, 0, W, H); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.04)'; c.fillRect(i * 200, 0, 200, H); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(i * 200, 0, 5, H); }
      c.strokeStyle = '#e8dcc0'; c.lineWidth = 8; c.lineCap = 'round'; const n = 14 + Math.floor(lt * 1.5); for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), k = i % 5, x = 240 + g * 120 + (k < 4 ? k * 22 : 40), y = 350;
        if (k < 4) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2, y + 120); c.stroke(); } else { c.beginPath(); c.moveTo(x - 90, y + 100); c.lineTo(x + 6, y + 14); c.stroke(); } }
      hero(1120, 1060, 150, { view: 'side', facing: -1, mood: 'determined', lamp: false, armR: [1.45 + Math.sin(lt * 5) * .12, .1] }); });
    pill(t, A('cave', 71) - .2, 1e9, 1450, 220, 'LIKE IN THE CAVE', { bg: '#16181d', size: 56, rot: .03 });
  }, { tr: 'dip' });
  sh(A('habit', 71) - .3, (lt, d, t) => {   // старая привычка, старое утешение
    flat(lt, push(d, 960, 540, 1.0, 1.06), {}, () => { const c = S.c; c.fillStyle = '#7a2420'; c.fillRect(0, 0, W, H); warmK(.3); hero(960, 1140, 150, { view: 'front', mood: 'happy', lamp: false }); });
  });
  // ================= 72. зима =================
  resAt(p(72), { day: 200 });
  fx(p(72), 'wind', -6);
  sh(p(72) - .1, (lt, d, t) => {   // зима: снег
    flat(lt, pan(d, 900, 1000, 540, 1.1, 1.0), {}, () => OUT.farm(t, { season: 'winter' })); season('WINTER', '#4a7aa8', p(72) + .2);
  }, { tr: 'dip' });
  fx(A('pump', 72), 'glass', -6);
  sh(A('pump', 72) - .3, (lt, d, t) => {   // колонка замёрзла; лёд толщиной с тарелку
    flat(lt, push(d, 960, 560, 1.0, 1.1), {}, () => { const c = S.c; P.skyGrad('#8c98a6', '#e8ecef', 760); c.fillStyle = '#e6edf2'; c.fillRect(0, 760, W, 320); snow(t, { n: 80, a: .7, wind: 20, speed: 50 });
      c.fillStyle = '#6a6e78'; c.strokeStyle = '#16181d'; c.lineWidth = 6; rr(480, 300, 90, 540, 14); c.fill(); c.stroke(); c.fillRect(380, 320, 180, 40); c.fillStyle = '#bfe8ff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(390 + i * 40, 360); c.lineTo(400 + i * 40, 440 + i % 2 * 60); c.lineTo(410 + i * 40, 360); c.fill(); }
      c.fillStyle = '#9a9aa0'; c.strokeStyle = '#16181d'; rr(900, 640, 360, 220, 14); c.fill(); c.stroke(); c.fillStyle = '#cfeeff'; ell(1080, 650, 170, 30); c.fill(); c.stroke();
      const k = eOut(clamp((lt - 1.2) / .8)); c.save(); c.translate(1560, 760 - k * 80); c.fillStyle = '#cfeeff'; c.strokeStyle = '#16181d'; c.lineWidth = 6; ell(0, 0, 200, 46); c.fill(); c.stroke(); ell(0, -30 * k, 200, 46); c.fill(); c.stroke(); c.restore();
      c.fillStyle = '#fff'; c.strokeStyle = '#16181d'; ell(1560, 880, 220, 50); c.fill(); c.stroke(); ell(1560, 872, 150, 30); c.stroke(); });
    pill(t, A('plate', 72) - .2, 1e9, 1450, 230, 'ICE = A PLATE', { bg: '#4a7aa8', size: 60, rot: .04 });
  }, { tr: 'whip', dir: 1 });
  fx(A('stove', 72), 'fire', -8);
  sh(A('sleep', 72) - .3, (lt, d, t) => {   // на кухне у печки; коза в свитере
    flat(lt, push(d, 960, 540, 1.0, 1.1), {}, () => { IN.farmKitchen(t, { season: 'winter', stove: 1, lamp: 0 }); const c = S.c;
      for (const [x, col, who] of [[820, 0, 'h'], [1090, 1, 'l']]) { c.save(); c.translate(x, 880); c.rotate(-Math.PI / 2 + .1); c.translate(0, -60); if (who === 'h') hero(0, 0, 70, { view: 'side', facing: 1, lamp: false, mood: 'tired', blink: 1 }); else lena(t, 0, 0, 70, { blink: 1 }); c.restore(); }
      goat(t, 1400, 900, .9, { facing: -1, sweater: true }); warmK(.1); });
  });
  fx(A('sweater', 72), 'pop', -5);
  sh(A('sweater', 72) - .6, (lt, d, t) => {   // Лена настаивает: коза в свитере
    flat(lt, [[0, 960, 540, 1.1], [d, 960, 540, 1.2]], {}, () => { const c = S.c; c.fillStyle = '#c8b89a'; c.fillRect(0, 0, W, 780); c.fillStyle = '#6a4a2e'; c.fillRect(0, 780, W, 300); goat(t, 1000, 960, 2.2, { facing: -1, sweater: true }); lena(t, 1550, 980, 130, { facing: -1, mood: 'happy', armL: [-1.2, .3] }); warmK(.12); });
  });
  fx(A('snow', 72), 'wind', -4);
  sh(A('deep', 72) - .5, (lt, d, t) => {   // сугроб завалил дорогу: машине не проехать
    flat(lt, push(d, 960, 540, 1.0, 1.08), {}, () => { const R = OUT.farm(t, { season: 'winter' }); const c = S.c; c.fillStyle = '#f4f8fb'; c.strokeStyle = '#a8b8c8'; c.lineWidth = 4; c.beginPath(); c.moveTo(500, 900); c.bezierCurveTo(700, 560, 1200, 560, 1500, 900); c.closePath(); c.fill(); c.stroke(); });
    pill(t, A('car', 72), 1e9, 960, 170, 'NO CAR CAN REACH YOU', { bg: '#4a7aa8', size: 60 });
  });
  fx(A("shouldn't", 72) - .4, 'heartbeat', -3);
  sh(A('safe', 72) - .3, (lt, d, t) => {   // «чувствуешь себя в безопасности. Зря.»
    flat(lt, push(d, 960, 540, 1.0, 1.06), {}, () => { const c = S.c; c.fillStyle = '#4a3a2a'; c.fillRect(0, 0, W, H); warmK(.35); hero(960, 1140, 150, { view: 'front', mood: lt < 2 ? 'happy' : 'worried', lamp: false }); });
    const k = clamp((lt - 2.2) / 1.2); S.c.fillStyle = `rgba(10,20,50,${.45 * k})`; S.c.fillRect(0, 0, W, H);
  });
  // ================= 73. весна =================
  resAt(p(73), { day: 240 });
  sh(p(73) - .1, (lt, d, t) => {   // весна: грязь везде
    flat(lt, pan(d, 900, 1000, 540, 1.1, 1.0), {}, () => { OUT.farm(t, { season: 'summer' }); const c = S.c; c.fillStyle = 'rgba(80,56,30,.7)'; for (let i = 0; i < 14; i++) { ell(rnd(i, 1) * W, 760 + rnd(i, 2) * 300, 130 + rnd(i, 3) * 160, 22 + rnd(i, 4) * 24); c.fill(); } warmK(.06, '120,255,140'); }); season('SPRING', '#4f9a5a', p(73) + .2);
  }, { tr: 'dip' });
  fx(A('mud', 73), 'crunch', -6);
  sh(A('mud', 73) - .3, (lt, d, t) => {   // сапоги вязнут в грязи: герой стоит на земле, следы за ним
    flat(lt, [[0, 760, 540, 1.0], [d, 1160, 540, 1.0]], {}, () => { const c = S.c; { const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#8ab0d0'); g.addColorStop(1, '#e8f0e0'); c.fillStyle = g; c.fillRect(-400, 0, 2800, 660); } c.fillStyle = '#5a3e22'; c.fillRect(-400, 640, 2800, 440); c.fillStyle = '#7a5a34'; for (let i = 0; i < 16; i++) { ell(rnd(i, 5) * 2600, 720 + rnd(i, 6) * 300, 100, 20); c.fill(); }
      const hx = lerp(700, 1200, lt / d), ph = lt * .8; c.fillStyle = '#3a2410'; for (let k = 0; k < 6; k++) { ell(hx - 60 - k * 90, 940, 26, 8); c.fill(); } c.fillStyle = 'rgba(30,18,6,.5)'; ell(hx, 944, 110, 18); c.fill();
      heroWalk(hx, 940, 115, ph, { view: 'side', facing: 1, mood: 'tired', lamp: false, k: .8 }); for (let i = 0; i < 6; i++) { const u = (lt * 1.6 + i / 6) % 1; c.fillStyle = '#4a3018'; ell(hx + i * 18 - 40, 940 - u * 60, 7, 7); c.fill(); } });
  });
  fx(A('potatoes', 73), 'pop', -5);
  sh(A('potatoes', 73) - .4, (lt, d, t, r) => {   // Лена сажает картошку неправильно
    flat(lt, push(d, 960, 560, 1.0, 1.08), {}, () => { const c = S.c; P.skyGrad('#8ab0d0', '#e8f0e0', 640); c.fillStyle = '#5a3e22'; c.fillRect(0, 640, W, 440);
      c.fillStyle = '#2f5420'; ell(1500, 380, 260, 230); c.fill(); c.fillStyle = '#3a2a1c'; c.fillRect(1480, 520, 40, 160); c.fillStyle = 'rgba(0,0,0,.28)'; ell(1500, 760, 380, 70); c.fill();
      const pot = (x, y, up) => { c.save(); c.translate(x, y); c.fillStyle = '#4a3018'; ell(0, 0, 80, 22); c.fill(); c.fillStyle = '#c8a060'; c.strokeStyle = '#16181d'; c.lineWidth = 4; ell(0, -24, 34, 26); c.fill(); c.stroke(); c.strokeStyle = '#4a9a3a'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -24 + (up ? 26 : -26)); c.lineTo(0, -24 + (up ? 70 : -76)); c.stroke(); c.restore(); };
      pot(520, 880, true); pot(900, 900, false); pot(1500, 800, false); c.fillStyle = '#4a3018'; ell(900, 990, 80, 80); c.fill();
      lena(t, 400, 1080, 100, { facing: 1, mood: 'happy', armL: [.6, .6], armR: [.6, .6], lean: .15 }); });
    [['UPSIDE DOWN', 'upside'], ['TOO DEEP', 'deep'], ['IN THE SHADE', 'shade']].forEach(([s, w], i) => pill(t, A(w, 73) - .1, 1e9, 520 + i * 450, 200 + i * 20, s, { bg: ['#c8312b', '#2f6fb5', '#3a3d44'][i], size: 54, rot: -.03 + i * .03 }));
  }, { tr: 'whip', dir: 1 });
  fx(A('worst', 73), 'pop', -5);
  sh(A('worst', 73) - .4, (lt, d, t) => {   // та же шутка в третий раз
    flat(lt, push(d, 960, 540, 1.0, 1.06), {}, () => { const c = S.c; P.skyGrad('#8ab0d0', '#e8f0e0', 700); c.fillStyle = '#5a3e22'; c.fillRect(0, 700, W, 380); lena(t, 1250, 1140, 150, { facing: -1, mood: 'happy', look: [-10, 0] }); hero(700, 1140, 150, { view: 'front', mood: 'tired', lamp: false }); });
    bubble(1380, 220, 520, 190, "WE'LL LIVE ON POTATOES", { tail: [1300, 380], size: 54 });
  });
  fx(A('stop', 73), 'wind', -3);
  sh(A('laugh', 73) - .3, (lt, d, t) => {   // смех обрывается: вы оба замолкаете — а вдруг сбудется
    const k = clamp((lt - (A('stop', 73) - A('laugh', 73) + .3)) / .6);
    flat(lt, push(d, 960, 540, 1.0, 1.06), {}, () => { const c = S.c; P.skyGrad('#8ab0d0', '#e8f0e0', 700); c.fillStyle = '#5a3e22'; c.fillRect(0, 700, W, 380); const sh2 = (1 - k) * Math.sin(t * 14) * .05;
      lena(t, 1180, 1140, 150, { facing: -1, mood: k > .5 ? 'worried' : 'happy', tilt: sh2 }); hero(740, 1140, 150, { view: 'front', mood: k > .5 ? 'worried' : 'happy', lamp: false, tilt: sh2 }); });
    S.c.fillStyle = `rgba(20,24,40,${.3 * k})`; S.c.fillRect(0, 0, W, H);
  });
  // ================= 74. сообщения знают всё =================
  resAt(p(74), { day: 260 });
  fx(A('messages', 74), 'buzz', -3); fx(A('ate', 74), 'ping', -5); fx(A('sleep', 74), 'ping', -5); fx(A('goat', 74), 'hit', -4);
  sh(p(74) - .1, (lt, d, t, r) => UIX.phoneScreen(t, lt, { dark: true, title: 'Unknown', buzz: .2, msgs: [{ at: r(A('ate', 74)) - .3, text: 'You ate beans at noon.', from: 'x' }, { at: r(A('sleep', 74)) - .3, text: 'You sleep on your left side.', from: 'x' }, { at: r(A('goat', 74)) - .2, text: 'The goat is named Lucy.', from: 'x' }] }), { tr: 'dip' });
  fx(A('closer', 74), 'riser', -6, 2);
  sh(A('closer', 74) - .5, (lt, d, t) => {   // кольца сжимаются вокруг фермы на карте
    const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2a3a'); g.addColorStop(1, '#0c1620'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(120,160,200,.18)'; c.lineWidth = 2; for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo(i * 100, 0); c.lineTo(i * 100, H); c.stroke(); c.beginPath(); c.moveTo(0, i * 60); c.lineTo(W, i * 60); c.stroke(); }
    for (let i = 0; i < 4; i++) { const k = ((lt * .35 + i / 4) % 1), rad = lerp(700, 40, k); c.strokeStyle = `rgba(224,38,31,${.2 + .6 * k})`; c.lineWidth = 6; c.beginPath(); c.arc(960, 540, rad, 0, TAU); c.stroke(); }
    c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(960, 540, 18, 0, TAU); c.fill(); outlined('FARM', 960, 620, 54);
  }, { tr: 'whip', dir: 1 });
  fx(A('sleeping', 74), 'heartbeat', -2);
  sh(A('still', 74) - .6, (lt, d, t) => {   // ночью: ты не спишь, рядом спит Лена
    flat(lt, push(d, 960, 560, 1.0, 1.12), {}, () => { IN.farmKitchen(t, { season: 'winter', stove: .4, lamp: 0 }); const c = S.c; c.fillStyle = 'rgba(5,8,20,.5)'; c.fillRect(0, 0, W, H);
      c.save(); c.translate(1100, 880); c.rotate(-Math.PI / 2 + .1); c.translate(0, -60); lena(t, 0, 0, 70, { blink: 1 }); c.restore(); hero(780, 950, 100, { view: 'front', mood: 'scared', lamp: false, look: [10, 0] }); glow(960, 780, 320, '#4a7ab8', .15 + .1 * Math.sin(t * 6)); });
  });
}
