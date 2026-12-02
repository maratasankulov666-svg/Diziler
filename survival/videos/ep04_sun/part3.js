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
  shot(tKeep, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.12), { hand: 2 }, () => noteShot(t, lt, d, { lines: [['HOLT —', .0, .5], ['KEEP BOTH ON.', .5, Math.max(1.0, A('there', 62) - tKeep)], ["THERE'LL BE FEWER OF US.", A('there', 62) - tKeep, Math.max(2.2, tAny - tKeep - .2)]] })); }, { tr: 'flash' }, 'note keep both on');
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
  shot(t300, (lt, d, t) => { flat(lt, push(d, 700, 560, 1.0, 1.1), { hand: 2 }, () => { L.facade(t, {}); const c = S.c; c.save(); UIX.odometer(1480, 700, 300, Math.round(300 * eOut(clamp(lt / 1.0))), { digits: 3, align: 'center', fill: UI.key }); outlined('PEOPLE', 1480, 880, 90, { fill: '#fff' }); c.restore(); }); }, { tr: 'whip', dir: -1 }, 'facade 300');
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

}
