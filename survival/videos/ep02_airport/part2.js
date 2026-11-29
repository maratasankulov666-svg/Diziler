// Часть 2: Рук и запасы (21–26), башня и Хенрик (27–35), ток и чемоданы (36–40), Далтон (41–47).
import { W, H, R0, walkPose, person, hall, heroAt, dogAt, personAt, flat, pan, push, headlampDark, coughLean, card,
  outlined, pill, UI, glow, darkness, puff, contactShadow, hero, armTo, setCam, cam, proj, AP, spring, wobble, eIO, eOut, clamp, lerp, rnd, ell, rr, mixC, S, TAU } from './kit.js';
import * as I from './info.js';
import * as PR from './props.js';
import { countUp, fmt } from '../../engine2/ui.js';
import { drawAisle, shelfTex } from '../../engine2/store3d.js';
import { ballistic } from '../../engine2/core.js';

let PILE, PILEB, TXD;
const bg = (col) => { S.c.fillStyle = col; S.c.fillRect(-300, -300, 2600, 1700); };
export function part2(X) {
  const { A, P0, PE, AT, fx, shot, hudAt, resAt, noSubAt } = X;
  PILE = PILE || AP.bagPile(1600, 760, 11); PILEB = PILEB || AP.bagPile(1300, 640, 13);
  TXD = TXD || { L: [shelfTex('boxes', 21), shelfTex('water', 22), shelfTex('boxes', 23)], R: [shelfTex('water', 24), shelfTex('mixed', 25), shelfTex('water', 26)] };
  // ================= 21. День 4: лай, Рук =================
  fx(P0(21) - 1.6, 'hit', -6); shot(P0(21) - 1.7, (lt, d, t) => card(t, lt, d, null, 'DAY 4'), { tr: 'dip' }); hudAt(P0(21), 'DAY 4');
  fx(A('barking', 21), 'bark', -10); fx(A('barking', 21) + .5, 'bark', -12);
  shot(P0(21) - .1, (lt, d, t) => {   // тёмный коридор грузового терминала, герой с фонарём идёт на лай
    flat(lt, pan(d, 900, 1050, 540, 1.05, 1.1), {}, () => { AP.hangar(t, { light: .25 }); S.c.fillStyle = '#2d4a7a'; rr(1300, 300, 360, 520, 6); S.c.fill(); outlined('BORDER FORCE', 1480, 360, 40, { shadow: false });
      const x = 500 + lt * 140, h = hero(x, 1000, 42, { view: 'side', facing: 1, mood: 'worried', lamp: true, beam: -.05, beamLen: 900, ...walkPose(t, .8) }); headlampDark(h, -.05, 42, .88); });
    outlined('WOOF!', 1500, 250, 80, { fill: UI.key, rot: .1, scale: Math.max(spring(t, A('barking', 21), 3, .4) * (t < A('barking', 21) + .6 ? 1 : 0), spring(t, A('barking', 21) + .5, 3, .4) * (t < A('barking', 21) + 1.1 ? 1 : 0)) });
  }, { tr: 'dip' });
  shot(A('inside', 21) - .1, (lt, d, t) => {   // ряд вольеров, все пустые, кроме одного
    flat(lt, pan(d, 400, 1400, 540, 1.1, 1.0), {}, () => { AP.kennels(t, { light: .45 }); AP.dog(t, 1110, 840, .9, { pose: 'lie', facing: -1 }); });
  }, { tr: 'whip', dir: 1 });
  fx(A('rook', 21), 'bark', -4);
  shot(A('springer', 21) - .1, (lt, d, t) => {   // крупно: Рук встаёт, бирка ROOK
    flat(lt, push(d, 960, 640, 1.2, 1.4), {}, () => { AP.kennels(t, { light: .55, open: 2 }); AP.dog(t, 960, 980, 1.8, { pose: lt < 1 ? 'lie' : 'stand', facing: 1, wag: lt > 1 ? 1 : .1, look: lt > 1 ? -.3 : .2 }); });
    pill(t, A('rook', 21), 1e9, 1400, 260, 'ROOK', { bg: '#1f5fa8', size: 70 }); pill(t, A('eaten', 21), 1e9, 520, 260, '3 DAYS NO FOOD', { bg: UI.hot, size: 46 });
  }, { tr: 'whip', dir: 1 });
  fx(A('neither', 21), 'sparkle', -4);
  shot(A('neither', 21) - .2, (lt, d, t) => {   // герой присел, пёс бежит к нему, тычется носом
    flat(lt, push(d, 960, 640, 1.1, 1.25), {}, () => { AP.kennels(t, { light: .6, open: 2 }); const k = eOut(clamp(lt / .7));
      hero(1150, 1000, 46, { view: 'side', facing: -1, mood: 'happy', legL: [-.9, 1.6], legR: [-.7, 1.4], lift: -40, armR: armTo(46, 'side', 1, [70, -110], -1) });
      AP.dog(t, lerp(500, 980, k), 1010, 1.3, { pose: k < 1 ? 'run' : 'stand', facing: 1, wag: 1.4, look: -.4 }); });
  }, { tr: 'cut' });
  // ================= 22. Считаем =================
  fx(P0(22), 'amb:hall'); [0, 1, 2, 3].forEach(i => fx(A(['chocolate', 'nuts', 'crackers', 'coffee'][i], 22), 'pop', -4));
  shot(P0(22) - .1, (lt, d, t) => {   // дьюти-фри: проход в перспективе
    setCam({ x: 0, y: 150, z: -100 + lt * 160, f: 1000 }); flat(lt, push(d, 960, 540, 1.02, 1.0), {}, () => { drawAisle(t, { tex: TXD.L, texR: TXD.R, light: () => 0, amb: .55, fridge: .2, sign: { z: 700, text: 'DUTY FREE' } }); const p = proj(0, 0, 500 + lt * 160); hero(p[0], p[1], cam.f * R0 / p[2], { view: 'back', ...walkPose(t * .8, .7, 'front') }); });
    ['CHOCOLATE', 'NUTS', 'CRACKERS', 'COFFEE'].forEach((s_, i) => pill(t, A(s_.toLowerCase(), 22), 1e9, 300 + i * 440, 200 + (i % 2) * 70, s_, { bg: ['#7a4a2a', '#b08a3a', '#c8a050', '#5a3a2a'][i], size: 46, rot: (i - 1.5) * .03 }));
  }, { tr: 'dip' });
  fx(A('whisky', 22), 'clank', -8);
  shot(A('whisky', 22) - .3, (lt, d, t) => {   // стена виски: горит и чистит раны
    flat(lt, pan(d, 800, 1100, 540, 1.1, 1.0), {}, () => { bg('#2a1e14'); for (let r = 0; r < 4; r++) { S.c.fillStyle = '#5a3a24'; S.c.fillRect(-300, 300 + r * 210, 2600, 16);
      for (let i = 0; i < 22; i++) { const x = -200 + i * 115, y = 300 + r * 210; S.c.fillStyle = mixC('#8a4a10', '#d88a2a', rnd(i, r)); rr(x, y - 170, 70, 170, 12); S.c.fill(); rr(x + 24, y - 220, 22, 60, 6); S.c.fill(); S.c.fillStyle = '#efe6cc'; S.c.fillRect(x + 8, y - 120, 54, 50); } } });
    pill(t, A('burns', 22), 1e9, 620, 900, '🔥 BURNS', { bg: UI.hot, size: 56 }); pill(t, A('cleans', 22), 1e9, 1300, 900, '+ CLEANS WOUNDS', { bg: '#2f9e4f', size: 56 });
  }, { tr: 'whip', dir: 1 });
  fx(A('rotting', 22), 'flies', -10);
  shot(A('the', 22, 1) - .1, (lt, d, t) => {   // фудкорт гниёт: мухи
    flat(lt, push(d, 960, 600, 1.1, 1.2), {}, () => { bg('#4a4436'); S.c.fillStyle = '#7a7466'; rr(300, 640, 1300, 40, 10); S.c.fill(); PR.tray(700, 640, 1.6); PR.tray(1250, 640, 1.4);
      S.c.fillStyle = 'rgba(90,110,40,.6)'; ell(700, 610, 60, 18); S.c.fill(); for (let i = 0; i < 14; i++) { const a = t * (3 + rnd(i, 2) * 3) + i, r = 60 + rnd(i, 3) * 90; S.c.fillStyle = '#111'; ell(900 + Math.cos(a) * r * 2, 520 + Math.sin(a * 1.3) * r * .6, 5, 4); S.c.fill(); } });
  }, { tr: 'whip', dir: 1 });
  shot(A('water', 22) - .1, (lt, d, t) => {   // бутылки воды в холодильниках
    setCam({ x: -40, y: 150, z: 200 + lt * 80, f: 1000, yaw: -.3 }); flat(lt, push(d, 960, 540), {}, () => drawAisle(t, { tex: [shelfTex('water', 31), shelfTex('water', 32)], texR: [shelfTex('water', 33)], light: () => 0, amb: .6, fridge: .5, sign: { z: 800, text: 'DRINKS' } }));
  }, { tr: 'whip', dir: 1 });
  fx(A('seventy', 22), 'hit', -2);
  shot(A('you', 22, 1) - .1, (lt, d, t) => {   // итог: 1 человек + 1 собака = 70 дней
    flat(lt, push(d, 960, 540, 1, 1.05), {}, () => { bg('#141820'); hero(560, 860, 60, { view: 'front', mood: 'determined' }); AP.dog(t, 850, 860, 1, { pose: 'sit', facing: -1, wag: .6 }); });
    outlined(String(countUp(t, A('seventy', 22) - .3, A('days', 22) + .3, 0, 70)), 1420, 470, 300, { fill: UI.key, sw: .08 }); outlined('DAYS', 1420, 680, 110, { scale: spring(t, A('days', 22), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  resAt(A('seventy', 22), { FOOD: .45, WATER: .5 });
  // ================= 23. Бюро находок, жезлы =================
  shot(P0(23) - .1, (lt, d, t) => { flat(lt, pan(d, 800, 1100), {}, () => { PR.foundShelf(t); hero(900 + lt * 60, 1030, 44, { view: 'side', facing: 1, mood: 'determined', lamp: false, ...walkPose(t * .7, .7) }); }); outlined('70 DAYS IS NOT A PLAN', W / 2, 980, 54, { fill: UI.hot }); }, { tr: 'dip' });
  noSubAt(P0(23) - .1, A('so', 23) - .1);
  fx(A('gloves', 23), 'pop', -4); fx(A('headlamp', 23), 'click', -2); fx(A('wands', 23), 'sparkle', -2);
  shot(A('in', 23) - .1, (lt, d, t) => {   // три находки выпрыгивают из коробки
    flat(lt, push(d, 960, 560, 1.05, 1.12), {}, () => { PR.foundShelf(t); S.c.fillStyle = 'rgba(0,0,0,.45)'; S.c.fillRect(-300, -200, 2600, 1500);
      const k1 = spring(t, A('gloves', 23)), k2 = spring(t, A('headlamp', 23)), k3 = spring(t, A('wands', 23));
      if (k1 > 0) { S.c.save(); S.c.translate(420, 560); S.c.scale(k1, k1); S.c.fillStyle = '#3a3d44'; ell(-50, 0, 70, 100); S.c.fill(); ell(60, 10, 70, 100); S.c.fill(); S.c.restore(); }
      if (k2 > 0) { S.c.save(); S.c.translate(960, 560); S.c.scale(k2, k2); S.c.strokeStyle = '#2a2b26'; S.c.lineWidth = 22; S.c.beginPath(); S.c.ellipse(0, 0, 150, 90, 0, 0, TAU); S.c.stroke(); S.c.fillStyle = '#ffe9a0'; ell(0, -90, 50, 40); S.c.fill(); S.c.restore(); if (t > A('works', 23)) glow(960, 470, 400, '#fff2c0', .8); }
      if (k3 > 0) { AP.wand(1400, 720, 1.5 * k3, -.3, 1); AP.wand(1560, 720, 1.5 * k3, .3, 1); } });
  }, { tr: 'whip', dir: 1 });
  fx(A('matter', 23), 'hit', -2);
  shot(A('you', 23, 0) - .1, (lt, d, t) => {   // кладёт жезлы в рюкзак, медленный наезд — «они пригодятся»
    flat(lt, push(d, 960, 520, 1.1, 1.3), {}, () => { PR.foundShelf(t); hero(960, 1100, 80, { view: 'back', mood: 'neutral', armR: armTo(80, 'front', 1, [60, -80 * 3.6]), lamp: true }); AP.wand(1020, 700 + clamp(lt / 1.4) * 120, 1.1, .2, 1); });
    if (t > A('matter', 23)) outlined('REMEMBER THEM', W / 2, 170, 90, { fill: '#ff8a1a', scale: spring(t, A('matter', 23), 3, .4) });
  }, { tr: 'cut' });
  // ================= 24. День 5: плёнка =================
  fx(P0(24) - 1.6, 'hit', -6); shot(P0(24) - 1.7, (lt, d, t) => card(t, lt, d, null, 'DAY 5'), { tr: 'dip' }); hudAt(P0(24), 'DAY 5');
  fx(A('roll', 24), 'cart', -4); fx(A('wrap', 24), 'film', -2);
  shot(P0(24) - .1, (lt, d, t) => {   // машина упаковки багажа, герой катит её
    flat(lt, pan(d, 800, 1150, 560, 1.05, 1.0), {}, () => { bg('#5a564e'); S.c.fillStyle = '#3e3b35'; S.c.fillRect(-300, 900, 2600, 500); const x = 700 + clamp(lt - .8) * 260;
      PR.wrapMachine(x, 980, 1.1, t * 8); hero(x + 280, 980, 40, { view: 'side', facing: -1, mood: 'determined', ...walkPose(t, lt > .8 ? .8 : 0), armR: armTo(40, 'side', 1, [-60, -40 * 3], -1) }); });
    pill(t, A('wraps', 24), 1e9, W / 2, 170, 'SECURE WRAP', { bg: '#2f6a8a', size: 58 });
  }, { tr: 'dip' });
  shot(A('you', 24) - .1, (lt, d, t) => {   // плёнка растягивается по окнам и креслам
    hall(t, lt, d, { x: 200, y: 170, z: -100, f: 1000 }, { x: 150, y: 170, z: 0, f: 1000 }, { sky: 'ash', lights: 0, board: 'off', wrap: t > A('everything', 24), wrapGlass: t > A('windows', 24) }, () => {
      const p1 = proj(-650, 700, 300), p2 = proj(650, 0, 300); PR.filmSheet(p1[0], p1[1], p2[0], p2[1], clamp((t - A('wrap', 24)) / 2.5), t);
      heroAt(lerp(-500, 400, clamp((t - A('wrap', 24)) / 2.5)), 420, { view: 'side', facing: 1, ...walkPose(t * 1.2, .9), armL: [-1.3, -.3], armR: [1.2, .3] }); });
    ['SEATS', 'WINDOWS', 'EVERY GAP'].forEach((s_, i) => { const t0 = A(['seats', 'windows', 'every'][i], 24); pill(t, t0, 1e9, 460 + i * 500, 190, s_, { bg: '#3a6a8a', size: 46 }); });
  }, { tr: 'whip', dir: 1 });
  resAt(A('clean', 24), { AIR: 1 });
  shot(A('a', 24, 0) - .1, (lt, d, t) => {   // чистая комната: снаружи пепел бьётся о плёнку
    flat(lt, push(d, 960, 540, 1, 1.06), {}, () => { AP.apron(t, { sky: 'ash', facade: false, towerX: 1500 }); AP.ashFall(t, { n: 320, a: .9, wind: 120 }); S.c.fillStyle = 'rgba(220,232,245,.3)'; S.c.fillRect(-300, -200, 2600, 1500);
      S.c.strokeStyle = 'rgba(255,255,255,.4)'; S.c.lineWidth = 3; for (let i = 0; i < 16; i++) { S.c.beginPath(); S.c.moveTo(i * 140, -100); S.c.bezierCurveTo(i * 140 + 60, 300, i * 140 - 40, 700, i * 140 + 20, 1200); S.c.stroke(); }
      hero(960, 1060, 70, { view: 'front', mood: 'relieved' }); AP.dog(t, 1250, 1060, 1.2, { pose: 'lie', facing: -1 }); });
    outlined('CLEAN ROOM', W / 2, 160, 100, { fill: UI.good, scale: spring(t, A('clean', 24), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // ================= 25. День 6: багажный зал =================
  fx(P0(25) - 1.6, 'hit', -6); shot(P0(25) - 1.7, (lt, d, t) => card(t, lt, d, null, 'DAY 6'), { tr: 'dip' }); hudAt(P0(25), 'DAY 6');
  fx(A('doors', 25), 'door', -2);
  shot(P0(25) - .1, (lt, d, t) => {   // двери раздвигаются — за ними горы чемоданов
    flat(lt, [[0, 960, 540, 1.25], [d, 960, 520, 1.0]], {}, () => { AP.baggageHall(t, { light: .6, piles: [[PILE, -340, 900, 1.15], [PILEB, 860, 880, 1.15]] });
      const k = eOut(clamp((t - A('doors', 25)) / 1.2)); S.c.fillStyle = '#2a2c30'; S.c.fillRect(-300, -200, 1260 - 1260 * k, 1500); S.c.fillRect(960 + 1260 * k, -200, 1400, 1500); hero(960, 1150, 70, { view: 'back' }); });
    outlined(fmt(countUp(t, A('twelve', 25), A('suitcases', 25) + .4, 0, 12000)), W / 2, 170, 140, { fill: UI.key, sw: .1, alpha: t > A('twelve', 25) ? 1 : 0 });
  }, { tr: 'dip' });
  shot(A('every', 25) - .1, (lt, d, t) => {   // камера ползёт вверх по горе чемоданов до потолка
    flat(lt, [[0, 960, 900, 1.4], [d, 960, 380, 1.1]], {}, () => AP.baggageHall(t, { light: .55, piles: [[PILE, -340, 940, 1.3], [PILEB, 780, 940, 1.4], [PILE, 200, 700, 1.0]] }));
    if (t > A("strangers'", 25)) outlined("12 000 STRANGERS' LIVES", W / 2, 960, 64, { scale: spring(t, A("strangers'", 25), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  fx(A('rook', 25), 'sniff', -4);
  shot(A('rook', 25) - .15, (lt, d, t) => {   // Рук носом в пол бежит вдоль ленты
    flat(lt, pan(d, 500, 1300, 600, 1.15, 1.1), {}, () => { AP.baggageHall(t, { light: .55, piles: [[PILEB, -300, 760, .8]], bags: [{ x: 300, w: 120, h: 170, col: '#2f4f7a' }, { x: 700, w: 150, h: 190, col: '#7a2f3a', hard: 1 }, { x: 1320, w: 180, h: 230, col: '#7a8088', hard: true, tag: '047', lock: true }, { x: 1800, w: 130, h: 160, col: '#3c6a4a' }] });
      AP.dog(t, 200 + lt * 500, 1000, 1.1, { pose: 'sniff', facing: 1, ph: t * 2 }); hero(lt * 300, 1000, 40, { view: 'side', facing: 1, ...walkPose(t, .8) }); });
  }, { tr: 'whip', dir: 1 });
  fx(A('stops', 25), 'hit', -6); fx(A('sits', 25), 'thud', -14);
  shot(A('then', 25) - .1, (lt, d, t) => {   // остановился у одного, сел и не уходит
    flat(lt, push(d, 1250, 640, 1.2, 1.45), {}, () => { AP.baggageHall(t, { light: .5, bags: [{ x: 1320, w: 180, h: 230, col: '#7a8088', hard: true, tag: '047', lock: true }] }); AP.dog(t, 1180, 1000, 1.2, { pose: t > A('sits', 25) ? 'sit' : 'stand', facing: 1, look: -.4, wag: .2 }); });
  }, { tr: 'cut' });
  fx(A('locked', 25), 'clank', -6); fx(A('zero', 25), 'hit', -2);
  shot(A('a', 25, 0) - .1, (lt, d, t) => {   // бирка 047, замок
    flat(lt, push(d, 960, 520, 1, 1.15), {}, () => { bg('#3a3530'); AP.suitcase(960, 1040, 560, 760, { col: '#7a8088', hard: 1, tag: '047', lock: 1, rot: wobble(t, A('locked', 25), 9, 6) * .01 }); });
    pill(t, A('locked', 25), 1e9, 520, 240, 'LOCKED', { bg: UI.hot, size: 60 }); if (t > A('zero', 25)) outlined('047', 1450, 480, 200, { fill: UI.key, scale: spring(t, A('zero', 25), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 26: вопрос
  shot(P0(26) - .2, (lt, d, t) => { flat(lt, push(d, 960, 540, 1, 1.04), {}, () => PR.commentQ(t, lt, 'YOU CAN OPEN 3 SUITCASES.\nWHAT DO YOU HOPE TO FIND?')); }, { tr: 'dip' });
  noSubAt(P0(26) - .2, PE(26));
  // ================= 27–28. Сигнал из башни =================
  fx(P0(27), 'amb:night'); fx(P0(27), 'mus', .4);
  const sosT = A('three', 27, 0) - .3;
  shot(P0(27) - .2, (lt, d, t) => {   // ночь, из окна 32-го: башня мигает SOS
    flat(lt, push(d, 1100, 500, 1, 1.12), {}, () => { AP.apron(t, { sky: 'nightash', towerX: 1150, towerS: .9, towerSignal: AP.sosLight(Math.max(0, t - sosT) % 7) * 1.2, facade: false, planes: [[300, .45, 1]] });
      S.c.fillStyle = 'rgba(220,232,245,.15)'; S.c.fillRect(-300, -200, 2600, 1500); hero(500, 1120, 70, { view: 'back', tint: ['#060a1c', .4] }); });
    const u = Math.max(0, t - sosT); const seq = '...---...'; let s_ = ''; let tt = 0; for (const ch of seq) { const dd = ch === '.' ? .25 : .75; if (u > tt) s_ += ch === '.' ? '•' : '—'; tt += dd + .25; } outlined(s_, W / 2, 170, 110, { fill: UI.key, sw: .1 });
  }, { tr: 'dip' });
  fx(A('help', 27), 'hit', -6);
  shot(A('somebody', 27) - .1, (lt, d, t) => { flat(lt, push(d, 960, 400, 1.3, 1.6), {}, () => AP.apron(t, { sky: 'nightash', towerX: 960, towerS: 1.0, towerSignal: AP.sosLight((t * 1.3) % 7), facade: false })); outlined('HELP?', 600, 640, 90, { fill: '#fff', scale: spring(t, A('help', 27), 3, .4) }); if (t > A('offering', 27)) outlined('…OR AN OFFER?', 1350, 760, 70, { fill: UI.key, scale: spring(t, A('offering', 27), 3, .4) }); }, { tr: 'whip', dir: 1 });
  fx(A('answer', 28), 'click', -2); fx(A('answer', 28) + .4, 'click', -4);
  shot(P0(28) - .1, (lt, d, t) => {   // герой отвечает фонарём: луч мигает в стекле
    flat(lt, push(d, 900, 520, 1.15, 1.25), {}, () => { AP.apron(t, { sky: 'nightash', towerX: 1500, towerS: .7, towerSignal: .6 * (Math.sin(t * 8) > 0), facade: false }); S.c.fillStyle = 'rgba(220,232,245,.15)'; S.c.fillRect(-300, -200, 2600, 1500);
      const on = Math.floor(lt * 3) % 2 === 0; const h = hero(800, 1100, 64, { view: 'side', facing: 1, mood: 'determined', lamp: on, beam: on ? -.25 : null, beamLen: 1400 }); darkness(.55, on ? [{ cone: [h.lamp[0], h.lamp[1], -.25, 1400, .25], a: .8 }] : []); });
  }, { tr: 'whip', dir: 1 });
  fx(A('morning', 28), 'amb:ashwind'); for (let i = 0; i < 6; i++) fx(A('morning', 28) + i * .45, 'crunch', -8);
  shot(A('in', 28) - .1, (lt, d, t) => {   // утро: в маске по перрону к башне
    flat(lt, pan(d, 800, 1000), {}, () => { AP.apron(t, { sky: 'ash', towerX: 1500, towerS: .9, planes: [[200, .45, 1]] }); AP.ashFall(t, { n: 200 });
      const x = 500 + lt * 120; hero(x, 1010, 40, { view: 'side', facing: 1, mood: 'determined', ...walkPose(t, .8) }); AP.gearOn(S.c, x + 10, 1010, 40, { mask: true, goggles: true }); AP.dog(t, x - 120, 1010, .7, { pose: 'walk', facing: 1, ph: t * 1.6 }); });
  }, { tr: 'dip' });
  fx(A('locked', 28), 'knock', -2); fx(A('locked', 28) + .3, 'knock', -4); fx(A('crackles', 28), 'radio', -2);
  shot(A('the', 28, 2) - .1, (lt, d, t) => {   // дверь башни заперта, домофон трещит
    flat(lt, push(d, 960, 560, 1.05, 1.15), { shakes: [A('locked', 28) - (A('the', 28, 2) - .1)] }, () => { bg('#8a857c'); S.c.fillStyle = '#5a5e66'; rr(560, 200, 600, 900, 10); S.c.fill(); S.c.strokeStyle = '#2a2d33'; S.c.lineWidth = 8; S.c.stroke(); S.c.fillStyle = '#c9a94a'; ell(1100, 640, 24, 24); S.c.fill();
      outlined('TOWER · STAFF ONLY', 860, 280, 46, { fill: '#fff' }); PR.intercom(t, 1420, 560, 1.2, t > A('crackles', 28) ? 1 : 0); AP.ashCap(560, 1160, 200, 14, 2); });
  }, { tr: 'whip', dir: 1 });
  // 29: Хенрик по домофону
  shot(P0(29) - .1, (lt, d, t) => {   // крупно домофон, герой слушает
    flat(lt, push(d, 960, 560, 1.1, 1.2), {}, () => { bg('#8a857c'); PR.intercom(t, 1300, 560, 1.6, 1); hero(600, 1200, 110, { view: 'side', facing: 1, mood: 'worried', look: [8, 0] }); AP.gearOn(S.c, 610, 1200, 110, { mask: true }); });
    pill(t, A('henrik', 29), 1e9, 1300, 180, 'HENRIK', { bg: '#6a6f78', size: 64 }); pill(t, A('air', 29), 1e9, 1300, 290, 'AIR TRAFFIC CONTROLLER', { bg: '#2f86d8', size: 40 });
  }, { tr: 'dip' });
  // 30: ночь извержения в башне — 11 самолётов
  fx(A('stayed', 30), 'jet', -6);
  shot(A('sixtyfour', 30) - .5, (lt, d, t) => {   // кабина башни ночью, силуэт с наушниками у окна
    flat(lt, push(d, 960, 520, 1, 1.1), {}, () => { AP.towerCab(t, { sky: 'nightash', light: .25, radio: 1, radioAt: [1400, 760, 1] }); person(800, 920, 44, 'henrik', { armR: [2.4, .6], look: [6, 0] }); S.c.fillStyle = '#16181d'; ell(800 - 44 * .9, 920 - 44 * 4.95, 12, 18); S.c.fill(); });
    pill(t, A('sixtyfour', 30), 1e9, 560, 200, '64 YEARS OLD', { bg: '#6a6f78', size: 50 });
  }, { tr: 'dip' });
  for (let i = 0; i < 11; i++) fx(A('eleven', 30) - 2 + i * .25, 'tick', -6);
  shot(A('on', 30) - .1, (lt, d, t) => {   // самолёты взлетают один за другим в тёмное облако, счётчик 11
    flat(lt, pan(d, 900, 1100), {}, () => { AP.apron(t, { sky: 'night', facade: false, runway: 1 });
      for (let i = 0; i < 4; i++) { const ph = ((lt * .5 + i * .25) % 1); AP.plane(t, -200 + ph * 2600, 820 - ph * ph * 700, .35, { facing: 1, gear: 0, lights: 1, landing: .6, lift: 0, pitch: -.2 }); }
      const g = S.c.createLinearGradient(0, -300, 0, 500); g.addColorStop(0, 'rgba(20,16,14,.95)'); g.addColorStop(1, 'rgba(20,16,14,0)'); S.c.fillStyle = g; S.c.fillRect(-400, -300, 2800, 800); });
    outlined(String(countUp(t, A('on', 30), A('eleven', 30) + .2, 0, 11)) + ' PLANES OUT', W / 2, 900, 90, { fill: UI.key });
  }, { tr: 'whip', dir: 1 });
  fx(A('buses', 30), 'engine', -10);
  shot(A('by', 30) - .1, (lt, d, t) => {   // автобусы уезжают, задние огни тают
    flat(lt, pan(d, 1100, 900), {}, () => { AP.highway(t, { sky: 'nightash', cars: 0 }); for (let i = 0; i < 3; i++) { const x = 1700 - lt * 300 - i * 460; S.c.fillStyle = '#d8d4cc'; rr(x - 220, 920, 440, 150, 16); S.c.fill(); S.c.fillStyle = '#2a3440'; for (let k = 0; k < 6; k++) { rr(x - 200 + k * 68, 940, 56, 50, 6); S.c.fill(); } glow(x + 220, 1040, 90, '#ff2a20', .9); } AP.ashFall(t, { n: 160, a: .4, col: '120,116,110' }); });
    pill(t, A('gone', 30), 1e9, W / 2, 200, 'BUSES: GONE', { bg: UI.hot, size: 60 });
  }, { tr: 'whip', dir: 1 });
  fx(A('coughs', 30), 'cough_old', -6);
  shot(A('he', 30, 2) - .1, (lt, d, t) => {   // закрытая дверь: «не открывал месяцами»
    flat(lt, push(d, 960, 540, 1, 1.12), {}, () => { bg('#7a756c'); S.c.fillStyle = '#5a5e66'; rr(560, 160, 800, 1000, 10); S.c.fill(); S.c.strokeStyle = '#2a2d33'; S.c.lineWidth = 8; S.c.stroke(); S.c.fillStyle = '#2a2d33'; rr(900, 560, 140, 50, 10); S.c.fill(); S.c.fillStyle = '#c9a94a'; ell(1280, 640, 24, 24); S.c.fill(); AP.dog(t, 600, 1020, 1, { pose: 'sit', facing: 1, look: -.4 }); });
    ['NOT THAT DAY', 'NOT FOR MONTHS'].forEach((s_, i) => { const t0 = A(i ? 'months' : 'that', 30, 0); if (t > t0) outlined(s_, W / 2, 200 + i * 120, 80, { fill: i ? UI.hot : '#fff', scale: spring(t, t0, 3, .4) }); });
  }, { tr: 'whip', dir: 1 });
  // 31: правила 2 и 3
  fx(A('rule', 31), 'stamp', -2);
  shot(P0(31) - .1, (lt, d, t) => {   // правило 2: не пить дождь и снег
    flat(lt, push(d, 960, 540, 1, 1.06), {}, () => { AP.skyDraw(t, 'storm'); AP.ashFall(t, { n: 260, a: .9 }); AP.ashGround(900); hero(900, 1000, 60, { view: 'front', mood: 'worried', armR: armTo(60, 'front', 1, [80, -60 * 3.2]) }); S.c.fillStyle = '#d8dde2'; rr(960, 760, 70, 80, 10); S.c.fill(); });
    AP.boardingPass(1450, 300, .75, .05, 'RULE 2.\nNever drink rain.\nNever melt the snow.', clamp((t - A('rule', 31)) / 2));
  }, { tr: 'dip' });
  shot(A('volcanoes', 31) - .1, (lt, d, t) => {   // овцы 1783 падают
    flat(lt, pan(d, 900, 1050), {}, () => { AP.skyDraw(t, 'dusk', { horizon: 800 }); S.c.fillStyle = '#6a7a4a'; S.c.fillRect(-300, 760, 2600, 600); S.c.fillStyle = 'rgba(120,100,60,.35)'; S.c.fillRect(-300, -300, 2600, 1700);
      for (let i = 0; i < 8; i++) PR.sheep(t, 200 + i * 230, 880 + (i % 2) * 70, 1, clamp((t - A('poisoned', 31) - i * .25) * 1.5)); });
    pill(t, A('fluorine', 31), 1e9, 560, 200, 'FLUORINE', { bg: '#7a8a2a', size: 60 }); outlined('ICELAND · 1783', 1350, 200, 70, { fill: UI.key, scale: spring(t, A('seventeen', 31), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  fx(A('rule', 31, 1), 'stamp', -2);
  shot(A('rule', 31, 1) - .1, (lt, d, t) => {   // правило 3: звук мотора — круг 5 км, в темноте фигуры
    flat(lt, push(d, 960, 540, 1, 1.05), {}, () => { bg('#0a0c10'); I.airportMap(t, lt, {}); S.c.fillStyle = 'rgba(0,0,0,.4)'; S.c.fillRect(-300, -200, 2600, 1500);
      for (let i = 0; i < 4; i++) { const r = ((lt * 260 + i * 160) % 640); S.c.strokeStyle = `rgba(255,140,60,${.7 * (1 - r / 640)})`; S.c.lineWidth = 6; S.c.beginPath(); S.c.arc(1100, 560, r, 0, TAU); S.c.stroke(); }
      if (t > A('friendly', 31) - .5) for (let i = 0; i < 5; i++) { const a = i * 1.25 + .4; person(1100 + Math.cos(a) * 640, 560 + Math.sin(a) * 420 + 60, 16, 'shape', { alpha: clamp((t - A('friendly', 31) + .5) * 2) }); } });
    AP.boardingPass(420, 220, .6, -.05, 'RULE 3.\nNo engines at night.', clamp((t - A('rule', 31, 1)) / 1.5));
    pill(t, A('five', 31), 1e9, 1100, 960, 'SOUND CARRIES 5 KM', { bg: UI.hot, size: 48 });
  }, { tr: 'whip', dir: 1 });
  // 32: алфавит, вопрос про радио
  [0, 1, 2, 3].forEach(i => fx(A(['alpha', 'bravo', 'charlie', 'delta'][i], 32), 'pop', -2));
  shot(A('alpha', 32) - .3, (lt, d, t) => { flat(lt, push(d, 960, 540, 1, 1.04), {}, () => { S.c.fillStyle = '#121820'; S.c.fillRect(-300, -300, 2600, 1700); ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA'].forEach((wd, i) => { const k = spring(t, A(wd.toLowerCase(), 32), 3, .45), x = 260 + i * 470; if (k <= 0) return; S.c.save(); S.c.translate(x, 540); S.c.scale(k, k); S.c.fillStyle = ['#2f86d8', '#e8a91f', '#2f9e4f', '#c8312b'][i]; rr(-200, -220, 400, 440, 30); S.c.fill(); outlined(wd[0], 0, -50, 230, { sw: .08 }); outlined(wd, 0, 140, 64, { sw: .1 }); S.c.restore(); }); }); }, { tr: 'dip' });
  fx(A('radio', 32), 'hit', -6);
  shot(A('and', 32, 0) - .1, (lt, d, t) => {   // рация в башне (снизу, сквозь стекло): что с ней?
    flat(lt, push(d, 1000, 520, 1, 1.15), {}, () => { AP.towerCab(t, { sky: 'ash', light: .3, radio: 0, radioAt: [1000, 820, 1.6] }); });
    if (t > A('quiet', 32)) outlined('…', W / 2, 200, 140, { fill: '#fff', scale: spring(t, A('quiet', 32), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 33: «мертва»
  fx(A('dead', 33), 'hit', -4);
  shot(P0(33) - .2, (lt, d, t) => { flat(lt, [[0, 960, 260, 1.4], [d, 960, 220, 1.55]], {}, () => AP.apron(t, { sky: 'ash', towerX: 960, towerS: 1.0, antenna: .35, facade: false })); outlined('DEAD?', W / 2, 860, 120, { fill: UI.hot, scale: spring(t, A('dead', 33), 3, .4) }); }, { tr: 'whip', dir: 1 });
  // 34–35: про чемодан
  shot(P0(34) - .1, (lt, d, t) => { flat(lt, push(d, 960, 560, 1.1, 1.18), {}, () => { bg('#8a857c'); PR.intercom(t, 1300, 560, 1.6, 0); hero(600, 1200, 110, { view: 'side', facing: 1, mood: 'neutral', look: [8, 0] }); AP.dog(t, 330, 1150, 1.2, { pose: 'sit', facing: 1 }); }); if (t > A('longer', 34)) outlined('…………', W / 2, 200, 120, { scale: spring(t, A('longer', 34), 3, .4) }); }, { tr: 'dip' });
  fx(A('leave', 35), 'heartbeat', -2); fx(A('reason', 35), 'hit', -4);
  shot(P0(35) - .2, (lt, d, t) => {   // тёмный багажный зал, 047 в одиночестве, медленный наезд
    flat(lt, [[0, 1320, 760, 1.0], [d, 1320, 760, 1.4]], {}, () => { AP.baggageHall(t, { light: .2, piles: [[PILEB, -300, 760, .8]], bags: [{ x: 1320, w: 180, h: 230, col: '#7a8088', hard: true, tag: '047', lock: true }] }); darkness(.75, [{ x: 1320, y: 760, r: 420, a: .9 }]); });
    if (t > A('lost', 35)) outlined('SOME BAGS ARE LOST FOR A REASON', W / 2, 200, 70, { fill: '#cfd6dc', scale: spring(t, A('lost', 35), 3, .4) });
  }, { tr: 'dip' });
  noSubAt(A('lost', 35), PE(35) + .5);
  // ================= 36–38. Ток =================
  fx(P0(36) - 1.6, 'hit', -6); shot(P0(36) - 1.7, (lt, d, t) => card(t, lt, d, null, 'WEEK 3'), { tr: 'dip' }); hudAt(P0(36), 'DAY 21'); resAt(P0(36), { HEAT: .2 });
  fx(P0(36), 'wind', -4);
  shot(P0(36) - .1, (lt, d, t) => {   // холод: иней, пар изо рта
    hall(t, lt, d, { x: 100, y: 150, z: 100, f: 1200 }, { x: 100, y: 150, z: 160, f: 1250 }, { sky: 'storm', lights: 0, board: 'off', wrap: 1, ashA: .9 }, () => { const h = heroAt(100, 420, { view: 'front', mood: 'tired', armL: [-.9, -1.6], armR: [.9, 1.6], lean: Math.sin(t * 30) * .01 }); if (h) puff(t, t - (t % 1.6), h.head[0] + 10, h.head[1] + 30, { n: 8, spread: 80, up: .3, life: 1.6, size: 18, color: '235,240,250', a: .5, drag: 1.4, g: -10, seed: 3, dir: Math.PI / 2 - .3, cone: .6 }); });
    AP.ashFall(t, { n: 80, a: .3, col: '240,245,255', speed: 20 });
  }, { tr: 'dip' });
  fx(A('fuel', 36), 'whoosh', -2);
  shot(A('and', 36) - .1, (lt, d, t) => { flat(lt, pan(d, 500, 1500, 540, 1.1, 1.0), {}, () => AP.fuelFarm(t, {})); if (t > A('millions', 36)) outlined('MILLIONS OF LITRES', W / 2, 160, 100, { fill: UI.key, scale: spring(t, A('millions', 36), 3, .4) }); }, { tr: 'whip', dir: 1 });
  shot(A("here's", 37) - .1, (lt, d, t) => I.oneFuel(t, lt), { tr: 'whip', dir: 1 });
  fx(A('fill', 37), 'pour', -4); fx(A('pull', 37), 'cord', -2);
  shot(A('you', 37, 0) - .1, (lt, d, t) => {   // ангар: заливает топливо, дёргает шнур
    flat(lt, push(d, 960, 640, 1.0, 1.1), {}, () => { AP.hangar(t, { light: .45 }); AP.generator(t, 960, 980, 1.1, { run: 0 });
      const fill = t > A('fill', 37) && t < A('pull', 37); const pull = t > A('pull', 37);
      if (fill) { PR.jerrycan(780, 640, 1.1, -1.2); S.c.strokeStyle = 'rgba(230,200,110,.8)'; S.c.lineWidth = 10; S.c.beginPath(); S.c.moveTo(700, 610); S.c.quadraticCurveTo(720, 650, 740, 690); S.c.stroke(); }
      const pk = pull ? clamp((t - A('pull', 37)) / .35) : 0; hero(560, 1000, 50, { view: 'side', facing: 1, mood: 'determined', lean: -pk * .2, armR: armTo(50, 'side', 1, [lerp(260, 40, pk), -50 * 2.8]) });
      if (pull) { S.c.strokeStyle = '#111'; S.c.lineWidth = 4; S.c.beginPath(); S.c.moveTo(lerp(820, 600, pk), 860); S.c.lineTo(760, 830); S.c.stroke(); } });
  }, { tr: 'whip', dir: 1 });
  const tRoar = A('roars', 38); fx(A('coughs', 38), 'engine_start', 0); fx(tRoar, 'amb:gen'); fx(tRoar, 'hit', -6); fx(A('barks', 38), 'bark', -2);
  shot(P0(38) - .1, (lt, d, t) => {   // кашляет, ревёт, трясётся
    flat(lt, push(d, 960, 640, 1.1, 1.2), { shakes: [tRoar - P0(38) + .1] }, () => { AP.hangar(t, { light: t > tRoar ? .75 : .4 }); AP.generator(t, 960, 980, 1.2, { run: t > A('coughs', 38) ? (t > tRoar ? 1 : .4) : 0 }); if (t < tRoar && t > A('coughs', 38)) puff(t, A('coughs', 38), 760, 600, { n: 20, spread: 300, color: '40,38,36', a: .7 }); });
  }, { tr: 'cut' });
  resAt(A('light', 38), { HEAT: .7 });
  shot(A('and', 38) - .1, (lt, d, t) => {   // свет у 32: лампа, обогреватель, чайник, Рук лает на генератор
    flat(lt, pan(d, 900, 1000, 560, 1.1, 1.05), {}, () => { bg('#2a2622'); S.c.fillStyle = '#3a3530'; S.c.fillRect(-300, 900, 2600, 500); glow(700, 400, 900, '#ffd890', .5);
      PR.heater(t, 400, 960, 1.1, spring(t, A('heater', 38))); PR.kettle(t, 760, 960, 1, t > A('kettle', 38) ? 1 : 0); S.c.strokeStyle = '#2a2d33'; S.c.lineWidth = 8; S.c.beginPath(); S.c.moveTo(1100, 300); S.c.lineTo(1100, 400); S.c.stroke(); S.c.fillStyle = '#ffe9b0'; ell(1100, 430, 40, 40); S.c.fill(); glow(1100, 430, 400 * spring(t, A('lamp', 38)), '#fff2c0', .8);
      AP.dog(t, 1500, 960, 1.2, { pose: 'stand', facing: 1, bark: t > A('barks', 38) ? Math.abs(Math.sin(t * 9)) : 0 }); AP.generator(t, 2050, 960, .6, { run: 1 }); });
    if (t > A('one', 38, 0)) outlined('LIGHT', W / 2, 160, 120, { fill: UI.key, scale: spring(t, A('light', 38), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 39: чемоданы
  fx(P0(39), 'zip', -2);
  shot(P0(39) - .1, (lt, d, t) => { flat(lt, push(d, 960, 560, 1, 1.08), {}, () => { AP.baggageHall(t, { light: .65, piles: [[PILE, -200, 880, 1]] }); for (let i = 0; i < 4; i++) AP.suitcase(500 + i * 320, 1000, 180, 220, { col: AP.BAGCOL[i * 3], hard: i % 2, rot: i === 1 ? -1.4 : 0 }); hero(900, 1000, 44, { view: 'front', mood: 'neutral', legL: [-.9, 1.6], legR: [-.7, 1.4], lift: -40 }); }); }, { tr: 'dip' });
  fx(A('coat', 39), 'pop', -4);
  shot(A('a', 39, 0) - .1, (lt, d, t) => { flat(lt, push(d, 960, 560, 1.05, 1.12), {}, () => { bg('#3a3530'); S.c.save(); S.c.translate(960, 560); S.c.scale(spring(t, A('winter', 39)), spring(t, A('winter', 39))); S.c.fillStyle = '#2a4a6a'; rr(-260, -340, 520, 680, 60); S.c.fill(); S.c.fillStyle = '#e8e2d2'; S.c.fillRect(-12, -340, 24, 680); S.c.restore(); }); pill(t, A('exact', 39), 1e9, W / 2, 940, 'YOUR EXACT SIZE', { bg: UI.good, size: 54 }); }, { tr: 'whip', dir: 1 });
  shot(A('antibiotics', 39) - .1, (lt, d, t) => { flat(lt, push(d, 960, 560, 1.05, 1.1), {}, () => { bg('#4a3a44'); S.c.fillStyle = '#d88aa8'; rr(560, 380, 800, 440, 80); S.c.fill(); S.c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { rr(680 + i * 200, 300 - spring(t, A('antibiotics', 39) + i * .15) * 120, 120, 200, 20); S.c.fill(); S.c.fillStyle = '#c8312b'; S.c.fillRect(680 + i * 200, 360 - spring(t, A('antibiotics', 39) + i * .15) * 120, 120, 40); S.c.fillStyle = '#fff'; } }); pill(t, A('antibiotics', 39), 1e9, W / 2, 940, 'ANTIBIOTICS', { bg: '#2f9e4f', size: 56 }); }, { tr: 'whip', dir: 1 });
  shot(A('letter', 39) - .3, (lt, d, t) => { flat(lt, push(d, 960, 540, 1, 1.1), {}, () => { bg('#2e2a26'); PR.letter(960, 540, 1.3, -.04, clamp(lt / 2.2)); }); }, { tr: 'whip', dir: 1 });
  fx(A('drawing', 39), 'hit', -10);
  shot(A('drawing', 39) - .3, (lt, d, t) => { flat(lt, push(d, 960, 540, 1, 1.12), {}, () => { bg('#2e2a26'); PR.drawing(960, 520, 1.6, .03); }); }, { tr: 'whip', dir: 1 });
  shot(A('you', 39, 1) - .1, (lt, d, t) => {   // герой сидит неподвижно, рисунок в руках
    flat(lt, push(d, 960, 620, 1.0, 1.1), { hand: 1 }, () => { AP.baggageHall(t, { light: .3, piles: [[PILEB, -200, 860, 1]] }); hero(960, 1000, 60, { view: 'front', mood: 'tired', legL: [-1.45, 1.5], legR: [-1.35, 1.45], lift: -56, armL: armTo(60, 'front', -1, [-30, -60 * 2.4]), armR: armTo(60, 'front', 1, [30, -60 * 2.4]) }); S.c.fillStyle = '#fbf8f0'; rr(900, 800, 120, 80, 4); S.c.fill(); AP.dog(t, 1250, 1000, 1, { pose: 'lie', facing: -1 }); darkness(.5, [{ x: 960, y: 760, r: 500, a: .9 }]); });
  }, { tr: 'dip' });
  // 40: 047 остаётся, ночные шаги
  shot(P0(40) - .1, (lt, d, t) => { flat(lt, pan(d, 900, 1200, 640, 1.2, 1.25), {}, () => { AP.baggageHall(t, { light: .5, bags: [{ x: 1320, w: 180, h: 230, col: '#7a8088', hard: true, tag: '047', lock: true }] }); const x = 400 + lt * 220; hero(x, 1000, 42, { view: 'side', facing: 1, ...walkPose(t, .8) }); AP.dog(t, 1180, 1000, 1.1, { pose: 'sit', facing: 1, look: -.3 }); }); }, { tr: 'dip' });
  fx(A('growls', 40), 'growl', -2); fx(A('walking', 40), 'steps', -14);
  shot(A('and', 40, 0) - .1, (lt, d, t) => {   // ночь: Рук рычит в темноту, далеко между горами бродит огонёк
    flat(lt, push(d, 960, 600, 1.05, 1.15), {}, () => { AP.baggageHall(t, { light: .12, piles: [[PILE, -300, 900, 1.1], [PILEB, 900, 880, 1.1]] }); AP.dog(t, 500, 1020, 1.3, { pose: 'stand', facing: 1, look: .1, wag: 0 });
      const lx = 1400 + Math.sin(t * .7) * 200, ly = 650 + Math.sin(t * 1.3) * 20; darkness(.9, [{ x: 500, y: 960, r: 260, a: .7 }, { x: lx, y: ly, r: 120, a: .8 }]); glow(lx, ly, 30, '#fff4c0', .8); });
    outlined('GRRR…', 520, 760, 60, { fill: '#cfd6dc', scale: spring(t, A('growls', 40), 3, .4), rot: -.05 });
  }, { tr: 'dip' });
  // ================= 41–47. Далтон =================
  fx(A('day', 41) - .2, 'hit', -6);
  shot(P0(41) - .1, (lt, d, t) => { flat(lt, push(d, 960, 600, 1, 1.05), {}, () => { AP.apron(t, { sky: 'ash', facade: false, towerX: 1600 }); AP.generator(t, 760, 1000, .8, { run: 1 }); S.c.fillStyle = '#ffd23f'; ell(1300, 260, 80, 80); S.c.fill(); outlined('DAYLIGHT ONLY', 1300, 400, 54, { fill: UI.key }); }); }, { tr: 'dip' });
  hudAt(A('day', 41), 'DAY 30'); fx(A('figures', 41), 'amb:ashwind');
  shot(A('day', 41) - .2, (lt, d, t) => {   // по перрону идут фигуры в масках с ломами
    flat(lt, [[0, 1200, 600, 1.3], [d, 1000, 560, 1.05]], {}, () => { AP.apron(t, { sky: 'ash', facade: false, towerX: 300, planes: [[1700, .45, -1]] }); AP.ashFall(t, { n: 220 });
      for (let i = 0; i < 6; i++) { const x = 1900 - lt * 110 - i * 110 + (i % 2) * 40, y = 1000 + (i % 3) * 20; person(x, y, 32, i ? (i % 2 ? 'staff' : 'staff2') : 'dalton', { ph: t * 1.1 + i * .3, facing: -1, mask: true, goggles: true, armR: i % 2 ? [.6, .3] : undefined });
        if (i % 2) { S.c.strokeStyle = '#3a3d44'; S.c.lineWidth = 8; S.c.beginPath(); S.c.moveTo(x - 30, y - 32 * 3); S.c.lineTo(x - 60, y - 32 * 6); S.c.stroke(); } } });
    ['MASKS', 'GOGGLES', 'METAL BARS'].forEach((s_, i) => { const t0 = A(['masks', 'goggles', 'metal'][i], 41); pill(t, t0, 1e9, 400 + i * 520, 200, s_, { bg: i === 2 ? UI.hot : '#3a3d44', size: 48 }); });
  }, { tr: 'whip', dir: 1 });
  shot(A('and', 41, 0) - .1, (lt, d, t) => {   // герой за стеклом пятится, Рук рядом
    hall(t, lt, d, { x: -300, y: 150, z: 200, f: 1300, yaw: -.6 }, { x: -320, y: 150, z: 230, f: 1350, yaw: -.62 }, { sky: 'ash', lights: .4, board: 'off', wrap: 1 }, () => { heroAt(-560, 520, { view: 'side', facing: -1, mood: 'scared', lean: -.08 }); dogAt(-520, 450, { pose: 'stand', facing: -1, bark: Math.abs(Math.sin(t * 9)) * .8 }); });
  }, { tr: 'cut' });
  fx(A('lowers', 42), 'cloth', -4);
  shot(P0(42) - .1, (lt, d, t) => {   // Далтон снимает маску: борода, спокойные глаза
    flat(lt, push(d, 960, 520, 1.25, 1.35), {}, () => { AP.apron(t, { sky: 'ash', facade: false }); const k = clamp((t - A('lowers', 42)) / .5); person(960, 1300, 90, 'dalton', { mask: k < .5, goggles: false, armR: k < 1 ? [2.6 - k, .6] : [.15, 0], mood: 'neutral' }); });
    pill(t, A('dalton', 42), 1e9, 1450, 220, 'DALTON', { bg: '#e8c51e', fg: '#111', size: 66 }); pill(t, A('airport', 42), 1e9, 1450, 330, 'SECURITY CHIEF', { bg: '#3a3d44', size: 44 });
  }, { tr: 'whip', dir: 1 });
  shot(A('twelve', 42) - .1, (lt, d, t) => {   // здание кухни бортового питания + 12 человек
    flat(lt, pan(d, 900, 1100), {}, () => { AP.apron(t, { sky: 'ash', facade: false }); AP.cateringBuilding(t, 1200, 860, 1.0); for (let i = 0; i < 12; i++) person(200 + i * 70, 1000 + (i % 2) * 30, 22, i % 2 ? 'staff' : 'staff2', { mask: true }); });
    outlined('+12', 560, 240, 140, { fill: UI.key, scale: spring(t, A('twelve', 42), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  fx(A('freezers', 42), 'hum_off', -6);
  shot(A('freezers', 42) - .2, (lt, d, t) => {   // морозилки: тысячи порций, без тока, капает
    flat(lt, pan(d, 800, 1100, 560, 1.05, 1.0), {}, () => { bg('#2a2e34'); for (let i = 0; i < 5; i++) PR.freezer(t, 160 + i * 420, 1000, .9, { open: i % 2 === 0, drip: t > A('no', 42) }); });
    if (t > A('no', 42)) outlined('NO POWER', W / 2, 160, 110, { fill: UI.hot, scale: spring(t, A('no', 42), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 43: предложение
  shot(P0(43) - .1, (lt, d, t) => {   // Далтон говорит; герой слушает (двое в кадре)
    flat(lt, push(d, 960, 600, 1.05, 1.12), {}, () => { AP.apron(t, { sky: 'ash', facade: false, towerX: 1700 }); person(1250, 1040, 50, 'dalton', { facing: -1, armR: [.4 + Math.sin(t * 2) * .2, -.6] }); hero(700, 1040, 50, { view: 'side', facing: 1, mood: 'worried' }); AP.dog(t, 500, 1040, .8, { pose: 'sit', facing: 1 }); });
    if (t > A('fuel', 43)) outlined('FUEL', 620, 200, 100, { fill: '#e8c86a', scale: spring(t, A('fuel', 43), 3, .4) }); if (t > A('food', 43, 1)) outlined('⇄  FOOD', 1150, 200, 100, { fill: UI.good, scale: spring(t, A('food', 43, 1), 3, .4) });
  }, { tr: 'dip' });
  fx(A('hurt', 43), 'hit', -6);
  shot(A('nobody', 43) - .1, (lt, d, t) => { flat(lt, push(d, 1100, 520, 1.3, 1.45), {}, () => { AP.apron(t, { sky: 'ash', facade: false }); person(1250, 1300, 100, 'dalton', { facing: -1, armR: [.2, 0] }); S.c.strokeStyle = '#3a3d44'; S.c.lineWidth = 16; S.c.beginPath(); S.c.moveTo(1500, 1100); S.c.lineTo(1560, 700); S.c.stroke(); }); }, { tr: 'cut' });
  // 44: сделка — 1 становится 13
  fx(A('thirteen', 44), 'stamp', -2);
  shot(P0(44) - .1, (lt, d, t) => {   // рукопожатие
    flat(lt, push(d, 960, 600, 1.1, 1.2), {}, () => { AP.apron(t, { sky: 'ash', facade: false }); const k = clamp(lt / .8); person(1100, 1040, 60, 'dalton', { facing: -1, armR: [lerp(.2, -1.3, k), -.2] }); hero(800, 1040, 60, { view: 'side', facing: 1, mood: 'neutral', armR: armTo(60, 'side', 1, [lerp(20, 110, k), -60 * 2.9]) }); });
  }, { tr: 'dip' });
  resAt(A('thirteen', 44), { PEOPLE: 13, FOOD: .85 });
  shot(A('the', 44, 0) - .1, (lt, d, t) => { flat(lt, push(d, 960, 560, 1, 1.05), {}, () => { AP.apron(t, { sky: 'ash', facade: false, towerX: 1700 }); hero(500, 1020, 34, { view: 'front', mood: 'neutral' }); for (let i = 0; i < 12; i++) person(650 + i * 90, 1020 + (i % 2) * 14, 30, i ? (i % 2 ? 'staff' : 'staff2') : 'dalton', {}); });
    outlined(t < A('thirteen', 44) ? '1' : String(countUp(t, A('thirteen', 44), A('thirteen', 44) + .6, 1, 13)), W / 2, 300, 260, { fill: UI.key, sw: .08 }); outlined('PEOPLE', W / 2, 470, 70); }, { tr: 'whip', dir: 1 });
  // 45: могила Марко
  fx(P0(45), 'mus', .5);
  shot(P0(45) - .1, (lt, d, t) => {   // газон у парковки: крест из тележки
    flat(lt, push(d, 960, 600, 1.0, 1.15), {}, () => { AP.apron(t, { sky: 'ash', facade: false }); PR.cross(1100, 1000, 1.3, 'MARCO'); person(600, 1020, 40, 'dalton', { mood: 'neutral', look: [6, 2] }); hero(400, 1020, 40, { view: 'side', facing: 1, mood: 'worried' }); AP.ashFall(t, { n: 120 }); });
  }, { tr: 'dip' });
  shot(A('on', 45) - .1, (lt, d, t) => {   // день 9: Марко уходит в серую мглу, тает
    flat(lt, pan(d, 900, 1100), {}, () => { AP.highway(t, { cars: 3 }); const x = 500 + lt * 120; person(x, 1000, 34, 'staff', { ph: t * .8, alpha: clamp(1 - (lt - 1.5) / 1.5), mask: true }); S.c.fillStyle = 'rgba(150,145,138,' + clamp(lt / 3) * .7 + ')'; S.c.fillRect(-300, -200, 2600, 1500); });
    pill(t, A('nine', 45), 1e9, 400, 200, 'DAY 9', { bg: '#3a3d44', size: 56 }); pill(t, A('six', 45), 1e9, 1500, 200, '6 KM', { bg: '#a01a14', size: 56 });
  }, { tr: 'whip', dir: 1 });
  // 46
  shot(P0(46) - .1, (lt, d, t) => { flat(lt, push(d, 960, 520, 1.2, 1.3), {}, () => { AP.apron(t, { sky: 'ash', facade: false }); PR.cross(1500, 1100, 1.0, 'MARCO'); person(900, 1300, 100, 'dalton', { mood: 'neutral', look: [-4, 0] }); }); if (t > A("don't", 46) - .1) outlined("DON'T.", W / 2, 200, 120, { fill: UI.hot, scale: spring(t, A("don't", 46), 3, .4) }); }, { tr: 'whip', dir: 1 });
  // 47: «кто-то ещё?» — первая ложь
  fx(A('anybody', 47), 'heartbeat', -2);
  shot(P0(47) - .1, (lt, d, t) => { flat(lt, push(d, 960, 520, 1.2, 1.35), {}, () => { AP.apron(t, { sky: 'ash', facade: false }); person(1300, 1350, 110, 'dalton', { facing: -1, look: [-6, 0] }); hero(600, 1350, 110, { view: 'side', facing: 1, mood: 'worried' }); }); if (t > A('anybody', 47)) outlined('ANYBODY ELSE HERE?', W / 2, 180, 90, { scale: spring(t, A('anybody', 47), 3, .4) }); }, { tr: 'dip' });
  shot(A('you', 47, 0) - .1, (lt, d, t) => { flat(lt, push(d, 960, 380, 1.1, 1.3), {}, () => AP.apron(t, { sky: 'ash', facade: false, towerX: 960, towerS: 1.0, towerLit: .3 })); }, { tr: 'whip', dir: 1 });
  fx(A('no', 47), 'hit', -4); fx(A('first', 47), 'stamp', 0);
  shot(A('no', 47) - .2, (lt, d, t) => {   // «Нет. Только я.» — штамп LIE #1
    flat(lt, push(d, 960, 560, 1.3, 1.45), {}, () => { AP.apron(t, { sky: 'ash', facade: false }); hero(960, 1450, 140, { view: 'front', mood: 'neutral', look: [-6, 0] }); });
    if (t > A('first', 47)) { const k = spring(t, A('first', 47), 3, .5); S.c.save(); S.c.translate(1400, 300); S.c.rotate(-.15); S.c.scale(3 - 2 * k, 3 - 2 * k); S.c.globalAlpha = clamp(k * 2); S.c.strokeStyle = '#d0201a'; S.c.lineWidth = 12; rr(-230, -80, 460, 160, 16); S.c.stroke(); outlined('LIE #1', 0, 0, 100, { fill: '#d0201a', stroke: '#fff', sw: .06, shadow: false }); S.c.restore(); }
    if (t > A('remember', 47)) outlined('REMEMBER IT.', W / 2, 920, 80, { fill: UI.key, scale: spring(t, A('remember', 47), 3, .4) });
  }, { tr: 'cut' });
}
