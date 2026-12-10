// Часть 3 (абзацы 53–76): Коул и Фонари, SOS-ответ, фары в долине, ОБЕЩАННАЯ СЦЕНА (лопата/лампы), прятки в темноте, подарки у ворот,
// тёмные годы под шатром. Правила кадра: engine2/RULES.md. Всё время — только через A()/P0()/PE()/AT().
import { S, TAU, clamp, lerp, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, glow, darkness, contactShadow, sparks, shards, motes, snow, flat, pan, push, closeUp, card, hero, handPos, armTo,
  outlined, pill, UI, proj, cam, stage, DOUT, DIN, DUI, DC } from './kit.js';
import * as P from './props3.js';
const W = 1920, H = 1080, cl = clamp;
const { DCAST } = DC;
const smooth = k => { k = cl(k); return k * k * (3 - 2 * k); };

export function part3(X) {
  const { A, P0, PE, AT, fx, shot, resAt, noSubAt } = X;
  const p = P0;
  const sh = (t0, fn, o) => { if (typeof location !== 'undefined' && /shotlog/.test(location.search)) console.log('SHOT ' + t0.toFixed(3)); shot(t0, (lt, d, t) => fn(lt, d, t, a => a - t0), o); };   // r(абс. время) -> время внутри плана
  const beats = (t0, t1, step, gain = -6, kind = 'heartbeat') => { for (let t = t0; t < t1; t += step) fx(t, kind, gain); };
  // SOS-вышка: фронты огня из sosOn (для звука) — один цикл (8 с) от момента t0
  const sosEdges = t0 => { let prev = 0; for (let u = 0; u < 7.9; u += .02) { const v = DOUT.sosOn(u) > .5 ? 1 : 0; if (v && !prev) fx(t0 + u, 'beep', -16); prev = v; } };
  // фигуры для 3D-комнат
  const person3 = (st, who, X0, Z0, o = {}) => DIN.personAt3(X0, Z0, who === 'agnes' ? DCAST.agnes : who === 'mila' ? DCAST.mila : DCAST.tomas, { st, ...o });
  const hero3 = (st, X0, Z0, o = {}) => DIN.heroAt3(X0, Z0, { st, ...o });
  const dolly = (lt, d, a, b) => { const u = eIO(cl(lt / d)), r = {}; for (const k in a) r[k] = lerp(a[k], b[k], u); return r; };
  const faceUp = (t, lt, d, bg, o = {}) => flat(lt, push(d, W / 2, 560, 1.0, 1.08), {}, () => { bg(t); hero(W / 2, 1560, 190, { view: 'front', ...o }); });
  const snowPix = (t, n = 80, a = .7) => snow(t, { n, a, wind: 30, speed: 90, seed: 4 });

  // башня и таймлайн её огня: мигает SOS до «tower goes dark», потом тишина, одна длинная вспышка, затем снова SOS
  const tS = A('blinks', 59), tDark = A('dark', 61), tLong = A('long', 61);
  const towerOn = t => t < tDark ? DOUT.sosOn(t - tS) : (t >= tLong && t < tLong + 1.5 ? smooth(Math.min(1, (t - tLong) / .12)) * smooth(Math.min(1, (tLong + 1.5 - t) / .3)) : (t > A('whoever', 62) ? DOUT.sosOn(t - tS) : 0));
  const towerFar = (t, o = {}) => DOUT.tower(t, { far: 1, on: towerOn(t), ...o });

  // ================= карточка DAY 330 =================
  fx(PE(52) + .2, 'amb:none'); fx(PE(52) + .2, 'mus', .3);
  sh(PE(52) + .2, (lt, d, t) => card(t, lt, d, 'THE LANTERNS', 'DAY 330', null));
  noSubAt(PE(52) + .2, p(53));
  resAt(p(53), { day: 330 });

  // ================= 53. колонна на гребне, CB оживает =================
  fx(p(53), 'amb:wind', -4); fx(p(53), 'mus', .45); fx(p(53) + .2, 'engine', -12); fx(p(53) + 2.5, 'rumble', -10);
  const pr53 = t => lerp(.04, .5, cl((t - p(53)) / (PE(53) - p(53) - 3)));
  sh(p(53), (lt, d, t, r) => flat(lt, [[0, 960, 540, 1.0], [d, 1050, 560, 1.12]], { hits: [] }, () => DOUT.ridge(t, { n: 5, progress: pr53(t), snowN: 140 })));
  sh(A('line', 53) - .3, (lt, d, t, r) => flat(lt, [[0, 1500, 600, 2.2], [d, 800, 600, 2.4]], { hand: 5 }, () => DOUT.ridge(t, { n: 5, progress: pr53(t), snowN: 140 })), { tr: 'whip', dir: 1 });
  fx(A('funeral', 53), 'wind', -6);
  sh(A('slow', 53) - .1, (lt, d, t, r) => flat(lt, [[0, 760, 640, 2.8], [d, 1200, 620, 2.4]], { hand: 6 }, () => DOUT.ridge(t, { n: 5, progress: pr53(t) + .08, snowN: 160 })));
  fx(A('old', 53) - .1, 'static', -9); fx(A('crackles', 53), 'radio', -4);
  sh(A('old', 53) - .2, (lt, d, t, r) => {   // контора: приёмник оживает
    const talk = t > A('crackles', 53) - .05 ? .4 + .6 * Math.abs(Math.sin(lt * 17)) : 0;
    DIN.office(t, { view: 'radio', talk, curtain: 1, mug: 'cold', cam: dolly(lt, d, { x: -100, y: 120, z: 150, f: 1000, yaw: -.25 }, { x: -115, y: 116, z: 220, f: 1100, yaw: -.22 }) });
  }, { tr: 'dip' });

  // ================= 54. голос Коула =================
  fx(p(54), 'amb:calm', -6); fx(p(54), 'static', -10); fx(p(54) + .1, 'radio', -6);
  sh(p(54), (lt, d, t, r) => {
    DIN.office(t, { view: 'radio', talk: .5 + .5 * Math.sin(lt * 14) * Math.sin(lt * 5.3), curtain: 1, mug: 'cold', cam: dolly(lt, d, { x: -115, y: 116, z: 220, f: 1100, yaw: -.22 }, { x: -125, y: 112, z: 290, f: 1250, yaw: -.18 }) });
  });
  sh(A('know', 54) - .2, (lt, d, t, r) => {   // все в конторе слушают
    DIN.office(t, { talk: .3 + .5 * Math.abs(Math.sin(lt * 13)), curtain: 1, cam: dolly(lt, d, { x: 20, y: 140, z: -60, f: 950 }, { x: 0, y: 140, z: 10, f: 1050 }),
      actors: st => { person3(st, 'agnes', -100, 330, { facing: 1, mood: 'worried', look: [-8, 0] }); person3(st, 'mila', 20, 340, { facing: 1, mood: 'worried', look: [-8, 0] }); person3(st, 'tomas', 95, 330, { facing: -1, mood: 'scared' });
        hero3(st, 170, 240, { view: 'back', mood: 'worried', lamp: false }); } });
  }, { tr: 'whip', dir: -1 });
  fx(A('safe', 54), 'ping', -8);
  sh(A('belongs', 54) - .2, (lt, d, t, r) => {   // Мила тянется к обещанию «безопасно»
    flat(lt, [[0, 960, 600, 1.0], [d, 940, 580, 1.1]], { hand: 3 }, () => { const c = S.c; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120d0a'); g.addColorStop(1, '#2a1c12'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      glow(1500, 600, 900, '#7dff7d', .1 + .1 * Math.abs(Math.sin(lt * 13))); glow(700, 600, 800, '#ffb860', .22);
      DC.bust('mila', 760, 900, 3.4, { mood: lt > 1.8 ? 'scared' : 'worried', facing: 1, look: [.5, 0] }); DC.bust('tomas', 1250, 710, 2.6, { mood: 'scared', facing: -1 }); });
  });
  fx(A('hide', 54), 'hit', -7);
  sh(A('hide', 54) - .25, (lt, d, t, r) => {   // «Hide it, and we'll find it» — Агнес замирает, лампа дрожит
    flat(lt, [[0, 960, 560, 1.0], [d, 960, 540, 1.16]], { hits: [r(A('hide', 54))], punch: .06 }, () => { const c = S.c; c.fillStyle = '#07080c'; c.fillRect(0, 0, W, H);
      glow(1400, 560, 700, '#7dff7d', .08 + .12 * Math.abs(Math.sin(lt * 15))); glow(560, 540, 600, '#ffb860', .18 * (.8 + .2 * Math.sin(lt * 30)));
      DC.bust('agnes', 880, 960, 4.2, { mood: 'determined', facing: 1, look: [.3, 0], blink: 0 }); });
  });

  // ================= 55. Фонари =================
  fx(p(55), 'amb:wind', -5); fx(p(55), 'mus', .45);
  const lanterns = (t, base, walk, o = {}) => (st, cm, make) => {
    [[-3.4, 7.2, 0], [-1.4, 7.5, 2], [1.8, 7.0, 1]].forEach(([x0, dd, i]) => { const s = cm.s(dd), pp = cm.P(x0 + (walk ? (t - base) * .9 * (o.dir ?? 1) : 0), 0, dd);
      st.add(dd, () => DC.lantern(pp[0], pp[1], s, { i, facing: o.dir ?? 1, walk: walk ? (t - base) * 1.1 + i * .3 : undefined, lit: 1, carry: true, rim: { c: '#ff9a50', a: .35, dir: [1, -.2] } }), { kind: 'person', x: pp[0], y: pp[1], s }); });
  };
  sh(p(55), (lt, d, t, r) => flat(lt, [[0, 960, 600, 1.1], [d, 960, 600, 1.35]], { hand: 4 }, () => DOUT.farmDoor(t, { open: 1, red: .1, doorX: 1500, actors: lanterns(t, p(55), false, {}) })));
  fx(A('farm', 55, 0), 'step', -8, 1); fx(A('farm', 55, 0) + .4, 'step', -8, 1.1); fx(A('farm', 55, 0) + .8, 'step', -8, .9);
  sh(A('farm', 55) - .5, (lt, d, t, r) => {   // силуэты выносят генератор: идут вдоль стены влево
    const x0 = lerp(1500, 200, cl(lt / d));
    flat(lt, [[0, 1500, 720, 1.9], [d, 420, 720, 1.9]], { hand: 5 }, () => DOUT.farmDoor(t, { open: 1, red: .15, doorX: 1700, snowN: 160, actors: (st, cm) => {
      const s = cm.s(7.2), dd = 7.2, y = cm.P(0, 0, dd)[1], ph = lt * 1.15;
      for (const [off, v, dir] of [[0, 0, -1], [220, 2, -1]]) st.add(dd - off * 0, () => { const xx = x0 + off; DC.lantern(xx, y, s, { i: v, facing: -1, walk: ph, carry: false, armL: [-.6, -1.0], armR: [-.6, -1.0], rim: { c: '#ff9a50', a: .35, dir: [1, -.2] } });
        if (off === 0) { const gx = xx + 110, gy = y - 36 * s * 1.0 * 1.9; const c = S.c; c.fillStyle = '#c8760f'; c.strokeStyle = '#0a0c10'; c.lineWidth = 3; c.beginPath(); c.roundRect(gx - 70, gy - 40, 140, 80, 8); c.fill(); c.stroke(); c.fillStyle = '#1a1c20'; c.fillRect(gx - 50, gy - 20, 100, 22); c.strokeStyle = '#2a2c30'; c.lineWidth = 6; c.beginPath(); c.moveTo(gx - 60, gy - 40); c.lineTo(gx - 60, gy - 64); c.lineTo(gx + 60, gy - 64); c.lineTo(gx + 60, gy - 40); c.stroke(); } }, { kind: 'person', x: x0 + off, y, s }); } }));
  });
  fx(A('farm', 55, 1), 'chain', -8); fx(A('every', 55, 0) + .2, 'clank', -8); fx(A('battery', 55), 'thud', -6); fx(A('lamp', 55), 'glass', -12);
  fx(A('paint', 55), 'pour', -9); fx(A('paint', 55) + .3, 'pour', -11);
  sh(A('house', 55) - .6, (lt, d, t, r) => flat(lt, [[0, 960, 540, 1.0], [d, 980, 540, 1.04]], { hand: 5 }, () => P.doorPaint(t, lt, d)), { tr: 'whip', dir: 1 });

  // ================= 56. дверь Хансенов =================
  fx(p(56), 'amb:wind', -4); fx(p(56) + 1.2, 'steps', -8); fx(A('red', 56), 'hit', -10); fx(A('inside', 56), 'wind', -3);
  const farm = (t, o = {}) => DOUT.farmDoor(t, { open: 1, red: .5, snowN: 130, ...o });
  sh(p(56), (lt, d, t, r) => {   // герой с красным налобником подходит к двери
    const hx = lerp(-6.0, -2.8, eIO(cl(lt / (d - .3))));
    flat(lt, [[0, 800, 600, 1.0], [d, 960, 600, 1.15]], { hand: 5 }, () => farm(t, { red: .3, actors: [{ who: 'hero', X: hx, D: 3.4, lamp: true, red: true, facing: 1, beam: .08, beamLen: 600, walk: lt * 1.1, mood: 'worried' }] }));
  });
  sh(A('red', 56) - .6, (lt, d, t, r) => flat(lt, [[0, 1050, 420, 1.0], [d, 1100, 520, 2.8]], { hand: 4, hits: [r(A('red', 56))] }, () => farm(t, { red: .5 + .5 * Math.abs(Math.sin(lt * 3)) , actors: [{ who: 'hero', X: -2.6, D: 3.4, lamp: true, red: true, facing: 1, beam: .12, beamLen: 500, mood: 'worried' }] })), { tr: 'whip', dir: 1 });
  sh(A('inside', 56) - .5, (lt, d, t, r) => flat(lt, [[0, 1020, 520, 1.6], [d, 1040, 520, 3.6]], { hand: 6 }, () => farm(t, { red: .8, actors: [{ who: 'hero', X: -2.9, D: 3.4, lamp: true, red: true, facing: 1, beam: .0, beamLen: 700, mood: 'scared' }] })));
  sh(A('just', 56) - .3, (lt, d, t, r) => flat(lt, [[0, 1000, 820, 1.8], [d, 520, 950, 2.0]], { hand: 5 }, () => farm(t, { red: .5, actors: [{ who: 'hero', X: -2.9, D: 3.4, lamp: true, red: true, facing: 1, beam: .5, beamLen: 600, mood: 'worried' }] })));

  // ================= 57. Мила спорит с Агнес =================
  fx(p(57), 'amb:calm', -6);
  const arg = (t, lt, d, o = {}) => { const c = S.c, mouth = (lt % .5) < .3 && !o.mute ? 'open' : null;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e0a08'); g.addColorStop(1, '#2a1c12'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(960, 520, 1100, '#ffb860', .22 * (.85 + .15 * Math.sin(t * 20)));
    c.fillStyle = '#2a1c12'; c.fillRect(0, 880, W, 200); glow(960, 900, 700, '#ffb860', .15);
    return mouth; };
  sh(p(57), (lt, d, t, r) => {   // двойной план: Мила говорит, Агнес молчит
    flat(lt, [[0, 960, 560, 1.0], [d, 960, 560, 1.07]], { hand: 3 }, () => { const mouth = arg(t, lt, d);
      DC.bust('mila', 560, 710, 3.6, { mood: 'determined', facing: 1, mouth, look: [.5, 0] }); DC.bust('agnes', 1340, 710, 3.4, { mood: 'neutral', facing: -1, look: [-.5, 0], blink: 0 }); });
  }, { tr: 'dip' });
  fx(A('doctor', 57), 'ping', -9); fx(A('food', 57), 'ping', -9);
  sh(A('says', 57) - .4, (lt, d, t, r) => {   // Агнес — крупно, молчит
    flat(lt, [[0, 1100, 520, 1.1], [d, 1180, 500, 1.4]], { hand: 3, hits: [r(A('rule', 57))] }, () => { arg(t, lt, d, { mute: true }); DC.bust('agnes', 1180, 790, 5.0, { mood: 'determined', facing: -1, look: [-.4, 0], blink: 0 }); });
  });
  fx(A('rule', 57) - .1, 'stamp', -6);
  sh(A('rule', 57) - .25, (lt, d, t, r) => DUI.rules(lt + 5.2, { hi: 0, n: 9 }), { tr: 'flash' });
  sh(A('another', 57) - .1, (lt, d, t, r) => flat(lt, [[0, 1000, 540, 1.3], [d, 1000, 520, 1.5]], { hand: 2 }, () => { arg(t, lt, d, { mute: true }); DC.bust('agnes', 1000, 800, 5.4, { mood: 'determined', facing: 1, look: [0, 0], blink: 0 }); }));

  // ================= 58. вопрос в комментарии =================
  fx(p(58), 'mus', .4);
  sh(p(58), (lt, d, t, r) => faceUp(t, lt, d, tt => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0c0a10'); g.addColorStop(1, '#1e1a28'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(1500, 400, 800, '#ffb860', .15); },
    { mood: lt > 1.4 ? 'worried' : 'neutral', look: [lt > 1.2 ? .3 : -.3, 0], rim: { c: '#ffb870', a: .35, dir: [1, -.3] } }));
  fx(A('hand', 58) - .2, 'pop', -6);
  sh(A('hand', 58) - .35, (lt, d, t, r) => DUI.commentQ(lt, { q: 'HAND OVER OR HIDE?', options: ['HAND OVER', 'HIDE'] }), { tr: 'flash' });

  // ================= карточка NIGHT 602 =================
  fx(PE(58) + .2, 'riser', -8, 1.6);
  sh(PE(58) + .2, (lt, d, t) => card(t, lt, d, 'THE TOWER', 'NIGHT 602', null));
  noSubAt(PE(58) + .2, p(59));
  resAt(p(59), { day: 602 });

  // ================= 59. крыша сарая, вышка мигает =================
  fx(p(59), 'amb:wind', -3); fx(p(59), 'mus', .35);
  const roofHero = (t, o = {}) => (st, cm) => { const dd = 24, s = cm.s(dd), q = cm.P(23.5, 3.7, dd), R = 36 * s;
    st.add(dd - .5, () => { P_hero(q[0], q[1], R, o); }, { kind: 'person', x: q[0], y: q[1], s }); };
  const P_hero = (x, y, R, o = {}) => hero(x, y, R, { view: 'side', facing: o.facing ?? 1, mood: o.mood || 'worried', lamp: false, light: .6, rim: { c: '#ff9ad0', a: .3, dir: [-1, -.2] }, ...o });
  sh(p(59), (lt, d, t, r) => flat(lt, [[0, 960, 540, 1.0], [d, 1610, 600, 2.4]], { hand: 5 }, () => DOUT.nursery(t, { lit: 1, snowN: 150, headlights: null, actors: roofHero(t, { facing: -1 }) })));
  fx(A('roof', 59), 'step', -10); fx(A('roof', 59) + .4, 'step', -10);
  sh(A('roof', 59) - .5, (lt, d, t, r) => flat(lt, [[0, 1610, 560, 4.6], [d, 1610, 600, 3.6]], { hand: 8 }, () => DOUT.nursery(t, { lit: 1, snowN: 150, actors: roofHero(t, { facing: -1, look: [-.5, 0] }) })), { tr: 'whip', dir: 1 });
  sosEdges(tS); fx(tS - .3, 'riser', -10, 1.2);
  sh(A('twelve', 59) - .35, (lt, d, t, r) => { flat(lt, [[0, 1180, 360, 1.0], [d, 1180, 270, 1.8]], { hand: 4, hits: [r(tS)] }, () => towerFar(t));
    pill(t, tS + .3, 1e9, 1420, 330, 'S O S', { bg: UI.hot, size: 96, rot: .04 }); }, { tr: 'dip' });
  fx(A('blinks', 59) + .1, 'heartbeat', -8);

  // ================= 60. ты отвечаешь =================
  fx(p(60), 'mus', .3);
  const morseU = (PE(60) + .5 - A('three', 60, 0)) / 27, mu = cl(morseU, .12, .24), mT0 = A('three', 60, 0);
  const mOn = t => DUI.morseOn(t, mu, mT0);
  { // звук фонарика по фронтам
    const ev = DUI.sosSchedule(mu).ev; ev.forEach(e => { fx(mT0 + e.s, 'click', -8); fx(mT0 + e.e, 'click', -12); }); }
  sh(p(60), (lt, d, t, r) => flat(lt, [[0, 1180, 270, 1.8], [d, 1180, 300, 1.4]], { hand: 3 }, () => towerFar(t)), { tr: 'dip' });
  sh(A('never', 60) - .35, (lt, d, t, r) => faceUp(t, lt, d, tt => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05070d'); g.addColorStop(1, '#101828'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    glow(1700, 120, 700, '#fff0b8', .35 * DOUT.sosOn(tt - tS)); snowPix(tt, 70, .6); }, { mood: 'tired', look: [.5, -.2], rim: { c: '#ffe8a8', a: .5 * (.4 + DOUT.sosOn(t - tS)), dir: [1, -.5] } }));
  fx(A('flashlight', 60), 'pop', -8);
  sh(A('flashlight', 60) - .5, (lt, d, t, r) => {   // рука берёт фонарик (вставка: рука из края кадра, рукав + варежка)
    flat(lt, [[0, 960, 540, 1.0], [d, 980, 540, 1.08]], { hand: 4 }, () => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07090f'); g.addColorStop(1, '#161e2e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const k = eOut(cl((lt - .1) / .6)), x = lerp(-300, 760, k), y = 640;
      c.save(); c.translate(x, y); c.fillStyle = '#1f9aa0'; c.strokeStyle = '#0b0d12'; c.lineWidth = 6; c.beginPath(); c.roundRect(-700, -100, 700, 200, 70); c.fill(); c.stroke();
      c.fillStyle = '#ece6dc'; c.beginPath(); c.roundRect(-40, -110, 270, 220, 80); c.fill(); c.stroke(); c.restore();
      c.save(); c.translate(x + 250, y); c.rotate(-.06); c.fillStyle = '#2b2f36'; c.beginPath(); c.roundRect(-30, -70, 520, 140, 30); c.fill(); c.stroke(); c.fillStyle = '#8a929e'; c.beginPath(); c.roundRect(440, -90, 120, 180, 24); c.fill(); c.stroke(); c.restore();
      c.fillStyle = '#ece6dc'; c.beginPath(); c.roundRect(x + 190, y - 118, 190, 140, 60); c.fill(); c.stroke();
      glow(x + 780, y, 300, '#fff0c0', .12 * k); snowPix(t, 40, .4); });
  }, { tr: 'whip', dir: -1 });
  fx(A('answer', 60), 'hit', -7);
  sh(A('answer', 60) - .15, (lt, d, t, r) => {   // герой на крыше против далёкой вышки
    flat(lt, [[0, 960, 540, 1.0], [d, 940, 540, 1.06]], { hand: 3 }, () => { towerFar(t, { on: DOUT.sosOn(t - tS) });
      const R = 150, hx = 520, hy = 1250, a = 1.95, e = -.05, on = mOn(t) ? 1 : 0;
      darkness(.0, []); hero(hx, hy, R, { view: 'side', facing: 1, mood: 'determined', lamp: false, armR: [a, e], propR: P.torchProp(a + e, on), light: .5, rim: { c: '#cfe4ff', a: .25, dir: [1, -.3] }, look: [.4, -.1] });
      const hp = handPos(R, 'side', 1, [a, e], 1), bx = hx + hp[0] + Math.sin(a + e) * R * .5, by = hy + hp[1] + Math.cos(a + e) * R * .5;
      if (on) { S.c.save(); S.c.globalCompositeOperation = 'lighter'; const ang = Math.atan2(1180 - by, 1180 - bx) - .0; S.c.restore(); glow(bx + 20, by, 160, '#ffffff', .7); require_beam(t, bx, by, Math.atan2(Math.cos(a + e), Math.sin(a + e)), 1500); }
      snowPix(t, 90, .6); });
  });
  sh(A('three', 60, 0) - .1, (lt, d, t, r) => {   // линза фонарика: вспышки по азбуке
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.12]], { hand: 3 }, () => { const c = S.c, on = mOn(t); c.fillStyle = '#05070b'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#1b1f26'; c.strokeStyle = '#0b0d12'; c.lineWidth = 8; c.beginPath(); c.arc(960, 540, 400, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#6a7280'; c.beginPath(); c.arc(960, 540, 330, 0, TAU); c.fill();
      c.fillStyle = on ? '#fffbe8' : '#4a525e'; c.beginPath(); c.arc(960, 540, 250, 0, TAU); c.fill(); if (on) { glow(960, 540, 1100, '#fff0c0', .9); glow(960, 540, 450, '#ffffff', 1); }
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 6; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(960, 540, 60 + i * 38, 0, TAU); c.stroke(); } });
  }, { tr: 'flash' });
  sh(A('three', 60, 1) - .1, (lt, d, t, r) => {   // снова общий: герой и далёкая вышка отвечают
    flat(lt, [[0, 900, 540, 1.1], [d, 940, 540, 1.0]], { hand: 3 }, () => { towerFar(t, { on: DOUT.sosOn(t - tS) });
      const R = 150, hx = 520, hy = 1250, a = 1.95, e = -.05, on = mOn(t) ? 1 : 0;
      hero(hx, hy, R, { view: 'side', facing: 1, mood: 'determined', lamp: false, armR: [a, e], propR: P.torchProp(a + e, on), light: .5, rim: { c: '#cfe4ff', a: .25, dir: [1, -.3] }, look: [.4, -.1] });
      const hp = handPos(R, 'side', 1, [a, e], 1), bx = hx + hp[0] + Math.sin(a + e) * R * .5, by = hy + hp[1] + Math.cos(a + e) * R * .5;
      if (on) { glow(bx + 20, by, 160, '#ffffff', .7); require_beam(t, bx, by, Math.atan2(Math.cos(a + e), Math.sin(a + e)), 1500); } snowPix(t, 90, .6); });
  }, { tr: 'whip', dir: 1 });

  // ================= 61. вышка гаснет, минута, одна длинная вспышка =================
  fx(tDark - .05, 'powerdown', -6); fx(tDark, 'amb:wind', -2); fx(tDark + .1, 'mus', 0);
  sh(p(61), (lt, d, t, r) => flat(lt, [[0, 1180, 300, 1.5], [d, 1180, 270, 1.8]], { hand: 3 }, () => towerFar(t)));
  fx(A('minute', 61), 'tick', -8); for (let tt = A('minute', 61); tt < tLong - .3; tt += .5) fx(tt, 'tick', -16);
  sh(tDark + .2, (lt, d, t, r) => { flat(lt, [[0, 1180, 300, 1.8], [d, 1180, 330, 1.5]], { hand: 3 }, () => towerFar(t));
    P.timer(t, lt, 0, tLong - tDark - .6, 560, 250, 170); });
  fx(tLong - .3, 'riser', -4, .5); fx(tLong, 'hit', 0); fx(tLong + .05, 'sparkle', -4);
  sh(tLong - .25, (lt, d, t, r) => { flat(lt, [[0, 1180, 300, 1.6], [d, 1180, 250, 2.2]], { hand: 3, hits: [r(tLong)], punch: .05 }, () => towerFar(t));
    pill(t, A('see', 61) - .4, 1e9, 560, 300, 'I SEE YOU', { bg: UI.hot, size: 100, rot: -.04 }); }, { tr: 'flash' });
  fx(A('saying', 61), 'heartbeat', -3);
  sh(A('saying', 61) - .25, (lt, d, t, r) => faceUp(t, lt, d, tt => { const c = S.c; c.fillStyle = '#05070c'; c.fillRect(0, 0, W, H); glow(1650, 150, 900, '#fff0c0', .12 + .5 * towerOn(tt)); snowPix(tt, 60, .5); },
    { mood: 'scared', look: [.5, -.3], rim: { c: '#fff0c0', a: .55, dir: [1, -.4] } }));

  // ================= 62. подписка =================
  fx(p(62), 'amb:wind', -4);
  sh(p(62), (lt, d, t, r) => faceUp(t, lt, d, tt => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07090f'); g.addColorStop(1, '#141c2c'); c.fillStyle = g; c.fillRect(0, 0, W, H); snowPix(tt, 50, .5); },
    { mood: 'happy', look: [0, 0], rim: { c: '#ffe0a0', a: .35, dir: [1, -.3] } }));
  fx(A('subscribe', 62) - .1 + 1.7, 'pop', -4);
  sh(A('subscribe', 62) - 1.2, (lt, d, t, r) => DUI.subscribe(lt, {}), { tr: 'flash' });
  fx(A('whoever', 62), 'riser', -8, 1.2); fx(A('whoever', 62) + .3, 'heartbeat', -4);
  sh(A('because', 62) - .2, (lt, d, t, r) => flat(lt, [[0, 1180, 300, 1.2], [d, 1180, 330, 2.6]], { hand: 3 }, () => towerFar(t)), { tr: 'dip' });

  // ================= 63. две ночи спустя: фары на гребне =================
  resAt(p(63), { day: 604 });
  fx(p(63), 'amb:wind', -3); fx(p(63), 'mus', .4); fx(p(63) + 1, 'engine', -14); fx(A('one', 63) , 'engine', -10); fx(A('six', 63), 'rumble', -8);
  const pr63 = t => lerp(.02, .6, eIO(cl((t - p(63)) / (PE(63) - p(63) - .6))));
  sh(p(63), (lt, d, t, r) => { flat(lt, [[0, 1150, 600, 1.4], [d, 1000, 560, 1.12]], { hand: 5 }, () => DOUT.ridge(t, { n: 6, progress: pr63(t), turn: .3, snowN: 150 }));
    pill(t, p(63) + .1, p(63) + 2.4, 960, 200, '2 NIGHTS LATER', { bg: '#2a3350', size: 66, rot: -.02 }); }, { tr: 'dip' });
  fx(A('turn', 63), 'whoosh', -10);
  sh(A('passing', 63) - .4, (lt, d, t, r) => flat(lt, [[0, 520, 600, 2.4], [d, 380, 700, 2.8]], { hand: 5 }, () => DOUT.ridge(t, { n: 6, progress: pr63(t) + .15, turn: .3, snowN: 170 })), { tr: 'whip', dir: -1 });

  // ================= 64. питомник светится =================
  fx(p(64), 'amb:wind', -5); fx(p(64), 'mus', .35);
  const nurseryGlow = (t, o = {}) => DOUT.nursery(t, { lit: 1, snowN: 320, headlights: { n: 6, progress: .75 + .1 * Math.sin(t * .3) }, ...o });
  sh(p(64), (lt, d, t, r) => flat(lt, [[0, 980, 500, 1.0], [d, 960, 560, 1.4]], { hand: 5 }, () => nurseryGlow(t)));
  fx(A('faint', 64), 'sparkle', -12);
  sh(A('faint', 64) - .3, (lt, d, t, r) => flat(lt, [[0, 960, 700, 1.9], [d, 960, 700, 2.5]], { hand: 5 }, () => nurseryGlow(t)), { tr: 'whip', dir: 1 });
  fx(A('agnes', 64), 'hit', -10);
  sh(A('agnes', 64) - .3, (lt, d, t, r) => {   // Агнес смотрит на тебя — двойной план
    flat(lt, [[0, 960, 560, 1.0], [d, 960, 560, 1.08]], { hand: 3 }, () => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0810'); g.addColorStop(1, '#1e1226'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      glow(960, 600, 1200, '#ff7cc0', .12); const rim = { c: '#ff9ad8', a: .45, dir: [1, -.2] };
      DC.bust('agnes', 1330, 720, 3.8, { mood: 'determined', facing: -1, look: [-.6, 0], blink: 0 });
      hero(560, 1250, 150, { view: 'side', facing: 1, mood: lt > 1.4 ? 'scared' : 'worried', lamp: false, look: [.5, 0], rim, light: .5 }); });
  });
  fx(A('answered', 64) - .05, 'hit', -4); fx(A('answered', 64), 'heartbeat', -3);
  sh(A('answered', 64) - .3, (lt, d, t, r) => faceUp(t, lt, d, tt => { const c = S.c; c.fillStyle = '#08060c'; c.fillRect(0, 0, W, H); glow(300, 300, 900, '#ff2a18', .1 + .35 * DOUT.sosOn(tt - tS)); glow(1600, 700, 800, '#ff7cc0', .2); },
    { mood: 'scared', look: [0, .1], rim: { c: '#ff9ad8', a: .5, dir: [1, -.2] } }), { tr: 'flash' });

  // ================= 65. десять минут =================
  fx(p(65), 'amb:wind', -4); fx(p(65), 'rumble', -9); fx(A('ten', 65), 'tick', -6);
  sh(p(65), (lt, d, t, r) => { flat(lt, [[0, 960, 540, 1.0], [d, 960, 560, 1.2]], { hand: 5 }, () => nurseryGlow(t, { headlights: { n: 6, progress: .9 } }));
    pill(t, A('ten', 65) - .1, A('twelve', 65), 1450, 200, '10 MIN', { bg: UI.hot, size: 90, rot: .03 }); });
  fx(A('twelve', 65), 'pop', -6);
  sh(A('twelve', 65) - .45, (lt, d, t, r) => { DIN.greenhouse(t, { lamps: 12, plants: 'mixed', wrap: .6, frost: .5, view: 'wide', cam: dolly(lt, d, { x: 0, y: 165, z: -500, f: 760 }, { x: 0, y: 160, z: -300, f: 800 }), actors: st => hero3(st, 0, 520, { view: 'back', mood: 'worried', lamp: false }) });
    pill(t, A('twelve', 65), 1e9, 1450, 230, '12 LAMPS', { bg: '#c0268a', size: 80, rot: .03 }); }, { tr: 'whip', dir: 1 });
  fx(A('turbine', 65), 'wind', -3);
  sh(A('turbine', 65) - .3, (lt, d, t, r) => { flat(lt, [[0, 1130, 390, 4.4], [d, 1130, 400, 3.8]], { hand: 8 }, () => nurseryGlow(t, { wind: 1.4 }));
    pill(t, A('turbine', 65), 1e9, 520, 760, 'THE TURBINE', { bg: '#2f6fb5', size: 70, rot: -.03 }); });
  fx(A('warm', 65), 'sparkle', -8);
  sh(A('warm', 65) - .3, (lt, d, t, r) => flat(lt, [[0, 960, 700, 1.7], [d, 960, 640, 1.2]], { hand: 5 }, () => nurseryGlow(t, { headlights: { n: 6, progress: .95 } })));

  // ================= 66. ОБЕЩАННАЯ СЦЕНА =================
  const tHit1 = A('first', 66) + .12, tHit2 = A('second', 66) + .1, tHit3 = A('third', 66) + .1;
  const smashes = [{ i: 0, t0: tHit1 }, { i: 1, t0: tHit2 }, { i: 2, t0: tHit3 }];
  const swing = (t, t0, side) => { const u = t - t0, w = cl(1 + u / .5), up = side * 2.55, dn = side * .5; // замах -> удар на t0 -> отскок
    const a = u < 0 ? lerp(side * .3, up, eIO(w)) : lerp(dn, side * .8, cl(u / .6)); return [a, u < 0 ? .1 : .35]; };
  fx(p(66), 'amb:wind', -6); fx(p(66), 'mus', .15); fx(p(66) + .3, 'riser', -8, 4);
  const ghS = (t, o = {}) => DIN.greenhouse(t, { lamps: 12, plants: 'mixed', wrap: .6, frost: .4, smash: smashes, ...o });
  sh(p(66), (lt, d, t, r) => {   // берёшь лопату (она стоит у грядки)
    const k = eOut(cl((lt - .5) / 1.0));
    ghS(t, { view: 'aisle', cam: dolly(lt, d, { x: 40, y: 140, z: -100, f: 1000 }, { x: 40, y: 140, z: 60, f: 1000 }), actors: st => { hero3(st, 0, 330, { view: 'front', mood: 'determined', lamp: false, armR: [lerp(.2, 2.5, k), .2], propR: P.toolProp(lerp(.2, 2.5, k) + .2, 'shovel'), look: [0, -.1] }); } });
  }, { tr: 'dip' });
  fx(A('shovel', 66), 'clank', -7);
  fx(tHit1 - .1, 'whoosh', -6); fx(tHit1, 'glass', 0); fx(tHit1, 'zap', -6); fx(tHit1 + .05, 'thud', -3);
  sh(A('smash', 66) - .1 - .4, (lt, d, t, r) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.05]], { hits: [r(tHit1)], shakes: [r(tHit1)], punch: .08, shake: 22 }, () => P.lampClose(t, lt, d, r(tHit1), { seed: 7 })), { tr: 'flash' });
  fx(tHit2 - .1, 'whoosh', -6); fx(tHit2, 'glass', 0); fx(tHit2, 'zap', -6);
  sh(tHit1 + .85, (lt, d, t, r) => ghS(t, { view: 'aisle', cam: dolly(lt, d, { x: 20, y: 150, z: 20, f: 1000, yaw: .0 }, { x: 10, y: 150, z: 60, f: 1050, yaw: .05 }), actors: st => hero3(st, 0, 360, { view: 'back', mood: 'determined', lamp: false, armR: swing(t, tHit2, 1), propR: P.toolProp(swing(t, tHit2, 1)[0] + swing(t, tHit2, 1)[1], 'shovel') }) }), { tr: 'whip', dir: -1 });
  fx(tHit3 - .1, 'whoosh', -6); fx(tHit3, 'glass', 0); fx(tHit3, 'zap', -6);
  sh(tHit2 + .9, (lt, d, t, r) => ghS(t, { view: 'low', cam: dolly(lt, d, { x: 0, y: 112, z: -150, f: 1050, pitch: 10 }, { x: 0, y: 118, z: -50, f: 1100, pitch: 10 }), actors: st => hero3(st, 0, 520, { view: 'back', mood: 'determined', lamp: false, armL: swing(t, tHit3, -1), propL: P.toolProp(swing(t, tHit3, -1)[0] + swing(t, tHit3, -1)[1], 'shovel') }) }), { tr: 'whip', dir: 1 });
  fx(A('glass', 66), 'glass', -6); fx(A('glass', 66) + .3, 'glass', -9); fx(A('glass', 66) + .6, 'crunch', -9);
  sh(A('glass', 66) - .3, (lt, d, t, r) => { flat(lt, [[0, 960, 540, 1.0], [d, 960, 600, 1.2]], { hand: 5 }, () => { DIN.greenhouse(t, { lamps: 9, plants: 'beans', wrap: .5, view: 'bed', smash: smashes.map(s => ({ ...s, t0: s.t0 - 99 })) });
      shards(t, A('glass', 66) - .1, 700, 80, { n: 40, floor: 860, seed: 3, size: 20, spread: 900 }); shards(t, A('glass', 66) + .2, 1300, 60, { n: 40, floor: 900, seed: 5, size: 18, spread: 900 }); }); });
  fx(A('mila', 66), 'pop', -8);
  sh(A('mila', 66) - .15, (lt, d, t, r) => flat(lt, [[0, 960, 600, 1.0], [d, 960, 590, 1.1]], { hand: 3 }, () => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#12081a'); g.addColorStop(1, '#2a1030'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(960, 300, 1100, '#ff3fb0', .18 * (.8 + .2 * noise1(lt * 30, 2)));
    P.coverEyes(960, 400, 3.9, t); shards(t, A('mila', 66) - .1, 400, 0, { n: 20, floor: 1090, seed: 8, size: 14, spread: 500 }); }));
  const tCut = A('cable', 66) + .35;
  fx(A('agnes', 66) + .2, 'step', -9); fx(tCut - .1, 'whoosh', -8); fx(tCut, 'clank', -2); fx(tCut, 'zap', -2); fx(tCut + .05, 'sparkle', -4); fx(tCut + .2, 'powerdown', -8);
  sh(A('agnes', 66) - .2, (lt, d, t, r) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.06]], { hand: 4, hits: [r(tCut)], shakes: [r(tCut)], shake: 10, punch: .05 }, () => P.cableCut(t, lt, d, r(tCut))), { tr: 'whip', dir: 1 });
  fx(A('axe', 66) + .5, 'groan', -8);
  sh(A('axe', 66) + .45, (lt, d, t, r) => flat(lt, [[0, 1130, 330, 3.4], [d, 1130, 340, 4.4]], { hand: 6 }, () => nurseryGlow(t, { headlights: { n: 6, progress: .97 }, turbineCut: cl((t - tCut) / 1.6) })));
  // HUD: лампы гаснут по одной в абзаце 67
  const tOut0 = p(67) + .1, tOut1 = A('dark', 67) - .5;
  // ================= 67. двенадцать ламп, десять секунд, темнота =================
  fx(p(67), 'amb:none'); fx(p(67), 'mus', 0);
  const lampsAt = t => 12 * (1 - eIO(cl((t - tOut0) / (tOut1 - tOut0))));
  for (let i = 0; i < 12; i++) { const ti = lerp(tOut0, tOut1, i / 12 + .04); fx(ti, 'click', -8 - (i % 3)); fx(ti + .02, 'powerdown', -22); resAt(ti, { lamps: 11 - i }); }
  sh(p(67), (lt, d, t, r) => { DIN.greenhouse(t, { lamps: lampsAt(t), plants: 'mixed', wrap: .6, frost: .4, view: 'wide', cam: dolly(lt, d, { x: 0, y: 165, z: -300, f: 800 }, { x: 0, y: 150, z: -100, f: 850 }), actors: st => hero3(st, 0, 520, { view: 'back', mood: 'worried', lamp: false }) });
    pill(t, A('ten', 67) - .2, A('goes', 67) - .3, 1450, 220, '10 SECONDS', { bg: UI.hot, size: 70, rot: .03 }); });
  fx(A('goes', 67), 'powerdown', -2);
  sh(A('creek', 67) - .35, (lt, d, t, r) => { const lit = 1 - eIO(cl((lt - .5) / .9)); flat(lt, [[0, 960, 600, 1.2], [d, 960, 560, 1.0]], { hand: 3 }, () => DOUT.nursery(t, { lit, litAll: lit, snowN: 260, sky: 'black', turbineCut: 1 }));
    }, { tr: 'dip' });

  // ================= 68. прячутся на полу =================
  fx(p(68), 'amb:none'); fx(p(68), 'mus', 0); beats(p(68) + .3, PE(70), 1.05, -5);
  const lieCam = { x: 0, y: 40, z: -30, f: 1000, pitch: 60 };
  const hl = u => ({ x: -285, y: 120, z: lerp(100, 2400, u), k: .9, col: [1, .94, .78], s: 700 });
  const lying = st => { P.lyingAt3(st, -22, 120, 'hero', { sc: 1, side: 1 }); P.lyingAt3(st, 22, 250, 'agnes', {}); P.lyingAt3(st, -20, 380, 'mila', { side: -1 }); P.lyingAt3(st, 26, 340, 'tomas', { side: -1 }); };
  const lyingScene = (t, sw, o = {}) => DIN.greenhouse(t, { lamps: 0, plants: 'potato', state: 'healthy', wrap: .8, frost: .9, view: 'low', cam: lieCam, sweep: sw, sweepSide: -1, sweepCol: o.col || '#fff0c8', lights: sw >= 0 ? [hl(sw)] : [], actors: lying, ...o });
  const sw68 = t => cl((t - p(68) - .2) / (A('door', 68) - p(68)));
  sh(p(68), (lt, d, t, r) => flat(lt, [[0, 960, 640, 1.0], [d, 960, 660, 1.1]], { hand: 3 }, () => lyingScene(t, -1, { cam: dolly(lt, d, { x: 0, y: 42, z: -50, f: 1000, pitch: 60 }, { x: 0, y: 40, z: 10, f: 1050, pitch: 60 }) })));
  fx(A('headlights', 68), 'engine', -10); fx(A('headlights', 68), 'whoosh', -10);
  sh(A('breath', 68) - .55, (lt, d, t, r) => flat(lt, [[0, 760, 800, 2.6], [d, 900, 760, 3.0]], { hand: 2 }, () => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05070c'); g.addColorStop(1, '#10161f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    P.faceLying(960, 600, 170, { mood: 'scared', blink: lt > 1.6 && lt < 1.75 ? 1 : 0 }); P.lightBars(lt, 1.5, 1, .35, { speed: 1100 }); }), { tr: 'dip' });
  sh(A('headlights', 68) - .15, (lt, d, t, r) => { flat(lt, [[0, 960, 600, 1.0], [d, 960, 600, 1.1]], { hand: 3 }, () => lyingScene(t, cl(lt / d * .9), { col: '#fff0c8' })); P.lightBars(lt, .2, 1, .45, { speed: 1300 }); }, { tr: 'whip', dir: 1 });
  fx(A('engine', 68), 'engine', -6); fx(A('engine', 68) + .8, 'rumble', -9);
  const truckAct = (t, o = {}) => (st, cm) => { const dd = 11, k = cm.ppm(dd), pp = cm.P(.4, 0, dd); st.add(dd, () => P.truckFront(pp[0] + Math.sin(t * 40) * 1.4, pp[1], k * 1.9, t, { seed: 1, lit: .6 }), { kind: 'truck', big: 1 }); };
  sh(A('engine', 68) - .3, (lt, d, t, r) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 560, 1.18]], { hand: 5 }, () => DOUT.gate(t, { snowN: 200, actors: truckAct(t) })), { tr: 'whip', dir: -1 });
  fx(A('door', 68), 'door', 0); fx(A('door', 68) + .1, 'thud', -2);
  sh(A('door', 68) - .12, (lt, d, t, r) => flat(lt, [[0, 960, 560, 1.15], [d, 960, 560, 1.15]], { hits: [r(A('door', 68))], shakes: [r(A('door', 68))], shake: 14 }, () => DOUT.gate(t, { snowN: 200, actors: (st, cm) => { truckAct(t)(st, cm); const dd = 9, s = cm.s(dd), pp = cm.P(-1.6, 0, dd); st.add(dd, () => DC.lantern(pp[0], pp[1], s, { i: 1, facing: 1, carry: true, lit: 1, rim: { c: '#fff0c8', a: .8, dir: [1, -.3] } }), { kind: 'person', x: pp[0], y: pp[1], s }); } })));
  fx(A('boots', 68), 'crunch', -4); for (let i = 0; i < 5; i++) fx(A('boots', 68) + .1 + i * .5, 'crunch', -5);
  sh(A('boots', 68) - .35, (lt, d, t, r) => flat(lt, [[0, 960, 580, 1.0], [d, 960, 560, 1.12]], { hand: 3 }, () => P.bootsSnow(t, lt, d)), { tr: 'whip', dir: 1 });

  // ================= 69. луч фонаря по стеклу =================
  const sw69 = t => lerp(.12, .46, cl((t - p(69)) / (A('stops', 69) - p(69))));
  fx(p(69), 'amb:none'); fx(p(69), 'steps', -14);
  sh(p(69), (lt, d, t, r) => { flat(lt, [[0, 960, 640, 1.0], [d, 900, 640, 1.12]], { hand: 2 }, () => lyingScene(t, sw69(t) + .0, { col: '#eaf4ff', cam: dolly(lt, d, { x: 0, y: 42, z: -40, f: 1000, pitch: 60 }, { x: 0, y: 40, z: 20, f: 1050, pitch: 60 }) })); }, { tr: 'dip' });
  fx(A('stops', 69), 'static', -16);
  sh(A('stops', 69) - .45, (lt, d, t, r) => flat(lt, [[0, 960, 780, 2.8], [d, 960, 800, 3.1]], { hand: 1 }, () => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05070c'); g.addColorStop(1, '#0e141c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    P.faceLying(960, 600, 170, { mood: 'scared', look: [0, -.5] }); const a = cl(lt / .8); c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(960, 0, 0, 960, 0, 1100); gg.addColorStop(0, `rgba(210,230,255,${.45 * a})`); gg.addColorStop(1, 'rgba(210,230,255,0)'); c.fillStyle = gg; c.fillRect(0, 0, W, H); c.restore(); }));
  fx(A('frost', 69), 'sparkle', -6); fx(A('galaxy', 69), 'sparkle', -3);
  const tPk = A('galaxy', 69) - A('frost', 69) + .4;
  sh(A('frost', 69) - .5, (lt, d, t, r) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.1]], { hand: 1 }, () => P.frostGalaxy(t, lt, d, tPk)), { tr: 'flash' });
  fx(A('moves', 69) , 'steps', -10);
  sh(A('then', 69) - .15, (lt, d, t, r) => flat(lt, [[0, 960, 640, 1.1], [d, 960, 650, 1.0]], { hand: 2 }, () => lyingScene(t, lerp(.46, .95, eIO(cl(lt / (d - .1)))), { col: '#eaf4ff' })), { tr: 'dip' });

  // ================= 70. уезжают =================
  fx(p(70), 'amb:wind', -6); fx(p(70), 'mus', 0);
  sh(p(70), (lt, d, t, r) => flat(lt, [[0, 960, 560, 1.1], [d, 960, 560, 1.0]], { hand: 4 }, () => DOUT.gate(t, { snowN: 180, actors: (st, cm) => { truckAct(t)(st, cm);
    [[-2.2, 9, 1, 1], [1.2, 9.5, 2, -1]].forEach(([x0, dd, v, f]) => { const s = cm.s(dd), pp = cm.P(x0, 0, dd), lau = Math.sin(t * 17) * .05; st.add(dd, () => DC.lantern(pp[0], pp[1], s, { i: v, facing: f, carry: v === 1, lit: 1, lean: lau, tilt: lau * 1.4, rim: { c: '#fff0c8', a: .8, dir: [-f, -.3] } }), { kind: 'person', x: pp[0], y: pp[1], s }); }); } })), { tr: 'dip' });
  fx(A('nothing', 70), 'radio', -8);
  sh(A('nothing', 70) - .45, (lt, d, t, r) => flat(lt, [[0, 960, 600, 1.0], [d, 960, 580, 1.1]], { hand: 4 }, () => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#080a12'); g.addColorStop(1, '#1a2230'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    glow(960, 300, 1100, '#fff0c8', .3); glow(1500, 400, 700, '#ffa010', .12 * (Math.sin(t * 11) > 0 ? 1 : .2)); const lau = Math.sin(t * 17) * .04;
    DC.lantern(960, 1180, 4.6, { i: 2, facing: 1, carry: false, lean: lau, tilt: lau * 1.5, rim: { c: '#fff0c8', a: .9, dir: [-1, -.4] } }); snowPix(t, 80, .6); }));
  fx(A('doors', 70), 'door', -2); fx(A('doors', 70) + .5, 'door', -3); fx(A('engines', 70), 'engine', -6); fx(A('engines', 70) + 1, 'amb:wind', -3);
  const pr70 = t => lerp(.45, .98, cl((t - A('doors', 70)) / (A('up', 70) - A('doors', 70) + 1.5)));
  sh(A('doors', 70) - .2, (lt, d, t, r) => flat(lt, [[0, 960, 600, 1.2], [d, 1200, 600, 1.0]], { hand: 5 }, () => DOUT.ridge(t, { n: 6, progress: pr70(t), turn: 1, snowN: 160 })), { tr: 'whip', dir: 1 });
  fx(A('dark', 70) - .6, 'heartbeat', -5);
  sh(A('lie', 70) - .3, (lt, d, t, r) => { flat(lt, [[0, 960, 800, 2.6], [d, 960, 600, 1.0]], { hand: 1 }, () => { lyingScene(t, -1, { lights: [{ x: 0, y: 30, z: 150, k: .12, col: [.7, .8, 1], s: 300 }] }); darkness(.35 + .5 * smooth(lt / d), []); }); }, { tr: 'dip', out: 'dip' });

  // ================= 71. подарки у ворот =================
  fx(p(71), 'amb:wind', -4); fx(p(71), 'mus', .3);
  const gateA = t => (st, cm) => { const s = cm.s(4.2), pp = cm.P(-3.4, 0, 4.2); st.add(4.2, () => DC.heroD(pp[0], pp[1], 36 * s, { view: 'side', facing: 1, mood: 'worried', lamp: true, beam: .35, beamLen: 500, light: .6 }), { kind: 'person', x: pp[0], y: pp[1], s }); };
  sh(p(71), (lt, d, t, r) => flat(lt, [[0, 960, 500, 1.0], [d, 960, 540, 1.1]], { hand: 5 }, () => DOUT.gate(t, { flour: 1, seeds: 1, mitten: 1, snowN: 140, actors: gateA(t) })), { tr: 'dip' });
  fx(A('flour', 71), 'thud', -9);
  sh(A('sack', 71) - .3, (lt, d, t, r) => flat(lt, [[0, 760, 700, 1.4], [d, 700, 740, 2.0]], { hand: 5 }, () => DOUT.gate(t, { flour: 1, seeds: 1, mitten: 1, snowN: 150, actors: gateA(t) })), { tr: 'whip', dir: 1 });
  fx(A('seeds', 71), 'pop', -8);
  sh(A('box', 71) - .3, (lt, d, t, r) => flat(lt, [[0, 1000, 740, 2.2], [d, 1050, 740, 2.5]], { hand: 5 }, () => DOUT.gate(t, { flour: 1, seeds: 1, mitten: 1, snowN: 150, actors: gateA(t) })));
  fx(A('mitten', 71), 'ping', -6);
  sh(A('mitten', 71) - .3, (lt, d, t, r) => flat(lt, [[0, 1200, 790, 2.6], [d, 1320, 810, 3.6]], { hand: 4, hits: [r(A('mitten', 71))] }, () => DOUT.gate(t, { flour: 1, seeds: 1, mitten: 1, snowN: 150, actors: gateA(t) })));
  sh(A('note', 71) - .3, (lt, d, t, r) => { flat(lt, [[0, 960, 760, 1.5], [d, 960, 760, 1.7]], { hand: 5 }, () => DOUT.gate(t, { flour: 1, seeds: 1, mitten: 1, snowN: 150, actors: gateA(t) }));
    pill(t, A('note', 71) + .1, 1e9, 960, 330, 'NO NOTE', { bg: '#3a4050', size: 90, rot: -.02 }); });

  // ================= 72. сад умирает =================
  fx(p(72), 'amb:calm', -6); fx(p(72), 'mus', .3);
  const dark = (t, o = {}) => DIN.greenhouse(t, { lamps: 0, wrap: .7, frost: .5, ...o });
  const headL = (z) => [{ x: 0, y: 150, z, k: .9, col: [.95, .9, .75], s: 300 }];
  sh(p(72), (lt, d, t, r) => dark(t, { plants: 'beans', state: 'healthy', view: 'aisle', cam: dolly(lt, d, { x: 0, y: 150, z: -300, f: 1000 }, { x: 0, y: 150, z: -150, f: 1000 }), lights: headL(260), broken: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    actors: st => hero3(st, 0, 260, { view: 'back', mood: 'tired', lamp: true, beam: null }) }), { tr: 'dip' });
  fx(A('killed', 72), 'hit', -8);
  const mixB = t => cl((t - A('killed', 72)) / (A('beans', 72) - A('killed', 72) + 2.5));
  sh(A('killed', 72) - .5, (lt, d, t, r) => dark(t, { plants: 'beans', state: 'healthy', state2: 'yellow', mix: mixB(t), view: 'bed', cam: dolly(lt, d, { x: -40, y: 130, z: 260, yaw: .62, f: 1150, pitch: 40 }, { x: -40, y: 128, z: 300, yaw: .62, f: 1250, pitch: 40 }), lights: headL(420) }), { tr: 'whip', dir: 1 });
  fx(A('yellow', 72), 'groan', -8);
  sh(A('beans', 72) - .3, (lt, d, t, r) => { dark(t, { plants: 'beans', state: 'yellow', view: 'low', lights: headL(300), cam: dolly(lt, d, { x: 0, y: 112, z: -150, f: 1050, pitch: 10 }, { x: 0, y: 112, z: -60, f: 1050, pitch: 10 }) });
    pill(t, A('week', 72) - .3, 1e9, 1450, 220, 'ONE WEEK', { bg: '#8a7a22', size: 80, rot: .03 }); });
  fx(A('potatoes', 72), 'drip', -8);
  sh(A('potatoes', 72) - .3, (lt, d, t, r) => dark(t, { plants: 'potato', state: 'yellow', view: 'bedR', lights: headL(420), cam: dolly(lt, d, { x: 40, y: 130, z: 260, yaw: -.62, f: 1150, pitch: 40 }, { x: 40, y: 125, z: 300, yaw: -.62, f: 1250, pitch: 40 }) }), { tr: 'whip', dir: -1 });
  fx(A('mushrooms', 72), 'pop', -8);
  sh(A('mushrooms', 72) - .3, (lt, d, t, r) => DIN.mushrooms(t, { uv: .0, cam: dolly(lt, d, { x: 0, y: 118, z: -80, f: 900 }, { x: 0, y: 118, z: 60, f: 960 }) }), { tr: 'dip' });
  fx(A('flour', 72) + .3, 'pour', -8); fx(A('stubbornness', 72) + .2, 'step', -8);
  sh(A('flour', 72) - .4, (lt, d, t, r) => {   // ешь гриб
    const k = eIO(cl(lt / 1.2)), a = armTo(150, 'front', 1, [lerp(120, 40, k), lerp(-260, -520, k)], 1);
    faceUp(t, lt, d, tt => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0806'); g.addColorStop(1, '#241a12'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(1400, 500, 900, '#ffb860', .2); },
      { mood: 'determined', look: [0, .15], armR: [2.2 - k * .5, -1.6 * k], propR: P.mushProp, rim: { c: '#ffb870', a: .4, dir: [1, -.2] } });
  });

  // ================= 73. чердак, шатёр =================
  fx(p(73), 'amb:calm', -6); fx(A('attic', 73), 'creak', -8); fx(A('box', 73, 0), 'thud', -6);
  sh(p(73), (lt, d, t, r) => flat(lt, [[0, 960, 560, 1.0], [d, 1000, 560, 1.12]], { hand: 3 }, () => P.atticBox(t, lt, d)), { tr: 'dip' });
  fx(A('tent', 73), 'flap', -6); fx(A('tent', 73) + .5, 'flap', -8); fx(A('tent', 73) + 1.1, 'flap', -8);
  const tk = t => cl((t - A('tent', 73) + .4) / 2.2);
  sh(A('tent', 73) - .4, (lt, d, t, r) => dark(t, { plants: 'beans', state: 'yellow', view: 'tentOut', tent: tk(t), tentOpen: .7, tentGlow: .25, lights: headL(120), cam: dolly(lt, d, { x: 60, y: 140, z: 100, yaw: .22, f: 1000 }, { x: 40, y: 140, z: 40, yaw: .18, f: 1000 }),
    actors: st => { hero3(st, 0, 330, { view: 'back', mood: 'determined', lamp: true, beam: null }); person3(st, 'mila', 130, 380, { facing: -1, mood: 'neutral' }); } }), { tr: 'whip', dir: 1 });
  fx(A('photon', 73) - .3, 'click', -8);
  sh(A('inside', 73, 0) - .4, (lt, d, t, r) => DIN.greenhouse(t, { view: 'tentIn', lamps: 4, plants: ['potato', 'beans', 'kale', 'potato'], cam: undefined }), { tr: 'dip' });
  sh(A('photon', 73) - .6, (lt, d, t, r) => { dark(t, { plants: 'beans', state: 'yellow', view: 'tentOut', tent: 1, tentOpen: .0, tentGlow: .0, leak: .9 * (1 - eIO(cl(lt / (d - .3)))), lights: headL(100), cam: dolly(lt, d, { x: 100, y: 130, z: 20, yaw: .45, f: 1200 }, { x: 80, y: 130, z: 50, yaw: .4, f: 1300 }) }); });
  resAt(A('four', 73) - .2, { lamps: 4 }); fx(A('four', 73), 'pop', -6);
  sh(A('four', 73) - .4, (lt, d, t, r) => { DIN.greenhouse(t, { view: 'tentIn', lamps: 4, plants: ['potato', 'beans', 'kale', 'potato'] }); pill(t, A('four', 73), A('rule', 73) - .2, 960, 220, '4 LAMPS', { bg: '#c0268a', size: 86, rot: -.03 }); });
  fx(A('rule', 73), 'stamp', -4);
  sh(A('rule', 73) - .2, (lt, d, t, r) => DUI.rules(lt + 4.6, { hi: 0, n: 9 }), { tr: 'flash' });

  // ================= карточка YEAR 2 → 4 =================
  fx(PE(73) + .2, 'riser', -6, 1.6);
  sh(PE(73) + .2, (lt, d, t) => card(t, lt, d, 'TIME SPEEDS UP', 'YEAR 2', 'TO YEAR 4'));
  noSubAt(PE(73) + .2, p(74));
  resAt(p(74), { year: 2 });

  // ================= 74. время ускоряется =================
  fx(p(74), 'mus', .4); fx(p(74), 'amb:calm', -6); fx(p(74), 'riser', -8, 3);
  sh(p(74), (lt, d, t, r) => DUI.clock(lt * 2.5 + .6, {}), { tr: 'flash' });
  const dayTxt = (t, lt, d, s, t0) => outlined(s, 960, 300, 200, { fill: UI.key, scale: 1 + .5 * Math.max(0, 1 - (t - t0) * 3), alpha: cl(1 - Math.max(0, (t - t0) - .9) * 3) });
  fx(A('day', 74, 0), 'tick', -4); fx(A('day', 74, 1), 'tick', -4);
  sh(A('day', 74, 0) - .15, (lt, d, t, r) => { DIN.greenhouse(t, { view: 'tentIn', lamps: 4, plants: ['potato', 'beans', 'kale', 'potato'] });
    dayTxt(t, lt, d, 'DAY 500', A('day', 74, 0) + .1); dayTxt(t, lt, d, 'DAY 800', A('day', 74, 1) + .1); }, { tr: 'whip', dir: 1 });
  resAt(A('sleep', 74) - .3, { year: 3 });
  fx(A('wake', 74), 'beep', -4); fx(A('eat', 74), 'clank', -8); fx(A('sleep', 74), 'click', -6);
  sh(A('wake', 74) - .35, (lt, d, t, r) => { DIN.bedroom(t, { lamp: .6, agnes: false, writing: 0, cam: undefined }); pill(t, A('wake', 74), 1e9, 1450, 230, '7:00', { bg: '#2f6fb5', size: 96, rot: .03 }); }, { tr: 'whip', dir: -1 });
  sh(A('eat', 74) - .3, (lt, d, t, r) => { DIN.kitchen(t, { bowls: 4, actors: st => { person3(st, 'agnes', -90, 330, { facing: 1 }); person3(st, 'mila', 90, 330, { facing: -1 }); person3(st, 'tomas', 0, 440, { facing: 1 }); hero3(st, -200, 280, { view: 'back', lamp: false, mood: 'neutral' }); } });
    pill(t, A('eat', 74), 1e9, 1450, 230, '12:00', { bg: '#c8760f', size: 96, rot: .03 }); });
  sh(A('sleep', 74) - .3, (lt, d, t, r) => { DIN.kitchen(t, { lantern: .2 * (1 - cl(lt / 1.2)), stove: .1, bowls: 0, actors: st => { hero3(st, 0, 200, { view: 'back', lamp: false, mood: 'tired' }); } });
    pill(t, A('sleep', 74), 1e9, 1450, 230, '23:00', { bg: '#2a3350', size: 96, rot: .03 }); });
  fx(A('tomas', 74), 'pop', -8); fx(A('seed', 74), 'flap', -10);
  sh(A('tomas', 74) - .3, (lt, d, t, r) => flat(lt, [[0, 960, 560, 1.0], [d, 960, 540, 1.1]], { hand: 3 }, () => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e0a08'); g.addColorStop(1, '#2a1c12'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(1100, 500, 1100, '#ffb860', .3);
    DC.bust('tomas', 600, 730, 3.8, { mood: 'happy', facing: 1, older: 0, look: [.5, .3] }); P.seedPacket(1250, 560, 1.7, lt, { rot: -.06 });
    c.fillStyle = '#eadfd2'; c.strokeStyle = '#0b0d12'; c.lineWidth = 5; const fy = 560 + 40 + Math.sin(lt * 2) * 20; c.beginPath(); c.roundRect(1085 + lt * 25 % 150, 760, 50, 300, 25); c.fill(); c.stroke(); }));
  resAt(A('grows', 74) - .3, { year: 4 }); fx(A('weed', 74), 'whoosh', -8);
  sh(A('grows', 74) - .3, (lt, d, t, r) => flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.04]], { hand: 3 }, () => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0806'); g.addColorStop(1, '#241a12'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#1a120c'; c.fillRect(0, 960, W, 120);
    c.fillStyle = '#3a2a1c'; c.fillRect(1400, 100, 300, 860); c.strokeStyle = '#8a6a40'; c.lineWidth = 4; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(1400, 940 - i * 105); c.lineTo(1520 - (i % 2) * 40, 940 - i * 105); c.stroke(); }
    glow(900, 500, 1000, '#ffb860', .22); const k = eOut(cl((lt - .3) / 1.4));
    DC.tomas(760, 1000, 3.1, { facing: 1, older: 0, mood: 'neutral' }); DC.tomas(1100, 1000, 3.1, { facing: 1, older: k, mood: 'happy' });
    c.strokeStyle = '#ffd23f'; c.lineWidth = 6; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(560, 1000 - 36 * 3.1 * 5.1 * .7); c.lineTo(1500, 1000 - 36 * 3.1 * 5.1 * .7); c.stroke(); c.setLineDash([]); }));

  // ================= 75. мешок муки каждую зиму =================
  fx(p(75), 'amb:wind', -4); fx(p(75), 'mus', .35);
  const winters = [p(75), A('winter', 75, 0) + 0, 0];
  const w1 = p(75), w2 = lerp(p(75), PE(75), .17), w3 = lerp(p(75), PE(75), .3);
  const gateW = (t, n) => DOUT.gate(t, { flour: 1, snowN: 90 + n * 120, flourX: 640 + n * 80, snowDepth: n, actors: undefined });
  [[w1, 0, 'WINTER 1'], [w2, 1, 'WINTER 2'], [w3, 2, 'WINTER 3']].forEach(([t0, n, lab]) => { fx(t0 + .2, 'thud', -7);
    sh(t0, (lt, d, t, r) => { flat(lt, [[0, 960, 560, 1.0], [d, 960, 540, 1.1]], { hand: 5 }, () => DOUT.gate(t, { flour: 1, snowN: 100 + n * 150, flourX: 560 + n * 160 })); pill(t, t0 + .1, t0 + d, 960, 200, lab, { bg: '#3a4a6a', size: 80, rot: -.02 }); }, n ? { tr: 'whip', dir: 1 } : { tr: 'dip' }); });
  fx(A('footprint', 75), 'crunch', -10);
  sh(A('never', 75, 0) - .3, (lt, d, t, r) => flat(lt, [[0, 960, 700, 2.2], [d, 960, 640, 3.0]], { hand: 4 }, () => DOUT.gate(t, { snowN: 260 })), { tr: 'whip', dir: -1 });
  sh(A('agnes', 75) - .3, (lt, d, t, r) => flat(lt, [[0, 960, 560, 1.0], [d, 960, 560, 1.08]], { hand: 3 }, () => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e0a08'); g.addColorStop(1, '#2a1c12'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(960, 520, 1100, '#ffb860', .24);
    const talk = (lt % .55) < .32 ? 'open' : null;
    DC.bust('agnes', 560, 720, 3.4, { mood: 'tired', facing: 1, look: [.2, .5], mouth: lt < 3 ? talk : null, blink: 0 }); DC.bust('mila', 1370, 720, 3.5, { mood: lt > 3.4 ? 'determined' : 'neutral', facing: -1, look: [-.4, 0], mouth: lt > 3.6 ? talk : null }); }));
  fx(A('know', 75), 'heartbeat', -8);
  sh(A('know', 75) - .6, (lt, d, t, r) => faceUp(t, lt, d, tt => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0810'); g.addColorStop(1, '#1e1a24'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(500, 500, 900, '#ffb860', .15); },
    { mood: 'worried', look: [Math.sin(lt * 2) * .6, -.05], rim: { c: '#ffb870', a: .3, dir: [-1, -.3] } }), { tr: 'dip' });

  // ================= 76. вышка мигает, штора =================
  fx(p(76), 'amb:wind', -5); fx(p(76), 'mus', .3);
  const tow76 = t => DOUT.sosOn(t - A('night', 76) + 1.6);
  sosEdges(A('night', 76) - 1.6); fx(A('tower', 76) , 'heartbeat', -6);
  const window76 = (t, lt, curtain, o = {}) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16100c'); g.addColorStop(1, '#0a0806'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const wx = 560, wy = 120, ww = 800, wh = 640; c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); c.translate(wx + ww / 2, wy + wh / 2); c.scale(.8, .8); c.translate(-960, -420); DOUT.tower(t, { far: 1, on: tow76(t) }); c.restore();
    c.strokeStyle = '#2a1c12'; c.lineWidth = 28; c.strokeRect(wx, wy, ww, wh); c.lineWidth = 14; c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.moveTo(wx, wy + wh / 2); c.lineTo(wx + ww, wy + wh / 2); c.stroke();
    c.fillStyle = '#3a2820'; c.fillRect(wx - 50, wy + wh, ww + 100, 40);
    // шторка-одеяло: две створки съезжаются
    const cw = ww / 2 * curtain; c.fillStyle = '#3a2f4a'; c.strokeStyle = '#0b0d12'; c.lineWidth = 6; c.fillRect(wx - 14, wy - 14, cw + 14, wh + 28); c.strokeRect(wx - 14, wy - 14, cw + 14, wh + 28); c.fillRect(wx + ww - cw, wy - 14, cw + 14, wh + 28); c.strokeRect(wx + ww - cw, wy - 14, cw + 14, wh + 28);
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(wx + i * cw / 6, wy); c.lineTo(wx + i * cw / 6 + 8, wy + wh); c.stroke(); c.beginPath(); c.moveTo(wx + ww - i * cw / 6, wy); c.lineTo(wx + ww - i * cw / 6 - 8, wy + wh); c.stroke(); }
    glow(960, 440, 900, '#fff0b8', .14 * tow76(t) * (1 - curtain)); return { wx, wy, ww, wh }; };
  sh(p(76), (lt, d, t, r) => flat(lt, [[0, 960, 440, 1.0], [d, 960, 420, 1.12]], { hand: 3 }, () => window76(t, lt, 0)));
  fx(A('never', 76), 'flap', -4); fx(A('never', 76) + .4, 'flap', -6);
  sh(A('never', 76) - .5, (lt, d, t, r) => flat(lt, [[0, 960, 440, 1.1], [d, 960, 450, 1.2]], { hand: 3 }, () => { const k = eIO(cl((lt - .4) / 1.2)); window76(t, lt, k);
    }));
  sh(A('again', 76) - .1, (lt, d, t, r) => faceUp(t, lt, d, tt => { const c = S.c; c.fillStyle = '#050407'; c.fillRect(0, 0, W, H); glow(1500, 300, 600, '#fff0b8', .05); },
    { mood: 'tired', look: [-.4, .1], rim: { c: '#ffb870', a: .15, dir: [1, -.3] } }), { out: 'dip' });
}

// луч фонарика героя (локальная обёртка: fx.beam)
import { beam as fxBeam } from '../../engine2/fx.js';
function require_beam(t, x, y, ang, len) { fxBeam(t, x, y, ang, len, .09, { a: .6, color: '255,248,225', motesN: 50, seed: 4 }); }
