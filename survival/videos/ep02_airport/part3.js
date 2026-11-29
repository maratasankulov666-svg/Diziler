// Часть 3: вулканическая зима (48–53), выбор (54–58), чемодан 47 и правда Хенрика (59–67).
import { W, H, R0, walkPose, person, hall, heroAt, dogAt, personAt, flat, pan, push, headlampDark, coughLean, card,
  outlined, pill, UI, glow, darkness, puff, contactShadow, hero, armTo, setCam, cam, proj, AP, spring, wobble, eIO, eOut, clamp, lerp, rnd, ell, rr, mixC, S, TAU } from './kit.js';
import * as I from './info.js';
import * as PR from './props.js';
import { countUp } from '../../engine2/ui.js';
import { sparks, shards } from '../../engine2/fx.js';
import { ballistic } from '../../engine2/core.js';

const bg = col => { S.c.fillStyle = col; S.c.fillRect(-300, -300, 2600, 1700); };
export function walkie(t, x, y, s, on = 0, rot = 0) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = '#1a1c20'; rr(-26, -330, 22, 140, 8); c.fill();
  c.fillStyle = '#2a2d33'; rr(-110, -220, 220, 440, 30); c.fill(); c.strokeStyle = '#0b0d10'; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#111'; for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { ell(-56 + j * 28, -150 + i * 24, 6, 6); c.fill(); }
  c.fillStyle = on ? '#0e2a14' : '#0b0c0d'; rr(-80, 20, 160, 70, 8); c.fill(); if (on) { c.fillStyle = '#7dff9a'; c.font = '34px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CH 4', 0, 56); }
  c.fillStyle = on ? '#5adc7a' : '#3a2a2a'; ell(60, -190, 12, 12); c.fill(); c.restore(); if (on) glow(x + 60 * s, y - 190 * s, 60 * s, '#5adc7a', .8);
}
const henrikSit = (x, y, R, o = {}) => { person(x, y, R, 'henrik', { legL: [-1.45, 1.5], legR: [-1.35, 1.45], ...o }); };
export function chair(x, y, R) { const c = S.c; c.fillStyle = '#2a2d33'; rr(x - R * 1.4, y - R * 2.4, R * 2.8, R * .5, R * .2); c.fill(); rr(x - R * 1.6, y - R * 5.2, R * .5, R * 3, R * .2); c.fill(); c.fillRect(x - R * .15, y - R * 2, R * .3, R * 2); }
export function part3(X) {
  const { A, P0, PE, AT, fx, shot, hudAt, resAt, noSubAt } = X;
  // ================= 48. Месяц 4 =================
  fx(P0(48) - 1.6, 'hit', -6); fx(P0(48) - 1.6, 'amb:wind');
  shot(P0(48) - 1.7, (lt, d, t) => card(t, lt, d, null, 'MONTH 4', 'VOLCANIC WINTER'), { tr: 'dip' }); hudAt(P0(48), 'MONTH 4'); resAt(P0(48), { HEAT: .35 });
  shot(P0(48) - .1, (lt, d, t) => {   // солнце — бледная монета
    flat(lt, [[0, 1300, 300, 1.4], [d, 1100, 450, 1.0]], {}, () => { AP.apron(t, { sky: 'storm', sunCoin: 1, sunX: 1300, sunY: 260, facade: false, towerX: 400, planes: [[1300, .5, -1]] }); AP.ashFall(t, { n: 140, a: .7, col: '230,235,240' }); });
    if (t > A('coin', 48)) outlined('A PALE COIN', W / 2, 860, 90, { scale: spring(t, A('coin', 48), 3, .4) });
  }, { tr: 'dip' });
  [15, 20, 25].forEach((v, i) => fx(A(['fifteen', 'twenty', 'twentyfive'][i], 48), 'tick', -2));
  shot(A('the', 48, 1) - .1, (lt, d, t) => { flat(lt, push(d, 960, 520, 1, 1.05), {}, () => { bg('#0e1a28'); I.thermo(t, lt, -5, -25, d - .3); S.c.fillStyle = 'rgba(220,235,255,.12)'; S.c.fillRect(-300, -300, 2600, 1700); }); }, { tr: 'whip', dir: 1 });
  // 49
  shot(P0(49) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540, 1, 1.05), {}, () => I.mississippi(t, lt, clamp((t - A('mississippi', 49)) / 2.4))); outlined('WINTER 1784', W / 2, 980, 70, { fill: UI.key, scale: spring(t, A('seventeen', 49), 3, .4) }); }, { tr: 'dip' });
  shot(A('and', 49, 0) - .1, (lt, d, t) => {   // огромный стеклянный зал, иней, герой дрожит
    hall(t, lt, d, { x: 0, y: 600, z: -500, f: 900, pitch: 200 }, { x: 0, y: 500, z: -300, f: 900, pitch: 180 }, { sky: 'storm', lights: 0, board: 'off', ashA: .9 }, () => { heroAt(150, 600, { view: 'front', mood: 'tired', armL: [-.9, -1.6], armR: [.9, 1.6], lean: Math.sin(t * 30) * .015 }); });
    S.c.fillStyle = 'rgba(220,235,255,.18)'; S.c.fillRect(0, 0, W, H); if (t > A("can't", 49)) outlined("CAN'T HEAT IT", W / 2, 180, 100, { fill: '#9fd8ff', scale: spring(t, A("can't", 49), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 50: переезд в самолёт
  for (let i = 0; i < 8; i++) fx(P0(50) + i * .4, 'crunch', -8);
  shot(P0(50) - .1, (lt, d, t) => {   // герой и Рук идут к самолёту, на трапе снег из пепла
    flat(lt, pan(d, 800, 1100), {}, () => { AP.apron(t, { sky: 'storm', facade: false, towerX: 200 }); AP.plane(t, 1300, 1000, .9, { facing: -1, ash: 1 });
      S.c.fillStyle = '#d8d4cc'; S.c.beginPath(); S.c.moveTo(780, 1000); S.c.lineTo(980, 820); S.c.lineTo(1020, 820); S.c.lineTo(860, 1000); S.c.fill(); const x = 300 + lt * 150; hero(x, 1010, 36, { view: 'side', facing: 1, ...walkPose(t, .8), mood: 'determined' }); AP.dog(t, x - 110, 1010, .65, { pose: 'walk', facing: 1, ph: t * 1.6 }); AP.ashFall(t, { n: 200, a: .7, col: '230,235,240' }); });
    if (t > A('plane', 50)) outlined('INTO A PLANE', W / 2, 180, 100, { fill: UI.key, scale: spring(t, A('plane', 50), 3, .4) });
  }, { tr: 'dip' });
  shot(A('a', 50, 1) - .1, (lt, d, t) => I.planeTube(t, lt), { tr: 'whip', dir: 1 });
  fx(A('wrap', 50), 'film', -4);
  shot(A('you', 50, 0) - .1, (lt, d, t) => {   // салон: плёнка, обогреватель, Рук на ногах
    setCam({ x: 0, y: 120, z: -60, f: 900 }); flat(lt, push(d, 960, 560, 1.0, 1.1), {}, () => { AP.cabin(t, { warm: clamp((t - A('heat', 50)) / 1.5) * .9 + .1, film: lerp(2200, 700, clamp((t - A('wrap', 50)) / 1.6)) });
      const p = proj(0, 0, 300); hero(p[0], p[1], cam.f * R0 / p[2], { view: 'front', mood: 'relieved', legL: [-1.45, 1.5], legR: [-1.35, 1.45], lift: -cam.f * R0 / p[2] * 2.1 }); AP.dog(t, p[0] + 40, p[1] + 10, cam.f * .5 / p[2], { pose: 'lie', facing: -1 }); });
    pill(t, A('six', 50), 1e9, W / 2, 180, 'HEAT ONLY 6 ROWS', { bg: '#e8a91f', size: 54 });
  }, { tr: 'whip', dir: 1 });
  resAt(A('warmest', 50), { HEAT: .8 });
  // ================= 51. Месяц 8: Кофи =================
  fx(P0(51) - .2, 'hit', -6); hudAt(P0(51), 'MONTH 8');
  shot(P0(51) - .3, (lt, d, t) => {   // Кофи падает с багажного тягача
    flat(lt, push(d, 960, 640, 1.05, 1.12), { shakes: [A('falls', 51) - P0(51) + .7] }, () => { AP.apron(t, { sky: 'storm', facade: false }); S.c.fillStyle = '#e8a91f'; rr(700, 820, 520, 160, 18); S.c.fill(); S.c.fillStyle = '#16181c'; ell(780, 990, 40, 40); S.c.fill(); ell(1140, 990, 40, 40); S.c.fill(); for (let i = 0; i < 3; i++) AP.suitcase(800 + i * 140, 820, 110, 140, { col: AP.BAGCOL[i] });
      const t0 = A('falls', 51); const b = ballistic(t, t0, [1000, 680], [260, -300], { groundY: 1040, bounce: .1 }); const fall = clamp((t - t0) / .6);
      person(t < t0 ? 1000 : b.x, t < t0 ? 680 : b.y, 34, 'kofi', { lean: fall * 1.45, armL: [-2.2 * fall, 0], armR: [2 * fall, 0], mood: fall > .5 ? 'scared' : 'neutral' });
      if (t > t0 + .55) puff(t, t0 + .55, b.x, 1040, { n: 16, spread: 220, color: '200,200,205', a: .5 }); });
    pill(t, A('kofi', 51), 1e9, 460, 200, 'KOFI', { bg: '#3a5a8a', size: 60 });
  }, { tr: 'dip' });
  fx(A('breaks', 51), 'crack', 0);
  shot(A('breaks', 51) - .2, (lt, d, t) => {   // Кофи лежит, держит ногу; над раной зелёные «запахи»
    flat(lt, push(d, 960, 640, 1.15, 1.25), { shakes: [.2] }, () => { bg('#3a3632'); S.c.fillStyle = '#5a564e'; S.c.fillRect(-300, 760, 2600, 700); person(900, 1000, 52, 'kofi', { lean: 1.45, mood: 'scared', armR: [1.0, .8] }); S.c.fillStyle = '#7a1a1a'; ell(1180, 980, 30, 14); S.c.fill();
      if (t > A('smells', 51)) for (let i = 0; i < 3; i++) { const ph = (t * .5 + i / 3) % 1; S.c.strokeStyle = `rgba(140,190,60,${.6 * (1 - ph)})`; S.c.lineWidth = 6; S.c.beginPath(); for (let k = 0; k <= 10; k++) S.c.lineTo(1160 + i * 40 + Math.sin(k + t * 4 + i) * 16, 950 - ph * 200 - k * 12); S.c.stroke(); } });
    if (t > A('week', 51)) pill(t, A('week', 51), 1e9, 1350, 220, 'INFECTION', { bg: '#7a8a2a', size: 54 });
  }, { tr: 'cut' });
  fx(A('break', 51), 'stamp', 0); fx(A('run', 51), 'engine_start', -4);
  shot(A('so', 51) - .1, (lt, d, t) => {   // правило 3 перечёркнуто; генератор ночью
    flat(lt, push(d, 960, 600, 1, 1.08), {}, () => { AP.apron(t, { sky: 'nightash', facade: false }); AP.generator(t, 1300, 1000, .9, { run: t > A('run', 51) ? 1 : 0 }); glow(1300, 900, 500, '#ffd890', t > A('run', 51) ? .4 : 0);
      AP.boardingPass(620, 400, .9, -.05, 'RULE 3.\nNo engines at night.', 1); if (t > A('break', 51)) { const k = clamp((t - A('break', 51)) / .3); S.c.strokeStyle = '#d0201a'; S.c.lineWidth = 18; S.c.lineCap = 'round'; S.c.beginPath(); S.c.moveTo(340, 300); S.c.lineTo(340 + 560 * k, 300 + 200 * k); S.c.stroke(); } });
  }, { tr: 'whip', dir: 1 });
  resAt(A('break', 51), { HEAT: .9 });
  // 52: вторая ночь — у забора
  fx(A('growl', 52), 'growl', -2); fx(A('pulling', 52), 'fence', -2); fx(P0(52), 'amb:night');
  shot(P0(52) - .1, (lt, d, t) => {   // Рук рычит в салоне, герой просыпается
    setCam({ x: 0, y: 120, z: -60, f: 900 }); flat(lt, push(d, 960, 560, 1.1, 1.2), {}, () => { AP.cabin(t, { warm: .5, film: 700, night: 1 }); const p = proj(0, 0, 300); const R = cam.f * R0 / p[2]; hero(p[0], p[1], R, { view: 'front', mood: t > A('growl', 52) + .3 ? 'scared' : 'tired', legL: [-1.45, 1.5], legR: [-1.35, 1.45], lift: -R * 2.1 }); AP.dog(t, p[0] + 160, p[1] + 10, cam.f * .55 / p[2], { pose: 'stand', facing: 1, look: .1, bark: t > A('growl', 52) ? .3 : 0 }); });
  }, { tr: 'dip' });
  shot(A('outside', 52) - .1, (lt, d, t) => {   // забор: фигуры в масках из бутылок дёргают ворота
    flat(lt, push(d, 960, 620, 1.0, 1.12), {}, () => { AP.apron(t, { sky: 'nightash', facade: false }); for (let i = 0; i < 5; i++) { const x = 500 + i * 220, sw = Math.sin(t * 9 + i) * .2; person(x, 880, 30, 'shape', { armR: [2.7 + sw, .4], armL: [-2.6 - sw, -.3], mask: true, bottle: true }); } AP.fence(t, -200, 2200, 900, 420, { rattle: t > A('pulling', 52) ? 1 : 0 }); darkness(.6, [{ x: 960, y: 700, r: 900, a: .5 }]); });
    if (t > A('five', 52)) outlined('5 KM. EXACTLY.', W / 2, 180, 90, { fill: UI.hot, scale: spring(t, A('five', 52), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 53: пожарная машина
  fx(A('start', 53), 'engine_start', -2); fx(A('siren', 53), 'siren', 0); fx(A('horn', 53), 'horn', 0); fx(A('run', 53), 'steps', -4);
  shot(P0(53) - .1, (lt, d, t) => { flat(lt, push(d, 960, 600, 1.05, 1.1), {}, () => { AP.apron(t, { sky: 'nightash', facade: false }); for (let i = 0; i < 5; i++) person(400 + i * 180, 1000, 36, i ? 'staff' : 'dalton', { ph: t * 1.3 + i * .2, armR: [2.3, .6] }); }); }, { tr: 'dip' });
  shot(A('you', 53) - .1, (lt, d, t) => {   // фары, мигалки, сирена; фигуры разбегаются
    const on = t > A('lights', 53); flat(lt, pan(d, 800, 1100, 600, 1.05, 1.0), { shakes: [A('horn', 53) - A('you', 53) + .1] }, () => { AP.apron(t, { sky: 'nightash', facade: false }); AP.fence(t, -200, 2200, 860, 380, {});
      for (let i = 0; i < 4; i++) { const k = on ? clamp((t - A('siren', 53)) / 1.5) : 0; person(600 + i * 200 - k * 500, 850, 26, 'shape', { facing: -1, ph: t * 2 + i, k: 1.5, mask: true, bottle: true, alpha: 1 - k }); }
      AP.fireTruck(t, 1400, 1060, .85, { on: on ? 1 : 0, facing: -1 }); if (!on) darkness(.7, []); });
  }, { tr: 'whip', dir: 1 });
  fx(A('now', 53), 'radio', -2);
  shot(A('but', 53) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540, 1.05, 1.15), {}, () => { bg('#0e1014'); walkie(t, 960, 620, 1.5, 1, -.05); }); if (t > A('now', 53)) outlined('NOW THEY KNOW.', W / 2, 200, 110, { fill: UI.hot, scale: spring(t, A('now', 53), 3, .4) }); }, { tr: 'dip' });
  noSubAt(A('now', 53), PE(53) + .4);
  // ================= 54–58. Выбор =================
  shot(P0(54) - .1, (lt, d, t) => { flat(lt, push(d, 960, 640, 1.1, 1.2), {}, () => { bg('#2e2a26'); S.c.fillStyle = '#4a3a2a'; rr(400, 900, 1100, 100, 20); S.c.fill(); person(960, 960, 50, 'kofi', { lean: 1.5, mood: 'tired' }); S.c.fillStyle = '#6a4a7a'; rr(700, 880, 520, 70, 20); S.c.fill(); glow(960, 800, 500, '#ff9a5a', .2); person(1450, 1000, 44, 'dalton', { facing: -1, mood: 'worried' }); }); }, { tr: 'dip' });
  shot(A('and', 54) - .1, (lt, d, t) => {   // мысль-пузырь: собака сидит у чемодана
    flat(lt, push(d, 960, 560, 1.05, 1.12), {}, () => { bg('#2e2a26'); person(600, 1100, 70, 'dalton', { look: [6, -6] }); S.c.fillStyle = '#f2efe6'; for (const [x, y, r] of [[760, 600, 20], [820, 520, 32]]) { ell(x, y, r, r); S.c.fill(); } rr(880, 160, 860, 420, 120); S.c.fill(); S.c.save(); S.c.beginPath(); S.c.roundRect(880, 160, 860, 420, 120); S.c.clip(); AP.suitcase(1440, 520, 150, 200, { col: '#7a8088', hard: 1, tag: '047' }); AP.dog(t, 1220, 520, .8, { pose: 'sit', facing: 1 }); S.c.restore(); });
  }, { tr: 'whip', dir: 1 });
  shot(A('a', 54, 2) - .1, (lt, d, t) => {   // цепочка: собака таможни -> наркотики -> обезболивающее
    flat(lt, push(d, 960, 540, 1, 1.04), {}, () => { bg('#141820'); const k1 = spring(t, A('border', 54)), k2 = spring(t, A('drugs', 54)), k3 = spring(t, A('painkillers', 54));
      if (k1 > 0) { S.c.save(); S.c.translate(360, 560); S.c.scale(k1, k1); AP.dog(t, 0, 80, 1.1, { pose: 'sit', facing: 1 }); S.c.restore(); }
      if (k2 > 0) { outlined('→', 720, 520, 120, { scale: k2 }); pill(t, A('drugs', 54), 1e9, 960, 520, 'DRUGS', { bg: '#7b2f86', size: 60 }); }
      if (k3 > 0) { outlined('→', 1200, 520, 120, { scale: k3 }); AP.morphineBox(1540, 520, 1.6 * k3); } });
    pill(t, A('painkillers', 54), 1e9, 1540, 760, 'PAINKILLERS', { bg: UI.good, size: 50 });
  }, { tr: 'whip', dir: 1 });
  // 55: ультиматум
  shot(P0(55) - .1, (lt, d, t) => { flat(lt, push(d, 960, 520, 1.25, 1.35), {}, () => { AP.apron(t, { sky: 'storm', facade: false }); person(1200, 1250, 100, 'dalton', { facing: -1, armR: [.6, -.4] }); }); if (t > A('give', 55)) outlined('SUITCASE 47', 600, 200, 90, { fill: UI.key, scale: spring(t, A('give', 55), 3, .4) }); }, { tr: 'dip' });
  shot(A('and', 55) - .1, (lt, d, t) => {   // сплит: тёплая кухня vs сделка окончена
    flat(lt, push(d, 960, 540, 1, 1.03), {}, () => { S.c.save(); S.c.beginPath(); S.c.rect(-300, -300, 1260, 1700); S.c.clip(); bg('#3a2416'); glow(480, 540, 700, '#ff9a4a', .6); PR.heater(t, 480, 860, 1.6, 1); S.c.restore();
      S.c.save(); S.c.beginPath(); S.c.rect(960, -300, 1600, 1700); S.c.clip(); bg('#0e1a28'); I.thermo(t, 3, -25, -25, 1); S.c.restore(); S.c.fillStyle = '#fff'; S.c.fillRect(955, -300, 10, 1700); });
    pill(t, A('warm', 55), 1e9, 480, 180, 'WARM TILL SPRING', { bg: '#e8a91f', size: 50 }); if (t > A('no', 55)) pill(t, A('no', 55), 1e9, 1440, 180, 'DEAL OVER', { bg: UI.hot, size: 50 });
  }, { tr: 'whip', dir: 1 });
  shot(A("i'm", 55) - .1, (lt, d, t) => { flat(lt, push(d, 960, 640, 1.1, 1.2), {}, () => { bg('#2e2a26'); S.c.fillStyle = '#4a3a2a'; rr(400, 900, 1100, 100, 20); S.c.fill(); person(960, 960, 50, 'kofi', { lean: 1.5, mood: 'tired' }); S.c.fillStyle = '#6a4a7a'; rr(700, 880, 520, 70, 20); S.c.fill(); }); pill(t, A('kofi', 55), 1e9, W / 2, 200, 'FOR KOFI', { bg: '#3a5a8a', size: 60 }); }, { tr: 'cut' });
  // 56: Хенрик: не открывай
  fx(A('voice', 56), 'radio', -2);
  shot(P0(56) - .1, (lt, d, t) => {   // ночь в салоне: рация светится у подушки
    setCam({ x: 0, y: 120, z: -60, f: 900 }); flat(lt, push(d, 960, 600, 1.15, 1.3), {}, () => { AP.cabin(t, { warm: .5, film: 700, night: 1 }); walkie(t, 1180, 900, .7, t > A('voice', 56) ? 1 : 0, .3); const p = proj(0, 0, 300), R = cam.f * R0 / p[2]; hero(p[0], p[1], R, { view: 'front', mood: 'worried', legL: [-1.45, 1.5], legR: [-1.35, 1.45], lift: -R * 2.1, look: [8, 4] }); });
  }, { tr: 'dip' });
  fx(A('please', 56), 'heartbeat', -2);
  shot(A('please', 56) - .2, (lt, d, t) => { flat(lt, push(d, 960, 540, 1.1, 1.25), {}, () => { bg('#0a0c10'); walkie(t, 960, 640, 1.6, 1, -.04); }); outlined("PLEASE. DON'T OPEN IT.", W / 2, 180, 90, { fill: '#cfe8ff', scale: spring(t, A('please', 56), 3, .4) }); }, { tr: 'cut' });
  noSubAt(A('please', 56) - .2, PE(56) + .3);
  // 57: вопрос
  shot(P0(57) - .2, (lt, d, t) => {   // весы: Кофи против Хенрика
    flat(lt, push(d, 960, 540, 1, 1.04), {}, () => { bg('#141820'); const tilt = Math.sin(t * 1.2) * .12; S.c.save(); S.c.translate(960, 380); S.c.rotate(tilt); S.c.strokeStyle = '#cfd6dc'; S.c.lineWidth = 14; S.c.beginPath(); S.c.moveTo(-520, 0); S.c.lineTo(520, 0); S.c.stroke(); S.c.restore();
      S.c.strokeStyle = '#cfd6dc'; S.c.lineWidth = 14; S.c.beginPath(); S.c.moveTo(960, 380); S.c.lineTo(960, 900); S.c.stroke(); const ly = 380 - Math.sin(tilt) * 520, ry = 380 + Math.sin(tilt) * 520;
      person(440, ly + 360, 40, 'kofi', { lean: 1.4 }); AP.suitcase(440, ly + 360, 120, 150, { col: '#7a8088', hard: 1, tag: '047', noShadow: true }); henrikSit(1480, ry + 360, 40); outlined('A DYING MAN', 440, ly + 440, 50, { fill: UI.hot }); outlined('AN OLD FRIEND', 1480, ry + 440, 50, { fill: '#9fd8ff' }); });
    if (t > A('what', 57)) outlined('WHAT WOULD YOU DO?', W / 2, 140, 90, { fill: UI.key, scale: spring(t, A('what', 57), 3, .4) });
  }, { tr: 'dip' });
  // 58: подписка
  fx(A('subscribe', 58), 'pop', 0); fx(A('tonight', 58), 'heartbeat', 0);
  shot(P0(58) - .2, (lt, d, t) => {
    flat(lt, push(d, 960, 540, 1, 1.06), {}, () => { bg('#0e0f12'); AP.suitcase(960, 900, 360, 480, { col: '#7a8088', hard: 1, tag: '047', lock: 1, rot: wobble(t, A('tonight', 58), 7, 5) * .02 }); darkness(.5, [{ x: 960, y: 640, r: 600, a: .9 }]); });
    const k = spring(t, A('subscribe', 58), 3, .45), clicked = t > A('subscribe', 58) + .8; S.c.save(); S.c.translate(W / 2, 200); S.c.scale(k, k); S.c.fillStyle = clicked ? '#3a3d44' : '#e02a20'; rr(-260, -60, 520, 120, 24); S.c.fill(); outlined(clicked ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 4, 64, { sw: .08, shadow: false }); S.c.restore();
    if (t > A('tonight', 58)) outlined('TONIGHT.', W / 2, 980, 80, { fill: UI.hot, scale: spring(t, A('tonight', 58), 3, .4) });
  }, { tr: 'dip' });
  // ================= 59. Месяц 9: открываем =================
  fx(P0(59) - .2, 'hit', -4); hudAt(P0(59), 'MONTH 9');
  const tAxe = A('lock', 59); fx(tAxe - .1, 'axe', 0); fx(tAxe + .05, 'clank', -2); fx(A('inside', 59), 'creak', -2);
  shot(P0(59) - .3, (lt, d, t) => {   // топор бьёт по замку: искры
    flat(lt, push(d, 960, 640, 1.1, 1.2), { shakes: [tAxe - P0(59) + .3] }, () => { AP.baggageHall(t, { light: .45 }); AP.suitcase(1100, 1000, 300, 400, { col: '#7a8088', hard: 1, tag: '047', lock: t < tAxe }); AP.dog(t, 760, 1000, 1.1, { pose: 'sit', facing: 1, wag: 1.2 });
      const sw = clamp((t - tAxe + .45) / .45); S.c.save(); S.c.translate(1300, 520); S.c.rotate(lerp(-1.6, .35, eOut(sw))); S.c.fillStyle = '#6a4a2a'; rr(-12, -20, 24, 380, 8); S.c.fill(); S.c.fillStyle = '#c8231c'; S.c.beginPath(); S.c.moveTo(-14, 330); S.c.lineTo(-110, 300); S.c.lineTo(-110, 400); S.c.lineTo(-14, 380); S.c.fill(); S.c.restore();
      if (t > tAxe) sparks(t, tAxe, 1100, 760, { n: 30, speed: 700, floor: 1000, life: 1, seed: 9 }); });
  }, { tr: 'dip' });
  shot(A('inside', 59) - .1, (lt, d, t) => {   // крышка открывается: одежда, морфий, фото, журнал
    flat(lt, push(d, 960, 560, 1, 1.12), {}, () => { bg('#3a3530'); S.c.fillStyle = '#5a6470'; rr(260, 200, 1400, 760, 30); S.c.fill(); S.c.fillStyle = '#2a2d33'; rr(300, 240, 1320, 680, 20); S.c.fill();
      for (let i = 0; i < 4; i++) { S.c.fillStyle = ['#6a6f78', '#8a8478', '#4a5a6a', '#7a6a5a'][i]; rr(340 + i * 320, 300, 300, 200, 30); S.c.fill(); }
      if (t > A('morphine', 59) - .2) AP.morphineBox(560, 680, 1.6 * spring(t, A('morphine', 59) - .2, 3, .45));
      if (t > A('photo', 59) - .2) AP.photo(1000, 640, .9 * spring(t, A('photo', 59) - .2, 3, .45), .08, t);
      if (t > A('notebook', 59) - .2) { const k = spring(t, A('notebook', 59) - .2, 3, .45); S.c.save(); S.c.translate(1400, 680); S.c.scale(k, k); S.c.rotate(-.1); S.c.fillStyle = '#2a3a2a'; rr(-150, -200, 300, 400, 12); S.c.fill(); S.c.fillStyle = '#efe8d4'; S.c.font = '40px Caveat'; S.c.textAlign = 'center'; S.c.fillText('RADIO LOG', 0, -100); S.c.restore(); } });
    if (t > A('rook', 59)) pill(t, A('rook', 59), 1e9, 560, 940, 'WHAT ROOK SMELLED', { bg: '#7b2f86', size: 40 });
  }, { tr: 'cut' });
  // 60–61: журнал
  const LOG = [{ t: 'Day 41.  Convoy Delta asks:' }, { t: '"Any survivors at the airport?"' }, { t: 'Answer: NEGATIVE. Airport empty.', red: 1, strike: 1 }, { t: 'Day 77.  Rescue asks again.' }, { t: 'NEGATIVE.', red: 1, strike: 1 }, { t: 'Day 118.' }, { t: 'NEGATIVE.', red: 1, strike: 1 }, { t: 'Day 150.' }, { t: 'NEGATIVE.', red: 1, strike: 1 }];
  fx(A('negative', 60), 'stamp', -2); [A('negative', 61, 0), A('negative', 61, 1), A('negative', 61, 2)].forEach(tt => fx(tt, 'stamp', -2));
  const kLog = t => { const marks = [P0(60), A('asks', 60), A('negative', 60), P0(61), A('negative', 61, 0), A('one', 61), A('negative', 61, 1), A('one', 61, 1) + .4, A('negative', 61, 2)]; let n = 0; for (let i = 0; i < marks.length; i++) if (t >= marks[i]) n = i + clamp((t - marks[i]) / .6); return n / LOG.length; };
  shot(P0(60) - .2, (lt, d, t) => { flat(lt, [[0, 760, 520, 1.25], [d, 860, 560, 1.15]], {}, () => { bg('#d8d0bc'); AP.notebook(960, 540, 1.1, -.03, LOG, kLog(t), { split: 5, size: 40 }); }); }, { tr: 'dip' });
  shot(P0(61) - .1, (lt, d, t) => { flat(lt, [[0, 1100, 560, 1.15], [d, 1150, 600, 1.25]], {}, () => { bg('#d8d0bc'); AP.notebook(960, 540, 1.1, -.03, LOG, kLog(t), { split: 5, size: 40 }); }); }, { tr: 'cut' });
  noSubAt(P0(60) - .2, PE(61) + .3);
  // 62: четыре раза
  [0, 1, 2, 3].forEach(i => fx(A('four', 62) + i * .2, 'stamp', -2));
  shot(P0(62) - .2, (lt, d, t) => {   // 4 колонны, каждая перечёркнута; башня
    flat(lt, push(d, 960, 540, 1, 1.05), {}, () => { bg('#141820'); for (let i = 0; i < 4; i++) { const x = 300 + i * 440, k = spring(t, A('four', 62) + i * .2, 3, .45); if (k <= 0) continue; S.c.save(); S.c.translate(x, 520); S.c.scale(k, k); AP.deadCar(0, 60, .9, '#d8d4cc', i, { lit: 1, ash: 0 }); S.c.restore(); outlined(['DAY 41', 'DAY 77', 'DAY 118', 'DAY 150'][i], x, 700, 50, { scale: k });
      if (t > A('sent', 62)) { S.c.strokeStyle = '#d0201a'; S.c.lineWidth = 16; S.c.lineCap = 'round'; const kk = clamp((t - A('sent', 62) - i * .12) / .2); S.c.beginPath(); S.c.moveTo(x - 160, 380); S.c.lineTo(x - 160 + 320 * kk, 380 + 260 * kk); S.c.stroke(); } } });
    if (t > A('henrik', 62)) outlined('HENRIK SENT THEM AWAY', W / 2, 200, 90, { fill: UI.hot, scale: spring(t, A('henrik', 62), 3, .4) });
  }, { tr: 'dip' });
  noSubAt(A('henrik', 62), PE(62) + .2);
  // 63: в башню с топором
  for (let i = 0; i < 6; i++) fx(P0(63) + i * .33, 'step', -2);
  shot(P0(63) - .1, (lt, d, t) => { flat(lt, pan(d, 700, 1100, 560, 1.1, 1.0), {}, () => { AP.apron(t, { sky: 'storm', towerX: 1700, towerS: .9, facade: false }); const x = 300 + lt * 260; hero(x, 1010, 44, { view: 'side', facing: 1, mood: 'determined', ...walkPose(t * 1.8, 1.4), lean: .12 }); }); }, { tr: 'dip' });
  const hits = [A('door', 63), A('third', 63) - .5, A('third', 63) + .1]; hits.forEach((tt, i) => fx(tt, i === 2 ? 'crash' : 'thud', 0));
  shot(A('door', 63) - .3, (lt, d, t) => {   // три удара в дверь, на третий — вылетает
    const t0 = A('door', 63) - .3; flat(lt, push(d, 960, 560, 1.05, 1.15), { shakes: hits.map(h => h - t0) }, () => { bg('#7a756c'); const open = t > hits[2]; S.c.fillStyle = open ? '#1a1812' : '#5a5e66'; rr(560, 160, 800, 1000, 10); S.c.fill();
      if (open) { glow(960, 600, 500, '#ffd890', .5); const b = ballistic(t, hits[2], [960, 600], [300, -200], { groundY: 1100, bounce: .2, spin: 2 }); S.c.save(); S.c.translate(b.x, b.y); S.c.rotate(b.rot * .3); S.c.fillStyle = '#5a5e66'; rr(-300, -380, 600, 760, 10); S.c.fill(); S.c.restore(); shards(t, hits[2], 960, 600, { floor: 1080 }); } });
  }, { tr: 'cut' });
  fx(A('working', 63), 'hit', -2); fx(A('working', 63), 'radio', -6);
  shot(A('and', 63) - .1, (lt, d, t) => {   // Хенрик в кресле у окна, худой; рация с зелёными огнями
    flat(lt, push(d, 900, 560, 1.0, 1.12), {}, () => { AP.towerCab(t, { sky: 'storm', light: .45, radio: 1, radioAt: [1350, 760, 1.2] }); chair(760, 940, 56); henrikSit(760, 940, 56, { mood: 'tired', look: [-6, 2] }); });
    if (t > A('working', 63)) outlined('WORKING.', W / 2, 160, 110, { fill: UI.good, scale: spring(t, A('working', 63), 3, .4) });
    if (t > A('always', 63)) outlined('IT ALWAYS WAS.', W / 2, 280, 70, { fill: '#fff', scale: spring(t, A('always', 63), 3, .4) });
  }, { tr: 'cut' });
  // 64: лагеря
  shot(P0(64) - .1, (lt, d, t) => { flat(lt, push(d, 900, 520, 1.25, 1.35), {}, () => { AP.towerCab(t, { sky: 'storm', light: .45, radio: 1 }); chair(860, 1100, 90); henrikSit(860, 1100, 90, { mood: 'tired', look: [8, 0] }); }); }, { tr: 'dip' });
  shot(A('cholera', 64) - .3, (lt, d, t) => {   // колонны людей по трассе, падают в очереди
    flat(lt, pan(d, 800, 1100, 560, 1.05, 1.0), {}, () => { AP.highway(t, { sky: 'storm', cars: 4 }); AP.ashFall(t, { n: 180, col: '230,235,240' }); for (let i = 0; i < 18; i++) { const x = 1900 - ((lt * 40 + i * 110) % 2200), fall = rnd(i, 4) > .75 ? clamp((lt - 1 - rnd(i, 5) * 2) * 2) : 0; person(x, 960 + (i % 2) * 20, 22, i % 3 ? 'staff' : 'kofi', { ph: t * .6 + i * .3, k: .6, lean: fall * 1.5, facing: -1, alpha: .9 }); } });
    pill(t, A('cholera', 64), 1e9, 420, 200, 'CHOLERA', { bg: '#7a8a2a', size: 56 }); pill(t, A('no', 64), 1e9, 900, 200, 'NO HEAT', { bg: '#2f86d8', size: 56 });
  }, { tr: 'whip', dir: 1 });
  shot(A('in', 64, 1) - .1, (lt, d, t) => { flat(lt, push(d, 960, 520, 1.3, 1.45), {}, () => { AP.towerCab(t, { sky: 'storm', light: .45, radio: 1 }); chair(960, 1200, 120); henrikSit(960, 1200, 120, { mood: 'worried', look: [0, 0] }); }); if (t > A('number', 64)) outlined("YOU'D HAVE BEEN A NUMBER", W / 2, 180, 80, { fill: '#cfd6dc', scale: spring(t, A('number', 64), 3, .4) }); }, { tr: 'cut' });
  // 65: рак, извинение
  fx(A('cancer', 65), 'hit', -4);
  shot(P0(65) - .1, (lt, d, t) => { flat(lt, push(d, 960, 520, 1.3, 1.4), {}, () => { AP.towerCab(t, { sky: 'storm', light: .45, radio: 1 }); chair(960, 1200, 120); henrikSit(960, 1200, 120, { mood: 'tired', look: [0, 4] }); }); if (t > A('cancer', 65)) outlined('CANCER', W / 2, 200, 120, { fill: UI.hot, scale: spring(t, A('cancer', 65), 3, .4) }); }, { tr: 'dip' });
  shot(A('every', 65) - .1, (lt, d, t) => {   // ночные шаги в багажном зале — это был он
    flat(lt, pan(d, 1100, 900, 600, 1.1, 1.05), {}, () => { AP.baggageHall(t, { light: .12, bags: [{ x: 1320, w: 180, h: 230, col: '#7a8088', hard: true, tag: '047', lock: true }] }); const x = 1700 - lt * 150; person(x, 1000, 40, 'henrik', { ph: t * .5, k: .6, facing: -1, lean: .1 }); darkness(.85, [{ x: x - 30, y: 820, r: 260, a: .8 }]); glow(x - 40, 840, 30, '#fff4c0', .9); });
    if (t > A('twelve', 65)) outlined('ONE AMONG 12 000', W / 2, 180, 80, { fill: UI.key, scale: spring(t, A('twelve', 65), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  shot(A("i'm", 65, 1) - .1, (lt, d, t) => { flat(lt, push(d, 960, 520, 1.3, 1.45), {}, () => { AP.towerCab(t, { sky: 'storm', light: .45, radio: 1 }); chair(960, 1200, 120); henrikSit(960, 1200, 120, { mood: 'worried', look: [4, 0] }); }); if (t > A('else', 65)) outlined('“SOMETHING ELSE…”', W / 2, 200, 80, { fill: '#9fd8ff', scale: spring(t, A('else', 65), 3, .4) }); }, { tr: 'cut' });
  // 66: не дал договорить
  fx(P0(66), 'whoosh', -2);
  shot(P0(66) - .1, (lt, d, t) => {   // герой разворачивается и уходит
    flat(lt, push(d, 960, 600, 1.1, 1.0), {}, () => { AP.towerCab(t, { sky: 'storm', light: .45, radio: 1 }); chair(500, 1000, 56); henrikSit(500, 1000, 56, { mood: 'worried', look: [8, 0], armR: [-.9 + Math.sin(t) * .1, -.4] }); hero(1100 + lt * 200, 1000, 56, { view: 'side', facing: 1, mood: 'determined', ...walkPose(t * 1.2, 1) }); });
  }, { tr: 'dip' });
  fx(A('half', 66), 'pop', -2);
  shot(A('half', 66) - .3, (lt, d, t) => { flat(lt, push(d, 960, 540, 1, 1.06), {}, () => { bg('#2e2a26'); const k = clamp((t - A('half', 66)) / .6); AP.morphineBox(lerp(960, 700, k), 520, 1.6); S.c.save(); S.c.globalAlpha = k; AP.morphineBox(lerp(960, 1300, k), 520, 1.6); S.c.restore(); }); if (t > A('kofi', 66)) pill(t, A('kofi', 66), 1e9, 1300, 760, 'FOR KOFI', { bg: '#3a5a8a', size: 50 }); }, { tr: 'whip', dir: 1 });
  for (let i = 0; i < 5; i++) fx(A('every', 66) + i * .5, 'click', -12);
  shot(A('every', 66) - .1, (lt, d, t) => {   // ночи: свет из башни мигает, герой в самолёте отворачивается
    flat(lt, push(d, 1100, 520, 1, 1.1), {}, () => { AP.apron(t, { sky: 'nightash', towerX: 1500, towerS: .8, towerSignal: Math.sin(t * 6) > 0 ? .9 : 0, facade: false }); AP.plane(t, 500, 1040, .9, { facing: 1, ash: 1, windows: .5 }); });
    outlined(['WEEK 1', 'WEEK 2', 'WEEK 3', 'WEEK 4'][Math.min(3, Math.floor(lt / (d / 4)))], 360, 180, 70, { fill: UI.key });
    if (t > A("don't", 66)) outlined('NO ANSWER', W / 2, 920, 80, { fill: UI.hot, scale: spring(t, A("don't", 66), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 67: вот почему пожалеешь
  fx(P0(67), 'mus', .55);
  shot(P0(67) - .1, (lt, d, t) => {   // сплит: герой один в салоне | Хенрик один в башне
    flat(lt, push(d, 960, 540, 1, 1.04), { hand: 1 }, () => {
      S.c.save(); S.c.beginPath(); S.c.rect(-300, -300, 1258, 1700); S.c.clip(); setCam({ x: 0, y: 120, z: -60, f: 900 }); S.c.save(); S.c.translate(-480, 0); AP.cabin(t, { warm: .4, film: 700, night: 1 }); const p = proj(0, 0, 300), R = cam.f * R0 / p[2]; hero(p[0], p[1], R, { view: 'front', mood: 'tired', legL: [-1.45, 1.5], legR: [-1.35, 1.45], lift: -R * 2.1, look: [0, 6] }); S.c.restore(); S.c.restore();
      S.c.save(); S.c.beginPath(); S.c.rect(962, -300, 1600, 1700); S.c.clip(); S.c.translate(480, 0); AP.towerCab(t, { sky: 'nightash', light: .2, radio: 1 }); chair(960, 1000, 60); henrikSit(960, 1000, 60, { mood: 'tired', look: [-6, 4] }); S.c.restore();
      S.c.fillStyle = '#000'; S.c.fillRect(956, -300, 8, 1700); });
    if (t > A('hating', 67)) outlined('…HATING HIM.', W / 2, 180, 100, { fill: UI.hot, scale: spring(t, A('hating', 67), 3, .4) });
  }, { tr: 'dip' });
}
