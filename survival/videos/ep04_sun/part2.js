// Часть 2 ep04 (абз. 28–59): АЭС на берегу — правила Холта, теплица, голос из Исландии, ворота, правда о топливе, STORE 4, выбор «теплица или больница», подписка.
// 2D canvas 1920x1080; всё от времени t. Локации: loc2.js, предметы/инфографика: props2.js.
import { W, H, S, TAU, clamp, lerp, inv, eIO, eOut, eIn, rnd, noise1, spring, wobble, ell, rr, rgba, mixC, glow, puff, sparks, stars, snow, motes, hero, outlined, pill, UI, countUp, fmt, stage, ground, crowd, look, flat, pan, push, walkPose, stepPhase, CAST, beam, darkness, shards, card } from './kit.js';
import * as L from './loc2.js';
import * as P from './props2.js';

export function part2(X) {
  const { A, P0, PE, AT, fx, resAt, noSubAt } = X;
  const dbg = typeof location !== 'undefined' && location.search.includes('dbg=1');
  const shot = (t0, fn, o, label) => { if (dbg) console.log('SHOT ' + t0.toFixed(3) + ' ' + (label || '')); X.shot(t0, fn, o || {}); };
  const ticks = (t0, n, step, kind = 'tick', g = -8) => { for (let i = 0; i < n; i++) fx(t0 + i * step, kind, g); };
  const AF = (w, p, n = 0, off = -.1) => A(w, p, n) + off;              // начало плана чуть раньше слова
  const cl = ([x, y, s]) => [clamp(x, 960 / s, 1920 - 960 / s), clamp(y, 540 / s, 1080 - 540 / s), s];
  const cam = (d, a, b) => { a = cl(a); b = cl(b); return [[0, a[0], a[1], a[2]], [d, b[0], b[1], b[2]]]; };  // ключи камеры: от [x,y,s] к [x,y,s]
  const dark = (a = .5) => { S.c.fillStyle = `rgba(0,0,0,${a})`; S.c.fillRect(0, 0, W, H); };
  // шагающий персонаж: x0 + v*lt, фаза шага из пройденного пути (стопы не скользят)
  const walker = (st, g, who, x0, y, v, lt, o = {}) => { const R = 36 * g.s(y) * (o.sc ?? 1), x = x0 + v * lt; return L.actor(st, g, who, x, y, { walk: Math.abs(v * lt) / (4.4 * R), face: v < 0 ? -1 : 1, view: 'side', vel: v * 3, ...o }); };
  const FR = (i, seed = 7) => look(i, seed, i % 2 ? 'f' : 'm');
  const stairAt = (fl, u) => fl === 1 ? [lerp(220, 1700, u), lerp(900, 560, u) - 8] : [lerp(1700, 220, u), lerp(560, 240, u) - 8];

  // ======================================================================== 28 станция на берегу, ворота, объятие
  resAt(P0(28), { day: 7, temp: -18 }); fx(P0(28) - .1, 'amb:wind'); fx(P0(28) - .1, 'mus', .35);
  shot(P0(28) - .1, (lt, d) => flat(lt, cam(d, [960, 560, 1.0], [1010, 640, 1.38]), { hand: 2 }, () => L.plant(S.t, { gate: 0 })), { tr: 'dip' }, '28 plant wide');
  const tFl = AF('floodlights', 28);
  shot(tFl, (lt, d) => flat(lt, cam(d, [1020, 470, 2.4], [1040, 560, 2.1]), { hits: [.05] }, () => L.plant(S.t, {})), { tr: 'flash' }, '28 floodlights'); fx(tFl, 'buzz', -16, 1.6); fx(tFl + .05, 'hit', -8);
  const tSt = AF('steam', 28);
  shot(tSt, (lt, d) => flat(lt, cam(d, [1560, 560, 2.0], [1560, 330, 2.0]), {}, () => L.plant(S.t, { steam: 1.3 })), { tr: 'whip', dir: 1 }, '28 steam lit from below'); fx(tSt, 'whoosh', -14);
  const tGt = AF('gate', 28);
  shot(tGt, (lt, d) => flat(lt, cam(d, [820, 900, 1.3], [1000, 920, 1.45]), { hand: 2.5 }, () => L.gateView(S.t, { side: 'out', act: (st, g) => {
    for (const [x, f] of [[610, 1], [720, 1], [1190, -1]]) L.actor(st, g, 'guard', x, 840, { sc: 1.15, face: f, propR: P.rifleP, cold: true });
    walker(st, g, 'hero', 420, 1000, 130, lt, { lamp: true, k: .8, cold: true }); } })), { tr: 'whip', dir: -1 }, '28 gate guards hero walks in');
  ticks(tGt + .2, 6, .42, 'crunch', -14);
  const tRun = AF('runs', 28, 0, -.35);
  shot(tRun, (lt, d) => { const op = eIO(clamp((lt - .0) / .35)); flat(lt, cam(d, [900, 920, 1.3], [820, 940, 1.4]), { hand: 3 }, () => L.gateView(S.t, { side: 'out', open: op, act: (st, g) => {
      L.actor(st, g, 'hero', 640, 1010, { lamp: true, mood: 'relieved', cold: true });
      const u = eIO(clamp((lt - .15) / 1.0)); const x = lerp(1000, 700, u), y = lerp(840, 1000, u); L.actor(st, g, 'isla', x, y, { walk: lt * 2.4, k: 1.7, face: -1, mood: 'happy', lean: -.12 });
      L.actor(st, g, 'guard', 700, 835, { propR: P.rifleP, face: 1 }); L.actor(st, g, 'guard', 1190, 835, { propR: P.rifleP, face: -1 }); } })); }, { tr: 'flash' }, '28 isla runs');
  fx(tRun + .1, 'fence', -6); fx(tRun + .1, 'clunk', -10); ticks(tRun + .6, 6, .3, 'step', -10);
  const tHug = AF('hugs', 28, 0, -.2);
  shot(tHug, (lt, d) => flat(lt, cam(d, [960, 640, 1.0], [960, 620, 1.1]), { hits: [.55], shakes: [.55], hand: 2 }, () => {
    L.gateView(S.t, { side: 'out', hut: false }); dark(.45); const R = 150, Y = 1040, sq = lt > .5 ? spring(lt, .5, 5, .3) : 0, sx = 1 + .05 * sq, sy = 1 - .035 * sq;
    const c = S.c;
    // Исла за спиной героя: голова над плечом, руки обхватили
    c.save(); c.translate(920, Y); c.scale(sx, sy); c.translate(-920, -Y);
    P.faceCU(S.t, 'isla', 1080, Y - R * 4.95 + 30, R, { mood: 'determined', tilt: .1 }); P.heroCU(S.t, 920, Y - R * 4.95, R, { view: 'back', lamp: true });
    for (const m of [-150, 150]) { c.fillStyle = '#f4f4f1'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 8; ell(920 + m * .9, Y - R * 3.0, 36, 36); c.fill(); c.stroke(); } c.restore();
    outlined('OOF!', 640, 380, 140, { fill: UI.key, rot: -.12, scale: .6 + .5 * spring(lt, .55, 4, .4), alpha: clamp((lt - .5) * 10) * (1 - clamp((lt - 1.9) * 3)) }); }), { tr: 'flash' }, '28 hug');
  fx(tHug + .55, 'thud', -2); fx(tHug + .6, 'crack', -8); fx(tHug + .6, 'hit', -9);

  // ---------------------------------------------------------------- локальные сцены-вставки
  const OG = L.ig(620), CG = L.ig(600);
  const holtAt = (x = 760, y = 722, o = {}) => (st, g) => L.actor(st, g, 'holt', x, y, { mood: 'neutral', after: (xx, yy, R) => P.holtKey(S.t, xx, yy, R), ...o });
  const holtShade = (x = 760, y = 722, a = .55) => { const R = 36 * OG.s(y); L.shadowOn(x, y - R * 4.4, R * 5.5, a); };
  const office = (o = {}) => { const g = L.office(S.t, { ...o, act: (st, g) => { if (o.holt !== false) holtAt(o.hx ?? 760, 722, o.hOpt || {})(st, g); if (o.act) o.act(st, g); } }); if (o.holt !== false && !o.noShade) holtShade(o.hx ?? 760, 722, o.shade ?? .55); return g; };
  const clipCU = (t, lt, d) => {
    const c = S.c; vgrad2('#2a1d12', '#1a120a'); c.save(); c.translate(900, 560); c.rotate(-.05); c.fillStyle = '#8a6a3a'; c.strokeStyle = '#0b0d12'; c.lineWidth = 8; c.fillRect(-330, -460, 660, 900); c.strokeRect(-330, -460, 660, 900); c.fillStyle = '#c9ccd2'; c.fillRect(-90, -500, 180, 70);
    c.fillStyle = '#f0ead8'; c.fillRect(-290, -400, 580, 800); const names = ['ADAMS — COOK', 'BROOKS — NURSE', 'DAVIES — CLEANER', 'YOU — ELECTRICIAN', 'KHAN — DOCTOR'];
    names.forEach((n, i) => { const y = -300 + i * 130, you = i === 3; c.font = '46px Anton'; c.textAlign = 'left'; c.fillStyle = you ? '#14171f' : '#7a7f88'; c.fillText(n, -250, y + 16); c.strokeStyle = '#9aa'; c.lineWidth = 3; c.beginPath(); c.moveTo(-250, y + 36); c.lineTo(250, y + 36); c.stroke();
      if (you) { const k = clamp((lt - .5) / .6); c.strokeStyle = '#c8312b'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.ellipse(-20, y, 280, 56, 0, -Math.PI, -Math.PI + k * TAU); c.stroke(); } });
    c.restore(); const px = lerp(1650, 1150, eOut(clamp(lt / .6))), py = 520 + Math.sin(lt * 7) * 8; c.save(); c.translate(px, py); c.rotate(.8); c.fillStyle = '#c8312b'; c.fillRect(-20, -150, 40, 300); c.fillStyle = '#e8e2d0'; c.beginPath(); c.moveTo(-20, 150); c.lineTo(20, 150); c.lineTo(0, 200); c.fill(); c.restore();
    outlined('DOESN\'T LOOK UP', 1500, 200, 66, { fill: UI.key, alpha: clamp((lt - 1) * 3) });
  };
  const vgrad2 = (a, b) => L.vgrad(0, H, a, b);
  const bowlCU = (t, lt, d) => {
    const c = S.c; vgrad2('#2a1d12', '#140e08'); L.pool(960, 700, 900, 120, '#ffd890', .35); c.fillStyle = '#6a6e76'; c.strokeStyle = '#0b0d12'; c.lineWidth = 8; c.beginPath(); c.roundRect(300, 560, 1320, 330, 30); c.fill(); c.stroke();
    c.fillStyle = '#e8e2d0'; c.beginPath(); c.moveTo(640, 620); c.lineTo(1280, 620); c.quadraticCurveTo(1250, 860, 960, 870); c.quadraticCurveTo(670, 860, 640, 620); c.fill(); c.stroke(); c.fillStyle = '#c0762a'; c.beginPath(); c.ellipse(960, 620, 320, 46, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#d8a050'; for (let i = 0; i < 12; i++) { ell(820 + rnd(i, 3) * 280, 616 + rnd(i, 4) * 20, 14, 8); c.fill(); }
    L.steam(t, 960, 590, 240, 360, { seed: 3, a: .6, n: 12, warm: '#ffe0b0', cold: '#c0c8d8' }); c.fillStyle = '#c9915a'; c.beginPath(); c.roundRect(1380, 640, 180, 90, 40); c.fill(); c.stroke();
    const k = spring(lt, .5, 3, .45); c.save(); c.translate(1500, 330); c.rotate(-.06); c.scale(k, k); c.fillStyle = '#f4efdc'; c.strokeStyle = '#0b0d12'; c.lineWidth = 6; c.fillRect(-200, -90, 400, 180); c.strokeRect(-200, -90, 400, 180); outlined('WORKER', 0, -20, 90, { fill: '#c8312b', stroke: 'transparent', shadow: false }); outlined('1 MEAL', 0, 50, 50, { fill: '#20242c', stroke: 'transparent', shadow: false }); c.restore();
  };
  const lampMontage = (t, lt, d, kind) => {
    const c = S.c; vgrad2('#0b0d14', '#141824'); const on = clamp((lt - .35) / .2), fl = on > 0 && lt < .55 ? (Math.sin(lt * 90) > 0 ? 1 : .3) : on; const col = kind === 0 ? '#c060ff' : kind === 1 ? '#fff4d8' : '#ffb0e0'; glow(960, 500, 900 * fl, col, .4 * fl);
    c.save(); c.translate(960, 520); c.scale(1.5 + .08 * lt, 1.5 + .08 * lt); c.strokeStyle = '#0b0d12'; c.lineWidth = 6;
    if (kind === 0) { c.fillStyle = '#2a2f38'; c.fillRect(-300, -30, 600, 60); c.strokeRect(-300, -30, 600, 60); for (let i = 0; i < 6; i++) { c.fillStyle = L.mix ? '#fff' : mixC('#3a2a44', i % 2 ? '#e8d8ff' : '#c060ff', fl); c.fillRect(-280 + i * 94, 30, 80, 14); } }
    else if (kind === 1) { c.fillStyle = '#2a2f38'; c.fillRect(-14, 60, 28, 220); c.beginPath(); c.roundRect(-210, -170, 420, 240, 14); c.fill(); c.stroke(); for (let i = 0; i < 24; i++) { c.fillStyle = mixC('#3a3f48', '#fffbe8', fl); ell(-170 + (i % 8) * 48, -130 + Math.floor(i / 8) * 70, 18, 18); c.fill(); } }
    else { c.strokeStyle = '#2a2f38'; c.lineWidth = 36; c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU * 2.2, r = 40 + i * 3; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r * .7) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r * .7); } c.stroke(); c.strokeStyle = mixC('#3a2a44', '#ff9ad8', fl); c.lineWidth = 12; c.stroke(); }
    c.restore(); const lab = ['GARDEN CENTRE GROW LIGHTS', 'STADIUM FLOODLIGHTS', 'LED STRIPS FROM A MALL'][kind]; outlined(lab, 960, 180, 84, { fill: '#fff', alpha: clamp((lt - .2) * 4) });
  };
  const trayCU = (t, lt, d) => {
    const c = S.c; vgrad2('#1a1f26', '#2a303a'); L.pool(960, 700, 1000, 140, '#c88cff', .25); c.fillStyle = '#4a3a2c'; c.strokeStyle = '#0b0d12'; c.lineWidth = 8; c.beginPath(); c.roundRect(280, 560, 1360, 300, 24); c.fill(); c.stroke(); c.fillStyle = '#2a1f17'; c.fillRect(300, 580, 1320, 60);
    for (let i = 0; i < 40; i++) { const x = 330 + (i % 20) * 62, y = 660 + Math.floor(i / 20) * 80, on = lt > .3 + i * .08; if (on) { c.fillStyle = '#3a2a1c'; ell(x, y, 18, 8); c.fill(); c.fillStyle = '#e8d8a0'; ell(x, y - 4, 7, 4); c.fill(); } }
    const hx = 400 + ((lt * 380) % 1100), hy = 360 + Math.sin(lt * 10) * 14; c.save(); c.translate(hx, hy); c.rotate(.5); c.fillStyle = '#f4f8f9'; c.strokeStyle = '#0b0d12'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 70, 52, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#2f6468'; c.fillRect(-60, -300, 120, 260); c.strokeRect(-60, -300, 120, 260); c.restore();
    for (let i = 0; i < 6; i++) { const ph = (lt * 1.6 + i / 6) % 1; c.fillStyle = '#e8d8a0'; ell(hx + (rnd(i, 3) - .5) * 80, hy + 40 + ph * 220, 7, 7); c.fill(); }
    glow(960, 120, 900, '#c060ff', .3);
  };
  const cropsRow = (t, lt, d, ts) => {
    const c = S.c; vgrad2('#10151c', '#1c242e'); glow(960, 300, 1400, '#c060ff', .25); const items = [['LETTUCE', '#58d86a'], ['RADISHES', '#e8456a'], ['POTATOES', '#c9a060']];
    items.forEach(([n, col], i) => { const k = spring(lt, ts[i], 3, .45), x = 400 + i * 560; if (k <= 0) return; c.save(); c.translate(x, 640); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 150, 200, 24, 0, 0, TAU); c.fill();
      if (i === 2) { c.fillStyle = '#c9b88a'; c.strokeStyle = '#0b0d12'; c.lineWidth = 7; c.beginPath(); c.roundRect(-150, -60, 300, 210, 20); c.fill(); c.stroke(); c.fillStyle = '#7a5a3a'; c.fillRect(-120, -80, 240, 30); outlined('FEED', 0, 50, 70, { fill: '#8a2a2a', stroke: 'transparent', shadow: false }); for (let j = 0; j < 5; j++) { c.strokeStyle = '#58d86a'; c.lineWidth = 8; c.beginPath(); c.moveTo(-80 + j * 40, -80); c.quadraticCurveTo(-80 + j * 40, -150, -60 + j * 40 + 10, -190); c.stroke(); } }
      else { c.fillStyle = '#4a3a2c'; c.strokeStyle = '#0b0d12'; c.lineWidth = 7; c.beginPath(); c.roundRect(-180, 40, 360, 110, 16); c.fill(); c.stroke(); for (let j = 0; j < 4; j++) { const x2 = -120 + j * 80; if (i === 0) { c.fillStyle = col; ell(x2, 10, 44, 50); c.fill(); c.stroke(); } else { c.fillStyle = col; c.beginPath(); c.arc(x2, 30, 34, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#58d86a'; c.lineWidth = 7; c.beginPath(); c.moveTo(x2, -4); c.lineTo(x2 - 10, -70); c.moveTo(x2, -4); c.lineTo(x2 + 14, -64); c.stroke(); } } }
      outlined(n, 0, -250 + (i === 2 ? 40 : 0), 80, { fill: '#fff' }); c.restore(); });
  };
  const shopAisle = (act) => {
    const c = S.c, g = L.ig(660, .95, 1.4), st = stage(); vgrad2('#0c1018', '#1a202a'); c.fillStyle = '#10151c'; c.fillRect(0, 0, W, 660); L.vgrad(660, H, '#2a2c30', '#121316');
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = 20 + i * 215, y = 170 + r * 150; c.fillStyle = '#3a4250'; c.fillRect(x - 10, y, 210, 14); for (let j = 0; j < 5; j++) { c.fillStyle = ['#c8312b', '#e8a91f', '#2f6fb5', '#3c8a3a', '#7b2f86'][(i + j + r) % 5]; c.fillRect(x + j * 40, y - 100, 32, 100); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + j * 40 + 4, y - 94, 8, 88); } }
    c.strokeStyle = 'rgba(0,0,0,.25)'; for (let i = -10; i < 11; i++) { c.beginPath(); c.moveTo(960 + i * 40, 660); c.lineTo(960 + i * 190, H); c.stroke(); }
    for (const x of [300, 960, 1620]) { c.fillStyle = '#3a4350'; c.fillRect(x - 100, 40, 200, 10); glow(x, 50, 360, '#fff3d8', .3); L.cone(x, 50, x - 260, x + 260, 760, '#fff3d8', .1); }
    if (act) act(st, g); st.flush(); return g;
  };
  const basketP = (c, [x, y], R) => { c.save(); c.translate(x, y + R * .2); c.fillStyle = '#c8312b'; c.strokeStyle = '#0b0d12'; c.lineWidth = R * .06; c.beginPath(); c.moveTo(-R * .6, 0); c.lineTo(R * .6, 0); c.lineTo(R * .45, R * .6); c.lineTo(-R * .45, R * .6); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(0, 0, R * .6, Math.PI, TAU); c.stroke(); c.restore(); };

  // ======================================================================== 29 внутри тепло, 300 человек
  fx(P0(29) - .1, 'amb:crowd'); fx(P0(29) - .1, 'door', -4);
  shot(P0(29) - .1, (lt, d) => flat(lt, cam(d, [800, 800, 1.2], [1000, 780, 1.35]), { hand: 2 }, () => L.corridor(S.t, { therm: true, act: (st, g) => {
      walker(st, g, 'hero', 360, 860, 150, lt, { lamp: true, k: .8 }); crowd(S.t, g, 36, { n: 7, band: [680, 760], xRange: [100, 1800], seed: 4, sex: 'mix', stage: st, face: 1 }); } })), { tr: 'dip' }, '29 enter warm');
  const tAct = AF('warm', 29, 0, -.35);
  shot(tAct, (lt, d) => flat(lt, cam(d, [960, 560, 1.0], [960, 540, 1.1]), { hand: 2 }, () => { L.corridor(S.t, { therm: true, act: () => { } }); L.pool(960, 560, 900, 700, '#ffb060', .12);
      P.heroCU(S.t, 960, 470, 170, { mood: 'relieved', lamp: true, tint: ['#ffb060', .05] });
      const c = S.c; for (let i = 0; i < 9; i++) { const ph = ((lt * .9 + rnd(i, 3)) % 1), x = 780 + rnd(i, 4) * 360, y0 = 560 + rnd(i, 5) * 80; c.fillStyle = `rgba(190,225,255,${.85 * (1 - ph * .6)})`; ell(x, y0 + ph * ph * 360, 5, 8); c.fill(); }
      c.fillStyle = 'rgba(240,248,255,.55)'; for (let i = 0; i < 14; i++) { const k = clamp(1 - lt / 2.2); if (rnd(i, 7) > k + .1) continue; ell(780 + rnd(i, 3) * 360, 380 + rnd(i, 6) * 360, 7, 4); c.fill(); } }), { tr: 'flash' }, '29 hero relieved frost melts');
  fx(tAct + .4, 'drip', -10); fx(tAct + 1.0, 'drip', -10); fx(tAct + 1.6, 'drip', -12); fx(tAct, 'sparkle', -14);
  const tThr = AF('three', 29, 0, -.1);
  shot(tThr, (lt, d) => P.peopleGrid(S.t, lt, d), { tr: 'whip', dir: 1 }, '29 300 people'); ticks(tThr + .3, 12, .2, 'pop', -14);
  const tSl = AF('sleep', 29, 0, -.1);
  shot(tSl, (lt, d) => flat(lt, cam(d, [700, 760, 1.25], [1250, 760, 1.25]), { hand: 2 }, () => L.corridor(S.t, { therm: false, act: (st, g) => {
      [[300, 760, '#c8312b'], [640, 800, '#2f6fb5'], [980, 760, '#e8a91f'], [1330, 810, '#3c8a3a'], [1650, 770, '#7b2f86'], [520, 930, '#d86a9a']].forEach(([x, y, col], i) => L.sleeper(st, g, x, y, col, { hair: ['#3a2418', '#1a1614', '#c8a050'][i % 3] }));
      walker(st, g, FR(2), 1500, 680, -60, lt, { sc: 1 }); L.actor(st, g, FR(5), 1000, 700, { mood: 'tired' }); } })), { tr: 'whip', dir: -1 }, '29 sleeping everywhere'); fx(tSl, 'amb:dark'); fx(tSl + .5, 'cough', -16);
  const tCh = AF('children', 29, 0, -.1);
  shot(tCh, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 500, 1.1]), { hand: 2 }, () => L.stairwell(S.t, { act: (st, g) => {
      for (let i = 0; i < 4; i++) { const u = ((lt * .22 + i * .25) % 1), [x, y] = stairAt(1, u); L.actor(st, g, FR(i + 10, 5), x, y, { sc: .62, walk: lt * 2.6 + i * .3, k: 1.6, face: 1, lean: .12, mood: 'happy' }); }
      for (let i = 0; i < 3; i++) { const u = ((lt * .2 + i * .33 + .1) % 1), [x, y] = stairAt(2, u); L.actor(st, g, FR(i + 20, 6), x, y, { sc: .62, walk: lt * 2.6 + i * .5, k: 1.6, face: -1, lean: -.12, mood: 'happy' }); } } })), { tr: 'flash' }, '29 kids on stairs'); ticks(tCh + .2, 10, .28, 'step', -14); fx(tCh, 'pop', -12);

  // ======================================================================== 30 Холт
  resAt(P0(30), { day: 7 });
  const tH0 = P0(30) - .1;
  shot(tH0, (lt, d) => { flat(lt, cam(d, [640, 760, 1.3], [800, 700, 1.9]), { hand: 2 }, () => { office({ noShade: false, dark: .1, act: (st, g) => walker(st, g, 'hero', 200, 900, 130, Math.min(lt, 3), { lamp: true, k: .8 }) }); }); pill(S.t, tH0 + .4, tH0 + 2.6, 1400, 150, 'HOLT — DIRECTOR', { bg: UI.hot, size: 60 }); }, { tr: 'flash' }, '30 Holt in shadow reveal');
  fx(tH0, 'amb:dark'); fx(tH0, 'hit', -6); fx(tH0 + .1, 'riser', -14, 2);
  const tSix = AF('sixty', 30, 0, -.1);
  shot(tSix, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [980, 520, 1.12]), { hand: 2 }, () => { L.vgrad(0, H, '#12161c', '#1e242d'); glow(1500, 100, 900, '#fff0c8', .12); P.faceCU(S.t, 'holt', 960, 430, 200, { mood: 'tired', blink: 0 }); L.shadowOn(960, 330, 560, .4); L.shadowOn(960, 700, 700, .25);
      outlined('60 YEARS OLD', 400, 250, 66, { fill: '#fff', alpha: clamp((lt - .3) * 4) }); outlined('QUIET VOICE', 1530, 200, 56, { fill: '#c9c2b4', alpha: clamp((lt - 1.2) * 4) }); outlined('COLD EYES', 1560, 760, 76, { fill: '#8fd0ff', alpha: clamp((lt - 2.0) * 4), rot: .03 }); }), { tr: 'whip', dir: 1 }, '30 holt face cold eyes'); fx(tSix, 'whoosh', -14);
  const tRd = AF('reads', 30, 0, -.1);
  shot(tRd, (lt, d) => flat(lt, cam(d, [900, 560, 1.0], [950, 570, 1.1]), { hand: 2 }, () => clipCU(S.t, lt, d)), { tr: 'flash' }, '30 clipboard name'); fx(tRd + .5, 'pen', -8); fx(tRd + 1.1, 'stamp', -8);
  const tUse = AF('useful', 30, 0, -.2);
  shot(tUse, (lt, d) => { flat(lt, cam(d, [700, 740, 1.6], [760, 720, 1.8]), { hand: 2 }, () => { office({ act: (st, g) => { L.actor(st, g, 'hero', 420, 930, { lamp: true, mood: 'neutral', look: [8, 0] }); L.actor(st, g, 'isla', 330, 900, { mood: 'worried' }); } }); }); pill(S.t, tUse + .2, tUse + 2.4, 1350, 250, 'YOU\'LL BE USEFUL', { bg: UI.good, size: 64, rot: -.04 }); }, { tr: 'whip', dir: -1 }, '30 useful');
  const tEat = AF('eat', 30, 0, -.2);
  shot(tEat, (lt, d) => flat(lt, cam(d, [960, 560, 1.0], [980, 580, 1.12]), { hand: 2 }, () => bowlCU(S.t, lt, d)), { tr: 'flash' }, '30 useful people eat'); fx(tEat, 'pour', -10); fx(tEat + .6, 'pop', -8);
  fx(AF('here', 30, 0, 0), 'amb:crowd');

  // ======================================================================== 31 правила
  const tR1 = AF('rule', 31, 0, -.15), tR2 = AF('rule', 31, 1, -.15), tR3 = AF('rule', 31, 2, -.15), tNb = AF('nobody', 31, 2, -.2);
  shot(P0(31) - .1, (lt, d) => flat(lt, cam(d, [780, 640, 1.9], [780, 600, 2.3]), { hand: 2, hits: [.6] }, () => office({ shade: .5, hOpt: { armR: [2.7, .3], mood: 'neutral' } })), { tr: 'dip' }, '31 holt says rules'); fx(P0(31) - .1, 'knock', -8);
  shot(tR1, (lt, d) => P.ruleCard(S.t, lt, d, 1, 'LIGHT ONLY IN', 'THE GREENHOUSE', P.iconLight), { tr: 'flash' }, '31 rule 1'); fx(tR1 + .15, 'stamp', -2); fx(tR1 + .15, 'hit', -6); fx(tR1 + 1.0, 'zap', -12);
  shot(tR2, (lt, d) => P.ruleCard(S.t, lt, d, 2, 'NOBODY COMES IN', 'FROM OUTSIDE', P.iconGate), { tr: 'whip', dir: 1 }, '31 rule 2'); fx(tR2 + .15, 'stamp', -2); fx(tR2 + .15, 'hit', -6); fx(tR2 + 1.5, 'clunk', -6);
  shot(tR3, (lt, d) => P.ruleCard(S.t, lt, d, 3, 'NOBODY TOUCHES', 'THE FUEL SCHEDULE', P.iconFuel), { tr: 'whip', dir: -1 }, '31 rule 3'); fx(tR3 + .15, 'stamp', -2); fx(tR3 + .15, 'hit', -6);
  shot(tNb, (lt, d) => flat(lt, cam(d, [960, 560, 1.0], [960, 600, 1.2]), { hand: 2 }, () => { L.vgrad(0, H, '#0d1117', '#181d26'); P.faceCU(S.t, 'holt', 960, 400, 210, { mood: 'tired' }); L.shadowOn(960, 300, 600, .32); L.glint(S.t, 1180, 880, 2); outlined('NOBODY BUT ME', 960, 850, 90, { fill: UI.hot, alpha: clamp(lt * 4) }); }), { tr: 'flash' }, '31 nobody but me'); fx(tNb, 'riser', -12, 1.2);

  // ======================================================================== 32 дверь STORE 4, ключ
  const tSt4 = AF('steel', 32, 0, -.15), tKey = AF('carries', 32, 0, -.15), tNk = AF('nobody', 32, 0, -.2);
  shot(P0(32) - .1, (lt, d) => flat(lt, cam(d, [620, 640, 1.2], [1250, 600, 1.4]), { hand: 2 }, () => office({ holt: true, shade: .4 })), { tr: 'dip' }, '32 office pan to door'); fx(P0(32), 'amb:dark'); fx(P0(32), 'mus', .4);
  shot(tSt4, (lt, d) => flat(lt, cam(d, [960, 600, 1.0], [960, 580, 1.28]), { hand: 1.5 }, () => L.storeDoorScene(S.t, { flick: true })), { tr: 'flash' }, '32 STORE 4 push-in'); fx(tSt4, 'hit', -3); fx(tSt4, 'rumble', -8, 3); 
  shot(tKey, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 600, 1.15]), { hand: 1.5 }, () => P.neckChainCU(S.t, 960, 480, 1.0)), { tr: 'whip', dir: 1 }, '32 key on chain'); fx(tKey + .3, 'chain', -8); fx(tKey + 1.2, 'sparkle', -12);
  shot(tNk, (lt, d) => flat(lt, cam(d, [960, 590, 1.2], [960, 560, 1.55]), { hand: 3, shakes: [d * .6] }, () => L.storeDoorScene(S.t, { flick: true, dark: .8 })), { tr: 'flash' }, '32 STORE 4 again closer'); fx(tNk, 'heartbeat', -6); fx(tNk + 1.4, 'knock', -10);

  // ======================================================================== 33 теплица: свет
  resAt(P0(33), { day: 8 });
  const tTur = AF('turbine', 33, 0, -.1), tFill = AF('fill', 33, 0, -.15), tGrow = AF('grow', 33, 0, -.1), tStad = AF('stadium', 33, 0, -.1), tLed = AF('led', 33, 0, -.1);
  fx(P0(33) - .1, 'amb:hall');
  shot(P0(33) - .1, (lt, d) => flat(lt, cam(d, [700, 700, 1.15], [1000, 700, 1.3]), { hand: 2 }, () => L.greenhouse(S.t, { lit: 0, grow: 0, act: (st, g) => walker(st, g, 'hero', 200, 900, 110, lt, { lamp: true, k: .8, torch: { ang: .3, len: 420 } }) })), { tr: 'dip' }, '33 dark turbine hall');
  shot(tTur, (lt, d) => { flat(lt, cam(d, [960, 540, 1.0], [960, 520, 1.1]), { hand: 2 }, () => { L.greenhouse(S.t, { lit: 0 }); const c = S.c, k = eOut(clamp((lt - .3) / 1.2)); c.save(); c.strokeStyle = '#ffd23f'; c.lineWidth = 6; c.setLineDash([24, 14]); c.beginPath(); c.moveTo(240, 880); c.lineTo(240 + 1440 * k, 880); c.lineTo(1680, 880 - 300 * Math.max(0, k - .7) / .3 * 1); c.stroke(); c.setLineDash([]); c.restore(); }); outlined('1,000 m²', 960, 380, 190, { fill: UI.key, alpha: clamp((lt - .6) * 3) }); }, { tr: 'whip', dir: 1 }, '33 thousand square metres');
  shot(tFill, (lt, d) => flat(lt, cam(d, [960, 640, 1.05], [900, 620, 1.25]), { hand: 2 }, () => L.greenhouse(S.t, { lit: eIO(clamp(lt / (d * .9))), grow: 0, act: (st, g) => { walker(st, g, 'hero', 1500, 920, -90, lt, { lamp: true, k: .8, propR: P.lampP('#c060ff') }); L.actor(st, g, 'isla', 700, 880, { armR: [2.4, .3], mood: 'determined' }); walker(st, g, FR(3), -100, 960, 140, lt, { propR: P.lampP('#e8d8ff') }); } })), { tr: 'flash' }, '33 lights come on'); ticks(tFill + .3, 8, .35, 'zap', -14); fx(tFill, 'riser', -10, 3);
  shot(tGrow, (lt, d) => lampMontage(S.t, lt, d, 0), { tr: 'whip', dir: -1 }, '33 grow lights'); fx(tGrow + .35, 'zap', -6); fx(tGrow + .35, 'buzz', -10, 1.2);
  shot(tStad, (lt, d) => lampMontage(S.t, lt, d, 1), { tr: 'whip', dir: 1 }, '33 stadium floodlights'); fx(tStad + .35, 'zap', -6); fx(tStad + .35, 'hit', -9);
  shot(tLed, (lt, d) => lampMontage(S.t, lt, d, 2), { tr: 'whip', dir: -1 }, '33 LED strips'); fx(tLed + .35, 'zap', -6); fx(tLed + .35, 'sparkle', -8);

  // ======================================================================== 34 посев
  const tLet = AF('lettuce', 34, 0, -.1), tUnd = AF('under', 34, 0, -.15), tPpl = AF('people', 34, 0, -.1);
  shot(P0(34) - .1, (lt, d) => trayCU(S.t, lt, d), { tr: 'flash' }, '34 sowing seeds'); fx(P0(34), 'pour', -10);
  shot(tLet, (lt, d) => cropsRow(S.t, lt, d, [.15, A('radishes', 34) - tLet - .1, A('potatoes', 34) - tLet - .1]), { tr: 'whip', dir: 1 }, '34 lettuce radishes potatoes'); ticks(tLet + .1, 1, 1, 'pop', -6); fx(A('radishes', 34) - .05, 'pop', -6); fx(A('potatoes', 34) - .05, 'pop', -6);
  shot(tUnd, (lt, d) => flat(lt, cam(d, [900, 650, 1.05], [1000, 680, 1.3]), { hand: 2 }, () => L.greenhouse(S.t, { lit: 1, grow: .6 + .2 * lt / d, act: (st, g) => { walker(st, g, 'isla', 300, 940, 70, lt, { k: .7 }); L.actor(st, g, 'hero', 1300, 900, { lamp: true, mood: 'happy', face: -1 }); } })), { tr: 'whip', dir: -1 }, '34 under the lights summer'); fx(tUnd, 'amb:calm'); fx(tUnd, 'sparkle', -12);
  shot(tPpl, (lt, d) => flat(lt, cam(d, [960, 740, 1.2], [960, 700, 1.5]), { hand: 2 }, () => L.greenhouse(S.t, { lit: 1, grow: .85, act: (st, g) => {
      [[500, 880], [800, 940], [1100, 900], [1400, 950], [1650, 880], [260, 940]].forEach(([x, y], i) => L.actor(st, g, i === 1 ? 'kidB' : FR(i + 30, 9), x, y, { blink: 1, mood: 'happy', lean: -.03 + Math.sin(S.t * 1.5 + i) * .03 }));
      const c = S.c; st.add(0, () => { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const x = 300 + rnd(i, 3) * 1400, y = 900 - ((S.t * 40 + rnd(i, 4) * 400) % 500), a = .5 * Math.sin(S.t * 2 + i); c.fillStyle = `rgba(255,230,140,${Math.max(0, a)})`; ell(x, y, 3, 3); c.fill(); } c.restore(); }); } })), { tr: 'dip' }, '34 people breathe in');

  // ======================================================================== 35 первый салат
  resAt(P0(35), { day: 31, temp: -30 });
  const tOne = AF('one', 35, 0, -.1), tIs = AF('isla', 35, 0, -.15), tEv = AF('every', 35, 0, -.1), tGl = AF('girl', 35, 0, -.15);
  shot(P0(35) - .1, (lt, d) => { flat(lt, cam(d, [960, 780, 1.4], [960, 800, 1.9]), { hand: 2 }, () => { L.greenhouse(S.t, { lit: 1, grow: 1, act: (st, g) => { L.tray(st, g, 960, 900, { grow: 0, sc: 1.6 }); st.add(g.z(905), () => { const c = S.c, k = spring(lt, .2, 3, .5); c.save(); c.translate(960, 880); c.scale(k, k); glow(0, -30, 140, '#a8ff90', .6); c.fillStyle = '#5ad86a'; c.strokeStyle = '#1e5a2a'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(Math.cos(i * 1.1) * 12, -20 - i * 2, 22, 14, i * 1.1, 0, TAU); c.fill(); c.stroke(); } c.restore(); }); L.actor(st, g, 'hero', 640, 940, { lamp: true, mood: 'happy' }); L.actor(st, g, 'isla', 1280, 940, { mood: 'happy', face: -1 }); } }); }); pill(S.t, P0(35), P0(35) + 2.6, 960, 250, 'DAY 31', { bg: UI.good, size: 76 }); }, { tr: 'dip' }, '35 day 31 first lettuce'); fx(P0(35), 'sparkle', -8); fx(P0(35) + .3, 'pop', -8);
  shot(tOne, (lt, d) => flat(lt, cam(d, [960, 560, 1.0], [960, 540, 1.15]), { hand: 2 }, () => { L.vgrad(0, H, '#0e1612', '#17261c'); glow(960, 500, 900, '#a8ff90', .3); const c = S.c, k = spring(lt, .1, 3, .5); c.save(); c.translate(960, 560); c.scale(k * 1.3, k * 1.3); c.fillStyle = '#4cc45a'; c.strokeStyle = '#1e5a2a'; c.lineWidth = 6; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(Math.cos(i * .9) * 40, Math.sin(i * .9) * 20 - i * 6, 150 - i * 12, 100 - i * 8, i * .9, 0, TAU); c.fillStyle = mixC('#3aa84a', '#9af5a0', i / 7); c.fill(); c.stroke(); } c.restore(); outlined('1', 1480, 330, 360, { fill: UI.key, scale: .5 + .5 * spring(lt, .3, 3, .4) }); outlined('LETTUCE', 1480, 560, 100); }), { tr: 'flash' }, '35 one lettuce'); fx(tOne, 'hit', -6);
  shot(tIs, (lt, d) => P.lettuceCut(S.t, lt, d), { tr: 'whip', dir: 1 }, '35 isla cuts 300'); ticks(tIs + .3, 14, .22, 'tick', -8); fx(tIs + .3, 'cloth', -8); fx(tIs + 2.9, 'stamp', -5);
  shot(tEv, (lt, d) => flat(lt, cam(d, [700, 760, 1.2], [1100, 760, 1.2]), { hand: 2 }, () => L.greenhouse(S.t, { lit: 1, grow: 1, act: (st, g) => {
      L.actor(st, g, 'isla', 1250, 880, { face: -1, armL: [-1.3, -.2], propL: P.leafP, mood: 'happy' });
      for (let i = 0; i < 5; i++) { const x = 1000 - i * 190 + ((lt * 18) % 190) * (i < 4 ? 1 : 1) - 0, got = i === 0 || x > 880; L.actor(st, g, i === 2 ? 'kidA' : FR(i + 40, 3), x, 900 + (i % 2) * 20, { face: 1, mood: i === 0 ? 'happy' : 'neutral', armR: i === 0 ? [1.2, -.3] : undefined, propR: i === 0 ? P.leafP : undefined }); } } })), { tr: 'whip', dir: -1 }, '35 every person gets a leaf'); ticks(tEv + .3, 5, .55, 'pop', -10);
  shot(tGl, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 560, 1.1]), { hand: 2 }, () => { L.vgrad(0, H, '#14201a', '#1d2d22'); glow(960, 460, 900, '#ffe9a0', .25); P.faceCU(S.t, 'kidB', 960, 420, 190, { mood: 'happy', blink: Math.sin(lt * 5) > .9 ? 1 : 0, look: [0, 4] });
      const c = S.c, ch = Math.sin(lt * 9) * 6; c.save(); c.translate(1040, 560 + ch); c.rotate(-.5); c.fillStyle = '#6ad86a'; c.strokeStyle = '#1e5a2a'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 80, 50, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
      for (let i = 0; i < 6; i++) { const ph = (lt * .9 + i / 6) % 1; c.globalAlpha = 1 - ph; glow(700 + rnd(i, 3) * 520, 700 - ph * 400, 40, '#ffe9a0', .8); c.globalAlpha = 1; } outlined('LIKE CHOCOLATE', 960, 900 - 120, 76, { fill: UI.key, alpha: clamp((lt - .6) * 3) }); }), { tr: 'flash' }, '35 girl eats leaf'); fx(tGl + .3, 'bite', -6); fx(tGl + 1.1, 'bite', -8); fx(tGl, 'sparkle', -10);

  // ======================================================================== 36 вопрос зрителям
  const tTen = AF('ten', 36, 0, -.1), tWh = AF('what', 36, 0, -.1);
  fx(P0(36) - .1, 'amb:none'); fx(P0(36) - .1, 'mus', .4);
  shot(P0(36) - .1, (lt, d) => { flat(lt, cam(d, [700, 640, 1.15], [900, 660, 1.3]), { hand: 2 }, () => shopAisle((st, g) => walker(st, g, 'hero', 380, 980, 120, lt, { lamp: true, k: .9, propR: basketP }))); pill(S.t, P0(36) - .1, P0(36) + 2.6, 1400, 220, 'IMAGINE: DAY ONE', { bg: UI.hot, size: 64 }); }, { tr: 'whip', dir: 1 }, '36 shop trip day one'); ticks(P0(36) + .2, 5, .42, 'step', -12);
  shot(tTen, (lt, d) => P.shelfTen(S.t, lt, d), { tr: 'flash' }, '36 ten items'); ticks(tTen + .3, 10, .22, 'pop', -10);
  shot(tWh, (lt, d) => P.questionCard(S.t, lt, d, ['WHAT DO YOU', 'TAKE?'], { sub: 'TELL ME IN THE COMMENTS' }), { tr: 'flash' }, '36 QUESTION CARD'); fx(tWh, 'hit', -4); fx(tWh + 1.2, 'ping', -6);

  // ---------------------------------------------------------------- вставки для 37–47
  const radioCU = (t, lt, d, o = {}) => {
    const c = S.c, sg = o.sig ?? 1, red = o.red || 0; L.vgrad(0, H, '#0b0e13', '#161a22'); glow(900, 420, 1100, red ? '#ff4a30' : '#ffb84a', .12 + .1 * sg);
    c.save(); c.translate(0, o.sh ? Math.sin(lt * 50) * 4 : 0); L.radioBox(t, 330, 700, 1100, 560, { sig: sg, red, freq: o.freq ?? .55, flick: red }); c.restore();
    L.waveform(t, 960, 860, 1200, 150, { amp: sg * (o.amp ?? 1), col: red ? '#ff5a3a' : '#7dff9a', noise: red * .3 + (o.noise || 0), n: 70 });
  };
  const plansTable = (t, lt, d) => {
    const c = S.c; L.vgrad(0, H, '#2a1d12', '#140e08'); L.pool(960, 560, 1100, 400, '#ffd890', .25); c.fillStyle = '#c9c4b0'; c.strokeStyle = '#0b0d12'; c.lineWidth = 8; c.fillRect(260, 200, 1400, 640); c.strokeRect(260, 200, 1400, 640); c.fillStyle = '#5a7896'; c.fillRect(280, 220, 1360, 600);
    c.fillStyle = '#7a8a6a'; c.beginPath(); [[300, 760], [380, 560], [520, 480], [600, 600], [700, 780]].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.fill(); c.beginPath(); [[1060, 300], [1260, 260], [1420, 330], [1340, 420], [1150, 410]].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.fillStyle = '#c8cfd8'; c.fill();
    const k = clamp((lt - .3) / 1.5); c.strokeStyle = '#c8312b'; c.lineWidth = 8; c.setLineDash([22, 14]); c.lineCap = 'round'; c.beginPath(); c.moveTo(520, 640); c.quadraticCurveTo(760, 380, 1160, 380); const pts = 30; c.stroke(); c.setLineDash([]);
    c.save(); c.beginPath(); c.rect(0, 0, 260 + 1400 * k, H); c.clip(); c.strokeStyle = '#ffd23f'; c.lineWidth = 8; c.beginPath(); c.moveTo(560, 700); c.bezierCurveTo(700, 560, 900, 700, 1180, 400); c.stroke(); c.restore();
    for (const [x, y] of [[520, 640], [1160, 380]]) { c.fillStyle = '#c8312b'; ell(x, y, 16, 16); c.fill(); c.strokeStyle = '#0b0d12'; c.lineWidth = 4; c.stroke(); }
    const bx = lerp(560, 1100, eIO(clamp(lt / 3))), by = 640 - Math.sin(clamp(lt / 3) * Math.PI) * 100; c.fillStyle = '#e8e2d0'; c.strokeStyle = '#0b0d12'; c.lineWidth = 5; c.beginPath(); c.moveTo(bx - 40, by); c.lineTo(bx + 40, by); c.lineTo(bx + 24, by + 24); c.lineTo(bx - 28, by + 24); c.closePath(); c.fill(); c.stroke(); c.fillRect(bx - 2, by - 50, 4, 50); c.fillStyle = '#c8312b'; c.fillRect(bx, by - 50, 24, 16);
    outlined('BOATS', 600, 150, 90, { fill: UI.key, alpha: clamp((lt - .3) * 4), rot: -.04 }); outlined('ROUTES', 1300, 150, 90, { fill: UI.key, alpha: clamp((lt - 1.0) * 4), rot: .04 });
    const hx = 1500 - Math.sin(lt * 2) * 30, hy = 650 + Math.cos(lt * 3) * 20; c.save(); c.translate(hx, hy); c.rotate(2.2); c.fillStyle = '#f4f8f9'; c.strokeStyle = '#0b0d12'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 60, 44, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#2f6468'; c.fillRect(40, -34, 400, 68); c.strokeRect(40, -34, 400, 68); c.restore();
  };
  const sledge = (st, g, x, y, o = {}) => { const s = g.s(y); st.add(g.z(y) + .2, () => { const c = S.c, R = 36 * s * (o.sc ?? 1); c.save(); c.translate(x, y); c.scale(o.face || 1, 1); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 2, R * 2.2, R * .3, 0, 0, TAU); c.fill(); c.strokeStyle = '#2a1f17'; c.lineWidth = R * .12; c.beginPath(); c.moveTo(-R * 2, -R * .1); c.lineTo(R * 1.8, -R * .1); c.quadraticCurveTo(R * 2.3, -R * .1, R * 2.3, -R * .6); c.stroke();
    c.fillStyle = '#7a5a3a'; c.strokeStyle = '#0b0d12'; c.lineWidth = R * .06; c.fillRect(-R * 1.9, -R * .5, R * 3.7, R * .35); c.strokeRect(-R * 1.9, -R * .5, R * 3.7, R * .35); c.fillStyle = o.bundle || '#6a8fb0'; c.beginPath(); c.roundRect(-R * 1.4, -R * 1.5, R * 2.2, R * 1.05, R * .3); c.fill(); c.stroke(); c.strokeStyle = '#d8d2c0'; c.lineWidth = R * .05; c.beginPath(); c.moveTo(-R * 1.3, -R * .95); c.lineTo(R * .7, -R * .95); c.stroke();
    c.strokeStyle = '#d8d2c0'; c.lineWidth = R * .05; c.beginPath(); c.moveTo(R * 1.9, -R * .5); c.lineTo(R * 3.4, -R * 1.8); c.stroke(); c.restore(); }, { kind: 'sledge', y, s }); };
  const DKO = { skin: '#dcd6cc', top: '#3a3f4a', topSh: '#2a2e38', shoes: '#2a2420', hair: '#6a6a66', kind: 'jacket', hat: '#4a4a50', hatSh: '#33333a' };
  const lips = (x, yy, R) => { const c = S.c; c.strokeStyle = '#3a5ae8'; c.lineWidth = Math.max(2.5, R * .16); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - R * .2, yy - R * 4.47); c.lineTo(x + R * .2, yy - R * 4.47); c.stroke(); };
  const coatOver = (x, yy, R) => { const c = S.c, lw = Math.max(1.5, R * .07); c.save(); c.fillStyle = '#8c9097'; c.strokeStyle = '#1b1b1f'; c.lineWidth = lw;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * R * .72, yy - R * 3.8); c.lineTo(x + s * R * .2, yy - R * 3.8); c.lineTo(x + s * R * .26, yy - R * 1.1); c.lineTo(x + s * R * .86, yy - R * 1.1); c.closePath(); c.fill(); c.stroke(); }
    c.strokeStyle = '#6a6e75'; c.beginPath(); c.moveTo(x, yy - R * 3.7); c.lineTo(x, yy - R * 1.2); c.stroke(); c.restore(); lips(x, yy, R); };
  const FP = (i, o) => ({ who: FR(i + 50, 11), ...o });
  const gateIn = (act, o = {}) => L.gateView(S.t, { side: 'in', act, gx: 1780, ...o });
  const gOut = L.ig; const GG = ground({ horizon: 520, y0: 1040, s0: 1.1 });
  const camSec = (t, lt, d) => {   // камера наблюдения над воротами в кадре: корпус, красный REC, поворот на героев
    const c = S.c; L.vgrad(0, H, '#05080f', '#0e1626'); stars(t, 0, 0, W, 500, { n: 150 }); L.snowGround(t, 700, H, { a: '#18202e', b: '#0a0f18' }); L.floodPole(t, 1500, 900, 760, { spread: 260 }); c.fillStyle = '#242b36'; c.fillRect(360, 180, 50, 900);
    const rot = Math.sin(clamp((lt - .4) / 1.6) * Math.PI * .5) * .5; c.save(); c.translate(385, 220); c.rotate(rot); c.fillStyle = '#c9ccd2'; c.strokeStyle = '#0b0d12'; c.lineWidth = 8; c.beginPath(); c.roundRect(-40, -60, 300, 120, 24); c.fill(); c.stroke(); c.fillStyle = '#10141a'; ell(250, 0, 44, 44); c.fill(); c.stroke(); ell(250, 0, 22, 22); c.fillStyle = '#2a5a8a'; c.fill(); L.glint(t, 262, -10, 1.2, 1); c.restore();
    if (Math.sin(t * 4) > -.2) { c.fillStyle = '#ff2a1a'; ell(700, 160, 18, 18); c.fill(); glow(700, 160, 120, '#ff2a1a', .6); } outlined('REC', 780, 160, 70, { fill: '#ff2a1a' });
    const g = L.ig(900, .95, 1.5), st = stage(); st.add(g.z(930), () => { }); const x = lerp(1250, 1000, clamp(lt / 3)); L.actor(st, g, 'hero', x, 930, { lamp: true, torch: { ang: -2.6, len: 520 }, face: -1, mood: 'scared' }); L.actor(st, g, 'isla', x + 140, 940, { mood: 'scared', face: -1 }); st.flush(); c.save(); c.translate(385, 220); c.rotate(rot); const cx = 250, bm = c.createLinearGradient(cx, 0, cx + 900, 0); bm.addColorStop(0, 'rgba(255,60,40,.35)'); bm.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = bm; c.beginPath(); c.moveTo(cx, 0); c.lineTo(cx + 900, 340); c.lineTo(cx + 900, 90); c.closePath(); c.fill(); c.restore();
    snow(t, { n: 120, a: .8, seed: 6, wind: 0, speed: 85, size: 2.4 });
  };
  const hoursRed = (t, lt, d) => {   // повтор «Do not come» стопкой: каждый час новая строка
    const c = S.c; L.vgrad(0, H, '#12090a', '#1e0f10'); glow(960, 500, 1100, '#ff2a1a', .15 + .05 * Math.sin(t * 5)); const n = Math.min(6, Math.floor(lt / .55) + 1);
    for (let i = 0; i < n; i++) { const y = 200 + i * 118, k = spring(lt, i * .55, 3, .5); outlined(`${i + 1}:00  —  DO NOT COME`, 960, y, 92 - i * 4, { fill: i === n - 1 ? '#ff4a30' : '#a05048', scale: .7 + .3 * k, alpha: .45 + .55 * (i === n - 1 ? 1 : .6) }); }
    L.waveform(t, 960, 930 - 60, 900, 100, { amp: .5 + .5 * Math.abs(Math.sin(lt * 3)), col: '#ff5a3a', noise: .2, n: 50 });
  };
  const shiver = (lt, a = 5) => Math.sin(lt * 55) * a;

  // ======================================================================== 37 сигнал на 40-й день
  const tC37 = PE(36) + .12;
  shot(tC37, (lt, d) => card(S.t, lt, d, 'NIGHT SHIFT', 'DAY 40', 'A SIGNAL ON THE RADIO'), { tr: 'dip' }, '37 CARD DAY 40'); noSubAt(tC37, P0(37) - .02); fx(tC37, 'hit', -4); fx(tC37 + .2, 'static', -14);
  resAt(P0(37), { day: 40, temp: -33 });
  const tSg = AF('signal', 37, 0, -.1), tWm = AF("woman's", 37, 0, -.1), tSm = AF('same', 37, 0, -.1);
  fx(P0(37) - .1, 'amb:dark'); fx(P0(37) - .1, 'mus', .3);
  shot(P0(37) - .1, (lt, d) => flat(lt, cam(d, [700, 800, 1.7], [820, 820, 2.0]), { hand: 2 }, () => L.radioRoom(S.t, { sig: .15 + .1 * Math.sin(S.t * 7), dim: .5, hour: 3, min: 0, freq: .3 + .02 * Math.sin(S.t * 3), act: (st, g) => L.actor(st, g, 'isla', 640, 760, { mood: 'tired', blink: Math.sin(S.t * 1.2) > .9 ? 1 : 0, propL: P.torchP }) })), { tr: 'dip' }, '37 night shift radio room'); fx(P0(37) + .3, 'static', -12); fx(P0(37) + 1.8, 'radio', -12);
  shot(tSg, (lt, d) => flat(lt, cam(d, [960, 520, 1.0], [960, 520, 1.1]), { hand: 2, hits: [1.0] }, () => radioCU(S.t, lt, d, { sig: lt < 1.0 ? .25 : 1, freq: lerp(.2, .62, eIO(clamp(lt / 1.0))), noise: lt < 1.0 ? .5 : 0, amp: lt < 1.0 ? .6 : 1 })), { tr: 'flash' }, '37 dial sweeps locks signal'); fx(tSg, 'static', -8); fx(tSg + 1.0, 'beep', -8); fx(tSg + 1.0, 'ping', -10);
  shot(tWm, (lt, d) => flat(lt, cam(d, [960, 520, 1.0], [960, 520, 1.12]), { hand: 2 }, () => { radioCU(S.t, lt, d, { sig: 1, amp: .8 }); outlined('CALM VOICE', 600, 130, 76, { fill: '#7dff9a', alpha: clamp(lt * 3) }); outlined('ACCENT: ???', 1360, 130, 76, { fill: UI.key, alpha: clamp((lt - 1) * 3), rot: .03 });
      for (let i = 0; i < 3; i++) { const ph = (lt * .6 + i / 3) % 1; outlined('?', 1500 + i * 120, 330 - ph * 120, 120, { fill: '#fff', alpha: (1 - ph) * .9 }); } }), { tr: 'whip', dir: 1 }, "37 woman's voice calm"); fx(tWm, 'radio', -14);
  shot(tSm, (lt, d) => P.hourClock(S.t, lt, d, { every: 1.0, start: 1 }), { tr: 'flash' }, '37 every hour on the hour'); ticks(tSm, 6, 1.0, 'beep', -8); ticks(tSm + .05, 6, 1.0, 'tick', -6);

  // ======================================================================== 38 "This is Reykjavik"
  const tHt = AF('iceland', 38, 0, -.1), tIf = AF('if', 38, 0, -.15);
  shot(P0(38) - .05, (lt, d) => flat(lt, cam(d, [960, 520, 1.0], [960, 520, 1.08]), { hand: 1.5 }, () => { radioCU(S.t, lt, d, { sig: 1, amp: 1 }); outlined('THIS IS REYKJAVIK', 960, 190, 110, { fill: '#fff', alpha: clamp(lt * 4) }); }), { tr: 'flash' }, '38 this is reykjavik'); fx(P0(38), 'radio', -10);
  shot(tHt, (lt, d) => { const c = S.c, a = lt < d / 2; L.vgrad(0, H, a ? '#2a0e04' : '#0c1220', a ? '#4a1a08' : '#18243c'); glow(960, 520, 1100, a ? '#ff6a2a' : '#fff4d8', .45 + .1 * Math.sin(lt * 8)); outlined(a ? 'ICELAND HAS HEAT' : 'ICELAND HAS LIGHT', 960, 480, 150, { fill: a ? '#ffb060' : '#fff', scale: .7 + .3 * spring(lt % (d / 2), .05, 3, .45) }); L.waveform(S.t, 960, 800, 900, 110, { amp: 1, col: a ? '#ff9a50' : '#fff4d8', n: 50 }); }, { tr: 'flash' }, '38 iceland has heat / light'); fx(tHt, 'sparkle', -8); fx(tHt + (tIf - tHt) / 2, 'sparkle', -8);
  shot(tIf, (lt, d) => { flat(lt, cam(d, [920, 820, 1.6], [940, 810, 1.8]), { hand: 2 }, () => { L.radioRoom(S.t, { sig: 1, dim: .5, freq: .62, act: (st, g) => { [[300, 880], [560, 930], [1250, 900], [1500, 860]].forEach(([x, y], i) => L.actor(st, g, i === 1 ? 'isla' : FR(i + 60, 3), x, y, { mood: 'happy', face: x < 900 ? 1 : -1 })); } }); }); outlined('COME.', 960, 250, 200, { fill: UI.key, scale: .7 + .3 * spring(lt, .6, 3, .4), alpha: clamp((lt - .5) * 5) }); }, { tr: 'whip', dir: -1 }, '38 come'); fx(tIf + .6, 'hit', -6);

  // ======================================================================== 39 Исландия — вулканы, дома, вода
  const tAl = AF('almost', 39, 0, -.1), tWt = AF('water', 39, 0, -.1), tDn = AF("doesn't", 39, 0, -.15), tSw = AF('somewhere', 39, 0, -.1);
  fx(P0(39) - .1, 'amb:calm'); fx(P0(39) - .1, 'mus', .45);
  shot(P0(39) - .1, (lt, d) => flat(lt, cam(d, [1100, 500, 1.0], [1220, 400, 1.35]), { hand: 2 }, () => P.icelandMap(S.t, lt, d, { line: true })), { tr: 'whip', dir: 1 }, '39 iceland volcano map'); fx(P0(39), 'rumble', -12, 2.5);
  shot(tAl, (lt, d) => P.houses10(S.t, lt, d), { tr: 'flash' }, '39 nine of ten homes'); ticks(tAl + .3, 9, .22, 'pop', -10);
  shot(tWt, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 600, 1.12]), { hand: 2 }, () => P.geoCross(S.t, lt, d)), { tr: 'whip', dir: -1 }, '39 boiling water from underground'); fx(tWt, 'sizzle', -12); fx(tWt + 1, 'drip', -10);
  shot(tDn, (lt, d) => P.sunDead(S.t, lt, d), { tr: 'flash' }, "39 doesn't need the sun"); fx(tDn + .5, 'stamp', -6);
  shot(tSw, (lt, d) => flat(lt, cam(d, [1000, 500, 1.0], [1230, 360, 1.7]), { hand: 2 }, () => P.icelandMap(S.t, lt, d, { z: 1.1, line: true })), { tr: 'whip', dir: 1 }, '39 a whole country still warm'); fx(tSw, 'sparkle', -8);

  // ======================================================================== 40 план и «Do not come»
  const tPl = AF('plans', 40, 0, -.15), tTh = AF('then', 40, 0, -.15), tSm40 = AF('same', 40, 0, -.1), tDo = AF('do', 40, 0, -.2), tRp = AF('repeat', 40, 0, -.15);
  shot(P0(40) - .1, (lt, d) => flat(lt, cam(d, [960, 820, 1.5], [960, 810, 1.7]), { hand: 2 }, () => L.radioRoom(S.t, { sig: .8, dim: .45, freq: .6, act: (st, g) => { [[300, 880], [520, 940], [760, 900], [1180, 930], [1420, 880], [1640, 940]].forEach(([x, y], i) => L.actor(st, g, i === 0 ? 'isla' : i === 3 ? 'hero' : FR(i + 70, 4), x, y, { mood: 'neutral', face: x < 960 ? 1 : -1, lamp: i === 3 ? true : undefined })); } })), { tr: 'whip', dir: -1 }, '40 everyone gathers round the radio'); fx(P0(40), 'amb:crowd'); fx(P0(40) + .2, 'radio', -14);
  shot(tPl, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 560, 1.1]), { hand: 2 }, () => plansTable(S.t, lt, d)), { tr: 'flash' }, '40 plans boats routes'); fx(tPl + .3, 'pen', -8); fx(tPl + 1.0, 'pop', -8);
  resAt(tTh + .1, { day: 73, temp: -39 });
  shot(tTh, (lt, d) => P.dayFlip(S.t, lt, d, 40, 73, { sub: 'THE MESSAGE CHANGES', subCol: UI.hot }), { tr: 'whip', dir: 1 }, '40 day 73'); ticks(tTh + .1, 8, .12, 'tick', -8); fx(tTh + 1.0, 'static', -8);
  shot(tSm40, (lt, d) => flat(lt, cam(d, [960, 520, 1.0], [960, 520, 1.1]), { hand: 2, shakes: [.3] }, () => radioCU(S.t, lt, d, { sig: 1, red: clamp(lt / .4), noise: .3, sh: true })), { tr: 'flash' }, '40 same frequency same woman RED'); fx(tSm40 + .3, 'static', -6); fx(tSm40 + .3, 'hit', -6);
  shot(tDo, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 540, 1.15]), { hand: 2, hits: [.05, 1.6] }, () => { radioCU(S.t, lt, d, { sig: 1, red: 1, noise: .25, sh: true }); outlined('DO NOT COME', 960, 250, 170, { fill: '#ff3a24', scale: 1 + .04 * Math.sin(lt * 14), rot: -.02 }); }), { tr: 'flash' }, '40 DO NOT COME'); fx(tDo, 'hit', -3); fx(tDo + 1.6, 'hit', -5);
  shot(tRp, (lt, d) => flat(lt, cam(d, [960, 830, 1.6], [960, 820, 1.8]), { hand: 2 }, () => L.radioRoom(S.t, { sig: 1, red: 1, dim: .5, act: (st, g) => { [[300, 880], [560, 930], [1250, 900], [1500, 860]].forEach(([x, y], i) => L.actor(st, g, i === 1 ? 'isla' : FR(i + 80, 5), x, y, { mood: 'scared', face: x < 900 ? 1 : -1 })); } })), { tr: 'whip', dir: -1 }, '40 horror faces red room'); fx(tRp, 'siren', -18);

  // ======================================================================== 41 никаких объяснений
  const tNb41 = AF('nobody', 41, 0, -.15), tHp = AF('happened', 41, 0, -.15), tBg = AF('beg', 41, 0, -.15);
  shot(P0(41) - .05, (lt, d) => hoursRed(S.t, lt, d), { tr: 'flash' }, '41 over and over every hour'); ticks(P0(41) + .1, 6, .55, 'beep', -10);
  shot(tNb41, (lt, d) => flat(lt, cam(d, [900, 740, 1.4], [980, 720, 1.55]), { hand: 2 }, () => { L.radioRoom(S.t, { sig: .8, red: .5, dim: .5, act: (st, g) => { L.actor(st, g, 'isla', 620, 900, { mood: 'worried', armR: [2.6, .5], look: [-6, -4] }); L.actor(st, g, 'hero', 1240, 910, { lamp: true, mood: 'worried', face: -1, view: 'front', armL: [-2.4, -.4] }); L.actor(st, g, FR(90, 6), 940, 940, { mood: 'tired' }); } });
      for (let i = 0; i < 3; i++) { const ph = (S.t * .5 + i / 3) % 1; outlined('?', 640 + i * 300, 480 - ph * 150, 130, { fill: '#fff', alpha: (1 - ph) }); } }), { tr: 'whip', dir: 1 }, '41 nobody can work out'); fx(tNb41 + .3, 'cough', -16);
  shot(tHp, (lt, d) => flat(lt, cam(d, [1030, 450, 1.0], [1060, 420, 1.3]), { hand: 2 }, () => { P.icelandMap(S.t, lt, d, { z: 1, line: false }); const c = S.c; for (let i = 0; i < 3; i++) { const ph = ((lt * .8 + i / 3) % 1); c.strokeStyle = `rgba(255,50,40,${1 - ph})`; c.lineWidth = 6; ell(1030, 430, 20 + ph * 160, 20 + ph * 160); c.stroke(); } outlined('???', 1030, 560, 170, { fill: '#ff4a30', scale: 1 + .05 * Math.sin(lt * 9) }); }), { tr: 'flash' }, '41 what happened in Reykjavik'); fx(tHp, 'ping', -8); fx(tHp + .5, 'ping', -8);
  shot(tBg, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 540, 1.1]), { hand: 3 }, () => { L.vgrad(0, H, '#12090a', '#22100e'); glow(960, 500, 1000, '#ff3a24', .2); L.waveform(S.t, 960, 520, 1400, 420, { amp: 1, col: '#ff6a4a', noise: .5, n: 80 }); outlined('STAY AWAY', 960, 220, 170, { fill: '#ff3a24', scale: 1 + .04 * Math.sin(lt * 10) }); }), { tr: 'flash' }, '41 beg the whole world'); fx(tBg, 'radio', -10); fx(tBg + .3, 'static', -10);

  // ======================================================================== 42 тишина снаружи
  resAt(P0(42), { day: 75, temp: -41 });
  const tWd = AF('wind', 42, 0, -.1), tBd = AF('birds', 42, 0, -.1), tSn = AF('snow', 42, 0, -.1), tTm = AF('thermometer', 42, 0, -.1);
  fx(P0(42) - .1, 'amb:none'); fx(P0(42), 'mus', .2);
  shot(P0(42) - .1, (lt, d) => flat(lt, cam(d, [960, 640, 1.0], [980, 690, 1.25]), { hand: .5 }, () => L.plant(S.t, { steam: .8, snowN: 220, act: (st, g) => { L.actor(st, g, 'hero', 700, 930, { back: false, view: 'back', lamp: true }); } })), { tr: 'dip' }, '42 world goes quiet');
  shot(tWd, (lt, d) => P.anemometer(S.t, lt, d), { tr: 'flash' }, '42 wind almost stops'); fx(tWd, 'wind', -14); 
  shot(tBd, (lt, d) => P.deadTree(S.t, lt, d), { tr: 'whip', dir: 1 }, '42 no birds no insects'); fx(tBd + .8, 'pop', -8);
  shot(tSn, (lt, d) => P.snowMacro(S.t, lt, d), { tr: 'flash' }, '42 snow like ash');
  shot(tTm, (lt, d) => P.thermometer(S.t, lt, d), { tr: 'whip', dir: -1 }, '42 thermometer -41'); fx(tTm + .3, 'tick', -8); ticks(tTm + .3, 10, .17, 'tick', -12); fx(tTm + 2.0, 'hit', -6);

  // ======================================================================== 43 люди у забора (камера внутри: люди снаружи у сетки)
  const rowOut = (st, g, n, seed, o = {}) => { for (let i = 0; i < n; i++) { const x = 160 + i * (1600 / n) + rnd(i, seed) * 50, y = 775 + (i % 3) * 26 + rnd(i, seed + 1) * 12; L.actor(st, g, FR(i + seed, seed), x, y, { cold: true, mood: i % 3 ? 'tired' : 'worried', face: 1, wrap: i % 4 === 0 ? ['#c05050', '#5080b0', '#c0a050'][i % 3] : undefined, lean: .04 + (i % 2) * .03, ...o }); } };
  const tSe = AF('see', 43, 0, -.15), tFm = AF('families', 43, 0, -.15), tOl = AF('old', 43, 0, -.15), tCh43 = AF('children', 43, 0, -.15), tRl = AF('rule', 43, 0, -.2);
  fx(P0(43) - .1, 'amb:wind'); fx(P0(43) - .1, 'mus', .3);
  shot(P0(43) - .1, (lt, d) => flat(lt, cam(d, [960, 800, 1.3], [980, 810, 1.55]), { hand: 2 }, () => gateIn((st, g) => { rowOut(st, g, 12, 2); L.actor(st, g, 'guard', 330, 1000, { back: true, propR: P.rifleP }); L.actor(st, g, 'guard', 1560, 1010, { back: true, propR: P.rifleP }); })), { tr: 'whip', dir: 1 }, '43 people at the fence');
  shot(tSe, (lt, d) => flat(lt, cam(d, [960, 700, 1.0], [960, 740, 1.2]), { hand: 1.5 }, () => gateIn((st, g) => { for (let i = 0; i < 8; i++) { const u = clamp(lt * .1 + rnd(i, 3) * .25), y = lerp(560, 800, u), x = lerp(300 + i * 190 + rnd(i, 4) * 120, 960 + (i - 4) * 110, u * .7); L.actor(st, g, FR(i + 5, 8), x, y, { walk: lt * (.8 + rnd(i, 5) * .3) + i, k: .6, cold: true, lean: .06 }); } }, { snowN: 220 })), { tr: 'flash' }, '43 they see floodlights from miles'); fx(tSe, 'crunch', -18);
  shot(tFm, (lt, d) => flat(lt, cam(d, [760, 810, 2.2], [880, 810, 2.2]), { hand: 2 }, () => gateIn((st, g) => { sledge(st, g, 520, 842, { face: 1 }); L.actor(st, g, 'mother', 700, 842, { cold: true, mood: 'tired', lean: .05, face: -1 }); L.actor(st, g, FR(1, 3), 430, 840, { cold: true, mood: 'tired' }); L.actor(st, g, 'kidA', 790, 846, { cold: true, mood: 'tired' }); sledge(st, g, 990, 848, { bundle: '#b0805a' }); L.actor(st, g, FR(8, 4), 1130, 840, { cold: true, mood: 'tired', lean: .05, face: -1 }); })), { tr: 'whip', dir: -1 }, '43 families with sledges');
  shot(tOl, (lt, d) => flat(lt, cam(d, [900, 800, 2.4], [860, 802, 2.6]), { hand: 2 }, () => gateIn((st, g) => { for (const [x, y] of [[720, 836], [890, 846], [1040, 838]]) L.actor(st, g, { skin: '#dcd6cc', top: '#4a4038', topSh: '#322a24', shoes: '#2a2420', hair: '#cfcfca', kind: 'jacket', hat: '#7a4a3a', hatSh: '#5a3020' }, x, y, { cold: true, mood: 'tired', lean: .1 }); })), { tr: 'flash' }, '43 old men in two coats');
  shot(tCh43, (lt, d) => flat(lt, cam(d, [980, 810, 2.5], [950, 812, 2.8]), { hand: 2 }, () => gateIn((st, g) => { L.actor(st, g, 'kidA', 800, 848, { cold: true, wrap: '#8a5ab0', mood: 'tired' }); L.actor(st, g, 'kidB', 920, 852, { cold: true, wrap: '#d86a9a', mood: 'tired' }); L.actor(st, g, FR(3, 9), 1040, 848, { sc: .6, cold: true, wrap: '#5a9a7a', mood: 'tired' }); L.actor(st, g, FR(9, 9), 1170, 842, { cold: true, mood: 'tired', lean: .06 }); })), { tr: 'whip', dir: 1 }, '43 children in duvets');
  shot(tRl, (lt, d) => { flat(lt, cam(d, [960, 800, 1.4], [960, 800, 1.6]), { hand: 2, hits: [.3] }, () => gateIn((st, g) => { rowOut(st, g, 10, 6); })); const k = spring(lt, .3, 3, .4); outlined('RULE 2', 960, 250, 200, { fill: UI.hot, scale: .5 + .5 * k, alpha: clamp((lt - .25) * 8), rot: -.04 }); outlined('NOBODY COMES IN', 960, 440, 110, { alpha: clamp((lt - .5) * 5) }); }, { tr: 'flash' }, '43 rule two nobody comes in'); fx(tRl + .3, 'stamp', -2); fx(tRl + .3, 'clunk', -6);

  // ======================================================================== 44 женщина с трассы
  resAt(P0(44), { day: 80 });
  const tWo = AF('woman', 44, 0, -.15), tBh = AF('behind', 44, 0, -.15), tLp = AF('lips', 44, 0, -.2);
  shot(P0(44) - .1, (lt, d) => flat(lt, cam(d, [980, 880, 1.3], [1000, 860, 1.6]), { hand: 2 }, () => gateIn((st, g) => { rowOut(st, g, 9, 4); L.actor(st, g, 'hero', 640, 1020, { view: 'back', lamp: true }); L.actor(st, g, 'mother', 1100, 846, { cold: true, mood: 'tired', wrap: '#7a7f88', face: -1 }); })), { tr: 'dip' }, '44 day 80 you see her');
  shot(tWo, (lt, d) => flat(lt, cam(d, [1250, 805, 3.4], [1250, 800, 3.9]), { hand: 2 }, () => gateIn((st, g) => { L.actor(st, g, 'mother', 1250, 852, { cold: true, mood: 'tired', after: coatOver }); L.actor(st, g, DKO, 1020, 846, { cold: true, mood: 'tired' }); L.actor(st, g, DKO, 1480, 846, { cold: true, mood: 'tired', face: -1 }); })), { tr: 'flash' }, '44 the woman from the motorway'); fx(tWo, 'heartbeat', -8);
  shot(tBh, (lt, d) => flat(lt, cam(d, [1250, 810, 3.7], [1250, 806, 4.1]), { hand: 2 }, () => gateIn((st, g) => { L.actor(st, g, 'mother', 1150, 852, { cold: true, mood: 'tired', after: coatOver }); L.actor(st, g, 'kidA', 1240, 859, { cold: true, mood: 'tired', armR: [1.15, .15], armL: [-.15, 0], after: lips }); L.actor(st, g, 'kidB', 1286, 860, { cold: true, mood: 'tired', armL: [-1.0, -.25], after: lips }); })), { tr: 'whip', dir: -1 }, '44 two children holding hands');
  shot(tLp, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 540, 1.1]), { hand: 2 }, () => { L.vgrad(0, H, '#0c1626', '#16243a'); P.faceCU(S.t, 'kidB', 960 + shiver(lt, 3), 430, 200, { mood: 'worried', blue: true, frost: true }); glow(960, 480, 700, '#8fd0ff', .15); outlined('BLUE LIPS', 960, 790, 110, { fill: '#6a9aff', alpha: clamp((lt - .3) * 4) }); }), { tr: 'flash' }, '44 blue lips'); fx(tLp, 'riser', -12, 2);

  // ======================================================================== 45 ночью: ключ, ворота
  const tK45 = AF('key', 45, 0, -.15), tHd = AF('hold', 45, 0, -.15), tOp = AF('opens', 45, 0, -.2), tNb45 = AF('nobody', 45, 0, -.15);
  fx(P0(45) - .1, 'amb:dark'); fx(P0(45) - .1, 'mus', .3);
  const GR = L.ig(620);
  shot(P0(45) - .1, (lt, d) => flat(lt, cam(d, [900, 620, 1.2], [520, 600, 1.55]), { hand: 2 }, () => L.guardRoom(S.t, { act: (st, g) => { L.actor(st, g, 'guard', 900, 772, { tilt: .5, lean: .12, blink: 1, mood: 'tired' }); const x = lerp(-80, 380, eIO(clamp(lt / (d * .9)))); walker(st, g, 'isla', -80, 700, 460 / (d * .9), Math.min(lt, d * .9), { k: .5, mood: 'worried' }); } })), { tr: 'dip' }, '45 guard room guard asleep isla sneaks'); fx(P0(45), 'amb:dark'); ticks(P0(45) + .4, 4, .5, 'step', -20); fx(P0(45) + 1.2, 'cough', -20);
  shot(tK45, (lt, d) => flat(lt, cam(d, [400, 480, 2.4], [400, 470, 2.7]), { hand: 2 }, () => { const gone = lt > .9 ? 1 : 0; L.guardRoom(S.t, { keyGone: gone, act: (st, g) => { const up = eOut(clamp(lt / .8)) * (1 - eIO(clamp((lt - 1.2) / .6)) * .7); L.actor(st, g, 'isla', 330, 700, { armR: [lerp(.2, 2.55, up), lerp(0, .15, up)], mood: 'determined', look: [10, -6] }); } }); const R = 36 * GR.s(700), hp = L.handS(330, 700, R, 1, [lerp(.2, 2.55, eOut(clamp(lt / .8)) * (1 - eIO(clamp((lt - 1.2) / .6)) * .7)), lerp(0, .15, eOut(clamp(lt / .8)))]);
      if (gone) { S.c.fillStyle = '#e8b923'; ell(hp[0], hp[1], 7, 7); S.c.fill(); L.glint(S.t, hp[0], hp[1], 1.0, 3); } }), { tr: 'flash' }, '45 isla takes the gate key'); fx(tK45 + .9, 'chain', -8); fx(tK45 + .9, 'click', -8);
  shot(tHd, (lt, d) => flat(lt, cam(d, [940, 900, 1.35], [960, 890, 1.5]), { hand: 2 }, () => gateIn((st, g) => { L.actor(st, g, 'hero', 760, 1020, { view: 'back', lamp: true, armR: [2.0, .3], torch: { ang: -1.0, len: 600 } }); L.actor(st, g, 'isla', 1060, 940, { back: true, armR: [1.2, 1.0], armL: [-1.2, -1.0] }); }, { gx: 960, dim: .5, lights: [{ cone: [790, 840, -1.0, 700, .35], a: .8 }, { x: 1060, y: 900, r: 260, a: .5 }] })), { tr: 'whip', dir: 1 }, '45 you hold the torch'); fx(tHd, 'beep', -20); fx(tHd + .9, 'clunk', -10);
  shot(tOp, (lt, d) => flat(lt, cam(d, [900, 900, 1.5], [900, 920, 1.5]), { hand: 2, hits: [.15] }, () => gateIn((st, g) => {
      L.actor(st, g, 'hero', 700, 1030, { view: 'back', lamp: true, torch: { ang: -.9, len: 500 } }); L.actor(st, g, 'isla', 1000, 930, { back: true, armR: [1.6, .6] });
      [['mother', 0], ['kidA', .5], ['kidB', .9]].forEach(([who, dl], i) => { const u = clamp((lt - 1.0 - dl) / 1.5), y = lerp(800, 1000, u), x = lerp(840, 880 + i * 26, u); L.actor(st, g, who, x, y, { walk: lt * 2 + i, k: .7, cold: true, wrap: who === 'mother' ? '#7a7f88' : undefined, mood: 'worried' }); }); }, { gx: 960, open: eIO(clamp(lt / .8)) * .4, dim: .45, lights: [{ cone: [740, 860, -.9, 600, .35], a: .8 }, { x: 900, y: 900, r: 360, a: .5 }] })), { tr: 'whip', dir: -1 }, '45 gate opens three slip inside'); fx(tOp, 'fence', -6); fx(tOp + .1, 'clunk', -8); ticks(tOp + 1.1, 6, .3, 'crunch', -16);
  shot(tNb45, (lt, d) => camSec(S.t, lt, d), { tr: 'flash' }, '45 camera over the gate sees you'); fx(tNb45, 'ping', -8); fx(tNb45 + .6, 'heartbeat', -6); fx(tNb45 + .4, 'click', -10);

  // ======================================================================== 46 фото на столе Холта
  resAt(P0(46), { day: 81 });
  const tSh = AF('shout', 46, 0, -.15), tPu = AF('puts', 46, 0, -.15), tCm46 = AF('camera', 46, 0, -.15);
  shot(P0(46) - .1, (lt, d) => flat(lt, cam(d, [700, 800, 1.3], [1100, 800, 1.3]), { hand: 2 }, () => L.corridor(S.t, { act: (st, g) => { walker(st, g, 'hero', 200, 850, 120, lt, { lamp: true, k: .7, mood: 'worried' }); walker(st, g, 'isla', 50, 870, 120, lt, { k: .7, mood: 'worried' }); crowd(S.t, g, 36, { n: 5, band: [680, 760], xRange: [100, 1800], seed: 14, sex: 'mix', stage: st, mood: 'neutral' }); } })), { tr: 'dip' }, '46 next morning walk to office'); fx(P0(46), 'amb:crowd'); ticks(P0(46) + .2, 8, .45, 'step', -12);
  shot(tSh, (lt, d) => flat(lt, cam(d, [700, 760, 1.7], [740, 740, 1.85]), { hand: 2 }, () => office({ hOpt: { armL: [.55, 1.25], armR: [-.55, -1.25], mood: 'neutral' }, act: (st, g) => { L.actor(st, g, 'hero', 470, 940, { lamp: true, mood: 'worried', look: [6, 0] }); L.actor(st, g, 'isla', 330, 920, { mood: 'worried' }); } })), { tr: 'flash' }, '46 he does not shout'); fx(tSh, 'amb:dark'); fx(tSh, 'riser', -14, 1.8);
  shot(tPu, (lt, d) => P.photoBig(S.t, lt, d, { slap: .5, circleAt: 99 }), { tr: 'whip', dir: 1 }, '46 puts photo on desk'); fx(tPu + .5, 'thud', -2); fx(tPu + .5, 'hit', -6);
  shot(tCm46, (lt, d) => flat(lt, cam(d, [960, 520, 1.0], [860, 560, 1.6]), { hand: 2 }, () => P.photoBig(S.t, lt, d, { z: 1.2, circleAt: .4 })), { tr: 'flash' }, '46 you holding the torch circled'); fx(tCm46 + .4, 'pen', -6); fx(tCm46 + .4, 'shutter', -8);

  // ======================================================================== 47 один раз
  const tNx = AF('next', 47, 0, -.15), tMe = AF('means', 47, 0, -.15), tEv47 = AF('everybody', 47, 0, -.15);
  shot(P0(47) - .05, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 580, 1.15]), { hand: 2, hits: [.1] }, () => { L.vgrad(0, H, '#0d1117', '#181d26'); P.faceCU(S.t, 'holt', 960, 420, 210, { mood: 'tired' }); L.shadowOn(960, 320, 600, .42); outlined('ONCE.', 960, 850, 190, { fill: UI.hot, scale: .6 + .4 * spring(lt, .05, 3, .4) }); }), { tr: 'flash' }, '47 once'); fx(P0(47), 'hit', -3);
  shot(tNx, (lt, d) => flat(lt, cam(d, [920, 920, 1.25], [920, 950, 1.4]), { hand: 2, shakes: [.5] }, () => L.gateView(S.t, { side: 'out', open: .5 * (1 - eIn(clamp((lt - .1) / .5))), act: (st, g) => { L.actor(st, g, 'hero', 780, 1010, { lamp: true, mood: 'scared', cold: true }); L.actor(st, g, 'isla', 1000, 1000, { mood: 'scared', cold: true, face: -1 }); L.actor(st, g, 'guard', 700, 835, { propR: P.rifleP }); L.actor(st, g, 'holt', 1210, 836, { after: (x, y, R) => P.holtKey(S.t, x, y, R) }); } })), { tr: 'whip', dir: 1 }, '47 other side of the gate'); fx(tNx + .6, 'clunk', -2); fx(tNx + .6, 'fence', -4); fx(tNx, 'wind', -14);
  shot(tMe, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 600, 1.2]), { hand: 2 }, () => { L.vgrad(0, H, '#0d1117', '#181d26'); P.faceCU(S.t, 'holt', 960, 400, 210, { mood: 'tired' }); L.shadowOn(960, 300, 600, .32); L.glint(S.t, 1180, 880, 2); outlined('HE MEANS IT', 960, 850, 100, { fill: UI.hot, alpha: clamp(lt * 4) }); }), { tr: 'flash' }, '47 he means it'); fx(tMe, 'riser', -12, 1.2);
  shot(tEv47, (lt, d) => flat(lt, cam(d, [960, 740, 1.15], [960, 760, 1.4]), { hand: 2 }, () => { L.corridor(S.t, { warm: .6, act: (st, g) => { crowd(S.t, g, 36, { n: 14, band: [680, 1000], xRange: [100, 1820], seed: 12, sex: 'mix', stage: st, mood: 'worried', face: 1 }); } }); dark(.25); }), { tr: 'whip', dir: -1 }, '47 everybody knows'); fx(tEv47, 'amb:dark'); fx(tEv47 + .5, 'cough', -16);

  // ======================================================================== 48 правда о топливе: реактор раз в 18 месяцев
  const handleP = (c, [x, y], R) => { c.save(); c.translate(x, y); c.rotate(-.6); c.fillStyle = '#c8312b'; c.strokeStyle = '#0b0d12'; c.lineWidth = R * .05; c.beginPath(); c.roundRect(-R * .15, -R * .2, R * .7, R * .4, R * .1); c.fill(); c.stroke(); c.fillStyle = '#9aa4b2'; c.fillRect(R * .5, -R * .06, R * .9, R * .12); c.restore(); };
  const tRc = AF('reactor', 48, 0, -.1), tEi = AF('eighteen', 48, 0, -.15), tLo = AF('lorry', 48, 0, -.15), tFa = AF('factory', 48, 0, -.15);
  fx(P0(48) - .1, 'amb:hall'); fx(P0(48) - .1, 'mus', .35);
  shot(P0(48) - .1, (lt, d) => { flat(lt, cam(d, [700, 500, 1.6], [640, 440, 2.1]), { hand: 1.5 }, () => L.plant(S.t, { steam: 1 })); outlined('NUCLEAR POWER STATION', 960, 160, 90, { alpha: clamp((lt - .3) * 3) }); }, { tr: 'whip', dir: 1 }, '48 nuclear power station');
  shot(tRc, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 560, 1.1]), { hand: 2 }, () => P.reactorCut(S.t, lt, d, { fuel: 1 })), { tr: 'flash' }, '48 reactor core fuel'); fx(tRc, 'hum_off' in {} ? 'rumble' : 'rumble', -14, 2.5); fx(tRc, 'sizzle', -16);
  shot(tEi, (lt, d) => P.eighteen(S.t, lt, d), { tr: 'whip', dir: -1 }, '48 every 18 months'); ticks(tEi + .1, 18, .2, 'tick', -10); fx(tEi + .1, 'hit', -6);
  shot(tLo, (lt, d) => P.lorry(S.t, lt, d, { speed: 380 }), { tr: 'flash' }, '48 fuel by lorry'); fx(tLo, 'engine', -8, 3); fx(tLo, 'amb:night');
  shot(tFa, (lt, d) => P.factory(S.t, lt, d, {}), { tr: 'whip', dir: 1 }, '48 factory far away'); fx(tFa, 'amb:none');

  // ======================================================================== 49 больше не будет
  const tFc = AF('there', 49, 1, -.15), tWt49 = AF('whatever', 49, 0, -.15);
  shot(P0(49) - .05, (lt, d) => P.lorry(S.t, lt, d, { speed: 330, cross: 1.0, fixX: 700 }), { tr: 'flash' }, '49 no more lorries'); fx(P0(49) + 1.0, 'stamp', -2); fx(P0(49) + 1.0, 'hit', -4); fx(P0(49), 'engine', -10, 2);
  shot(tFc, (lt, d) => P.factory(S.t, lt, d, { dead: 1, crossAt: .6 }), { tr: 'whip', dir: -1 }, '49 no more factories'); fx(tFc + .6, 'stamp', -2); fx(tFc + .6, 'hit', -4);
  shot(tWt49, (lt, d) => { flat(lt, cam(d, [960, 540, 1.0], [960, 560, 1.1]), { hand: 2 }, () => P.reactorCut(S.t, lt, d, { fuel: .8, title: false })); outlined('ALL THE HEAT', 960, 70, 84, { fill: UI.key, alpha: clamp((lt - .5) * 3) }); outlined('YOU WILL EVER HAVE', 960, 150, 84, { fill: '#fff', alpha: clamp((lt - 1.2) * 3) }); }, { tr: 'flash' }, '49 all the heat you will ever have'); fx(tWt49, 'heartbeat', -8);

  // ======================================================================== 50 день 120: восемь месяцев
  const tC50 = PE(49) + .12;
  shot(tC50, (lt, d) => card(S.t, lt, d, 'THE TRUTH', 'DAY 120', 'ISLA RUNS THE NUMBERS'), { tr: 'dip' }, '50 CARD DAY 120'); noSubAt(tC50, P0(50) - .02); fx(tC50, 'hit', -4); fx(tC50 + .2, 'tick', -8);
  resAt(P0(50), { day: 120, temp: -48, fuel: 8 });
  const tTr = AF('three', 50, 0, -.15), tEg = AF('eight', 50, 0, -.15), tTn = AF('then', 50, 0, -.15), tSo = AF('so', 50, 0, -.15);
  fx(P0(50) - .1, 'amb:dark'); fx(P0(50) - .1, 'mus', .4);
  shot(P0(50) - .1, (lt, d) => flat(lt, cam(d, [960, 640, 1.4], [960, 620, 1.7]), { hand: 2 }, () => L.controlRoom(S.t, { fuel: .4, calc: '= ???', act: (st, g) => L.actor(st, g, 'isla', 960, 770, { mood: 'worried', blink: Math.sin(S.t) > .9 ? 1 : 0, lean: .04 }) })), { tr: 'flash' }, '50 isla night shift numbers'); fx(P0(50), 'static', -20); ticks(P0(50) + .5, 6, .5, 'click', -14);
  shot(tTr, (lt, d) => { const c = S.c; L.vgrad(0, H, '#0a1018', '#141c28'); glow(960, 500, 1000, '#7dff9a', .12); for (let i = 0; i < 3; i++) { const k = spring(lt, .15 + i * .7, 3, .5); c.save(); c.translate(960, 230 + i * 220); c.scale(.6 + .4 * k, .6 + .4 * k); c.globalAlpha = clamp(k * 2); c.fillStyle = '#0a1a10'; c.strokeStyle = '#7dff9a'; c.lineWidth = 4; rr(-640, -85, 1280, 170, 20); c.fill(); c.stroke(); outlined(`RUN ${i + 1}:   8.0 MONTHS`, 0, 0, 110, { fill: '#7dff9a', stroke: 'transparent', shadow: false }); c.restore(); } outlined('SAME RESULT. EVERY TIME.', 960, 880, 66, { fill: UI.key, alpha: clamp((lt - 2) * 3) }); }, { tr: 'whip', dir: 1 }, '50 three times'); ticks(tTr + .15, 1, 1, 'ping', -8); fx(tTr + .85, 'ping', -8); fx(tTr + 1.55, 'ping', -8);
  shot(tEg, (lt, d) => P.monthsLeft(S.t, lt, d, {}), { tr: 'flash' }, '50 eight months'); ticks(tEg + .5, 10, .18, 'tick', -8); fx(tEg + .2, 'hit', -2); fx(tEg + .2, 'riser', -10, 1.4);
  shot(tTn, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 560, 1.1]), { hand: 2 }, () => P.reactorCut(S.t, lt, d, { fuel: lerp(.5, .15, clamp(lt / (d * .7))), cold: clamp((lt - .6) / 2) })), { tr: 'flash' }, '50 reactor goes cold'); fx(tTn, 'powerdown', -6);
  shot(tSo, (lt, d) => flat(lt, cam(d, [960, 780, 1.2], [960, 800, 1.45]), { hand: 2 }, () => { L.corridor(S.t, { warm: .15, act: (st, g) => {
      [[400, 800, '#6a8fb0'], [900, 830, '#8aa6a0'], [1400, 800, '#9a8ab0']].forEach(([x, y, col]) => L.sleeper(st, g, x, y, col, { z: false }));
      [[620, 760], [1150, 780], [1650, 760]].forEach(([x, y], i) => L.actor(st, g, i === 1 ? 'kidB' : FR(i + 100, 7), x, y, { cold: true, wrap: ['#5a7aa0', '#8a5aa0', '#a07a5a'][i], mood: 'tired', lean: .04 })); L.actor(st, g, 'isla', 300, 900, { cold: true, mood: 'worried' }); L.actor(st, g, 'hero', 1500, 940, { cold: true, lamp: true, mood: 'worried', face: -1 }); } }); S.c.fillStyle = 'rgba(100,150,230,.25)'; S.c.fillRect(0, 0, W, H); dark(.15); }), { tr: 'whip', dir: -1 }, '50 and so do we'); fx(tSo, 'wind', -14); fx(tSo + .4, 'cough', -14);

  // ======================================================================== 51 Холт знает
  const tTd = AF('told', 51, 0, -.2);
  shot(P0(51) - .05, (lt, d) => flat(lt, cam(d, [760, 640, 2.2], [760, 610, 2.6]), { hand: 2 }, () => office({ hOpt: { armL: [.5, 1.2], armR: [-.5, -1.2] }, shade: .5 })), { tr: 'flash' }, '51 holt knows'); fx(P0(51), 'riser', -12, 1.5); fx(P0(51) + .1, 'hit', -6);
  shot(tTd, (lt, d) => { const c = S.c; L.vgrad(0, H, '#2a1d12', '#140e08'); L.pool(960, 560, 1000, 400, '#ffd890', .22); c.save(); c.translate(960, 540); c.rotate(-.04); c.fillStyle = '#f0ead8'; c.strokeStyle = '#0b0d12'; c.lineWidth = 8; c.fillRect(-380, -330, 760, 640); c.strokeRect(-380, -330, 760, 640); c.strokeStyle = '#ff6a2a'; c.lineWidth = 8; c.beginPath(); c.moveTo(-320, 180); for (let i = 1; i <= 8; i++) c.lineTo(-320 + i * 80, 180 - i * 22 + (i % 2) * 30); c.stroke(); outlined('FUEL SCHEDULE', 0, -240, 70, { fill: '#20242c', stroke: 'transparent', shadow: false }); const k = spring(lt, .3, 3, .45); c.save(); c.rotate(-.2); c.scale(k, k); c.globalAlpha = clamp(k * 2); outlined('SECRET', 40, 20, 170, { fill: '#c8312b', stroke: '#c8312b', sw: .03, shadow: false }); c.restore(); c.restore(); outlined('NOT TOLD TO ANYONE', 960, 880, 66, { fill: UI.hot, alpha: clamp((lt - .6) * 3) }); }, { tr: 'flash' }, '51 hasn\'t told anyone'); fx(tTd + .3, 'stamp', -2);

  // ======================================================================== 52 STORE 4 с отвёрткой, рука на плече
  const tLk = AF('lock', 52, 0, -.1), tHn = AF('hand', 52, 0, -.2), tHl = AF('holt', 52, 0, -.15);
  fx(P0(52) - .1, 'amb:dark'); fx(P0(52) - .1, 'mus', .3);
  shot(P0(52) - .1, (lt, d) => flat(lt, cam(d, [960, 640, 1.0], [960, 620, 1.3]), { hand: 2 }, () => L.storeDoorScene(S.t, { flick: true, act: (st, g) => L.actor(st, g, 'hero', 960, 930, { view: 'back', lamp: true, armL: [-.5, -1.2], armR: [.5, 1.4], propR: P.screwdriverP, torch: { ang: -1.57, len: 500, half: .3, a: .5 } }) })), { tr: 'dip' }, '52 outside STORE 4 screwdriver'); fx(P0(52), 'rumble', -10, 3); fx(P0(52) + 1.2, 'step', -14);
  shot(tLk, (lt, d) => P.lockCU(S.t, lt, d), { tr: 'flash' }, '52 old lock'); ticks(tLk + .6, 5, .45, 'click', -8); fx(tLk, 'pen', -12);
  shot(tHn, (lt, d) => { flat(lt, cam(d, [960, 640, 1.0], [960, 640, 1.05]), { hand: 1.5, shakes: [.6] }, () => { L.vgrad(0, H, '#0d1117', '#181d26'); glow(960, 500, 900, '#ffe9a0', .1); P.handOnShoulder(S.t, lt, d, { at: .6, t0: tHn }); }); }, { tr: 'whip', dir: -1 }, '52 hand lands on shoulder'); fx(tHn + .6, 'hit', -2); fx(tHn + .6, 'thud', -4); fx(tHn + .62, 'cloth', -8);
  shot(tHl, (lt, d) => flat(lt, cam(d, [960, 620, 1.4], [960, 600, 1.0]), { hand: 2 }, () => L.storeDoorScene(S.t, { dark: .75, act: (st, g) => { L.actor(st, g, 'hero', 700, 930, { view: 'back', lamp: true, mood: 'scared', torch: { ang: -.3, len: 520, half: .25, a: .5 } }); L.actor(st, g, 'holt', 1020, 880, { after: (x, y, R) => P.holtKey(S.t, x, y, R), face: -1 }); } })), { tr: 'flash' }, '52 holt standing behind you'); fx(tHl, 'heartbeat', -4); fx(tHl, 'hit', -6);

  // ======================================================================== 53 «иди спать, электрик»
  const tGo = AF('go', 53, 0, -.15);
  shot(P0(53) - .05, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 590, 1.2]), { hand: 2 }, () => { L.vgrad(0, H, '#0d1117', '#181d26'); P.faceCU(S.t, 'holt', 960, 400, 210, { mood: 'tired', look: [lt * 2, 0] }); L.shadowOn(960, 300, 600, .4); L.glint(S.t, 1180, 880, 2); }), { tr: 'flash' }, '53 nothing in there concerns you'); fx(P0(53), 'riser', -12, 1.2);
  shot(tGo, (lt, d) => flat(lt, cam(d, [960, 640, 1.0], [960, 620, 1.3]), { hand: 2 }, () => L.storeDoorScene(S.t, { dark: .7, act: (st, g) => { walker(st, g, 'hero', 900, 960, 100, Math.min(lt, d), { lamp: true, k: .6, mood: 'tired', propR: P.screwdriverP }); L.actor(st, g, 'holt', 600, 880, { after: (x, y, R) => P.holtKey(S.t, x, y, R) }); } })), { tr: 'whip', dir: 1 }, '53 go to bed electrician'); ticks(tGo + .2, 5, .5, 'step', -12);

  // ======================================================================== 54 Холт отключает свет, работа для тебя
  const tCt = AF('cuts', 54, 0, -.2), tJb = AF('gives', 54, 0, -.15), tBc = AF('because', 54, 0, -.15), tSb = AF("somebody's", 54, 0, -.15);
  resAt(P0(54), { fuel: 8 });
  fx(P0(54) - .1, 'amb:hall'); fx(P0(54) - .1, 'mus', .35);
  shot(P0(54) - .1, (lt, d) => flat(lt, cam(d, [500, 780, 1.6], [900, 760, 1.7]), { hand: 2 }, () => L.switchboard(S.t, { power: .3, act: (st, g) => { walker(st, g, 'holt', 150, 900, 220 / 1, Math.min(lt, 2.2), { k: .6, after: (x, y, R) => P.holtKey(S.t, x, y, R) }); } })), { tr: 'dip' }, '54 holt to the switchboard');
  shot(tCt, (lt, d) => { const st_ = {}; ['CORRIDORS', 'OFFICES', 'LAB', 'CANTEEN'].forEach((n, i) => { st_[n] = 1 - eIO(clamp((lt - .5 - i * .45) / .3)); }); const nlit = Object.values(st_).reduce((a, b) => a + (1 - b), 0) / 4;
    flat(lt, cam(d, [960, 760, 1.5], [1000, 740, 1.7]), { hand: 2, shakes: [.5, .95, 1.4, 1.85] }, () => L.switchboard(S.t, { state: st_, lights: 1 - .7 * nlit, flicker: 1, power: .3, shake: lt < 2 ? ['CORRIDORS', 'OFFICES', 'LAB', 'CANTEEN'][Math.min(3, Math.floor((lt - .5) / .45))] : null, act: (st, g) => L.actor(st, g, 'holt', 1000, 900, { armR: [2.7, .2], mood: 'neutral', after: (x, y, R) => P.holtKey(S.t, x, y, R) }) })); }, { tr: 'flash' }, '54 holt cuts the power'); [.5, .95, 1.4, 1.85].forEach(a => { fx(tCt + a, 'clunk', -4); fx(tCt + a, 'zap', -10); }); fx(tCt + .5, 'powerdown', -8);
  shot(tJb, (lt, d) => flat(lt, cam(d, [960, 800, 1.7], [960, 790, 1.9]), { hand: 2 }, () => L.switchboard(S.t, { state: { CORRIDORS: 0, OFFICES: 0, LAB: 0, CANTEEN: 0 }, lights: .3, flicker: 1, act: (st, g) => { L.actor(st, g, 'holt', 780, 900, { armR: [1.45, .2], mood: 'neutral', face: 1, after: (x, y, R) => P.holtKey(S.t, x, y, R) }); L.actor(st, g, 'hero', 1130, 910, { face: -1, armL: [-1.45, -.2], propL: handleP, lamp: true, mood: 'worried', view: 'front' }); } })), { tr: 'whip', dir: 1 }, '54 holt gives you a job');
  shot(tBc, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 560, 1.1]), { hand: 2 }, () => { L.switchboard(S.t, { state: { CORRIDORS: 0, OFFICES: 0, LAB: 0, CANTEEN: 0 }, lights: .25, flicker: 1 }); dark(.5); P.heroCU(S.t, 960, 480, 180, { mood: 'worried', lamp: true, propR: handleP }); outlined('YOU ARE THE ELECTRICIAN', 960, 910, 66, { fill: UI.key, alpha: clamp((lt - .5) * 3) }); }), { tr: 'flash' }, '54 because you are the electrician');
  shot(tSb, (lt, d) => { const c = S.c, tr = Math.sin(lt * 40) * 3 * clamp(lt - .5); L.vgrad(0, H, '#14181e', '#0a0c10'); glow(960, 500, 900, '#ff4a30', .2 + .05 * Math.sin(lt * 6)); c.save(); c.translate(960, 1040); c.scale(2.6, 2.6); L.breaker(S.t, 0, 0, 'GREENHOUSE', 1, { hot: true }); c.restore();
    const hx = lerp(1500, 1000, eOut(clamp(lt / .8))) + tr, hy = 520 + Math.sin(lt * 4) * 10; c.save(); c.translate(hx, hy); c.rotate(2.6); c.fillStyle = '#f4f8f9'; c.strokeStyle = '#0b0d12'; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, 70, 54, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#2f6468'; c.fillRect(50, -40, 600, 80); c.strokeRect(50, -40, 600, 80); c.restore(); outlined('SOMEBODY\'S HAND ON THE SWITCH', 960, 160, 70, { fill: '#fff', alpha: clamp(lt * 3) }); }, { tr: 'flash' }, '54 somebody hand on the switch'); fx(tSb, 'heartbeat', -4);

  // ======================================================================== 55 хватит на одно
  const tGh = AF('greenhouse', 55, 0, -.15), tCh55 = AF('choose', 55, 0, -.15);
  shot(P0(55) - .05, (lt, d) => { flat(lt, cam(d, [1070, 500, 1.5], [1070, 480, 1.7]), { hand: 2 }, () => L.switchboard(S.t, { state: { CORRIDORS: 0, OFFICES: 0, LAB: 0, CANTEEN: 0, GATE: 0 }, hot: Math.floor(S.t * 2.2) % 2 ? 'GREENHOUSE' : 'HOSPITAL', lights: .35, power: .12 })); outlined('POWER FOR ONE', 960, 170, 110, { fill: UI.hot, alpha: clamp(lt * 4) }); }, { tr: 'flash' }, '55 enough power for one'); fx(P0(55), 'zap', -10); ticks(P0(55) + .3, 6, .45, 'tick', -10);
  shot(tGh, (lt, d) => P.choiceSplit(S.t, lt, d, {}), { tr: 'whip', dir: 1 }, '55 choice split greenhouse or hospital'); fx(tGh, 'hit', -4); fx(tGh + .1, 'whoosh', -8);
  shot(tCh55, (lt, d) => { const c = S.c; flat(lt, cam(d, [1070, 560, 1.7], [1070, 540, 1.9]), { hand: 2 }, () => { L.switchboard(S.t, { state: { CORRIDORS: 0, OFFICES: 0, LAB: 0, CANTEEN: 0, GATE: 0 }, hot: Math.floor(S.t * 1.5) % 2 ? 'GREENHOUSE' : 'HOSPITAL', lights: .3, act: (st, g) => L.actor(st, g, 'hero', 1070, 1010, { view: 'back', lamp: true, armR: [2.4, .2], propR: handleP }) }); });
    const k = clamp(lt / d); c.fillStyle = 'rgba(0,0,0,.55)'; rr(560, 60, 800, 110, 20); c.fill(); outlined('UNTIL MORNING', 760, 115, 70, { fill: UI.key }); c.fillStyle = '#2a3140'; rr(1000, 95, 330, 36, 18); c.fill(); c.fillStyle = UI.hot; rr(1000, 95, 330 * (1 - k * .85), 36, 18); c.fill(); }, { tr: 'flash' }, '55 you choose until morning'); fx(tCh55, 'heartbeat', -6); ticks(tCh55, 8, .5, 'tick', -12);

  // ======================================================================== 56 выбираешь теплицу
  const tTh56 = AF('three', 56, 0, -.15), tEl = AF('eleven', 56, 0, -.15), tFz = AF('freeze', 56, 0, -.25);
  shot(P0(56) - .05, (lt, d) => { flat(lt, cam(d, [960, 740, 1.3], [980, 720, 1.5]), { hand: 2 }, () => L.greenhouse(S.t, { lit: 1, grow: .5 + .5 * clamp(lt / d), act: (st, g) => { L.actor(st, g, 'isla', 700, 900, { mood: 'happy' }); L.actor(st, g, 'hero', 1200, 920, { lamp: true, mood: 'happy', face: -1 }); } })); pill(S.t, P0(56), P0(56) + 3, 960, 200, 'THE FOOD KEEPS GROWING', { bg: UI.good, size: 66 }); }, { tr: 'whip', dir: 1 }, '56 greenhouse food keeps growing'); fx(P0(56), 'sparkle', -8);
  shot(tTh56, (lt, d) => P.choiceSplit(S.t, lt, d, { hl: 'L', out: 'R', res: clamp((lt - .5) * 2) }), { tr: 'flash' }, '56 300 eat for another year'); fx(tTh56 + .5, 'pop', -8); ticks(tTh56 + .6, 6, .25, 'pop', -12);
  shot(tEl, (lt, d) => flat(lt, cam(d, [900, 800, 1.3], [820, 790, 1.5]), { hand: 2 }, () => L.hospital(S.t, { cold: clamp(lt / (d * .9)) * .85, act: (st, g) => { L.actor(st, g, 'nurse', 1250, 960, { cold: true, mood: 'worried', face: -1, armL: [-.5, .3], lean: .03 }); } })), { tr: 'whip', dir: -1 }, '56 eleven in the hospital wing'); fx(tEl, 'amb:dark'); fx(tEl + .5, 'beep', -12); fx(tEl + 1.5, 'beep', -14); fx(tEl + 2.4, 'wind', -16);
  shot(tFz, (lt, d) => P.elevenFreeze(S.t, lt, d), { tr: 'flash' }, '56 they freeze tonight'); fx(tFz, 'riser', -10, 1.2); fx(tFz + .2, 'hit', -6);

  // ======================================================================== 57 выбираешь больницу, вопрос
  const tBt = AF('but', 57, 0, -.15), tTn57 = AF('then', 57, 0, -.15), tSo57 = AF('so', 57, 0, -.15);
  shot(P0(57) - .05, (lt, d) => { flat(lt, cam(d, [900, 800, 1.3], [820, 790, 1.5]), { hand: 2 }, () => L.hospital(S.t, { cold: 0, act: (st, g) => { L.actor(st, g, 'nurse', 1250, 960, { mood: 'happy', face: -1 }); } })); pill(S.t, P0(57), P0(57) + 2.4, 960, 200, 'THEY LIVE', { bg: UI.good, size: 76 }); }, { tr: 'whip', dir: 1 }, '57 hospital they live'); fx(P0(57), 'sparkle', -8); fx(P0(57) + .3, 'beep', -12);
  shot(tBt, (lt, d) => flat(lt, cam(d, [900, 740, 1.3], [980, 720, 1.5]), { hand: 2 }, () => L.greenhouse(S.t, { lit: clamp(1 - lt / d * .9), grow: 1 - .5 * lt / d, dead: eIO(clamp(lt / d)), act: (st, g) => { L.actor(st, g, 'isla', 760, 920, { mood: 'worried', cold: true }); } })), { tr: 'flash' }, '57 greenhouse dies by end of week'); fx(tBt, 'powerdown', -6); fx(tBt + .5, 'glass', -10);
  shot(tTn57, (lt, d) => flat(lt, cam(d, [900, 780, 1.3], [1000, 780, 1.45]), { hand: 2 }, () => { L.corridor(S.t, { warm: .4, act: (st, g) => { for (let i = 0; i < 6; i++) L.actor(st, g, i === 2 ? 'kidA' : FR(i + 120, 8), 260 + i * 270, 800 + (i % 2) * 40, { mood: 'tired', cold: true, propR: P.bowlP, lean: .04, armR: [.9, .5] }); } }); dark(.15); outlined('EMPTY BOWLS', 960, 230, 120, { fill: UI.hot, alpha: clamp(lt * 3) }); }), { tr: 'whip', dir: -1 }, '57 everyone starves'); fx(tTn57, 'amb:dark'); fx(tTn57 + .4, 'cough', -14);
  shot(tSo57, (lt, d) => P.questionCard(S.t, lt, d, [{ t: 'GREENHOUSE', col: '#2a9a3a' }, { t: 'OR HOSPITAL?', col: UI.hot }], { sub: 'TELL ME IN THE COMMENTS' }), { tr: 'flash' }, '57 QUESTION CARD'); fx(tSo57, 'hit', -4); fx(tSo57 + 1.2, 'ping', -6);

  // ======================================================================== 58 третий вариант, крыша
  const tTd58 = AF('third', 58, 0, -.15), tFe = AF('fewer', 58, 0, -.15), tRf = AF('roof', 58, 0, -.2), tWy = AF('way', 58, 0, -.2);
  fx(P0(58) - .1, 'mus', .45);
  shot(P0(58) - .05, (lt, d) => flat(lt, cam(d, [960, 540, 1.0], [960, 560, 1.1]), { hand: 2 }, () => { L.switchboard(S.t, { state: { CORRIDORS: 0, OFFICES: 0, LAB: 0, CANTEEN: 0 }, lights: .25, flicker: 1 }); dark(.55); P.heroCU(S.t, 960, 470, 170, { mood: 'worried', lamp: true }); outlined('HOLD THAT THOUGHT', 960, 900, 90, { fill: UI.key, alpha: clamp(lt * 4) }); for (let i = 0; i < 3; i++) { const ph = (S.t * .5 + i / 3) % 1; outlined('?', 640 + i * 320, 330 - ph * 100, 120, { alpha: 1 - ph }); } }), { tr: 'flash' }, '58 hold that thought');
  shot(tTd58, (lt, d) => P.thirdOption(S.t, lt, d), { tr: 'whip', dir: 1 }, '58 third option'); fx(tTd58, 'riser', -8, 2); fx(tTd58 + .9, 'hit', -4);
  shot(tFe, (lt, d) => P.fewerDots(S.t, lt, d), { tr: 'flash' }, '58 fewer people fewer mouths'); ticks(tFe + .6, 10, .35, 'tick', -12); fx(tFe, 'rumble', -12, 3);
  shot(tRf, (lt, d) => flat(lt, cam(d, [900, 780, 1.4], [1000, 780, 1.5]), { hand: 2 }, () => { const rv = L.roofView(S.t, { ice: 0, glow: 0 }), st = stage(); walker(st, rv.g, 'hero', 300, 925, 150, lt, { lamp: true, k: .7, mood: 'determined' }); st.flush(); }), { tr: 'whip', dir: -1 }, '58 same night on the roof'); fx(tRf, 'amb:wind'); ticks(tRf + .2, 6, .45, 'crunch', -12);
  shot(tWy, (lt, d) => flat(lt, cam(d, [960, 700, 1.0], [960, 640, 1.3]), { hand: 2 }, () => { const rv = L.roofView(S.t, { ice: .2 * eOut(clamp(lt / d)), glow: .3 }), st = stage(); L.actor(st, rv.g, 'hero', 960, 930, { view: 'back', lamp: true }); st.flush(); }), { tr: 'flash' }, '58 you see the way out'); fx(tWy, 'sparkle', -12); fx(tWy + .3, 'riser', -12, 2);

  // ======================================================================== 59 подписка и замёрзшее море
  const tSea = AF('sea', 59, 0, -.15), tMn = AF('means', 59, 0, -.15);
  shot(P0(59) - .05, (lt, d) => P.subscribe(S.t, lt, d), { tr: 'whip', dir: 1 }, '59 SUBSCRIBE button'); fx(P0(59) + 1.5, 'click', -4); fx(P0(59) + 1.55, 'ping', -4); fx(P0(59) + 1.6, 'sparkle', -6);
  shot(tSea, (lt, d) => flat(lt, cam(d, [960, 700, 1.0], [960, 620, 1.3]), { hand: 2 }, () => { const rv = L.roofView(S.t, { ice: eOut(clamp(lt / (d * .9))) * .75, glow: .3 }), st = stage(); L.actor(st, rv.g, 'hero', 700, 930, { view: 'back', lamp: true }); st.flush(); outlined('FREEZING SOLID', 960, 330, 130, { fill: '#bfe0ff', alpha: clamp((lt - .5) * 3) }); }), { tr: 'flash' }, '59 the sea is freezing'); fx(tSea, 'crack', -6); fx(tSea + .8, 'crack', -8); fx(tSea + 1.8, 'crack', -6); fx(tSea, 'amb:wind');
  shot(tMn, (lt, d) => { flat(lt, cam(d, [960, 640, 1.2], [1100, 560, 1.7]), { hand: 2 }, () => { const rv = L.roofView(S.t, { ice: 1, glow: 1 }), st = stage(); L.actor(st, rv.g, 'hero', 700, 930, { view: 'back', lamp: true }); st.flush(); }); outlined('ICELAND', 1380, 300, 150, { fill: '#ffb060', alpha: clamp((lt - .5) * 3) }); outlined('900 KM ON FOOT', 1380, 440, 78, { fill: '#fff', alpha: clamp((lt - 1.1) * 3) }); }, { tr: 'whip', dir: -1 }, '59 you can walk to Iceland'); fx(tMn, 'sparkle', -8); fx(tMn + .3, 'riser', -10, 2.5);
}
