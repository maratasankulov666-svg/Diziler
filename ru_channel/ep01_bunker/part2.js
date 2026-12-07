// Часть 2: пар (41–43), цинга и записка (44–51), голос в трубе (52–57), Коля (58–64), ферма (65–68), осада (69–72), Бурый (73–77), пожар (78–83).
import { S, clamp, lerp, eIO, eOut, glow, puff, sparks, fire, snow, darkness, hero, T, UI, L, P, PU, PA, PO, mk, gosha, kolya, shadowMan, AGE } from './kit.js';
export function part2(X) {
  const K = mk(X), { A, P0, PE, AT, fx, resAt, seq, dayCard, V, Z, HC, KC, TWO, walk } = K;
  const J = { outfit: 'jacket' };
  const rm = (o = {}) => (t, lt, d) => L.room(t, { lamp: .8, ...o });
  const g2 = y => ({ ...J, age: AGE(y) });
  const sitK = (x, o = {}) => kolya(x, 660, 56, { view: 'side', facing: o.f || -1, legL: [1.5, -1.5], legR: [1.4, -1.4], ...o });   // Коля сидит на нижней койке
  const pedalK = (t, o = {}) => kolya(1320, 640, 64, { view: 'side', facing: 1, legL: [1.4 + Math.sin(t * 6) * .4, -1.4], legR: [1.4 - Math.sin(t * 6) * .4, -1.4], armR: [1.5, -.2], armL: [1.4, -.2], ...o });
  const knock = p => [0, .1, .16, .26, .32].forEach(k => fx(AT(p, .3) + k * 2.2, 'knock', -6));

  seq(41, [
    [null, V((t, lt, d) => L.yard(t, { tod: 'winter', snow: 1, lit: 0, steam: 1, circle: clamp(lt / d * 1.2) }), d => PU(d, 1640, 840, 2.4, 2.6))],
    [.5, V((t, lt, d) => L.yard(t, { tod: 'winter', snow: 1, snowing: false, lit: 0, steam: 1, circle: 1 }), d => PO(d, 1400, 640, 1.6, 1.1))],
  ]);
  seq(42, [
    [null, V((t, lt, d) => { L.yard(t, { tod: 'winter', snow: 1, lit: 0, steam: 1, circle: 1, steps: clamp(lt / d * 1.3) }); const a = lt / d * 2.4 * 3.14, k = lt / d; shadowMan(1640 + Math.cos(a) * 200 * (1 - k * .3) - k * 400, 930 + Math.sin(a) * 40, 34, { facing: -1 }); }, d => PU(d, 1500, 760, 1.5, 1.6))],
    [.55, V((t, lt, d) => L.cutaway(t, { winter: 1, steam: 1, people: [[700, 'scared', g2(1)]] }), d => PU(d, 470, 380, 1.8, 2))],
    [.8, V((t, lt, d) => L.shaft(t, { knock: lt > .3 ? S.t - (lt - .3) % .6 : null }), d => PU(d, 960, 260, 1.3, 1.45))],
  ]);
  fx(P0(42), 'crunch', -10); fx(AT(42, .15), 'crunch', -10); fx(AT(42, .3), 'crunch', -10); [0, .6, 1.2].forEach(k => fx(AT(42, .82) + k, 'knock', -2));
  seq(43, [
    [null, V((t, lt, d) => L.yard(t, { tod: 'winter', snow: 1, lit: 0, steam: 1, circle: 1 }), d => PU(d, 1640, 700, 2.6, 2.9))],
    [.45, V((t, lt, d) => L.pipeCeil(t, { mesh: 0 }), d => PU(d, 960, 420, 1.2, 1.4))],
    [.8, HC(rm({ lamp: .5 }), { mood: 'worried', R: 170, ...g2(1), dark: .35 })],
  ]);
  fx(AT(43, .45), 'heartbeat', -10);

  dayCard(44, 'ГОД 2', 'МАРТ', '');
  resAt(P0(44), { year: 2, day: 500, grain: 182 });
  fx(P0(44), 'amb:dark');
  seq(44, [
    [null, HC(rm(), { mood: 'worried', R: 170, ...g2(2), dark: .2, after: (t, lt) => { const c = S.c; c.fillStyle = 'rgba(220,90,110,.7)'; c.beginPath(); c.ellipse(960, 760, 30, 10, 0, 0, 7); c.fill(); } })],
    [.6, V((t, lt, d) => { P.infoBg(t, '#1a0a0c'); P.big(lt, .05, 'ЦИНГА', 960, 520, 220, { fill: UI.hot }); })],
  ]);
  fx(AT(44, .6), 'hit', -6);
  seq(45, [
    [null, V((t, lt, d) => { P.infoBg(t, '#14100c'); P.big(lt, .1, 'В СУХОМ ЗЕРНЕ ВИТАМИНА C — ПОЧТИ 0', 960, 520, 70); })],
    [.35, V((t, lt, d) => P.sprouts(t, lt, d * .6))],
    [.85, HC(rm(), { mood: 'happy', R: 170, ...g2(2), dark: .2 })],
  ]);
  seq(46, [
    [null, V((t, lt, d) => L.storage(t, { cans: .7, buckets: .9, mice: 1 }), d => PU(d, 450, 760, 1.8, 2))],
    [.55, V((t, lt, d) => L.pipeCeil(t, { item: 'mouse', k: clamp(lt / 1) }), d => PU(d, 960, 500, 1.05, 1.1))],
    [.8, V((t, lt, d) => { P.infoBg(t, '#1a0a0c'); P.big(lt, .05, '−18 КГ ЕДЫ', 960, 520, 160, { fill: UI.hot }); })],
  ]);
  fx(AT(46, .55), 'thud', -10);
  seq(47, [
    [null, V((t, lt, d) => L.pipeCeil(t, { mesh: 1 }), d => PU(d, 960, 400, 1.2, 1.3))],
    [.55, V((t, lt, d) => { P.infoBg(t, '#14100c'); P.big(lt, .05, 'МЫШЬ: «ВАСИЛИЙ»', 960, 440, 110, { fill: UI.key }); P.big(lt, .7, 'МЫШЕЛОВКА', 960, 640, 90, { fill: UI.hot }); })],
  ]);
  fx(AT(47, .8), 'clank', -6);
  seq(48, [
    [null, V((t, lt, d) => L.pipeCeil(t, { mesh: 1, item: 'note', k: clamp(lt / .8) }), d => PU(d, 960, 420, 1.1, 1.2), { shakes: [.8] })],
    [.5, V((t, lt, d) => P.note(t, lt, ['Мы знаем, что ты там.', 'Делись —', 'и никто не пострадает.'], { book: 1, size: 80 }))],
  ]);
  fx(P0(48), 'clank', -4); fx(AT(48, .1), 'thud', -6);
  seq(49, [
    [null, HC(rm({ lamp: .6 }), { mood: 'stern', R: 170, ...g2(2), dark: .3, armR: [2.8, -1.6] })],
    [.6, V((t, lt, d) => P.rules(t, 9, 3, 2), d => PU(d, 960, 680, 1.3, 1.4))],
  ]);
  dayCard(50, '', '2 ГОДА', '');
  resAt(P0(50), { year: 3, day: 730, grain: 170 });
  seq(50, [
    [null, V((t, lt, d) => { rm({ lamp: .7 })(t, lt, d); gosha(760, 900, 70, { view: 'side', facing: -1, mood: 'neutral', ...g2(3) }); }, d => PU(d, 480, 560, 1.4, 1.5))],
    [.5, V((t, lt, d) => { P.infoBg(t, '#1a1408'); L.photo(t, 960, 520, 3.6); }, d => PU(d, 960, 520, 1, 1.06))],
    [.8, HC(rm(), { mood: 'smug', R: 170, ...g2(3), dark: .2 })],
  ]);
  seq(51, [
    [null, V((t, lt, d) => { P.infoBg(t, '#14100c'); P.can(960, 560, 2, { empty: lt > d * .3 }); })],
    [.35, V((t, lt, d) => { P.infoBg(t, '#14100c'); ['ВАРЁНАЯ ПШЕНИЦА', 'ПРОРОЩЕННАЯ ПШЕНИЦА', 'ПШЕНИЦА С МЁДОМ'].forEach((s, i) => P.big(lt, .1 + i * d * .17, s, 960, 330 + i * 160, 86, { fill: i === 2 ? UI.key : '#fff' })); })],
    [.85, HC(rm(), { mood: 'tired', R: 170, ...g2(3), dark: .2, after: () => P.bowl(960, 880, .9, { honey: 1 }) })],
  ]);
  fx(P0(51), 'clank', -10);

  // ======================================== 52–57 ГОЛОС В ТРУБЕ
  dayCard(52, 'ГОД 3', 'СЕНТЯБРЬ', '');
  resAt(P0(52), { day: 1000, grain: 158 });
  seq(52, [
    [null, V((t, lt, d) => L.pipeCeil(t, { mesh: 1 }), d => PU(d, 960, 420, 1.2, 1.4))],
    [.25, V((t, lt, d) => { P.infoBg(t, '#06080e'); P.big(lt, .05, '«ЭЙ. Я СЛЫШУ', 960, 430, 110, { fill: '#cfe' }); P.big(lt, .4, 'ТВОЙ ВЕНТИЛЯТОР»', 960, 580, 110, { fill: '#cfe' }); })],
    [.65, V((t, lt, d) => { rm({ lamp: .6 })(t, lt, d); gosha(1323, 900, 70, { mood: 'scared', look: [0, -10], ...g2(3) }); }, d => PU(d, 1323, 500, 1.3, 1.45))],
  ]);
  fx(P0(52), 'wind', -14);
  seq(53, [
    [null, V((t, lt, d) => { L.yard(t, { tod: 'grey', snow: 1, lit: 0 }); hero(1760, 990, 40, { ...{ colors: { hair: '#7a4a26' }, young: true, hairStyle: 'shaggy' }, view: 'side', facing: 1, mood: 'sad', lean: -.3, legL: [1.2, -1.4], legR: [.8, -.6] }); }, d => PU(d, 1700, 840, 2.2, 2.4))],
    [.3, KC((t) => { P.infoBg(t, '#1a1820'); }, { mood: 'worried', R: 170, sweat: 1 })],
    [.6, V((t, lt, d) => { P.infoBg(t, '#1a0a0c'); P.big(lt, .05, 'КОЛЮЧАЯ ПРОВОЛОКА', 960, 440, 100, { fill: UI.hot }); P.big(lt, .5, 'КОЛЯ, 18', 960, 620, 90, { fill: UI.key }); })],
    [.8, HC(rm({ lamp: .5 }), { mood: 'sad', R: 170, ...g2(3), dark: .3 })],
  ]);
  seq(54, [
    [null, V((t, lt, d) => { rm({ lamp: .5 })(t, lt, d); gosha(1323, 900, 70, { mood: 'neutral', look: [0, -10], ...g2(3), armR: [2.9, -.6] }); }, d => PU(d, 1300, 520, 1.3, 1.4))],
    [.4, V((t, lt, d) => { P.infoBg(t, '#1a1408'); const c = S.c; c.fillStyle = '#7a5030'; c.fillRect(780, 180, 360, 760); c.fillStyle = '#c8a040'; c.beginPath(); c.arc(1080, 560, 20, 0, 7); c.fill(); const k = [0, .25, .4, .65, .8].map(x => x * 2.2 + .4); k.forEach((x, i) => { if (lt > x && lt < x + .25) glow(960, 500, 200, '#ffe0a0', .6); }); P.big(lt, .3, 'ТУК. ТУК-ТУК. ТУК-ТУК.', 960, 1000, 70, { fill: UI.key }); })],
    [.8, HC(rm({ lamp: .5 }), { mood: 'laugh', R: 170, ...g2(3), dark: .25 })],
  ]);
  [0, .25, .4, .65, .8].forEach(x => fx(AT(54, .4) + .4 + x * 2.2, 'knock', -8));
  seq(55, [[null, V((t, lt, d) => { L.yard(t, { tod: 'grey', snow: 1, lit: 0 }); kolya(1760, 990, 40, { view: 'side', facing: 1, mood: 'sad', lean: -1.4, blink: 1 }); }, d => PU(d, 1720, 900, 2.6, 2.8))],
    [.45, KC((t) => P.infoBg(t, '#2a1008'), { mood: 'tired', R: 170, sweat: 1, tint: ['#ff3a10', .15] })]]);
  fx(P0(55), 'cough', -10);
  seq(56, [[null, V((t, lt, d) => P.question(t, lt, 'А ТЫ БЫ ОТКРЫЛ ЛЮК?', ['ДА', 'НЕТ']))]]);
  fx(P0(56), 'pop', -8);
  seq(57, [
    [null, V((t, lt, d) => L.pipeCeil(t, { mesh: 1 }), d => PU(d, 960, 420, 1.2, 1.35))],
    [.4, V((t, lt, d) => { L.cutaway(t, { winter: 1, people: [[700, 'sad', g2(1)]] }); shadowMan(470, 304, 22, { view: 'front', lean: -1.4 }); }, d => PU(d, 560, 470, 1.8, 1.95))],
    [.8, HC(rm({ lamp: .5 }), { mood: 'determined', R: 170, ...g2(3), dark: .3 })],
  ]);

  // ======================================== 58–64 КОЛЯ
  seq(58, [
    [null, V((t, lt, d) => L.shaft(t, { open: clamp(lt / 1.2) * .5 }), d => PU(d, 960, 300, 1.2, 1.3))],
    [.35, V((t, lt, d) => { L.shaft(t, { open: .4 }); kolya(960, lerp(300, 1100, clamp(lt / d)), 60, { view: 'back', armL: [3, .3], armR: [2.6, .3] }); }, d => PU(d, 960, 600, 1.1, 1.15))],
    [.7, V((t, lt, d) => { L.cutaway(t, { hl: 'door', people: [[700, 'stern', g2(3)]] }); kolya(510, 852, 22, { mood: 'worried' }); }, d => PU(d, 600, 760, 2.2, 2.3))],
    [.9, V((t, lt, d) => P.rulesCross(t, lt, 1), d => PU(d, 960, 540, 1.1, 1.15))],
  ]);
  fx(P0(58), 'creak', -6); fx(AT(58, .9), 'pen', -6);
  resAt(AT(58, .5), { people: 2 });
  seq(59, [
    [null, V((t, lt, d) => { rm()(t, lt, d); sitK(620, { mood: 'tired', sweat: 1 }); gosha(900, 900, 70, { view: 'side', facing: -1, mood: 'worried', ...g2(3), armR: [1.4, -.3] }); }, d => PU(d, 760, 600, 1.4, 1.5))],
    [.4, V((t, lt, d) => { P.infoBg(t, '#14100c'); const c = S.c; for (let i = 0; i < 3; i++) { c.globalAlpha = i === 2 && lt > d * .3 ? .2 : 1; c.fillStyle = '#efe6cc'; c.beginPath(); c.roundRect(560 + i * 300, 380, 200, 300, 20); c.fill(); c.fillStyle = '#c8371c'; c.fillRect(560 + i * 300, 480, 200, 60); } c.globalAlpha = 1; P.big(lt, .1, 'АНТИБИОТИКИ: 3 → 2', 960, 240, 80, { fill: UI.key }); })],
  ]);
  seq(60, [
    [null, V((t, lt, d) => { rm({ lamp: .4 })(t, lt, d); kolya(330, 680, 40, { view: 'side', facing: 1, lean: -1.57, mood: 'tired', blink: 1 }); gosha(900, 900, 70, { mood: 'tired', ...g2(3) }); }, d => PU(d, 700, 600, 1.3, 1.4))],
    [.45, HC(rm({ lamp: .4 }), { mood: 'stern', R: 170, ...g2(3), dark: .3, after: () => { const c = S.c; c.strokeStyle = '#8a7a5a'; c.lineWidth = 6; c.beginPath(); c.moveTo(900, 640); c.quadraticCurveTo(960, 760, 1020, 640); c.stroke(); c.fillStyle = '#c8a040'; c.fillRect(950, 740, 20, 50); } })],
  ]);
  seq(61, [[null, HC(rm(), { mood: 'stern', R: 170, ...g2(3), dark: .2 })],
    [.4, KC(rm(), { mood: 'smug', R: 170, dark: .2 })]]);
  seq(62, [[null, V((t, lt, d) => { P.infoBg(t, '#1a1208'); kolya(760, 880, 80, { mood: 'neutral' }); T('=', 960, 560, 160); const c = S.c; c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(1200, 520, 90, 0, 7); c.fill(); glow(1200, 520, 260, '#ffe0a0', .5); T('100 ВТ', 1200, 700, 70); }), { pre: .1 }],
    [.6, V((t, lt, d) => { P.infoBg(t, '#1a0e08'); P.big(lt, .05, '+2 °C', 960, 520, 220, { fill: '#ffb070' }); })]]);
  seq(63, [
    [null, V((t, lt, d) => { rm()(t, lt, d); sitK(620, { mood: 'neutral', armR: [1.6, -1.2] }); gosha(900, 900, 70, { view: 'side', facing: -1, mood: 'neutral', ...g2(3) }); }, d => PU(d, 700, 600, 1.4, 1.5))],
    [.75, V((t, lt, d) => { rm()(t, lt, d); sitK(620, { mood: 'happy' }); gosha(900, 900, 70, { view: 'side', facing: -1, mood: 'happy', ...g2(3), armL: [1.4 + Math.abs(Math.sin(lt * 10)) * .3, -1.4] }); }, d => PU(d, 760, 600, 1.6, 1.7))],
  ]);
  [0, .25, .4, .65, .8].forEach(x => fx(AT(63, .25) + x * 2.2, 'knock', -8)); fx(AT(63, .85), 'knock', -8); fx(AT(63, .85) + .35, 'knock', -8);
  seq(64, [[null, KC(rm(), { mood: 'sad', R: 170, dark: .2 })], [.55, TWO(rm(), { mood: 'happy', ...g2(3) }, { mood: 'happy' })]]);

  // ======================================== 65–68 ФЕРМА
  dayCard(65, 'ГОД 3', 'ДЕКАБРЬ', '');
  resAt(P0(65), { day: 1100, grain: 150 });
  seq(65, [
    [null, V((t, lt, d) => { P.infoBg(t, '#14100c'); P.big(lt, .1, '1 ВЕДРО = 12 ДНЕЙ', 960, 440, 110, { fill: UI.hot }); P.big(lt, .5, 'НА ДВОИХ', 960, 600, 70); })],
    [.45, V((t, lt, d) => { P.infoBg(t, '#14120a'); P.big(lt, .05, '1 КГ САЛАТА', 960, 380, 100); P.big(lt, .4, '= 200 ЧАСОВ ПЕДАЛЕЙ', 960, 540, 100, { fill: UI.hot }); P.big(lt, .9, '✗', 960, 740, 160, { fill: UI.hot }); })],
  ]);
  seq(66, [[null, V((t, lt, d) => L.storage(t, { buckets: .7, cans: 0, farm: clamp(lt / d * 1.5) }), d => PA(d, 350, 700, 600, 1.4))],
    [.55, V((t, lt, d) => L.storage(t, { buckets: .7, cans: 0, farm: 1 }), d => PU(d, 920, 740, 2, 2.2))]]);
  seq(67, [[null, KC(Z((t) => L.storage(t, { buckets: .7, cans: 0, farm: 1 }), 1.4, 920, 700), { mood: 'angry', R: 170, dark: .2 })],
    [.55, V((t, lt, d) => { rm()(t, lt, d); kolya(900, 900, 70, { mood: 'happy', armR: [2.6, -.4], propR: (cc, [x, y], R) => P.bowl(x, y, .35) }); }, d => PU(d, 900, 560, 1.4, 1.5))]]);
  fx(AT(67, .25), 'pop', -10);
  seq(68, [[null, V((t, lt, d) => { rm()(t, lt, d); pedalK(t, { mood: 'tired', sweat: 1 }); }, d => PU(d, 1320, 600, 1.4, 1.5))],
    [.6, TWO(rm(), { mood: 'laugh', ...g2(3) }, { mood: 'smug' })]]);

  // ======================================== 69–72 ОСАДА
  dayCard(69, 'ГОД 4', 'АПРЕЛЬ', '');
  resAt(P0(69), { year: 4, day: 1200, grain: 140 });
  seq(69, [
    [null, V((t, lt, d) => L.pipeCeil(t, { mesh: 1, item: 'water' }), d => PU(d, 960, 500, 1.05, 1.12), { shakes: [0] })],
    [.35, V((t, lt, d) => { L.yard(t, { tod: 'grey', snow: 1, lit: 0 }); shadowMan(1560, 980, 40, { facing: 1, armR: [2, -.4], armL: [1.8, -.3] }); }, d => PU(d, 1600, 820, 2, 2.2))],
    [.6, V((t, lt, d) => { rm({ flood: clamp(lt / 1.5), lamp: .8 + Math.sin(lt * 30) * .1 })(t, lt, d); sparks(t, S.t - lt + .3, 1500, 760, { n: 30 }); kolya(700, 900, 70, { mood: 'scared' }); gosha(1000, 900, 70, { mood: 'scared', ...g2(4) }); }, d => PU(d, 960, 600, 1.1, 1.15))],
  ]);
  fx(P0(69), 'pour', -2); fx(AT(69, .6), 'zap', -6); fx(AT(69, .65), 'splash', -8);
  seq(70, [[null, V((t, lt, d) => { rm({ flood: .6, lamp: .7 })(t, lt, d); gosha(1323, 900, 70, { mood: 'determined', ...g2(4), armR: [3, -.3], armL: [2.8, .2] }); }, d => PU(d, 1323, 500, 1.3, 1.4))],
    [.45, HC(rm({ flood: .6 }), { mood: 'stern', R: 170, ...g2(4), dark: .3 })]]);
  fx(P0(70), 'clunk', -4);
  seq(71, [[null, V((t, lt, d) => L.pipeCeil(t, { mesh: 1, item: 'smoke' }), d => PU(d, 960, 500, 1.1, 1.2))],
    [.5, V((t, lt, d) => { rm({ lamp: .6, smoke: .3 })(t, lt, d); gosha(1323, 900, 70, { mood: 'determined', ...g2(4), armR: [3, -.3] }); }, d => PU(d, 1100, 540, 1.1, 1.2))]]);
  fx(AT(71, .5), 'clunk', -4); fx(AT(71, .55), 'clunk', -6);
  seq(72, [
    [null, V((t, lt, d) => { rm({ lamp: .5, co2: clamp(lt / d) })(t, lt, d); kolya(330, 680, 40, { view: 'side', facing: 1, lean: -1.57, mood: 'tired' }); gosha(900, 900, 70, { mood: 'tired', ...g2(4), sweat: 1 }); }, d => PU(d, 700, 600, 1.2, 1.3))],
    [.35, V((t, lt, d) => { P.infoBg(t, '#14180c'); P.big(lt, .05, 'CO₂', 960, 460, 260, { fill: UI.hot }); P.big(lt, .5, 'С КАЖДЫМ ВДОХОМ', 960, 680, 70); })],
    [.65, V((t, lt, d) => { rm({ lamp: .7, pedal: 1 })(t, lt, d); gosha(1320, 640, 64, { view: 'side', facing: 1, mood: 'determined', ...g2(4), legL: [1.4 + Math.sin(t * 7) * .4, -1.4], legR: [1.4 - Math.sin(t * 7) * .4, -1.4], armR: [1.5, -.2], armL: [1.4, -.2] }); }, d => PU(d, 1320, 600, 1.4, 1.5))],
  ]);
  fx(AT(72, .1), 'heartbeat', -8);

  // ======================================== 73–77 БУРЫЙ
  dayCard(73, 'ГОД 4', 'ИЮНЬ', '');
  seq(73, [[null, V((t, lt, d) => L.pipeCeil(t, { mesh: 1 }), d => PU(d, 960, 420, 1.2, 1.35))],
    [.35, V((t, lt, d) => { P.infoBg(t, '#0a120a'); P.big(lt, .05, '«РАЙОННАЯ', 960, 380, 110, { fill: '#cfe' }); P.big(lt, .3, 'СПАСАТЕЛЬНАЯ СЛУЖБА»', 960, 520, 110, { fill: '#cfe' }); P.big(lt, .8, 'ЕДА · ЛЕКАРСТВА', 960, 700, 70, { fill: UI.key }); })]]);
  fx(P0(73), 'radio', -10);
  seq(74, [[null, V((t, lt, d) => P.rules(t, 9, 3, 2), d => PU(d, 960, 680, 1.3, 1.4))],
    [.4, KC(rm({ lamp: .6 }), { mood: 'scared', R: 170, colors: { hair: '#7a4a26' }, tint: ['#d0e0ff', .1], dark: .25 })],
    [.75, V((t, lt, d) => { P.infoBg(t, '#1a0806'); P.big(lt, .05, 'БУРЫЙ', 960, 520, 260, { fill: UI.hot }); })]]);
  fx(AT(74, .75), 'hit', -2);
  seq(75, [[null, V((t, lt, d) => { rm({ lamp: .5 })(t, lt, d); sitK(620, { mood: 'sad', armR: [2.9, -2.4], armL: [2.9, -2.4], tilt: .3 }); gosha(1000, 900, 70, { view: 'side', facing: -1, mood: 'scared', ...g2(4) }); }, d => PU(d, 760, 600, 1.4, 1.5))],
    [.4, V((t, lt, d) => { L.yard(t, { tod: 'winter', snow: 1, lit: 0, steam: 1, circle: 1 }); shadowMan(1400, 990, 52, { facing: 1, armR: [2.6, -1.8] }); }, d => PU(d, 1500, 800, 1.7, 1.85))],
    [.75, V((t, lt, d) => L.cutaway(t, { hl: 'door' }), d => PU(d, 520, 760, 2.2, 2.4))]]);
  seq(76, [[null, KC(rm({ lamp: .5 }), { mood: 'sad', R: 170, dark: .3 })], [.6, KC(rm({ lamp: .5 }), { mood: 'worried', R: 170, look: [-8, -6], dark: .3 })]]);
  seq(77, [[null, V((t, lt, d) => { P.infoBg(t, '#06080e'); P.big(lt, .05, 'ЗАПОМНИ ЭТОТ ГОЛОС', 960, 520, 120, { fill: UI.hot }); }), { tr: 'flash' }]]);
  fx(P0(77), 'riser', -8);

  // ======================================== 78–83 ПОЖАР
  dayCard(78, 'ГОД 5', 'АВГУСТ', '');
  resAt(P0(78), { year: 5, day: 1780, grain: 98 });
  seq(78, [[null, V((t, lt, d) => { L.pipeCeil(t, { mesh: 1 }); glow(960, 420, 400, '#ffb070', .3); }, d => PU(d, 960, 420, 1.2, 1.3))],
    [.45, HC(rm(), { mood: 'neutral', R: 170, ...g2(5), look: [0, -8], dark: .2 })]]);
  seq(79, [[null, V((t, lt, d) => L.pipeCeil(t, { mesh: 1 }), d => PU(d, 960, 420, 1.3, 1.5))],
    [.3, V((t, lt, d) => { P.infoBg(t, '#1a0604'); P.big(lt, .05, '«ОТКРОЕШЬ ДВЕРЬ — БУДЕШЬ ЕСТЬ»', 960, 420, 80, { fill: '#fff' }); P.big(lt, d * .4, '«ОСТАНЕШЬСЯ — СДОХНЕШЬ»', 960, 600, 80, { fill: UI.hot }); })]]);
  fx(P0(79), 'growl', -14);
  seq(80, [
    [null, V((t, lt, d) => { rm({ lamp: .6 })(t, lt, d); walk('k', lt, d * .4, 900, 1500, 900, 70, { mood: 'stern' }); gosha(500, 900, 70, { mood: 'scared', ...g2(5) }); const c = S.c; c.fillStyle = '#6a6e72'; c.fillRect(1600, 300, 260, 480); }, d => PU(d, 1200, 560, 1.15, 1.2))],
    [.35, HC(rm({ lamp: .6 }), { mood: 'scared', R: 170, ...g2(5), dark: .3 })],
    [.6, V((t, lt, d) => { rm({ lamp: .6 })(t, lt, d); const c = S.c; c.fillStyle = '#6a6e72'; c.fillRect(1600, 300, 260, 480); kolya(1560, 660, 64, { view: 'side', facing: -1, legL: [1.5, -1.5], legR: [1.4, -1.4], armL: [.9, 1.6], armR: [.8, 1.6], mood: 'stern' }); }, d => PU(d, 1500, 560, 1.3, 1.4))],
  ]);
  fx(P0(80), 'steps', -10);
  seq(81, [
    [null, V((t, lt, d) => { L.barnIn(t, { wood: clamp(lt / .5), light: 'dark', lamp: [960, 760, 700] }); shadowMan(1300, 860, 60, { facing: -1, armR: [1.6, -.2] }); }, d => PU(d, 960, 700, 1.15, 1.2))],
    [.25, V((t, lt, d) => { L.barnIn(t, { wood: 1, light: 'orange', fire: clamp(lt / 1.5) }); }, d => PU(d, 960, 760, 1.2, 1.3))],
    [.6, V((t, lt, d) => L.cutaway(t, { fire: .5, people: [[700, 'scared', g2(5)], [760, 'scared', { colors: { hair: '#7a4a26' }, young: true, hairStyle: 'shaggy' }]] }), d => PU(d, 470, 420, 1.6, 1.7))],
  ]);
  fx(P0(81), 'thud', -2); fx(AT(81, .25), 'ignite', -4); fx(AT(81, .25), 'amb:fire');
  seq(82, [
    [null, V((t, lt, d) => L.shaft(t, { hot: clamp(lt / d), smoke: clamp(lt / d - .3) }), d => PU(d, 960, 300, 1.2, 1.3))],
    [.45, V((t, lt, d) => { rm({ lamp: .6, smoke: .2 })(t, lt, d); gosha(560, 900, 70, { view: 'side', facing: -1, mood: 'determined', ...g2(5), armR: [1.9, -.2], armL: [1.8, -.2], propR: (cc, [x, y], R) => { cc.fillStyle = '#5a6a8a'; cc.fillRect(x - R * .6, y - R * .2, R * 1.2, R * .6); } }); }, d => PU(d, 600, 560, 1.4, 1.5))],
    [.8, HC(rm({ lamp: .6, smoke: .2 }), { mood: 'angry', R: 170, ...g2(5), dark: .3, sweat: 1 })],
  ]);
  fx(AT(82, .1), 'sizzle', -8);
  seq(83, [
    [null, V((t, lt, d) => L.cutaway(t, { fire: .7, hl: 'air' }), d => PU(d, 1500, 400, 1.4, 1.5))],
    [.45, V((t, lt, d) => P.pressure(t, lt, d * .6))],
  ]);
}
