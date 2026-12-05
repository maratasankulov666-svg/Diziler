// Часть 3 ep05: разговор светом (64–69), спуск (70–77), отец (78–83), свет для всех (84–87), день 365 и финал (88–95).
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, poly, glow, puff, sparks, fire, beam, stars, hero, armTo, personDraw, crowd, ground, stage, T, UI, fmt, pill, flat, walkPose, L, P, W, H, PU, PA, PO, mk } from './sk.js';

export function part3(X) {
  const K = mk(X), { A, P0, PE, AT, fx, resAt, seq, dayCard, V, HC, PC, bgHarb, bgVista, bgNight, bgInfo, HR, PP, walkHero, walkP, sunk, zoomBg } = K;
  const C = L.CAST, LB = { x: 1150, y: 560 };
  const brush = (cc, [x, y], R) => { cc.strokeStyle = '#5a3a22'; cc.lineWidth = R * .14; cc.beginPath(); cc.moveTo(x, y); cc.lineTo(x + R * .5, y - R * .7); cc.stroke(); cc.fillStyle = '#f4f2ea'; cc.beginPath(); cc.ellipse(x + R * .58, y - R * .82, R * .12, R * .2, .6, 0, TAU); cc.fill(); };
  const morse = (txt, sub) => V((t, lt) => { bgNight()(t); L.lightDot(t, { x: 960, y: 300, on: L.morseAt(lt, txt.replace(/[^A-Z ]/g, '')), r: 40 }); P.bigText(lt, .2, txt, 960, 640, 110, { fill: UI.key }); if (sub) P.bigText(lt, .8, sub, 960, 800, 60); });
  // ======================================== 64–69 РАЗГОВОР СВЕТОМ
  seq(64, [
    [null, V((t, lt) => { P.infoBg(t, '#1a1410'); const c = S.c; c.fillStyle = '#7a2a22'; rr(560, 240, 800, 560, 16); c.fill(); c.fillStyle = '#efe8d4'; rr(600, 270, 720, 500, 8); c.fill(); c.fillStyle = '#16181d'; c.font = '56px Anton'; c.textAlign = 'left';
      ['A  · —', 'C  — · — ·', 'E  ·', 'L  · — · ·', 'O  — — —', 'S  · · ·'].forEach((s, i) => c.fillText(s, 680, 350 + i * 72)); P.bigText(lt, .2, 'MORSE CODE', 960, 170, 80, { fill: UI.key }); }, d => PU(d, 960, 520, 1, 1.08))],
    ['and', V((t, lt) => L.gallery(t, { lightBelow: { ...LB, on: L.morseAt(lt, 'ALIVE') }, add: () => { const on = L.morseAt(lt + .3, 'SEA'); HR(760, 990, 64, { view: 'back', lamp: true }); if (on) glow(780, 640, 200, '#fff6d0', .6); } }), d => PU(d, 960, 600, 1.05, 1.12))],
    ['alive', morse('ALIVE')], ['sea', morse('SEA HERE · FISH · RAIN')], ['do', morse('DO NOT COME', 'SLOPE')],
  ]);
  fx(A('alive', 64), 'beep', -10); fx(A('do', 64), 'beep', -10);
  seq(65, [
    [null, HC(bgNight(), { mood: 'determined', light: .5, tint: ['#0a1230', .3] })],
    ['bottom', V((t, lt, d) => { P.slideDiagram(t, lt, .2); P.bigText(lt, .1, 'BOTTOM: SAFE', 1500, 960 - 100, 64, { fill: '#8fffb0' }); P.bigText(lt, .8, 'THE WAY DOWN: DEADLY', 700, 300, 64, { fill: UI.hot }); })],
    ['slopes', V((t, lt, d) => P.slideDiagram(t, lt, clamp(lt / d)), {}, { shakes: [.4] })],
  ]);
  resAt(P0(66), { day: 250, sea: 2500, air: 80, people: 2800 });
  const snowy = (t, lt) => { L.harbour(t, { sea: 2500, tod: 'grey' }); const c = S.c; c.fillStyle = 'rgba(230,236,240,.35)'; c.fillRect(-400, -400, W + 800, H + 800); for (let i = 0; i < 120; i++) { c.fillStyle = 'rgba(255,255,255,.8)'; ell((rnd(i, 2) * W + lt * 20) % W, (rnd(i, 3) * H + lt * 60) % H, 3, 3); c.fill(); } };
  seq(66, [
    [null, V((t, lt) => { snowy(t, lt); L.quayEdge(t, 940); for (let i = 0; i < 4; i++) PP(t, 400 + i * 360, 1040, 44, [C.old, C.mom, C.fish1, C.lia][i], { mood: 'tired', walk: lt * .8 + i }); P.bigText(lt, .4, '−15°C', 1500, 220, 120, { fill: '#8fd0ff' }); })],
    [['air', 1], V((t, lt, d) => { P.infoBg(t); P.gaugeBar(830, 180, 260, 600, lerp(80, 75, clamp(lt / d)), 110, '#e07a4a', 'AIR', '75%'); })],
    ['no', V((t, lt) => { L.vista(t, { sea: 2500, tod: 'grey', cloudsBelow: 1 }); P.bigText(lt, .2, 'NO RAIN · 3 MONTHS', 960, 200, 90, { fill: UI.hot }); })],
    [['the', 1], PC(C.old, (t, lt) => snowy(t, lt), { mood: 'tired', after: (t) => { const c = S.c; c.fillStyle = 'rgba(255,255,255,.5)'; ell(1060 + Math.sin(t * 2) * 10, 640, 30 + (t * 30 % 20), 16); c.fill(); } })],
    ['two', V((t, lt, d) => { P.infoBg(t); const n = Math.round(lerp(2800, 2600, eIO(clamp((lt - 1.2) / 2)))); P.bigText(lt, 0, fmt(n) + ' PEOPLE', 960, 520, 150, { fill: n < 2700 ? UI.hot : '#fff' }); })],
  ]);
  fx(P0(66), 'amb:wind'); fx(A('the', 66, 1), 'cough_old', -4); resAt(A('air', 66, 1), { air: 75 }); resAt(A('then', 66, 1), { people: 2600 });
  seq(67, [
    [null, V((t, lt) => L.vista(t, { sea: 2500, tod: 'night', hz: 300, lightBelow: { ...LB, on: L.morseAt(lt, 'HERE') } }), d => PU(d, LB.x, LB.y, 2.2, 2.6))],
    ['here', morse('HERE +18°C', 'RAIN EVERY WEEK')],
  ]);
  seq(68, [
    [null, V((t, lt) => L.gallery(t, { lightBelow: { ...LB, on: L.dadCode(lt) }, add: () => { HR(620, 990, 64, { view: 'back' }); PP(t, 1000, 990, 66, C.bran, { back: true, armL: [2.8, .2], armR: [-2.8, -.2] }); } }), d => PU(d, 860, 640, 1, 1.08))],
    ['fires', PC(C.bran, bgNight(), { mood: 'determined' })],
    ['i', PC(C.bran, bgNight(), { mood: 'tired', ks: d => PU(d, 960, 600, 1.1, 1.18) })],
    [['the', 3], V((t, lt) => { P.infoBg(t, '#1a0a0a'); P.bigText(lt, 0, 'RULE 1 STAYS', 960, 520, 150, { fill: UI.hot }); })],
  ]);
  resAt(P0(69), { day: 299, sea: 2990 });
  seq(69, [
    [null, V((t, lt) => L.vista(t, { sea: 2990, tod: 'night', hz: 300, lightBelow: { ...LB, on: L.morseAt(lt, 'COME') } }), d => PU(d, LB.x, LB.y, 2.0, 2.6))],
    ['come', V((t, lt) => { bgNight()(t); L.lightDot(t, { x: 960, y: 300, on: L.morseAt(lt, 'COME'), r: 50 }); P.bigText(lt, .1, 'COME.', 960, 640, 220, { fill: UI.key }); }), { hits: [.05] }],
  ]);
  fx(A('come', 69), 'heartbeat', -2);
  // ======================================== 70–77 СПУСК
  dayCard(70, 'MIDNIGHT', 'DAY 300', 'RULE 1 — BROKEN');
  resAt(P0(70), { day: 300, sea: 3000, air: 75, people: 2600 }); fx(P0(70), 'mus', .55); fx(P0(70), 'amb:night');
  const team = [C.ines, C.mom, C.fish1, C.fish2, C.old, C.lia];
  seq(70, [
    [null, V((t, lt) => L.cape(t, { tod: 'night', sea: 3000, lightBelow: { x: 1300, y: 560, on: L.dadCode(lt) } }), d => PU(d, 400, 500, 1.6, 1.8))],
    ['with', V((t, lt) => { L.gallery(t, { tod: 'night' }); const g = ground({ horizon: 300, y0: 1080, s0: 1 }); const st = stage(); team.forEach((O, i) => { const x = 360 + i * 230, y = 1000 + (i % 2) * 30; st.add(g.z(y), () => PP(t, x, y, O === C.lia ? 34 : 52, O, { mood: 'determined' })); }); st.add(g.z(1050), () => HR(1760, 1050, 54, { mood: 'determined', lamp: true })); st.flush(); }, d => PA(d, 800, 1100, 700, 1.1))],
    ['an', PC(C.old, bgNight(), { mood: 'tired' })],
  ]);
  const cliffDown = (t, lt, d, o = {}) => L.descent(t, { kind: 'cliff', lightBelow: { x: 300, y: 330, on: L.dadCode(lt) }, add: () => { L.cable([780, -200], [900, 1300], 40);
    const y = lerp(o.y0 || 300, o.y1 || 520, lt / d); HR(845 + (y - 300) * .045, y, 44, { view: 'back', lamp: true, beam: 2.2, armL: [3, .2], armR: [2.8, .3] }); if (o.lia) PP(t, 845 + (y - 300) * .045, y - 150, 22, C.lia, { mood: 'scared' });
    PP(t, 840 + (y - 500) * .045, y - 260, 40, C.ines, { back: true }); } });
  seq(71, [
    [null, V((t, lt, d) => cliffDown(t, lt, d), d => [[0, 860, 420, 1.3], [d, 860, 520, 1.2]])],
    ['rocks', V((t, lt, d) => { cliffDown(t, lt, d); for (let i = 0; i < 6; i++) { const b = { y: 560 + 0.5 * 2400 * Math.pow(Math.max(0, lt - .3 - i * .12), 2) }; if (b.y < 1300) { S.c.fillStyle = '#4a4036'; ell(880 + i * 20, b.y, 14, 10); S.c.fill(); } } }, d => PU(d, 880, 600, 1.4, 1.5), { shakes: [.3] })],
    [['you', 1], V((t, lt, d) => cliffDown(t, lt, d, { lia: 1 }), d => PU(d, 860, 460, 1.8, 1.9))],
    ['her', PC(C.lia, bgNight(), { mood: 'scared', R: 120, y: H + 380 })],
  ]);
  fx(A('rocks', 71), 'crack', -6); fx(A('land', 71), 'thud', -16);
  const ridgeWalk = (t, lt, d, o = {}) => L.descent(t, { kind: 'ridges', tod: 'night', add: () => { const st = stage(), g = ground({ horizon: 300, y0: 1080, s0: 1 });
    team.forEach((O, i) => { const x = 360 + i * 150 + lt * 50, y = 900 - i * 40 - lt * 8; st.add(g.z(y), () => PP(t, x, y, (O === C.lia ? 20 : 30) * g.s(y) * 1.6, O, { walk: lt * 1.4 + i, facing: 1 })); });
    st.add(g.z(950), () => HR(220 + lt * 50, 950, 38, { view: 'side', lamp: true, beam: -.2 })); st.flush(); } });
  seq(72, [
    [null, V((t, lt, d) => ridgeWalk(t, lt, d), d => PA(d, 700, 1000, 760, 1.15))],
    ['one', V((t, lt, d) => { L.descent(t, { kind: 'ridges', tod: 'night' }); const k = eIO(clamp((lt - .6) / 1.2)); sunk(860, () => PP(t, 1000, 860 + k * 130, 56, C.fish1, { mood: 'scared', wave: 1 }), '#3a3a40'); }, d => PU(d, 1000, 720, 1.4, 1.5), { shakes: [.7] })],
    ['six', V((t, lt, d) => { L.descent(t, { kind: 'ridges', tod: 'night' }); const c = S.c, k = eIO(clamp(lt / d)); c.strokeStyle = '#c8a050'; c.lineWidth = 6; c.beginPath(); c.moveTo(200, 900); c.lineTo(1100, 860); c.stroke();
      [C.ines, C.fish2, C.mom, C.old].forEach((O, i) => PP(t, 260 + i * 130, 920, 50, O, { lean: -.3, reach: 1, mood: 'determined' })); sunk(880, () => PP(t, 1120, lerp(1010, 900, k), 56, C.fish1, { mood: 'scared', wave: 1 }), '#3a3a40'); }, d => PU(d, 800, 760, 1.2, 1.25))],
    ['he', PC(C.fish1, bgNight(), { mood: 'happy', after: (t, lt) => P.bigText(lt, .3, 'NO BOOTS', 960, 170, 90) })],
  ]);
  fx(A('sinks', 72), 'gurgle', -4);
  resAt(P0(73), { day: 301, sea: 3010, air: 88 });
  seq(73, [
    [null, V((t, lt) => { L.descent(t, { kind: 'hollow', tod: 'dawn', gasA: 1 }); ridgeWalkSmall(t, lt); }, d => PU(d, 960, 700, 1.05, 1.12))],
    ['thick', HC((t, lt) => { L.descent(t, { kind: 'hollow', tod: 'dawn' }); }, { mood: 'tired', lamp: true })],
    [['and', 1], V((t, lt, d) => { L.descent(t, { kind: 'hollow', tod: 'dawn', gasA: 1.6 }); }, d => PU(d, 960, 700, 1.2, 1.35))],
    ['gone', HC((t, lt) => L.descent(t, { kind: 'hollow', tod: 'dawn', gasA: 1.6 }), { mood: 'scared' }), { hits: [.05] }],
  ]);
  function ridgeWalkSmall(t, lt) { const st = stage(), g = ground({ horizon: 300, y0: 1080, s0: 1 }); team.forEach((O, i) => { const x = 700 + i * 120 + lt * 30, y = 820 + (i % 3) * 30; st.add(g.z(y), () => PP(t, x, y, (O === C.lia ? 22 : 32), O, { walk: lt + i, mood: 'tired' })); }); st.flush(); }
  fx(A('gone', 73), 'hit', -4); fx(A('gone', 73), 'heartbeat', -4);
  seq(74, [
    [null, PC(C.ines, (t) => L.descent(t, { kind: 'hollow', tod: 'dawn', gasA: 1.6 }), { mood: 'scared', after: (t, lt) => P.bigText(lt, .1, 'RUN!', 960, 180, 160, { fill: UI.hot }) }), { hits: [.05] }],
    ['nobody', V((t, lt, d) => { L.descent(t, { kind: 'hollow', tod: 'dawn', gasA: 1.4 }); team.forEach((O, i) => PP(t, 700 + i * 120 - lt * 160, 820 - lt * 40 + (i % 3) * 30, O === C.lia ? 22 : 32, O, { walk: lt * 3 + i, facing: -1, lean: -.2, mood: 'scared' })); }, d => PA(d, 900, 700, 700, 1.15), { shakes: [.5] })],
    ['grab', V((t, lt, d) => { L.descent(t, { kind: 'ridges', tod: 'dawn' }); const x = lerp(1100, 700, clamp(lt / d)); PP(t, x + 120, 900, 54, C.old, { mood: 'tired', lean: -1.1 }); walkHero(lt, d, 1000, 600, 900, 50, { view: 'side', mood: 'determined', armL: [-1.2, .2], armR: [-1.3, .3], k: .6 }); }, d => PU(d, 860, 720, 1.2, 1.3))],
    ['coughing', PC(C.old, (t) => L.descent(t, { kind: 'ridges', tod: 'dawn' }), { mood: 'tired', after: (t, lt) => { const c = S.c; for (let i = 0; i < 3; i++) { const u = (lt * 1.2 + i / 3) % 1; c.fillStyle = `rgba(255,255,255,${.5 * (1 - u)})`; ell(1080 + u * 80, 640 - u * 30, 16 + u * 30, 10 + u * 16); c.fill(); } } })],
  ]);
  fx(A('run', 74), 'hit', -4); fx(A('falls', 74), 'thud', -4); fx(A('coughing', 74), 'cough_old', -2); fx(A('coughing', 74, 1), 'cough_old', -4);
  seq(75, [
    [null, V((t, lt) => L.descent(t, { kind: 'ship', tod: 'night', fireOn: 1 }), d => PU(d, 1000, 700, 1.0, 1.12))],
    ['rust', V((t, lt) => { L.descent(t, { kind: 'ship', tod: 'night', fireOn: 1 }); const g = ground({ horizon: 300, y0: 1080, s0: 1 }), st = stage(); [[C.lia, 1050, 940, 26], [C.mom, 1300, 950, 40], [C.ines, 1380, 960, 42]].forEach(([O, x, y, R]) => st.add(g.z(y), () => PP(t, x, y, R, O, { mood: 'happy' }))); st.flush(); }, d => PU(d, 1180, 860, 1.6, 1.7))],
    [['the', 2], PC(C.lia, (t) => L.descent(t, { kind: 'ship', tod: 'night', fireOn: 1 }), { mood: 'happy', R: 120, y: H + 380 })],
  ]);
  fx(P0(75), 'amb:fire');
  seq(76, [
    [null, V((t, lt, d) => { L.descent(t, { kind: 'ridges', tod: 'dawn' }); ridgeWalkSmall(t, lt); }, d => [[0, 960, 500, 1.1], [d, 960, 700, 1.15]])],
    [['the', 1], PC(C.old, (t) => L.descent(t, { kind: 'ridges', tod: 'dawn' }), { mood: 'happy' })],
    [['air', 1], V((t, lt, d) => { P.infoBg(t); const v = Math.round(lerp(88, 110, eIO(clamp(lt / d)))); P.gaugeBar(830, 180, 260, 600, v, 120, '#5adc7a', 'AIR', v + '%'); })],
  ]);
  resAt(A('air', 76, 1), { air: 90 }); resAt(A('hundred', 76, 1), { air: 100 }); resAt(PE(76) - .4, { air: 110 });
  resAt(P0(77), { day: 302, sea: 3020, air: 110 });
  seq(77, [
    [null, V((t, lt) => L.descent(t, { kind: 'shore', tod: 'dawn' }), d => [[0, 960, 900, 1.3], [d, 960, 560, 1.0]])],
    ['a', V((t, lt) => { L.descent(t, { kind: 'shore', tod: 'dawn' }); L.gulls(t, 6, [400, 200, 1200, 300], 4, .4); }, d => PU(d, 960, 520, 1.1, 1.25))],
    [['and', 1], V((t, lt) => { L.descent(t, { kind: 'shore', tod: 'grey' }); L.rain(t, { a: .5 }); }, d => PU(d, 960, 600, 1.0, 1.08))],
    ['thirteen', V((t, lt) => { L.descent(t, { kind: 'shore', tod: 'grey', add: (g) => { const st = stage(); [...team, null].forEach((O, i) => { const x = 400 + i * 190, y = 900 + (i % 2) * 40; st.add(g.z(y), () => O ? PP(t, x, y, O === C.lia ? 36 : 50, O, { mood: 'happy', look: [0, -12] }) : HR(x, y, 52, { mood: 'happy', look: [0, -10] })); }); st.flush(); } }); L.rain(t, { a: .55 }); }, d => PU(d, 960, 700, 1.05, 1.12))],
  ]);
  fx(A('waves', 77), 'amb:sea'); fx(A('gulls', 77), 'gull', -8); fx(A('rain', 77), 'wind', -6); fx(A('rain', 77), 'mus', .6);
  // ======================================== 78–83 ОТЕЦ
  seq(78, [
    [null, V((t, lt) => L.beach(t, { tod: 'grey', tents: 1, spring: 1, campfire: .8, gullsN: 4, rain: .4 }), d => PO(d, 600, 600, 1.4, 1.05))],
    ['forty', V((t, lt) => L.beach(t, { tod: 'grey', tents: 1, spring: 1, campfire: .8, add: (st, g) => crowd(t, g, 30, { n: 26, band: [620, 1000], xRange: [100, 1300], seed: 41, sex: 'mix', face: 1, stage: st }) }), d => PA(d, 500, 800, 700, 1.15))],
    ['sailors', V((t, lt) => L.descent(t, { kind: 'ship', tod: 'day' }), d => PA(d, 1100, 800, 600, 1.1))],
  ]);
  const dadShot = (t, lt, o = {}) => L.beach(t, { tod: 'grey', boat: { x: 1450, y: 860 }, add: (st, g) => { st.add(g.z(900), () => PP(t, 1180, 900, 56, C.tom, { mood: o.mood || 'neutral', facing: -1, look: [-8, 0] })); if (o.hero) st.add(g.z(920), () => HR(o.hx || 700, 920, 54, { mood: o.hm || 'scared', view: 'front' })); } });
  seq(79, [
    [null, V((t, lt) => { dadShot(t, lt); const c = S.c; c.strokeStyle = '#6a4a2a'; c.lineWidth = 7; c.beginPath(); c.moveTo(1130, 900); c.lineTo(1120, 760); c.stroke(); }, d => PU(d, 1180, 720, 1.5, 1.8))],
    ['one', V((t, lt) => { dadShot(t, lt); const c = S.c; c.fillStyle = '#d8cfba'; rr(1186, 840, 18, 56, 4); c.fill(); }, d => PU(d, 1190, 860, 3, 3.2))],
    ['dad', HC((t, lt) => L.beach(t, { tod: 'grey' }), { mood: 'scared' })],
  ]);
  fx(A('dad', 79), 'mus', .7);
  seq(80, [
    [null, PC(C.tom, (t) => L.beach(t, { tod: 'grey' }), { mood: 'happy', facing: -1 })],
    ['he\'s', V((t, lt) => { L.beach(t, { tod: 'grey' }); HR(880, 1100, 90, { mood: 'happy', armL: [-.5, -1.4], armR: [.5, 1.4] }); PP(t, 1080, 1100, 92, C.tom, { mood: 'happy', facing: -1, reach: 1 }); }, d => PU(d, 980, 700, 1, 1.06))],
  ]);
  seq(81, [
    [null, PC(C.tom, (t) => L.beach(t, { tod: 'grey', boat: { x: 1450, y: 860 } }), { mood: 'neutral', facing: -1 })],
    ['ten', V((t, lt, d) => { P.infoBg(t); const c = S.c, k = clamp(lt / d); c.fillStyle = '#7a6a54'; poly([[-400, 300], [400, 300], [1500, 900], [-400, 900]]); c.fill(); const sx = lerp(900, 1250, k); c.fillStyle = '#2b6aa5'; poly([[sx, 300 + (sx - 400) * .545], [2300, 300 + (2300 - 400) * .545], [2300, 1300], [sx - 300, 1300]]); c.fill();
      const y = 300 + (sx - 60 - 400) * .545; PP(t, sx - 60, y, 34, C.tom, { walk: k * 6, facing: 1 }); P.bigText(lt, .3, '10 M A DAY = 15 MIN WALK', 960, 160, 70, { fill: UI.key }); })],
    [['the', 1], V((t, lt) => { const c = S.c; c.fillStyle = '#1f5a7e'; c.fillRect(-400, -400, W + 800, H + 800); for (let i = 0; i < 60; i++) { const x = (rnd(i, 2) * W + lt * (40 + rnd(i, 3) * 80) * (rnd(i, 4) < .5 ? 1 : -1) + W * 3) % W, y = 200 + rnd(i, 5) * 700; P.goat ? 0 : 0; c.fillStyle = '#c9d4da'; ell(x, y, 30, 10); c.fill(); } P.bigText(lt, .3, 'FISH EVERYWHERE', 960, 160, 80); })],
    ['clouds', V((t, lt) => { L.beach(t, { tod: 'grey', rain: 1 }); }, d => PU(d, 1300, 500, 1.2, 1.3))],
  ]);
  seq(82, [
    [null, V((t, lt) => L.beach(t, { tod: 'grey', lines: 9 }), d => PU(d, 300, 520, 1.6, 1.75))],
    ['for', V((t, lt) => { const c = S.c; c.save(); c.beginPath(); c.rect(-400, -400, W / 2 + 400, H + 800); c.clip(); L.wall(t, { n: 6, x0: 300, y0: 200, step: 110, day0: 296 }); c.restore();
      c.save(); c.beginPath(); c.rect(W / 2, -400, W, H + 800); c.clip(); c.translate(W / 2, 0); L.beach(t, { tod: 'grey', lines: 9 }); c.restore(); c.fillStyle = '#000'; c.fillRect(W / 2 - 4, 0, 8, H);
      P.bigText(lt, .4, 'TOP', W / 4, 120, 80, { fill: UI.key }); P.bigText(lt, .9, 'BOTTOM', W * .75, 120, 80, { fill: UI.key }); })],
  ]);
  seq(83, [
    [null, V((t, lt) => { L.vista(t, { sea: 3020, tod: 'grey', hz: 200 }); const c = S.c; c.fillStyle = '#8a8478'; poly([[200, 1100], [880, 120], [1040, 120], [1700, 1100]]); c.fill(); c.fillStyle = '#f2f4f6'; poly([[700, 400], [880, 120], [1040, 120], [1220, 400], [1100, 360], [960, 420], [820, 370]]); c.fill(); }, d => PU(d, 960, 400, 1, 1.1))],
    ['and', V((t, lt) => { P.infoBg(t, '#1a0a0a'); P.bigText(lt, .1, 'RULE 1 IS STILL THE LAW', 960, 520, 110, { fill: UI.hot }); })],
  ]);
  // ======================================== 84–87 СВЕТ ДЛЯ ВСЕХ
  resAt(P0(84), { day: 306, sea: 3060 });
  const pole = (x, y, s = 1) => { const c = S.c; c.strokeStyle = '#6a4a2a'; c.lineWidth = 6 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 140 * s); c.stroke(); c.fillStyle = '#f4f2ea'; c.beginPath(); c.moveTo(x, y - 140 * s); c.quadraticCurveTo(x + 40 * s, y - 130 * s + Math.sin(S.t * 6 + x) * 6 * s, x + 70 * s, y - 120 * s); c.lineTo(x, y - 110 * s); c.closePath(); c.fill(); };
  seq(84, [
    [null, V((t, lt, d) => L.descent(t, { kind: 'ridges', tod: 'day', add: () => { walkHero(lt, d, 600, 1000, 820, 40, {}); PP(t, lerp(450, 850, lt / d), 830, 40, C.fish2, { walk: lt * 1.5 }); } }), d => PA(d, 700, 900, 700, 1.15))],
    ['on', V((t, lt) => { L.descent(t, { kind: 'ridges', tod: 'day' }); pole(700, 880, 1.4); pole(1100, 700, .9); pole(1380, 590, .6); }, d => PU(d, 900, 700, 1.1, 1.2))],
  ]);
  fx(A('pole', 84), 'shovel', -6);
  seq(85, [
    [null, V((t, lt) => { L.harbour(t, { sea: 3060, tod: 'grey' }); L.quayEdge(t, 940); HR(760, 1040, 46, { mood: 'tired' }); PP(t, 1160, 1040, 48, C.bran, { facing: -1, mood: 'worried' }); const c = S.c; c.fillStyle = '#c9d4da'; ell(830, 960, 24, 8); c.fill(); }, d => PU(d, 960, 800, 1.2, 1.3))],
    ['for', PC(C.bran, (t) => bgHarb({ sea: 3060, tod: 'grey' })(t), { mood: 'tired' })],
    ['i', PC(C.bran, (t) => bgHarb({ sea: 3060, tod: 'grey' })(t), { mood: 'tired', ks: d => PU(d, 960, 620, 1.15, 1.22), after: (t, lt) => P.bigText(lt, .8, 'RULE 1 IS OVER', 960, 170, 100, { fill: '#8fffb0' }) })],
  ]);
  seq(86, [[null, PC(C.bran, (t) => bgHarb({ sea: 3060, tod: 'dusk' })(t), { mood: 'neutral' })], ['he', HC(bgHarb({ sea: 3060, tod: 'dusk' }), { mood: 'neutral' })]]);
  seq(87, [
    [null, V((t, lt) => L.descent(t, { kind: 'ridges', tod: 'day', add: () => { const g = ground({ horizon: 300, y0: 1080, s0: 1 }); crowd(t, g, 30, { n: 30, band: [600, 1060], xRange: [100, 1500], seed: 51, sex: 'mix', face: 1 }); pole(700, 880, 1.4); } }), d => PA(d, 700, 1000, 700, 1.1))],
    ['at', V((t, lt) => { L.cape(t, { tod: 'night', sea: 3060, lamp: L.morseAt(lt, 'OK'), lightBelow: { x: 1300, y: 600, on: L.morseAt(lt + .7, 'OK') } }); }, d => PU(d, 800, 500, 1, 1.08))],
    [['down', 1], V((t, lt, d) => { P.infoBg(t); const n = Math.round(lerp(40, 2300, eIO(clamp(lt / d)))); P.bigText(lt, 0, fmt(n), 960, 460, 220, { fill: '#8fffb0' }); P.bigText(lt, .3, 'PEOPLE ON THE NEW SHORE', 960, 680, 70); })],
  ]);
  // ======================================== 88–95 ДЕНЬ 365 И ФИНАЛ
  dayCard(88, 'ONE YEAR', 'DAY 365', 'SEA −3,650 M');
  resAt(P0(88), { day: 365, sea: 3640, air: 112, people: 2600 }); fx(P0(88), 'mus', .45); fx(P0(88), 'amb:sea');
  seq(88, [
    [null, V((t, lt) => { L.beach(t, { tod: 'day', tents: 1 }); PP(t, 900, 960, 56, C.ines, { mood: 'determined', reach: 1 }); }, d => PU(d, 900, 760, 1.2, 1.3))],
    ['minus', V((t, lt, d) => L.gaugeScreen(t, lt, { title: 'TIDE GAUGE · NEW BEACH', k: .5 + .3 * clamp(lt / d), labels: ['DAY 360', '361', '362', '363', '364', '365'], fn: u => .1 + u * .8, value: '−3,640 M' }))],
    [['six', 1], V((t, lt, d) => L.gaugeScreen(t, lt, { title: 'TIDE GAUGE · NEW BEACH', k: .8 + .05 * clamp(lt / d), labels: ['DAY 360', '361', '362', '363', '364', '365'], fn: u => .1 + u * .8, value: '−3,650 M' }))],
    [['and', 3], V((t, lt, d) => L.gaugeScreen(t, lt, { title: 'TIDE GAUGE · NEW BEACH', k: .85 + .15 * clamp(lt / d), labels: ['DAY 360', '361', '362', '363', '364', '365'], fn: u => u < .85 ? .1 + u * .8 : .1 + .85 * .8, value: 'FLAT', valueCol: '#8fffb0' }), d => PU(d, 1500, 600, 1, 1.3))],
  ]);
  resAt(A('six', 88, 1), { sea: 3650 });
  seq(89, [[null, V((t, lt) => L.beach(t, { tod: 'day', gullsN: 3 }), d => PO(d, 1300, 600, 1.4, 1.1))]]);
  seq(90, [
    [null, V((t, lt, d) => { L.beach(t, { tod: 'day', lines: 9 }); PP(t, 460, 760, 50, C.tom, { reach: 1, facing: -1 }); }, d => PU(d, 340, 560, 1.6, 1.7))],
    ['stop', V((t, lt, d) => L.beach(t, { tod: 'day', lines: 9, stop: clamp(lt * 2) }), d => PU(d, 280, 420, 1.9, 2.0), { hits: [.05] })],
  ]);
  fx(P0(90), 'cloth', -6);
  seq(91, [
    [null, PC(C.tom, (t) => L.beach(t, { tod: 'dusk' }), { mood: 'neutral', facing: -1 })],
    ['don\'t', V((t, lt) => { bgNight()(t); P.radio(t, lt, 620, 760, 1, { talk: 1 }); P.bigText(lt, .1, 'DON\'T FOLLOW THE WATER DOWN.', 1250, 880, 50); P.bigText(lt, 1.6, 'WALK WITH IT.', 1250, 300, 110, { fill: UI.key }); })],
    [['the', 5], PC(C.tom, (t) => L.beach(t, { tod: 'dusk', boat: { x: 1450, y: 860 } }), { mood: 'happy', facing: -1 })],
  ]);
  fx(A('walk', 91), 'sparkle', -6);
  seq(92, [
    [null, HC((t) => L.beach(t, { tod: 'dusk' }), { mood: 'neutral' })],
    ['they', V((t, lt) => { P.infoBg(t); P.bigText(lt, 0, 'NOT A WARNING.', 960, 400, 110); P.bigText(lt, .6, 'DIRECTIONS.', 960, 600, 150, { fill: UI.key }); })],
    ['but', V((t, lt) => L.vista(t, { sea: 3650, tod: 'dusk', hz: 300 }), d => PO(d, 960, 400, 1.5, 1.0))],
    ['home', HC((t) => L.beach(t, { tod: 'dusk', boat: { x: 1450, y: 860 } }), { mood: 'happy' })],
  ]);
  resAt(P0(93) - .05, null);
  seq(93, [
    [null, V((t, lt) => { L.beach(t, { tod: 'dusk' }); P.pot(t, 960, 860, 1.2, { boil: 1 }); }, d => PU(d, 960, 760, 1.2, 1.3))],
    [['the', 4], V((t, lt) => { L.beach(t, { tod: 'dusk', campfire: 1 }); HR(760, 1040, 60, { mood: 'happy' }); PP(t, 1160, 1040, 62, C.tom, { mood: 'happy', facing: -1 }); }, d => PU(d, 960, 760, 1.05, 1.12))],
  ]);
  fx(P0(93), 'fire', -8);
  seq(94, [
    [null, V((t, lt) => { L.beach(t, { tod: 'night', boat: { x: 1450, y: 860, lamp: L.dadCode(lt) }, campfire: 1, lighthouseDot: 1 }); }, d => PU(d, 1300, 700, 1.1, 1.2))],
    ['three', V((t, lt) => { L.beach(t, { tod: 'night', boat: { x: 1450, y: 860, lamp: L.dadCode(lt) }, campfire: 1 }); }, d => PU(d, 1450, 700, 1.6, 1.8))],
    ['dinner', V((t, lt) => { L.beach(t, { tod: 'night', boat: { x: 1450, y: 860, lamp: L.dadCode(lt) }, campfire: 1 }); P.bigText(lt, .1, 'DINNER AT 8', 960, 260, 150, { fill: UI.key }); }, d => PO(d, 1100, 600, 1.2, 1.05))],
  ]);
  seq(95, [
    [null, V((t, lt) => { L.airstrip(t); P.bigText(lt, .3, 'THE LAST PLANE', 960, 200, 90); })],
    ['you', V((t, lt) => L.gallery(t, { lightBelow: { ...LB, on: L.dadCode(lt) }, add: () => HR(760, 990, 64, { view: 'back', lamp: true }) }), d => PU(d, 960, 600, 1, 1.1))],
    ['was', V((t, lt) => { P.infoBg(t); P.bigText(lt, 0, 'STAYING:', 960, 300, 110); P.bigText(lt, .6, 'A MISTAKE?', 960, 480, 110, { fill: UI.hot }); P.bigText(lt, 1.6, 'OR THE ONLY WAY?', 960, 660, 110, { fill: '#8fffb0' }); })],
    ['tell', V((t, lt) => { L.beach(t, { tod: 'night', boat: { x: 1450, y: 860, lamp: L.dadCode(lt) }, campfire: 1 }); P.bigText(lt, .1, 'TELL ME IN THE COMMENTS', 960, 260, 90, { fill: UI.key }); }, d => PO(d, 960, 540, 1.2, 1.0))],
  ]);
}
