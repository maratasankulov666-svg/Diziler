// Часть 2: заправка и вирусный ролик (26–29), мотель и толпа (30–33), эскорт и отель-сказка (34–41), «Программа» (42–49).
import { W, H, S, TAU, clamp, lerp, inv, eIO, eOut, eIn, rnd, fbm1, noise1, spring, wobble, ballistic, impactsOf, ell, rr, rgba, mixC,
  glow, darkness, puff, contactShadow, sparks, shards, motes, hero, armTo, handPos, outlined, pill, UI, countUp, fmt, stage, ground, scatter, crowd, personDraw, look,
  OUT, IN, UIX, CAST, flat, push, card, walkPose, stepPhase, setCam, cam, proj } from './kit.js';
import { drawStick } from '../../styles/stick/stickman.js';

// ---------------------------------------------------------------- общие мелочи
const SED = () => OUT.sedan('#8a4a38');                           // машина героя (как в стоянке пещеры)
let HCAR = null; const hcar = () => HCAR || (HCAR = SED());
const GAS_L = { amb: .5, sun: .7, dir: [-.4216, .7379, -.527], tint: null, glass: ['#6a8098', '#1a2430'], sh: '#0a0e18' };
const lcam = (lt, d, a, b, e = eIO) => { const u = e(clamp(lt / d)), o = {}; for (const k in a) o[k] = lerp(a[k], b && b[k] != null ? b[k] : a[k], u); return o; };
const hand3 = (lt, a = 2) => ({ x: fbm1(lt * .5, 3) * a, y: fbm1(lt * .4, 8) * a * .6 });
// угол руки куклы drawStick (плечо ±.57R, -3.6R; плечо .95R, предплечье .9R): [плечо, локоть] для кисти в точке (tx,ty) относительно ног
function stickArm(R, side, tx, ty, bend = 1) {
  const sx = side * R * .57, sy = -R * 3.6, L1 = R * .95, L2 = R * .9, dx = tx - sx, dy = ty - sy, d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1, L1 + L2 - .5);
  const a0 = Math.atan2(dx, dy), al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), s = a0 + side * bend * al;
  const ex = sx + Math.sin(s) * L1, ey = sy + Math.cos(s) * L1; return [s, Math.atan2(tx - ex, ty - ey) - s];
}
// кассирша крупно (для близких планов): x,y — ноги; arms: {armL:[tx,ty], armR:[tx,ty]} в долях R
function cashierBust(t, x, y, R, o = {}) {
  const c = S.c, pose = { outfit: CAST.cashier, mood: o.mood || 'scared', look: o.look || [0, 0], blink: 0, lean: o.lean || 0, ponySw: Math.sin(t * 3) * .2, armL: [-.15, 0], armR: [.15, 0] };
  if (o.armL) pose.armL = stickArm(R, -1, o.armL[0] * R, o.armL[1] * R); if (o.armR) pose.armR = stickArm(R, 1, o.armR[0] * R, o.armR[1] * R, 1);
  c.save(); drawStick(c, x, y, R, pose); c.restore();
  return pose;
}
function phoneProp(x, y, R, rec, t, back = true) {   // телефон в руке (виден задней стороной с объективом)
  const c = S.c; c.save(); c.translate(x, y); c.fillStyle = '#15171c'; c.strokeStyle = '#000'; c.lineWidth = Math.max(1.5, R * .05);
  c.beginPath(); c.roundRect(-R * .3, -R * .85, R * .6, R * 1.1, R * .09); c.fill(); c.stroke();
  if (back) { c.fillStyle = '#242830'; c.beginPath(); c.arc(-R * .1, -R * .66, R * .12, 0, TAU); c.fill(); c.fillStyle = '#0a0c10'; c.beginPath(); c.arc(-R * .1, -R * .66, R * .07, 0, TAU); c.fill(); }
  c.restore(); if (rec && Math.sin(t * 6) > -.2) { c.fillStyle = '#ff2a2a'; c.beginPath(); c.arc(x + R * .18, y - R * .72, R * .05, 0, TAU); c.fill(); glow(x + R * .18, y - R * .72, R * .5, '#ff2a2a', .5); }
}
// щетина: точки по нижней части лица героя (центр головы hx,hy, радиус R)
function stubble(hx, hy, R, a = .55, seed = 4) {
  const c = S.c; c.save(); c.fillStyle = `rgba(30,24,22,${a})`; for (let i = 0; i < 70; i++) { const u = rnd(i, seed) * 2 - 1, v = rnd(i, seed + 1), x = hx + u * R * .62, y = hy + R * (.18 + v * .62 * (1 - Math.abs(u) * .55));
    if (Math.hypot((x - hx) / (R * .98), (y - hy) / (R * .98)) > .96) continue; c.fillRect(x, y, Math.max(1.2, R * .022), Math.max(1.2, R * .028)); } c.restore();
}
// грудной портрет героя на фоне bg(); поверх — подсказки: o.tears, o.stubble, o.hat
function bust(t, lt, d, bg, o = {}) {
  flat(lt, [[0, W / 2, 560, 1.0], [d, W / 2 + (o.dx || 0), 540, o.zoom || 1.1]], { hits: o.hits || [], punch: o.punch || .06 }, () => {
    if (bg) bg(t, lt); const R = o.R || 170, Y = o.Y || 1240, h = hero(W / 2, Y, R, { view: 'front', mood: 'worried', look: [0, -2], ...o.hero });
    const hc = [W / 2, Y - R * 4.95];
    if (o.stubble) stubble(hc[0], hc[1], R, o.stubble);
    if (o.after) o.after(hc, R, Y);
  });
}
// слёзы на щеках (головa в hc)
function tears(t, t0, hx, hy, R, n = 2) {
  const c = S.c; if (t < t0) return; c.save();
  for (let s = -1; s <= 1; s += 2) for (let k = 0; k < n; k++) { const ph = ((t - t0) * .55 + k * .5 + (s > 0 ? .25 : 0)) % 1, x = hx + s * R * (.42 + ph * .05), y = hy + R * (.05 + ph * .72), a = Math.sin(Math.PI * Math.min(1, ph * 1.1)) * .9;
    c.fillStyle = `rgba(160,215,255,${a})`; c.beginPath(); c.moveTo(x, y - R * .09); c.quadraticCurveTo(x + R * .06, y + R * .02, x, y + R * .07); c.quadraticCurveTo(x - R * .06, y + R * .02, x, y - R * .09); c.fill(); } c.restore();
}
function grad(a, b) { const g = S.c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); S.c.fillStyle = g; S.c.fillRect(-60, -60, W + 120, H + 120); }
// видоискатель телефона поверх кадра
function viewfinder(t, lt, label = 'REC') {
  const c = S.c, m = 70; c.save(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.lineCap = 'round';
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m - 110, 1, -1], [W - m, H - m - 110, -1, -1]]) { c.beginPath(); c.moveTo(x, y + sy * 70); c.lineTo(x, y); c.lineTo(x + sx * 70, y); c.stroke(); }
  if (Math.sin(lt * 7) > -.3) { c.fillStyle = '#ff2a2a'; c.beginPath(); c.arc(m + 40, m + 60, 18, 0, TAU); c.fill(); }
  outlined(label, m + 110, m + 62, 54, { align: 'left', fill: '#fff', sw: .12, shadow: false });
  const sec = Math.min(40, Math.floor(lt * 10)); outlined('00:' + String(sec).padStart(2, '0'), W - m - 20, m + 62, 54, { align: 'right', fill: '#fff', sw: .12, shadow: false });
  c.restore();
}
const handOf = (R, sh, [s, e]) => [sh[0] + Math.sin(s) * R * .95 + Math.sin(s + e) * R * .9, sh[1] + Math.cos(s) * R * .95 + Math.cos(s + e) * R * .9];
// герой в 3D-комнате с предметом в правой руке: handLocal — кисть в долях R от ног (x вправо, y вверх отрицательный)
function heroHold(st, X, Z, o, handLocal, drawProp, side = 1) {
  const p = proj(X, o.y || 0, Z), R = cam.f * 27 / p[2], view = o.view || 'front', fc = o.facing || 1, ang = armTo(R, view, side, [handLocal[0] * R, handLocal[1] * R], fc);
  const inf = IN.heroAt3(X, Z, { st, ...o, [side > 0 ? 'armR' : 'armL']: ang }), hp = handPos(R, view, side, ang, fc);
  st.add(inf.z - .5, () => drawProp(inf.x + hp[0], inf.y + hp[1], R)); return inf;
}


// ---------------------------------------------------------------- экраны: стена ТВ, блокировка телефона, голосовая почта
const CHAN = ['WORLD 24', 'NEWS NOW', 'GLOBE TV', 'MORNING LIVE', 'CHANNEL 9', 'DAILY WIRE'];
function tvWall(t, lt) {
  const c = S.c; grad('#12141a', '#07080c'); c.fillStyle = '#1c1f27'; c.fillRect(0, 0, W, H);
  const cw = 560, ch = 315, gx = 60, x0 = 105, y0 = 110;
  for (let i = 0; i < 6; i++) { const col = i % 3, row = Math.floor(i / 3), x = x0 + col * (cw + gx + 2), y = y0 + row * (ch + 150), on = clamp((lt - i * .12) * 6);
    c.fillStyle = '#05060a'; c.beginPath(); c.roundRect(x - 18, y - 18, cw + 36, ch + 36, 14); c.fill(); c.strokeStyle = '#3a3e48'; c.lineWidth = 4; c.stroke();
    c.save(); c.beginPath(); c.rect(x, y, cw, ch); c.clip(); c.globalAlpha = on; c.translate(x, y); c.scale(cw / W, ch / H); UIX.viralVideo(t, lt + .4 + i * .13, { from: 0, to: 40000000, title: 'LUNCH BREAK' }); c.restore();
    c.fillStyle = '#d0201f'; c.fillRect(x, y + ch - 58, cw, 58); c.fillStyle = '#fff'; c.fillRect(x, y + ch - 58, 18, 58); outlined('THE LAST MAN', x + 34, y + ch - 28, 34, { align: 'left', fill: '#fff', shadow: false, sw: .1 });
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x + cw - 190, y + 12, 178, 44, 8); c.fill(); outlined(CHAN[i], x + cw - 101, y + 35, 30, { fill: '#14171f', stroke: '#fff', sw: 0, shadow: false });
    c.fillStyle = Math.sin(lt * 5 + i) > 0 ? '#ff3a3a' : '#701818'; c.beginPath(); c.arc(x + 30, y + 34, 10, 0, TAU); c.fill();
    glow(x + cw / 2, y + ch / 2, 420, '#8ab4ff', .08 * on);
    c.fillStyle = '#2a2d36'; c.fillRect(x + cw / 2 - 40, y + ch + 18, 80, 40); c.fillRect(x + cw / 2 - 120, y + ch + 52, 240, 16); }
  outlined('EVERY CHANNEL. SAME CLIP.', W / 2, 1000, 70, { fill: UI.key, sw: .12, alpha: clamp((lt - .6) * 3), scale: 1 });
}
function phoneBody(cx, py, pw, ph, glowC = null) {
  const c = S.c, px = cx - pw / 2; if (glowC) glow(cx, py + ph / 2, 700, glowC, .22);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.roundRect(px + 10, py + 18, pw, ph, 70); c.fill();
  c.fillStyle = '#0c0e13'; c.beginPath(); c.roundRect(px, py, pw, ph, 70); c.fill(); c.strokeStyle = '#3a404c'; c.lineWidth = 6; c.stroke();
  return [px + 22, py + 22, pw - 44, ph - 44];
}
function lockScreen(t, lt, o) {
  const c = S.c; grad('#101826', '#05080e'); const cnt = Math.round(300 * eOut(inv(o.from, o.to, t))), bz = clamp(lt * 4);
  const [sx, sy, sw, sh] = phoneBody(560, 60, 560, 920, '#5a7aff');
  c.save(); c.beginPath(); c.roundRect(sx, sy, sw, sh, 52); c.clip(); const g = c.createLinearGradient(0, sy, 0, sy + sh); g.addColorStop(0, '#2a3c6a'); g.addColorStop(1, '#10162a'); c.fillStyle = g; c.fillRect(sx, sy, sw, sh);
  c.textAlign = 'center'; outlined('3:47', sx + sw / 2, sy + 150, 140, { fill: '#fff', sw: .06, shadow: false }); outlined('SATURDAY', sx + sw / 2, sy + 250, 40, { fill: '#c9d4f0', sw: .06, shadow: false });
  const kinds = [['MISSED CALL', 'Mom', '#ff5a4a'], ['MISSED CALL', 'Unknown', '#ff5a4a'], ['MESSAGE', 'Sister', '#4ac0ff'], ['MISSED CALL', 'Mom', '#ff5a4a'], ['MESSAGE', 'Mom', '#4ac0ff']];
  for (let k = 0; k < 5; k++) { const n = cnt - k; if (n < 1) continue; const e = k === 0 ? eOut(((t * 14) % 1)) : 1, y = sy + 310 + k * 124 + (k === 0 ? (1 - e) * -40 : 0), kd = kinds[n % 5];
    c.globalAlpha = (1 - k * .13) * (k === 0 ? .4 + .6 * e : 1); c.fillStyle = 'rgba(240,244,255,.92)'; c.beginPath(); c.roundRect(sx + 24, y, sw - 48, 104, 26); c.fill();
    c.fillStyle = kd[2]; c.beginPath(); c.arc(sx + 80, y + 52, 26, 0, TAU); c.fill(); c.fillStyle = '#14171f'; c.textAlign = 'left'; c.font = 'bold 24px Arial'; c.fillText(kd[0], sx + 130, y + 34); c.font = 'bold 40px Arial'; c.fillText(kd[1], sx + 130, y + 76); c.globalAlpha = 1; }
  c.restore(); c.save(); const sh1 = clamp(1 - (t - o.from) * .4) * clamp((t - o.from + .2) * 3);
  UIX.odometer(1380, 400, 330, cnt, { digits: 3, fill: '#ffffff' }); outlined('MISSED CALLS', 1380, 590, 96, { fill: '#ff5a4a', sw: .12 });
  const fin = spring(t, o.to, 3, .4); if (cnt >= 300) outlined('!!!', 1380, 740, 160, { fill: UI.key, scale: fin, rot: -.06 }); c.restore();
}
function voicemailScreen(t, lt, o) {
  const c = S.c; grad('#101826', '#05080e'); const [sx, sy, sw, sh] = phoneBody(560, 60, 560, 920, '#7a6aff');
  c.save(); c.beginPath(); c.roundRect(sx, sy, sw, sh, 52); c.clip(); c.fillStyle = '#161c2c'; c.fillRect(sx, sy, sw, sh);
  c.fillStyle = '#c28a5a'; c.beginPath(); c.arc(sx + sw / 2, sy + 210, 110, 0, TAU); c.fill(); outlined('M', sx + sw / 2, sy + 215, 120, { fill: '#fff', sw: .08, shadow: false });
  outlined('Mom', sx + sw / 2, sy + 390, 100, { fill: '#fff', sw: .06, shadow: false }); outlined('VOICEMAIL', sx + sw / 2, sy + 470, 44, { fill: '#a9b4d4', sw: .06, shadow: false });
  const pt = t - o.t0, on = pt > 0; for (let i = 0; i < 26; i++) { const a = on ? (.25 + .75 * Math.abs(Math.sin(i * .7 + t * 9) * Math.sin(i * .31 + t * 3.1))) * (.6 + .4 * noise1(t * 4, i)) : .1; const h = 20 + a * 170; c.fillStyle = on ? '#ff8a9a' : '#4a5274'; c.beginPath(); c.roundRect(sx + 34 + i * 18, sy + 640 - h / 2, 10, h, 5); c.fill(); }
  c.fillStyle = '#2f7cf6'; c.beginPath(); c.arc(sx + sw / 2, sy + 800, 56, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(sx + sw / 2 - 16, sy + 775); c.lineTo(sx + sw / 2 + 24, sy + 800); c.lineTo(sx + sw / 2 - 16, sy + 825); c.fill();
  c.restore();
  ['Please call me.', 'Please.', 'Please.'].forEach((tx, i) => { const k = spring(t, o.pl[i] - .1, 3, .45); if (k <= 0) return; c.save(); c.translate(1380, 330 + i * 190); c.scale(k, k); c.rotate((i - 1) * .03); outlined(tx, 0, 0, i === 0 ? 120 : 140, { fill: i ? '#ff8a9a' : '#fff' }); c.restore(); });
}

export function part2(X) {
  const { A, P0, PE, AT, fx, resAt, noSubAt } = X;
  let NS = 0; const DBG = typeof location !== 'undefined' && /dbg=1/.test(location.search);
  const shot = (t0, fn, o) => { NS++; if (DBG) console.log('P2SHOT ' + NS + ' ' + t0.toFixed(2)); X.shot(t0, fn, o); };
  // ================================================================ 26: заправка, кассирша роняет кофейник
  resAt(P0(26), { day: 3, men: 1 });
  fx(P0(26), 'amb:calm'); fx(P0(26), 'mus', .3);
  const t26 = [P0(26), A('tank', 26) - .1, A('stomach', 26) - .15, A('bell', 26) - .1, A('cashier', 26) - .1, A('looks', 26) - .1, A('stubble', 26) - .6, A('drops', 26) - .6];
  const stop26 = P0(26) + 2.1;
  fx(P0(26) + .2, 'engine', -4); fx(stop26, 'thud', -8); fx(stop26 + .15, 'engine_start', -14);
  shot(t26[0], (lt, d, t) => {   // машина героя тормозит у колонки
    const cx = lt / d, D = lerp(2.6, 19.4, eOut(clamp(lt / 2.1))), dip = lt > 2.0 ? Math.sin((lt - 2.0) * 12) * Math.exp(-(lt - 2.0) * 5) * .03 : 0;
    flat(lt, [[0, 760, 600, 1.25], [d, 700, 560, 1.55]], { hits: [2.05], punch: .03 }, () => {
      const r = OUT.gasStation(t, {});
      OUT.drawVehicle(r.cm, hcar(), -7.9, D, 0, { light: GAS_L, bob: dip, on: { tail: lt > 1.2 ? 1 : .35, brake: 0 } });
      if (lt > 1.4 && lt < 2.1) puff(t, P0(26) + 2.0, r.cm.P(-7.9, 0, 19.4)[0], r.cm.P(-7.9, 0, 19.4)[1], { n: 8, spread: 90, up: .1, life: .8, size: 9, a: .25 });
    });
  });
  // приборка: бензин на нуле
  fx(t26[1], 'beep', -4); fx(t26[1] + .5, 'beep', -4);
  shot(t26[1], (lt, d, t) => {
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 560, 1.08]], { hits: [.3] }, () => {
      grad('#0c0e12', '#1a1c22'); const c = S.c; glow(960, 520, 700, '#4a6a8a', .08);
      c.fillStyle = '#16181d'; c.beginPath(); c.moveTo(-60, 1080); c.bezierCurveTo(300, 700, 1620, 700, 1980, 1080); c.fill();           // козырёк приборки
      c.fillStyle = '#0a0b0e'; c.beginPath(); c.arc(960, 1340, 620, Math.PI * 1.1, Math.PI * 1.9); c.lineTo(960, 1340); c.fill();                // руль
      c.strokeStyle = '#2a2d34'; c.lineWidth = 36; c.beginPath(); c.arc(960, 1360, 700, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
      const gx = 960, gy = 470, gr = 270; c.fillStyle = '#05070a'; ell(gx, gy, gr + 30, gr + 30); c.fill(); c.strokeStyle = '#3a3e48'; c.lineWidth = 10; c.stroke();
      for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.15 + i * .1), r0 = gr - 20, r1 = gr - (i % 4 === 0 ? 60 : 40); c.strokeStyle = i < 2 ? '#ff4a3a' : '#cfd6e0'; c.lineWidth = i % 4 === 0 ? 8 : 4; c.beginPath(); c.moveTo(gx + Math.cos(a) * r0, gy + Math.sin(a) * r0); c.lineTo(gx + Math.cos(a) * r1, gy + Math.sin(a) * r1); c.stroke(); }
      outlined('E', gx - 170, gy + 20, 70, { fill: '#ff4a3a', sw: .1, shadow: false }); outlined('F', gx + 170, gy + 20, 70, { fill: '#cfd6e0', sw: .1, shadow: false });
      const na = Math.PI * (1.15 + .02 + Math.sin(lt * 31) * .008 * Math.max(0, 1 - lt * 1.5) + (lt < .5 ? .1 * (1 - lt / .5) : 0)); c.strokeStyle = '#ffd23f'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(na) * (gr - 30), gy + Math.sin(na) * (gr - 30)); c.stroke();
      c.fillStyle = '#1a1c20'; c.beginPath(); c.arc(gx, gy, 24, 0, TAU); c.fill();
      const blink = Math.sin(lt * 8) > 0 ? 1 : .25; glow(gx, gy + 150, 160, '#ff3a2a', .6 * blink);       // лампа «бак пуст»
      c.fillStyle = `rgba(255,70,50,${.4 + .6 * blink})`; c.beginPath(); c.roundRect(gx - 55, gy + 105, 90, 90, 14); c.fill(); c.fillStyle = '#220a08'; c.fillRect(gx - 42, gy + 120, 50, 62); c.fillRect(gx + 8, gy + 140, 14, 30);
      c.fillStyle = `rgba(255,255,255,${.4 + .6 * blink})`; c.fillRect(gx - 38, gy + 128, 40, 14);
    });
    pill(t, A('empty', 26) + .05, 1e9, 960, 160, 'TANK: EMPTY', { bg: '#c0302a', size: 66 });
  }, { tr: 'whip', dir: 1 });
  fx(A('stomach', 26), 'rumble', -6);
  shot(t26[2], (lt, d, t) => {   // вышел из машины, держится за живот, идёт к магазину
    const ph = lt * .8, x0 = -6.3, D0 = 18.2;
    flat(lt, [[0, 720, 610, 2.0], [d, 960, 600, 1.6]], {}, () => {
      const r = OUT.gasStation(t, {}), cm = r.cm; OUT.drawVehicle(cm, hcar(), -7.9, 19.4, 0, { light: GAS_L, on: { tail: .35 } });
      const k = eIO(clamp(lt / d)), X = lerp(x0, 1.1, k), D = lerp(D0, 31, k), p = cm.P(X, 0, D), R = 36 * cm.s(D);
      hero(p[0], p[1], R, { view: 'side', facing: 1, mood: 'tired', ...walkPose(stepPhase(lt * 40 * (1 + .1 * k), R) * 1.0, .8), armL: lt < 1 ? [.9, 1.5] : undefined, vel: 60 });
    });
  }, { tr: 'whip', dir: -1 });
  // колокольчик на двери, вход в магазин
  fx(t26[3], 'ping', -4); fx(t26[3] + .12, 'ping', -8); fx(t26[3] + .15, 'step', -6); fx(t26[3] + .65, 'step', -6); fx(t26[3] + 1.1, 'step', -6);
  fx(P0(26), 'amb:store');
  shot(t26[3], (lt, d, t) => {   // изнутри, у двери: колокольчик, герой заходит
    const k = lt / d, Z = lerp(-120, 90, eIO(clamp(lt / (d + .4)))), s0 = lcam(lt, d, { x: 40, y: 135, z: -330, f: 1000 }, { x: 60, y: 140, z: -300, f: 1050 });
    const sw = Math.sin(lt * 14) * Math.exp(-lt * 2.2) * .5;
    IN.gasShop(t, { cam: { ...s0, yaw: -.02 }, lights: 1, actors: st => {
      IN.heroAt3(-70, Z, { st, view: 'back', mood: 'tired', ...walkPose(stepPhase((Z + 120) * 3.2, 25)) });
    } });
    const c = S.c; c.save(); c.fillStyle = '#14161a'; c.fillRect(0, 0, W, 54); c.fillStyle = '#2a2d33'; c.fillRect(0, 54, W, 8);        // притолока двери над объективом
    c.translate(300, 62); c.rotate(sw); c.strokeStyle = '#9a8a5a'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 54); c.stroke();
    c.fillStyle = '#e0b43a'; c.beginPath(); c.moveTo(-28, 112); c.quadraticCurveTo(-30, 62, 0, 56); c.quadraticCurveTo(30, 62, 28, 112); c.closePath(); c.fill(); c.strokeStyle = '#6a5014'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#6a5014'; c.beginPath(); c.arc(0, 116, 8, 0, TAU); c.fill(); c.restore();
  }, { tr: 'whip', dir: 1 });
  fx(A('nineteen', 26) - .3, 'hit', -9);
  shot(t26[4], (lt, d, t) => {   // кассирша: ей лет девятнадцать
    const s0 = lcam(lt, d, { x: 90, y: 135, z: 120, f: 1150 }, { x: 125, y: 138, z: 190, f: 1450 }), hh = hand3(lt);
    IN.gasShop(t, { cam: { ...s0, yaw: .03 }, lights: 1, drop: 1e9 });
    pill(t, A('nineteen', 26) - .1, 1e9, 1450, 210, '19', { bg: '#3a8ad8', size: 80, rot: .04 });
  }, { tr: 'whip', dir: -1 });
  fx(A('looks', 26), 'hit', -8);
  shot(t26[5], (lt, d, t) => {   // она поднимает глаза (крупно)
    const R = 175;
    flat(lt, [[0, W / 2, 520, 1.0], [d, W / 2, 520, 1.12]], {}, () => {
      IN.gasShop(t, { cam: { x: 140, y: 150, z: 330, f: 1500 }, lights: 1, cashier: false, drop: 1e9 });
      const lk = clamp(lt / .5);
      cashierBust(t, W / 2, 1240, R, { mood: 'neutral', look: [lerp(-1, 0, eOut(lk)) * R * .2, lerp(R * .45, 0, eOut(lk))], lean: lerp(.05, 0, eOut(lk)) });
    });
  });
  shot(t26[6], (lt, d, t) => {   // твоё лицо: щетина три дня (глазами кассирши)
    bust(t, lt, d, (t) => { IN.gasShop(t, { cam: { x: -60, y: 160, z: -300, f: 1000, yaw: .05 }, lights: 1, cashier: false, drop: 1e9 }); }, { stubble: .6, hero: { mood: 'neutral' }, zoom: 1.14, R: 185, Y: 1300,
      after: (hc, R) => { const k = spring(t, A('stubble', 26) - .2, 3, .4); if (k > 0) { S.c.save(); S.c.translate(hc[0] + R * 1.6, hc[1] + R * 1.15); S.c.scale(k, k); outlined('3 DAYS', 0, 0, 78, { fill: UI.key, rot: -.05 }); S.c.restore(); } } });
  }, { tr: 'flash' });
  fx(A('drops', 26) - .05, 'glass', -2); fx(A('drops', 26) + .35, 'drip', -10);
  shot(t26[7], (lt, d, t) => {   // кофейник падает и разбивается
    const s0 = lcam(lt, d, { x: 150, y: 120, z: 200, f: 1300 }, { x: 150, y: 80, z: 260, f: 1700 }), td = A('drops', 26);
    flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 560, 1.06]], { hits: [td - t26[7] + .02], shakes: [td - t26[7] + .3], shake: 8 }, () => {
      IN.gasShop(t, { cam: { ...s0 }, lights: 1, drop: td });
    });
  }, { tr: 'whip', dir: 1 });

  // ================================================================ 27: «Ты парень» — она достаёт телефон
  const sand = (x, y, R, rot = 0) => { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); const w = R * 1.05, h = R * .6;
    c.fillStyle = '#d9a35a'; c.strokeStyle = '#3a2a14'; c.lineWidth = Math.max(1.5, R * .05); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h * .32, h * .15); c.fill(); c.stroke();
    c.fillStyle = '#6cc04a'; c.fillRect(-w / 2 - 2, -h / 2 + h * .3, w + 4, h * .1); c.fillStyle = '#e8584a'; c.fillRect(-w / 2 + 3, -h / 2 + h * .4, w - 6, h * .1); c.fillStyle = '#f2d36a'; c.fillRect(-w / 2, -h / 2 + h * .5, w, h * .08);
    c.fillStyle = '#d9a35a'; c.beginPath(); c.roundRect(-w / 2, -h / 2 + h * .58, w, h * .32, h * .15); c.fill(); c.stroke(); c.restore(); };
  fx(P0(27), 'amb:store');
  shot(P0(27) - .05, (lt, d, t) => {   // «Oh my God. Oh my God.» — руки у рта
    const g0 = A('god', 27, 0) - P0(27), g1 = A('god', 27, 1) - P0(27);
    flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 520, 1.12]], { hits: [g0, g1], punch: .05 }, () => {
      IN.gasShop(t, { cam: { x: 140, y: 150, z: 330, f: 1500 }, lights: 1, cashier: false, drop: 1e9 });
      const k = eOut(clamp(lt / .25)), jx = Math.sin(lt * 40) * 3;
      cashierBust(t, W / 2 + jx, 1240, 175, { mood: 'scared', armL: [lerp(-1.4, -.28, k), lerp(-1.5, -4.3, k)], armR: [lerp(1.4, .28, k), lerp(-1.5, -4.3, k)], look: [0, 0] });
    });
  });
  fx(A('god', 27, 0), 'hit', -10); fx(A('god', 27, 1), 'hit', -10);
  shot(A("you're", 27, 0) - .15, (lt, d, t) => {   // ты замер: в руке сэндвич
    const s0 = lcam(lt, d, { x: 10, y: 135, z: -330, f: 1000 }, { x: 20, y: 140, z: -300, f: 1250 }), Z = -10;
    flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 530, 1.05]], { hits: [.1] }, () => {
      IN.gasShop(t, { cam: { ...s0 }, lights: 1, cashier: false, actors: st => {
        heroHold(st, -20, Z, { view: 'front', mood: 'scared', look: [Math.sin(lt * 3) * 2, 0] }, [.8, -3.2], (x, y, R) => sand(x, y, R * .8, -.1));
      } });
    });
  }, { tr: 'whip', dir: 1 });
  fx(A('police', 27), 'click', -6);
  shot(A('police', 27) - .3, (lt, d, t) => {   // проводной телефон на стойке: рука тянется и замирает
    flat(lt, [[0, 960, 560, 1.0], [d, 960, 540, 1.1]], {}, () => {
      grad('#4a2c1a', '#2a180e'); const c = S.c; c.fillStyle = '#6a4630'; c.fillRect(0, 700, W, 400); c.fillStyle = '#7a5538'; c.fillRect(0, 690, W, 16);
      // настенная полка с табличкой
      c.fillStyle = '#d8d2c0'; c.fillRect(0, 0, W, 690); c.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 20; i++) c.fillRect(i * 100, 0, 3, 690);
      // телефон (трубка + аппарат)
      const px = 820, py = 700; c.fillStyle = '#b3262c'; c.beginPath(); c.roundRect(px - 190, py - 130, 380, 130, 30); c.fill(); c.strokeStyle = '#2a0a0c'; c.lineWidth = 7; c.stroke();
      c.fillStyle = '#8a1c20'; c.beginPath(); c.roundRect(px - 260, py - 195, 520, 70, 34); c.fill(); c.stroke();
      c.fillStyle = '#f2efe6'; for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(px - 70 + q * 70, py - 95 + r * 30, 12, 0, TAU); c.fill(); }
      c.fillStyle = '#f6efd8'; c.fillRect(px + 90, py - 118, 80, 36); outlined('911', px + 130, py - 100, 34, { fill: '#c0302a', sw: .08, shadow: false });
      // рука подходит к трубке и отдёргивается
      const k = lt < 1.1 ? eOut(clamp(lt / .9)) : 1 - eIO(clamp((lt - 1.2) / .6)), hx = lerp(1700, px - 150, k), hy = lerp(560, py - 215, k);
      c.save(); c.translate(hx, hy); c.rotate(-.4); c.strokeStyle = '#16181d'; c.lineWidth = 6; c.fillStyle = '#c8312b'; c.beginPath(); c.roundRect(150, -48, 640, 96, 40); c.fill(); c.stroke(); c.fillStyle = '#eceae4'; c.beginPath(); c.roundRect(-60, -40, 230, 80, 40); c.fill(); c.stroke(); c.restore();
      c.fillStyle = '#d9a35a'; for (let i = 0; i < 8; i++) { c.fillRect(1400 + i * 60, 600 - (i % 2) * 8, 40, 28); }
    });
  }, { tr: 'whip', dir: -1 });
  fx(A('worse', 27) - .1, 'hit', -6);
  shot(A('worse', 27) - .5, (lt, d, t) => {   // достаёт телефон, поднимает к лицу
    const k = eOut(clamp((lt - .3) / .55));
    flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 500, 1.16]], { hits: [.85], punch: .05 }, () => {
      IN.gasShop(t, { cam: { x: 140, y: 150, z: 330, f: 1500 }, lights: 1, cashier: false, drop: 1e9 });
      const R = 175, tx = lerp(.7, .55, k), ty = lerp(-2.4, -4.2, k), pose = cashierBust(t, W / 2, 1240, R, { mood: 'scared', armR: [tx, ty], armL: [-.3, -2.2], look: [R * .1, 0] });
      const sh = [W / 2 + R * .57, 1240 - R * 3.6], hp = handOf(R, sh, pose.armR); phoneProp(hp[0], hp[1], R, lt > .7, t, true);
    });
  }, { tr: 'flash' });


  // ================================================================ 28: сорок секунд видео, сорок миллионов просмотров
  fx(P0(28), 'beep', -8);
  shot(P0(28) - .05, (lt, d, t) => {   // видоискатель: ты с сэндвичем, растерян
    const s0 = lcam(lt, d, { x: 0, y: 135, z: -330, f: 1000 }, { x: 10, y: 140, z: -300, f: 1150 });
    flat(lt, [[0, W / 2, 540, 1.15], [d, W / 2, 520, 1.2]], { hand: 9, seed: 5 }, () => {
      IN.gasShop(t, { cam: { ...s0 }, lights: 1, cashier: false, actors: st => {
        heroHold(st, -20, 10, { view: 'front', mood: lt < 1.4 ? 'worried' : 'scared', look: [Math.sin(lt * 2) * 2, 0] }, [.8, -3.2], (x, y, R) => sand(x, y, R * .8, -.1));
      } });
    });
    viewfinder(t, lt);
    pill(t, A('confused', 28) - .15, 1e9, 1500, 880, 'CONFUSED', { bg: '#3a3d44', size: 64, rot: .03 });
  });
  fx(A('midnight', 28) - .3, 'whoosh', -4); fx(A('midnight', 28), 'riser', -6, 2.5); fx(A('million', 28) + .1, 'hit', -2);
  shot(A('midnight', 28) - .3, (lt, d, t) => {   // счётчик просмотров крутится до сорока миллионов
    UIX.viralVideo(t, lt, { from: 0, to: 40000000, title: 'LUNCH BREAK' });
    const k = spring(t, A('million', 28), 3, .4); if (k > 0) { S.c.save(); S.c.translate(1520, 760); S.c.scale(k, k); outlined('40 MILLION', 0, 0, 96, { fill: UI.key, rot: -.04 }); S.c.restore(); }
  }, { tr: 'whip', dir: 1 });
  fx(A('morning', 28) - .1, 'riser', -8, 1.5); fx(A('channel', 28), 'hit', -5);
  shot(A('morning', 28) - .35, (lt, d, t) => {   // стена телевизоров: везде один и тот же ролик
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.08]], {}, () => tvWall(t, lt));
  }, { tr: 'flash' });
  fx(A('last', 28, 0) - .2, 'ping', -4);
  shot(A('last', 28, 0) - .45, (lt, d, t) => {   // заголовок
    UIX.newsTicker(t, lt, { text: 'THE LAST MAN BUYS A SANDWICH' });
  }, { tr: 'whip', dir: -1 });

  // ================================================================ 29: сигнал, 300 пропущенных, мама
  fx(P0(29), 'amb:calm');
  const sig = A('signal', 29);
  fx(sig + .2, 'beep', -4); [0, .13, .27, .38, .55, .7, .8, .95, 1.05, 1.2].forEach(o => fx(sig + .4 + o, 'ping', -8 - (o * 2) % 3));
  shot(P0(29) - .05, (lt, d, t) => {   // снаружи: ты у колонки с пакетом, достаёшь телефон
    flat(lt, [[0, 760, 640, 2.4], [d, 640, 610, 2.8]], { hits: [d - .4], punch: .04 }, () => {
      const r = OUT.gasStation(t, {}), cm = r.cm; OUT.drawVehicle(cm, hcar(), -7.9, 19.4, 0, { light: GAS_L, on: { tail: .35 } });
      const p = cm.P(-6.2, 0, 18.4), R = 36 * cm.s(18.4), ang = armTo(R, 'front', 1, [R * .55, -R * 4.1]);
      hero(p[0], p[1], R, { view: 'front', mood: 'neutral', armR: lt > 1 ? ang : undefined, look: [R * .1, 0] });
    });
  }, { tr: 'whip', dir: 1 });
  shot(sig - .15, (lt, d, t) => {   // экран блокировки: уведомления лавиной
    lockScreen(t, lt, { from: sig + .3, to: A('hundred', 29) + .6 });
  }, { tr: 'flash' });
  fx(A('voicemail', 29), 'hit', -6);
  shot(A("mother's", 29) - .45, (lt, d, t) => {   // голосовое от мамы
    voicemailScreen(t, lt, { t0: A('voicemail', 29), pl: [A('please', 29, 0), A('please', 29, 1), A('please', 29, 2)] });
  }, { tr: 'whip', dir: -1 });
  fx(A('you', 29, 0) - .1, 'beep', -4);
  shot(A('please', 29, 2) + .5, (lt, d, t) => {   // звонишь: телефон у уха
    const R = 170, mc = t - A('screams', 29);
    bust(t, lt, d, (t) => { grad('#6f9ac8', '#a9c6de'); const c = S.c; c.fillStyle = '#cdd4d8'; c.fillRect(0, 780, W, 400); c.fillStyle = '#c83a2a'; c.fillRect(1320, 380, 190, 700); c.fillStyle = '#e8e6e0'; c.fillRect(1340, 420, 150, 220); c.fillStyle = '#7a8a90'; c.fillRect(1348, 430, 134, 100); },
      { R, Y: 1240, hero: { mood: 'worried', armR: armTo(R, 'front', 1, [R * 1.0, -R * 4.55]) }, zoom: 1.08,
        after: (hc, Rr, Y) => { const hp = handPos(Rr, 'front', 1, armTo(Rr, 'front', 1, [Rr * 1.0, -Rr * 4.55])); phoneProp(W / 2 + hp[0] + Rr * .12, Y + hp[1] + Rr * .5, Rr * .9, false, t, false); } });
  }, { tr: 'whip', dir: 1 });
  fx(A('screams', 29) - .05, 'static', -3); fx(A('screams', 29), 'hit', -2);
  shot(A('screams', 29) - .15, (lt, d, t) => {   // она кричит: ты отдёргиваешь телефон
    const R = 170, k = eOut(clamp(lt / .2)), tgt = [lerp(1.0, 2.2, k) * R, lerp(-4.55, -4.0, k) * R], ang = armTo(R, 'front', 1, tgt);
    bust(t, lt, d, (t) => { grad('#6f9ac8', '#a9c6de'); const c = S.c; c.fillStyle = '#cdd4d8'; c.fillRect(0, 780, W, 400); c.fillStyle = '#c83a2a'; c.fillRect(1320, 380, 190, 700); c.fillStyle = '#e8e6e0'; c.fillRect(1340, 420, 150, 220); c.fillStyle = '#7a8a90'; c.fillRect(1348, 430, 134, 100); },
      { R, Y: 1240, hero: { mood: 'scared', armR: ang, lean: -.1 * k }, zoom: 1.06, hits: [.05], punch: .1,
        after: (hc, Rr, Y) => { const hp = handPos(Rr, 'front', 1, ang), px = W / 2 + hp[0] + Rr * .12, py = Y + hp[1] + Rr * .5; phoneProp(px, py, Rr * .9, false, t, false);
          const c = S.c; c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const ph = ((t - A('screams', 29)) * 2.2 + i * .25) % 1, r = 60 + ph * 220; c.globalAlpha = (1 - ph) * .8; c.beginPath(); c.arc(px, py - Rr * .3, r, Math.PI * 1.1 + Math.sin(t * 40 + i) * .03, Math.PI * 1.9); c.stroke(); } c.restore(); } });
  }, { tr: 'flash' });
  const cry = A('cries', 29);
  fx(cry, 'sparkle', -14);
  shot(A('then', 29) - .1, (lt, d, t) => {   // она плачет: таймер звонка бежит до минуты
    const R = 170;
    bust(t, lt, d, (t) => { grad('#6f9ac8', '#a9c6de'); const c = S.c; c.fillStyle = '#cdd4d8'; c.fillRect(0, 780, W, 400); },
      { R, Y: 1240, hero: { mood: 'worried', armR: armTo(R, 'front', 1, [R * 1.0, -R * 4.55]) }, zoom: 1.1,
        after: (hc, Rr, Y) => { const hp = handPos(Rr, 'front', 1, armTo(Rr, 'front', 1, [Rr * 1.0, -Rr * 4.55])); phoneProp(W / 2 + hp[0] + Rr * .12, Y + hp[1] + Rr * .5, Rr * .9, false, t, false);
          tears(t, cry, hc[0], hc[1], Rr, 2); } });
    const sec = Math.min(60, Math.round(inv(cry - .3, A('minute', 29) + .5, t) * 60)); const mm = Math.floor(sec / 60), ss = sec % 60;
    pill(t, cry - .3, 1e9, 1480, 230, 'CALL  ' + mm + ':' + String(ss).padStart(2, '0'), { bg: '#2f7cf6', size: 74, rot: .02 });
  });
  fx(A('pump', 29) - 1.4, 'wind', -14);
  shot(A('you', 29, 1) - .2, (lt, d, t) => {   // ты плачешь у колонки: общий план, камера отъезжает
    flat(lt, [[0, 650, 640, 2.8], [d, 760, 600, 1.7]], {}, () => {
      const r = OUT.gasStation(t, {}), cm = r.cm; OUT.drawVehicle(cm, hcar(), -7.9, 19.4, 0, { light: GAS_L, on: { tail: .35 } });
      const p = cm.P(-6.2, 0, 18.4), R = 36 * cm.s(18.4);
      hero(p[0], p[1], R, { view: 'front', mood: 'worried', armR: armTo(R, 'front', 1, [R * .75, -R * 4.55]), lean: .03 });
      tears(t, P0(29), p[0], p[1] - R * 4.95, R, 1);
    });
  }, { tr: 'whip', dir: -1 });

}
