// Часть 1: крючок (0–3), ночь извержения (4–11), дни 1–3 (12–20).
import { W, H, R0, walkPose, sitPose, person, hall, heroAt, dogAt, personAt, flat, pan, push, headlampDark, coughLean, card,
  outlined, pill, UI, glow, darkness, puff, contactShadow, layer, hero, armTo, setCam, cam, proj, AP, spring, wobble, eIO, eOut, clamp, lerp, inv, keys, rnd, fbm1, ell, rr, rgba, mixC, S, TAU } from './kit.js';
import * as I from './info.js';
import * as PR from './props.js';
import { countUp, fmt } from '../../engine2/ui.js';
import { sparks, fire } from '../../engine2/fx.js';

let PILE1, PILE2;
export function part1(X) {
  const { A, P0, PE, AT, fx, shot, hudAt, resAt, noSubAt } = X;
  PILE1 = PILE1 || AP.bagPile(1600, 760, 3); PILE2 = PILE2 || AP.bagPile(1400, 700, 7);
  const ash = { sky: 'ash', lights: 0, board: 'cancel' };
  // ================= 0. ХУК =================
  fx(0, 'hit', -2); fx(0, 'amb:hall'); fx(0, 'mus', .35);
  shot(0, (lt, d, t) => {   // пустой терминал, герой посреди, медленный наезд, оглядывается
    hall(t, lt, d, { x: 120, y: 150, z: -250, f: 950 }, { x: 160, y: 150, z: 60, f: 1000 }, { ...ash, shop: 2600 }, () => {
      heroAt(260, 600, { view: 'front', mood: 'worried', look: [Math.sin(lt * 1.3) * 5, 0], tint: ['#2a2620', .15] });
    });
    const k = 1 - clamp((lt - 2.6) / .3); outlined('1 YEAR', W / 2, 150, 120, { scale: k * spring(lt, .05), rot: -.02 }); outlined('ALONE IN AN AIRPORT', W / 2, 270, 90, { fill: UI.key, scale: k * spring(lt, .3), rot: .015 });
  });
  hudAt(A('day', 0) - .05, 'DAY 1'); hudAt(P0(3) - .2, null);
  fx(A('empty', 0) - .15, 'whoosh', -2);
  shot(A('empty', 0) - .2, (lt, d, t) => {   // высокий общий план: ряды пустых кресел, крошечный герой
    hall(t, lt, d, { x: -200, y: 720, z: -400, f: 900, pitch: 260 }, { x: 100, y: 700, z: -250, f: 900, pitch: 260 }, { ...ash, trash: 1 }, () => {
      heroAt(260, 900, { view: 'back', mood: 'worried' }); });
    pill(t, A('empty', 0) + .1, 1e9, W / 2, 170, 'EMPTY', { bg: '#3a3d44', size: 70 });
  }, { tr: 'whip', dir: 1 });
  fx(A('forty', 0), 'riser', -6, 1.5);
  shot(A('last', 0) - .1, (lt, d, t) => {   // призраки толпы растворяются, счётчик 40 000 -> 1
    const fade = clamp((t - A('now', 0)) / .8);
    hall(t, lt, d, { x: 100, y: 160, z: -150, f: 1000 }, { x: 100, y: 160, z: -100, f: 1000 }, { ...ash, lights: lerp(1, 0, fade), board: fade < .5 ? 'delayed' : 'cancel' }, () => {
      for (let i = 0; i < 46; i++) { const X0 = -500 + rnd(i, 3) * 1100, Z0 = 350 + rnd(i, 4) * 2600, al = clamp(1 - fade * 1.6 + rnd(i, 5) * .4) * clamp(1 - fade);
        personAt(X0, Z0, ['staff', 'kofi', 'pilot', 'staff2', 'henrik'][i % 5], { alpha: al * .85, ph: (t * .8 + rnd(i, 6)) % 1, facing: rnd(i, 7) > .5 ? 1 : -1 }); }
      heroAt(160, 450, { view: 'front', mood: fade > .5 ? 'scared' : 'neutral', alpha: 1 });
    });
    if (t < A('forty', 0) - .1) return; const n = t < A('now', 0) ? countUp(t, A('forty', 0), A('people', 0), 0, 40000) : countUp(t, A('now', 0), A('just', 0) + .3, 40000, 1);
    outlined(fmt(n), W / 2, 200, 150, { fill: n > 1 ? UI.key : UI.hot, sw: .1 }); outlined(n > 1 ? 'PEOPLE' : 'PERSON', W / 2, 310, 56);
  }, { tr: 'flash' });
  fx(A('twelve', 0), 'whoosh', -3); fx(A('suitcases', 0), 'thud', -4);
  shot(A('twelve', 0) - .15, (lt, d, t) => {   // горы чемоданов, счётчик 12 000
    flat(lt, [[0, 900, 540, 1.15], [d, 1000, 520, 1.0]], {}, () => AP.baggageHall(t, { light: .55, piles: [[PILE1, -300, 900, 1.1], [PILE2, 900, 880, 1.1]] }));
    outlined(fmt(countUp(t, A('twelve', 0), A('suitcases', 0) + .4, 0, 12000)), W / 2, 200, 150, { fill: UI.key, sw: .1 }); outlined('SUITCASES', W / 2, 310, 56);
  }, { tr: 'whip', dir: 1 });
  fx(A('dog', 0), 'bark', 0); fx(A('dog', 0) + .35, 'bark', -3);
  shot(A('dog', 0) - .25, (lt, d, t) => {   // Рук выскакивает в кадр и лает
    flat(lt, [[0, 960, 600, 1.25], [d, 960, 640, 1.35]], { hits: [.25] }, () => {
      AP.terminalFacade(t, -300, 2300, 1100, { lit: 0 }); const g = S.c.createLinearGradient(0, 700, 0, 1080); g.addColorStop(0, '#8a857c'); g.addColorStop(1, '#4a4740'); S.c.fillStyle = g; S.c.fillRect(-400, 860, 2800, 400);
      const x = lerp(-200, 900, eOut(clamp(lt / .5))); AP.dog(t, x, 1010, 1.5, { pose: lt < .5 ? 'run' : 'stand', facing: 1, bark: lt > .25 && lt < .9 ? Math.abs(Math.sin(lt * 18)) : 0, wag: 1 });
    });
    pill(t, A('dog', 0) + .1, 1e9, 1300, 330, 'AND A DOG', { bg: UI.good, size: 60, rot: .03 });
  }, { tr: 'whip', dir: -1 });
  // 1: никто не придёт? Ошибаешься. Придут 4 раза.
  shot(P0(1) - .2, (lt, d, t) => {   // со спины у стекла, за стеклом пепел
    hall(t, lt, d, { x: -350, y: 160, z: 50, f: 1000, yaw: -.75 }, { x: -380, y: 160, z: 120, f: 1050, yaw: -.8 }, { ...ash, ashA: .9 }, () => {
      heroAt(-560, 520, { view: 'back', mood: 'worried' }); });
  }, { tr: 'dip' });
  fx(A('wrong', 1), 'hit', -3);
  shot(A('wrong', 1) - .2, (lt, d, t) => {   // крупно: лицо
    hall(t, lt, d, { x: 0, y: 150, z: 200, f: 1300 }, { x: 0, y: 150, z: 240, f: 1350 }, { ...ash }, () => {
      heroAt(0, 420, { view: 'front', mood: lt < .3 ? 'worried' : 'scared', look: [0, -2] }); }, );
    outlined("YOU'RE WRONG", W / 2, 170, 100, { fill: UI.hot, scale: spring(t, A('wrong', 1), 3, .4) });
  });
  fx(A('somebody', 1), 'whoosh', -4); [0, 1, 2, 3].forEach(i => fx(A('four', 1) + i * .22, 'stamp', -4));
  shot(A('somebody', 1) - .15, (lt, d, t) => {   // колонна с фарами идёт сквозь пепел
    flat(lt, pan(d, 900, 1100), {}, () => { AP.highway(t, { sky: 'nightash', cars: 0 });
      for (let i = 0; i < 4; i++) { const x = 2300 - (lt * 160 + i * 380); AP.deadCar(x, 1030, 1.1, ['#d8d4cc', '#c8231c', '#d8d4cc', '#2f4f6a'][i], i, { lit: 1, ash: .3 }); glow(x - 160, 970, 260, '#fffbe0', .5); }
      AP.ashFall(t, { n: 160, a: .5, col: '160,155,148' }); });
    for (let i = 0; i < 4; i++) { const k = spring(t, A('four', 1) + i * .22, 3, .4); if (k > 0) { S.c.save(); S.c.translate(560 + i * 270, 230); S.c.scale(k, k); S.c.fillStyle = UI.good; ell(0, 0, 80, 80); S.c.fill(); outlined(String(i + 1), 0, 4, 90, { sw: .1 }); S.c.restore(); } }
  }, { tr: 'whip', dir: 1 });
  fx(A('away', 1) - .3, 'radio', -6); fx(A('away', 1), 'hit', -5);
  shot(A('every', 1) - .2, (lt, d, t) => {   // башня ночью: в окне свет, от неё — радиоволны, кто?
    flat(lt, push(d, 960, 520, 1.0, 1.15), {}, () => { AP.apron(t, { sky: 'nightash', towerX: 960, towerS: .85, towerLit: .5, facade: false });
      for (let i = 0; i < 4; i++) { const r = ((lt * 300 + i * 160) % 640); S.c.strokeStyle = `rgba(150,255,170,${.6 * (1 - r / 640)})`; S.c.lineWidth = 5; S.c.beginPath(); S.c.arc(960, 80, r, -2.6, -.5); S.c.stroke(); } });
    outlined('WHO?', W / 2, 860, 130, { fill: UI.hot, scale: spring(t, A('away', 1) + .1, 3, .4) });
  }, { tr: 'dip' });
  // 2: чемодан 47
  fx(P0(2), 'heartbeat', -2); fx(A('fortyseven', 2), 'hit', -4);
  shot(P0(2) - .15, (lt, d, t) => {   // наезд на чемодан 047 на ленте, бирка качается
    flat(lt, [[0, 900, 620, 1.0], [d, 900, 600, 1.6]], {}, () => { AP.baggageHall(t, { light: .35, piles: [[PILE2, -200, 760, .8]], bags: [{ x: 900, w: 200, h: 270, col: '#7a8088', hard: true, tag: '047', lock: true }] });
      darkness(.6, [{ x: 900, y: 600, r: 520, a: .95 }]); });
    pill(t, A('month', 2), 1e9, 430, 200, 'MONTH 9', { bg: '#2f86d8', size: 60 });
  }, { tr: 'dip' });
  fx(A('wish', 2), 'riser', -8, 1.2);
  shot(A('wish', 2) - .2, (lt, d, t) => {   // замок дёргается, крышка чуть приоткрывается — и темнота
    flat(lt, [[0, 960, 560, 1.0], [d, 960, 560, 1.12]], { shakes: [.6] }, () => { S.c.fillStyle = '#2a2622'; S.c.fillRect(-200, -200, 2400, 1500);
      AP.suitcase(960, 980, 520, 700, { col: '#7a8088', hard: true, tag: '047', lock: true, rot: wobble(lt, .6, 8, 7) * .02 });
      darkness(clamp(.4 + lt / d * .6), [{ x: 960, y: 560, r: 600 * (1 - lt / d) + 50, a: .9 }]); });
  });
  // 3: четверг, задержка
  fx(A('delay', 3), 'flap', -3);
  shot(P0(3) - .15, (lt, d, t) => {   // табло перелистывается: ON TIME -> DELAYED
    flat(lt, push(d, 960, 540, 1, 1.08), {}, () => { S.c.fillStyle = '#0c0d10'; S.c.fillRect(-200, -200, 2400, 1500);
      AP.splitFlap(t, 960, 420, 1.2, 'THURSDAY', 'THURSDAY', 0); AP.splitFlap(t, 960, 700, 1.2, 'ON TIME', 'DELAYED', A('delay', 3) - .1); });
  }, { tr: 'flash' });
  // ================= 4–11. НОЧЬ ИЗВЕРЖЕНИЯ =================
  fx(P0(4), 'amb:crowd'); fx(P0(4), 'pa', -8);
  shot(P0(4) - .2, (lt, d, t) => {   // живой терминал: толпа, свет, герой с шарфом идёт к 32
    hall(t, lt, d, { x: 380, y: 160, z: -300, f: 950 }, { x: 330, y: 160, z: 0, f: 1000 }, { sky: 'sun', lights: 1, board: 'ontime', shop: 2600, ashA: 0, planeAsh: 0 }, () => {
      for (let i = 0; i < 30; i++) personAt(-500 + rnd(i, 3) * 1000, 500 + rnd(i, 4) * 2600, ['staff', 'kofi', 'pilot', 'staff2'][i % 4], { ph: (t * .9 + rnd(i, 6)) % 1, facing: rnd(i, 7) > .5 ? 1 : -1 });
      const wp = walkPose(t * .9, 1, 'front'); heroAt(300, 650 - lt * 40, { view: 'front', mood: 'happy', ...wp });
    });
  }, { tr: 'dip' });
  fx(A('red', 4), 'sparkle', -6);
  shot(A('red', 4) - .2, (lt, d, t) => {   // телефон: сообщение мамы; шарф
    flat(lt, push(d, 960, 540, 1.05, 1.15), {}, () => { S.c.fillStyle = '#3a3530'; S.c.fillRect(-200, -200, 2400, 1500);
      hero(560, 1500, 170, { view: 'front', mood: 'happy', tint: ['#2a2018', .1] }); PR.phone(t, 1320, 560, 1.4, .08, 'msg', { bat: .62 }); });
    pill(t, A('seventieth', 4), 1e9, 1300, 170, "MUM'S 70TH", { bg: '#c8473c', size: 54 });
  }, { tr: 'whip', dir: 1 });
  fx(A('delayed', 4), 'flap', -3);
  shot(A('then', 4) - .1, (lt, d, t) => {   // табло над 32: DELAYED
    flat(lt, push(d, 960, 540, 1, 1.1), {}, () => { S.c.fillStyle = '#121418'; S.c.fillRect(-200, -200, 2400, 1500); AP.splitFlap(t, 960, 380, 1.1, '08:05 HOME', '08:05 HOME', 0); AP.splitFlap(t, 960, 640, 1.2, 'ON TIME', 'DELAYED', A('delayed', 4) - .15); outlined('GATE 32', 960, 150, 70, { fill: UI.key }); });
  }, { tr: 'flash' });
  // 5
  fx(A('cancelled', 5), 'flap', -2); fx(A('cancelled', 5) + .3, 'groan', -6);
  shot(P0(5) - .1, (lt, d, t) => {   // DELAYED -> 2 HOURS -> CANCELLED
    flat(lt, push(d, 960, 540, 1, 1.06), {}, () => { S.c.fillStyle = '#121418'; S.c.fillRect(-200, -200, 2400, 1500);
      const a = A('two', 5), b = A('cancelled', 5); AP.splitFlap(t, 960, 540, 1.2, t < b - .2 ? 'DELAYED' : '2 HOURS', t < b - .2 ? '2 HOURS' : 'CANCELLED', t < b - .2 ? a : b - .1, { col: t > b ? '#ff5a3c' : null }); });
  });
  shot(A('and', 5) - .1, (lt, d, t) => {   // телевизоры: лава
    flat(lt, pan(d, 900, 1040, 540, 1.1, 1.0), {}, () => { S.c.fillStyle = '#26282c'; S.c.fillRect(-300, -200, 2600, 1500); PR.tv(t, 560, 480, 1.1, 'lava'); PR.tv(t, 1360, 480, 1.1, 'lava'); PR.crowd(t, 9, 200, 1800, 1000, 36, 1, 4); });
  }, { tr: 'whip', dir: 1 });
  fx(A('crack', 5), 'rumble', -4);
  shot(A('crack', 5) - .1, (lt, d, t) => {   // трещина 25 км, фонтаны лавы
    flat(lt, pan(d, 820, 1120, 540, 1.1, 1.0), { shakes: [.1, 1.4] }, () => I.laki(t, lt, clamp(lt / 1.2)));
    pill(t, A('twentyfive', 5), 1e9, W / 2, 170, '25 KM', { bg: UI.hot, size: 70 });
  }, { tr: 'whip', dir: 1 });
  shot(A('black', 5) - .2, (lt, d, t) => {   // карта: облако ползёт на тебя
    flat(lt, [[0, 960, 540, 1.0], [d, 1060, 620, 1.18]], {}, () => I.ashMap(t, clamp((t - A('black', 5) + .2) / 2.2), { pin: clamp((t - A('towards', 5)) * 2), pinT: A('towards', 5) }));
  }, { tr: 'whip', dir: 1 });
  // 6: пепел — стекло
  fx(A('volcanic', 6), 'whoosh', -4);
  shot(A('volcanic', 6) - .3, (lt, d, t) => {   // пепел под лупой
    flat(lt, push(d, 960, 540, 1, 1.12), {}, () => { S.c.fillStyle = '#5a554c'; S.c.fillRect(-200, -200, 2400, 1500); AP.ashFall(t, { n: 260, a: .8 }); PR.magnifier(t, 960, 520, 330); });
    pill(t, A('rock', 6), 1e9, 500, 200, 'ROCK', { bg: '#6a5a4a', size: 60 }); pill(t, A('glass', 6), 1e9, 1420, 200, 'GLASS', { bg: '#2f86d8', size: 60 });
    pill(t, A('dissolve', 6) - .4, 1e9, W / 2, 880, "DOESN'T BURN · DOESN'T DISSOLVE", { bg: '#3a3d44', size: 46 });
  }, { tr: 'whip', dir: 1 });
  fx(A('jet', 6), 'jet', -6); fx(A('chokes', 6), 'powerdown', -6);
  shot(A('and', 6, 0) - .2, (lt, d, t) => I.engineAsh(t, lt, clamp((t - A('swallows', 6)) / 2.2)), { tr: 'whip', dir: 1 });
  // 7: BA9
  fx(A('nineteen', 7), 'hit', -6);
  shot(A('nineteen', 7) - .2, (lt, d, t) => {   // 1982, ночь, 747 в облаке
    flat(lt, pan(d, 900, 1050), {}, () => I.ba9(t, lt, 30, { alt0: 37000, alt1: 30000, glowEng: 1 }));
    outlined('1982', 330, 170, 110, { fill: UI.key, scale: spring(t, A('nineteen', 7), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  fx(A('silent', 7), 'powerdown', -5);
  shot(A('all', 7) - .1, (lt, d, t) => {   // все 4 двигателя: значки гаснут
    flat(lt, push(d, 960, 540), {}, () => { S.c.fillStyle = '#0d1220'; S.c.fillRect(-200, -200, 2400, 1500); AP.plane(t, 960, 760, .9, { facing: 1, gear: 0, lights: 1 });
      for (let i = 0; i < 4; i++) { const off = t > A('silent', 7) + i * .25; S.c.fillStyle = off ? '#5a1a1a' : '#2a8a3a'; ell(560 + i * 270, 250, 70, 70); S.c.fill(); outlined('ENG ' + (i + 1), 560 + i * 270, 250, 34, { sw: .12 }); } });
  }, { tr: 'cut' });
  fx(A('small', 7), 'radio', -8);
  shot(A('we', 7) - .15, (lt, d, t) => {   // цитата капитана
    flat(lt, push(d, 960, 540, 1, 1.06), {}, () => { S.c.fillStyle = '#0b0e16'; S.c.fillRect(-200, -200, 2400, 1500); });
    outlined('“WE HAVE A SMALL PROBLEM.', W / 2, 400, 84, { scale: spring(t, A('we', 7), 3, .4) }); outlined('ALL FOUR ENGINES HAVE STOPPED.”', W / 2, 520, 84, { fill: UI.hot, scale: spring(t, A('all', 7, 1), 3, .4) });
    outlined('— CAPTAIN ERIC MOODY, BA 9', W / 2, 680, 44, { fill: '#9fb3c6', scale: spring(t, A('all', 7, 1) + .6, 3, .4) });
  }, { tr: 'dip' });
  fx(A('coughed', 7), 'jet', -4);
  shot(A('plane', 7) - .2, (lt, d, t) => {   // планирует 13 минут, двигатели оживают
    flat(lt, pan(d, 900, 1050), {}, () => I.ba9(t, lt, d, { alt0: 37000, alt1: 13500, glowEng: t > A('coughed', 7) }));
    outlined('13 MIN', 330, 170, 110, { fill: UI.key, scale: spring(t, A('thirteen', 7), 3, .4) });
    if (t > A('coughed', 7)) pill(t, A('coughed', 7), 1e9, W / 2, 900, 'ENGINES BACK!', { bg: UI.good, size: 64 });
  }, { tr: 'whip', dir: 1 });
  // 8: 2010
  fx(A('twenty', 8), 'whoosh', -4); fx(A('hundred', 8), 'tick', -6);
  shot(P0(8) - .15, (lt, d, t) => {   // карта Европы: пепел 2010 закрывает небо, самолётики гаснут
    flat(lt, push(d, 960, 540, 1, 1.08), {}, () => { I.ashMap(t, clamp(lt / 3) * .7, { label: true, vlabel: 'EYJAFJALLAJÖKULL' });
      for (let i = 0; i < 26; i++) { const x = 600 + rnd(i, 3) * 1200, y = 400 + rnd(i, 4) * 500, off = clamp((lt - 1 - rnd(i, 5) * 2) * 3); S.c.fillStyle = off > .5 ? '#e24a3a' : '#ffd23f'; S.c.save(); S.c.translate(x, y); S.c.rotate(rnd(i, 6) * 6); S.c.beginPath(); S.c.moveTo(16, 0); S.c.lineTo(-12, -10); S.c.lineTo(-6, 0); S.c.lineTo(-12, 10); S.c.closePath(); S.c.fill(); S.c.restore(); } });
    outlined('2010', 260, 150, 100, { fill: UI.key }); outlined(fmt(countUp(t, A('hundred', 8), A('flights', 8) + .4, 0, 100000)) + ' FLIGHTS', W / 2, 860, 76, { scale: spring(t, A('hundred', 8), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  shot(A('ten', 8) - .1, (lt, d, t) => {   // люди спят на полу аэропорта
    hall(t, lt, d, { x: 0, y: 300, z: -200, f: 1000, pitch: 120 }, { x: 60, y: 280, z: -100, f: 1000, pitch: 120 }, { sky: 'ash', lights: 1, board: 'cancel', ashA: .4 }, () => {
      for (let i = 0; i < 26; i++) { const p = proj(-500 + rnd(i, 3) * 1000, 0, 300 + rnd(i, 4) * 2000); if (p[2] < 40) continue; const s = cam.f / p[2]; S.c.fillStyle = ['#5a4a7a', '#7a3a3a', '#3a5a7a', '#6a6a3a'][i % 4]; rr(p[0] - 90 * s, p[1] - 30 * s, 180 * s, 30 * s, 12 * s); S.c.fill(); S.c.fillStyle = '#eceeea'; ell(p[0] - 100 * s, p[1] - 18 * s, 18 * s, 18 * s); S.c.fill(); } });
    outlined('10 MILLION STUCK', W / 2, 170, 90, { fill: UI.key, scale: spring(t, A('ten', 8), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 9: Лаки 1783
  fx(A('seventeen', 9), 'hit', -4); fx(A('laki', 9), 'rumble', -2);
  shot(A('seventeen', 9) - .2, (lt, d, t) => { flat(lt, pan(d, 800, 1100), { shakes: [.4] }, () => I.laki(t, lt, 1)); outlined('LAKI · 1783', W / 2, 160, 100, { fill: UI.key, scale: spring(t, A('seventeen', 9), 3, .4) }); pill(t, A('eight', 9), 1e9, W / 2, 880, '8 MONTHS', { bg: UI.hot, size: 64 }); }, { tr: 'whip', dir: 1 });
  shot(A('poisonous', 9) - .2, (lt, d, t) => { flat(lt, push(d, 960, 540, 1, 1.06), {}, () => I.ashMap(t, .3 + clamp(lt / 3) * .7, { haze: 1, vlabel: 'LAKI' }));
    ['CROPS', 'ANIMALS', 'PEOPLE'].forEach((s_, i) => pill(t, A(s_.toLowerCase(), 9), 1e9, 520 + i * 440, 880, s_ + ' DIED', { bg: i === 2 ? '#a01a14' : '#5a4a3a', size: 48, rot: (i - 1) * .03 })); }, { tr: 'whip', dir: 1 });
  fx(A('what', 9), 'hit', -4);
  shot(A('the', 9, 0) - .2, (lt, d, t) => I.whatIf(t, lt), { tr: 'dip' });
  noSubAt(A('the', 9, 0) - .2, A('everything', 9) - .2);
  // 10: никто не думает о 1783 — капсула
  fx(P0(10), 'amb:crowd');
  shot(P0(10) - .2, (lt, d, t) => {   // переполненный зал, все кресла заняты
    hall(t, lt, d, { x: 380, y: 200, z: -200, f: 950, pitch: 40 }, { x: 380, y: 190, z: 0, f: 980, pitch: 40 }, { sky: 'nightash', lights: 1, board: 'cancel', shop: 2600 }, () => {
      for (let i = 0; i < 40; i++) personAt(-480 + (i % 8) * 120, 300 + Math.floor(i / 8) * 260 + 40, ['staff', 'kofi', 'pilot', 'staff2'][i % 4], { legL: [-1.2, 1.3], legR: [-1.1, 1.2] });
      heroAt(420, 620, { view: 'front', mood: 'tired', ...walkPose(t * .8, .8, 'front') }); });
  }, { tr: 'dip' });
  shot(A('hotels', 10) - .2, (lt, d, t) => { flat(lt, push(d, 960, 540, 1.05, 1.12), {}, () => { S.c.fillStyle = '#2a2622'; S.c.fillRect(-200, -200, 2400, 1500); PR.phone(t, 960, 560, 1.7, -.05, 'hotels', { bat: .2 }); }); }, { tr: 'whip', dir: 1 });
  fx(A('pod', 10), 'thud', -8);
  shot(A('so', 10) - .1, (lt, d, t) => {   // тихая зона: капсулы, герой залезает
    flat(lt, pan(d, 900, 1000), {}, () => { S.c.fillStyle = '#1b1d24'; S.c.fillRect(-300, -200, 2600, 1500); S.c.fillStyle = '#2a2d36'; S.c.fillRect(-300, 880, 2600, 600);
      outlined('QUIET ZONE', 960, 150, 70, { fill: '#9fb3c6' }); for (let i = 0; i < 3; i++) PR.pod(t, 300 + i * 700, 900, .8, { lit: i === 1 ? 1 : 0, door: i === 1 ? clamp((lt - 1.4) * 2) : 1 });
      const k = clamp((lt - .2) / 1.2); if (k < 1) hero(lerp(1200, 1000, k), 900, 26, { view: 'side', facing: -1, mood: 'tired', ...walkPose(t, 1) }); });
  }, { tr: 'whip', dir: 1 });
  fx(A('earplugs', 10), 'pop', -2); fx(A('pill', 10), 'pop', -4); fx(A('phone', 10), 'beep', -4);
  shot(A('earplugs', 10) - .2, (lt, d, t) => {   // три предмета: беруши, таблетка, телефон 11%
    flat(lt, push(d, 960, 540), {}, () => { S.c.fillStyle = '#2a2d36'; S.c.fillRect(-200, -200, 2400, 1500);
      const k1 = spring(t, A('earplugs', 10)), k2 = spring(t, A('pill', 10)), k3 = spring(t, A('phone', 10));
      S.c.save(); S.c.translate(450, 520); S.c.scale(k1, k1); S.c.fillStyle = '#ff8a3a'; rr(-90, -40, 80, 160, 40); S.c.fill(); rr(20, -40, 80, 160, 40); S.c.fill(); S.c.restore();
      S.c.save(); S.c.translate(960, 540); S.c.scale(k2, k2); S.c.rotate(.5); S.c.fillStyle = '#fff'; rr(-90, -40, 180, 80, 40); S.c.fill(); S.c.fillStyle = '#5ab8ff'; rr(0, -40, 90, 80, [0, 40, 40, 0]); S.c.fill(); S.c.restore();
      if (k3 > 0) PR.phone(t, 1470, 540, k3 * 1.1, .06, 'bat', { bat: .11 }); });
    pill(t, A('two', 10, 0), 1e9, W / 2, 900, '2 HOURS…', { bg: '#3a3d44', size: 56 });
  });
  // 11: эвакуация в 3 ночи
  fx(P0(11), 'pa', -2); fx(P0(11), 'amb:dark');
  shot(P0(11) - .2, (lt, d, t) => {   // часы 3:00 + волны объявления
    flat(lt, push(d, 960, 540), {}, () => { S.c.fillStyle = '#0c0d12'; S.c.fillRect(-200, -200, 2400, 1500); AP.splitFlap(t, 960, 460, 1.3, '03:00', '03:00', 0);
      for (let i = 0; i < 4; i++) { const r = (lt * 260 + i * 140) % 560; S.c.strokeStyle = `rgba(255,210,63,${.6 * (1 - r / 560)})`; S.c.lineWidth = 6; S.c.beginPath(); S.c.arc(960, 460, 200 + r, 0, TAU); S.c.stroke(); } });
    pill(t, A('thirty', 11), 1e9, W / 2, 820, 'EVACUATION · 30 MIN', { bg: UI.hot, size: 56 });
  }, { tr: 'dip' });
  fx(A('staff', 11), 'steps', -6);
  shot(A('staff', 11) - .2, (lt, d, t) => {   // персонал с фонарями проходит через зал
    hall(t, lt, d, { x: 0, y: 160, z: -200, f: 1000 }, { x: 0, y: 160, z: -100, f: 1000 }, { sky: 'nightash', lights: .15, board: 'cancel' }, () => {
      const hs = []; for (let i = 0; i < 3; i++) { const z = 2200 - lt * 260 - i * 260, x = -200 + i * 200; personAt(x, z, 'staff', { ph: t * 1.1 + i * .3 }); const p = proj(x + 20, 120, z); if (p[2] > 40) hs.push(p); }
      darkness(.82, hs.map(p => ({ cone: [p[0], p[1], Math.PI / 2 + .3, 700, .25], a: .9 }))); hs.forEach(p => AP.ashFall && glow(p[0], p[1], 40, '#fff', .8)); });
  }, { tr: 'whip', dir: 1 });
  fx(A('nobody', 11), 'hit', -6);
  shot(A('nobody', 11) - .2, (lt, d, t) => {   // тихая зона тёмная, мимо проходит луч и не заходит
    flat(lt, push(d, 960, 560, 1, 1.08), {}, () => { S.c.fillStyle = '#14161c'; S.c.fillRect(-300, -200, 2600, 1500); S.c.fillStyle = '#1d2028'; S.c.fillRect(-300, 880, 2600, 600); for (let i = 0; i < 3; i++) PR.pod(t, 300 + i * 700, 900, .8, { lit: 0, door: 1 });
      darkness(.9, [{ cone: [lerp(-300, 2200, clamp(lt / d)), 300, Math.PI / 2, 900, .3], a: .7 }]); });
  });
  fx(A('sign', 11), 'knock', -6);
  shot(A('because', 11) - .1, (lt, d, t) => {   // чья-то рука вешает табличку OUT OF ORDER на твою капсулу
    flat(lt, [[0, 1000, 600, 1.2], [d, 1100, 520, 1.45]], {}, () => { S.c.fillStyle = '#1b1d24'; S.c.fillRect(-300, -200, 2600, 1500);
      const k = clamp((t - A('hung', 11)) / .5); PR.pod(t, 960, 900, 1, { lit: 0, door: 1, sign: k > .99 ? 1 : null, swing: 1 });
      if (k < .99) { const x = lerp(1600, 1200, eOut(k)), y = lerp(500, 600, k); S.c.save(); S.c.translate(x, y); S.c.fillStyle = '#ffd23f'; rr(-120, 0, 240, 90, 8); S.c.fill(); S.c.fillStyle = '#111'; S.c.font = '36px Anton'; S.c.textAlign = 'center'; S.c.fillText('OUT OF', 0, 32); S.c.fillText('ORDER', 0, 70); S.c.restore(); S.c.fillStyle = '#f0a21e'; rr(x + 100, y - 20, 300, 70, 30); S.c.fill(); }
      darkness(.55, [{ x: 1200, y: 640, r: 600, a: .8 }]); });
  });
  // ================= 12–20. ДНИ 1–3 =================
  fx(P0(12) - 1.6, 'hit', -6); fx(P0(12) - 1.6, 'amb:hall');
  shot(P0(12) - 1.7, (lt, d, t) => card(t, lt, d, null, 'DAY 1', 'MORNING'), { tr: 'dip' });
  hudAt(P0(12), 'DAY 1'); resAt(P0(12), { WATER: .8, FOOD: .6, PEOPLE: 1 });
  shot(P0(12) - .1, (lt, d, t) => {   // капсула открывается, герой выглядывает
    flat(lt, [[0, 960, 560, 1.3], [d, 960, 560, 1.15]], {}, () => { S.c.fillStyle = '#4a4740'; S.c.fillRect(-300, -200, 2600, 1500); S.c.fillStyle = '#3a3832'; S.c.fillRect(-300, 880, 2600, 600);
      const k = clamp((lt - .3) / .8); PR.pod(t, 960, 900, 1, { lit: 1, door: 1 - k, sign: 1, swing: .2 }); if (k > .5) hero(860, 820, 34, { view: 'front', mood: 'worried', look: [Math.sin(lt * 2) * 6, 0], alpha: clamp((k - .5) * 3) }); });
    outlined('SILENCE', W / 2, 160, 100, { fill: '#cfd6dc', scale: spring(t, A('silence', 12, 0), 3, .4) });
  });
  shot(A('no', 12) - .1, (lt, d, t) => {   // пустые ленты, кофе-машина, табло застыло
    hall(t, lt, d, { x: 380, y: 160, z: -200, f: 1000 }, { x: 330, y: 160, z: 50, f: 1050 }, { ...ash, board: 'cancel', trash: 1 }, () => heroAt(360, 700, { view: 'back', mood: 'worried' }));
    ['NO ANNOUNCEMENTS', 'NO SUITCASES', 'NO COFFEE'].forEach((s_, i) => { const k = ['announcements', 'rolling', 'coffee'][i]; const t0 = A(k, 12); if (t > t0) pill(t, t0, 1e9, 420 + i * 540, 180, s_, { bg: '#3a3d44', size: 40, rot: (i - 1) * .03 }); });
  }, { tr: 'whip', dir: 1 });
  shot(A('the', 12, 0) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540, 1, 1.1), {}, () => { setCam({ x: 0, y: 650, z: 1000, f: 1500 }); AP.terminalHall(t, { lights: 0, sky: 'ash', board: 'cancel', boardZ: 1500 }); }); }, { tr: 'whip', dir: 1 });
  // 13: прогулка по терминалу
  shot(P0(13) - .1, (lt, d, t) => {   // камера едет за героем мимо выходов 31, 30
    const zz = 400 + lt * 420; hall(t, lt, d, { x: 450, y: 170, z: zz - 650, f: 1000 }, { x: 450, y: 170, z: zz - 650, f: 1000 }, { ...ash, trash: 1 }, () => heroAt(380, zz, { view: 'back', mood: 'worried', ...walkPose(t * 1.1, 1, 'front') }));
  }, { tr: 'dip' });
  for (let i = 0; i < 12; i++) fx(P0(13) + i * .45, 'step', -6);
  fx(A('trays', 13), 'clank', -12); fx(A('shoe', 13), 'thud', -12);
  shot(A('food', 13) - .1, (lt, d, t) => {   // фудкорт: подносы, недопитый кофе, детский ботинок
    flat(lt, pan(d, 820, 1100, 560, 1.1, 1.0), {}, () => { S.c.fillStyle = '#5a554c'; S.c.fillRect(-300, -200, 2600, 1500); S.c.fillStyle = '#c8b48a'; S.c.fillRect(-300, 120, 2600, 90); outlined('FOOD COURT', 960, 165, 60, { fill: '#5a3a1a', shadow: false });
      for (let i = 0; i < 4; i++) { S.c.fillStyle = '#8a8478'; rr(-200 + i * 620, 640, 500, 40, 10); S.c.fill(); S.c.fillStyle = '#4a4740'; S.c.fillRect(30 + i * 620, 680, 30, 300); PR.tray(-60 + i * 620, 640, 1.1); }
      if (t > A('coffee', 13) - .3) PR.coffee(1000, 640, 1.3 * spring(t, A('coffee', 13) - .3, 3, .5)); if (t > A('shoe', 13) - .2) PR.shoe(1250, 990, 1.4 * spring(t, A('shoe', 13) - .2, 3, .5), .2); });
  }, { tr: 'whip', dir: 1 });
  fx(A('outside', 13), 'wind', -6);
  shot(A('outside', 13) - .2, (lt, d, t) => {   // за стеклом серое небо, падает «снег»
    flat(lt, push(d, 960, 520, 1, 1.18), {}, () => { AP.apron(t, { sky: 'ash', towerX: 1400, planes: [[500, .55, 1]] }); AP.ashFall(t, { n: 300, a: .85, size: 4 });
      S.c.strokeStyle = '#1a1c20'; S.c.lineWidth = 30; for (const x of [0, 640, 1280, 1920]) { S.c.beginPath(); S.c.moveTo(x, -200); S.c.lineTo(x, 1300); S.c.stroke(); } hero(960, 1250, 60, { view: 'back', tint: ['#1a1814', .3] }); });
    if (t > A("isn't", 13) - .1) outlined("IT ISN'T SNOW", W / 2, 180, 110, { fill: UI.hot, scale: spring(t, A("isn't", 13) - .1, 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 14: связь
  fx(A('signal', 14), 'beep', -4);
  shot(P0(14) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540, 1, 1.1), {}, () => { S.c.fillStyle = '#4a4740'; S.c.fillRect(-200, -200, 2400, 1500); hero(560, 1500, 170, { view: 'front', mood: 'worried' }); PR.phone(t, 1300, 540, 1.5, .06, 'nosig', { sig: 0, bat: .09 }); }); }, { tr: 'whip', dir: 1 });
  shot(A("here's", 14) - .1, (lt, d, t) => { flat(lt, push(d, 960, 520, 1, 1.05), {}, () => I.cellTower(t, lt, clamp(1 - (t - A('batteries', 14, 0)) / 3, 0, 1))); pill(t, A('few', 14), 1e9, 1430, 700, 'A FEW HOURS', { bg: UI.hot, size: 50 }); }, { tr: 'whip', dir: 1 });
  shot(A('some', 14) - .1, (lt, d, t) => {   // генератор у вышки: топливо кончилось
    flat(lt, pan(d, 900, 1000), {}, () => { AP.apron(t, { sky: 'ash', facade: false }); AP.generator(t, 960, 900, .9, { run: t < A('nobody', 14) ? 1 : 0 }); AP.ashFall(t, {}); });
    if (t > A('nobody', 14)) outlined('NOBODY IS BRINGING FUEL', W / 2, 200, 80, { fill: UI.hot, scale: spring(t, A('nobody', 14), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 15: день 2 — свет гаснет
  fx(P0(15) - 1.6, 'hit', -6);
  shot(P0(15) - 1.7, (lt, d, t) => card(t, lt, d, null, 'DAY 2'), { tr: 'dip' });
  hudAt(P0(15), 'DAY 2');
  const tOut = A('out', 15); fx(tOut - .1, 'powerdown', 0); fx(tOut, 'amb:dark');
  shot(P0(15) - .1, (lt, d, t) => {   // лампы гаснут по очереди
    const k = clamp((t - tOut) / 1.0);
    hall(t, lt, d, { x: 0, y: 170, z: -300, f: 950 }, { x: 0, y: 170, z: -150, f: 960 }, { sky: 'ash', lights: 1 - k, board: k > .6 ? 'off' : 'cancel', ashA: .5 }, () => heroAt(150, 600, { view: 'front', mood: k > .3 ? 'scared' : 'worried', look: [0, -6] }));
  });
  shot(A('an', 15) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540), {}, () => { AP.hangar(t, { light: .5 }); AP.generator(t, 960, 940, 1.1, { run: 1 }); });
    pill(t, A('two', 15), 1e9, W / 2, 200, '48 HOURS OF BACKUP', { bg: '#e8a91f', size: 56 }); }, { tr: 'whip', dir: 1 });
  fx(A('escalators', 15), 'powerdown', -8);
  shot(A('then', 15) - .1, (lt, d, t) => {   // эскалатор останавливается, табло чернеет, стеклянная пещера
    hall(t, lt, d, { x: 200, y: 420, z: -500, f: 900, pitch: 90 }, { x: 150, y: 380, z: -350, f: 920, pitch: 90 }, { sky: 'ash', lights: 0, board: 'off', ashA: .4 }, () => { heroAt(200, 900, { view: 'back', mood: 'scared' }); darkness(.55, []); });
    if (t > A('cave', 15) - .2) outlined('A CAVE MADE OF GLASS', W / 2, 180, 90, { fill: '#cfd6dc', scale: spring(t, A('cave', 15) - .2, 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // 16: просто уйди
  fx(A('walk', 16), 'whoosh', -4); fx(A('did', 16), 'hit', -3);
  shot(P0(16) - .1, (lt, d, t) => {   // герой у раздвижных дверей, за ними серая стена пепла
    flat(lt, push(d, 960, 560, 1, 1.15), {}, () => { AP.apron(t, { sky: 'ash', facade: false }); AP.ashFall(t, { n: 300, a: .9 });
      S.c.fillStyle = 'rgba(200,210,220,.18)'; S.c.fillRect(260, 100, 1400, 900); S.c.strokeStyle = '#1a1c20'; S.c.lineWidth = 24; S.c.strokeRect(260, 100, 1400, 900); S.c.beginPath(); S.c.moveTo(960, 100); S.c.lineTo(960, 1000); S.c.stroke();
      hero(960, 1080, 80, { view: 'back', tint: ['#1a1814', .25] }); });
    outlined('JUST WALK OUT?', W / 2, 160, 100, { fill: UI.key, scale: spring(t, A('just', 16), 3, .4) });
  }, { tr: 'dip' });
  // 17: день 3, выход
  fx(P0(17) - 1.6, 'hit', -6);
  shot(P0(17) - 1.7, (lt, d, t) => card(t, lt, d, null, 'DAY 3'), { tr: 'dip' });
  hudAt(P0(17), 'DAY 3'); fx(P0(17), 'amb:ashwind');
  shot(P0(17) - .1, (lt, d, t) => {   // карта: 40 км до города
    flat(lt, push(d, 960, 540, 1, 1.05), {}, () => { S.c.fillStyle = '#2a2d26'; S.c.fillRect(-200, -200, 2400, 1500); S.c.strokeStyle = '#c8c0a8'; S.c.lineWidth = 16; S.c.setLineDash([40, 30]); S.c.beginPath(); S.c.moveTo(300, 760); S.c.bezierCurveTo(800, 500, 1100, 900, 1620, 360); S.c.stroke(); S.c.setLineDash([]);
      S.c.fillStyle = '#e8402a'; ell(300, 760, 30, 30); S.c.fill(); outlined('AIRPORT', 300, 840, 50); S.c.fillStyle = '#ffd23f'; ell(1620, 360, 40, 40); S.c.fill(); outlined('CITY', 1620, 270, 60);
      const k = clamp(lt / 1.5); hero(lerp(300, 520, k), 760, 22, { view: 'side', facing: 1, ...walkPose(t * 1.4, 1) }); });
    outlined('40 KM', W / 2, 160, 120, { fill: UI.key, scale: spring(t, A('forty', 17), 3, .4) });
  }, { tr: 'dip' });
  shot(A('you', 17) - .1, (lt, d, t) => {   // футболка на лице, двери, наружу
    flat(lt, [[0, 960, 560, 1.2], [d, 960, 600, 1.0]], {}, () => { AP.apron(t, { sky: 'ash', towerX: 1600, planes: [[300, .5, 1]] }); AP.ashFall(t, { n: 260, a: .9, wind: 80 });
      const k = clamp(lt / d); const wp = walkPose(t * 1.2, 1); hero(lerp(600, 1100, k), 1000, 40, { view: 'side', facing: 1, mood: 'worried', ...wp });
      S.c.fillStyle = '#e8e2d2'; const hx = lerp(600, 1100, k) + 18, hy = 1000 - 40 * 4.95 + 14; ell(hx, hy, 22, 16); S.c.fill(); });
  }, { tr: 'whip', dir: 1 });
  for (let i = 0; i < 8; i++) fx(A('ash', 17) + i * .4, 'crunch', -6);
  shot(A('the', 17, 1) - .1, (lt, d, t) => {   // сапоги в пепле, скрип стекла
    flat(lt, push(d, 960, 700, 1.1, 1.25), {}, () => { AP.skyDraw(t, 'ash', { horizon: 500 }); AP.ashGround(560, '#9a9388');
      for (let i = 0; i < 2; i++) { const ph = (t * 1.1 + i * .5) % 1, x = 760 + i * 380 + (ph < .5 ? ph * 300 : 150), y = 760 - Math.max(0, Math.sin(ph * TAU)) * 80; S.c.fillStyle = '#6b4636'; rr(x - 90, y - 160, 180, 170, 30); S.c.fill(); S.c.fillStyle = '#4e3228'; rr(x - 100, y - 10, 220, 40, 16); S.c.fill(); if (ph > .45 && ph < .6) puff(t, t - (ph - .45) * 1.1, x, 780, { n: 12, spread: 180, color: '170,164,154', a: .5 }); }
      AP.ashFall(t, { n: 200, a: .9 }); });
    if (t > A('glass', 17) - .3) pill(t, A('glass', 17) - .3, 1e9, W / 2, 200, 'BROKEN GLASS', { bg: '#2f86d8', size: 60 });
  }, { tr: 'whip', dir: 1 });
  // 18: километры, трасса
  fx(P0(18), 'cough', -4); fx(A('two', 18), 'cough', -2);
  shot(P0(18) - .1, (lt, d, t) => {   // герой бредёт, трёт глаза, кашляет
    flat(lt, pan(d, 800, 1000, 540, 1.1, 1.15), {}, () => { AP.highway(t, { cars: 0 }); AP.ashFall(t, { n: 300, a: .9, wind: 90 });
      const cl = coughLean(lt, A('two', 18) - P0(18) + .1); hero(700 + lt * 40, 990, 44, { view: 'side', facing: 1, mood: 'tired', ...walkPose(t * .9, .7), lean: .1 + cl, armR: armTo(44, 'side', 1, [30, -44 * 4.6]) }); });
    pill(t, A('one', 18), 1e9, 400, 200, '1 KM', { bg: '#3a3d44', size: 54 }); pill(t, A('two', 18), 1e9, 760, 200, '2 KM', { bg: '#7a3a2a', size: 54 });
  }, { tr: 'dip' });
  fx(A('motorway', 18), 'wind', -4);
  shot(A('on', 18) - .1, (lt, d, t) => { flat(lt, pan(d, 600, 1400, 540, 1.05, 1.0), {}, () => { AP.highway(t, { cars: 12 }); AP.ashFall(t, { n: 200, a: .8, wind: 90 }); });
    pill(t, A('stopped', 18, 1), 1e9, W / 2, 180, 'NOT CRASHED. STOPPED.', { bg: '#3a3d44', size: 58 }); }, { tr: 'whip', dir: 1 });
  shot(A('ash', 18) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540), {}, () => { S.c.fillStyle = '#2a2622'; S.c.fillRect(-200, -200, 2400, 1500); PR.airFilter(t, 960, 540, 1.6, clamp((t - A('ash', 18)) / 2)); });
    pill(t, A('minutes', 18), 1e9, W / 2, 900, 'AIR FILTER: CLOGGED', { bg: UI.hot, size: 54 }); }, { tr: 'whip', dir: 1 });
  shot(A('nineteen', 18) - .1, (lt, d, t) => { flat(lt, pan(d, 900, 1050), {}, () => { AP.highway(t, { cars: 6, sky: 'ash' }); }); outlined('MOUNT ST. HELENS · 1980', W / 2, 170, 80, { fill: UI.key, scale: spring(t, A('nineteen', 18), 3, .4) }); }, { tr: 'whip', dir: 1 });
  // 19: заправка, кровь
  fx(A('roof', 19), 'thud', -2);
  shot(P0(19) - .1, (lt, d, t) => {   // заправка: крыша рухнула на колонки
    flat(lt, pan(d, 1100, 1300, 540, 1.1, 1.0), {}, () => { AP.highway(t, { cars: 3, station: 1300 }); AP.ashFall(t, { n: 220, a: .8 }); hero(620, 1000, 34, { view: 'side', facing: 1, mood: 'scared', look: [6, -4] }); });
    pill(t, A('three', 19), 1e9, 400, 190, '3 KM', { bg: '#a01a14', size: 54 });
  }, { tr: 'whip', dir: 1 });
  shot(A('wet', 19) - .1, (lt, d, t) => {   // мокрый пепел = бетон: груз на крыше
    flat(lt, push(d, 960, 540), {}, () => { S.c.fillStyle = '#2a2d33'; S.c.fillRect(-200, -200, 2400, 1500);
      const k = clamp((t - A('heavy', 19, 0)) / 1.2); S.c.fillStyle = '#d8d4cc'; S.c.save(); S.c.translate(960, 640); S.c.rotate(k * .25); rr(-500, -20, 1000, 40, 6); S.c.fill(); S.c.fillStyle = '#6a655c'; rr(-480, -20 - 150 * (.4 + k * .6), 960, 150 * (.4 + k * .6), 20); S.c.fill(); S.c.restore();
      S.c.strokeStyle = '#3a3d44'; S.c.lineWidth = 26; S.c.beginPath(); S.c.moveTo(560, 1080); S.c.lineTo(560, 650 + k * 80); S.c.moveTo(1360, 1080); S.c.lineTo(1360, 650 - k * 40); S.c.stroke(); });
    pill(t, A('concrete', 19), 1e9, W / 2, 220, 'WET ASH = WET CONCRETE', { bg: '#6a5a4a', size: 56 }); outlined('PINATUBO · 1991', W / 2, 900, 70, { fill: UI.key, scale: spring(t, A('nineteen', 19), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  fx(A('cough', 19), 'cough', 0); fx(A('blood', 19), 'heartbeat', -2);
  shot(A('you', 19, 0) - .1, (lt, d, t) => { flat(lt, push(d, 960, 520, 1.05, 1.15), { shakes: [.1] }, () => { AP.skyDraw(t, 'ash'); AP.ashFall(t, { n: 200 }); PR.bloodMitten(t, 960, 520, 1.6, clamp((t - A('blood', 19) + .2) / .8)); }); }, { tr: 'cut' });
  fx(A('turn', 19), 'whoosh', -4);
  shot(A('turn', 19) - .15, (lt, d, t) => {   // разворачивается и уходит обратно, к башне вдали
    flat(lt, pan(d, 1000, 900), {}, () => { AP.highway(t, { cars: 4 }); AP.ashFall(t, { n: 260, a: .9, wind: -60 }); hero(1100 - lt * 60, 1000, 40, { view: 'side', facing: -1, mood: 'tired', ...walkPose(t, .8) }); });
  }, { tr: 'whip', dir: -1 });
  // 20: правило 1
  fx(P0(20), 'amb:hall'); fx(A('rule', 20), 'pen', -4);
  shot(P0(20) - .1, (lt, d, t) => {   // герой пишет на посадочном талоне
    flat(lt, push(d, 960, 540, 1.05, 1.12), {}, () => { S.c.fillStyle = '#2e2a26'; S.c.fillRect(-200, -200, 2400, 1500); AP.boardingPass(960, 520, 1.6, -.04, 'RULE 1.\nNever go outside without\nmask + goggles.  ASH IS GLASS.', clamp((t - A('rule', 20) + .2) / (PE(20) - A('rule', 20)))); });
    outlined('RULE 1', W / 2, 140, 90, { fill: UI.key, scale: spring(t, A('rule', 20), 3, .4) });
  }, { tr: 'dip' });
}
