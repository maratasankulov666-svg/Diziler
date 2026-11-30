// Часть 2: заправка и вирусный ролик (26–29), мотель и толпа (30–33), эскорт и отель-сказка (34–41), «Программа» (42–49).
import { W, H, S, TAU, clamp, lerp, inv, eIO, eOut, eIn, rnd, fbm1, noise1, spring, wobble, ballistic, impactsOf, ell, rr, rgba, mixC,
  glow, darkness, puff, contactShadow, sparks, shards, motes, stars, hero, armTo, handPos, outlined, pill, UI, countUp, fmt, stage, ground, scatter, crowd, personDraw, look,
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
  if (Math.sin(lt * 7) > -.3) { c.fillStyle = '#ff2a2a'; c.beginPath(); c.arc(m + 300, m + 60, 18, 0, TAU); c.fill(); }
  outlined(label, m + 330, m + 62, 54, { align: 'left', fill: '#fff', sw: .12, shadow: false });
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
  outlined('EVERY CHANNEL. SAME CLIP.', W / 2, 52, 64, { fill: UI.key, sw: .12, alpha: clamp((lt - .6) * 3), scale: 1 });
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


// спящий / севший в кровати герой в мотеле (рисуется после кровати, тело скрыто одеялом через клип)
function bedHero(st, o = {}) {
  const p = proj(190, 0, 482), R = cam.f * 27 / p[2], up = (o.up || 0) * R, hy = proj(190, 92, 482)[1] - up, Y = hy + R * 4.95, ye = proj(190, 66, 446)[1];
  st.add(p[2] - 20, () => { const c = S.c; c.save(); c.beginPath(); c.rect(0, 0, W, ye); c.clip(); hero(p[0], Y, R, { view: 'front', mood: o.mood || 'tired', blink: o.blink ?? 1, tilt: o.tilt ?? .2, noShadow: true, tint: ['#1a1a30', .2] }); c.restore(); });
}
const POLICE_L = { amb: .5, sun: .5, dir: [-.42, .74, -.53], tint: ['#2a2040', .25], glass: ['#4a5a78', '#101822'], sh: '#0a0814' };

function photoCard(x, y, w, h, rot = 0, a = 1) {   // фото из пещеры: стены, луч фонаря, силуэт в панаме
  const c = S.c; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.fillStyle = '#f4f0e6'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 20; c.fillRect(-w / 2, -h / 2, w, h); c.shadowBlur = 0;
  c.save(); c.beginPath(); c.rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 56); c.clip(); const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#2a2622'); g.addColorStop(1, '#14110f'); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h);
  c.fillStyle = '#3a342c'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(-w / 2 + i * w / 6, -h / 2 + 20, w * .1, h * .12, 0, 0, TAU); c.fill(); }
  glow(w * .12, -h * .02, w * .55, '#ffe9a8', .7); const s = h / 300; c.fillStyle = '#e0b84a'; c.beginPath(); c.arc(-w * .08, -h * .06, 30 * s, 0, TAU); c.fill(); c.fillStyle = '#6a7a30'; c.fillRect(-w * .08 - 50 * s, -h * .06 - 26 * s, 100 * s, 14 * s);
  c.fillStyle = '#d96a2a'; c.fillRect(-w * .08 - 34 * s, -h * .06 + 28 * s, 68 * s, 90 * s); c.fillStyle = '#25a0a0'; c.fillRect(-w * .08 - 34 * s, -h * .06 + 28 * s, 50 * s, 60 * s); c.restore(); c.restore();
}

// ---------------------------------------------------------------- мелкая графика: фон окна машины, города, рамки
function skyline(t, x0, y0, w, h, seed = 3, lit = .6) {
  const c = S.c; let x = x0; let i = 0; while (x < x0 + w) { const bw = 50 + rnd(i, seed) * 90, bh = h * (.25 + rnd(i, seed + 1) * .75); c.fillStyle = mixC('#1a2036', '#2a3050', rnd(i, 2)); c.fillRect(x, y0 - bh, bw, bh);
    for (let yy = y0 - bh + 12; yy < y0 - 12; yy += 18) for (let xx = x + 8; xx < x + bw - 10; xx += 16) if (rnd(Math.floor(xx / 8) + Math.floor(yy / 8) * 77, seed + 4) < lit) { c.fillStyle = '#ffd98a'; c.fillRect(xx, yy, 8, 10); }
    x += bw + 6; i++; }
}
function art(kind, x, y, s, t) {   // «детские» рисунки и фан-арт в рамке (центр x,y; размер ~300*s)
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#6a4a2a'; c.fillRect(-170, -210, 340, 420); c.fillStyle = '#f4efdc'; c.fillRect(-150, -190, 300, 380);
  const man = (px, py, k, o = {}) => { c.save(); c.translate(px, py); c.scale(k, k); c.strokeStyle = '#16181d'; c.lineWidth = 6; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -70, 26, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -44); c.lineTo(0, 20); c.moveTo(-30, -20); c.lineTo(30, -20); c.moveTo(0, 20); c.lineTo(-22, 70); c.moveTo(0, 20); c.lineTo(22, 70); c.stroke(); if (o.hat) { c.fillStyle = o.hat; c.fillRect(-34, -98, 68, 14); } c.restore(); };
  if (kind === 'knight') { c.fillStyle = '#d8dde4'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 70, 100, 44, 0, 0, TAU); c.fill(); c.stroke(); for (const lx of [-70, -30, 40, 80]) { c.beginPath(); c.moveTo(lx, 100); c.lineTo(lx + 4, 175); c.stroke(); } c.beginPath(); c.moveTo(90, 50); c.lineTo(130, -20); c.lineTo(150, 0); c.lineTo(110, 70); c.fill(); c.stroke(); man(10, -10, 1.0, { hat: '#9aa4b0' }); c.strokeStyle = '#c0c8d0'; c.lineWidth = 8; c.beginPath(); c.moveTo(40, -30); c.lineTo(100, -150); c.stroke(); }
  else if (kind === 'saint') { man(0, 40, 1.4); c.strokeStyle = '#e8b923'; c.lineWidth = 12; c.beginPath(); c.ellipse(0, -105, 56, 16, 0, 0, TAU); c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.strokeStyle = '#f2d36a'; c.lineWidth = 5; c.beginPath(); c.moveTo(Math.cos(a) * 120, -20 + Math.sin(a) * 120); c.lineTo(Math.cos(a) * 150, -20 + Math.sin(a) * 150); c.stroke(); } }
  else if (kind === 'kid') { c.fillStyle = '#5ac0e8'; c.fillRect(-150, 90, 300, 100); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(100, -120, 30, 0, TAU); c.fill(); man(-50, 50, .9, { hat: '#6a7a30' }); c.strokeStyle = '#7a4a2a'; c.lineWidth = 6; c.fillStyle = '#c8905a'; c.beginPath(); c.ellipse(70, 100, 46, 26, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(112, 78, 20, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(24, 96); c.quadraticCurveTo(0, 60, 14, 50); c.stroke(); outlined('ME + DOG', 0, -150, 36, { fill: '#e8584a', sw: .1, shadow: false }); }
  c.restore();
}
function sweater(x, y, w, col, rot = 0) { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.strokeStyle = '#16181d'; c.lineWidth = 3; c.beginPath(); c.moveTo(-w * .5, -w * .35); c.lineTo(-w * .2, -w * .5); c.lineTo(w * .2, -w * .5); c.lineTo(w * .5, -w * .35); c.lineTo(w * .7, w * .1); c.lineTo(w * .45, w * .18); c.lineTo(w * .4, w * .5); c.lineTo(-w * .4, w * .5); c.lineTo(-w * .45, w * .18); c.lineTo(-w * .7, w * .1); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * w * .1, -w * .4); c.lineTo(i * w * .1, w * .45); c.stroke(); } c.restore(); }
function magCover(x, y, s, i, t) { const c = S.c; c.save(); c.translate(x, y); c.rotate((i - 1.5) * .06 + Math.sin(t * .8 + i) * .01); c.scale(s, s); const cols = ['#c8312b', '#2f6fb5', '#7b2f86', '#e8a91f']; c.fillStyle = cols[i % 4]; c.strokeStyle = '#16181d'; c.lineWidth = 5; c.fillRect(-150, -210, 300, 420); c.strokeRect(-150, -210, 300, 420);
  c.fillStyle = '#f6f1e2'; c.fillRect(-150, -210, 300, 62); outlined(['TIME OUT', 'PEOPLE', 'GLOBE', 'VOGUE-ISH'][i % 4], 0, -178, 50, { fill: cols[i % 4], stroke: '#fff', sw: .05, shadow: false });
  c.save(); c.beginPath(); c.rect(-150, -148, 300, 358); c.clip(); const R = 46; hero(0, 170, R, { view: 'front', mood: ['neutral', 'happy', 'worried', 'happy'][i % 4], noShadow: true }); c.restore();
  outlined(['THE LAST MAN', 'HE IS REAL', 'WHO IS HE?', 'MARRY HIM'][i % 4], 0, 190, 34, { fill: '#fff', sw: .12, shadow: false }); c.restore(); }

const cmxy = D => 540 + 1.7 * 1000 / D;
function lotCrowd(t, extra, o = {}) {   // стоянка мотеля + толпа через crowd() (с очередью глубины) + посторонние предметы в той же очереди
  const r = OUT.motelLot(t, { crowd: 0, night: o.night ?? .15, curtain: 11 }), cm = r.cm, face = r.window(11)[0], base = { band: [cm.y(12), 1030], vx: 960, sex: 'f', phone: .5, face };
  if (o.gap) { crowd(t, r.g, 31, { ...base, n: 60, xRange: [-300, o.gap[0]], seed: 8 }); crowd(t, r.g, 31, { ...base, n: 60, xRange: [o.gap[1], 2220], seed: 9, extra }); }
  else crowd(t, r.g, 31, { ...base, n: o.n ?? 120, xRange: [-300, 2220], seed: 8, extra });
  return r;
}
const CONT2 = [
  [[.03, .12], [.12, .07], [.25, .06], [.33, .1], [.30, .2], [.27, .3], [.25, .40], [.21, .46], [.17, .40], [.12, .30], [.06, .24]],
  [[.24, .50], [.31, .49], [.37, .56], [.34, .68], [.29, .84], [.26, .92], [.24, .74], [.22, .58]],
  [[.45, .15], [.50, .10], [.56, .12], [.55, .22], [.50, .27], [.45, .26]],
  [[.45, .30], [.52, .28], [.58, .36], [.62, .50], [.57, .66], [.53, .74], [.49, .62], [.45, .48], [.43, .38]],
  [[.56, .10], [.70, .06], [.88, .10], [.93, .20], [.86, .34], [.78, .42], [.72, .52], [.68, .40], [.62, .34], [.57, .26]],
  [[.80, .62], [.90, .60], [.94, .70], [.88, .78], [.80, .74]]];
const reachHand = (x0, y0, x1, y1, w) => { const c = S.c, a = Math.atan2(y1 - y0, x1 - x0); c.save(); c.fillStyle = 'rgba(6,6,12,.9)'; c.translate(x0, y0); c.rotate(a); const L = Math.hypot(x1 - x0, y1 - y0);
  c.beginPath(); c.moveTo(0, -w * .5); c.lineTo(L, -w * .38); c.lineTo(L, w * .38); c.lineTo(0, w * .5); c.fill(); c.beginPath(); c.ellipse(L, 0, w * .6, w * .55, 0, 0, TAU); c.fill();
  for (let i = -2; i <= 1; i++) { c.save(); c.translate(L + w * .3, (i + .5) * w * .24); c.rotate(i * .12); c.beginPath(); c.roundRect(0, -w * .09, w * .75, w * .18, w * .09); c.fill(); c.restore(); } c.restore(); };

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
          const c = S.c; c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const ph = ((t - A('screams', 29)) * 2.2 + i * .25) % 1, r = Math.max(1, 60 + ph * 220); c.globalAlpha = Math.max(0, 1 - ph) * .8; c.beginPath(); c.arc(px, py - Rr * .3, r, Math.PI * 1.1 + Math.sin(t * 40 + i) * .03, Math.PI * 1.9); c.stroke(); } c.restore(); } });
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


  // ================================================================ 30: мотель, шесть утра, занавеска
  resAt(P0(30), { day: 4 });
  fx(P0(30), 'amb:night'); fx(P0(30), 'mus', .25);
  shot(P0(30) - .05, (lt, d, t) => {   // мотель в сумерках, твоё окно светится
    flat(lt, [[0, 960, 620, 1.2], [d, 1180, 520, 1.7]], {}, () => {
      const r = OUT.motelLot(t, { crowd: 0, night: .8, curtain: 11 });
      OUT.drawVehicle(r.cm, hcar(), -6.5, 14, Math.PI - .25, { light: POLICE_L, on: { head: 0 } });
    });
  }, { tr: 'dip' });
  shot(A('bed', 30) - .3, (lt, d, t) => {   // спишь в кровати
    const s0 = lcam(lt, d, { x: 0, y: 150, z: -170, f: 1000 }, { x: 40, y: 160, z: -60, f: 1150 });
    IN.motelRoom(t, { cam: s0, curtain: 0, glow: 0, crowd: 0, lamp: .4, actors: st => bedHero(st, { up: 0 }) });
    pill(t, A('soap', 30) - .1, 1e9, 1400, 900, 'CHEAP SOAP', { bg: '#4ab0a8', size: 60, rot: .03 });
  }, { tr: 'dip' });
  fx(A('six', 30) - .2, 'beep', -6); fx(A('six', 30) + .3, 'beep', -6);
  fx(A('voices', 30), 'crowd', -10);
  shot(A('six', 30) - .35, (lt, d, t) => {   // шесть утра: что-то будит — голоса, ты садишься
    const s0 = lcam(lt, d, { x: 40, y: 160, z: -60, f: 1150 }, { x: 50, y: 165, z: 0, f: 1300 }), up = eOut(clamp((lt - 1.2) / .5));
    flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.05]], { hits: [1.2] }, () => {
      IN.motelRoom(t, { cam: s0, curtain: 0, glow: clamp(lt / 2) * .8, crowd: 0, lamp: .4, actors: st => bedHero(st, { up, blink: up > .5 ? 0 : 1, mood: up > .5 ? 'worried' : 'tired', tilt: lerp(.2, 0, up) }) });
    });
    pill(t, A('six', 30) - .1, 1e9, 1400, 160, '6:00 AM', { bg: '#3a3d44', size: 80, rot: -.03 });
  }, { tr: 'flash' });
  fx(A('pull', 30), 'flap', -4);
  shot(A('lots', 30) + .1, (lt, d, t) => {   // тянешь шторы
    const cur = eIO(clamp((lt - .6) / 1.1)), s0 = lcam(lt, d, { x: -10, y: 150, z: 120, f: 1100 }, { x: 0, y: 150, z: 200, f: 1300 });
    IN.motelRoom(t, { cam: s0, curtain: cur, glow: .8 + cur * .2, crowd: cur, lamp: .4, actors: st => IN.heroAt3(-5, 400, { st, view: 'back', mood: 'worried', armR: [2.4, .2] }) });
  }, { tr: 'whip', dir: 1 });

  // ================================================================ 31: двести женщин на парковке
  fx(P0(31), 'crowd', -4); fx(P0(31), 'hit', -4);
  shot(P0(31) - .05, (lt, d, t) => {   // общий вид: парковка полна
    flat(lt, [[0, 960, 640, 1.05], [d, 960, 620, 1.3]], { hits: [0] }, () => { OUT.motelLot(t, { crowd: 200, night: .2, curtain: 11 }); });
    pill(t, A('two', 31) + .05, 1e9, 960, 170, '200 WOMEN', { bg: '#d8286a', size: 92, rot: -.02 });
  }, { tr: 'whip', dir: -1 });
  shot(A('crying', 31) - .15, (lt, d, t) => {   // плачут, плакаты «Marry me», «Pick me»
    flat(lt, [[0, 640, 760, 2.0], [d, 900, 780, 2.3]], {}, () => { OUT.motelLot(t, { crowd: 200, night: .2, curtain: 11 }); });
  });
  fx(A('filming', 31) - .1, 'shutter', -6); fx(A('filming', 31) + .4, 'shutter', -9);
  shot(A('filming', 31) - .35, (lt, d, t) => {   // телефоны вверх: снимают
    flat(lt, [[0, 1280, 800, 2.3], [d, 1000, 780, 2.0]], {}, () => { OUT.motelLot(t, { crowd: 200, night: .2, curtain: 11 }); });
    if (Math.sin(t * 9) > .3) { S.c.fillStyle = 'rgba(255,255,255,.1)'; S.c.fillRect(0, 0, W, H); }
  }, { tr: 'whip', dir: 1 });
  fx(A('still', 31), 'hit', -6); fx(A('still', 31) - .1, 'heartbeat', -8);
  shot(A('then', 31, 0) - .15, (lt, d, t) => {   // одна женщина стоит неподвижно в разрыве толпы, в глубине
    const cmx = OUT.mkCam({ h: 540, vx: 960, Hc: 1.7 }), wy = cmx.y(14), wx = 1020;
    flat(lt, [[0, 1000, 650, 1.15], [d, wx, 640, 1.9]], {}, () => {
      const ex = [{ x: wx, y: wy, kind: 'person', draw: s => { const R = 31 * s; personDraw(t, wx, wy, R, look(41, 6, 'f'), { mood: 'neutral', look: [0, -R * .25], i: 2 }); } }];
      const r = lotCrowd(t, ex, { gap: [1010, 1330] }), R = 31 * r.g.s(wy), k = clamp(lt / 1.0), c = S.c;
      c.save(); c.strokeStyle = UI.key; c.lineWidth = 4; c.globalAlpha = k * .9; c.setLineDash([14, 10]); ell(wx, wy - R * 2.8, R * 2.2 + (1 - k) * 60, R * 4.2 + (1 - k) * 60); c.stroke(); c.restore();
    });
  }, { tr: 'flash' });


  // ================================================================ 32: новостной фургон, кофе, простыня
  const mast = A('raises', 32);
  fx(mast, 'motor', -6); fx(A('coffee', 32), 'pop', -8); fx(A('painted', 32), 'flap', -8);
  const CMX = OUT.mkCam({ h: 540, vx: 960, Hc: 1.7 });
  shot(P0(32) - .05, (lt, d, t) => {   // фургон поднимает мачту (в толпе)
    flat(lt, [[0, 960, 640, 1.0], [d, 960, 560, 1.3]], {}, () => {
      const vx = 960, vy = 800, ex = [{ x: vx, y: vy, kind: 'van', draw: s => { const c = S.c, sc = s * .99, up = eOut(clamp((t - mast) / 1.4)), by = vy - 206 * sc; OUT.van(t, vx, vy, sc, { col: '#eef0f2' });
        c.strokeStyle = '#9aa2ac'; c.lineWidth = Math.max(4, 10 * sc / 1.6); c.beginPath(); c.moveTo(vx - 12 * sc, by); c.lineTo(vx - 12 * sc, by - up * 237 * sc); c.stroke(); c.fillStyle = '#d8d8d0'; c.beginPath(); c.arc(vx - 12 * sc, by - up * 237 * sc, 15 * sc, 0, TAU); c.fill();
        if (up > .8) { c.strokeStyle = 'rgba(255,230,120,.8)'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { const ph = (t * 1.5 + i / 3) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(vx - 12 * sc, by - 237 * sc, 25 * sc + ph * 70 * sc, -2.4, -.7); c.stroke(); } c.globalAlpha = 1; } } }];
      lotCrowd(t, ex, { n: 150, night: .1 });
    });
  }, { tr: 'dip' });
  shot(A('girl', 32) - .25, (lt, d, t) => {   // девочка продаёт кофе из холодильной сумки перед толпой
    flat(lt, [[0, 800, 760, 1.2], [d, 860, 740, 1.45]], {}, () => {
      const gx = 740, gy = 900, O = look(9, 4, 'f'); O.top = '#e8a91f';
      const ex = [{ x: gx + 20, y: gy + 6, kind: 'cooler', draw: s => { const R = 31 * s, c = S.c, x = gx + 2.2 * R, y = gy + 6; c.fillStyle = '#2f6fb5'; c.beginPath(); c.roundRect(x, y - 1.7 * R, 4.4 * R, 1.7 * R, R * .2); c.fill(); c.strokeStyle = '#0b1a30'; c.lineWidth = Math.max(2, R * .08); c.stroke(); c.fillStyle = '#fff'; c.fillRect(x - R * .1, y - 1.95 * R, 4.6 * R, .35 * R); c.fillStyle = '#6a4a30'; for (let i = 0; i < 3; i++) c.fillRect(x + R * (.5 + i * 1.2), y - 2.7 * R, R * .6, .75 * R);
        contactShadow(x + 2.2 * R, y + 2, 5 * R, 0, .35); outlined('COFFEE $1', x + 2.2 * R, y - 3.5 * R, R * 1.3, { fill: UI.key, sw: .1, shadow: false }); } },
        { x: gx, y: gy, kind: 'person', draw: s => { const R = 31 * s; personDraw(t, gx, gy, R, O, { mood: 'happy', facing: 1, look: [R * .1, 0], i: 9 }); } }];
      lotCrowd(t, ex, { n: 120, night: .1 });
    });
  }, { tr: 'whip', dir: -1 });
  shot(A('someone', 32) - .15, (lt, d, t) => {   // простыня с твоим лицом: две женщины держат её на шестах
    flat(lt, [[0, 900, 560, 1.15], [d, 900, 600, 1.5]], {}, () => {
      const xL = 720, xR = 1110, yy = 860, OL = look(55, 5, 'f'), OR = look(56, 5, 'f');
      const hold = (R, x, O, i) => { const pose = { outfit: O, mood: 'happy', look: [0, -R * .1], blink: 0, armL: [-.15, 0], armR: stickArm(R, 1, R * .75, -R * 5.2) }; drawStick(S.c, x, yy, R, pose); };
      const ex = [{ x: 960, y: cmxy(14), kind: 'car', draw: () => OUT.drawVehicle(CMX, OUT.hatchback('#4a6a8a'), 1.6, 14, Math.PI / 2 + .12, { light: POLICE_L, on: {} }) },
        { x: xL, y: yy - 4, kind: 'sheet', draw: s => { const R = 31 * s, c = S.c, px = xL + .75 * R, qx = xR + .75 * R, top = yy - 10.2 * R, bot = yy - 6.1 * R, sw = Math.sin(t * 1.4) * R * .08;
          c.strokeStyle = '#7a5a3a'; c.lineWidth = Math.max(3, R * .16); c.lineCap = 'round'; for (const x of [px, qx]) { c.beginPath(); c.moveTo(x, yy - 4.6 * R); c.lineTo(x, top - R * .5); c.stroke(); }
          c.fillStyle = '#f0ece0'; c.strokeStyle = '#3a3226'; c.lineWidth = Math.max(2, R * .07); c.beginPath(); c.moveTo(px, top); c.quadraticCurveTo((px + qx) / 2, top + R * .5 + sw, qx, top); c.lineTo(qx + sw, bot); c.quadraticCurveTo((px + qx) / 2, bot + R * .4, px - sw, bot); c.closePath(); c.fill(); c.stroke();
          const fx0 = (px + qx) / 2, fy0 = (top + bot) / 2 + R * .25; c.fillStyle = '#f2d5b0'; c.beginPath(); c.arc(fx0, fy0, R * .95, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#6a7a30'; c.beginPath(); c.ellipse(fx0, fy0 - R * .5, R * 1.3, R * .45, 0, Math.PI, TAU); c.fill(); c.stroke();
          c.fillStyle = '#16181d'; c.fillRect(fx0 - R * .4, fy0 - R * .1, R * .17, R * .17); c.fillRect(fx0 + R * .25, fy0 - R * .1, R * .17, R * .17); c.beginPath(); c.arc(fx0, fy0 + R * .2, R * .3, .1, Math.PI - .1); c.stroke(); } },
        { x: xL, y: yy, kind: 'person', draw: s => hold(31 * s, xL, OL, 1) }, { x: xR, y: yy, kind: 'person', draw: s => hold(31 * s, xR, OR, 2) }];
      lotCrowd(t, ex, { n: 120, night: .1 });
    });
  }, { tr: 'whip', dir: 1 });
  shot(A('nobody', 32) - .1, (lt, d, t) => {   // они просто смотрят на твоё окно — как на комету
    flat(lt, [[0, 1100, 760, 1.4], [d, 1180, 560, 1.7]], {}, () => { OUT.motelLot(t, { crowd: 120, night: .3, curtain: 11 }); });
  }, { tr: 'whip', dir: -1 });


  // ================================================================ 33: фото из пещеры
  fx(P0(33), 'hit', -4); fx(A('never', 33), 'heartbeat', -4);
  shot(P0(33) - .05, (lt, d, t) => {   // она держит твоё фото
    const R = 165, O = look(41, 6, 'f'), k = eOut(clamp(lt / .5));
    flat(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 540, 1.1]], { hits: [.1] }, () => {
      grad('#4a3a5a', '#1c1624'); const c = S.c; c.fillStyle = '#6a6a72'; c.fillRect(0, 760, W, 400); for (let i = 0; i < 12; i++) { const x = 100 + i * 160; c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.arc(x, 420 + (i % 3) * 60, 40, 0, TAU); c.fill(); }
      const pose = { outfit: O, mood: 'neutral', look: [0, 0], blink: 0, armL: stickArm(R, -1, -R * .9, -R * 3.9), armR: stickArm(R, 1, R * .9, -R * 3.9) }; drawStick(c, W / 2, 1240, R, pose);
      photoCard(W / 2, 1240 - R * 3.9, 520, 380, Math.sin(t * 1.2) * .02, k);
    });
  });
  shot(A('only', 33) - .5, (lt, d, t) => {   // то же фото у тебя в галерее
    grad('#101826', '#05080e'); const [sx, sy, sw, sh] = phoneBody(560, 60, 560, 920, '#5a7aff'), c = S.c;
    c.save(); c.beginPath(); c.roundRect(sx, sy, sw, sh, 52); c.clip(); c.fillStyle = '#0d1117'; c.fillRect(sx, sy, sw, sh); photoCard(sx + sw / 2, sy + 360, 470, 560, 0, 1); outlined('GALLERY', sx + sw / 2, sy + 60, 44, { fill: '#a9b4d4', sw: .06, shadow: false }); c.restore();
    outlined('ONLY ON YOUR PHONE', 1400, 420, 96, { fill: UI.key, scale: spring(t, A('only', 33), 3, .4), rot: .03 });
    outlined('NEVER SHARED', 1400, 580, 84, { fill: '#ff5a4a', scale: spring(t, A('never', 33) - .1, 3, .4), rot: -.03 });
  }, { tr: 'flash' });
  fx(A('never', 33) + .5, 'step', -6);
  shot(A('never', 33) + .3, (lt, d, t) => {   // отходишь от окна
    const Z = lerp(470, 330, eIO(clamp(lt / (d - .2)))), s0 = lcam(lt, d, { x: 0, y: 150, z: 120, f: 1100 }, { x: 0, y: 150, z: 180, f: 1250 });
    IN.motelRoom(t, { cam: s0, curtain: 1, glow: 1, crowd: 1, lamp: .4, actors: st => IN.heroAt3(-5, Z, { st, view: 'back', mood: 'scared' }) });
  }, { tr: 'whip', dir: 1 });


  // ================================================================ 34: полиция, эскорт, отель в городе
  const col6 = (t, a) => { const ph = Math.sin(t * 9) > 0; glow(ph ? 200 : 1720, 300, 700, ph ? '#ff2a2a' : '#2a6aff', a); glow(ph ? 1720 : 200, 300, 700, ph ? '#2a6aff' : '#ff2a2a', a * .6); };
  fx(P0(34), 'amb:crowd');
  shot(P0(34) - .05, (lt, d, t) => {   // её нет: кружок пустого места
    flat(lt, [[0, 960, 640, 1.2], [d, 960, 640, 1.0]], {}, () => { OUT.motelLot(t, { crowd: 200, night: .2, curtain: 11 }); });
    const k = clamp((lt - .4) / .6) * clamp(1 - (lt - 2.4) / .6), c = S.c; c.save(); c.globalAlpha = k * .9; c.strokeStyle = UI.key; c.lineWidth = 6; c.setLineDash([20, 14]); ell(960, 640, 110, 190); c.stroke(); c.restore(); outlined('?', 960, 640, 150, { fill: UI.key, alpha: k });
  });
  fx(A('police', 34), 'radio', -6); fx(A('police', 34) + .1, 'hit', -4);
  shot(A('police', 34) - .2, (lt, d, t) => {   // приехала полиция: мигалки
    flat(lt, [[0, 960, 640, 1.0], [d, 960, 600, 1.2]], { hits: [.2], shakes: [.2], shake: 6 }, () => { OUT.motelLot(t, { crowd: 120, night: .3, curtain: 11 }); col6(t, .35); });
  }, { tr: 'flash' });
  shot(A('not', 34) - .15, (lt, d, t) => {   // «Не арестовать» — офицер разводит руки
    const R = 165;
    flat(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 540, 1.08]], {}, () => {
      grad('#1a1830', '#0a0a18'); col6(t, .3); const c = S.c; c.fillStyle = '#2a2d36'; c.fillRect(0, 780, W, 400);
      const k = eOut(clamp(lt / .35)); drawStick(c, W / 2, 1260, R, { outfit: IN.LOOKS.guard, mood: 'neutral', look: [0, 0], armL: stickArm(R, -1, lerp(-.3, -1.8, k) * R, -3.0 * R), armR: stickArm(R, 1, lerp(.3, 1.8, k) * R, -3.0 * R) });
      const hx = Math.sin(t * 5) * 0; c.save(); c.translate(1460, 520); c.strokeStyle = '#c8cdd4'; c.lineWidth = 16; for (const dx of [-60, 60]) { c.beginPath(); c.arc(dx, 0, 56, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-4, 0); c.lineTo(4, 0); c.stroke();
      const nk = spring(t, A('not', 34) + .2, 3, .4); c.strokeStyle = '#ff3a2a'; c.lineWidth = 24; c.scale(nk, nk); c.beginPath(); c.moveTo(-170, -130); c.lineTo(170, 130); c.stroke(); c.restore();
    });
    pill(t, A('escort', 34) - .1, 1e9, 960, 170, 'TO ESCORT YOU', { bg: UI.good, fg: '#0b0d12', size: 74, rot: -.02 });
  }, { tr: 'whip', dir: 1 });
  fx(A('three', 34) - .2, 'engine', -6); fx(A('three', 34), 'whoosh', -6);
  shot(A('three', 34) - .35, (lt, d, t) => {   // кортеж: три впереди, ты, три сзади
    flat(lt, [[0, 980, 520, 1.0], [d, 980, 500, 1.18]], {}, () => {
      const r = OUT.highway(t, { drive: .35 + lt * .02 }), cm = r.cm, c = S.c, ph = Math.sin(t * 9) > 0;
      const cars = [[40, '#1c1d22', 1], [34, '#1c1d22', 1], [28, '#1c1d22', 1], [22, '#8a4a38', 0], [15.5, '#1c1d22', 1], [10.5, '#1c1d22', 1], [6.2, '#1c1d22', 1]];
      for (const [D, col, pol] of cars) { OUT.drawVehicle(cm, OUT.sedan(col), 1.9, D, 0, { light: GAS_L, on: { tail: 1 } }); if (pol) { const p = cm.P(1.9, 1.5, D), k = cm.ppm(D); glow(p[0] - k * .45, p[1], k * 2.2, ph ? '#ff2a2a' : '#2a6aff', .8); glow(p[0] + k * .45, p[1], k * 2.2, ph ? '#2a6aff' : '#ff2a2a', .8); } }
    });
    pill(t, A('three', 34) + .1, 1e9, 560, 250, '3 AHEAD', { bg: '#2f7cf6', size: 66, rot: -.03 }); pill(t, A('three', 34, 1) + .1 > 0 ? A('behind', 34) : 0, 1e9, 1440, 880, '3 BEHIND', { bg: '#2f7cf6', size: 66, rot: .03 });
  }, { tr: 'whip', dir: -1 });
  fx(A('city', 34) - 2.2, 'amb:wind');
  shot(A('all', 34) - .2, (lt, d, t) => {   // ты на заднем сиденье, лбом к стеклу
    const R = 170, sp = (t * 420) % 1200;
    bust(t, lt, d, (t) => { grad('#2a3a5a', '#0c1220'); const c = S.c; for (let i = 0; i < 6; i++) { const x = ((i * 400 - sp * 2.2) % 2400 + 2400) % 2400 - 300; c.fillStyle = '#16192a'; c.fillRect(x, 260, 14, 520); glow(x, 260, 200, '#ffd890', .5); }
      c.fillStyle = '#0a0b10'; c.fillRect(0, 0, 220, H); c.fillRect(1700, 0, 220, H); c.fillRect(0, 0, W, 90); c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(500, 90); c.lineTo(900, 90); c.lineTo(520, 800); c.lineTo(120, 800); c.fill(); },
      { R, Y: 1260, zoom: 1.06, hero: { view: 'side', facing: 1, mood: 'tired', vel: 0 } });
  }, { tr: 'whip', dir: 1 });
  fx(A('home', 34), 'hit', -6);
  shot(A('home', 34) - 1.4, (lt, d, t) => {   // город: отель — твой новый дом
    const rise = eOut(clamp(lt / 1.6));
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.12]], {}, () => {
      grad('#10163a', '#3a2a50'); stars(t, 0, 0, W, 400, { n: 100 }); const c = S.c; skyline(t, 0, 760 + (1 - rise) * 400, W, 520, 3, .55);
      const hx = 1300, hy = 760 + (1 - rise) * 400; c.fillStyle = '#d8c89a'; c.fillRect(hx - 130, hy - 700, 260, 700); c.fillStyle = '#7a1f2a'; c.fillRect(hx - 130, hy - 700, 260, 40); for (let r = 0; r < 20; r++) for (let q = 0; q < 5; q++) { c.fillStyle = rnd(r * 5 + q, 9) < .7 ? '#ffd98a' : '#3a3a44'; c.fillRect(hx - 110 + q * 44, hy - 650 + r * 32, 26, 20); }
      outlined('HOTEL', hx, hy - 725, 64, { fill: UI.key }); c.fillStyle = '#2a2d36'; c.fillRect(0, 760, W, 400); });
  }, { tr: 'dip' });

  // ================================================================ 35: люкс на двадцатом этаже
  resAt(P0(35), { day: 5 });
  fx(P0(35), 'amb:hall'); fx(P0(35), 'ping', -6);
  shot(P0(35) - .05, (lt, d, t) => {   // двадцатый этаж, ты входишь в люкс
    const s0 = lcam(lt, d, { x: 0, y: 150, z: -250, f: 1000 }, { x: 40, y: 155, z: -150, f: 1100 });
    IN.hotelSuite(t, { cam: s0, gifts: 0, lights: 1, actors: st => IN.heroAt3(-60, lerp(-50, 120, eIO(clamp(lt / d))), { st, view: 'back', mood: 'worried', ...walkPose(stepPhase(lt * 60, 25) * .7) }) });
    pill(t, A('twentieth', 35) - .1, 1e9, 1500, 200, '20TH FLOOR', { bg: '#8a2a2a', size: 70, rot: .03 });
  }, { tr: 'dip' });
  shot(A('bed', 35) - .3, (lt, d, t) => {   // кровать размером с лодку
    const s0 = lcam(lt, d, { x: -250, y: 150, z: -60, f: 1000, yaw: .45 }, { x: -150, y: 150, z: 60, f: 1100, yaw: .35 });
    IN.hotelSuite(t, { cam: s0, lights: 1 }); pill(t, A('boat', 35) - .1, 1e9, 1500, 840, 'SIZE OF A BOAT', { bg: '#2f6fb5', size: 66, rot: .03 });
  }, { tr: 'whip', dir: 1 });
  shot(A('window', 35) - .3, (lt, d, t) => {   // окно во всю стену
    const s0 = lcam(lt, d, { x: 0, y: 160, z: 100, f: 900 }, { x: 0, y: 170, z: 300, f: 1150 });
    IN.hotelSuite(t, { cam: s0, lights: 1, actors: st => IN.heroAt3(120, 560, { st, view: 'back', mood: 'neutral' }) });
  }, { tr: 'whip', dir: -1 });
  fx(A('mayor', 35), 'stamp', -8);
  shot(A('fruit', 35) - .3, (lt, d, t) => {   // ваза с фруктами и записка от мэра
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.12]], {}, () => {
      grad('#3a2216', '#1a0f08'); const c = S.c; c.fillStyle = '#6a4630'; c.fillRect(0, 760, W, 400); c.fillStyle = '#7a5538'; c.fillRect(0, 750, W, 16); glow(900, 500, 900, '#ffd9a0', .15);
      c.fillStyle = '#e8e4d8'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); c.moveTo(560, 600); c.quadraticCurveTo(580, 780, 760, 770); c.lineTo(1020, 770); c.quadraticCurveTo(1200, 780, 1220, 600); c.closePath(); c.fill(); c.stroke();
      [['#e8584a', 700, 580], ['#f2b92f', 850, 540], ['#6cc04a', 1000, 580], ['#d86a9a', 780, 520], ['#e8a24a', 940, 510], ['#8a4fc8', 1100, 590]].forEach(([cl, x, y], i) => { c.fillStyle = cl; ell(x, y + Math.sin(t * 1.3 + i) * 0, 74, 66); c.fill(); c.stroke(); });
      const k = spring(t, A('note', 35) - .2, 3, .4); c.save(); c.translate(1500, 700); c.rotate(-.08); c.scale(k, k); c.fillStyle = '#f6f1e2'; c.fillRect(-190, -120, 380, 240); c.strokeStyle = '#c8b88a'; c.lineWidth = 4; c.strokeRect(-190, -120, 380, 240);
      c.font = '44px Caveat'; c.fillStyle = '#2a2a60'; c.textAlign = 'center'; c.fillText('Welcome!', 0, -50); c.fillText('- The Mayor', 0, 40); c.restore(); });
  }, { tr: 'whip', dir: 1 });
  fx(A('shower', 35) - .3, 'pour', -6);
  shot(A('shower', 35) - .35, (lt, d, t) => {   // душ, пар
    const R = 170;
    bust(t, lt, d, (t) => { grad('#6a8a9a', '#a8c0c8'); const c = S.c; c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 14; i++) c.fillRect(i * 150, 0, 4, H); c.fillStyle = '#c8d4d8'; c.fillRect(1500, 60, 220, 40); c.fillStyle = '#7a8a90'; c.fillRect(1590, 100, 40, 90); },
      { R, Y: 1260, zoom: 1.08, hero: { mood: 'happy', blink: 1 }, after: (hc) => { const c = S.c; c.strokeStyle = 'rgba(190,230,255,.7)'; c.lineWidth = 4; for (let i = 0; i < 70; i++) { const x = 1250 + rnd(i, 3) * 420 - 400 + 0, ph = ((t * 1.6 + rnd(i, 4)) % 1), y = 100 + ph * 1000; c.globalAlpha = .6; c.beginPath(); c.moveTo(x + 260, y); c.lineTo(x + 252, y + 40); c.stroke(); } c.globalAlpha = 1; puff(t, 0, hc[0], hc[1] - 100, { n: 18, spread: 700, up: .9, life: 3, size: 60, a: .25, color: '255,255,255', seed: 3, drag: .6, g: -20 }); } });
    const mins = Math.round(40 * eOut(inv(A('forty', 35) - .2, A('forty', 35) + 1.2, t))); pill(t, A('forty', 35) - .3, 1e9, 1480, 200, mins + ' MIN', { bg: '#2f7cf6', size: 80, rot: .02 });
  }, { tr: 'dip' });
  shot(A('nothing', 35) - .6, (lt, d, t) => {   // и думаешь ни о чём
    const R = 170;
    bust(t, lt, d, (t) => { grad('#6a8a9a', '#a8c0c8'); }, { R, Y: 1260, zoom: 1.04, hero: { mood: 'neutral', look: [0, -2] }, after: (hc) => { const c = S.c; c.fillStyle = '#fff'; c.strokeStyle = '#16181d'; c.lineWidth = 6; ell(hc[0] + 400, hc[1] - 220, 190, 120); c.fill(); c.stroke(); for (let i = 0; i < 3; i++) { ell(hc[0] + 160 + i * 40, hc[1] - 90 + i * 20 + 0, 14 - i * 3, 14 - i * 3); c.fill(); c.stroke(); } outlined('...', hc[0] + 400, hc[1] - 220, 100, { fill: '#9aa2ac', sw: .04, shadow: false }); } });
  });

  // ================================================================ 36: сказка — обложки, письма, подарок королевы, торт, мешки
  fx(P0(36), 'sparkle', -8); fx(P0(36), 'mus', .4);
  shot(P0(36) - .05, (lt, d, t) => {   // как сказка: лобби, блеск
    const s0 = lcam(lt, d, { x: 0, y: 165, z: -380, f: 1000 }, { x: 0, y: 170, z: -250, f: 1100 });
    IN.hotelLobby(t, { cam: s0, bags: 0, guards: 2, actors: st => IN.heroAt3(0, 260, { st, view: 'back', mood: 'happy' }) });
    motes(t, 300, 200, 1300, 700, { n: 50, a: .6, seed: 9, size: 3.4 }); outlined('FAIRY TALE', W / 2, 190, 120, { fill: UI.key, scale: spring(t, A('fairy', 36), 3, .4), rot: -.03 });
  }, { tr: 'dip' });
  fx(A('magazine', 36), 'pop', -8);
  shot(A('magazine', 36) - .12, (lt, d, t) => {   // обложки журналов с твоим лицом
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.08]], {}, () => { grad('#2a2a3a', '#14141e'); for (let i = 0; i < 4; i++) { const k = spring(t, A('magazine', 36) - .1 + i * .18, 3, .45); if (k > 0) magCover(330 + i * 420, 520, .95 * k, i, t); } });
  }, { tr: 'whip', dir: 1 });
  fx(A('stars', 36), 'ping', -8);
  shot(A('movie', 36) - .25, (lt, d, t) => {   // письма от звёзд летят
    UIX.proposalsCounter(t, lt, { to: 9000, label: 'LETTERS FROM STARS' });
  }, { tr: 'flash' });
  shot(A('queen', 36) - .25, (lt, d, t) => {   // подарок королевы
    flat(lt, [[0, 960, 560, 1.0], [d, 960, 520, 1.12]], {}, () => {
      grad('#3a1a34', '#1a0c1c'); const c = S.c; c.fillStyle = '#6a4630'; c.fillRect(0, 780, W, 400); glow(960, 560, 700, '#ffd23f', .25); motes(t, 500, 200, 900, 600, { n: 40, a: .6, seed: 5 });
      const k = spring(t, A('queen', 36) + .2, 3, .5); c.save(); c.translate(960, 780); c.scale(k, k); c.fillStyle = '#7b2f86'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.fillRect(-220, -240, 440, 240); c.strokeRect(-220, -240, 440, 240); c.fillStyle = '#e8c84a'; c.fillRect(-26, -240, 52, 240); c.fillRect(-220, -140, 440, 40);
      c.fillStyle = '#8a3a96'; c.fillRect(-240, -290, 480, 56); c.strokeRect(-240, -290, 480, 56); c.fillStyle = '#e8c84a'; c.beginPath(); c.moveTo(-90, -290); c.lineTo(-90, -380); c.lineTo(-45, -330); c.lineTo(0, -410); c.lineTo(45, -330); c.lineTo(90, -380); c.lineTo(90, -290); c.closePath(); c.fill(); c.stroke(); c.restore(); });
  }, { tr: 'whip', dir: -1 });
  fx(A('cake', 36), 'thud', -6); fx(A('cake', 36) + .2, 'cart', -8);
  shot(A('cake', 36) - .35, (lt, d, t) => {   // торт в форме твоей головы на тележке
    const x = lerp(-200, 1000, eOut(clamp(lt / 2.2))), ph = x / 90;
    flat(lt, [[0, 960, 560, 1.0], [d, 1000, 540, 1.12]], {}, () => {
      const s0 = { x: 0, y: 165, z: -380, f: 1000 }; IN.hotelLobby(t, { cam: s0, bags: .2, guards: 2 });
      const c = S.c; c.save(); c.translate(x, 900); c.strokeStyle = '#6a6e78'; c.lineWidth = 12; c.beginPath(); c.moveTo(-200, -190); c.lineTo(200, -190); c.stroke(); c.fillStyle = '#b8bcc4'; c.fillRect(-210, -200, 420, 18); for (const wx of [-150, 150]) { c.save(); c.translate(wx, -50); c.rotate(ph); c.fillStyle = '#16181d'; ell(0, 0, 40, 40); c.fill(); c.strokeStyle = '#8a8e98'; c.lineWidth = 6; c.beginPath(); c.moveTo(-30, 0); c.lineTo(30, 0); c.moveTo(0, -30); c.lineTo(0, 30); c.stroke(); c.restore(); }
      c.beginPath(); c.moveTo(-190, -190); c.lineTo(-170, -50); c.moveTo(190, -190); c.lineTo(170, -50); c.stroke();
      c.fillStyle = '#f2d5b0'; c.strokeStyle = '#6a3a2a'; c.lineWidth = 6; ell(0, -330, 150, 140); c.fill(); c.stroke(); c.fillStyle = '#7a5a30'; c.beginPath(); c.ellipse(0, -430, 140, 46, 0, Math.PI, TAU); c.fill(); c.fillStyle = '#e8584a'; c.beginPath(); c.arc(-46, -330, 12, 0, TAU); c.arc(46, -330, 12, 0, TAU); c.fill(); c.strokeStyle = '#e8584a'; c.lineWidth = 8; c.beginPath(); c.arc(0, -290, 40, .15, Math.PI - .15); c.stroke(); c.fillStyle = '#fff'; ell(0, -190, 160, 26); c.fill(); c.restore(); });
  }, { tr: 'whip', dir: 1 });
  fx(A('mail', 36), 'thud', -6); fx(A('mail', 36) + .5, 'thud', -8); fx(A('mail', 36) + 1.0, 'thud', -8);
  shot(A('every', 36) - .3, (lt, d, t) => {   // мешки с почтой растут
    const s0 = lcam(lt, d, { x: 0, y: 165, z: -380, f: 1000 }, { x: 80, y: 170, z: -300, f: 1000 });
    IN.hotelLobby(t, { cam: s0, bags: clamp(lt / (d - .2)), guards: 3, actors: st => IN.heroAt3(-60, 120, { st, view: 'back', mood: 'tired' }) });
    pill(t, A('every', 36) + .2, 1e9, 1480, 200, 'EVERY DAY', { bg: '#8a2a2a', size: 70, rot: .03 });
  }, { tr: 'whip', dir: -1 });

  // ================================================================ 37: фан-арт, свитера, рисунок ребёнка
  shot(P0(37) - .05, (lt, d, t) => {   // рыцарь и святой на стене
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.1]], {}, () => {
      grad('#cdbf98', '#a89a70'); const c = S.c; c.fillStyle = '#6a2a30'; c.fillRect(0, 820, W, 300); const k1 = spring(t, P0(37) + .05, 3, .45), k2 = spring(t, P0(37) + .5, 3, .45);   // не пустой кадр (RULES 6)
      art('knight', 560, 500, 1.35 * k1, t); art('saint', 1330, 500, 1.35 * k2, t); });
    outlined('KNIGHT', 560, 880, 60, { fill: UI.key, alpha: clamp((t - A('knight', 37)) * 4) }); outlined('SAINT', 1330, 880, 60, { fill: UI.key, alpha: clamp((t - A('saint', 37)) * 4) });
  }, { tr: 'whip', dir: 1 });
  fx(A('sweaters', 37), 'pop', -8);
  shot(A('knits', 37) - .25, (lt, d, t) => {   // сорок свитеров на кровати: все разные
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.1]], {}, () => {
      grad('#cdbf98', '#a89a70'); const c = S.c; c.fillStyle = '#e8e2d2'; c.fillRect(120, 600, 1680, 260); c.fillStyle = '#7a3a3a'; c.fillRect(120, 560, 1680, 70);
      const cols = ['#c8312b', '#2f6fb5', '#e8a91f', '#3c8a3a', '#7b2f86', '#e2622a', '#d86a9a', '#4ab0a8']; const n = Math.min(40, Math.floor((t - A('knits', 37) + .2) * 14));
      for (let i = 0; i < n; i++) { const w = 60 + (i / 40) * 150, row = Math.floor(i / 10), x = 200 + (i % 10) * 170 + rnd(i, 3) * 20, y = 640 + row * 70 - (1 - Math.min(1, (t - A('knits', 37) - i / 14 + .5) * 6)) * 30; sweater(x, y, w * .75, cols[i % 8], (rnd(i, 5) - .5) * .3); }
    });
    outlined(Math.min(40, Math.floor((t - A('knits', 37) + .2) * 14)) + ' SWEATERS', W / 2, 200, 110, { fill: UI.key, rot: -.02 });
  }, { tr: 'whip', dir: -1 });
  fx(A('dog', 37), 'pop', -8); fx(A('never', 37, 0) + .5, 'click', -8);
  shot(A('girl', 37) - .3, (lt, d, t) => {   // рисунок ребёнка: ты и собака; ты чешешь затылок
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.08]], {}, () => { grad('#cdbf98', '#a89a70'); art('kid', 620, 520, 1.7, t); const R = 150; hero(1400, 1080, R, { view: 'front', mood: 'worried', armR: armTo(R, 'front', 1, [R * .9, -R * 5.0 + Math.sin(t * 9) * 10]), look: [-2, -1] }); });
  }, { tr: 'whip', dir: 1 });


  // ================================================================ 38: 11 миллионов предложений, пожарная лестница, охрана
  resAt(P0(38), { day: 7 });
  fx(P0(38), 'amb:crowd');
  fx(A('eleven', 38), 'riser', -6, 2.4); fx(A('eleven', 38) + 2.4, 'hit', -2);
  shot(P0(38) - .05, (lt, d, t) => {   // счётчик предложений 11 000 000
    UIX.proposalsCounter(t, lt, { to: 11000000, label: 'PROPOSALS' });
    outlined('FIRST WEEK', W / 2, 960, 60, { fill: '#c9c2b4', alpha: clamp(lt * 2), sw: .1 });
  }, { tr: 'dip' });
  fx(A('fire', 38), 'clank', -4); [0, .5, 1].forEach(o => fx(A('fire', 38) + .3 + o, 'clank', -8));
  shot(A('climb', 38) - .2, (lt, d, t) => {   // женщины лезут по пожарной лестнице к твоему окну
    flat(lt, [[0, 960, 700, 1.0], [d, 960, 380, 1.15]], {}, () => {
      grad('#10163a', '#3a2a50'); const c = S.c; c.fillStyle = '#c8b894'; c.fillRect(380, -200, 1160, 1500); for (let r = 0; r < 12; r++) for (let q = 0; q < 6; q++) { c.fillStyle = (q === 3 && r === 3) ? '#ffe2a8' : '#2a3040'; c.fillRect(440 + q * 180, -60 + r * 130, 110, 80); }
      glow(1000, 330, 280, '#ffd98a', .5);
      c.strokeStyle = '#2a2d33'; c.lineWidth = 8; for (let f = 0; f < 6; f++) { const y = 940 - f * 260; c.beginPath(); c.moveTo(1560, y); c.lineTo(1160, y); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(1560, y - 90); c.lineTo(1160, y - 90); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(1160, y); c.lineTo(1560, y - 260); c.stroke(); }
      const st = stage(); for (let i = 0; i < 5; i++) { const u = (lt * .22 + i * .2) % 1, y = 940 - u * 1300, x = 1360 + Math.sin(u * 20 + i) * 70; const R = 24; st.add(100 - i, () => personDraw(t, x, y, R, look(60 + i, 6, 'f'), { walk: u * 24, mood: 'happy', i })); }
      st.flush(); c.fillStyle = '#2a2d33'; c.fillRect(0, 960, W, 400); });
  }, { tr: 'whip', dir: 1 });
  fx(A('fight', 38), 'hit', -6); fx(A('fight', 38) + .3, 'thud', -8);
  shot(A('two', 38, 0) - .1, (lt, d, t) => {   // двое дерутся в коридоре — кто первая увидела
    const s0 = lcam(lt, d, { x: 0, y: 165, z: -380, f: 1000 }, { x: 0, y: 165, z: -300, f: 1100 }), sh = Math.sin(t * 22) * 6;
    IN.hotelLobby(t, { cam: s0, bags: .4, guards: 0, actors: st => { IN.personAt3(-70 + sh, 300, look(70, 6, 'f'), { st, facing: 1, mood: 'scared', armL: [2.2, .3], armR: [1.6, .8] }); IN.personAt3(70 - sh, 300, look(71, 6, 'f'), { st, facing: -1, mood: 'scared', armL: [1.6, .8], armR: [2.2, .3] }); } });
    pill(t, A('saw', 38) - .1, 1e9, 1480, 220, 'I SAW HIM FIRST!', { bg: '#d8286a', size: 66, rot: .03 });
  }, { tr: 'whip', dir: -1 });
  fx(A('guards', 38), 'door', -6);
  shot(A('guards', 38) - .3, (lt, d, t) => {   // охрана на каждом этаже
    const s0 = lcam(lt, d, { x: 0, y: 165, z: -380, f: 1000 }, { x: 40, y: 170, z: -200, f: 1000 });
    IN.hotelLobby(t, { cam: s0, bags: .5, guards: 6 });
    pill(t, A('every', 38) + .1, 1e9, 1480, 880, 'GUARDS ON EVERY FLOOR', { bg: '#1c1d22', size: 54, rot: -.02 });
  }, { tr: 'whip', dir: 1 });

  // ================================================================ 39: дрон
  fx(P0(39), 'amb:night'); fx(A('buzzes', 39), 'buzz', -6);
  shot(P0(39) - .05, (lt, d, t) => {   // ночь, за окном дрон с красным огоньком
    flat(lt, [[0, 960, 540, 1.0], [d, 1000, 520, 1.25]], {}, () => {
      grad('#05070e', '#10163a'); stars(t, 0, 0, W, 600, { n: 150 }); skyline(t, 0, 1000, W, 640, 5, .45); const c = S.c;
      const dx = 1100 + Math.sin(t * 1.3) * 30, dy = 420 + Math.sin(t * 2.1) * 14; c.fillStyle = '#16181d'; c.beginPath(); c.roundRect(dx - 50, dy - 14, 100, 28, 10); c.fill(); for (const s of [-1, 1]) { c.fillRect(dx + s * 80 - 30, dy - 22, 60, 5); c.fillRect(dx + s * 60 - 3, dy - 14, 6, 14); }
      const bl = Math.sin(t * 7) > 0 ? 1 : .15; c.fillStyle = '#ff2a2a'; c.beginPath(); c.arc(dx, dy + 4, 7, 0, TAU); c.fill(); glow(dx, dy + 4, 80, '#ff2a2a', .8 * bl);
      c.fillStyle = '#05060a'; c.fillRect(0, 0, 160, H); c.fillRect(W - 160, 0, 160, H); c.fillRect(0, 0, W, 70); c.fillRect(0, 880, W, 200); });
  }, { tr: 'dip' });
  fx(A('tilts', 39), 'flap', -6);
  shot(A('hour', 39) + .1, (lt, d, t) => {   // наклоняется как будто машет и уплывает
    const k = eIO(clamp(lt / (d - .1)));
    flat(lt, [[0, 1000, 520, 1.25], [d, 1000, 520, 1.1]], {}, () => {
      grad('#05070e', '#10163a'); stars(t, 0, 0, W, 600, { n: 150 }); skyline(t, 0, 1000, W, 640, 5, .45); const c = S.c;
      const dx = lerp(1100, 1700, k * k), dy = lerp(420, 300, k), tl = Math.sin(clamp((lt - .2) / .5) * Math.PI * 3) * .35 * (1 - k); c.save(); c.translate(dx, dy); c.rotate(tl); c.scale(1 - k * .5, 1 - k * .5); c.fillStyle = '#16181d'; c.beginPath(); c.roundRect(-50, -14, 100, 28, 10); c.fill(); for (const s of [-1, 1]) { c.fillRect(s * 80 - 30, -22, 60, 5); } c.fillStyle = '#ff2a2a'; c.beginPath(); c.arc(0, 4, 7, 0, TAU); c.fill(); c.restore();
      c.fillStyle = '#05060a'; c.fillRect(0, 0, 160, H); c.fillRect(W - 160, 0, 160, H); c.fillRect(0, 0, W, 70); c.fillRect(0, 880, W, 200); });
  }, { tr: 'cut' });
  fx(A('security', 39), 'radio', -8); fx(A('inside', 39), 'click', -6);
  shot(A('security', 39) - .2, (lt, d, t) => {   // охрана в парке держит дрон и карту памяти
    flat(lt, [[0, 960, 600, 1.0], [d, 960, 560, 1.2]], {}, () => {
      grad('#6f9ac8', '#a9c6de'); const c = S.c; c.fillStyle = '#6a9a4a'; c.fillRect(0, 700, W, 400); for (let i = 0; i < 5; i++) { const x = 160 + i * 420; c.fillStyle = '#5a3a22'; c.fillRect(x - 18, 360, 36, 340); c.fillStyle = '#3a7a34'; ell(x, 330, 120, 100); c.fill(); }
      const R = 110; drawStick(c, 760, 1100, R, { outfit: IN.LOOKS.guard, mood: 'neutral', look: [R * .1, 0], armR: stickArm(R, 1, R * 1.2, -R * 3.0), armL: stickArm(R, -1, -R * 1.2, -R * 3.2) });
      c.save(); c.translate(760 + R * 1.2 + R * .57, 1100 - R * 3.0); c.fillStyle = '#16181d'; c.beginPath(); c.roundRect(-60, -16, 120, 30, 10); c.fill(); c.fillStyle = '#ff2a2a'; c.globalAlpha = .4; c.beginPath(); c.arc(0, 4, 6, 0, TAU); c.fill(); c.restore();
      const k = spring(t, A('inside', 39), 3, .45); c.save(); c.translate(1300, 520); c.scale(k, k); c.fillStyle = '#2a2d36'; c.fillRect(-80, -100, 160, 200); c.fillStyle = '#c8a24a'; for (let i = 0; i < 6; i++) c.fillRect(-60 + i * 20, -100, 12, 40); c.fillStyle = '#f6f1e2'; c.fillRect(-60, -30, 120, 40); c.restore();
      outlined('PHOTOS OF YOUR WINDOW', 1300, 760, 60, { fill: UI.key, alpha: clamp((t - A('inside', 39)) * 3) }); });
  }, { tr: 'whip', dir: -1 });

  // ================================================================ 40: полночь, тихий город
  fx(P0(40), 'amb:wind'); fx(A('midnight', 40) - .2, 'ping', -6);
  shot(P0(40) - .05, (lt, d, t) => {   // но самое странное — полночь
    flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.08]], {}, () => {
      grad('#05070e', '#10163a'); const c = S.c; skyline(t, 0, 1000, W, 640, 8, .08); c.fillStyle = '#e8e4d8'; ell(1500, 200, 60, 60); c.fill(); glow(1500, 200, 300, '#9ab8ff', .3); });
    outlined('12:00', W / 2, 460, 260, { fill: '#c9d4f0', alpha: clamp(lt * 2) }); outlined('MIDNIGHT', W / 2, 650, 110, { fill: UI.key, alpha: clamp((t - A('midnight', 40) + .3) * 3) });
  }, { tr: 'dip' });
  shot(A('whole', 40) - .2, (lt, d, t) => {   // весь город замолк: пустая улица, вывеска паба погашена
    flat(lt, [[0, 960, 600, 1.0], [d, 960, 600, 1.2]], {}, () => {
      const r = OUT.townStreet(t, { lit: 0 }); const c = S.c; darkness(.55, [], '4,7,24');
      const k = Math.sin(t * 2) > .96 ? .3 : 0; c.save(); c.translate(1500, 420); c.fillStyle = '#1a1c22'; c.fillRect(-120, -40, 240, 80); c.fillStyle = `rgba(255,170,60,${k})`; outlined('PUB', 0, 0, 56, { fill: '#3a3a40', stroke: '#0a0a0e', shadow: false }); c.restore(); });
    pill(t, A('football', 40) - .4, 1e9, 560, 900, 'NO BARS · NO FOOTBALL · NO MEN LAUGHING', { bg: '#1c1d22', size: 44, rot: -.01 });
  }, { tr: 'whip', dir: 1 });
  fx(A('hear', 40) - .2, 'heartbeat', -6);
  shot(A('hear', 40) - .6, (lt, d, t) => {   // ладонь на стекле: слушаешь тишину
    const R = 170;
    bust(t, lt, d, (t) => { grad('#05070e', '#0a1028'); skyline(t, 0, 1100, W, 600, 8, .05); const c = S.c; c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, 0, W, H); },
      { R, Y: 1290, zoom: 1.1, hero: { mood: 'tired', view: 'back', armR: armTo(R, 'back', 1, [R * 1.3, -R * 4.6]) } });
    outlined('LIKE THE HOLE WHERE A TOOTH USED TO BE', W / 2, 140, 62, { fill: '#c9d4f0', alpha: clamp((lt - 1) * 2) });
  }, { tr: 'dip' });

  // ================================================================ 41: как на тебя смотрят
  resAt(P0(41), { day: 8 });
  fx(P0(41), 'amb:hall');
  shot(P0(41) - .05, (lt, d, t) => {   // женщина в лобби смотрит слишком долго
    const R = 175;
    flat(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 540, 1.16]], {}, () => {
      IN.hotelLobby(t, { cam: { x: 0, y: 165, z: 100, f: 1500 }, guards: 0, bags: .6 }); const c = S.c; drawStick(c, W / 2, 1280, R, { outfit: look(81, 6, 'f'), mood: 'neutral', look: [0, 0], blink: 0, armL: [-.15, 0], armR: [.15, 0] });
      c.fillStyle = '#16181d'; for (const s of [-1, 1]) { ell(W / 2 + s * R * .38, 1280 - R * 4.95 - R * .05, R * .09, R * .09); c.fill(); } });
  }, { tr: 'dip' });
  fx(A('ticket', 41), 'stamp', -8);
  shot(A('ticket', 41) - .5, (lt, d, t) => {   // как на последний билет
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.1]], {}, () => { grad('#2a1a14', '#120a06'); const k = spring(t, A('ticket', 41) - .2, 3, .45), c = S.c; c.save(); c.translate(960, 540); c.rotate(-.06); c.scale(k, k); c.fillStyle = '#f2d36a'; c.strokeStyle = '#16181d'; c.lineWidth = 8; c.beginPath(); c.roundRect(-440, -170, 880, 340, 30); c.fill(); c.stroke(); c.fillStyle = '#1a1c22'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 440, 0, 40, 0, TAU); c.fill(); } c.setLineDash([16, 12]); c.beginPath(); c.moveTo(200, -170); c.lineTo(200, 170); c.stroke(); c.setLineDash([]);
      c.save(); c.translate(-120, 0); outlined('LAST TICKET', 0, -40, 120, { fill: '#c0302a', stroke: '#fff', sw: .06, shadow: false }); outlined('OUT OF HERE', 0, 70, 80, { fill: '#16181d', stroke: '#fff', sw: .04, shadow: false }); c.restore(); outlined('1 / 1', 330, 0, 70, { fill: '#16181d', stroke: '#fff', sw: .04, shadow: false }); c.restore(); });
  }, { tr: 'flash' });
  fx(A('literally', 41) - .2, 'whoosh', -6); fx(A('literally', 41), 'thud', -6);
  shot(A('some', 41, 0) - .3, (lt, d, t) => {   // рука тянется — охранница блокирует; капюшон
    const s0 = lcam(lt, d, { x: 0, y: 165, z: -380, f: 1000 }, { x: 0, y: 165, z: -250, f: 1100 }), k = eOut(clamp((lt - .3) / .5));
    IN.hotelLobby(t, { cam: s0, bags: .6, guards: 2, actors: st => {
      IN.heroAt3(-20, 160, { st, view: 'front', mood: 'scared', lean: -.05, armR: lt > 2.2 ? armTo(1, 'front', 1, [0, -4]) : undefined });
      IN.personAt3(lerp(-300, -80, k), 380, look(81, 6, 'f'), { st, facing: 1, mood: 'neutral', armR: [-1.6, -.1] });
      IN.personAt3(-130, 330, IN.LOOKS.guard, { st, facing: -1, mood: 'neutral', armL: [1.5, 0], armR: [-1.6, 0] }); } });
  }, { tr: 'whip', dir: -1 });
  fx(PE(41) - 1.5, 'flap', -6);
  shot(PE(41) - 1.6, (lt, d, t) => {   // со всех сторон тянутся тени рук, лицо открыто
    const R = 170, k = eOut(clamp(lt / 1.2));
    bust(t, lt, d, (t) => { IN.hotelLobby(t, { cam: { x: 0, y: 165, z: 100, f: 1500 }, guards: 0, bags: .6 }); darkness(.25, []); }, { R, Y: 1260, zoom: 1.06, hero: { mood: 'worried' }, after: (hc) => {
      const tg = [[-1, 520, -1.7, .2], [-1, 880, -1.6, 1.3], [1, 460, 1.7, .1], [1, 840, 1.6, 1.4]];
      tg.forEach(([sd, y0, dx, dy], i) => { const x0 = W / 2 + sd * 1100, ex = hc[0] + dx * R, ey = hc[1] + dy * R; reachHand(lerp(x0, W / 2 + sd * 1100 - sd * 120, 0), y0, lerp(x0, ex, k), lerp(y0, ey, k), 60); }); } });
  }, { tr: 'dip' });

  // ================================================================ 42: день десятый — часы тикают
  fx(P0(42) - 1.6, 'hit', -6); noSubAt(P0(42) - 1.75, P0(42));
  shot(P0(42) - 1.7, (lt, d, t) => card(t, lt, d, null, 'DAY 10'), { tr: 'dip' });
  resAt(P0(42) - 1.75, null); resAt(P0(42), { day: 10, men: 1 });
  fx(P0(42), 'amb:hall'); fx(A('clock', 42) - .5, 'tick', -6); for (let i = 0; i < 6; i++) fx(A('clock', 42) + i * .5, 'tick', -8);
  shot(P0(42) - .05, (lt, d, t) => {   // ученые говорят вслух: трибуна с микрофонами
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.1]], { hits: [.1] }, () => {
      grad('#243046', '#10151f'); const c = S.c; c.fillStyle = '#2a3a5a'; c.fillRect(0, 760, W, 400); c.fillStyle = '#16203a'; c.fillRect(300, 120, 1320, 470); outlined('PRESS BRIEFING', 960, 200, 80, { fill: '#c9d4f0', shadow: false });
            for (let i = 0; i < 3; i++) { const x = 560 + i * 400, R = 105; drawStick(c, x, 980, R, { outfit: CAST.scientist, mood: i === 1 ? 'worried' : 'neutral', look: [0, 0], armL: [-.15, 0], armR: [.15, 0] }); c.fillStyle = '#16181d'; c.fillRect(x - 6, 770, 12, 100); ell(x, 765, 18, 24); c.fill(); }
      c.fillStyle = '#5a3a22'; c.fillRect(360, 820, 1200, 40); c.fillRect(380, 860, 1160, 260); c.fillStyle = '#4a2e1a'; c.fillRect(380, 860, 1160, 14); for (let i = 0; i < 3; i++) { const x = 560 + i * 400; c.fillStyle = '#16181d'; c.fillRect(x - 4, 790, 8, 34); ell(x, 784, 13, 17); c.fill(); }
      for (let j = 0; j < 5; j++) { const x = 200 + j * 380; c.fillStyle = '#05060a'; ell(x, 1085, 85, 105); c.fill(); c.fillRect(x - 40, 960, 80, 50); c.fillStyle = '#2a2d36'; c.fillRect(x - 36, 940, 72, 40); if (Math.sin(t * 9 + j * 2.3) > .93) glow(x, 960, 160, '#ffffff', .8); }
      if (Math.sin(t * 13) * Math.sin(t * 7.3) > .85) { c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 0, W, H); } });
  }, { tr: 'dip' });
  fx(A('babies', 42), 'zap', -8);
  shot(A('no', 42, 1) - .2, (lt, d, t) => {   // родословное древо: ветки отрезаются
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.1]], {}, () => {
      grad('#243046', '#10151f'); const c = S.c, cut = clamp((t - A('babies', 42) + .1) / 1.4); c.strokeStyle = '#8a6a3a'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(960, 900); c.lineTo(960, 640); c.stroke();
      const br = [[960, 640, 620, 460, 1], [960, 640, 1300, 460, 1], [620, 460, 440, 300, 2], [620, 460, 780, 280, 2], [1300, 460, 1160, 280, 2], [1300, 460, 1480, 300, 2]];
      br.forEach(([x0, y0, x1, y1, lv], i) => { const k = lv === 1 ? 1 : 1 - cut * (i % 2 ? .9 : 1); c.lineWidth = 16 - lv * 4; c.strokeStyle = '#8a6a3a'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); c.stroke(); if (lv === 2 && k > .1) { c.fillStyle = '#4a9a3a'; ell(x1, y1, 44, 44); c.fill(); } else if (lv === 2) { const fy = (t - A('babies', 42)) * 400; c.fillStyle = '#6a6a60'; ell(x1, y1 + Math.max(0, fy) % 500, 34, 34); c.fill(); } });
      const sx = 1000, sy = 560; c.save(); c.translate(lerp(1700, 1100, eOut(clamp(cut * 2))), 380); c.rotate(-.5 + Math.sin(t * 9) * .2); c.strokeStyle = '#c8cdd4'; c.lineWidth = 12; c.beginPath(); c.moveTo(-70, -60); c.lineTo(70, 60); c.moveTo(-70, 60); c.lineTo(70, -60); c.stroke(); c.restore(); });
    const k = spring(t, A('natural', 42) - .2, 3, .4); outlined('NO NATURAL BIRTHS', W / 2, 960, 90, { fill: UI.hot, scale: k, rot: -.02 });
  }, { tr: 'whip', dir: 1 });
  fx(A('ticking', 42) - 1.2, 'riser', -8, 1.2); fx(A('ticking', 42), 'hit', -3);
  shot(A('humanity', 42) - .3, (lt, d, t) => {   // у человечества теперь часы
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.12]], { hits: [A('ticking', 42) - A('humanity', 42) + .3], punch: .08 }, () => {
      grad('#243046', '#10151f'); const c = S.c, cx = 960, cy = 520, r = 330; glow(cx, cy, 700, '#ff5a1f', .15); c.fillStyle = '#f2efe4'; c.strokeStyle = '#16181d'; c.lineWidth = 16; ell(cx, cy, r, r); c.fill(); c.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.strokeStyle = '#16181d'; c.lineWidth = i % 3 ? 6 : 12; c.beginPath(); c.moveTo(cx + Math.sin(a) * (r - 20), cy - Math.cos(a) * (r - 20)); c.lineTo(cx + Math.sin(a) * (r - 55), cy - Math.cos(a) * (r - 55)); c.stroke(); }
      const sec = Math.floor((t - P0(42)) * 1.0), a = sec / 60 * TAU + Math.sin((t * 1) % 1 * Math.PI) * .03; c.strokeStyle = '#c0302a'; c.lineWidth = 8; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * (r - 40), cy - Math.cos(a) * (r - 40)); c.stroke();
      c.strokeStyle = '#16181d'; c.lineWidth = 16; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(.6) * 170, cy - Math.cos(.6) * 170); c.stroke(); c.lineWidth = 11; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(-.9 + t * .02) * 250, cy - Math.cos(-.9 + t * .02) * 250); c.stroke(); c.fillStyle = '#16181d'; ell(cx, cy, 20, 20); c.fill(); });
    outlined('HUMANITY HAS A CLOCK', W / 2, 960, 80, { fill: UI.key, alpha: clamp((lt - .2) * 3) });
  }, { tr: 'whip', dir: -1 });

  // ================================================================ 43: банки, минус 196, мальчик 26 лет
  fx(P0(43), 'amb:hall');
  const PINS = [[.17, .25], [.22, .42], [.50, .2], [.52, .5], [.7, .22], [.8, .3], [.84, .68], [.28, .72], [.4, .3], [.62, .35]];
  fx(A('banks', 43), 'pop', -6);
  shot(P0(43) - .05, (lt, d, t) => {   // карта с булавками банков
    grad('#0e2a44', '#071423'); const c = S.c, mx = 210, my = 270, mw = 1500, mh = 470;
    c.save(); c.translate(mx, my); for (const poly of CONT2) { c.beginPath(); poly.forEach((q, i) => i ? c.lineTo(q[0] * mw, q[1] * mh) : c.moveTo(q[0] * mw, q[1] * mh)); c.closePath(); c.fillStyle = '#2a4d68'; c.fill(); c.strokeStyle = '#5a8fb0'; c.lineWidth = 4; c.stroke(); } c.restore(); PINS.forEach(([u, v], i) => { const k = spring(t, A('sperm', 43) + i * .18, 3.2, .45); if (k <= 0) return; const x = mx + u * mw, y = my + v * mh; c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#ff3a3a'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(0, -50, 24, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-12, -34); c.lineTo(0, 0); c.lineTo(12, -34); c.fill(); c.restore(); });
    outlined('FROZEN SAMPLES WORLDWIDE', W / 2, 150, 76, { fill: UI.key });
  }, { tr: 'dip' });
  fx(A('minus', 43), 'powerdown', -10);
  shot(A('minus', 43) - .45, (lt, d, t) => {   // термометр -196
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 530, 1.1]], {}, () => {
      grad('#0a1a2c', '#0b2740'); const c = S.c; glow(960, 540, 700, '#40c0ff', .15); const k = eOut(clamp((lt - .1) / .8)), tx = 760, ty = 140, tb = 820;
      c.fillStyle = '#e8eef4'; c.strokeStyle = '#16181d'; c.lineWidth = 8; c.beginPath(); c.roundRect(tx - 50, ty, 100, tb - ty, 50); c.fill(); c.stroke(); ell(tx, tb + 30, 100, 100); c.fill(); c.stroke(); c.fillStyle = '#3ab0ff'; c.beginPath(); c.roundRect(tx - 24, lerp(tb, ty + 60, k), 48, tb - lerp(tb, ty + 60, k) + 20, 24); c.fill(); ell(tx, tb + 30, 80, 80); c.fill();
      for (let i = 0; i < 9; i++) { c.fillStyle = '#16181d'; c.fillRect(tx + 60, ty + 70 + i * 80, i % 2 ? 24 : 40, 6); }
      puff(t, 0, tx, ty + 300, { n: 26, spread: 300, up: -.2, life: 3, size: 40, a: .2, color: '200,235,255', seed: 4, drag: .5, g: 40 }); });
    outlined('-' + Math.round(196 * eOut(clamp((lt - .1) / .8))) + ' C', 1330, 450, 200, { fill: '#7fd8ff', rot: -.03 });
  }, { tr: 'whip', dir: 1 });
  fx(A('decades', 43), 'ping', -6);
  shot(A('frozen', 43, 1) - .3, (lt, d, t) => {   // заморожено — на десятилетия
    UIX.cryoTank(t, lt, {});
    outlined('FOR DECADES', 1500, 440, 100, { fill: UI.key, scale: spring(t, A('decades', 43) - .2, 3, .4), rot: .03 });
  }, { tr: 'flash' });
  fx(A('boy', 43), 'sparkle', -6);
  shot(A('twenty', 43) - .1, (lt, d, t) => {   // 2022: мальчик из 26-летней заморозки
    UIX.cryoTank(t, lt, { babyYear: 26 });
    outlined('2022', 1500, 250, 120, { fill: '#fff', scale: spring(t, A('twenty', 43), 3, .4) });
  }, { tr: 'dip' });

  // ================================================================ 44: библиотека без новых книг
  fx(P0(44), 'amb:hall');
  shot(P0(44) - .05, (lt, d, t) => {   // пустая библиотека: одна книга падает
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.1]], {}, () => {
      grad('#3a2a1a', '#1a1008'); const c = S.c; glow(960, 400, 900, '#ffd9a0', .12);
      for (let r = 0; r < 4; r++) { c.fillStyle = '#6a4a2a'; c.fillRect(100, 240 + r * 190, 1720, 20); c.fillRect(100, 100, 24, 800); c.fillRect(1796, 100, 24, 800); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(124, 120 + r * 190, 1672, 120); }
      const fall = A('book', 44); const tt = Math.max(0, t - fall), y = 560 + (t > fall ? Math.min(.5 * 2200 * tt * tt, 380) : 0); const ang = t > fall ? tt * 5 : 0; c.save(); c.translate(1340, y); c.rotate(ang); c.fillStyle = '#c0302a'; c.fillRect(-18, -90, 36, 180); c.strokeStyle = '#16181d'; c.lineWidth = 4; c.strokeRect(-18, -90, 36, 180); c.restore();
      for (const [x, yy] of [[300, 420], [340, 420]]) { c.fillStyle = '#2f6fb5'; c.fillRect(x, yy - 130, 30, 130); } });
  }, { tr: 'dip' });
  fx(A('book', 44) + .45, 'thud', -6);
  fx(A('never', 44), 'hit', -4);
  shot(A('library', 44, 0) - .1 > 0 ? A('library', 44, 0) - .1 : P0(44) + 3, (lt, d, t) => {   // ампула в стальном баке
    UIX.cryoTank(t, lt, {});
  }, { tr: 'whip', dir: -1 });
  shot(A('except', 44) - .3, (lt, d, t) => {   // «разве что от тебя» — прожектор на тебе
    const R = 150;
    flat(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 540, 1.12]], {}, () => { grad('#05060a', '#0a0b10'); const c = S.c; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(960, 330, 40, 960, 700, 560); g.addColorStop(0, 'rgba(255,240,200,.55)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(900, 0); c.lineTo(1020, 0); c.lineTo(1500, 1100); c.lineTo(420, 1100); c.fill(); c.restore();
      hero(W / 2, 1100, R, { view: 'front', mood: 'worried', light: 1 }); });
    outlined('MAYBE FROM YOU', W / 2, 160, 100, { fill: UI.key, alpha: clamp((lt - .2) * 3) });
  }, { tr: 'dip' });

  // ================================================================ 45: день 14, женщина в сером костюме, папка PROGRAM
  fx(P0(45) - 1.6, 'hit', -6); noSubAt(P0(45) - 1.75, P0(45));
  shot(P0(45) - 1.7, (lt, d, t) => card(t, lt, d, null, 'DAY 14'), { tr: 'dip' });
  resAt(P0(45) - 1.75, null); resAt(P0(45), { day: 14, men: 1 });
  fx(P0(45), 'amb:hall'); [0, .45, .9, 1.35].forEach(o => fx(A('woman', 45) + .6 + o, 'step', -4));
  shot(P0(45) - .05, (lt, d, t) => {   // входит женщина в сером, цокают каблуки
    const Z = lerp(700, 330, eIO(clamp(lt / (d + .3)))), s0 = lcam(lt, d, { x: 0, y: 150, z: -250, f: 1000 }, { x: 20, y: 150, z: -200, f: 1050 });
    IN.hotelSuite(t, { cam: s0, gifts: .5, lights: 1, actors: st => { IN.heroAt3(-250, 130, { st, view: 'side', facing: 1, mood: 'worried' }); IN.personAt3(40, Z, IN.LOOKS.suitGrey, { st, facing: -1, mood: 'neutral', armR: [.2, 1.0], ...walkPose(stepPhase((700 - Z) * 2, 27) * .6) }); } });
  }, { tr: 'dip' });
  fx(A('cover', 45) - .2, 'stamp', -4);
  shot(A('cover', 45) - 1.0, (lt, d, t) => { UIX.folderProgram(t, lt, { label: 'FILE No. 1' }); }, { tr: 'flash' });
  fx(A('puts', 45) + .2, 'thud', -6);
  shot(A('word', 45) - .1, (lt, d, t) => {   // папка ложится на стол
    const s0 = lcam(lt, d, { x: 0, y: 150, z: -250, f: 1000 }, { x: -60, y: 140, z: -100, f: 1200 });
    IN.hotelSuite(t, { cam: s0, gifts: .5, lights: 1, actors: st => { IN.personAt3(100, 330, IN.LOOKS.suitGrey, { st, facing: -1, mood: 'neutral', armR: [.9, .8] }); IN.heroAt3(-230, 260, { st, view: 'side', facing: 1, mood: 'worried' }); } });
  }, { tr: 'whip', dir: -1 });

  // ================================================================ 46: переговорная без окон
  fx(P0(46), 'amb:hall');
  shot(P0(46) - .05, (lt, d, t) => {   // комната без окон, длинный стол, стакан с лимоном
    const s0 = lcam(lt, d, { x: 0, y: 140, z: -230, f: 1000 }, { x: 0, y: 150, z: -120, f: 1000 });
    IN.office(t, { cam: s0, folder: 0, lights: 1, woman: false, actors: st => { [-1, 1].forEach((sd, k) => IN.personAt3(sd * 110, 430, look(90 + k, 6, 'f'), { st, facing: -sd, mood: 'happy' })); } });
    pill(t, A('windows', 46) - .1, 1e9, 1500, 200, 'NO WINDOWS', { bg: '#3a3d44', size: 70, rot: .03 });
  }, { tr: 'dip' });
  fx(A('six', 46) - .1, 'hit', -6);
  shot(A('six', 46) - .35, (lt, d, t) => {   // шесть женщин улыбаются слишком много
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.1]], {}, () => {
      grad('#2a2d36', '#14161c'); const c = S.c; c.fillStyle = '#6a4630'; c.fillRect(0, 860, W, 300);
      for (let i = 0; i < 6; i++) { const x = 220 + i * 300, R = 80, k = spring(t, A('six', 46) - .1 + i * .08, 3, .5); if (k <= 0) continue; c.save(); c.translate(x, 860); c.scale(k, k); c.translate(-x, -860); drawStick(c, x, 860, R, { outfit: look(100 + i, 6, 'f'), mood: 'happy', look: [0, 0], armL: [-.15, 0], armR: [.15, 0] }); c.fillStyle = '#fff'; c.strokeStyle = '#16181d'; c.lineWidth = 3; c.beginPath(); c.arc(x, 860 - R * 4.95 + R * .35, R * .52, .1, Math.PI - .1); c.fill(); c.stroke(); c.restore(); } });
    outlined('SMILING A LITTLE TOO MUCH', W / 2, 260, 80, { fill: UI.key, alpha: clamp((lt - .5) * 2) });
  }, { tr: 'whip', dir: 1 });
  shot(A('chair', 46) - .35, (lt, d, t) => {   // пустой стул — твой; садишься
    const s0 = lcam(lt, d, { x: -120, y: 150, z: -150, f: 1000, yaw: .3 }, { x: -60, y: 150, z: -50, f: 1100, yaw: .2 });
    IN.office(t, { cam: s0, folder: 0, lights: 1, woman: false, actors: st => { IN.heroAt3(lerp(-250, -150, eIO(clamp(lt / d))), 260, { st, view: 'side', facing: 1, mood: 'worried', ...walkPose(stepPhase(lt * 60, 27) * .6) }); } });
  }, { tr: 'whip', dir: -1 });
  fx(A('vacuum', 46), 'motor', -2); fx(A('vacuum', 46), 'static', -8); fx(A('siren', 46), 'jet', -8);
  shot(A('vacuum', 46) - .3, (lt, d, t) => {   // пылесос снаружи — все вздрагивают
    const s0 = lcam(lt, d, { x: 0, y: 150, z: -150, f: 1000 }, { x: 0, y: 150, z: -100, f: 1000 });
    flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.05]], { shakes: [A('vacuum', 46) - A('vacuum', 46) + .35], shake: 10, hits: [.35] }, () => {
      IN.office(t, { cam: s0, folder: 0, lights: 1, woman: false, actors: st => { IN.heroAt3(-60, 260, { st, view: 'front', mood: 'scared', lean: -.04 }); IN.personAt3(110, 430, look(90, 6, 'f'), { st, facing: -1, mood: 'scared', armL: [-1.8, .3], armR: [1.8, .3] }); } });
      const c = S.c; c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 6; for (let i = 0; i < 3; i++) { const ph = (t * 1.3 + i / 3) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(1700, 300, 60 + ph * 400, 0, TAU); c.stroke(); } c.globalAlpha = 1; });
    outlined('VROOOOM', 1560, 240, 120, { fill: '#ff5a4a', rot: .05, scale: spring(t, A('vacuum', 46) + .1, 3.5, .4) });
  }, { tr: 'flash' });

  // ================================================================ 47: защита, еда, жильё — подпиши
  fx(P0(47), 'amb:hall');
  shot(P0(47) - .05, (lt, d, t) => {   // чиновница говорит: защищён, накормлен, поселён
    const R = 160, words = ['PROTECTED', 'FED', 'HOUSED'], at = [A('protected', 47), A('fed', 47), A('housed', 47)];
    bust(t, lt, d, (t) => { IN.office(t, { cam: { x: 0, y: 150, z: 120, f: 1500 }, folder: 0, woman: false, lights: 1 }); }, { R: 0, Y: 5000, zoom: 1.06, hero: {}, after: () => {} });
    const c = S.c; drawStick(c, 560, 1250, R, { outfit: CAST.official, mood: 'neutral', look: [R * .1, 0], armL: stickArm(R, -1, -R * .8, -R * 2.6), armR: stickArm(R, 1, R * .8, -R * 2.6) });
    words.forEach((w, i) => { const k = spring(t, at[i] - .1, 3, .4); if (k <= 0) return; c.save(); c.translate(1380, 300 + i * 190); c.scale(k, k); c.rotate((i - 1) * .03); outlined(w, 0, 0, 130, { fill: [UI.good, UI.key, UI.cool][i] }); c.restore(); });
  }, { tr: 'dip' });
  fx(A('country', 47), 'stamp', -6);
  shot(A('belong', 47) - .35, (lt, d, t) => {   // «теперь ты принадлежишь стране»: здоровье, будущее, дети
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.1]], {}, () => { grad('#243046', '#10151f'); const c = S.c, items = ['YOUR HEALTH', 'YOUR FUTURE', 'YOUR CHILDREN'], at = [A('health', 47), A('future', 47), A('children', 47)];
      outlined('YOU BELONG TO THE COUNTRY', W / 2, 190, 100, { fill: '#fff' }); items.forEach((w, i) => { const k = spring(t, at[i] - .1, 3, .4); if (k <= 0) return; c.save(); c.translate(960, 420 + i * 170); c.scale(k, k); c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.roundRect(-500, -64, 1000, 128, 30); c.fill(); outlined(w, 0, 0, 90, { fill: UI.key }); c.restore(); }); });
  }, { tr: 'whip', dir: 1 });
  fx(A('sign', 47), 'click', -6);
  shot(A('sign', 47) - .4, (lt, d, t) => {   // строка подписи и серебряная ручка
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.16]], {}, () => {
      grad('#5a3a22', '#2a180e'); const c = S.c; c.fillStyle = '#f4f0e4'; c.fillRect(260, 120, 1400, 900); c.fillStyle = '#c4beb0'; for (let i = 0; i < 6; i++) c.fillRect(340, 200 + i * 56, 1000 - rnd(i, 3) * 300, 10);
      c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); c.moveTo(560, 820); c.lineTo(1500, 820); c.stroke(); outlined('X', 480, 800, 80, { fill: '#c0302a', shadow: false }); outlined('SIGN HERE', 1000, 880, 50, { fill: '#7a8088', shadow: false });
      const k = eOut(clamp(lt / .9)), px = lerp(1700, 940, k), py = lerp(300, 740, k); c.save(); c.translate(px, py); c.rotate(-.7); c.fillStyle = '#c8cdd4'; c.strokeStyle = '#16181d'; c.lineWidth = 5; c.beginPath(); c.roundRect(-20, -320, 40, 300, 12); c.fill(); c.stroke(); c.fillStyle = '#7a8088'; c.beginPath(); c.moveTo(-20, -20); c.lineTo(0, 40); c.lineTo(20, -20); c.fill(); c.stroke(); c.restore(); });
  }, { tr: 'flash' });

  // ================================================================ 48: сто страниц, куб, «подписал бы?»
  fx(P0(48), 'amb:hall');
  shot(P0(48) - .05, (lt, d, t) => { UIX.folderProgram(t, lt + 1.8, { label: 'FILE No. 1' }); outlined('100 POLITE PAGES', W / 2, 140, 90, { fill: UI.key, alpha: clamp(lt * 3) }); }, { tr: 'dip' });
  fx(A('body', 48), 'hit', -4);
  shot(A('body', 48) - .2, (lt, d, t) => {   // твоё тело больше не твоё: силуэт в прозрачном кубе
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.1]], {}, () => {
      grad('#243046', '#10151f'); const c = S.c, k = spring(t, A('body', 48), 3, .5); glow(960, 560, 600, '#7fd8ff', .15); c.save(); c.translate(960, 600); c.scale(k, k); hero(0, 330, 120, { view: 'front', mood: 'scared', light: .6 });
      c.fillStyle = 'rgba(150,220,255,.12)'; c.strokeStyle = 'rgba(190,235,255,.9)'; c.lineWidth = 8; c.fillRect(-340, -400, 680, 760); c.strokeRect(-340, -400, 680, 760); c.beginPath(); c.moveTo(-340, -400); c.lineTo(-250, -480); c.lineTo(430, -480); c.lineTo(340, -400); c.moveTo(430, -480); c.lineTo(430, 280); c.lineTo(340, 360); c.stroke(); c.restore(); });
    outlined("YOUR BODY ISN'T YOURS", W / 2, 150, 90, { fill: '#ff5a4a', alpha: clamp((lt - .3) * 3) });
  }, { tr: 'whip', dir: 1 });
  shot(A('would', 48, 0) - .3 > A('body', 48) + 1 ? A('would', 48, 0) - .3 : A('body', 48) + 2.5, (lt, d, t) => {   // «Подписал бы?» — поле комментария
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.08]], {}, () => {
      grad('#243046', '#10151f'); const c = S.c; outlined('WOULD YOU SIGN?', W / 2, 250, 150, { fill: UI.key, scale: spring(t, A('would', 48, 1) - .1, 3, .4) });
      c.fillStyle = '#f2f4f8'; c.beginPath(); c.roundRect(300, 460, 1320, 170, 40); c.fill(); const txt = 'YES ... or NO?', n = Math.floor(clamp((t - A('comments', 48) + 1.2) / 1.2) * txt.length); c.font = '70px Anton'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#16181d'; c.fillText(txt.slice(0, n) + (Math.sin(t * 8) > 0 ? '|' : ''), 360, 548);
      c.fillStyle = '#2f7cf6'; c.beginPath(); c.arc(1540, 545, 52, 0, TAU); c.fill(); for (let i = 0; i < 3; i++) { const k = spring(t, A('comments', 48) + i * .25, 3, .45); if (k > 0) { c.save(); c.translate(500 + i * 450, 800); c.scale(k, k); c.fillStyle = ['#7a2f55', '#262d3a', '#2f6fb5'][i]; c.beginPath(); c.roundRect(-190, -60, 380, 120, 40); c.fill(); outlined(['NO WAY', 'YES?', 'RUN!'][i], 0, 0, 60, { fill: '#fff', shadow: false }); c.restore(); } } });
  }, { tr: 'dip' });

  // ================================================================ 49: не подписываешь, ночью стук, женщина с тележкой
  fx(P0(49), 'amb:night');
  shot(P0(49) - .05, (lt, d, t) => {   // сидишь на кровати: папка на коленях, подписи нет
    flat(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 540, 1.1]], {}, () => {
      IN.hotelSuite(t, { cam: { x: 0, y: 150, z: -150, f: 1100 }, lights: .6, gifts: .5, actors: st => IN.heroAt3(-60, 120, { st, view: 'front', mood: 'tired' }) }); });
  }, { tr: 'dip' });
  fx(A('knock', 49), 'knock', -2); fx(A('knock', 49) + .35, 'knock', -3); fx(A('knock', 49) + .7, 'knock', -3);
  shot(A('night', 49) - .2, (lt, d, t) => {   // ночью тихий стук в дверь
    const k = A('knock', 49);
    flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.1]], { hits: [k - A('night', 49) + .2, k - A('night', 49) + .55, k - A('night', 49) + .9], punch: .03 }, () => {
      IN.hotelSuite(t, { cam: { x: 0, y: 150, z: -150, f: 1100 }, lights: .15, gifts: .5, actors: st => IN.heroAt3(-60, 120, { st, view: 'back', mood: 'scared' }) }); darkness(.35, [], '4,7,24'); });
    outlined('KNOCK', 1400, 300, 110, { fill: '#c9d4f0', alpha: clamp((t - k) * 6) * clamp(1 - (t - k - 1) * 2), scale: 1 + .1 * Math.sin(t * 20) });
  }, { tr: 'dip' });
  fx(A('not', 49, 0) - .1, 'door', -4);
  shot(A('not', 49, 0) - .3, (lt, d, t) => {   // дверь открывается: журналистка с бейджем и тележкой
    const k = eOut(clamp((lt - .5) / .9));
    flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 530, 1.1]], {}, () => {
      grad('#1a1620', '#0a0810'); const c = S.c; c.fillStyle = '#2a2d36'; c.fillRect(0, 880, W, 200); c.fillStyle = '#3a2a30'; c.fillRect(540, 140, 840, 760); c.fillStyle = '#d8c89a'; c.fillRect(580, 180, 760, 720);
      c.fillStyle = '#1a1820'; c.fillRect(580, 180, 760, 720); glow(960, 540, 600, '#ffe2a8', .3 * k);
      c.save(); c.beginPath(); c.rect(580, 180, 760, 720); c.clip(); c.fillStyle = '#f2e8cc'; c.fillRect(580, 180, 760, 720); const R = 120; drawStick(c, 800, 900, R, { outfit: CAST.lena, mood: 'neutral', look: [R * .1, 0], armL: [-.15, 0], armR: stickArm(R, 1, R * 1.3, -R * 2.2) });
      c.fillStyle = '#fff'; c.strokeStyle = '#16181d'; c.lineWidth = 3; c.fillRect(800 - R * .3, 900 - R * 3.4, R * .6, R * .8); c.strokeRect(800 - R * .3, 900 - R * 3.4, R * .6, R * .8); outlined('PRESS', 800, 900 - R * 3.1, 26, { fill: '#c0302a', stroke: '#fff', sw: 0, shadow: false });
      IN.laundryCart(1160, 900, 2.6, { dir: -1, speed: 0, t, towels: 1 }); c.restore();
      c.fillStyle = '#3a2a30'; c.beginPath(); c.moveTo(580, 180); c.lineTo(lerp(580, 360, k), 140); c.lineTo(lerp(580, 360, k), 940); c.lineTo(580, 900); c.closePath(); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 6; c.stroke(); });
    pill(t, A('journalist', 49) - .1, 1e9, 960, 160, 'PRESS BADGE + LAUNDRY CART', { bg: '#2f6fb5', size: 56, rot: 0 });
  }, { tr: 'flash' });

}
