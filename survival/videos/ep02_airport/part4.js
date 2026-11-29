// Часть 4: попытка уехать (68–70), антенна (71–75), переворот (76–80), полоса (81–84), финал (85–88).
import { W, H, R0, walkPose, person, hall, heroAt, dogAt, personAt, flat, pan, push, headlampDark, coughLean, card,
  outlined, pill, UI, glow, darkness, puff, contactShadow, hero, armTo, setCam, cam, proj, AP, spring, wobble, eIO, eOut, clamp, lerp, rnd, ell, rr, mixC, S, TAU } from './kit.js';
import * as I from './info.js';
import * as PR from './props.js';
import { countUp } from '../../engine2/ui.js';
import { walkie, chair } from './part3.js';
import { noise1 } from '../../engine2/core.js';

const bg = col => { S.c.fillStyle = col; S.c.fillRect(-300, -300, 2600, 1700); };
const henrikSit = (x, y, R, o = {}) => person(x, y, R, 'henrik', { legL: [-1.45, 1.5], legR: [-1.35, 1.45], ...o });
// электротягач для багажа с тележкой; dog — Рук на сиденье
function tractor(t, x, y, s, o = {}) {
  const c = S.c, mv = o.moving ? Math.sin(t * 30) * 1.2 : 0; c.save(); c.translate(x, y + mv); c.scale(s, s); contactShadow(0, 4, 700, 0, .5);
  if (o.cart !== false) { c.fillStyle = '#5a5e66'; c.fillRect(-640, -110, 380, 20); for (let i = 0; i < 3; i++) AP.suitcase(-600 + i * 120, -110, 100, 120, { col: AP.BAGCOL[i + 4], noShadow: true }); c.fillStyle = '#16181c'; ell(-600, -40, 36, 36); c.fill(); ell(-300, -40, 36, 36); c.fill(); c.strokeStyle = '#2a2d33'; c.lineWidth = 8; c.beginPath(); c.moveTo(-260, -60); c.lineTo(-200, -60); c.stroke(); }
  shade2(() => { c.beginPath(); c.roundRect(-200, -200, 400, 150, 20); }, '#e8a91f');
  c.fillStyle = '#2a2d33'; rr(-80, -330, 16, 140, 4); c.fill(); rr(120, -330, 16, 140, 4); c.fill(); rr(-100, -340, 260, 20, 6); c.fill();
  c.fillStyle = '#1a1c20'; rr(-60, -260, 120, 60, 10); c.fill();
  c.fillStyle = '#16181c'; ell(-120, -40, 52, 52); c.fill(); ell(130, -40, 52, 52); c.fill(); c.fillStyle = '#8a8f96'; ell(-120, -40, 20, 20); c.fill(); ell(130, -40, 20, 20); c.fill();
  c.fillStyle = '#111'; c.font = '34px Anton'; c.textAlign = 'center'; c.fillText('ELECTRIC', 0, -110);
  if (o.bat != null) { c.fillStyle = '#111'; rr(140, -300, 100, 50, 8); c.fill(); c.fillStyle = o.bat < .2 ? (Math.sin(t * 10) > 0 ? '#e24a3a' : '#5a1a1a') : '#5adc7a'; rr(146, -294, 88 * o.bat, 38, 6); c.fill(); }
  c.restore();
}
import { shade } from '../../engine2/fx.js';
const shade2 = (fn, col) => { const c = S.c; shade(fn, col, { bbox: [-200, -200, 400, 150], spec: .3, line: 4 }); };
// мачта башни крупно (вертикальный кадр мира): основание y0, высота h
function mastBig(t, x, y0, h, o = {}) {
  const c = S.c; c.strokeStyle = '#3a3d44'; c.lineWidth = 14; c.beginPath(); c.moveTo(x - 80, y0); c.lineTo(x - 20, y0 - h); c.moveTo(x + 80, y0); c.lineTo(x + 20, y0 - h); c.stroke();
  c.lineWidth = 6; for (let k = 0; k < 16; k++) { const yy = y0 - k * h / 16, w1 = lerp(80, 20, k / 16), w2 = lerp(80, 20, (k + 1) / 16); c.beginPath(); c.moveTo(x - w1, yy); c.lineTo(x + w2, yy - h / 16); c.moveTo(x + w1, yy); c.lineTo(x - w2, yy - h / 16); c.stroke(); }
  const ant = o.ant ?? 0; c.save(); c.translate(x, y0 - h); c.rotate((1 - ant) * 1.5); c.strokeStyle = '#4a4e56'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -220); c.moveTo(-90, -100); c.lineTo(90, -100); c.moveTo(-60, -170); c.lineTo(60, -170); c.stroke(); c.restore();
}
export function part4(X) {
  const { A, P0, PE, AT, fx, shot, hudAt, resAt, noSubAt } = X;
  // ================= 68–70. Попытка уехать =================
  fx(P0(68) - 1.6, 'hit', -6); shot(P0(68) - 1.7, (lt, d, t) => card(t, lt, d, null, 'MONTH 10'), { tr: 'dip' }); hudAt(P0(68), 'MONTH 10'); fx(P0(68), 'amb:ashwind');
  shot(P0(68) - .1, (lt, d, t) => {   // мёртвые бензиновые машины vs электротягач
    flat(lt, push(d, 960, 600, 1, 1.06), {}, () => { AP.apron(t, { sky: 'ash', facade: false }); AP.deadCar(500, 1000, 1.2, '#7a2f2a', 3); tractor(t, 1400, 1010, .9, { cart: false });
      if (t > A('dead', 68)) { S.c.strokeStyle = '#d0201a'; S.c.lineWidth = 16; S.c.beginPath(); S.c.moveTo(320, 760); S.c.lineTo(680, 1020); S.c.stroke(); } });
    if (t > A('electric', 68)) pill(t, A('electric', 68), 1e9, 1400, 260, 'ELECTRIC!', { bg: UI.good, size: 60 });
  }, { tr: 'dip' });
  fx(A('charge', 68), 'zap', -8); fx(A('drive', 68), 'motor', -4);
  shot(A('you', 68, 0) - .1, (lt, d, t) => {   // заряжаем от генератора, Рук прыгает на сиденье, поехали
    const go = t > A('drive', 68); flat(lt, pan(d, 900, go ? 1200 : 1000), {}, () => { AP.apron(t, { sky: 'ash', facade: false }); AP.generator(t, 400, 1000, .7, { run: 1 }); const x = 1100 + (go ? (t - A('drive', 68)) * 300 : 0);
      if (!go) { S.c.strokeStyle = '#111'; S.c.lineWidth = 8; S.c.beginPath(); S.c.moveTo(520, 900); S.c.quadraticCurveTo(800, 1060, x - 60, 880); S.c.stroke(); }
      tractor(t, x, 1010, .8, { moving: go }); if (t > A('rook', 68)) AP.dog(t, x - 20, 880, .55, { pose: 'sit', facing: 1, wag: 1 }); hero(x + 70, 880, 28, { view: 'side', facing: 1, mood: 'determined', legL: [-1.4, 1.4], legR: [-1.3, 1.3] }); });
  }, { tr: 'whip', dir: 1 });
  // 69: лагерь
  shot(P0(69) - .1, (lt, d, t) => { flat(lt, pan(d, 600, 1300, 560, 1.15, 1.0), {}, () => { I.cellTower && AP.camp(t, { crosses: 1, sign: [1150, 380] }); AP.ashFall(t, { n: 150 }); }); pill(t, A('fifteen', 69), 1e9, 400, 200, '15 KM', { bg: '#3a3d44', size: 56 }); }, { tr: 'dip' });
  fx(A('sign', 69), 'hit', -4);
  shot(A('and', 69) - .1, (lt, d, t) => { flat(lt, [[0, 1150, 520, 1.3], [d, 1150, 500, 1.6]], {}, () => AP.camp(t, { crosses: 1, sign: [1150, 380] })); }, { tr: 'whip', dir: 1 });
  // 70
  shot(P0(70) - .1, (lt, d, t) => {   // герой долго стоит перед лагерем, ветер
    flat(lt, push(d, 960, 600, 1.0, 1.1), { hand: 1 }, () => { AP.camp(t, { crosses: 1, sign: [1500, 400] }); hero(700, 1060, 60, { view: 'back' }); AP.dog(t, 520, 1060, .9, { pose: 'sit', facing: 1 }); AP.ashFall(t, { n: 220, wind: 100 }); });
    if (t > A('lying', 70, 0)) outlined("HE WASN'T LYING ABOUT THIS", W / 2, 180, 76, { fill: UI.key, scale: spring(t, A('lying', 70, 0), 3, .4) });
  }, { tr: 'dip' });
  for (let i = 0; i < 6; i++) fx(A('beeping', 70) + i * .35, 'beep', -2);
  shot(A('then', 70) - .1, (lt, d, t) => { flat(lt, pan(d, 1200, 800), {}, () => { AP.highway(t, { cars: 5 }); tractor(t, 1500 - lt * 260, 1060, .8, { moving: true, bat: .1 }); }); }, { tr: 'whip', dir: -1 });
  // ================= 71–75. Месяц 11, антенна =================
  fx(P0(71) - 1.6, 'hit', -6); shot(P0(71) - 1.7, (lt, d, t) => card(t, lt, d, null, 'MONTH 11'), { tr: 'dip' }); hudAt(P0(71), 'MONTH 11');
  shot(P0(71) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540, 1, 1.05), {}, () => { I.laki(t, lt, clamp(1 - lt / 1.5)); }); if (t > A('stopped', 71)) outlined('ERUPTION OVER · MONTH 8', W / 2, 180, 80, { fill: UI.good, scale: spring(t, A('stopped', 71), 3, .4) }); }, { tr: 'dip' });
  fx(A('sun', 71, 1), 'sparkle', 0); fx(A('sun', 71, 1), 'mus', .7); fx(A('sun', 71, 1), 'amb:calm');
  shot(A('now', 71) - .1, (lt, d, t) => {   // пелена светлеет, выходит солнце
    const k = clamp((t - A('morning', 71)) / 2.5); flat(lt, [[0, 960, 600, 1.1], [d, 960, 400, 1.0]], {}, () => { AP.apron(t, { sky: k > .5 ? 'sun' : 'ash', sunX: 1200, sunY: 260, facade: false, towerX: 400, planes: [[1300, .5, -1]] }); S.c.fillStyle = `rgba(120,112,100,${.5 * (1 - k)})`; S.c.fillRect(-300, -300, 2600, 1700); if (k > .5) for (let i = 0; i < 12; i++) { S.c.save(); S.c.globalCompositeOperation = 'lighter'; S.c.globalAlpha = .08 * (k - .5) * 2; S.c.fillStyle = '#fff4c8'; S.c.translate(1200, 260); S.c.rotate(i / 12 * TAU + t * .05); S.c.fillRect(0, -20, 1600, 40); S.c.restore(); } hero(900, 1050, 44, { view: 'back', tint: ['#ffd890', .12 * k] }); });
    if (t > A('sun', 71, 1)) outlined('THE SUN.', W / 2, 860, 110, { fill: UI.key, scale: spring(t, A('sun', 71, 1), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  resAt(A('sun', 71, 1), { AIR: .8, HEAT: .6 });
  shot(P0(72) - .1, (lt, d, t) => { flat(lt, push(d, 960, 520, 1.0, 1.1), {}, () => { AP.towerCab(t, { sky: 'sun', light: .5, radio: 0 }); chair(960, 1000, 60); henrikSit(960, 1000, 60, { mood: 'tired', lean: .15, look: [0, 6] }); }); if (t > A('chair', 72)) pill(t, A('chair', 72), 1e9, W / 2, 200, "CAN'T STAND ANYMORE", { bg: '#6a6f78', size: 50 }); }, { tr: 'dip' });
  fx(A('storm', 72), 'wind', 0); fx(A('tore', 72), 'crash', -2);
  shot(A('a', 72, 0) - .1, (lt, d, t) => {   // ледяной шторм срывает антенну (флешбэк ночи)
    flat(lt, [[0, 960, 300, 1.2], [d, 960, 320, 1.3]], { shakes: [A('tore', 72) - A('a', 72, 0) + .1] }, () => { AP.apron(t, { sky: 'storm', towerX: 960, towerS: 1.0, antenna: t > A('tore', 72) ? clamp(1 - (t - A('tore', 72)) * 2) : 1, facade: false }); AP.ashFall(t, { n: 300, a: .9, wind: 400, speed: 120, col: '230,240,250' }); });
    if (t > A('dead', 72)) outlined('REALLY DEAD.', W / 2, 860, 100, { fill: UI.hot, scale: spring(t, A('dead', 72), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 73: подъём на мачту
  fx(P0(73), 'wind', -2); fx(P0(73), 'amb:wind');
  const climbK = t => clamp((t - P0(73)) / (A('done', 73) - P0(73)));
  shot(P0(73) - .1, (lt, d, t) => {   // вертикальный подъём, камера едет вверх вместе с героем
    const k = climbK(t), hy = lerp(1500, 300, k);
    flat(lt, [[0, 960, hy - 100, 1.05], [d, 960, hy - 100, 1.05]], { hand: 6 }, () => { AP.skyDraw(t, 'sun', { horizon: 2500 }); S.c.fillStyle = '#8a857c'; S.c.fillRect(-300, 1650, 2600, 800); mastBig(t, 960, 1650, 1500, { ant: t > A('done', 73) ? 1 : 0 });
      const ph = t * 1.4; hero(960, hy, 40, { view: 'back', armL: [-2.6 + Math.sin(ph * TAU) * .4, -.4], armR: [2.6 + Math.sin(ph * TAU + Math.PI) * .4, .4], legL: [-.5 + Math.sin(ph * TAU) * .3, .9], legR: [.5 - Math.sin(ph * TAU) * .3, -.9] });
      AP.ashFall(t, { n: 80, a: .4, wind: 300, col: '240,245,250' }); });
    pill(t, A('forty', 73), 1e9, 380, 200, '40 M', { bg: UI.hot, size: 60 });
  }, { tr: 'dip' });
  ['bravo', 'charlie', 'delta'].forEach(wd => fx(A(wd, 73), 'radio', -6));
  shot(A('bravo', 73) - .2, (lt, d, t) => {   // крупно: руки на болтах, сверху плитки алфавита
    const k = climbK(t); flat(lt, [[0, 960, 540, 1.3], [d, 960, 500, 1.35]], { hand: 8 }, () => { AP.skyDraw(t, 'sun', { horizon: 2500 }); mastBig(t, 960, 1800, 1500, { ant: t > A('done', 73) ? 1 : clamp((t - A('cable', 73)) / 1.5) * .6 }); hero(960, 860, 70, { view: 'back', armL: [-2.7, -.2], armR: [2.5, .5], lean: Math.sin(t * 2) * .03 }); });
    [['B', 'BRAVO · BOLT', 'bravo'], ['C', 'CHARLIE · CABLE', 'charlie'], ['D', 'DELTA · DONE', 'delta']].forEach(([L, txt, wd], i) => { if (t < A(wd, 73)) return; pill(t, A(wd, 73), 1e9, 380 + i * 580, 170, txt, { bg: ['#e8a91f', '#2f9e4f', '#c8312b'][i], size: 46 }); });
    if (t > A("don't", 73) && t < A('delta', 73)) outlined("DON'T LOOK DOWN", W / 2, 940, 70, { fill: '#fff', scale: spring(t, A("don't", 73), 3, .4) });
  }, { tr: 'cut' });
  // 74: Далтон в башне
  fx(A('alone', 74), 'hit', -4);
  shot(P0(74) - .1, (lt, d, t) => {   // кабина: Далтон и люди ждут; на пульте микрофон
    flat(lt, pan(d, 800, 1100, 560, 1.05, 1.0), {}, () => { AP.towerCab(t, { sky: 'sun', light: .5, radio: 1, radioAt: [960, 760, 1] }); chair(300, 1000, 50); henrikSit(300, 1000, 50, { mood: 'tired' }); for (let i = 0; i < 5; i++) person(1250 + i * 140, 1000, 46, i ? 'staff' : 'dalton', { facing: -1, look: [-6, 0] }); hero(700, 1000, 46, { view: 'side', facing: 1, mood: 'worried' }); });
  }, { tr: 'dip' });
  shot(A('room', 74) - .1, (lt, d, t) => { flat(lt, push(d, 960, 560, 1.1, 1.3), { hand: 1 }, () => { bg('#1d2026'); AP.radioSet(t, 960, 760, 2.2, { on: 1 }); }); if (t > A('decides', 74)) outlined('WHO GOES HOME?', W / 2, 180, 100, { fill: UI.key, scale: spring(t, A('decides', 74), 3, .4) }); }, { tr: 'whip', dir: 1 });
  // 75: «Нас четырнадцать»
  fx(A('fourteen', 75), 'stamp', 0); fx(A('one', 75), 'hit', -4);
  shot(P0(75) - .1, (lt, d, t) => {   // герой берёт микрофон
    flat(lt, push(d, 960, 520, 1.25, 1.4), {}, () => { AP.towerCab(t, { sky: 'sun', light: .5, radio: 1 }); hero(960, 1300, 110, { view: 'front', mood: 'determined', armR: armTo(110, 'front', 1, [60, -110 * 4.3]) }); S.c.fillStyle = '#2a2d33'; rr(1000, 760, 60, 90, 20); S.c.fill(); });
  }, { tr: 'dip' });
  resAt(A('fourteen', 75), { PEOPLE: 14 });
  shot(A('tower', 75) - .1, (lt, d, t) => {   // общий план: все в кабине, счётчик 13 -> 14 (считает Хенрика)
    flat(lt, push(d, 960, 560, 1.0, 1.06), {}, () => { AP.towerCab(t, { sky: 'sun', light: .5, radio: 1 }); chair(300, 1000, 50); henrikSit(300, 1000, 50, { mood: t > A('fourteen', 75) ? 'relieved' : 'tired' }); hero(620, 1000, 46, { view: 'side', facing: 1, mood: 'determined' }); for (let i = 0; i < 5; i++) person(1150 + i * 140, 1000, 46, i ? 'staff' : 'dalton', { facing: -1 }); if (t > A('fourteen', 75)) glow(300, 800, 260, '#ffd890', .5); });
    const n = t < A('fourteen', 75) ? 13 : 14; outlined(String(n), W / 2, 230, 220, { fill: n === 14 ? UI.good : UI.key, scale: n === 14 ? spring(t, A('fourteen', 75), 3, .4) : 1 }); outlined('SURVIVORS', W / 2, 380, 60);
  }, { tr: 'whip', dir: 1 });
  // ================= 76–80. Переворот =================
  fx(P0(76), 'static', -2); fx(A('voice', 76), 'radio', -2);
  shot(P0(76) - .1, (lt, d, t) => {   // помехи на экране рации
    flat(lt, push(d, 960, 540, 1.05, 1.15), {}, () => { bg('#0e1014'); S.c.fillStyle = '#0e2a14'; rr(360, 300, 1200, 400, 20); S.c.fill(); S.c.strokeStyle = '#7dff9a'; S.c.lineWidth = 5; S.c.beginPath(); for (let x = 380; x < 1540; x += 6) { const amp = t > A('voice', 76) ? 140 * Math.abs(noise1(x * .02 + t * 8, 2)) : 20 * (0.5 - Math.random()); S.c.lineTo(x, 500 + amp * Math.sin(x * .3 + t * 40)); } S.c.stroke(); });
    if (t > A('pilot', 76)) outlined('A PILOT.', W / 2, 860, 100, { fill: UI.key, scale: spring(t, A('pilot', 76), 3, .4) });
  }, { tr: 'dip' });
  fx(P0(77), 'jet', -10);
  shot(P0(77) - .1, (lt, d, t) => {   // самолёт в чистом небе; пилот на связи
    flat(lt, pan(d, 900, 1050), {}, () => { AP.skyDraw(t, 'sun', { horizon: 1300, sunX: 300, sunY: 200 }); AP.plane(t, 960, 700, .8, { facing: -1, gear: 0, lights: 1, lift: 0 }); });
    if (t > A('know', 77)) outlined('“WE KNOW YOU.”', W / 2, 180, 100, { fill: '#fff', scale: spring(t, A('know', 77), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  fx(A('every', 77), 'hit', -2);
  shot(A("he's", 77) - .1, (lt, d, t) => {   // флешбэк: зима, Хенрик ночью у рации — «один выживший»
    flat(lt, push(d, 960, 560, 1.0, 1.12), {}, () => { AP.towerCab(t, { sky: 'nightash', light: .25, radio: 1, radioAt: [1250, 780, 1.1], ashA: .8 }); chair(800, 1000, 56); henrikSit(800, 1000, 56, { armR: [2.2, .8], mood: 'worried' }); S.c.fillStyle = 'rgba(160,200,255,.12)'; S.c.fillRect(-300, -300, 2600, 1700); });
    pill(t, A('every', 77), 1e9, 480, 200, 'EVERY WEEK SINCE WINTER', { bg: '#2f86d8', size: 46 }); if (t > A('one', 77)) outlined('“ONE SURVIVOR. GATE 32.”', W / 2, 340, 80, { fill: UI.key, scale: spring(t, A('one', 77), 3, .4) });
  }, { tr: 'flash' });
  noSubAt(A('one', 77), A('do', 77) - .1);
  // 78
  fx(A('smiling', 78), 'mus', .8);
  shot(P0(78) - .1, (lt, d, t) => { flat(lt, push(d, 960, 520, 1.3, 1.5), { hand: 1 }, () => { AP.towerCab(t, { sky: 'sun', light: .6, radio: 1 }); chair(960, 1200, 120); henrikSit(960, 1200, 120, { mood: 'happy', blink: 1 }); glow(960, 600, 700, '#ffd890', .3); }); }, { tr: 'cut' });
  shot(A('he', 78, 1) - .1, (lt, d, t) => {   // что он сделал: самолёт вместо колонны через холеру
    flat(lt, push(d, 960, 540, 1, 1.04), {}, () => { bg('#141820'); const k1 = Math.max(.3, spring(t, A('convoy', 78))); S.c.save(); S.c.translate(560, 560); S.c.scale(k1, k1); AP.deadCar(0, 60, 1.2, '#d8d4cc', 1, { lit: 1, ash: 0 }); S.c.restore(); if (t > A('camps', 78)) { S.c.strokeStyle = '#d0201a'; S.c.lineWidth = 18; S.c.beginPath(); S.c.moveTo(360, 360); S.c.lineTo(760, 720); S.c.stroke(); outlined('CHOLERA CAMPS', 560, 820, 50, { fill: UI.hot }); }
      const k2 = Math.max(.3, spring(t, A('plane', 78))); S.c.save(); S.c.translate(1380, 560); S.c.scale(k2, k2); AP.plane(t, 0, 120, .55, { facing: -1, gear: 0 }); S.c.restore(); if (k2 > 0) outlined('WAIT FOR A PLANE', 1380, 820, 50, { fill: UI.good, scale: k2 }); outlined('WHAT HE REALLY DID', W / 2, 160, 80, { fill: UI.key }); });
  }, { tr: 'whip', dir: 1 });
  shot(A('he', 78, 3) - .1, (lt, d, t) => {   // «боялся, что ты уйдёшь в −25 один»
    flat(lt, pan(d, 900, 1100), {}, () => { AP.highway(t, { sky: 'storm', cars: 5 }); AP.ashFall(t, { n: 260, col: '230,235,245', wind: 140 }); hero(800 + lt * 60, 1000, 40, { view: 'side', facing: 1, mood: 'tired', ...walkPose(t * .7, .6), alpha: .8 }); S.c.fillStyle = 'rgba(200,220,240,.2)'; S.c.fillRect(-300, -300, 2600, 1700); });
    outlined('−25°C · ALONE', W / 2, 180, 90, { fill: '#9fd8ff', scale: spring(t, A('minus', 78), 3, .4) });
    if (t > A('ashamed', 78)) pill(t, A('ashamed', 78), 1e9, W / 2, 880, 'AND HE WAS ASHAMED', { bg: '#6a6f78', size: 50 });
  }, { tr: 'whip', dir: 1 });
  shot(A('that', 78, 0) - .1, (lt, d, t) => { flat(lt, push(d, 960, 520, 1.3, 1.45), {}, () => { AP.towerCab(t, { sky: 'sun', light: .6, radio: 1 }); chair(960, 1200, 120); henrikSit(960, 1200, 120, { mood: 'happy', blink: 1 }); }); outlined('THE “SOMETHING ELSE”', W / 2, 180, 90, { fill: UI.key, scale: spring(t, A('that', 78, 0), 3, .4) }); }, { tr: 'dip' });
  // 79: второй журнал
  const LOG2 = ['Week 30. One survivor.', { t: 'Please come.', red: 1 }, 'Week 31. One survivor.', { t: 'Please come.', red: 1 }, 'Week 32. One survivor.', { t: 'Please come.', red: 1 }, 'Week 33. One survivor.', { t: 'Please come.', red: 1 }, 'Week 34. One survivor.', { t: 'Please come.', red: 1 }];
  shot(P0(79) - .1, (lt, d, t) => { flat(lt, [[0, 800, 500, 1.2], [d, 1050, 620, 1.15]], {}, () => { bg('#d8d0bc'); AP.notebook(960, 540, 1.1, .03, LOG2, clamp((t - A('every', 79)) / (PE(79) - A('every', 79) + .5)), { split: 6, size: 42 }); }); }, { tr: 'dip' });
  noSubAt(A('every', 79), PE(79) + .2);
  // 80
  fx(A('land', 80), 'hit', -4);
  shot(P0(80) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540, 1, 1.05), {}, () => I.airportMap(t, lt, { hi: 'tower' })); ['CLEAR THE RUNWAY', 'GIVE US LIGHTS', 'WE LAND'].forEach((s_, i) => pill(t, A(['clear', 'lights', 'land'][i], 80), 1e9, 420 + i * 540, 900, s_, { bg: [UI.hot, '#e8a91f', UI.good][i], size: 46 })); }, { tr: 'dip' });
  // ================= 81–84. Полоса =================
  for (let i = 0; i < 6; i++) fx(P0(81) + i * .8, 'shovel', -6);
  shot(P0(81) - .1, (lt, d, t) => {   // все 14 чистят полосу: тягачи-скребки, лопаты, Рук бегает
    flat(lt, pan(d, 700, 1200), {}, () => { AP.apron(t, { sky: 'sun', facade: false, towerX: 2200 }); S.c.fillStyle = '#3a4048'; S.c.fillRect(-300, 960, 2600, 200); S.c.fillStyle = '#9a9388'; S.c.fillRect(-300 + lt * 260 + 900, 940, 2600, 230);
      tractor(t, 900 + lt * 260, 1080, .7, { cart: false, moving: true }); for (let i = 0; i < 8; i++) { const x = 300 + i * 150 + lt * 120; person(x, 1060, 30, i ? (i % 2 ? 'staff' : 'staff2') : 'dalton', { armR: [1.6 + Math.sin(t * 5 + i) * .5, .6], armL: [-1 + Math.sin(t * 5 + i) * .5, -.4] }); }
      hero(200 + lt * 120, 1060, 32, { view: 'side', facing: 1, mood: 'determined', armR: armTo(32, 'side', 1, [40 + Math.sin(t * 5) * 20, -60]) }); AP.dog(t, 600 + Math.sin(t * .8) * 500, 1110, .6, { pose: 'run', facing: Math.cos(t * .8) > 0 ? 1 : -1, ph: t * 2.6 }); });
    outlined(String(Math.min(9, 1 + Math.floor(clamp((t - P0(81)) / (PE(81) - P0(81))) * 9))) + ' / 9 DAYS', W / 2, 180, 80, { fill: UI.key });
  }, { tr: 'dip' });
  shot(A('rook', 81) - .1, (lt, d, t) => {   // сверху: полоса очищается полосой
    flat(lt, push(d, 960, 540, 1, 1.05), {}, () => { bg('#9a9388'); S.c.save(); S.c.translate(960, 540); S.c.rotate(-.12); S.c.fillStyle = '#3a4048'; const k = clamp(lt / d); rr(-900, -80, 1800 * k, 160, 8); S.c.fill(); S.c.strokeStyle = '#e8e8e8'; S.c.lineWidth = 8; S.c.setLineDash([60, 40]); S.c.beginPath(); S.c.moveTo(-880, 0); S.c.lineTo(-880 + 1760 * k, 0); S.c.stroke(); S.c.setLineDash([]); for (let i = 0; i < 6; i++) { S.c.fillStyle = '#e8a91f'; rr(-900 + 1800 * k - 40 - i * 30, -70 + i * 26, 40, 24, 4); S.c.fill(); } S.c.restore(); });
    outlined('3 KM', W / 2, 860, 100, { fill: '#fff' });
  }, { tr: 'whip', dir: 1 });
  // 82: день 361, огни
  fx(P0(82) - 1.6, 'hit', -6); shot(P0(82) - 1.7, (lt, d, t) => card(t, lt, d, null, 'DAY 361', 'NIGHT'), { tr: 'dip' }); hudAt(P0(82), 'DAY 361'); fx(P0(82), 'amb:night');
  shot(P0(82) - .1, (lt, d, t) => {   // ряд генераторов заводится по очереди
    flat(lt, pan(d, 700, 1200), {}, () => { AP.apron(t, { sky: 'night', facade: false }); for (let i = 0; i < 6; i++) { const on = t > A('every', 82) + i * .35; AP.generator(t, 200 + i * 380, 1040, .55, { run: on ? 1 : 0 }); if (on) glow(200 + i * 380, 960, 200, '#ffd890', .3); } });
    pill(t, A('rule', 82), 1e9, 520, 200, 'RULE 3: BROKEN', { bg: UI.hot, size: 50 }); if (t > A('together', 82)) pill(t, A('together', 82), 1e9, 1400, 200, 'TOGETHER', { bg: UI.good, size: 54 });
  }, { tr: 'dip' });
  [0, 1, 2, 3, 4, 5].forEach(i => fx(A('runway', 82) + i * .12, 'clunk', -6));
  fx(A('runway', 82), 'amb:gen');
  shot(A('and', 82, 0) - .1, (lt, d, t) => {   // огни ВПП загораются волной
    flat(lt, [[0, 960, 700, 1.15], [d, 960, 620, 1.0]], {}, () => { AP.apron(t, { sky: 'night', facade: false, towerX: 1700, towerLit: .7, runway: clamp((t - A('runway', 82)) / 1.6), runwayX: -900 }); });
    if (t > A('two', 82)) outlined('TWO LINES OF LIGHT', W / 2, 180, 90, { fill: UI.key, scale: spring(t, A('two', 82), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 83: посадка
  fx(A('engines', 83), 'jet', 0);
  shot(P0(83) - .1, (lt, d, t) => {   // в облаках огонь посадочной фары, растёт
    const k = clamp(lt / d); flat(lt, push(d, 960, 400, 1, 1.15), {}, () => { AP.skyDraw(t, 'night', { horizon: 1300 }); for (let i = 0; i < 14; i++) { S.c.fillStyle = 'rgba(40,46,60,.6)'; ell(((i * 260 - t * 30) % 2600 + 2600) % 2600 - 300, 300 + (i % 3) * 120, 300, 90); S.c.fill(); } glow(1100, 380, 80 + 400 * k, '#fffbe0', .5 + .5 * k); glow(1100, 380, 30 + 60 * k, '#ffffff', 1); });
    if (t > A('engines', 83)) outlined('ENGINES.', W / 2, 860, 100, { fill: '#fff', scale: spring(t, A('engines', 83), 3, .4) });
  }, { tr: 'dip' });
  fx(A('cleared', 83), 'radio', -2);
  shot(A('and', 83) - .1, (lt, d, t) => {   // Хенрик в наушниках, свет фары скользит по кабине
    flat(lt, push(d, 960, 520, 1.25, 1.4), { hand: 1 }, () => { AP.towerCab(t, { sky: 'night', light: .3, radio: 1 }); chair(960, 1200, 120); henrikSit(960, 1200, 120, { mood: 'tired', armR: [2.2, .8] }); S.c.fillStyle = '#16181d'; ell(960 - 120 * .9, 1200 - 120 * 4.95, 24, 36); S.c.fill(); glow(lerp(1900, 200, clamp(lt / d)), 300, 500, '#fffbe0', .25); });
    if (t > A('cleared', 83)) outlined('“CLEARED TO LAND.”', W / 2, 180, 100, { fill: UI.good, scale: spring(t, A('cleared', 83), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  noSubAt(A('cleared', 83), PE(83) + .3);
  // 84: колёса касаются, жезлы
  const tTouch = A('hit', 84); fx(tTouch, 'touchdown', 0); fx(tTouch, 'hit', -2);
  shot(P0(84) - .3, (lt, d, t) => {   // касание полосы в облачке пепла
    flat(lt, pan(d, 700, 1300, 640, 1.05, 1.0), { shakes: [tTouch - P0(84) + .3] }, () => { AP.apron(t, { sky: 'night', facade: false, runway: 1, runwayX: -900 }); const u = clamp((t - (tTouch - 1.2)) / 1.2), x = lerp(100, 1300, clamp((t - (tTouch - 1.2)) / 3));
      AP.plane(t, x, 1020, .7, { facing: 1, lift: (1 - eOut(u)) * 300, pitch: -.06 * (1 - u), lights: 1, landing: 1, gear: 1 }); if (t > tTouch) AP.ashFall && puff(t, tTouch, x - 120, 1020, { n: 24, spread: 400, color: '150,145,138', a: .6 }); });
  }, { tr: 'dip' });
  shot(A('and', 84) - .1, (lt, d, t) => {   // герой машет оранжевыми жезлами, самолёт подруливает к 32
    flat(lt, push(d, 960, 600, 1.05, 1.15), {}, () => { AP.apron(t, { sky: 'night', facade: true, fx0: 600, fx1: 2400, termLit: .4, runway: 1 }); AP.plane(t, 1500 - clamp(lt / d) * 160, 1000, .75, { facing: -1, lights: 1, landing: .6, gear: 1 });
      const sw = Math.sin(t * 5) * .6, h = hero(600, 1060, 48, { view: 'front', mood: 'happy', armL: [-2.4 + sw, -.2], armR: [2.4 - sw, .2] }); AP.wand(600 - 48 * 1.9 - Math.sin(-2.4 + sw) * 10, 1060 - 48 * 5.2, 1, -.4 + sw * .5, 1); AP.wand(600 + 48 * 1.9, 1060 - 48 * 5.2, 1, .4 - sw * .5, 1); });
    if (t > A('orange', 84)) pill(t, A('orange', 84), 1e9, 520, 200, 'FROM THE LOST & FOUND', { bg: '#ff8a1a', size: 46 });
  }, { tr: 'whip', dir: 1 });
  // ================= 85–88. Финал =================
  for (let i = 0; i < 8; i++) fx(P0(85) + i * .25, 'step', -2);
  fx(A('gone', 85), 'mus', .9);
  shot(P0(85) - .1, (lt, d, t) => { flat(lt, [[0, 960, 1000, 1.2], [d, 960, 400, 1.0]], {}, () => { bg('#2a2d33'); for (let i = 0; i < 12; i++) { S.c.fillStyle = '#4a4e56'; S.c.fillRect(600 - i * 20, 1300 - i * 90, 700, 20); } hero(960, lerp(1400, 500, clamp(lt / d)), 40, { view: 'back', ...walkPose(t * 2, 1.3) }); }); }, { tr: 'dip' });
  shot(A('henrik', 85) - .1, (lt, d, t) => { flat(lt, push(d, 960, 560, 1.15, 1.3), { hand: 1 }, () => { AP.towerCab(t, { sky: 'night', light: .3, radio: 1 }); chair(960, 1100, 100); henrikSit(960, 1100, 100, { mood: 'relieved', blink: 1, lean: .1 }); S.c.fillStyle = '#16181d'; ell(960 - 100 * .9 + 30, 1100 - 100 * 4.9, 20, 30); S.c.fill(); }); }, { tr: 'cut' });
  const LOG3 = ['Day 361.', 'Survivors: fourteen.', { t: 'Not alone.', red: 1 }];
  shot(A('on', 85, 1) - .1, (lt, d, t) => { flat(lt, push(d, 760, 500, 1.2, 1.3), {}, () => { bg('#d8d0bc'); AP.notebook(960, 540, 1.1, -.02, LOG3, clamp((t - A('day', 85)) / (PE(85) - A('day', 85))), { split: 6, size: 52 }); }); }, { tr: 'dip' });
  noSubAt(A('day', 85), PE(85) + .3);
  // 86: список, имя мамы
  fx(A("mother's", 86), 'sparkle', 0);
  shot(P0(86) - .1, (lt, d, t) => {   // список выживших, палец ведёт вниз, имя подсвечивается
    flat(lt, [[0, 960, 300, 1.2], [d, 960, 640, 1.3]], {}, () => { bg('#2e2a26'); S.c.fillStyle = '#f4f0e6'; S.c.fillRect(560, -100, 800, 1400); S.c.fillStyle = '#1a2a5a'; S.c.font = '40px Anton'; S.c.textAlign = 'left'; S.c.fillText('SURVIVORS — SOUTHERN CAMPS', 600, -40);
      const names = ['ABBOTT, J.', 'ADEYEMI, F.', 'BAKER, L.', 'CHEN, W.', 'DUNN, R.', 'ELLIS, M.', 'FARRELL, K.', 'GARCIA, P.', 'HALL, S.', 'HUGHES, T.', 'IVANOVA, N.', 'JONES, E.', 'KAUR, H.', 'LEWIS, A.', 'MORGAN, R.', 'NOVAK, D.', 'O’BRIEN, C.'];
      names.forEach((n, i) => { const y = 30 + i * 62, me = i === 14; if (me && t > A("mother's", 86)) { S.c.fillStyle = 'rgba(255,210,63,.6)'; S.c.fillRect(590, y - 44, 740, 56); } S.c.fillStyle = '#222'; S.c.font = '40px Caveat'; S.c.fillText(n, 620, y); });
      const fy = lerp(60, 30 + 14 * 62 - 10, clamp((t - P0(86)) / (A("mother's", 86) - P0(86)))); PR.bloodMitten && (S.c.fillStyle = '#f4f8f9', ell(1300, fy, 50, 60), S.c.fill(), S.c.strokeStyle = '#16181d', S.c.lineWidth = 5, S.c.stroke()); });
  }, { tr: 'dip' });
  shot(A('you', 86, 2) - .1, (lt, d, t) => { flat(lt, push(d, 960, 600, 1.3, 1.45), { hand: 1 }, () => { bg('#1a1c22'); glow(960, 500, 800, '#ffd890', .25); hero(960, 1500, 170, { view: 'front', mood: 'relieved', armR: armTo(170, 'front', 1, [40, -170 * 3.9]) }); }); outlined('MUM IS ALIVE', W / 2, 160, 100, { fill: UI.key, scale: spring(t, A('scarf', 86) - .3, 3, .4) }); }, { tr: 'cut' });
  // 87: табло LANDED
  fx(A('landed', 87) - .1, 'flap', 0); fx(A('rook', 87), 'bark', -2);
  shot(P0(87) - .1, (lt, d, t) => { hall(t, lt, d, { x: 380, y: 200, z: -100, f: 1000, pitch: 60 }, { x: 380, y: 260, z: 400, f: 1100, pitch: 80 }, { sky: 'night', lights: .3, board: 'delayed', boardZ: 1500, wrap: 0 }, () => heroAt(200, 1300, { view: 'back', mood: 'neutral', look: [0, -8] })); }, { tr: 'dip' });
  shot(A('you', 87, 1) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540, 1.0, 1.08), {}, () => { bg('#0c0d10'); AP.splitFlap(t, 960, 380, 1.1, '08:05 HOME', '08:05 HOME', 0); AP.splitFlap(t, 960, 640, 1.3, 'DELAYED', 'LANDED', A('landed', 87) - .2, { col: '#5adc7a' }); }); }, { tr: 'whip', dir: 1 });
  shot(A('rook', 87) - .1, (lt, d, t) => {   // Рук взбегает по трапу первым
    flat(lt, push(d, 1000, 600, 1, 1.08), {}, () => { AP.apron(t, { sky: 'night', facade: false, runway: 1 }); AP.plane(t, 1300, 1010, .95, { facing: -1, lights: 1, windows: 1, gear: 1 }); S.c.fillStyle = '#d8d4cc'; S.c.beginPath(); S.c.moveTo(720, 1010); S.c.lineTo(940, 820); S.c.lineTo(990, 820); S.c.lineTo(810, 1010); S.c.fill(); glow(960, 800, 200, '#ffd890', .6);
      const k = clamp(lt / 1.4); AP.dog(t, lerp(500, 930, k), lerp(1010, 830, clamp((k - .45) / .55)), .7, { pose: 'run', facing: 1, ph: t * 2.6 }); hero(520, 1010, 36, { view: 'side', facing: 1, mood: 'happy' }); });
  }, { tr: 'whip', dir: 1 });
  // 88: вопрос
  shot(P0(88) - .2, (lt, d, t) => {   // Хенрик: злодей или спаситель?
    flat(lt, push(d, 960, 540, 1, 1.04), {}, () => { bg('#121418'); S.c.save(); S.c.beginPath(); S.c.rect(-300, -300, 1260, 1700); S.c.clip(); bg('#2a0e0e'); chair(480, 900, 70); henrikSit(480, 900, 70, { mood: 'worried' }); outlined('VILLAIN?', 480, 220, 110, { fill: UI.hot, scale: spring(t, A('villain', 88), 3, .4) }); S.c.restore();
      S.c.save(); S.c.beginPath(); S.c.rect(960, -300, 1600, 1700); S.c.clip(); bg('#0e2a1a'); glow(1440, 500, 600, '#ffd890', .3); chair(1440, 900, 70); henrikSit(1440, 900, 70, { mood: 'happy' }); outlined('SAVIOUR?', 1440, 220, 110, { fill: UI.good, scale: spring(t, A('reason', 88), 3, .4) }); S.c.restore(); S.c.fillStyle = '#fff'; S.c.fillRect(955, -300, 10, 1700); });
    if (t > A('tell', 88)) outlined('💬 TELL ME IN THE COMMENTS', W / 2, 960, 60, { fill: UI.key, scale: spring(t, A('tell', 88), 3, .4) });
  }, { tr: 'dip' });
  resAt(P0(88) - .2, null); hudAt(P0(88) - .2, null);
}
