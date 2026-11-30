// Сцены части 1 ep03 (композиции из OUT/IN/props1): рисуют полный кадр 1920x1080; камера flat() задаётся снаружи.
import { S, TAU, clamp, lerp, inv, eIO, eOut, eIn, rnd, noise1, fbm1, spring, wobble, ballistic, ell, rr, rgba, mixC, glow, puff, contactShadow, beam, sparks, stars, motes, darkness,
  hero, flat, armTo, handPos, outlined, pill, UI, stage, ground, walkPose, stepPhase, OUT, IN, UIX, CAST, look, personDraw } from './kit.js';
import * as P from './props1.js';
const W = 1920, H = 1080, INK = '#16181d';
const sil = (a = '#0a0a0e') => ({ skin: '#16101a', top: a, topSh: a, shoes: a, hair: '#0a0a0e', kind: 'jacket', long: 1.6 });
const vgrad = (a, b, y0 = 0, y1 = H) => { const c = S.c, g = c.createLinearGradient(0, y0, 0, y1); if (Array.isArray(a)) a.forEach(([k, col]) => g.addColorStop(k, col)); else { g.addColorStop(0, a); g.addColorStop(1, b); } c.fillStyle = g; c.fillRect(-100, y0 - 100, W + 200, y1 - y0 + 200); };

// ---------------------------------------------------------------- хук
export function porch(t, lt) {   // силуэт женщины на крыльце фермы в контровом свете, телефон у уха
  const c = S.c;
  vgrad([[0, '#2a1f3f'], [.45, '#a8506a'], [.72, '#f08a4a'], [1, '#ffd890']], null, 0, 760);
  glow(760, 640, 900, '#ffb870', .55); glow(760, 650, 320, '#fff0c0', .6);
  c.fillStyle = '#d97a3a'; c.beginPath(); c.arc(760, 650, 92, 0, TAU); c.fill();
  c.fillStyle = '#1a0f14'; c.beginPath(); c.moveTo(-100, 720); for (let x = -100; x <= 2020; x += 60) c.lineTo(x, 712 + Math.sin(x * .011) * 12 + noise1(x * .02, 3) * 8); c.lineTo(2020, 1200); c.lineTo(-100, 1200); c.closePath(); c.fill();
  // забор вдалеке
  c.strokeStyle = '#120a0e'; c.lineWidth = 6; for (let x = 60; x < 1920; x += 90) { c.beginPath(); c.moveTo(x, 735); c.lineTo(x, 690); c.stroke(); } c.beginPath(); c.moveTo(0, 700); c.lineTo(1920, 700); c.stroke();
  // крыльцо
  c.fillStyle = '#0d070a'; c.fillRect(-60, 880, W + 120, 400); c.fillStyle = '#1b0f12'; for (let i = 0; i < 10; i++) c.fillRect(-60, 884 + i * 36, W + 120, 3);
  c.fillStyle = '#0d070a'; c.fillRect(1500, -60, 120, 960); c.fillRect(120, -60, 110, 960); c.fillRect(-60, -60, W + 120, 150);
  c.fillRect(230, 780, 1270, 22); c.fillRect(230, 800, 1270, 8); for (let x = 260; x < 1500; x += 85) c.fillRect(x, 802, 18, 80);
  c.fillStyle = 'rgba(255,200,140,.18)'; c.fillRect(1620, 90, 340, 790);   // освещённая дверь дома
  const x = 1190, y = 930, R = 106;
  glow(x, y - R * 3, 420, '#ffb070', .5);
  const O = sil('#07070b'); personDraw(t, x, y, R, O, { facing: -1, phone: true, mood: 'neutral', look: [-R * .12, 0], i: 1 });
  // контровой свет по краю
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,170,100,.45)'; c.lineWidth = 5; c.beginPath(); c.arc(x - R * .1, y - R * 4.95, R * 1.02, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); c.restore();
  glow(x - R * .75, y - R * 3.2, 120, '#9fd8ff', .45 + .1 * Math.sin(lt * 3));
  motes(t, 0, 200, W, 600, { n: 40, a: .5, size: 3 });
}
export function lenaFace(t, lt) {   // лицо Лены крупно, половина в тени, свет экрана телефона
  const c = S.c;
  vgrad('#120d16', '#06050a'); glow(560, 800, 800, '#6aa8ff', .18);
  const R = 235, x = 960, y = 470 + R * 4.95;
  personDraw(t, x, y, R, CAST.lena, { mood: lt < 1.2 ? 'neutral' : 'worried', look: [-R * .2, R * .05], i: 2 });
  const g = c.createLinearGradient(x - R * 1.4, 0, x + R * 1.6, 0); g.addColorStop(0, 'rgba(0,0,6,0)'); g.addColorStop(.42, 'rgba(0,0,6,.15)'); g.addColorStop(.58, 'rgba(0,0,6,.8)'); g.addColorStop(1, 'rgba(0,0,6,.93)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'lighter'; const g2 = c.createRadialGradient(x - R * 1.2, 830, 20, x - R * 1.2, 830, 700); g2.addColorStop(0, 'rgba(120,180,255,.30)'); g2.addColorStop(1, 'rgba(120,180,255,0)'); c.fillStyle = g2; c.fillRect(0, 0, W, H); c.restore();
  // телефон у лица
  c.fillStyle = '#0a0c10'; c.strokeStyle = '#3a404c'; c.lineWidth = 5; c.save(); c.translate(x - R * 1.35, 700); c.rotate(.12); rr(-70, -150, 140, 300, 24); c.fill(); c.stroke(); c.fillStyle = '#9fd0ff'; rr(-58, -136, 116, 270, 16); c.fill(); c.restore();
}
export function caveWalk(t, lt, d) {   // закат, холм, вход в пещеру, герой идёт к нему с налобным фонарём (камера наезжает)
  const X0 = 1450, X1 = 900, k = clamp(lt / Math.max(2.2, d - .2)), gx = lerp(X0, X1, eIO(k * .9 + .1 * k));
  flat(lt, [[0, 1180, 620, 1.04], [d, 880, 760, 1.5]], {}, () => {
    const r = OUT.caveExit(t, { dawn: .42 }), y = lerp(1010, 940, k), s = r.g.s(y), R = 36 * s, ph = stepPhase(Math.abs(gx - X0), R), wp = walkPose(ph, .9);
    hero(gx, y, R, { view: 'side', facing: -1, mood: 'determined', lamp: true, beam: Math.PI + .08, beamLen: R * 18, beamHalf: .26, beamA: .35, legL: wp.legL, legR: wp.legR, armL: wp.armL, armR: wp.armR, vel: -130, tint: ['#e08a4a', .1], rim: { c: '#ffb070', a: .5, dir: [1, -.2] } });
  });
}
export function depthCard(t, lt, d) {   // «300 метров»: чёрная карточка, шкала глубины и маркер вниз
  const c = S.c; P.black();
  const n = Math.round(300 * eOut(clamp(lt / 1.3)));
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(1500, 140); c.lineTo(1500, 940); c.stroke();
  for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(1500, 140 + i * 80); c.lineTo(1500 + (i % 5 ? 30 : 60), 140 + i * 80); c.stroke(); }
  c.fillStyle = '#6a5a48'; c.fillRect(1440, 100, 120, 40); outlined('0', 1640, 120, 50, { fill: '#9a9a9a' });
  const my = 140 + 800 * eOut(clamp(lt / 1.3)); glow(1500, my, 160, '#ffe9a0', .5); c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(1500, my, 22, 0, TAU); c.fill();
  outlined(String(n), 760, 440, 400, { fill: '#fff', sw: .05, alpha: clamp(lt * 8) }); outlined('METRES', 760, 700, 170, { fill: UI.key, sw: .06, alpha: clamp((lt - .3) * 6) });
  outlined('UNDERGROUND', 760, 850, 90, { fill: '#c9c2b4', sw: .08, alpha: clamp((lt - .8) * 4) });
}

// ---------------------------------------------------------------- пещера
// IN.caveTunnel + герой. o: cam, hero:{X,Z,view,facing,mood,legL..,armL..}, narrow, narrowZ, age, collapse, collapseK, lamp, aim, dark
export function cave(t, lt, o = {}) {
  const h = o.hero || { X: 0, Z: 420, view: 'back' }, hx = h.X ?? 0, hz = h.Z ?? 420;
  return IN.caveTunnel(t, { cam: o.cam, lamp: o.lamp ?? 1, lampAge: o.age || 0, heroAt: [hx, hz], aim: o.aim, narrow: o.narrow, narrowZ: o.narrowZ, collapse: o.collapse, collapseK: o.collapseK, dark: o.dark,
    actors: st => { if (h.hide) return; IN.heroAt3(hx, hz, { st, view: 'back', lamp: true, mood: 'worried', ...h }); } });
}
// лицо героя крупно (голова в центре верхней половины), bg(t) рисует фон
export function face(t, lt, d, bg, o = {}) {
  const R = o.R || 168, y = (o.y ?? 470) + R * 4.95;
  if (bg) bg(t, lt); const r = hero(W / 2 + (o.dx || 0), y, R, { view: 'front', mood: 'worried', look: [Math.sin(lt * 1.1) * 4, 0], lamp: true, light: 1, ...o.hero });
  return r;
}
export function caveFace(t, lt, d, o = {}) {   // лицо в пещере: каменная стена, свет фонаря слева-сверху
  return face(t, lt, d, (tt) => P.rockWall(tt, W / 2, 470, 760, { k: o.k ?? 1, dark: o.dark ?? .92, seed: o.seed || 3, col: o.col }), o);
}
export function sealed(t, lt, o = {}) {   // завал, закрывший проход: куча камней, пыль; герой спиной, маленький
  const c = S.c; P.rockWall(t, W / 2, 560, 900, { k: .8, dark: .9, seed: 7, motes: false });
  const dust = o.dust ?? 1;
  c.save(); c.fillStyle = '#0a0806'; c.strokeStyle = '#000'; c.lineWidth = 6;
  for (let i = 0; i < 34; i++) { const bx = 360 + rnd(i, 1) * 1200, by = 230 + Math.pow(rnd(i, 2), .7) * 520, r = 80 + rnd(i, 3) * 160, k = clamp(1 - Math.hypot(bx - W / 2, by - 560) / 900);
    c.fillStyle = mixC('#2a2420', '#8a7c68', .3 + .4 * rnd(i, 4) * k + .25 * k); c.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, rr2 = r * (.7 + rnd(i * 9 + j, 5) * .5); j ? c.lineTo(bx + Math.cos(a) * rr2, by + Math.sin(a) * rr2 * .8) : c.moveTo(bx + Math.cos(a) * rr2, by + Math.sin(a) * rr2 * .8); } c.closePath(); c.fill(); c.stroke(); }
  c.restore();
  darkness(.0, []); const g = c.createRadialGradient(W / 2, 560, 200, W / 2, 560, 1000); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.88)'); c.fillStyle = g; c.fillRect(-50, -50, W + 100, H + 100);
  puff(t, -2, W / 2, 800, { n: 26, spread: 700, size: 90, color: '150,138,124', a: .16 * dust, life: 6, seed: 5, up: .4, drag: 1, g: 10 });
  const x = o.x ?? W / 2 - 40, y = 1010; hero(x, y, 70, { view: 'back', mood: 'scared', lamp: true, tilt: Math.sin(lt * 1.2) * .03 });
  glow(x, y - 70 * 5.6, 320, '#ffe9a0', .35);
}
export function crawlSide(t, lt, o = {}) {   // тесный ход в разрезе: потолок и пол рядом, герой ползёт слева направо (вид сбоку)
  const c = S.c, k = clamp(lt / (o.d || 3)), x = lerp(o.x0 ?? 700, o.x1 ?? 1150, k), R = 74, floorY = 800 + noise1(x * .01, 2) * 3;
  P.rockWall(t, x + 330, 640, 800, { k: .9, dark: .93, seed: 11, motes: false });
  c.fillStyle = '#0a0806'; c.beginPath(); c.moveTo(-50, -50); c.lineTo(W + 50, -50); for (let xx = W + 50; xx >= -50; xx -= 50) c.lineTo(xx, 470 + noise1(xx * .008, 4) * 40 + Math.sin(xx * .004) * 20); c.closePath(); c.fill();
  c.fillStyle = '#0a0806'; c.beginPath(); c.moveTo(-50, H + 50); c.lineTo(W + 50, H + 50); for (let xx = W + 50; xx >= -50; xx -= 50) c.lineTo(xx, floorY + 30 + noise1(xx * .01, 6) * 12); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(200,180,150,.25)'; c.lineWidth = 4; c.beginPath(); for (let xx = -50; xx <= W + 50; xx += 50) { const yy = 470 + noise1(xx * .008, 4) * 40 + Math.sin(xx * .004) * 20; xx === -50 ? c.moveTo(xx, yy) : c.lineTo(xx, yy); } c.stroke();
  const ph = lt * 1.6, lg = .5 * Math.sin(ph * TAU), lg2 = -lg;
  hero(x, floorY + 20, R, { view: 'side', facing: 1, mood: 'tired', lean: 1.28, lamp: true, legL: [Math.max(0, lg) * 1.2 + .3, 1.0], legR: [Math.max(0, lg2) * 1.2 + .3, 1.0], armL: [2.5 + lg * .5, .3], armR: [2.5 + lg2 * .5, .3], vel: 90 });
  motes(t, x - 200, 450, 900, 350, { n: 30, a: .6, size: 2.2 });
}
export function ropeBoulder(t, lt) {   // верёвка привязана к валуну; рука проверяет узел
  const c = S.c; P.rockWall(t, 900, 620, 900, { k: .9, dark: .9, seed: 5 });
  c.save(); c.translate(560, 780); c.fillStyle = 'rgba(0,0,0,.35)'; ell(30, 30, 330, 40); c.fill(); c.fillStyle = '#5a4f44'; c.strokeStyle = '#0a0806'; c.lineWidth = 8; c.beginPath(); c.moveTo(-290, 10); c.lineTo(-250, -170); c.lineTo(-100, -290); c.lineTo(100, -270); c.lineTo(250, -150); c.lineTo(300, 10); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(-250, -170); c.lineTo(-100, -290); c.lineTo(0, -140); c.closePath(); c.fill(); c.restore();
  c.strokeStyle = '#0a0806'; c.lineWidth = 30; c.lineCap = 'round'; c.beginPath(); c.moveTo(640, 560); c.bezierCurveTo(900, 640, 1100, 840, 1500, 840); c.stroke(); c.strokeStyle = '#d9473b'; c.lineWidth = 20; c.stroke();
  c.strokeStyle = '#f0c030'; c.lineWidth = 6; c.setLineDash([20, 30]); c.stroke(); c.setLineDash([]);
  P.ropeCoil(1560, 880, .9);
  const pull = Math.sin(lt * 5) * 14 * clamp(1 - lt * .6); P.mitt(760 + pull, 640 - pull * .3, 1.0, Math.PI * .08, { sleeve: 520 });
}
// ---------------------------------------------------------------- стол/камень: предметы крупно
export function rockTable(t, lt, items) {
  const c = S.c; P.rockWall(t, 960, 540, 1000, { k: 1, dark: .88, seed: 9, motes: false });
  c.fillStyle = '#4a4036'; c.strokeStyle = '#0a0806'; c.lineWidth = 8; c.beginPath(); c.moveTo(-50, 800); c.lineTo(400, 760); c.lineTo(1500, 770); c.lineTo(W + 50, 810); c.lineTo(W + 50, H + 50); c.lineTo(-50, H + 50); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,240,200,.1)'; c.beginPath(); c.moveTo(-50, 805); c.lineTo(400, 765); c.lineTo(1500, 775); c.lineTo(W + 50, 815); c.lineTo(W + 50, 850); c.lineTo(-50, 850); c.closePath(); c.fill();
  items(c);
}
