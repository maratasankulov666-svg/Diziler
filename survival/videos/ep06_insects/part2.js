// Часть 2 ep06: муравьиные дороги (32–36), ночи (37–44), Брандт (45–54), середина (55–57), запах своих (58–63).
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, spring, ell, rr, rgba, mixC, poly, glow, puff, sparks, fire, shards, hero, personDraw, crowd, ground, stage, T, UI, fmt, pill, L, P, B, C, W, H, PU, PA, PO, mk, carryGroup, bucket } from './sk.js';

export function part2(X) {
  const K = mk(X), { A, P0, PE, AT, fx, resAt, seq, dayCard, V, HC, PC, zoomBg, bgInfo, bgCity, bgDepot, bgBus, bgNest, HR, PP, walkHero, walkP, at } = K;
  const label = (lt, txt, x = 960, y = 210, bg = UI.hot) => pill(lt, .15, 99, x, y, txt, { bg, size: 58 });
  const aisle = (o = {}) => (t, lt) => L.busAisle(t, { lit: o.lit ?? .5, night: o.night, people: o.people ? o.people(t, lt) : [] });
  // проспект на рассвете с тропой (колонна поперёк кадра на линии y)
  const trailAve = (t, lt, o = {}) => { L.avenue(t, { tod: o.tod || 'dawn', metro: o.metro, cars: o.cars || [[300, '#7a2f2f', .08], [1700, '#2f4f7a', -.05]] });
    B.column(t, { y: o.y ?? 1000, L: o.L || 150, rows: 3, rowGap: 34, speed: o.speed || 140, x0: -300, x1: o.x1 ?? 2200, dir: o.dir || 1, seed: 3, carry: o.carry }); };
  const leaf = (cc, [x, y], L_) => { cc.fillStyle = '#4a8a3a'; cc.beginPath(); cc.ellipse(x + L_ * .1, y - L_ * .1, L_ * .22, L_ * .1, -.5, 0, TAU); cc.fill(); };
  const bird = (cc, [x, y], L_) => { cc.fillStyle = '#5a5a60'; cc.beginPath(); cc.ellipse(x + L_ * .1, y - L_ * .05, L_ * .18, L_ * .1, .2, 0, TAU); cc.fill(); cc.fillStyle = '#e8a020'; cc.fillRect(x + L_ * .26, y - L_ * .07, L_ * .06, L_ * .03); };
  const bike = (cc, [x, y], L_) => { cc.strokeStyle = '#c8302a'; cc.lineWidth = L_ * .02; cc.beginPath(); cc.arc(x - L_ * .1, y - L_ * .2, L_ * .14, 0, TAU); cc.arc(x + L_ * .35, y - L_ * .2, L_ * .14, 0, TAU); cc.stroke(); cc.beginPath(); cc.moveTo(x - L_ * .1, y - L_ * .2); cc.lineTo(x + L_ * .1, y - L_ * .42); cc.lineTo(x + L_ * .35, y - L_ * .2); cc.stroke(); };
  const doorP = (cc, [x, y], L_) => { cc.fillStyle = '#2f4f7a'; cc.beginPath(); cc.roundRect(x - L_ * .1, y - L_ * .6, L_ * .6, L_ * .45, L_ * .05); cc.fill(); cc.fillStyle = '#0e141c'; cc.fillRect(x, y - L_ * .55, L_ * .4, L_ * .18); };
  const depotOut = (t, x, y, w, h) => { const cc = S.c; cc.fillStyle = '#0a0e18'; cc.fillRect(x, y, w, h); };

  // ======================================== 32–36 МУРАВЬИНЫЕ ДОРОГИ
  dayCard(32, 'THE SEARCH BEGINS', 'DAY 15');
  resAt(P0(32), { day: 15, fire: 85, people: 4 });
  seq(32, [
    [null, V((t, lt, d) => { L.sky(t, 'dawn'); L.skyline(t, { col: '#2a2a3a', off: lt * 150 }); L.facades(t, { off: lt * 150, broken: true }); L.street(t, { lampsAt: null, off: lt * 150 });
      L.bus(t, 900, L.GY + 4, .85, { dist: lt * 150, crack: 1, roof: (x, y, s) => { const cc = S.c; cc.save(); cc.scale(1, 1); PP(t, x + 120, y, 34, C.dev, { mood: 'neutral' }); cc.restore(); } }); }, d => PA(d, 860, 1000, 520, 1.1))],
    ['cold', V((t, lt) => { L.sky(t, 'dawn'); L.skyline(t, { col: '#2a2a3a' }); L.facades(t, { broken: true }); L.street(t, { lampsAt: null }); B.ant(t, 1000, L.GY + 60, 260, { dist: lt * 40, seed: 5 }); puff(t, 0, 1200, L.GY + 30, { n: 10, spread: 200, life: 3, size: 30, color: '200,210,230', a: .25 }); }, d => PU(d, 1000, 700, 1.2, 1.3))],
    ['binoculars', V((t, lt) => { L.sky(t, 'dawn'); L.skyline(t, { col: '#2a2a3a' }); PP(t, 960, 1500, 160, C.dev, { mood: 'neutral', look: [0, -4] }); const cc = S.c; cc.fillStyle = '#1a1a1a'; rr(860, 810, 200, 70, 20); cc.fill(); }, d => PU(d, 960, 640, 1, 1.06))],
    ['trails', V((t, lt) => { const cc = S.c; cc.fillStyle = '#000'; cc.fillRect(-400, -400, W + 800, H + 800); cc.save(); cc.beginPath(); cc.arc(760, 540, 330, 0, TAU); cc.arc(1160, 540, 330, 0, TAU); cc.clip(); trailAve(t, lt, { y: 700, L: 90 }); cc.restore(); }, d => PU(d, 960, 540, 1, 1.05))],
  ]);
  fx(P0(32), 'amb:calm'); fx(P0(32), 'engine', -14, 4);
  seq(33, [
    [null, V((t, lt, d) => trailAve(t, lt, { y: 1000, L: 120 }), d => [[0, 960, 380, 1], [d, 960, 640, 1.15]])],
    ['river', V((t, lt) => trailAve(t, lt, { y: 900, L: 200 }), d => PU(d, 960, 760, 1.15, 1.25))],
    ['leaves', V((t, lt) => trailAve(t, lt, { y: 920, L: 240, carry: i => leaf }), d => PA(d, 800, 1100, 760, 1.3))],
    ['birds', V((t, lt) => trailAve(t, lt, { y: 920, L: 240, carry: i => i % 2 ? bird : leaf }), d => PA(d, 900, 1200, 760, 1.3))],
    ['bicycles', V((t, lt) => trailAve(t, lt, { y: 920, L: 240, carry: i => i % 3 === 0 ? bike : null }), d => PA(d, 800, 1100, 760, 1.3))],
    ['door', V((t, lt) => trailAve(t, lt, { y: 940, L: 280, carry: i => i % 4 === 1 ? doorP : null }), d => PU(d, 960, 720, 1.3, 1.4))],
  ]);
  fx(P0(33), 'clatter', -10); fx(A('river', 33), 'clatter', -6);
  resAt(P0(34), { day: 20, fire: 80 });
  seq(34, [
    [null, V((t, lt) => trailAve(t, lt, { y: 1000, L: 130, metro: 1500 }), d => PU(d, 960, 560, 1.05, 1.1))],
    ['two', V((t, lt, d) => { L.avenue(t, { tod: 'dawn', cars: [] }); carryGroup(t, lerp(200, 1500, lt / d), 990, 300, C.thief, { dist: lt * 300, seed: 6 }); }, d => PA(d, 600, 1100, 640, 1.1))],
    ['kicking', V((t, lt) => { L.avenue(t, { tod: 'dawn', cars: [] }); carryGroup(t, 900 + lt * 80, 1420, 700, C.thief, { dist: lt * 80, seed: 6, R: 100, mood: 'scared' }); }, d => PU(d, 960, 520, 1.05, 1.12)), { hits: [.05] }],
    ['follow', V((t, lt, d) => { L.sky(t, 'dawn'); L.skyline(t, { col: '#2a2a3a', off: lt * 60 }); L.facades(t, { off: lt * 60, broken: true }); L.street(t, { lampsAt: null, off: lt * 60 }); L.bus(t, 500, L.GY + 4, .7, { dist: lt * 60, crack: 1 }); carryGroup(t, 1500, L.GY + 70, 150, C.thief, { dist: lt * 60, seed: 6 }); }, d => PA(d, 900, 1000, 560, 1.05))],
    ['steps', V((t, lt, d) => { L.avenue(t, { tod: 'dawn', cars: [], metro: 960 }); const u = clamp(lt / d); const cc = S.c; cc.save(); cc.beginPath(); cc.rect(-400, -400, W + 800, L.GY + 410 + 20 * (1 - u)); cc.clip(); carryGroup(t, lerp(500, 960, u), L.GY + 30 + u * 60, 160, C.thief, { dist: lt * 100, seed: 6 }); cc.restore(); }, d => PU(d, 960, 700, 1.2, 1.35))],
    ['underground', V((t, lt) => { L.avenue(t, { tod: 'dawn', cars: [], metro: 960 }); }, d => PU(d, 960, 760, 1.5, 1.8))],
  ]);
  fx(A('kicking', 34), 'groan', -10);
  seq(35, [
    [null, V((t, lt, d) => { L.avenue(t, { tod: 'dawn', cars: [], metro: 1300 }); L.bus(t, 500, L.GY + 4, .7, { crack: 1, door: 1 }); const u = clamp(lt / d); const ph = lt * 3; PP(t, lerp(700, 1200, u), L.GY + 30 - Math.abs(Math.sin(ph * Math.PI)) * 10, 38, C.dev, { walk: ph, mood: 'scared' }); P.extinguisher(lerp(740, 1240, u), L.GY - 60, .3, .3); }, d => PA(d, 800, 1100, 600, 1.1))],
    ['twenty', V((t, lt, d) => { L.avenue(t, { tod: 'dawn', cars: [], metro: 960 }); const u = eOut(clamp(lt / 1)); const st = stage(); for (let i = 0; i < 9; i++) { const x = 760 + (i % 3) * 140 + (rnd(i, 3) - .5) * 80, y = lerp(L.GY + 20, L.GY + 80 + (i / 3 | 0) * 60, u); st.add(-y, () => B.ant(t, x, y, 150 * lerp(.4, 1, u), { dist: lt * 300, seed: i, facing: rnd(i, 2) < .5 ? 1 : -1, jaw: .8 })); } st.flush(); }, d => PU(d, 960, 760, 1.3, 1.4), { shakes: [.1] })],
    ['shoe', V((t, lt, d) => { L.avenue(t, { tod: 'dawn', cars: [], metro: 1500 }); walkP(t, lt, d, 1300, 300, L.GY + 90, 50, C.dev, { mood: 'scared' }); const sp = Math.min(lt, .6); P.sneaker(1250 - sp * 80, L.GY + 70 + (lt < .6 ? -Math.sin(lt / .6 * Math.PI) * 80 : 0), .6, lt * 4); }, d => PA(d, 1100, 700, 640, 1.1))],
    ['slams', V((t, lt) => { L.avenue(t, { tod: 'dawn', cars: [] }); L.bus(t, 700, L.GY + 4, 1.2, { crack: 1, door: 1 - eOut(clamp(lt / .25)) }); B.ant(t, 1180 - Math.min(lt, .3) * 400, L.GY + 30, 260, { facing: -1, jaw: .9, dist: lt * 300 }); }, d => PU(d, 1000, 600, 1.3, 1.35), { shakes: [.25] })],
    ['jaws', V((t, lt) => { L.avenue(t, { tod: 'dawn', cars: [] }); L.bus(t, 300, L.GY + 4, 2.2, { crack: 1 }); B.ant(t, 1280, L.GY + 40, 520, { facing: -1, jaw: .5 + .5 * Math.sin(lt * 10), head: .15 }); }, d => PU(d, 1100, 600, 1.4, 1.5))],
    ['turns', V((t, lt, d) => { L.avenue(t, { tod: 'dawn', cars: [] }); L.bus(t, 300, L.GY + 4, 2.2, { crack: 1 }); B.ant(t, 1280 + lt * 300, L.GY + 40, 520, { facing: 1, dist: lt * 300 }); }, d => PU(d, 1300, 600, 1.3, 1.25))],
  ]);
  fx(A('pour', 35), 'clatter', -2); fx(A('shoe', 35), 'step', -6); fx(A('slams', 35), 'door', -2); fx(A('slams', 35) + .25, 'thud', -4); fx(A('jaws', 35), 'tap', -2); fx(A('jaws', 35) + .4, 'tap', -4);
  seq(36, [
    [null, PC(C.marisol, bgCity({ tod: 'dawn' }), { mood: 'worried', after: (t) => L.tank(S.c, [1200, 1080], 170) })],
    ['nest', V((t, lt) => { L.avenue(t, { tod: 'dawn', cars: [], metro: 960 }); for (let i = 0; i < 3; i++) B.ant(t, 760 + i * 200, L.GY + 20, 120, { seed: i + 3, ant: 'feel', facing: i % 2 ? 1 : -1 }); label(lt, 'THE NEST', 960, 200); }, d => PU(d, 960, 700, 1.3, 1.4))],
    ['mia', V(aisle({ people: () => [{ O: C.marisol, x: 700, y: 980, R: 100, mood: 'neutral', look: [10, 4] }, { O: C.mia, x: 1220, y: 980, R: 70, mood: 'worried', look: [-8, 0] }] }), d => PU(d, 960, 640, 1.05, 1.12))],
    ['down', PC(C.mia, bgBus(), { mood: 'worried', R: 180 })],
    ['every', V((t, lt) => { L.nest(t, { kind: 'hall', dark: .3 }); B.column(t, { y: 1000, L: 160, rows: 4, rowGap: 50, speed: 160, seed: 9 }); }, d => PO(d, 960, 640, 1.2, 1))],
  ]);
  fx(A('every', 36), 'amb:nest'); fx(A('every', 36) + 2, 'amb:calm');

  // ======================================== 37–44 НОЧИ
  dayCard(37, 'FUEL RUNS LOW', 'DAY 25');
  resAt(P0(37), { day: 25, fire: 75, fuel: 8 });
  const gas = (lt, o = {}) => (t) => L.gasStation(t, { tod: 'dawn', mantis: o.m === false ? null : { x: 700, turn: o.turn || 0, strike: o.strike || 0 } });
  seq(37, [
    [null, V((t, lt) => { P.gaugeBar(560, 520, 800, 80, 8, 100, UI.hot, 'FUEL', '8%'); P.infoBg && 0; }, d => PU(d, 960, 560, 1, 1.05))],
    ['six', V((t, lt) => P.cityMap(t, lt, ['depot'], { only: ['depot', 'mall', 'central'] }))],
    ['walks', V((t, lt, d) => { gas(lt, { m: false })(t); walkP(t, lt, d, 100, 700, L.GY + 120, 44, C.marisol, { mood: 'neutral' }); L.tank(S.c, [lerp(140, 740, clamp(lt / d)), L.GY + 60], 36); walkHero(lt, d, -100, 500, L.GY + 140, 46, { mood: 'worried' }); walkP(t, lt, d, -260, 340, L.GY + 140, 42, C.dev, { mood: 'neutral' }); }, d => PA(d, 600, 900, 640, 1.1))],
    ['stops', V((t, lt) => { gas(lt, { m: false })(t); PP(t, 700, L.GY + 120, 44, C.marisol, { mood: 'scared' }); HR(500, L.GY + 140, 46, { mood: 'worried' }); PP(t, 340, L.GY + 140, 42, C.dev, { mood: 'neutral' }); }, d => PU(d, 700, 700, 1.3, 1.4))],
    ['freeze', PC(C.marisol, zoomBg(gas(0, { m: false }), 1.6, 700, 600), { mood: 'scared', look: [0, -6] }), { hits: [.05] }],
  ]);
  seq(38, [
    [null, V((t, lt) => { gas(lt)(t); PP(t, 760, L.GY + 120, 44, C.marisol, { mood: 'scared' }); HR(560, L.GY + 140, 46, { mood: 'scared' }); PP(t, 400, L.GY + 140, 42, C.dev, { mood: 'scared' }); }, d => [[0, 700, 700, 1.3], [d, 700, 400, 1.15]])],
    ['three', V((t, lt) => { L.sky(t, 'dawn'); B.mantis(t, 900, 1500, 1500, { facing: -1, turn: 0 }); }, d => PU(d, 960, 460, 1, 1.08))],
    ['walked', V((t, lt) => { gas(lt)(t); HR(560, L.GY + 140, 46, { mood: 'scared', look: [4, -6] }); }, d => PU(d, 640, 600, 1.4, 1.5))],
    ['turns', V((t, lt, d) => { L.sky(t, 'dawn'); B.mantis(t, 900, 1500, 1500, { facing: -1, turn: eIO(clamp(lt / d)) }); }, d => PU(d, 900, 300, 1.4, 1.6))],
    ['hand', V((t, lt) => { gas(lt)(t); const cc = S.c; PP(t, 1000, 1400, 150, C.dev, { mood: 'scared', look: [0, 0] }); cc.fillStyle = '#c8302a'; rr(1150, 1020 + Math.sin(lt * 2) * 10, 120, 150, 14); cc.fill(); }, d => PU(d, 1050, 800, 1.2, 1.3))],
  ]);
  fx(A('three', 38), 'heartbeat', -8);
  seq(39, [
    [null, V((t, lt) => { gas(lt, { strike: eOut(clamp(lt / .3)), turn: 1 })(t); PP(t, 820, L.GY + 120, 44, C.marisol, { mood: 'scared' }); PP(t, 600, L.GY + 140, 42, C.dev, { mood: 'scared' }); }, d => PU(d, 700, 560, 1.3, 1.35), { shakes: [.2] })],
    ['faster', V((t, lt) => { gas(lt, { strike: .7, turn: 1 })(t); PP(t, 700, L.GY + 120, 48, C.marisol, { mood: 'scared' }); L.tank(S.c, [760, L.GY + 50], 40); const cc = S.c; cc.strokeStyle = 'rgba(230,245,255,.9)'; cc.lineWidth = 12; cc.beginPath(); cc.moveTo(760, L.GY - 30); cc.quadraticCurveTo(740, 500, 690, 400 - lt * 20); cc.stroke(); puff(t, 0, 690, 420, { n: 20, spread: 160, life: 1, size: 14, color: '230,245,255', a: .6 }); PP(t, 520, L.GY + 140, 42, C.dev, { mood: 'scared' }); }, d => PU(d, 700, 560, 1.25, 1.3))],
    ['shrieks', V((t, lt) => { L.sky(t, 'dawn'); B.mantis(t, 900, 1500, 1500, { facing: -1, turn: 1, strike: .3 + .3 * Math.sin(lt * 20) }); puff(t, 0, 820, 300, { n: 30, spread: 300, life: 1.2, size: 30, color: '230,245,255', a: .5 }); }, d => PU(d, 900, 360, 1.3, 1.4), { shakes: [.05, .5] })],
    ['flips', V((t, lt, d) => { gas(lt, { m: false })(t); const u = clamp(lt / .8); const cc = S.c; cc.save(); cc.translate(700 + u * 300, L.GY - 460 - Math.sin(u * Math.PI) * 200 + u * u * 300); cc.rotate(u * 3); B.mantis(t, 0, 0, 520, { facing: -1, turn: 1 }); cc.restore(); }, d => PU(d, 900, 500, 1.05, 1.1), { shakes: [.85] })],
    ['run', V((t, lt, d) => { gas(lt, { m: false })(t); walkP(t, lt, d * .9, 800, -200, L.GY + 120, 44, C.marisol, { mood: 'scared' }); walkHero(lt, d * .8, 600, -300, L.GY + 140, 46, { k: 1.6, mood: 'scared' }); walkP(t, lt, d * .7, 450, -350, L.GY + 140, 42, C.dev, { mood: 'scared' }); }, d => PA(d, 700, 400, 600, 1.05))],
    ['doors', V((t, lt) => { L.depot(t, { lit: .3, door: 1 - eIO(clamp(lt / .8)), outside: (t, x, y, w, h) => { const cc = S.c; cc.fillStyle = '#c89070'; cc.fillRect(x, y, w, h); } }); }, d => PU(d, 960, 600, 1.1, 1.15))],
    ['laughing', PC(C.dev, bgDepot({ lit: .3 }), { mood: d => 'happy', ks: d => PU(d, 960, 600, 1, 1.05), after: (t, lt) => { const cc = S.c; cc.fillStyle = 'rgba(150,200,255,.8)'; ell(890, 560 + (lt * 120) % 200, 6, 10); cc.fill(); } })],
  ]);
  fx(P0(39), 'whoosh', -6); fx(A('faster', 39), 'spray', -2, 1.4); fx(A('shrieks', 39), 'shriek', -2); fx(A('flips', 39) + .8, 'crash', -4); fx(A('run', 39), 'steps', -6); fx(A('doors', 39), 'shutter', -4);
  // 40–42: комары
  seq(40, [
    [null, V(aisle({ lit: .05, night: .6, people: () => [{ O: C.dev, x: 1180, y: 880, R: 70, mood: 'tired', look: [-4, 4] }] }), d => PU(d, 1100, 600, 1.1, 1.18))],
    ['phone', V((t, lt) => { L.busAisle(t, { lit: 0, night: .85, people: [{ O: C.dev, x: 1180, y: 880, R: 70, mood: 'worried', look: [0, 8] }] }); const cc = S.c; cc.fillStyle = '#2a3a6a'; rr(980, 760, 420, 200, 60); cc.fill(); }, d => PU(d, 1160, 760, 1.4, 1.5))],
    ['half', V((t, lt) => { L.busAisle(t, { lit: 0, night: .85 }); const on = lt < .5; if (on) { glow(1180, 780, 420, '#cfe0ff', .7); const cc = S.c; cc.fillStyle = 'rgba(200,220,255,.25)'; cc.fillRect(-400, -400, W + 800, H + 800); } }, d => PU(d, 1160, 700, 1.3, 1.32))],
  ]);
  fx(A('half', 40), 'ping', -6);
  const T41 = P0(41);
  seq(41, [
    [null, V((t, lt) => { L.sky(t, 'night'); L.skyline(t, {}); for (let i = 0; i < 40; i++) B.mosquito(t, ((rnd(i, 3) * 2400 - lt * 300 * (1 + rnd(i, 4))) % 2600 + 2600) % 2600 - 300, 100 + rnd(i, 5) * 600, 60 + rnd(i, 6) * 80, { facing: -1, seed: i }); }, d => PU(d, 960, 400, 1.05, 1.15))],
    ['whine', HC(bgBus({ lit: .02, night: .7 }), { mood: 'scared', look: [0, -6], tint: ['#0a1020', .4] })],
    ['hit', V((t, lt) => { L.depot(t, { lit: .03 }); L.bus(t, 960, 880, .9, { crack: 1 }); for (let i = 0; i < 18; i++) B.mosquito(t, 600 + rnd(i, 7) * 800, 420 + rnd(i, 8) * 300, 110, { facing: rnd(i, 9) < .5 ? -1 : 1, seed: i, land: 1 }); }, d => PU(d, 960, 600, 1.05, 1.12), { shakes: [.05] })],
    ['bends', V((t, lt) => L.busFront(t, { outside: t => { L.depot(t, { lit: .02 }); for (let i = 0; i < 8; i++) B.mosquito(t, 300 + i * 200, 380 + rnd(i, 3) * 200, 240, { facing: -1, land: 1, seed: i }); }, lit: .02, crack: 1 + .1 * Math.sin(lt * 20) }), d => PU(d, 960, 450, 1.05, 1.1), { shakes: [.05, .5] })],
    ['needle', V((t, lt, d) => { L.busFront(t, { outside: t => L.depot(t, { lit: .02 }), lit: .03, crack: 1 }); const cc = S.c, k = eOut(clamp(lt / 1)); cc.strokeStyle = '#1a1612'; cc.lineWidth = 16; cc.beginPath(); cc.moveTo(1180, 380); cc.lineTo(1180 - k * 420, 380 + k * 260); cc.stroke(); }, d => PU(d, 1050, 480, 1.2, 1.3))],
    ['left', V((t, lt) => { L.busFront(t, { outside: t => L.depot(t, { lit: .02 }), lit: .03, crack: 1 }); const cc = S.c, a = Math.sin(lt * 2.4) * .35; cc.strokeStyle = '#1a1612'; cc.lineWidth = 16; cc.beginPath(); cc.moveTo(1180, 380); cc.lineTo(1180 - Math.cos(a) * 480, 380 + 280 + Math.sin(a) * 200); cc.stroke(); }, d => PU(d, 900, 560, 1.2, 1.25))],
    ['warmth', HC(bgBus({ lit: .02, night: .7 }), { mood: 'scared', tint: ['#0a1020', .4], after: (t, lt) => { const cc = S.c, a = Math.sin(lt * 2.4) * .3; cc.strokeStyle = '#1a1612'; cc.lineWidth = 22; cc.beginPath(); cc.moveTo(1900, 100); cc.lineTo(1300 + Math.sin(a) * 200, 380); cc.stroke(); } })],
  ]);
  fx(T41, 'amb:swarm'); fx(A('whine', 41), 'whine', -2, 3); fx(A('hit', 41), 'crash', -4); fx(A('bends', 41), 'creak', -2); fx(A('needle', 41), 'glass', -6);
  seq(42, [
    [null, V((t, lt) => L.busFront(t, { outside: t => L.depot(t, { lit: .02 }), lit: .05, crack: 1, fog: eOut(clamp(lt / .6)), fogT0: 0 }), d => PU(d, 960, 500, 1.05, 1.1), { shakes: [0] })],
    ['fills', V((t, lt) => { aisle({ lit: .1 })(t, lt); const cc = S.c; cc.fillStyle = `rgba(235,240,245,${.8})`; cc.fillRect(-400, -400, W + 800, H + 800); puff(t, 0, 960, 500, { n: 40, spread: 900, life: 3, size: 140, color: '245,248,250', a: .5 }); })],
    ['smash', V((t, lt, d) => { L.depot(t, { lit: .02, door: 0 }); const u = eIO(clamp(lt / d)); L.bus(t, lerp(400, 1700, u), 880, .9, { crack: 1, dist: u * 1300 }); if (lt > d * .55) shards(t, d * .55, 1300, 650, { n: 40, floor: 880, seed: 9, size: 30, spread: 900 }); }, d => PA(d, 900, 1200, 560, 1.05), { shakes: [d => d * .55] })],
    ['blind', V((t, lt) => { L.sky(t, 'night'); L.skyline(t, { off: lt * 600 }); L.facades(t, { off: lt * 600 }); L.street(t, { lamps: 0, off: lt * 600 }); L.bus(t, 960, L.GY + 4, .85, { dist: lt * 600, crack: 1 }); for (let i = 0; i < 6; i++) B.mosquito(t, 200 - lt * 200 + i * 60, 300 + i * 30, 120, { facing: 1, seed: i }); }, d => PA(d, 960, 1000, 560, 1.05))],
  ]);
  fx(P0(42), 'hiss', -2); fx(A('engine', 42), 'engine_start', -6); fx(A('smash', 42) + .5, 'crash', 0); fx(A('blind', 42), 'engine', -6, 4); fx(A('fades', 42), 'amb:night');
  seq(43, [
    [null, V((t, lt) => { L.roof(t, { tod: 'day' }); L.bus(t, 960, 1000, 1.1, { crack: 1, roof: (x, y, s) => PP(t, x + 250, y, 40, C.dev, { mood: 'tired', look: [0, 6] }) }); }, d => PU(d, 1100, 600, 1.2, 1.3))],
    ['mia', V((t, lt, d) => { L.roof(t, { tod: 'day' }); const u = eOut(clamp(lt / d)); L.bus(t, 960, 1000, 1.1, { crack: 1, roof: (x, y, s) => { PP(t, x + 250, y, 40, C.dev, { mood: 'tired', look: [-4, 4] }); PP(t, lerp(x - 200, x + 140, u), y, 30, C.mia, { mood: 'neutral', walk: u < 1 ? lt * 2 : null }); } }); }, d => PU(d, 1050, 600, 1.2, 1.3))],
    ['chocolate', V((t, lt) => { L.sky(t, 'day'); const cc = S.c; PP(t, 700, 1500, 160, C.dev, { mood: 'tired', look: [8, 4] }); PP(t, 1250, 1500, 120, C.mia, { mood: 'neutral', look: [-8, 0] }); P.chocolate(lerp(1150, 950, eOut(clamp(lt / .8))), 850, 1, 0, 1); }, d => PU(d, 960, 640, 1, 1.05))],
    ['say', V((t, lt) => { L.sky(t, 'day'); PP(t, 700, 1500, 160, C.dev, { mood: 'relieved', look: [8, 4] }); PP(t, 1250, 1500, 120, C.mia, { mood: 'neutral', look: [-8, 0] }); }, d => PU(d, 960, 600, 1.05, 1.12))],
  ]);
  fx(A('chocolate', 43), 'crunch', -10);
  resAt(A('thirty', 44), { day: 30, fire: 70 });
  seq(44, [
    [null, V((t, lt) => { L.roof(t, { tod: 'night', park: 1, rail: 1 }); B.fireflies(t, -200, 560, 2300, 300, { n: 60, k: .6 }); }, d => PU(d, 960, 560, 1.05, 1.1))],
    ['thousands', V((t, lt) => { L.roof(t, { tod: 'night', park: 1, rail: 1 }); B.fireflies(t, -400, 300, 2700, 560, { n: 220, k: 1, size: 1.3 }); PP(t, 700, 960, 40, C.mia, { back: 1 }); HR(900, 960, 46, { view: 'back' }); PP(t, 1100, 960, 42, C.dev, { back: 1 }); }, d => PO(d, 960, 560, 1.15, 1))],
    ['headlight', V((t, lt) => { L.sky(t, 'night'); B.firefly(t, 960 + Math.sin(lt) * 60, 520, 500, {}); }, d => PU(d, 960, 520, 1, 1.08))],
    ['waves', V((t, lt) => { L.roof(t, { tod: 'night', park: 1, rail: 1 }); B.fireflies(t, -400 + Math.sin(lt * .5) * 200, 400, 2700, 400, { n: 260, k: 1, size: 1.1 }); }, d => PA(d, 700, 1200, 560, 1.05))],
    ['laughs', PC(C.mia, (t) => { L.sky(t, 'night'); B.fireflies(t, -400, 100, 2700, 800, { n: 120, k: 1, size: 1.4 }); }, { mood: 'happy', R: 190 })],
    ['remember', HC((t) => { L.sky(t, 'night'); B.fireflies(t, -400, 100, 2700, 800, { n: 90, k: .9, size: 1.4 }); }, { mood: 'happy', tint: ['#1a3a10', .2] })],
  ]);
  fx(P0(44), 'amb:calm'); fx(A('laughs', 44), 'sparkle', -10);

  // ======================================== 45–54 БРАНДТ
  dayCard(45, 'THE STING', 'DAY 40');
  resAt(P0(45), { day: 40, fire: 60 });
  seq(45, [
    [null, V((t, lt, d) => { L.roof(t, { tod: 'day' }); L.bus(t, 960, 1000, 1.1, { crack: 1, roof: (x, y) => PP(t, x + 100, y, 40, C.marisol, { mood: 'neutral', look: [0, 6] }) }); const u = clamp(lt / d); B.wasp(t, lerp(2000, 1350, eOut(u)), lerp(200, 560, eOut(u)), 400, { facing: -1 }); }, d => PU(d, 1100, 560, 1.1, 1.2))],
    ['sting', V((t, lt) => { L.sky(t, 'day'); PP(t, 900, 1600, 180, C.marisol, { mood: 'scared' }); B.wasp(t, 1400, 640, 900, { facing: -1, sting: 1, tilt: -.3 }); }, d => PU(d, 1000, 600, 1.1, 1.2), { shakes: [.05] })],
    ['crowbar', V((t, lt) => { L.roof(t, { tod: 'day' }); L.bus(t, 960, 1000, 1.1, { crack: 1, roof: (x, y) => { PP(t, x + 100, y, 40, C.marisol, { mood: 'scared', reach: 1 }); const cc = S.c; cc.strokeStyle = '#8a1a1a'; cc.lineWidth = 8; cc.beginPath(); const a = Math.sin(lt * 14) * .8; cc.moveTo(x + 130, y - 120); cc.lineTo(x + 130 + Math.cos(a - .8) * 140, y - 120 + Math.sin(a - .8) * 140); cc.stroke(); } }); }, d => PU(d, 1100, 560, 1.3, 1.35), { shakes: [.2, .5] })],
    ['tarmac', V((t, lt, d) => { L.roof(t, { tod: 'day' }); PP(t, 900, 920 + eOut(clamp(lt / 1.5)) * 40, 60, C.marisol, { mood: 'tired' }); }, d => PU(d, 900, 660, 1.3, 1.4))],
    ['well', PC(C.marisol, t => L.roof(t, { tod: 'day' }), { mood: 'tired', look: [0, 4] })],
  ]);
  fx(A('sting', 45), 'wasp', -2, 1.2); fx(A('sting', 45) + .3, 'hit', -2); fx(A('crowbar', 45), 'clank', -2); fx(A('crowbar', 45) + .4, 'crack', -2);
  seq(46, [
    [null, V(aisle({ lit: .4, people: () => [{ O: C.marisol, x: 960, y: 1000, R: 100, mood: 'tired', after: () => { const cc = S.c; cc.fillStyle = '#3a1a2a'; ell(1060, 700, 50, 40); cc.fill(); } }] }), d => PU(d, 960, 640, 1.15, 1.25))],
    ['antibiotics', V((t, lt) => { P.infoBg(t, '#0e1a14'); const cc = S.c; cc.fillStyle = '#f4f4f4'; rr(760, 420, 400, 260, 20); cc.fill(); cc.fillStyle = '#2a8a5a'; cc.fillRect(760, 500, 400, 60); T('ANTIBIOTICS', 960, 540, 56, { shadow: false }); }, d => PU(d, 960, 540, 1, 1.08))],
    ['pharmacy', V((t, lt) => P.cityMap(t, lt, ['mall'], { only: ['depot', 'mall', 'central'] }))],
    ['riverside', V((t, lt) => L.mall(t, { tod: 'dusk' }), d => PO(d, 960, 540, 1.15, 1))],
  ]);
  seq(47, [
    [null, V((t, lt) => { L.mallInside(t, {}); PP(t, 960, 1000, 120, C.brandt, { mood: 'neutral' }); label(lt, 'BRANDT, EX-COP', 960, 180, '#2a2e36'); }, d => PU(d, 960, 640, 1.05, 1.1))],
    ['forty', V((t, lt) => { L.mallInside(t, {}); const g = ground({ horizon: 500, y0: 1080, s0: 1 }); crowd(t, g, 40, { n: 40, band: [620, 1060], xRange: [-200, 2100], seed: 4, sex: 'mix' }); }, d => PA(d, 800, 1100, 560, 1.05))],
    ['shutters', V((t, lt) => L.mall(t, { tod: 'dusk' }), d => PU(d, 960, 640, 1.3, 1.4))],
    ['ants', V((t, lt) => { L.mall(t, { tod: 'dusk' }); B.column(t, { y: 1020, L: 110, speed: 120, x0: -300, x1: 2200, seed: 5 }); }, d => PU(d, 960, 640, 1.05, 1.1))],
    ['emptied', V((t, lt) => { L.sky(t, 'dusk'); L.skyline(t, { col: '#120e18' }); L.facades(t, { broken: true }); L.street(t, { lampsAt: null }); carryGroup(t, 1300 - lt * 200, L.GY + 70, 160, C.thief, { dist: lt * 200, seed: 8, facing: -1 }); }, d => PA(d, 1000, 800, 560, 1.05))],
    ['never', V((t, lt) => L.mall(t, { tod: 'dusk' }), d => PU(d, 960, 400, 1.1, 1.2)), { hits: [.05] }],
  ]);
  fx(P0(47), 'amb:crowd');
  const brandtTable = (o = {}) => (t, lt) => { L.mallInside(t, { table: 960 }); PP(t, 1260, 1000, 110, C.brandt, { mood: 'neutral', look: [-8, 0], facing: -1 }); HR(640, 1020, 100, { view: 'side', facing: 1, mood: o.mood || 'worried' });
    const cc = S.c; cc.fillStyle = '#f4f4f4'; rr(900, 680, 120, 60, 8); cc.fill(); cc.fillStyle = '#2a8a5a'; cc.fillRect(900, 700, 120, 16); if (o.hand) { cc.fillStyle = C.brandt.skin; ell(990, 690, 34, 22); cc.fill(); cc.strokeStyle = '#000'; cc.lineWidth = 3; cc.stroke(); } };
  seq(48, [
    [null, V((t, lt) => { L.mallInside(t, {}); PP(t, 1100, 980, 90, C.brandt, { mood: 'neutral', look: [-8, 0], facing: -1 }); HR(760, 1000, 90, { view: 'side', mood: 'worried' }); }, d => PU(d, 960, 640, 1.05, 1.1))],
    ['bed', V((t, lt) => { L.mallInside(t, {}); const cc = S.c; cc.fillStyle = '#f0f0f0'; rr(600, 880, 700, 80, 12); cc.fill(); PP(t, 820, 900, 60, C.marisol, { mood: 'tired', lean: -1.4 }); }, d => PU(d, 960, 760, 1.2, 1.3))],
    ['table', V(brandtTable(), d => PU(d, 960, 660, 1.15, 1.25))],
    ['keeps', V(brandtTable({ hand: 1 }), d => PU(d, 960, 700, 1.6, 1.8))],
  ]);
  seq(49, [
    [null, PC(C.brandt, zoomBg(t => L.mallInside(t, {}), 1.5), { mood: 'neutral' })],
    ['week', V((t, lt) => { P.infoBg(t, '#14100c'); for (let i = 0; i < 7; i++) T(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][i], 360 + i * 200, 400, 54); const cc = S.c; cc.strokeStyle = UI.hot; cc.lineWidth = 10; ell(360 + 6 * 200, 400, 90, 60); cc.stroke(); PP(t, 360 + 6 * 200, 760, 60, C.thief, { mood: 'scared' }); P.bigText(lt, .3, 'ONE PERSON A WEEK', 960, 960, 70, { fill: UI.hot }); })],
    ['sick', V((t, lt) => { P.infoBg(t, '#14100c'); PP(t, 560, 900, 70, C.nurse, { mood: 'tired' }); T('SICK', 560, 300, 70); if (lt > .5) { PP(t, 960, 900, 70, { ...C.marisol, hair: '#f0f0f0' }, { mood: 'worried' }); T('OLD', 960, 300, 70); } if (lt > 1) { PP(t, 1360, 900, 70, C.thief, { mood: 'scared' }); T('TROUBLE', 1360, 300, 70, { fill: UI.hot }); } })],
    ['outside', V((t, lt) => { L.sky(t, 'night'); L.skyline(t, {}); L.street(t, { lampsAt: null }); PP(t, 960, L.GY + 70, 60, C.thief, { mood: 'scared' }); B.column(t, { y: L.GY + 180, L: 160, speed: 120, seed: 4 }); }, d => PU(d, 960, 700, 1.1, 1.2))],
    ['tonight', V((t, lt) => { L.mallInside(t, {}); PP(t, 960, 1000, 120, C.thief, { mood: 'scared', look: [0, 6] }); label(lt, 'STOLE FOOD', 960, 200, '#2a2e36'); }, d => PU(d, 960, 640, 1.1, 1.18))],
    ['medicine', V(brandtTable({ hand: 1, mood: 'worried' }), d => PU(d, 960, 700, 1.3, 1.45))],
  ]);
  seq(50, [
    [null, V((t, lt) => { L.mall(t, { tod: 'night', light: 1 }); }, d => PO(d, 960, 540, 1.15, 1))],
    ['feeds', V((t, lt, d) => { L.sky(t, 'night'); L.skyline(t, {}); L.street(t, { lampsAt: null }); carryGroup(t, lerp(1500, 400, lt / d), L.GY + 90, 200, C.thief, { dist: lt * 300, seed: 3, facing: -1 }); }, d => PA(d, 1100, 800, 600, 1.05))],
    ['safe', V((t, lt) => { L.mallInside(t, {}); const cc = S.c; cc.fillStyle = 'rgba(0,0,20,.5)'; cc.fillRect(-400, -400, W + 800, H + 800); const g = ground({ horizon: 500, y0: 1080, s0: 1 }); crowd(t, g, 40, { n: 30, band: [700, 1060], xRange: [-200, 2100], seed: 6, sex: 'mix', mood: 'tired' }); }, d => PU(d, 960, 640, 1.05, 1.1))],
  ]);
  seq(51, [
    [null, V((t, lt) => P.questionCard(t, lt, 'WHAT WOULD YOU DO?', [
      { label: 'GIVE THE THIEF', draw: t => personDraw(t, 0, 200, 70, C.thief, { mood: 'scared' }) }, { label: 'LET MARISOL DIE', draw: t => personDraw(t, 0, 200, 70, C.marisol, { mood: 'tired' }) }], { foot: 'TELL ME IN THE COMMENTS. BE HONEST.' }))],
  ]);
  fx(P0(51), 'pop', -8);
  seq(52, [
    [null, V((t, lt) => { L.mallInside(t, {}); const cc = S.c; cc.fillStyle = '#f0f0f0'; rr(600, 880, 700, 80, 12); cc.fill(); PP(t, 820, 900, 60, C.marisol, { mood: 'tired', lean: -1.4 }); }, d => PU(d, 860, 760, 1.4, 1.5))],
    ['shakes', PC(C.marisol, zoomBg(t => L.mallInside(t, {}), 1.5), { mood: 'tired', look: (lt => [Math.sin(lt * 6) * 8, 4]) })],
    ['dare', PC(C.marisol, zoomBg(t => L.mallInside(t, {}), 1.5), { mood: 'worried', ks: d => PU(d, 960, 560, 1.1, 1.2) })],
  ]);
  seq(53, [
    [null, HC(zoomBg(t => L.mallInside(t, {}), 1.5), { mood: 'neutral' }), { hits: [.05] }],
    ['shrugs', PC(C.brandt, zoomBg(t => L.mallInside(t, {}), 1.5), { mood: 'neutral', look: [6, -2] })],
    ['thief', V((t, lt, d) => { L.sky(t, 'night'); L.skyline(t, { off: lt * 400 }); L.facades(t, { off: lt * 400 }); L.street(t, { lamps: 0, off: lt * 400 }); L.bus(t, 960, L.GY + 4, .85, { dist: lt * 400, crack: 1, pax: [[-.3, C.thief, 'scared']] }); }, d => PA(d, 960, 1000, 560, 1.05))],
    ['runs', V((t, lt, d) => { L.sky(t, 'night'); L.skyline(t, {}); L.street(t, { lampsAt: null }); L.bus(t, 500, L.GY + 4, .8, { crack: 1, door: 1 }); walkP(t, lt, d, 760, 1900, L.GY + 90, 46, C.thief, { mood: 'scared' }); }, d => PA(d, 900, 1100, 600, 1.05))],
  ]);
  fx(A('runs', 53), 'steps', -10);
  seq(54, [
    [null, V(aisle({ lit: .25, people: () => [{ O: C.marisol, x: 960, y: 760, R: 70, mood: 'tired', lean: -1.3 }, { O: C.mia, x: 1180, y: 880, R: 60, mood: 'worried', look: [-8, 2] }] }), d => PU(d, 1000, 560, 1.2, 1.3)), { tr: 'dip' }],
    ['hand', V((t, lt) => { L.sky(t, 'night'); const cc = S.c; cc.fillStyle = '#1a1c22'; cc.fillRect(-400, -400, W + 800, H + 800); cc.fillStyle = C.marisol.skin; ell(860, 560, 110, 70); cc.fill(); cc.fillStyle = C.mia.skin; ell(1040, 560, 80, 54); cc.fill(); cc.strokeStyle = '#000'; cc.lineWidth = 5; ell(860, 560, 110, 70); cc.stroke(); ell(1040, 560, 80, 54); cc.stroke(); }, d => PU(d, 960, 560, 1, 1.08))],
    ['family', PC(C.marisol, bgBus({ lit: .2 }), { mood: 'tired', look: [0, 4] })],
    ['smell', V((t, lt) => { P.infoBg(t, '#0a0808'); P.bigText(lt, .05, '"SMELL LIKE FAMILY,', 960, 460, 96, { fill: UI.key }); P.bigText(lt, .6, 'AND YOU\'RE FAMILY."', 960, 600, 96, { fill: UI.key }); })],
    ['understand', HC(bgBus({ lit: .2 }), { mood: 'tired' }), { out: 'dip' }],
  ]);
  resAt(A('dies', 54), { people: 3 }); fx(A('dies', 54), 'heartbeat', -12);

  // ======================================== 55–57 СЕРЕДИНА: МИЮ ЗАБРАЛИ
  dayCard(55, 'NINE NIGHTS LATER', 'DAY 50');
  resAt(P0(55), { day: 50, fire: 50 });
  seq(55, [
    [null, HC(bgDepot({ lit: .1 }), { mood: 'tired', look: [0, 0] })],
    ['door', V((t, lt) => { L.depot(t, { lit: .1 }); L.bus(t, 960, 880, .9, { crack: 1, facing: -1, door: 1 }); }, d => PU(d, 700, 640, 1.3, 1.4))],
    ['blanket', V((t, lt) => { L.depot(t, { lit: .1 }); const cc = S.c; cc.fillStyle = '#f2a3c4'; cc.beginPath(); cc.moveTo(700, 960); cc.quadraticCurveTo(900, 900, 1200, 970); cc.lineTo(1150, 1010); cc.lineTo(720, 1000); cc.fill(); }, d => PU(d, 960, 900, 1.5, 1.6))],
    ['boot', V((t, lt) => { L.depot(t, { lit: .15 }); const cc = S.c; for (let i = 0; i < 6; i++) { cc.save(); cc.translate(500 + i * 220, 980 + (i % 2) * 40); cc.rotate(-.1); cc.fillStyle = 'rgba(20,16,12,.6)'; rr(-50, -22, 100, 44, 20); cc.fill(); cc.restore(); } }, d => PA(d, 700, 1200, 900, 1.5))],
    ['big', V((t, lt) => { L.depot(t, { lit: .15 }); const cc = S.c; cc.save(); cc.translate(960, 960); cc.fillStyle = 'rgba(20,16,12,.7)'; rr(-140, -60, 280, 120, 50); cc.fill(); cc.restore(); }, d => PU(d, 960, 900, 2, 2.2))],
    ['sock', V((t, lt) => { L.avenue(t, { tod: 'dawn', cars: [] }); B.column(t, { y: 1000, L: 130, rows: 2, rowGap: 30, speed: 140, seed: 7 }); P.sock(960, 900, 1.3, .4); }, d => [[0, 960, 600, 1], [d, 960, 860, 2.2]])],
  ]);
  fx(A('door', 55), 'creak', -6); fx(A('sock', 55), 'hit', -8);
  seq(56, [
    [null, PC(C.brandt, zoomBg(t => L.mallInside(t, {}), 1.5), { mood: 'neutral', look: [6, 0], tint: ['#000', .3] }), { tr: 'flash' }],
    ['small', V((t, lt, d) => { L.sky(t, 'night'); L.skyline(t, {}); L.street(t, { lampsAt: null }); walkP(t, lt, d, 600, 1300, L.GY + 90, 60, C.brandt, { mood: 'neutral' }); const x = lerp(600, 1300, clamp(lt / d)); PP(t, x + 70, L.GY + 40, 34, C.mia, { mood: 'scared', lean: -.4 }); }, d => PA(d, 800, 1100, 600, 1.1))],
    ['gave', V((t, lt, d) => { L.sky(t, 'night'); L.skyline(t, {}); L.street(t, { lampsAt: null }); carryGroup(t, lerp(1600, 600, lt / d), L.GY + 90, 200, C.mia, { dist: lt * 300, seed: 9, facing: -1, R: 26 }); }, d => PA(d, 1100, 800, 600, 1.1))],
  ]);
  seq(57, [
    [null, V((t, lt) => P.subscribeCard(t, lt))],
    ['fifty', V((t, lt) => P.fireCount(t, lt, 50, 50, { top: 'THE ARMY BURNS THE CITY IN' }))],
    ['bottom', V((t, lt) => { L.nest(t, { kind: 'people', dark: .75, lights: [[960, 640, 360, '#ff8a3a']] }); PP(t, 960, 900, 40, C.mia, { mood: 'scared' }); }, d => PO(d, 960, 700, 1.6, 1.2)), { tr: 'dip' }],
  ]);
  fx(P0(57), 'pop', -6); fx(A('bottom', 57), 'amb:nest');

  // ======================================== 58–63 ЗАПАХ СВОИХ
  seq(58, [
    [null, PC(C.dev, bgDepot({ lit: .25 }), { mood: 'scared', look: [0, 0] })],
    ['notebook', V((t, lt, d) => P.notebookPage(t, lt, 960, 560, 1, [['Cockroaches - boric acid', -400, -260], ['Wasps - at night only', -400, -180], ['Termites - heat', -400, -100], ['Bed bugs - steam', -400, -20]], clamp(lt / (d * .7))), d => PU(d, 960, 560, 1, 1.05))],
    ['last', V((t, lt, d) => P.notebookPage(t, lt, 960, 560, 1, [['ANTS KNOW THEIR SISTERS', 20, -240, '#8a1a1a'], ['BY SMELL.', 20, -170, '#8a1a1a'], ['CRUSH A DEAD ONE.', 20, -60], ['COVER YOURSELF.', 20, 20], ['THEY\'LL WALK', 20, 120], ['RIGHT PAST YOU.', 20, 190]], clamp(lt / (d * .85)), { rot: -.04, under: [20, 210, 380], underK: clamp(lt / d * 1.2 - .2) }), d => [[0, 1200, 500, 1.1], [d, 1200, 540, 1.35]])],
  ]);
  for (let i = 0; i < 4; i++) fx(A('crush', 58) - 1 + i * .5, 'pen', -12);
  seq(59, [
    [null, V((t, lt, d) => { L.avenue(t, { tod: 'day', cars: [[1500, '#7a2f2f', .1]] }); walkHero(lt, d, 200, 700, L.GY + 120, 46, { mood: 'neutral' }); walkP(t, lt, d, 40, 540, L.GY + 120, 42, C.dev, { mood: 'worried' }); }, d => PA(d, 600, 800, 600, 1.1))],
    ['dead', V((t, lt) => { L.avenue(t, { tod: 'day', cars: [] }); const cc = S.c; cc.save(); cc.translate(1000, L.GY + 120); cc.scale(1, -1); B.ant(t, 0, 0, 300, { seed: 2, jaw: 1 }); cc.restore(); HR(600, L.GY + 140, 46, { mood: 'worried' }); }, d => PU(d, 900, 760, 1.3, 1.4))],
    ['drag', V((t, lt, d) => { L.depot(t, { lit: .3, door: 1, outside: (t, x, y, w, h) => { const cc = S.c; cc.fillStyle = '#d8c8a8'; cc.fillRect(x, y, w, h); } }); const x = lerp(1500, 900, clamp(lt / d)); const cc = S.c; cc.save(); cc.translate(x, 960); cc.scale(1, -1); B.ant(t, 0, 0, 300, { seed: 2, jaw: 1 }); cc.restore(); walkHero(lt, d, 1300, 700, 980, 50, { mood: 'tired', armR: [-1.4, .2] }); }, d => PA(d, 1100, 900, 640, 1.1))],
    ['throws', PC(C.dev, bgDepot({ lit: .3 }), { mood: 'scared', after: (t) => { const cc = S.c; cc.fillStyle = 'rgba(120,180,60,.2)'; cc.fillRect(-400, -400, W + 800, H + 800); } })],
    ['crack', V((t, lt) => { L.depot(t, { lit: .3 }); const cc = S.c; cc.save(); cc.translate(960, 960); cc.scale(1, -1); B.ant(t, 0, 0, 420, { seed: 2, jaw: 1 }); cc.restore(); puff(t, .1, 900, 900, { n: 30, spread: 300, life: 2, size: 30, color: '140,170,80', a: .45 }); }, d => PU(d, 960, 800, 1.3, 1.45)), { hits: [.1] }],
    ['vinegar', HC(bgDepot({ lit: .3 }), { mood: 'scared', after: (t) => { const cc = S.c; cc.fillStyle = 'rgba(120,170,60,.25)'; cc.fillRect(-400, -400, W + 800, H + 800); } })],
  ]);
  fx(A('drag', 59), 'cloth', -6); fx(A('crack', 59), 'crack', -2); fx(A('throws', 59), 'cough', -6);
  seq(60, [
    [null, V((t, lt) => { L.depot(t, { lit: .25 }); P.radio(t, lt, 960, 640, .9, { talk: 0 }); HR(600, 1000, 70, { mood: 'worried', view: 'side' }); }, d => PU(d, 900, 600, 1.1, 1.15))],
    ['alive', HC(bgDepot({ lit: .25 }), { mood: 'worried' })],
    ['noted', V((t, lt) => { L.depot(t, { lit: .25 }); P.radio(t, lt, 960, 640, 1, { talk: 1 }); T('"NOTED."', 960, 200, 90, { fill: UI.key }); }, d => PU(d, 960, 520, 1.2, 1.3))],
    ['schedule', V((t, lt) => P.fireCount(t, lt, 50, 50, { top: 'THE SCHEDULE DOESN\'T CHANGE' }))],
    ['you', HC(bgDepot({ lit: .25 }), { mood: 'neutral', ks: d => PU(d, 960, 560, 1.15, 1.25) }), { hits: [.05] }],
  ]);
  fx(P0(60), 'radio', -4); fx(A('noted', 60), 'radio', -6);
  // 61–62: проверка на тропе
  dayCard(61, 'THE TEST', 'DAY 90');
  resAt(P0(61), { day: 90, fire: 10, people: 2 });
  seq(61, [
    [null, V((t, lt) => { L.depot(t, { lit: .3 }); HR(960, 980, 90, { mood: 'worried', armL: [2.4, .6], armR: [-2.4, -.6], tint: ['#4a5a1a', .25] }); }, d => PU(d, 960, 640, 1.1, 1.18))],
    ['trail', V((t, lt, d) => { L.avenue(t, { tod: 'dawn', cars: [] }); B.column(t, { y: 1020, L: 160, rows: 2, rowGap: 40, speed: 150, seed: 2 }); walkHero(lt, d, 600, 900, L.GY + 120, 44, { mood: 'worried', tint: ['#4a5a1a', .25] }); }, d => PU(d, 900, 640, 1.1, 1.2))],
    ['stops', V((t, lt) => { L.avenue(t, { tod: 'dawn', cars: [] }); HR(800, 1000, 80, { mood: 'scared', breath: 0, tint: ['#4a5a1a', .25] }); B.ant(t, 1200, 1000, 520, { facing: -1, ant: 'feel', head: .4 }); }, d => PU(d, 1000, 640, 1.15, 1.25))],
    ['antennae', V((t, lt) => { L.sky(t, 'dawn'); L.heroBust(t, { mood: 'scared', x: 700, y: H + 520, tint: ['#4a5a1a', .2] }); B.ant(t, 1800, 1500, 1500, { facing: -1, ant: 'feel', head: .5 + Math.sin(lt * 2) * .1 }); }, d => PU(d, 900, 520, 1.05, 1.12))],
    ['screaming', HC(t => L.sky(t, 'dawn'), { mood: 'scared', tint: ['#4a5a1a', .2], after: (t, lt) => { const cc = S.c; cc.strokeStyle = '#141010'; cc.lineWidth = 14; cc.beginPath(); cc.moveTo(1920, 200); cc.quadraticCurveTo(1500, 250 + Math.sin(lt * 4) * 40, 1200, 500 + Math.sin(lt * 3) * 60); cc.stroke(); } })],
    ['freeze', V((t, lt) => { P.infoBg(t, '#0e140a'); P.bigText(lt, .05, 'RULE ONE. FREEZE.', 960, 540, 140, { fill: UI.key }); })],
  ]);
  fx(A('stops', 61), 'heartbeat', -6); fx(A('antennae', 61), 'clatter', -12);
  seq(62, [
    [null, V((t, lt, d) => { L.avenue(t, { tod: 'dawn', cars: [] }); HR(800, 1000, 80, { mood: 'scared', breath: 0, tint: ['#4a5a1a', .25] }); B.ant(t, 1200 + eIO(clamp(lt / d)) * 900, 1000, 520, { facing: 1, dist: lt * 300 }); }, d => PU(d, 1000, 640, 1.15, 1.2))],
    ['next', V((t, lt) => { L.avenue(t, { tod: 'dawn', cars: [] }); B.column(t, { y: 980, L: 260, speed: 180, x0: -300, x1: 760, seed: 6 }); HR(960, 1000, 70, { mood: 'scared', breath: 0, tint: ['#4a5a1a', .25] }); B.column(t, { y: 1020, L: 260, speed: 180, x0: 1160, x1: 2300, seed: 7 }); }, d => PU(d, 960, 640, 1.1, 1.15))],
    ['water', V((t, lt) => { L.avenue(t, { tod: 'dawn', cars: [] }); const st = stage(); for (let r = 0; r < 4; r++) { const y = 900 + r * 50; for (let i = 0; i < 9; i++) { const x = ((lt * 200 + i * 280 + r * 70) % 2500) - 300, dx = x - 960, bend = Math.abs(dx) < 260 ? (260 - Math.abs(dx)) * (r < 2 ? -1 : 1) * .4 : 0; st.add(-(y + bend), () => B.ant(t, x, y + bend, 150, { dist: lt * 200 + i * 40, seed: i + r * 9 })); } }
      st.add(-960, () => HR(960, 960, 60, { mood: 'neutral', breath: 0, tint: ['#4a5a1a', .25] })); st.flush(); }, d => [[0, 960, 500, 1.0], [d, 960, 640, 1.15]])],
    ['cares', HC(t => L.sky(t, 'dawn'), { mood: 'relieved', tint: ['#4a5a1a', .2] })],
  ]);
  fx(P0(62), 'clatter', -8);
  dayCard(63, 'ONE NIGHT LEFT', 'DAY 98');
  resAt(P0(63), { day: 98, fire: 2 });
  seq(63, [
    [null, V((t, lt) => { L.depot(t, { lit: .25 }); P.radio(t, lt, 960, 640, 1, { talk: 1 }); T('"BOMBERS AT DAWN, DAY 100."', 960, 180, 72, { fill: UI.hot }); }, d => PU(d, 960, 520, 1.1, 1.2))],
    ['night', V((t, lt) => P.fireCount(t, lt, 2, 1, { top: 'ONE NIGHT' }))],
    ['dev', V((t, lt) => { L.avenue(t, { tod: 'night', cars: [], metro: 1300 }); L.bus(t, 700, L.GY + 4, .8, { crack: 1, interior: .1, roof: null }); PP(t, 1000, L.GY + 60, 46, C.dev, { mood: 'worried' }); }, d => PU(d, 900, 600, 1.1, 1.2))],
    ['five', V((t, lt) => { L.sky(t, 'night'); P.clock(t, lt, 960, 540, 1.6, '5:00', { col: '#ffd23f' }); P.bigText(lt, .2, 'NOT OUT BY FIVE? HE DRIVES.', 960, 860, 70, { fill: UI.key }); }, d => PU(d, 960, 540, 1, 1.08))],
  ]);
}
