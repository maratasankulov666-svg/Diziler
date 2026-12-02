// Часть 4 ep04 (абз. 80–96): огонь на горизонте, Исландия и стена, Фрейя у ворот, сделка, тёплая кровать и ПОВОРОТ (STORE 4),
// «лучше бы остался в темноте», годы, день 3650, небо становится голубым, таймер 8:20, финальный вопрос.
import { W, H, flat, CAST, hero, armTo, S, TAU, clamp, lerp, eIO, eOut, eIn, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC,
  glow, puff, darkness, sparks, motes, beam, outlined, pill, UI, stage, ground, countUp, stars, UIX } from './kit.js';
import * as L from './loc4.js';
import * as P from './props4.js';
const { person2 } = L;
const T = (s, x, y, size, o) => outlined(s, x, y, size, o);

export function part4(X) {
  const { A, P0, PE, AT, fx, shot: sh0, resAt, noSubAt } = X;
  const dbg = typeof location !== 'undefined' && location.search.includes('dbg=1');
  const shot = (t0, fn, o, label) => { if (dbg) console.log('SHOT ' + t0.toFixed(3) + ' ' + (label || '')); sh0(t0, fn, o || {}); };
  const w = (word, p, n = 0) => A(word, p, n);
  const pl = (t, lt, a, b, x, y, text, o) => pill(t, t - lt + a, t - lt + b, x, y, text, o);   // плашка с временем внутри плана
  const ticks = (t0, n, step, kind = 'tick', g = -8) => { for (let i = 0; i < n; i++) fx(t0 + i * step, kind, g); };
  const stepsFx = (t0, n, step = .42) => { for (let i = 0; i < n; i++) fx(t0 + i * step, 'crunch', -14); };

  // ================= 80: на 48-й день младший показывает: оранжевое небо =================
  resAt(P0(80) - .05, { ice: 48, km: 110, temp: -58, day: null, fuel: null });
  fx(P0(80) - .05, 'amb:night'); fx(P0(80) - .05, 'mus', .3);
  shot(P0(80) - .05, (lt, d, t) => { const v = 75, dist = v * lt;
    flat(lt, [[0, 1000, 560, 1.12], [d, 1000 + v * d, 560, 1.12]], {}, () => L.iceField(t, { glow: 0, actors: (st, g) => P.party(st, g, t, { x: 1150 + dist, y: 900, dist, spread: .62 }) })); }, {}, '80 идут по льду');
  stepsFx(P0(80), 8, .5);
  shot(w('fortyeight', 80), (lt, d, t) => flat(lt, [[0, 960, 600, 1.0], [d, 1050, 560, 1.12]], { hits: [] }, () => P.pointKid(t, lt, d, w('youngest', 80) + .3 - w('fortyeight', 80))), { tr: 'whip', dir: 1 }, '80 младший показывает');
  fx(w('youngest', 80) + .6, 'pop', -8);
  shot(w('away', 80) - .3, (lt, d, t) => { const e = eOut(clamp(lt / 2.4)), dist = 30 * lt;
    flat(lt, [[0, 1000, 560, 1.0], [d, 1260, 540, 1.35]], { hits: [] }, () => L.iceField(t, { glow: e, gx: 1560, far: .8 * e, actors: (st, g) => P.party(st, g, t, { x: 640 + dist, y: 690, dist, spread: .7 }) })); }, {}, '80 далеко оранжевое небо');
  fx(w('away', 80) - .3, 'riser', -10, 2.4); fx(w('orange', 80), 'sparkle', -10);
  shot(w('first', 80) - .3, (lt, d, t) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 510, 1.1]], { hits: [.3] }, () => P.orangeFaces(t, lt)), { tr: 'flash' }, '80 лица в оранжевом');
  fx(w('first', 80) - .3, 'hit', -6); fx(w('first', 80) - .3, 'mus', .55);
  shot(w('looking', 80) - .2, (lt, d, t) => { const dist = 55 * lt;
    flat(lt, [[0, 900, 560, 1.1], [d, 1200, 530, 1.4]], {}, () => L.iceField(t, { glow: 1, gx: 1560, far: 1, actors: (st, g) => P.party(st, g, t, { x: 800 + dist, y: 780, dist, spread: .65 }) })); }, { tr: 'dip' }, '80 смотрим на свет');
  stepsFx(w('looking', 80), 5, .5);

  // ================= 81: четыре дня, Исландия, пар и теплицы =================
  resAt(P0(81), { ice: 52, km: 0 });
  shot(P0(81) - .1, (lt, d, t) => { const dist = 70 * lt;
    flat(lt, [[0, 900, 570, 1.15], [d, 900 + 70 * d, 570, 1.15]], {}, () => L.iceField(t, { glow: 1, gx: 1560, far: 1.3, actors: (st, g) => P.party(st, g, t, { x: 1000 + dist, y: 880, dist, spread: .62, tint: ['#ff7a22', .12], rim: { c: '#ff9a40', a: .5, dir: [1, -.2] } }) }));
    pl(t, lt, .5, d - .3, 1470, 180, '+4 DAYS', { bg: '#2f6fb5', size: 70 }); }, {}, '81 четыре дня');
  stepsFx(P0(81), 6, .5);
  const vista = (t, o) => L.coast(t, { hz: 480, wy: 650, wall: false, tents: 0, lights: 0, rows: [.04, .09, .15, .23, .33, .45, .6, .8], glow: 1, hx: 1560, hy: 120, ...o });
  shot(w('reach', 81) + .1, (lt, d, t) => {
    flat(lt, [[0, 960, 520, 1.0], [d, 960, 500, 1.12]], {}, () => vista(t, { actors: (st, g) => P.partyAway(st, g, t, { x: 700, y: lerp(1040, 960, eOut(clamp(lt / d))), dist: 40 * lt, spread: 1 }) }));
    pl(t, lt, Math.max(.2, w('iceland', 81) - (w('reach', 81) + .1)), d - .2, 1300, 760, 'ICELAND', { bg: '#d0201f', size: 110 }); }, { tr: 'flash' }, '81 Исландия');
  fx(w('iceland', 81) - .1, 'hit', -4); fx(w('iceland', 81) - .1, 'mus', .6);
  shot(w('columns', 81) - .15, (lt, d, t) => flat(lt, [[0, 700, 450, 1.5], [d, 1100, 380, 1.7]], { hits: [] }, () => vista(t, {})), { tr: 'whip', dir: -1 }, '81 столбы пара');
  fx(w('columns', 81), 'wind', -12);
  shot(w('greenhouses', 81) - .3, (lt, d, t) => flat(lt, [[0, 320, 540, 1.9], [d, 1500, 540, 1.9]], {}, () => vista(t, {})), { tr: 'whip', dir: 1 }, '81 теплицы');
  fx(w('glowing', 81), 'sparkle', -12);
  shot(w('wall', 81) - .3, (lt, d, t) => flat(lt, [[0, 1500, 560, 1.3], [d, 900, 560, 1.0]], { hits: [.5] }, () => L.coast(t, { hz: 520, wy: 640, tents: 60, glow: 1 })), { tr: 'flash' }, '81 стена');
  fx(w('wall', 81) - .3, 'hit', -2); fx(w('wall', 81) - .3, 'clank', -8);

  // ================= 82: стена из контейнеров, прожекторы, палатки =================
  fx(P0(82), 'amb:crowd'); fx(P0(82), 'mus', .4);
  shot(P0(82) - .2, (lt, d, t) => flat(lt, [[0, 600, 560, 1.15], [d, 1350, 560, 1.15]], {}, () => L.coast(t, { hz: 520, wy: 640, tents: 60, glow: 1 })), {}, '82 стена вдоль берега');
  shot(w('coast', 82) - .2, (lt, d, t) => flat(lt, [[0, 1267, 560, 1.7], [d, 1267, 590, 1.55]], { hits: [] }, () => L.coast(t, { hz: 520, wy: 640, tents: 40, nearY: 780, glow: 1, beamA: .8, actors: (st, g) => P.partyAway(st, g, t, { x: 1150, y: 850, moving: false, spread: .75 }) })), { tr: 'whip', dir: -1 }, '82 прожекторы');
  fx(w('searchlights', 82) - .25, 'zap', -14); fx(w('searchlights', 82), 'buzz', -16);
  shot(w('thousands', 82) - .4, (lt, d, t) => flat(lt, [[0, 700, 780, 1.25], [d, 1300, 790, 1.35]], {}, () => L.coast(t, { hz: 520, wy: 640, tents: 150, nearY: 960, glow: 1, actors: (st, g) => { P.backs(t, g, st, 30, [680, 900], [-300, 2200], 36, 4, {}); } })), { tr: 'whip', dir: 1 }, '82 тысячи палаток');
  fx(w('thousands', 82) - .3, 'amb:crowd');
  shot(w('allowed', 82) - .6, (lt, d, t) => flat(lt, [[0, 960, 790, 1.5], [d, 960, 810, 1.8]], { hits: [] }, () => L.coast(t, { hz: 520, wy: 640, tents: 70, nearY: 1000, glow: 1, actors: (st, g) => { P.backs(t, g, st, 46, [720, 1040], [-100, 2000], 36, 7, {}); } })), { tr: 'dip' }, '82 не пускают');
  fx(w('allowed', 82) - .6, 'groan', -10);

  // ================= 83: ворота, Фрейя, «Forty thousand came» =================
  const gateSc = (t, lt, o = {}) => { const e = o.open ?? 0; return L.coast(t, { hz: 430, wy: 760, gate: { x: 960, w: 12, open: e }, tents: o.tents ?? 24, glow: 1, nearY: 1060, actors: (st, g) => {
      const mw = 123 * g.s(760), fxp = o.fx ?? 960, fy = 790, sF = g.s(fy), R = 36 * sF;
      st.add(g.z(fy), () => { person2(t, fxp, fy, R, CAST.freyja, { mood: o.mood || 'neutral', look: [0, 0], armR: o.armR, i: 2 }); P.headset(fxp, fy, R); }, { kind: 'person', x: fxp, y: fy, s: sF });
      for (const dx of [-1, 1]) { const gx = 960 + dx * 7.8 * mw, gy = 775, sG = g.s(gy), Rg = 36 * sG; st.add(g.z(gy), () => person2(t, gx, gy, Rg, CAST.guard, { facing: -dx, mood: 'neutral', i: 5 + dx }), { kind: 'person', x: gx, y: gy, s: sG }); }
      if (o.actors) o.actors(st, g); } }); };
  fx(P0(83), 'amb:crowd');
  shot(P0(83) - .2, (lt, d, t) => { flat(lt, [[0, 960, 650, 1.1], [d, 960, 690, 1.45]], {}, () => { gateSc(t, lt, { actors: (st, g) => P.partyAway(st, g, t, { x: 960, y: lerp(1060, 950, eOut(clamp(lt / d))), dist: 40 * lt, spread: .7 }) }); }); }, { tr: 'dip' }, '83 ворота');
  stepsFx(P0(83), 4, .5);
  const headCam = (ks) => (lt, d, fn) => flat(lt, ks(d), { hits: [] }, fn);
  const gateBg = t => () => gateSc(t, 0, { tents: 0 });
  shot(w('woman', 83) - .3, (lt, d, t) => P.faceCU(t, lt, d, () => L.coast(t, { hz: 430, wy: 700, gate: { x: 960, w: 12, open: 0 }, tents: 0, glow: 1 }), CAST.freyja, { mood: 'neutral', R: 170, y: 520, glowC: '#ffe0a0', glowA: .25, after: (x, y, R) => P.headset(x, y, R) },
    headCam(d => [[0, 960, 640, 1.0], [d, 960, 650, 1.08]])), {}, '83 Фрейя с гарнитурой');
  fx(w('radio', 83), 'radio', -10);
  shot(w('know', 83) - .2, (lt, d, t) => P.faceCU(t, lt, d, () => L.coast(t, { hz: 430, wy: 700, gate: { x: 960, w: 12, open: 0 }, tents: 0, glow: 1 }), 'hero', { mood: lt < 1.4 ? 'neutral' : 'scared', R: 170, y: 540, look: [0, 0], lamp: true, tint: ['#ff7a22', .1] }, headCam(d => [[0, 960, 650, 1.0], [d, 960, 640, 1.1]])), { tr: 'whip', dir: -1 }, '83 герой узнаёт голос');
  fx(w('know', 83) + 1.2, 'heartbeat', -8);
  shot(w("she's", 83) - .2, (lt, d, t) => { const tc = Math.max(0, w('come', 83, 0) - (w("she's", 83) - .2)), td = Math.max(.9, w("don't", 83) - (w("she's", 83) - .2));
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.08]], { hits: [tc, td] }, () => { P.radioDial(t, lt, { at: lt < td ? .32 : .62, jit: 4 }); if (lt >= td) P.voiceBubble(t, lt - td, 960, 760, "DON'T COME.", UI.hot); else if (lt >= tc) P.voiceBubble(t, lt - tc, 960, 760, 'COME.', UI.good); }); }, { tr: 'flash' }, '83 радио: come / dont');
  fx(w("she's", 83) - .2, 'static', -10); fx(w('come', 83, 0), 'ping', -8); fx(w("don't", 83), 'hit', -4);
  shot(w('said', 83, 2) - .3, (lt, d, t) => { P.faceCU(t, lt, d, () => L.coast(t, { hz: 430, wy: 700, gate: { x: 960, w: 12, open: 0 }, tents: 0, glow: 1 }), CAST.freyja, { mood: 'tired', R: 170, y: 520, look: [0, 3], glowC: '#ffe0a0', glowA: .2, after: (x, y, R) => P.headset(x, y, R) }, headCam(d => [[0, 960, 640, 1.0], [d, 940, 640, 1.1]])); }, { tr: 'whip', dir: 1 }, '83 Фрейя говорит');
  shot(w('hundred', 83) - .4, (lt, d, t) => { const tf = Math.max(1, w('forty', 83) - (w('hundred', 83) - .4)); flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.06]], { hits: [tf] }, () => P.counterInfo(t, lt, d, tf)); }, { tr: 'flash' }, '83 счётчик 100 -> 40 000');
  fx(w('forty', 83), 'riser', -8, 1.2); fx(w('forty', 83) + 1.4, 'hit', -2); fx(w('forty', 83) + 1.4, 'groan', -8);
  shot(w('every', 83) - .2, (lt, d, t) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.05]], {}, () => P.heatInfo(t, lt, d)), { tr: 'whip', dir: -1 }, '83 каждый человек отнимает тепло');
  for (let i = 0; i < 9; i++) fx(w('every', 83) + .2 + i * .4, 'tick', -10);

  // ================= 84: «What can you do?» =================
  const kidsSc = (t, lt) => { L.iceField(t, { glow: .8, gx: 960, far: 1, hole: false, snow: 0 }); L.dim(.35);
    person2(t, 960, 1150, 160, CAST.mother, { mood: 'worried', look: [0, 8], armL: [.1, 0], armR: [-.1, 0], i: 2 });
    person2(t, 560, 1090, 96 * 1.2, CAST.kidA, { mood: 'tired', look: [40, 0], armL: [-.15, 0], armR: [.15, 0], i: 3 }); person2(t, 1360, 1090, 80 * 1.2, CAST.kidB, { mood: 'tired', look: [-30, 0], armL: [-.15, 0], armR: [.15, 0], i: 4 });
    L.breath(t, 560, 1090 - 4.7 * 115, 1.8, 1, 3); L.breath(t, 1360, 1090 - 4.7 * 96, 1.6, -1, 5); glow(960, 300, 900, '#ffcf88', .2); };
  shot(P0(84) - .2, (lt, d, t) => flat(lt, [[0, 960, 600, 1.0], [d, 960, 560, 1.12]], { hits: [] }, () => kidsSc(t, lt)), { tr: 'dip' }, '84 дети');
  shot(w('then', 84) - .2, (lt, d, t) => P.faceCU(t, lt, d, () => L.coast(t, { hz: 430, wy: 700, gate: { x: 960, w: 12, open: 0 }, tents: 0, glow: 1 }), 'hero', { mood: 'worried', R: 170, y: 540, look: [-14, 0], lamp: true }, headCam(d => [[0, 960, 650, 1.0], [d, 960, 640, 1.1]])), {}, '84 на тебя');
  shot(w('asks', 84) - .2, (lt, d, t) => P.faceCU(t, lt, d, () => L.coast(t, { hz: 430, wy: 700, gate: { x: 960, w: 12, open: 0 }, tents: 0, glow: 1 }), CAST.freyja, { mood: 'neutral', R: 175, y: 530, look: [0, 4], glowC: '#ffe0a0', glowA: .25, after: (x, y, R) => P.headset(x, y, R) }, headCam(d => [[0, 960, 640, 1.0], [d, 960, 620, 1.14]])), { tr: 'whip', dir: 1 }, '84 она спрашивает');
  shot(w('what', 84) - .1, (lt, d, t) => { P.faceCU(t, lt, d, () => L.coast(t, { hz: 430, wy: 700, gate: { x: 960, w: 12, open: 0 }, tents: 0, glow: 1 }), 'hero', { mood: 'worried', R: 175, y: 560, look: [-6, 0], lamp: true, tint: ['#ff7a22', .1] }, headCam(d => [[0, 960, 660, 1.04], [d, 960, 630, 1.16]]));
    T('WHAT CAN YOU DO?', 960, 190, 130, { fill: UI.key, scale: .7 + .3 * spring(lt, .1, 3, .4), rot: -.02 }); }, { tr: 'flash' }, '84 What can you do?');
  fx(w('what', 84), 'hit', -4); fx(w('what', 84), 'mus', 0);

  // ================= 85: работа спасает: геотермальные станции, сделка, ворота открываются =================
  fx(P0(85) - .2, 'mus', .4);
  shot(P0(85) - .2, (lt, d, t) => P.faceCU(t, lt, d, () => L.coast(t, { hz: 430, wy: 700, gate: { x: 960, w: 12, open: 0 }, tents: 0, glow: 1 }), 'hero', { mood: 'tired', R: 170, y: 540, lamp: true, look: [0, 0] }, headCam(d => [[0, 960, 650, 1.0], [d, 960, 640, 1.1]])), { tr: 'dip' }, '85 впервые в жизни');
  shot(w('job', 85) - .3, (lt, d, t) => { P.faceCU(t, lt, d, () => L.coast(t, { hz: 430, wy: 700, gate: { x: 960, w: 12, open: 0 }, tents: 0, glow: 1 }), 'hero', { mood: 'determined', R: 125, y: 480, lamp: true, look: [0, 0],
      after: (X, Y, R) => { const c = S.c, a = armTo(R, 'front', 1, [R * 1.6, -R * 3.6], 1), hd = [X + R * .78 + Math.sin(a[0]) * R + Math.sin(a[0] + a[1]) * R * .95, Y - R * 3.7 + Math.cos(a[0]) * R + Math.cos(a[0] + a[1]) * R * .95];
        c.fillStyle = '#e8c020'; c.strokeStyle = '#16181d'; c.lineWidth = 4; rr(hd[0] - 30, hd[1] - 62, 70, 96, 10); c.fill(); c.stroke(); c.fillStyle = '#9fe8a0'; rr(hd[0] - 20, hd[1] - 52, 50, 28, 4); c.fill(); c.fillStyle = '#1a3a1a'; c.font = '22px Anton'; c.fillText('230', hd[0] - 14, hd[1] - 30); c.fillStyle = '#c8302a'; ell(hd[0] + 5, hd[1] - 4, 11, 11); c.fill(); } },
    headCam(d => [[0, 960, 600, 1.0], [d, 980, 600, 1.12]]));
    pl(t, lt, .3, d - .1, 1450, 220, 'ELECTRICIAN', { bg: '#2f6fb5', size: 80 }); }, { tr: 'whip', dir: 1 }, '85 твоя работа');
  fx(w('job', 85), 'ping', -6);
  { const t0 = w('geothermal', 85) - .2, tm = [Math.max(.6, w('pumps', 85) - t0), Math.max(1.4, w('cables', 85) - t0), Math.max(2.2, w('transformers', 85) - t0)];
    shot(t0, (lt, d, t) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.06]], { hits: tm }, () => P.geoInfo(t, lt, d, tm)), { tr: 'flash' }, '85 геотермальная инфографика');
    fx(tm[0] + t0, 'zap', -8); fx(tm[1] + t0, 'zap', -8); fx(tm[2] + t0, 'zap', -8); fx(tm[0] + t0, 'powerdown', -14); ticks(tm[0] + t0, 1, 0, 'stamp', -6); fx(tm[1] + t0, 'stamp', -6); fx(tm[2] + t0, 'stamp', -6); }
  shot(w('enough', 85) - .3, (lt, d, t) => flat(lt, [[0, 1100, 640, 1.2], [d, 1450, 650, 1.35]], { hits: [] }, () => L.plant(t, { b0: 1, b1: .8, actors: (st, g, trf) => {
      for (let i = 0; i < 4; i++) { const x = 820 + i * 200 + Math.sin(t * 1.5 + i) * 60, y = 880 + (i % 2) * 40, s = g.s(y), R = 36 * s; st.add(g.z(y), () => person2(t, x, y, R, L.STUD1 && [CAST.guard, L.STUD1, CAST.nurse, L.STUD2][i], { walk: t * 1.4 + i * .3, k: 1.3, facing: i % 2 ? -1 : 1, mood: 'scared', armL: [2.5 + Math.sin(t * 6 + i) * .4, .2], i }), { kind: 'person', x, y, s}); }
      const x = 1180 + 120 * eOut(clamp(lt / 2)), y = 960, s = g.s(y); st.add(g.z(y), () => hero(x, y, 36 * s, { view: 'side', facing: 1, mood: 'determined', lamp: true, beam: null, light: .8 }), { kind: 'hero', x, y, s }); } })), { tr: 'whip', dir: 1 }, '85 не хватает рук');
  fx(w('enough', 85) - .3, 'amb:hall'); fx(w('enough', 85), 'zap', -8); fx(w('enough', 85) + 1.2, 'zap', -10);
  shot(w('deal', 85) - .3, (lt, d, t) => flat(lt, [[0, 960, 560, 1.0], [d, 960, 540, 1.08]], { hits: [.5] }, () => P.handshake(t, lt, d, () => { L.vgrad(-300, 1080, [[0, '#1a0f0a'], [1, '#a04a14']]); glow(960, 700, 1400, '#ff9a40', .5); })), { tr: 'dip' }, '85 сделка');
  fx(w('deal', 85) + .5, 'thud', -8); fx(w('deal', 85) + .6, 'mus', .5);
  shot(w('people', 85) - .3, (lt, d, t) => { const op = eIO(clamp(lt / 1.4));
    flat(lt, [[0, 960, 680, 1.2], [d, 960, 640, 1.5]], { hits: [.2] }, () => gateSc(t, lt, { open: op, fx: lerp(960, 760, eIO(clamp((lt - .2) / 1.2))), mood: 'neutral', tents: 28, actors: (st, g) => P.partyAway(st, g, t, { x: 960, y: lerp(1050, 800, eIO(clamp((lt - 1) / (d - 1.2)))), dist: 60 * lt, spread: .7 }) })); }, { tr: 'whip', dir: -1 }, '85 ворота открываются');
  fx(w('people', 85) - .2, 'clank', -6); fx(w('people', 85), 'chain', -8); fx(w('people', 85) + .5, 'rumble', -10); stepsFx(w('people', 85) + 1, 8, .45); fx(w('all', 85), 'mus', .7);

  // ================= 86: тёплая кровать, радио Ислы, 3 часа ночи =================
  resAt(P0(86) - .1, { ice: null, day: 212, km: null, temp: -61 });
  fx(P0(86) - .1, 'amb:calm'); fx(P0(86) - .1, 'mus', .25);
  shot(P0(86) - .1, (lt, d, t) => { flat(lt, [[0, 1100, 700, 1.25], [d, 1260, 720, 1.75]], {}, () => L.warmRoom(t, { lamp: .9, radio: 0 }));
    pl(t, lt, .8, d - .3, 1500, 250, 'FIRST WARM BED', { bg: '#c0302a', size: 66 }); pl(t, lt, 1.2, d - .3, 1500, 350, 'IN 52 DAYS', { bg: '#2f6fb5', size: 66 }); }, { tr: 'dip' }, '86 тёплая кровать');
  fx(P0(86), 'sparkle', -12);
  shot(w('heated', 86) - .3, (lt, d, t) => flat(lt, [[0, 600, 740, 1.6], [d, 440, 760, 2.2]], {}, () => L.warmRoom(t, { lamp: 1, radio: 0 })), {}, '86 отопление');
  { const t0 = w('radio', 86) - .3;
    shot(t0, (lt, d, t) => { const on = clamp((lt - .8) * 2); flat(lt, [[0, 1650, 740, 1.7], [d, 1700, 740, 2.5]], { hits: [.8] }, () => { L.warmRoom(t, { lamp: .8, radio: on, knob: lt * 5, pulse: on * .4 });
        const c = S.c, k = clamp(lt * 2); c.save(); c.strokeStyle = '#16181d'; c.lineCap = 'round'; c.lineWidth = 62; c.beginPath(); c.moveTo(1420, 760); c.lineTo(lerp(1460, 1728, eOut(k)), lerp(740, 726, eOut(k))); c.stroke(); c.strokeStyle = '#2f6468'; c.lineWidth = 50; c.stroke(); c.fillStyle = '#f4f8f9'; c.strokeStyle = '#16181d'; c.lineWidth = 5; ell(lerp(1460, 1736, eOut(k)), lerp(740, 724, eOut(k)), 34, 28); c.fill(); c.stroke(); c.restore(); }); }, { tr: 'whip', dir: 1 }, '86 включаешь радио');
    fx(t0 + .8, 'click', -6); fx(t0 + .9, 'static', -10); }
  shot(w('static', 86) - .3, (lt, d, t) => flat(lt, [[0, 1450, 720, 1.5], [d, 1500, 730, 1.9]], {}, () => { L.warmRoom(t, { lamp: .6, radio: 1, pulse: .6, seekOn: 1 }); const c = S.c; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,220,160,${.18 * rnd(i + Math.floor(t * 20), 3)})`; c.fillRect(1632 + rnd(i + Math.floor(t * 30), 4) * 80, 640 + rnd(i, 5) * 80, 6, 2); } c.restore(); }), {}, '86 слушаешь шипение');
  fx(w('static', 86) - .3, 'static', -12);
  shot(w('three', 86) - .3, (lt, d, t) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.1]], { hits: [.1] }, () => P.clock03(t, lt, d)), { tr: 'flash' }, '86 3:00');
  fx(w('three', 86) - .3, 'ping', -6); fx(w('three', 86), 'tick', -8); fx(w('three', 86) + .5, 'tick', -8); fx(w('three', 86) + 1, 'tick', -8);
  shot(w('speaks', 86) - .5, (lt, d, t) => flat(lt, [[0, 1700, 740, 1.6], [d, 1680, 730, 2.1]], { hits: [.5] }, () => L.warmRoom(t, { lamp: .4, radio: 1, pulse: 1.2, eyes: lt > .5 ? 1 : 0 })), { tr: 'dip' }, '86 радио заговорило');
  fx(w('speaks', 86), 'radio', -4); fx(w('speaks', 86), 'hit', -4); fx(w('speaks', 86), 'mus', 0); fx(w('speaks', 86), 'amb:dark');

  // ================= 87: голос Ислы, STORE 4 открывается =================
  shot(P0(87) - .2, (lt, d, t) => flat(lt, [[0, 960, 560, 1.0], [d, 960, 540, 1.1]], { hits: [] }, () => P.radioBig(t, lt, d, { tag: 'ISLA' })), { tr: 'flash' }, '87 голос Ислы');
  fx(P0(87), 'static', -14); fx(P0(87) + .2, 'radio', -4);
  { const t0 = w('opened', 87) - .4;
    shot(t0, (lt, d, t) => { const op = eIO(clamp((lt - .2) / 2.8));
      flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.25]], { hits: [], shakes: [.3, 1.0] }, () => L.door4(t, { open: op, actors: c => { [[560, 1000, 62, CAST.isla], [1370, 990, 58, L.STUD1], [1520, 1000, 55, CAST.nurse]].forEach(([x, y, R, O], i) => person2(t, x, y, R, L.silO(O), { back: 1, look: [0, 0], i: i + 2 })); } })); }, { tr: 'flash' }, '87 дверь STORE 4 открывается');
    fx(t0, 'hit', -4); fx(t0 + .2, 'clank', -6); fx(t0 + .4, 'chain', -6); fx(t0 + .6, 'door', -6); fx(t0 + 1.2, 'rumble', -8); fx(t0 + 1.8, 'mus', .5); fx(t0 + 2, 'sparkle', -8); }

  // ================= 88: STORE 4 не был пуст — свежее топливо на годы =================
  fx(P0(88) - .2, 'amb:store');
  shot(P0(88) - .2, (lt, d, t) => flat(lt, [[0, 960, 500, 1.0], [d, 960, 560, 1.35]], {}, () => L.store4(t, {})), { tr: 'whip', dir: 1 }, '88 склад STORE 4');
  fx(P0(88) - .1, 'sparkle', -8); fx(P0(88), 'buzz', -16);
  shot(w("holt's", 88) - .3, (lt, d, t) => { flat(lt, [[0, 520, 640, 2.4], [d, 600, 560, 2.6]], { hits: [] }, () => L.store4(t, {}));
    pl(t, lt, .5, d - .2, 1350, 300, 'FRESH FUEL', { bg: '#2fa05a', size: 90 }); }, { tr: 'whip', dir: -1 }, '88 свежее топливо');
  fx(w("holt's", 88) - .3, 'hit', -6); fx(w('fresh', 88), 'ping', -4);
  shot(w('full', 88) - .3, (lt, d, t) => flat(lt, [[0, 900, 540, 1.0], [d, 960, 540, 1.1]], { hits: [] }, () => P.deliveryInfo(t, lt, d)), { tr: 'dip' }, '88 доставка за неделю до');
  fx(w('full', 88) - .2, 'engine', -8); fx(w('full', 88) + 1.5, 'clank', -6); fx(w('full', 88) + 1.6, 'stamp', -4);
  shot(w('enough', 88) - .4, (lt, d, t) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 530, 1.07]], { hits: [2.1] }, () => P.fuelInfo(t, lt, d)), { tr: 'flash' }, '88 ENOUGH FOR YEARS');
  fx(w('enough', 88) - .4, 'riser', -8, 1.2); fx(w('enough', 88) + .7, 'hit', -2); fx(w('enough', 88) + 1.7, 'stamp', -2); fx(w('enough', 88) + 1.7, 'mus', .7);

  // ================= 89: ложь Холта: «боящиеся темноты делают что скажет человек со светом» =================
  fx(P0(89) - .2, 'mus', .15); fx(P0(89) - .2, 'amb:dark');
  shot(P0(89) - .2, (lt, d, t) => flat(lt, [[0, 800, 600, 1.1], [d, 900, 620, 1.35]], { hits: [] }, () => P.holtOffice(t, lt, d)), { tr: 'dip' }, '89 Холт прячет график');
  fx(P0(89) + .6, 'cloth', -10); fx(P0(89) + 1.6, 'clunk', -4); fx(P0(89) + 2.0, 'chain', -8);
  shot(w('believe', 89) - .4, (lt, d, t) => flat(lt, [[0, 960, 560, 1.0], [d, 960, 560, 1.1]], { hits: [1.2, 2.0] }, () => P.fuelBoard(t, lt, d)), { tr: 'whip', dir: 1 }, '89 все верят: 3 месяца');
  fx(w('believe', 89) - .3, 'buzz', -14); fx(w('believe', 89) + 1.2, 'beep', -6); fx(w('believe', 89) + 2.0, 'beep', -6); fx(w('believe', 89) + 2.0, 'groan', -10);
  shot(w('obey', 89) - .3, (lt, d, t) => flat(lt, [[0, 960, 700, 1.4], [d, 960, 640, 1.05]], { hits: [] }, () => P.darkCrowd(t, lt, d, 0)), { tr: 'dip' }, '89 слушаются');
  fx(w('obey', 89), 'hit', -6);
  shot(w('afraid', 89) - .2, (lt, d, t) => { const r = eIO(clamp((lt - .6) / 1.6)); flat(lt, [[0, 960, 640, 1.25], [d, 960, 560, 1.0]], { hits: [] }, () => P.darkCrowd(t, lt, d, r)); }, {}, '89 человек со светом');
  fx(w('light', 89) - .3, 'ignite', -10); fx(w('light', 89) - .3, 'mus', .45);

  // ================= 90: станция тёплая, теплица растёт, Исла цела — и ты шёл 900 км за тем, что уже было =================
  resAt(P0(90), { temp: -61 });
  fx(P0(90) - .1, 'amb:calm');
  shot(P0(90) - .1, (lt, d, t) => flat(lt, [[0, 1100, 640, 1.0], [d, 760, 620, 1.2]], {}, () => L.stationNight(t, {})), { tr: 'dip' }, '90 станция тёплая');
  shot(w('greenhouse', 90) - .3, (lt, d, t) => flat(lt, [[0, 960, 600, 1.0], [d, 960, 560, 1.25]], {}, () => L.greenhouseInt(t, { grow: clamp(lt / (d - .3)) })), { tr: 'whip', dir: -1 }, '90 теплица растёт');
  fx(w('greenhouse', 90), 'sparkle', -10);
  shot(w('isla', 90) - .3, (lt, d, t) => { const u = eOut(clamp(lt / 2)), x = lerp(1160, 960, u), y = lerp(560, 900, u);
    flat(lt, [[0, 960, 640, 1.1], [d, 960, 700, 1.3]], {}, () => L.greenhouseInt(t, { grow: 1, actors: (st, g) => { const s = g.s(y), R = 36 * s; st.add(g.z(y), () => person2(t, x, y, R, CAST.isla, { walk: u < 1 ? (1 - u) * 6 : undefined, mood: 'happy', armR: u >= 1 ? [2.6 + Math.sin(t * 6) * .3, .2] : undefined, i: 2 }), { kind: 'person', x, y, s }); } })); }, { tr: 'whip', dir: 1 }, '90 Исла жива');
  fx(w('isla', 90), 'ping', -8); fx(w('isla', 90), 'mus', .35);
  shot(w('nine', 90) - .4, (lt, d, t) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.06]], { hits: [.3] }, () => P.mapLine(t, lt, d)), { tr: 'flash' }, '90 карта 900 км');
  fx(w('nine', 90) - .3, 'riser', -8, 2.4); fx(w('nine', 90) + 2.6, 'stamp', -2); fx(w('nine', 90) + 2.6, 'hit', -4);

  // ================= 91: Том на дне, сестра по ту сторону, «ты пожалеешь» =================
  fx(P0(91) - .2, 'mus', .1); fx(P0(91) - .2, 'amb:dark');
  shot(P0(91) - .2, (lt, d, t) => flat(lt, [[0, 960, 560, 1.0], [d, 960, 600, 1.12]], { hits: [] }, () => P.hatWater(t, lt, d)), { tr: 'dip' }, '91 шляпа Тома на воде');
  fx(P0(91) + 1.5, 'drip', -8); fx(P0(91) + 2.3, 'pour', -16);
  shot(w('sister', 91) - .6, (lt, d, t) => flat(lt, [[0, 800, 600, 1.0], [d, 1250, 590, 1.35]], {}, () => P.farIsla(t, lt, d)), { tr: 'whip', dir: 1 }, '91 сестра по ту сторону');
  fx(w('sister', 91) - .6, 'wind', -14); fx(w('sister', 91), 'ping', -10);
  shot(w("that's", 91) - .3, (lt, d, t) => { const k = clamp((lt - 1.8) / 1.2);
    flat(lt, [[0, 960, 560, 1.0], [d, 960, 540, 1.15]], {}, () => L.windowRoom(t, { out: (st, g) => {} }));
    // герой спиной у окна; свет гаснет в конце
    flat(lt, [[0, 960, 560, 1.0], [d, 960, 540, 1.15]], {}, () => hero(960, 1130, 150, { view: 'back', mood: 'neutral', lamp: false, tint: ['#10141c', .3], light: .6, age: .2 }));
    if (k > 0) { S.c.fillStyle = `rgba(0,0,0,${.7 * k})`; S.c.fillRect(0, 0, W, H); } }, { tr: 'dip' }, '91 лучше бы остался в темноте');
  fx(w('dark', 91) - .5, 'powerdown', -10); fx(w('dark', 91), 'mus', 0);

  // ================= 92: годы идут =================
  resAt(P0(92) - .1, { day: 1200 });
  fx(P0(92) - .2, 'amb:calm'); fx(P0(92) - .2, 'mus', .4);
  shot(P0(92) - .2, (lt, d, t) => flat(lt, [[0, 960, 560, 1.0], [d, 960, 540, 1.04]], { hits: [.1, .4, .7, 1.0] }, () => P.ageStrip(t, lt, d)), { tr: 'dip' }, '92 годы: борода растёт');
  for (let i = 0; i < 4; i++) fx(P0(92) + i * .3, 'stamp', -8);
  resAt(w('fix', 92) - .5, { day: 2000 });
  shot(w('fix', 92) - .5, (lt, d, t) => flat(lt, [[0, 1380, 700, 1.7], [d, 1420, 690, 1.9]], { hits: [] }, () => L.plant(t, { b1: lt < d - 1.2 ? 1 : 0, panel: 1, actors: (st, g, trf) => { const tr = trf[1], hy = 832, s = g.s(hy), R = 36 * s, tx = tr.px, ty = tr.py, hx = tx - 52;
        st.add(g.z(hy), () => { const a = armTo(R, 'side', 1, [tx - hx, ty - hy], 1); hero(hx, hy, R, { view: 'side', facing: 1, mood: 'determined', lamp: true, beam: null, age: .5, armR: [a[0] + Math.sin(t * 9) * .05, a[1]] }); }, { kind: 'hero', x: hx, y: hy, s });
        if (lt > d - 1.2) sparks(t, d - 1.2, tx, ty, { n: 12, speed: 200, floor: tr.y, life: .8, seed: 2 }); } })), { tr: 'whip', dir: -1 }, '92 чинишь насосы и турбины');
  fx(w('fix', 92), 'clank', -8); ticks(w('fix', 92) + .5, 5, .5, 'clank', -10); fx(w('fix', 92) + 1.9, 'zap', -8);
  resAt(w('children', 92) - .4, { day: 3000 });
  shot(w('children', 92) - .4, (lt, d, t) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.05]], { hits: [] }, () => P.heightChart(t, lt, d)), { tr: 'flash' }, '92 дети растут');
  ticks(w('children', 92), 4, .8, 'pop', -8);
  { const t0 = w('talk', 92) - .3, t1 = w('every', 92, 1) - .2, tx = Math.max(.5, w('come', 92) - t1 - .1);
    resAt(t0, { day: 3400 });
    shot(t0, (lt, d, t) => flat(lt, [[0, 1000, 560, 1.0], [d, 1160, 540, 1.1]], {}, () => P.sundayRadio(t, lt, d, 99)), { tr: 'whip', dir: 1 }, '92 воскресное радио');
    fx(t0, 'radio', -8); fx(t0 + .2, 'static', -12);
    shot(t1, (lt, d, t) => P.faceCU(t, lt, d, () => { L.vgrad(-300, 1080, [[0, '#33261e'], [1, '#5a4636']]); glow(1500, 400, 900, '#ff9a40', .3); L.vgrad(900, 1080, [[0, '#2a1d16'], [1, '#150f0c']]); }, 'hero', { mood: 'relieved', R: 170, y: 540, lamp: false, age: .9, look: [0, 4], after: (x, y, R) => P.headset(x, y, R) }, headCam(d => [[0, 960, 640, 1.0], [d, 960, 625, 1.1]])), { tr: 'dip' }, '92 Исла говорит одно и то же');
    fx(t1 + tx, 'ping', -6); fx(t1 + tx, 'mus', .55); fx(t1, 'radio', -10); }
  shot(w('come', 92) - .2, (lt, d, t) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.06]], {}, () => { P.radioBig(t, lt, d, { tag: 'ISLA' }); P.voiceBubble(t, lt, 960, 250, "COME HOME WHEN IT'S LIGHT", UI.key, { size: 70 }); }), { tr: 'flash' }, '92 Come home when it is light');
  fx(w('come', 92) - .2, 'static', -12);

  // ================= 93: день 3650, крыша Рейкьявика, полдень =================
  resAt(P0(93) - .1, { day: 3650 }); fx(P0(93) - .1, 'amb:night'); fx(P0(93) - .1, 'mus', .2);
  const UIX_odo = (t, lt, d) => { T('DAY', 960, 330, 60, { fill: UI.key, sw: .1 }); UIX.odometer(960, 460, 180, countUp(t, t - lt + .3, t - lt + 2.2, 3000, 3650), { fill: '#fff', digits: 4 }); };
  const heroRoof = (t, o = {}) => (st, g) => { const x = o.x ?? 640, y = 990, s = g.s(y), R = 36 * s; st.add(g.z(y), () => hero(x, y, R, { view: o.view ?? 'back', facing: 1, mood: o.mood || 'neutral', lamp: o.lamp ?? true, beam: null, age: 1, light: .8, tint: o.tint, rim: o.rim }), { kind: 'hero', x, y, s }); };
  shot(P0(93) - .1, (lt, d, t) => { flat(lt, [[0, 800, 600, 1.0], [d, 760, 620, 1.12]], {}, () => L.roofs(t, { people: .3, actors: heroRoof(t) }));
    const c = S.c; c.fillStyle = 'rgba(3,5,10,.55)'; rr(560, 270, 800, 300, 30); c.fill(); UIX_odo(t, lt, d);
    pl(t, lt, w('ten', 93) - (P0(93) - .1), d - .1, 1500, 760, '10 YEARS', { bg: '#d0201f', size: 100 }); }, { tr: 'dip' }, '93 день 3650');
  fx(P0(93), 'hit', -6); fx(P0(93) + .1, 'riser', -10, 1.8);
  shot(w('standing', 93) - .3, (lt, d, t) => flat(lt, [[0, 800, 640, 1.0], [d, 700, 650, 1.25]], {}, () => L.roofs(t, { people: .3, actors: heroRoof(t, { x: 700 }) })), { tr: 'whip', dir: 1 }, '93 стоишь на крыше в Рейкьявике');
  fx(w('standing', 93), 'wind', -16);
  shot(w('noon', 93) - .3, (lt, d, t) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.06]], { hits: [] }, () => P.watch12(t, lt, d)), { tr: 'whip', dir: 1 }, '93 часы 12:00');
  for (let i = 0; i < 3; i++) fx(w('noon', 93) + .2 + i * .7, 'tick', -8); fx(w('noon', 93) + 2.2, 'beep', -8);
  shot(w('look', 93) - .3, (lt, d, t) => flat(lt, [[0, 800, 700, 1.1], [d, 900, 360, 1.15]], {}, () => L.roofs(t, { people: 0, actors: heroRoof(t, { x: 760 }) })), {}, '93 смотришь вверх');
  fx(w('look', 93), 'wind', -16);
  shot(w('everyone', 93) - .5, (lt, d, t) => flat(lt, [[0, 600, 650, 1.1], [d, 1500, 620, 1.1]], {}, () => L.roofs(t, { people: 1, up: 1, pointUp: 1, actors: (st, g) => { heroRoof(t, { x: 560 })(st, g); P.backs(t, g, st, 16, [940, 1060], [700, 2000], 36, 3, { armsUp: true }); } })), { tr: 'whip', dir: 1 }, '93 все смотрят вверх');
  fx(w('everyone', 93) - .5, 'amb:crowd');

  // ================= 94: тонкая линия огня, всё небо синеет разом =================
  resAt(P0(94) - .1, { temp: -61 });
  shot(P0(94) - .1, (lt, d, t) => P.faceCU(t, lt, d, () => { L.vgrad(-300, 1080, [[0, '#02030a'], [1, '#0a0c14']]); stars(t, -300, -300, W + 600, 1400, { n: 300, a: .9, seed: 21 }); }, 'hero', { mood: lt < 1 ? 'neutral' : 'scared', R: 170, y: 540, look: [0, -10 - 8 * clamp(lt)], lamp: true, age: 1 }, (a, b, fn) => flat(a, [[0, 960, 640, 1.0], [b, 960, 620, 1.1]], { hits: [] }, fn)), { tr: 'dip' }, '94 что-то происходит');
  fx(P0(94), 'amb:none'); fx(P0(94), 'mus', 0);
  shot(w('thin', 94) - .3, (lt, d, t) => flat(lt, [[0, 960, 480, 1.0], [d, 1000, 400, 1.45]], { hits: [] }, () => L.nightSky(t, { hz: 1500, glow: 0, hole: { x: 1000, y: 360, r: 250 }, fire: eIn(clamp(lt / (d - .4))) * .95 })), { tr: 'whip', dir: -1 }, '94 тонкая линия огня');
  fx(w('thin', 94) - .3, 'riser', -8, 3.2); fx(w('thin', 94) + 1, 'sparkle', -10);
  shot(w('whole', 94) - 1.6, (lt, d, t) => flat(lt, [[0, 900, 560, 1.15], [d, 1100, 560, 1.05]], { hits: [] }, () => L.roofs(t, { people: 1, up: 1, fire: .95, actors: heroRoof(t, { x: 620, tint: ['#ff7a22', .15] }) })), { tr: 'cut' }, '94 люди на крышах, свет растёт');
  { const t0 = w('whole', 94) - .15;
    resAt(t0, { temp: -30 });
    shot(t0, (lt, d, t) => { const day = lt < .3 ? 0 : 1;
      flat(lt, [[0, 900, 540, 1.08], [d, 1000, 540, 1.0]], { hits: [.3], shakes: [.3] }, () => L.roofs(t, { day, people: 1, up: 1, pointUp: day, fire: .95, actors: heroRoof(t, { x: 640, mood: 'happy', lamp: !day, rim: day ? { c: '#fff0c0', a: .7, dir: [1, -.5] } : undefined }) }));
      if (lt >= .3 && lt < 1) { S.c.fillStyle = `rgba(255,255,255,${.95 * (1 - (lt - .3) / .7)})`; S.c.fillRect(0, 0, W, H); } }, {}, '94 всё небо голубое');
    fx(t0 + .3, 'hit', 0); fx(t0 + .3, 'sparkle', -4); fx(t0 + .3, 'mus', .8); fx(t0 + .3, 'amb:calm'); fx(t0 + .35, 'crowd', -6); fx(t0 + .6, 'groan', -6); }
  resAt(w('switch', 94) - .3, { temp: -8 });
  shot(w('switch', 94) - .3, (lt, d, t) => flat(lt, [[0, 1300, 600, 1.2], [d, 1000, 600, 1.0]], { hits: [] }, () => L.roofs(t, { day: 1, people: 1, up: 1, pointUp: 1, actors: heroRoof(t, { x: 1200, mood: 'happy', lamp: false }) })), { tr: 'whip', dir: -1 }, '94 как будто включили');
  fx(w('switch', 94) - .3, 'click', -6); fx(w('switch', 94), 'crowd', -8);

  // ================= 95: 8:20 назад Солнце вернулось; тепло на лице =================
  resAt(P0(95) - .1, { temp: 14 });
  shot(P0(95) - .1, (lt, d, t) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.05]], { hits: [] }, () => P.sunTimer(t, lt, d)), { tr: 'flash' }, '95 таймер 8:20');
  fx(P0(95) - .1, 'hit', -4); fx(P0(95) - .1, 'amb:none'); ticks(P0(95), 6, .6, 'tick', -10); fx(P0(95) + 3.2, 'sparkle', -6);
  shot(w('warm', 95) - .6, (lt, d, t) => P.warmFace(t, lt, d, (a, b, fn) => flat(a, [[0, 960, 640, 1.0], [b, 960, 610, 1.08]], { hand: 2 }, fn)), { tr: 'dip' }, '95 тепло на лице');
  fx(w('warm', 95) - .6, 'mus', .7); fx(w('warm', 95) - .6, 'amb:calm'); fx(w('warm', 95), 'sparkle', -8);

  // ================= 96: финальный вопрос (карточка) =================
  resAt(P0(96) - .2, null); noSubAt(P0(96) - .2, PE(96) + 1);
  shot(P0(96) - .2, (lt, d, t) => P.finalCard(t, lt, d), { tr: 'dip' }, '96 карточка: WAS LEAVING A MISTAKE?');
  fx(P0(96) - .2, 'hit', -6); fx(P0(96) + .3, 'stamp', -6); fx(w('comments', 96) - .2, 'ping', -6);
}
