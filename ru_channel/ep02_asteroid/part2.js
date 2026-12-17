// Часть 2: Лена (43–51), Миша (52–57), сто процентов (58–65), перелёт (66–69), дом в горах (70–78), вода (79–91), чемоданы (92–96).
import { S, clamp, lerp, eIO, eOut, glow, T, UI, L, P, PU, PA, PO, mk, WHO } from './kit.js';
import { hospital } from '../../videos/ep04_sun/loc2.js';
import { dog, suitcase } from '../../engine2/airport.js';
export function part2(X) {
  const K = mk(X), { A, P0, PE, AT, fx, resAt, seq, chapter, V, Z, HC, TWO, SC, I, BIG, PH } = K, PL = P.PLACES;
  const KIT = t => L.kitchenRU(t), KITz = Z(KIT, 1.35, 960, 520), GAR = t => L.garage(t, { sign: 1 }), GARz = Z(t => L.garage(t), 1.3, 700, 480);
  const CEN = t => L.center(t), CENz = Z(CEN, 1.5, 960, 420), COT = (o = {}) => t => L.cottage(t, o), AKIT = t => L.kitchenAR(t), AKITz = Z(AKIT, 1.35, 960, 480);
  const BED = t => { L.bedroom(t); }, mapI = (o, ks) => V((t, lt, d) => P.map(t, lt, typeof o === 'function' ? o(lt, d) : o), ks || (d => PU(d, 960, 540, 1, 1.04)));
  const LINE0 = { pts: [[195, 32], [175, 45], PL.kam, PL.yak, [95, 60], PL.ural], w: 6 }, LINE1 = { pts: [[195, 32], [175, 45], PL.kam], w: 6 }, LINE2 = { pts: [[178, 43], [168, 50]], w: 5 };

  // ======================================== 43–51 ЛЕНА
  chapter(43, 'ДЕНЬ 24', 'ЛЕНА', null);
  fx(P0(43), 'amb:dark');
  seq(43, [
    [null, SC(KIT, [['l', 1150, 900, 62, { view: 'side', facing: -1, mood: 'neutral' }], ['g', 760, 900, 62, { view: 'side', facing: 1, mood: 'worried' }]], d => PU(d, 960, 560, 1.05, 1.12))],
    [.45, HC('l', KITz, { mood: 'smug', look: [-6, 0] })],
    [.8, BIG('ФИЗИКА · 8 КЛАСС', { sub: 'ВОПРОСЫ ЗАДАЁТ ЛУЧШЕ, ЧЕМ ТЕ НА ЗВОНКЕ', subSize: 50, fill: UI.key })],
  ]);
  seq(44, [
    [null, HC('g', KITz, { mood: 'worried', armL: [-.4, -.5], armR: [.4, .5] })],
    [.3, V((t, lt) => P.doc(t, lt, 'ОБЯЗАТЕЛЬСТВО', ['ВЫНЕС ДАННЫЕ = СРОК'], { stamp: .3, stampText: 'УГОЛОВНО' }))],
    [.6, TWO(KITz, ['g', { mood: 'stern', look: [6, 0] }], ['l', { mood: 'neutral', look: [-6, 0] }])],
  ]);
  seq(45, [
    [null, HC('l', KITz, { mood: 'stern', look: [-4, 4] })],
    [.4, BIG('14%', { sub: 'ЧТО ТЫ ОШИБАЕШЬСЯ', fill: '#7dff9a', size: 220 })],
    [.75, HC('l', KITz, { mood: 'smug' })],
  ]);
  seq(46, [
    [null, HC('g', KITz, { mood: 'stern', look: [6, 0] })],
    [.4, BIG('86%', { sub: 'ЧТО САМОЛЁТ УПАДЁТ. СЯДЕШЬ?', fill: '#ff5a40', size: 220 })],
  ]);
  seq(47, [
    [null, HC('l', KITz, { mood: 'sad', look: [-6, 0] })],
    [.5, V((t, lt) => { hospital(t, {}); WHO.g(980, 880 + 0, 58, { view: 'side', facing: 1, lean: -1.45, mood: 'relieved' }); }, d => PU(d, 960, 600, 1.05, 1.15))],
    [.75, BIG('«Я СПОТКНУЛСЯ»', { size: 120, fill: UI.key })],
  ]);
  fx(AT(47, .5), 'thud', -10);
  seq(48, [[null, HC('l', KITz, { mood: 'stern', look: [-4, 0] })], [.55, TWO(KITz, ['g', { mood: 'sad' }], ['l', { mood: 'stern', look: [-6, 0] }])]]);
  seq(49, [
    [null, V((t, lt) => P.list(t, lt, 'УСЛОВИЯ ЛЕНЫ', ['ДВЕ НЕДЕЛИ', 'ОТПУСК', 'БИЛЕТЫ ТУДА И ОБРАТНО', 'НОЛЬ — ЛЕТИМ ДОМОЙ'], { gap: .7 }))],
    [.85, HC('g', KITz, { mood: 'happy' })],
  ]);
  seq(50, [
    [null, V((t, lt) => { L.kitchenRU(t); const c = S.c; c.fillStyle = '#7a1a2a'; [[820, 640], [900, 650]].forEach(([x, y], i) => { c.save(); c.translate(x, y); c.rotate(-.1 + i * .15); c.fillRect(-40, -55, 80, 110); c.restore(); }); T('ЗАГРАНПАСПОРТА', 860, 560, 40, {}); }, d => PU(d, 860, 640, 1.5, 1.65))],
    [.5, HC('l', KITz, { mood: 'neutral', armR: [2.6, .4], propR: (c, [x, y], R) => { c.fillStyle = '#222'; c.fillRect(x - R * .2, y - R * .4, R * .4, R * .7); } })],
  ]);
  fx(AT(50, .5), 'ping', -14);
  seq(51, [
    [null, HC('a', Z(BED, 1.3, 960, 500), { mood: 'angry', look: [6, 0] })],
    [.35, BIG('ОСЕННИЙ БАЛ', { sub: 'ОТМЕНЯЕТСЯ', subFill: '#ff6a50' })],
    [.6, TWO(KITz, ['g', { mood: 'worried', look: [6, 0] }], ['a', { mood: 'angry', view: 'side', facing: -1 }])],
    [.82, HC('g', KITz, { mood: 'tired' })],
  ]);
  fx(AT(51, .6), 'door', -10);

  // ======================================== 52–57 МИША
  chapter(52, 'ДЕНЬ 23', 'МИША', 'АВТОСЕРВИС У ПОРТА');
  resAt(P0(52), { days: 23 }); fx(P0(52), 'amb:calm');
  seq(52, [
    [null, V((t, lt) => L.garage(t, { sign: 1 }), d => PA(d, 900, 1060, 540, 1.08))],
    [.45, SC(GAR, [['m', 880, 1000, 58, { mood: 'happy', armR: [2.2, .7] }]], d => PU(d, 900, 560, 1.05, 1.1))],
    [.8, HC('m', GARz, { mood: 'smug' })],
  ]);
  fx(P0(52), 'clank', -14); fx(AT(52, .3), 'clank', -16);
  seq(53, [
    [null, TWO(GARz, ['g', { mood: 'stern', look: [6, 0] }], ['m', { mood: 'neutral' }])],
    [.55, HC('m', GARz, { mood: 'laugh' })],
    [.8, HC('m', GARz, { mood: 'stern', look: [-4, 0] })],
  ]);
  fx(P0(53), 'engine', -20, 4); fx(AT(53, .55), 'crowd', -26);
  seq(54, [[null, HC('m', GARz, { mood: 'angry', armR: [1.2, 1.4] })], [.6, HC('g', GARz, { mood: 'angry' })], [.85, BIG('ЭТО ГОРА', { size: 200 })]]);
  seq(55, [
    [null, SC(GAR, [['m', 760, 1010, 62, { mood: 'angry', armL: [-1.2, -1.4] }]], d => PU(d, 860, 620, 1.1, 1.25))],
    [.55, HC('m', GARz, { mood: 'smug', armR: [2.8, -.6] })],
  ]);
  seq(56, [[null, HC('g', GARz, { mood: 'sad', look: [0, 6] })], [.5, HC('m', GARz, { mood: 'stern' })]]);
  seq(57, [
    [null, V((t, lt) => { L.kamchatka(t, { tod: 'day' }); const c = S.c; c.fillStyle = '#2a2a2e'; c.fillRect(0, 900, 1920, 180); c.fillStyle = '#e8e8ec'; c.beginPath(); c.roundRect(700, 640, 520, 160, 40); c.fill(); c.beginPath(); c.roundRect(790, 560, 330, 110, 40); c.fill(); c.fillStyle = '#9ac0e0'; c.fillRect(820, 580, 120, 70); c.fillRect(960, 580, 130, 70); c.fillStyle = '#fff'; c.fillRect(975, 590, 100, 50); T('ПРОДАЮ', 1025, 615, 26, { fill: '#c0302a', shadow: false }); c.fillStyle = '#111'; [800, 1120].forEach(x => { c.beginPath(); c.arc(x, 810, 52, 0, 7); c.fill(); }); WHO.m(1340, 900, 62, { view: 'side', facing: -1, mood: 'sad' }); WHO.g(1500, 900, 62, { view: 'side', facing: -1, mood: 'stern' }); }, d => PU(d, 1100, 640, 1.1, 1.18))],
  ]);

  // ======================================== 58–65 СТО ПРОЦЕНТОВ
  chapter(58, 'ДЕНЬ 21', 'СТО ПРОЦЕНТОВ', null);
  resAt(P0(58), { days: 21 }); fx(P0(58), 'amb:store');
  seq(58, [
    [null, V((t, lt) => P.screenPlot(t, lt, { rows: ['АРХИВ · 3 НЕДЕЛИ НАЗАД', 'СНИМОК 0417', 'СНИМОК 0418', 'ТОЧКА В УГЛУ'], odds: null }), d => PU(d, 960, 540, 1, 1.1))],
    [.6, HC('g', CENz, { mood: 'scared', look: [4, 4] })],
  ]);
  seq(59, [
    [null, V((t, lt) => P.screenPlot(t, lt, { red: 1, odds: '86%' }))],
    [.7, BIG('100%', { fill: '#ff3a2a', size: 300 })],
  ]);
  resAt(AT(59, .7), { odds: '100%' }); fx(AT(59, .7), 'hit', -4); fx(AT(59, .72), 'heartbeat', -8);
  seq(60, [
    [null, mapI(lt => ({ line: { ...LINE0, a: 1 }, title: 'СТАРЫЙ СНИМОК РЕЖЕТ ЛИНИЮ' }))],
    [.35, mapI(lt => ({ line: LINE1, pins: [{ p: PL.ural, label: 'УРАЛ ✓', col: '#7dff9a' }, { p: PL.yak, label: 'СИБИРЬ ✓', col: '#7dff9a' }] }))],
    [.75, mapI({ line: LINE1, pins: [{ p: PL.kam, label: 'ТВОЙ ДОМ', pulse: 1, col: '#ff5a40' }] }, d => PU(d, 960, 300, 2.2, 2.5))],
  ]);
  seq(61, [
    [null, V((t, lt) => P.money(t, lt, [['«ПРАДО» ПРОДАН', '3 000 000 ₽']], null, { title: 'В ТОТ ЖЕ ДЕНЬ' }))],
    [.35, V((t, lt) => P.doc(t, lt, 'БИЛЕТ × 3', ['ПЕТРОПАВЛОВСК → БУЭНОС-АЙРЕС', 'И ОБРАТНО'], { rot: .03 }))],
    [.7, BIG('БЕЗ ОБРАТНОГО БИЛЕТА', { sub: 'НЕ ПОСАДЯТ', subFill: '#ff8a6a', size: 100 })],
  ]);
  resAt(AT(61, .4), { money: 44000 }); fx(AT(61, .35), 'stamp', -8);
  seq(62, [[null, BIG('3 МЕСЯЦА', { sub: 'БОЛЬШЕ СТРАНА НЕ ОБЕЩАЕТ', size: 180 })], [.55, HC('g', KITz, { mood: 'stern', look: [0, 4] })]]);
  seq(63, [
    [null, V((t, lt) => P.call(t, lt, 'Ирина Павловна'))],
    [.35, HC('i', Z(t => L.meeting(t), 1.4, 960, 420), { mood: 'stern', armR: [2.6, .4] })],
    [.75, HC('g', Z(BED, 1.3, 960, 500), { mood: 'scared' })],
  ]);
  fx(P0(63), 'ping', -8);
  seq(64, [
    [null, V((t, lt) => P.doc(t, lt, 'ЗАЯВЛЕНИЕ НА ОТПУСК', ['ДАТА: АВГУСТ'], { sign: .5, stamp: 1.2, stampText: 'ОДОБРЕНО' }))],
    [.55, HC('g', Z(BED, 1.3, 960, 500), { mood: 'worried' })],
    [.85, V((t, lt) => P.call(t, lt, 'Ирина Павловна', { sub: 'вызов завершён', col: '#a83a2a' }))],
  ]);
  seq(65, [
    [null, V((t, lt) => P.launch(t, lt, { go: .2 }), d => PU(d, 960, 560, 1, 1.1))],
    [.5, V((t, lt) => P.tv(t, lt, 'ЗАПУСК С ВОСТОЧНОГО', 'НА ОРБИТУ ВЫВЕДЕН МЕТЕОСПУТНИК · ПОГОДА НА ЗАВТРА · ', { fem: 1, room: '#2a2420' }))],
  ]);
  fx(P0(65), 'rumble', -10, 4);

  // ======================================== 66–69 ПЕРЕЛЁТ
  chapter(66, 'ДЕНЬ 20', 'ПЕРЕЛЁТ', null);
  resAt(P0(66), { days: 20 }); fx(P0(66), 'amb:crowd');
  seq(66, [
    [null, SC(t => L.airport(t), [['l', 1060, 980, 58, { mood: 'neutral', view: 'side', facing: -1 }], ['a', 1190, 990, 50, { mood: 'tired' }], ['g', 900, 990, 60, { mood: 'stern' }]], d => PU(d, 960, 560, 1.05, 1.12))],
    [.5, HC('g', Z(t => L.airport(t), 1.2, 960, 500), { mood: 'angry', look: [0, -4] })],
    [.78, HC('a', Z(t => L.airport(t), 1.2, 960, 500), { mood: 'happy', armR: [2.4, .6], propR: (c, [x, y], R) => { c.fillStyle = '#c8873a'; c.beginPath(); c.arc(x, y - R * .2, R * .3, 0, 7); c.fill(); } })],
  ]);
  seq(67, [
    [null, mapI(lt => ({ route: { pts: [PL.kam, PL.msk, PL.ist, PL.ba], k: lt / 4 }, pins: [{ p: PL.kam, label: 'ПЕТРОПАВЛОВСК' }, { p: PL.msk, label: 'МОСКВА', dy: 46 }, { p: PL.ist, label: 'СТАМБУЛ', dy: 46 }, { p: PL.ba, label: 'БУЭНОС-АЙРЕС' }] }))],
    [.4, V((t, lt) => L.planeIn(t), d => PU(d, 960, 540, 1, 1.08))],
    [.6, V((t, lt) => P.clock(t, lt, 14, -1))],
    [.88, BIG('КАМЕНЬ НЕ ОТМАТЫВАЕТ', { size: 110, fill: '#ff6a50' })],
  ]);
  resAt(AT(67, .45), { days: 19 }); fx(P0(67), 'jet', -12, 4);
  seq(68, [
    [null, V((t, lt) => { L.airport(t); dog(t, 1050, 980, .9, { pose: 'sit', wag: 1 }); suitcase(1200, 960, 80, 90, {}); WHO.a(1300, 990, 50, { mood: 'scared' }); }, d => PU(d, 1150, 840, 1.6, 1.75))],
    [.4, BIG('ФРУКТЫ ВВОЗИТЬ НЕЛЬЗЯ', { size: 110 })],
    [.7, HC('a', Z(t => L.airport(t), 1.2, 960, 500), { mood: 'laugh' })],
  ]);
  fx(P0(68), 'bark', -10); fx(AT(68, .2), 'sniff', -12);
  seq(69, [[null, BIG('ЗАПОМНИ ЭТО ЯБЛОКО', { sub: 'И ОДНО СЛОВО В СООБЩЕНИИ', subFill: UI.key, size: 120 })]]);

  // ======================================== 70–78 ДОМ В ГОРАХ
  chapter(70, 'ДЕНЬ 19', 'ДОМ В ГОРАХ', 'ПОД КОРДОВОЙ, АРГЕНТИНА');
  fx(P0(70), 'amb:calm');
  seq(70, [
    [null, V((t, lt) => L.cottage(t, {}), d => PA(d, 860, 1060, 540, 1.08))],
    [.35, mapI({ pins: [{ p: PL.arg, label: 'КОРДОВА · 800 М', pulse: 1 }, { p: PL.ba, label: 'ОКЕАН · 600 КМ', col: '#9fe0ff', dy: 50 }], view: { lon: -62, lat: -32, z: 3.2 } }, d => PU(d, 960, 540, 1, 1.1))],
    [.85, HC('g', Z(COT(), 1.3, 900, 560), { mood: 'smug' })],
  ]);
  seq(71, [
    [null, V((t, lt) => P.money(t, lt, [['АРЕНДА · 6 МЕСЯЦЕВ', '−$4 000']], null, { title: 'ДЕНЬГИ' }))],
    [.4, HC('g', Z(COT(), 1.3, 900, 560), { mood: 'laugh' })],
    [.65, V((t, lt) => { L.town(t); }, d => PA(d, 900, 1040, 540, 1.1))],
  ]);
  resAt(AT(71, .1), { money: 40000 }); resAt(AT(71, .7), { money: 32000 });
  seq(72, [[null, BIG('ГОТОВИМСЯ К ТЕМНОТЕ', { size: 120 })]]);
  seq(73, [
    [null, V((t, lt) => P.list(t, lt, 'ЕДА', ['МУКА · РИС · ОВСЯНКА', 'МАСЛО · СОЛЬ', '6 ГОРОДКОВ · 4 ДНЯ'], { hl: 2 }))],
    [.6, V((t, lt) => L.town(t), d => PA(d, 1040, 880, 540, 1.1))],
  ]);
  resAt(AT(73, .5), { money: 26000 });
  seq(74, [
    [null, BIG('СЕМЯН — НОЛЬ', { size: 140 })],
    [.3, HC('g', Z(t => L.town(t), 1.2, 960, 500), { mood: 'smug' })],
    [.6, V((t, lt) => P.list(t, lt, 'ЕСЛИ СОЛНЦЕ СЛАБОЕ', ['ПШЕНИЦА · МОРКОВЬ', 'ОВЁС · ЛУК · КАПУСТА', '+ СЕМЕННАЯ КАРТОШКА'], { gap: .5 }))],
  ]);
  resAt(AT(74, .6), { money: 24000 });
  seq(75, [[null, BIG('СЕНТЯБРЬ', { sub: 'НА ЮГЕ ЭТО ВЕСНА', subFill: '#7dff9a', size: 180 })], [.6, SC(COT({ grow: .2 }), [['g', 1400, 960, 50, { view: 'side', facing: 1, armR: [-1.4, .4], lean: .4 }]], d => PU(d, 1400, 800, 1.5, 1.6))]]);
  seq(76, [[null, V((t, lt) => L.cottage(t, { wood: 1 }), d => PU(d, 400, 900, 1.6, 1.75))]]);
  fx(P0(76), 'thud', -12); fx(AT(76, .2), 'thud', -14);
  seq(77, [
    [null, BIG('БЕНЗИН', { sub: 'ПОСЛЕ УДАРА — ПО ТАЛОНАМ', subFill: '#ff8a6a', size: 180 })],
    [.5, V((t, lt) => L.cottage(t, { bikes: 1, wood: 1 }), d => PU(d, 1080, 900, 1.7, 1.8))],
  ]);
  resAt(AT(77, .5), { money: 22000 });
  seq(78, [[null, V((t, lt) => L.cottage(t, { bikes: 1, wood: 1 }), d => PU(d, 1050, 720, 1.6, 1.75))], [.6, HC('g', Z(COT(), 1.3, 1050, 620), { mood: 'happy' })]]);
  fx(AT(78, .5), 'pour', -12);

  // ======================================== 79–91 ВОДА
  chapter(79, 'ДЕНЬ 14', 'ВОДА', '02:00');
  resAt(P0(79), { days: 14 }); fx(P0(79), 'amb:night');
  seq(79, [
    [null, V((t, lt) => L.cottage(t, { tod: 'night' }), d => PU(d, 700, 600, 1.2, 1.3))],
    [.3, PH('Неизвестный номер', [{ at: .3, from: 'them', text: 'Вода.' }])],
    [.85, BIG('«ВОДА»', { size: 220, fill: '#9fe0ff' })],
  ]);
  fx(AT(79, .3), 'ping', -6);
  seq(80, [
    [null, HC('g', Z(BED, 1.3, 960, 500), { mood: 'scared', look: [0, 6] })],
    [.4, mapI(lt => ({ line: lt < 1.2 ? LINE1 : LINE2, view: { lon: 168, lat: 48, z: 2.4 }, pins: [{ p: PL.kam, label: 'КАМЧАТКА' }] }))],
    [.8, BIG('КАМЕНЬ ПАДАЕТ В ОКЕАН', { size: 110, fill: '#9fe0ff' })],
  ]);
  seq(81, [
    [null, V((t, lt) => P.call(t, lt, 'Миша', { sub: 'вызов…' }))],
    [.25, TWO(BED, ['g', { mood: 'scared' }], ['m', { mood: 'tired', tint: ['#0a0c20', .3] }])],
    [.65, HC('m', GARz, { mood: 'stern' })],
  ]);
  seq(82, [[null, SC(BED, [['g', 960, 1000, 64, { mood: 'sad', armL: [-.5, -.4] }]], d => PU(d, 960, 560, 1.05, 1.15))], [.6, BIG('СОВСЕМ ДРУГАЯ КАТАСТРОФА', { size: 110 })]]);
  seq(83, [
    [null, V((t, lt) => { P.infoBg(t, '#1a140c'); P.big(lt, .05, 'УДАР В СУШУ', 960, 400, 110, { fill: '#c8a070' }); P.big(lt, .4, 'ПЫЛЬ · СОЛНЦЕ ЗАКРЫТО · ГОД', 960, 580, 70); })],
    [.55, V((t, lt) => L.oceanImpact(t, lt, { d: 4 }))],
  ]);
  seq(84, [
    [null, V((t, lt) => P.impactSection(t, lt, { d: 5 }))],
    [.45, BIG('40 МЛРД ТОНН', { sub: 'МОРСКОЙ ВОДЫ — ВВЕРХ', subFill: '#9fe0ff', size: 160 })],
    [.8, V((t, lt) => P.ozone(t, lt, { d: 3 }))],
  ]);
  seq(85, [[null, BIG('НЕ ТЕМНОТА', { sub: 'НАОБОРОТ', subFill: UI.key, size: 170 })], [.35, V((t, lt) => P.ozone(t, lt, { d: 2.5, label: 'ОЗОН −50% · ВЕСЬ МИР · ГОД' }))]]);
  seq(86, [[null, V((t, lt) => P.uv(t, lt, 11, { max: 22, d: 1.5 }))], [.55, V((t, lt) => P.uv(t, lt, 50, { max: 55, d: 2.5, label: '> ' }))]]);
  seq(87, [[null, HC('g', Z(BED, 1.3, 960, 500), { mood: 'scared' })], [.5, V((t, lt) => L.cottage(t, { sun: 1 }), d => PU(d, 1300, 400, 1.2, 1.35))]]);
  seq(88, [
    [null, V((t, lt) => P.list(t, lt, 'НОВЫЙ СПИСОК', ['ЗАТЕНЯЮЩАЯ СЕТКА', 'ПЛЁНКА С ЗАЩИТОЙ ОТ УФ', 'ПАРНИК'], { gap: .6 }))],
    [.7, V((t, lt) => L.cottage(t, { shade: 1 }), d => PU(d, 1500, 880, 1.6, 1.7))],
  ]);
  resAt(AT(88, .5), { money: 16000 });
  seq(89, [[null, V((t, lt) => P.list(t, lt, 'ДЛЯ ЛЮДЕЙ', ['ШИРОКИЕ ШЛЯПЫ', 'ДЛИННЫЕ РУКАВА', '3 ПАРЫ ОЧКОВ НА КАЖДОГО'], { gap: .6 }))], [.75, BIG('ГЛАЗА ТОЖЕ ОБГОРАЮТ', { size: 110, fill: '#ff8a6a' })]]);
  seq(90, [[null, BIG('КРЕМ КОНЧИТСЯ', { sub: 'ТЕНЬ — НЕТ', subFill: '#7dff9a', size: 150 })], [.6, V((t, lt) => L.cottage(t, { shade: 1, grow: .5 }), d => PA(d, 1300, 1550, 820, 1.5))]]);
  seq(91, [[null, V((t, lt) => P.list(t, lt, 'ПОСЛЕДНИЕ ДЕНЬГИ', ['ЗУБНОЙ ВРАЧ', 'АПТЕКА', 'ВТОРОЙ БАК ДЛЯ ВОДЫ'], { gap: .5 }))]]);
  resAt(AT(91, .5), { money: 9000 });

  // ======================================== 92–96 ЧЕМОДАНЫ
  chapter(92, 'ДЕНЬ 8', 'ЧЕМОДАНЫ', null);
  resAt(P0(92), { days: 8 }); fx(P0(92), 'amb:calm');
  seq(92, [
    [null, V((t, lt) => P.tv(t, lt, 'НОВОСТИ', 'ФУТБОЛ · ВЫБОРЫ · СВАДЬБА ГОДА · ПОГОДА · ', { fem: 1, mood: 'happy', room: '#3a2a20' }))],
    [.55, HC('l', AKITz, { mood: 'stern', look: [6, 0] })],
  ]);
  seq(93, [
    [null, V((t, lt) => { L.bedroom(t); [[760, 760], [960, 770], [1160, 760]].forEach(([x, y]) => suitcase(x, y, 150, 110, { open: 1 })); }, d => PU(d, 960, 640, 1.2, 1.32))],
    [.6, BIG('САМОЛЁТ ДОМОЙ', { sub: 'ЧЕРЕЗ 3 ДНЯ', subFill: UI.key, size: 130 })],
  ]);
  fx(P0(93), 'door', -12);
  seq(94, [[null, HC('g', Z(BED, 1.3, 960, 500), { mood: 'stern' })], [.3, HC('l', Z(BED, 1.3, 960, 500), { mood: 'sad', look: [-4, 0] })]]);
  seq(95, [[null, HC('l', Z(BED, 1.3, 960, 500), { mood: 'worried', look: [-6, 0] })], [.6, TWO(Z(BED, 1.3, 960, 500), ['g', { mood: 'sad', look: [0, 6] }], ['l', { mood: 'worried', look: [-6, 0] }])]]);
  seq(96, [
    [null, SC(t => { L.bedroom(t, { lamp: 0 }); S.c.fillStyle = 'rgba(5,8,24,.55)'; S.c.fillRect(0, 0, 1920, 1080); }, [['g', 960, 1000, 64, { mood: 'tired', look: [0, -6] }]], d => PU(d, 960, 520, 1.05, 1.15))],
    [.4, V((t, lt) => P.screenPlot(t, lt, { red: 1, odds: '100%' }), d => PU(d, 960, 540, 1, 1.1))],
    [.75, BIG('А ВДРУГ ОНА ПРАВА?', { size: 120 })],
  ]);
  fx(P0(96), 'amb:night');
}
