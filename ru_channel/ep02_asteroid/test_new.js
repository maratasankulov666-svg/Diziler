import { S } from '../../engine2/core.js';
import { setHeroStyle } from '../../engine2/hero.js';
import * as L from './loc.js';
import * as P from './props.js';
setHeroStyle('gosha');
let Q; export async function setup(q) { Q = +(q.get('set') || 0); return { duration: 1 }; }
const lt = 3, PL = P.PLACES;
const SETS = [
 [t => L.kamchatka(t, { tod: 'dawn' }), t => L.kamchatka(t, { tod: 'night', evac: 1 }), t => L.kitchenRU(t, {}), t => L.garage(t, { sign: 1 }), t => L.cottage(t, { shade: 1, bikes: 1, wood: 1, smoke: 1 }), t => L.cottage(t, { tod: 'dawn', sun: 0 }), t => L.oceanImpact(t, 1, {}), t => L.oceanImpact(t, 2.5, {}), t => L.kamchatka(t, { tod: 'day', wave: .8 })],
 [t => P.map(t, lt, { line: { pts: [[190, 35], PL.kam, PL.yak, [95, 60], PL.ural], w: 6 }, pins: [{ p: PL.kam, label: 'КАМЧАТКА', pulse: 1 }] }), t => P.map(t, lt, { route: { pts: [PL.kam, PL.msk, PL.ist, PL.ba], k: .7 }, pins: [{ p: PL.arg, label: 'КОРДОВА' }] }), t => P.map(t, lt, { view: { lon: 165, lat: 50, z: 3 }, pins: [{ p: PL.imp, label: 'УДАР', col: '#ff4030', pulse: 1 }, { p: PL.kam, label: 'ПЕТРОПАВЛОВСК' }], rings: [{ p: PL.imp, r: 4 }] }),
  t => P.screenPlot(t, lt, { red: 1, odds: '4%' }), t => P.twilight(t, 3), t => P.cloud(t, lt, { k: .6 }), t => P.webPage(t, lt, { removed: 1, mark: 1 }), t => P.doc(t, lt, 'ДОГОВОР 1963', ['МОСКВА, 5 АВГУСТА'], { stamp: 1 }), t => P.videoCall(t, lt, { me: 1, speak: 1 })],
 [t => P.list(t, lt, 'ТРИ ПРАВИЛА', ['1. ПОДАЛЬШЕ ОТ ЛИНИИ', '2. ВЫСОКО И ЕДА', '3. ДОЛЖНЫ ПУСТИТЬ'], { hl: 1 }), t => P.money(t, lt, [['СБЕРЕЖЕНИЯ', '1 100 000 ₽'], ['«ПРАДО»', '3 000 000 ₽']], '≈ $50 000'), t => P.uv(t, 3, 17), t => P.impactSection(t, 3.5, {}), t => P.deflect(t, 3), t => P.dart(t, 3),
  t => P.tv(t, lt, 'СРОЧНО', 'ПРЕЗИДЕНТ: АСТЕРОИД УПАДЁТ ЧЕРЕЗ 7 ДНЕЙ ', { fem: 0 }), t => P.ozone(t, 3), t => P.launch(t, 2)],
 [t => P.question(t, 2, 'КОМУ ТЫ СКАЖЕШЬ ПЕРВЫМ?', 'А ОТ КОГО СКРОЕШЬ?'), t => P.email(t, 3, 'Ирина Павловна', ['Остаюсь за своим столом.', 'Ты правильно сделал, что уехал.']), t => P.baro(t, 2), t => P.seismo(t, 3), t => P.clock(t, 3, 2, -13), t => P.timeline(t, 3), t => P.earthSpeed(t, 2), t => P.call(t, 1, 'Миша'), t => P.phone(t, 3, 'Неизвестный', [{ at: .3, from: 'them', text: 'Вода.' }])],
];
export function frame(t) { const c = S.c; c.fillStyle = '#333'; c.fillRect(0, 0, 1920, 1080);
  SETS[Q].forEach((f, i) => { c.save(); c.translate((i % 3) * 640, (i / 3 | 0) * 360); c.scale(1 / 3, 1 / 3); c.beginPath(); c.rect(0, 0, 1920, 1080); c.clip(); try { f(3); } catch (e) { console.log('E' + i + ' ' + e.message); } c.restore(); }); }
