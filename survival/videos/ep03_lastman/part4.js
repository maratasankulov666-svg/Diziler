// Часть 4 (абзацы 75–101): учёная, день 300, Лена звонит, фургон и чёрные машины, лаборатория, подлодка, Виктор, SIM, финальный вопрос.
import { W, H, flat, walkPose, CAST, IN, OUT, UIX, hero, armTo, S, TAU, clamp, lerp, eIO, eOut, eIn, rnd, fbm1, noise1, spring, wobble, ell, rr, rgba, mixC,
  glow, puff, darkness, sparks, motes, beam, outlined, pill, UI, stage, proj, countUp, ballistic } from './kit.js';
import * as P from './props4.js';

const HZ = 470;
const cam3 = (lt, d, a, b, h = 2, hits = []) => { b = b || a; const u = eIO(clamp(lt / d)), g = k => lerp(a[k] || 0, b[k] || 0, u); let f = g('f');
  for (const x of hits) { const q = lt - x; if (q >= 0 && q < .4) f *= 1 + .05 * Math.exp(-q * 9) * Math.cos(q * 18); }
  return { x: g('x') + fbm1(lt * .5, 1) * h, y: g('y') + fbm1(lt * .4, 2) * h * .6, z: g('z'), f, pitch: g('pitch') }; };
// комната: fn = IN.farmKitchen | IN.lab | IN.subRoom
const room = (fn, t, lt, d, o) => fn(t, { ...(o.opts || {}), cam: cam3(lt, d, o.a, o.b, o.hand ?? 2, o.hits), actors: st => {
  if (o.hero) IN.heroAt3(o.hero.x, o.hero.z, { st, view: 'back', mood: 'worried', ...o.hero });
  if (o.sci) IN.personAt3(o.sci.x ?? 80, o.sci.z ?? 440, CAST.scientist, { st, mood: 'tired', facing: 1, ...o.sci });
  if (o.lena) IN.personAt3(o.lena.x ?? -250, o.lena.z ?? 520, CAST.lena, { st, mood: 'worried', facing: 1, onDraw: o.bruise ? i => bruise(i.x + i.R * .5, i.head[1] + i.R * .32, i.R) : undefined, ...o.lena });
  if (o.vic) IN.personAt3(o.vic.x ?? 0, o.vic.z ?? 400, CAST.victor, { st, mood: 'neutral', ...o.vic });
  if (o.extra) o.extra(st, lt, t); } });
const prop3 = (st, X, Y, Z, fn, sc = 1) => st.add(proj(X, Y, Z)[2] - 1, () => IN.SP(X, Y, Z, fn, sc));
const KW = { x: 30, y: 140, z: -190, f: 1000 }, KM = { x: 30, y: 125, z: 60, f: 1250 }, KT = { x: 60, y: 118, z: 150, f: 1500 };
const LW = { x: 0, y: 155, z: -330, f: 1000 }, LM = { x: 0, y: 150, z: 40, f: 1250 };
const kit = (t, lt, d, o) => room(IN.farmKitchen, t, lt, d, { ...o, opts: { season: 'summer', lamp: 1, stove: 1, ...(o.opts || {}) } });
const lab = (t, lt, d, o) => room(IN.lab, t, lt, d, o);
// крупный план лица на фоне bg (кухня/лаборатория). who: 'hero'|O
function face(t, lt, d, bg, who, o = {}) {
  flat(lt, [[0, W / 2, 650, o.s0 ?? 1.0], [d, W / 2 + (o.dx || 0), 650, o.s1 ?? 1.08]], { hits: o.hits || [], hand: 3 }, () => {
    bg(t); const R = 175, Y = 560 + 4.95 * R;
    if (who === 'hero') hero(W / 2, Y, R, { view: 'front', mood: o.mood || 'worried', blink: undefined, look: o.look, lamp: false });
    else { P.person2(t, W / 2, Y, R, o.O || who, { mood: o.mood || 'neutral', look: o.look || [0, 0], armL: [-.15, 0], armR: [.15, 0], sway: o.sway || 0 }); if (o.bruise) bruise(W / 2 + R * .5, Y - 4.95 * R + R * .32, R * 1.5); }
  });
  if (o.pale) { S.c.fillStyle = `rgba(235,238,240,${o.pale})`; S.c.fillRect(0, 0, W, H); }
}
const bgKit = (lamp = 1) => t => IN.farmKitchen(t, { season: 'summer', lamp, stove: 1, cam: { x: 30, y: 150, z: -120, f: 1000 } });
const bgLab = t => IN.lab(t, { cam: { x: 0, y: 160, z: -200, f: 1000 } });
const dim = (a, col = '0,0,0') => { S.c.fillStyle = `rgba(${col},${a})`; S.c.fillRect(0, 0, W, H); };
const sepia = a => { const c = S.c; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(200,160,110,${a})`; c.fillRect(0, 0, W, H); c.restore(); };
const breath = (t, x, y, k = 1) => { const c0 = Math.floor(t / 2) * 2; puff(t, c0 + .3, x, y, { n: 8, spread: 60 * k, up: .4, life: 1.5, size: 22 * k, color: '230,236,244', a: .45, g: -20, dir: 1.2, cone: .6, seed: 4 }); };
const hatch = P.hatchback || null;
function carSide(model, t, x, y, s, o = {}) { const F = OUT.F, D0 = 10 / s, cm = OUT.mkCam({ h: y - 1.7 * F / D0, vx: x, Hc: 1.7 }); OUT.drawVehicle(cm, model, 0, D0, o.yaw ?? Math.PI / 2, { light: o.light, bob: o.bob || 0, rot: -t * (o.v || 0) / .4, on: o.on || {} }); }
const bagProp = (c, hd, R) => IN.coolerBag(hd[0] + R * .1, hd[1] + R * .95, R / 22);
const bruise = (x, y, R) => { const c = S.c; c.save(); c.translate(x, y); c.rotate(-.3); const g = c.createRadialGradient(0, 0, 0, 0, 0, R * .3); g.addColorStop(0, 'rgba(70,40,120,.9)'); g.addColorStop(.6, 'rgba(60,70,150,.7)'); g.addColorStop(1, 'rgba(90,80,160,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, R * .3, R * .2, 0, 0, TAU); c.fill(); c.restore(); };
const LABC = { skin: '#e8e2d8', top: '#f2f4f4', topSh: '#cfd6d8', shoes: '#2a2a2e', hair: '#3a2418', kind: 'jacket', pony: 1 };   // халаты лаборатории

export function part4(X) {
  const { A, P0, PE, AT, fx, shot, resAt, noSubAt } = X;
  const at = (p, f) => AT(p, f);
  const w = (word, p, n = 0) => A(word, p, n);

  // ================= 75: учёная приезжает, берёт кровь =================
  resAt(P0(75) - .3, { day: 270 });
  fx(P0(75) - .3, 'amb:calm'); fx(P0(75) - .3, 'mus', .3);
  shot(P0(75) - .25, (lt, d, t) => {   // серый хэтчбек в сумерках, без фар
    flat(lt, [[0, 960, 540, 1.0], [d, 960, 570, 1.14]], { hits: [] }, () => {
      const r = OUT.farm(t, { season: 'summer' }), cm = r.cm, D = lerp(120, 15, eOut(clamp(lt / d)));
      const st = stage(); st.add(D / cm.Hc, () => OUT.drawVehicle(cm, OUT.hatchback('#aab4ba'), r.rc(D) + .9, D, Math.PI, { bob: Math.sin(t * 8) * .01, on: { head: 0, tail: 0 } }));
      st.add(D / cm.Hc + 1, () => { const p = cm.P(r.rc(D) + .9, 0, D + 3), k = cm.ppm(D); puff(t, 0, p[0], p[1], { n: 0 }); }); st.flush();
      dim(.42, '40,30,80');
    });
  });
  fx(P0(75), 'engine', -10); fx(P0(75) + 1.8, 'crunch', -6); fx(P0(75) + 2.8, 'engine_start', -14);
  shot(w('older', 75) - .1, (lt, d, t) => {   // выходит с сумкой-холодильником
    flat(lt, [[0, 1000, 700, 1.0], [d, 1180, 720, 1.2]], {}, () => {
      P.farmYard(t, { dusk: .5, actors: (st, g) => {
        st.add(g.z(900), () => carSide(OUT.hatchback('#aab4ba'), t, 900, 905, 1.22, { yaw: Math.PI / 2 }));
        const x = lerp(1010, 1330, eOut(clamp((lt - .5) / 2))), y = 940, R = 36 * g.s(y), ph = (x - 1010) / (4.4 * R);
        st.add(g.z(y), () => P.person2(t, x, y, R, CAST.scientist, { walk: lt > .5 && lt < 2.5 ? ph : undefined, k: .8, facing: 1, mood: 'tired', armR: [.12, .5], propR: bagProp }), { kind: 'person', x, y, s: g.s(y) });
      } });
    });
  }, { tr: 'whip', dir: 1 });
  fx(w('older', 75) + .5, 'door', -8); for (let i = 0; i < 5; i++) fx(w('older', 75) + 1.0 + i * .42, 'step', -10);
  shot(w('scientist', 75) - .2, (lt, d, t) => face(t, lt, d, bgKit(1), CAST.scientist, { mood: 'tired', O: CAST.scientist, hits: [] }));
  fx(w('washes', 75) - .2, 'pour', -8);
  shot(w('washes', 75) - .3, (lt, d, t) => { flat(lt, [[0, 1000, 560, 1.0], [d, 1050, 540, 1.1]], {}, () => P.sinkHands(t, lt, {})); pill(t, w('washes', 75) + 1.4, w('washes', 75) + 2.6, 1500, 190, 'TWICE', { bg: '#2f6fb5', size: 64 }); }, { tr: 'whip', dir: -1 });
  fx(w('takes', 75) - .1, 'click', -8);
  shot(w('takes', 75) - .2, (lt, d, t) => { flat(lt, [[0, 900, 600, 1.0], [d, 1000, 650, 1.12]], { hits: [.8] }, () => P.bloodDraw(t, lt, {})); });
  fx(w('takes', 75) + .8, 'pop', -8);
  shot(w('labels', 75) - .2, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.0], [d, 960, 560, 1.12]], {}, () => P.labelVial(t, lt, {})); });
  fx(w('labels', 75) + .5, 'tick', -8);
  shot(w('sits', 75) - .3, (lt, d, t) => { kit(t, lt, d, { a: KW, b: KM, hero: { x: -10, z: 262 }, sci: { x: 80, z: 440 }, lena: { x: -250, z: 540, mood: 'worried' },
    extra: st => prop3(st, 110, 78, 330, () => IN.coolerBag(0, 0, 1)) }); });
  fx(w('sits', 75), 'cart', -14);

  // ================= 76: «не для детей» =================
  shot(P0(76) - .2, (lt, d, t) => kit(t, lt, d, { a: { x: 70, y: 130, z: 120, f: 1500 }, b: { x: 80, y: 132, z: 200, f: 1650 }, sci: { x: 80, z: 440, mood: 'neutral', armL: [-.5, .4] }, hits: [1.2] }));
  fx(w('babies', 76) - .3, 'whoosh', -8);
  shot(w('babies', 76) - .3, (lt, d, t) => UIX.cryoTank(t, lt, { babyYear: 26 }), { tr: 'whip', dir: 1 });
  shot(w('never', 76) - .4, (lt, d, t) => face(t, lt, d, bgKit(1), 'hero', { mood: 'worried' }));
  fx(w('never', 76) - .4, 'mus', .15);
  shot(w('point', 76) - .1, (lt, d, t) => kit(t, lt, d, { a: { x: -150, y: 130, z: 60, f: 1500 }, b: { x: -190, y: 130, z: 40, f: 1600 }, lena: { x: -250, z: 460, mood: 'scared', facing: 1 }, hand: 3 }));

  // ================= 77 =================
  shot(P0(77) - .2, (lt, d, t) => kit(t, lt, d, { a: { x: 60, y: 122, z: 80, f: 1400 }, b: { x: 70, y: 122, z: 190, f: 1700 }, sci: { x: 80, z: 440, mood: 'determined', y: 0, armL: [-.3, .2], tilt: .06 }, hits: [1.0] }));
  fx(w('know', 77), 'hit', -10);
  shot(w('three', 77) - .3, (lt, d, t) => P.clock312(t, lt, {}), { tr: 'flash' });
  fx(w('three', 77) - .1, 'tick', -6); fx(w('three', 77) + .6, 'tick', -6); fx(w('three', 77) + 1.2, 'hit', -6);
  shot(w('happen', 77, 0) - .3, (lt, d, t) => face(t, lt, d, bgKit(.8), 'hero', { mood: 'scared', look: [0, 6] }));
  shot(w('whoever', 77) - .1, (lt, d, t) => { kit(t, lt, d, { a: { x: 50, y: 110, z: 40, f: 1500 }, b: { x: 60, y: 100, z: 120, f: 1800 }, sci: { x: 80, z: 440, armR: [-.5 + Math.sin(lt * 14) * .08 * (lt > .6 ? 1 : 0), 0] }, opts: { lamp: lt > 1.2 ? .55 + .45 * Math.sin(lt * 25) ** 2 : 1 } }); if (lt > 1.2) { const k = clamp((lt - 1.2) / .8); S.c.fillStyle = `rgba(0,0,0,${.35 * Math.sin(k * Math.PI)})`; S.c.fillRect(0, 0, W, H); } });
  fx(w('whoever', 77) + .5, 'knock', -8); fx(w('whoever', 77) + .75, 'knock', -8);

  // ================= 78 =================
  shot(P0(78) - .2, (lt, d, t) => face(t, lt, d, bgKit(1), 'hero', { mood: 'worried', look: [-8, 0] }));
  shot(w('hunting', 78) - .3, (lt, d, t) => UIX.rewardCounter(t, lt, { steps: [{ at: .2, v: 20000000 }] }), { tr: 'whip', dir: 1 }); fx(w('hunting', 78) - .2, 'riser', -8, 1.5);
  shot(w('trying', 78) - .1, (lt, d, t) => face(t, lt, d, bgKit(.8), CAST.lena, { mood: 'worried', O: CAST.lena, look: [-30, 6], dx: -20 }));
  shot(w('why', 78) - .2, (lt, d, t) => P.vialQuestion(t, lt, {}), { tr: 'flash' }); fx(w('why', 78) - .2, 'hit', -6);

  // ================= 79: микроскоп, «Where were you», «She goes pale» =================
  shot(P0(79) - .2, (lt, d, t) => kit(t, lt, d, { a: { x: 40, y: 120, z: 40, f: 1500 }, b: { x: 20, y: 118, z: 120, f: 1750 }, sci: { x: 20, z: 400, y: 0, tilt: .12, armR: [-1.1, .3] }, extra: st => prop3(st, -20, 78, 345, () => IN.microscope(0, 0, 1.15, { on: 1 })) }));
  shot(w('for', 79, 0) + .2, (lt, d, t) => UIX.dnaScan(t, lt, { label: 'ANOMALY' }), { tr: 'flash' }); fx(w('for', 79, 0) + .2, 'beep', -8);
  shot(w('strange', 79) - .3, (lt, d, t) => face(t, lt, d, bgKit(1), CAST.scientist, { mood: 'worried', O: CAST.scientist, look: [0, -6] }), { tr: 'dip' });
  shot(w('where', 79) - .2, (lt, d, t) => face(t, lt, d, bgKit(.9), 'hero', { mood: 'neutral', look: [0, 0] }));
  fx(w('where', 79) - .2, 'mus', .08);
  shot(w('hundred', 79) - .5, (lt, d, t) => P.depthCard(t, lt, {}), { tr: 'whip', dir: 1 }); fx(w('hundred', 79) - .3, 'rumble', -8);
  fx(w('goes', 79) - .6, 'mus', 0); fx(w('goes', 79) - .6, 'amb:none');
  shot(w('goes', 79) - .9, (lt, d, t) => face(t, lt, d, bgKit(.7), CAST.scientist, { mood: 'scared', O: { ...CAST.scientist, skin: mixC(CAST.scientist.skin || '#e8e2d8', '#ffffff', .6) }, pale: clamp((lt - 1) / 1.4) * .12, s0: 1, s1: 1.2 }), { tr: 'dip' });
  fx(w('goes', 79) + .5, 'hit', 0); fx(w('goes', 79) + .5, 'mus', .35); fx(w('goes', 79) + .5, 'amb:calm');

  // ================= 80: DAY 300 =================
  noSubAt(P0(80) - 1.75, P0(80) - .05); resAt(P0(80) - 1.75, null);  // карточка: HUD скрыт
  fx(P0(80) - 1.65, 'hit', -6); shot(P0(80) - 1.7, (lt, d, t) => UIX.dayCard(t, lt, d, null, 'DAY 300', 'SPRING'), { tr: 'dip' });
  resAt(P0(80), { day: 300, men: 1, bounty: 20000000 }); fx(P0(80), 'amb:wind'); fx(P0(80), 'mus', .25);
  const doorHero = (t, lt, p, o = {}) => { const k = P.tallyPos(299), R = 105, hx = 1490, hy = 1075, hand = [lerp(k.x0, k.x1, clamp(p)) - hx, lerp(k.y0, k.y1, clamp(p)) - hy];
    hero(hx, hy, R, { view: 'side', facing: -1, mood: 'neutral', armR: o.up ? [-.3, .2] : armTo(R, 'side', 1, hand, -1), propR: P.keyProp, lamp: false, light: .8 });
    breath(t, hx - R * 1.05, hy - R * 4.9, 1.3); };
  shot(P0(80) - .25, (lt, d, t) => { flat(lt, [[0, 900, 560, 1.0], [d, 1000, 600, 1.1]], {}, () => { P.barnDoor(t, lt, { n: 299, p: 0 }); doorHero(t, lt, 0, { up: 1 }); }); });
  fx(P0(80) + .5, 'amb:wind');
  shot(w('with', 80) - .2, (lt, d, t) => { const p = clamp((lt - .3) / 2); flat(lt, [[0, 1180, 780, 1.5], [d, 1300, 800, 2.0]], { hits: [] }, () => { P.barnDoor(t, lt, { n: 299, p }); doorHero(t, lt, p);
      const k = P.tallyPos(299), x = lerp(k.x0, k.x1, p), y = lerp(k.y0, k.y1, p); sparks(t, 0, x, y, { n: 0 }); for (let i = 0; i < 6; i++) { const q = (t * 3 + i * .17) % 1; S.c.fillStyle = `rgba(234,210,162,${.8 * (1 - q)})`; ell(x + (rnd(i, 3) - .5) * 60 * q, y + q * 50, 3, 3); S.c.fill(); } }); });
  for (let i = 0; i < 6; i++) fx(w('with', 80) + .3 + i * .3, 'tick', -12);
  shot(w('three', 80, 0) - .2, (lt, d, t) => { flat(lt, [[0, 1180, 780, 1.9], [d, 960, 560, 1.0]], { hits: [.3], hand: 2 }, () => { P.barnDoor(t, lt, { n: 300 }); doorHero(t, lt, 1); });
    pill(t, .3, 1e9, 960, 160, 'LINE 300', { bg: '#d0201f', size: 90 }); });
  fx(w('three', 80, 0), 'stamp', -4);
  shot(w('breath', 80) - .3, (lt, d, t) => face(t, lt, d, t2 => { P.barnDoor(t2, 0, { n: 300 }); dim(.25, '40,60,90'); }, 'hero', { mood: 'neutral', look: [0, 0], s1: 1.1 }), { tr: 'dip' });
  shot(w('crow', 80) - .4, (lt, d, t) => P.crowFence(t, lt), { tr: 'whip', dir: 1 }); fx(w('crow', 80) - .3, 'flap', -6); fx(w('crow', 80) + .8, 'wind', -10);
  shot(w('ordinary', 80) - .3, (lt, d, t) => face(t, lt, d, t2 => { P.crowFence(t2, 3); dim(.15, '255,230,190'); }, 'hero', { mood: 'happy', s1: 1.12 }));

  // ================= 81: рубка дров, Лена звонит =================
  const yardHero = (st, g, t, lt, o = {}) => { const hx = 1250, hy = 965, R = 36 * g.s(hy), c = o.chop ? P.chop(lt) : { s: .9, e: .12 };
    st.add(g.z(hy), () => hero(hx, hy, R, { view: 'side', facing: -1, mood: 'neutral', armR: [c.s, c.e], propR: P.axeProp(c.s + c.e), lamp: false, light: .9, lean: o.chop ? -.05 : 0 }), { kind: 'hero', x: hx, y: hy, s: g.s(hy) }); return c; };
  const lenaYard = (st, g, t, o = {}) => { const x = 380, y = 728, R = 36 * g.s(y); st.add(g.z(y), () => P.person2(t, x, y, R, CAST.lena, { facing: 1, mood: 'worried', armR: [2.5, .45], propR: P.phoneProp(1), sway: .2 }), { kind: 'person', x, y, s: g.s(y) }); };
  shot(P0(81) - .2, (lt, d, t) => { flat(lt, [[0, 1100, 760, 1.15], [d, 950, 760, 1.05]], { hits: [] }, () => { const r = P.farmYard(t, { goat: [560, 880], actors: (st, g) => {
      const c = yardHero(st, g, t, lt, { chop: 1 }); const hit = P.chop(lt).u, n = P.chop(lt).n; const bx = 720, by = 960, mm = 123 * g.s(960);
      st.add(g.z(959), () => { const hs = P.chop(lt); const th = hs.n * 1.7 + 1.1, hh = lt - th; if (hs.u >= 1.1 || hs.n > 0 && hh > -1.7 + 1.1 - 0) { } const k = lt - (hs.u >= 1.1 ? hs.n * 1.7 + 1.1 : (hs.n - 1) * 1.7 + 1.1); const c2 = S.c;
        if (hs.n === 0 && hs.u < 1.1) { c2.fillStyle = '#c8a070'; c2.strokeStyle = '#16181d'; c2.lineWidth = 3; c2.beginPath(); c2.roundRect(bx - .22 * mm, 960 - .55 * mm - .6 * mm, .44 * mm, .6 * mm, 4); c2.fill(); c2.stroke(); return; }
        for (const sd of [-1, 1]) { const g2 = ballistic(Math.min(k, 1.4), 0, [bx + sd * .1 * mm, 960 - 1.0 * mm], [sd * 260, -420], { g: 2400, groundY: 960 - .05 * mm, bounce: .3, spin: sd * 6 }); c2.save(); c2.translate(g2.x, g2.y); c2.rotate(g2.rot); c2.fillStyle = '#c8a070'; c2.strokeStyle = '#16181d'; c2.lineWidth = 3; c2.beginPath(); c2.roundRect(-.11 * mm, -.3 * mm, .22 * mm, .6 * mm, 4); c2.fill(); c2.stroke(); c2.restore(); } }); } , blockX: 720 }); }); });
  for (let i = 0; i < 4; i++) fx(P0(81) + .7 + i * 1.7, 'thud', -4);
  shot(w('when', 81) - .3, (lt, d, t) => { flat(lt, [[0, 1250, 800, 1.5], [d, 600, 760, 1.35]], { hand: 4 }, () => P.farmYard(t, { actors: (st, g) => { yardHero(st, g, t, lt, {}); lenaYard(st, g, t); } })); });
  shot(w('wind', 81) - .2, (lt, d, t) => { flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 520, 1.1]], {}, () => P.porchClose(t, lt, { wind: 1.4 })); }, { tr: 'whip', dir: -1 }); fx(w('wind', 81) - .1, 'wind', -4);
  shot(w('crying', 81) - .3, (lt, d, t) => { flat(lt, [[0, 960, 700, 1.0], [d, 960, 640, 1.22]], {}, () => P.porchClose(t, lt, { wind: .6, tears: 1, lena: { mood: 'scared' }, y: 1330 })); });

  // ================= 82: «He's at the farm. Come now.» =================
  fx(P0(82) - .2, 'mus', .1);
  shot(P0(82) - .2, (lt, d, t) => { flat(lt, [[0, 960, 700, 1.0], [d, 960, 600, 1.35]], {}, () => P.porchClose(t, lt, { wind: .4, facing: -1, lena: { mood: 'neutral', armR: [2.5, .45] }, y: 1330, x: 960 })); });
  fx(w('across', 82) - .5, 'mus', 0); fx(w('across', 82) - .5, 'amb:none');
  shot(w('across', 82) - .5, (lt, d, t) => { flat(lt, [[0, 840, 740, 1.0], [d, 840, 730, 1.18]], { hand: 1 }, () => P.farmYard(t, { actors: (st, g) => { yardHero(st, g, t, lt, {}); lenaYard(st, g, t); } })); glow(380, 700, 80, '#fff', .25 * Math.sin(lt * 3) ** 2); });
  shot(w('hear', 82) - .2, (lt, d, t) => { flat(lt, [[0, 960, 640, 1.2], [d, 960, 600, 1.9]], { hand: .5 }, () => P.porchClose(t, lt, { wind: 0, tears: 1, lena: { mood: 'scared' }, y: 1330 })); });
  shot(w('come', 82) - .1, (lt, d, t) => { flat(lt, [[0, 1250, 760, 1.6], [d, 1250, 780, 1.9]], { hits: [0], shakes: [0] }, () => P.farmYard(t, { actors: (st, g) => { const hy = 965, R = 36 * g.s(hy); st.add(g.z(hy), () => hero(1250, hy, R, { view: 'side', facing: -1, mood: 'scared', armR: [2.85, .12], propR: P.axeProp(2.97), lamp: false })); lenaYard(st, g, t); } })); });
  fx(w('come', 82), 'hit', 0); fx(w('come', 82), 'mus', .3); fx(w('come', 82) + .1, 'amb:calm');

  // ================= 83: белый фургон =================
  const lane = (t, cb) => { const r = OUT.farm(t, { season: 'summer' }); return r; };
  shot(P0(83) - .2, (lt, d, t) => { flat(lt, [[0, 960, 560, 1.0], [d, 960, 560, 1.15]], {}, () => { const r = OUT.farm(t, { season: 'summer' }), cm = r.cm, D = lerp(200, 13, eOut(clamp(lt / d)));
      const st = stage(); st.add(D / cm.Hc, () => OUT.drawVehicle(cm, OUT.vanModel('#eef0f2', 0), r.rc(D) + .9, D, Math.PI, { bob: Math.sin(t * 10) * .012, on: { head: 1 } })); st.add(D / cm.Hc + 2, () => { const p = cm.P(r.rc(D) + .9, 0, D + 5), k = cm.ppm(D); const sx = p[0], sy = p[1]; puff(t, 0, sx, sy, { n: 0 }); S.c.save(); for (let i = 0; i < 8; i++) { const q = (t * .8 + i / 8) % 1; S.c.fillStyle = `rgba(200,176,140,${.4 * (1 - q)})`; ell(sx + (i - 4) * k * .5, sy - q * k * 2, k * (.8 + q * 1.6), k * (.5 + q)); S.c.fill(); } S.c.restore(); }); st.flush(); });
    pill(t, .4, 2.4, 1500, 200, '10 MINUTES LATER', { bg: '#3a3d44', size: 58 }); });
  fx(P0(83), 'engine', -6); fx(P0(83) + 2.6, 'crunch', -4);
  const vanScene = (t, lt, d, o) => flat(lt, o.ks, { hits: o.hits || [], shakes: o.shakes || [] }, () => P.farmYard(t, { actors: (st, g) => {
    const vy = 930; st.add(g.z(vy), () => carSide(OUT.vanModel('#eef0f2', o.doors ? clamp(o.doors(lt)) : 0), t, o.vx ? o.vx(lt) : 900, vy, 1.22, { yaw: Math.PI / 2 + .3 }));
    if (o.people) o.people(st, g, lt); } }));
  shot(w('lab', 83) - .3, (lt, d, t) => vanScene(t, lt, d, { ks: [[0, 960, 740, 1.2], [d, 1040, 760, 1.35]], doors: l => (l - .3) / .6, people: (st, g, lt) => { for (let i = 0; i < 2; i++) { const x = 1160 + i * 160, y = 950 + i * 16, R = 36 * g.s(y), k = clamp((lt - .6 - i * .3) / 1.4);
      st.add(g.z(y), () => P.person2(t, x + k * 60, y, R, i ? { ...LABC, long: 1.2, pony: 0 } : LABC, { walk: k > 0 && k < 1 ? (x + k * 60) / (4.4 * R) : undefined, facing: 1, mood: 'neutral', alpha: clamp(lt * 3) })); } } }), { tr: 'whip', dir: 1 });
  fx(w('lab', 83) - .1, 'door', -4); for (let i = 0; i < 3; i++) fx(w('lab', 83) + .8 + i * .4, 'step', -8);
  shot(w('weapons', 83) - .3, (lt, d, t) => { flat(lt, [[0, 960, 600, 1.0], [d, 960, 580, 1.1]], {}, () => { vgrad0(); P.person2(t, 760, 1500, 190, LABC, { facing: 1, mood: 'neutral', armR: [-1.4, -.2], armL: [-1.2, -.3], look: [20, 0] }); mitt2(t); }); });
  shot(w('quick', 83) - .1, (lt, d, t) => { const rem = Math.max(0, 60 - lt * 22); vanScene(t, lt, d, { ks: [[0, 1000, 760, 1.5], [d, 1100, 770, 1.5]], doors: () => 1, people: (st, g, lt) => { const hx = lerp(1450, 1130, eOut(clamp(lt / 2))), hy = 955, R = 36 * g.s(hy);
      st.add(g.z(hy), () => hero(hx, hy, R, { view: 'side', facing: -1, mood: 'scared', legL: walkPose(hx / (4.4 * R)).legL, legR: walkPose(hx / (4.4 * R)).legR, lamp: false, vel: -200 }));
      for (const sd of [-1, 1]) { const x = hx + sd * 80 + 40, y = 955 + sd * 14, R2 = 36 * g.s(y); st.add(g.z(y), () => P.person2(t, x, y, R2, sd > 0 ? LABC : { ...LABC, pony: 0, long: 1.2 }, { walk: hx / (4.4 * R2), facing: -1, mood: 'neutral' })); } } });
    pill(t, 0, 1e9, 1500, 190, '0:' + String(Math.round(rem)).padStart(2, '0'), { bg: '#d0201f', size: 90 }); });
  for (let i = 0; i < 4; i++) fx(w('quick', 83) + i * .45, 'step', -8);
  shot(w('slam', 83) - .5, (lt, d, t) => { flat(lt, [[0, 960, 600, 1.0], [d, 960, 600, 1.05]], { shakes: [.5, 1.0] }, () => { P.farmYard(t, { actors: (st, g) => { st.add(g.z(930), () => carSide(OUT.vanModel('#eef0f2', lt < .5 ? 1 : 0), t, 900, 930, 1.22, { yaw: Math.PI / 2 + .3 })); } }); puff(t, .5, 900, 960, { n: 14, spread: 300, color: '190,170,140', seed: 3 }); }); });
  fx(w('slam', 83) - .1, 'door', -2); fx(w('slam', 83) + .4, 'thud', -2); fx(w('slam', 83) + .9, 'engine_start', -8);

  // ================= 84: чёрные машины =================
  const carsAt = (p, n = 6) => Array.from({ length: n }, (_, i) => ({ x: clamp(p - i * .045) }));
  fx(P0(84) - .2, 'wind', -8);
  shot(P0(84) - .2, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.25]], {}, () => OUT.farm(t, { season: 'summer', dust: clamp(lt / 1.5), cars: carsAt(.3) })); });
  shot(w('black', 84) - .3, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.2], [d, 960, 540, 1.3]], {}, () => OUT.farm(t, { season: 'summer', dust: 1, cars: carsAt(.5 + lt * .08) })); pill(t, .8, 1e9, 1500, 190, '6', { bg: '#101216', size: 110 }); });
  fx(w('black', 84), 'riser', -8, 2);
  shot(w('driving', 84) - .3, (lt, d, t) => { flat(lt, [[0, 960, 600, 1.0], [d, 960, 640, 1.5]], { shakes: [0, .8], shake: 8 }, () => OUT.farm(t, { season: 'summer', dust: 1, cars: carsAt(.45 + lt * .22) })); });
  fx(w('driving', 84), 'engine', -2); fx(w('driving', 84) + .5, 'rumble', -2);
  shot(w('ninety', 84) - .3, (lt, d, t) => { const c = S.c; c.fillStyle = '#0a0c10'; c.fillRect(0, 0, W, H);
    c.save(); c.beginPath(); c.roundRect(300, 120, 1320, 680, 40); c.clip(); const k = lerp(1.25, .8, clamp(lt / d)); c.translate(960, 460); c.scale(k, k); c.translate(-960, -540); OUT.farm(t, { season: 'summer', dust: 1, cars: carsAt(.3 + lt * .12) }); c.restore();
    c.strokeStyle = '#2a2e34'; c.lineWidth = 60; c.beginPath(); c.roundRect(300, 120, 1320, 680, 40); c.stroke(); c.fillStyle = '#16181d'; c.fillRect(0, 800, W, 280); pill(t, .6, 1e9, 960, 900, '90 SECONDS LATER', { bg: '#d0201f', size: 70 }); darkness(.35, [], '6,8,16'); });
  fx(w('ninety', 84), 'hit', -4); fx(w('ninety', 84) - .1, 'engine', -10);

  // ================= 85: охотницы, снимок =================
  shot(P0(85) - .2, (lt, d, t) => lab(t, lt, d, { a: LW, b: { x: 0, y: 150, z: -120, f: 1100 }, hero: { x: -150, z: 230 }, sci: { x: 70, z: 360, mood: 'tired' } }));
  shot(w('hired', 85) - .2, (lt, d, t) => { flat(lt, [[0, 900, 760, 1.2], [d, 1000, 760, 1.1]], {}, () => { P.farmYard(t, { dusk: .15, actors: (st, g) => { P.hunterGroup(st, g, t, 640, 900, 5); st.add(g.z(860), () => carSide(OUT.suvModel('#101216'), t, 520, 860, 1.1, { yaw: Math.PI / 2 })); st.add(g.z(870), () => carSide(OUT.suvModel('#101216'), t, 1500, 870, 1.15, { yaw: Math.PI / 2 + .6 })); } }); }); });
  fx(w('hired', 85), 'door', -6); fx(w('hired', 85) + .4, 'door', -8);
  shot(w('photo', 85) - .3, (lt, d, t) => P.aerialPhoto(t, lt, {}), { tr: 'flash' }); fx(w('photo', 85) - .2, 'shutter', -4); fx(w('todays', 85) - .1, 'stamp', -6);
  shot(w('lena', 85, 0) - .2, (lt, d, t) => { flat(lt, [[0, 960, 640, 1.0], [d, 960, 600, 1.2]], {}, () => P.porchClose(t, lt, { wind: .5, lena: { mood: 'determined' }, y: 1330, tears: 1 })); sepia(.35); });
  shot(w('gave', 85) - .2, (lt, d, t) => { flat(lt, [[0, 700, 740, 1.5], [d, 1100, 760, 1.1]], {}, () => P.farmYard(t, { dusk: .3, actors: (st, g) => { lenaYard(st, g, t); st.add(g.z(900), () => carSide(OUT.vanModel('#eef0f2', 0), t, 1500 + lt * 120, 900, 1.2, { yaw: Math.PI / 2 + .3, v: 6 })); } })); });
  fx(w('gave', 85), 'engine', -8);
  shot(w('only', 85) - .2, (lt, d, t) => lab(t, lt, d, { a: LM, b: { x: 0, y: 150, z: 120, f: 1400 }, hero: { x: -120, z: 220 }, sci: { x: 70, z: 360, mood: 'neutral', armL: [-.4, .3] } }));

  // ================= 86: «She sold you out. And it saved your life.» =================
  shot(P0(86) - .2, (lt, d, t) => face(t, lt, d, bgKit(.8), 'hero', { mood: 'tired', look: [0, 8] }));
  shot(w('way', 86) - .2, (lt, d, t) => { flat(lt, [[0, 960, 640, 1.1], [d, 960, 600, 1.35]], {}, () => P.porchClose(t, lt, { wind: .5, tears: 1, lena: { mood: 'scared' }, y: 1330 })); sepia(.45); });
  shot(w('looked', 86) - .3, (lt, d, t) => { flat(lt, [[0, 960, 620, 1.4], [d, 960, 580, 2.0]], {}, () => P.porchClose(t, lt, { wind: 0, tears: 1, lena: { mood: 'scared', armR: [2.5, .45] }, y: 1330 })); sepia(.45); });
  shot(w('jumping', 86) - .3, (lt, d, t) => P.cliffLena(t, lt, {}), { tr: 'whip', dir: 1 }); fx(w('jumping', 86) - .3, 'wind', -4);
  fx(w('sold', 86) - .7, 'mus', 0); fx(w('sold', 86) - .7, 'amb:none');
  shot(w('sold', 86) - .7, (lt, d, t) => { const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    flat(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.12]], { hand: 0 }, () => { const k = spring(lt, .7, 2.6, .5); outlined('SHE SOLD YOU OUT.', W / 2, 470, 150, { fill: '#fff', scale: .6 + .4 * k, alpha: clamp((lt - .7) * 12), sw: .1 }); outlined('AND IT SAVED YOUR LIFE.', W / 2, 650, 100, { fill: UI.key, alpha: clamp((lt - 2.2) * 4), sw: .1 }); }); }, { tr: 'dip' });
  fx(w('sold', 86), 'hit', 0); fx(w('saved', 86), 'hit', -2); fx(w('saved', 86) + .1, 'mus', .35); fx(w('saved', 86) + .1, 'amb:calm');

  // ================= 87: лаборатория, волна =================
  shot(P0(87) - .2, (lt, d, t) => lab(t, lt, d, { a: LM, b: { x: 0, y: 148, z: 130, f: 1450 }, hero: { x: -150, z: 230 }, sci: { x: 70, z: 360, mood: 'determined', armL: [-.5, .3] }, opts: { microscopeOn: 1 } }));
  shot(w('above', 87) - .2, (lt, d, t) => P.wavePlanet(t, lt, {}), { tr: 'whip', dir: 1 }); fx(w('above', 87) - .2, 'riser', -6, 2);
  shot(w('through', 87) - .3, (lt, d, t) => P.waveThrough(t, lt, { dur: 3.3 }), { tr: 'flash' }); for (let i = 0; i < 3; i++) fx(w('through', 87) + i * 1.0, 'whoosh', -10);
  shot(w('everything', 87) - .5, (lt, d, t) => lab(t, lt, d, { a: { x: 0, y: 150, z: 60, f: 1500 }, b: { x: 0, y: 150, z: 120, f: 1600 }, hero: { x: -120, z: 240, mood: 'worried' }, sci: { x: 70, z: 360, mood: 'determined' } }));

  // ================= 88: 300 метров камня =================
  fx(P0(88) - .3, 'mus', 0);
  shot(P0(88) - .2, (lt, d, t) => { flat(lt, [[0, 900, 520, 1.0], [d, 1050, 560, 1.15]], { hand: 1 }, () => P.whiteboard(t, lt, { earthAt: .1, slabAt: .6, xAt: 2.0, mAt: 1.4 })); });
  fx(w('solid', 88) + .3, 'thud', -4); fx(w('rock', 88) - .1, 'hit', -4);
  shot(w('stopped', 88) - .5, (lt, d, t) => { flat(lt, [[0, 1100, 640, 1.2], [d, 1150, 640, 1.35]], { shakes: [1.0], shake: 10 }, () => P.whiteboard(t, lt + 3, { earthAt: 0, slabAt: 0, xAt: 0, mAt: 0, waveAt: .2, bounceAt: 1.6 })); });
  fx(w('stopped', 88) + .4, 'clank', -4); fx(w('stopped', 88) + .6, 'zap', -8);
  shot(w('alive', 88) - .3, (lt, d, t) => face(t, lt, d, bgLab, 'hero', { mood: 'scared', look: [0, 0], s1: 1.18 })); fx(w('alive', 88), 'hit', -2); fx(w('alive', 88) + .1, 'mus', .3);
  shot(w('special', 88) - .3, (lt, d, t) => { const c = S.c; c.fillStyle = '#05070a'; c.fillRect(0, 0, W, H); const k = 1 - clamp(lt / 2.2) * .8; glow(960, 600, 700 * k + 100, '#fff8d8', .6 * k); hero(960, 960, 90 + 80 * k, { view: 'front', mood: 'tired', lamp: false }); darkness(.45 * (1 - k), [], '0,0,0'); T0('SPECIAL', lt); }, { tr: 'dip' });
  shot(w('exactly', 88) - .3, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.1]], {}, () => { IN.caveTunnel(t, { lamp: 1, lampAge: .2, collapse: .9, collapseK: 1, narrow: .6, actors: st => { IN.heroAt3(0, 420, { st, view: 'back', lamp: true, mood: 'scared' }); } }); }); pill(t, 1.2, 1e9, 960, 160, '3:12', { bg: '#d0201f', size: 90 }); }, { tr: 'whip', dir: 1 });
  fx(w('exactly', 88) - .2, 'rumble', -6);

  // ================= 89: «вода как щит» =================
  shot(P0(89) - .2, (lt, d, t) => lab(t, lt, d, { a: LM, b: { x: 0, y: 150, z: 130, f: 1450 }, hero: { x: -120, z: 240, mood: 'scared' }, sci: { x: 70, z: 360, mood: 'worried' } }));
  shot(w('earth', 89) - .3, (lt, d, t) => P.whiteboard(t, lt, { earthAt: 0, slabAt: 99, xAt: 99, mAt: 99, shell: .5 }), { tr: 'flash' }); fx(w('earth', 89), 'hit', -6);
  shot(w('where', 89) - .3, (lt, d, t) => { P.linksMap(t, 0, {}); dim(.55); for (let i = 0; i < 4; i++) { const k = spring(lt, .2 + i * .3, 3, .4); outlined('?', [500, 900, 1350, 1600][i], [400, 700, 360, 640][i], 220 * k, { fill: UI.key, alpha: clamp(k * 2) }); } });
  shot(w('thick', 89) - .3, (lt, d, t) => P.oceanSection(t, lt, { rockMark: .3, subX: -999, pings: [] }));
  shot(w('deep', 89) - .1, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.0], [d, 960, 560, 1.18]], { hits: [0] }, () => P.oceanSection(t, lt + 2, { rockMark: null, subX: 1100, pings: [] })); outlined('DEEP WATER', W / 2, 200, 130, { fill: '#9ad8ff', scale: spring(lt, .1, 3, .4) }); });
  fx(w('deep', 89), 'hit', -4); fx(w('deep', 89), 'rumble', -8);

  // ================= 90: подлодка =================
  fx(P0(90) - .2, 'amb:dark'); fx(P0(90) - .2, 'mus', .2);
  shot(P0(90) - .2, (lt, d, t) => P.oceanSection(t, lt, { subX: lerp(1500, 800, clamp(lt / 5)), subY: 780, subS: .8, pings: [2.5] })); fx(P0(90) + 2.5, 'ping', -4);
  shot(w('steel', 90) - .3, (lt, d, t) => room(IN.subRoom, t, lt, d, { a: { x: 0, y: 140, z: -230, f: 1000 }, b: { x: 0, y: 138, z: -80, f: 1100 }, opts: { red: 0, pulse: 0, men: 3 } }), { tr: 'dip' });
  shot(w('counting', 90) - .3, (lt, d, t) => room(IN.subRoom, t, lt, d, { a: { x: -150, y: 130, z: 200, f: 1500 }, b: { x: -170, y: 128, z: 260, f: 1650 }, opts: { red: .35, pulse: 1, men: 1 } }));
  shot(w('hours', 90) - .2, (lt, d, t) => P.oceanSection(t, lt, { subX: 700, subY: 780, subS: .8, pings: [.2, 1.5] }), { tr: 'flash' }); fx(w('hours', 90) - .1, 'ping', -4); fx(w('hours', 90) + 1.3, 'ping', -6);

  // ================= 91: чёрный телефон =================
  fx(P0(91) - .2, 'amb:night');
  shot(P0(91) - .2, (lt, d, t) => lab(t, lt, d, { a: { x: -60, y: 150, z: -60, f: 1200 }, b: { x: -70, y: 140, z: 120, f: 1600 }, hero: { x: -150, z: 330 }, opts: { lights: .35 }, extra: st => prop3(st, -40, 88, 430, () => IN.burnerPhone(0, 0, 1.3, { buzz: Math.floor(t * 5) % 2, t, flat: 1 })) }));
  for (let i = 0; i < 4; i++) fx(P0(91) + .6 + i * .5, 'buzz', -6);
  shot(w('voice', 91) - .3, (lt, d, t) => UIX.phoneScreen(t, lt, { title: 'Unknown', dark: true, buzz: true, msgs: [{ from: 'unknown', text: 'Voice message', at: .6 }] }), { tr: 'whip', dir: 1 }); fx(w('voice', 91), 'hit', -6);
  shot(w('calm', 91) - .2, (lt, d, t) => P.chessDrop(t, lt, {})); fx(w('calm', 91) + .5, 'thud', -4);

  // ================= 92: голос Виктора =================
  fx(P0(92) - .2, 'click', -4);
  shot(P0(92) - .2, (lt, d, t) => P.voiceMsg(t, lt, { name: 'VICTOR', prog: clamp(lt / 14) * .35, nameAt: .6 }));
  shot(w('captain', 92) - .3, (lt, d, t) => room(IN.subRoom, t, lt, d, { a: { x: 0, y: 130, z: 60, f: 1500 }, b: { x: 0, y: 128, z: 130, f: 1700 }, opts: { red: .25, pulse: 1, men: 0 }, vic: { x: 0, z: 520, mood: 'neutral' } }), { tr: 'dip' });
  shot(w('surfaced', 92) - .3, (lt, d, t) => { flat(lt, [[0, 1000, 560, 1.0], [d, 1000, 560, 1.12]], {}, () => OUT.island(t, {})); pill(t, .6, 1e9, 960, 170, '41', { bg: '#2a3a5a', size: 120 }); }, { tr: 'whip', dir: 1 });
  fx(w('surfaced', 92), 'amb:wind');
  shot(w('saw', 92) - .1, (lt, d, t) => { flat(lt, [[0, 600, 700, 1.4], [d, 700, 700, 1.7]], {}, () => { const r = OUT.island(t, {}); const p = OUT.standAt(r.cm, -9, 15); P.person2(t, p.x, p.y, p.R * 1.3, CAST.victor, { facing: 1, mood: 'neutral', armR: [2.3, 1.2], i: 3 }); }); });
  shot(w('why', 92) - .2, (lt, d, t) => face(t, lt, d, t2 => { P.hutInterior(t2, 3, { map: false, tv: false }); }, CAST.victor, { O: CAST.victor, mood: 'neutral', look: [0, 0], s1: 1.18 })); fx(w('why', 92) - .2, 'mus', .08); fx(w('why', 92), 'hit', -6);

  // ================= 93: легенда =================
  fx(P0(93) - .2, 'amb:wind'); fx(P0(93) - .2, 'mus', .25);
  shot(P0(93) - .2, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.0], [d, 1000, 540, 1.1]], {}, () => OUT.island(t, {})); });
  shot(w('watched', 93) - .3, (lt, d, t) => { flat(lt, [[0, 900, 560, 1.0], [d, 1140, 540, 1.3]], {}, () => { P.hutInterior(t, lt, { map: false }); P.person2(t, 700, 1180, 170, CAST.victor, { back: true, mood: 'neutral' }); }); }, { tr: 'dip' });
  shot(w('legend', 93) - .2, (lt, d, t) => { flat(lt, [[0, 1100, 560, 1.8], [d, 1100, 580, 2.4]], { hits: [.2] }, () => P.hutInterior(t, lt, { map: false })); }); fx(w('legend', 93), 'hit', -6);
  shot(w('man', 93, 1) - .2, (lt, d, t) => UIX.rewardCounter(t, lt, { steps: [{ at: .2, v: 20000000 }] }), { tr: 'flash' });
  shot(w('wanted', 93) - .2, (lt, d, t) => { P.hutInterior(t, 0, { map: false, tv: false }); const k = clamp(lt / 1.6); P.person2(t, 960, 1180, 190, CAST.victor, { mood: 'determined', armR: [-1.5, -1.6 * k], armL: [-1.4, -1.4 * k], look: [20, 6] }); glow(960, 760, 360 * k + 40, '#ffb050', .3); }); fx(w('wanted', 93), 'clank', -8);

  // ================= 94: остров Виктора =================
  shot(P0(94) - .2, (lt, d, t) => { flat(lt, [[0, 900, 600, 1.0], [d, 840, 560, 1.12]], {}, () => P.smokehouse(t, lt, {})); }, { tr: 'whip', dir: -1 }); fx(P0(94), 'fire', -12);
  shot(w('flag', 94) - .3, (lt, d, t) => P.flagClose(t, lt), { tr: 'whip', dir: 1 }); fx(w('flag', 94), 'flap', -8);
  shot(w('radio', 94) - .3, (lt, d, t) => { flat(lt, [[0, 1360, 620, 2.2], [d, 1360, 640, 2.5]], {}, () => P.hutInterior(t, lt, { map: false, radio: 1 })); }); fx(w('radio', 94), 'static', -8); fx(w('radio', 94) + 1, 'radio', -10);
  shot(w('listens', 94) - .3, (lt, d, t) => { P.hutInterior(t, lt, { map: false, radio: 1 }); P.person2(t, 1000, 1200, 190, CAST.victor, { mood: 'neutral', tilt: .08, look: [30, 0] }); dim(.2); });
  shot(w('plan', 94) - .3, (lt, d, t) => { flat(lt, [[0, 700, 480, 1.4], [d, 640, 440, 1.7]], {}, () => { P.hutInterior(t, lt, { map: true, mapAt: .2, tv: false }); }); }); fx(w('plan', 94) + .3, 'click', -6); fx(w('plan', 94) + 1, 'click', -6);

  // ================= 95: Виктор = источник =================
  shot(P0(95) - .2, (lt, d, t) => UIX.phoneScreen(t, lt, { title: 'Unknown', dark: true, buzz: true, msgs: [{ from: 'unknown', text: 'I know what you are.', at: .4 }, { from: 'unknown', text: 'You ate beans at noon.', at: 1.4 }] })); fx(P0(95), 'buzz', -6);
  shot(w('paid', 95) - .3, (lt, d, t) => { flat(lt, [[0, 960, 600, 1.0], [d, 960, 600, 1.1]], {}, () => P.carDeal(t, lt, {})); sepia(.5); dim(.15); }, { tr: 'whip', dir: 1 }); fx(w('paid', 95), 'wind', -8);
  shot(w('got', 95) - .3, (lt, d, t) => { flat(lt, [[0, 960, 600, 1.1], [d, 1100, 600, 1.0]], { hand: 3 }, () => P.carDeal(t, lt + 1, {})); sepia(.5); });
  shot(w('months', 95) - .3, (lt, d, t) => { const c = S.c; c.fillStyle = '#0a0c10'; c.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { const k = clamp((lt - i * .35) / .5), x = 330 + i * 300; c.save(); c.translate(x, 540); c.rotate((i - 2) * .06); c.scale(k, k); c.fillStyle = '#f4f2ee'; c.strokeStyle = '#16181d'; c.lineWidth = 6; c.fillRect(-120, -160, 240, 320); c.strokeRect(-120, -160, 240, 320); c.fillStyle = '#c8312b'; c.fillRect(-120, -160, 240, 70); c.restore(); }
    pill(t, 0, 1e9, 960, 860, 'MONTHS BEFORE YOU MET', { bg: '#3a3d44', size: 70 }); });
  fx(w('months', 95), 'flap', -8);
  shot(w('took', 95) - .3, (lt, d, t) => { flat(lt, [[0, 960, 640, 1.1], [d, 960, 640, 1.3]], {}, () => { P.porchClose(t, lt, { wind: 0, lena: { mood: 'worried', armR: [.2, .2] }, y: 1330 }); }); sepia(.5); });
  shot(w('love', 95) - .3, (lt, d, t) => { const c = S.c; c.fillStyle = '#10141a'; c.fillRect(0, 0, W, H); glow(960, 520, 700, '#ff6a8a', .15); hero(960, 1250, 160, { view: 'front', mood: 'neutral', lamp: false });
    const k = clamp((lt - .4) / 1.2), x = 960, y = 540; c.strokeStyle = `rgba(255,50,60,${.9 * (1 - k)})`; c.lineWidth = 8; ell(x, y, 300 - 120 * (1 - k) * 0 + 200 * k * 0, 300); c.stroke(); line(x - 380, y, x + 380, y, c.strokeStyle, 4); line(x, y - 380, x, y + 380, c.strokeStyle, 4);
    const hs = spring(lt, 1.0, 3, .4); c.save(); c.translate(x, y + 260); c.scale(hs * 6, hs * 6); c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-26, -8, -14, -26, 0, -12); c.bezierCurveTo(14, -26, 26, -8, 0, 10); c.fill(); c.restore(); }); fx(w('love', 95) + .6, 'pop', -6);

  // ================= 96: «There can only be one.» =================
  fx(P0(96) - .2, 'amb:dark');
  shot(P0(96) - .2, (lt, d, t) => P.voiceMsg(t, lt, { name: 'VICTOR', prog: .85 + clamp(lt / 6) * .13, flat: lt > 1.5 && lt < 3, amp: .6 })); fx(w('click', 96), 'click', -4);
  shot(w('nothing', 96) - .3, (lt, d, t) => face(t, lt, d, t2 => { P.hutInterior(t2, 3, { map: false, tv: false }); dim(.45); }, CAST.victor, { O: CAST.victor, mood: 'neutral', s0: 1.0, s1: 1.25 }), { tr: 'dip' });
  fx(w('can', 96) - .8, 'mus', 0); fx(w('can', 96) - .8, 'amb:none');
  shot(w('can', 96) - .8, (lt, d, t) => { const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.1]], { hand: 0 }, () => { const k = spring(lt, 1.0, 2.6, .5); outlined('THERE CAN', W / 2, 400, 170, { scale: .6 + .4 * k, alpha: clamp((lt - 1.0) * 10) }); outlined('ONLY BE ONE.', W / 2, 600, 190, { fill: UI.hot, scale: .6 + .4 * spring(lt, 1.5, 2.6, .5), alpha: clamp((lt - 1.5) * 10) }); }); });
  fx(w('can', 96), 'hit', 0); fx(w('one', 96, 0), 'hit', -2);
  shot(w('ends', 96) - .2, (lt, d, t) => UIX.phoneScreen(t, lt, { title: 'Unknown', dark: true, msgs: [{ from: 'unknown', text: 'Voice message ended', at: .3 }] })); fx(w('ends', 96), 'click', -6);
  fx(w('quiet', 96) - .2, 'mus', .15); fx(w('quiet', 96) - .2, 'amb:hall');
  shot(w('quiet', 96) - .3, (lt, d, t) => lab(t, lt, d, { a: { x: 0, y: 190, z: -330, f: 1000 }, b: { x: 0, y: 188, z: -200, f: 1100 }, hero: { x: -100, z: 300, mood: 'worried' }, opts: { lights: .5 + .5 * (Math.sin(t * 17) > .6 ? .4 : 1) } }), { tr: 'dip' });

  // ================= 97: Лена входит =================
  shot(P0(97) - .2, (lt, d, t) => lab(t, lt, d, { a: { x: 0, y: 150, z: -300, f: 1000 }, b: { x: 0, y: 150, z: -240, f: 1050 }, hero: { x: -140, z: 220 }, sci: { x: 70, z: 360, mood: 'worried' }, opts: {} })); fx(P0(97) + .6, 'door', -4);
  shot(w('walks', 97) - .3, (lt, d, t) => lab(t, lt, d, { a: { x: 0, y: 150, z: -300, f: 1000 }, b: { x: 0, y: 150, z: -150, f: 1150 }, hero: { x: -140, z: 220 }, lena: { x: 130, z: lerp(860, 600, eOut(clamp(lt / 2.5))), mood: 'tired', facing: 1 }, bruise: 1 }), { tr: 'flash' });
  shot(w('bruise', 97) - .4, (lt, d, t) => lab(t, lt, d, { a: { x: 0, y: 140, z: 160, f: 1400 }, b: { x: 0, y: 140, z: 230, f: 1700 }, lena: { x: 130, z: lerp(620, 520, eOut(clamp(lt / 2.2))), mood: 'tired', facing: 1 }, bruise: 1 }));
  for (let i = 0; i < 4; i++) fx(w('walks', 97) + i * .6, 'step', -6); fx(w('walks', 97), 'hit', -6);
  shot(w('sim', 97, 0) - .3, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.15]], {}, () => P.simHands(t, lt + .6, {})); }); fx(w('sim', 97, 0), 'click', -4);
  shot(w('coordinates', 97) - .3, (lt, d, t) => P.coordMap(t, lt, {}), { tr: 'flash' }); fx(w('coordinates', 97), 'beep', -8);

  // ================= 98: «I lied to you for a year» =================
  shot(P0(98) - .2, (lt, d, t) => face(t, lt, d, bgLab, CAST.lena, { O: CAST.lena, mood: 'tired', s1: 1.15, look: [0, 0], bruise: 1 }));
  shot(w('only', 98) - .3, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.1]], {}, () => P.simHands(t, lt + 1.2, {})); });
  shot(w('now', 98) - .2, (lt, d, t) => face(t, lt, d, bgLab, 'hero', { mood: 'neutral', look: [0, 0], s1: 1.2 }));

  // ================= 99: 41 человек на острове =================
  resAt(P0(99) + .1, { men: 42 });
  shot(P0(99) - .2, (lt, d, t) => { flat(lt, [[0, 900, 560, 1.0], [d, 1000, 560, 1.2]], {}, () => { const r = OUT.island(t, {}); for (let i = 0; i < 18; i++) { const x = -14 + rnd(i, 1) * 8, D = 9 + rnd(i, 2) * 10, p = r.cm.P(x, 1.35, D); P.person2(t, p[0], p[1], 36 * r.cm.s(D), CAST.victor, { facing: 1, mood: 'neutral', i, top: null }); } }); pill(t, .4, 1e9, 960, 170, '41 MEN', { bg: '#2a3a5a', size: 90 }); });
  shot(w('proof', 99) - .2, (lt, d, t) => P.linksMap(t, lt, {}), { tr: 'flash' });
  shot(w('war', 99) - .4, (lt, d, t) => { flat(lt, [[0, 960, 560, 1.0], [d, 960, 560, 1.1]], {}, () => { OUT.island(t, {}); for (let i = 0; i < 2; i++) { const a = t * .6 + i * 3, x = 960 + Math.cos(a) * 560, y = 260 + Math.sin(a) * 60 + i * 60, s = 1 - i * .25; heli(x, y, s, t, Math.sin(a) < 0 ? 1 : -1); beam(t, x, y + 30 * s, Math.PI / 2 + (i ? -.3 : .3), 600 * s, .13, { a: .35, color: '255,255,230', motesN: 10 }); } }); }); fx(w('war', 99), 'jet', -10); fx(w('war', 99), 'flap', -6);

  // ================= 100: выбор =================
  shot(P0(100) - .2, (lt, d, t) => lab(t, lt, d, { a: LM, b: { x: -30, y: 140, z: 120, f: 1500 }, hero: { x: -60, z: 240, mood: 'worried' }, lena: { x: 160, z: 520, mood: 'worried' }, bruise: 1 }));
  shot(w('tell', 100) - .3, (lt, d, t) => P.pathsChoice(t, lt, {}), { tr: 'flash' }); fx(w('tell', 100), 'hit', -6); fx(w('tell', 100) + .4, 'shutter', -6);
  shot(w('but', 100) - .3, (lt, d, t) => face(t, lt, d, bgLab, CAST.lena, { O: CAST.lena, mood: 'worried', s1: 1.12, bruise: 1 })); fx(w('but', 100), 'riser', -8, 2);

  // ================= 101: вопрос и финальная карточка =================
  shot(P0(101) - .2, (lt, d, t) => { const c = S.c; face(t, lt, d, bgLab, 'hero', { mood: 'worried', s1: 1.1 }); });
  fx(w('expose', 101) - .1, 'ping', -6);
  const endT = w('tell', 101, 0) - .15;
  resAt(endT, null); fx(endT, 'mus', .4);
  shot(endT, (lt, d, t) => P.endCard(t, lt, {}), { tr: 'dip' });
}
const line = (x0, y0, x1, y1, col, w) => { const c = S.c; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
function vgrad0() { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a4650'); g.addColorStop(1, '#1a2026'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function mitt2(t) { const c = S.c; c.fillStyle = '#e8eef0'; c.fillRect(0, 900, W, 180); }
const T0 = (s, lt) => outlined(s, W / 2, 200, 120, { fill: '#fff', alpha: .0 + clamp((lt - .6) * 3) * (1 - clamp((lt - 1.6) * 3)) });
function heli(x, y, s, t, dir) { const c = S.c; c.save(); c.translate(x, y); c.scale(s * dir, s); c.fillStyle = '#20242a'; c.strokeStyle = '#000'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 70, 34, 0, 0, TAU); c.fill(); c.stroke(); c.fillRect(60, -8, 110, 12); c.fillStyle = '#6a8aa0'; c.beginPath(); c.ellipse(-24, -4, 28, 18, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(200,200,210,.35)'; ell(0, -40, 140, 8); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); c.moveTo(-100 * Math.cos(t * 40), -40); c.lineTo(100 * Math.cos(t * 40), -40); c.stroke(); c.beginPath(); c.moveTo(-60, 44); c.lineTo(60, 44); c.stroke(); c.restore(); }
