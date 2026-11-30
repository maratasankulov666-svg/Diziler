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
export function mountain(t, lt) {   // разрез горы: небо, солнце, 300 м породы, крошечный огонёк фонаря внизу
  const c = S.c; vgrad([[0, '#6fa8d8'], [.34, '#cfe2ef'], [.35, '#4a3f36'], [1, '#14100d']], null, -300, 1500);
  c.fillStyle = '#ffe070'; c.beginPath(); c.arc(1500, 250, 70, 0, TAU); c.fill(); glow(1500, 250, 300, '#fff0a0', .5);
  c.fillStyle = '#7a8a8a'; c.beginPath(); c.moveTo(-100, 520); c.lineTo(450, 330); c.lineTo(760, 150); c.lineTo(1050, 330); c.lineTo(1500, 470); c.lineTo(2020, 400); c.lineTo(2020, 560); c.lineTo(-100, 560); c.closePath(); c.fill();
  for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(${20 + i * 8},${14 + i * 5},${10 + i * 3},.35)`; c.fillRect(-100, 560 + i * 110, W + 200, 60); }
  c.strokeStyle = '#c8312b'; c.lineWidth = 6; c.setLineDash([16, 14]); c.beginPath(); c.moveTo(960, 560); c.lineTo(960, 1010); c.stroke(); c.setLineDash([]);
  outlined('300 m OF ROCK', 1240, 800, 90, { fill: UI.key }); glow(960, 1030, 200, '#ffe9a0', .5 + .2 * Math.sin(t * 3)); c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(960, 1030, 12, 0, TAU); c.fill();
  outlined('SUN', 1500, 130, 50, { fill: '#fff' });
}
export function lampMode(t, lt, o) {   // фонарь: режим HIGH (батарея тает за секунды) / LOW (почти не тает)
  const c = S.c, hi = o.mode === 'high';
  P.rockWall(t, W / 2, 400, hi ? 1100 : 560, { k: hi ? 1.3 : .6, seed: 4, motes: false, col: hi ? '#ffffff' : '#ffe9a0' });
  P.headlamp(t, W / 2, 470, 1.2, hi ? 1 : .35);
  const lvl = hi ? 1 - clamp(lt / 2.0) * .92 : 1 - clamp(lt / 3) * .06;
  c.fillStyle = '#0c0e13'; c.strokeStyle = '#e6ecf4'; c.lineWidth = 8; rr(560, 740, 700, 150, 26); c.fill(); c.stroke(); c.fillRect(1260, 790, 28, 50);
  c.fillStyle = lvl > .35 ? '#5adc7a' : '#ff5a1f'; rr(574, 754, 672 * lvl, 122, 16); c.fill();
  outlined(hi ? 'HIGH: ~2 HOURS' : 'LOW: DAYS', 1560, 815, 80, { fill: hi ? '#ff5a1f' : '#5adc7a' });
}
export function wallScratch(t, lt, o = {}) {   // стена + ключ царапает стрелку / отметки
  const c = S.c; P.rockWall(t, 900, 560, 900, { k: 1, seed: 12, motes: false });
  const p = clamp(lt / (o.dur || 1.8)); let tip = [900, 560];
  if (o.arrow !== false) tip = P.arrowScratch(640, 560, 1.5, p);
  if (o.tally) P.tallyMarks(520, 300, o.tally, 1.5, 'rgba(235,222,190,.9)', clamp(lt * 1.5));
  if (o.arrow !== false && p < 1) { sparks(t, 0, tip[0], tip[1], { n: 6, speed: 300, life: .4, g: 900, seed: 3, cone: 2.5 }); P.carKey(tip[0] + 30, tip[1] - 20, .9, -.35); P.mitt(tip[0] + 300, tip[1] - 150, 1, Math.PI * .85, { sleeve: 500 }); }
  return tip;
}
export function sleeper(t, lt) {   // герой свернулся на полу пещеры, лампа выключена
  const c = S.c; P.rockWall(t, 900, 700, 520, { k: .35, dark: .95, seed: 13, motes: false });
  c.fillStyle = '#17120e'; c.fillRect(-50, 800, W + 100, 400);
  hero(900, 880, 120, { view: 'side', facing: 1, mood: 'tired', lean: 1.5, tilt: .3, lamp: false, breath: Math.sin(t * 1.6) * .03, legL: [.9, 1.3], legR: [.7, 1.2], armL: [.5, 1], armR: [.4, 1] });
  for (let i = 0; i < 3; i++) { const k = (t * .4 + i / 3) % 1; outlined('Z', 1100 + k * 120, 600 - k * 220, 60 + i * 14, { fill: '#9fc8ff', alpha: Math.sin(k * Math.PI) }); }
}
export function squeeze(t, lt) {   // узкая щель: герой боком, выдох
  const c = S.c, k = clamp(lt / 2.8), x = lerp(520, 1400, k); P.rockWall(t, 960, 540, 800, { k: .8, seed: 14, motes: false });
  c.fillStyle = '#0a0806'; c.beginPath(); c.moveTo(-50, -50); c.lineTo(870, -50); c.lineTo(880, 460); c.lineTo(900, 620); c.lineTo(870, 1130); c.lineTo(-50, 1130); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(W + 50, -50); c.lineTo(1050, -50); c.lineTo(1040, 480); c.lineTo(1060, 640); c.lineTo(1040, 1130); c.lineTo(W + 50, 1130); c.closePath(); c.fill();
  c.fillStyle = '#1a1612'; c.fillRect(0, 960, W, 200);
  const sq = Math.exp(-Math.pow((x - 960) / 160, 2)); c.save(); c.translate(x, 0); c.scale(1 - .35 * sq, 1); c.translate(-x, 0);
  hero(x, 1000, 90, { view: 'front', facing: 1, mood: sq > .5 ? 'scared' : 'worried', lamp: true, legL: [.25, 0], legR: [-.25, .1] }); c.restore();
  const wall = x < 960 ? 880 : 1040; if (sq > .2) outlined('BREATHE OUT', 960, 200, 90, { fill: UI.key, alpha: sq });
  // нарисуем стены поверх, чтобы он «проходил» между
  c.fillStyle = '#0a0806'; c.beginPath(); c.moveTo(-50, -50); c.lineTo(900, -50); c.lineTo(905, 440); c.lineTo(930, 640); c.lineTo(900, 1130); c.lineTo(-50, 1130); c.closePath(); if (x > 960) c.fill();
}
export function wetWall(t, lt) {   // капли, герой слизывает воду со стены
  const c = S.c; P.rockWall(t, 1000, 520, 800, { k: 1, seed: 15, motes: false });
  c.strokeStyle = 'rgba(160,210,255,.8)'; c.lineWidth = 10; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = 1250 + i * 70; c.beginPath(); c.moveTo(x, 100 + rnd(i, 3) * 100); c.lineTo(x + 8, 600 + rnd(i, 4) * 150); c.stroke(); const ph = (t * .8 + i * .3) % 1; c.fillStyle = 'rgba(190,225,255,.9)'; ell(x + 8, 400 + ph * 400, 8, 14); c.fill(); }
  c.fillStyle = '#17120e'; c.fillRect(-50, 900, W + 100, 300);
  hero(850 + Math.sin(lt * 2) * 12, 1010, 130, { view: 'side', facing: 1, mood: 'tired', lamp: true, lean: .18 + .04 * Math.sin(lt * 4), tilt: .15, armL: [.4, .6], armR: [.3, .5] });
}
export function batteries(t, lt, o = {}) {   // дрожащая ладонь с батарейками, цвет света на стене
  const c = S.c, age = o.age ?? clamp(lt / 3), col = age < .5 ? mixC('#ffffff', '#ffd978', age * 2) : mixC('#ffd978', '#ff9a3c', (age - .5) * 2);
  P.rockWall(t, 1300, 300, 800 - age * 250, { k: 1 - age * .3, seed: 16, motes: false, col });
  const sh = Math.sin(t * 40) * 5 * (1 + age); P.mitt(900 + sh, 720 + sh, 1.3, Math.PI * .1, { sleeve: 400 });
  P.batteryAAA(850 + sh, 560 + sh, 1, .3, '#d8b020', age); P.batteryAAA(1000 + sh, 580 + sh, 1, -.2, '#d8b020', age);
  outlined(age < .33 ? 'WHITE' : age < .66 ? 'YELLOW' : 'ORANGE', 1450, 700, 100, { fill: col, alpha: clamp(lt * 3) });
}
export function flicker(t, lt, o = {}) {   // фонарь мерцает, стена то светится, то нет
  const f = Math.sin(t * 31) > .2 || Math.sin(t * 17) > .6 ? 1 : .2, r = o.r ?? 600;
  P.rockWall(t, W / 2, 400, r * (.7 + .3 * f), { k: .8 * f, seed: 17, motes: false, col: '#ffb060', dark: .97 });
  P.headlamp(t, W / 2, 470, 1.2, f * .7, { col: '#ffb060' });
  if (o.tap) P.mitt(W / 2 + 330 - Math.abs(Math.sin(lt * 7)) * 120, 470, 1, Math.PI * .85, { sleeve: 500 });
}
export function swapHand(t, lt) {
  const c = S.c; P.rockWall(t, 960, 500, 650, { k: .7, seed: 18, motes: false, col: '#ffb060', dark: .97 });
  const sw = Math.sin(lt * 3.2) * 90; P.mitt(960, 720, 1.4, Math.PI * .5, { sleeve: 600 });
  P.batteryAAA(900 + sw, 570, 1, .4, '#d8b020', .8); P.batteryAAA(1040 - sw, 590, 1, -.4, '#d8b020', .8);
}
export function shrinkLight(t, lt, d) {
  const k = clamp(lt / d); P.rockWall(t, W / 2, 540, lerp(600, 40, eIn(k)), { k: lerp(.9, .1, k), seed: 19, col: '#ff9a3c', dark: .985, motes: false });
}
export function windFace(t, lt, d) {
  const c = S.c; P.rockWall(t, W / 2, 470, 760, { k: .7, seed: 20, dark: .94 });
  const R = 200, y = 470 + R * 4.95; hero(W / 2, y, R, { view: 'front', mood: 'relieved', lamp: true, tilt: -.06, look: [0, -R * .12], scarfSwing: .6 + Math.sin(t * 9) * .2 });
  for (let i = 0; i < 22; i++) { const k = (t * 1.4 + rnd(i, 1)) % 1, y2 = 200 + rnd(i, 2) * 700; c.strokeStyle = `rgba(200,225,255,${.5 * Math.sin(k * Math.PI)})`; c.lineWidth = 4; c.beginPath(); c.moveTo(-100 + k * 2200, y2); c.lineTo(100 + k * 2200 + 180, y2 + 8); c.stroke(); }
}
export function tunnelToStars(t, lt, d) {   // ход, в конце слабое голубое свечение
  const k = clamp(lt / d); const r = cave(t, lt, { cam: { x: 0, y: 150, z: lerp(-300, 20, k), f: 1000 }, hero: { X: 0, Z: lerp(300, 620, k), view: 'back', legL: [Math.sin(lt * 9) * .4, 0], legR: [-Math.sin(lt * 9) * .4, 0] }, dark: .93 });
  glow(960, 440, 260, '#9fc8ff', .4 * k + .15);
}
export function starSky(t, rot, a = 1) {
  const c = S.c; vgrad('#02040c', '#10264a'); c.save(); c.translate(1500, 200); c.rotate(rot); c.translate(-1500, -200); stars(t, -1400, -1400, 5800, 4000, { n: 700, a }); c.restore();
}
export function headOut(t, lt, d) {   // голова поднимается из щели в скале в открытый воздух под звёзды
  const c = S.c, k = eOut(clamp(lt / 1.5)); starSky(t, 0); c.fillStyle = '#05080f'; c.beginPath(); c.moveTo(-50, 640); c.lineTo(500, 600); c.lineTo(800, 700); c.lineTo(1100, 640); c.lineTo(W + 50, 690); c.lineTo(W + 50, 1130); c.lineTo(-50, 1130); c.closePath(); c.fill();
  hero(960, lerp(1250, 850, k), 90, { view: 'front', mood: 'relieved', lamp: true, look: [0, -8], scarfSwing: .5 });
  c.fillStyle = '#080b12'; c.beginPath(); c.moveTo(-50, 830); c.lineTo(620, 800); c.lineTo(760, 880); c.lineTo(1160, 870); c.lineTo(1320, 790); c.lineTo(W + 50, 840); c.lineTo(W + 50, 1130); c.lineTo(-50, 1130); c.closePath(); c.fill();
}
export function starFace(t, lt, d) {
  const c = S.c; starSky(t, lt * .05); const R = 190, y = 520 + R * 4.95; hero(W / 2, y, R, { view: 'front', mood: 'happy', lamp: false, light: .7, tint: ['#203a6a', .15] });
  c.fillStyle = 'rgba(150,210,255,.9)'; for (let i = 0; i < 2; i++) { const k = clamp((lt - .4 - i * .3) / 1.4); ell(W / 2 + (i ? 70 : -70), 550 + k * 120, 8, 14 + k * 8); c.fill(); }
}
// ---------------------------------------------------------------- выход, парковка, дорога
export function stumble(t, lt, d) {
  const k = clamp(lt / d), x = lerp(880, 1500, k), y = lerp(940, 1030, k), r = OUT.caveExit(t, { dawn: 0 }), R = 36 * r.g.s(y), ph = stepPhase(x - 880, R) , wp = walkPose(ph, 1.1);
  hero(x, y, R, { view: 'side', facing: 1, mood: lt % 1.2 < .6 ? 'happy' : 'tired', lamp: true, lean: Math.sin(lt * 5) * .08, legL: wp.legL, legR: wp.legR, armL: wp.armL, armR: wp.armR, vel: 120, tint: ['#203a6a', .12] });
}
export function carparkScene(t, o = {}) { return OUT.carpark(t, { night: .75, clothes: !!o.clothes, heroCar: true }); }
export function seatClose(t, lt, o = {}) {   // водительское сиденье: куртка, рубашка, джинсы; ботинки на педалях; кольцо на коврике
  const c = S.c, f = o.focus || 'seat'; vgrad('#3a3028', '#17120f'); glow(960, 300, 900, '#ffe0a0', .3);
  const pop = i => spring(lt, .02 + i * .3, 3, .5);
  // сиденье
  c.fillStyle = '#5a4e46'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.roundRect(500, 100, 520, 560, 70); c.fill(); c.stroke(); c.fillStyle = '#4a403a'; c.beginPath(); c.roundRect(420, 620, 760, 170, 40); c.fill(); c.stroke();
  const piece = (i, fn) => { const k = pop(i); if (k <= .01) return; c.save(); c.translate(0, -(1 - k) * 160); c.globalAlpha = clamp(k * 3); fn(); c.restore(); };
  piece(0, () => { c.fillStyle = '#6a4a30'; c.beginPath(); c.moveTo(560, 160); c.lineTo(980, 160); c.lineTo(1030, 560); c.lineTo(510, 560); c.closePath(); c.fill(); c.stroke(); lin(770, 160, 770, 560, '#3a2814', 6); });
  piece(1, () => { c.fillStyle = '#e6dfcf'; c.beginPath(); c.moveTo(600, 360); c.lineTo(940, 360); c.lineTo(990, 560); c.lineTo(560, 560); c.closePath(); c.fill(); c.stroke(); });
  piece(2, () => { c.fillStyle = '#2f4a7e'; c.beginPath(); c.roundRect(440, 600, 700, 120, 40); c.fill(); c.stroke(); c.beginPath(); c.roundRect(1000, 640, 200, 300, 40); c.fill(); c.stroke(); });
  piece(3, () => { for (const x of [1300, 1450]) { c.fillStyle = '#2a1c14'; c.beginPath(); c.roundRect(x, 700, 110, 220, 24); c.fill(); c.stroke(); c.fillStyle = '#0c0806'; c.fillRect(x - 10, 900, 140, 36); } c.fillStyle = '#16181d'; c.fillRect(1280, 940, 340, 20); });
  c.fillStyle = '#2a2d33'; c.fillRect(0, 960, W, 130); c.fillStyle = '#3a3d44'; c.fillRect(0, 980, W, 20);
  piece(4, () => { c.strokeStyle = '#ffd24f'; c.lineWidth = 16; c.beginPath(); c.ellipse(1000, 1010, 60, 26, 0, 0, TAU); c.stroke(); c.strokeStyle = '#fff4b0'; c.lineWidth = 4; c.stroke(); glow(1000, 1010, 120, '#ffe070', .4 + .2 * Math.sin(t * 5)); });
}
export function carSide(t, lt, d, o = {}) {   // машина героя едет слева направо, дорога и холмы плывут (параллакс), рассвет
  const c = S.c, sp = o.speed ?? 14; vgrad([[0, '#6a5a8a'], [.4, '#e8a070'], [.52, '#f8d090'], [.53, '#5a6a44'], [1, '#3a4a30']], null, 0, H);
  glow(1500, 560, 700, '#ffd090', .5);
  c.fillStyle = '#7a6a7a'; c.beginPath(); c.moveTo(-50, 580); for (let x = -50; x <= W + 50; x += 40) c.lineTo(x, 540 + Math.sin((x + t * sp * 3) * .004) * 40 + noise1((x + t * sp * 3) * .003, 2) * 20); c.lineTo(W + 50, 600); c.lineTo(-50, 600); c.closePath(); c.fill();
  c.fillStyle = '#4a4e56'; c.fillRect(-50, 700, W + 100, 260); c.fillStyle = '#8a8a82'; c.fillRect(-50, 690, W + 100, 14);
  for (let i = -2; i < 14; i++) { const x = ((i * 220 - t * sp * 40) % 2800 + 2800) % 2800 - 300; c.fillStyle = '#e8d060'; c.fillRect(x, 826, 120, 10); }
  const cm = OUT.mkCam({ h: 400, vx: 960, Hc: 1.7 }), D0 = 10, lx = o.x ?? 780;
  const loc = OUT.mkCam({ h: 840 - 1.7 * 1000 / 12, vx: lx, Hc: 1.7 }), car = OUT.hatchback('#7fa6bd');
  c.save(); contactShadow(lx, 842, 520, 0, .5); OUT.drawVehicle(loc, car, 0, 12, Math.PI / 2, { light: { amb: .5, sun: .7, dir: [-.45, .75, -.5], tint: ['#e8a070', .2], glass: ['#6a8098', '#1a2430'], sh: '#1a2230' }, bob: Math.sin(t * 9) * .012, rot: -t * sp / .4, on: { head: 0, tail: 0 } }); c.restore();
  puff(t, -2, lx - 260, 810, { n: 8, spread: 100, size: 16, color: '200,190,170', a: .25, life: 1.2, seed: 2, dir: Math.PI, cone: .6, up: .1, g: -10 });
}
export function roadScene(t, lt, o = {}) {   // шоссе, герой стоит на дороге (о.hx, о.hz в метрах)
  const r = OUT.highway(t, { drive: o.drive || 0 }), s = OUT.standAt(r.cm, o.hx ?? .3, o.hz ?? 6);
  if (o.hero !== false) hero(s.x, s.y, s.R, { view: o.view || 'back', facing: o.facing || 1, mood: o.mood || 'worried', ...o.h });
  return { r, s };
}
export function crashScene(t, lt, o = {}) { const r = OUT.crashField(t, {}), s = OUT.standAt(r.cm, o.hx ?? -1, o.hz ?? 7); if (o.hero !== false) hero(s.x, s.y, s.R, { view: o.view || 'back', mood: o.mood || 'scared', ...o.h }); return { r, s }; }
export function womanFace(t, lt, o = {}) {
  const c = S.c; vgrad('#6a6258', '#3a362e'); const R = 230, y = 470 + R * 4.95; const O = { ...look(3, 9, 'f'), top: '#b79a2c', topSh: '#8a7220', long: 0, bun: 1 };
  personDraw(t, W / 2, y, R, O, { mood: 'tired', look: [R * .05, 0], i: 4 });
  c.fillStyle = 'rgba(30,26,22,.5)'; ell(W / 2 + R * .5, 470 + R * .35, 60, 30); c.fill(); ell(W / 2 - R * .3, 470 + R * .5, 40, 20); c.fill();
  c.fillStyle = '#e8b923'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(W / 2 - R * 1.12, 440); c.bezierCurveTo(W / 2 - R * 1.15, 470 - R * 1.4, W / 2 + R * 1.15, 470 - R * 1.4, W / 2 + R * 1.12, 440); c.lineTo(W / 2 + R * 1.4, 445); c.lineTo(W / 2 - R * 1.12, 446); c.closePath(); c.fill(); c.stroke();
}
function lin(x0, y0, x1, y1, col, w) { const c = S.c; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
export function radioClose(t, lt, o = {}) {   // приборка и магнитола, рука крутит ручку
  const c = S.c; vgrad('#17181c', '#05060a'); P.dashboard(t, lt, { dial: o.dial ?? lt * 2, freq: o.freq ?? 88 + (lt * 7) % 20, static: o.static });
  P.staticNoise(t, 1254, 832, 250, 80, o.static ? .5 : .1); P.mitt(1640 + Math.sin(lt * 3) * 6, 890, 1.1, Math.PI * .98, { sleeve: 700 });
}
