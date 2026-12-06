// Часть 1 ep06: крючок (0–3), ночной автобус (4–13), новый мир (14–19), правила (20–25), роковое решение (26–31).
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, spring, ell, rr, rgba, mixC, poly, glow, puff, sparks, fire, shards, hero, personDraw, crowd, ground, stage, T, UI, fmt, pill, L, P, B, C, W, H, PU, PA, PO, mk, carryGroup, bucket, pigeon } from './sk.js';

export function part1(X) {
  const K = mk(X), { A, P0, PE, AT, fx, resAt, seq, dayCard, V, HC, PC, zoomBg, bgInfo, bgCity, bgDepot, bgBus, bgNest, HR, PP, walkHero, walkP, at } = K;
  const c = () => S.c;
  // ночная улица с прокруткой (едем)
  const nightSt = (t, off, o = {}) => { L.sky(t, 'night'); L.skyline(t, { lit: o.lit ?? .35, off }); L.facades(t, { lit: o.lit ?? .35, off, broken: o.broken }); L.street(t, { lamps: o.lamps ?? 1, off }); };
  const label = (lt, txt, x = 960, y = 210) => pill(lt, .15, 99, x, y, txt, { bg: UI.hot, size: 58 });
  const aisle = (o = {}) => (t, lt) => L.busAisle(t, { lit: o.lit ?? .55, night: o.night, outside: o.outside, people: o.people ? o.people(t, lt) : [] });
  const MAR = (o = {}) => ({ O: C.marisol, x: 560, y: 900, R: 78, mood: 'neutral', look: [8, 0], ...o, after: () => L.tank(S.c, [640, 860], 70) });
  const DEV = (o = {}) => ({ O: C.dev, x: 1330, y: 820, R: 58, mood: 'tired', look: [-6, 0], ...o });
  const MIA = (o = {}) => ({ O: C.mia, x: 1180, y: 760, R: 40, mood: 'worried', ...o });

  // ======================================== 0–3 КРЮЧОК
  fx(P0(0), 'amb:night'); fx(P0(0), 'mus', .45);
  seq(0, [
    [null, V((t, lt) => { L.sky(t, 'night'); L.skyline(t, { lit: .4 }); P.clock(t, lt, 960, 520, 1.6, lt < .9 ? '4:16' : '4:17'); }, d => PU(d, 960, 520, 1.05, 1.15)), { pre: .3 }],
    ['every', V((t, lt, d) => { nightSt(t, 0, { lit: .3 }); const k = eIO(clamp(lt / d * 1.4)); B.butterfly(t, 1300, 330, lerp(20, 620, k), { kind: 'moth' }); B.ant(t, 600, 920, lerp(10, 330, k), { seed: 3 }); }, d => PO(d, 960, 600, 1.15, 1)), { tr: 'flash' }],
    ['ants', V((t, lt, d) => P.scaleCmp(t, lt, 'ant', clamp(lt / .7), { label: 'ANTS = DOGS' }))],
    ['wasps', V((t, lt, d) => P.scaleCmp(t, lt, 'wasp', clamp(lt / .7), { label: 'WASPS = MOTORBIKES' }))],
    ['mosquitoes', V((t, lt, d) => P.scaleCmp(t, lt, 'mosq', clamp(lt / .7), { label: 'MOSQUITOES', sub: 'CAN DRAIN A COW' }))],
  ]);
  fx(A('every', 0), 'riser', -8); fx(A('ants', 0), 'clatter', -6); fx(A('wasps', 0), 'wasp', -6); fx(A('mosquitoes', 0), 'whine', -8);
  seq(1, [
    [null, V((t, lt, d) => { L.sky(t, 'day'); L.skyline(t, { col: '#6a7a90' }); B.wasp(t, lerp(1600, 500, eIO(lt / d)), 400 + Math.sin(lt * 2) * 40, 520, { facing: -1 }); }, d => PA(d, 1100, 860, 540, 1.05))],
    ['wrong', HC(bgCity({ tod: 'night' }), { mood: 'scared', look: [0, 6] }), { hits: [.05] }],
    ['ants', V((t, lt, d) => { nightSt(t, 0, { lit: .15 }); carryGroup(t, lerp(300, 1500, lt / d), 960, 300, C.hana, { dist: lt * 400 / 1, seed: 2 }); }, d => PA(d, 800, 1100, 600, 1.05))],
    ['alive', V((t, lt) => { nightSt(t, 0, { lit: .15 }); carryGroup(t, 900 + lt * 60, 1300, 640, C.hana, { dist: lt * 60, seed: 2, R: 90 }); }, d => PU(d, 960, 560, 1.05, 1.12)), { hits: [.05] }],
    ['nobody', V((t, lt) => { P.infoBg(t, '#120a08'); P.bigText(lt, .05, 'WHY?', 960, 560, 300, { fill: UI.key }); }), { tr: 'flash' }],
  ]);
  fx(A('wrong', 1), 'hit', -4); fx(A('ants', 1), 'clatter', -4); fx(A('alive', 1), 'hit', -6);
  seq(2, [
    [null, V((t, lt, d) => P.fireCount(t, lt, 9, 1, { top: 'DAY 99', sub: 'ONE NIGHT BEFORE THE FIRE', d: d * .6 }))],
    ['army', V((t, lt, d) => L.burning(t, { planes: lt / d * .9, fire: clamp(lt / d * 2) }), d => PU(d, 960, 600, 1.05, 1.12)), { shakes: [d => d * .5] }],
    ['heart', V((t, lt, d) => { L.nest(t, { kind: 'hall', lights: [[960, 640, 520]], red: true }); walkHero(lt, d, 700, 1000, 1000, 60, { lamp: true, beam: -.3, mood: 'worried', facing: 1 }); }, d => PU(d, 900, 640, 1.1, 1.2))],
    ['covered', HC(bgNest({ kind: 'hall' }), { mood: 'worried', lamp: true, tint: ['#3a0a08', .25], armR: [2.3, .4] })],
    ['purpose', HC(bgNest({ kind: 'hall' }), { mood: 'neutral', lamp: true, tint: ['#3a0a08', .3], ks: d => PU(d, 960, 640, 1.1, 1.2) }), { hits: [.05] }],
  ]);
  fx(A('army', 2), 'bombers', -6, 3.5); fx(A('heart', 2), 'amb:nest'); fx(A('purpose', 2), 'hit', -6);
  seq(3, [
    [null, V((t, lt, d) => { L.bridge(t, { off: lt * 200, trafficLight: null }); L.bus(t, 960, 760, .9, { dist: lt * 200, lights: 1, interior: 1, pax: [[-.6, C.dev, 'tired'], [.25, C.marisol]] }); }, d => PO(d, 960, 560, 1.15, 1)), { tr: 'dip' }],
    ['night', V((t, lt) => L.busFront(t, { outside: t => { L.bridge(t, { off: lt * 300, gy: 620 }); }, lit: .5 }), d => PU(d, 960, 520, 1, 1.06))],
  ]);
  fx(P0(3), 'amb:night'); fx(P0(3), 'engine', -10, 4);

  // ======================================== 4–13 НОЧНОЙ АВТОБУС (день 1)
  resAt(P0(4), { day: 1, fuel: 40, people: 3 });
  seq(4, [
    [null, V((t, lt, d) => { nightSt(t, lt * 260, { lit: .35 }); L.bus(t, 960, L.GY + 4, .85, { dist: lt * 260, lights: 1, interior: 1, pax: [[-.6, C.dev, 'tired'], [.25, C.marisol]] }); }, d => PA(d, 900, 1020, 560, 1.05))],
    ['four', V((t, lt) => L.busFront(t, { outside: t => nightSt(t, lt * 400, { lit: .3 }), lit: .55 }), d => PU(d, 960, 520, 1, 1.05))],
    ['teenager', V(aisle({ people: () => [DEV({ x: 1300, y: 840, R: 66, mood: 'tired', look: [-8, 4] })] }), d => PU(d, 1250, 560, 1.15, 1.22))],
    ['wristband', V((t, lt) => { aisle({ people: () => [DEV({ x: 1300, y: 900, R: 110, mood: 'tired', look: [-8, 4] })] })(t, lt); const cc = S.c; cc.fillStyle = '#ff3aa0'; rr(1150, 760, 70, 18, 6); cc.fill(); glow(1185, 769, 60, '#ff3aa0', .5); }, d => PU(d, 1220, 700, 1.4, 1.5))],
    ['old', V(aisle({ people: () => [MAR({ mood: 'neutral' }), DEV()] }), d => PA(d, 760, 640, 600, 1.15))],
    ['tank', V((t, lt) => { aisle({ people: () => [MAR({ R: 110, x: 640, y: 1040 })] })(t, lt); }, d => PU(d, 700, 760, 1.4, 1.5))],
  ]);
  seq(5, [
    [null, V((t, lt) => { L.sky(t, 'night'); P.clock(t, lt, 960, 520, 1.4, '4:16', { col: '#40ff80' }); }, d => PU(d, 960, 520, 1, 1.08))],
    ['red', V((t, lt, d) => { const k = eOut(clamp(lt / 1.4)); L.bridge(t, { off: k * 300, trafficLight: 1500 }); L.bus(t, 820, 760, .9, { dist: k * 300, lights: 1, interior: 1, sway: -Math.sin(clamp(lt / 1.4) * Math.PI) * 2 }); }, d => PO(d, 1100, 560, 1.1, 1))],
    ['yawn', HC((t) => L.busFront(t, { outside: t => L.bridge(t, { gy: 620, trafficLight: 1300 }), driver: false, lit: .4 }), { mood: 'tired', y: H + 560 })],
    ['mirror', V((t, lt) => { L.busFront(t, { outside: t => L.bridge(t, { gy: 620, trafficLight: 1300 }), lit: .4 }); const cc = S.c; cc.save(); cc.fillStyle = '#0a0a0c'; rr(1280, 160, 520, 230, 30); cc.fill(); rr(1296, 176, 488, 198, 22); cc.clip();
      cc.translate(1540, 275); cc.scale(-.26, .26); cc.translate(-960, -540); L.busAisle(t, { lit: .55, people: [MAR(), DEV()] }); cc.restore(); }, d => [[0, 1300, 420, 1.2], [d, 1540, 290, 2.2]])],
    ['seventeen', V((t, lt) => { L.sky(t, 'night'); P.clock(t, lt, 960, 520, 1.4, '4:17', { col: '#ff3a2a' }); }, d => PU(d, 960, 520, 1.1, 1.25)), { hits: [.05] }],
  ]);
  fx(A('red', 5), 'engine', -14, 1.5); fx(A('seventeen', 5), 'hit', -6);
  // 6: удар в стекло
  const T6 = at('hits', 6);
  seq(6, [
    [null, V((t, lt) => L.busFront(t, { outside: t => L.bridge(t, { gy: 620, trafficLight: 1300 }), lit: .4 }), d => PU(d, 960, 520, 1, 1.03))],
    ['hits', V((t, lt) => L.busFront(t, { outside: t => L.bridge(t, { gy: 620, trafficLight: 1300 }), lit: .4, crack: eOut(clamp(lt / .12)), mosq: { x: 1180, y: 400 + 30 * Math.exp(-lt * 6) } }), d => PU(d, 1000, 480, 1.05, 1.1), { shakes: [0], shake: 30, hits: [0] }), { pre: 0 }],
    ['spiderweb', V((t, lt) => L.busFront(t, { outside: t => L.bridge(t, { gy: 620, trafficLight: 1300 }), lit: .4, crack: 1, driver: false }), d => PU(d, 1180, 400, 1.4, 1.6))],
    ['pressed', V((t, lt) => L.busFront(t, { outside: t => L.bridge(t, { gy: 620, trafficLight: 1300 }), lit: .4, crack: 1, mosq: { x: 1180, y: 400 + Math.sin(lt * 3) * 10 } }), d => PU(d, 1100, 450, 1.1, 1.2))],
    ['dog', V((t, lt) => { L.busFront(t, { outside: t => L.bridge(t, { gy: 620, trafficLight: 1300 }), lit: .4, crack: 1, mosq: { x: 1180, y: 400 }, driver: false }); }, d => PU(d, 1250, 420, 1.6, 1.75))],
    ['needle', V((t, lt) => { const tp = Math.max(0, Math.sin(lt * 7)); L.busFront(t, { outside: t => L.bridge(t, { gy: 620, trafficLight: 1300 }), lit: .4, crack: 1, mosq: { x: 1180 + tp * 12, y: 400, pierce: tp }, driver: false }); }, d => PU(d, 1450, 470, 2.1, 2.3))],
    ['looking', HC(t => L.busFront(t, { outside: t => L.bridge(t, { gy: 620 }), lit: .4, crack: 1, driver: false }), { mood: 'scared', look: [6, -4], y: H + 560 })],
  ]);
  fx(T6, 'glass', -2); fx(T6, 'hit', -2); fx(T6 + .05, 'whine', -10, 3);
  fx(A('tap', 6), 'tap', -2); fx(A('tap', 6, 1), 'tap', -2); fx(A('looking', 6), 'tap', -4);
  seq(7, [
    [null, V((t, lt, d) => { const k = eIO(clamp(lt / d)); L.bridge(t, { off: k * k * 1500 }); L.bus(t, 820, 760, .9, { dist: k * k * 1500, lights: 1, interior: 1, crack: 1, sway: -1.5 * Math.exp(-lt * 2) });
      // комар соскальзывает через крышу и улетает назад
      const u = clamp(lt / (d * .8)); B.mosquito(t, lerp(1240, 300, eIO(u)), lerp(470, 200, u) - Math.sin(u * Math.PI) * 120, 260, { facing: -1, tilt: lerp(.6, -.3, u) }); }, d => PA(d, 900, 860, 540, 1.05))],
    ['behind', V(aisle({ people: () => [MAR({ mood: 'worried' }), DEV({ mood: 'scared', look: [0, -6] })] }), d => PU(d, 1200, 560, 1.15, 1.25), { hits: [.05] })],
    ['old', PC(C.marisol, bgBus(), { mood: 'neutral', x: 900, look: [10, 0], after: (t, lt) => { const cc = S.c; cc.fillStyle = '#3a4a4a'; rr(840, 640, 140, 90, 30); cc.fill(); cc.fillStyle = '#20282a'; ell(870, 690, 18, 18); cc.fill(); ell(950, 690, 18, 18); cc.fill(); L.tank(cc, [1160, 1040 + Math.max(0, Math.sin(lt * 9)) * 30], 170); } })],
  ]);
  fx(P0(7), 'engine', -6, 3); fx(A('behind', 7), 'groan', -12);
  seq(8, [
    [null, PC(C.marisol, bgBus(), { mood: 'worried', look: [0, 0], after: (t) => L.tank(S.c, [1220, 1060], 170) })],
    ['name', V((t, lt) => { aisle({ people: () => [MAR({ x: 900, y: 980, R: 100 })] })(t, lt); label(lt, 'MARISOL, 61', 960, 200); }, d => PU(d, 900, 640, 1.05, 1.12))],
    ['thirty', V((t, lt, d) => { P.infoBg(t, '#14120a'); P.bigText(lt, .05, '30 YEARS', 960, 300, 140, { fill: UI.key }); P.bigText(lt, .4, 'PEST CONTROL', 960, 450, 90); PP(t, 960, 980, 70, C.marisol, { mood: 'happy' }); L.tank(S.c, [1050, 940], 64); })],
    ['cockroaches', V((t, lt) => { P.infoBg(t, '#14120a'); for (let i = 0; i < 6; i++) { const cc = S.c; cc.save(); cc.translate(400 + i * 220, 600 + Math.sin(lt * 9 + i) * 10); cc.fillStyle = '#5a2e14'; ell(0, 0, 50, 26); cc.fill(); cc.restore(); } P.bigText(lt, .1, 'COCKROACHES', 960, 300, 100); })],
    ['useful', V((t, lt) => { aisle({ people: () => [MAR({ mood: 'neutral' }), DEV({ mood: 'scared' })] })(t, lt); label(lt, 'MOST USEFUL PERSON IN THE CITY', 960, 200); }, d => PU(d, 900, 560, 1.05, 1.1))],
  ]);
  seq(9, [
    [null, V((t, lt) => { L.busFront(t, { outside: t => { nightSt(t, lt * 600, { lit: .4, broken: true }); for (let i = 0; i < 3; i++) if (Math.sin(lt * 10 + i * 2) > 0) glow(400 + i * 500, 640, 140, '#ff8a20', .5); }, lit: .5, crack: 1 }); }, d => PU(d, 960, 500, 1, 1.05))],
    ['windows', V((t, lt, d) => { nightSt(t, 0, { lit: .4, broken: true }); shards(t, .2, 700, 400, { n: 18, floor: L.GY, seed: 3 }); shards(t, .9, 1300, 300, { n: 14, floor: L.GY, seed: 5 }); }, d => PU(d, 960, 520, 1.05, 1.1)), { hits: [.2] }],
    ['moth', V((t, lt, d) => { const hit = .9, k = clamp(lt / hit); L.sky(t, 'night'); L.skyline(t, {}); L.facades(t, { lit: lt < hit ? .35 : .05 }); L.street(t, { lamps: lt < hit ? 1 : 0, lampsAt: null }); L.lamp(t, 1100, L.GY - 4, lt < hit ? 1 : 0);
      if (lt >= hit) sparks(t, hit, 1170, L.GY - 320, { n: 30, floor: L.GY, seed: 4 });
      const mx = lerp(300, 1170, eIO(k)), my = lerp(250, L.GY - 340, k) + (lt > hit ? (lt - hit) * 200 : 0); B.butterfly(t, mx, my, 560, { kind: 'moth', rot: lt > hit ? .8 : 0 }); }, d => PU(d, 1000, 500, 1.05, 1.1), { shakes: [.9] })],
    ['lights', V((t, lt) => { nightSt(t, 0, { lit: .3 }); for (let i = 0; i < 3; i++) B.butterfly(t, 600 + i * 400 + Math.sin(lt + i) * 40, 380 + i * 60, 220, { kind: 'moth', seed: i }); B.mosquito(t, 1500, 300, 200, { facing: -1 }); }, d => PU(d, 960, 500, 1.05, 1.1))],
  ]);
  fx(A('alarms', 9), 'siren', -14, 3); fx(A('windows', 9) + .2, 'glass', -6); fx(A('moth', 9) + .9, 'zap', -4); fx(A('moth', 9) + .95, 'powerdown', -8);
  // 10: девочка на дороге
  seq(10, [
    [null, V((t, lt, d) => { nightSt(t, 0, { lit: .15, lamps: 0 }); PP(t, 1150, L.GY + 130, 40, C.mia, { mood: 'scared' }); L.bus(t, lerp(-200, 380, eOut(clamp(lt / 2))), L.GY + 4, .85, { lights: 1, interior: 1, crack: 1, dist: lt * 100 }); }, d => PA(d, 900, 1000, 560, 1.05))],
    ['barefoot', V((t, lt) => { nightSt(t, 0, { lit: .15, lamps: 0 }); PP(t, 960, 1000, 90, C.mia, { mood: 'scared' }); }, d => [[0, 960, 900, 2], [d, 960, 700, 1.6]])],
    ['mom', PC(C.mia, bgCity({ lit: .1 }), { mood: 'scared', R: 170, ks: d => PU(d, 960, 620, 1.05, 1.15) }), { hits: [.05] }],
    ['marisol', PC(C.marisol, bgBus(), { mood: 'worried', look: [-10, 0] })],
    ['doors', V((t, lt) => { nightSt(t, 0, { lit: .1, lamps: 0 }); L.bus(t, 700, L.GY + 4, 1.1, { lights: 1, interior: 1, crack: 1, door: eOut(clamp(lt / .6)) }); }, d => PU(d, 1100, 600, 1.2, 1.3))],
  ]);
  fx(A('doors', 10), 'door', -6);
  // 11: мать и муравьи
  seq(11, [
    [null, V((t, lt) => { nightSt(t, 0, { lit: .1, lamps: 0 }); PP(t, 1110, L.GY - 12, 46, C.hana, { mood: 'scared', look: [-6, 0] }); }, d => PU(d, 1110, 640, 1.4, 1.5))],
    ['five', V((t, lt) => { nightSt(t, 0, { lit: .1, lamps: 0 }); const st = stage(); PP(t, 1110, L.GY - 12, 46, C.hana, { mood: 'scared' }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, x = 1110 + Math.cos(a) * 230, y = L.GY + 40 + Math.sin(a) * 60; st.add(-y, () => B.ant(t, x, y, 170, { facing: Math.cos(a) > 0 ? -1 : 1, seed: i, ant: 'feel' })); } st.flush(); }, d => PU(d, 1110, 700, 1.25, 1.35))],
    ['lift', V((t, lt, d) => { nightSt(t, 0, { lit: .1, lamps: 0 }); const k = clamp(lt / .6); carryGroup(t, 1150 - eIO(clamp((lt - .6) / (d - .6))) * 900, L.GY + 70, 220, C.hana, { dist: Math.max(0, lt - .6) * 600, seed: 4, n: 3 }); }, d => PA(d, 1100, 700, 640, 1.2))],
    ['dark', V((t, lt, d) => { nightSt(t, 0, { lit: .05, lamps: 0 }); carryGroup(t, 900 - lt * 400, L.GY + 60, 140, C.hana, { dist: lt * 400, seed: 4, facing: -1 }); }, d => PU(d, 700, 640, 1.1, 1.2))],
    ['alive', V((t, lt) => { nightSt(t, 0, { lit: .05, lamps: 0 }); carryGroup(t, 980 - lt * 40, 1340, 680, C.hana, { dist: lt * 40, seed: 4, facing: -1, R: 100 }); }, d => PU(d, 900, 520, 1.05, 1.15))],
  ]);
  fx(A('five', 11), 'clatter', -4); fx(A('lift', 11), 'clatter', -2); fx(A('alive', 11), 'groan', -10);
  seq(12, [
    [null, V((t, lt, d) => { nightSt(t, 0, { lit: .05, lamps: 0 }); walkP(t, lt, d, 1100, 600, L.GY + 120, 40, C.mia, { mood: 'scared' }); walkHero(lt, d * .8, 1500, 700, L.GY + 140, 44, { mood: 'scared' }); }, d => PA(d, 1000, 800, 640, 1.1))],
    ['bites', HC(bgCity({ lit: .05 }), { mood: 'scared', armR: [2, 1.2] }), { hits: [.05] }],
    ['cries', PC(C.mia, bgBus({ lit: .4 }), { mood: 'worried', R: 170 })],
    ['mia', V((t, lt) => { aisle({ lit: .45, people: () => [{ O: C.mia, x: 1000, y: 920, R: 90, mood: 'worried', look: [0, 4] }] })(t, lt); label(lt, 'MIA, 7', 960, 200); }, d => PU(d, 1000, 600, 1.05, 1.12))],
    ['promise', HC(bgBus({ lit: .4 }), { mood: 'worried', look: [-6, 4] })],
    [['mom', 0], V((t, lt) => { P.infoBg(t, '#1a1008'); P.bigText(lt, .05, '"WE\'LL FIND YOUR MOM."', 960, 540, 110, { fill: UI.key }); }), { tr: 'dip' }],
  ]);
  fx(A('bites', 12), 'hit', -6);
  seq(13, [
    [null, PC(C.dev, bgBus({ lit: .4 }), { mood: 'scared', phone: 1, R: 160 })],
    ['first', V((t, lt) => { P.infoBg(t, '#1a1426'); for (let i = 0; i < 14; i++) { const cc = S.c; cc.fillStyle = ['#ff3aa0', '#3ac0ff', '#ffd23f'][i % 3]; ell(200 + i * 120, 300 + Math.sin(lt * 6 + i) * 60, 30, 30); cc.fill(); } P.bigText(lt, .1, 'HIS FIRST REAL PARTY', 960, 760, 80); })],
    ['films', V((t, lt) => { P.phone(t, lt, 960, 560, 1.1, 'MOSQUITO\nON OUR BUS!!', 'rec 00:0' + Math.floor(lt % 10), { tag: '● REC', pic: (x, y, w, h) => { const cc = S.c; cc.save(); cc.beginPath(); cc.rect(x, y, w, h); cc.clip(); cc.fillStyle = '#05070c'; cc.fillRect(x, y, w, h); B.mosquito(t, x + w / 2, y + h / 2, 150, { facing: -1 }); cc.restore(); } }); }, d => PU(d, 960, 560, 1, 1.08))],
    ['sunrise', V((t, lt, d) => { L.sky(t, 'dawn'); L.skyline(t, { col: '#2a2a3a' }); L.facades(t, { lit: 0, broken: true, off: lt * 120 }); L.street(t, { lampsAt: null, off: lt * 120 }); L.bus(t, 960, L.GY + 4, .85, { dist: lt * 120, crack: 1, interior: .4, pax: [[-.6, C.dev, 'tired'], [.1, C.mia, 'worried'], [.3, C.marisol]] }); }, d => PO(d, 960, 600, 1.12, 1))],
  ]);
  resAt(A('three', 13), { people: 4 }); resAt(A('quarter', 13), { fuel: 25 });

  // ======================================== 14–19 НОВЫЙ МИР
  dayCard(14, 'SUNRISE', 'DAY 1', 'THE NEW WORLD');
  seq(14, [
    [null, V((t, lt, d) => { L.roof(t, { tod: 'dawn', sunX: 1500 }); B.butterfly(t, lerp(300, 1400, lt / d), 380 + Math.sin(lt) * 40, 480, { flap: Math.cos(lt * 1.6) }); }, d => PA(d, 800, 1100, 520, 1.05))],
    ['beautiful', V((t, lt) => { L.sky(t, 'dawn', { sunX: 1300 }); B.butterfly(t, 960, 520, 900, { flap: Math.cos(lt * 1.6) }); }, d => PU(d, 960, 520, 1, 1.08))],
    ['wasp', V((t, lt, d) => { L.sky(t, 'dawn'); L.skyline(t, { col: '#2a2a3a' }); const hit = .7; const bx = 1000 + lt * 60, by = 460;
      if (lt < hit) { B.butterfly(t, bx, by, 520, { flap: Math.cos(lt * 1.6) }); B.wasp(t, lerp(1400, bx + 60, eIO(lt / hit)), lerp(-100, by - 40, eIO(lt / hit)), 460, { facing: -1, sting: .5 }); }
      else { const u = lt - hit; for (const s of [-1, 1]) { const cc = S.c; cc.save(); cc.translate(bx + s * u * 160, by + u * u * 500); cc.rotate(s * u * 3); B.butterfly(t, 0, 0, 520, { flap: s > 0 ? 1 : -1, tear: 1 }); cc.restore(); } B.wasp(t, bx + 60 + u * 300, by - 40 - u * 200, 460, { facing: 1 }); }
    }, d => PU(d, 1050, 480, 1.05, 1.12), { hits: [.7], shakes: [.7] })],
  ]);
  fx(A('wasp', 14), 'wasp', -4); fx(A('tears', 14), 'crack', -6);
  seq(15, [
    [null, V((t, lt) => { P.infoBg(t, '#101418'); const cc = S.c; cc.fillStyle = '#e8d4c0'; rr(700, 640, 520, 200, 80); cc.fill(); cc.fillStyle = '#1a1a1a'; ell(980, 625, 22, 16); cc.fill(); cc.strokeStyle = '#1a1a1a'; cc.lineWidth = 4; for (let i = 0; i < 8; i++) { const sx = i < 4 ? -1 : 1, k = i % 4; cc.beginPath(); cc.moveTo(980, 625); cc.lineTo(980 + sx * (30 + k * 6), 600 - k * 4); cc.lineTo(980 + sx * (44 + k * 8), 640); cc.stroke(); }
      P.bigText(lt, .1, 'SPIDERS: NOT INSECTS', 960, 300, 96, { fill: UI.key }); P.bigText(lt, .6, 'STILL TINY', 960, 440, 70); }, d => PU(d, 980, 600, 1, 1.15))],
    ['good', HC(bgCity({ tod: 'dawn' }), { mood: 'relieved' })],
  ]);
  seq(16, [
    [null, V((t, lt, d) => { L.depot(t, { lit: .35, door: 1, outside: (t, x, y, w, h) => { const cc = S.c; cc.fillStyle = '#c89070'; cc.fillRect(x, y, w, h); } }); L.bus(t, lerp(2400, 960, eOut(clamp(lt / (d * .8)))), 880, .9, { dist: lt * 200, crack: 1, lights: .5 }); }, d => PO(d, 960, 560, 1.1, 1))],
    ['doors', V((t, lt, d) => { L.depot(t, { lit: .3, door: 1 - eIO(clamp(lt / 1.4)), outside: (t, x, y, w, h) => { const cc = S.c; cc.fillStyle = '#c89070'; cc.fillRect(x, y, w, h); } }); walkHero(0, 1, 960, 960, 900, 40, { view: 'back', armL: [-2.8, .1], armR: [2.8, -.1] }); }, d => PU(d, 960, 620, 1.2, 1.3))],
    ['dark', V((t, lt) => { L.depot(t, { lit: .05 }); L.bus(t, 960, 880, .9, { crack: 1, interior: .15 }); }, d => PU(d, 960, 600, 1, 1.05))],
    ['roof', V((t, lt) => { L.depot(t, { lit: .08, thump: at('click', 16) - at('roof', 16) + .1 }); const cc = S.c; for (let i = 0; i < 4; i++) { const x = 300 + ((lt * 260 + i * 400) % 1400); cc.fillStyle = 'rgba(0,0,0,.4)'; ell(x, 30, 60, 10); cc.fill(); } }, d => [[0, 960, 300, 1.3], [d, 960, 200, 1.4]])],
    ['click', HC(bgDepot({ lit: .08 }), { mood: 'scared', look: [0, -10] })],
    ['fingernails', V((t, lt) => { L.depot(t, { lit: .08 }); const x = 700 + lt * 200; B.ant(t, x, 230, 400, { facing: 1, dist: lt * 200, seed: 7 }); const cc = S.c; cc.fillStyle = 'rgba(0,0,0,.92)'; cc.fillRect(-600, 230, W + 1200, 900); }, d => PU(d, 900, 300, 1.4, 1.5))],
  ]);
  fx(A('doors', 16), 'shutter', -4); fx(A('doors', 16) + .1, 'chain', -6); fx(P0(16), 'engine', -10, 2.5); fx(A('roof', 16), 'amb:dark');
  for (let i = 0; i < 3; i++) fx(A('click', 16, i), 'clatter', -4);
  seq(17, [
    [null, V((t, lt) => { L.depot(t, { lit: .04 }); P.phone(t, lt, 960, 560, 1, 'SAME EVERYWHERE.\nSTAY INSIDE.\nSTAY DARK.', 'LIVE', { tag: 'BREAKING', pic: (x, y, w, h) => { const cc = S.c; cc.fillStyle = '#20304a'; cc.fillRect(x, y, w, h); for (let i = 0; i < 5; i++) { cc.fillStyle = '#e8b818'; ell(x + 40 + i * 60, y + 120 - i * 10, 20, 8); cc.fill(); } } }); glow(960, 500, 400, '#a0c0ff', .12); }, d => PU(d, 960, 560, 1, 1.08))],
    ['stops', V((t, lt) => { L.depot(t, { lit: .04 }); P.phone(t, lt, 960, 560, 1, 'NO SIGNAL', '', { tag: 'OFF AIR', pic: (x, y, w, h) => { const cc = S.c; const cols = ['#fff', '#ff0', '#0ff', '#0f0', '#f0f', '#f00', '#00f']; cols.forEach((col, i) => { cc.fillStyle = col; cc.fillRect(x + i * w / 7, y, w / 7 + 1, h); }); } }); }, d => PU(d, 960, 560, 1.05, 1.12))],
  ]);
  fx(A('stops', 17), 'beep', -8);
  // 18: день 2, список
  resAt(P0(18), { day: 2 });
  seq(18, [
    [null, V((t, lt, d) => P.paperList(t, lt, 960, 540, 1.1, 'WHAT WE HAVE:', ['1 bus', '1 spray tank - BLEACH', '6 fire extinguishers', 'crisps + chocolate', '!1 little girl'], clamp(lt / (d * .9))), d => PU(d, 960, 540, 1, 1.06))],
    ['extinguishers', V((t, lt) => { L.depot(t, { lit: .3 }); for (let i = 0; i < 6; i++) P.extinguisher(700 + i * 110, 900, .8); }, d => PU(d, 960, 760, 1.4, 1.5))],
    ['vending', V((t, lt) => { L.depot(t, { lit: .3 }); const cc = S.c; cc.fillStyle = '#2a3a6a'; rr(760, 360, 400, 540, 12); cc.fill(); cc.fillStyle = '#0e1420'; cc.fillRect(790, 400, 260, 420); for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) { cc.fillStyle = ['#e8302a', '#ffd23f', '#5a2e14', '#3ac0ff'][(r + k) % 4]; cc.fillRect(805 + k * 62, 420 + r * 80, 44, 50); } glow(920, 600, 300, '#a0c0ff', .15); }, d => PU(d, 960, 600, 1.2, 1.3))],
    ['girl', V((t, lt) => { L.depot(t, { lit: .25 }); PP(t, 1000, 960, 44, C.mia, { mood: 'worried', back: 1 }); }, d => PU(d, 980, 650, 1.1, 1.2))],
    ['door', PC(C.mia, bgDepot({ lit: .25 }), { mood: 'worried', look: [0, -4], R: 170 })],
  ]);
  for (let i = 0; i < 5; i++) fx(AT(18, .05 + i * .12), 'pen', -10);
  // 19: вопрос в комментарии
  seq(19, [
    [null, V((t, lt) => P.questionCard(t, lt, 'WHICH ONE WOULD YOU LEAST WANT TO MEET?', [
      { label: 'WASPS', draw: t => B.wasp(t, 0, 0, 340, { facing: -1 }) }, { label: 'MOSQUITOES', draw: t => B.mosquito(t, 0, -20, 300, { facing: -1 }) }, { label: 'ANTS', draw: t => B.ant(t, 20, 150, 330, { seed: 3 }) }], { foot: 'WRITE IT IN THE COMMENTS' }))],
    ['mia', V((t, lt) => { L.depot(t, { lit: .25 }); const cc = S.c; cc.fillStyle = '#f4efe2'; rr(760, 640, 420, 300, 10); cc.fill(); cc.strokeStyle = '#1a1a1a'; cc.lineWidth = 6; cc.save(); cc.translate(970, 820); cc.scale(.45, .45); B.ant(t, 0, 0, 500, { col: '#1a1a1a', seed: 2 }); cc.restore();
      PP(t, 600, 1040, 70, C.mia, { mood: 'worried', look: [10, 6] }); }, d => PU(d, 900, 700, 1.2, 1.3))],
  ]);
  fx(P0(19), 'pop', -8);

  // ======================================== 20–25 ПРАВИЛА МАРИСОЛЬ
  const ceilW = (k) => (t) => { const cc = S.c; cc.fillStyle = '#c8c0a8'; cc.fillRect(-400, -400, W + 800, H + 800); cc.save(); cc.translate(-80, 380); cc.scale(1.5, 1.5); cc.font = '56px Caveat';
    const R = ['1. SHADOW ABOVE YOU - FREEZE', '2. NO LIGHT AFTER DARK', '3. ANTS WALK ON SMELL - BREAK THE TRAIL']; R.forEach((r, i) => { const kk = clamp(k - i); if (kk <= 0) return; cc.fillStyle = '#101014'; cc.fillText(r.slice(0, Math.ceil(r.length * kk)), 120, i * 90); }); cc.restore(); };
  const ceil = (n) => (t) => { const cc = S.c; cc.fillStyle = '#c8c0a8'; cc.fillRect(-400, -400, W + 800, H + 800); cc.save(); cc.translate(-80, 380); cc.scale(1.5, 1.5); cc.font = '56px Caveat';
    const R = ['1. SHADOW ABOVE YOU - FREEZE', '2. NO LIGHT AFTER DARK', '3. ANTS WALK ON SMELL - BREAK THE TRAIL']; R.slice(0, n).forEach((r, i) => { cc.fillStyle = '#101014'; cc.fillText(r, 120, i * 90); }); cc.restore(); };
  seq(20, [
    [null, V((t, lt) => { L.busFront(t, { outside: t => L.depot(t, { lit: .1 }), lit: .4, crack: 1 }); }, d => PU(d, 960, 500, 1, 1.05))],
    ['writes', V((t, lt, d) => { ceilW(clamp(lt / d) * 2.2)(t); PP(t, 1500 - clamp(lt / d) * 300, 1700, 170, C.marisol, { mood: 'neutral', look: [-6, -10] }); }, d => PU(d, 900, 480, 1.05, 1.1))],
    ['look', V((t, lt) => L.busFront(t, { outside: t => L.depot(t, { lit: .1 }), lit: .45, crack: 1, rules: 3 }), d => [[0, 960, 300, 1.4], [d, 960, 420, 1.15]])],
  ]);
  fx(A('writes', 20), 'pen', -8);
  seq(21, [
    [null, V((t, lt) => ceil(1)(t), d => PU(d, 700, 420, 1.1, 1.2))],
    ['shadow', V((t, lt, d) => { L.roof(t, { tod: 'day' }); const sx = lerp(-200, 2000, lt / d); const cc = S.c; cc.fillStyle = 'rgba(0,0,0,.35)'; ell(sx, 900, 300, 50); cc.fill(); HR(960, 900, 50, { mood: 'scared', armL: [-.4, .1], armR: [.4, -.1] }); B.wasp(t, sx, 250, 300, { facing: 1 }); }, d => PU(d, 960, 600, 1.05, 1.1))],
    ['movement', V((t, lt) => { P.infoBg(t, '#14120a'); B.wasp(t, 1300, 420, 360, { facing: -1 }); const cc = S.c; HR(500, 900, 50, { mood: 'worried' }); walkHero(lt, 2, 800, 1000, 900, 40, { mood: 'scared' }); cc.strokeStyle = UI.hot; cc.lineWidth = 6; ell(900, 760, 120, 180); cc.stroke(); P.bigText(lt, .2, 'WASPS SEE MOVEMENT', 960, 160, 80, { fill: UI.key }); })],
    ['furniture', V((t, lt) => { L.depot(t, { lit: .3 }); HR(960, 920, 70, { mood: 'neutral', breath: 0, armL: [-.2, 0], armR: [.2, 0] }); P.bigText(lt, .2, 'DON\'T MOVE = FURNITURE', 960, 200, 76, { fill: UI.key }); }, d => PU(d, 960, 600, 1.05, 1.1))],
  ]);
  seq(22, [
    [null, V((t, lt) => ceil(2)(t), d => PU(d, 800, 470, 1.1, 1.2))],
    ['phone', V((t, lt) => { L.depot(t, { lit: .02 }); const on = lt > .3; if (on) glow(960, 600, 300, '#d0e0ff', .5); P.phone(t, lt, 960, 640, .5, on ? '' : '', '', { tag: '' }); }, d => PU(d, 960, 620, 1.3, 1.45))],
    ['calls', V((t, lt, d) => { L.sky(t, 'night'); L.skyline(t, {}); L.facades(t, { lit: .02 }); L.street(t, { lamps: 0, lampsAt: null }); const wx = 1100, wy = 400; glow(wx, wy, 260, '#ffd890', .6); const cc = S.c; cc.fillStyle = '#ffe0a0'; cc.fillRect(wx - 30, wy - 40, 60, 80);
      for (let i = 0; i < 6; i++) { const u = clamp(lt / d + i * .05), a = i * 1.1; B.butterfly(t, lerp(wx + Math.cos(a) * 900, wx + Math.cos(a) * 80, eIO(u)), lerp(wy + Math.sin(a) * 600, wy + Math.sin(a) * 60, eIO(u)), 200, { kind: 'moth', seed: i }); }
      B.mosquito(t, lerp(1900, 1200, eIO(lt / d)), 260, 200, { facing: -1 }); }, d => PU(d, 1100, 420, 1.05, 1.15))],
    ['hungry', V((t, lt) => { L.sky(t, 'night'); B.mosquito(t, 900, 520, 900, { facing: 1, pierce: .5 + .5 * Math.sin(lt * 3) }); }, d => PU(d, 1200, 600, 1, 1.08))],
  ]);
  fx(A('phone', 22) + .3, 'ping', -10); fx(A('calls', 22), 'whine', -8, 2.5);
  seq(23, [
    [null, V((t, lt) => ceil(3)(t), d => PU(d, 900, 520, 1.1, 1.2))],
    ['trail', V((t, lt) => P.trailDiagram(t, lt, 0))],
    ['break', V((t, lt) => P.trailDiagram(t, lt, eOut(clamp(lt / .5))))],
    ['slaps', PC(C.marisol, bgBus({ lit: .5 }), { mood: 'happy', after: (t, lt) => L.tank(S.c, [1180, 1080 + Math.exp(-lt * 8) * 30], 180) }), { hits: [.05] }],
    ['ten', V((t, lt) => { P.infoBg(t, '#0e1418'); L.tank(S.c, [960, 900], 360); P.bigText(lt, .1, '10 LITRES OF BLEACH', 960, 180, 96, { fill: UI.key }); }, d => PU(d, 960, 560, 1, 1.08))],
    ['valuable', V((t, lt) => { P.infoBg(t, '#0e1418'); L.tank(S.c, [960, 900], 360); glow(960, 600, 500, '#ffd23f', .2 + .1 * Math.sin(lt * 5)); P.bigText(lt, .05, 'MOST VALUABLE THING YOU OWN', 960, 180, 80, { fill: UI.key }); }, d => PU(d, 960, 560, 1.08, 1.15))],
  ]);
  fx(A('break', 23), 'spray', -6); fx(A('slaps', 23), 'clank', -4);
  // 24–25: проверка правила 1 на крыше
  resAt(P0(24), { day: 3 });
  const roofShot = (lt, o = {}) => (t) => { L.roof(t, { tod: 'day', barrels: 1, nextRoof: 1300 }); if (o.pigeon !== false) pigeon(t, 1560, 720, .9, { facing: -1 }); };
  seq(24, [
    [null, V((t, lt, d) => { roofShot(lt)(t); walkHero(lt, d * .7, 500, 900, 800, 46, { mood: 'neutral', propR: bucket }); }, d => PA(d, 800, 960, 560, 1.05))],
    ['dark', V((t, lt) => { roofShot(lt)(t); const cc = S.c; cc.fillStyle = `rgba(0,0,0,${.35 * clamp(lt / .4)})`; ell(900, 800, 420, 80); cc.fill(); HR(900, 800, 46, { mood: 'scared', armR: [.6, -.3], propR: bucket, breath: 0 }); }, d => PU(d, 900, 620, 1.15, 1.25)), { hits: [.2] }],
    ['above', V((t, lt) => { roofShot(lt)(t); B.wasp(t, 900, 300 + Math.sin(lt * 2) * 10, 620, { facing: 1, tilt: .05 }); HR(900, 800, 46, { mood: 'scared', armR: [.6, -.3], propR: bucket, breath: 0 }); }, d => [[0, 900, 560, 1.05], [d, 900, 520, 1.1]])],
    ['hair', HC(t => L.roof(t, { tod: 'day' }), { mood: 'scared', look: [0, -8], after: (t, lt) => { const cc = S.c; cc.fillStyle = 'rgba(0,0,0,.4)'; cc.fillRect(-400, -400, W + 800, 500); } })],
    ['turns', V((t, lt) => { L.sky(t, 'day'); B.wasp(t, 960, 540, 1500, { facing: -1, tilt: 0 }); }, d => PU(d, 700, 520, 1.1, 1.3))],
    ['looks', V((t, lt) => { L.sky(t, 'day'); B.wasp(t, 1500, 560, 2600, { facing: -1, tilt: .1 }); }, d => PU(d, 980, 520, 1.2, 1.45)), { hits: [.05] }],
  ]);
  fx(A('dark', 24), 'wasp', -4, 5); fx(A('looks', 24), 'hit', -6); fx(A('above', 24), 'heartbeat', -8);
  seq(25, [
    [null, V((t, lt, d) => { roofShot(lt)(t); B.wasp(t, 900, 300, 620, { facing: 1 }); HR(900, 800, 46, { mood: 'scared', armR: [.6 + Math.sin(lt * 30) * .03, -.3], propR: bucket, breath: 0 }); T(String(Math.min(20, 10 + Math.floor(lt / d * 11))) + ' SEC', 1600, 200, 90, { fill: UI.key }); }, d => PU(d, 900, 560, 1.1, 1.2))],
    ['shakes', V((t, lt) => { L.sky(t, 'day'); const cc = S.c; cc.save(); cc.translate(Math.sin(lt * 40) * 4, 0); HR(960, 1700, 200, { mood: 'scared', armR: [.6, -.3], propR: bucket, breath: 0 }); cc.restore(); }, d => PU(d, 1100, 700, 1, 1.05))],
    ['drops', V((t, lt, d) => { roofShot(lt, { pigeon: lt < .5 })(t); const u = clamp(lt / .5); B.wasp(t, lerp(900, 1560, eIO(u)), lerp(300, 700, eIO(u)) - (lt > .5 ? (lt - .5) * 600 : 0), 620, { facing: 1, sting: u });
      if (lt > .5) { puff(t, .5, 1560, 700, { n: 20, spread: 300, life: 1.5, size: 10, color: '200,200,210', a: .7 }); } HR(900, 800, 46, { mood: 'scared', propR: bucket, breath: 0 }); }, d => PA(d, 1000, 1200, 560, 1.05), { shakes: [.5] })],
    ['breathe', HC(t => L.roof(t, { tod: 'day' }), { mood: 'relieved' })],
  ]);
  fx(A('drops', 25), 'wasp', -2, 1.2); fx(A('drops', 25) + .5, 'flap', -4); fx(A('breathe', 25), 'cloth', -10);

  // ======================================== 26–31 РОКОВОЕ РЕШЕНИЕ
  dayCard(26, 'THE RADIO COMES BACK', 'DAY 9');
  resAt(P0(26), { day: 9 });
  seq(26, [
    [null, V((t, lt) => { L.depot(t, { lit: .25 }); P.radio(t, lt, 960, 640, .8, { talk: 0 }); }, d => PU(d, 960, 560, 1.05, 1.12))],
    ['calm', V((t, lt) => { L.depot(t, { lit: .25 }); P.radio(t, lt, 960, 640, 1, { talk: 1 }); }, d => PU(d, 960, 500, 1.2, 1.3))],
  ]);
  fx(P0(26), 'radio', -4); fx(P0(26), 'static', -16, 2);
  seq(27, [
    [null, V((t, lt) => { L.depot(t, { lit: .25 }); P.radio(t, lt, 760, 640, .9, { talk: 1 }); T('"FINAL EVACUATION."', 1320, 520, 70, { fill: UI.key }); })],
    ['helicopters', V((t, lt, d) => L.stadium(t, { heli: [[700, 300 - lt * 20, .5], [1300, 360 - lt * 30, .4]] }), d => PU(d, 960, 520, 1.05, 1.1))],
    ['tomorrow', V((t, lt) => { P.infoBg(t); P.clock(t, lt, 960, 540, 1.5, '6:00', { col: '#ffd23f' }); P.bigText(lt, .1, 'TOMORROW', 960, 260, 96, { fill: UI.key }); })],
    ['ninety', V((t, lt) => P.fireCount(t, lt, 0, 90, { top: 'IN 90 DAYS', sub: 'THE CITY WILL BE STERILISED BY FIRE' }))],
    ['burned', V((t, lt, d) => P.cityMap(t, lt, ['fire']))],
    ['lost', V((t, lt) => { L.depot(t, { lit: .2 }); P.radio(t, lt, 760, 640, .9, { talk: 1 }); T('"CONSIDERED LOST."', 1320, 520, 70, { fill: UI.hot }); }, d => PU(d, 960, 560, 1.05, 1.12))],
  ]);
  resAt(A('ninety', 27), { fire: 90 });
  seq(28, [
    [null, V((t, lt, d) => L.burning(t, { fire: 1, tod: 'fire' }), d => PU(d, 960, 600, 1.05, 1.12))],
    ['four', V((t, lt) => P.cityMap(t, lt, ['route', 'depot', 'stadium']))],
    ['dev', V((t, lt, d) => { aisle({ lit: .5, people: () => [DEV({ x: 1000, y: 920, R: 90, mood: 'worried', look: [0, 6] })] })(t, lt); const cc = S.c; cc.fillStyle = '#2a2a30'; rr(1060, 820 - Math.abs(Math.sin(lt * 4)) * 30, 220, 130, 20); cc.fill(); }, d => PU(d, 1000, 640, 1.1, 1.18))],
  ]);
  fx(A('dev', 28), 'zip', -8);
  seq(29, [
    [null, V(aisle({ lit: .4, people: () => [{ O: C.mia, x: 960, y: 640, R: 50, mood: 'worried', look: [0, 6] }] }), d => PU(d, 960, 520, 1.3, 1.45))],
    ['mom', PC(C.mia, bgBus({ lit: .4 }), { mood: 'worried', R: 180 })],
    ['eat', PC(C.mia, bgBus({ lit: .4 }), { mood: 'scared', R: 190, ks: d => PU(d, 960, 560, 1.1, 1.18) })],
    ['carried', V((t, lt, d) => { nightSt(t, 0, { lit: .05, lamps: 0 }); carryGroup(t, 1300 - lt * 300, L.GY + 70, 220, C.hana, { dist: lt * 300, seed: 4, facing: -1, n: 3 }); const cc = S.c; cc.fillStyle = 'rgba(120,90,60,.35)'; cc.fillRect(-400, -400, W + 800, H + 800); }, d => PU(d, 1000, 600, 1.1, 1.15)), { tr: 'flash' }],
    ['right', HC(bgBus({ lit: .4 }), { mood: 'worried' })],
  ]);
  seq(30, [
    [null, PC(C.marisol, bgBus({ lit: .45 }), { mood: 'neutral', look: [6, 0] })],
    ['swings', V((t, lt, d) => { L.depot(t, { lit: .3 }); const u = eOut(clamp(lt / .7)); PP(t, 900, 960, 70, C.marisol, { mood: 'neutral', facing: 1 }); L.tank(S.c, [lerp(1000, 850, u), lerp(980, 830, u)], 64); }, d => PU(d, 900, 700, 1.2, 1.3))],
    ['ninety', PC(C.marisol, bgDepot({ lit: .3 }), { mood: 'happy', after: (t) => L.tank(S.c, [700, 1080], 170) })],
  ]);
  fx(A('swings', 30), 'clank', -6);
  seq(31, [
    [null, V((t, lt, d) => L.stadium(t, { tod: 'dawn', heli: [[960 + lt * 120, 360 - eIO(clamp(lt / d)) * 260, .55 - lt * .03]] }), d => PU(d, 960, 480, 1.05, 1.1))],
    ['stay', V((t, lt) => { L.roof(t, { tod: 'dawn', rail: 1 }); HR(820, 860, 60, { view: 'back' }); PP(t, 1040, 860, 52, C.dev, { back: 1 }); PP(t, 1200, 860, 38, C.mia, { back: 1 }); PP(t, 1350, 860, 54, C.marisol, { back: 1 }); L.heli(t, 1500, 240, .15); }, d => PO(d, 1000, 560, 1.12, 1))],
    ['dev', PC(C.dev, bgCity({ tod: 'dawn' }), { mood: 'worried' })],
    ['worst', HC(bgCity({ tod: 'dawn' }), { mood: 'worried', ks: d => PU(d, 960, 580, 1.05, 1.15) })],
    ['ninetynine', V((t, lt) => { P.infoBg(t, '#14080a'); P.bigText(lt, .05, '99 DAYS', 960, 480, 220, { fill: UI.key }); P.bigText(lt, .5, 'THE ONLY RIGHT ONE', 960, 700, 80); }), { tr: 'dip' }],
  ]);
  fx(P0(31), 'rumble', -14, 3);
}
