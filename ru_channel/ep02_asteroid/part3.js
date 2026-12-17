// Часть 3: утечка (97–107), брат (108–111), бомба (112–119), последняя ночь (120–122), удар (123–132), волна (133–137), солнце (138–142), финал (143–146).
import { S, clamp, lerp, eIO, eOut, glow, T, UI, L, P, PU, PA, PO, mk, WHO } from './kit.js';
export function part3(X) {
  const K = mk(X), { A, P0, PE, AT, fx, resAt, seq, chapter, V, Z, HC, TWO, SC, I, BIG, PH } = K, PL = P.PLACES;
  const AKIT = t => L.kitchenAR(t), AKITz = Z(AKIT, 1.35, 960, 480), GARz = Z(t => L.garage(t), 1.3, 700, 480), CEN = t => L.center(t), CENz = Z(CEN, 1.5, 960, 420);
  const COT = (o = {}) => t => L.cottage(t, o), BED = t => L.bedroom(t), KAM = (o = {}) => t => L.kamchatka(t, o);
  const mapI = (o, ks) => V((t, lt, d) => P.map(t, lt, typeof o === 'function' ? o(lt, d) : o), ks || (d => PU(d, 960, 540, 1, 1.04)));
  const NP = { lon: 168, lat: 48, z: 2.4 };
  const roof = (lt) => { const c = S.c; L.kamchatka(S.t || 0, { tod: 'day', wave: .9 }); c.fillStyle = '#5a6a7a'; c.beginPath(); c.moveTo(0, 760); c.lineTo(1920, 740); c.lineTo(1920, 1080); c.lineTo(0, 1080); c.fill(); c.fillStyle = '#4a5866'; c.fillRect(0, 750, 1920, 16); for (let i = 0; i < 14; i++) WHO[i === 3 ? 'm' : 'g'](260 + i * 110, 900 + (i % 2) * 30, 44, { mood: i === 3 ? 'tired' : 'worried', young: i % 3 === 0, colors: { jacket: ['#c8312b', '#2f6fb5', '#e8a91f', '#3c8a3a'][i % 4] }, outfit: 'jacket' }); };

  // ======================================== 97–107 УТЕЧКА
  chapter(97, 'ДЕНЬ 7', 'УТЕЧКА', null);
  resAt(P0(97), { days: 7 }); fx(P0(97), 'amb:calm');
  seq(97, [[null, SC(AKIT, [['g', 820, 980, 60, { mood: 'tired', view: 'side', facing: 1 }], ['l', 1120, 980, 58, { mood: 'neutral', view: 'side', facing: -1 }]], d => PU(d, 960, 560, 1.05, 1.1))], [.5, BIG('УТЕЧКА', { fill: '#ff5a40', size: 230 })]]);
  fx(AT(97, .5), 'hit', -6);
  seq(98, [
    [null, mapI({ pins: [{ p: [10, 50], label: 'ДРУГОЙ ТЕЛЕСКОП', pulse: 1 }] })],
    [.6, V((t, lt) => P.webPage(t, lt, { mark: 1 }))],
  ]);
  seq(99, [[null, BIG('ЧЕРЕЗ ЧАС', { sub: 'ВСЕ ПРОГРАММЫ МИРА: 100%', subFill: '#ff6a50' })], [.55, V((t, lt) => P.tv(t, lt, 'ОБРАЩЕНИЕ ПРЕЗИДЕНТА', 'ЭКСТРЕННОЕ ОБРАЩЕНИЕ · ПРЯМОЙ ЭФИР · '))]]);
  seq(100, [
    [null, V((t, lt) => P.tv(t, lt, 'АСТЕРОИД · ≈ 1 КМ', 'ДО УДАРА 7 ДНЕЙ · ', {}))],
    [.55, V((t, lt) => P.tv(t, lt, 'СЕВЕР ТИХОГО ОКЕАНА', '1100 КМ ОТ КАМЧАТКИ · ', { map: { view: NP, pins: [{ p: PL.imp, label: 'УДАР', col: '#ff4030', pulse: 1 }, { p: PL.kam, label: 'КАМЧАТКА' }] } }))],
  ]);
  seq(101, [
    [null, HC('l', AKITz, { mood: 'scared', armR: [2.0, 1.0], propR: (c, [x, y], R) => { c.fillStyle = '#333'; c.fillRect(x - R * .05, y - R * .9, R * .1, R * .8); c.fillRect(x - R * .2, y - R * 1.2, R * .4, R * .32); } })],
    [.55, HC('a', AKITz, { mood: 'sad', look: [6, 0], armR: [2.6, .4], propR: (c, [x, y], R) => { c.fillStyle = '#111'; c.fillRect(x - R * .2, y - R * .5, R * .4, R * .7); } })],
  ]);
  seq(102, [
    [null, V((t, lt) => { L.bedroom(t); }, d => PU(d, 960, 600, 1.2, 1.3))],
    [.5, HC('l', Z(BED, 1.3, 960, 500), { mood: 'sad', look: [0, 6], armL: [-1.2, -.8], armR: [1.2, .8] })],
    [.85, HC('g', AKITz, { mood: 'relieved' })],
  ]);
  fx(AT(102, .1), 'click', -10); fx(AT(102, .4), 'cloth', -10);
  seq(103, [[null, mapI({ pins: [{ p: PL.nsk, label: 'НОВОСИБИРСК', pulse: 1 }, { p: PL.arg, label: 'ЛЕНА' }], route: { pts: [PL.arg, PL.nsk], k: 1 } })], [.5, HC('l', AKITz, { mood: 'sad', armR: [2.7, .3] })]]);
  seq(104, [
    [null, V((t, lt) => P.tv(t, lt, '«АНГАРА» ВЕЗЛА НЕ СПУТНИК', 'ЯДЕРНЫЙ ЗАРЯД ДЛЯ ОТКЛОНЕНИЯ АСТЕРОИДА · ', { inset: (t, lt) => { S.c.save(); S.c.translate(-330, -130); S.c.scale(.3, .3); S.c.translate(-960, -540); P.launch(t, lt + 3, {}); S.c.restore(); } }))],
    [.45, mapI(lt => ({ view: { lon: 180, lat: 20, z: 1.3 }, pins: [{ p: PL.imp, label: 'УДАР', col: '#ff4030', pulse: 1 }], line: { pts: [[140, 35], [160, 60], [-170, 60], [-125, 45], [-110, 20], [-75, -5], [-72, -40]], w: 2, col: 'rgba(255,200,60,.6)', a: 1 } }))],
    [.8, V((t, lt) => L.evac(t), d => PU(d, 960, 540, 1, 1.08))],
  ]);
  fx(AT(104, .8), 'siren', -14, 4);
  seq(105, [[null, V((t, lt) => { L.airport(t, { board: 'cancel' }); }, d => PU(d, 960, 300, 1.3, 1.4))], [.35, BIG('ВСЕ РЕЙСЫ ПРОДАНЫ', { size: 120 })], [.7, BIG('БИРЖИ НЕ ОТКРЫЛИСЬ', { size: 120, fill: '#ff8a6a' })]]);
  fx(P0(105), 'flap', -10);
  seq(106, [
    [null, BIG('ГРАНИЦА ЗАКРЫТА', { sub: 'ТОЛЬКО ГРАЖДАНЕ И ЖИТЕЛИ', fill: '#ff5a40', size: 150 })],
    [.35, BIG('МАРТ 2020', { sub: 'ТАК УЖЕ БЫЛО — ЗА ДЕНЬ', subSize: 60 })],
    [.7, V((t, lt) => P.doc(t, lt, 'БИЛЕТ × 3', ['БУЭНОС-АЙРЕС → ПЕТРОПАВЛОВСК'], { stamp: .4, stampText: 'АННУЛИРОВАН' }))],
  ]);
  seq(107, [[null, V((t, lt) => L.town(t), d => PA(d, 900, 1060, 540, 1.1))], [.6, V((t, lt) => P.money(t, lt, [['ОСТАЛОСЬ', '$4 000']], null, { title: 'ДЕНЬГИ' }))]]);
  resAt(AT(107, .6), { money: 4000 });

  // ======================================== 108–111 БРАТ
  chapter(108, 'ДЕНЬ 6', 'БРАТ', '00:00');
  resAt(P0(108), { days: 6 }); fx(P0(108), 'amb:night');
  seq(108, [
    [null, V((t, lt) => P.call(t, lt, 'Миша', { time: '00:00' }))],
    [.3, HC('m', GARz, { mood: 'smug', armR: [2.7, .3], tint: ['#0a0c20', .25] })],
    [.6, mapI({ pins: [{ p: PL.arg, label: 'ГРАНИЦА ЗАКРЫТА', col: '#ff4030' }], route: { pts: [PL.kam, PL.ba], k: .55 } })],
  ]);
  fx(P0(108), 'ping', -6);
  seq(109, [[null, HC('g', Z(BED, 1.3, 960, 500), { mood: 'angry', armR: [2.7, .3] })], [.5, V((t, lt) => L.kamchatka(t, { tod: 'day' }), d => PU(d, 500, 560, 1.6, 1.75))], [.85, PH('Миша', [{ at: .2, from: 'me', text: 'Код от двери: день рождения Ани' }])]]);
  seq(110, [[null, HC('m', GARz, { mood: 'angry', tint: ['#0a0c20', .25] })], [.5, HC('g', Z(BED, 1.3, 960, 500), { mood: 'stern' })]]);
  seq(111, [[null, HC('m', GARz, { mood: 'sad', tint: ['#0a0c20', .25] })], [.6, BIG('«НАДО БЫЛО ЗАКРЫТЬ СЕРВИС»', { size: 100 })]]);

  // ======================================== 112–119 БОМБА
  chapter(112, 'ДЕНЬ 3', 'БОМБА', null);
  resAt(P0(112), { days: 3 }); fx(P0(112), 'amb:space');
  seq(112, [
    [null, V((t, lt) => P.tv(t, lt, 'ВСЯ ПЛАНЕТА СМОТРИТ', 'РАКЕТА В ПУТИ 3 НЕДЕЛИ · ', { fem: 1 }))],
    [.4, V((t, lt) => { P.infoBg(t, '#04060c'); const c = S.c; c.fillStyle = '#2a6ab0'; c.beginPath(); c.arc(220, 540, 70, 0, 7); c.fill(); c.fillStyle = '#ccc'; c.beginPath(); c.arc(420, 540, 18, 0, 7); c.fill(); T('ЛУНА', 420, 600, 34, {}); c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(300, 540); c.lineTo(lerp(300, 1650, clamp(lt / 2)), 540); c.stroke(); c.setLineDash([]); P.rock(1700, 540, 50, lt * .2); P.big(lt, 1.5, '5 МЛН КМ · ×12 ДО ЛУНЫ', 960, 800, 70, { fill: UI.key }); })],
  ]);
  seq(113, [[null, BIG('18 КМ/С', { sub: 'ТОЧНОСТЬ — ДО МГНОВЕНИЯ', subSize: 60, size: 200 })], [.8, BIG('ВЫСТАВИЛИ', { fill: '#7dff9a', size: 180 })]]);
  seq(114, [[null, V((t, lt) => P.deflect(t, lt, { flash: .8, label: '' }))], [.6, V((t, lt) => { const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080); for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect((i * 397) % 1920, (i * 211) % 1080, 2, 2); } const k = lt > .5 && lt < 1.5 ? 1 : 0; if (k) glow(960, 540, 200, '#ffffff', 1); c.strokeStyle = '#3f6'; c.lineWidth = 2; c.strokeRect(700, 300, 520, 480); T('ТРАНСЛЯЦИЯ С ТЕЛЕСКОПА', 960, 260, 40, { fill: '#3f6', shadow: false }); })]]);
  fx(AT(114, .2), 'zap', -12);
  seq(115, [[null, V((t, lt) => L.center(t), d => PU(d, 960, 500, 1.1, 1.18))], [.55, SC(CEN, [['i', 860, 1000, 58, { mood: 'worried', view: 'side', facing: 1 }], ['g', 1080, 1000, 58, { mood: 'stern', view: 'side', facing: -1, young: true }]], d => PU(d, 960, 600, 1.15, 1.25))]]);
  seq(116, [[null, V((t, lt) => P.deflect(t, lt, { flash: .2 }))], [.7, BIG('2 СМ/С × 3 ДНЯ', { size: 140, fill: '#7dff9a' })]]);
  seq(117, [
    [null, V((t, lt) => P.screenPlot(t, lt, { red: 1, odds: '100%', rows: ['НОВАЯ ОРБИТА', 'СДВИГ: 6 КМ', 'ОКЕАН', 'УДАР: ДА'] }))],
    [.4, BIG('ПЛАН СРАБОТАЛ', { fill: '#7dff9a', size: 150 })],
    [.65, BIG('СДВИГ — 6 КМ', { sub: 'ВСЁ РАВНО В ОКЕАН', subFill: '#9fe0ff', size: 150 })],
  ]);
  seq(118, [[null, V((t, lt) => { P.infoBg(t, '#0e1424'); P.rock(560, 540, 40, lt * .3); P.big(lt, .1, 'В 10 РАЗ МЕНЬШЕ', 560, 760, 60); P.big(lt, .3, 'ЗА 2 МЕСЯЦА', 560, 840, 60, { fill: '#7dff9a' }); P.rock(1340, 540, 200, lt * .2); P.big(lt, .6, 'НАШ · 30 ДНЕЙ', 1340, 860, 60, { fill: '#ff6a50' }); })], [.6, BIG('НУЖЕН КАМЕНЬ МЕНЬШЕ', { sub: 'ИЛИ БОЛЬШЕ ВРЕМЕНИ', subFill: UI.key })]]);
  seq(119, [[null, BIG('ПРОБЛЕМА С ТЕЛЕСКОПАМИ', { size: 110 })], [.45, V((t, lt) => P.timeline(t, lt))]]);

  // ======================================== 120–122 ПОСЛЕДНЯЯ НОЧЬ
  chapter(120, 'ДЕНЬ 1', 'ПОСЛЕДНЯЯ НОЧЬ', null);
  resAt(P0(120), { days: 1 }); fx(P0(120), 'amb:night');
  seq(120, [[null, V((t, lt) => L.kamchatka(t, { tod: 'night', evac: 1 }), d => PA(d, 1300, 1450, 480, 1.3))], [.45, V((t, lt) => L.evac(t), d => PU(d, 960, 540, 1, 1.06))]]);
  fx(P0(120), 'engine', -16, 4); fx(AT(120, .5), 'siren', -18, 3);
  seq(121, [[null, PH('Миша', [{ at: .3, from: 'them', text: '[фото] Твоя гостиная' }])], [.3, V((t, lt) => roof(lt), d => PU(d, 960, 560, 1, 1.05))], [.7, PH('Миша', [{ at: .1, from: 'them', text: 'Мои мужики, пара жён, пара детей и тётя Зина из шаурмичной. Надеюсь, ты не против' }])]]);
  fx(AT(121, .05), 'ping', -10);
  seq(122, [[null, V((t, lt) => P.email(t, lt, 'Ирина Павловна', ['Остаюсь за своим столом.', 'Кто-то должен держать цифры честными.']))], [.75, V((t, lt) => P.email(t, lt + 3, 'Ирина Павловна', ['Остаюсь за своим столом.', 'Кто-то должен держать цифры честными.', 'Ты правильно сделал, что уехал.']))]]);

  // ======================================== 123–132 УДАР
  chapter(123, 'ДЕНЬ 0', 'УДАР', '15:30 В АРГЕНТИНЕ');
  resAt(P0(123), { days: 'ДЕНЬ 0' }); fx(P0(123), 'amb:calm');
  seq(123, [[null, SC(COT({ tod: 'dusk' }), [['g', 1000, 1000, 50, { mood: 'stern', look: [0, -6] }], ['l', 1100, 1005, 48, { mood: 'worried', look: [0, -6] }], ['a', 1190, 1010, 42, { mood: 'worried', look: [0, -6] }]], d => PU(d, 1100, 760, 1.4, 1.5))], [.65, HC('g', Z(COT({ tod: 'dusk' }), 1.3, 1000, 560), { mood: 'worried', look: [0, -8] })]]);
  seq(124, [[null, V((t, lt) => P.twilight(t, lt))], [.6, BIG('НИКТО ЕГО НЕ ВИДЕЛ', { size: 120 })]]);
  seq(125, [
    [null, V((t, lt) => L.kamchatka(t, { tod: 'dawn', empty: 1 }), d => PU(d, 960, 480, 1, 1.1))],
    [.35, V((t, lt) => L.oceanImpact(t, lt, { d: 3 }), d => PU(d, 1100, 520, 1, 1.12), { shakes: [.75] })],
    [.7, BIG('≈ 1000 «ЦАРЬ-БОМБ»', { sub: 'СРАЗУ', subFill: '#ff6a50', size: 140 })],
  ]);
  fx(AT(125, .38), 'rumble', -2, 4); fx(AT(125, .4), 'hit', -2);
  seq(126, [[null, V((t, lt) => P.impactSection(t, lt, { d: 6 }), d => PU(d, 960, 560, 1, 1.06))]]);
  fx(P0(126), 'rumble', -8, 5); fx(AT(126, .7), 'splash', -6);
  seq(127, [[null, V((t, lt) => { L.cottage(t, { tod: 'dusk' }); const c = S.c, x = 1500 + Math.sin(lt * 2) * 4, y = 420; c.fillStyle = '#2a2a2e'; c.beginPath(); c.ellipse(x, y, 18, 12, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + 14, y - 2); c.lineTo(x + 28, y + 2); c.lineTo(x + 14, y + 4); c.fill(); }, d => PU(d, 1450, 480, 1.6, 1.7))], [.55, HC('a', Z(COT({ tod: 'dusk' }), 1.3, 1000, 560), { mood: 'relieved' })]]);
  fx(P0(127), 'amb:none'); fx(AT(127, .05), 'sparkle', -14);
  seq(128, [[null, V((t, lt) => P.seismo(t, lt, { hit: 1 }))], [.6, V((t, lt) => P.screenPlot(t, lt, { red: 1, odds: 'ФИНАЛ', rows: ['ИРИНА П. · ОТЧЁТ', 'УДАР: 06:30 КАМЧ.', 'ТОЧКА: ПО ПЛАНУ', 'СПАСИБО'] }))]]);
  fx(AT(128, .1), 'amb:calm');
  seq(129, [[null, V((t, lt) => L.kamchatka(t, { tod: 'day', wave: clamp(lt / 4) }), d => PU(d, 960, 560, 1, 1.08), { shakes: [1.5] })], [.55, V((t, lt) => { P.infoBg(t, '#0a1424'); P.big(lt, .05, 'ВЫСОТА ВОЛН', 960, 300, 80); P.big(lt, .4, 'ОТ ДОМА', 560, 560, 110, { fill: UI.key }); P.big(lt, .7, 'ДО 30+ М', 1360, 560, 110, { fill: '#ff6a50' }); })]]);
  fx(P0(129), 'splash', -6);
  seq(130, [[null, PH('Миша', [{ at: .3, from: 'them', text: 'Сервиса нет. Смотрел по дорожной камере, пока камера не пропала' }])]]);
  fx(AT(130, .08), 'ping', -8);
  seq(131, [[null, PH('Миша', [{ at: .1, from: 'them', text: 'Сервиса нет. Смотрел по дорожной камере, пока камера не пропала' }, { at: .4, from: 'them', text: 'У тебя окна выбило час назад. Все целы. Мы на крыше. Я отсюда вижу океан' }])], [.55, V((t, lt) => L.kamchatka(t, { tod: 'day', wave: 1 }), d => PU(d, 700, 520, 1.3, 1.4))], [.82, PH('Миша', [{ at: 0, from: 'them', text: 'Отсюда никогда не было видно океан' }])]]);
  fx(AT(131, .05), 'ping', -8); fx(AT(131, .82), 'ping', -8);
  seq(132, [[null, PH('Миша', [{ at: .1, from: 'them', text: 'Отсюда никогда не было видно океан' }, { at: .7, from: 'me', text: 'Держись' }])], [.45, BIG('НЕ ДОСТАВЛЕНО', { fill: '#ff5a40', size: 150 })], [.7, HC('g', Z(COT({ tod: 'night' }), 1.3, 1000, 560), { mood: 'sad', armR: [2.4, .6] })]]);

  // ======================================== 133–137 ВОЛНА
  chapter(133, 'ДЕНЬ 1', 'ВОЛНА', '03:40');
  resAt(P0(133), { days: 'ПОСЛЕ УДАРА', odds: null }); fx(P0(133), 'amb:night');
  seq(133, [[null, mapI(lt => ({ rings: P.blastRings(clamp(.3 + lt / 6)), pins: [{ p: PL.imp, label: 'УДАР', col: '#ff4030' }, { p: PL.arg, label: 'ТЫ' }] }))], [.4, V((t, lt) => P.baro(t, lt, { jump: .5 }), d => PU(d, 960, 540, 1.05, 1.12), { hits: [.5] })], [.75, BIG('3:40. ОПЯТЬ', { size: 170, fill: '#ff6a50' })]]);
  fx(AT(133, .45), 'rumble', -14, 2);
  seq(134, [[null, mapI({ view: { lon: -72, lat: -30, z: 3 }, pins: [{ p: PL.chile, label: 'ВАЛЬПАРАИСО', pulse: 1 }, { p: PL.arg, label: 'ТЫ', dy: 50 }], rings: [{ p: PL.imp, r: 120, a: .5, col: '#9fe0ff' }] })], [.5, V((t, lt) => L.kamchatka(t, { tod: 'day', wave: .3 }), d => PU(d, 960, 700, 1.3, 1.35))], [.82, BIG('НИКТО НЕ ПОГИБ', { fill: '#7dff9a', size: 150 })]]);
  fx(P0(134), 'amb:sea');
  seq(135, [[null, SC(COT({ tod: 'dawn' }), [['g', 560, 760, 44, { mood: 'tired' }], ['l', 650, 765, 42, { mood: 'tired' }], ['a', 735, 770, 38, { mood: 'tired' }]], d => PU(d, 650, 640, 1.6, 1.7))]]);
  fx(P0(135), 'amb:calm');
  seq(136, [[null, BIG('$50 000', { sub: 'ЧТО ОНИ КУПИЛИ?', size: 200 })], [.35, BIG('НЕ БЕЗОПАСНОСТЬ', { fill: '#ff6a50', size: 140 })], [.6, V((t, lt) => roof(lt), d => PU(d, 960, 560, 1, 1.05))]]);
  seq(137, [[null, V((t, lt) => P.list(t, lt, 'ОНИ КУПИЛИ', ['ФОРУ', 'СЕМЕНА В ЗЕМЛЕ', 'ТЕНЬ НАД НИМИ', 'ДВЕРЬ, КОТОРАЯ ЗАКРЫЛАСЬ'], { gap: .9 }))]]);

  // ======================================== 138–142 СОЛНЦЕ
  chapter(138, '11 НЕДЕЛЬ СПУСТЯ', 'СОЛНЦЕ', 'В АРГЕНТИНЕ ЛЕТО');
  resAt(P0(138), { days: '11 НЕДЕЛЬ СПУСТЯ', money: null });
  seq(138, [[null, V((t, lt) => L.cottage(t, { sun: 1, shade: 1, grow: 1 }), d => PU(d, 1300, 500, 1.1, 1.2))], [.4, V((t, lt) => P.uv(t, lt, 17, { max: 22 }))]]);
  seq(139, [[null, HC('g', Z(COT({ sun: 1, shade: 1 }), 1.3, 1000, 560), { mood: 'tired', look: [0, -6] })], [.5, V((t, lt) => P.ozone(t, lt, { d: 2, label: 'КАМЕНЬ НАШЁЛ ТЕБЯ' }))]]);
  seq(140, [
    [null, SC(COT({ tod: 'dawn', shade: 1, grow: 1 }), [['a', 1500, 1030, 50, { mood: 'neutral', view: 'side', facing: -1, armR: [-1.4, .4], lean: .35 }]], d => PU(d, 1450, 860, 1.6, 1.7))],
    [.5, SC(t => { L.kitchenAR(t); }, [['l', 960, 1000, 64, { mood: 'happy', armR: [2.4, .5] }]], d => PU(d, 960, 560, 1.05, 1.12))],
  ]);
  seq(141, [[null, PH('Миша', [{ at: .2, from: 'me', text: 'Доброе утро. Мы ждём.' }, { at: .9, from: 'me', text: 'Доброе утро.' }, { at: 1.6, from: 'me', text: 'Доброе утро. Ответь.' }])]]);
  seq(142, [[null, BIG('79-Е УТРО', { size: 170 })], [.25, PH('Миша', [{ at: .1, from: 'me', text: 'Доброе утро.' }, { at: .5, from: 'them', text: 'Живы. У тебя крыша течёт.' }])], [.7, HC('g', Z(COT({ tod: 'dawn' }), 1.3, 1000, 560), { mood: 'laugh' })]]);
  fx(AT(142, .3), 'ping', -6);

  // ======================================== 143–146 ФИНАЛ
  resAt(P0(143), null);
  seq(143, [[null, V((t, lt) => P.question(t, lt, 'ТЫ БЫ УЕХАЛ ИЛИ ОСТАЛСЯ?', 'А ЕСЛИ УЕХАЛ — КУДА?'))]]);
  fx(P0(143), 'ping', -8);
  seq(144, [[null, HC('g', Z(COT({}), 1.3, 1000, 560), { mood: 'stern' })], [.35, BIG('ВИЗА КОНЧИЛАСЬ', { sub: 'САМОЛЁТОВ НЕТ · БЕНЗИН ПО ТАЛОНАМ', subSize: 56, fill: '#ff8a6a' })], [.7, V((t, lt) => L.farmRoad(t), d => PA(d, 1040, 900, 560, 1.1))]]);
  seq(145, [[null, V((t, lt) => P.call(t, lt, 'Миша', { sub: 'новое сообщение' }))], [.4, PH('Миша', [{ at: .2, from: 'them', text: 'Не отвечай. Я еду к тебе.' }])]]);
  fx(AT(145, .45), 'ping', -4); fx(AT(145, .6), 'heartbeat', -8);
  seq(146, [[null, mapI(lt => ({ route: { pts: [PL.kam, [180, 20], [-150, -10], [-90, -30], PL.arg], k: lt / 5 }, pins: [{ p: PL.kam, label: 'МИША' }, { p: PL.arg, label: 'ТЫ' }] }))], [.55, BIG('НАПИШИ «МИША»', { sub: 'И ПОДПИШИСЬ НА «ГОША ВЫЖИВАЕТ»', subFill: UI.key, size: 150 })]]);
  fx(AT(146, .55), 'hit', -6);
}
