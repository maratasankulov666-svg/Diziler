// Часть 2 ep05: оползень и Правило 1 (32–37), вода и родник (38–43), мир меняется (44–50), выбор (51–55), маяк и свет внизу (56–63).
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, poly, glow, puff, sparks, fire, beam, stars, hero, armTo, personDraw, crowd, ground, stage, T, UI, fmt, pill, flat, walkPose, L, P, W, H, PU, PA, PO, mk } from './sk.js';
import { notebook } from '../../engine2/airport.js';

export function part2(X) {
  const K = mk(X), { A, P0, PE, AT, fx, resAt, seq, dayCard, V, HC, PC, bgHarb, bgVista, bgNight, bgInfo, HR, PP, walkHero, walkP, sunk, zoomBg } = K;
  const C = L.CAST;
  const brush = (cc, [x, y], R) => { cc.strokeStyle = '#5a3a22'; cc.lineWidth = R * .14; cc.beginPath(); cc.moveTo(x, y); cc.lineTo(x + R * .5, y - R * .7); cc.stroke(); cc.fillStyle = '#f4f2ea'; cc.beginPath(); cc.ellipse(x + R * .58, y - R * .82, R * .12, R * .2, .6, 0, TAU); cc.fill(); };
  const lampProp = (on) => (cc, [x, y], R) => { cc.fillStyle = '#2a2d33'; cc.strokeStyle = '#16181d'; cc.lineWidth = R * .06; cc.beginPath(); cc.roundRect(x - R * .4, y - R * .6, R * .8, R * .7, R * .1); cc.fill(); cc.stroke(); cc.fillStyle = on ? '#fff6d0' : '#6a6a5a'; cc.beginPath(); cc.arc(x, y - R * .25, R * .28, 0, TAU); cc.fill(); };
  // ======================================== 32–37 ОПОЛЗЕНЬ И ПРАВИЛО 1
  dayCard(32, 'FIVE FISHERMEN', 'DAY 12', 'SEA −120 M');
  resAt(P0(32), { day: 12, sea: 120, people: 2820 }); fx(P0(32), 'amb:wind'); fx(P0(32), 'mus', .4);
  const five = (t, lt, d, o = {}) => L.descent(t, { kind: 'ridges', tod: o.tod || 'day', add: () => { for (let i = 0; i < 5; i++) { const x0 = 300 + i * 120, x = x0 + lt * 40; PP(t, x, 640 + i * 18 + lt * 6, 22 + i * 1.5, [C.fish1, C.fish2, C.old, C.fish1, C.fish2][i], { walk: lt * 1.4 + i * .3, facing: 1 }); } } });
  seq(32, [
    [null, V((t, lt, d) => five(t, lt, d), d => PA(d, 600, 900, 620, 1.3))],
    ['sea', V((t) => L.vista(t, { sea: 120 }), d => PU(d, 960, 600, 1.1, 1.3))],
    ['puddles', V((t) => L.harbour(t, { sea: 120, fish: 1, gullsN: 4 }), d => PU(d, 900, 860, 1.9, 2.1))],
  ]);
  seq(33, [
    [null, V((t, lt, d) => P.slideDiagram(t, lt, clamp(lt / d) * .35))],
    ['engineers', V((t, lt, d) => { P.slideDiagram(t, lt, .35 + .65 * clamp(lt / d)); P.bigText(lt, .2, 'RAPID DRAWDOWN', 960, 160, 80, { fill: UI.hot }); })],
    ['banks', V((t, lt, d) => P.slideDiagram(t, lt, 1))],
  ]);
  const slide = (t, lt, d, k) => { L.vista(t, { sea: 120, tod: 'dusk', hz: 300 }); const c = S.c, m = eIO(clamp(k));
    c.fillStyle = '#6a5e4c'; poly([[-400, 560], [2400, 560], [2400, 1400], [-400, 1400]]); c.fill();
    c.save(); c.translate(0, m * 420); c.fillStyle = '#857456'; poly([[200, 560], [1700, 560], [1900, 1100], [0, 1100]]); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 4; c.stroke();
    for (let i = 0; i < 5; i++) PP(t, 500 + i * 180, 700 + i * 20, 24, [C.fish1, C.fish2, C.old, C.fish1, C.fish2][i], { mood: k > .05 ? 'scared' : 'neutral', lean: m * .4 }); c.restore();
    if (k > 0) puff(t, t - lt, 960, 900, { n: 40, spread: 1400, up: .5, life: 3, size: 90, a: .5, color: '170,150,120', seed: 3 }); };
  seq(34, [
    [null, V((t, lt, d) => slide(t, lt, d, (lt - .6) / 2), d => PU(d, 960, 700, 1, 1.05), { shakes: [.6, 1.2, 1.8] })],
    ['entire', V((t, lt, d) => { L.vista(t, { sea: 120, tod: 'dusk' }); const c = S.c; puff(t, t - lt - 1, 960, 800, { n: 50, spread: 1800, up: .4, life: 4, size: 120, a: .45, color: '170,150,120', seed: 5 }); }, d => PO(d, 960, 600, 1.3, 1.0), { shakes: [.2] })],
    ['three', V((t, lt, d) => { L.harbour(t, { sea: 120, tod: 'night' }); L.quayEdge(t, 940, { night: 1 }); for (let i = 0; i < 3; i++) PP(t, 600 + i * 260, 1040, 44, [C.fish1, C.old, C.fish2][i], { mood: 'tired', walk: lt * 1.2 + i }); })],
    ['two', V((t, lt) => { P.infoBg(t, '#120a0a'); P.bigText(lt, .1, '2 MEN', 960, 460, 200, { fill: UI.hot }); P.bigText(lt, .6, 'NEVER CAME BACK', 960, 660, 80); })],
    ['you', V((t, lt) => { L.vista(t, { sea: 120, tod: 'night' }); }, d => PU(d, 960, 600, 1.2, 1.3), { shakes: [.3, 1.5, 2.6] })],
  ]);
  fx(A('slides', 34), 'rumble', 0); fx(A('entire', 34), 'crash', -4); fx(A('rumbling', 34), 'rumble', -6);
  resAt(P0(35), { day: 13, sea: 130, people: 2818 });
  const rally = (t, lt, d, o = {}) => { L.harbour(t, { sea: 130, tod: 'day' }); L.quayEdge(t, 860);
    const g = ground({ horizon: 400, y0: 1080, s0: 1 }); crowd(t, g, 44, { n: 34, band: [900, 1080], xRange: [-100, 2000], seed: 9, sex: 'mix', face: 960, extra: [{ y: 905, kind: 'crate', draw: (s) => { const c = S.c; c.fillStyle = '#8a6a3a'; rr(900, 840, 120, 70, 6); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 3; c.stroke(); PP(t, 960, 845, 46, C.bran, { mood: 'determined', wave: o.wave }); } }] }); };
  seq(35, [
    [null, V((t, lt, d) => rally(t, lt, d), d => PU(d, 960, 700, 1.0, 1.15))],
    ['from', PC(C.bran, (t) => bgHarb({ sea: 130 })(t), { mood: 'determined', after: (t, lt) => P.bigText(lt, 1, 'RULE 1', 960, 170, 100, { fill: UI.hot }) })],
    ['no', V((t, lt) => { P.infoBg(t, '#1a0a0a'); P.bigText(lt, 0, 'NO ONE GOES', 960, 400, 130); P.bigText(lt, .3, 'BELOW THE LINE', 960, 580, 130, { fill: UI.hot }); }), { hits: [.05] }],
  ]);
  fx(P0(35), 'amb:crowd'); fx(A('rule', 35), 'hit', -4);
  seq(36, [
    [null, V((t, lt) => { L.wall(t, { n: 13, x0: 820, y0: -820, step: 80 }); PP(t, 600, 1180, 70, C.bran, { mood: 'determined', reach: 1 }); }, d => PU(d, 960, 600, 1, 1.08))],
    ['white', V((t, lt) => { L.wall(t, { n: 13, x0: 820, y0: -440, step: 80 }); }, d => PU(d, 1100, 520, 1.8, 2.0))],
    ['and', V((t, lt, d) => rally(t, lt, d, { wave: .5 }), d => PO(d, 960, 800, 1.3, 1.1))],
    ['for', HC(bgHarb({ sea: 130 }), { mood: 'worried' })],
  ]);
  fx(A('and', 36), 'groan', -10);
  resAt(P0(37), { day: 14, sea: 140, people: 2818 });
  seq(37, [
    [null, V((t, lt) => { L.harbour(t, { sea: 140, tod: 'dusk', gullsN: 2 }); L.quayEdge(t, 940); HR(960, 1040, 44, { view: 'back' }); }, d => PO(d, 960, 700, 1.2, 1.05))],
    ['you', HC(bgHarb({ sea: 140, tod: 'dusk' }), { mood: 'tired' })],
    ['paint', V((t, lt, d) => { L.wall(t, { n: 0, k: clamp((lt - .3) / 1.4), day0: 14, x0: 820, y0: 420, dusk: 1 }); HR(700, 1180, 70, { view: 'side', facing: 1, armR: armTo(70, 'side', 1, [150, -470]), propR: brush }); })],
  ]);
  fx(A('paint', 37), 'cloth', -6);
  // ======================================== 38–43 ВОДА
  seq(38, [
    [null, V((t, lt) => { P.infoBg(t); P.bigText(lt, .2, '3,000 PEOPLE', 960, 300, 110); })],
    [['three', 1], V((t, lt) => { P.infoBg(t); P.bigText(lt, 0, '3,000 × 3 L', 960, 400, 140); })],
    ['nine', V((t, lt) => { P.infoBg(t); P.bigText(lt, 0, '9 TONNES', 960, 400, 200, { fill: '#8fd0ff' }); P.bigText(lt, .4, 'EVERY DAY', 960, 620, 90); })],
    ['desalination', V((t, lt) => { L.vista(t, { sea: 140 }); const c = S.c; c.fillStyle = '#c9ccd0'; rr(400, 560, 600, 260, 10); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#3a3e44'; for (let i = 0; i < 4; i++) c.fillRect(440 + i * 140, 600, 90, 180); c.strokeStyle = '#6a6e74'; c.lineWidth = 20; c.beginPath(); c.moveTo(1000, 760); c.lineTo(1900, 900); c.stroke(); P.bigText(lt, .3, 'DESALINATION: USELESS', 960, 220, 80, { fill: UI.hot }); })],
  ]);
  resAt(P0(39), { day: 14, sea: 140, water: 70, people: 2818 });
  seq(39, [
    [null, V((t, lt, d) => { P.infoBg(t); P.gaugeBar(560, 200, 260, 560, 70, 100, '#3a9ae0', 'RAIN TANKS', '70 DAYS'); P.gaugeBar(1100, 200, 260, 560, 21, 100, '#e0a03a', 'WAREHOUSE', '3 WEEKS'); })],
    ['after', V((t, lt) => { L.vista(t, { sea: 140, tod: 'day', hz: 560 }); const c = S.c; c.fillStyle = '#5f7a3a'; c.fillRect(-400, 720, W + 800, 600); [[500, 900, 1], [1300, 960, -1]].forEach(([x, y, f], i) => P.goat(t + i, x, y, 1.1, f)); c.fillStyle = '#c9a25a'; for (let i = 0; i < 8; i++) { ell(820 + i * 40, 1000 - i % 2 * 20, 24, 16); c.fill(); } })],
  ]);
  resAt(P0(40), { day: 40, sea: 400, water: 44, people: 2818 });
  const patch = (t, lt, o = {}) => { L.vista(t, { sea: 400, hz: 300 }); const c = S.c; c.fillStyle = '#b8a688'; c.fillRect(-400, 560, W + 800, 900);
    c.strokeStyle = 'rgba(90,70,50,.6)'; c.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = rnd(i, 2) * W, y = 600 + rnd(i, 3) * 480; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd(i, 4) - .5) * 120, y + rnd(i, 5) * 40); c.lineTo(x + (rnd(i, 6) - .5) * 140, y + 50); c.stroke(); }
    c.fillStyle = '#4a3e30'; ell(1000, 880, 220, 60); c.fill(); if (o.water) { c.fillStyle = '#8fb6c8'; ell(1000, 880, 120 * o.water, 30 * o.water); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; ell(970, 872, 40 * o.water, 8 * o.water); c.fill(); } };
  seq(40, [
    [null, V((t, lt, d) => { patch(t, lt); walkP(t, lt, d, 300, 800, 900, 44, C.ines, {}); }, d => PA(d, 700, 900, 700, 1.1))],
    ['just', V((t, lt) => { patch(t, lt); PP(t, 760, 900, 44, C.ines, { mood: 'worried', look: [10, 6] }); }, d => PU(d, 900, 800, 1.3, 1.5))],
    ['everything', V((t, lt) => patch(t, lt), d => PU(d, 1000, 870, 2, 2.4))],
  ]);
  seq(41, [
    [null, V((t, lt, d) => { patch(t, lt, { water: clamp(lt / d) }); PP(t, 860, 920, 60, C.ines, { mood: 'determined', lean: .5, reach: 1 }); puff(t, t - lt, 960, 900, { n: 10, spread: 200, up: 1, life: 1.2, size: 20, a: .4, color: '120,100,80', seed: 2 }); }, d => PU(d, 960, 820, 1.4, 1.6))],
    [['she', 1], V((t, lt) => patch(t, lt, { water: 1 }), d => PU(d, 1000, 870, 2.6, 3.0))],
    ['it\'s', PC(C.ines, (t, lt) => patch(t, lt, { water: 1 }), { mood: 'happy', after: (t, lt) => P.bigText(lt, .5, 'SWEET WATER', 960, 180, 110, { fill: '#8fd0ff' }) })],
  ]);
  fx(A('seeps', 41), 'drip', -6); fx(A('seeps', 41) + .5, 'drip', -6); fx(A('it\'s', 41), 'sparkle', -6);
  seq(42, [
    [null, V((t, lt) => { P.infoBg(t); const c = S.c; c.fillStyle = '#7a6a54'; c.fillRect(-400, 500, W + 800, 700); c.fillStyle = '#3a8ac8'; for (let i = 0; i < 4; i++) { rr(200 + i * 420, 640 + (i % 2) * 60, 300, 60, 30); c.fill(); } P.bigText(lt, .3, 'FRESH WATER UNDER THE SEA FLOOR', 960, 300, 64, { fill: '#8fd0ff' }); })],
    ['for', V((t, lt) => { P.diver(t, lt); P.bigText(lt, .4, 'BAHRAIN', 960, 160, 90, { fill: UI.key }); })],
    ['your', V((t, lt) => { P.infoBg(t, '#1a1410'); notebook(960, 540, 1.5, -.03, ['Going for the', 'SWEET WATER.'], 1, {}); const c = S.c; c.strokeStyle = '#c8302a'; c.lineWidth = 8; ell(1180, 610, 300, 80); c.stroke(); }, d => PU(d, 960, 540, 1, 1.1))],
    ['he', HC(bgVista({ sea: 400 }), { mood: 'determined' })],
  ]);
  resAt(P0(43), { day: 40, sea: 400, water: 'SPRING', people: 2818 });
  const spring1 = (t, lt, o = {}) => { patch(t, lt, { water: 1 }); PP(t, 760, 920, 46, { ...C.fish1, top: '#3c4a3a', topSh: '#2a3428' }, { mood: 'determined' }); PP(t, 1240, 920, 46, { ...C.fish2, top: '#3c4a3a', topSh: '#2a3428' }, { mood: 'determined', facing: -1 }); };
  seq(43, [
    [null, V((t, lt) => spring1(t, lt), d => PU(d, 1000, 760, 1.2, 1.3))],
    ['gives', V((t, lt) => { P.infoBg(t, '#1a1410'); P.lotteryNote(lt, 960, 520, 1.5, 'WATER CARD · 9 L', 1); })],
    ['it', V((t, lt) => { L.harbour(t, { sea: 400, tod: 'day' }); L.quayEdge(t, 940); for (let i = 0; i < 6; i++) PP(t, 300 + i * 260, 1040, 40, L.CAST[['ines', 'fish1', 'mom', 'old', 'fish2', 'lia'][i]], { mood: 'happy', walk: lt + i }); })],
    [['and', 1], PC(C.bran, (t) => bgHarb({ sea: 400 })(t), { mood: 'determined' })],
    ['power', V((t, lt) => { P.infoBg(t, '#1a0a0a'); P.bigText(lt, 0, 'POWER', 960, 520, 230, { fill: UI.hot }); }), { hits: [.05] }],
  ]);
  fx(A('power', 43), 'hit', -4);
  // ======================================== 44–50 МИР МЕНЯЕТСЯ
  dayCard(44, 'THE ISLAND BECOMES A MOUNTAIN', 'DAY 60', 'SEA −600 M');
  resAt(P0(44), { day: 60, sea: 600, water: 'SPRING', people: 2818 }); fx(P0(44), 'mus', .3);
  const mountain = (t, lt, sea, o = {}) => { L.vista(t, { sea, tod: o.tod || 'day', hz: 380, cloudsBelow: o.cb, bottom: 1080 }); const c = S.c;
    c.fillStyle = mixC('#6f7a4a', '#0a0a0e', o.tod === 'night' ? .7 : 0); poly([[560, 1100], [820, 520], [900, 470], [1040, 480], [1140, 540], [1420, 1100]]); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 4; c.stroke();
    c.fillStyle = mixC('#9a8a70', '#0a0a0e', o.tod === 'night' ? .7 : 0); poly([[380, 1100], [700, 760], [1300, 760], [1600, 1100]]); c.fill(); c.stroke();
    c.fillStyle = '#f2f0e8'; for (let i = 0; i < 8; i++) c.fillRect(900 + (i % 4) * 30, 500 + Math.floor(i / 4) * 24, 14, 12); };
  seq(44, [
    [null, V((t, lt) => mountain(t, lt, 600), d => [[0, 960, 600, 1.6], [d, 960, 640, 1.0]])],
    ['it\'s', V((t, lt) => { mountain(t, lt, 600); P.bigText(lt, .2, 'A MOUNTAIN', 960, 200, 110, { fill: UI.key }); }, d => PO(d, 960, 600, 1.1, .95))],
  ]);
  seq(45, [
    [null, V((t, lt) => { P.infoBg(t, '#1a1410'); P.pot(t, 960, 820, 1.4, { boil: 1 }); })],
    [['potatoes', 1], HC((t) => { P.infoBg(t, '#1a1410'); }, { mood: 'worried', after: (t, lt) => P.bigText(lt, .4, 'STILL HARD', 960, 180, 100, { fill: UI.hot }) })],
  ]);
  fx(P0(45), 'fire', -10);
  seq(46, [
    [null, PC(C.ines, (t) => L.station(t, { p: 940, sea: 600 }), { mood: 'determined' })],
    ['flowing', V((t, lt, d) => { P.infoBg(t); const c = S.c; c.fillStyle = '#7a6a54'; poly([[-400, 400], [600, 420], [900, 900], [1300, 950], [1500, 600], [2300, 420], [2300, 1300], [-400, 1300]]); c.fill();
      c.strokeStyle = 'rgba(200,230,255,.8)'; c.lineWidth = 6; for (let i = 0; i < 9; i++) { const u = (lt * .5 + i / 9) % 1, x = lerp(200 + i * 30, 1100, u), y = lerp(200, 850, Math.pow(u, 1.5)); c.beginPath(); c.moveTo(x - 30, y - 20); c.lineTo(x, y); c.lineTo(x - 30, y + 12); c.stroke(); }
      P.bigText(lt, .3, 'AIR FLOWS INTO THE EMPTY OCEAN', 960, 160, 64, { fill: '#8fd0ff' }); })],
    ['less', V((t, lt, d) => { P.infoBg(t); L.barometer(t, 960, 500, 330, lerp(1013, 760, eIO(clamp(lt / d)))); })],
    ['by', V((t, lt) => { P.infoBg(t); P.bigText(lt, 0, '= 3 KM HIGH', 960, 380, 140); P.bigText(lt, .8, 'WATER BOILS AT 90°C', 960, 600, 100, { fill: UI.hot }); })],
  ]);
  const board = (v) => V((t, lt) => { L.station(t, { board: v, p: 1013 * v / 100, sea: 600 }); }, d => PU(d, 210, 220, 2.6, 2.8));
  seq(47, [
    [null, V((t, lt) => { L.station(t, { board: 100, sea: 600 }); PP(t, 420, 1000, 60, C.ines, { reach: 1, facing: -1, mood: 'determined' }); }, d => PU(d, 600, 500, 1.1, 1.2))],
    ['one', board(100)], ['ninetyfour', board(94)], ['eightyeight', board(88)],
  ]);
  resAt(A('one', 47), { day: 60, sea: 600, water: 'SPRING', people: 2818, air: 100 }); resAt(A('ninetyfour', 47), { air: 94 }); resAt(A('eightyeight', 47), { air: 88 });
  fx(A('ninetyfour', 47), 'pen', -6); fx(A('eightyeight', 47), 'pen', -6);
  resAt(P0(48), { day: 90, sea: 900 });
  seq(48, [
    [null, V((t, lt) => { L.vista(t, { sea: 900, tod: 'day', hz: 380, cloudsBelow: 1 }); P.bigText(lt, .3, 'NO SEA → NO RAIN', 960, 200, 80, { fill: UI.hot }); })],
    ['now', V((t, lt) => mountain(t, lt, 900, { cb: 1 }), d => PO(d, 960, 600, 1.2, .95))],
    ['one', V((t, lt, d) => { L.vista(t, { sea: 900, tod: 'night', hz: 380, cloudsBelow: 1.2 }); L.lightning(t, 700, 560, 760, t - lt + .5, 1); L.lightning(t, 1300, 560, 800, t - lt + 1.6, 4); const c = S.c; c.fillStyle = '#0c0c10'; c.fillRect(-400, 960, W + 800, 400); HR(960, 1010, 50, { view: 'back' }); }, d => PU(d, 960, 640, 1.05, 1.12))],
    ['lightning', V((t, lt) => { L.vista(t, { sea: 900, tod: 'night', hz: 300, cloudsBelow: 1.4 }); L.lightning(t, 960, 480, 900, t - lt + .2, 7); L.lightning(t, 600, 500, 900, t - lt + 1, 3); }, d => PU(d, 960, 600, 1.2, 1.3))],
  ]);
  fx(A('one', 48) + .5, 'rumble', -6); fx(A('lightning', 48) + .2, 'crack', -6); fx(A('lightning', 48) + 1, 'rumble', -8);
  seq(49, [
    [null, V((t, lt, d) => P.mapBridge(t, lt, 0), d => PU(d, 960, 540, 1, 1.05))],
    ['britain', V((t, lt, d) => P.mapBridge(t, lt, clamp(lt / d * 1.4), { label: 'DRY LAND AGAIN' }))],
    ['you', V((t, lt, d) => P.mapBridge(t, lt, 1, { title: 'ALASKA', label: 'WALK FROM ALASKA TO RUSSIA' }))],
    ['giant', V((t) => L.descent(t, { kind: 'ship', tod: 'day' }), d => PA(d, 700, 1200, 600, 1.15))],
  ]);
  resAt(P0(50), { day: 120, sea: 1200, water: 'SPRING', people: 2818 });
  const fight = (t, lt, d) => { patch(t, lt, { water: .6 }); const g = ground({ horizon: 300, y0: 1080, s0: 1 }); crowd(t, g, 46, { n: 20, band: [760, 1060], xRange: [300, 1700], seed: 14, sex: 'mix', face: 1000, mood: 'scared' }); };
  seq(50, [
    [null, V((t, lt, d) => fight(t, lt, d), d => PU(d, 1000, 800, 1.1, 1.2), { shakes: [.8, 1.6] })],
    [['a', 1], V((t, lt, d) => { patch(t, lt, { water: .6 }); const k = clamp((lt - .3) * 2); PP(t, 900, 960, 60, C.fish1, { mood: 'scared', lean: -k * 1.2 }); PP(t, 1150, 960, 60, C.fish2, { mood: 'determined', facing: -1, reach: 1 }); }, d => PU(d, 1000, 760, 1.3, 1.4), { shakes: [.4] })],
    ['there', HC((t, lt) => patch(t, lt, { water: .4 }), { mood: 'worried' })],
  ]);
  fx(P0(50), 'amb:crowd'); fx(A('pushed', 50), 'thud', -2);
  // ======================================== 51–55 ВЫБОР
  dayCard(51, 'THE SPRING IS DYING', 'DAY 150', 'SEA −1,500 M');
  resAt(P0(51), { day: 150, sea: 1500, water: 40, people: 2817, air: 84 }); fx(P0(51), 'amb:wind');
  seq(51, [
    [null, V((t, lt) => patch(t, lt, { water: .25 }), d => PU(d, 1000, 870, 2.2, 2.5))],
    ['its', V((t, lt) => L.vista(t, { sea: 1500 }), d => PU(d, 960, 520, 1.1, 1.3))],
    ['tanks', V((t, lt) => { P.infoBg(t); P.gaugeBar(830, 200, 260, 560, 40, 100, '#3a9ae0', 'WATER', '40 DAYS'); })],
  ]);
  const council = (t, lt) => { const c = S.c; c.fillStyle = '#3a2e24'; c.fillRect(-400, -400, W + 800, H + 800); glow(960, 300, 600, '#ffcf7a', .3); c.fillStyle = '#5a4030'; c.fillRect(-400, 800, W + 800, 400);
    const g = ground({ horizon: 400, y0: 1080, s0: 1 }); crowd(t, g, 48, { n: 22, band: [820, 1070], xRange: [-100, 2000], seed: 21, sex: 'mix', face: 960, mood: 'worried' }); };
  seq(52, [
    [null, PC(C.bran, (t) => { const c = S.c; c.fillStyle = '#3a2e24'; c.fillRect(-400, -400, W + 800, H + 800); glow(960, 300, 600, '#ffcf7a', .3); }, { mood: 'determined', after: (t, lt) => P.bigText(lt, .4, '400 MUST GO DOWN', 960, 170, 90, { fill: UI.hot }) })],
    ['if', V((t, lt) => council(t, lt), d => PA(d, 800, 1100, 700, 1.1))],
    ['there', V((t, lt) => council(t, lt), d => PU(d, 960, 900, 1.4, 1.5))],
    ['everyone', V((t, lt, d) => slide(t, lt, d, (lt - .2) / 1.5), {}, { shakes: [.3] })],
  ]);
  fx(P0(52), 'amb:hall');
  seq(53, [
    [null, HC((t) => { const c = S.c; c.fillStyle = '#3a2e24'; c.fillRect(-400, -400, W + 800, H + 800); glow(960, 300, 600, '#ffcf7a', .3); }, { mood: 'worried', look: [-10, 0] })],
    ['your', V((t, lt) => { P.infoBg(t, '#1a1410'); notebook(960, 540, 1.4, -.03, ['Going for the', 'SWEET WATER.'], 1, {}); }, d => PU(d, 960, 540, 1, 1.1))],
  ]);
  seq(54, [
    [null, V((t, lt, d) => { const c = S.c; L.vista(t, { sea: 1500, tod: 'day', hz: 300 }); c.fillStyle = 'rgba(255,120,40,.18)'; c.fillRect(-400, -400, W + 800, H + 800); const g = ground({ horizon: 300, y0: 1080, s0: 1 }); crowd(t, g, 30, { n: 40, band: [560, 1060], xRange: [-200, 2100], seed: 31, sex: 'mix', face: -1, mood: 'tired' }); }, d => PU(d, 960, 700, 1.05, 1.15))],
    ['in', V((t, lt) => { L.vista(t, { sea: 1500, tod: 'day' }); const c = S.c; c.fillStyle = 'rgba(255,120,40,.25)'; c.fillRect(-400, -400, W + 800, H + 800); P.bigText(lt, .1, '+35°C', 960, 300, 160, { fill: UI.hot }); })],
    ['across', V((t, lt, d) => slide(t, lt, d, (lt - .3) / 1.6), {}, { shakes: [.4] })],
    ['half', V((t, lt) => { P.infoBg(t, '#120a0a'); P.bigText(lt, .1, 'HALF WON\'T MAKE IT', 960, 520, 120, { fill: UI.hot }); })],
  ]);
  seq(55, [
    [null, HC((t) => { const c = S.c; c.fillStyle = '#3a2e24'; c.fillRect(-400, -400, W + 800, H + 800); glow(960, 300, 600, '#ffcf7a', .3); }, { mood: (lt) => lt > 1.5 ? 'determined' : 'scared' })],
    ['two', V((t, lt) => { const c = S.c; c.fillStyle = '#0c0a0a'; c.fillRect(-400, -400, W + 800, H + 800); c.fillStyle = '#2a201a'; ell(960, 540, 900, 460); c.fill(); c.fillStyle = '#120e0c'; ell(960, 560, 700, 360); c.fill();
      glow(1000, 500, 300, '#ffe0a0', .35); for (let i = 0; i < 3; i++) { const u = (lt * .8 + i / 3) % 1; c.fillStyle = 'rgba(150,200,230,.9)'; ell(1100, 260 + u * 360, 6, 9); c.fill(); }
      PP(t, 880, 820, 60, C.ines, { mood: 'happy', reach: 1 }); }, d => PU(d, 960, 560, 1, 1.08))],
    [['the', 1], V((t, lt) => { P.infoBg(t); P.bigText(lt, .1, 'LOTTERY CANCELLED', 960, 520, 120, { fill: '#8fffb0' }); })],
  ]);
  fx(A('dripping', 55), 'drip', -6); fx(A('dripping', 55) + .7, 'drip', -8);
  resAt(A('two', 55), { water: 120 });
  // ======================================== 56–58 МАЯК
  const sea56 = [[P0(56), 152], [A('fifteen', 56), 155], [A('eighteen', 56), 180], [A('two', 56), 210]];
  sea56.forEach(([t, d]) => resAt(t, { day: d, sea: d * 10, air: Math.round(100 - d * .09) }));
  seq(56, [
    [null, V((t, lt, d) => { P.infoBg(t); const n = Math.round(lerp(150, 210, eIO(clamp(lt / d)))); T('SEA −' + fmt(n * 10) + ' M', 960, 520, 160, { fill: '#8fd0ff' }); }, d => PU(d, 960, 520, 1, 1.1))],
    ['every', V((t, lt, d) => L.wall(t, { n: 30, x0: 820, y0: -2000 + lt * 300, step: 80, day0: 150, dusk: 1 }), d => PU(d, 960, 540, 1, 1.05))],
  ]);
  for (let i = 0; i < 6; i++) fx(A('fifteen', 56) + i * .4, 'tick', -10);
  seq(57, [
    [null, V((t, lt) => L.cape(t, { tod: 'day', sea: 2100 }), d => PO(d, 500, 500, 1.4, 1.1))],
    ['copper', V((t, lt) => { P.infoBg(t, '#1a1410'); const c = S.c; c.fillStyle = '#c8783a'; rr(400, 500, 300, 200, 20); c.fill(); c.fillStyle = 'rgba(200,230,255,.6)'; ell(960, 600, 150, 150); c.fill(); c.strokeStyle = '#9aa2a8'; c.lineWidth = 14; for (let i = 0; i < 6; i++) { ell(1450, 600, 160 - i * 20, 70 - i * 8); c.stroke(); }
      P.bigText(lt, .2, 'COPPER', 550, 820, 60); P.bigText(lt, .6, 'LENSES', 960, 820, 60); P.bigText(lt, 1.2, '300 M CABLE', 1450, 820, 60, { fill: UI.key }); })],
    ['a', V((t, lt) => L.cape(t, { tod: 'dusk', sea: 2100 }), d => PU(d, 300, 300, 1.6, 1.8))],
  ]);
  seq(58, [
    [null, V((t, lt, d) => L.cape(t, { tod: 'dusk', sea: 2100, add: () => walkHero(lt, d, 360, 480, 612, 22, {}) }), d => PU(d, 400, 500, 1.6, 1.7))],
    ['from', V((t, lt) => { L.vista(t, { sea: 2100, tod: 'dusk' }); L.boatSide(1100, 760, .25, { col: '#2f5f9a', stripe: '#d8442f', mudC: '#3a342c' }); P.binoMask(1); }, d => PU(d, 1100, 700, 2.6, 2.9))],
  ]);
  // ======================================== 59–63 СВЕТ ВНИЗУ
  dayCard(59, 'THE LIGHTHOUSE', 'DAY 211', 'SEA −2,110 M');
  resAt(P0(59), { day: 211, sea: 2110, water: 120, people: 2816, air: 80 }); fx(P0(59), 'amb:night'); fx(P0(59), 'mus', .45);
  const LB = { x: 1150, y: 560 };
  seq(59, [
    [null, V((t, lt, d) => L.gallery(t, { add: () => walkHero(lt, d, 300, 760, 990, 64, { view: 'side' }) }), d => PU(d, 900, 600, 1, 1.05))],
    ['far', V((t, lt) => L.gallery(t, { lightBelow: { ...LB, on: 0 }, add: () => HR(760, 990, 64, { view: 'back' }) }), d => PU(d, 960, 600, 1.05, 1.15))],
    ['tiny', V((t, lt) => L.vista(t, { sea: 2110, tod: 'night', hz: 300, lightBelow: { ...LB, on: clamp(lt * 2) } }), d => PU(d, LB.x, LB.y, 1.6, 2.6))],
  ]);
  fx(A('tiny', 59), 'sparkle', -8);
  seq(60, [
    [null, V((t, lt) => L.vista(t, { sea: 2110, tod: 'night', hz: 300, lightBelow: { ...LB, on: L.dadCode(lt) } }), d => PU(d, LB.x, LB.y, 2.6, 3))],
    ['three', V((t, lt) => { bgNight()(t); L.lightDot(t, { x: 960, y: 340, on: L.dadCode(lt - .1), r: 40 }); P.codePanel(lt, 960, 700, ['.', '.', '.', '-', '-'], null, { step: .3 }); })],
    ['dinner', HC(bgNight(), { mood: 'scared', light: .5, tint: ['#0a1230', .3], after: (t, lt) => P.bigText(lt, .1, 'DINNER AT 8', 960, 170, 110, { fill: UI.key }) })],
  ]);
  fx(A('dinner', 60), 'heartbeat', -4);
  seq(61, [[null, V((t, lt) => { L.gallery(t, { lightBelow: { ...LB, on: L.dadCode(lt) }, add: () => HR(760, 990, 64, { view: 'back', lamp: true }) }); pill(t, P0(61) + .3, PE(61) + 1, 960, 260, 'SUBSCRIBE', { size: 80 }); })]]);
  fx(AT(61, .1), 'pop', -6);
  seq(62, [
    [null, V((t, lt, d) => { L.gallery(t, { lightBelow: { ...LB, on: 0 }, add: () => { const on = L.dadCode(lt - .8); HR(760, 990, 64, { view: 'back', armL: [2.6, .2], armR: [-2.6, -.2], propR: lampProp(on) }); if (on) { glow(800, 640, 260, '#fff6d0', .7); beam(t, 800, 640, -1.0, 1400, .12, { a: .6 }); } } }); }, d => PU(d, 900, 640, 1, 1.08))],
    ['below', V((t, lt) => L.vista(t, { sea: 2110, tod: 'night', hz: 300, lightBelow: { ...LB, on: lt < 1.2 ? 1 : (Math.sin(lt * 18) > 0 ? 1 : 0) } }), d => PU(d, LB.x, LB.y, 2.4, 2.8))],
    ['like', HC(bgNight(), { mood: 'happy', light: .5, tint: ['#0a1230', .3] })],
  ]);
  fx(P0(62), 'click', -6);
  resAt(P0(63), { day: 212, sea: 2120 });
  seq(63, [
    [null, V((t, lt) => L.gallery(t, { tod: 'day', scarf: 1, add: () => HR(1250, 990, 64, { view: 'back', armL: [2.4, .4], armR: [-2.4, -.4] }) }), d => PU(d, 1300, 760, 1.2, 1.35))],
    ['your', HC((t) => L.gallery(t, { tod: 'day' }), { mood: 'tired' })],
    ['it\'s', V((t, lt) => L.cape(t, { tod: 'day', sea: 2120, scarf: 1 }), d => PU(d, 300, 200, 2.4, 2.6))],
    ['through', V((t, lt) => { L.cape(t, { tod: 'day', sea: 2120, scarf: 1 }); P.binoMask(1); }, d => PU(d, 300, 200, 3.5, 3.8))],
  ]);
  fx(P0(63), 'cloth', -6); fx(P0(63), 'amb:wind');
}
