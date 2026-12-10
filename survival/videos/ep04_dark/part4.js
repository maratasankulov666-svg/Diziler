// Часть 4 (абзацы 77–103): смерть Агнес, уход Милы, бурое небо, вышка и журнал, переворот, шахта, первый рассвет. Правила: engine2/RULES.md.
// Время планов — только через A()/P0()/PE()/AT() (настоящая озвучка придёт позже).
import { W, H, TAU, S, clamp, lerp, eIO, eOut, rnd, noise1, ell, rr, rgba, mixC, glow, darkness, contactShadow, sparks, shards, motes, flat, pan, push, hero, closeUp, card,
  outlined, pill, UI, spring, camera, beam, DOUT, DIN, DUI, DC, proj, walkPose } from './kit.js';
import * as P from './props4.js';
const { bustR, blurBG, tears } = P;

const SNOWY = '#c8d4e2';
// кусочно-линейная перемотка времени для готовой инфографики (knots: [[lt, tInside], ...], вне — наклон 1)
const warp = (lt, kn) => { const k = kn.filter((q, i) => i === 0 || q[0] > kn[i - 1][0] + .05); if (lt <= k[0][0]) return k[0][1] + lt - k[0][0];
  for (let i = 0; i < k.length - 1; i++) if (lt < k[i + 1][0]) return lerp(k[i][1], k[i + 1][1], (lt - k[i][0]) / (k[i + 1][0] - k[i][0])); const l = k[k.length - 1]; return l[1] + lt - l[0]; };
const talk = (t, on = true) => on && Math.sin(t * 13) + Math.sin(t * 7.3) > -.3 ? 'open' : null;

export function part4(X) {
  const { A, P0, PE, AT, fx, shot, resAt, noSubAt } = X;
  const a = (w, p, n) => A(w, p, n);
  // ---------- общие кирпичи
  const TENT_PL = ['potato', 'beans', 'kale', 'potato'];
  const tentRoom = (t, o = {}) => DIN.greenhouse(t, { view: 'tentIn', lamps: 4, plants: TENT_PL, ...o });
  const tentBG = (t, o = {}) => blurBG(o.blur ?? 10, () => tentRoom(t, o.room || {}), o.dim ?? .3);
  const heroC = (t, lt, d, bg, o = {}) => flat(lt, push(d, W / 2, H / 2, 1.0, 1.06), { hand: 2 }, () => { if (bg) bg(t); hero(W / 2, 1250, 170, { view: 'front', ...o }); });
  const heroAmb = (t, o = {}) => hero(W / 2, H + 560, 160, { view: 'front', ...o });
  const flatP = (lt, d, x, y, s0, s1, draw, o) => flat(lt, push(d, x, y, s0, s1), { hand: 3, ...(o || {}) }, draw);
  const cardAt = (p, top, big, sub, st) => { const t0 = PE(p - 1) + .2; shot(t0, (lt, d, t) => card(t, lt, d, top, big, sub)); noSubAt(t0, P0(p)); resAt(t0, null); fx(t0, 'whoosh', -12); fx(t0 + .15, 'hit', -9); if (st) resAt(P0(p), st); };
  const dim = (t, k) => { S.c.fillStyle = `rgba(0,0,0,${k})`; S.c.fillRect(0, 0, W, H); };
  const memTint = (k = .35) => { const c = S.c; c.fillStyle = `rgba(40,60,110,${k})`; c.fillRect(0, 0, W, H); };
  const HUD = { year: 5, temp: -24, lamps: 4, people: 4 };

  fx(P0(77), 'amb:calm'); fx(P0(77), 'mus', .35);

  // =================================================================== 77. YEAR 5: кашель
  cardAt(77, 'THE DARK', 'YEAR 5', 'THE COUGH STARTS', HUD);
  fx(PE(76) + .3, 'amb:none');
  // Агнес кашляет в шатре
  shot(P0(77), (lt, d, t) => {
    const cam0 = { x: 0, y: 118, z: -70, f: 880 }, cam1 = { x: 0, y: 118, z: -40, f: 1020 }, u = eIO(clamp(lt / d)), cm = {}; for (const k in cam0) cm[k] = lerp(cam0[k], cam1[k], u);
    const burst = Math.max(0, Math.sin(t * 2.2 + 1)) ** 3;
    flat(lt, [[0, W / 2, H / 2, 1.02], [d, W / 2, H / 2 - 20, 1.05]], { hand: 3, hits: [.9, 2.6] }, () => tentRoom(t, { cam: cm, actors: [
      { X: 0, Z: 260, draw: p => { DC.agnes(p.x, p.y, p.s * .75, { sick: .55, facing: 1, back: true, lean: .07 + .1 * burst, tilt: .05 * burst, mood: 'tired', armL: [-.2, .8], armR: [.6 + .3 * burst, 1.5], shadow: 1 }); } }] }));
    snowFlakes(t);
  });
  fx(P0(77) + .9, 'cough', -6); fx(P0(77) + 2.6, 'cough', -5);
  shot(a('thinner', 77), (lt, d, t) => { const u = clamp(lt / d);
    flatP(lt, d, W / 2, H / 2, 1.08, 1.14, () => { tentBG(t); const R = 235, sick = lerp(.4, 1, u), cb = Math.max(0, Math.sin(t * 3.2)) ** 4;
      bustR('agnes', W / 2 + 3 * Math.sin(t * 40) * cb, 690 + cb * 14, R, { sick, mood: 'tired', mouth: cb > .4 ? 'open' : null, tilt: .04 * cb }); motes(t, 300, 150, 1300, 700, { n: 24, a: .4, seed: 4 }); }, { hits: [1.0] }); });
  fx(a('thinner', 77), 'cough', -7);
  // просыпается в семь: часы показывают 7
  shot(a('wakes', 77), (lt, d, t) => {
    flat(lt, [[0, 1250, 650, 1.5], [d, 1400, 690, 2.0]], { hand: 3 }, () => { DIN.bedroom(t, { lamp: 1, pale: .9, breath: 1 }); S.c.fillStyle = 'rgba(0,0,0,.15)'; S.c.fillRect(0, 0, W, H);
      const k = clamp((lt - .5) * 3); if (k > 0) { const c = S.c; c.save(); c.translate(1500, 230); c.scale(1.4, 1.4); c.fillStyle = 'rgba(0,0,0,.65)'; rr(-110, -48, 220, 96, 12); c.fill(); outlined('7:00', 0, 4, 66, { fill: '#ffd23f', alpha: k }); c.restore(); } }); });
  fx(a('wakes', 77) + .5, 'beep', -8);
  // проверяет грибы
  shot(a('checks', 77), (lt, d, t) => {
    const cam0 = { x: 0, y: 118, z: -10, f: 800 }, cam1 = { x: 0, y: 116, z: 60, f: 900 }, u = eIO(clamp(lt / d)), cm = {}; for (const k in cam0) cm[k] = lerp(cam0[k], cam1[k], u);
    flat(lt, push(d, W / 2, H / 2, 1.0, 1.04), { hand: 3 }, () => DIN.mushrooms(t, { uv: 0, bulb: 1, mist: 1, cam: cm, actors: [{ X: 0, Z: 215, draw: p => { const br = Math.max(0, Math.sin(t * 2.2)) ** 3;
      DC.agnes(p.x, p.y, p.s * .75, { sick: .6, back: true, lean: .12 + .1 * br, armL: [.9, -.3], armR: [-.9, -.3], shadow: 1 }); } }] }));
  });
  fx(a('checks', 77) + 1.2, 'cough', -8);
  // Мила слушает грудь
  shot(a('mila', 77), (lt, d, t) => {
    flatP(lt, d, W / 2, H / 2, 1.06, 1.12, () => { tentBG(t);
      const R = 190, ax = 620, ay = 840, mx = 1260, my = 700, br = Math.sin(t * 1.6) * 5;
      P.bustR('agnes', ax, ay + br, R, { sick: 1, bed: true, eyes: 'closed', mood: 'tired', tilt: -.06 });
      const mi = P.bustR('mila', mx, my, R * .95, { hood: false, facing: -1, mood: 'worried', look: [-.5, .5], tilt: .08 });
      // стетоскоп: трубки от шеи Милы к груди Агнес
      const c = S.c; c.strokeStyle = '#17171b'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx - 60, my + 18); c.quadraticCurveTo(mx - 250, my + 330, ax + 80, ay + 175 + br); c.stroke();
      c.fillStyle = '#9aa0a8'; c.beginPath(); c.arc(ax + 80, ay + 178 + br, 26, 0, TAU); c.fill(); c.strokeStyle = INK2; c.lineWidth = 4; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.arc(ax + 80, ay + 178 + br, 12, 0, TAU); c.stroke();
      glow(ax + 80, ay + 178, 120, '#ff7a7a', .12 + .12 * Math.max(0, Math.sin(t * 6))); }, { hits: [] }); });
  fx(a('mila', 77), 'heartbeat', -8); fx(a('mila', 77) + 1.3, 'cough', -9);
  shot(a('nothing', 77), (lt, d, t) => {
    flatP(lt, d, W / 2, H / 2, 1.1, 1.2, () => { tentBG(t, { dim: .4 }); bustR('mila', W / 2, 700, 250, { hood: true, mood: 'worried', look: [.15, .35], tilt: -.03 }); motes(t, 300, 150, 1300, 700, { n: 20, a: .3, seed: 6 }); }); });
  shot(a("that's", 77), (lt, d, t) => {
    heroC(t, lt, d, tt => { tentBG(tt, { dim: .5 }); }, { mood: lt > 1 ? 'scared' : 'worried', look: [0, .3] }); dim(t, .12 * clamp(lt / d)); });
  fx(a("that's", 77), 'heartbeat', -6); fx(a("that's", 77) + .5, 'hit', -14);

  // =================================================================== 78. кровать в теплицу
  shot(P0(78), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => DOUT.nursery(t, NYR({ lit: .3 }))); });
  fx(P0(78), 'amb:wind');
  shot(a('agnes', 78), (lt, d, t) => {
    flat(lt, push(d, W / 2 + 80, H / 2 + 20, 1.1, 1.0), { hand: 3, hits: [1.4] }, () => DOUT.farmDoor(t, { red: 0, open: .3, actors: [
      { who: 'agnes', X: 1.4, D: 3.4, sick: 1, cane: true, facing: -1, lean: .08 + .02 * Math.sin(t * 5), mood: 'tired', headlamp: false }] }));
  });
  fx(a('agnes', 78), 'step', -9); fx(a('agnes', 78) + .9, 'cough', -8);
  shot(a('carry', 78), (lt, d, t) => {
    const u = eIO(clamp(lt / d));
    flat(lt, push(d, 780, 960, 2.2, 2.4), { hand: 3 }, () => DOUT.nursery(t, { ...NYR({ lit: .3 }), actors: (st, cm) => {
      const D = 19, s = cm.s(D), X0 = lerp(1.2, 5.2, u), step = u * 5.5 * 1.4;   // hero впереди, Томас сзади, кровать между ними
      const ph = step; const wy = Math.abs(Math.cos(ph * TAU)) * 2;
      st.add(D, () => { const L = cm.P(X0 + 2.2, 0, D), R2 = cm.P(X0 - 1.1, 0, D), k = cm.ppm(D);
        DC.tomas(R2[0], R2[1] - wy, s, { older: .6, facing: 1, walk: ph, armL: [.9, -.2], armR: [.9, -.2], mood: 'tired' });
        P.bedSide((L[0] + R2[0]) / 2, L[1] - 1.05 * k - wy, k / 100, { sick: 1, breath: 0, eyes: 'closed' });
        DC.heroD(L[0], L[1] - wy, 36 * s, { view: 'side', facing: 1, red: true, beamOn: false, legL: walkPose(ph).legL, legR: walkPose(ph).legR, armL: [.8, -.4], armR: [.8, -.4], mood: 'determined' }); });
    } }));
  });
  fx(a('carry', 78), 'step', -8); fx(a('carry', 78) + .6, 'step', -8); fx(a('carry', 78) + 1.2, 'step', -8); fx(a('carry', 78) + 1.8, 'crunch', -9);
  shot(a('four', 78), (lt, d, t) => {
    flat(lt, push(d, W / 2, H / 2 + 10, 1.12, 1.2), { hand: 2 }, () => { tentBG(t, { blur: 7, dim: .12 });
      const c = S.c; P.bedSide(W / 2 + 60, 980, 5.2, { sick: 1, eyes: 'closed' }); glow(W / 2, 80, 900, '#ff7cc0', .12); }); });
  fx(a('four', 78), 'zap', -12); fx(a('four', 78) + .1, 'amb:calm');
  shot(a('see', 78), (lt, d, t) => {
    flatP(lt, d, W / 2, H / 2, 1.08, 1.14, () => { tentBG(t, { blur: 14, dim: .2 });
      bustR('agnes', W / 2, 720, 245, { sick: 1, bed: true, mood: 'happy', look: [.3 * Math.sin(t * .6), -.85] }); glow(W / 2 + 300, 120, 700, '#8aff90', .1); motes(t, 300, 100, 1300, 800, { n: 30, a: .5, seed: 8 }); }); });

  // =================================================================== 79–81. слова Агнес
  shot(P0(79), (lt, d, t) => {
    flat(lt, push(d, W / 2, H / 2, 1.1, 1.0), { hand: 3 }, () => { tentBG(t, { blur: 6, dim: .15 }); P.bedSide(1080, 960, 4.6, { sick: 1, eyes: 'closed' });
      DC.heroD(470, 960, 112, { view: 'side', facing: 1, mood: 'worried', lamp: false, light: .8, armL: [.5, .6], armR: [.2, .6], tint: ['#ff6ac0', .08] }); }); });
  shot(a('hand', 79), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2 + 40, 1.0, 1.12), { hand: 2 }, () => { tentBG(t, { blur: 16, dim: .45 }); P.hands(W / 2 + 40, 520, 1.15, t); }); });
  fx(a('hand', 79), 'heartbeat', -10);
  shot(a('finally', 79), (lt, d, t) => {
    flatP(lt, d, W / 2, H / 2, 1.1, 1.16, () => { tentBG(t, { dim: .4 }); bustR('agnes', W / 2, 740, 225, { sick: 1, bed: true, mood: 'tired', mouth: talk(t), look: [0, .15] }); }); });
  // 80. Эрик — воспоминание
  const memP = u => clamp((u));   // 0..1
  shot(P0(80), (lt, d, t) => { flatP(lt, d, W / 2, H / 2, 1.08, 1.14, () => { tentBG(t, { dim: .5 }); bustR('agnes', W / 2, 740, 225, { sick: 1, bed: true, mood: 'tired', mouth: talk(t), look: [.1, .1] }); }); });
  fx(P0(80), 'wind', -18);
  const tW = a('went', 80), tBack = a('came', 80);
  const polar = (p, light, man) => (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.08), { hand: 2 }, () => { const k = (man === 'walk') ? clamp((t - tW) / Math.max(.5, tBack - tW)) : (man === 'end' ? 1 : 0);
      const lk = light === 'fadeout' ? clamp(1 - (t - a('never', 80)) / 1.2) : light; P.polarNight(t, { man: k, light: lk, }); memTint(.18); vignette(.45); }); };
  shot(a('polar', 80), polar(80, 0, 'none'), { tr: 'dip' });
  fx(a('polar', 80), 'amb:wind');
  shot(a('light', 80), (lt, d, t) => polar(80, eOut(clamp(lt / 1.2)), 'none')(lt, d, t));
  fx(a('light', 80), 'sparkle', -14);
  shot(tW, (lt, d, t) => polar(80, 1, 'walk')(lt, d, t));
  for (let i = 0; i < 6; i++) fx(tW + .2 + i * .55, 'crunch', -13 - i);
  shot(a('never', 80), (lt, d, t) => polar(80, 'fadeout', 'walk')(lt, d, t));
  shot(tBack + .3, (lt, d, t) => { flatP(lt, d, W / 2, H / 2, 1.12, 1.18, () => { tentBG(t, { dim: .5 }); bustR('agnes', W / 2, 740, 225, { sick: 1, bed: true, eyes: lt > .1 ? null : null, mood: 'tired', look: [0, .45] }); tears(t, W / 2, 740 - 1.05 * 225, 225, P0(80) - 100, 2); }); }, { tr: 'dip' });
  // 81
  shot(P0(81), (lt, d, t) => { flatP(lt, d, W / 2, H / 2, 1.12, 1.22, () => { tentBG(t, { dim: .55 }); bustR('agnes', W / 2, 740, 225, { sick: 1, bed: true, mood: 'determined', mouth: talk(t), look: [0, 0] }); }); });
  shot(a('promise', 81), (lt, d, t) => { heroC(t, lt, d, tt => tentBG(tt, { dim: .45 }), { mood: 'worried', look: [0, .1] }); tears(t, W / 2, 1250 - 170 * 4.95, 170, P0(81) - 100, 1); });
  fx(a('promise', 81), 'heartbeat', -8);
  shot(a('keep', 81), (lt, d, t) => { flatP(lt, d, W / 2, H / 2, 1.1, 1.16, () => { tentBG(t, { dim: .5 }); bustR('tomas', W / 2, 740, 250, { older: .6, eyes: 'closed', mood: 'tired', tilt: .05 }); const c = S.c;
      c.fillStyle = '#4a4a56'; c.beginPath(); c.moveTo(W / 2 - 420, H); c.quadraticCurveTo(W / 2, 760 + Math.sin(t * 1.2) * 4, W / 2 + 420, H); c.fill(); }); });

  // =================================================================== 82. смерть, могила
  resAt(a('dies', 82), { ...HUD, people: 3 });
  shot(P0(82), (lt, d, t) => { const lamp = clamp(1 - lt / d * .9);
    flatP(lt, d, W / 2, H / 2, 1.12, 1.2, () => { tentBG(t, { dim: .35 + .3 * (1 - lamp) }); bustR('agnes', W / 2, 740, 225, { sick: 1, bed: true, eyes: 'closed', mood: 'tired' }); dim(t, .4 * (1 - lamp)); }); });
  fx(P0(82), 'heartbeat', -12); fx(P0(82) + 1.8, 'powerdown', -10);
  const bundleActors = (u, tomasOlder = 1) => (st, cm) => { const D = 4.6, s = cm.s(D), X0 = lerp(-1.4, 2.0, u), ph = u * 4.2, wy = Math.abs(Math.cos(ph * TAU)) * 2;
    st.add(D, () => { const L = cm.P(X0 + 2.0, 0, D), R2 = cm.P(X0 - 1.3, 0, D), k = cm.ppm(D);
      DC.tomas(R2[0], R2[1] - wy, s, { older: tomasOlder, facing: 1, walk: ph, armL: [.45, -.3], armR: [.45, -.3], mood: 'tired' });
      const c = S.c, y = (L[1] + R2[1]) / 2 - .8 * k - wy; c.save(); c.translate((L[0] + R2[0]) / 2, y); c.fillStyle = '#3a3f4c'; c.strokeStyle = '#0c0f16'; c.lineWidth = 3; rr(-1.4 * k, -.2 * k, 2.8 * k, .4 * k, .2 * k); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(120,130,150,.4)'; c.lineWidth = 2; for (const q of [-.8, 0, .8]) { c.beginPath(); c.moveTo(q * k, -.2 * k); c.lineTo(q * k, .2 * k); c.stroke(); } c.restore();
      DC.heroD(L[0], L[1] - wy, 36 * s, { view: 'side', facing: 1, mood: 'tired', legL: walkPose(ph).legL, legR: walkPose(ph).legR, armL: [.7, -.5], armR: [.7, -.5], lamp: true, beam: .3, beamLen: 220, beamA: .22 }); }); };
  shot(a('bury', 82), (lt, d, t) => { const u = clamp(lt / d);
    flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => DOUT.grave(t, { lit: .3, actors: bundleActors(u, .7) })); });
  fx(a('bury', 82), 'amb:wind'); for (let i = 0; i < 5; i++) fx(a('bury', 82) + .3 + i * .6, 'crunch', -10);
  shot(a('wrapped', 82), (lt, d, t) => { flat(lt, [[0, 1350, 640, 1.5], [d, 1350, 640, 1.55]], { hand: 3 }, () => DOUT.grave(t, { lit: .3, actors: bundleActors(1, .7) })); });
  fx(a('wrapped', 82), 'thud', -10);
  shot(a('tomas', 82), (lt, d, t) => { flat(lt, push(d, 1000, 640, 1.2, 1.5), { hand: 3, hits: [1.0, 1.8] }, () => DOUT.grave(t, { lit: .3, actors: [{ who: 'tomas', X: 2.4, D: 5.0, older: .7, facing: -1, mood: 'tired', armR: [1.6, 0] }, { who: 'hero', X: -1.2, D: 4.8, facing: 1, view: 'side', mood: 'tired', lamp: false }] })); });
  fx(a('tomas', 82) + 1.0, 'knock', -8); fx(a('tomas', 82) + 1.8, 'knock', -8);
  shot(a('two', 82), (lt, d, t) => { flat(lt, push(d, 960, 560, 2.0, 2.3), { hand: 2 }, () => DOUT.grave(t, { lit: .3, candle: 1 })); });
  fx(a('two', 82), 'wind', -12);

  // =================================================================== 83. тетрадь
  const nbK = [[0, 0], [a('very', 83) - P0(83), 3.4], [a('tower', 83) - P0(83), 4.3], [a('go', 83) - P0(83), 5.3], [a('when', 83) - P0(83), 6.3]];
  const tSky = a('sky', 83);
  shot(P0(83), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.06), { hand: 2 }, () => DUI.notebook(warp(lt, nbK), { mode: 'agnes' })); });
  fx(P0(83), 'film', -14); fx(a('very', 83) + .1, 'flap', -10);
  shot(tSky, (lt, d, t) => { heroC(t, lt, d, tt => tentBG(tt, { dim: .5 }), { mood: 'determined', look: [0, .1] }); });
  fx(tSky, 'heartbeat', -8);

  // =================================================================== 84. YEAR 6
  cardAt(84, 'THE DARK', 'YEAR 6', 'MILA LEAVES', { ...HUD, year: 6, people: 3 });
  shot(P0(84), (lt, d, t) => { const u = clamp(lt / d), pk = Math.sin(t * 3) * .12;
    flat(lt, push(d, W / 2, H / 2, 1.02, 1.1), { hand: 3 }, () => DIN.office(t, { talk: 0, stove: 1, curtain: 1, mug: 'cold', actors: [{ X: -30, Z: 270, draw: p => DC.mila(p.x, p.y, p.s * .75, { back: true, hood: true, lean: .12, armL: [.8, .4 + pk], armR: [.9, .5 - pk], shadow: 1 }) },
      { X: 110, Z: 250, draw: p => sledLow(p.x, p.y, p.s) }] })); });
  fx(P0(84), 'amb:calm'); fx(P0(84) + 1, 'clank', -12);
  shot(a('sister', 84), (lt, d, t) => { flatP(lt, d, W / 2, H / 2, 1.08, 1.14, () => { tentBG(t, { dim: .5, blur: 12 }); bustR('mila', W / 2 - 80, 700, 245, { hood: true, mood: 'determined', look: [.35, -.1], mouth: talk(t) });
    const k = eOut(clamp((lt - .7) * 2)); const c = S.c; c.save(); c.translate(1470, 480); c.globalAlpha = k; c.fillStyle = '#0b0f1a'; rr(-210, -95, 420, 190, 24); c.fill(); c.strokeStyle = '#6a8fb0'; c.lineWidth = 4; c.stroke();
    outlined('300 KM', 0, -22, 82, { fill: UI.key }); c.strokeStyle = '#7adc8a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 90 - 6); c.lineTo(0, 22 + 40); c.stroke(); c.fillStyle = '#7adc8a'; c.beginPath(); c.moveTo(-28, 70); c.lineTo(0, 100); c.lineTo(28, 70); c.fill(); outlined('SOUTH', 0, 52, 46, { fill: '#fff' }); c.restore(); }); });
  shot(a('kisses', 84), (lt, d, t) => { const kk = eIO(clamp((lt - .5) / 1.2));
    flat(lt, push(d, W / 2, H / 2, 1.1, 1.18), { hand: 2 }, () => { tentBG(t, { dim: .45 });
      const Rt = 215, tx = 760, ty = 800; bustR('tomas', tx, ty, Rt, { older: .6, mood: 'worried', look: [.2, .1], facing: 1 });
      const my = lerp(480, 690, kk), mx = lerp(1250, 1000, kk); bustR('mila', mx, my + 250, 230, { hood: true, facing: -1, tilt: lerp(.02, .35, kk), mood: 'worried', eyes: kk > .6 ? 'closed' : null }); if (kk > .9) { glow(tx + 90, ty - 255, 90, '#ffe6b0', .25); } }); });
  fx(a('kisses', 84) + 1.1, 'pop', -14);
  shot(a('promise', 84), (lt, d, t) => { heroC(t, lt, d, tt => tentBG(tt, { dim: .45 }), { mood: 'worried', look: [.3, 0], tilt: Math.sin(lt * 4) * .03 * (lt < .8 ? 1 : 0) }); });
  fx(a('promise', 84), 'heartbeat', -10);
  const tWalk = a('walks', 84), tGone = a('gone', 84);
  shot(tWalk, (lt, d, t) => { const u = clamp((t - tWalk) / Math.max(1, tGone - tWalk + .5)), fade = clamp(1 - (u - .85) / .15);
    flat(lt, push(d, W / 2 - 200, H / 2 + 60, 1.25, 1.0), { hand: 2 }, () => DOUT.nursery(t, { ...NYR({ lit: .35 }), actors: (st, cm) => { const D = lerp(11, 95, u * u * .4 + u * .6), X = lerp(-8, -22, u), s = cm.s(D), p = cm.P(X, 0, D), ph = t * 1.2;
      st.add(D, () => { if (fade <= 0) return; S.c.save(); S.c.globalAlpha = fade; sledTrail(cm, X, D, 1); DC.mila(p[0], p[1], s, { back: true, hood: true, walk: ph, headlamp: { color: 'red', len: 40 * s * 4 }, lean: .08, shadow: .6 }); S.c.restore();
        glow(p[0], p[1] - 36 * s * 5.3, 80 * s + 24, '#ff2a1a', .8 * fade); }); } })); });
  fx(tWalk, 'amb:wind'); for (let i = 0; i < 8; i++) fx(tWalk + .3 + i * .7, 'crunch', -11 - i * .8);
  shot(tGone + .2, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.06), { hand: 2 }, () => DOUT.nursery(t, NYR({ lit: .35 }))); });
  resAt(tGone, { ...HUD, year: 6, people: 2 });
  shot(a('two', 84), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.06), { hand: 3 }, () => tentRoom(t, { cam: { x: 0, y: 118, z: -40, f: 940 }, actors: [
    { X: -50, Z: 250, draw: p => DC.heroD(p.x, p.y, 27 * p.s, { view: 'back', mood: 'tired' }) }, { X: 40, Z: 270, draw: p => DC.tomas(p.x, p.y, p.s * .75, { older: .8, back: true, mood: 'tired', lean: .1 }) }] })); });
  shot(a('garden', 84), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2 + 80, 1.3, 1.0), { hand: 2 }, () => DOUT.nursery(t, NYR({ lit: .5 }))); });
  fx(a('garden', 84), 'wind', -14);

  // =================================================================== 85. YEAR 7: небо
  cardAt(85, 'THE DARK', 'YEAR 7', 'SOMETHING CHANGES', { ...HUD, year: 7, people: 2 });
  fx(P0(85), 'amb:wind');
  shot(P0(85), (lt, d, t) => { const hy = lerp(760, 360, eIO(clamp(lt / d)));
    flat(lt, [[0, W / 2, hy, 1.0], [d, W / 2, hy - 60, 1.04]], { hand: 3 }, () => DOUT.nursery(t, { ...NYR({ lit: .4 }), sky: 'brownNoon', actors: [
      { who: 'hero', X: -3, D: 13, facing: 1, view: 'side', look: [.3, -.9], mood: 'neutral', lamp: false }, { who: 'tomas', X: -1.7, D: 13.4, older: 1, facing: 1, look: [.3, -.9] }] })); });
  shot(a('sky', 85), (lt, d, t) => { heroC(t, lt, d, tt => { DOUT.skyDark(tt, 'brownNoon', { horizon: 1100 }); glow(W / 2, 900, 800, '#6a3a1a', .15); }, { mood: 'neutral', look: [0, -.9], tilt: -.05 }); });
  fx(a('sky', 85), 'riser', -22);
  shot(a('brown', 85), (lt, d, t) => { flat(lt, [[0, W / 2 + 120, 560, 1.0], [d, W / 2 - 120, 480, 1.12]], { hand: 3 }, () => { DOUT.skyDark(t, 'brown', { horizon: 900 }); glow(1200, 700, 1100, '#7a4a28', .16); }); });
  shot(a('low', 85), (lt, d, t) => { flat(lt, push(d, 960, 380, 1.5, 2.1), { hand: 2 }, () => DOUT.nursery(t, { ...NYR({ lit: .4 }), sky: 'redline' })); });
  fx(a('low', 85), 'ping', -12);

  // =================================================================== 86. пепел редеет
  shot(P0(86), (lt, d, t) => { flat(lt, push(d, W / 2, 420, 1.2, 1.35), { hand: 3 }, () => DOUT.nursery(t, { ...NYR({ lit: .4 }), sky: 'brownNoon', skyMix: { to: 'redline', k: clamp(lt / d) * .8 } })); });
  const t86 = a('after', 86), ty1 = a('year', 86), ty7 = a('seven', 86);
  shot(t86, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.04), { hand: 2 }, () => P.compareBars(lt, { t1: ty1 - t86 - .3, t2: ty7 - t86 - .6 })); });
  fx(ty1, 'tick', -10); fx(ty7 - .3, 'riser', -20); fx(ty7, 'hit', -9);
  shot(a('but', 86), (lt, d, t) => { flat(lt, push(d, W / 2, 440, 1.3, 1.6), { hand: 2 }, () => DOUT.nursery(t, { ...NYR({ lit: .4 }), sky: 'redline' })); });

  // =================================================================== 87. санки, подъём
  shot(P0(87), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.05, 1.0), { hand: 3 }, () => packSled(t, lt, [a('rope', 87) - P0(87), a('red', 87) - P0(87), a("agnes's", 87) - P0(87)])); });
  fx(a('rope', 87), 'thud', -12); fx(a('red', 87), 'click', -9); fx(a("agnes's", 87), 'flap', -10);
  shot(a('walk', 87), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.04), { hand: 3 }, () => P.hillClimb(t, { prog: .1 + lt / d * .3 })); });
  fx(a('walk', 87), 'amb:wind'); for (let i = 0; i < 14; i++) fx(a('walk', 87) + .3 + i * .5, 'crunch', -12);
  shot(a('through', 87), (lt, d, t) => { flat(lt, [[0, 900, 600, 1.4], [d, 1000, 600, 1.7]], { hand: 3 }, () => P.hillClimb(t, { prog: .4 + lt / d * .25 })); });
  shot(a('towards', 87), (lt, d, t) => { flat(lt, push(d, 1300, 520, 1.0, 1.5), { hand: 3 }, () => DOUT.tower(t, { far: 1, sky: 'brownNoon', actors: [{ who: 'hero', X: -2, D: 12, facing: 1, red: true }] })); });
  fx(a('towards', 87), 'beep', -14);

  // =================================================================== 88. свежие следы
  shot(P0(88), (lt, d, t) => { flat(lt, [[0, 960, 540, 1.0], [d, 700, 880, 1.9]], { hand: 3 }, () => DOUT.tower(t, { base: 1, sky: 'brownNoon' })); });
  fx(P0(88), 'crunch', -10); fx(P0(88) + .6, 'crunch', -10);
  shot(a('someone', 88), (lt, d, t) => { heroC(t, lt, d, tt => DOUT.tower(tt, { base: 1, sky: 'brownNoon' }), { mood: 'scared', look: [-.6, .1], facing: 1 }); dim(t, .22); });
  fx(a('someone', 88), 'heartbeat', -8);

  // =================================================================== 89. основание вышки
  shot(P0(89), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.12), { hand: 3 }, () => DOUT.tower(t, { base: 1, sky: 'brownNoon', actors: [{ who: 'hero', X: -1.7, D: 4.4, facing: 1, red: true, view: 'side' }, { who: 'tomas', X: -.6, D: 4.8, older: 1, facing: 1 }] })); });
  shot(a('metal', 89), (lt, d, t) => { flat(lt, push(d, 930, 700, 1.6, 2.0), { hand: 3 }, () => DOUT.tower(t, { base: 1, sky: 'brownNoon' })); });
  fx(a('metal', 89), 'clank', -9);
  shot(a('car', 89), (lt, d, t) => { flat(lt, push(d, 880, 690, 2.4, 2.8), { hand: 2 }, () => DOUT.tower(t, { base: 1, sky: 'brownNoon' })); });
  fx(a('car', 89), 'zap', -14);
  shot(a('timer', 89), (lt, d, t) => { flat(lt, push(d, 1020, 590, 2.8, 3.3), { hand: 2 }, () => DOUT.tower(t, { base: 1, sky: 'brownNoon' })); });
  fx(a('timer', 89), 'beep', -9); fx(a('timer', 89) + .8, 'tick', -10);
  shot(a('cable', 89), (lt, d, t) => { flat(lt, [[0, 800, 560, 1.4], [d, 640, 140, 1.1]], { hand: 2 }, () => DOUT.tower(t, { base: 1, sky: 'brownNoon' })); });
  shot(a('logbook', 89), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.05, 1.12), { hand: 2 }, () => logPlastic(t, lt)); });
  fx(a('logbook', 89), 'flap', -9);

  // =================================================================== 90. журнал
  const l0 = P0(90), tH = a('hansen', 90), tB = a('brook', 90), tN = a('hollow', 90);
  const lbK = [[0, 0], [tH - l0, .45], [tB - l0, 2.0], [tN - l0, 3.5]];
  shot(l0, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.0], [tH - l0, 800, 330, 1.25], [tB - l0, 800, 400, 1.3], [tN - l0, 800, 470, 1.4], [d, 800, 500, 1.35]], { hand: 2 }, () => DUI.logbook(warp(lt, lbK), {})); });
  fx(l0, 'film', -14); fx(tH, 'flap', -12); fx(tB, 'flap', -12); fx(tN, 'stamp', -8);

  // =================================================================== 91. ловушка
  shot(P0(91), (lt, d, t) => { heroC(t, lt, d, tt => DOUT.tower(tt, { base: 1, sky: 'brownNoon' }), { mood: 'scared', look: [0, .2] }); dim(t, .3); });
  fx(P0(91), 'heartbeat', -6);
  shot(a('anyone', 91), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.08), { hand: 3 }, () => { DOUT.ridge(t, { n: 4, progress: .25 + lt / d * .4, sky: 'black' }); memTint(.28); vignette(.4); }); }, { tr: 'flash' });
  fx(a('anyone', 91), 'engine', -12);
  shot(a('lanterns', 91), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2 + 40, 1.0, 1.1), { hand: 3 }, () => { DOUT.nursery(t, { ...NYR({ lit: 1 }), headlights: { n: 4, progress: .45 + lt / d * .3 } }); memTint(.18); }); });
  shot(a('next', 91), (lt, d, t) => { heroC(t, lt, d, tt => DOUT.tower(tt, { base: 1, sky: 'brownNoon' }), { mood: 'scared', look: [0, 0] }); dim(t, .35); });
  fx(a('next', 91), 'hit', -8);

  // =================================================================== 92. строка другой ручкой
  const l2 = P0(92), tL = a('lights', 92), tLe = a('leave', 92), tT = a('tomas', 92);
  const lb2 = [[0, 4.6], [tL - l2, 5.4], [tLe - l2, 6.9], [tT - l2, 8.6]];
  shot(l2, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.0], [tL - l2, 800, 640, 1.3], [tLe - l2, 800, 700, 1.35], [tT - l2, 800, 810, 1.6], [d, 800, 800, 1.7]], { hand: 2 }, () => DUI.logbook(warp(lt, lb2), {})); });
  fx(tL, 'flap', -12); fx(tT, 'stamp', -9); fx(tT + .2, 'heartbeat', -6);

  // =================================================================== 93. Мила у вышки
  const t93 = a('voice', 93), tTr = a('tomas', 93), tFall = a('falls', 93), tMila = a('standing', 93);
  shot(P0(93), (lt, d, t) => { heroC(t, lt, d, tt => DOUT.tower(tt, { base: 1, sky: 'brownNoon' }), { mood: lt > .8 ? 'scared' : 'worried', look: [.5, 0], tilt: .05 }); dim(t, .18); });
  fx(P0(93), 'wind', -14);
  shot(a('tomas', 93), (lt, d, t) => { const u = clamp(lt / d), fall = clamp((t - tFall) / .5), up = clamp((t - tFall - .8) / .5);
    flat(lt, [[0, W / 2 + 100, H / 2 + 80, 1.0], [d, W / 2 + 300, H / 2 + 60, 1.25]], { hand: 4, hits: [tFall - a('tomas', 93)] }, () => DOUT.tower(t, { base: 1, sky: 'brownNoon', actors: (st, cm, make) => {
      const D = 5.2, s = cm.s(D), x = lerp(-3.6, 1.8, eIO(clamp(u * 1.25))), p = cm.P(x, 0, D), ph = t * 1.7;
      st.add(D, () => { S.c.save(); S.c.translate(p[0], p[1]); const ang = lerp(0, 1.45, fall) * (1 - up); S.c.rotate(ang); DC.tomas(0, 0, s * 1.02, { older: 1, facing: 1, walk: (fall > 0 && up < 1) ? null : ph, lean: .35, mood: 'scared', armL: [1.4, -.4], armR: [1.4, -.4], shadow: 0 }); S.c.restore(); }); } })); });
  fx(a('tomas', 93), 'step', -8); for (let i = 0; i < 6; i++) fx(a('tomas', 93) + .15 + i * .22, 'step', -9);
  fx(tFall, 'thud', -8);
  shot(tMila, (lt, d, t) => { flat(lt, push(d, 1250, 640, 1.2, 1.7), { hand: 3 }, () => DOUT.tower(t, { base: 1, sky: 'brownNoon', actors: (st, cm) => {
    const Dm = 6.0, sm = cm.s(Dm), pm = cm.P(3.2, 0, Dm), Dt = 5.0, stt = cm.s(Dt), pt = cm.P(1.3, 0, Dt);
    st.add(Dm, () => { P.flourSack(pm[0] + 36 * sm * .95, pm[1] - 36 * sm * 2.9, 36 * sm * .96 * 1.1, { rot: .12 }); DC.mila(pm[0], pm[1], sm, { facing: -1, headlamp: { color: 'red', len: 200 }, hood: true, mood: 'happy', shadow: .6, rim: { c: '#ff8a70', a: .5 } }); });
    st.add(Dt, () => DC.tomas(pt[0], pt[1], stt, { older: 1, facing: 1, mood: 'happy', walk: lt < .9 ? t * 1.5 : null })); } })); });
  fx(tMila, 'ping', -10);
  resAt(P0(94), { ...HUD, year: 7, people: 3 });

  // =================================================================== 94. Мила рассказывает
  shot(P0(94), (lt, d, t) => { flatP(lt, d, W / 2, H / 2, 1.08, 1.14, () => { blurBG(14, () => DOUT.tower(t, { base: 1, sky: 'brownNoon' }), .35);
    const c = S.c; c.save(); c.translate(W / 2 + 240, 560); c.rotate(.25); P.flourSack(0, 0, 150, { rot: 0 }); c.restore(); bustR('mila', W / 2 - 40, 700, 255, { hood: true, mood: 'tired', mouth: talk(t), look: [.1, .1] }); glow(W / 2 - 190, 330, 300, '#ff3a28', .35); }); });
  fx(P0(94), 'amb:wind');
  const tThey = a('lanterns', 94), tMine = a('mine', 94), tSoon = a('soon', 94);
  shot(tThey, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2 + 40, 1.0, 1.1), { hand: 3 }, () => { DOUT.tower(t, { far: 1, sky: 'black', on: 0, actors: (st, cm) => { const u = clamp(lt / d);
    st.add(8, () => { const p = cm.P(-1, 0, 8), s = cm.s(8); S.c.save(); S.c.translate(p[0], p[1]); S.c.rotate(-1.35); DC.mila(0, 0, s, { hood: true, lean: .3, mood: 'tired', shadow: .2 }); S.c.restore(); });
    for (let i = 0; i < 3; i++) { const D = lerp(24, 10, eOut(u)) + i * 1.5, X = -3 + i * 2.2 + 1; st.add(D, () => { const p = cm.P(X, 0, D), s = cm.s(D); DC.lantern(p[0], p[1], s, { i, facing: -1, walk: u < .8 ? t * (.8 + i * .05) : null, lit: 1 }); }); } } }); memTint(.2); vignette(.4); }); }, { tr: 'dip' });
  fx(tThey, 'amb:wind'); fx(tThey + .5, 'crunch', -12); fx(tThey + 1.1, 'crunch', -12);
  shot(tMine, (lt, d, t) => { flatP(lt, d, W / 2, H / 2, 1.1, 1.18, () => { blurBG(14, () => DOUT.mine(t, { crowd: 8 }), .4); bustR('mila', W / 2, 700, 250, { hood: false, mood: 'neutral', mouth: talk(t), look: [.05, 0] }); }); }, { tr: 'dip' });
  fx(tMine, 'amb:crowd', -18);
  shot(tSoon, (lt, d, t) => {
    flat(lt, [[0, W / 2 - 100, H / 2, 1.1], [d, W / 2 + 120, H / 2, 1.0]], { hand: 3 }, () => { DOUT.tower(t, { base: 1, sky: 'brownNoon', actors: [
      { who: 'mila', X: 1.2, D: 4.8, facing: -1, hood: true, headlamp: { color: 'red', len: 140 }, mood: 'happy' }, { who: 'tomas', X: 0, D: 4.6, older: 1, facing: 1, mood: 'happy' }, { who: 'hero', X: -1.7, D: 4.5, facing: 1, view: 'side', red: true, mood: 'happy' }] }); }); });
  fx(tSoon, 'pop', -9); fx(tSoon + .5, 'sparkle', -14);

  // =================================================================== 95. шахта
  const mm = [[0, 0], [a('twenty', 95) - P0(95), 2.2], [a('warm', 95) - P0(95), 4.6]];
  shot(P0(95), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.05), { hand: 2 }, () => DUI.mineMap(warp(lt, mm), {})); });
  fx(a('twenty', 95), 'ping', -10); fx(a('twenty', 95) + 1.4, 'hit', -9);
  shot(a('warm', 95), (lt, d, t) => { flat(lt, [[0, 520, 560, 1.4], [d, 760, 540, 1.1]], { hand: 3 }, () => DOUT.mine(t, { crowd: 12, windowsLit: 1, lanterns: 1 })); });
  fx(a('warm', 95), 'amb:crowd', -16); fx(a('warm', 95), 'ignite', -12);
  const t3 = a('three', 95);
  shot(t3, (lt, d, t) => { flat(lt, push(d, 1150, 600, 1.0, 1.35), { hand: 3 }, () => { DOUT.mine(t, { crowd: 18, windowsLit: 1, lanterns: 1 }); const k = spring(lt, .15, 3, .45); outlined('300 PEOPLE', 1000, 400, 120, { fill: UI.key, scale: .6 + .4 * Math.min(1, k), alpha: clamp(lt * 4) * clamp((d - lt) * 4) }); }); });
  fx(t3, 'pop', -9);
  const tL3 = a('with', 95, 1), tS3 = a('with', 95, 2), tD3 = a('with', 95, 3);
  shot(tL3, (lt, d, t) => { flat(lt, push(d, 600, 600, 1.4, 1.6), { hand: 3 }, () => { DOUT.mine(t, { crowd: 12, windowsLit: 1, lanterns: 1 }); tagWord('LIGHT', lt, 1000, 420, '#ffd23f'); }); });
  shot(tS3, (lt, d, t) => { flat(lt, [[0, 1100, 560, 1.4], [d, 1300, 560, 1.7]], { hand: 3 }, () => { DOUT.mine(t, { crowd: 14, windowsLit: 1 }); tagWord('SCHOOL', lt, 1100, 420, '#7adc8a'); }); });
  shot(tD3, (lt, d, t) => { flat(lt, push(d, 600, 620, 1.5, 1.7), { hand: 3 }, () => { DOUT.mine(t, { crowd: 10, windowsLit: 1 }); tagWord('DOCTOR', lt, 900, 420, '#ff7a7a'); }); });
  fx(tL3, 'ping', -12); fx(tS3, 'ping', -12); fx(tD3, 'ping', -12);

  // =================================================================== 96. Коул
  const mineAct = (extra = []) => ({ crowd: 10, windowsLit: 1, lanterns: 1, actors: extra });
  shot(P0(96), (lt, d, t) => { flat(lt, push(d, 520, 600, 1.3, 1.6), { hand: 3 }, () => DOUT.mine(t, mineAct([{ who: 'lantern', i: 1, X: -6.2, D: 22, facing: -1, carry: false, mood: 'neutral', rim: { c: '#ffb860', a: .7 } }]))); });
  fx(P0(96), 'amb:crowd', -16);
  shot(a('taking', 96), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => { DOUT.ridge(t, { n: 4, progress: .5 + lt / d * .35, sky: 'black' }); }); });
  fx(a('taking', 96), 'engine', -11);
  shot(a('nobody', 96), (lt, d, t) => { flat(lt, push(d, 1000, 600, 1.2, 1.55), { hand: 3 }, () => DOUT.mine(t, mineAct())); });
  shot(a('said', 96), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => DOUT.farmDoor(t, { red: 0, open: 0, actors: [{ who: 'lantern', i: 1, X: 3.6 - (lt / d) * 2.2, D: 5, facing: 1, walk: t * .8, mood: 'neutral', lit: 1 }] })); });
  fx(a('said', 96), 'amb:wind'); fx(a('said', 96), 'step', -12);
  shot(a('hid', 96), (lt, d, t) => { flat(lt, push(d, W / 2 + 100, H / 2 + 60, 1.1, 1.0), { hand: 3 }, () => DOUT.townFromHill(t, { blackout: .97, sky: 'black', actors: [{ who: 'lantern', i: 2, X: -2.5 + lt * .2, D: 12, facing: 1, walk: t * .7, lit: 1 }] })); });

  // =================================================================== 97. мука и следы
  shot(P0(97), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.08), { hand: 3 }, () => DOUT.gate(t, { flour: 1, seeds: 0, mitten: 0 })); });
  fx(P0(97), 'amb:wind'); fx(P0(97) + .4, 'thud', -10);
  shot(a('that', 97), (lt, d, t) => { const u = eIO(clamp(lt / d)); flat(lt, push(d, 900, 640, 1.2, 1.55), { hand: 3 }, () => DOUT.gate(t, { flour: 1, mitten: 0, actors: (st, cm) => {
    st.add(4, () => { const c = S.c; for (let i = 0; i < 8; i++) { const p = cm.P(-2.4 + i * .28, 0, 2.6 + (i % 2) * .2), s = cm.s(3); c.fillStyle = 'rgba(12,16,24,.5)'; ell(p[0], p[1], 18 * s, 6 * s); c.fill(); } });
    st.add(6, () => { const p = cm.P(1.2, 0, 6), s = cm.s(6); DC.lantern(p[0], p[1], s, { i: 1, facing: -1, tilt: .12 * u, lean: .14 * u, lit: 1, carry: true, mood: 'neutral' }); }); } })); });
  fx(a('that', 97), 'step', -12);
  shot(a('because', 97), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.05), { hand: 3 }, () => tentRoom(t, { cam: { x: 0, y: 118, z: -40, f: 940 }, actors: [
    { X: -50, Z: 250, draw: p => DC.heroD(p.x, p.y, 27 * p.s, { view: 'back', mood: 'tired' }) }, { X: 40, Z: 270, draw: p => DC.tomas(p.x, p.y, p.s * .75, { older: 1, back: true, mood: 'tired' }) }] })); });
  fx(a('because', 97), 'amb:calm');
  shot(a('alone', 97), (lt, d, t) => { flat(lt, [[0, W / 2, H / 2 + 100, 1.7], [d, W / 2, H / 2, 1.0]], { hand: 2 }, () => DOUT.nursery(t, NYR({ lit: .5 }))); });
  fx(a('alone', 97), 'wind', -12);
  shot(a('twenty', 97), (lt, d, t) => { flat(lt, [[0, 520, 540, 1.1], [d, 1400, 540, 1.1]], { hand: 3 }, () => { DOUT.ridge(t, { n: 0, progress: 0, sky: 'black', nurseryX: 360, nurseryGlow: .8, townLights: .12 }); glow(1500, 520, 220, '#ffb060', .6); glow(1500, 520, 60, '#fff0c8', .8); }); });
  fx(a('twenty', 97), 'whoosh', -14);

  // =================================================================== 98. правило 3
  shot(P0(98), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.05), { hand: 2 }, () => DUI.rules(lt + 5, { n: 4, hi: 2 })); });
  fx(P0(98), 'tick', -10);
  const tAg = a('agnes', 98), tLi = a('light', 98, 1);
  shot(tAg, (lt, d, t) => { const mx = clamp(lt / 1.2); flat(lt, push(d, W / 2, H / 2, 1.0, 1.08), { hand: 3 }, () => { DOUT.tower(t, { far: 1, sky: 'black' }); S.c.save(); S.c.globalAlpha = .62 * mx * (lt > d - .3 ? clamp((d - lt) / .3) : 1);
    bustR('agnes', 560, 800, 330, { sick: .6, mood: 'tired', look: [.4, 0] }); S.c.restore(); }); });
  shot(a('and', 98, 0), (lt, d, t) => { flat(lt, push(d, 1180, 200, 1.2, 1.8), { hand: 3, hits: [.1] }, () => { const on = .55 + .45 * Math.sin(t * 9); DOUT.tower(t, { far: 1, sky: 'black', on });  S.c.fillStyle = `rgba(255,60,40,${.14 * on})`; S.c.fillRect(0, 0, W, H); }); });
  fx(a('and', 98, 0), 'beep', -10);
  shot(a('also', 98), (lt, d, t) => { flat(lt, push(d, 900, 700, 1.0, 1.3), { hand: 3 }, () => { DOUT.gate(t, { flour: 1, seeds: 1, mitten: 0 }); }); });
  fx(a('also', 98), 'pop', -10);

  // =================================================================== 99. YEAR 10
  cardAt(99, 'THE DARK', 'YEAR 10', 'THE MINE', { year: 10, temp: -18, people: 303 });
  fx(PE(98) + .3, 'amb:none');
  shot(P0(99), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => DOUT.mine(t, { crowd: 24, windowsLit: 1, lanterns: 1, actors: [{ who: 'hero', X: 1.2, D: 9, facing: 1, view: 'side', mood: 'happy', lamp: false }, { who: 'tomas', X: 2.2, D: 9.2, older: 1, mood: 'happy', facing: 1 }, { who: 'mila', X: 3.3, D: 9, facing: -1, mood: 'happy', hood: false }] })); });
  fx(P0(99), 'amb:crowd', -14); fx(P0(99), 'mus', .45);
  shot(a('wake', 99), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.03), { hand: 2 }, () => DUI.clock(lt + .4, { hour: 6.5 + eIO(clamp(lt / d)) * 17 })); });
  fx(a('wake', 99), 'beep', -10); fx(a('eat', 99), 'ping', -12); fx(a('sleep', 99), 'ping', -12);
  shot(a('turns', 99), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.06), { hand: 2 }, () => DUI.rules(lt + 3, { n: 4, hi: 1 })); });
  fx(a('turns', 99), 'stamp', -10);

  // =================================================================== 100. все выходят из шахты
  resAt(P0(100), null);
  shot(P0(100), (lt, d, t) => { const e = eIO(clamp(lt / d)); flat(lt, push(d, 520, 600, 1.0, 1.25), { hand: 3 }, () => DOUT.mine(t, { crowd: 26, windowsLit: 1, lanterns: 1, exit: .15 + e * .6, sunrise: .03 })); });
  fx(P0(100), 'amb:crowd', -14); fx(P0(100), 'door', -10); fx(P0(100) + .3, 'steps', -10);
  shot(a('forecast', 100), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => DIN.office(t, { view: 'radio', talk: .5 + .5 * Math.sin(t * 12), curtain: 1, mug: 'hot' })); });
  fx(a('forecast', 100), 'radio', -10); fx(a('forecast', 100), 'static', -16);
  shot(a('first', 100), (lt, d, t) => { flat(lt, push(d, 520, 600, 1.2, 1.5), { hand: 3 }, () => DOUT.mine(t, { crowd: 30, windowsLit: 1, lanterns: 1, exit: .85, sunrise: .08 + lt / d * .1 })); });
  fx(a('first', 100), 'riser', -16);

  // =================================================================== 101. РАССВЕТ — главный кадр
  fx(P0(101), 'mus', .8);
  shot(P0(101), (lt, d, t) => { const k = .15 * eIO(clamp(lt / d)) + .08; flat(lt, push(d, 600, 600, 1.2, 1.35), { hand: 2 }, () => { DOUT.mine(t, { crowd: 34, windowsLit: 1, exit: 1, sunrise: k, sunX: 300 }); }); });
  shot(a('then', 101), (lt, d, t) => { const k = .28 + .3 * eIO(clamp(lt / d)); flat(lt, push(d, 620, 580, 1.25, 1.4), { hand: 2 }, () => { DOUT.mine(t, { crowd: 34, windowsLit: 1, exit: 1, sunrise: k, sunX: 300 }); sunBloom(t, 300, 470, k * .5); }); });
  fx(a('then', 101), 'riser', -14);
  shot(a('single', 101), (lt, d, t) => { const k = .62 + .3 * eIO(clamp(lt / d)); flat(lt, [[0, 700, 600, 1.35], [d, 520, 560, 1.12]], { hand: 2, hits: [] }, () => { DOUT.mine(t, { crowd: 34, windowsLit: 1, exit: 1, sunrise: k, sunX: 300 }); sunBloom(t, 300, 470, k); goldSparkle(t, k); }); });
  fx(a('single', 101), 'hit', -6); fx(a('single', 101) + .2, 'sparkle', -8);
  shot(a('three', 101), (lt, d, t) => { cheer(t, lt, d); });
  fx(a('three', 101), 'crowd', -6); fx(a('three', 101), 'amb:crowd', -10);
  shot(a('some', 101), (lt, d, t) => { flatP(lt, d, W / 2, H / 2, 1.05, 1.12, () => { sunBG(t); const R = 240; bustR('mila', W / 2 - 260, 720, R, { hood: false, mood: 'happy', rim: null, look: [.3, -.3], tilt: .03 }); tears(t, W / 2 - 260, 720 - 1.05 * R * .96 / .96, R, P0(101), 3);
    bustR('tomas', W / 2 + 270, 780, R * .85, { older: 1, mood: 'happy', look: [-.3, -.3] }); sunWash(.35); }); });
  fx(a('some', 101), 'sparkle', -12);

  // =================================================================== 102. тетрадь на ступенях
  shot(P0(102), (lt, d, t) => { const k = clamp(lt / 1.2); flat(lt, push(d, W / 2, H / 2, 1.05, 1.0), { hand: 2 }, () => P.notebookSteps(t, { k, sun: 1, hand: clamp((lt - 1.4) / 1.1) })); });
  fx(P0(102), 'thud', -10); fx(P0(102) + .2, 'flap', -12);
  shot(a('just', 102), (lt, d, t) => { const k = eOut(clamp(lt / .8)); flat(lt, push(d, W / 2, H / 2, 1.0, 1.04), { hand: 2 }, () => { P.notebookSteps(t, { k: 1, sun: 1, hand: 1 }); S.c.save(); S.c.globalAlpha = k * .92; DUI.svalbard(7.5 + lt * .3, {}); S.c.restore(); }); }, { tr: 'dip' });
  shot(a('liked', 102), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.08), { hand: 2 }, () => { P.notebookSteps(t, { k: 1, sun: 1, hand: 1 }); const k = eOut(clamp(lt / 1.3)) * clamp((d - lt) / 1.0 + .2);
    S.c.save(); S.c.globalAlpha = .55 * Math.min(1, k); bustR('agnes', 1500, 600, 200, { sick: 0, mood: 'happy', look: [-.4, .2] }); S.c.restore(); glow(1500, 400, 520, '#ffe6a0', .25 * k); }); });
  fx(a('liked', 102), 'sparkle', -12);

  // =================================================================== 103. финал
  const tTell = a('somewhere', 103);
  shot(P0(103), (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.04), { hand: 2 }, () => DUI.commentQ(lt, { q: 'WAS AGNES RIGHT?', options: ['AGNES', 'COLE'] })); });
  shot(tTell, (lt, d, t) => { const u = clamp(lt / d); flat(lt, push(d, 1100, 600, 1.25, 1.0), { hand: 2 }, () => { DOUT.nursery(t, { ...NYR({ lit: .8 }), sky: 'sunrise', sunX: 1250, officeLit: 1, litAll: 0, snow: 1, actors: [
    { who: 'hero', X: -4.6, D: 19, facing: 1, view: 'side', mood: 'happy', lamp: false }, { who: 'tomas', X: -3.4, D: 19.2, older: 1, facing: 1, mood: 'happy' }, { who: 'mila', X: -2.3, D: 19.1, facing: 1, hood: false, mood: 'happy' }] }); sunBloom(t, 1250, 330, .6); dim(t, clamp((u - .82) / .18)); }); }, { out: 'dip' });
  fx(tTell, 'sparkle', -12); fx(tTell, 'mus', .7);

  // =============================== локальные хелперы, использующие X ===============================
  function NYR(o) { return { dead: [2, 3, 4], collapsed2: true, curtained: true, leak: .35, snow: 1, officeLit: 0, ...o }; }
  function snowFlakes(t) { S.c.save(); const c = S.c; c.fillStyle = 'rgba(235,245,255,.5)'; for (let i = 0; i < 40; i++) { const x = (rnd(i, 1) * W + t * 20) % W, y = (rnd(i, 2) * H + t * (30 + rnd(i, 3) * 40)) % H; ell(x, y, 1.5 + rnd(i, 4) * 2, 1.5); c.fill(); } S.c.restore(); }
  function vignette(a) { const c = S.c, g = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  function tagWord(s, lt, x, y, col) { const k = spring(lt, .1, 3.2, .45); const c = S.c; c.save(); c.translate(x, y); c.scale(.6 + .4 * Math.min(1.1, k), .6 + .4 * Math.min(1.1, k)); outlined(s, 0, 0, 110, { fill: col, alpha: clamp(lt * 5) }); c.restore(); }
  function sledLow(x, y, s) { P.sled2D(x, y, 36 * s * 5, { dir: 1 }); }
  function sledTrail(cm, X, D, dir) { const p = cm.P(X + .9 * dir, 0, D + .5), k = cm.ppm(D + .5); P.sled2D(p[0], p[1], k, { dir }); }
  function flourSackBig(c) { P.flourSack(0, 0, 90, { rot: .2 }); }
  function sunWash(k) { const c = S.c; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, `rgba(255,210,130,${k})`); g.addColorStop(1, 'rgba(255,210,130,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
  function sunBG(t) { const c = S.c; DOUT.skyDark(t, 'sunrise', { horizon: 760, sunX: 300 }); const g = c.createLinearGradient(0, 760, 0, H); g.addColorStop(0, '#f0d8b8'); g.addColorStop(1, '#8a8aa0'); c.fillStyle = g; c.fillRect(0, 760, W, H - 760); glow(300, 760, 1300, '#ffd88e', .6); }
  function sunBloom(t, x, y, k) { glow(x, y, 1100 * k + 200, '#ffd88e', .5 * k); glow(x, y, 360 * k + 80, '#fff4d0', .8 * k); const c = S.c; c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const a0 = -.15 + i * .1 + Math.sin(t * .4 + i) * .01, g = c.createLinearGradient(x, y, x + Math.cos(a0) * 1700, y + Math.sin(a0) * 1700 * .9); g.addColorStop(0, `rgba(255,230,160,${.13 * k})`); g.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a0 - .02) * 1800, y + Math.sin(a0 - .02) * 1800); c.lineTo(x + Math.cos(a0 + .02) * 1800, y + Math.sin(a0 + .02) * 1800); c.closePath(); c.fill(); } c.restore(); }
  function goldSparkle(t, k) { const c = S.c; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const x = 500 + rnd(i, 1) * 1400, y = 640 + rnd(i, 2) * 380, ph = Math.sin(t * (2 + rnd(i, 3) * 3) + i * 3), a = Math.max(0, ph) * .9 * k; c.fillStyle = `rgba(255,236,170,${a})`; const r = 2 + rnd(i, 4) * 3; ell(x, y, r, r * .6); c.fill(); } c.restore(); }
  function cheer(t, lt, d) {
    flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 4, hits: [.1, .8, 1.5] }, () => { sunBG(t);
      const base = 930, jump = (ph, a2) => Math.abs(Math.sin(t * 6 + ph)) * a2;
      // толпа за ними (мелкие силуэты)
      for (let i = 0; i < 16; i++) { const x = 100 + i * 120 + rnd(i, 3) * 30, y = 780 + (i % 3) * 14, s = .5; DC.lantern(x, y - jump(i, 26), s * .9, { i: i, carry: false, facing: i % 2 ? 1 : -1, armL: [-2.6, 0], armR: [2.6, 0], lit: 0, mood: 'happy', rim: { c: '#ffd890', a: .8 }, shadow: .4 }); }
      DC.mila(560, base - jump(1, 40), 3.4, { facing: 1, hood: false, mood: 'happy', armL: [-2.7 - Math.sin(t * 9) * .2, 0], armR: [2.7, 0], rim: { c: '#ffd890', a: .9 }, shadow: .6 });
      DC.tomas(1240, base - jump(2.5, 50), 3.9, { older: 1, facing: -1, mood: 'happy', armL: [-2.8, 0], armR: [2.6, 0], rim: { c: '#ffd890', a: .9 }, shadow: .6 });
      DC.heroD(900, base - jump(.5, 34), 128, { view: 'front', mood: 'happy', armL: [-2.7, 0], armR: [2.7, 0], lamp: false, rim: { c: '#ffd890', a: .9 }, light: .9 });
      sunWash(.3); goldSparkle(t, .8); });
  }
  function packSled(t, lt, ks) {
    const c = S.c; blurBG(12, () => DOUT.nursery(t, { ...NYR({ lit: .3 }), sky: 'brownNoon' }), .35);
    const g = c.createLinearGradient(0, 780, 0, H); g.addColorStop(0, '#6a6e7c'); g.addColorStop(1, '#2a2e38'); c.fillStyle = g; c.fillRect(0, 800, W, H - 800);
    const sx = W / 2, sy = 900, pop = i => Math.min(1.12, spring(lt, ks[i], 3, .45)) * (lt >= ks[i] ? 1 : 0);
    P.sled2D(sx, sy, 520, { dir: 1, load: 0 });
    const top = sy - 520 * .14 * 1.2;
    // верёвка: бухта
    let k = pop(0); if (k > 0) { c.save(); c.translate(sx - 220, top - 30 * k); c.scale(k, k); c.strokeStyle = '#b89a62'; c.lineWidth = 12; for (let i = 0; i < 4; i++) { c.beginPath(); ell(0, 0, 70 - i * 6, 28 - i * 2); c.stroke(); } c.restore(); }
    // красный налобник
    k = pop(1); if (k > 0) { c.save(); c.translate(sx + 20, top - 38 * k); c.scale(k, k); c.strokeStyle = '#222'; c.lineWidth = 14; c.beginPath(); c.arc(0, 8, 56, Math.PI, 0); c.stroke(); c.fillStyle = '#2a2c30'; rr(-36, -34, 72, 48, 10); c.fill(); c.fillStyle = '#ff3a28'; ell(0, -10, 16, 16); c.fill(); glow(0, -10, 130, '#ff2a18', .7); c.restore(); }
    // тетрадь Агнес
    k = pop(2); if (k > 0) { c.save(); c.translate(sx + 250, top - 30 * k); c.scale(k, k); c.fillStyle = '#4e2e20'; c.strokeStyle = '#0c0f16'; c.lineWidth = 5; rr(-95, -62, 190, 124, 8); c.fill(); c.stroke(); c.fillStyle = '#efe0c0'; rr(-60, -30, 100, 40, 4); c.fill(); c.fillStyle = '#2a3550'; c.font = '34px Caveat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Agnes', -10, -8); c.restore(); }
    DC.heroD(330, 960, 130, { view: 'side', facing: 1, mood: 'determined', lamp: false, armL: [.9, .4], armR: [.7, .5], leanX: 0 });
    DC.tomas(1620, 960, 3.5, { older: 1, facing: -1, mood: 'determined', armL: [.8, .5], armR: [.9, .4] });
    vignette(.4);
  }
  function logPlastic(t, lt) { const c = S.c; blurBG(10, () => DOUT.tower(t, { base: 1, sky: 'brownNoon' }), .5);
    c.save(); c.translate(W / 2, 600 + (1 - eOut(clamp(lt * 1.5))) * 120); c.rotate(-.04);
    c.fillStyle = '#2a303a'; c.strokeStyle = INK2; c.lineWidth = 6; rr(-300, -230, 600, 460, 18); c.fill(); c.stroke(); c.fillStyle = '#e8e4d8'; rr(-270, -200, 540, 400, 10); c.fill();
    c.fillStyle = '#1c3a9a'; c.font = '60px Caveat'; c.textAlign = 'center'; c.fillText('LOGBOOK', 0, -90); for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(28,58,154,.5)'; c.fillRect(-210, -30 + i * 44, 420 - (i % 3) * 70, 6); }
    // пластик
    c.fillStyle = 'rgba(200,225,245,.2)'; rr(-318, -250, 636, 500, 30); c.fill(); c.strokeStyle = 'rgba(230,245,255,.6)'; c.lineWidth = 4; rr(-318, -250, 636, 500, 30); c.stroke();
    c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(-300, -240, 200, 160); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(.35, 'rgba(255,255,255,0)'); c.fillStyle = g; rr(-318, -250, 636, 500, 30); c.fill(); c.restore();
    vignette(.5); }
}
const INK2 = '#0c0f16';
