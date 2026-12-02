// Часть 3 ep04 «What If the Sun Went Out for 10 Years?»: крыша и слип (60–65), переход по льду (66–74), Фареры (75–79).
// Караван идёт ВЛЕВО. Группа: 8 человек (герой, Том, медсестра, два студента, мать + 2 детей) -> после Тома 7. Сани: 4 -> 3.
import { W, H, S, TAU, clamp, lerp, inv, eIO, eOut, eIn, rnd, noise1, fbm1, spring, wobble, ballistic, impactsOf, ell, rr, rgba, mixC, glow, puff, contactShadow, beam, sparks, motes, stars, darkness,
  hero, armTo, outlined, pill, UI, countUp, fmt, stage, ground, flat, pan, push, card, walkPose, stepPhase, OUT, UIX, CAST, personDraw } from './kit.js';
import * as P from './props3.js';
import * as L from './loc3.js';
const { DIR: D, C3, hOf } = P;

export function part3(X) {
  const { A, P0, PE, AT, fx, resAt, noSubAt } = X;
  const dbg = typeof location !== 'undefined' && location.search.includes('dbg=1');
  const shot = (t0, fn, o, label) => { if (dbg) console.log('SHOT ' + t0.toFixed(3) + ' ' + (label || '')); X.shot(t0, fn, o || {}); };
  const ticks = (t0, n, step, kind = 'tick', g = -8) => { for (let i = 0; i < n; i++) fx(t0 + i * step, kind, g); };
  const HOLE = { x: 1450, y: 190, r: 78 };                       // чёрная «дыра» на месте Солнца (в кадре — не всегда)
  const HERO = { lamp: true, tint: ['#9fb8e0', .08], rim: { c: '#bcd8ff', a: .3, dir: [-1, -.3] } };
  const hs = (lt, v = 1) => walkPose(lt * 1.5 * v, 1);

  // ---------------------------------------------------------------- общие сцены
  const XP = (lt, v0 = 100, tStop = 1e9) => P.pullSim(lt, P.walkVel(v0, { tStop }), {}).xp;
  // караван на льду: o — scroll/ridge/wall/crack/... для iceSea, car — опции caravan
  function iceCar(t, lt, o = {}) {
    const v0 = o.v0 ?? 100, tStop = o.tStop ?? 1e9, l0 = lt + (o.lt0 || 0), xp = o.still ? 0 : XP(l0, v0, tStop);
    L.iceSea(t, { scroll: xp, hole: o.hole, ridge: o.ridge, wall: o.wall, cracks: o.cracks, crack: o.crack, hz: o.hz });
    const car = P.caravan(t, L.gI, { hx: o.hx ?? 330, v0, lt: l0, tStop, moving: !o.still, ...(o.car || {}) });
    if (o.far) o.far();
    if (o.snow !== false) P.snowfall(t, { n: o.snowN ?? 160, speed: 70 });
    return car;
  }

  // слип: люди на рампе. o.arrive {id: t}, o.pair (Айла и герой у ворот), o.sled (параллельно стоят сани на льду)
  const SP = { hero: 1010, tom: 1112, nurse: 1212, stuA: 1300, stuB: 1366, kidB: 1430, kidA: 1476, mother: 1556 };
  function slipScene(t, lt, o = {}) {
    L.slipway(t, { hole: o.hole, door: o.door });
    const ids = ['hero', 'tom', 'nurse', 'stuA', 'stuB', 'kidB', 'kidA', 'mother'], R0 = 44;
    if (o.sled !== false) { const xs = [884, 770, 656, 542], ty = ['kit', 'food', 'med', 'tom']; xs.forEach((x, i) => { P.sledge(t, x, L.SLIP.yBot + 2, 118, { type: ty[i], f: D }); }); }
    for (const id of ids) {
      if (o.only && !o.only.includes(id)) continue;
      let x = SP[id], mv = false; const at = o.arrive && o.arrive[id]; if (at != null) { if (lt < at) continue; x = Math.max(SP[id], 2150 - 150 * (lt - at)); mv = x > SP[id] + 1; }
      if (o.pairAt && id === 'hero') x = o.pairAt;
      const y = L.slipY(x), R = R0 * hOf(id), ph = (2150 - x) / (4.4 * R);
      if (id === 'hero') { const w = walkPose(ph, .9); hero(x, y, R, { view: 'side', facing: o.heroFace ?? D, ...HERO, beam: null, lamp: true, legL: mv ? w.legL : undefined, legR: mv ? w.legR : undefined, armL: mv ? w.armL : o.heroArms, armR: mv ? w.armR : o.heroArms }); }
      else P.person3(t, x, y, R, C3[id], { i: ids.indexOf(id) + 1, facing: D, walk: mv ? ph : null, harness: false, frost: .3, ...(o.po && o.po[id]) });
    }
    if (o.isla !== false) { const ix = o.islaX ?? 1700; P.person3(t, ix, L.SLIP.yTop, R0, C3.isla, { i: 9, facing: o.islaFace ?? D, lampOn: false, frost: .2, mood: o.islaMood || 'worried', ...(o.po && o.po.isla) }); }
    P.snowfall(t, { n: 120, speed: 60 });
  }

  // ---------------------------------------------------------------- 60  крыша, толщина льда
  fx(P0(60) - .1, 'amb:night'); fx(P0(60) - .1, 'mus', .4);
  resAt(P0(60), { day: 160, temp: -55, fuel: 6 });
  shot(P0(60) - .1, (lt, d, t) => {
    flat(lt, [[0, 800, 600, 1.0], [d, 860, 560, 1.18]], { hand: 3 }, () => {
      L.roofView(t, { hole: HOLE });
      hero(780, 1010, 78, { view: 'back', lamp: true, beam: null, tint: ['#9fb8e0', .1], rim: { c: '#ffe8b0', a: .35, dir: [-1, -.5] } });
      P.breath(t, 790, 1010 - 78 * 4.7, 78, 1, 2, .5); P.snowfall(t, { n: 130, speed: 60 });
    });
  }, { tr: 'dip' }, 'roof hero');
  const t60s = A('sea', 60) - .1;
  shot(t60s, (lt, d, t) => { flat(lt, [[0, 760, 500, 1.04], [d, 1180, 500, 1.04]], { hand: 3 }, () => { L.iceSea(t, { hz: 470, hole: HOLE, far: '#cfdcea', haze: .38 }); P.snowfall(t, { n: 110, speed: 60 }); for (let i = 0; i < 26; i++) { const k = .5 + .5 * Math.sin(t * 2 + i * 2.3); glow(200 + rnd(i, 3) * 1700, 480 + rnd(i, 4) * 120, 24, '#e8f4ff', .25 * k); } }); }, { tr: 'whip', dir: 1 }, 'white sea');
  fx(P0(60), 'wind', -16); fx(t60s, 'riser', -14, 2);
  const tSalt = A('salt', 60) - .08;
  shot(tSalt, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.05), { hand: 1 }, () => P.thermoCard(t, lt, d, { at2: A('two', 60) - tSalt, at40: A('forty', 60) - tSalt })); }, { tr: 'flash' }, 'thermo -2');
  fx(tSalt, 'hit', -6); fx(A('two', 60), 'ping', -8); fx(A('forty', 60), 'powerdown', -10); fx(A('forty', 60), 'hit', -6);
  const tIce = A('ice', 60) - .08;
  shot(tIce, (lt, d, t) => { P.iceThick(t, lt, d, { atOver: A('over', 60) - tIce }); }, { tr: 'whip', dir: -1 }, 'ice 1 m');
  ticks(tIce + .2, 8, .17, 'tick', -12); fx(A('over', 60), 'stamp', -4);
  const tTruck = A('thick', 60, 1) - .1;
  shot(tTruck, (lt, d, t) => { flat(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2 + 40, H / 2 - 10, 1.08]], { hits: [1.6] }, () => P.iceTruck(t, lt, d)); }, { tr: 'flash' }, 'truck on ice');
  fx(tTruck, 'engine', -10); fx(tTruck + 1.6, 'thud', -6); fx(tTruck + 1.7, 'stamp', -4);

  // ---------------------------------------------------------------- 61  цифры: бумага, карта, календарь
  resAt(P0(61), { day: 160 });
  const paper = (t, lt, d, o) => {   // записка с расчётом; рука с карандашом
    const c = S.c; P.vg('#1a1410', '#0a0806'); glow(900, 460, 900, '#ffb060', .3);
    c.save(); c.translate(W / 2 - 40, 560); c.rotate(-.04); c.fillStyle = '#efe6cf'; c.strokeStyle = '#1a1410'; c.lineWidth = 6; c.fillRect(-640, -400, 1280, 800); c.strokeRect(-640, -400, 1280, 800);
    c.strokeStyle = 'rgba(80,110,160,.35)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-640, -330 + i * 64); c.lineTo(640, -330 + i * 64); c.stroke(); }
    const lines = [['900 km', 0], ['÷ 20 km a day', .35], ['= 45 days ...', .7], ['≈ 50 ?', 1.1]]; let tipX = -540, tipY = -310;
    c.fillStyle = '#26324a'; c.font = '104px Caveat'; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    lines.forEach(([s, at], i) => { const k = clamp((lt - .1 - at * 1.2) / .8), w = c.measureText(s).width; if (k > 0) { c.save(); c.beginPath(); c.rect(-560, -400 + i * 150, w * k + 20, 150); c.clip(); c.fillText(s, -540, -270 + i * 150); c.restore(); if (k < 1) { tipX = -540 + w * k; tipY = -290 + i * 150; } } });
    c.strokeStyle = '#c63a2a'; c.lineWidth = 8; const kc = clamp((lt - 2.2) / .5); if (kc > 0) { c.beginPath(); c.ellipse(-300, 300, 190 * kc, 60 * kc, -.03, 0, TAU * kc); c.stroke(); }
    c.restore();
    const px = W / 2 - 40 + tipX + 10, py = 560 + tipY + 160; P.mitt(px + 100, py - 30, 1.0, -.7 + Math.sin(lt * 12) * .03, { sleeve: 900 }); c.strokeStyle = '#d8a030'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(px + 110, py - 70); c.lineTo(px + 10, py + 6); c.stroke(); c.strokeStyle = '#2a2a2a'; c.lineWidth = 8; c.beginPath(); c.moveTo(px + 22, py - 6); c.lineTo(px + 6, py + 8); c.stroke();
  };
  shot(P0(61) - .1, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 2 }, () => paper(t, lt, d)); }, { tr: 'dip' }, 'run numbers');
  fx(P0(61), 'amb:calm'); fx(P0(61) + .3, 'pen', -10); fx(P0(61) + 1.7, 'pen', -10); fx(P0(61) + 2.4, 'stamp', -8);
  const tMap = A('nine', 61) - .08, tShet = A('shetland', 61) - tMap, tFar = A('faroe', 61) - tMap, tIc = A('iceland', 61) - tMap;
  shot(tMap, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.06), { hand: 1 }, () => P.routeMap(t, lt, d, { at: [.2, tShet, tFar, tIc], k: eIO(clamp((lt - .5) / (tIc + .6 - .5))) })); }, { tr: 'whip', dir: 1 }, 'route map');
  fx(tMap, 'riser', -10, 1.5); fx(tMap + tShet, 'ping', -8); fx(tMap + tFar, 'ping', -8); fx(tMap + tIc, 'ping', -6); fx(tMap + tIc + .3, 'hit', -5);
  const tDay = A('twenty', 61) - .08;
  shot(tDay, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.05), { hand: 1 }, () => P.days50(t, lt, d, { at50: A('fifty', 61) - tDay, atMaybe: A('maybe', 61) - tDay })); }, { tr: 'flash' }, 'days 50');
  fx(tDay, 'hit', -6); ticks(A('fifty', 61), 14, .1, 'tick', -10); fx(A('maybe', 61), 'ping', -4);

  // ---------------------------------------------------------------- 62  третий выбор, щит, записка
  const tTh = P0(62) - .05;
  shot(tTh, (lt, d, t) => {
    flat(lt, push(d, W / 2, H / 2, 1.0, 1.12), { hand: 3 }, () => { P.vg('#12161d', '#06080c'); glow(960, 620, 1000, '#ff8a3a', .1); P.mitt; hero(W / 2, 1530, 214, { view: 'front', mood: 'determined', lamp: true, light: 1, rim: { c: '#ffb070', a: .3, dir: [1, -.2] } }); });
    pill(t, tTh + .3, tTh + d, 1480, 280, 'THE THIRD CHOICE', { bg: UI.hot, size: 64, rot: -.04 });
  }, { tr: 'dip' }, 'third choice face');
  fx(tTh, 'amb:hall'); fx(tTh + .3, 'stamp', -5); fx(tTh, 'heartbeat', -10);
  const tSp = A('split', 62) - .06, tLv = A('leave', 62) - .06;
  shot(tSp, (lt, d, t) => {
    const n = clamp((lt - .5) / Math.max(1.2, d - 1.0)) * 8; let cur;
    flat(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2 + 20, 1.12]], { hand: 2 }, () => { cur = L.switchboard(t, { n }); const k = clamp(n % 1 || (n >= 8 ? 1 : 0)); P.mitt(cur.x + 60, cur.y + 70, .9, -Math.PI * .72, { sleeve: 1800 }); });
  }, { tr: 'whip', dir: -1 }, 'switchboard split');
  { const dur = Math.max(1.2, (tLv - tSp) - 1.0); for (let i = 0; i < 8; i++) { const ti = tSp + .5 + (i + .5) / 8 * dur; fx(ti, 'zap', -14); fx(ti + .05, 'click', -6); } fx(tSp, 'buzz', -16, 2); fx(tLv - .3, 'clunk', -4); }
  const noteShot = (t, lt, d, o) => {   // записка Холту на щите
    const c = S.c; P.vg('#10141b', '#070a0f'); c.fillStyle = '#1a212b'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 3; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(0, 60 + i * 110); c.lineTo(W, 60 + i * 110); c.stroke(); }
    c.save(); c.translate(W / 2 + (o.dx || 0), H / 2 + (o.dy || 0)); c.rotate(-.035); c.scale(o.zoom || 1, o.zoom || 1); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-560, -330, 1160, 740); c.fillStyle = '#f3ecd6'; c.fillRect(-580, -350, 1160, 740); c.strokeStyle = '#1a1410'; c.lineWidth = 5; c.strokeRect(-580, -350, 1160, 740);
    c.fillStyle = 'rgba(220,200,120,.7)'; c.fillRect(-120, -380, 240, 54);
    c.fillStyle = '#26324a'; c.font = '92px Caveat'; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; let drawn = 0;
    o.lines.forEach(([s, a, b], i) => { const k = clamp((lt - a) / (b - a)), w = c.measureText(s).width; if (k > 0) { c.save(); c.beginPath(); c.rect(-540, -300 + i * 120, w * k + 20, 140); c.clip(); c.fillText(s, -540, -230 + i * 120 + Math.sin(i * 2) * 4); c.restore(); } });
    c.restore(); };
  shot(tLv, (lt, d, t) => { flat(lt, [[0, W / 2, H / 2 + 60, 1.3], [d, W / 2, H / 2, 1.0]], { hand: 3 }, () => { L.switchboard(t, { n: 8 }); const c = S.c; c.save(); c.translate(960, 480); c.rotate(-.05); const k = spring(lt, .15, 3, .5); c.scale(.7 + .3 * k, .7 + .3 * k); c.fillStyle = '#f3ecd6'; c.fillRect(-190, -150, 380, 300); c.strokeStyle = '#1a1410'; c.lineWidth = 5; c.strokeRect(-190, -150, 380, 300); c.fillStyle = '#26324a'; c.font = '56px Caveat'; c.textAlign = 'center'; c.fillText('HOLT —', 0, -80); c.fillStyle = 'rgba(40,60,100,.5)'; for (let i = 0; i < 5; i++) c.fillRect(-150, -40 + i * 38, 300 * (.5 + .5 * rnd(i, 3)), 8); c.fillStyle = 'rgba(220,200,120,.8)'; c.fillRect(-60, -170, 120, 36); c.restore();
    P.mitt(1200, 600, 1.0, -Math.PI * .8 + (lt > .3 ? .05 : 0), { sleeve: 1800 }); }); }, { tr: 'whip', dir: 1 }, 'note on board');
  fx(tLv, 'shutter', -10); fx(tLv + .2, 'cloth', -8); fx(tLv + .35, 'stamp', -6);
  const tKeep = A('keep', 62) - .06, tAny = A('anyone', 62) - .06;
  shot(tKeep, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.12), { hand: 2 }, () => noteShot(t, lt, d, { lines: [['HOLT —', .0, .5], ['KEEP BOTH ON.', .5, Math.max(1.0, A("there'll", 62) - tKeep)], ["THERE'LL BE FEWER OF US.", A("there'll", 62) - tKeep, Math.max(2.2, tAny - tKeep - .2)]] })); }, { tr: 'flash' }, 'note keep both on');
  fx(tKeep, 'pen', -10); fx(tKeep + 2.2, 'pen', -10);
  shot(tAny, (lt, d, t) => {
    flat(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2 - 120, H / 2 + 100, 1.4]], { hand: 2 }, () => { noteShot(t, lt, d, { lines: [['HOLT —', 0, 0.01], ['KEEP BOTH ON.', 0, .01], ["THERE'LL BE FEWER OF US.", 0, .01], ['ANYONE WHO WANTS TO COME:', .1, 2.2], ['SLIPWAY. SIX.', Math.max(2.3, A('six', 62) - tAny - .4), Math.max(3.2, A('six', 62) - tAny + .6)]] });
      const c = S.c, k = spring(lt, Math.max(2.3, A('six', 62) - tAny - .4), 3, .45); c.save(); c.translate(1500, 860); c.scale(k, k); c.fillStyle = '#10151c'; c.beginPath(); c.arc(0, 0, 120, 0, TAU); c.fill(); c.strokeStyle = '#7fd8ff'; c.lineWidth = 8; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P.lin(Math.sin(a) * 96, -Math.cos(a) * 96, Math.sin(a) * 110, -Math.cos(a) * 110, '#7fd8ff', i % 3 ? 3 : 6); }
      P.lin(0, 0, 0, -80, '#fff', 8); P.lin(0, 0, 0, 58, '#ffd23f', 10); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.restore(); });
  }, { tr: 'whip', dir: -1 }, 'note six');
  fx(tAny, 'pen', -10); fx(A('six', 62) - .2, 'stamp', -4); fx(A('six', 62), 'tick', -4);

  // ---------------------------------------------------------------- 63  восемь человек у слипа
  resAt(P0(63), {});
  const t63 = P0(63) - .1;
  const arr = { hero: 99, tom: .5, nurse: 1.0, stuA: 1.4, stuB: 1.6, kidB: 1.9, kidA: 2.0, mother: 1.85 };
  shot(t63, (lt, d, t) => {
    flat(lt, [[0, 1180, 640, 1.0], [d, 1300, 650, 1.1]], { hand: 3 }, () => slipScene(t, lt, { hole: HOLE, arrive: arr, isla: false }));
    pill(t, t63 + 2.2, t63 + d, 700, 230, '8 PEOPLE', { bg: UI.good, size: 80, rot: -.04 });
  }, { tr: 'dip' }, 'slip arrivals');
  fx(t63, 'amb:night'); fx(t63, 'mus', .35); ticks(t63 + .5, 9, .38, 'crunch', -10); fx(t63 + 2.3, 'stamp', -4);
  const slipCam = (id, zoom = 2.3, dy = 0) => { const x = SP[id], y = L.slipY(x); return [[0, x + 60, y - 120 + dy, zoom], [3, x + 40, y - 120 + dy, zoom * 1.06]]; };
  const person63 = (t0, id, label, bg, zoomMul = 1, extra) => shot(t0, (lt, d, t) => {
    flat(lt, [[0, SP[id] + 90, L.slipY(SP[id]) - 130, 2.2 * zoomMul], [d, SP[id] + 60, L.slipY(SP[id]) - 130, 2.4 * zoomMul]], { hand: 3 }, () => slipScene(t, lt, { hole: HOLE, isla: false, sled: false }));
    pill(t, t0 + .1, t0 + d, 1480, 220, label, { bg: bg || UI.hot, size: 72, rot: -.035 });
  }, { tr: 'whip', dir: lt0dir() }, 'intro ' + id);
  let _d = 1; function lt0dir() { _d = -_d; return _d; }
  person63(A('fisherman', 63) - .08, 'tom', 'TOM: FISHERMAN', '#e0a020'); fx(A('fisherman', 63), 'whoosh', -12);
  person63(A('nurse', 63) - .08, 'nurse', 'NURSE', '#4ab0a8'); fx(A('nurse', 63), 'whoosh', -12);
  person63(A('students', 63) - .08, 'stuB', 'TWO STUDENTS', '#3a5f8a', 1.0); fx(A('students', 63), 'whoosh', -12);
  person63(A('woman', 63) - .08, 'kidB', 'MOTHER + 2 KIDS', '#7b2f86', 1.0); fx(A('woman', 63), 'whoosh', -12);
  const tYou63 = A('you', 63) - .1;
  shot(tYou63, (lt, d, t) => { flat(lt, [[0, 1100, L.slipY(1010) - 140, 2.4], [d, 1070, L.slipY(1010) - 140, 2.6]], { hand: 3 }, () => slipScene(t, lt, { hole: HOLE, isla: false, sled: false })); pill(t, tYou63 + .1, tYou63 + d, 1480, 220, 'YOU', { bg: UI.key, fg: '#16181d', size: 80, rot: .03 }); }, { tr: 'flash' }, 'intro you');
  fx(tYou63, 'hit', -8);
  const tIsla = A('isla', 63) - .1;
  shot(tIsla, (lt, d, t) => { flat(lt, [[0, 1250, 700, 1.15], [d, 1700, 650, 1.7]], { hand: 3 }, () => slipScene(t, lt, { hole: HOLE, isla: true, islaMood: 'worried' })); outlined('ISLA STAYS', 1450, 330, 90, { fill: '#fff', alpha: clamp((lt - .4) * 4) * clamp((d - lt) * 5), rot: -.03 }); }, { tr: 'dip' }, 'isla stays');
  fx(tIsla, 'heartbeat', -8);

  // ---------------------------------------------------------------- 64  Айла отдаёт рацию
  const tR0 = P0(64) - .1;
  shot(tR0, (lt, d, t) => { flat(lt, [[0, 1690, 600, 2.4], [d, 1670, 590, 2.7]], { hand: 3 }, () => slipScene(t, lt, { hole: HOLE, sled: false, pairAt: 1610, heroFace: 1, islaX: 1710, islaFace: D, islaMood: 'worried', only: ['hero'], po: { isla: { armL: [-.2, 0], armR: [.9, -.6] } } })); }, { tr: 'dip' }, 'isla speaks');
  fx(tR0, 'amb:night'); fx(tR0, 'heartbeat', -12);
  const t300 = A('three', 64) - .1;
  shot(t300, (lt, d, t) => { flat(lt, push(d, 700, 560, 1.0, 1.1), { hand: 2 }, () => { L.facade(t, {}); const c = S.c; c.save(); UIX.odometer(1130, 520, 300, Math.round(300 * eOut(clamp(lt / 1.0))), { digits: 3, align: 'center', fill: UI.key }); outlined('PEOPLE', 1130, 700, 90, { fill: '#fff' }); c.restore(); }); }, { tr: 'whip', dir: -1 }, 'facade 300');
  fx(t300, 'crowd', -14); ticks(t300 + .1, 8, .12, 'tick', -12); fx(t300 + 1.1, 'hit', -6);
  const tHolt = A('holt', 64) - .1;
  shot(tHolt, (lt, d, t) => {
    flat(lt, [[0, 1000, 520, 1.0], [d, 760, 520, 1.15]], { hand: 3 }, () => { L.holtRoom(t, lt, { hand: eIO(clamp((lt - .8) / .6)) }); P.person3(t, 1100, 940, 130, C3.holt, { facing: D, i: 11, lampOn: false, breath: false, mood: 'neutral', armL: [1.7, .2], armR: [-.15, 0], look: [-20, 0] }); glow(1030, 760, 90, '#ffe9a0', .45 + .2 * Math.sin(lt * 5)); });
  }, { tr: 'flash' }, 'holt at switch');
  fx(tHolt, 'heartbeat', -8); fx(tHolt + 1.0, 'clunk', -10);
  const tYouGo = A('you', 64, 0) - .1;
  shot(tYouGo, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => { P.vg('#120f0c', '#06050a'); glow(W / 2, 600, 900, '#ff8a3a', .2); hero(W / 2, 1520, 210, { view: 'front', mood: 'worried', lamp: true, tint: ['#ff9a40', .08], rim: { c: '#ff9a40', a: .5, dir: [1, -.2] } }); P.breath(t, W / 2, 1520 - 210 * 4.47, 210, 1, 4, .6); P.snowfall(t, { n: 90, speed: 60 }); }); }, { tr: 'whip', dir: 1 }, 'you go');
  const tCall = A('call', 64) - .15;
  shot(tCall, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => { P.vg('#14110d', '#080606'); glow(W / 2 - 200, 560, 900, '#ffb060', .18); P.person3(t, W / 2, 1540, 214, C3.isla, { facing: 1, mood: 'worried', look: [20, 6], lampOn: false, breath: false, i: 12 }); P.breath(t, W / 2, 1540 - 214 * 4.47, 214, 1, 5, .5); P.snowfall(t, { n: 80, speed: 60 }); }); }, { tr: 'flash' }, 'isla call me');
  fx(tCall, 'static', -22);
  const tPuts = A('puts', 64) - .1, tLong = A('long', 64) - .1;
  shot(tPuts, (lt, d, t) => {   // две руки на рации: рукав Айлы (белый комбинезон) справа, рукав героя слева; держат долго
    const sq = clamp((lt - 1.4) / 2.5);
    flat(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2 + 30, H / 2 + 10, 1.13]], { hand: 2 }, () => {
      P.vg('#10141b', '#06080c'); glow(W / 2, 520, 800, '#ffb060', .18);
      const rx = W / 2, ry = 520 + Math.sin(lt * .9) * 3; P.radio(t, rx, ry + 130, 1.9, { on: true, freq: '7.185', rot: 0 });
      const ex = lerp(680, 0, eOut(clamp(lt / .7))); P.mitt(rx + 400 - sq * 34 + ex * -1 * 0, 640, 1.15, Math.PI, { col: '#e8e2d0', glove: '#e8e2d0', sleeve: 1400 });   // рука Айлы (справа)
      P.mitt(rx - 390 + sq * 34, 670, 1.15, 0, { col: '#2f6468', sleeve: 1400 });
      if (lt > 1.4) { const tw = .6 + .4 * Math.sin(t * 11); glow(rx, 590, 300, '#ffd890', .12 * tw * sq); }
      P.snowfall(t, { n: 60, speed: 50, a: .6 }); });
  }, { tr: 'dip' }, 'radio hands');
  fx(tPuts, 'cloth', -8); fx(tPuts + .6, 'click', -6); fx(tPuts + 1.5, 'beep', -16);
  shot(tLong, (lt, d, t) => {
    flat(lt, [[0, 1630, 640, 2.6], [d, 1650, 650, 2.9]], { hand: 3 }, () => {
      slipScene(t, lt, { hole: HOLE, sled: false, pairAt: 1580, heroFace: 1, islaX: 1700, islaFace: D, only: [], po: { isla: { armL: [1.45, .15], armR: [1.45, .15], mood: 'worried' } }, heroArms: [1.45, .15] });
      const y = L.SLIP.yTop; P.radio(t, 1640, y - 44 * 3.3 + 52, .27, { on: true });
    }); }, { tr: 'whip', dir: 1 }, 'hold radio profile');
  fx(tLong, 'wind', -18);

  // ---------------------------------------------------------------- 65  вниз по слипу, оглянуться, огонёк пропал
  const t65 = P0(65) - .1;
  shot(t65, (lt, d, t) => {   // колонна спускается влево-вниз, сани на верёвках по рампе
    const R0 = 44, v = 70, sx0 = 1760, ids = ['hero', 'stuA', 'stuB', 'mother', 'kidA', 'kidB', 'nurse', 'tom'], bs = [0, 120, 200, 320, 380, 440, 520, 640];
    flat(lt, [[0, 1480, 640, 1.0], [d, 1000, 700, 1.15]], { hand: 3 }, () => {
      L.slipway(t, { hole: HOLE }); const tilt = .238;
      ids.forEach((id, k) => { const x = sx0 - v * lt + bs[k] * 1.0, y = L.slipY(x), R = R0 * hOf(id), ph = (sx0 - x + (sx0 - v * lt - x)) * 0 + (v * lt) / (4.4 * R);
        if (id === 'hero') { const w = walkPose(ph, .9); hero(x, y, R, { view: 'side', facing: D, ...HERO, legL: w.legL, legR: w.legR, armL: [.55, .9], armR: [.35, .9] }); }
        else P.person3(t, x, y, R, C3[id], { i: k + 1, facing: D, walk: ph, harness: ['stuA', 'stuB', 'nurse', 'tom'].includes(id), armL: id.startsWith('kid') ? undefined : [.55, .9], armR: id.startsWith('kid') ? undefined : [.35, .9], frost: .3 });
        if (['hero', 'stuB', 'nurse', 'tom'].includes(id)) { const sxx = x + 150, syy = L.slipY(sxx) + 2; P.sledge(t, sxx, syy, 118, { type: { hero: 'kit', stuB: 'food', nurse: 'med', tom: 'tom' }[id], f: D, tilt: syy < 826 ? tilt * clamp((826 - syy) / 20) : 0 }); P.rope(x - D * R * .1, y - R * 3.1, sxx + D * 59, syy - 14, 1); } });
      P.snowfall(t, { n: 130, speed: 60 }); });
  }, { tr: 'dip' }, 'down slipway');
  fx(t65, 'amb:wind'); ticks(t65 + .2, 8, .5, 'crunch', -10); fx(t65 + 1, 'chain', -14);
  const tOnto = A('onto', 65) - .1;
  shot(tOnto, (lt, d, t) => {   // сапог с бетона на лёд: низкий крупный план, пыль на шаге
    const hx = 1060 - lt * 70, R = 44, y = 826; flat(lt, [[0, 960, 760, 3.0], [d, 880, 770, 3.2]], { hand: 3 }, () => {
      L.slipway(t, { hole: HOLE, door: .6 }); const ph = (lt * 70) / (4.4 * R) + .12, w = walkPose(ph, .9), yy = L.slipY(hx);
      hero(hx, yy, R, { view: 'side', facing: D, ...HERO, legL: w.legL, legR: w.legR, armL: [.55, .9], armR: [.35, .9] });
      for (let i = 0; i < 6; i++) { const ts = (i + .5) / 2 * 4.4 * R / 70 - .12 * 4.4 * R / 70; puff(lt, ts, 1060 - ts * 70 - 20, 828, { n: 6, spread: 90, size: 9, a: .55, life: .7, color: '235,244,255', seed: 3 + i, up: .3 }); } });
  }, { tr: 'whip', dir: 1 }, 'boots onto ice');
  ticks(tOnto, 5, .46, 'crunch', -8); fx(tOnto + .9, 'amb:wind');
  const tLook = A('look', 65) - .1;
  shot(tLook, (lt, d, t) => {
    const k = eIO(clamp((lt - .1) / .8)); flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => {
      L.iceSea(t, { hz: 560, scroll: 0, cracks: .3 }); L.stationFar(t, { x: 1500, hz: 560, s: 1.4, glow: 1 }); S.c.fillStyle = 'rgba(0,0,6,.5)'; S.c.fillRect(-300, -300, 2600, 1700);
      hero(W / 2, 1520, 210, { view: k < .5 ? 'side' : 'front', facing: D, mood: k < .5 ? 'neutral' : 'worried', look: [k * 40, 0], lamp: true, tint: ['#ff9a40', .06 + .1 * k], rim: { c: '#ff9a40', a: .35 + .45 * k, dir: [1, -.15] } });
      glow(1500, 520, 900, '#ff7a1a', .2 * k); P.breath(t, W / 2 + 20, 1520 - 210 * 4.47, 210, 1, 6, .6); P.snowfall(t, { n: 100, speed: 60 }); });
  }, { tr: 'whip', dir: -1 }, 'look back');
  fx(tLook, 'wind', -14); fx(tLook + .5, 'heartbeat', -10);
  const tSt = A('station', 65) - .1;
  shot(tSt, (lt, d, t) => {
    const fog = eIO(clamp((lt - 1.2) / Math.max(1.5, d - 1.5))), v0 = 100;
    flat(lt, [[0, 1000, 600, 1.0], [d, 1000, 600, 1.0]], { hand: 2 }, () => {
      const xp = XP(lt + 6, v0); L.iceSea(t, { scroll: xp, hole: HOLE, cracks: .7 });
      L.stationFar(t, { x: 1560 + lt * 2, hz: 520, s: 1.0 - lt * .015, glow: 1 - eIO(clamp((lt - 1.8) / Math.max(1.4, d - 2.2))) });
      P.caravan(t, L.gI, { hx: 330, v0, lt: lt + 6 });
      const c = S.c; const g = c.createLinearGradient(0, 380, 0, 700); g.addColorStop(0, 'rgba(12,16,26,0)'); g.addColorStop(.5, `rgba(60,70,86,${.85 * fog})`); g.addColorStop(1, `rgba(40,48,62,${.5 * fog})`); c.fillStyle = g; c.fillRect(-300, 380, 2600, 320);
      P.snowfall(t, { n: Math.round(120 + 360 * fog), a: .85, speed: 70 }); });
  }, { tr: 'dip' }, 'station glow gone');
  fx(tSt, 'wind', -16); fx(tSt + 2.4, 'powerdown', -16);
  const tCard = PE(65) + .12;
  shot(tCard, (lt, d, t) => { card(t, lt, d, 'THE CROSSING', 'DAY 1', '900 KM OF ICE'); }, { tr: 'dip' }, 'CARD crossing');
  noSubAt(tCard, P0(66) - .02); fx(tCard, 'hit', -4); fx(tCard, 'amb:none');


  // ================================================================ 66–74  ПЕРЕХОД ПО ЛЬДУ
  const stepFx = (t0, dur, g = -14, per = .69) => { for (let tt = t0 + .3, i = 0; tt < t0 + dur; tt += per, i++) { fx(tt, 'crunch', g); if (i % 4 === 2) fx(tt + .1, 'chain', g - 10); } };
  const lab = (s, x, y, at, lt, col = '#fff', size = 46) => { const k = spring(lt, at, 3, .45); if (lt < at) return; outlined(s, x, y - 60 * k, size, { fill: col, scale: .5 + .5 * k, alpha: clamp((lt - at) * 8) }); P.lin(x, y - 60 * k + 26, x, y - 8, 'rgba(255,255,255,.6)', 3); };
  // лицо героя крупно: bust. Глаза на 1/3 кадра сверху, шапка с запасом
  const faceBg = t => { L.iceSea(t, { hz: 600, hole: HOLE, scroll: 0, cracks: .3 }); S.c.fillStyle = 'rgba(0,0,8,.45)'; S.c.fillRect(-300, -300, 2600, 1700); };
  const frostFace = (t, lt, d) => {
    const k = clamp(lt / Math.max(1, d - .6)), R = 215, fy = 1534, c = S.c;
    flat(lt, push(d, W / 2, H / 2, 1.0, 1.08), { hand: 3 }, () => {
      faceBg(t); hero(W / 2, fy, R, { view: 'front', mood: 'tired', lamp: true, tint: ['#9fb8e0', .08], rim: { c: '#bcd8ff', a: .3, dir: [-1, -.3] } });
      // ледяная корка на шарфе и нижней части лица (растёт с вдохами)
      c.save(); c.fillStyle = `rgba(236,246,254,${.92 * Math.min(1, k * 1.4)})`; c.strokeStyle = 'rgba(150,185,220,.9)'; c.lineWidth = 4;
      const ytop = lerp(640, 520, k), n = 14; c.beginPath(); c.moveTo(W / 2 - 165, 640 + 100); for (let i = 0; i <= n; i++) { const x = W / 2 - 165 + i * (330 / n); c.lineTo(x, ytop + (1 - Math.sin(Math.PI * i / n)) * 60 + noise1(i * 1.7, 2) * 10); } c.lineTo(W / 2 + 165, 740); c.closePath(); c.fill(); c.stroke();
      for (let i = 0; i < 12; i++) { const x = W / 2 - 150 + i * 27, h = (14 + 40 * rnd(i, 7)) * k; c.fillStyle = 'rgba(236,246,254,.95)'; c.beginPath(); c.moveTo(x - 6, 735); c.lineTo(x + 6, 735); c.lineTo(x + noise1(i, 3) * 3, 735 + h); c.fill(); }
      c.restore();
      for (let i = 0; i < 18 * k; i++) { const a = .4 + .6 * Math.sin(t * 4 + i * 2); glow(W / 2 - 140 + rnd(i, 3) * 280, ytop + 20 + rnd(i, 4) * 150, 16, '#ffffff', .4 * a); }
      P.breath(t, W / 2 + 6, fy - R * 4.47 + 20, R, 1, 3, .6 * (1 - k * .5)); P.frostDots(W / 2 - R * .5, fy - R * 5.0, R * .9, 1, 4); P.snowfall(t, { n: 90, speed: 60 });
    });
    pill(t, tFFstart, tFFstart + d, 1500, 260, 'STIFF WHITE MASK', { bg: '#6ab8ff', size: 58, rot: .03 });
  };
  let tFFstart = 0;

  // -------- 66
  resAt(P0(66), { ice: 1, day: null, fuel: null, temp: -58, km: 900 });
  const t66 = P0(66) - .05;
  shot(t66, (lt, d, t) => { flat(lt, [[0, 1060, 650, 1.0], [d, 1000, 650, 1.1]], { hand: 3 }, () => iceCar(t, lt, { hole: HOLE })); }, { tr: 'dip' }, 'ropes across chest');
  fx(t66, 'amb:wind'); fx(t66, 'mus', .35); fx(t66 + .6, 'chain', -8); stepFx(t66 + 1, 3.4); fx(t66 + 1.2, 'cloth', -12);
  const tTent = A('tent', 66) - .1, w66 = ['tent', 'stove', 'fuel', 'bread', 'axes'].map(w => A(w, 66) - tTent);
  shot(tTent, (lt, d, t) => {
    flat(lt, [[0, 480, 700, 2.5], [d, 470, 705, 2.2]], { hand: 3 }, () => { const car = iceCar(t, lt, { hole: HOLE, lt0: 5, car: { only: ['hero'] } }); const sl = car.sled.H, it = P.sledgeItems(sl.x, sl.y, 120, D);
      ['TENT', 'STOVE', 'FUEL', 'BREAD', 'AXES'].forEach((s, i) => { if (lt > w66[i] && lt < w66[i] + .5) glow(it[i][0], it[i][1], 70, '#ffd23f', .5 * (1 - (lt - w66[i]) / .5)); }); });
    ['TENT', 'STOVE', 'FUEL', 'FROZEN BREAD', 'ICE AXES'].forEach((s, i) => { const a = clamp((lt - w66[i]) * 5); if (a > 0) outlined(s, 1500, 260 + i * 105, 72, { fill: i === 3 ? '#ffd890' : '#fff', alpha: a, scale: .8 + .2 * a }); });
  }, { tr: 'whip', dir: 1 }, 'sledge items');
  w66.forEach(a => fx(tTent + a, 'pop', -8)); stepFx(tTent, 4.5, -16);
  const tCr = A('step', 66) - .1;
  shot(tCr, (lt, d, t) => {
    flat(lt, [[0, 380, 770, 3.0], [d, 360, 775, 3.2]], { hand: 3 }, () => { iceCar(t, lt, { hole: HOLE, lt0: 6, snowN: 80, car: { only: ['hero'] } });
      for (let i = 0; i < 10; i++) { const ts = (i + .35) * .69 * 1; puff(lt, ts, 330, 802, { n: 6, spread: 70, size: 8, a: .5, life: .7, color: '235,244,255', seed: 3 + i, up: .3 }); } });
  }, { tr: 'flash' }, 'crunch boots');
  stepFx(tCr, 3, -6);
  tFFstart = A('breath', 66) - .1;
  shot(tFFstart, (lt, d, t) => frostFace(t, lt, d), { tr: 'whip', dir: -1 }, 'frost mask');
  fx(tFFstart, 'wind', -14); ticks(tFFstart + .4, 5, .9, 'tick', -16); fx(tFFstart + 1, 'sparkle', -12);

  // -------- 67
  const t67 = P0(67) - .05;
  shot(t67, (lt, d, t) => {
    flat(lt, [[0, 1000, 640, 1.0], [d, 1260, 640, 1.0]], { hand: 3 }, () => iceCar(t, lt, { hole: HOLE, lt0: 8 }));
    pill(t, t67 + .4, t67 + 2.6, 640, 300, '−58°C', { bg: '#6ab8ff', size: 64, rot: -.03 }); outlined('SMALLEST PROBLEM', 1300, 300, 64, { fill: '#cfe6ff', alpha: clamp((lt - 1.3) * 3) * clamp((d - lt) * 3) });
  }, { tr: 'dip' }, 'cold smallest problem');
  stepFx(t67, 3.6, -14);
  const tReal = A('real', 67) - .1; const tStop67 = 1.0;
  shot(tReal, (lt, d, t) => {
    flat(lt, [[0, 1000, 650, 1.1], [d, 1000, 620, 0.95]], { hand: 3, shakes: [1.0, 2.0] }, () => { iceCar(t, lt, { hole: HOLE, lt0: 8, tStop: 8 + tStop67, snowN: 150, car: { brake: .35 } }); const c = S.c;
      for (let i = 0; i < 4; i++) { const k = ((lt * .55 + i / 4) % 1); c.strokeStyle = `rgba(210,230,255,${.5 * (1 - k)})`; c.lineWidth = 5 * (1 - k) + 1; c.beginPath(); c.ellipse(700, 860, 120 + k * 900, 18 + k * 120, 0, 0, TAU); c.stroke(); } });
    outlined('THE NOISE', 1500, 330, 100, { fill: UI.hot, alpha: clamp((lt - .6) * 4), scale: .8 + .2 * spring(lt, .6, 3, .4), rot: .03 });
  }, { tr: 'flash' }, 'the noise, stop');
  fx(tReal + tStop67, 'rumble', -2); fx(tReal + 1.9, 'groan', -6); fx(tReal, 'amb:dark');
  const tMov = A('moves', 67) - .1;
  shot(tMov, (lt, d, t) => {
    flat(lt, [[0, 420, 800, 1.7], [d, 300, 810, 2.0]], { hand: 4, shakes: [.6, 1.4, 2.0], shake: 10 }, () => { iceCar(t, lt, { hole: HOLE, still: true, snowN: 100, cracks: .5, crack: [{ y: 840, x0: 330, x1: -500, k: eOut(clamp(lt / 2.2)) }, { y: 800, x0: 380, x1: -400, k: eOut(clamp((lt - .5) / 2)) }], car: { only: ['hero', 'stuA'] } });
      for (let i = 0; i < 5; i++) puff(lt, .5 + i * .35, 330 - i * 130, 840, { n: 5, spread: 80, size: 9, color: '235,244,255', a: .55, life: .8, seed: 9 + i }); });
  }, { tr: 'whip', dir: 1 }, 'ice moves');
  fx(tMov, 'rumble', -6); fx(tMov + .3, 'creak', -8); fx(tMov + 1.2, 'crack', -12); fx(tMov + 1.8, 'groan', -8);

  // палатка изнутри. o: eyes {id}, sway, dust, dark, warm, sit {id}, arms {id}, who: [ids], flame
  const CREW = { nurse: [1330, 836, 40, '#4a6a78'], stuA: [1520, 836, 40, '#3f4f6c'], stuB: [1690, 836, 40, '#6a4044'], hero: [540, 945, 54, '#2f6468'], kidA: [770, 945, 32, '#a8502a'], kidB: [890, 945, 27, '#9a4a74'], mother: [1040, 945, 50, '#5a3a66'] };
  function tentScene(t, lt, o = {}) {
    const c = S.c, sw = o.sway || 0; L.tentInside(t, { warm: o.warm ?? .7, dark: o.dark }); const jx = o.shake ? Math.sin(t * 61) * o.shake : 0;
    c.save(); c.translate(jx, 0);
    // фонарь на крюке (качается)
    const ang = Math.sin(t * 2.1) * .06 + sw * Math.sin(t * 5.3) * .12; c.save(); c.translate(960, 70); c.rotate(ang); P.lin(0, 0, 0, 190, '#2a2018', 4); c.fillStyle = '#c8a050'; c.fillRect(-22, 190, 44, 14); c.fillStyle = '#ffe9b0'; c.fillRect(-18, 140, 36, 50); c.strokeStyle = '#2a2018'; c.lineWidth = 4; c.strokeRect(-18, 140, 36, 50); c.restore();
    const lx = 960 + Math.sin(ang) * 190, ly = 70 + Math.cos(ang) * 170; glow(lx, ly, 900 * (o.lamp ?? 1), '#ffb868', .5 * (o.lamp ?? 1)); glow(lx, ly, 160, '#fff2c8', .8 * (o.lamp ?? 1));
    const ids = o.who || ['hero', 'kidA', 'kidB', 'mother', 'nurse', 'stuA', 'stuB'];
    // пустое место Тома: жёлтая куртка на сложенном спальнике
    if (o.tomEmpty) { L.sleepBag(240, 836, 230, 50, '#3a3a40'); c.fillStyle = '#e0a020'; c.strokeStyle = '#16181d'; c.lineWidth = 4; c.beginPath(); c.roundRect(170, 770, 120, 60, 18); c.fill(); c.stroke(); }
    for (const id of ['nurse', 'stuA', 'stuB', 'hero', 'kidA', 'kidB', 'mother']) {
      if (!ids.includes(id)) continue; const [x, y, R, col] = CREW[id], eyes = (o.eyes && o.eyes[id]) || 'closed', sit = o.sit && o.sit[id];
      if (sit) { P.person3(t, x + R * 1.4, y + R * 1.05, R, C3[id], { i: 3, facing: id === 'hero' ? 1 : D, lampOn: false, breath: false, mood: sit.mood || 'happy', armL: sit.armL, armR: sit.armR, frost: 0 }); c.fillStyle = col; c.strokeStyle = '#16181d'; c.lineWidth = 5; c.beginPath(); c.roundRect(x - R * .8, y - R * 1.15, R * 5, R * 2.4, R * .8); c.fill(); c.stroke(); }
      else { L.sleepBag(x + R * 2.7, y, R * 5.4, R * 1.5, col); P.headDraw(x + R * .15, y - R * 1.0, R, C3[id], { eyes, sad: o.sad, smile: o.smile, rot: -.12, look: o.look }); }
      if (!sit && !(o.noBreath)) P.breath(t, x + R * .75, y - R * .55, R * .7, 1, id.length, .35);
    }
    if (o.stove) P.stove(t, o.stoveX ?? 1280, 936, .62, { flame: o.flame || 0, k: o.fk ?? 1, pot: o.pot !== false });
    if (o.dust) for (let i = 0; i < 40; i++) { const ph = (t * (.35 + rnd(i, 2) * .4) + rnd(i, 1)) % 1; c.fillStyle = `rgba(240,248,255,${.55 * (1 - ph)})`; ell(100 + rnd(i, 3) * 1720 + noise1(t * 2 + i, 3) * 8, 120 + ph * 700, 2.2, 2.2); c.fill(); }
    c.restore();
    if (o.cold) { c.fillStyle = `rgba(30,50,90,${o.cold})`; c.fillRect(-300, -100, W + 600, 1300); }
  }
  const tGr = A('groans', 67) - .1;
  shot(tGr, (lt, d, t) => { flat(lt, [[0, 960, 700, 1.35], [d, 940, 720, 1.5]], { hand: 3, shakes: [.4, 1.5, 2.6], shake: 8 }, () => tentScene(t, lt, { sway: clamp(lt / 1.5), shake: 2.2 * (lt % 1.2 < .5 ? 1 : 0), eyes: { kidA: 'open', kidB: 'open', hero: 'open', nurse: 'open' }, sad: true, dust: true, dark: .25, who: ['hero', 'kidA', 'kidB', 'mother', 'nurse', 'stuA', 'stuB'], tomEmpty: false, noBreath: false })); }, { tr: 'dip' }, 'tent groans');
  fx(tGr, 'amb:dark'); fx(tGr + .1, 'groan', -4); fx(tGr + .9, 'rumble', -6); fx(tGr + 1.7, 'creak', -8); fx(tGr + 2.6, 'groan', -4);
  const tSm = A('something', 67) - .1;
  const tentOut = (t, lt, d, o = {}) => {
    const c = S.c, sh = (o.shake || 0) * Math.sin(t * 57); L.iceSea(t, { hz: 520, hole: HOLE, cracks: .8, crack: [{ y: 880, x0: 900, x1: -300, k: eOut(clamp((lt - .2) / 2.5)) }, { y: 820, x0: 1100, x1: 2300, k: eOut(clamp((lt - .6) / 2.5)) }, { y: 960, x0: 1500, x1: -200, k: eOut(clamp((lt - 1) / 3)) }] });
    for (const [i, x] of [[0, 560], [1, 700], [2, 1240]]) P.sledge(t, x, 842, 112, { type: ['kit', 'food', 'med'][i], f: D });
    c.save(); c.translate(900 + sh, 822); contactShadow(0, 4, 460, 0, .5); c.fillStyle = '#d8873a'; c.strokeStyle = '#16181d'; c.lineWidth = 5; c.beginPath(); c.moveTo(-210, 0); c.quadraticCurveTo(-200, -210, 0, -220); c.quadraticCurveTo(200, -210, 210, 0); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(30,14,6,.5)'; c.lineWidth = 3; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(0, -218); c.quadraticCurveTo(i * 60, -110, i * 90, 0); c.stroke(); } c.fillStyle = '#ffd890'; c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(-48, -110, 0, -112); c.quadraticCurveTo(48, -110, 50, 0); c.closePath(); c.fill(); c.restore();
    glow(900, 760, 600, '#ff9a40', .3); for (let i = 0; i < 3; i++) { const k = ((lt * .4 + i / 3) % 1); c.strokeStyle = `rgba(200,225,255,${.35 * (1 - k)})`; c.lineWidth = 6 * (1 - k) + 1; c.beginPath(); c.ellipse(900, 880, 200 + k * 1100, 30 + k * 200, 0, 0, TAU); c.stroke(); }
    P.snowfall(t, { n: 150, speed: 70 }); };
  shot(tSm, (lt, d, t) => { flat(lt, [[0, 900, 640, 1.15], [d, 900, 660, 0.98]], { hand: 3, shakes: [.8, 2.0, 3.2], shake: 12 }, () => tentOut(t, lt, d, { shake: lt % 1.6 < .5 ? 2 : 0 })); }, { tr: 'whip', dir: -1 }, 'tent outside giant');
  fx(tSm, 'rumble', -2); fx(tSm + 1.3, 'groan', -3); fx(tSm + 2.6, 'rumble', -5);

  // -------- 68  правила льда
  resAt(P0(68), { ice: 4, km: 880 });
  const tomScene = (t, lt, o = {}) => {
    const c = S.c; L.iceSea(t, { hz: 520, hole: HOLE, cracks: .6, scroll: 0 }); const g = L.gI, y = 806, R = 42 * g.s(y);
    const T = 1.15, u = (lt % T) / T, up = eIO(clamp(u / .6)), sw = clamp((u - .6) / .1), a1 = lerp(.6, 2.55, up) * (1 - sw) + .55 * sw, a2 = lerp(.25, .1, up) * (1 - sw) + .05 * sw;
    const stand = [['isla', 0]]; const ppl = o.ppl || [['hero', 1330], ['nurse', 1430], ['kidA', 1500], ['stuA', 1560]];
    P.person3(t, 1180, y, R * 1.08, C3.tom, { facing: D, i: 2, armR: [a1, a2], armL: [.3, .3], lean: .05 + .06 * sw, mood: 'determined', frost: .6, beamOn: true, lampA: .6 });
    // топор: от руки (плечо справа до флипа)
    const Rt = R * 1.08, sh = [Rt * .57, -3.6 * Rt], el = [sh[0] + Math.sin(a1) * Rt * .95, sh[1] + Math.cos(a1) * Rt * .95], hd = [el[0] + Math.sin(a1 + a2) * Rt * .9, el[1] + Math.cos(a1 + a2) * Rt * .9];
    const hx = 1180 + D * hd[0], hy = y + hd[1], ang = Math.atan2(Math.cos(a1 + a2) * 1, Math.sin(a1 + a2) * D) + .0, ax = hx + D * Math.sin(a1 + a2 + .4) * Rt * 1.6, ay = hy + Math.cos(a1 + a2 + .4) * Rt * 1.6;
    c.strokeStyle = '#6a4a2a'; c.lineWidth = Rt * .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.lineTo(ax, ay); c.stroke(); c.fillStyle = '#aab4be'; c.strokeStyle = '#16181d'; c.lineWidth = 3; c.beginPath(); c.arc(ax, ay, Rt * .24, 0, TAU); c.fill(); c.stroke();
    const hit = Math.floor(lt / T) * T + .72 * T; const imx = ax, imy = ay; if (lt > .7) { const t0 = hit <= lt ? hit : hit - T; if (lt - t0 < 1) { const ex = 1180 + D * (Rt * 2.5); for (let i = 0; i < 7; i++) { const b = ballistic(lt, t0, [ex, 812], [(rnd(i, 3) - .5) * 360 + D * 60, -200 - rnd(i, 4) * 300], { g: 2000, groundY: 820, bounce: .25 }); c.fillStyle = '#eaf4fc'; ell(b.x, b.y, 4, 3); c.fill(); } puff(lt, t0, ex, 812, { n: 6, spread: 100, size: 10, a: .5, life: .7, color: '235,244,255', seed: 4 }); } }
    for (const [id, x] of ppl) { if (id === 'hero') hero(x, y + 2, 42 * g.s(y), { view: 'side', facing: D, ...HERO, beam: null }); else P.person3(t, x, y + (id === 'kidA' ? 0 : 0), 42 * g.s(y) * hOf(id), C3[id], { facing: D, i: 5, frost: .5, look: [D * 6, 6] }); }
    P.snowfall(t, { n: 120, speed: 60 }); return { hit };
  };
  const t68 = P0(68) - .05;
  shot(t68, (lt, d, t) => { flat(lt, [[0, 1250, 660, 1.9], [d, 1200, 670, 2.1]], { hand: 3 }, () => tomScene(t, lt)); }, { tr: 'dip' }, 'tom taps ice');
  { const T = 1.15; for (let i = 0; i < 4; i++) fx(t68 + .1 + i * T + .72 * T, 'axe', -8); } fx(t68, 'amb:wind');
  const tGrey = A('grey', 68) - .08;
  shot(tGrey, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.05), { hand: 1 }, () => P.iceRules(t, lt, d, { at1: .2, at2: A('white', 68) - tGrey })); }, { tr: 'flash' }, 'grey thin white thick');
  fx(tGrey + .2, 'pop', -6); fx(A('white', 68), 'pop', -6); fx(A('white', 68) + .3, 'stamp', -6);
  const tCrk = A('crack', 68) - .12;
  shot(tCrk, (lt, d, t) => {
    const k = clamp((lt - .5) / .1), fl = Math.max(0, 1 - (lt - .5) * 5);
    flat(lt, [[0, 1250, 660, 1.7], [d, 1250, 660, 1.9]], { hand: 3, hits: [.5], shakes: [.5], shake: 14 }, () => { tomScene(t, 0.01, {}); if (lt > .5) { const c = S.c, kk = clamp((lt - .5) * 6); c.save(); c.translate(980, 700); c.rotate(-.1); c.fillStyle = '#fff'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = (i % 2 ? 90 : 180) * kk * (1 + .04 * Math.sin(t * 40)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.restore(); outlined('CRACK!', 980, 700, 90 * kk, { fill: UI.hot, rot: -.1 }); } });
    if (fl > 0) { S.c.fillStyle = `rgba(255,255,255,${.5 * fl})`; S.c.fillRect(0, 0, W, H); }
  }, { tr: 'flash' }, 'gunshot crack');
  fx(tCrk + .5, 'crack', -2); fx(tCrk + .52, 'hit', -8); fx(tCrk + 1.0, 'rumble', -8);
  const tDnt = A("don't", 68) - .1;
  shot(tDnt, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.05), { hand: 1 }, () => P.lieFlat(t, lt, d, { at2: A('lie', 68) - tDnt })); }, { tr: 'whip', dir: 1 }, "don't run, lie flat");
  fx(tDnt, 'hit', -8); fx(A('lie', 68), 'cloth', -6); fx(A('lie', 68) + .2, 'ping', -6); fx(A('spread', 68), 'whoosh', -10);

  // -------- 69  торосы
  resAt(P0(69), { ice: 9, km: 740 });
  const t69 = P0(69) - .05;
  shot(t69, (lt, d, t) => {
    flat(lt, [[0, 1100, 620, 1.0], [d, 900, 600, 1.12]], { hand: 3 }, () => { iceCar(t, lt, { hole: HOLE, lt0: 6, wall: { y: 640, bands: 3, step: 50, h: 300, sc: 1 }, ridge: 1,
      far: () => { const c = S.c, x = 1450, yb = 700, yt = yb - 250; P.lin(x, yb, x, yt, '#ffd23f', 6); P.lin(x - 18, yb, x + 18, yb, '#ffd23f', 6); P.lin(x - 18, yt, x + 18, yt, '#ffd23f', 6); outlined('3 M', x + 80, (yb + yt) / 2, 64, { fill: '#ffd23f' }); } }); });
    pill(t, t69 + .2, t69 + 3, 1480, 300, 'DAY 9', { bg: UI.key, fg: '#16181d', size: 76, rot: .03 });
  }, { tr: 'dip' }, 'ridges wall');
  stepFx(t69, 3.5, -14); fx(t69, 'amb:wind'); fx(t69 + 1, 'groan', -10);
  const tSea = A('sea', 69) - .1;
  shot(tSea, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.05), { hand: 1 }, () => P.freezeCycle(t, lt, d, { t1: A('cracked', 69) - tSea, t2: A('again', 69) - tSea })); }, { tr: 'flash' }, 'froze cracked froze');
  fx(A('cracked', 69), 'crack', -6); fx(A('cracked', 69) + .3, 'rumble', -6); fx(A('again', 69), 'thud', -6); fx(A('waves', 69), 'hit', -8);
  // подъём на гряду по склону: сани тяжело тащатся вверх, натяжение верёвки, откат при остановке
  const SL = { x0: 1640, y0: 960, ux: -.892, uy: -.454 };
  const climb = (t, lt, d) => {
    const c = S.c, v0 = 62, Tc = 1.8; const vel = tau => v0 * (1 + .9 * Math.cos(TAU * tau / Tc)); const sim = P.pullSim(lt + 2, vel, { L: 150, mu: 60, gs: 160, k: 90 }), p = sim.xp, th = Math.atan2(-SL.uy, -SL.ux);
    const px = SL.x0 + SL.ux * (p - 40), py = SL.y0 + SL.uy * (p - 40), R = 40;
    L.skyN(t, { hz: 700, hole: HOLE }); L.ridgeBand(t, 560, 150, 1.1, 0, 4); L.ridgeBand(t, 640, 190, 1.4, 120, 6);
    c.fillStyle = '#9fb4cc'; c.fillRect(-300, 640, 2800, 600);
    // склон: большой ледяной откос, блоки по краю
    c.fillStyle = '#e6f0fa'; c.beginPath(); c.moveTo(2300, 1250); c.lineTo(SL.x0 + 700 * -SL.ux * -1, SL.y0 + 350); c.lineTo(SL.x0, SL.y0); c.lineTo(SL.x0 + SL.ux * 2000, SL.y0 + SL.uy * 2000); c.lineTo(-400, 1250); c.closePath(); c.fill();
    c.fillStyle = '#7a92b2'; c.beginPath(); c.moveTo(SL.x0, SL.y0 + 6); c.lineTo(SL.x0 + SL.ux * 2000, SL.y0 + SL.uy * 2000 + 6); c.lineTo(SL.x0 + SL.ux * 2000, SL.y0 + SL.uy * 2000 + 70); c.lineTo(SL.x0, SL.y0 + 70); c.closePath(); c.fill();
    for (let i = 0; i < 34; i++) { const s = rnd(i, 4) * 1.9e3, bx = SL.x0 + SL.ux * s, by = SL.y0 + SL.uy * s, w = 50 + rnd(i, 5) * 90, h = 30 + rnd(i, 6) * 60, r = th * -1 + (rnd(i, 7) - .5) * .5; c.save(); c.translate(bx, by + 6); c.rotate(r); c.fillStyle = rnd(i, 8) > .5 ? '#f4f9fd' : '#cfe0f2'; c.strokeStyle = '#6d84a2'; c.lineWidth = 3; c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w * .3, -h); c.lineTo(w * .35, -h * .8); c.lineTo(w / 2, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    // сани и верёвка по склону
    const sx = px - SL.ux * sim.d, sy = py - SL.uy * sim.d; P.sledge(t, sx, sy + 4, 120, { type: 'kit', f: D, tilt: -th * .0 + -(Math.atan2(SL.uy, SL.ux) + Math.PI) * -1 * 0 + (-th) * 1 + 0 });
    P.rope(px + 6, py - R * 3.1, sx - SL.ux * 59, sy - 14 + SL.uy * 59 * 0, sim.ten);
    const w = walkPose(p / (4.4 * R) * 1.0, .9); hero(px, py + 2, R, { view: 'side', facing: D, ...HERO, lean: .42, legL: w.legL, legR: w.legR, armL: [2.0, .3], armR: [.7, .6], vel: -60 });
    P.breath(t, px + D * R * .3, py - R * 4.4, R, D, 2, .55); P.snowfall(t, { n: 130, speed: 70 });
    return { px, py, sim };
  };
  const tCl = A('climb', 69) - .1;
  shot(tCl, (lt, d, t) => { const p0 = climb(t, 0, 0); flat(lt, [[0, 1500, 880, 1.5], [d, 1140, 700, 1.55]], { hand: 3 }, () => climb(t, lt, d)); }, { tr: 'whip', dir: -1 }, 'climb ridge');
  stepFx(tCl, 2.8, -12, .9); fx(tCl + .2, 'chain', -10); fx(tCl + 1.4, 'cloth', -12);
  const tFour = A('four', 69) - .1;
  shot(tFour, (lt, d, t) => {
    flat(lt, push(d, W / 2, H / 2, 1.0, 1.04), { hand: 1 }, () => { const c = S.c; P.vg('#05080f', '#0e1626'); stars(t, -100, 0, 2100, 600, { n: 200, a: .7, seed: 6 }); L.ridgeBand(t, 760, 330, 1.6, lt * 8, 11, { lit: '#26364e', shade: '#121c2c' }); L.ridgeBand(t, 880, 220, 2.2, lt * 14, 13, { lit: '#1a2638', shade: '#0b1220' });
      const k = clamp(lt / Math.max(1, d - .5)); UIX.odometer(700, 250, 230, Math.round(4 * eOut(k)), { digits: 1, align: 'center', fill: '#fff' }); outlined('KM', 960, 280, 80, { fill: UI.key, align: 'left' }); outlined('ALL DAY', 1360, 250, 100, { fill: '#cfe6ff', rot: -.03 });
      const cx = 1500, cy = 520, r = 120; c.fillStyle = '#10151c'; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); c.strokeStyle = '#7fd8ff'; c.lineWidth = 8; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P.lin(cx + Math.sin(a) * r * .8, cy - Math.cos(a) * r * .8, cx + Math.sin(a) * r * .94, cy - Math.cos(a) * r * .94, '#7fd8ff', 4); }
      P.lin(cx, cy, cx + Math.sin(k * TAU * 1) * r * .75, cy - Math.cos(k * TAU * 1) * r * .75, '#ffd23f', 8); P.lin(cx, cy, cx + Math.sin(k * TAU / 12) * r * .45, cy - Math.cos(k * TAU / 12) * r * .45, '#fff', 8);
      const bx0 = 260, bx1 = 1260, by = 420; P.lin(bx0, by, bx1, by, '#26364e', 14); P.lin(bx0, by, lerp(bx0, bx1, k), by, UI.key, 14); glow(lerp(bx0, bx1, k), by, 60, '#ffd23f', .5);
      for (let i = 0; i < 7; i++) { const x = lerp(bx0, bx1, k) + i * 26 - 80, yy = 596 - i * 0; } });
    for (let i = 0; i < 7; i++) { const c = S.c, x = 1040 - i * 70 + Math.sin(t * 1.3 + i) * 2, y = 758 + Math.abs(Math.sin(t * 2 + i)) * -3; c.fillStyle = '#05070c'; c.beginPath(); c.arc(x, y - 36, 7, 0, TAU); c.fill(); c.fillRect(x - 5, y - 30, 10, 28); }
  }, { tr: 'flash' }, 'four km all day');
  ticks(tFour + .2, 14, .24, 'tick', -12); fx(tFour + .1, 'riser', -12, 3);

  // -------- 70  обморожение
  resAt(P0(70), { ice: 14, km: 650 });
  const t70 = P0(70) - .05;
  shot(t70, (lt, d, t) => {
    flat(lt, [[0, 980, 660, 1.05], [d, 960, 680, 1.45]], { hand: 3 }, () => { iceCar(t, lt, { hole: HOLE, lt0: 8, tStop: 8.1, car: { brake: .5, extra: id => id === 'nurse' ? { mood: 'tired', lean: .12 } : id === 'hero' ? { mood: 'worried' } : null } }); });
    pill(t, t70 + .2, t70 + 3, 1500, 300, 'DAY 14', { bg: UI.key, fg: '#16181d', size: 76, rot: .03 });
  }, { tr: 'dip' }, 'day 14 nurse limps');
  stepFx(t70, 1.2, -14); fx(t70 + .2, 'amb:wind');
  const tToe = A('toes', 70) - .1;
  shot(tToe, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.04), { hand: 2 }, () => P.frostFoot(t, lt, d, { tWhite: A('white', 70) - tToe, tGrey: A('grey', 70) - tToe })); }, { tr: 'flash' }, 'toes white grey');
  fx(tToe, 'sparkle', -12); fx(A('grey', 70), 'heartbeat', -6); fx(A('frostbite', 70), 'hit', -6);
  const tCry = A('cries', 70) - .1;
  shot(tCry, (lt, d, t) => {
    flat(lt, push(d, W / 2, H / 2, 1.0, 1.08), { hand: 2 }, () => { P.vg('#0e131b', '#05070b'); glow(W / 2, 520, 900, '#9fc8ff', .12); const R = 215; P.person3(t, W / 2, 1534, R, C3.nurse, { facing: 1, mood: 'worried', look: [0, 8], lampOn: true, lampA: .5, breath: true, frost: .8, i: 7, armL: [-.2, 0], armR: [.2, 0] });
      const c = S.c; for (let i = 0; i < 3; i++) { const k = ((lt * .5 + i * .31) % 1), side = i % 2 ? 1 : -1; c.fillStyle = `rgba(200,230,255,${.85 * (1 - k * .3)})`; ell(W / 2 + side * R * .34, 1534 - R * 4.8 + k * R * .9, 7, 11); c.fill(); }
      P.snowfall(t, { n: 80, speed: 55 }); }); }, { tr: 'whip', dir: -1 }, 'nurse cries silent');
  fx(tCry, 'amb:none'); fx(tCry, 'wind', -26);
  const tHold = A('hold', 70) - .1;
  shot(tHold, (lt, d, t) => {
    flat(lt, [[0, 1000, 600, 1.0], [d, 880, 620, 1.18]], { hand: 3 }, () => { const c = S.c; L.tentInside(t, { warm: .6, dark: .15 }); glow(960, 160, 800, '#ffb868', .45);
      const R = 120, hx = 1130, hy = 1010; hero(hx, hy, R, { view: 'front', mood: 'worried', lamp: false, light: .8, tint: ['#ffb070', .12] });
      // спальник медсестры слева: голова на подушке, ступни под курткой героя
      L.sleepBag(520, 930, 840, 150, '#4a6a78'); P.headDraw(210, 850, 62, C3.nurse, { eyes: 'closed', sad: true, rot: -.1 }); P.breath(t, 250, 880, 50, 1, 5, .4);
      c.fillStyle = '#2f6468'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); c.moveTo(hx - 190, hy - R * 2.0); c.quadraticCurveTo(hx - 250, hy - R * 1.25, hx - 150, hy - R * .8); c.lineTo(hx - 60, hy - R * .7); c.lineTo(hx - 60, hy - R * 2.3); c.closePath(); c.fill(); c.stroke();   // полы куртки закрывают ступни
      c.fillStyle = '#e8c8b4'; c.strokeStyle = '#16181d'; c.lineWidth = 4; for (const dy of [-18, 14]) { c.beginPath(); c.ellipse(hx - 120, hy - R * 1.5 + dy, 28, 18, .1, 0, TAU); c.fill(); c.stroke(); }
      c.fillStyle = '#2f6468'; c.beginPath(); c.moveTo(hx - 75, hy - R * 2.3); c.quadraticCurveTo(hx - 150, hy - R * 1.75, hx - 70, hy - R * 1.0); c.lineTo(hx - 20, hy - R * 1.2); c.lineTo(hx - 20, hy - R * 2.3); c.closePath(); c.fill(); c.stroke();
      const k = .5 + .5 * Math.sin(t * 3); glow(hx - 110, hy - R * 1.5, 150, '#ffb070', .25 + .1 * k);
      P.breath(t, hx + 24, hy - R * 4.47, R, 1, 2, .5); });
    pill(t, tHold + 1.2, tHold + d, 1500, 250, 'BODY HEAT', { bg: UI.hot, size: 60, rot: .03 });
  }, { tr: 'dip' }, 'feet against stomach');
  fx(tHold, 'amb:calm'); fx(tHold + .3, 'cloth', -10); fx(tHold, 'mus', .3);

  // -------- 71  печка не зажигается, топливо как сироп, синее пламя
  resAt(P0(71), { ice: 22, km: 520 });
  const t71 = P0(71) - .05;
  shot(t71, (lt, d, t) => {
    const up = eIO(clamp((lt - .6) / .8));
    flat(lt, [[0, 880, 720, 1.1], [d, 700, 740, 1.55]], { hand: 3 }, () => { tentScene(t, lt, { warm: .35, cold: .22, lamp: .15, dark: .1, who: ['kidA', 'kidB', 'mother', 'nurse', 'stuA', 'stuB'], tomEmpty: false, stove: true, flame: 0, pot: true });
      const c = S.c; c.save(); const hx = 540, hy = 945 - up * 150; if (up < 1) { L.sleepBag(hx + 54 * 2.7, 945, 54 * 5.4, 54 * 1.5, '#2f6468'); } P.headDraw(hx, hy - 54 * 1.0, 54, hero_(), { eyes: lt < .5 ? 'closed' : 'open', look: [up * 10, 0] });
      c.restore(); });
    pill(t, t71 + .2, t71 + 2.5, 1480, 250, 'DAY 22', { bg: UI.key, fg: '#16181d', size: 76, rot: .03 });
  }, { tr: 'dip' }, 'tent morning wake');
  function hero_() { return { skin: '#f1f6f8', hair: '#6b4426', hat: '#9c9560', hatSh: '#7a7446' }; }
  fx(t71, 'amb:dark'); fx(t71 + .7, 'cloth', -10); fx(t71 + 1.2, 'cough', -14);
  const tStove = A('stove', 71) - .1;
  shot(tStove, (lt, d, t) => {
    const cl = (lt * 3.1) % 1 < .12 ? 1 : 0;
    flat(lt, [[0, 960, 700, 1.9], [d, 960, 720, 2.2]], { hand: 4 }, () => { P.vg('#14100c', '#07060a'); glow(960, 640, 700, '#ffd890', .12); P.stove(t, 960, 880, 1.7, { flame: cl ? 1 : 0 }); P.mitt(1330, 560, 1.05, Math.PI * .92, { sleeve: 900, col: '#2f6468' }); S.c.fillStyle = '#c63a2a'; S.c.strokeStyle = '#16181d'; S.c.lineWidth = 5; S.c.beginPath(); S.c.roundRect(1130, 480, 70, 150, 12); S.c.fill(); S.c.stroke();
      if (cl) { sparks(t, t - .02, 1140, 600, { n: 14, speed: 300, life: .3, seed: Math.floor(t * 3) + 2, floor: 1e9 }); } });
  }, { tr: 'whip', dir: 1 }, 'stove clicks no flame');
  ticks(tStove + .3, 6, .32, 'click', -4);
  const tSy = A('syrup', 71) - .1;
  shot(tSy, (lt, d, t) => {
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 560, 1.12]], { hand: 3 }, () => { const c = S.c; P.vg('#14100c', '#07060a'); glow(960, 500, 800, '#ffb868', .15);
      const tilt = eIO(clamp(lt / .8)) * 1.45; c.save(); c.translate(700, 330); c.rotate(tilt); c.fillStyle = '#c63a2a'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); c.roundRect(-70, -170, 140, 260, 22); c.fill(); c.stroke(); c.fillStyle = '#e8e2d0'; c.fillRect(-50, -120, 100, 90); c.fillStyle = '#c63a2a'; c.beginPath(); c.roundRect(-34, 86, 68, 40, 8); c.fill(); c.stroke(); c.restore();
      const mx = 700 + Math.sin(tilt) * 112 * 0 + 95, my = 330 + 112; const kk = clamp((lt - .7) / 2.4), L1 = 520 * kk, sw = Math.sin(t * 1.3) * 6;
      c.strokeStyle = '#16181d'; c.lineCap = 'round'; for (const [w, col] of [[26, '#16181d'], [20, '#c88a1a'], [8, '#f0c050']]) { c.lineWidth = w; c.beginPath(); c.moveTo(mx + 12, my + 8); c.bezierCurveTo(mx + 30, my + L1 * .3, mx + 20 + sw, my + L1 * .7, mx + 30 + sw * 1.5, my + L1); c.strokeStyle = col; c.stroke(); }
      const bx = mx + 30 + sw * 1.5, by = my + L1 + 20 + (lt > 2.2 ? 0 : 0), dr = ((lt - 2.0) * .6) % 1; c.fillStyle = '#d89a22'; ell(bx, by, 22 + 6 * Math.sin(t * 3), 28 + 8 * Math.sin(t * 3)); c.fill();
      c.fillStyle = '#6a7684'; c.beginPath(); c.roundRect(bx - 150, 900, 300, 80, 20); c.fill(); c.stroke(); c.fillStyle = '#c88a1a'; ell(bx, 905, 120, 14); c.fill(); });
    outlined('THICK AS SYRUP', 1360, 300, 96, { fill: '#f0c050', rot: .03, alpha: clamp((lt - .5) * 3), scale: .85 + .15 * spring(lt, .5, 3, .4) });
  }, { tr: 'flash' }, 'fuel syrup');
  fx(tSy, 'pour', -6); fx(tSy + 1.1, 'drip', -8); fx(tSy + 2.3, 'drip', -8);
  const tWm = A('warm', 71) - .1;
  shot(tWm, (lt, d, t) => {
    flat(lt, [[0, 900, 600, 1.0], [d, 860, 620, 1.2]], { hand: 3 }, () => { const c = S.c; L.tentInside(t, { warm: .5, dark: .1 }); glow(960, 160, 800, '#ffb868', .3);
      const rk = Math.sin(t * 1.6) * .05, hx = 900, hy = 960, R = 130; c.save(); c.translate(hx, hy); c.rotate(rk); c.translate(-hx, -hy);
      L.sleepBag(hx + 120, hy, 800, 190, '#2f6468'); P.headDraw(hx - 220, hy - 150, R, hero_(), { eyes: 'closed', smile: true, rot: -.1 });
      c.fillStyle = '#c63a2a'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.save(); c.translate(hx + 10, hy - 120); c.rotate(.5); c.beginPath(); c.roundRect(-34, -80, 68, 150, 16); c.fill(); c.stroke(); c.fillStyle = '#e8e2d0'; c.fillRect(-24, -40, 48, 40); c.restore();     // бутылка как ребёнок
      c.fillStyle = '#e0a020'; c.beginPath(); c.roundRect(hx - 60, hy - 150, 150, 60, 28); c.fill(); c.stroke();
      c.restore(); glow(hx - 150, hy - 100, 160, '#ffb070', .3 + .1 * Math.sin(t * 2)); P.breath(t, hx - 130, hy - 170, 90, 1, 2, .35); });
    const hr = A('hour', 71) - tWm, k = clamp((lt - hr) / 1.6); const cx = 1560, cy = 330, r = 110, c = S.c; if (lt > hr - .1) { c.save(); c.globalAlpha = clamp((lt - hr + .1) * 6); c.fillStyle = '#10151c'; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); c.strokeStyle = '#ffd23f'; c.lineWidth = 8; c.stroke(); P.lin(cx, cy, cx + Math.sin(k * TAU) * r * .78, cy - Math.cos(k * TAU) * r * .78, '#fff', 8); P.lin(cx, cy, cx, cy - r * .5, '#ffd23f', 8); c.restore(); outlined('1 HOUR', cx, cy + 190, 76, { fill: UI.key, alpha: clamp((lt - hr) * 4) }); }
  }, { tr: 'dip' }, 'warm bottle like baby');
  fx(tWm, 'amb:calm'); fx(tWm + .5, 'cloth', -12); ticks(A('hour', 71), 12, .14, 'tick', -10);
  const tBl = A('blue', 71) - .1;
  shot(tBl, (lt, d, t) => {
    const k = eOut(clamp((lt - .25) / .35)), fl = Math.max(0, 1 - (lt - .25) * 4);
    flat(lt, [[0, 960, 700, 1.7], [d, 960, 700, 1.4]], { hand: 3, hits: [.25] }, () => { const c = S.c; P.vg('#0e0c10', '#05050a'); glow(960, 640, 1100, '#5aa6ff', .35 * k); P.stove(t, 960, 880, 1.6, { flame: 2, k, pot: true });
      for (const [x, id, R] of [[520, 'kidA', 100], [1400, 'kidB', 90]]) { P.person3(t, x, 1180, R * 1.2, C3[id], { facing: x < 960 ? 1 : D, mood: 'happy', lampOn: false, breath: false, i: 4, armL: [2.7, .1], armR: [-2.7, -.1], tilt: 0 }); } });
    if (fl > 0) { S.c.fillStyle = `rgba(160,210,255,${.5 * fl})`; S.c.fillRect(0, 0, W, H); }
  }, { tr: 'flash' }, 'blue flame');
  fx(tBl + .25, 'ignite', -4); fx(tBl + .3, 'hit', -8); fx(tBl + .3, 'fire', -14);
  const tCh = A('everyone', 71) - .1;
  shot(tCh, (lt, d, t) => {
    const sit = id => ({ mood: 'happy', armL: [-2.7 + Math.sin(t * 9 + id.length) * .35, .1], armR: [2.7 - Math.sin(t * 9 + id.length * 2) * .35, -.1] });
    flat(lt, [[0, 960, 580, 1.0], [d, 960, 600, 1.1]], { hand: 3, hits: [.1, .9] }, () => tentScene(t, lt, { warm: .8, lamp: 1.1, who: ['hero', 'kidA', 'kidB', 'mother', 'nurse', 'stuA', 'stuB'], sit: { hero: sit('hero'), kidA: sit('kidA'), kidB: sit('kidB'), mother: sit('mother'), nurse: sit('nurse'), stuA: sit('stuA'), stuB: sit('stuB') }, stove: true, flame: 2, fk: 1, smile: true }));
    outlined('GOAL!', 1500, 260, 150, { fill: UI.key, rot: -.06, scale: .7 + .3 * spring(lt, .3, 3, .35), alpha: clamp((lt - .3) * 5) });
  }, { tr: 'whip', dir: -1 }, 'everyone cheers');
  fx(tCh, 'crowd', -6); fx(tCh + .1, 'sparkle', -8); fx(tCh + .9, 'crowd', -10);

  // -------- 72  выстрел, «вниз!», Том возвращается за санями
  resAt(P0(72), { ice: 29, km: 470 });
  const t72 = P0(72) - .05, tCr72 = A('crack', 72) - .12, tTm = A('tom', 72) - .12, tDn = A('down', 72) - .1, tEx = A('except', 72) - .1, tGo = A('goes', 72) - .1;
  shot(t72, (lt, d, t) => { flat(lt, [[0, 1000, 650, 1.0], [d, 1000, 650, 1.04]], { hand: 3 }, () => iceCar(t, lt, { hole: HOLE, lt0: 8 })); pill(t, t72 + .2, t72 + 2, 1500, 300, 'DAY 29', { bg: UI.key, fg: '#16181d', size: 76, rot: .03 }); }, { tr: 'dip' }, 'day 29 walking');
  stepFx(t72, tCr72 - t72, -14); fx(t72, 'amb:wind');
  shot(tCr72, (lt, d, t) => {
    const fl = Math.max(0, 1 - lt * 5);
    flat(lt, [[0, 1000, 650, 1.0], [d, 1000, 650, 1.12]], { hand: 3, hits: [0], shakes: [0], shake: 16 }, () => iceCar(t, lt, { hole: HOLE, lt0: 8 + (tCr72 - t72), tStop: 8 + (tCr72 - t72) + .05, snowN: 160, crack: { y: 860, x0: 1900, x1: -200, k: eOut(clamp(lt / .6)) }, car: { brake: .2, extra: id => ({ look: [0, -8], mood: 'scared' }) } }));
    if (fl > 0) { S.c.fillStyle = `rgba(255,255,255,${.6 * fl})`; S.c.fillRect(0, 0, W, H); }
  }, { tr: 'flash' }, 'gunshot');
  fx(tCr72, 'crack', 0); fx(tCr72 + .02, 'hit', -6); fx(tCr72 + .3, 'rumble', -6);
  shot(tTm, (lt, d, t) => {
    flat(lt, [[0, 1900, 700, 2.1], [d, 1850, 700, 2.4]], { hand: 3, hits: [.1] }, () => { iceCar(t, lt, { hole: HOLE, still: true, snowN: 100, car: { only: ['tom', 'nurse'], extra: id => id === 'tom' ? { mood: 'scared', armL: [2.6, .1], armR: [-2.6, -.1] } : { mood: 'scared' } } }); });
    outlined('DOWN!', 1100, 340, 150, { fill: UI.hot, rot: -.05, scale: .7 + .3 * spring(lt, .15, 3, .35), alpha: clamp(lt * 8) });
  }, { tr: 'whip', dir: 1 }, 'tom shouts down');
  fx(tTm + .1, 'groan', -6); fx(tTm + .3, 'hit', -10);
  const lieMap = { hero: tDn + .02, mother: tDn + .06, kidA: tDn + .08, kidB: tDn + .1, stuA: tDn + .12, stuB: tDn + .14, nurse: tDn + .18, tom: tDn + .22 };
  const stopL = 8 + (tDn - t72) + .05;
  shot(tDn, (lt, d, t) => { flat(lt, [[0, 1000, 650, 1.0], [d, 1000, 640, 1.05]], { hand: 3, hits: [.1], shakes: [.05], shake: 10 }, () => iceCar(t, lt, { hole: HOLE, lt0: stopL - .05 + 0, tStop: stopL, car: { brake: .25, lie: lieMap, frost: .6 } })); }, { tr: 'flash' }, 'all drop flat');
  fx(tDn, 'whoosh', -6); [.02, .06, .1, .12, .18, .22].forEach(a => fx(tDn + a + .15, 'thud', -8)); fx(tDn + .3, 'chain', -8); fx(tDn + .5, 'cloth', -8);
  shot(tEx, (lt, d, t) => { flat(lt, [[0, 1500, 740, 1.7], [d, 1560, 750, 1.9]], { hand: 3 }, () => iceCar(t, lt, { hole: HOLE, lt0: stopL + (tEx - tDn), tStop: stopL, snowN: 100, crack: [{ y: 835, x0: 2300, x1: 1500, k: 1 }, { y: 800, x0: 2100, x1: 1700, k: eOut(clamp(lt / 2)) }], car: { brake: .25, lie: lieMap, only: ['nurse', 'tom'], frost: .6 } })); outlined('ONE SLEDGE LEFT BEHIND', 1100, 320, 70, { fill: '#ffd23f', alpha: clamp((lt - .3) * 4) * clamp((d - lt) * 4) }); }, { tr: 'whip', dir: -1 }, 'one sledge behind');
  fx(tEx, 'creak', -8); fx(tEx + .8, 'rumble', -10);
  shot(tGo, (lt, d, t) => {
    const mv = clamp(lt - .7) * 62, upm = { tom: tGo + .5 };
    flat(lt, [[0, 1560, 740, 1.8], [d, 1700, 730, 1.9]], { hand: 3 }, () => iceCar(t, lt, { hole: HOLE, lt0: stopL + (tGo - tDn), tStop: stopL, snowN: 120, crack: [{ y: 835, x0: 2300, x1: 1500, k: 1 }, { y: 800, x0: 2100, x1: 1700, k: 1 }, { y: 820, x0: 2000, x1: 1650, k: eOut(clamp(lt / 3)) }],
      car: { brake: .25, lie: lieMap, up: upm, dx: id => id === 'tom' ? mv : 0, only: ['hero', 'nurse', 'tom'], extra: id => id === 'tom' && lt > 1.1 ? { walk: (mv / (4.4 * 33)) + .1, facing: 1, mood: 'determined', armL: [.3, .3], armR: [-.3, .3] } : null } }));
  }, { tr: 'whip', dir: 1 }, 'tom goes back');
  fx(tGo + .8, 'crunch', -10); fx(tGo + 1.5, 'crunch', -10); fx(tGo + 2.2, 'crunch', -10); fx(tGo + .3, 'creak', -10);

  // -------- 73  майна: лёд раскрывается как дверь
  resAt(P0(73), { ice: 29, km: 470 });
  const t73 = P0(73) - .05, tS = A('next', 73) - .1;
  const Ldl = L.LEAD, lenD = Ldl.xf - Ldl.ph;
  const doorAng = t => t < tS - 1.9 ? .012 * Math.sin(t * 40) * clamp((t - (t73 + .3)) / 1) : t < tS ? .012 + .35 * eIn((t - (tS - 1.9)) / 1.9) : .36 + .86 * eOut((t - tS) / 1.5);
  const leadScene = (t, o = {}) => {
    const c = S.c, ang = doorAng(t), lenU = lenD, aS = doorAng(tS);
    L.leadBack(t, {}); const wa = clamp((ang - .02) * 10) * .93;
    const p = L.leadDoor(t, ang);
    // Том и сани: до tS стоят на плите; потом падают по баллистике / тонут
    const uT0 = .6, uS0 = .76, slide = clamp((t - (tS - 1.2)) / 1.2), uT = uT0 + .22 * eIn(slide);
    const tomP = t < tS ? p(uT, 0) : (() => { const pp = (L.leadDoor.cache = null, null); const q0 = [Ldl.ph + (uT0 + .22) * lenD * Math.cos(aS) - (Ldl.top - (Ldl.top + Ldl.th * .5)) * Math.sin(aS) * 0, 0]; return null; })();
    const qs = (u, a) => { const hy = Ldl.top + Ldl.th * .5, dx = u * lenD, dy = Ldl.top - hy; return [Ldl.ph + dx * Math.cos(a) - dy * Math.sin(a), hy + dx * Math.sin(a) + dy * Math.cos(a)]; };
    const xyS = qs(uT0 + .22, aS), tau = Math.max(0, t - tS), sinkT = [xyS[0] + 36 * tau, xyS[1] + 260 * tau * tau * .5 + 40 * tau];
    const pos = t < tS ? p(uT, 0) : sinkT; const rotT = t < tS ? ang : aS + (t - tS) * 1.2; const R = 36;
    // сани сползают по плите (с нагрузкой, раньше Тома)
    const sl = t < tS - .4 ? p(uS0 + .1 * eIn(clamp((t - (tS - 1.6)) / 1.2)), 0) : (() => { const q = qs(uS0 + .1, doorAng(tS - .4)), tt = t - (tS - .4); return [q[0] + 30 * tt, q[1] + 380 * tt * tt]; })();
    const slRot = t < tS - .4 ? ang : doorAng(tS - .4) + (t - (tS - .4)) * .6;
    if (!o.noTom) {
      c.save(); P.sledge(t, sl[0], sl[1], 120, { type: 'tom', f: D, tilt: -slRot }); c.restore();
      const arms = t < tS ? { armL: [.4, .7], armR: [.1, .7], lean: -.12 } : { armL: [-2.7 + Math.sin(t * 14) * .3, 0], armR: [2.7 - Math.sin(t * 13) * .3, 0], lean: 0 };
      c.save(); c.translate(pos[0], pos[1]); c.rotate(t < tS ? rotT * .0 : (t - tS) * .5); c.translate(-pos[0], -pos[1]);
      P.person3(t, pos[0], pos[1] + 2, R * 1.08, C3.tom, { facing: t < tS ? 1 : D, i: 2, mood: t < tS ? 'worried' : 'scared', breath: t < tS, frost: .5, lampA: .5, ...arms }); c.restore();
      // ремень: верёвка саней к Тому
      if (t < tS - .4) P.rope(pos[0], pos[1] - 100, sl[0] + 60, sl[1] - 14, .7);
    }
    return { ang, wa, pos, sl, p, tomX: sinkT[0] };
  };
  const hatState = (t, ts) => { const x0 = L.LEAD.ph + (.82) * lenD * .96 + 36 * (ts - tS) , tt = t - (tS + .55); return tt < 0 ? null : { x: x0 + tt * 4 - Math.sin(tt * .7) * 6, y: 797 - 28 * Math.exp(-tt * 3) * Math.abs(Math.cos(tt * 7)) + Math.sin(tt * 2.3) * 3.2, rot: Math.sin(tt * 1.9) * .18 + Math.sin(tt * 4) * .06 }; };
  const leadFull = (t, o = {}) => {
    const c = S.c; const sc = leadScene(t, o), ang = sc.ang;
    // осколки: падают с кромок при открытии, уходят в воду
    if (t > tS - 1.9) P.chunks(t, tS - 1.5, 880, 700, { n: 8, seed: 3, spread: 200, up: 260, waterY: 800, size: 22, floor: 1e9 }); if (t > tS) P.chunks(t, tS + .2, sc.tomX, 820, { n: 6, seed: 9, spread: 260, up: 380, waterY: 800, size: 14 });
    // потолок: стена льда слева-справа; передний слой + вода + пар
    L.leadFront(t, { waterA: sc.wa, steam: true, gapL: 0, gapR: 0, ripple: 2 + (t > tS ? 8 * Math.exp(-(t - tS) * 1.2) : 0) });
    // брызги на входе в воду
    if (t > tS) { puff(t, tS + .15, sc.tomX, 800, { n: 16, spread: 360, size: 22, a: .6, life: 1.4, color: '230,240,250', seed: 5, up: .9 }); for (let i = 0; i < 12; i++) { const b = ballistic(t, tS + .15, [sc.tomX, 800], [(rnd(i, 2) - .5) * 380, -300 - rnd(i, 3) * 420], { g: 2400, groundY: 805, bounce: 0 }); if (b.y < 804) { c.fillStyle = 'rgba(210,230,250,.85)'; ell(b.x, b.y, 3.5, 5); c.fill(); } }
      for (let i = 0; i < 3; i++) { const k = clamp(((t - tS - .15) - i * .35) / 2.4); if (k > 0 && k < 1) { c.strokeStyle = `rgba(160,200,240,${.5 * (1 - k)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(sc.tomX, 802, 30 + k * 260, 6 + k * 24, 0, 0, TAU); c.stroke(); } } }
    const h = hatState(t, tS); if (h && !o.noHat) { c.save(); contactShadow(h.x, h.y + 6, 80, 0, .0); c.restore(); P.hat(h.x, h.y, 1.0, h.rot); c.save(); c.globalAlpha = .55; c.strokeStyle = 'rgba(180,210,240,.6)'; c.lineWidth = 3; c.beginPath(); c.ellipse(h.x, 803, 56 + Math.sin(t * 2) * 4, 7, 0, 0, TAU); c.stroke(); c.restore(); }
    // группа лежит на левой плите (головой вправо)
    const lp = [[690, 'hero'], [470, 'stuB'], [240, 'stuA'], [10, 'mother']];
    for (const [fx0, id] of lp.slice(1)) { P.person3(t, fx0, L.LEAD.top, 34 * hOf(id), C3[id], { facing: 1, lie: 1, dir: 1, spread: false, i: 3, frost: .6, breath: true, lampA: .5, beamOn: false }); }
    P.sledge(t, 120, 690, 112, { type: 'kit', f: D }); P.sledge(t, -80, 690, 112, { type: 'food', f: D });
    // герой лежит на животе и тянется рукой над водой
    const reach = eIO(clamp((t - (tS + 1.8)) / 1.0)), hx0 = 690, hy0 = L.LEAD.top - 34 * .85; c.save(); c.translate(hx0, hy0); c.rotate(Math.PI / 2); hero(0, 0, 34, { view: 'side', facing: 1, lamp: true, mood: t < tS + 2 ? 'worried' : 'scared', armL: [Math.PI - .12, .1], armR: [Math.PI - .05 - reach * .12, .02], tint: ['#9fb8e0', .06] }); c.restore();
    P.snowfall(t, { n: 90, speed: 60 });
    return sc;
  };
  shot(t73, (lt, d, t) => { flat(lt, [[0, 960, 640, 1.0], [d, 1040, 700, 1.25]], { hand: 3, shakes: [tS - t73 - 1.2, tS - t73 - .4], shake: 7, hits: [tS - t73] }, () => leadFull(t, {})); }, { tr: 'dip' }, 'ice opens like a door');
  fx(t73, 'amb:dark'); fx(tS - 1.9, 'creak', -6); fx(tS - 1.2, 'rumble', -4); fx(tS - .5, 'crack', -4); fx(tS, 'thud', -2); fx(tS + .05, 'pour', -4); fx(tS + .15, 'hit', -3); fx(tS + .4, 'rumble', -6);
  const tBk = A('black', 73) - .1;
  shot(tBk, (lt, d, t) => { flat(lt, [[0, 1150, 800, 2.3], [d, 1130, 780, 2.5]], { hand: 4 }, () => leadFull(t, {})); }, { tr: 'whip', dir: -1 }, 'black water steam');
  fx(tBk, 'wind', -20); fx(tBk + .5, 'drip', -10);
  const tHat = A('hat', 73) - .1;
  shot(tHat, (lt, d, t) => { const h = hatState(t, tS) || { x: 1130, y: 797 }; flat(lt, [[0, h.x + 40, 770, 3.2], [d, h.x + 20, 770, 3.5]], { hand: 3 }, () => leadFull(t, {})); }, { tr: 'flash' }, 'hat floating');
  fx(tHat, 'ping', -10); fx(tHat + .6, 'drip', -8);
  const tYou73 = A('you', 73) - .1;
  shot(tYou73, (lt, d, t) => { flat(lt, [[0, 920, 700, 2.0], [d, 980, 710, 2.3]], { hand: 4 }, () => leadFull(t, {})); }, { tr: 'whip', dir: 1 }, 'reaching flat');
  fx(tYou73, 'cloth', -8); fx(tYou73 + 1.2, 'heartbeat', -6); fx(tYou73 + 2.2, 'heartbeat', -4);
  const tNev = A('never', 73) - .1;
  shot(tNev, (lt, d, t) => { flat(lt, [[0, 960, 640, 1.2], [d, 980, 660, 1.05]], { hand: 3 }, () => leadFull(t, {})); }, { tr: 'dip' }, 'never comes up');
  fx(tNev, 'amb:none'); fx(tNev + .3, 'wind', -26); fx(tNev + 1.5, 'drip', -14);

  // -------- 74  ночь без слов в палатке
  resAt(P0(74), { ice: 29, km: 470 });
  const t74 = P0(74) - .05;
  const crew7 = ['hero', 'kidA', 'kidB', 'mother', 'nurse', 'stuA', 'stuB'];
  shot(t74, (lt, d, t) => { flat(lt, [[0, 960, 700, 1.3], [d, 940, 710, 1.4]], { hand: 3 }, () => tentScene(t, lt, { warm: .45, lamp: .35, dark: .3, who: crew7, tomEmpty: true, eyes: { hero: 'open', mother: 'open', nurse: 'open', stuA: 'open', stuB: 'open' }, sad: true, cold: .1 })); }, { tr: 'dip' }, 'silent tent');
  fx(t74, 'amb:none'); fx(t74 + .2, 'wind', -28); fx(t74, 'mus', .22);
  const tCh74 = A('children', 74) - .1;
  shot(tCh74, (lt, d, t) => { flat(lt, [[0, 800, 900, 2.0], [d, 840, 900, 2.25]], { hand: 3 }, () => tentScene(t, lt, { warm: .5, lamp: .4, dark: .25, who: ['hero', 'kidA', 'kidB', 'mother'], eyes: { hero: 'open', mother: 'open' }, smile: false })); }, { tr: 'whip', dir: 1 }, 'children between');
  fx(tCh74, 'heartbeat', -14);
  const tHnd = A('woman', 74) - .1;
  shot(tHnd, (lt, d, t) => {
    flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => { const c = S.c; P.vg('#1a1410', '#0a0806'); glow(960, 500, 900, '#ffb868', .22);
      c.fillStyle = '#2f6468'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); c.ellipse(960, 820, 1100, 260, 0, Math.PI, TAU); c.fill(); c.stroke();      // складка спальника
      const sq = .5 + .5 * Math.sin(t * 1.1); P.mitt(940 - sq * 6, 640, 1.2, 0, { sleeve: 1500, col: '#2f6468' }); P.mitt(1010 + sq * 6, 655, 1.2, Math.PI, { sleeve: 1500, col: '#7b2f86', glove: '#e6e0d6' });
      for (const [x, y] of [[640, 840], [1300, 820]]) { P.headDraw(x, y + 160, 80, x < 960 ? C3.kidA : C3.kidB, { eyes: 'closed' }); }
      glow(980, 650, 200, '#ffd890', .2); });
  }, { tr: 'flash' }, 'hands held');
  fx(tHnd, 'cloth', -12); fx(tHnd + 1.2, 'amb:none');
  const tNei = A('neither', 74) - .1;
  shot(tNei, (lt, d, t) => {
    flat(lt, [[0, 960, 640, 1.9], [d, 940, 610, 1.6]], { hand: 3 }, () => { const c = S.c; tentScene(t, lt, { warm: .35, lamp: .25, dark: .35, who: ['hero', 'kidA', 'kidB', 'mother'], eyes: { hero: 'open', mother: 'open' }, sad: true, look: [0, -8] });
      for (const [x, y] of [[545, 880], [1050, 880]]) { const k = ((lt * .4 + x * .001) % 1); c.fillStyle = 'rgba(200,225,250,.9)'; ell(x + 14, y + 20 + k * 20, 5, 8); c.fill(); } });
  }, { tr: 'dip' }, 'neither says a word');
  fx(tNei, 'amb:none');

  // ================================================================ 75–79  ФАРЕРЫ
  const cliffs = (t, o = {}) => {   // чёрные базальтовые скалы над горизонтом; k — высота
    const c = S.c, k = o.k ?? 1, hz = 520; c.save(); c.fillStyle = '#0c1320'; c.beginPath(); c.moveTo(-500, hz + 4);
    for (let x = -500; x <= (o.x1 ?? 1000); x += 20) { const u = (x + 500) / ((o.x1 ?? 1000) + 500); c.lineTo(x, hz - k * (60 + 560 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.0)), .7)) * (.7 + .3 * fbm1(x * .01, 3)) + noise1(x * .05, 2) * 14); }
    c.lineTo((o.x1 ?? 1000), hz + 4); c.closePath(); c.fill(); c.strokeStyle = 'rgba(200,220,245,.45)'; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(190,210,235,.09)'; c.lineWidth = 3; for (let x = -480; x < (o.x1 ?? 1000); x += 17) { c.beginPath(); c.moveTo(x, hz - 40 * k); c.lineTo(x + 2, hz); c.stroke(); }
    c.strokeStyle = 'rgba(235,245,255,.55)'; c.lineWidth = 5; for (let i = 0; i < 12; i++) { const x = -400 + rnd(i, 2) * 1300, y = hz - (80 + rnd(i, 3) * 320) * k; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70 + rnd(i, 4) * 120, y + 3); c.stroke(); } c.restore(); };
  resAt(P0(75), { ice: 34, km: 450 });
  const t75 = P0(75) - .05, tBl75 = A('black', 75) - .1, tFa = A('faroe', 75) - .1, tVi = A('village', 75) - .1, tBu = A('buried', 75) - .1, tLi = A('light', 75) - .1, tFp = A('footprint', 75) - .1;
  shot(t75, (lt, d, t) => { flat(lt, [[0, 1000, 650, 1.0], [d, 900, 640, 1.06]], { hand: 3 }, () => iceCar(t, lt, { hole: HOLE, lt0: 8, car: { noTom: true }, far: () => {} })); pill(t, t75 + .2, t75 + 2.6, 1500, 300, 'DAY 34', { bg: UI.key, fg: '#16181d', size: 76, rot: .03 }); }, { tr: 'dip' }, 'day 34 walking');
  stepFx(t75, tBl75 - t75, -14); fx(t75, 'amb:wind');
  shot(tBl75, (lt, d, t) => { flat(lt, [[0, 600, 650, 1.0], [d, 520, 520, 1.15]], { hand: 3 }, () => { L.iceSea(t, { scroll: XP(lt + 8), hole: HOLE }); cliffs(t, { k: 1 }); P.caravan(t, L.gI, { hx: 900, lt: lt + 8, noTom: true }); P.snowfall(t, { n: 110, speed: 60 }); }); }, { tr: 'whip', dir: -1 }, 'black cliffs');
  fx(tBl75, 'riser', -12, 2); fx(tBl75 + .6, 'hit', -6);
  shot(tFa, (lt, d, t) => { flat(lt, [[0, 500, 380, 1.0], [d, 480, 330, 1.2]], { hand: 3 }, () => { L.iceSea(t, { hole: null, scroll: XP(lt + 12) }); cliffs(t, { k: 1.4, x1: 1300 }); hero(1450, 860, 44, { view: 'side', facing: D, ...HERO, beam: Math.PI + .5, beamLen: 500, vel: -90 }); P.snowfall(t, { n: 100, speed: 60 }); }); outlined('FAROE ISLANDS', 1400, 220, 100, { fill: '#fff', rot: -.03, alpha: clamp((lt - .3) * 4) }); }, { tr: 'flash' }, 'faroe islands');
  fx(tFa, 'wind', -12);
  shot(tVi, (lt, d, t) => { flat(lt, [[0, 700, 600, 1.0], [d, 1200, 600, 1.0]], { hand: 3 }, () => L.faroe(t, { scroll: lt * 40, hole: HOLE, station: true })); }, { tr: 'dip' }, 'village revealed');
  fx(tVi, 'amb:calm'); fx(tVi, 'mus', .3);
  shot(tBu, (lt, d, t) => { flat(lt, [[0, 900, 700, 1.7], [d, 860, 720, 2.1]], { hand: 3 }, () => { L.faroe(t, { scroll: 0, hole: null, station: false }); P.snowfall(t, { n: 100, speed: 50 }); }); outlined('BURIED TO THE WINDOWS', 960, 300, 80, { fill: '#fff', alpha: clamp((lt - .3) * 4) }); }, { tr: 'whip', dir: 1 }, 'buried windows');
  shot(tLi, (lt, d, t) => { flat(lt, [[0, 1300, 700, 1.4], [d, 700, 700, 1.4]], { hand: 3 }, () => { L.faroe(t, { scroll: 0, hole: null, station: false }); const x = lerp(1450, 650, eIO(lt / d)); beam(t, x, 640, Math.PI + .1, 700, .22, { a: .35, motesN: 10 }); hero(x, 860, 40, { view: 'side', facing: D, ...HERO, beam: null }); P.snowfall(t, { n: 100, speed: 50 }); }); outlined('NOT A SINGLE LIGHT', 960, 250, 90, { fill: '#fff', alpha: clamp((lt - .3) * 4) }); }, { tr: 'flash' }, 'no lights');
  fx(tLi, 'amb:none'); fx(tLi + .5, 'wind', -24);
  shot(tFp, (lt, d, t) => { flat(lt, [[0, 1000, 900, 1.5], [d, 900, 900, 1.6]], { hand: 3 }, () => { L.faroe(t, { scroll: 0, hole: null, station: false }); const c = S.c, n = Math.floor(lt * 3); for (let i = 0; i < n && i < 12; i++) { c.fillStyle = 'rgba(40,60,90,.5)'; ell(1500 - i * 62, 940 + (i % 2) * 22, 22, 9); c.fill(); } hero(1500 - n * 62 - 40, 960, 46, { view: 'side', facing: D, ...HERO, beam: null }); P.snowfall(t, { n: 100, speed: 50 }); }); outlined('NOT A SINGLE FOOTPRINT', 960, 280, 84, { fill: '#fff', alpha: clamp((lt - .3) * 4) }); }, { tr: 'whip', dir: -1 }, 'no footprints');
  ticks(tFp, 8, .33, 'crunch', -10);

  // -------- 76
  const t76 = P0(76) - .05, tIn = A('inside', 76) - .1, tEl = A('electrician', 76) - .1;
  shot(t76, (lt, d, t) => { flat(lt, [[0, 800, 600, 1.4], [d, 640, 560, 1.7]], { hand: 3 }, () => { L.faroe(t, { scroll: 0, hole: null, sx: 560, beacon: 0 }); const x = lerp(1500, 900, eIO(lt / d)), w = walkPose(lt * 1.2, .9); hero(x, 900, 40, { view: 'side', facing: D, ...HERO, legL: w.legL, legR: w.legR, armL: w.armL, armR: w.armR, beam: Math.PI + .2, beamLen: 400 }); P.snowfall(t, { n: 100, speed: 50 }); }); }, { tr: 'dip' }, 'weather station on hill');
  stepFx(t76, tIn - t76, -14, .6);
  shot(tIn, (lt, d, t) => { flat(lt, [[0, 1100, 560, 1.0], [d, 960, 560, 1.08]], { hand: 3 }, () => { L.genRoom(t, { frost: 1, lights: 0 }); const x = lerp(1760, 1500, eOut(clamp(lt / 1.2))); beam(t, x - 10, 640, Math.PI + .05 + Math.sin(lt * 1.2) * .12, 1100, .24, { a: .4, motesN: 12 }); hero(x, 900, 80, { view: 'side', facing: D, ...HERO, beam: null }); P.breath(t, x - 30, 900 - 80 * 4.5, 80, -1, 3, .5); }); outlined('DIESEL GENERATOR: FROZEN SOLID', 960, 150, 70, { fill: '#cfe6ff', alpha: clamp((lt - .3) * 3) }); }, { tr: 'whip', dir: 1 }, 'inside frozen generator');
  fx(tIn, 'amb:dark'); fx(tIn, 'door', -8); fx(tIn + 1.1, 'creak', -10);
  shot(tEl, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => { L.genRoom(t, { frost: 1, lights: 0, noOver: true }); S.c.fillStyle = 'rgba(0,0,8,.6)'; S.c.fillRect(-300, -300, 2600, 1700); hero(W / 2, 1534, 215, { view: 'front', mood: 'happy', lamp: true, tint: ['#9fb8e0', .06] }); P.breath(t, W / 2, 1534 - 215 * 4.47, 215, 1, 3, .5); }); pill(t, tEl + .2, tEl + d, 1450, 260, 'ELECTRICIAN', { bg: UI.key, fg: '#16181d', size: 76, rot: -.03 }); }, { tr: 'flash' }, 'electrician pays off');
  fx(tEl, 'hit', -6); fx(tEl + .2, 'ping', -8);

  // -------- 77
  const t77 = P0(77) - .05, tWm77 = A('warm', 77) - .1, tFo = A('fourth', 77) - .1, tCa = A('catches', 77) - .05, tLg = A('lights', 77) - .1, tRd = A('radio', 77) - .1;
  shot(t77, (lt, d, t) => { flat(lt, [[0, 1000, 540, 1.5], [d, 1000, 560, 1.75]], { hand: 5 }, () => { const c = S.c; P.vg('#10161c', '#06080b'); glow(960, 520, 800, '#bcd8ff', .12);
    c.save(); c.translate(960, 560); c.lineJoin = 'round'; c.strokeStyle = '#16181d'; c.lineWidth = 7; c.fillStyle = '#7a8692'; c.beginPath(); c.roundRect(-300, -120, 520, 240, 70); c.fill(); c.stroke(); c.fillStyle = '#566270'; c.beginPath(); c.roundRect(-380, -80, 120, 160, 20); c.fill(); c.stroke(); c.fillStyle = '#c63a2a'; c.beginPath(); c.roundRect(60, -190, 180, 90, 12); c.fill(); c.stroke(); c.fillStyle = '#cfd6dc'; for (const bx of [-250, 150]) { const k = clamp((lt - .6 - (bx > 0 ? 1.2 : 0)) / 1.0); c.beginPath(); c.arc(bx, -150 - k * 40, 22, 0, TAU); c.fill(); c.stroke(); }
    for (let i = 0; i < 18; i++) glow(-300 + rnd(i, 2) * 560, -100 + rnd(i, 3) * 200, 14, '#e8f6ff', .3 * (.5 + .5 * Math.sin(t * 3 + i))); c.restore();
    c.fillStyle = '#d8d2c0'; c.fillRect(380, 760, 780, 60); for (let i = 0; i < 4; i++) { c.fillStyle = ['#9a9a9a', '#b0845a', '#555', '#c8302a'][i]; c.beginPath(); c.arc(500 + i * 150, 760, 26, Math.PI, 0); c.fill(); }
    const a = Math.sin(lt * 9) * .12; P.bareHand(1220, 400, 1.2, Math.PI * .95 + a, { sleeve: 900, curl: .5 }); c.strokeStyle = '#d8a030'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(1130, 400); c.lineTo(1000, 405); c.stroke(); breathHand(t, 1100, 330); }); }, { tr: 'dip' }, 'strip starter numb fingers');
  function breathHand(t, x, y) { P.breath(t, x, y, 70, -1, 8, .5); }
  fx(t77, 'amb:dark'); [.5, 1.2, 1.9, 2.6].forEach(a => fx(t77 + a, 'click', -6)); fx(t77 + 1.5, 'clank', -12);
  shot(tWm77, (lt, d, t) => { flat(lt, [[0, 960, 640, 1.2], [d, 960, 640, 1.4]], { hand: 3 }, () => { const c = S.c; P.vg('#10161c', '#06080b'); P.stove(t, 960, 900, 1.5, { flame: 2, k: eOut(clamp(lt / .6)), pot: true }); const k = clamp(lt / Math.max(1.5, d - .5)); c.fillStyle = mixC('#6a5a2a', '#d89a22', k); c.beginPath(); c.ellipse(960, 590, 96, 14, 0, 0, TAU); c.fill(); P.steam(t, 880, 1040, 580, 300, { n: 12, a: .3, seed: 3, size: 40 * (.5 + k), col: '235,240,248', drift: 8 });
    outlined(Math.round(lerp(-30, 25, k)) + '°C', 1420, 560, 120, { fill: k < .5 ? '#8fd0ff' : '#ffb070' }); outlined('OIL', 1420, 460, 60, { fill: '#fff' }); }); }, { tr: 'whip', dir: -1 }, 'warm oil on stove');
  fx(tWm77, 'ignite', -8); fx(tWm77 + .3, 'fire', -12); fx(tWm77 + 1.5, 'pour', -10);
  const gen = (t, lt, tries, run, lights) => { L.genRoom(t, { frost: clamp(1 - run * 2), lights, run }); const c = S.c; hero(1560, 930, 70, { view: 'side', facing: D, ...HERO, beam: null, lamp: lights < .5 }); P.mitt(1420, 700, .5, Math.PI * .9, { sleeve: 300 }); if (run) { P.steam(t, 1540, 1590, 160, 500, { n: 14, a: .35 * run, seed: 3, size: 70, col: '60,60,66', drift: 30 }); puff(t, tCa, 1720, 160, { n: 20, spread: 400, size: 50, a: .6, life: 2, color: '40,40,44', seed: 2 }); } };
  const tryT = [0, 1.1, 2.1, 3.0].map((a, i) => i);
  shot(tFo, (lt, d, t) => {
    const cl = Math.max(0, Math.min(3, Math.floor(lt / .9))) , run = t >= tCa ? 1 : 0, runK = run ? clamp((t - tCa) / .8) : 0, flick = run ? (Math.sin(t * 30) > 0 ? .9 : .5) : 0;
    flat(lt, [[0, 1000, 600, 1.0], [d, 1000, 600, 1.12]], { hand: 3 + 10 * runK, hits: [tCa - tFo] }, () => gen(t, lt, cl, runK, 0));
    pill(t, tFo + .1, tFo + d, 1520, 220, 'TRY ' + (run ? 4 : Math.min(3, cl + 1)), { bg: run ? UI.good : UI.hot, size: 76, rot: -.03 });
  }, { tr: 'flash' }, 'four tries engine roars');
  [0, .8, 1.6].forEach((a, i) => { fx(tFo + a, 'engine_start', -10 + i); fx(tFo + a + .2, 'cough', -14); }); fx(tCa, 'engine_start', -2); fx(tCa, 'hit', -6); fx(tCa + .3, 'amb:gen');
  shot(tLg, (lt, d, t) => { const li = clamp((lt - .1) / .5) * (Math.sin(lt * 40) > -.3 || lt > .9 ? 1 : .3); flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.06]], { hand: 6 }, () => gen(t, lt, 3, 1, li)); }, { tr: 'flash' }, 'lights come on');
  fx(tLg, 'zap', -8); fx(tLg + .1, 'click', -6); fx(tLg + .3, 'buzz', -12, 1.5);
  shot(tRd, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => { P.vg('#2a3038', '#10141a'); glow(960, 520, 900, '#fff6d8', .2); P.radio(t, 960, 820, 2.0, { on: lt > .5, freq: '--.---', sig: .5 }); if (lt > .5) glow(960, 700, 400, '#7bffb0', .25); }); }, { tr: 'whip', dir: 1 }, 'radio comes on');
  fx(tRd + .5, 'beep', -8); fx(tRd + .55, 'static', -12);

  // -------- 78
  const t78 = P0(78) - .05, tY = A("you're", 78) - .1, tBd = A("it's", 78) - .1, tHolt78 = A("holt's", 78) - .1, tThr = A('three', 78) - .1, tFind = A('find', 78) - .1, tSig = A('signal', 78) - .1;
  shot(t78, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => { const c = S.c; P.vg('#2a3038', '#10141a'); glow(960, 520, 900, '#fff6d8', .2); const f = (7 + (lt * 3.1 % 9)).toFixed(3); P.radio(t, 960, 860, 2.2, { on: true, freq: f, sig: .3 }); P.mitt(1380, 640, 1.0, Math.PI * .98 + Math.sin(lt * 3) * .05, { sleeve: 800 });
    c.strokeStyle = '#7bffb0'; c.lineWidth = 5; c.beginPath(); for (let x = 300; x < 1620; x += 6) c.lineTo(x, 230 + noise1(x * .05 + lt * 20, 4) * 50 * (.5 + .5 * Math.sin(lt))); c.stroke(); }); pill(t, t78 + 1.4, t78 + d, 1500, 330, 'AN HOUR', { bg: UI.hot, size: 70, rot: .03 }); }, { tr: 'dip' }, 'find frequency');
  fx(t78, 'static', -10); ticks(t78 + .3, 10, .3, 'tick', -12);
  shot(tY, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.08), { hand: 3 }, () => { L.radioRoom(t, {}); P.person3(t, 1000, 1330, 190, C3.isla, { facing: 1, mood: 'worried', lampOn: false, breath: true, i: 12, armL: [-.2, 0], armR: [2.45, 1.1], look: [0, 8] }); P.radio(t, 1290, 760, 1.0, { on: true, freq: '7.185', rot: .1, sig: .5 }); const c = S.c; c.fillStyle = 'rgba(200,225,250,.9)'; ell(960, 520 + ((t * 30) % 90), 6, 10); c.fill(); }); const c = S.c; for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${.08 * rnd(i + Math.floor(t * 24) * 40, 3)})`; c.fillRect(rnd(i, 4) * W, rnd(i + Math.floor(t * 24), 5) * H, 300, 3); } }, { tr: 'flash' }, 'isla voice through static');
  fx(tY, 'static', -18); fx(tY + .5, 'radio', -14);
  shot(tBd, (lt, d, t) => { flat(lt, [[0, 1250, 640, 1.5], [d, 1050, 600, 1.3]], { hand: 3 }, () => { L.radioRoom(t, {}); P.person3(t, 1000, 1000, 120, C3.isla, { facing: 1, mood: 'worried', look: [0, 6], lampOn: false, breath: true, i: 12, armR: [1.9, 1.2] }); P.radio(t, 1260, 700, .8, { on: true, freq: '7.185', rot: .1, sig: .4 }); }); }, { tr: 'whip', dir: -1 }, 'isla its bad here');
  shot(tHolt78, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.1]], { hand: 3 }, () => { const c = S.c; P.vg('#10141a', '#06080c'); c.fillStyle = '#2a3340'; c.beginPath(); c.roundRect(560, 300, 800, 540, 24); c.fill(); c.strokeStyle = '#ff5a1f'; c.lineWidth = 12; c.stroke(); c.fillStyle = '#c8a050'; c.beginPath(); c.roundRect(850, 540, 220, 190, 20); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 8; c.stroke(); c.beginPath(); c.arc(960, 540, 80, Math.PI, 0); c.lineWidth = 26; c.strokeStyle = '#aab4be'; c.stroke(); c.fillStyle = '#16181d'; c.beginPath(); c.arc(960, 620, 22, 0, TAU); c.fill(); c.fillRect(950, 620, 20, 60); }); outlined('CONTROL ROOM', 960, 200, 90, { fill: '#fff' }); outlined('LOCKED', 960, 900, 110, { fill: UI.hot, scale: .7 + .3 * spring(lt, .2, 3, .4) }); }, { tr: 'flash' }, 'holt locked control room');
  fx(tHolt78 + .1, 'clunk', -6);
  shot(tThr, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.05), { hand: 1 }, () => { const c = S.c; P.vg(...['#0a1626', '#050b14']); const fillK = lerp(1, .25, eIO(clamp(lt / 1.2))); for (let i = 0; i < 12; i++) { const on = i < Math.round(fillK * 12); c.fillStyle = on ? (i < 4 ? UI.hot : '#ffb347') : '#10202e'; c.beginPath(); c.roundRect(300 + i * 112, 420, 94, 260, 14); c.fill(); c.strokeStyle = on ? '#ffd890' : '#26384a'; c.lineWidth = 5; c.stroke(); } outlined('REACTOR FUEL', 960, 260, 90, { fill: '#fff' }); outlined('3 MONTHS LEFT', 960, 800, 130, { fill: UI.hot, scale: .75 + .25 * spring(lt, .9, 3, .4), alpha: clamp((lt - .8) * 4) }); }); }, { tr: 'whip', dir: 1 }, 'fuel 3 months');
  ticks(tThr, 9, .13, 'tick', -10); fx(tThr + 1.2, 'hit', -6);
  shot(tFind, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.12), { hand: 3 }, () => { P.vg('#14110d', '#080606'); glow(W / 2, 540, 900, '#ffb060', .16); P.person3(t, W / 2, 1534, 215, C3.isla, { facing: 1, mood: 'worried', look: [0, 4], lampOn: false, breath: true, i: 12 }); }); }, { tr: 'flash' }, 'isla find the light');
  shot(tSig, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.08), { hand: 3 }, () => { const c = S.c; P.vg('#2a3038', '#10141a'); const k = eIO(clamp(lt / 1.6)); P.radio(t, 960, 860, 2.2, { on: k < .98, freq: '7.185', sig: 1 - k, led: '#ff3b30' }); c.strokeStyle = '#7bffb0'; c.lineWidth = 5; c.beginPath(); for (let x = 300; x < 1620; x += 6) c.lineTo(x, 230 + noise1(x * .05 + t * 20, 4) * 50 * (1 - k)); c.stroke(); if (k < .9) { c.fillStyle = `rgba(255,255,255,${.1 * (1 - k)})`; for (let i = 0; i < 30; i++) c.fillRect(rnd(i + Math.floor(t * 24) * 30, 3) * W, rnd(i, 4) * H, 200, 3); } c.fillStyle = `rgba(0,0,0,${clamp((lt - 1.8) * 1.5)})`; c.fillRect(0, 0, W, H); }); outlined('SIGNAL LOST', 960, 300, 100, { fill: UI.hot, alpha: clamp((lt - .9) * 4) * clamp(2.6 - lt) }); }, { tr: 'dip' }, 'signal dies');
  fx(tSig, 'static', -14); fx(tSig + 1.4, 'powerdown', -8); fx(tSig + 1.6, 'amb:none');

  // -------- 79
  resAt(P0(79), { ice: 41, km: 300 });
  const t79 = P0(79) - .05, tHf = A('half', 79) - .1, tCh79 = A('children', 79) - .1;
  shot(t79, (lt, d, t) => { flat(lt, [[0, 900, 560, .85], [d, 1000, 600, .8]], { hand: 3 }, () => iceCar(t, lt, { hole: HOLE, lt0: 8, car: { noTom: true }, snowN: 200, cracks: .3 })); pill(t, t79 + .3, t79 + d, 1480, 260, '300 KM OF EMPTY ICE', { bg: '#6ab8ff', size: 64, rot: -.03 }); }, { tr: 'dip' }, 'day 41 empty ice');
  stepFx(t79, tHf - t79, -16); fx(t79, 'amb:wind'); fx(t79, 'mus', .3);
  shot(tHf, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.05), { hand: 1 }, () => P.rationBread(t, lt, d)); }, { tr: 'whip', dir: -1 }, 'half a loaf each');
  ticks(tHf + 1.4, 7, .18, 'pop', -8); fx(tHf + .8, 'cloth', -8);
  shot(tCh79, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.1), { hand: 3 }, () => { faceBg(t); P.person3(t, 720, 1450, 195, C3.kidA, { facing: D, mood: 'neutral', look: [-12, 6], lampOn: true, breath: true, frost: .7, i: 5 }); P.person3(t, 1230, 1320, 150, C3.kidB, { facing: D, mood: 'neutral', look: [-10, 6], lampOn: true, breath: true, frost: .7, i: 6 }); P.snowfall(t, { n: 100, speed: 55 }); }); outlined('"HOW FAR?"', 960, 200, 90, { fill: '#fff', alpha: clamp(.9 - lt * .6) * clamp(lt * 4) }); }, { tr: 'dip' }, 'children stopped asking');
  fx(tCh79, 'amb:none'); fx(tCh79 + .2, 'wind', -26); fx(tCh79, 'mus', .2);
}
