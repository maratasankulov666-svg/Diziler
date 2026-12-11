// Часть 1: крючок (0–3), вспышка (4–10), дедов бункер (11–22), правила (23–35), лето не наступает (36–40).
import { S, clamp, lerp, eIO, eOut, glow, puff, sparks, fire, snow, darkness, hero, T, UI, pill, L, P, PU, PA, PO, mk, gosha, kolya, shadowMan, AGE } from './kit.js';
export function part1(X) {
  const K = mk(X), { A, P0, PE, AT, fx, resAt, seq, dayCard, V, Z, HC, KC, walk } = K;
  const barn = (o = {}) => (t, lt, d) => L.barnIn(t, { wood: 1, fan: 1, light: 'night', lamp: [600, 420, 700], ...o });
  const yardN = (o = {}) => (t, lt, d) => L.yard(t, { tod: 'night', lit: 1, doorLit: 1, car: [760, 960, .9], ...o });
  const phone = (cc, [x, y], R) => { cc.save(); cc.translate(x, y - R * .1); cc.fillStyle = '#222'; cc.beginPath(); cc.roundRect(-R * .22, -R * .42, R * .44, R * .78, R * .06); cc.fill(); cc.fillStyle = '#ff5a40'; cc.fillRect(-R * .17, -R * .34, R * .34, R * .56); cc.restore(); };
  const wrench = (cc, [x, y], R) => { cc.save(); cc.translate(x, y); cc.rotate(-.6); cc.fillStyle = '#9aa0a8'; cc.fillRect(-R * .06, -R * .7, R * .12, R * .7); cc.beginPath(); cc.arc(0, -R * .75, R * .14, 0, 7); cc.fill(); cc.restore(); };
  const flashlight = (cc, [x, y], R) => { cc.save(); cc.translate(x, y); cc.fillStyle = '#333'; cc.fillRect(-R * .08, -R * .45, R * .16, R * .45); cc.fillStyle = '#ffeeaa'; cc.fillRect(-R * .1, -R * .5, R * .2, R * .08); cc.restore(); };

  // ======================================== 0–3 КРЮЧОК
  fx(P0(0), 'amb:night'); fx(P0(0), 'mus', .5);
  seq(0, [
    [null, V((t, lt, d) => { P.infoBg(t, '#120c08'); P.big(lt, .1, '14 ОКТЯБРЯ', 960, 440, 150, { fill: UI.key }); P.big(lt, .5, '19:52', 960, 620, 110); }), { pre: .3 }],
    [.3, V((t, lt, d) => { barn()(t, lt, d); gosha(560, 720, 64, { view: 'side', facing: -1, mood: 'neutral', armR: [2.4, .3], armL: [2.0, .5], propR: wrench }); }, d => PA(d, 700, 560, 480, 1.25))],
    [.72, HC(Z(barn(), 1.6, 400, 380), { view: 'side', facing: -1, mood: 'smug', R: 160, x: 1100, armR: [2.6, .2], propR: wrench })],
  ]);
  fx(AT(0, .35), 'clank', -12); fx(AT(0, .5), 'clank', -14);
  seq(1, [
    [null, HC(Z(barn(), 1.6, 400, 380), { mood: 'scared', R: 170, armR: [2.7, -.4], propR: phone, sweat: 1 }), { hits: [.05] }],
    [.4, V((t, lt, d) => { L.yard(t, { tod: 'night', flash: clamp(lt / .4) * (1 - clamp((lt - 1.2) / 2) * .4), fx: 1700, lit: 1, doorLit: 1 }); }, d => PO(d, 1300, 460, 1.25, 1.1)), { tr: 'flash' }],
    [.75, V((t, lt, d) => { P.infoBg(t, '#101010'); P.big(lt, .05, 'ЗВУКА НЕТ', 960, 520, 160); })],
  ]);
  fx(P0(1), 'siren', -14, 4); fx(AT(1, .4), 'riser', -10);
  seq(2, [
    [null, V((t, lt, d) => L.yard(t, { tod: 'night', flash: .5, mush: clamp(lt / d * 1.5), fx: 1700, orange: .6, lit: 1 }), d => PU(d, 1500, 450, 1.3, 1.45))],
    [.5, V((t, lt, d) => { P.infoBg(t, '#140c0a'); P.big(lt, .05, 'ЧАС', 960, 420, 220, { fill: UI.hot }); P.big(lt, .4, 'ДО РАДИОАКТИВНОЙ ПЫЛИ', 960, 640, 70); })],
  ]);
  seq(3, [
    [null, V((t, lt, d) => L.cutaway(t, { people: [[760, 'neutral', { age: lt / d * .8 }]] }), d => PU(d, 900, 560, 1.15, 1.3))],
    [.28, V((t, lt, d) => { P.infoBg(t, '#0c1a10'); P.big(lt, .05, '5 ЛЕТ', 620, 440, 190, { fill: '#5adc7a' }); P.big(lt, .4, 'УМНЕЕ НЕКУДА', 620, 620, 64); })],
    [.55, V((t, lt, d) => { P.infoBg(t, '#1a0a08'); P.big(lt, .05, '5 ЛЕТ', 1300, 440, 190, { fill: UI.hot }); P.big(lt, .4, 'ГЛАВНАЯ ОШИБКА', 1300, 620, 64); })],
    [.8, V((t, lt, d) => { L.shaft(t, { braces: 4, light: 1 }); }, d => PU(d, 960, 300, 1.1, 1.35))],
  ]);
  fx(AT(3, .28), 'hit', -8); fx(AT(3, .55), 'hit', -6); fx(AT(3, .85), 'heartbeat', -10);

  // ======================================== 4–10 ВСПЫШКА
  seq(4, [
    [null, V((t, lt, d) => { const k = clamp(lt / d); L.barnIn(t, { wood: 1, fan: 1, light: k < .55 ? 'flash' : 'orange' }); gosha(1150, 760, 64, { view: 'front', mood: 'scared', armL: [-2.6, .6] }); if (k > .75) darkness((k - .75) * 3, []); }, d => PU(d, 960, 520, 1.05, 1.12)), { tr: 'flash' }],
    [.35, V((t, lt, d) => { L.barnIn(t, { wood: 1, light: 'flash' }); const c = S.c; c.fillStyle = 'rgba(0,0,0,.65)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(120 + i * 150, 100); c.lineTo(220 + i * 150 + 300, 700); c.lineTo(230 + i * 150 + 300, 700); c.lineTo(126 + i * 150, 100); c.fill(); } }, d => PU(d, 960, 300, 1.3, 1.4))],
  ]);
  seq(5, [
    [null, V((t, lt, d) => P.soundMap(t, lt, d * 2.4), d => PU(d, 960, 540, 1, 1.03))],
    [.65, HC(Z(barn({ light: 'orange' }), 1.5, 900, 400), { mood: 'worried', R: 170, look: [6, -4] })],
  ]);
  fx(P0(5), 'tick', -12); fx(AT(5, .3), 'tick', -12); fx(AT(5, .6), 'tick', -12); fx(AT(5, .85), 'tick', -12);
  seq(6, [
    [null, V((t, lt, d) => L.yard(t, { tod: 'night', lit: lt < .8 ? 1 : 0, doorLit: lt < .8 ? 1 : 0, car: [760, 960, .9] }), d => PA(d, 700, 1000, 520, 1.1))],
    [.3, V((t, lt, d) => { L.yard(t, { tod: 'night', car: [960, 1000, 1.6, ], lit: 0 }); L.car(960, 1000, 1.6, { radio: 1 }); }, d => PU(d, 1000, 700, 1.3, 1.45))],
    [.55, V((t, lt, d) => { P.radio(t, lt, { on: 1 }); P.big(lt, .1, '«ЭТО НЕ УЧЕНИЯ»', 960, 220, 90, { fill: UI.hot }); })],
    [.8, V((t, lt, d) => { P.infoBg(t, '#2a1e10'); const c = S.c; c.save(); c.translate(960, 540); c.rotate(-.02); c.fillStyle = '#e8d8b0'; c.fillRect(-520, -380, 1040, 760); c.restore();
      T('ГРАЖДАНСКАЯ ОБОРОНА', 960, 230, 54, { fill: '#7a2a20', shadow: false, stroke: '#e8d8b0' }); ['УКРОЙСЯ.', 'НЕ ВЫХОДИ.', 'СЛУШАЙ РАДИО.'].forEach((s, i) => P.big(lt, .2 + i * .5, s, 960, 400 + i * 150, 100, { fill: '#1a1b20', shadow: false, stroke: '#e8d8b0' })); })],
  ]);
  fx(AT(6, .1), 'powerdown', -8); fx(AT(6, .3), 'radio', -8); fx(AT(6, .32), 'static', -16, 3);
  seq(7, [
    [null, V((t, lt, d) => { L.yard(t, { tod: 'night', car: [lerp(-300, 2300, lt / 1.8), 1000, .9] }); }, d => PA(d, 900, 1100, 560, 1.15))],
    [.3, V((t, lt, d) => L.yard(t, { tod: 'night', flash: Math.max(0, 1 - lt * .8), fx: 400, lit: 0 }), d => PU(d, 600, 450, 1.2, 1.3)), { tr: 'flash' }],
    [.5, V((t, lt, d) => { const k = clamp(lt / (d * .8)); L.barnIn(t, { wood: 1 - k, light: 'dark', lamp: [960, 760, 700] }); gosha(760, 860, 66, { view: 'side', facing: 1, mood: 'scared', armR: [1.2 + Math.sin(lt * 9) * .6, -.4], armL: [.9 - Math.sin(lt * 9) * .5, -.3], lean: .3 });
      for (let i = 0; i < 3; i++) { const ph = (lt * 2.2 + i / 3) % 1; const c = S.c; c.save(); c.translate(lerp(820, 1500 + i * 120, ph), 800 - Math.sin(ph * 3.14) * 300); c.rotate(ph * 8); c.fillStyle = '#8a5a34'; c.beginPath(); c.ellipse(0, 0, 50, 22, 0, 0, 7); c.fill(); c.restore(); } }, d => PU(d, 960, 640, 1.1, 1.2))],
    [.85, V((t, lt, d) => { L.barnIn(t, { wood: 0, hatch: clamp(lt / .8), light: 'dark', lamp: [960, 760, 700] }); gosha(700, 870, 66, { view: 'side', facing: 1, mood: 'determined', armR: [2.4, .2], armL: [2.2, .3], lean: .2 }); }, d => PU(d, 960, 700, 1.25, 1.35))],
  ]);
  fx(P0(7), 'horn', -12); fx(AT(7, .3), 'rumble', -14, 2); fx(AT(7, .55), 'thud', -8); fx(AT(7, .65), 'thud', -8); fx(AT(7, .75), 'thud', -8); fx(AT(7, .88), 'creak', -6);
  seq(8, [
    [null, V((t, lt, d) => { P.infoBg(t, '#120c08'); const s = Math.floor(lerp(180, 300, clamp(lt / d))); T(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 960, 480, 240, { fill: UI.key }); })],
    [.45, V((t, lt, d) => L.yard(t, { tod: 'night', orange: .4, fx: 1700, lit: 0 }), d => PU(d, 960, 540, 1.05, 1.1), { shakes: [0, .5, 1, 1.5, 2] })],
  ]);
  fx(AT(8, .45), 'rumble', 0, 6); fx(AT(8, .45), 'hit', -4);
  seq(9, [
    [null, V((t, lt, d) => { L.barnIn(t, { wood: 0, hatch: 1, light: 'dark', lamp: [960, 760, 800], dust: 1 }); }, d => PU(d, 960, 500, 1.05, 1.1), { shakes: [0, .4, .8] })],
    [.3, HC(Z(barn({ wood: 0, hatch: 1, light: 'dark' }), 1.4, 960, 800), { mood: 'scared', R: 170, armR: [2.2, .2], sweat: 1, dark: .3 }), { shakes: [0] }],
    [.5, V((t, lt, d) => L.shaft(t, { light: .3 }), d => PU(d, 960, 220, 1.4, 1.6))],
    [.8, V((t, lt, d) => L.cutaway(t, { hl: 'door', people: [[620, 'worried']] }), d => PU(d, 600, 760, 1.9, 2.1))],
  ]);
  fx(AT(9, .5), 'clunk', -6); fx(AT(9, .62), 'chain', -10); fx(AT(9, .85), 'door', -8);
  seq(10, [
    [null, V((t, lt, d) => { L.room(t, { lamp: 0, flash: [960, 620] }); gosha(960, 900, 70, { mood: 'worried', propR: flashlight, armR: [2.6, -.5] }); }, d => PU(d, 960, 560, 1.1, 1.18))],
    [.5, V((t, lt, d) => P.radio(t, lt, { on: lt < .6 }), d => PU(d, 960, 560, 1.1, 1.2))],
  ]);
  fx(P0(10), 'static', -18, 4);

  // ======================================== 11–22 ДЕДОВ БУНКЕР
  dayCard(11, 'ОКТЯБРЬ', '1962', 'КАРИБСКИЙ КРИЗИС');
  seq(11, [
    [null, V((t, lt, d) => { P.infoBg(t, '#1a1408'); const c = S.c; c.save(); c.filter = 'sepia(.8)'; L.yard(t, { tod: 'day', lit: 0, wires: 0 }); c.restore(); c.fillStyle = 'rgba(160,120,60,.35)'; c.fillRect(0, 0, 1920, 1080); }, d => PU(d, 960, 540, 1.05, 1.12))],
    [.45, V((t, lt, d) => { P.infoBg(t, '#1a1408'); gosha(960, 880, 80, { mood: 'stern', age: .2, colors: { hair: '#3a3a3a' }, outfit: 'jacket' }); P.big(lt, .2, 'ДЕД', 960, 150, 90, { fill: UI.key }); }, d => PU(d, 960, 520, 1, 1.08))],
    [.75, V((t, lt, d) => { L.cutaway(t, { tod: 'day', people: [[760, 'stern', { colors: { hair: '#3a3a3a' } }]] }); for (let i = 0; i < 3; i++) hero(1500 + i * 120, 300, 26, { mood: 'laugh', view: 'front', tint: ['#000', .2] }); }, d => PU(d, 1200, 420, 1.3, 1.4))],
  ]);
  fx(AT(11, .8), 'shovel', -10);
  seq(12, [
    [null, V((t, lt, d) => P.journal(t, lt, ['14.X.1962', '«Три дня. Вышел.', ' Мир на месте.»'], { gap: .8 }), d => PU(d, 960, 520, 1, 1.06))],
    [.6, V((t, lt, d) => { L.room(t, { lamp: .7 }); L.photo(t, 960, 500, 3.2); }, d => PU(d, 960, 500, 1.1, 1.2))],
  ]);
  fx(P0(12), 'pen', -12);
  seq(13, [
    [null, V((t, lt, d) => { P.infoBg(t, '#14100c'); ['НАПРЯЖЁННОСТЬ РАСТЁТ', 'ЙОД РАСКУПЛЕН', 'АПТЕКИ ПУСТЫЕ'].forEach((s, i) => P.big(lt, .2 + i * .6, s, 960, 330 + i * 170, 80, { fill: i ? UI.hot : '#fff' })); })],
    [.55, V((t, lt, d) => { L.cutaway(t, { night: true, people: [[1000, 'determined', { armR: [2.4, .2] }]] }); }, d => PU(d, 900, 700, 1.6, 1.7))],
    [.8, V((t, lt, d) => { barn()(t, lt, d); gosha(560, 720, 64, { view: 'side', facing: -1, mood: 'happy', armR: [2.6, .2], propR: wrench }); }, d => PU(d, 400, 400, 1.3, 1.4))],
  ]);
  fx(AT(13, .55), 'clank', -12);
  seq(14, [
    [null, V((t, lt, d) => L.cutaway(t, {}), d => PA(d, 800, 1400, 700, 1.5))],
    [.4, V((t, lt, d) => { L.room(t, { lamp: 1 }); gosha(1000, 900, 70, { mood: 'neutral' }); }, d => PA(d, 600, 1300, 540, 1.1))],
    [.7, V((t, lt, d) => L.storage(t, {}), d => PU(d, 960, 520, 1.05, 1.12))],
  ]);
  seq(15, [
    [null, V((t, lt, d) => L.cutaway(t, { hl: 'dirt' }), d => PU(d, 1100, 460, 1.4, 1.55))],
    [.15, V((t, lt, d) => P.halving(t, lt, d * .6))],
    [.7, V((t, lt, d) => L.cutaway(t, { hl: 'door' }), d => PU(d, 520, 760, 2, 2.2))],
  ]);
  seq(16, [
    [null, V((t, lt, d) => L.yard(t, { tod: 'night', lit: 0 }), d => PU(d, 1500, 880, 2.2, 2.4))],
    [.35, V((t, lt, d) => L.cutaway(t, { hl: 'air' }), d => PA(d, 1700, 1250, 460, 1.5))],
    [.7, V((t, lt, d) => { L.room(t, { lamp: 1 }); }, d => PU(d, 1323, 210, 2.2, 2.4))],
  ]);
  fx(P0(16), 'wind', -16);
  seq(17, [
    [null, V((t, lt, d) => L.cutaway(t, { hl: 'air' }), d => PU(d, 1100, 620, 1.3, 1.4))],
    [.4, V((t, lt, d) => L.cutaway(t, { hl: 'exhaust' }), d => PU(d, 1250, 400, 1.5, 1.6))],
    [.7, HC((t) => L.room(t, { lamp: .6 }), { mood: 'worried', R: 170, sweat: 1, dark: .25 })],
  ]);
  seq(18, [
    [null, V((t, lt, d) => { P.infoBg(t, '#0a1420'); P.big(lt, .1, '14 ТОНН', 960, 420, 200, { fill: '#7fd8ff' }); P.big(lt, .5, 'ВОДЫ НА 10 ЛЕТ', 960, 620, 80); })],
    [.35, V((t, lt, d) => L.cutaway(t, { hl: 'water' }), d => PU(d, 700, 840, 1.5, 1.6))],
    [.75, V((t, lt, d) => { L.room(t, { lamp: 1 }); gosha(1250, 900, 70, { view: 'side', facing: -1, mood: 'smug', armR: [1.6, -.4 + Math.sin(lt * 6) * .5] }); }, d => PU(d, 1200, 620, 1.3, 1.4))],
  ]);
  fx(AT(18, .8), 'pour', -10);
  seq(19, [
    [null, V((t, lt, d) => L.cutaway(t, { hl: 'power' }), d => PU(d, 800, 500, 1.3, 1.4))],
    [.4, V((t, lt, d) => P.power(t, lt, d * .6))],
  ]);
  seq(20, [
    [null, V((t, lt, d) => L.storage(t, { cans: 1 }), d => PA(d, 500, 700, 500, 1.4))],
    [.5, V((t, lt, d) => L.storage(t, { cans: 1 }), d => PA(d, 1100, 1400, 520, 1.25))],
  ]);
  resAt(AT(20, .6), { year: 1, day: 1, people: 1, grain: 200 });
  seq(21, [[null, V((t, lt, d) => P.food(t, lt, d))]]);
  seq(22, [
    [null, V((t, lt, d) => { P.infoBg(t, '#14100c'); ['ГРИБНИЦА', 'МУЧНЫЕ ЧЕРВИ', 'ДОЗИМЕТР', 'ЙОД', '3 КУРСА АНТИБИОТИКОВ', 'ЗАПАСНЫЕ ФИЛЬТРЫ'].forEach((s, i) => P.big(lt, .1 + i * d / 7, s, i % 2 ? 1300 : 640, 240 + i * 120, 66, { fill: i === 4 ? UI.key : '#fff' })); })],
  ]);
  fx(AT(22, .6), 'pop', -10);

  // ======================================== 23–35 ТРИ ПРАВИЛА
  seq(23, [
    [null, HC((t) => L.room(t, { lamp: .9 }), { mood: 'stern', R: 170, armR: [2.8, -.6], dark: .2 })],
    [.3, V((t, lt, d) => P.rules(t, lt * 1.2, 3), d => PU(d, 960, 540, 1, 1.05))],
  ]);
  fx(AT(23, .35), 'pen', -10); fx(AT(23, .6), 'pen', -10); fx(AT(23, .85), 'pen', -10);
  seq(24, [
    [null, V((t, lt, d) => { L.room(t, { lamp: .6, cold: 1 }); hero(400, 690, 40, { view: 'side', facing: 1, lean: -1.57, mood: 'tired', outfit: 'jacket', blink: 1 }); }, d => PU(d, 400, 600, 1.4, 1.5))],
    [.4, V((t, lt, d) => { P.infoBg(t, '#0a1420'); P.big(lt, .1, '+10 °C', 960, 440, 220, { fill: '#7fd8ff' }); P.big(lt, .5, 'КРУГЛЫЙ ГОД', 960, 640, 80); })],
    [.8, HC((t) => L.room(t, { lamp: .6, cold: 1 }), { mood: 'smug', outfit: 'jacket', R: 170, dark: .3 })],
  ]);
  seq(25, [
    [null, V((t, lt, d) => { L.room(t, { lamp: .8, burner: 1 }); gosha(1460, 900, 66, { view: 'side', facing: 1, mood: 'neutral', outfit: 'jacket', armR: [1.5, -.3] }); }, d => PU(d, 1550, 560, 1.4, 1.5))],
    [.5, V((t, lt, d) => L.cutaway(t, { hl: 'gas' }), d => PU(d, 600, 500, 1.3, 1.4))],
  ]);
  fx(P0(25), 'lighter', -10);
  seq(26, [
    [null, V((t, lt, d) => L.cutaway(t, { hl: 'toilet' }), d => PU(d, 1300, 820, 1.5, 1.6))],
    [.7, HC((t) => L.room(t, { lamp: .8 }), { mood: 'laugh', R: 170, outfit: 'jacket', dark: .2 })],
  ]);
  fx(AT(26, .6), 'pour', -8);
  seq(27, [[null, V((t, lt, d) => P.rule710(t, lt, d * 2.2))]]);
  seq(28, [
    [null, V((t, lt, d) => P.rule710(t, lt + d * 1.0, d * 2.2))],
    [.5, HC((t) => L.room(t, { lamp: .8 }), { mood: 'stern', R: 170, outfit: 'jacket', armR: [2.9, -1.9], dark: .2 })],
  ]);
  dayCard(29, 'ГОД 1', 'ДЕНЬ 15', '');
  resAt(P0(29), { day: 15 });
  seq(29, [
    [null, V((t, lt, d) => { L.room(t, { lamp: .8 }); gosha(800, 900, 70, { mood: 'neutral', outfit: 'jacket', armR: [2.2, -.6], propR: (cc, [x, y], R) => { cc.fillStyle = '#e8c83a'; cc.fillRect(x - R * .2, y - R * .5, R * .4, R * .5); } }); }, d => PA(d, 800, 1100, 560, 1.25))],
    [.45, V((t, lt, d) => { L.room(t, { lamp: .8 }); glow(1323, 215, 260, '#7aff6a', .45 + .3 * Math.sin(lt * 20)); }, d => PU(d, 1323, 215, 2.2, 2.4))],
  ]);
  for (let i = 0; i < 10; i++) fx(AT(29, .05 + i * .04), 'tick', -16); for (let i = 0; i < 24; i++) fx(AT(29, .45 + i * .02), 'tick', -12);
  seq(30, [[null, V((t, lt, d) => { L.room(t, { lamp: .8 }); gosha(1250, 900, 70, { view: 'side', facing: 1, mood: 'stern', outfit: 'jacket', armR: [2.8, .2], armL: [2.6, .3] }); const c = S.c; c.fillStyle = '#e8e8e0'; c.fillRect(1300, 650, 30, 260); }, d => PU(d, 1250, 560, 1.3, 1.4))],
    [.6, V((t, lt, d) => { L.storage(t, { cans: .9 }); const c = S.c; c.fillStyle = '#3a4a3a'; c.beginPath(); c.roundRect(1700, 600, 150, 200, 10); c.fill(); T('☢', 1775, 700, 90, { fill: UI.key }); }, d => PU(d, 1600, 640, 1.4, 1.5))]]);
  seq(31, [
    [null, V((t, lt, d) => P.radio(t, lt, { on: 1 }), d => PU(d, 960, 540, 1, 1.08))],
    [.6, V((t, lt, d) => P.radio(t, lt, { on: 0 }), d => PU(d, 960, 540, 1.08, 1.14))],
  ]);
  fx(P0(31), 'static', -18, 3); fx(AT(31, .6), 'click', -8);
  seq(32, [
    [null, HC((t) => L.room(t, { lamp: .5 }), { mood: 'tired', R: 170, outfit: 'jacket', age: .05, dark: .35 })],
    [.25, V((t, lt, d) => P.siffre(t, lt, d))],
  ]);
  seq(33, [[null, V((t, lt, d) => P.journal(t, lt, ['ДНИ:'], { tally: 40, tallyRate: 25, tallyY: -230 }), d => PU(d, 960, 540, 1, 1.05))]]);
  fx(P0(33), 'pen', -10);
  seq(34, [
    [null, V((t, lt, d) => { L.yard(t, { tod: 'grey', lit: 0 }); }, d => PU(d, 1330, 380, 2, 2.2))],
    [.55, HC((t) => L.room(t, { lamp: .5 }), { mood: 'worried', look: [0, -8], R: 170, outfit: 'jacket', dark: .35 })],
  ]);
  seq(35, [
    [null, V((t, lt, d) => { L.yard(t, { tod: 'night', lit: 0 }); walk('s', lt, d, -100, 2100, 1000, 40, { k: 1.4 }); }, d => PU(d, 960, 700, 1.2, 1.25))],
    [.28, V((t, lt, d) => { L.cutaway(t, { people: [[700, 'sad', { outfit: 'jacket' }]] }); shadowMan(470, 304, 22, { view: 'front' }); }, d => PU(d, 560, 480, 1.7, 1.85))],
    [.55, V((t, lt, d) => { L.yard(t, { tod: 'night', lit: 0 }); const c = S.c; for (let i = 0; i < 3; i++) if ((lt * 2 + i * .37) % 1.3 < .1) glow(300 + i * 600, 700, 120, '#ffd080', .9); }, d => PU(d, 960, 540, 1.1, 1.15))],
    [.85, HC((t) => L.room(t, { lamp: .4 }), { mood: 'stern', R: 170, outfit: 'jacket', dark: .45 })],
  ]);
  fx(P0(35), 'steps', -14); fx(AT(35, .28), 'groan', -16); for (let i = 0; i < 4; i++) fx(AT(35, .56 + i * .07), 'hit', -14 - i * 2);

  // ======================================== 36–40 ЛЕТО НЕ НАСТУПАЕТ
  dayCard(36, 'ГОД 1', 'ИЮЛЬ', '');
  resAt(P0(36), { day: 270 });
  seq(36, [
    [null, V((t, lt, d) => L.pipeCeil(t, { mesh: 0, frost: 1 }), d => PU(d, 960, 420, 1.2, 1.35))],
    [.6, V((t, lt, d) => L.yard(t, { tod: 'grey', snow: 1, lit: 0 }), d => PU(d, 960, 500, 1.05, 1.1))],
  ]);
  fx(P0(36), 'wind', -12); fx(P0(36), 'amb:wind');
  seq(37, [
    [null, V((t, lt, d) => { P.infoBg(t, '#1a1210'); const c = S.c; for (let i = 0; i < 12; i++) { const ph = (lt * .2 + i / 12) % 1; c.globalAlpha = .5; c.fillStyle = '#3a3230'; c.beginPath(); c.ellipse(200 + i * 140, 900 - ph * 800, 140, 70, 0, 0, 7); c.fill(); } c.globalAlpha = 1; glow(1600, 200, 200, '#ffe0a0', .3 * (1 - lt / d)); P.big(lt, .3, 'ЯДЕРНАЯ ЗИМА', 960, 540, 120, { fill: UI.key }); })],
    [.6, V((t, lt, d) => { L.yard(t, { tod: 'grey', lit: 0 }); }, d => PU(d, 960, 600, 1.05, 1.1))],
  ]);
  seq(38, [
    [null, V((t, lt, d) => { L.yard(t, { tod: 'grey', snow: 1, lit: 0 }); }, d => PU(d, 1330, 380, 2.2, 2.4))],
    [.6, V((t, lt, d) => { L.room(t, { lamp: .8, pedal: 1 }); gosha(1320, 640, 64, { view: 'side', facing: 1, mood: 'tired', outfit: 'jacket', legL: [1.4 + Math.sin(t * 6) * .4, -1.4], legR: [1.4 - Math.sin(t * 6) * .4, -1.4], armR: [1.5, -.2], armL: [1.4, -.2] }); }, d => PU(d, 1320, 600, 1.4, 1.5))],
  ]);
  seq(39, [
    [null, V((t, lt, d) => { P.infoBg(t, '#04060e'); const c = S.c; glow(960, 2200, 1500, '#3a7aff', .5); c.fillStyle = '#9aa0a8'; c.fillRect(760, 480, 400, 60); c.fillRect(940, 380, 40, 260); c.fillStyle = '#2a4a8a'; c.fillRect(560, 470, 200, 80); c.fillRect(1160, 470, 200, 80); P.big(lt, .3, '2 ЧАСА СПОРТА В ДЕНЬ', 960, 820, 70); })],
    [.45, V((t, lt, d) => { P.infoBg(t, '#14120a'); P.big(lt, .05, '1 ЧАС ПЕДАЛЕЙ', 960, 420, 110); P.big(lt, .5, '= 3 ЧАСА ДЫХАНИЯ', 960, 600, 110, { fill: '#7fd8ff' }); })],
  ]);
  dayCard(40, 'ГОД 1', 'ЗИМА', '');
  seq(40, [
    [null, V((t, lt, d) => L.yard(t, { tod: 'winter', snow: 1, lit: 0, steam: 1 }), d => PU(d, 1640, 760, 1.6, 1.9))],
    [.4, V((t, lt, d) => { P.infoBg(t, '#0a1018'); P.big(lt, .05, '+10 °C', 620, 460, 170, { fill: '#ffb070' }); P.big(lt, .3, 'В ПНЕ', 620, 620, 70); P.big(lt, .5, '−23 °C', 1300, 460, 170, { fill: '#7fd8ff' }); P.big(lt, .7, 'СНАРУЖИ', 1300, 620, 70); })],
    [.75, V((t, lt, d) => L.yard(t, { tod: 'winter', snow: 1, lit: 0, steam: 1 }), d => PU(d, 1640, 600, 2.4, 2.6))],
  ]);
  fx(P0(40), 'amb:wind');
}
