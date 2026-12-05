// Часть 1 ep05: крючок (0–4), последний ужин (5–11), дни 1–4 (12–20), самолёт (21–26), лодка отца (27–31).
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, poly, glow, puff, sparks, fire, beam, stars, hero, armTo, personDraw, crowd, ground, stage, T, UI, fmt, pill, flat, walkPose, L, P, W, H, PU, PA, PO, mk } from './sk.js';
import { plane, boardingPass, notebook } from '../../engine2/airport.js';

export function part1(X) {
  const K = mk(X), { A, P0, PE, AT, fx, resAt, seq, dayCard, V, HC, PC, bgHarb, bgVista, bgNight, bgInfo, HR, PP, walkHero, walkP, sunk, zoomBg } = K;
  const C = L.CAST;
  const brush = (cc, [x, y], R) => { cc.strokeStyle = '#5a3a22'; cc.lineWidth = R * .14; cc.beginPath(); cc.moveTo(x, y); cc.lineTo(x + R * .5, y - R * .7); cc.stroke(); cc.fillStyle = '#f4f2ea'; cc.beginPath(); cc.ellipse(x + R * .58, y - R * .82, R * .12, R * .2, .6, 0, TAU); cc.fill(); };
  const torch = (cc, [x, y], R) => { cc.fillStyle = '#2a2d33'; cc.fillRect(x - R * .12, y - R * .5, R * .24, R * .6); cc.fillStyle = '#fff6d0'; cc.fillRect(x - R * .14, y - R * .62, R * .28, R * .14); };
  // ======================================== 0–4 КРЮЧОК
  resAt(P0(0), { day: 1, sea: 10 }); fx(P0(0), 'amb:wind'); fx(P0(0), 'mus', .5);
  seq(0, [
    [null, V((t, lt) => L.harbour(t, { sea: 10, tod: 'dawn', gullsN: 5 }), d => [[0, 960, 380, 1.35], [d, 960, 560, 1.0]]), { pre: .35 }],
    ['gone', HC(bgHarb({ sea: 10, tod: 'dawn' }), { mood: 'scared', look: [0, 10] }), { hits: [.05] }],
    ['every', V((t, lt) => { L.harbour(t, { sea: 10, tod: 'dawn', fish: 1, crabs: 1, gullsN: 7 }); }, d => PA(d, 700, 1200, 680, 1.45))],
  ]);
  fx(A('gone', 0), 'hit', -4);
  seq(1, [
    [null, V((t, lt, d) => { P.infoBg(t); P.globe(t, 960, 520, 360, clamp(lt / d) * .6); P.bigText(lt, .3, 'THE OCEAN IS LEAVING', 960, 860, 70); })],
    ['wrong', HC(bgHarb({ sea: 10 }), { mood: 'worried' }), { hits: [.05] }],
    ['fish', V((t) => { L.harbour(t, { sea: 10, fish: 1, puddles: true }); }, d => PU(d, 700, 900, 2.2, 2.4))],
    ['rain', V((t, lt) => { L.vista(t, { sea: 900, tod: 'storm', cloudsBelow: 1 }); L.lightning(t, 1200, 560, 900, t - lt + .4, 2); })],
    ['air', V((t, lt, d) => { P.infoBg(t, '#1a1410'); L.barometer(t, 960, 520, 330, lerp(1013, 780, eIO(clamp(lt / d)))); P.bigText(lt, .4, 'EVEN THE AIR', 960, 860, 70, { fill: UI.hot }); })],
  ]);
  fx(A('wrong', 1), 'hit', -6); fx(A('air', 1), 'riser', -8);
  seq(2, [
    [null, V((t, lt, d) => { L.wall(t, { n: Math.min(6, Math.floor(lt * 4)), step: 110, y0: 120, day0: 1 }); T('−10 M', 1500, 300, 120, { fill: '#8fd0ff' }); }, d => PO(d, 960, 500, 1.2, 1.0))],
    ['every', V((t, lt, d) => { P.infoBg(t); const n = Math.round(lerp(1, 365, eIO(clamp(lt / d)))); T('DAY ' + fmt(n), 960, 400, 150); T('SEA −' + fmt(n * 10) + ' M', 960, 600, 120, { fill: '#8fd0ff' }); })],
  ]);
  for (let i = 0; i < 8; i++) fx(A('every', 2) + i * .18, 'tick', -10);
  seq(3, [
    [null, V((t, lt) => { P.nightSea(t, lt, { x: 1200, on: P.codePanel ? 0 : 0 }); }, d => PU(d, 1100, 560, 1.2, 1.35))],
    [['last', 1], V((t, lt) => { bgNight()(t); P.radio(t, lt, 620, 760, 1, { talk: 0 }); })],
    ['don\'t', V((t, lt) => { bgNight()(t); P.radio(t, lt, 620, 760, 1, { talk: 1 }); T('"DON\'T FOLLOW THE WATER DOWN."', 1260, 900, 56, { fill: UI.key }); }), { hits: [.05] }],
  ]);
  fx(A('last', 3, 1), 'radio', -4);
  resAt(P0(4) - .05, null);
  seq(4, [
    [null, V((t, lt) => { P.infoBg(t, '#120c0c'); P.bigText(lt, .1, 'DAY 300', 960, 520, 220, { fill: UI.key }); }), { tr: 'flash' }],
    ['climb', V((t, lt, d) => { L.descent(t, { kind: 'cliff', lightBelow: { x: 300, y: 330, on: L.dadCode(lt) } , add: () => { L.cable([780, -200], [900, 1300], 40); const y = lerp(300, 560, lt / d); HR(845 + (y - 300) * .045, y, 40, { view: 'back', lamp: true, beam: 2.2, armL: [3, .2], armR: [2.8, .3] }); } }); }, d => [[0, 860, 500, 1.5], [d, 860, 560, 1.3]])],
    ['floor', V((t, lt) => { L.vista(t, { sea: 3000, tod: 'night', lightBelow: { x: 960, y: 470, on: 1 } }); }, d => PO(d, 960, 470, 1.6, 1.1))],
    ['because', V((t, lt) => { L.gallery(t, { lightBelow: { x: 1150, y: 560, on: L.dadCode(lt) }, add: () => HR(700, 990, 64, { view: 'back', lamp: true }) }); }, d => PU(d, 1000, 600, 1, 1.12))],
    ['code', V((t, lt) => { bgNight()(t); L.lightDot(t, { x: 960, y: 340, on: L.dadCode(lt), r: 40 }); P.codePanel(lt, 960, 700, ['.', '.', '.', '-', '-'], null, { step: .28 }); }, d => PU(d, 960, 540, 1, 1.06))],
  ]);
  fx(P0(4), 'hit', -4); fx(A('climb', 4), 'wind', -6); fx(A('because', 4), 'heartbeat', -6);
  // ======================================== 5–11 ПОСЛЕДНИЙ УЖИН (ночь перед DAY 1)
  fx(P0(5), 'amb:sea'); fx(P0(5), 'mus', .35);
  const pump = (x, y) => { const c = S.c; c.fillStyle = '#c8392e'; rr(x - 40, y - 190, 80, 190, 10); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#f2f0e8'; rr(x - 28, y - 170, 56, 40, 6); c.fill(); c.fillStyle = '#16181d'; c.font = '26px Anton'; c.textAlign = 'center'; c.fillText('FUEL', x, y - 140); c.lineWidth = 6; c.beginPath(); c.moveTo(x + 40, y - 120); c.quadraticCurveTo(x + 90, y - 60, x + 70, y - 20); c.stroke(); };
  seq(5, [
    [null, V((t, lt) => { L.harbour(t, { sea: 0, tod: 'dusk', lamps: 1, gullsN: 3 }); L.quayEdge(t, 960); pump(1700, 960); HR(1560, 1040, 40, { mood: 'happy' }); }, d => PA(d, 900, 1100, 600, 1.08))],
    ['volcanic', V((t, lt, d) => { const c = S.c; c.fillStyle = '#1f5a8e'; c.fillRect(-400, -400, W + 800, H + 800); for (let i = 0; i < 60; i++) { c.strokeStyle = 'rgba(255,255,255,.12)'; c.beginPath(); const x = (rnd(i, 2) * W + lt * 20) % W, y = rnd(i, 3) * H; c.moveTo(x, y); c.lineTo(x + 40, y); c.stroke(); }
      c.fillStyle = '#6f8a4a'; c.strokeStyle = '#16181d'; c.lineWidth = 5; poly([[880, 470], [960, 430], [1060, 450], [1090, 540], [1020, 610], [920, 600], [860, 540]]); c.fill(); c.stroke(); c.fillStyle = '#4e5a3a'; ell(980, 510, 40, 30); c.fill();
      P.bigText(lt, .4, 'VOLCANIC ISLAND · MID-ATLANTIC', 960, 820, 64); }, d => [[0, 960, 520, 2.4], [d, 960, 520, 1.0]], { ease: eOut })],
    ['fourteen', V((t, lt, d) => { const c = S.c; c.fillStyle = '#1f5a8e'; c.fillRect(-400, -400, W + 800, H + 800); c.fillStyle = '#6f8a4a'; ell(1500, 520, 40, 30); c.fill(); c.fillStyle = '#5f8a48'; poly([[-400, -400], [200, -400], [260, 400], [120, 1500], [-400, 1500]]); c.fill();
      const k = eIO(clamp(lt / (d * .7))); c.strokeStyle = UI.key; c.lineWidth = 8; c.setLineDash([24, 18]); c.beginPath(); c.moveTo(1460, 520); c.lineTo(lerp(1460, 280, k), 520); c.stroke(); c.setLineDash([]); P.bigText(lt, .5, '1,400 KM', 870, 450, 110); })],
    ['three', V((t, lt) => { P.infoBg(t); P.bigText(lt, 0, '3,000 PEOPLE', 960, 300, 110); P.bigText(lt, .5, '1 ROAD · 1 AIRSTRIP', 960, 480, 80, { fill: '#8fd0ff' }); })],
    ['goats', V((t, lt) => { L.vista(t, { sea: 0, tod: 'dusk', hz: 600 }); const c = S.c; c.fillStyle = '#5f7a3a'; c.fillRect(-400, 760, W + 800, 600); [[600, 900, 1], [900, 960, -1], [1250, 920, 1], [1500, 1000, -1]].forEach(([x, y, f], i) => P.goat(t + i, x, y, .9 + i * .1, f)); })],
  ]);
  fx(A('goats', 5), 'pop', -8);
  seq(6, [
    [null, V((t, lt, d) => { L.harbour(t, { sea: 0, tod: 'dusk', lamps: 1 }); L.quayEdge(t, 960); PP(t, 820, 1040, 44, C.tom, { mood: 'happy', reach: lt < d * .7 }); HR(1180, 1050, 42, { mood: 'happy', look: [-8, 0] }); }, d => PU(d, 1000, 760, 1.25, 1.35))],
    ['thirty', PC(C.tom, bgHarb({ sea: 0, tod: 'dusk', lamps: 1 }), { mood: 'happy', after: (t, lt) => P.bigText(lt, .2, '30 YEARS AT SEA', 960, 200, 70) })],
    ['tonight', V((t, lt, d) => { L.harbour(t, { sea: 0, tod: 'dusk', boats: false }); const k = eIO(clamp(lt / d)); L.boat(lerp(900, 980, k), lerp(760, 590, k), lerp(.5, .2, k), { col: '#2f5f9a', stripe: '#d8442f', lamp: .6, name: 'MARIA' }); }, d => PU(d, 960, 600, 1.1, 1.2))],
    ['late', V((t, lt) => { L.harbour(t, { sea: 0, tod: 'night', boats: false }); L.quayEdge(t, 940, { night: 1 }); pump(1000, 940); HR(820, 1050, 48, { mood: 'tired', lamp: true, light: .6, tint: ['#0a1230', .25] }); glow(1000, 820, 200, '#ffd890', .3); }, d => PU(d, 920, 760, 1.2, 1.3))],
  ]);
  fx(A('tonight', 6), 'engine', -10);
  seq(7, [
    [null, V((t, lt) => P.nightSea(t, lt, { x: 1180, on: 0 }), d => PU(d, 1180, 560, 1.4, 1.6))],
    ['blinks', V((t, lt) => P.nightSea(t, lt, { x: 1180, on: L.dadCode(lt) }), d => PU(d, 1180, 560, 1.7, 2.0))],
    ['three', V((t, lt) => { P.nightSea(t, lt, { x: 1500, on: L.dadCode(lt) }); P.codePanel(lt, 800, 700, ['.', '.', '.', '-', '-'], null, { step: .4 }); })],
    ['it\'s', HC(bgNight(), { mood: 'happy', lamp: true, light: .6, tint: ['#0a1230', .3] })],
    ['dinner', V((t, lt) => { P.nightSea(t, lt, { x: 1180, on: L.dadCode(lt) }); P.bigText(lt, .05, 'DINNER AT 8', 960, 300, 140, { fill: UI.key }); })],
  ]);
  seq(8, [
    [null, V((t, lt, d) => { P.nightSea(t, lt, { x: 1400, on: L.dadCode(lt + 1) }); const on = Math.floor(lt * 5) % 2; HR(600, 1180, 70, { view: 'back', armR: [2.6, .3], propR: torch }); if (on) glow(700, 620, 160, '#fff', .6); }, d => PU(d, 900, 640, 1, 1.08))],
    ['eighteen', HC(bgNight(), { mood: 'happy', light: .6, tint: ['#0a1230', .3] })],
    ['you\'ll', V((t, lt, d) => P.nightSea(t, lt, { x: 1180 + lt * 40, on: Math.max(0, 1 - lt / d) * L.dadCode(lt) }), d => PO(d, 1180, 560, 1.6, 1.2))],
  ]);
  fx(P0(8), 'click', -8); fx(A('you\'ll', 8), 'mus', .55);
  seq(9, [
    [null, V((t, lt) => { L.station(t, { night: 1, p: 1013 }); PP(t, 700, 960, 60, C.ines, { mood: 'tired', look: [-10, -6] }); }, d => PU(d, 900, 560, 1, 1.07))],
    ['tide', V((t, lt, d) => L.gaugeScreen(t, lt, { k: .35 + .2 * clamp(lt / d), fn: u => .5 + .3 * Math.cos(u * 4.5) }))],
    ['ten', V((t, lt, d) => L.gaugeScreen(t, lt, { k: .5, fn: u => .5 + .3 * Math.cos(u * 4.5), expect: u => .5 + .3 * Math.cos(u * 4.5), expectLabel: 'TURNS AT 02:10', expectAt: .55 }))],
    ['doesn\'t', V((t, lt, d) => L.gaugeScreen(t, lt, { k: .5 + .5 * clamp(lt / d), alarm: 1, fn: u => u < .5 ? .5 + .3 * Math.cos(u * 4.5) : .5 + .3 * Math.cos(2.25) + (u - .5) * 1.1, expect: u => .5 + .3 * Math.cos(u * 4.5) }), d => PU(d, 1200, 600, 1, 1.25), { hits: [.05] })],
    ['keeps', PC(C.ines, (t) => L.station(t, { night: 1 }), { mood: 'scared', look: [-12, 0] })],
  ]);
  fx(A('doesn\'t', 9), 'beep', -8); fx(A('doesn\'t', 9) + .5, 'beep', -8);
  seq(10, [
    [null, HC(bgNight(), { mood: 'worried', lamp: true, light: .5, tint: ['#0a1230', .3], after: (t, lt) => P.bigText(lt, .2, '03:15', 960, 180, 90) })],
    ['it\'s', V((t, lt) => { bgNight()(t); P.radio(t, lt, 620, 760, 1, { static: 1 }); })],
    ['water\'s', V((t, lt) => { bgNight()(t); P.radio(t, lt, 620, 760, 1, { talk: 1 }); }, d => PU(d, 900, 540, 1.05, 1.15))],
    ['don\'t', V((t, lt) => { bgNight()(t); P.radio(t, lt, 620, 760, 1, { talk: 1 }); T('DON\'T FOLLOW THE WATER DOWN', 1250, 900, 54, { fill: UI.key }); }), { hits: [.05] }],
    ['static', V((t, lt) => { bgNight()(t); P.radio(t, lt, 620, 760, 1, { static: 1 }); })],
  ]);
  fx(P0(10), 'radio', -2); fx(A('static', 10), 'static', -6);
  seq(11, [
    [null, V((t, lt, d) => { L.harbour(t, { sea: 0, drain: .45 + lt * .02, tod: 'night' }); const c = S.c; c.fillStyle = '#2a2520'; poly([[700, 1200], [1220, 1200], [1020, 560], [920, 560]]); c.fill(); walkHero(lt, d, 1000, 960, lerp(1100, 860, lt / d), 40, { view: 'back', lamp: true, beam: -1.6, k: 1.6 }); }, d => PU(d, 960, 700, 1.05, 1.2))],
    ['far', V((t, lt) => { L.harbour(t, { sea: 0, drain: .9, tod: 'night' }); glow(960, 880, 260, '#fff2c0', .25); }, d => PO(d, 960, 860, 1.6, 1.3))],
    ['still', HC(bgNight(), { mood: 'scared', lamp: true, beam: 1.4, light: .5, tint: ['#0a1230', .3] })],
  ]);
  fx(P0(11), 'steps', -6);
  // ======================================== 12–20 ДНИ 1–4
  dayCard(12, 'THE NEXT MORNING', 'DAY 1', 'SEA −10 M');
  resAt(P0(12), { day: 1, sea: 10, people: 3000 }); fx(P0(12), 'amb:wind'); fx(P0(12), 'mus', .3);
  seq(12, [
    [null, V((t) => L.harbour(t, { sea: 10, gullsN: 6 }), d => [[0, 960, 500, 1.0], [d, 960, 600, 1.12]])],
    ['fishing', V((t) => L.harbour(t, { sea: 10 }), d => PA(d, 500, 800, 720, 1.6))],
    ['crabs', V((t) => L.harbour(t, { sea: 10, crabs: 1 }), d => PU(d, 1300, 900, 2.0, 2.3))],
    ['fish', V((t) => L.harbour(t, { sea: 10, fish: 1 }), d => PU(d, 900, 860, 2.0, 2.3))],
    ['every', V((t) => L.harbour(t, { sea: 10, fish: 1, gullsN: 16 }), d => PO(d, 960, 400, 1.3, 1.05))],
  ]);
  fx(A('every', 12), 'flap', -10); fx(A('every', 12) + .3, 'gull', -10); fx(P0(12) + .8, 'gull', -14); fx(A('crabs', 12), 'splash', -16);
  seq(13, [
    [null, V((t, lt, d) => { L.harbour(t, { sea: 10 }); L.quayEdge(t, 960); walkHero(lt, d, 1500, 1100, 1050, 44, { mood: 'determined', armR: [.3, -.2] }); })],
    ['on', V((t, lt, d) => { L.wall(t, { n: 0, k: clamp((lt - .5) / 1.6), x0: 820, y0: 420 }); HR(700, 1180, 70, { view: 'side', facing: 1, armR: armTo(70, 'side', 1, [150, -470]), propR: brush }); }, d => PU(d, 900, 540, 1, 1.06))],
    ['one', V((t, lt) => { L.wall(t, { n: 1, x0: 820, y0: 420 }); P.bigText(lt, .1, '1', 1300, 450, 150, { fill: UI.key }); }, d => PU(d, 1100, 430, 1.6, 1.75))],
    ['every', V((t, lt, d) => { L.wall(t, { n: Math.min(5, 1 + Math.floor(lt * 2.2)), x0: 820, y0: 140, step: 150 }); }, d => [[0, 960, 300, 1.1], [d, 960, 700, 1.1]])],
  ]);
  fx(A('paint', 13), 'cloth', -6);
  seq(14, [
    [null, V((t, lt) => { L.harbour(t, { sea: 10 }); P.phone(t, lt, 960, 560, .95, 'GLOBAL SEA LEVEL\nFALLING', 'Every ocean. Every coast.', { pic: (x, y, w, h) => { const c = S.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); P.globe(t, x + w / 2, y + h / 2, 90, .2); c.restore(); } }); }, d => PU(d, 960, 560, 1, 1.08))],
    ['cables', V((t, lt) => { L.vista(t, { sea: 300 }); const c = S.c; c.strokeStyle = '#1a1a1a'; c.lineWidth = 10; c.beginPath(); c.moveTo(-200, 1000); c.quadraticCurveTo(800, 700, 1900, 470); c.stroke(); c.strokeStyle = '#3a3a3a'; c.lineWidth = 4; c.stroke(); P.bigText(lt, .3, 'INTERNET CABLE', 1300, 760, 60); })],
    ['satellites', V((t, lt, d) => { P.infoBg(t); P.globe(t, 960, 500, 380, .15 + .1 * lt / d); const c = S.c, a = lt * .8; c.fillStyle = '#d8dde4'; c.save(); c.translate(960 + Math.cos(a) * 520, 500 + Math.sin(a) * 200); c.fillRect(-20, -14, 40, 28); c.fillStyle = '#2f6fb5'; c.fillRect(-80, -8, 50, 16); c.fillRect(30, -8, 50, 16); c.restore(); P.bigText(lt, .6, '−10 M EVERY DAY', 960, 860, 70, { fill: '#8fd0ff' }); })],
    ['every', V((t, lt, d) => { P.infoBg(t); P.globe(t, 960, 500, 380, .25 + .15 * lt / d); P.bigText(lt, .2, 'ALL AT ONCE', 960, 860, 80, { fill: UI.hot }); })],
  ]);
  fx(P0(14), 'ping', -6);
  seq(15, [
    [null, V((t, lt) => { P.section(t, lt, {}); }, d => [[0, 960, 300, 1.4], [d, 960, 520, 1.0]])],
    ['five', PC(C.ines, (t) => L.station(t, { p: 1010 }), { mood: 'determined' })],
    ['squeezed', V((t, lt) => P.section(t, lt, { diamond: 1 }))],
  ]);
  seq(15, [[['ocean', 1], V((t, lt) => { P.infoBg(t); P.bigText(lt, .1, 'OCEAN DRAINING = WHAT IF', 960, 400, 80, { fill: UI.key }); P.bigText(lt, 1.2, 'EVERYTHING ELSE = REAL', 960, 600, 80, { fill: '#8fffb0' }); })]]);
  seq(16, [
    [null, V((t, lt) => { L.descent(t, { kind: 'ship', tod: 'day' }); }, d => PA(d, 800, 1100, 600, 1.1))],
    ['almost', V((t, lt, d) => { P.infoBg(t); const k = countUpK(lt, d); P.bigText(lt, 0, Math.round(80 * k) + '%', 960, 420, 220, { fill: UI.key }); P.bigText(lt, .4, 'OF WORLD TRADE GOES BY SEA', 960, 640, 64); })],
    ['within', V((t, lt) => { L.vista(t, { sea: 60, tod: 'grey' }); }, d => PU(d, 960, 440, 1.2, 1.4))],
    ['no', HC(bgHarb({ sea: 30, tod: 'grey' }), { mood: 'worried' })],
  ]);
  const countUpK = (lt, d) => eOut(clamp(lt / Math.min(1.2, d)));
  resAt(P0(17), { day: 4, sea: 40, people: 3000 });
  const stink = (t) => { const c = S.c; c.strokeStyle = 'rgba(170,190,60,.6)'; c.lineWidth = 6; for (let i = 0; i < 6; i++) { c.beginPath(); for (let k = 0; k < 20; k++) { const y = 900 - k * 30, x = 300 + i * 260 + Math.sin(k * .5 + t * 3 + i) * 20; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } };
  seq(17, [
    [null, V((t, lt) => { L.harbour(t, { sea: 40, tod: 'day', fish: 1 }); stink(t); P.bigText(lt, .3, 'DAY 4', 960, 200, 90, { fill: UI.key }); })],
    ['everything', V((t) => { L.harbour(t, { sea: 40, fish: 1 }); stink(t); }, d => PA(d, 600, 1300, 800, 1.8))],
    ['smells', HC((t) => { bgHarb({ sea: 40 })(t); stink(t); }, { mood: 'scared', tilt: -.08 })],
  ]);
  fx(P0(17), 'flies', -8);
  seq(18, [
    [null, PC(C.ines, (t) => { bgHarb({ sea: 40 })(t); stink(t); }, { mood: 'determined', after: (t, lt) => P.bigText(lt, .3, 'H₂S — HYDROGEN SULPHIDE', 960, 160, 64) })],
    ['run', V((t, lt) => { P.infoBg(t, '#1a1a08'); P.bigText(lt, 0, 'SMELL STOPS?', 960, 380, 120); P.bigText(lt, .4, 'RUN.', 960, 620, 220, { fill: UI.hot }); }), { hits: [.05] }],
    ['in', V((t, lt) => { P.infoBg(t, '#1a1a08'); P.bigText(lt, .1, 'IT KILLS YOUR SMELL FIRST', 960, 520, 90); })],
    ['ines\'s', V((t, lt) => { P.infoBg(t); P.bigText(lt, .1, 'RULE OF THE NOSE', 960, 480, 130, { fill: UI.key }); })],
    ['one', HC(bgHarb({ sea: 40 }), { mood: 'determined', after: (t, lt) => P.bigText(lt, .3, '11 LIVES', 960, 180, 100, { fill: UI.key }) })],
  ]);
  fx(A('run', 18), 'hit', -4);
  seq(19, [
    [null, V((t, lt, d) => { L.harbour(t, { sea: 40 }); walkHero(lt, d, 600, 900, 980, 40, { mood: 'determined' }); }, d => PU(d, 800, 760, 1.3, 1.4))],
    ['three', V((t, lt, d) => { L.harbour(t, { sea: 40 }); const k = eIO(clamp(lt / 1.2)); sunk(1010, () => HR(900, 1010 + k * 120, 46, { mood: 'scared', armL: [2.6, .4], armR: [-2.6, -.4] })); }, d => PU(d, 900, 760, 1.6, 1.7), { hits: [.3] })],
    ['cement', HC(bgHarb({ sea: 40 }), { mood: 'scared', armL: [2.7, .3], armR: [-2.7, -.3], after: (t) => { const c = S.c; c.fillStyle = '#5d5446'; c.fillRect(-400, 1000, W + 800, 600); c.fillStyle = 'rgba(255,255,255,.15)'; ell(900, 1010, 500, 14); c.fill(); } })],
  ]);
  fx(A('swallows', 19), 'splash', -4); fx(A('swallows', 19) + .2, 'gurgle', -6);
  seq(20, [
    [null, V((t, lt, d) => { L.harbour(t, { sea: 40 }); L.quayEdge(t, 900); const c = S.c, k = eOut(clamp(lt / .8)); c.strokeStyle = '#c8a050'; c.lineWidth = 6; c.beginPath(); c.moveTo(700, 960); c.quadraticCurveTo(lerp(700, 1000, k), 850, lerp(700, 1300, k), lerp(960, 1040, k)); c.stroke();
      PP(t, 640, 1000, 46, C.ines, { mood: 'determined', reach: 1 }); sunk(1060, () => HR(1320, 1180, 46, { mood: 'scared', armL: [2.4, .3] })); }, d => PU(d, 960, 760, 1.15, 1.25))],
    ['four', V((t, lt, d) => { L.harbour(t, { sea: 40 }); L.quayEdge(t, 900); const k = eIO(clamp(lt / d)); const c = S.c; c.strokeStyle = '#c8a050'; c.lineWidth = 6; c.beginPath(); c.moveTo(380, 960); c.lineTo(1300, lerp(1040, 960, k)); c.stroke();
      [C.ines, C.fish1, C.fish2, C.old].forEach((O, i) => PP(t, 400 + i * 120, 1000, 44, O, { mood: 'determined', lean: -.25, reach: 1 })); sunk(1060 - 0, () => HR(1320, lerp(1180, 1060, k), 46, { mood: 'scared', armL: [2.4, .3] })); }, d => PU(d, 900, 760, 1.15, 1.22))],
    ['lose', V((t, lt) => { L.harbour(t, { sea: 40 }); const c = S.c; c.fillStyle = '#6b4636'; rr(930, 860, 70, 110, 10); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#5d5446'; ell(960, 950, 160, 26); c.fill(); }, d => PU(d, 960, 900, 2.6, 2.8))],
    ['keep', HC(bgHarb({ sea: 40 }), { mood: 'tired' })],
    ['your', V((t, lt) => { P.infoBg(t); P.bigText(lt, .1, 'YOUR RULE', 960, 300, 90, { fill: UI.key }); P.bigText(lt, .6, 'ROCK & SAND ONLY', 960, 500, 110, { fill: '#8fffb0' }); P.bigText(lt, 1.6, 'NEVER SHINY MUD', 960, 700, 110, { fill: UI.hot }); })],
  ]);
  fx(P0(20), 'whoosh', -8); fx(A('drag', 20), 'gurgle', -4);
  // ======================================== 21–26 САМОЛЁТ
  dayCard(21, 'ONE PLANE LEFT', 'DAY 6', 'SEA −60 M');
  resAt(P0(21), { day: 6, sea: 60, people: 3000 }); fx(P0(21), 'amb:wind');
  const pl = (t, x, y, s, o = {}) => plane(t, x, y, s, o);
  seq(21, [
    [null, V((t, lt) => L.airstrip(t, { add: () => pl(t, 1000, 780, .55, {}) }), d => PA(d, 800, 1100, 560, 1.05))],
    ['fuel', V((t, lt) => { P.infoBg(t); P.bigText(lt, .1, 'FUEL: ONE FLIGHT', 960, 480, 120, { fill: UI.hot }); })],
    ['hundred', V((t, lt, d) => { P.infoBg(t); P.bigText(lt, 0, '180 SEATS', 960, 380, 150, { fill: UI.key }); P.bigText(lt, .9, '3,000 PEOPLE', 960, 640, 150, { fill: UI.hot }); })],
  ]);
  seq(22, [
    [null, V((t, lt, d) => { L.airstrip(t, { add: (g) => crowd(t, g, 40, { n: 40, band: [620, 1000], xRange: [-100, 2000], seed: 3, sex: 'mix', face: 960 }) }); }, d => PU(d, 960, 700, 1.05, 1.12))],
    ['then', V((t, lt) => { P.infoBg(t, '#1a1410'); P.lotteryNote(lt, 960, 520, 1.6, 'YOU', clamp((lt - .3) * 2)); }), { hits: [.3] }],
    ['you\'re', V((t, lt) => { L.airstrip(t); HR(800, 1060, 52, { mood: 'worried' }); PP(t, 1040, 1060, 32, L.CAST.lia, { mood: 'happy' }); PP(t, 1160, 1060, 36, L.CAST.fish1, { mood: 'neutral' }); })],
  ]);
  seq(23, [
    [null, PC(C.ines, (t) => L.airstrip(t), { mood: 'determined' })],
    ['she', V((t, lt) => { L.airstrip(t); HR(760, 1060, 60, { mood: 'worried', look: [10, 0] }); PP(t, 1160, 1060, 60, C.ines, { mood: 'happy', facing: -1 }); }, d => PU(d, 960, 760, 1.05, 1.12))],
    [['it', 1], PC(C.ines, (t) => L.airstrip(t), { mood: 'worried' })],
  ]);
  seq(24, [
    [null, V((t, lt) => L.airstrip(t, { add: (g) => crowd(t, g, 40, { n: 46, band: [640, 1040], xRange: [-200, 2100], seed: 5, sex: 'mix', face: -1, extra: [{ y: 720, kind: 'plane', draw: () => pl(t, 1300, 720, .45) }] }) }), d => PA(d, 1100, 800, 700, 1.1))],
    ['mother', PC(C.mom, (t) => L.airstrip(t), { mood: 'worried', after: (t) => { const c = S.c; c.fillStyle = '#f4efe2'; ell(1200, 1020, 90, 70); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#eee6dc'; ell(1180, 980, 46, 46); c.fill(); c.stroke(); } })],
    ['never', V((t, lt) => { P.infoBg(t, '#1a1410'); P.lotteryNote(lt, 960, 520, 1.6, 'NOT DRAWN', 1); })],
  ]);
  fx(P0(24), 'amb:crowd'); fx(A('mother', 24), 'groan', -12);
  seq(25, [
    [null, HC((t) => L.airstrip(t, { add: () => pl(t, 1100, 760, .7) }), { mood: 'worried', look: [14, -4] })],
    ['down', V((t) => L.vista(t, { sea: 60, tod: 'grey' }), d => PU(d, 960, 520, 1.2, 1.4))],
    ['boarding', V((t, lt, d) => { P.infoBg(t, '#1a1410'); const k = eIO(clamp(lt / (d * .7))); boardingPass(lerp(700, 1200, k), 540, 1, lerp(-.05, .08, k), 'SEAT 31C', 1); }), { hits: [.2] }],
  ]);
  fx(A('boarding', 25), 'cloth', -6);
  seq(26, [
    [null, V((t, lt, d) => L.airstrip(t, { add: () => { const k = clamp(lt / d); pl(t, lerp(1200, 300, eIO(k)), 760, .55, { facing: -1, lift: Math.max(0, k - .4) * 600, pitch: Math.max(0, k - .4) * .3 }); } }), d => PA(d, 1100, 700, 600, 1.05))],
    ['gone', V((t, lt, d) => { L.harbour(t, { sea: 60, tod: 'grey' }); const c = S.c, k = lt / d; c.save(); c.translate(lerp(900, 1600, k), lerp(300, 120, k)); c.scale(.15, .15); pl(t, 0, 0, 1, { facing: 1, lift: 1 }); c.restore(); })],
    ['it\'s', HC(bgHarb({ sea: 60, tod: 'grey' }), { mood: 'tired' })],
    ['three', V((t, lt) => { P.infoBg(t); P.bigText(lt, .1, '300 DAYS', 960, 500, 180, { fill: UI.key }); })],
  ]);
  fx(P0(26), 'jet', -2); fx(A('silence', 26), 'amb:wind');
  // ======================================== 27–31 ЛОДКА ОТЦА
  dayCard(27, 'THE SOUTHERN CLIFFS', 'DAY 9', 'SEA −90 M');
  resAt(P0(27), { day: 9, sea: 90, people: 2820 });
  const southCliff = (t, o = {}) => { L.vista(t, { sea: 90, tod: 'day', ...o }); const c = S.c; c.fillStyle = '#4a4438'; poly([[300, 700], [700, 640], [1300, 760], [1700, 900], [1700, 1300], [300, 1300]]); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 4; c.stroke();
    L.boatSide(1050, 720, .3, { col: '#2f5f9a', stripe: '#d8442f', name: 'MARIA', mudC: '#3a342c' }); c.fillStyle = '#6f7a4a'; c.fillRect(-400, 960, W + 800, 400); };
  seq(27, [
    [null, V((t, lt, d) => { southCliff(t); HR(500, 1060, 46, { view: 'back' }); }, d => PO(d, 900, 700, 1.25, 1.05))],
    ['you', V((t, lt) => { southCliff(t); P.binoMask(1); }, d => PU(d, 1050, 660, 2.6, 2.9))],
    ['blue', V((t, lt) => { southCliff(t); P.binoMask(1); }, d => PU(d, 1050, 650, 4, 4.4))],
    ['on', HC((t) => southCliff(t), { mood: 'scared' })],
  ]);
  seq(28, [
    [null, V((t, lt, d) => { L.descent(t, { kind: 'ridges', tod: 'day', add: () => walkHero(lt, d, 500, 900, lerp(800, 860, lt / d), 40, { mood: 'determined' }) }); })],
    ['three', V((t, lt) => { P.infoBg(t); P.bigText(lt, .1, '3 HOURS', 960, 500, 160); })],
    ['empty', V((t) => { L.vista(t, { sea: 90 }); const c = S.c; c.fillStyle = '#4a4438'; c.fillRect(-400, 800, W + 800, 500); L.boatSide(960, 880, .9, { col: '#2f5f9a', stripe: '#d8442f', name: 'MARIA', mudC: '#3a342c' }); }, d => PU(d, 960, 640, 1, 1.1))],
    ['no', V((t, lt) => { P.infoBg(t); ['NO DINGHY', 'NO NETS', 'NO WATER CANS', 'NO KNIFE'].forEach((s, i) => P.bigText(lt, i * .45, s, 960, 300 + i * 150, 84, { fill: i === 3 ? UI.hot : '#fff' })); })],
  ]);
  fx(A('no', 28), 'tick', -8);
  seq(29, [
    [null, V((t, lt) => { P.infoBg(t, '#1a1410'); notebook(960, 540, 1.1, -.03, ['DAY 1 — 23:40', 'Tide wrong. Water going out', 'Fell 30 m by midnight.'], clamp(lt), {}); })],
    ['fell', V((t, lt) => { P.infoBg(t, '#1a1410'); notebook(960, 540, 1.3, -.03, ['Fell 30 m by midnight.', 'Fish everywhere.', 'Going for the', 'SWEET WATER.'], clamp(lt / 2.5), {}); }, d => PU(d, 960, 540, 1, 1.1))],
  ]);
  fx(P0(29), 'film', -8);
  const groove = (t) => { L.vista(t, { sea: 120, tod: 'day', hz: 300 }); const c = S.c; c.fillStyle = '#5a5246'; c.fillRect(-400, 560, W + 800, 900); c.strokeStyle = '#3a342c'; c.lineWidth = 26; c.beginPath(); c.moveTo(1000, 1200); c.quadraticCurveTo(900, 800, 960, 560); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 4; c.stroke(); };
  seq(30, [
    [null, V((t) => groove(t), d => [[0, 960, 900, 1.3], [d, 960, 600, 1.1]])],
    ['towards', V((t) => groove(t), d => PU(d, 960, 520, 1.4, 1.8))],
    ['he', HC((t) => groove(t), { mood: 'worried', look: [0, 8] })],
  ]);
  seq(31, [
    [null, V((t, lt) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a7a9a'); g.addColorStop(1, '#0a2a3a'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
      c.fillStyle = '#c8b890'; c.fillRect(-400, 900, W + 800, 400); for (let i = 0; i < 30; i++) { const u = (lt * .4 + rnd(i, 2)) % 1; c.fillStyle = 'rgba(200,240,255,.7)'; ell(960 + (rnd(i, 3) - .5) * 120 + Math.sin(u * 9 + i) * 10, 900 - u * 900, 6, 6); c.fill(); }
      P.bigText(lt, .4, 'FRESH WATER FROM THE SEA FLOOR?', 960, 160, 64, { fill: UI.key }); })],
    ['you', V((t, lt) => { P.infoBg(t, '#1a1410'); notebook(960, 540, 1.5, -.03, ['Going for the', 'SWEET WATER.'], 1, {}); }, d => PU(d, 960, 540, 1, 1.15))],
    ['wrong', HC(bgVista({ sea: 120 }), { mood: 'determined' })],
  ]);
}
