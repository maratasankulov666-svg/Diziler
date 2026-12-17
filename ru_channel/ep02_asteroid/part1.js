// Часть 1: крючок (0–5), красная строчка (6–14), тайна (15–30), математика (31–41), вопрос (42).
import { S, clamp, lerp, eIO, eOut, glow, T, UI, L, P, PU, PA, PO, mk, WHO } from './kit.js';
export function part1(X) {
  const K = mk(X), { A, P0, PE, AT, fx, resAt, seq, chapter, V, Z, HC, TWO, SC, I, BIG, PH } = K, PL = P.PLACES;
  const CEN = t => L.center(t), CENz = Z(CEN, 1.5, 960, 420), KIT = t => L.kitchenRU(t), MEET = t => L.meeting(t);
  const KAM = (o = {}) => t => L.kamchatka(t, o);
  const LINE0 = { pts: [[195, 32], [175, 45], PL.kam, PL.yak, [95, 60], PL.ural], w: 6 };
  const mapI = (o, ks) => V((t, lt, d) => P.map(t, lt, typeof o === 'function' ? o(lt, d) : o), ks || (d => PU(d, 960, 540, 1, 1.04)));
  const rockSpace = (o = {}) => V((t, lt, d) => { const c = S.c; c.fillStyle = '#02030a'; c.fillRect(0, 0, 1920, 1080); for (let i = 0; i < 200; i++) { c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect((i * 397) % 1920, (i * 211) % 1080, 2, 2); }
    P.rock(lerp(o.x0 ?? 700, o.x1 ?? 1100, lt / d), 540, o.r || 220, lt * .08); if (o.txt) P.big(lt, .3, o.txt, 960, 900, 80, { fill: UI.key }); }, d => PU(d, 960, 540, 1, 1.06));

  // ======================================== 0–5 КРЮЧОК
  fx(P0(0), 'amb:night'); fx(P0(0), 'mus', .4);
  seq(0, [
    [null, rockSpace({ txt: '30 ДНЕЙ' }), { pre: .3 }],
    [.55, mapI({ line: LINE0, pins: [{ p: PL.kam, label: 'ТЫ', pulse: 1 }] })],
  ]);
  fx(AT(0, .55), 'riser', -12);
  seq(1, [
    [null, V((t, lt, d) => P.screenPlot(t, lt, { red: lt > d * .35, odds: lt > d * .35 ? '!' : null }), d => PU(d, 960, 540, 1, 1.12))],
    [.35, HC('g', CENz, { mood: 'scared', look: [0, 4], R: 170 })],
    [.65, BIG('11 ЧЕЛОВЕК', { sub: 'ТЫ — САМЫЙ МЛАДШИЙ ПО ЗАРПЛАТЕ', subSize: 52 })],
  ]);
  fx(AT(1, .3), 'beep', -8); fx(AT(1, .65), 'hit', -8);
  seq(2, [
    [null, rockSpace({ txt: '≈ 1 КМ', r: 260 })],
    [.45, V((t, lt, d) => P.videoCall(t, lt, { speak: 1 }), d => PU(d, 960, 540, 1, 1.05))],
    [.8, BIG('НИКОМУ НЕ ГОВОРИТЬ', { fill: '#ff6a50', size: 130 })],
  ]);
  seq(3, [
    [null, V((t, lt, d) => P.doc(t, lt, 'ОБЯЗАТЕЛЬСТВО', ['О НЕРАЗГЛАШЕНИИ'], { sign: .4, stamp: 1.6 }))],
    [.28, V((t, lt, d) => P.money(t, lt, [['ВСЁ ДО КОПЕЙКИ', '$0']], null, { title: 'ПОТРАТИШЬ' }))],
    [.45, mapI((lt, d) => ({ route: { pts: [PL.kam, PL.msk, PL.ist, PL.ba], k: lt / d }, pins: [{ p: PL.kam, label: 'ДОМ' }, { p: PL.arg, label: '?' }] }))],
    [.7, TWO(Z(KIT, 1.3, 960, 500), ['l', { mood: 'worried' }], ['g', { mood: 'stern', look: [-6, 0] }])],
    [.9, HC('m', Z(t => L.garage(t), 1.3, 700, 480), { mood: 'angry', armL: [-.6, -1.6], armR: [.6, 1.6] })],
  ]);
  fx(AT(3, .02), 'pen', -10); fx(AT(3, .45), 'jet', -16, 2);
  seq(4, [
    [null, V((t, lt, d) => P.launch(t, lt, { go: .3 }), d => PU(d, 960, 600, 1.05, 1.15))],
    [.35, V((t, lt, d) => P.deflect(t, lt, { flash: .6 }))],
    [.58, BIG('И ЭТО НИЧЕГО НЕ ИЗМЕНИТ', { size: 110 })],
    [.75, HC('g', Z(t => L.cottage(t, {}), 1.3, 900, 600), { mood: 'worried', look: [-8, -6], R: 160 })],
  ]);
  fx(P0(4), 'rumble', -12, 3); fx(AT(4, .38), 'hit', -6);
  seq(5, [
    [null, BIG('АСТЕРОИД — ВЫДУМАН', { sub: 'НАУКА — НАСТОЯЩАЯ', subFill: UI.key, size: 120, subSize: 90 })],
  ]);
  fx(AT(5, .5), 'hit', -8);

  // ======================================== 6–14 КРАСНАЯ СТРОЧКА
  chapter(6, 'ДЕНЬ 30', 'КРАСНАЯ СТРОЧКА', 'ПЕТРОПАВЛОВСК-КАМЧАТСКИЙ, 3:40');
  resAt(P0(6), { days: 30, odds: '1 : 900' });
  seq(6, [
    [null, V((t, lt) => L.kamchatka(t, { tod: 'night' }), d => PA(d, 900, 1100, 480, 1.15))],
    [.4, SC(CEN, [['g', 960, 1000, 62, { view: 'back' }]], d => PU(d, 960, 520, 1.05, 1.15))],
    [.75, V((t, lt) => { P.infoBg(t, '#14161c'); P.big(lt, .05, 'РАСЧЁТ ОРБИТ', 960, 480, 120, { fill: UI.key }); P.big(lt, .4, 'СПЕЦИАЛИСТ', 960, 640, 70); })],
  ]);
  fx(P0(6), 'amb:store'); fx(AT(6, .4), 'click', -14);
  seq(7, [
    [null, mapI(lt => ({ pins: [{ p: [-70.7, -30.2], label: 'ЧИЛИ', pulse: 1 }, { p: [-17, 28], label: '', a: .7 }, { p: [-155, 20], label: '', a: .7 }, { p: [135, -30], label: '', a: .7 }, { p: PL.kam, label: 'ТЫ', col: '#7dff9a' }] }))],
    [.4, V((t, lt) => P.screenPlot(t, lt, {}), d => PU(d, 960, 540, 1, 1.06))],
    [.75, BIG('НЕ ЛЕТИТ ЛИ СЮДА?', { size: 120 })],
  ]);
  seq(8, [
    [null, HC('g', CENz, { mood: 'smug', look: [4, 2] })],
    [.45, mapI({ view: { lon: -70, lat: -28, z: 2.2 }, pins: [{ p: [-70.7, -30.2], label: 'ЧИЛИ · ПЕРЕД РАССВЕТОМ', pulse: 1 }] }, d => PU(d, 960, 540, 1, 1.12))],
  ]);
  seq(9, [[null, V((t, lt) => P.twilight(t, lt), d => PU(d, 960, 540, 1, 1.04))]]);
  seq(10, [
    [null, BIG('2022', { sub: 'КАМЕНЬ > 1 КМ НАШЛИ В СУМЕРКАХ', subSize: 60 })],
    [.4, V((t, lt) => { P.infoBg(t, '#0e1424'); P.big(lt, .05, '95%', 640, 480, 200, { fill: '#7dff9a' }); P.big(lt, .2, 'НАЙДЕНО', 640, 640, 60); P.big(lt, .6, '≈ 50', 1300, 480, 200, { fill: '#ff8a6a' }); P.big(lt, .8, 'ЕЩЁ ЛЕТАЮТ', 1300, 640, 60); })],
    [.85, HC('g', CENz, { mood: 'scared', look: [0, 4] })],
  ]);
  fx(AT(10, .85), 'heartbeat', -10);
  seq(11, [
    [null, V((t, lt) => P.screenPlot(t, lt, { odds: '1/900' }), d => PU(d, 960, 540, 1, 1.08))],
    [.55, HC('g', CENz, { mood: 'neutral', look: [6, 2] })],
  ]);
  seq(12, [
    [null, V((t, lt) => P.cloud(t, lt, { k0: 0, k1: .7, d: 4 }))],
  ]);
  seq(13, [
    [null, BIG('1 : 50', { sub: 'К ОБЕДУ', fill: '#ffd23f' })],
    [.25, BIG('4%', { sub: 'К УЖИНУ', fill: '#ff6a50', size: 220 })],
    [.45, PH('Ирина Павловна', [], { buzz: .1 })],
    [.65, HC('i', Z(MEET, 1.4, 960, 420), { mood: 'stern' })],
  ]);
  resAt(P0(13), { odds: '1 : 50' }); resAt(AT(13, .25), { odds: '4%' }); fx(AT(13, .45), 'ping', -10);
  seq(14, [
    [null, HC('i', Z(MEET, 1.4, 960, 420), { mood: 'stern', look: [0, 2] })],
    [.4, HC('g', CENz, { mood: 'worried' })],
    [.7, HC('i', Z(MEET, 1.4, 960, 420), { mood: 'angry', armR: [2.6, .3] })],
  ]);

  // ======================================== 15–30 ТАЙНА
  chapter(15, 'ДЕНЬ 29', 'ТАЙНА', null);
  resAt(P0(15), { days: 29 });
  seq(15, [
    [null, V((t, lt) => P.webPage(t, lt, {}), d => PU(d, 960, 540, 1, 1.05))],
    [.65, BIG('ШАНС > 1%', { sub: 'МИР ПОЛУЧАЕТ ПРЕДУПРЕЖДЕНИЕ', subFill: UI.key })],
  ]);
  seq(16, [
    [null, V((t, lt) => P.webPage(t, lt, { mark: 1, removed: .8 }))],
    [.55, mapI({ view: { lon: -70, lat: -28, z: 2 }, pins: [{ p: [-70.7, -30.2], label: 'ЧИЛИ: «ПОДПИШИТЕ»', pulse: 1 }] }, d => PU(d, 960, 540, 1, 1.1))],
  ]);
  fx(AT(16, .3), 'click', -10);
  seq(17, [[null, BIG('ЭТОГО НЕ БЫЛО', { sub: 'НИ ОДНО АГЕНТСТВО ТАК НЕ ДЕЛАЛО', subSize: 56 })], [.6, BIG('ДАЛЬШЕ — КАК БЫЛО БЫ', { size: 110, fill: UI.key })]]);
  resAt(P0(18), { days: 28 });
  seq(18, [
    [null, SC(MEET, [['g', 760, 1030, 70, { view: 'side', facing: 1, mood: 'worried' }]], d => PU(d, 960, 520, 1.05, 1.12))],
    [.35, V((t, lt) => P.videoCall(t, lt, { me: 1, speak: 0 }))],
    [.75, BIG('3 ПРИЧИНЫ МОЛЧАТЬ', { size: 120 })],
  ]);
  seq(19, [
    [null, mapI(lt => ({ line: { ...LINE0, a: clamp(lt / 1.5) }, pins: [{ p: PL.kam, label: 'КАМЧАТКА' }, { p: PL.yak, label: 'ЯКУТИЯ', a: clamp(lt - .6) }, { p: PL.ural, label: 'УРАЛ', a: clamp(lt - 1.2) }] }))],
    [.75, BIG('ЛИНИЯ В ПОЛПЛАНЕТЫ', { sub: 'ЕЁ НЕ ЭВАКУИРУЕШЬ' })],
  ]);
  seq(20, [
    [null, V((t, lt) => P.tv(t, lt, '2025: АСТЕРОИД — 3%', 'ГАЗЕТЫ ВСЕГО МИРА · ШАНС УДАРА РАСТЁТ · ', { fem: 1 }))],
    [.6, BIG('ЧЕРЕЗ 6 ДНЕЙ', { sub: '≈ 0%', subFill: '#7dff9a', subSize: 140 })],
  ]);
  seq(21, [
    [null, V((t, lt) => { P.infoBg(t, '#101828'); P.big(lt, .05, 'БЕДА + СПАСЕНИЕ', 960, 480, 120); P.big(lt, .4, 'В ОДИН ДЕНЬ', 960, 640, 80, { fill: UI.key }); })],
    [.55, BIG('ПАНИКА', { fill: '#ff5a40', size: 220 })],
  ]);
  fx(AT(21, .55), 'hit', -6);
  seq(22, [
    [null, V((t, lt) => P.doc(t, lt, 'УЧЕНИЯ · 2022', ['АСТЕРОИД · 6 МЕСЯЦЕВ', 'ВЫВОД: ГОВОРИТЬ СРАЗУ'], { rot: .02 }))],
    [.75, V((t, lt) => P.videoCall(t, lt, { me: 1, meMood: 'stern' }), d => PU(d, 960, 540, 1, 1.08))],
  ]);
  seq(23, [
    [null, V((t, lt) => P.launch(t, lt, { go: 99 }), d => PU(d, 960, 560, 1, 1.08))],
    [.3, BIG('«АНГАРА» · ВОСТОЧНЫЙ', { sub: '+ ЯДЕРНЫЙ ЗАРЯД', subFill: '#ff8a6a' })],
    [.6, V((t, lt) => P.deflect(t, lt, { flash: 1 }))],
    [.85, BIG('ШАНС МАЛЕНЬКИЙ', { size: 130 })],
  ]);
  seq(24, [
    [null, V((t, lt) => P.doc(t, lt, 'ДОГОВОР 1963', ['ЗАПРЕТ ЯДЕРНЫХ ВЗРЫВОВ', 'В КОСМОСЕ'], { rot: -.03 }))],
    [.45, V((t, lt) => P.doc(t, lt, 'ДОГОВОР 1963', ['ПОДПИСАН В МОСКВЕ', '5 АВГУСТА 1963'], { stamp: .3, stampText: 'МОСКВА' }))],
    [.65, mapI({ pins: [{ p: PL.msk, label: 'РОССИЯ' }, { p: [-100, 40], label: '?' }, { p: [104, 35], label: '?' }, { p: [2, 47], label: '?' }, { p: [78, 22], label: '?' }] })],
  ]);
  seq(25, [
    [null, V((t, lt) => P.videoCall(t, lt, { me: 1, speak: 2 }))],
    [.4, HC('g', Z(MEET, 1.4, 960, 420), { mood: 'stern', look: [-4, 4] })],
    [.75, HC('g', Z(MEET, 1.4, 960, 420), { mood: 'sad', look: [0, 6] })],
  ]);
  seq(26, [
    [null, V((t, lt) => { P.infoBg(t, '#101828'); P.big(lt, .05, 'УЧЕНИЯ · 2021', 960, 400, 110); P.big(lt, .4, 'ПОЛГОДА', 640, 600, 90, { fill: '#7dff9a' }); P.big(lt, .7, 'СОТНИ СПЕЦИАЛИСТОВ', 1280, 600, 70); })],
    [.45, BIG('«ПРИШЛОСЬ БЫ ПРИНЯТЬ»', { size: 110 })],
    [.75, BIG('6 МЕСЯЦЕВ  →  28 ДНЕЙ', { fill: '#ff6a50', size: 120 })],
  ]);
  seq(27, [[null, V((t, lt) => P.dart(t, lt), d => PU(d, 960, 540, 1, 1.05))]]);
  seq(28, [
    [null, V((t, lt) => P.doc(t, lt, 'ОБЯЗАТЕЛЬСТВО', ['О НЕРАЗГЛАШЕНИИ'], { sign: 1.3 }), d => PU(d, 960, 600, 1.05, 1.15))],
    [.7, BIG('НИ ЖЕНЕ. НИ БРАТУ.', { sub: 'НИКОМУ', subFill: '#ff6a50', subSize: 110 })],
  ]);
  fx(AT(28, .4), 'pen', -8);
  seq(29, [
    [null, BIG('11', { sub: 'В ПЕРВЫЙ ДЕНЬ', size: 220 })],
    [.4, mapI({ pins: [{ p: PL.msk, label: '' }, { p: [-77, 39], label: '' }, { p: [2, 48], label: '' }, { p: [116, 40], label: '' }, { p: [139, 36], label: '' }, { p: [-70.7, -30.2], label: '' }], title: 'ЧЕРЕЗ 2 НЕДЕЛИ: ТЫСЯЧИ · 6 СТРАН' })],
  ]);
  seq(30, [
    [null, V((t, lt) => L.kamchatka(t, { tod: 'dawn' }), d => PA(d, 1100, 860, 540, 1.12))],
    [.35, V((t, lt) => L.farmRoad(t), d => PA(d, 900, 1060, 560, 1.1))],
    [.65, HC('g', Z(KAM({ tod: 'dawn' }), 1.3, 960, 500), { mood: 'stern', look: [6, 0] })],
  ]);
  fx(P0(30), 'amb:calm'); fx(P0(30), 'engine', -18, 3);

  // ======================================== 31–41 МАТЕМАТИКА
  chapter(31, 'ДЕНЬ 27', 'МАТЕМАТИКА', null);
  resAt(P0(31), { days: 27 });
  seq(31, [
    [null, HC('g', Z(KIT, 1.4, 960, 500), { mood: 'stern', armR: [2.2, .9], look: [0, 6] })],
    [.5, BIG('РЕШАЕТ МАТЕМАТИКА', { size: 120, fill: UI.key })],
  ]);
  fx(P0(31), 'amb:dark');
  seq(32, [[null, V((t, lt) => P.cloud(t, lt, { k: .55, label: 'РАНЬШЕ ИЛИ ПОЗЖЕ?' }))]]);
  seq(33, [
    [null, V((t, lt) => P.earthSpeed(t, lt, { d: 5 }))],
    [.5, V((t, lt) => P.earthSpeed(t, lt, { d: 5, label: 'НА МИНУТУ ПОЗЖЕ = +2000 КМ' }))],
    [.8, V((t, lt) => P.earthSpeed(t, lt, { d: 3, label: 'НА 7 МИНУТ — МИМО ПЛАНЕТЫ' }))],
  ]);
  seq(34, [
    [null, mapI(lt => ({ line: LINE0 }))],
    [.65, mapI({ line: LINE0, pins: [{ p: PL.kam, label: 'ТВОЙ ДОМ', pulse: 1 }] }, d => PU(d, 960, 300, 2, 2.3))],
  ]);
  seq(35, [
    [null, V((t, lt) => P.list(t, lt, 'КУДА ЕХАТЬ', ['1. ПОДАЛЬШЕ ОТ ЛИНИИ'], {}))],
    [.55, mapI(lt => ({ line: LINE0, title: 'ВСЯ ЛИНИЯ — НА СЕВЕРЕ. ЗНАЧИТ, НА ЮГ' }))],
  ]);
  seq(36, [
    [null, V((t, lt) => P.list(t, lt, 'КУДА ЕХАТЬ', ['1. ПОДАЛЬШЕ ОТ ЛИНИИ', '2. ВЫСОКО · СВОЯ ЕДА'], { hl: 1, gap: .1 }))],
    [.7, V((t, lt) => P.list(t, lt, 'КУДА ЕХАТЬ', ['1. ПОДАЛЬШЕ ОТ ЛИНИИ', '2. ВЫСОКО · СВОЯ ЕДА', '3. ДОЛЖНЫ ПУСТИТЬ'], { hl: 2, gap: .1 }))],
  ]);
  seq(37, [
    [null, BIG('2022', { sub: 'КТО ПРОКОРМИТ СЕБЯ, ЕСЛИ ЗАКРОЕТ СОЛНЦЕ', subSize: 54 })],
    [.5, mapI({ pins: [{ p: [134, -25], label: 'АВСТРАЛИЯ' }, { p: [172, -42], label: 'Н. ЗЕЛАНДИЯ', dy: 50 }, { p: PL.arg, label: 'АРГЕНТИНА' }, { p: [-56, -33], label: 'УРУГВАЙ', dx: 110, dy: 10 }], view: { lon: -150, lat: -25, z: 1.5 } }, d => PU(d, 960, 540, 1, 1.06))],
  ]);
  seq(38, [
    [null, V((t, lt) => P.list(t, lt, 'КУДА ПУСТЯТ', ['АВСТРАЛИЯ — ВИЗА', 'Н. ЗЕЛАНДИЯ — ВИЗА', 'АРГЕНТИНА — 90 ДНЕЙ БЕЗ ВИЗЫ'], { hl: 2, cross: [0, 1], gap: .3 }))],
    [.6, mapI({ view: { lon: -64, lat: -32, z: 2.6 }, pins: [{ p: PL.arg, label: 'АРГЕНТИНА', pulse: 1 }] }, d => PU(d, 960, 540, 1, 1.1))],
  ]);
  seq(39, [
    [null, BIG('ПЕСО', { sub: 'ДЕШЕВЕЕТ КАЖДЫЙ МЕСЯЦ', subFill: '#ff8a6a', size: 200 })],
    [.55, V((t, lt) => P.list(t, lt, 'СЛАБОЕ МЕСТО', ['ДЕНЬГИ → СРАЗУ В ВЕЩИ'], { hl: 0 }))],
  ]);
  fx(AT(39, .7), 'pen', -12);
  seq(40, [
    [null, V((t, lt) => P.money(t, lt, [['СБЕРЕЖЕНИЯ', '1 100 000 ₽'], ['«ПРАДО»', '3 000 000 ₽'], ['КРЕДИТКА', '600 000 ₽']], null))],
    [.75, BIG('КАРТЫ РФ ЗА ГРАНИЦЕЙ', { sub: 'НЕ РАБОТАЮТ → НАЛИЧНЫЕ $', subFill: UI.key, size: 100 })],
  ]);
  resAt(P0(40), { days: 26 });
  seq(41, [
    [null, V((t, lt) => P.money(t, lt, [['СБЕРЕЖЕНИЯ', '1 100 000 ₽'], ['«ПРАДО»', '3 000 000 ₽'], ['КРЕДИТКА', '600 000 ₽']], '≈ $50 000'))],
    [.75, HC('g', Z(KIT, 1.4, 960, 500), { mood: 'worried', look: [-6, 0] })],
  ]);
  resAt(AT(41, .4), { money: 50000 }); fx(AT(41, .4), 'stamp', -8);

  // ======================================== 42 ВОПРОС
  resAt(P0(42), { days: 24 });
  seq(42, [
    [null, V((t, lt) => P.question(t, lt, 'КОМУ ТЫ СКАЖЕШЬ ПЕРВЫМ?', 'А ОТ КОГО СКРОЕШЬ?'))],
  ]);
  fx(P0(42), 'ping', -8);
}
