// Часть 3: ночь пожара (84–88), износ (89–91), радио и салют (92–97), ссора (98–102), 52 воскресенья (103–109), выход (110–115), правда (116–118), финал (119–121).
import { S, clamp, lerp, eIO, eOut, glow, puff, sparks, fire, snow, darkness, hero, T, UI, L, P, PU, PA, PO, mk, gosha, kolya, shadowMan, AGE, KOLYA } from './kit.js';
export function part3(X) {
  const K = mk(X), { A, P0, PE, AT, fx, resAt, seq, dayCard, V, Z, HC, KC, TWO, walk } = K;
  const J = { outfit: 'jacket' };
  const rm = (o = {}) => (t, lt, d) => L.room(t, { lamp: .8, ...o });
  const g2 = y => ({ ...J, age: AGE(y) });
  const pedal = (who, t, o = {}) => (who === 'k' ? kolya : gosha)(1320, 640, 64, { view: 'side', facing: 1, legL: [1.4 + Math.sin(t * 6) * .4, -1.4], legR: [1.4 - Math.sin(t * 6) * .4, -1.4], armR: [1.5, -.2], armL: [1.4, -.2], ...o });
  const kn = (t0) => [0, .55, .8, 1.35, 1.6].forEach(k => fx(t0 + k, 'knock', -3));
  const towel = (cc, [x, y], R) => { cc.fillStyle = '#8aa0b8'; cc.fillRect(x - R * .4, y - R * .3, R * .8, R * .5); };
  const flashlight = (cc, [x, y], R) => { cc.save(); cc.translate(x, y); cc.fillStyle = '#333'; cc.fillRect(-R * .08, -R * .45, R * .16, R * .45); cc.restore(); };

  seq(84, [
    [null, V((t, lt, d) => { rm({ lamp: .6, pedal: 1 })(t, lt, d); pedal('k', t, { mood: 'determined', sweat: 1 }); }, d => PU(d, 1320, 600, 1.3, 1.4))],
    [.3, V((t, lt, d) => L.shaft(t, { hot: .8, smoke: .8 }), d => PU(d, 960, 300, 1.2, 1.3))],
    [.55, V((t, lt, d) => { L.shaft(t, { hot: .9, smoke: .6 }); gosha(960, lerp(1500, 900, clamp(lt / d)), 80, { view: 'back', ...g2(5), armR: [3.1, .1], armL: [2.9, .2], propR: towel }); }, d => PU(d, 960, 500, 1.1, 1.2))],
    [.85, HC(Z((t) => L.shaft(t, { hot: 1, smoke: .6 }), 1.5, 960, 200), { mood: 'angry', R: 170, ...g2(5), armR: [3.1, 0], tint: ['#ff4a10', .2] }), { shakes: [0] }],
  ]);
  fx(AT(84, .85), 'sizzle', -2);
  seq(85, [
    [null, V((t, lt, d) => L.yard(t, { tod: 'night', fire: 1, lit: 0 }), d => PU(d, 1180, 600, 1.2, 1.3))],
    [.45, V((t, lt, d) => L.cutaway(t, { fire: lt > d * .2 ? 1 : .8, people: [[700, 'scared', g2(5)]] }), d => PU(d, 470, 380, 1.5, 1.6), { shakes: [d => d * .25] })],
    [.85, V((t, lt, d) => { P.infoBg(t, '#050505'); P.big(lt, .3, 'ТИШИНА', 960, 520, 140, { fill: '#555' }); })],
  ]);
  fx(P0(85), 'amb:fire'); fx(AT(85, .55), 'crash', 0); fx(AT(85, .85), 'amb:dark');
  dayCard(86, 'ГОД 5', 'УТРО', '');
  seq(86, [
    [null, V((t, lt, d) => { rm({ lamp: .3, smoke: .15 })(t, lt, d); pedal('k', t, { mood: 'tired', blink: 1, tilt: .4 }); }, d => PU(d, 1320, 600, 1.3, 1.4))],
    [.35, V((t, lt, d) => L.shaft(t, { crack: 0, light: .2 }), d => PU(d, 960, 240, 1.3, 1.4))],
    [.7, V((t, lt, d) => L.shaft(t, { crack: clamp(lt / d), dirt: .3 }), d => PU(d, 960, 160, 1.5, 1.7))],
  ]);
  seq(87, [[null, V((t, lt, d) => P.concrete(t, lt, d * .7))], [.7, V((t, lt, d) => L.shaft(t, { crack: 1, dirt: 1 }), d => PU(d, 960, 200, 1.4, 1.5))]]);
  seq(88, [
    [null, V((t, lt, d) => L.shaft(t, { crack: 1, dirt: .5, braces: Math.min(4, Math.floor(lt / d * 6)) }), d => PU(d, 960, 300, 1.15, 1.2))],
    [.7, TWO(rm({ lamp: .6 }), { mood: 'stern', ...g2(5) }, { mood: 'tired' })],
  ]);
  for (let i = 0; i < 4; i++) fx(AT(88, .1 + i * .12), 'axe', -8);

  // ======================================== 89–91 ИЗНОС
  seq(89, [[null, HC(rm(), { mood: 'tired', R: 170, ...g2(5), armR: [2.4, -.8], propR: (cc, [x, y], R) => { cc.fillStyle = '#efe6cc'; cc.beginPath(); cc.arc(x, y, R * .3, 0, 7); cc.fill(); }, dark: .2 })],
    [.55, V((t, lt, d) => { P.infoBg(t, '#14100c'); P.big(lt, .05, 'ВСЁ ИЗНАШИВАЕТСЯ', 960, 520, 120, { fill: UI.key }); })]]);
  seq(90, [
    [null, V((t, lt, d) => { P.infoBg(t, '#0c0e12'); for (let i = 0; i < 6; i++) { const c = S.c, k = 1 - i * .13; c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(300 + i * 230, 400, 160, 280); c.fillStyle = k > .4 ? '#5adc7a' : '#ff9a6a'; c.fillRect(310 + i * 230, 410 + 260 * (1 - k), 140, 260 * k); T('ГОД ' + (i + 5), 380 + i * 230, 740, 40); } })],
    [.35, V((t, lt, d) => { P.infoBg(t, '#14100c'); const c = S.c; c.fillStyle = '#5a3a24'; c.beginPath(); c.moveTo(700, 300); c.lineTo(860, 300); c.lineTo(880, 700); c.lineTo(1100, 720); c.lineTo(1100, 800); c.lineTo(700, 800); c.fill(); c.strokeStyle = '#ffd23f'; c.setLineDash([16, 12]); c.lineWidth = 6; c.beginPath(); c.ellipse(900, 760, 120, 30, 0, 0, 7); c.stroke(); c.setLineDash([]); P.big(lt, .3, 'МАНЖЕТА ИЗ САПОГА', 960, 180, 80); })],
    [.75, V((t, lt, d) => { rm({ worn: 1 })(t, lt, d); gosha(800, 900, 70, { mood: 'neutral', ...g2(6), colors: { jacket: '#7a8a7a', jacketSh: '#5a6a5a' } }); kolya(1100, 900, 70, { mood: 'neutral', outfit: 'jacket', colors: { jacket: '#7a8a7a', jacketSh: '#5a6a5a' } }); }, d => PU(d, 960, 560, 1.2, 1.3))],
  ]);
  seq(91, [
    [null, V((t, lt, d) => { rm({ lamp: .6 })(t, lt, d); gosha(800, 900, 70, { mood: 'scared', ...g2(6) }); kolya(1000, 900, 70, { view: 'side', facing: -1, mood: 'stern', outfit: 'jacket', armR: [1.8, -.2], propR: (cc, [x, y], R) => { cc.strokeStyle = '#777'; cc.lineWidth = R * .1; cc.beginPath(); cc.moveTo(x, y); cc.lineTo(x - R * .6, y - R * .2); cc.stroke(); } }); }, d => PU(d, 900, 560, 1.4, 1.5))],
    [.45, HC(rm(), { mood: 'stern', R: 170, ...g2(6.5), dark: .2 })],
    [.8, TWO(rm(), { mood: 'happy', ...g2(6.5), armR: [2.2, -1] }, { mood: 'happy', outfit: 'jacket' })],
  ]);
  kn(AT(91, .82));

  // ======================================== 92–97 РАДИО
  dayCard(92, 'ГОД 6', 'МАЙ', '');
  resAt(P0(92), { year: 6, day: 1960, grain: 70 });
  seq(92, [[null, V((t, lt, d) => P.radio(t, lt, { on: 1 }), d => PU(d, 960, 540, 1, 1.08))],
    [.35, V((t, lt, d) => { P.infoBg(t, '#0a120a'); ['«РАЙОН ВОССТАНАВЛИВАЕТСЯ»', '«УБЕЖИЩА МОЖНО ОТКРЫВАТЬ»', '«ПРИХОДИТЕ В ШКОЛУ»'].forEach((s, i) => P.big(lt, .1 + i * d * .18, s, 960, 360 + i * 160, 80, { fill: '#cfe' })); })]]);
  fx(P0(92), 'radio', -6);
  seq(93, [[null, KC(rm(), { mood: 'happy', R: 170, outfit: 'jacket', armR: [2.9, .3], armL: [-2.9, -.3], dark: .15 })],
    [.4, HC(rm({ lamp: .6 }), { mood: 'stern', R: 170, ...g2(6), dark: .3 })],
    [.75, V((t, lt, d) => P.rules(t, 9, 3, 2), d => PU(d, 960, 680, 1.3, 1.4))]]);
  dayCard(94, 'ГОД 7', '', '');
  resAt(P0(94), { year: 7, day: 2400, grain: 48 });
  seq(94, [[null, V((t, lt, d) => L.yard(t, { tod: 'day', lit: 0, ruin: 1, car: [lerp(2200, -400, lt / d), 1000, .6] }), d => PU(d, 960, 560, 1.05, 1.1))],
    [.6, V((t, lt, d) => { L.yard(t, { tod: 'day', lit: 0, ruin: 1 }); const c = S.c; c.save(); c.translate(400, 240); c.rotate(Math.sin(lt * 4) * .4); c.fillStyle = '#c8a040'; c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(0, -80, 40, 0); c.closePath(); c.fill(); c.restore(); }, d => PU(d, 400, 300, 2, 2.2))]]);
  fx(P0(94), 'engine', -16, 6); fx(AT(94, .6), 'amb:calm');
  seq(95, [[null, V((t, lt, d) => { L.yard(t, { tod: 'night', ruin: 1, lit: 0 }); const c = S.c; for (let i = 0; i < 6; i++) { const ph = (lt * .8 + i / 6) % 1; if (ph < .6) { const x = 300 + i * 270, y = 400 - ph * 200; c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28; c.fillStyle = ['#ff5050', '#50ff80', '#ffd23f', '#60a0ff'][i % 4]; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(x + Math.cos(a) * ph * 260, y + Math.sin(a) * ph * 260, 6, 0, 7); c.fill(); } c.restore(); } } }, d => PU(d, 960, 480, 1.1, 1.15))],
    [.5, V((t, lt, d) => { rm({ lamp: .2 })(t, lt, d); gosha(330, 690, 40, { view: 'side', facing: 1, lean: -1.57, mood: 'scared', ...g2(7) }); }, d => PU(d, 400, 600, 1.5, 1.6), { shakes: [.3, 1.1] })]]);
  for (let i = 0; i < 8; i++) fx(AT(95, i * .1), 'hit', -18);
  seq(96, [[null, V((t, lt, d) => L.pipeCeil(t, { mesh: 1, item: 'paper', k: clamp(lt / .8) }), d => PU(d, 960, 420, 1.1, 1.2))],
    [.3, V((t, lt, d) => P.note(t, lt, ['Война кончилась.', 'Выходи.', 'У нас есть врач.'], { paper: '#fbfaf4', ink: '#203050' }))],
    [.7, V((t, lt, d) => P.note(t, lt, ['Ты дядя', 'из бункера?'], { paper: '#fbfaf4', ink: '#2a6a3a', size: 110, rot: -.06 }))]]);
  seq(97, [[null, V((t, lt, d) => P.note(t, 9, ['Мы знаем, что ты там.', 'Делись —', 'и никто не пострадает.'], { book: 1, size: 80 }))],
    [.5, V((t, lt, d) => { rm({ lamp: .6, burner: 1 })(t, lt, d); fire(t, 1580, 520, 120, 120, { k: 1, seed: 5 }); gosha(1440, 900, 66, { view: 'side', facing: 1, mood: 'stern', ...g2(7), armR: [1.5, -.2] }); }, d => PU(d, 1520, 560, 1.4, 1.5))]]);
  fx(AT(97, .5), 'lighter', -6);

  // ======================================== 98–102 ССОРА
  dayCard(98, 'ГОД 8', '', '');
  resAt(P0(98), { year: 8, day: 2900, grain: 30 });
  seq(98, [[null, KC(rm(), { mood: 'angry', R: 170, outfit: 'jacket', dark: .2 })], [.55, HC(rm({ lamp: .6 }), { mood: 'angry', R: 170, ...g2(8), dark: .25 })]]);
  seq(99, [[null, KC(rm(), { mood: 'angry', R: 170, outfit: 'jacket', dark: .2 })], [.4, HC(rm({ lamp: .6 }), { mood: 'stern', R: 170, ...g2(8), dark: .25 })]]);
  seq(100, [[null, KC(rm({ lamp: .5 }), { mood: 'stern', R: 170, outfit: 'jacket', dark: .3, ks: d => PU(d, 960, 520, 1.05, 1.2) })],
    [.5, V((t, lt, d) => { P.infoBg(t, '#1a0604'); P.big(lt, .05, '«ЭТО БЫЛ Я»', 960, 520, 170, { fill: UI.hot }); })],
    [.8, V((t, lt, d) => { rm({ lamp: .5 })(t, lt, d); gosha(500, 900, 70, { view: 'side', facing: -1, mood: 'stern', ...g2(8) }); kolya(1450, 900, 70, { view: 'side', facing: 1, mood: 'sad', outfit: 'jacket' }); }, d => PU(d, 960, 560, 1.05, 1.1))]]);
  fx(AT(100, .5), 'hit', -4);
  dayCard(101, 'ГОД 9', 'ПОСЛЕДНЯЯ НОЧЬ', '');
  resAt(P0(101), { year: 9, day: 3285, people: 1, grain: 12 });
  seq(101, [[null, V((t, lt, d) => { rm({ lamp: .3 })(t, lt, d); }, d => PU(d, 330, 600, 1.6, 1.75))],
    [.4, V((t, lt, d) => { const n = Math.floor(lt * 3) % 8, k = n < 4 ? 4 - n : n - 4; L.shaft(t, { crack: 1, braces: lt > d * .5 ? 4 : k }); }, d => PU(d, 960, 300, 1.15, 1.2))]]);
  seq(102, [[null, V((t, lt, d) => P.journal(t, lt, [['14.X.1962 — Три дня. Вышел. Мир на месте.', '#24304a'], ['ПРАВИЛА: 1… 2… 3…', '#24304a'], ['Я буду стучать.', '#7a2a20'], ['В этот раз ответь.', '#7a2a20']], { gap: .5 }), d => PU(d, 960, 560, 1, 1.06))]]);

  // ======================================== 103–109 52 ВОСКРЕСЕНЬЯ
  seq(103, [[null, V((t, lt, d) => L.shaft(t, { crack: 1, braces: 4, knock: Math.floor(lt * 2) / 2 + S.t - lt }), d => PU(d, 960, 260, 1.2, 1.3))],
    [.55, V((t, lt, d) => { P.infoBg(t, '#06080e'); P.big(lt, .05, '«ВСЁ КОНЧИЛОСЬ. ВЫХОДИ»', 960, 520, 100, { fill: '#cfe' }); })]]);
  kn(AT(103, .1));
  seq(104, [[null, HC(Z((t) => L.shaft(t, { crack: 1, braces: 4 }), 1.2, 960, 700), { mood: 'stern', R: 170, ...g2(9), dark: .3 })],
    [.5, V((t, lt, d) => { L.yard(t, { tod: 'night', lit: 0, ruin: 1 }); shadowMan(1300, 990, 50, { facing: -1 }); kolya(1180, 990, 44, { view: 'side', facing: -1, mood: 'scared', tint: ['#000', .5] }); }, d => PU(d, 1240, 800, 1.8, 1.95))]]);
  seq(105, [[null, V((t, lt, d) => { L.shaft(t, { crack: 1, braces: 4 }); gosha(960, 1100, 80, { view: 'back', ...g2(9), legL: [1.5, -1.5], legR: [1.4, -1.4] }); }, d => PU(d, 960, 600, 1.05, 1.1))],
    [.55, V((t, lt, d) => P.tally(t, lt, 300, 52, { anim: 1 }), d => PU(d, 960, 540, 1, 1.05))]]);
  kn(P0(105));
  dayCard(106, 'ГОД 10', '', '');
  resAt(P0(106), { year: 10, day: 3400, grain: 1 });
  seq(106, [[null, V((t, lt, d) => { rm({ lamp: .5 })(t, lt, d); }, d => PU(d, 1323, 215, 2, 2.2))],
    [.3, V((t, lt, d) => { rm({ lamp: Math.max(0, .7 - lt * .2) })(t, lt, d); }, d => PU(d, 960, 300, 1.4, 1.5))],
    [.6, V((t, lt, d) => { P.infoBg(t, '#0a0c10'); ['ФИЛЬТР: ПОСЛЕДНИЙ', 'АККУМУЛЯТОРЫ: ДО ПОЛУНОЧИ', 'НАСОС: ВОЗДУХ'].forEach((s, i) => P.big(lt, .1 + i * d * .12, s, 960, 360 + i * 160, 80, { fill: UI.hot })); })]]);
  fx(AT(106, .6), 'gurgle', -6);
  seq(107, [[null, V((t, lt, d) => L.storage(t, { buckets: 0, cans: 0, open: 1 }), d => PU(d, 1475, 900, 2, 2.2))],
    [.6, HC(rm({ lamp: .4 }), { mood: 'sad', R: 170, ...g2(10), dark: .4 })]]);
  seq(108, [[null, V((t, lt, d) => P.tally(t, 9, 300, 52), d => PU(d, 1700, 800, 2.2, 2.3))],
    [.3, V((t, lt, d) => L.shaft(t, { crack: 1, braces: 4 }), d => PU(d, 960, 260, 1.1, 1.3))],
    [.65, V((t, lt, d) => { L.shaft(t, { crack: 1, braces: 4 }); gosha(960, lerp(1500, 1000, clamp(lt / d)), 80, { view: 'back', ...g2(10), armR: [3.1, 0] }); }, d => PU(d, 960, 400, 1.1, 1.2))]]);
  seq(109, [[null, V((t, lt, d) => L.shaft(t, { crack: 1, braces: 4, knock: Math.floor(lt * 2) / 2 + S.t - lt }), d => PU(d, 960, 160, 1.4, 1.5))],
    [.45, V((t, lt, d) => { L.barnIn(t, { fresh: 1, light: 'day', hatch: 0, marks: 52 }); kolya(1100, 860, 66, { mood: 'laugh', age: .6, outfit: 'jacket', armR: [2.8, -.6] }); }, d => PU(d, 1000, 600, 1.1, 1.15))]]);
  kn(P0(109));

  // ======================================== 110–115 ВЫХОД
  seq(110, [[null, V((t, lt, d) => { const n = 4 - Math.floor(clamp(lt / (d * .7)) * 4.99); L.shaft(t, { crack: 1, braces: n, dirt: .6 }); }, d => PU(d, 960, 300, 1.15, 1.2))],
    [.75, V((t, lt, d) => { L.shaft(t, { crack: 1, open: clamp(lt / d) * .3, dirt: 1 }); gosha(960, 700, 90, { view: 'back', ...g2(10), armR: [3.1, 0], armL: [3.0, .1] }); }, d => PU(d, 960, 300, 1.2, 1.3), { shakes: [.2] })]]);
  for (let i = 0; i < 4; i++) fx(AT(110, .1 + i * .15), 'clank', -10); fx(AT(110, .8), 'creak', -2);
  seq(111, [[null, V((t, lt, d) => L.shaft(t, { open: 1 }), d => PO(d, 960, 200, 2, 1.4)), { tr: 'flash' }],
    [.4, HC((t) => { L.barnIn(t, { fresh: 1, light: 'day', hatch: 1 }); const c = S.c; c.fillStyle = 'rgba(255,255,245,.6)'; c.fillRect(0, 0, 1920, 1080); }, { mood: 'sad', R: 170, ...g2(10), blink: 1 })]]);
  fx(P0(111), 'hit', -4); fx(P0(111), 'amb:calm');
  seq(112, [[null, KC((t) => L.barnIn(t, { fresh: 1, light: 'day', hatch: 1 }), { mood: 'sad', R: 170, age: .6, outfit: 'jacket', armR: [-2.6, -.6] })],
    [.45, V((t, lt, d) => { L.barnIn(t, { fresh: 1, light: 'day', hatch: 1 }); kolya(800, 880, 70, { view: 'side', facing: -1, mood: 'determined', age: .6, outfit: 'jacket', armR: [1.3, .4], armL: [1.2, .5], lean: -.2 }); gosha(lerp(960, 640, clamp(lt / 1.2)), 900, 70, { view: 'side', facing: -1, ...g2(10), lean: -.9 * (1 - clamp(lt / 1.5)), mood: 'scared' }); if (lt > d * .5) puff(t, S.t - lt + d * .5, 960, 870, { n: 30, spread: 400, color: '110,80,50' }); }, d => PU(d, 900, 640, 1.2, 1.25), { shakes: [d => d * .5] })]]);
  fx(AT(112, .75), 'crash', -2);
  seq(113, [[null, V((t, lt, d) => L.cutaway(t, { tod: 'day' }), d => PU(d, 470, 560, 1.6, 1.7))]]);
  seq(114, [[null, V((t, lt, d) => { L.barnIn(t, { fresh: 1, light: 'day', hatch: 0, marks: 52 }); gosha(900, 880, 66, { view: 'side', facing: 1, lean: -1.57, mood: 'relieved', ...g2(10) }); }, d => PU(d, 960, 560, 1.05, 1.1))],
    [.5, V((t, lt, d) => L.barnIn(t, { fresh: 1, light: 'day', marks: 52 }), d => PU(d, 1380, 470, 2, 2.2))]]);
  seq(115, [[null, V((t, lt, d) => L.yard(t, { tod: 'day', newBarn: 1, corn: 1, wires: 1, lit: 0 }), d => PA(d, 700, 1300, 520, 1.1))],
    [.55, TWO((t) => L.yard(t, { tod: 'day', newBarn: 1, corn: 1, wires: 1 }), { mood: 'tired', ...g2(10) }, { mood: 'happy', age: .6, outfit: 'jacket' })]]);
  fx(AT(115, .35), 'pa', -12);

  // ======================================== 116–118 ПРАВДА
  resAt(P0(116), null);
  seq(116, [[null, V((t, lt, d) => { P.infoBg(t, '#0e1a10'); P.big(lt, .05, 'ГОД 5: ХОЛОДА КОНЧИЛИСЬ', 960, 440, 90, { fill: '#5adc7a' }); })],
    [.3, V((t, lt, d) => { L.yard(t, { tod: 'night', fire: 1, lit: 0 }); L.car(lerp(-300, 500, clamp(lt / d)), 1000, .8, {}); glow(lerp(-180, 620, clamp(lt / d)), 900, 120, '#60a0ff', .6 + .4 * Math.sin(lt * 12)); }, d => PU(d, 700, 640, 1.1, 1.15))],
    [.75, V((t, lt, d) => { P.infoBg(t, '#14100c'); P.big(lt, .05, 'ЛЮДЕЙ БУРОГО ВЗЯЛИ', 960, 440, 90, { fill: UI.key }); P.big(lt, .4, 'В НОЧЬ ПОЖАРА', 960, 600, 90); })]]);
  fx(AT(116, .3), 'siren', -12, 3);
  seq(117, [[null, KC((t) => L.yard(t, { tod: 'day', newBarn: 1, corn: 1, wires: 1 }), { mood: 'neutral', R: 170, age: .6, outfit: 'jacket' })],
    [.35, HC((t) => L.yard(t, { tod: 'day', newBarn: 1, corn: 1, wires: 1 }), { mood: 'worried', R: 170, ...g2(10) })],
    [.6, V((t, lt, d) => L.cutaway(t, { tod: 'day' }), d => PU(d, 470, 330, 2.4, 2.5))],
    [.85, KC((t) => L.yard(t, { tod: 'day', newBarn: 1, corn: 1, wires: 1 }), { mood: 'smug', R: 170, age: .6, outfit: 'jacket' })]]);
  seq(118, [[null, V((t, lt, d) => P.journal(t, lt, ['14.X.1962', '«Три дня. Вышел. Мир на месте.»', '', '3650 дней. Вышел.', 'Мир на месте.'], { gap: d * .17 }), d => PU(d, 960, 560, 1, 1.08))]]);
  fx(AT(118, .55), 'pen', -8);

  // ======================================== 119–121 ФИНАЛ
  seq(119, [[null, V((t, lt, d) => L.cutaway(t, { tod: 'dusk', people: [[700, 'tired', g2(5)]] }), d => PU(d, 800, 650, 1.3, 1.4))],
    [.45, V((t, lt, d) => { L.yard(t, { tod: 'dusk', newBarn: 1, corn: 1, wires: 1, lit: 1 }); gosha(1000, 1000, 50, { mood: 'relieved', ...g2(10) }); kolya(1120, 1000, 50, { mood: 'happy', age: .6, outfit: 'jacket' }); }, d => PO(d, 1060, 760, 1.8, 1.1))]]);
  seq(120, [[null, V((t, lt, d) => P.rules(t, 9, 3), d => PU(d, 960, 540, 1, 1.05))],
    [.3, V((t, lt, d) => P.rulesCross(t, lt, 1), d => PU(d, 960, 540, 1.05, 1.1))],
    [.6, TWO((t) => L.yard(t, { tod: 'dusk', newBarn: 1, corn: 1, wires: 1, lit: 1 }), { mood: 'relieved', ...g2(10) }, { mood: 'happy', age: .6, outfit: 'jacket' })]]);
  seq(121, [[null, V((t, lt, d) => P.question(t, lt, 'А ТЫ БЫ ОТВЕТИЛ НА СТУК?', ['ДА', 'НЕТ']))],
    [.45, V((t, lt, d) => { P.infoBg(t, '#1a1008'); gosha(960, 960, 90, { mood: 'smug', legL: [1.0, -1.9], legR: [-1.0, 1.9], armL: [-.5, -.8], armR: [.5, .8] }); P.big(lt, .2, 'ГОША ВЫЖИВАЕТ', 960, 200, 120, { fill: UI.key }); P.big(lt, .8, 'ПОДПИШИСЬ', 960, 330, 70, { fill: UI.hot }); })]]);
  kn(AT(121, .05)); fx(AT(121, .5), 'pop', -6);
}
