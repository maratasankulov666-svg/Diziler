// Часть 3 ep06: гнездо (64–73), побег и огонь (74–80), рассвет на реке (81–87).
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, spring, ell, rr, rgba, mixC, poly, glow, puff, sparks, fire, shards, hero, personDraw, crowd, ground, stage, T, UI, fmt, pill, L, P, B, C, W, H, PU, PA, PO, mk, carryGroup } from './sk.js';
import { look } from '../../engine2/people.js';

export function part3(X) {
  const K = mk(X), { A, P0, PE, AT, fx, resAt, seq, dayCard, V, HC, PC, zoomBg, bgInfo, bgCity, bgDepot, bgBus, bgNest, HR, PP, walkHero, walkP, at } = K;
  const label = (lt, txt, x = 960, y = 210, bg = UI.hot) => pill(lt, .15, 99, x, y, txt, { bg, size: 58 });
  const RED = ['#3a0a08', .28];
  const nestRed = (kind, lx = 960, ly = 620, r = 560, o = {}) => (t) => L.nest(t, { kind, lights: [[lx, ly, r]], red: true, dark: o.dark ?? .62, off: o.off });
  // зал с людьми вдоль стен (o.walk — муравьи ходят между ними)
  const chamber = (t, lt, o = {}) => { L.nest(t, { kind: 'hall', lights: [[960, 640, o.r || 900]], red: true, dark: o.dark ?? .45 });
    const g = ground({ horizon: 560, y0: 1080, s0: 1 }); const st = stage();
    const ext = []; for (let i = 0; i < (o.ants ?? 5); i++) { const y = 760 + rnd(i, 4) * 260, x = ((lt * 60 * (i % 2 ? 1 : -1) + rnd(i, 3) * 2400) % 2400 + 2400) % 2400 - 240; ext.push({ x, y, draw: s => B.ant(t, x, y, 200 * s, { dist: lt * 60, seed: i + 20, facing: i % 2 ? 1 : -1, ant: i % 3 === 0 ? 'feel' : null }) }); }
    crowd(t, g, 34, { n: o.n || 60, band: [620, 1060], xRange: [-300, 2200], seed: o.seed || 12, sex: 'mix', mood: o.mood || 'tired', face: o.face ?? 960, stage: st, extra: ext });
    st.flush(); if (o.after) o.after(t, lt); };
  // цепочка людей за руки, идёт вправо (u — прогресс), y — линия, n — сколько видно
  const chain = (t, lt, o = {}) => { const n = o.n || 12, gap = o.gap || 120, R = o.R || 34, sp = o.speed ?? 80, st = stage();
    for (let i = 0; i < n; i++) { const x = (o.x0 ?? 1500) - i * gap + lt * sp, y = (o.y ?? 960) + Math.sin(i * 1.7) * 8, O = i === 0 ? null : i === 1 ? C.mia : i === 2 ? C.hana : look(i, 31, i % 2 ? 'f' : 'm');
      st.add(-y, () => { if (!O) hero(x, y, R * 1.05, { view: 'side', facing: 1, lamp: true, tint: RED, legL: [Math.sin(lt * 5) * .4, 0], legR: [-Math.sin(lt * 5) * .4, 0] }); else personDraw(t, x, y, i === 1 ? R * .7 : R, O, { walk: lt * sp / (4.4 * R), facing: 1, mood: o.mood || 'scared' });
        if (i) { const cc = S.c; cc.strokeStyle = '#1a1210'; cc.lineWidth = R * .1; cc.beginPath(); cc.moveTo(x + R * .5, y - R * 2.6); cc.lineTo(x + gap - R * .5, y - R * 2.6); cc.stroke(); } }); }
    for (const a of (o.ants || [])) st.add(-a.y, () => B.ant(t, a.x(lt), a.y, a.L || 150, { dist: lt * 100, seed: a.seed || 3, facing: a.f || -1, ant: a.feel ? 'feel' : null }));
    st.flush(); };

  // ======================================== 64–73 ГНЕЗДО
  dayCard(64, 'ONE NIGHT BEFORE THE FIRE', 'DAY 99');
  resAt(P0(64), { day: 99, fire: 1, people: 1 });
  seq(64, [
    [null, V((t, lt, d) => { L.avenue(t, { tod: 'night', cars: [], metro: 960 }); walkHero(lt, d, 600, 900, L.GY + 30, 34, { lamp: true, beam: .4, tint: ['#2a3a10', .2], propL: L.tank }); }, d => PU(d, 900, 760, 1.4, 1.55))],
    ['smell', HC(t => { L.sky(t, 'night'); }, { mood: 'worried', lamp: true, tint: ['#3a4a10', .3] })],
    ['tank', V((t, lt) => { L.sky(t, 'night'); hero(960, 1450, 120, { view: 'back' }); L.tank(S.c, [960, 1300], 240); }, d => PU(d, 960, 620, 1, 1.06))],
    ['red', HC(t => L.nest(t, { kind: 'hall', dark: .8 }), { mood: 'worried', lamp: true, tint: RED, after: (t) => { glow(960, 360, 120, '#ff2a1a', .8); } })],
    ['tracks', V((t, lt, d) => { nestRed('hall', 960, 700, 520)(t); const cc = S.c; cc.strokeStyle = '#4a3a30'; cc.lineWidth = 10; for (const s of [-1, 1]) { cc.beginPath(); cc.moveTo(960 + s * 500, 1100); cc.lineTo(960 + s * 40, 620); cc.stroke(); } B.column(t, { y: 940, L: 120, speed: 120, x0: 300, x1: 1700, seed: 5 }); walkHero(lt, d, 820, 960, 1000, 50, { view: 'back', lamp: true, tint: RED }); }, d => PU(d, 960, 640, 1.05, 1.15))],
  ]);
  fx(P0(64), 'amb:night'); fx(A('tracks', 64), 'amb:nest');
  seq(65, [
    [null, V((t, lt, d) => { nestRed('hall', 960, 600, 900, { dark: .4 })(t); hero(960, 1000, 40, { view: 'back', lamp: true, tint: RED }); }, d => [[0, 960, 700, 1.4], [d, 960, 500, 1]])],
    ['cathedral', V((t, lt, d) => { nestRed('hall', 960, 500, 1100, { dark: .35 })(t); hero(960, 1000, 28, { view: 'back', lamp: true, tint: RED }); }, d => [[0, 960, 600, 1], [d, 960, 400, 1.05]])],
    ['walls', V((t, lt) => { nestRed('hall', 600, 500, 900, { dark: .4, off: lt * 100 })(t); }, d => PA(d, 600, 1300, 500, 1.4))],
    ['side', V((t, lt) => { nestRed('hall', 960, 600, 800)(t); for (const x of [300, 1620]) { S.c.fillStyle = '#050302'; ell(x, 760, 120, 180); S.c.fill(); } B.ant(t, 300, 940, 160, { seed: 4, ant: 'feel' }); }, d => PU(d, 960, 600, 1.1, 1.2))],
    ['hum', HC(bgNest({ kind: 'hall' }), { mood: 'worried', lamp: true, tint: RED, look: [0, -6] })],
  ]);
  fx(A('hum', 65), 'rumble', -14, 3);
  seq(66, [
    [null, V((t, lt, d) => { nestRed('garden', 960, 700, 900, { dark: .35 })(t); walkHero(lt, d, 300, 700, 1000, 48, { lamp: true, tint: RED }); }, d => PA(d, 700, 1100, 600, 1.1))],
    ['mushrooms', V((t, lt) => nestRed('garden', 960, 760, 700, { dark: .3 })(t), d => PU(d, 960, 760, 1.4, 1.55))],
    ['eggs', V((t, lt, d) => { nestRed('eggs', 960, 760, 900, { dark: .3 })(t); }, d => PO(d, 960, 760, 1.3, 1.05))],
    ['nurses', V((t, lt, d) => { nestRed('eggs', 960, 760, 900, { dark: .3 })(t); for (let i = 0; i < 3; i++) B.ant(t, lerp(1500 - i * 400, 300 - i * 400, lt / d) + 400, 990, 260, { facing: -1, dist: lt * 200, seed: i, carry: (cc, [x, y], LL) => { cc.fillStyle = '#efe6cf'; cc.beginPath(); cc.ellipse(x + LL * .1, y, LL * .2, LL * .13, .3, 0, TAU); cc.fill(); cc.strokeStyle = 'rgba(80,60,40,.5)'; cc.lineWidth = 2; cc.stroke(); } }); }, d => PA(d, 1100, 800, 640, 1.15))],
    ['deeper', V((t, lt, d) => { nestRed('hall', 960, 600, 600, { dark: .7 })(t); walkHero(lt, d, 900, 1050, 900, 30, { view: 'back', lamp: true, tint: RED }); }, d => PU(d, 980, 640, 1.1, 1.25))],
  ]);
  seq(67, [
    [null, V((t, lt) => chamber(t, lt, { n: 30, dark: .7, r: 500 }), d => PO(d, 960, 640, 1.4, 1.2))],
    ['hundreds', V((t, lt) => chamber(t, lt, { n: 80, r: 1200 }), d => [[0, 960, 600, 1.15], [d, 960, 640, 1]])],
    ['alive', V((t, lt) => chamber(t, lt, { n: 30, seed: 3 }), d => PU(d, 960, 760, 1.5, 1.6))],
    ['walking', V((t, lt) => chamber(t, lt, { n: 40, ants: 8 }), d => PA(d, 800, 1100, 700, 1.2))],
    ['licking', V((t, lt) => { nestRed('hall', 960, 640, 900, { dark: .45 })(t); PP(t, 760, 1100, 110, look(5, 12, 'm'), { mood: 'tired', look: [8, 0] }); B.ant(t, 1300, 1080, 640, { facing: -1, head: -.15 + Math.sin(lt * 4) * .05, jaw: .3, ant: 'feel' }); }, d => PU(d, 960, 640, 1.05, 1.12))],
    ['faces', V((t, lt) => { nestRed('hall', 960, 640, 900, { dark: .45 })(t); PP(t, 820, 1500, 200, look(8, 12, 'f'), { mood: 'tired', look: [8, 0] }); B.ant(t, 1550, 1500, 1100, { facing: -1, head: -.2 + Math.sin(lt * 5) * .06, jaw: .2 }); }, d => PU(d, 960, 600, 1.05, 1.1))],
  ]);
  fx(A('licking', 67), 'sniff', -10);
  seq(68, [
    [null, V((t, lt) => { P.infoBg(t, '#120c06'); P.bigText(lt, .05, 'SALT', 960, 540, 300, { fill: '#e0f4ff' }); }), { tr: 'flash' }],
    ['sweats', V((t, lt) => P.saltDiagram(t, lt))],
    ['keep', V((t, lt) => chamber(t, lt, { n: 50, seed: 5 }), d => PU(d, 960, 700, 1.1, 1.18))],
    ['sugar', V((t, lt) => { nestRed('hall', 960, 640, 900, { dark: .4 })(t); PP(t, 760, 1100, 110, look(7, 12, 'f'), { mood: 'tired', look: [8, -2] }); B.ant(t, 1250, 1080, 600, { facing: -1, head: .3, jaw: .8 }); const cc = S.c; for (let i = 0; i < 6; i++) { cc.fillStyle = 'rgba(255,220,140,.7)'; ell(lerp(1000, 820, (lt * .8 + i / 6) % 1), 640 + i * 4, 8, 8); cc.fill(); } }, d => PU(d, 960, 640, 1.08, 1.15))],
    ['prey', V((t, lt) => { P.infoBg(t, '#120c06'); P.bigText(lt, .05, 'NOT PREY.', 960, 420, 150); P.bigText(lt, .9, 'A SALT LICK.', 960, 620, 150, { fill: UI.key }); })],
  ]);
  seq(69, [
    [null, V((t, lt) => { nestRed('hall', 900, 700, 700, { dark: .5 })(t); PP(t, 960, 1000, 90, C.hana, { mood: 'tired', look: [0, 6] }); PP(t, 1040, 1000, 52, C.mia, { mood: 'tired', lean: -.9 }); }, d => PU(d, 980, 720, 1.2, 1.3))],
    ['touch', V((t, lt) => { nestRed('hall', 900, 700, 700, { dark: .45 })(t); PP(t, 900, 1100, 120, C.hana, { mood: 'tired' }); PP(t, 1060, 1110, 70, C.mia, { mood: 'tired', lean: -.9 }); hero(1450, 1200, 110, { view: 'side', facing: -1, lamp: true, tint: RED, armR: [-1.6, -.1] }); }, d => PU(d, 1100, 640, 1.1, 1.15))],
    ['eyes', PC(C.mia, bgNest({ kind: 'hall', dark: .4 }), { mood: 'worried', R: 190, look: [6, -4] })],
    ['told', PC(C.mia, bgNest({ kind: 'hall', dark: .4 }), { mood: 'relieved', R: 190, ks: d => PU(d, 960, 580, 1.1, 1.2) })],
  ]);
  seq(70, [
    [null, V((t, lt) => { nestRed('hall', 900, 700, 700, { dark: .45 })(t); PP(t, 960, 1100, 120, C.hana, { mood: 'worried' }); label(lt, 'HANA', 960, 200); }, d => PU(d, 960, 700, 1.1, 1.18))],
    ['ninetynine', V((t, lt) => { P.infoBg(t, '#0a0606'); P.bigText(lt, .05, '99 DAYS', 960, 460, 200, { fill: UI.key }); P.bigText(lt, .5, 'IN THE DARK', 960, 640, 90); })],
    ['understands', PC(C.hana, bgNest({ kind: 'hall', dark: .4 }), { mood: 'scared', R: 170 })],
    ['grabs', V((t, lt) => { nestRed('hall', 900, 700, 700, { dark: .45 })(t); PP(t, 760, 1300, 170, C.hana, { mood: 'scared', reach: 1 }); hero(1350, 1400, 150, { view: 'side', facing: -1, lamp: true, tint: RED, mood: 'worried' }); }, d => PU(d, 1000, 640, 1.05, 1.12)), { hits: [.05] }],
    ['take', PC(C.hana, bgNest({ kind: 'hall', dark: .4 }), { mood: 'worried', R: 180, ks: d => PU(d, 960, 580, 1.08, 1.18) })],
  ]);
  seq(71, [
    [null, V((t, lt) => chamber(t, lt, { n: 70, face: 960, mood: 'worried' }), d => PO(d, 960, 640, 1.2, 1))],
    ['grey', PC({ ...look(2, 40, 'm'), hair: '#c8c8c4' }, bgNest({ kind: 'hall', dark: .5 }), { mood: 'tired', R: 140, x: 760 })],
    ['sisters', V((t, lt) => { nestRed('hall', 960, 640, 900, { dark: .45 })(t); PP(t, 800, 1300, 130, look(3, 41, 'f'), { mood: 'worried' }); PP(t, 1120, 1300, 120, look(4, 41, 'f'), { mood: 'worried' }); }, d => PU(d, 960, 700, 1.05, 1.1))],
    ['nurse', PC(C.nurse, bgNest({ kind: 'hall', dark: .5 }), { mood: 'tired', R: 150 })],
    ['look', V((t, lt) => chamber(t, lt, { n: 70, face: 960, mood: 'worried', dark: .55 }), d => PU(d, 960, 700, 1.2, 1.35))],
  ]);
  seq(72, [
    [null, HC(bgNest({ kind: 'hall' }), { mood: 'worried', lamp: true, tint: RED })],
    ['two', V((t, lt, d) => { nestRed('hall', 960, 600, 600, { dark: .7 })(t); walkHero(lt, d, 1100, 1250, 1000, 40, { view: 'side', lamp: true, tint: RED }); PP(t, lerp(1000, 1150, lt / d), 990, 24, C.mia, { walk: lt * 3 }); }, d => PU(d, 1100, 700, 1.3, 1.4))],
    ['marisol', V((t, lt) => { L.mallInside(t, {}); const cc = S.c; cc.fillStyle = '#f0f0f0'; rr(600, 880, 700, 80, 12); cc.fill(); PP(t, 820, 900, 60, C.marisol, { mood: 'tired', lean: -1.4 }); cc.fillStyle = 'rgba(120,90,60,.4)'; cc.fillRect(-400, -400, W + 800, H + 800); }, d => PU(d, 860, 760, 1.4, 1.5)), { tr: 'flash' }],
    ['dare', PC(C.marisol, zoomBg(t => L.mallInside(t, {}), 1.5), { mood: 'worried', after: () => { const cc = S.c; cc.fillStyle = 'rgba(120,90,60,.4)'; cc.fillRect(-400, -400, W + 800, H + 800); } })],
  ]);
  seq(73, [
    [null, V((t, lt) => { nestRed('hall', 960, 640, 700, { dark: .5 })(t); hero(960, 1300, 140, { view: 'front', lamp: true, tint: RED, mood: 'neutral', armL: [1.2, .8], armR: [-1.2, -.8] }); const cc = S.c; cc.fillStyle = '#3a4a1a'; rr(820, 760, 280, 180, 40); cc.fill(); }, d => PU(d, 960, 620, 1.05, 1.1))],
    ['smearing', V((t, lt, d) => { chamber(t, lt, { n: 26, seed: 7, dark: .5, after: (t, lt) => { hero(lerp(300, 1600, lt / d), 1040, 50, { view: 'side', lamp: true, tint: RED, armR: [-1.5, .3] }); } }); }, d => PA(d, 600, 1300, 700, 1.25))],
    ['enough', V((t, lt) => { nestRed('hall', 960, 640, 800, { dark: .45 })(t); const cc = S.c; for (let i = 0; i < 5; i++) { cc.fillStyle = look(i, 50, 'f').skin; ell(560 + i * 200, 620, 70, 46); cc.fill(); } cc.fillStyle = 'rgba(90,110,30,.7)'; for (let i = 0; i < 5; i++) if (lt * 3 > i) { ell(560 + i * 200, 610, 50, 22); cc.fill(); } }, d => PA(d, 700, 1200, 600, 1.2))],
    ['family', V((t, lt) => { P.infoBg(t, '#0a0a06'); P.bigText(lt, .05, 'SMELL LIKE FAMILY', 960, 540, 130, { fill: UI.key }); })],
    ['hold', HC(bgNest({ kind: 'hall' }), { mood: 'neutral', lamp: true, tint: RED, ks: d => PU(d, 960, 600, 1.1, 1.18) })],
  ]);
  resAt(A('hold', 73), { people: 300 });

  // ======================================== 74–80 ПОБЕГ И ОГОНЬ
  seq(74, [
    [null, V((t, lt) => { nestRed('hall', 960, 600, 1000, { dark: .4 })(t); chain(t, lt, { n: 16, gap: 110, R: 30, y: 980, x0: 1500 }); }, d => PA(d, 900, 1200, 640, 1.05))],
    ['pass', V((t, lt) => { nestRed('hall', 960, 600, 1000, { dark: .4 })(t); chain(t, lt, { n: 10, gap: 150, R: 44, y: 1000, x0: 1600, speed: 60, ants: [{ x: lt => 2200 - lt * 260, y: 900, L: 240, feel: 1 }, { x: lt => 2700 - lt * 260, y: 1060, L: 300 }] }); }, d => PA(d, 900, 1100, 680, 1.15))],
    ['hesitate', V((t, lt) => { nestRed('hall', 960, 600, 800, { dark: .4 })(t); PP(t, 760, 1200, 120, look(6, 31, 'm'), { mood: 'scared' }); B.ant(t, 1350, 1200, 600, { facing: -1, ant: 'feel', head: .3 + Math.sin(lt * 3) * .1 }); }, d => PU(d, 1000, 680, 1.05, 1.1))],
    ['twenty', V((t, lt) => { nestRed('hall', 960, 600, 1000, { dark: .4 })(t); chain(t, lt, { n: 16, gap: 110, R: 30, y: 980, x0: 1500, speed: 120 }); T('20 M', 1700, 200, 90, { fill: UI.key }); }, d => PA(d, 900, 1100, 640, 1.05))],
    ['fifty', V((t, lt) => { nestRed('hall', 960, 600, 1000, { dark: .4 })(t); chain(t, lt, { n: 16, gap: 110, R: 30, y: 980, x0: 1500, speed: 120 }); T('50 M', 1700, 200, 90, { fill: UI.key }); }, d => PA(d, 1000, 1200, 640, 1.05))],
    ['grey', V((t, lt) => { L.nest(t, { kind: 'river', daylight: .3, dark: .3 }); chain(t, lt, { n: 14, gap: 120, R: 28, y: 1000, x0: 1300, speed: 100 }); }, d => PU(d, 960, 560, 1.05, 1.12))],
  ]);
  fx(P0(74), 'steps', -14); fx(A('hesitate', 74), 'heartbeat', -6);
  seq(75, [
    [null, V((t, lt) => { nestRed('hall', 960, 600, 800, { dark: .45 })(t); PP(t, 960, 1000, 60, look(9, 33, 'm'), { mood: 'worried' }); }, d => PU(d, 960, 700, 1.4, 1.5))],
    ['sneezes', PC({ ...look(9, 33, 'm'), hair: '#6b4426' }, bgNest({ kind: 'hall', dark: .45 }), { mood: 'scared', R: 120, ks: d => PU(d, 960, 600, 1.1, 1.2) }), { hits: [.05] }],
    ['stops', V((t, lt) => { nestRed('hall', 960, 600, 800, { dark: .45 })(t); PP(t, 700, 1150, 90, look(9, 33, 'm'), { mood: 'scared' }); B.ant(t, 1250, 1150, 600, { facing: -1, ant: 'feel', head: .2 }); }, d => PU(d, 960, 640, 1.05, 1.1))],
    ['lifts', V((t, lt) => { nestRed('hall', 960, 600, 800, { dark: .45 })(t); B.ant(t, 1100, 1150, 700, { facing: -1, head: .5 + clamp(lt / .5) * .3, alarm: clamp(lt / .5), jaw: 1 }); const cc = S.c; cc.fillStyle = `rgba(200,240,120,${.25 * clamp(lt)})`; cc.fillRect(-400, -400, W + 800, H + 800); }, d => PU(d, 960, 560, 1.05, 1.15))],
    ['alarm', V((t, lt) => { P.infoBg(t, '#1a1a06'); P.bigText(lt, .05, 'ALARM', 960, 540, 260, { fill: '#d8ff6a' }); }), { tr: 'flash' }],
    ['turns', V((t, lt) => { nestRed('hall', 960, 600, 1000, { dark: .35 })(t); const st = stage(); for (let i = 0; i < 14; i++) { const x = 100 + i * 140, y = 820 + (i % 3) * 80; st.add(-y, () => B.ant(t, x, y, 180, { facing: -1, head: .3, alarm: .8, jaw: 1, seed: i })); } st.flush(); }, d => PU(d, 960, 700, 1.05, 1.15), { shakes: [.05] })],
  ]);
  fx(A('sneezes', 75), 'sneeze', -2); fx(A('alarm', 75), 'riser', -4); fx(A('turns', 75), 'clatter', 0);
  seq(76, [
    [null, V((t, lt, d) => { nestRed('hall', 960, 600, 1000, { dark: .35 })(t); chain(t, lt * 3, { n: 14, gap: 140, R: 30, y: 980, x0: 1500, speed: 300 }); }, d => PA(d, 900, 1300, 640, 1.05), { shakes: [.05] })],
    ['stay', V((t, lt, d) => { nestRed('hall', 960, 600, 900, { dark: .4 })(t); hero(1300, 1000, 60, { view: 'side', facing: -1, lamp: true, tint: RED, armR: [-1.6, .2] }); const cc = S.c; const k = clamp(lt / d); cc.fillStyle = 'rgba(235,245,255,.85)'; cc.fillRect(1200 - k * 900, 1010, k * 900, 16); puff(t, 0, 1200 - k * 900, 1010, { n: 10, spread: 100, life: .8, size: 10, color: '235,245,255', a: .6 }); }, d => PA(d, 1100, 800, 700, 1.1))],
    ['hit', V((t, lt) => { nestRed('hall', 960, 600, 900, { dark: .4 })(t); const cc = S.c; cc.fillStyle = 'rgba(235,245,255,.85)'; cc.fillRect(200, 1010, 1500, 16); for (let i = 0; i < 5; i++) B.ant(t, 700 + i * 150 + Math.sin(lt * 4 + i) * 40, 990, 200, { facing: i % 2 ? 1 : -1, ant: 'feel', head: Math.sin(lt * 6 + i) * .3, seed: i }); }, d => PU(d, 960, 800, 1.3, 1.4))],
    ['circles', V((t, lt) => { nestRed('hall', 960, 600, 900, { dark: .4 })(t); const cc = S.c; cc.fillStyle = 'rgba(235,245,255,.85)'; cc.fillRect(200, 1010, 1500, 16); for (let i = 0; i < 4; i++) { cc.save(); cc.translate(800 + i * 140, 960); cc.rotate(lt * 2 + i); B.ant(t, 0, 50, 160, { seed: i + 5, ant: 'feel' }); cc.restore(); } }, d => PU(d, 960, 800, 1.4, 1.5))],
    ['rule', V((t, lt) => P.trailDiagram(t, lt, 1))],
    ['thirty', V((t, lt) => { P.infoBg(t, '#1a0a06'); T(String(Math.max(0, 30 - Math.floor(lt * 6))), 960, 560, 320, { fill: UI.hot }); P.bigText(lt, .1, 'SECONDS', 960, 800, 90); })],
    ['climbing', V((t, lt) => { nestRed('hall', 960, 600, 900, { dark: .4 })(t); for (let i = 0; i < 6; i++) { const cc = S.c; cc.save(); cc.translate(300 + i * 60, 900 - lt * 120 - i * 60); cc.rotate(-1.2); B.ant(t, 0, 0, 170, { dist: lt * 120, seed: i }); cc.restore(); cc.save(); cc.translate(1600 - i * 60, 900 - lt * 120 - i * 60); cc.rotate(1.2); cc.scale(-1, 1); B.ant(t, 0, 0, 170, { dist: lt * 120, seed: i + 9 }); cc.restore(); } }, d => PU(d, 960, 640, 1.05, 1.12))],
  ]);
  fx(P0(76), 'crowd', -6); fx(A('stay', 76), 'spray', -2, 2.5); fx(A('thirty', 76), 'tick', -8);
  seq(77, [
    [null, V((t, lt) => { L.sky(t, 'night'); P.clock(t, lt, 960, 540, 1.6, '4:58', { col: '#ff3a2a' }); }, d => PU(d, 960, 540, 1, 1.08))],
    ['steps', V((t, lt) => { L.nest(t, { kind: 'river', daylight: .4, dark: .2 }); chain(t, lt, { n: 10, gap: 130, R: 32, y: 1000, x0: 1600, speed: 150 }); }, d => PU(d, 1100, 600, 1.05, 1.1))],
    ['shakes', V((t, lt) => { nestRed('hall', 960, 600, 900, { dark: .35 })(t); puff(t, 0, 960, 0, { n: 40, spread: 1600, up: -1, life: 2.5, size: 30, color: '120,100,80', a: .6, g: 300 }); }, d => PU(d, 960, 500, 1.05, 1.1), { shakes: [0, .4, .8], shake: 26 })],
    ['sky', V((t, lt) => L.burning(t, { planes: lt / 2.5, tod: 'dawn' }), d => PU(d, 960, 400, 1.05, 1.12), { shakes: [.4] })],
    ['early', V((t, lt) => { P.infoBg(t, '#1a0806'); P.bigText(lt, .05, 'THE BOMBERS ARE EARLY', 960, 540, 110, { fill: UI.hot }); }), { tr: 'flash' }],
  ]);
  fx(A('shakes', 77), 'rumble', 0, 3); fx(A('sky', 77), 'bombers', 0, 4); resAt(A('early', 77), { fire: 'FIRE NOW' });
  seq(78, [
    [null, V((t, lt, d) => { L.nest(t, { kind: 'river', daylight: .2, dark: .2 }); const k = eOut(clamp(lt / 1.2)); fire(t, 960, 700 + k * 300, 1200 * k + 200, 700 * k + 100, { n: 9, seed: 3, k: 1, light: 1 }); }, d => PU(d, 960, 600, 1.05, 1.12), { shakes: [0] })],
    ['gone', V((t, lt) => { L.nest(t, { kind: 'hall', dark: .3 }); fire(t, 960, 1000, 1900, 900, { n: 12, seed: 5, k: 1, light: 1 }); }, d => PU(d, 960, 600, 1.1, 1.15))],
    ['trapped', V((t, lt) => { L.nest(t, { kind: 'hall', dark: .35 }); fire(t, 1700, 1000, 700, 800, { n: 8, seed: 7, k: 1 }); const g = ground({ horizon: 560, y0: 1080, s0: 1 }); crowd(t, g, 34, { n: 40, band: [760, 1060], xRange: [500, 1400], seed: 9, sex: 'mix', mood: 'scared', face: 1700 }); const st = stage(); for (let i = 0; i < 8; i++) st.add(-(800 + i * 30), () => B.ant(t, 120 + (i % 4) * 90, 800 + i * 30, 180, { facing: 1, head: .3, jaw: 1, seed: i })); st.flush(); }, d => PA(d, 800, 1100, 640, 1.05))],
    ['praying', V((t, lt) => { L.nest(t, { kind: 'hall', dark: .4 }); glow(1700, 700, 900, '#ff6a2a', .5); PP(t, 960, 1400, 160, look(11, 33, 'm'), { mood: 'scared', look: [0, 6] }); }, d => PU(d, 960, 600, 1.05, 1.1))],
    ['hand', V((t, lt) => { const cc = S.c; L.nest(t, { kind: 'hall', dark: .4 }); glow(1500, 500, 900, '#ff6a2a', .5); cc.fillStyle = '#f1f6f8'; ell(900, 560, 160, 110); cc.fill(); cc.fillStyle = C.mia.skin; ell(1060, 560, 110, 76); cc.fill(); cc.strokeStyle = '#000'; cc.lineWidth = 6; ell(900, 560, 160, 110); cc.stroke(); ell(1060, 560, 110, 76); cc.stroke(); }, d => PU(d, 960, 560, 1, 1.08), { shakes: [.3] })],
  ]);
  fx(P0(78), 'amb:fire'); fx(P0(78), 'ignite', 0);
  seq(79, [
    [null, V((t, lt) => { L.nest(t, { kind: 'hall', dark: .35 }); glow(1700, 700, 900, '#ff6a2a', .4); const st = stage(); for (let i = 0; i < 10; i++) st.add(-(800 + i * 25), () => B.ant(t, 300 + i * 120, 820 + (i % 3) * 70, 190, { facing: 1, head: lerp(.3, 0, clamp(lt)), alarm: lerp(.8, 0, clamp(lt)), seed: i })); st.flush(); }, d => PU(d, 960, 700, 1.05, 1.1))],
    ['rush', V((t, lt, d) => { L.nest(t, { kind: 'hall', dark: .35 }); glow(1700, 700, 900, '#ff6a2a', .4); const g = ground({ horizon: 560, y0: 1080, s0: 1 }); const ext = []; for (let i = 0; i < 10; i++) { const y = 780 + (i % 4) * 70, x = lerp(-200 - i * 80, 600 + i * 90, eIO(clamp(lt / d))); ext.push({ x, y, draw: s => B.ant(t, x, y, 200 * s, { dist: lt * 400, seed: i }) }); } crowd(t, g, 34, { n: 30, band: [760, 1060], xRange: [500, 1500], seed: 9, sex: 'mix', mood: 'scared', face: 200, extra: ext }); }, d => PA(d, 800, 1000, 640, 1.05))],
    ['lift', V((t, lt) => { L.nest(t, { kind: 'hall', dark: .3 }); glow(1700, 700, 900, '#ff6a2a', .4); for (let i = 0; i < 3; i++) carryGroup(t, 500 + i * 520, 900 + (i % 2) * 80, 280, look(i + 3, 60, i % 2 ? 'm' : 'f'), { seed: i + 2, facing: -1 }); }, d => PU(d, 960, 640, 1.05, 1.12))],
    ['hana', V((t, lt) => { const cc = S.c; L.facades(t, { lit: .05 }); L.street(t, { lamps: 0 }); carryGroup(t, 900 - lt * 200, L.GY + 70, 220, C.hana, { dist: lt * 200, seed: 4, facing: -1, n: 3 }); cc.fillStyle = 'rgba(120,90,60,.35)'; cc.fillRect(-400, -400, W + 800, H + 800); }, d => PU(d, 900, 600, 1.1, 1.15)), { tr: 'flash' }],
    ['run', V((t, lt, d) => { L.nest(t, { kind: 'hall', dark: .4 }); for (let i = 0; i < 4; i++) carryGroup(t, lerp(1500 + i * 300, -500 + i * 300, lt / d), 900 + (i % 2) * 90, 230, look(i + 8, 60, 'f'), { dist: lt * 500, seed: i, facing: -1 }); }, d => PA(d, 1100, 800, 640, 1.05))],
    ['down', V((t, lt) => { P.infoBg(t, '#0a0604'); P.bigText(lt, .05, 'NOT UP.', 960, 420, 140); P.bigText(lt, .6, 'DOWN. DEEPER.', 960, 620, 140, { fill: UI.key }); })],
  ]);
  fx(A('stop', 79), 'hit', -4); fx(A('lift', 79), 'clatter', -2); fx(A('run', 79), 'clatter', -4);
  seq(80, [
    [null, V((t, lt) => { L.nest(t, { kind: 'hall', dark: .45, off: lt * 200 }); const cc = S.c; cc.save(); cc.translate(960, 640); cc.rotate(-1.5); hero(0, 0, 90, { view: 'side', facing: 1, mood: 'scared', lamp: true, tint: RED, armL: [-1.6, .9], armR: [-1.4, .9] }); cc.restore(); PP(t, 1010, 660, 50, C.mia, { mood: 'scared', lean: -1.3 }); B.ant(t, 860, 1000, 420, { dist: lt * 300, seed: 3, legsUp: 1, head: .3 }); B.ant(t, 1200, 1010, 400, { dist: lt * 300, seed: 5, legsUp: 1, head: .3 }); }, d => PU(d, 960, 700, 1.05, 1.1))],
    ['tunnels', V((t, lt, d) => { L.nest(t, { kind: 'hall', dark: .5, off: lt * 600, lights: [[960, 600, 700, '#ff2a1a']], red: true }); for (let i = 0; i < 3; i++) carryGroup(t, lerp(1800, -400, ((lt / d) + i * .33) % 1), 960, 200, look(i, 70, 'f'), { dist: lt * 600, seed: i, facing: -1 }); }, d => PA(d, 1000, 900, 600, 1.05))],
    ['eggs', V((t, lt, d) => { nestRed('eggs', 960, 760, 900, { dark: .3 })(t); for (let i = 0; i < 4; i++) B.ant(t, lerp(2000, -300, ((lt / d) * 1.4 + i * .25) % 1), 990, 230, { facing: -1, dist: lt * 700, seed: i, carry: (cc, [x, y], LL) => { cc.fillStyle = '#efe6cf'; cc.beginPath(); cc.ellipse(x + LL * .1, y, LL * .2, LL * .13, .3, 0, TAU); cc.fill(); } }); }, d => PA(d, 1100, 800, 640, 1.1))],
    ['river', V((t, lt) => { L.nest(t, { kind: 'river', daylight: .5 + lt * .1, dark: .2 }); puff(t, 0, 960, 520, { n: 20, spread: 400, life: 3, size: 60, color: '200,210,220', a: .25 }); }, d => PO(d, 960, 520, 1.3, 1))],
  ]);
  fx(A('river', 80), 'amb:sea');

  // ======================================== 81–87 РАССВЕТ НА РЕКЕ
  dayCard(81, 'SUNRISE', 'DAY 100');
  resAt(P0(81), { day: 100, fire: null, people: 300 });
  seq(81, [
    [null, V((t, lt, d) => { L.riverbank(t, { fire: .8, burst: clamp(lt / .6), burstT0: 0 }); for (let i = 0; i < 3; i++) carryGroup(t, lerp(1300, 600 - i * 200, eOut(clamp(lt / d))), 900 + i * 40, 200, look(i + 20, 70, 'm'), { dist: lt * 300, seed: i, facing: -1 }); }, d => PU(d, 1100, 640, 1.05, 1.12), { shakes: [.1] })],
    ['mud', V((t, lt) => { L.riverbank(t, { fire: .8 }); const g = ground({ horizon: 760, y0: 1080, s0: 1 }); crowd(t, g, 30, { n: 26, band: [860, 1060], xRange: [100, 1800], seed: 14, sex: 'mix', mood: 'tired', face: 960 }); B.ant(t, 1400 - lt * 300, 980, 220, { dist: lt * 300, seed: 2, facing: -1 }); }, d => PU(d, 960, 760, 1.15, 1.25))],
    ['reeds', V((t, lt) => { L.riverbank(t, { fire: .8 }); B.column(t, { y: 940, L: 140, rows: 3, rowGap: 40, speed: 160, dir: -1, seed: 4, carry: i => i % 3 === 0 ? (cc, [x, y], LL) => { cc.fillStyle = '#efe6cf'; cc.beginPath(); cc.ellipse(x + LL * .1, y, LL * .2, LL * .13, .3, 0, TAU); cc.fill(); } : null }); }, d => PA(d, 800, 1100, 700, 1.1))],
    ['queen', V((t, lt, d) => { L.riverbank(t, { fire: .8 }); const x = lerp(1900, 900, eIO(clamp(lt / d))); for (let i = 0; i < 9; i++) B.ant(t, x - 500 + i * 130, 1010 + (i % 2) * 20, 160, { dist: lt * 200, seed: i, facing: -1, legsUp: 1 }); B.ant(t, x + 150, 880, 620, { queen: 1, facing: -1, lift: 0, seed: 3 }); }, d => PU(d, 1000, 640, 1.05, 1.12), { shakes: [.2] })],
    ['truck', V((t, lt) => { L.sky(t, 'dawn'); L.riverbank(t, { fire: .5 }); B.ant(t, 760, 900, 700, { queen: 1, facing: -1, seed: 3, head: .1 }); }, d => PU(d, 900, 520, 1, 1.08))],
  ]);
  fx(P0(81), 'crash', -4); fx(A('reeds', 81), 'clatter', -4); fx(A('queen', 81), 'rumble', -8, 3);
  seq(82, [
    [null, V((t, lt) => { L.riverbank(t, { fire: .8 }); B.column(t, { y: 960, L: 150, rows: 2, rowGap: 40, speed: 160, dir: -1, seed: 6 }); }, d => PO(d, 960, 600, 1.1, 1))],
    ['fire', HC(t => L.riverbank(t, { fire: 1 }), { mood: 'tired', rim: { a: .6, c: '#ff8a3a', dir: [1, -.2] } })],
    ['eggs', V((t, lt) => { L.sky(t, 'dawn'); B.ant(t, 960, 900, 900, { facing: -1, seed: 4, carry: (cc, [x, y], LL) => { cc.fillStyle = '#efe6cf'; cc.beginPath(); cc.ellipse(x + LL * .1, y, LL * .2, LL * .13, .3, 0, TAU); cc.fill(); } }); }, d => PU(d, 960, 600, 1.05, 1.1))],
  ]);
  seq(83, [
    [null, V((t, lt) => L.riverbank(t, { fire: 1 }), d => PU(d, 600, 500, 1.2, 1.3))],
    ['count', V((t, lt, d) => { L.riverbank(t, { fire: .8 }); const g = ground({ horizon: 760, y0: 1080, s0: 1 }); crowd(t, g, 30, { n: 60, band: [840, 1060], xRange: [-200, 2100], seed: 15, sex: 'mix', mood: 'tired', face: 960 }); T(String(Math.round(lerp(1, 312, eOut(clamp(lt / (d * .8)))))), 1600, 220, 140, { fill: UI.key }); }, d => PA(d, 800, 1100, 640, 1.05))],
    ['hana', V((t, lt) => { L.riverbank(t, { fire: .7 }); PP(t, 880, 1300, 170, C.hana, { mood: 'relieved' }); PP(t, 1080, 1310, 110, C.mia, { mood: 'happy', lean: -.2 }); }, d => PU(d, 960, 640, 1.05, 1.1))],
    ['bus', V((t, lt, d) => { L.riverbank(t, { fire: .6 }); L.bus(t, lerp(2400, 1250, eOut(clamp(lt / d))), 900, .7, { dmg: 1, crack: 1, dist: lt * 200, lights: .5 }); }, d => PA(d, 1100, 1200, 600, 1.05))],
    ['dev', PC(C.dev, t => L.riverbank(t, { fire: .6 }), { mood: 'happy', after: (t) => { const cc = S.c; cc.fillStyle = 'rgba(20,10,6,.25)'; for (let i = 0; i < 6; i++) { ell(860 + i * 40, 900 + (i % 2) * 40, 26, 18); cc.fill(); } } })],
    ['road', V((t, lt, d) => { L.burning(t, { fire: 1, tod: 'dawn' }); L.bus(t, lerp(-300, 1000, lt / d), 1050, .5, { dmg: 1, dist: lt * 300, lights: .5 }); }, d => PA(d, 800, 1000, 600, 1.05))],
  ]);
  resAt(A('three', 83), { people: 312 }); fx(A('honking', 83), 'horn', -4); fx(A('bus', 83), 'engine', -8, 3);
  seq(84, [
    [null, V((t, lt) => { L.riverbank(t, { fire: .6 }); const g = ground({ horizon: 760, y0: 1080, s0: 1 }); crowd(t, g, 30, { n: 30, band: [860, 1000], xRange: [-200, 1300], seed: 16, sex: 'mix', mood: 'tired', face: 960 }); PP(t, 1700, 960, 46, C.brandt, { mood: 'tired', look: [0, 6] }); }, d => PA(d, 1100, 1500, 640, 1.15))],
    ['brandt', PC(C.brandt, t => L.riverbank(t, { fire: .6 }), { mood: 'tired', look: [8, 6] })],
    ['mall', V((t, lt, d) => { L.mall(t, { tod: 'night' }); carryGroup(t, lerp(700, 1700, lt / d), L.GY + 70, 200, C.brandt, { dist: lt * 300, seed: 6 }); const cc = S.c; cc.fillStyle = 'rgba(120,90,60,.35)'; cc.fillRect(-400, -400, W + 800, H + 800); }, d => PA(d, 900, 1100, 600, 1.05)), { tr: 'flash' }],
    ['look', V((t, lt) => { L.riverbank(t, { fire: .6 }); PP(t, 1400, 980, 60, C.brandt, { mood: 'tired', look: [0, 8] }); }, d => PU(d, 1300, 700, 1.3, 1.4))],
  ]);
  seq(85, [
    [null, V((t, lt, d) => { L.riverbank(t, { fire: .3 }); L.heli(t, lerp(-200, 960, eOut(clamp(lt / d))), 300 + Math.sin(lt) * 10, .7); }, d => PU(d, 960, 520, 1.05, 1.1))],
    ['pilot', PC(C.pilot, t => L.riverbank(t, { fire: .3 }), { mood: 'scared', look: [0, 0] })],
    ['alive', PC(C.pilot, t => L.riverbank(t, { fire: .3 }), { mood: 'worried', ks: d => PU(d, 960, 580, 1.1, 1.18) })],
    ['shrug', HC(t => L.riverbank(t, { fire: .3 }), { mood: 'relieved', armL: [-.6, .8], armR: [.6, -.8] })],
    ['ants', V((t, lt) => { P.infoBg(t, '#0e0a08'); P.bigText(lt, .05, '"NOBODY ASKED THE ANTS."', 960, 540, 110, { fill: UI.key }); })],
  ]);
  fx(P0(85), 'jet', -10, 3);
  seq(86, [
    [null, V((t, lt) => { const cc = S.c; cc.fillStyle = '#2a2e34'; cc.fillRect(-400, -400, W + 800, H + 800); cc.fillStyle = '#9ab8d8'; rr(1300, 200, 500, 400, 60); cc.fill(); PP(t, 760, 1300, 170, C.hana, { mood: 'tired', look: [-4, 4] }); PP(t, 980, 1320, 110, C.mia, { mood: 'tired', lean: -.3, blink: 1 }); }, d => PU(d, 900, 620, 1.05, 1.1))],
    ['holding', V((t, lt) => { const cc = S.c; cc.fillStyle = '#2a2e34'; cc.fillRect(-400, -400, W + 800, H + 800); cc.fillStyle = '#f1f6f8'; ell(860, 600, 160, 110); cc.fill(); cc.fillStyle = C.mia.skin; ell(1040, 600, 110, 76); cc.fill(); cc.strokeStyle = '#000'; cc.lineWidth = 6; ell(860, 600, 160, 110); cc.stroke(); ell(1040, 600, 110, 76); cc.stroke(); }, d => PU(d, 960, 600, 1, 1.08))],
    ['river', V((t, lt) => L.aerial(t), d => [[0, 900, 700, 1.3], [d, 1200, 400, 1.1]])],
    ['forest', V((t, lt) => L.aerial(t), d => PU(d, 1350, 300, 1.6, 2))],
    ['day', V((t, lt) => { P.infoBg(t, '#0a1408'); P.bigText(lt, .05, 'DAY 100', 960, 440, 200, { fill: UI.key }); P.bigText(lt, .6, 'THE TRAIL GOES ON', 960, 640, 90); })],
  ]);
  fx(P0(86), 'amb:wind');
  seq(87, [
    [null, V((t, lt) => { L.riverbank(t, { fire: .5 }); B.column(t, { y: 980, L: 150, rows: 2, rowGap: 40, speed: 120, dir: -1, seed: 8 }); }, d => PO(d, 960, 600, 1.1, 1))],
    ['monsters', V((t, lt) => P.questionCard(t, lt, 'WERE THEY MONSTERS?', [{ label: 'YES', draw: t => B.ant(t, 30, 160, 330, { jaw: 1, seed: 2 }) }, { label: 'NO', draw: t => B.ant(t, 30, 160, 330, { seed: 3, carry: (cc, [x, y], LL) => { cc.fillStyle = '#efe6cf'; cc.beginPath(); cc.ellipse(x + LL * .1, y, LL * .2, LL * .13, .3, 0, TAU); cc.fill(); } }) }]))],
    ['brandt\'s', V((t, lt) => P.questionCard(t, lt, 'WOULD YOU HAVE TAKEN BRANDT\'S DEAL?', [{ label: 'YES', draw: t => personDraw(t, 0, 200, 70, C.brandt, { mood: 'neutral' }) }, { label: 'NO', draw: t => personDraw(t, 0, 200, 70, C.marisol, { mood: 'happy' }) }], { foot: 'TELL ME IN THE COMMENTS' })), { out: 'dip' }],
  ]);
  fx(A('monsters', 87), 'pop', -8);
}
