// Часть 2 (абзацы 30–52): мороз, компост, обрушение крыши, угарный газ, город, вышка SOS, Мила и Томас. Правила: engine2/RULES.md.
// Время планов — только через A()/P0()/PE()/AT(). Карточки перед абзацами 30, 40, 47: начинаются в PE(n-1)+0.2, идут до P0(n).
import { W, H, TAU, S, clamp, lerp, eIO, eOut, rnd, ell, spring, glow, darkness, contactShadow, puff, sparks, shards, snow, motes, flat, pan, push, hero,
  outlined, pill, UI, DOUT, DIN, DUI, DC, card, walkPose, closeUp } from './kit.js';
import * as P from './props2.js';

const clamp01 = v => clamp(v, 0, 1);
const cmix = (a, b, u) => { const r = {}; for (const k in a) r[k] = lerp(a[k], b[k], u); return r; };
const dolly = (lt, d, a, b) => cmix(a, b, eIO(clamp01(lt / d)));
const CAM = (x, y, z, yaw = 0, pitch = 0, f = 1000) => ({ x, y, z, yaw, pitch, f });
const jolt = (lt, ts, a = 16) => { let dx = 0, dy = 0; for (const h of ts) { const x = lt - h; if (x >= 0 && x < .6) { const e = Math.exp(-x * 8) * a; dx += Math.sin(x * 83 + h) * e; dy += Math.cos(x * 71 + h) * e; } } S.c.translate(dx, dy); };
const gh = (t, o) => DIN.greenhouse(t, o);
// актёры в 3D-комнатах: масштаб людей DC = R/36, R = f*27/z
const H3 = (X, Z, o = {}) => ({ X, Z, draw: p => hero(p.x, p.y, p.R, { view: 'back', mood: 'worried', lamp: false, ...o }) });
const DCp = (who, X, Z, o = {}) => ({ X, Z, draw: p => DC[who](p.x, p.y, p.R / 36, { shadow: .6, ...o }) });
const phz = dz => dz / 119;                     // фаза шага по пути в см (длина двойного шага ≈ 4.4 R, R = 27 см)
const HL = (X, Z, k = .9, y = 150) => ({ x: X, y, z: Z, k, col: [.98, .92, .78], s: 230 });   // свет фонаря героя в комнате
const steps = (fx, t0, n, dt, g = -9) => { for (let i = 0; i < n; i++) fx(t0 + i * dt, 'step', g - (i % 2) * 1.5); };

export function part2(X) {
  const { A, P0, PE, AT, fx, shot, resAt, noSubAt } = X;
  const p = P0;
  const sh = (t0, fn, o) => shot(t0, (lt, d, t) => fn(lt, d, t, a => a - t0), o);
  const HUD = o => { const day = o.day ?? 60; return { day, temp: day >= 140 ? -38 : day >= 120 ? -35 : day >= 77 ? -30 : -20, lamps: 12, people: 2, ...o }; };
  const cardAt = (pn, top, big, sub) => { const a = PE(pn - 1) + .2, b = p(pn); noSubAt(a, b); resAt(a, null); fx(a, 'hit', -5); fx(a + .1, 'riser', -14);
    shot(a, (lt, d, t) => card(t, lt, d, top, big, sub), { tr: 'dip' }); };

  // ================= 30. Месяц 2: −20, три теплицы гибнут, лист рассыпается =================
  cardAt(30, 'THE DARK', 'MONTH 2', null);
  resAt(p(30), HUD({ day: 60, temp: -20 }));
  fx(p(30), 'amb:wind'); fx(p(30), 'mus', .45);
  sh(p(30), (lt, d, t, r) => DUI.thermo(lt, { temps: [-12, -20, -20] }));
  fx(p(30) + .8, 'wind', -8); fx(p(30) + 2.7, 'tick', -8);
  sh(A('night', 30) - .3, (lt, d, t, r) => {   // питомник ночью: гаснут/промерзают теплицы 2–4
    const die = r(A('die', 30)), dead = lt > die;
    flat(lt, push(d, 960, 520, 1.04, 1.2), { hits: [die], shakes: [die] }, () => {
      DOUT.nursery(t, { lit: 1, sky: 'black', dead: dead ? [2, 3, 4] : [], snowN: 160, actors: [] });
      if (lt > die && lt < die + .5) glow(960, 560, 900, '#bfe4ff', .35 * (1 - (lt - die) / .5)); });
  });
  fx(A('die', 30), 'powerdown', -6); fx(A('die', 30) + .3, 'groan', -12); fx(A('die', 30) + .1, 'glass', -14);
  sh(A('morning', 30) - .2, (lt, d, t, r) => {   // мёрзлые томаты в мёртвой теплице; герой входит с фонарём
    const z = lerp(60, 620, eIO(clamp01(lt / (d - .2))));
    gh(t, { view: 'wide', cam: dolly(lt, d, CAM(0, 150, -520, 0, 0, 760), CAM(0, 150, -330, 0, 0, 880)), lamps: 0, plants: 'tomato', state: 'dead', frost: .95, wrap: 0, amb: .8,
      lights: [HL(0, z + 80, .9)], actors: [H3(0, z, { lamp: true, walk: phz(z), ...walkPose(phz(z), .9) })] });
  });
  steps(fx, A('morning', 30), 6, .5); fx(A('morning', 30), 'amb:calm');
  sh(A('green', 30) - .6, (lt, d, t, r) => {   // крупно: кусты как зелёное стекло
    gh(t, { view: 'bed', cam: dolly(lt, d, CAM(-30, 135, 180, .62, 40, 1150), CAM(-30, 130, 300, .55, 30, 1200)), lamps: 0, plants: 'tomato', state: 'dead', frost: 1, amb: 1,
      lights: [{ x: -120, y: 150, z: 440, k: 1.3, col: [.82, .96, 1], s: 150 }, HL(-60, 360, .5)] });
  });
  fx(A('glass', 30), 'sparkle', -8);
  const tb = () => Math.max(1.7, A('shatters', 30) - (A('touch', 30) - .3) - .05);
  sh(A('touch', 30) - .3, (lt, d, t, r) => flat(lt, push(d, 960, 540, 1.0, 1.08), { hits: [tb()], shakes: [tb()], shake: 6 }, () => P.leafMacro(t, lt, tb())));
  fx(A('touch', 30) + .2, 'step', -18); fx(A('shatters', 30) - .05, 'glass', -2); fx(A('shatters', 30) - .05, 'hit', -9);

  // ================= 31. Агнес переносит всё в теплицу №1 =================
  resAt(p(31), HUD({ day: 61 }));
  fx(p(31), 'amb:calm');
  sh(p(31), (lt, d, t, r) => {   // Агнес и герой несут ящики вглубь (спиной)
    const z = lerp(380, 900, eIO(clamp01(lt / d))), zh = z - 190;
    gh(t, { view: 'aisle', cam: dolly(lt, d, CAM(0, 150, -300), CAM(0, 150, -150)), lamps: 12, plants: 'seedling', state: 'healthy', wrap: .3, frost: .3,
      actors: [DCp('agnes', 0, z, { back: true, walk: phz(z), carry: undefined }), H3(35, zh, { walk: phz(zh), ...walkPose(phz(zh), .9) })] });
  });
  steps(fx, p(31) + .2, 7, .43, -10);
  sh(A('bubble', 31) - .3, (lt, d, t, r) => {   // пупырчатая плёнка наползает на стекло
    const k = eIO(clamp01(lt / (d - .6)));
    gh(t, { view: 'low', cam: dolly(lt, d, CAM(-60, 140, 150, .85, 10, 1000), CAM(-60, 140, 150, .98, 10, 1000)), lamps: 12, plants: 'seedling', wrap: k, frost: .45, barrels: false,
      actors: [DCp('agnes', 255, 700, { facing: 1, armR: [2.6, .2], armL: [2.5, .1], mood: 'determined' })] });
  });
  for (let i = 0; i < 6; i++) fx(A('bubble', 31) + .2 + i * .22, 'pop', -12);
  fx(A('bubble', 31), 'crunch', -10);
  sh(A('barrels', 31) - .3, (lt, d, t, r) => {   // чёрные бочки у стен
    gh(t, { view: 'wide', cam: dolly(lt, d, CAM(-20, 150, -480, 0, 0, 780), CAM(20, 150, -300, 0, 0, 800)), lamps: 12, plants: 'mixed', wrap: 1, frost: .4, barrels: true,
      actors: [DCp('agnes', 0, 600, { back: true }), H3(60, 450, { mood: 'determined' })] });
  });
  fx(A('barrels', 31), 'clank', -8); fx(A('barrels', 31) + .8, 'pour', -10);
  sh(A('corner', 31) - .2, (lt, d, t, r) => {   // куча компоста «с машину»
    gh(t, { view: 'compost', cam: dolly(lt, d, CAM(70, 130, 2500, -.36, 0, 1000), CAM(40, 130, 2720, -.3, 0, 1000)), lamps: 12, plants: 'kale', wrap: 1, compost: true, barrels: true, steam: .8,
      actors: [H3(-70, 3130, { view: 'back' })] });
  });
  fx(A('corner', 31), 'thud', -8);

  // ================= 32. Компост греет =================
  resAt(p(32), HUD({ day: 61 }));
  sh(p(32), (lt, d, t, r) => P.bacteria(t, lt));
  fx(p(32), 'amb:calm'); fx(p(32) + .5, 'rumble', -20);
  sh(A('turn', 32) - .2, (lt, d, t, r) => {   // герой ворочает кучу вилами
    const sw = Math.sin(lt * 3.2) * .5;
    const fork = (c, [x, y], R) => { c.save(); c.translate(x, y); c.rotate(.5 + sw * .4); c.strokeStyle = '#7a5a34'; c.lineWidth = R * .12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-R * .5, R * .6); c.lineTo(R * 3.4, -R * 2.8); c.stroke(); c.strokeStyle = '#8a8e96'; c.lineWidth = R * .1; for (const o of [-.2, 0, .2]) { c.beginPath(); c.moveTo(R * 3.3 + o * R, -R * 2.7 + o * R * .2); c.lineTo(R * 3.9 + o * R, -R * 3.5 + o * R * .2); c.stroke(); } c.restore(); };
    gh(t, { view: 'compost', cam: dolly(lt, d, CAM(60, 125, 2600, -.34, 0, 1000), CAM(20, 125, 2720, -.3, 0, 1100)), lamps: 12, plants: 'kale', wrap: 1, compost: true, barrels: true, steam: 1,
      actors: [{ X: -60, Z: 3150, draw: pp => hero(pp.x, pp.y, pp.R, { view: 'side', facing: -1, mood: 'determined', lamp: false, armR: [1.0 + sw, -.2], armL: [.9 + sw, -.2], lean: .08 * sw, propR: fork }) }] });
    puff(t, p(32) + 0, 1000, 600, { n: 0 });
  });
  for (let i = 0; i < 5; i++) fx(A('turn', 32) + .3 + i * .9, 'crunch', -9);
  sh(A('sixty', 32) - .5, (lt, d, t, r) => DUI.thermo(lt + .6, { mode: 'compost' }));
  fx(A('sixty', 32) - .2, 'riser', -14); fx(A('sixty', 32) + .9, 'ping', -8);
  sh(A('rotting', 32) - .6, (lt, d, t, r) => {   // Агнес греет руки у кучи
    gh(t, { view: 'compost', cam: dolly(lt, d, CAM(40, 125, 2700, -.3, 0, 1100), CAM(10, 125, 2750, -.28, 0, 1200)), lamps: 12, plants: 'kale', wrap: 1, compost: true, barrels: true, steam: 1,
      lights: [{ x: 60, y: 90, z: 2700, k: .7, col: [1, .55, .25], s: 140 }],
      actors: [DCp('agnes', -70, 3150, { facing: -1, armR: [1.45, -.3], armL: [1.35, -.2], mood: 'happy' })] });
  });
  fx(A('rotting', 32) - .4, 'sparkle', -14);

  // ================= 33. Посадки и грибы =================
  resAt(p(33), HUD({ day: 62 }));
  sh(p(33), (lt, d, t, r) => {
    gh(t, { view: 'bed', cam: dolly(lt, d, CAM(-40, 130, 220, .62, 40, 1150), CAM(-60, 125, 330, .6, 40, 1200)), lamps: 12, plants: ['potato', 'beans', 'kale', 'potato'], state: 'healthy', wrap: 1, frost: .3,
      actors: [H3(-10, 820, { view: 'back', lean: .12 + Math.sin(lt * 2) * .03, armR: [.9, .4] })] });
  });
  fx(p(33), 'amb:calm'); for (let i = 0; i < 3; i++) fx(p(33) + .6 + i * .9, 'crunch', -12);
  sh(A('beans', 33) - .4, (lt, d, t, r) => {
    gh(t, { view: 'bedR', cam: dolly(lt, d, CAM(40, 130, 260, -.62, 40, 1150), CAM(60, 135, 420, -.55, 30, 1150)), lamps: 12, plants: ['potato', 'beans', 'kale', 'beans'], state: 'healthy', wrap: 1,
      actors: [DCp('agnes', 130, 900, { back: true, armR: [.5, .8], lean: .1 })] });
  });
  sh(A('dark', 33) - .4, (lt, d, t, r) => {   // тёмная комната, где ничего не растёт — но грибы
    const z = lerp(-60, 170, eIO(clamp01(lt / 1.8)));
    DIN.mushrooms(t, { uv: 0, cam: dolly(lt, d, CAM(0, 118, -80, 0, 0, 900), CAM(0, 118, 0, 0, 0, 900)), lights: [HL(0, z + 100, .8, 130)], actors: [H3(0, z + 40, { lamp: true, ...walkPose(phz(z), .6) })] });
  });
  fx(A('dark', 33) - .3, 'door', -10); fx(A('dark', 33), 'amb:dark'); steps(fx, A('dark', 33) + .2, 3, .5, -12);
  sh(A('coffee', 33) - .5, (lt, d, t, r) => flat(lt, push(d, 960, 540, 1.0, 1.06), { hits: [.6] }, () => P.coffeePour(t, lt)));
  fx(A('coffee', 33) - .2, 'cart', -16); fx(A('coffee', 33) + .2, 'pour', -6);

  // ================= 34. Грибы едят мёртвое =================
  resAt(p(34), HUD({ day: 62 }));
  sh(p(34), (lt, d, t, r) => flat(lt, push(d, 960, 560, 1.0, 1.1), { hits: [] }, () => P.agnesTray(t, lt)));
  fx(p(34), 'amb:dark'); fx(p(34) + .6, 'ping', -10);
  sh(A('eat', 34) - .3, (lt, d, t, r) => flat(lt, push(d, 900, 560, 1.0, 1.08), {}, () => P.mushGrow(t, lt)));
  for (let i = 0; i < 4; i++) fx(A('eat', 34) + .3 + i * .45, 'pop', -9);
  sh(A('plenty', 34) - .6, (lt, d, t, r) => flat(lt, push(d, 960, 540, 1.04, 1.22), {}, () => DOUT.nursery(t, { lit: 1, sky: 'black', dead: [2, 3, 4], snowN: 150 })));
  fx(A('plenty', 34) - .3, 'wind', -8);

  // ================= 35. Снегопад 11 дней =================
  resAt(p(35), HUD({ day: 66 }));
  sh(p(35), (lt, d, t, r) => {
    const n = Math.min(11, 1 + Math.floor(lt / (r(A('night', 35)) / 11)));
    flat(lt, push(d, 960, 560, 1.0, 1.2), {}, () => { DOUT.nursery(t, { lit: 1, sky: 'black', dead: [2, 3, 4], snowN: 900, wind: 130, snow: 1 }); });
    outlined('SNOWFALL  DAY ' + n, 1480, 150, 70, { fill: '#cfe6ff', scale: 1 });
  });
  fx(p(35), 'amb:wind'); fx(p(35), 'wind', -4);
  sh(A('night', 35) - .2, (lt, d, t, r) => {   // слышишь стон крыши: лицо героя
    const g = c => { c.fillStyle = '#04060c'; c.fillRect(0, 0, W, H); };
    flat(lt, push(d, W / 2, H / 2 + 80, 1.0, 1.08), { hits: [r(A('groaning', 35))] }, () => { const c = S.c; g(c); glow(960, 800, 900, '#ffc070', .12);
      hero(W / 2, H + 520, 150, { view: 'front', mood: 'worried', look: [0, -.5 - .3 * Math.sin(lt * 1.2)], lamp: false, light: .6, tilt: -.05 }); });
  });
  fx(A('night', 35), 'amb:night'); fx(A('groaning', 35) - .2, 'groan', -4);
  resAt(A('wet', 35), { temp: -25 });
  sh(A('roof', 35) - .2, (lt, d, t, r) => DUI.snowLoad(lt));
  fx(A('roof', 35) + .6, 'rumble', -10); fx(A('roof', 35) + 4.2, 'groan', -6);

  // ================= 36. Крыша №2: метла, выстрел, обрушение =================
  resAt(p(36), HUD({ day: 77, temp: -30 }));
  sh(p(36), (lt, d, t, r) => flat(lt, push(d, 960, 540, 1.0, 1.1), { shakes: [] }, () => P.roofScene(t, lt, { ladder: true, hx: -420 + lt * 70, swept: 0, sweepFx: false })));
  fx(p(36), 'amb:wind'); steps(fx, p(36) + .2, 6, .5, -9); fx(p(36) + .1, 'clank', -9);
  sh(A('sweeping', 36) - .2, (lt, d, t, r) => flat(lt, pan(d, 800, 1000, 540, 1.1, 1.12), { hits: [1.0, 2.0] }, () => P.roofScene(t, lt, { hx: -100, swept: .1 + lt * .09, slip: 1.9 })));
  for (let i = 0; i < 6; i++) fx(A('sweeping', 36) + i * .62, 'crunch', -8);
  fx(A('sweeping', 36) + 1.9, 'thud', -8);
  sh(A('eyelashes', 36) - .3, (lt, d, t, r) => {   // иней на ресницах
    flat(lt, push(d, W / 2, 760, 1.5, 1.85), {}, () => { const c = S.c; c.fillStyle = '#04070e'; c.fillRect(0, 0, W, H); snow(t, { n: 200, a: .8, seed: 3, wind: 80, speed: 130, size: 3 });
      hero(W / 2, H + 520, 150, { view: 'front', mood: 'tired', look: [0, .15], lamp: true, beam: null, light: .5 });
      const k = eIO(clamp01(lt / 1.6)), ey = H + 520 - 150 * 4.95 + 8; for (let i = 0; i < 18; i++) { const sd = i < 9 ? -1 : 1, j = i % 9, x = W / 2 + sd * (30 + j * 3.4), y = ey - 8 + Math.abs(j - 4) * 1.2;
        c.strokeStyle = `rgba(235,248,255,${.85 * k})`; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + sd * 8, y - 22 * k * (.7 + rnd(i, 2) * .6)); c.stroke(); c.fillStyle = `rgba(255,255,255,${.9 * k})`; c.beginPath(); c.arc(x + sd * 8, y - 18 * k, 3 * k, 0, TAU); c.fill(); }
      puff(t, t - lt % 1.6 - .3, W / 2 + 40, ey + 130, { n: 8, spread: 90, up: 1.6, life: 1.2, size: 30, color: '220,235,250', a: .3, seed: 3 }); });
  });
  fx(A('eyelashes', 36), 'crunch', -14);
  sh(A('gunshot', 36) - .25, (lt, d, t, r) => {   // удар: взгляд вниз, вздрагивание
    const hit = r(A('gunshot', 36)), k = clamp01((lt - hit) / .12);
    flat(lt, push(d, 960, 540, 1.1, 1.18), { hits: [hit], shakes: [hit], shake: 22 }, () => P.roofScene(t, lt, { hx: -100, swept: .35, sweepFx: false, slip: 99 }));
    if (lt > hit && lt < hit + .1) { S.c.fillStyle = `rgba(255,255,255,${.5 * (1 - (lt - hit) / .1)})`; S.c.fillRect(0, 0, W, H); }
  });
  fx(A('gunshot', 36), 'hit', 0); fx(A('gunshot', 36), 'thud', -3); fx(A('gunshot', 36) + .15, 'glass', -6);
  sh(A('whole', 36) - .2, (lt, d, t, r) => {   // обрушение изнутри: стекло водопадом
    S.c.save(); jolt(lt, [.5, 1.1], 20);
    gh(t, { view: 'wide', cam: dolly(lt, d, CAM(0, 150, -420, 0, 0, 800), CAM(0, 160, -300, 0, 0, 850)), lamps: 2, plants: 'potato', state: 'dead', frost: .9, snowRoof: .95, collapse: { t0: .5, z: 520, side: -1 }, amb: 2.2,
      lights: [{ x: 0, y: 200, z: 600, k: .9, col: [.7, .85, 1], s: 500 }] });
    S.c.restore();
  });
  fx(A('whole', 36) + .3, 'groan', -4); fx(A('whole', 36) + .55, 'thud', -2); fx(A('whole', 36) + .6, 'glass', -2); fx(A('whole', 36) + 1.1, 'glass', -5); fx(A('whole', 36) + 1.8, 'rumble', -6);
  sh(A('waterfall', 36) - .5, (lt, d, t, r) => {   // снаружи: просевшая крыша, облако снега и осколки
    flat(lt, push(d, 900, 560, 1.15, 1.35), { shakes: [.2] }, () => { DOUT.nursery(t, { lit: 1, sky: 'black', dead: [2, 3, 4], collapsed2: true, snowN: 500, wind: 90 });
      puff(t, t - lt + .0, 880, 560, { n: 26, spread: 380, up: 1.2, life: 2.6, size: 48, color: '210,225,240', a: .35, seed: 6 }); shards(t, t - lt + .1, 880, 520, { n: 14, floor: 700, size: 12, spread: 420 }); });
  });
  fx(A('waterfall', 36), 'rumble', -8); fx(A('waterfall', 36) + .4, 'wind', -6);

  // ================= 37. Лампы мигают, батареи в тепло =================
  resAt(p(37), HUD({ day: 78, temp: -30 }));
  sh(p(37), (lt, d, t, r) => {
    gh(t, { view: 'aisle', cam: dolly(lt, d, CAM(0, 150, -300), CAM(0, 148, -220)), lamps: 12, flicker: .85, plants: 'mixed', wrap: 1, frost: .5,
      actors: [H3(0, 520, { view: 'back', tilt: -.08, look: [0, -.3] })] });
  });
  fx(p(37), 'amb:calm'); for (let i = 0; i < 9; i++) fx(p(37) + .2 + i * .27 + (i % 2) * .08, 'buzz', -14);
  sh(A('battery', 37) - .4, (lt, d, t, r) => DUI.battery(lt, { to: 50 }));
  fx(A('battery', 37) + 1.2, 'powerdown', -14); fx(A('battery', 37) + 1.1, 'wind', -8);

  sh(A('carry', 37) - .2, (lt, d, t, r) => {   // батареи в дом по одной (к камере)
    const z = lerp(340, 90, eIO(clamp01(lt / (d - .3)))), crate = (c, [x, y], R) => { c.fillStyle = '#2a323c'; c.strokeStyle = '#0a0c10'; c.lineWidth = 3; c.beginPath(); c.roundRect(x - R * .9, y - R * .2, R * 1.8, R * 1.0, 4); c.fill(); c.stroke(); c.fillStyle = '#4dff6a'; c.fillRect(x - R * .6, y, R * .12, R * .12); };
    DIN.shed(t, { charge: .5, wrapped: .1, cam: CAM(0, 125, -140, 0, 0, 930), actors: [{ X: 0, Z: z, draw: pp => hero(pp.x, pp.y, pp.R, { view: 'front', mood: 'tired', lamp: false, ...walkPose(phz(340 - z), .7), armL: [.5, 1.2], armR: [-.5, 1.2], propR: crate }) }] });
  });
  steps(fx, A('carry', 37), 6, .45, -9); fx(A('carry', 37) + .1, 'clank', -8);
  sh(A('wrap', 37) - .2, (lt, d, t, r) => {   // укутывает одеялами
    DIN.shed(t, { charge: .5, wrapped: lerp(.3, 1, eIO(clamp01(lt / (d - .3)))), cam: dolly(lt, d, CAM(0, 125, -90, 0, 0, 1000), CAM(0, 122, 20, 0, 0, 1100)), actors: [H3(10, 300, { lean: .12 + Math.sin(lt * 3) * .03, armR: [1.1, .5], armL: [1.0, .5] })] });
  });
  fx(A('wrap', 37), 'flap', -8); fx(A('wrap', 37) + 1.1, 'flap', -9);
  sh(A('baby', 37) - .5, (lt, d, t, r) => {   // «как ребёнка»
    DIN.shed(t, { charge: .45, wrapped: 1, cam: dolly(lt, d, CAM(0, 118, 80, 0, 0, 1500), CAM(0, 118, 150, 0, 0, 1700)), actors: [H3(-70, 330, { view: 'back', tilt: .1, armR: [.9, .9] })] });
  });
  fx(A('baby', 37), 'ping', -12);

  // ================= 38. Угар =================
  resAt(p(38), HUD({ day: 79, temp: -30 }));
  const OFF = (t, o) => DIN.office(t, { curtain: 1, ...o });
  sh(p(38), (lt, d, t, r) => {   // зябнешь, зажигаешь плитку
    const lit = lt > r(A('light', 38));
    OFF(t, { stove: lit ? eOut(clamp01((lt - r(A('light', 38))) / .8)) : 0, mug: 'cold', cam: dolly(lt, d, CAM(40, 140, -70, 0, 0, 950), CAM(60, 135, -30, .1, 0, 1000)),
      actors: [{ X: 70, Z: 230, draw: pp => hero(pp.x, pp.y, pp.R, { view: 'front', mood: lit ? 'neutral' : 'tired', lamp: false, armL: [.3 + Math.sin(lt * 14) * .05, 1.5], armR: [-.3 - Math.sin(lt * 14) * .05, 1.5], lean: Math.sin(lt * 13) * .02 }) }] });
  });
  fx(p(38), 'amb:night'); fx(A('light', 38), 'click', -6); fx(A('light', 38) + .2, 'ignite', -8);
  sh(A('coffee', 38) - .2, (lt, d, t, r) => {   // кофе на плитке
    OFF(t, { stove: 1, mug: 'hot', cam: dolly(lt, d, CAM(70, 110, 60, .35, 10, 1300), CAM(90, 105, 90, .35, 10, 1500)),
      actors: [{ X: 100, Z: 250, draw: pp => hero(pp.x, pp.y, pp.R, { view: 'front', mood: 'neutral', lamp: false }) }] });
  });
  fx(A('coffee', 38), 'pour', -10);
  sh(A('ten', 38) - .2, (lt, d, t, r) => {   // голова гудит
    const c = S.c; c.save(); c.translate(W / 2, H / 2); c.rotate(Math.sin(lt * 1.4) * .08 * clamp01(lt / 1.5)); c.translate(-W / 2, -H / 2);
    flat(lt, push(d, W / 2, H / 2 + 80, 1.04, 1.18), { hits: [] }, () => { OFF(t, { stove: 1, haze: .5 + lt * .12, mug: 'hot', cam: CAM(30, 120, 110, .15, 0, 1700), actors: [] });
      hero(W / 2, H + 520, 150, { view: 'front', mood: 'tired', look: [Math.sin(lt * 2) * .3, .3], lamp: false, tilt: Math.sin(lt * 2) * .06, light: .5 }); });
    c.restore(); P.hazeOverlay(t, .5 + lt * .12);
  });
  fx(A('ten', 38), 'heartbeat', -6); fx(A('ten', 38) + 1, 'heartbeat', -6);
  sh(A('sit', 38) - .3, (lt, d, t, r) => {   // сползаешь на пол
    const k = eIO(clamp01(lt / (d - .5))), c = S.c; c.save(); c.translate(W / 2, H / 2); c.rotate(Math.sin(lt * 1.4) * .1 + k * .12); c.translate(-W / 2, -H / 2);
    OFF(t, { stove: 1, haze: .95, mug: 'hot', cam: dolly(lt, d, CAM(40, 140, -70, 0, 0, 950), CAM(40, 100, -20, 0, 90, 950)),
      actors: [{ X: 70, Z: 230, draw: pp => hero(pp.x, pp.y + k * pp.R * 1.2, pp.R, { view: 'front', mood: 'tired', lamp: false, lean: k * .5, tilt: k * .3, legL: [k * 1.2, k * 1.1], legR: [-k * 1.2, k * 1.1] }) }] });
    c.restore(); P.hazeOverlay(t, .9);
    c.fillStyle = `rgba(0,0,0,${clamp01((lt - (d - 1.3)) / 1.2)})`; c.fillRect(0, 0, W, H);
  });
  fx(A('sit', 38), 'thud', -8); fx(A('sleepy', 38), 'rumble', -14);

  // ================= 39. Агнес тащит, угарный газ, правило 4 =================
  resAt(p(39), HUD({ day: 79 }));
  sh(p(39), (lt, d, t, r) => {
    const f = 1.0, X0 = -11.5, ox = X0 + lt * .5;
    flat(lt, push(d, 330, 830, 3.2, 3.5), { hits: [], shakes: [] }, () => {
      DOUT.nursery(t, { lit: 1, sky: 'black', dead: [2, 3, 4], collapsed2: true, snowN: 260, officeLit: .7,
        actors: (st, cm) => st.add(24, () => { const q = cm.P(ox, 0, 24); P.dragPair(t, lt, q[0], q[1], cm.s(24), { facing: -1 }); }, { kind: 'person', x: cm.P(ox, 0, 24)[0], y: cm.P(ox, 0, 24)[1], s: cm.s(24) }) }); });
  });
  fx(p(39), 'amb:wind'); fx(p(39), 'door', -6); steps(fx, p(39) + .3, 7, .5, -10); fx(p(39) + .2, 'crunch', -8);
  sh(A('carbon', 39) - .2, (lt, d, t, r) => DUI.coWarning(lt));
  fx(A('carbon', 39), 'beep', -10); fx(A('makes', 39), 'rumble', -12);
  sh(A('rule', 39) - .1, (lt, d, t, r) => DUI.rules(lt, { n: 3 + clamp01(lt / 1.4), hi: lt > 1.5 ? 3 : -1 }));
  fx(A('rule', 39), 'stamp', -6);

  // ================= 40. Месяц 4: город =================
  cardAt(40, 'THE DARK', 'MONTH 4', null);
  resAt(p(40), HUD({ day: 120, temp: -35 }));
  const T0 = () => A('town', 40), hxT = t => -7 + 1.0 * (t - T0()), TW = (t, lt, o = {}) => DOUT.town(t, { sky: 'black', candles: [0, 3, 6], power: 0, sled: 1, snowN: 100, heroD: 8, dogD: 8.4, policeX: -5.2, ...o });
  const trk = (t0, d, s = 1.35) => { const f = u => clamp(960 + 125 * hxT(t0 + u) + 60, 960 / s, 1920 - 960 / s); return [[0, f(0), 560, s], [d, f(d), 560, s]]; };
  sh(p(40), (lt, d, t, r) => {   // налобник: белый -> красный
    const red = lt > r(A('red', 40));
    flat(lt, push(d, 880, 600, 1.0, 1.1), { hits: [r(A('red', 40))] }, () => { const c = S.c; c.fillStyle = '#04060c'; c.fillRect(0, 0, W, H); snow(t, { n: 80, a: .6, seed: 4, wind: 30, speed: 60, size: 3 });
      DC.heroD(760, 1180, 190, { view: 'side', facing: 1, lamp: true, red, beamOn: true, beam: .15, beamLen: 900, mood: 'determined', light: .6, beamA: .5 }); });
  });
  fx(p(40), 'amb:wind'); fx(A('red', 40), 'click', -6);
  sh(A('town', 40) - .2, (lt, d, t, r) => { const t0 = t - lt; flat(lt, trk(t0, d), { ease: u => u }, () => TW(t, lt, { heroX: hxT(t), dog: 1, dogX: hxT(t) - 3.4 })); });
  fx(A('town', 40) - .1, 'amb:night'); steps(fx, A('town', 40), 14, .52, -11);
  sh(A('cars', 40) - .2, (lt, d, t, r) => flat(lt, [[0, 700, 520, 1.5], [d, 1250, 520, 1.7]], { ease: u => u }, () => TW(t, lt, { heroX: hxT(t), dog: 1, dogX: hxT(t) - 3.4 })));
  sh(A('candles', 40) - .2, (lt, d, t, r) => flat(lt, [[0, 760, 400, 1.9], [d, 1150, 400, 1.9]], { ease: u => u }, () => TW(t, lt, { heroX: hxT(t), dog: 1, dogX: hxT(t) - 3.4 })));
  fx(A('candles', 40), 'fire', -16);
  const sitX = () => hxT(A('sits', 40)) - 3.4;
  sh(A('dog', 40) - .2, (lt, d, t, r) => flat(lt, trk(t - lt, d, 1.4), { ease: u => u }, () => TW(t, lt, { heroX: hxT(t), dog: 1, dogX: hxT(t) - 3.4 })));
  fx(A('dog', 40), 'steps', -14);
  sh(A('sits', 40) - .1, (lt, d, t, r) => flat(lt, [[0, clamp(960 + 125 * sitX(), 640, 1280), 580, 1.5], [d, clamp(960 + 125 * sitX() + 150, 505, 1415), 580, 1.9]], {}, () => TW(t, lt, { heroX: hxT(t), dog: 2, dogX: sitX(), dogD: 8.4 })));
  fx(A('sits', 40), 'flap', -14);

  // ================= 41. Грузим санки =================
  resAt(p(41), HUD({ day: 121 }));
  const stop = (t0x, sx, o2 = {}) => (lt, d, t, r) => flat(lt, push(d, 960 + sx * 192 * .0 + 0, 540, 1.3, 1.5), { hits: o2.hits || [] }, () => TW(t, lt, { heroX: sx, walk: 0, dog: 0, load: lt > (o2.fill ?? -1) ? 1 : 0, facing: 1 }));
  sh(p(41), (lt, d, t, r) => flat(lt, [[0, 580, 560, 1.7], [d, 600, 560, 1.9]], { hits: [1.3] }, () => TW(t, lt, { heroX: -6.0, walk: 0, dog: 0, load: lt > 1.3 ? 1 : 0 })));
  fx(p(41), 'thud', -8); fx(p(41) + 1.3, 'thud', -6);
  sh(A('coffee', 41) - .2, (lt, d, t, r) => flat(lt, [[0, 520, 520, 2.0], [d, 640, 520, 2.1]], { hits: [] }, () => TW(t, lt, { heroX: -6.0, walk: 0, dog: 0 })));
  sh(A('seeds', 41) - .3, (lt, d, t, r) => flat(lt, [[0, 1010, 540, 1.9], [d, 1070, 540, 1.9]], { hits: [1.0] }, () => TW(t, lt, { heroX: .5, walk: 0, dog: 0 })));
  fx(A('seeds', 41) + .8, 'thud', -8);
  sh(A('batteries', 41) - .3, (lt, d, t, r) => flat(lt, [[0, 600, 540, 1.8], [d, 620, 540, 1.9]], { hits: [1.0] }, () => TW(t, lt, { heroX: -3.6, walk: 0, dog: 0 })));
  fx(A('batteries', 41) + .5, 'click', -6); fx(A('batteries', 41) + 1.0, 'clank', -6);
  sh(A('halfway', 41) - .2, (lt, d, t, r) => {   // домой налево; на последней секунде замираешь
    const stopAt = d - 1.0, hx = 4 - 1.0 * Math.min(lt, stopAt);
    flat(lt, [[0, clamp(960 + hx * 125 - 100, 686, 1234), 560, 1.4], [d, clamp(960 + (4 - stopAt) * 125 - 100, 686, 1234), 560, 1.5]], { ease: u => u }, () => TW(t, lt, { heroX: hx, facing: -1, walk: lt < stopAt ? undefined : 0, dog: 0 }));
  });
  steps(fx, A('halfway', 41), 6, .52, -11);

  // ================= 42. Огонь на вышке =================
  resAt(p(42), HUD({ day: 121 }));
  const SOSON = (lt, t0 = .6) => DUI.morseOn(lt, .22, t0) ? 1 : 0;
  const sosFx = (ta, tb2) => { const ev = DUI.sosSchedule(.22); for (let c0 = ta + .6; c0 < tb2; c0 += ev.cycle) for (const e of ev.ev) if (c0 + e.s < tb2) fx(c0 + e.s, 'beep', -17); };
  sh(p(42), (lt, d, t, r) => flat(lt, push(d, 960, 400, 1.0, 1.22), {}, () => DOUT.tower(t, { far: 1, sky: 'black', on: SOSON(lt), actors: [{ who: 'hero', X: -5, D: 7, facing: 1, lamp: true, red: false, light: .5 }] })));
  sosFx(p(42), A('blinks', 42) - .2); fx(p(42), 'amb:wind'); fx(p(42), 'mus', .3);
  sh(A('blinks', 42) - .2, (lt, d, t, r) => flat(lt, [[0, 1180, 120, 1.7], [d, 1180, 90, 2.6]], {}, () => DOUT.tower(t, { far: 1, sky: 'black', on: SOSON(lt, .3) })));
  sosFx(A('blinks', 42) - .2 - .3, PE(42) + .8);

  // ================= 43. Морзе =================
  resAt(p(43), HUD({ day: 121 }));
  sh(p(43), (lt, d, t, r) => DUI.morse(lt, {}));
  sh(A('used', 43) - .3, (lt, d, t, r) => flat(lt, push(d, 960, 540, 1.0, 1.08), {}, () => P.shipSOS(t, lt)));
  fx(A('used', 43), 'amb:wind'); fx(A('used', 43) + .3, 'groan', -12);
  sh(A('somebody', 43) - .3, (lt, d, t, r) => flat(lt, [[0, 1180, 200, 1.4], [d, 1180, 120, 2.0]], {}, () => DOUT.tower(t, { far: 1, sky: 'black', on: SOSON(lt, .2) })));
  sosFx(A('somebody', 43) - .3, PE(43) + .8);

  // ================= 44. Часы 9:12, бег домой, Агнес и штора =================
  resAt(p(44), HUD({ day: 121 }));
  sh(p(44), (lt, d, t, r) => flat(lt, push(d, 900, 540, 1.0, 1.06), {}, () => P.watchMacro(t, lt)));
  fx(p(44), 'amb:night'); for (let i = 0; i < 4; i++) fx(p(44) + .5 + i * .35, 'tick', -10);
  sh(A('run', 44) - .2, (lt, d, t, r) => {   // бежишь налево, к воротам питомника
    const sp = 3.3, ox = 22 - sp * lt;
    flat(lt, [[0, 1300, 780, 2.3], [d, 520, 780, 2.3]], { ease: u => u }, () => DOUT.nursery(t, { lit: 1, sky: 'black', dead: [2, 3, 4], collapsed2: true, snowN: 140, officeLit: .7,
      actors: [{ who: 'hero', X: ox, D: 19, facing: -1, view: 'side', lamp: true, light: .5, ...walkPose(lt * sp / 1.7, 1.6), lean: .12 }] }));
  });
  fx(A('run', 44), 'amb:wind'); steps(fx, A('run', 44), 10, .3, -8);
  sh(A('tell', 44) - .2, (lt, d, t, r) => {   // контора: ты рассказываешь, Агнес не встаёт
    OFF(t, { talk: 0, curtain: .8, mug: 'hot', cam: dolly(lt, d, CAM(40, 140, -70, 0, 0, 950), CAM(20, 140, -30, 0, 0, 1000)),
      actors: [{ X: -40, Z: 220, draw: pp => hero(pp.x, pp.y, pp.R, { view: 'front', mood: 'scared', lamp: false, armR: [1.5 + Math.sin(lt * 7) * .3, -.2], look: [.5, 0] }) },
        DCp('agnes', 150, 300, { facing: -1, mood: 'neutral', look: [-.2, 0] })] });
  });
  fx(A('tell', 44), 'door', -8);
  sh(A('pulls', 44) - .3, (lt, d, t, r) => {   // задёргивает штору
    OFF(t, { curtain: lerp(.7, 1, eIO(clamp01(lt / 1.2))), mug: 'hot', cam: dolly(lt, d, CAM(0, 140, 100, -.5, 0, 1000), CAM(-20, 140, 120, -.55, 0, 1200)),
      actors: [DCp('agnes', -190, 330, { facing: -1, armL: [2.0, 0], armR: [2.2, 0], mood: 'neutral' })] });
  });
  fx(A('pulls', 44), 'flap', -6);
  sh(A('rule', 44) - .15, (lt, d, t, r) => DUI.rules(lt, { n: 4, hi: lt > .4 ? 2 : -1 }));
  fx(A('rule', 44), 'stamp', -6);

  // ================= 45. Каждую ночь, блокнот =================
  resAt(p(45), HUD({ day: 122 }));
  const watcher = (lt, t, sx, D = 6.5, n = 1) => DOUT.tower(t, { far: 1, sky: 'black', on: SOSON(lt, .5), snowN: 120, actors: [{ who: 'hero', X: sx, D, facing: 1, view: 'back', lamp: false, light: .4 }] });
  sh(p(45), (lt, d, t, r) => flat(lt, push(d, 900, 420, 1.0, 1.15), {}, () => watcher(lt, t, -6)));
  fx(p(45), 'amb:night'); sosFx(p(45), A('and', 45) + .2);
  sh(A('and', 45) - .1, (lt, d, t, r) => { flat(lt, push(d, 1100, 380, 1.3, 1.4), {}, () => watcher(lt, t, -3, 6)); outlined('9:12', 380, 220, 120, { fill: '#ffd23f' }); }, { tr: 'flash' });
  sosFx(A('and', 45), A('and', 45, 1) - .2);
  sh(A('and', 45, 1) - .1, (lt, d, t, r) => { flat(lt, push(d, 1000, 380, 1.15, 1.3), {}, () => watcher(lt, t, -8, 5.5)); outlined('9:12', 380, 220, 120, { fill: '#ffd23f' }); }, { tr: 'flash' });
  sosFx(A('and', 45, 1), A('notebook', 45));
  sh(A('notebook', 45) - .3, (lt, d, t, r) => DUI.notebook(lt, {}), { tr: 'whip', dir: 1 });
  fx(A('notebook', 45), 'click', -8); for (let i = 0; i < 6; i++) fx(A('notebook', 45) + .5 + i * .95, 'tick', -9);

  // ================= 46. Кто там? =================
  resAt(p(46), HUD({ day: 123 }));
  sh(p(46), (lt, d, t, r) => flat(lt, push(d, 900, 420, 1.0, 1.35), {}, () => DOUT.tower(t, { far: 1, sky: 'black', on: SOSON(lt, .4), snowN: 80 })));
  fx(p(46), 'mus', 0); fx(p(46), 'amb:wind', -6); sosFx(p(46), PE(46) + .5);

  // ================= 47. День 140: стук в стекло =================
  cardAt(47, 'THE DARK', 'DAY 140', null);
  resAt(p(47), HUD({ day: 140, temp: -38 }));
  sh(p(47), (lt, d, t, r) => {   // ночь в теплице: на стекле ходит луч снаружи, ты оборачиваешься
    const k = r(A('knock', 47));
    gh(t, { view: 'aisle', cam: dolly(lt, d, CAM(0, 150, -300), CAM(0, 150, -250, .08)), lamps: 12, plants: 'mixed', wrap: 1, frost: .5, sweep: .3 + lt * .15,
      actors: [H3(0, 720, { view: 'back', tilt: lt > k ? .12 : 0, look: lt > k ? [-.6, 0] : [0, 0], lean: lt > k ? -.04 : 0 })] });
  });
  fx(p(47), 'amb:calm'); fx(A('knock', 47), 'knock', -2); fx(A('knock', 47) + .4, 'knock', -2); fx(A('knock', 47) + .8, 'knock', -2);
  sh(A('not', 47) - .15, (lt, d, t, r) => flat(lt, push(d, 960, 540, 1.0, 1.08), { hits: [.3, .75] }, () => P.glassKnock(t, lt, [.3, .75])));
  fx(A('not', 47) + .3, 'knock', -1); fx(A('not', 47) + .75, 'knock', -1); fx(A('not', 47) + .3, 'glass', -14);
  sh(A('grab', 47) - .2, (lt, d, t, r) => {   // хватаешь лопату и идёшь к двери
    const z = lerp(900, 420, eIO(clamp01(lt / d))), shov = (c, [x, y], R) => { c.save(); c.translate(x, y); c.rotate(-.1); c.strokeStyle = '#6a4a2a'; c.lineWidth = R * .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, R * 1.4); c.lineTo(0, -R * 3.6); c.stroke(); c.fillStyle = '#8a8e96'; c.beginPath(); c.moveTo(-R * .5, R * 1.4); c.lineTo(R * .5, R * 1.4); c.lineTo(R * .35, R * 2.8); c.lineTo(-R * .35, R * 2.8); c.closePath(); c.fill(); c.restore(); };
    gh(t, { view: 'aisle', cam: CAM(0, 150, -300), lamps: 12, plants: 'mixed', wrap: 1, frost: .5,
      actors: [{ X: 0, Z: z, draw: pp => hero(pp.x, pp.y, pp.R, { view: 'front', mood: 'worried', lamp: false, ...walkPose(phz(900 - z), .9), armR: [.5, .6], propR: shov }) }] });
  });
  steps(fx, A('grab', 47), 5, .5, -9);
  sh(A('open', 47) - .2, (lt, d, t, r) => {   // дверь распахивается, свет льётся в снег
    const k = eOut(clamp01(lt / 1.0)), o = P.glassDoor(t, lt, { open: k });
    hero(o.dx + o.dw * .45, o.gy - 2, 76, { view: 'front', mood: 'worried', lamp: true, beam: null, light: .4 });
    snow(t, { n: 160, a: .7, seed: 3, wind: 40, speed: 80, size: 3 });
  });
  fx(A('open', 47), 'door', -4);
  sh(A('woman', 47) - .4, (lt, d, t, r) => {   // женщина в снегу, на спине мальчик
    flat(lt, push(d, 900, 640, 1.0, 1.12), { hits: [.0] }, () => { const o = P.glassDoor(t, lt, { open: 1 });
      const mx = 560 + Math.min(lt, 1.6) * 40, c = S.c;
      c.save(); c.translate(mx - 150, 760); c.rotate(-.25); c.fillStyle = '#3a5a8a'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 5; c.beginPath(); c.roundRect(-70, -170, 160, 330, 70); c.fill(); c.stroke(); c.restore();
      DC.bust('tomas', mx - 190, 580, 2.4, { mood: 'tired', facing: 1 });
      DC.mila(mx, 1000, 3.2, { facing: 1, mood: 'tired', walk: Math.min(lt, 1.6) * .6, headlamp: { color: 'red' }, hood: true });
      hero(o.dx + o.dw * .15, o.gy - 2, 76, { view: 'front', mood: 'worried', lamp: true, beam: null, light: .4 });
      snow(t, { n: 200, a: .8, seed: 3, wind: 40, speed: 80, size: 3.2 }); });
  });
  steps(fx, A('woman', 47), 3, .6, -10);

  // ================= 48. Мила, Томас, щель света, мышь =================
  resAt(p(48), HUD({ day: 140 }));
  const bg2 = t => { const c = S.c; c.fillStyle = '#06080e'; c.fillRect(0, 0, W, H); glow(1000, 500, 1300, '#ff62c4', .16); snow(t, { n: 60, a: .5, seed: 3, wind: 30, speed: 50, size: 3 }); };
  const frost = (R, x, y) => { const c = S.c; c.fillStyle = 'rgba(240,250,255,.85)'; for (let i = 0; i < 14; i++) { ell(x + (rnd(i, 1) - .5) * R * 2.8, y + rnd(i, 2) * R * .5, R * (.08 + rnd(i, 3) * .1), R * .05); c.fill(); } };
  sh(p(48), (lt, d, t, r) => flat(lt, push(d, 960, 560, 1.0, 1.1), {}, () => { bg2(t); DC.bust('mila', 700, 900, 6.0, { hood: true, mood: 'tired', look: [.3, 0] }); frost(200, 700, 700); DC.bust('tomas', 1250, 960, 5.2, { mood: 'tired' }); frost(170, 1250, 790); }));
  fx(p(48), 'amb:calm'); fx(p(48) + .3, 'wind', -14);
  sh(A('boy', 48) - .3, (lt, d, t, r) => flat(lt, push(d, 960, 600, 1.0, 1.12), {}, () => { bg2(t); DC.bust('tomas', 960, 1000, 9.5, { mood: 'tired', look: [Math.sin(lt) * .3, .1] }); frost(300, 960, 720); }));
  sh(A('they', 48) - .2, (lt, d, t, r) => flat(lt, push(d, 960, 520, 1.0, 1.3), {}, () => DOUT.nursery(t, { lit: 0, sky: 'black', dead: [1, 2, 3, 4], curtained: true, leak: 1, collapsed2: true, snowN: 120 })));
  fx(A('they', 48), 'riser', -14);
  sh(A('rule', 48) - .2, (lt, d, t, r) => DUI.rules(lt, { n: 4, hi: 0, strike: 0, strikeAt: .6 }));
  fx(A('rule', 48) + .6, 'stamp', -6);
  sh(A('mouse', 48) - .35, (lt, d, t, r) => flat(lt, push(d, 960, 560, 1.0, 1.1), { hits: [] }, () => P.mouseCurtain(t, lt)));
  fx(A('mouse', 48) - .2, 'tick', -10); fx(A('mouse', 48) + .2, 'tick', -10); fx(A('mouse', 48) + .5, 'pop', -12);

  // ================= 49. Агнес решает =================
  resAt(p(49), HUD({ day: 140 }));
  sh(p(49), (lt, d, t, r) => flat(lt, push(d, 960, 600, 1.0, 1.15), {}, () => { const c = S.c; c.fillStyle = '#05070b'; c.fillRect(0, 0, W, H); glow(900, 520, 1100, '#ff62c4', .14);
    DC.bust('agnes', 960, 1000, 9.0, { mood: 'neutral', look: [-.6 + Math.min(1.2, lt * .5), .1], blink: 0 }); }));
  fx(p(49), 'amb:calm'); fx(p(49), 'mus', .3);
  sh(A('two', 49) - .1, (lt, d, t, r) => flat(lt, push(d, 960, 560, 1.0, 1.1), {}, () => { bg2(t); const sh2 = Math.sin(lt * 30) * 2; DC.bust('mila', 700 + sh2, 900, 5.6, { hood: true, mood: 'tired' }); DC.bust('tomas', 1230 + sh2, 960, 5.0, { mood: 'tired' }); }));
  sh(A('twelve', 49) - .2, (lt, d, t, r) => gh(t, { view: 'aisle', cam: dolly(lt, d, CAM(0, 150, -300), CAM(0, 152, 100, 0, 30)), lamps: 12, plants: 'mixed', wrap: 1, frost: .4 }));
  fx(A('twelve', 49), 'buzz', -16);
  sh(A('then', 49) - .2, (lt, d, t, r) => {   // отходит, закрывает дверь за ними
    const k = clamp01((lt - 1.2) / 1.2), open = 1 - eIO(clamp01((lt - r(A('closes', 49)) + .4) / .8));
    const o = P.glassDoor(t, lt, { open }), c = S.c, wk = clamp01(lt / 1.6), mx = lerp(560, o.dx - 30, eIO(wk));
    c.save(); c.globalAlpha = 1 - clamp01((lt - 1.5) / .5);
    DC.mila(mx, 960, 2.7, { facing: 1, mood: 'tired', walk: lt * .8, hood: true }); DC.tomas(mx - 200, 960, 2.7, { facing: 1, walk: lt * .8 + .3 }); c.restore();
    DC.agnes(lerp(o.dx + 80, o.dx + o.dw + 170, eIO(clamp01(lt / 1.4))), o.gy + 130, 2.7, { facing: -1, mood: 'neutral' });
    snow(t, { n: 120, a: .6, seed: 3, wind: 40, speed: 80, size: 3 });
  });
  resAt(A('closes', 49) + .1, { people: 4 }); fx(A('steps', 49), 'step', -12); fx(A('closes', 49), 'door', -3); fx(A('closes', 49) + .25, 'thud', -6);

  // ================= 50. Томас и фасоль =================
  resAt(p(50), HUD({ day: 140, people: 4 }));
  sh(p(50), (lt, d, t, r) => {
    const z = lerp(330, 640, eIO(clamp01(lt / 2.2))), zm = z - 200;
    gh(t, { view: 'aisle', cam: dolly(lt, d, CAM(0, 150, -300), CAM(0, 150, -200)), lamps: 12, plants: 'beans', wrap: 1, frost: .3,
      actors: [DCp('tomas', 0, z, { back: true, walk: lt < 2.2 ? phz(z) * 1.3 : undefined }), DCp('mila', 20, zm, { back: true, walk: lt < 2.2 ? phz(zm) : undefined, hood: false })] });
  });
  fx(p(50), 'amb:calm'); steps(fx, p(50) + .2, 4, .55, -13);
  sh(A('green', 50) - .3, (lt, d, t, r) => flat(lt, push(d, 960, 600, 1.0, 1.1), {}, () => { const c = S.c; c.fillStyle = '#2a0a24'; c.fillRect(0, 0, W, H); glow(960, 100, 1300, '#ff80d0', .5);
    DC.bust('tomas', 960, 1000, 9.0, { mood: 'happy', look: [0, -.7], blink: 0 }); }));
  fx(A('green', 50), 'sparkle', -10);
  sh(A('touches', 50) - .2, (lt, d, t, r) => flat(lt, push(d, 960, 540, 1.0, 1.06), {}, () => P.beanMacro(t, lt, Math.max(2.2, A('break', 50) - A('touches', 50) - .3))));
  fx(A('touches', 50) + 1.8, 'ping', -14);
  sh(A('cry', 50) - .7, (lt, d, t, r) => flat(lt, push(d, 960, 600, 1.0, 1.12), {}, () => { const c = S.c; c.fillStyle = '#2a0a24'; c.fillRect(0, 0, W, H); glow(960, 100, 1300, '#ff80d0', .4);
    DC.bust('tomas', 960, 1000, 9.0, { mood: 'tired', mouth: 'open', look: [0, .2], blink: lt > .6 ? 1 : 0 });
    if (lt > .5) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const u = ((lt - .5) * .9 + i / 3) % 1; c.fillStyle = 'rgba(190,225,255,.85)'; ell(960 + sd * 120 + sd * u * 6, 640 + u * 230, 10, 14 + u * 6); c.fill(); } }));

  // ================= 51. Серые лица, витамин D, рахит =================
  resAt(p(51), HUD({ day: 141, people: 4 }));
  sh(p(51), (lt, d, t, r) => flat(lt, push(d, 960, 560, 1.0, 1.12), {}, () => { const c = S.c; c.fillStyle = '#06080e'; c.fillRect(0, 0, W, H); glow(1000, 400, 1200, '#ff62c4', .14); DC.bust('mila', 960, 1000, 9.0, { hood: false, mood: 'worried', look: [Math.sin(lt) * .4, .2] }); }));
  fx(p(51), 'amb:calm');
  sh(A('look', 51) - .1, (lt, d, t, r) => flat(lt, push(d, 960, 560, 1.0, 1.1), {}, () => { bg2(t); const c = S.c; c.save(); c.filter = 'grayscale(.7) brightness(.95)'; DC.bust('mila', 700, 900, 6.0, { hood: true, mood: 'tired' }); DC.bust('tomas', 1250, 960, 5.2, { mood: 'tired' }); c.restore(); }));
  sh(A('without', 51) - .2, (lt, d, t, r) => DUI.vitaminD(Math.min(lt, 3.0), {}));
  fx(A('without', 51) + .3, 'pop', -10); fx(A('without', 51) + 1.8, 'stamp', -8);
  sh(A('adults', 51) - .1, (lt, d, t, r) => P.bonesBend(t, lt));
  fx(A('adults', 51) + 1.1, 'groan', -10); fx(A('adults', 51) + 2.2, 'hit', -8);

  // ================= 52. Грибы дают витамин D =================
  resAt(p(52), HUD({ day: 141, people: 4 }));
  sh(p(52), (lt, d, t, r) => DUI.vitaminD(lt + 3.2, {}));
  fx(p(52) + .4, 'ping', -10); fx(p(52) + 2.5, 'ping', -8);
  sh(A('reptile', 52) - .6, (lt, d, t, r) => flat(lt, [[0, 1330, 560, 1.7], [d, 1340, 560, 1.7]], {}, () => TW(t, lt, { heroX: 5.6, walk: 0, dog: 0 })));
  fx(A('reptile', 52), 'amb:night'); fx(A('reptile', 52) + .4, 'glass', -14);
  sh(A('every', 52) - .5, (lt, d, t, r) => {
    const uv = eIO(clamp01(lt / 1.2));
    DIN.mushrooms(t, { uv, cam: dolly(lt, d, CAM(0, 118, -80, 0, 0, 900), CAM(0, 118, 20, 0, 0, 1000)), lights: [HL(0, 150, .5, 130)], actors: [H3(40, 230, { lamp: false, lean: .1 })] });
  });
  fx(A('every', 52) - .4, 'amb:dark'); fx(A('every', 52) + .2, 'buzz', -14); fx(A('every', 52) + .4, 'zap', -14); fx(A('every', 52) + 1, 'sparkle', -10);
}
