// Часть 1 (абзацы 0–29): крючок, первые 6 минут. Тайминги — только через A()/P0()/PE()/AT(). Правила кадра: engine2/RULES.md.
import { W, H, TAU, S, clamp, lerp, eIO, eOut, eIn, rnd, noise1, spring, ell, rr, rgba, mixC, glow, darkness, contactShadow, sparks, shards, snow, motes, beam,
  flat, pan, push, hero, handPos, outlined, pill, UI, card, stage, DOUT, DIN, DUI, DC } from './kit.js';
import * as P from './props1.js';
import { DCAST } from '../../engine2/dark_cast.js';

const NUR = (t, o = {}) => DOUT.nursery(t, { lit: 1, sky: 'black', ...o });
const AC = (who, X, D, o = {}) => ({ who, X, D, ...o });
const NP = (X, D) => [960 + (X - 6) * 1000 / D, 330 + 12000 / D];          // экранная точка ног в nursery
// лёгкая трава вместо снега (до абзаца 16): умножение на зелёный, y0 — горизонт
const grass = (y0, k = 1) => { const c = S.c; c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, y0, 0, H); g.addColorStop(0, `rgba(150,170,110,${k})`); g.addColorStop(1, `rgba(90,120,70,${k})`); c.fillStyle = g; c.fillRect(0, y0, W, H - y0); c.restore(); };
const GA = (list, y0, k = 1) => (st, cm, make) => { st.add(9999, () => grass(y0, k), { kind: 'tint', small: 1 });
  if (typeof list === 'function') list(st, cm, make); else for (const a of list || []) { const p = cm.P(a.X ?? 0, 0, a.D); st.add(a.D, make(a), { kind: 'person', x: p[0], y: p[1], s: cm.s(a.D) }); } };
// крупный план героя на ночном фоне (глаза ~ 1/3 от верха)
const face = (lt, d, t, o = {}) => flat(lt, o.ks || push(d, 960, 540, 1, 1.06), { hits: o.hits, shakes: o.shakes, hand: o.hand ?? 4 }, () => {
  (o.bg || P.nightBg)(t, o.bgo); DC.heroD(960 + (o.dx || 0), o.y ?? 1290, o.R ?? 170, { view: 'front', mood: 'worried', lamp: true, light: 1, ...o.h });
  if (o.over) o.over(lt, t); });
const cam = (lt, d, ks, o, draw) => flat(lt, ks, o || {}, draw);
const talk = (t, on = true) => on && Math.sin(t * 11) > -.2 ? 'open' : null;
const bust = (who, lt, d, t, o = {}) => flat(lt, o.ks || push(d, 960, 540, 1, 1.07), { hits: o.hits, hand: 4 }, () => {
  (o.bg || P.nightBg)(t, o.bgo); DC.bust(who, 960 + (o.dx || 0), o.y ?? 620, o.s ?? 6.2, { mouth: talk(t, o.talk), mood: o.mood, look: o.look, ...o.b }); if (o.over) o.over(lt, t); });
// кусочно-линейное время графики: pts [[реальное t, локальное]], дальше шаг 1:1
const warp = (t, pts) => { if (t <= pts[0][0]) return pts[0][1] - (pts[0][0] - t); for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return lerp(a[1], b[1], (t - a[0]) / Math.max(.01, b[0] - a[0])); } const l = pts[pts.length - 1]; return l[1] + (t - l[0]); };
const ramp = (t, a, b) => clamp((t - a) / Math.max(.01, b - a));
// карточка перед абзацем n: начинается в PE(n-1)+.2 и идёт до P0(n); HUD на время карточки скрыт
function dayCardAt(X, n, top, big, sub) {
  const { P0, PE, shot, noSubAt, fx, resAt } = X, a = PE(n - 1) + .2;
  shot(a, (lt, d, t) => card(t, lt, d, top, big, sub)); noSubAt(a, P0(n)); resAt(a, null); fx(a, 'stamp', -4); fx(a + .1, 'rumble', -10);
}
// вставка-окно с инфографикой поверх кадра
const inset = (x, y, w, h, fn) => { const c = S.c, k = w / W; c.save(); c.fillStyle = 'rgba(0,0,0,.5)'; rr(x + 10, y + 14, w, h, 22); c.fill(); c.beginPath(); c.roundRect(x, y, w, h, 22); c.clip(); c.translate(x, y); c.scale(k, h / H); fn(); c.restore();
  c.save(); c.strokeStyle = '#e8eaf0'; c.lineWidth = 6; c.beginPath(); c.roundRect(x, y, w, h, 22); c.stroke(); c.restore(); };

// пепел в небе: тёмная пелена и серые хлопья (k 0..1)
const c_ash = (t, k) => { const c = S.c; c.fillStyle = `rgba(26,18,14,${.5 * k})`; c.fillRect(0, 0, W, H); snow(t, { n: Math.round(70 * k), a: .55 * k, seed: 11, wind: 14, speed: 40, size: 3 }); };

export function part1(X) {
  const { A, P0, PE, AT, fx, shot, resAt, noSubAt } = X;
  const p = P0;
  const sh = (t0, fn, o) => { console.log('SHOT ' + t0.toFixed(2)); shot(t0, (lt, d, t) => fn(lt, d, t, a => a - t0), o); };

  // ================= 0. Часы: 8 → 9 → 10 (первые 14 с: смена плана каждые 1–2.5 с) =================
  fx(0.1, 'amb:wind'); fx(0.1, 'mus', .45);
  sh(0, (lt, d, t) => cam(lt, d, push(d, 1000, 620, 1.0, 1.12), { hand: 4 }, () => NUR(t, { actors: [AC('hero', 3, 18.5, { facing: 1, lamp: true, look: [0, -.3] })] })));
  sh(A('dark', 0) - .2, (lt, d, t) => face(lt, d, t, { h: { mood: 'worried', look: [0, -.9], tilt: -.05 }, bgo: { warm: .1 } }), { tr: 'whip', dir: 1 });
  fx(A('check', 0), 'click', -6);
  sh(A('watch', 0) - .25, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.0, 1.05), { hits: [.05] }, () => P.watchClose(t, { hh: 7, mm: 58, tick: lt })), { tr: 'whip', dir: -1 });
  fx(A('three', 0), 'tick', -8);
  sh(A('three', 0) - .1, (lt, d, t) => { const [hx, hy] = NP(4, 19); cam(lt, d, [[0, hx + 40, hy - 40, 3.2], [d, hx - 40, hy - 60, 3.8]], { hand: 5 }, () => NUR(t, { actors: [AC('hero', 4, 19, { facing: 1, lamp: true, armL: [-.2, 1.6] })] })); });
  fx(A('eight', 0), 'tick', -4); fx(A('nine', 0), 'tick', -4); fx(A('ten', 0), 'tick', -4);
  sh(A('eight', 0) - .12, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.04, 1.0), { hits: [.03] }, () => P.watchClose(t, { hh: 8, mm: 0, tick: lt })), { tr: 'whip', dir: 1 });
  sh(A('nine', 0) - .12, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.04, 1.0), { hits: [.03] }, () => P.watchClose(t, { hh: 9, mm: 0, tick: lt })), { tr: 'whip', dir: 1 });
  sh(A('ten', 0) - .12, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.04, 1.0), { hits: [.03] }, () => P.watchClose(t, { hh: 10, mm: 0, tick: lt })), { tr: 'whip', dir: 1 });
  fx(A('stays', 0), 'riser', -12);
  sh(A('sky', 0) - .15, (lt, d, t) => cam(lt, d, [[0, 960, 620, 1.0], [d, 960, 150, 1.25]], { hand: 3 }, () => NUR(t, { actors: [AC('hero', 3, 19, { facing: 1, lamp: true, look: [0, -.4] })] })), { tr: 'dip' });
  sh(A('sun', 0) - .1, (lt, d, t) => face(lt, d, t, { h: { mood: 'neutral', look: [.3, -1.1], tilt: .08 }, bgo: { col: '#6a3a1a', ga: .12 }, dx: -120 }));
  sh(A('just', 0) - .15, (lt, d, t) => face(lt, d, t, { h: { mood: 'tired', look: [0, 0] }, ks: push(d, 1080, 430, 1.5, 1.7), hits: [.5], dx: 120 }));
  fx(A('never', 0), 'hit', -8);

  // ================= 1. Холод и единственный свет =================
  sh(p(1) - .1, (lt, d, t) => DUI.thermo(lt + 1.4, { temps: [-20, -20, -20] }), { tr: 'flash' });
  fx(p(1), 'amb:wind'); fx(p(1) + 1, 'wind', -8);
  sh(A('think', 1) - .1, (lt, d, t) => face(lt, d, t, { h: { mood: 'scared', look: [0, .1] }, hits: [.3], bgo: { col: '#4a7aa0', ga: .2 }, ks: push(d, 960, 540, 1.0, 1.12) }), { tr: 'whip', dir: -1 });
  sh(A("you're", 1) - .15, (lt, d, t) => face(lt, d, t, { h: { mood: 'determined', look: [-.4, 0] }, ks: pan(d, 880, 1040, 540, 1.1, 1.1), dx: 100 }));
  fx(A("you're", 1), 'hit', -8);
  sh(A('survive', 1) - .4, (lt, d, t) => { const [hx, hy] = NP(3, 18.5); cam(lt, d, [[0, hx + 300, hy - 120, 2.0], [d, hx + 60, hy - 100, 2.6]], { hand: 5 }, () => NUR(t, { actors: [AC('hero', 3, 18.5, { facing: 1, lamp: true, mood: 'tired' })] })); });
  sh(A('what', 1) - .1, (lt, d, t) => cam(lt, d, [[0, 1000, 620, 1.9], [d, 960, 540, 1.0]], { hand: 4 }, () => NUR(t, { actors: [AC('hero', 3, 19, { facing: 1, lamp: true })] })), { tr: 'dip' });
  sh(A('light', 1) - .6, (lt, d, t) => { cam(lt, d, push(d, 960, 500, 1.0, 1.0), { hand: 2 }, () => { DOUT.townFromHill(t, { blackout: 1, sky: 'black' }); glow(1100, 520, 80 + 12 * Math.sin(t * 3), '#ffd8f0', .55 * eOut(clamp(lt / .8))); });
    pill(t, A('fifty', 1) - .1, 1e9, 960, 170, '50 MILES OF DARK', { bg: '#101828', size: 74, rot: -.02 }); });

  // ================= 2. Свет — обещание; лопата =================
  fx(p(2), 'mus', .5);
  sh(p(2) - .1, (lt, d, t) => cam(lt, d, push(d, 1010, 560, 1.0, 1.22), { hand: 3 }, () => NUR(t, { actors: [AC('hero', 3, 19, { facing: 1, lamp: true })] })), { tr: 'dip' });
  fx(A('everyone', 2), 'heartbeat', -6);
  const LAN = [[-5, 16.8, 2, 1, 'R'], [-2, 17.2, 0, 1], [1, 16.7, 1, 1, 'L'], [4, 17.4, 3, -1], [8, 16.9, 2, -1], [-8, 17.5, 1, 1]];
  const lantern = (o = {}) => LAN.map(([X, D, i, f, lamp]) => AC('lantern', X, D, { i, facing: f, lamp, ...o }));
  sh(A('everyone', 2) - .25, (lt, d, t) => cam(lt, d, pan(d, 1000, 760, 900, 2.6, 2.2), { hand: 4 }, () => NUR(t, { actors: lantern() })), { tr: 'whip', dir: -1 });
  sh(A('wants', 2) - .3, (lt, d, t) => cam(lt, d, pan(d, 800, 1250, 920, 3.0, 2.7), { hand: 4 }, () => NUR(t, { actors: lantern() })));
  fx(A('year', 2), 'riser', -8);
  sh(A('year', 2) - .35, (lt, d, t) => { cam(lt, d, push(d, 960, 540, 1.0, 1.1), { hits: [.05] }, () => P.nightBg(t, { top: '#000', bot: '#06080e', ga: .05, snow: false })); P.stamp(t, lt, 'YEAR TWO', { d, y: 540, size: 200 }); }, { tr: 'whip', dir: 1 });
  fx(A('shovel', 2), 'whoosh', -6);
  sh(A('shovel', 2) - .15, (lt, d, t) => DIN.greenhouse(lt, { lamps: 12, plants: 'mixed', wrap: .6, frost: .3, smash: [{ i: 0, t0: .35 }, { i: 2, t0: .8 }, { i: 4, t0: 1.1 }, { i: 1, t0: 1.35 }],
    actors: st => DIN.heroAt3(0, 520, { st, view: 'back', mood: 'determined', armR: [2.6 - Math.min(lt, 1.2) * 1.1, .4] }) }), { tr: 'flash' });
  for (const dt of [.45, .9, 1.2, 1.45]) fx(A('shovel', 2) + dt, 'glass', -2); fx(A('shovel', 2) + 1.6, 'powerdown', -4);
  sh(A('lamp', 2) + .15, (lt, d, t) => DIN.greenhouse(lt, { lamps: 0, plants: 'tomato', state: 'frozen', frost: .9, view: 'wide', actors: st => DIN.heroAt3(0, 500, { st, view: 'back', mood: 'determined', lamp: true }) }));
  sh(A('purpose', 2) - .25, (lt, d, t) => face(lt, d, t, { h: { mood: 'determined', look: [0, 0] }, bgo: { top: '#000', bot: '#06080e', ga: .05 }, ks: push(d, 960, 540, 1.08, 1.22) }));
  fx(A('purpose', 2), 'hit', -6);
  sh(A('smartest', 2) - .3, (lt, d, t) => face(lt, d, t, { h: { mood: 'determined', look: [0, 0], lamp: true }, ks: push(d, 960, 560, 1.0, 1.12), bgo: { col: '#ff9a4a', ga: .1 } }));

  // ================= 3. Вышка и SOS =================
  sh(p(3) - .1, (lt, d, t) => cam(lt, d, push(d, 960, 560, 1.0, 1.2), { hand: 3 }, () => DOUT.tower(t, { far: 1, sosT: lt + 2.4 })), { tr: 'dip' });
  fx(A('twelve', 3), 'ping', -6);
  sh(A('twelve', 3) - .2, (lt, d, t) => { cam(lt, d, push(d, 960, 560, 1.0, 1.1), { hand: 3 }, () => DOUT.tower(t, { far: 1, sosT: lt + 2.5 })); P.stamp(t, lt, '9:12', { d, y: 220, size: 170, fill: '#ffd23f' }); });
  fx(A('radio', 3), 'radio', -6);
  sh(A('dead', 3) - .2, (lt, d, t) => cam(lt, d, [[0, 1180, 380, 2.6], [d, 1180, 320, 3.2]], { hand: 3 }, () => DOUT.tower(t, { far: 1, sosT: lt + 2.4 })), { tr: 'whip', dir: -1 });
  sh(A('help', 3) - .3, (lt, d, t) => { cam(lt, d, push(d, 1180, 400, 2.4, 2.6), { hand: 3 }, () => DOUT.tower(t, { far: 1, sosT: lt + 2.45 })); inset(1060, 70, 760, 428, () => DUI.morse(lt, { t0: .1 })); });
  fx(A('seven', 3), 'riser', -10);
  sh(A('seven', 3) - .3, (lt, d, t) => { const yr = 1 + Math.min(6, Math.floor(lt / .24)); cam(lt, d, push(d, 960, 540, 1.0, 1.08), { hand: 3 }, () => DOUT.tower(t, { far: 1, sosT: lt + 2.4 }));
    DUI.hudDark(t, { year: yr, changed: { year: t - (lt % .24) } }); P.stamp(t, lt, 'SEVEN YEARS', { d, y: 330, size: 130, fill: '#ff8a5a' }); }, { tr: 'whip', dir: 1 });
  fx(A('climb', 3), 'steps', -6);
  sh(A('climb', 3) - .3, (lt, d, t) => cam(lt, d, [[0, 960, 900, 1.0], [d, 1000, 300, 1.0]], { hand: 4 }, () => { DOUT.tower(t, { base: 1 }); P.climber(t, lt); }), { tr: 'dip' });
  fx(A("who's", 3), 'heartbeat', -3);
  sh(A('find', 3) - .1, (lt, d, t) => face(lt, d, t, { h: { mood: 'scared', look: [.2, -.9] }, bgo: { col: '#8a2a18', ga: .12 }, ks: push(d, 960, 540, 1.0, 1.2),
    over: (l, tt) => outlined('?', 1500, 380, 360, { fill: '#ffd23f', scale: .8 + .2 * spring(tt, A("who's", 3), 3, .4), alpha: clamp((tt - A("who's", 3)) * 6) }) }));

  // ================= 4. DAY 0, закат, на который никто не смотрит =================
  dayCardAt(X, 4, 'THE DARK', 'DAY 0', 'A NORMAL TUESDAY');
  fx(p(4), 'amb:calm'); fx(p(4), 'mus', .35);
  const hw0 = ph => { const q = Math.sin(ph * TAU); return { legL: [q * .42, Math.max(0, -q) * .55], legR: [-q * .42, Math.max(0, q) * .55], armL: [-q * .35, -.25], armR: [q * .35, -.25] }; };
  const sunN = (t, o = {}) => NUR(t, { sky: 'sunset', lit: 0, snow: 0, snowN: 0, ...o, actors: GA(o.actors, 335) });
  sh(p(4) - .05, (lt, d, t) => cam(lt, d, pan(d, 1100, 900, 560, 1.12, 1.05), { hand: 4 }, () => sunN(t, { actors: [AC('hero', 2, 18.3, { facing: -1, lamp: false })] })), { tr: 'dip' });
  const sunT = (t, o = {}) => DOUT.town(t, { sky: 'sunset', power: 0, snowN: 0, police: false, ...o, actors: GA(o.actors, 470, .85) });
  const sunWalk = t => [{ X: -4 + ((t * .7) % 12), D: 9, i: 3, walk: t * .5, facing: 1 }, { X: 8 - ((t * .6) % 14), D: 10, i: 4, walk: t * .43, facing: -1 }, { X: -9 + ((t * .5) % 18), D: 12, i: 7, walk: t * .36, facing: 1 }];
  sh(A('sunset', 4) - .3, (lt, d, t) => cam(lt, d, pan(d, 1000, 800, 540, 1.15, 1.2), { hand: 4 }, () => sunT(t, { actors: (st, cm) => P.townPeople(st, cm, t, sunWalk(t)) })));
  sh(A('nobody', 4) - .3, (lt, d, t) => cam(lt, d, [[0, 900, 640, 1.5], [d, 1050, 640, 1.6]], { hand: 4 }, () => sunT(t, { actors: (st, cm, make) => { P.townPeople(st, cm, t, sunWalk(t).slice(0, 2)); st.add(6, make(AC('hero', -1.5 + lt * .25, 6, { facing: 1, lamp: false, mood: 'neutral', look: [0, .6], ...hw0(lt * .45) })), { kind: 'hero', x: 0, y: 0, s: 1 }); } })));
  fx(A('nobody', 4) - .5, 'tick', -12);

  // ================= 5. Ночная смена =================
  const hw = (ph) => { const s = Math.sin(ph * TAU); return { legL: [s * .42, Math.max(0, -s) * .55], legR: [-s * .42, Math.max(0, s) * .55], armL: [-s * .35, -.25], armR: [s * .35, -.25] }; };
  fx(p(5), 'amb:calm'); fx(p(5), 'mus', .35);
  sh(p(5) - .1, (lt, d, t) => DIN.greenhouse(lt, { lamps: 12, plants: 'mixed', wrap: .5, state: 'healthy',
    actors: st => DIN.heroAt3(0, 360 + lt * 70, { st, view: 'back', mood: 'neutral', ...hw(lt * .9) }) }), { tr: 'dip' });
  fx(p(5) + .8, 'step', -10); fx(p(5) + 1.4, 'step', -10); fx(p(5) + 2.0, 'step', -10);
  sh(A('four', 5) - .3, (lt, d, t) => cam(lt, d, pan(d, 1150, 900, 560, 1.05, 1.0), { hand: 4 }, () => { NUR(t, { litAll: 1, snow: 0, snowN: 0, sky: 'black', actors: GA([AC('hero', 5, 18.2, { facing: -1, lamp: true })], 335) }); }), { tr: 'whip', dir: 1 });
  sh(A('tomatoes', 5) - .25, (lt, d, t) => DIN.greenhouse(lt, { lamps: 12, view: 'low', plants: 'tomato', state: 'healthy', wrap: .5 }), { tr: 'whip', dir: -1 });
  sh(A('ten', 5) - .15, (lt, d, t) => DIN.greenhouse(lt, { lamps: 12, view: 'bed', plants: 'seedling', state: 'healthy', wrap: .5 }));
  fx(A('water', 5), 'pour', -8);
  sh(A('water', 5) - .3, (lt, d, t) => DIN.greenhouse(lt, { lamps: 12, plants: 'mixed', wrap: .5, actors: [{ X: 30, Z: 460, draw: pp => {
    hero(pp.x, pp.y, pp.R, { view: 'side', facing: 1, mood: 'neutral', armR: [1.55, .35], lamp: false });
    const hp = handPos(pp.R, 'side', 1, [1.55, .35], 1); P.waterCan(t, pp.x + hp[0], pp.y + hp[1], pp.R, { facing: 1, tilt: .45 + .08 * Math.sin(t * 2) }); } }] }), { tr: 'whip', dir: 1 });
  fx(A('check', 5), 'beep', -10);
  sh(A('heaters', 5) - .5, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.0, 1.08), { hits: [.1] }, () => P.thermostat(t, { v: 21 })), { tr: 'whip', dir: -1 });
  sh(A('dawn', 5) - .5, (lt, d, t) => cam(lt, d, pan(d, 800, 1200, 560, 1.15, 1.05), { hand: 4 }, () => { NUR(t, { litAll: 1, snow: 0, snowN: 0, sky: 'dawn', actors: GA([AC('hero', 4 + lt * .35, 18.2, { facing: 1, lamp: true, ...hw(lt * .8) })], 335) }); }), { tr: 'dip' });

  // ================= 6. Радио в углу =================
  fx(p(6), 'amb:calm');
  sh(p(6) - .1, (lt, d, t) => DIN.office(t, { radio: 1, curtain: 0, mug: 'cold', talk: .3 + .3 * Math.sin(t * 9), actors: st => DIN.heroAt3(-60, 250, { st, view: 'back', mood: 'neutral', lamp: false }) }), { tr: 'dip' });
  fx(A('radio', 6) - .5, 'radio', -10);
  sh(A('corner', 6) - .2, (lt, d, t) => cam(lt, d, pan(d, 800, 1000, 560, 1.25, 1.1), { hand: 3 }, () => DIN.office(t, { view: 'radio', radio: 1, mug: 'cold', talk: .5 + .5 * Math.sin(t * 12) })), { tr: 'whip', dir: -1 });
  sh(A('half', 6) - .5, (lt, d, t) => face(lt, d, t, { h: { mood: 'tired', look: [-.8, .2], lamp: false }, bg: (tt) => P.nightBg(tt, { warm: .35, wx: 300, wy: 600, snow: false }), dx: 100, ks: pan(d, 1000, 920, 540, 1.04, 1.04) }));

  // ================= 7. Новости: извержение =================
  fx(p(7) - .1, 'radio', -8); fx(p(7), 'static', -16);
  sh(p(7) - .15, (lt, d, t) => DIN.office(t, { view: 'radio', radio: 1, mug: 'cold', talk: .6 + .4 * Math.sin(t * 13) }));
  sh(A('forty', 7) - .6, (lt, d, t) => { cam(lt, d, push(d, 760, 640, 1.0, 1.3), { hand: 3 }, () => { DUI.globe(lt + .9, {}); });
    pill(t, A('forty', 7) - .1, 1e9, 560, 880, '40 KM HIGH', { bg: '#c0302a', size: 70, rot: -.04 }); }, { tr: 'whip', dir: 1 });
  fx(A('forty', 7), 'rumble', -8);
  sh(A('cloud', 7) - .2, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.0, 1.15), { hand: 3 }, () => DUI.globe(lt + 2.8, {})));
  sh(A('experts', 7) - .1, (lt, d, t) => face(lt, d, t, { h: { mood: 'neutral', look: [-.5, .1], lamp: false }, bg: (tt) => P.nightBg(tt, { warm: .35, wx: 300, wy: 600, snow: false }), dx: 120 }), { tr: 'whip', dir: -1 });
  sh(A('immediate', 7) - .2, (lt, d, t) => cam(lt, d, [[0, 1350, 640, 2.2], [d, 1330, 600, 2.6]], { hand: 3 }, () => DIN.office(t, { view: 'radio', radio: 1, mug: 'cold', talk: .5 + .5 * Math.sin(t * 12) })));

  // ================= 8. Все пожимают плечами =================
  sh(p(8) - .1, (lt, d, t) => cam(lt, d, push(d, 760, 600, 1.15, 1.3), { hand: 3 }, () => DUI.globe(lt + 5.2, {})), { tr: 'dip' });
  fx(A('shrugs', 8), 'pop', -8);
  sh(A('everyone', 8) - .2, (lt, d, t) => { const k = eOut(clamp((lt - .15) / .25)) * (1 - .9 * clamp((lt - 1.0) / .4)); face(lt, d, t, { h: { mood: 'neutral', look: [0, -.2], armL: [-.5 - k * .5, 1.4 * k], armR: [.5 + k * .5, -1.4 * k] }, bg: (tt) => P.nightBg(tt, { snow: false, col: '#6a8aaa', ga: .2 }), hits: [.15] }); }, { tr: 'whip', dir: 1 });
  sh(A("it's", 8) - .15, (lt, d, t) => cam(lt, d, [[0, 1000, 560, 1.0], [d, 640, 640, 1.6]], { hand: 3 }, () => DUI.globe(lt + 7.2, {})));
  fx(A('what', 8), 'ping', -8);
  sh(A('what', 8) - .3, (lt, d, t) => cam(lt, d, [[0, 900, 620, 2.0], [d, 960, 560, 1.0]], { hand: 4 }, () => { NUR(t, { sky: 'day', snow: 0, snowN: 0, litAll: 1, lit: .0, actors: GA([AC('hero', 3, 18.5, { facing: 1, lamp: false })], 335) }); }), { tr: 'dip' });

  // ================= 9. Тамбора =================
  fx(p(9), 'mus', .4);
  sh(p(9) - .1, (lt, d, t) => face(lt, d, t, { h: { mood: 'neutral', look: [0, 0], lamp: false }, bg: (tt) => P.nightBg(tt, { snow: false, col: '#8a6a3a', ga: .16 }), ks: push(d, 960, 540, 1.0, 1.1) }), { tr: 'dip' });
  sh(A('april', 9) - .4, (lt, d, t) => cam(lt, d, [[0, 960, 540, 1.0], [d * .6, 700, 560, 1.15], [d, 760, 900, 1.5]], { hand: 2 }, () => DUI.tambora(lt, { part: 'map' })), { tr: 'whip', dir: 1 });
  fx(A('exploded', 9), 'hit', -3); fx(A('exploded', 9), 'rumble', -4);
  sh(A('threw', 9) - .3, (lt, d, t) => cam(lt, d, [[0, 960, 640, 1.0], [d, 960, 220, 1.2]], { hand: 3 }, () => { const k = ramp(lt, .4, d - .3); NUR(t, { sky: 'day', skyMix: { to: 'black', k }, snow: 0, snowN: 0, lit: 0, actors: GA([], 335) });
    c_ash(t, k); }), { tr: 'dip' });
  sh(A('next', 9) - .5, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.0, 1.06), { hand: 2 }, () => DUI.tambora(lt * .8, { part: 'year' })), { tr: 'whip', dir: 1 });

  // ================= 10. 1816: год без лета =================
  fx(p(10) + 3.0, 'wind', -10);
  sh(A('june', 10) - .5, (lt, d, t) => { cam(lt, d, push(d, 960, 540, 1.0, 1.1), { hand: 2 }, () => P.summerSnow(t)); pill(t, A('new', 10) - .3, 1e9, 960, 150, 'NEW ENGLAND, JUNE 1816', { bg: '#2a5a9a', size: 64, rot: -.02 }); }, { tr: 'whip', dir: -1 });
  fx(A('snowed', 10), 'sparkle', -8);
  sh(A('crops', 10) - .3, (lt, d, t) => cam(lt, d, push(d, 960, 560, 1.0, 1.12), { hand: 3 }, () => P.fieldFrost(t, { k: ramp(lt, .3, d - .4) })), { tr: 'whip', dir: 1 });
  sh(A('switzerland', 10) - .3, (lt, d, t) => { cam(lt, d, push(d, 960, 540, 1.0, 1.1), { hand: 3 }, () => P.rainWindow(t)); pill(t, A('switzerland', 10) - .1, 1e9, 960, 180, 'SWITZERLAND', { bg: '#c0302a', size: 64, rot: .02 }); }, { tr: 'whip', dir: -1 });
  fx(A('switzerland', 10), 'amb:night'); fx(A('rained', 10), 'wind', -6);
  sh(A('writer', 10) - .3, (lt, d, t) => { cam(lt, d, [[0, 1500, 800, 1.7], [d, 1400, 740, 1.4]], { hand: 3 }, () => P.rainWindow(t)); pill(t, A('mary', 10) - .1, 1e9, 520, 760, 'MARY SHELLEY, 18', { bg: '#6a3a8a', size: 58, rot: -.03 }); });
  fx(A('frankenstein', 10), 'hit', -4);
  sh(A('wrote', 10) - .4, (lt, d, t) => cam(lt, d, push(d, 800, 540, 1.0, 1.1), { hits: [A('frankenstein', 10) - A('wrote', 10) + .4], hand: 2 }, () => DUI.tambora(lt, { part: 'book' })), { tr: 'whip', dir: 1 });

  // ================= 11. Что — «what if», что — реальность =================
  sh(p(11) - .1, (lt, d, t) => cam(lt, d, [[0, 960, 700, 1.0], [d, 960, 120, 1.25]], { hand: 3 }, () => { NUR(t, { sky: 'black', actors: [AC('hero', 3, 19, { facing: 1, lamp: true, look: [0, -.4] })] }); }), { tr: 'dip' });
  fx(A('black', 11), 'riser', -8); fx(A('years', 11), 'hit', -6);
  sh(A('ten', 11) - .1, (lt, d, t) => { cam(lt, d, push(d, 960, 540, 1.0, 1.06), { hits: [.05] }, () => P.nightBg(t, { top: '#000', bot: '#05070d', ga: .05 })); P.stamp(t, lt, '10 YEARS', { d, y: 520, size: 230, fill: '#ff8a5a' }); }, { tr: 'whip', dir: 1 });
  fx(A('what', 11), 'pop', -6);
  sh(A('what', 11) - .3, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.0, 1.04), { hits: [.05] }, () => P.versus(t, { a: ramp(lt, .1, .5), b: ramp(t, A('everything', 11) - .1, A('everything', 11) + .4), t0: .1 })), { tr: 'whip', dir: -1 });
  fx(A('everything', 11), 'pop', -6);

  // ================= 12. DAY 1: закат на мосту =================
  dayCardAt(X, 12, 'THE DARK', 'DAY 1', 'THE SUN IS GONE');
  resAt(p(12), { day: 1, temp: 16, lamps: 12, people: 2 });
  fx(p(12), 'amb:crowd'); fx(p(12), 'mus', .4);
  const bsky = t => { const tp = A('purple', 12), tb = A('strange', 12); return t < tp + .3 ? { sky: 'sunset', skyMix: { to: 'purple', k: ramp(t, tp - .9, tp + .3) } } : { sky: 'purple', skyMix: { to: 'brown', k: ramp(t, tb - .9, tb + .5) } }; };
  sh(p(12) - .05, (lt, d, t) => cam(lt, d, push(d, 960, 560, 1.0, 1.12), { hand: 3 }, () => DOUT.bridge(t, { ...bsky(t), people: 12 })), { tr: 'dip' });
  sh(A('beautiful', 12) - .4, (lt, d, t) => cam(lt, d, [[0, 700, 700, 1.1], [d, 700, 420, 1.7]], { hand: 3 }, () => DOUT.bridge(t, { ...bsky(t), people: 12 })), { tr: 'whip', dir: 1 });
  sh(A('purple', 12) - .35, (lt, d, t) => cam(lt, d, pan(d, 1250, 800, 380, 1.5, 1.35), { hand: 3 }, () => DOUT.bridge(t, { ...bsky(t), people: 12 })));
  sh(A('strange', 12) - .4, (lt, d, t) => cam(lt, d, pan(d, 900, 1250, 700, 1.6, 1.6), { hand: 4 }, () => DOUT.bridge(t, { ...bsky(t), people: 18 })), { tr: 'whip', dir: -1 });
  for (const k of [0, 1, 2, 3]) fx(A('photos', 12) - 1.2 + k * .4, 'shutter', -9);
  sh(A('stop', 12) - .2, (lt, d, t) => cam(lt, d, [[0, 700, 820, 2.2], [d, 1000, 780, 2.0]], { hand: 5 }, () => DOUT.bridge(t, { ...bsky(t), people: 22 })), { tr: 'whip', dir: 1 });

  // ================= 13. DAY 2: тусклое оранжевое солнце =================
  resAt(p(13), { day: 2, temp: 12 });
  const orN = (t, o = {}) => NUR(t, { sky: 'orangeSun', lit: 1, snow: 0, snowN: 0, ...o, actors: GA(o.actors, 335) });
  sh(p(13) - .05, (lt, d, t) => { cam(lt, d, pan(d, 800, 1050, 560, 1.15, 1.05), { hand: 4 }, () => orN(t, { actors: [AC('hero', 3, 18.6, { facing: 1, lamp: false })] })); P.stamp(t, lt, 'DAY 2', { d: 2.2, y: 260, size: 170 }); }, { tr: 'dip' });
  fx(p(13), 'stamp', -8);
  sh(A('sun', 13) - .5, (lt, d, t) => cam(lt, d, [[0, 1200, 300, 2.0], [d, 1280, 150, 2.6]], { hand: 3 }, () => orN(t, { actors: [AC('hero', 3, 18.6, { facing: 1, lamp: false })] })), { tr: 'whip', dir: 1 });
  sh(A('look', 13) - .3, (lt, d, t) => face(lt, d, t, { h: { mood: 'neutral', look: [.7, -.9], lamp: false, blink: 0, rim: { c: '#ffa050', a: .9, dir: [.7, -.5] } }, bg: (tt) => { P.nightBg(tt, { snow: false, top: '#2a1a12', bot: '#4a2c1a', col: '#e8883a', ga: .35, gx: 1500, gy: 120 }); }, dx: -140, ks: push(d, 960, 540, 1.0, 1.1) }), { tr: 'whip', dir: -1 });
  sh(A('shadow', 13) - .3, (lt, d, t) => cam(lt, d, [[0, 900, 660, 1.5], [d, 960, 650, 1.7]], { hand: 3 }, () => DOUT.town(t, { sky: 'orangeSun', power: 0, snowN: 0, police: false, actors: (st, cm, make) => { st.add(9999, () => grass(470, .85), { kind: 'tint', small: 1 });
    const p0 = cm.P(0, 0, 6);
    st.add(6.05, () => { const c = S.c; c.save(); c.fillStyle = 'rgba(60,62,74,.4)'; c.beginPath(); c.moveTo(p0[0] - 20, p0[1] + 2); c.lineTo(p0[0] + 20, p0[1] + 2); c.lineTo(p0[0] - 230, p0[1] + 26); c.lineTo(p0[0] - 290, p0[1] + 14); c.closePath(); c.fill(); c.restore(); }, { kind: 'shadow', small: 1 });
    st.add(6, make(AC('hero', 0, 6, { facing: 1, lamp: false, mood: 'neutral' })), { kind: 'hero', x: p0[0], y: p0[1], s: 1 }); } })));
  fx(A('fading', 13) - .3, 'wind', -14);

  // ================= 14. DAY 3: птицы и петухи молчат =================
  resAt(p(14), { day: 3, temp: 9 });
  const townN = (t, o = {}) => DOUT.town(t, { sky: 'brownNoon', power: 1, snowN: 0, police: false, ...o, actors: GA(o.actors, 470, .85) });
  sh(p(14) - .05, (lt, d, t) => { cam(lt, d, push(d, 960, 520, 1.0, 1.15), { hand: 3 }, () => townN(t)); P.stamp(t, lt, 'DAY 3', { d: 2.0, y: 250, size: 170 }); }, { tr: 'whip', dir: 1 });
  fx(p(14), 'stamp', -8); fx(p(14), 'amb:calm');
  sh(A('streetlights', 14) - .3, (lt, d, t) => cam(lt, d, [[0, 1220, 330, 1.8], [d, 1220, 360, 2.4]], { hand: 3 }, () => townN(t)));
  sh(A('birds', 14) - .3, (lt, d, t) => cam(lt, d, push(d, 960, 440, 1.0, 1.15), { hand: 3 }, () => P.wiresBirds(t)), { tr: 'whip', dir: -1 });
  sh(A('roosters', 14) - .3, (lt, d, t) => cam(lt, d, push(d, 1000, 560, 1.0, 1.2), { hand: 3 }, () => P.roosters(t)), { tr: 'whip', dir: 1 });
  sh(A('crow', 14) - .2, (lt, d, t) => cam(lt, d, pan(d, 700, 960, 480, 2.2, 2.2), { hand: 3 }, () => P.roosters(t)));
  fx(A('once', 14), 'hit', -14);

  // ================= 15. Город пытается жить как обычно =================
  resAt(p(15), { day: 5, temp: 5 });
  const walkers = t => [{ X: -3 + ((t * .9) % 14), D: 8.4, i: 3, walk: t * .9 / 1.4, facing: 1 }, { X: 9 - ((t * .8) % 15), D: 9.2, i: 4, walk: t * .8 / 1.4, facing: -1 }, { X: -8 + ((t * .6) % 18), D: 11, i: 7, walk: t * .6 / 1.4, facing: 1 }, { X: 2, D: 7.2, i: 1, facing: 1 }];
  sh(p(15) - .05, (lt, d, t) => cam(lt, d, pan(d, 800, 1100, 520, 1.1, 1.05), { hand: 3 }, () => townN(t, { actors: (st, cm) => P.townPeople(st, cm, t, walkers(t)) })), { tr: 'dip' });
  sh(A('schools', 15) - .3, (lt, d, t) => { cam(lt, d, [[0, 700, 620, 1.7], [d, 760, 600, 1.5]], { hand: 3 }, () => townN(t, { actors: (st, cm) => P.townPeople(st, cm, t, [{ X: -3, D: 6.6, i: 5, facing: 1, back: false }, { X: -1.8, D: 6.5, i: 8, facing: -1 }]) }));
    pill(t, A('schools', 15) - .1, 1e9, 960, 180, 'SCHOOLS CLOSED', { bg: '#c0302a', size: 70, rot: -.03 }); }, { tr: 'whip', dir: 1 });
  fx(A('supermarket', 15) - .3, 'door', -10);
  const shE = t => [ramp(t, A('candles', 15) - .3, A('candles', 15) + .9), ramp(t, A('batteries', 15) - .3, A('batteries', 15) + .9), ramp(t, A('flashlights', 15) - .3, A('flashlights', 15) + .9)];
  sh(A('supermarket', 15) - .35, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.0, 1.08), { hand: 3 }, () => P.shelves(t, { e: shE(t) })), { tr: 'whip', dir: -1 });
  for (const w of ['candles', 'batteries', 'flashlights']) fx(A(w, 15), 'clank', -8);
  sh(A('batteries', 15) - .4, (lt, d, t) => cam(lt, d, pan(d, 800, 1150, 540, 1.3, 1.3), { hand: 3 }, () => P.shelves(t, { e: shE(t) })));
  sh(A('flashlights', 15) - .4, (lt, d, t) => cam(lt, d, pan(d, 1250, 800, 600, 1.4, 1.4), { hand: 3 }, () => P.shelves(t, { e: shE(t) })));
  fx(A('jokes', 15), 'pop', -6);
  sh(A('jokes', 15) - .45, (lt, d, t) => { cam(lt, d, push(d, 960, 700, 1.9, 2.0), { hand: 4 }, () => townN(t, { actors: (st, cm) => P.townPeople(st, cm, t, [{ X: -.8, D: 5.6, i: 2, mood: 'happy', facing: 1 }, { X: .6, D: 5.5, i: 9, mood: 'happy', facing: -1 }, { X: 2.1, D: 5.8, i: 6, mood: 'happy', facing: -1 }]) }));
    outlined('VAMPIRES!', 960, 230, 150, { fill: '#ff4a4a', scale: .7 + .3 * spring(t, A('vampires', 15) - .2, 3, .4), alpha: clamp((t - A('vampires', 15) + .2) * 5) }); }, { tr: 'whip', dir: 1 });
  sh(A('power', 15) - .3, (lt, d, t) => cam(lt, d, [[0, 1220, 400, 1.6], [d, 1220, 420, 2.1]], { hand: 3 }, () => townN(t)), { tr: 'dip' });
  sh(A('panics', 15) - .3, (lt, d, t) => face(lt, d, t, { h: { mood: 'neutral', look: [-.3, 0], lamp: false }, bg: (tt) => P.nightBg(tt, { snow: false, top: '#1a1a22', bot: '#2a2a32', col: '#e8c060', ga: .2 }), dx: 100 }));

  // ================= 16. DAY 9: август, снег =================
  resAt(p(16), { day: 9, temp: -1 });
  fx(p(16), 'wind', -10);
  sh(p(16) - .1, (lt, d, t) => { cam(lt, d, push(d, 960, 540, 1.0, 1.08), { hand: 3 }, () => P.summerSnow(t)); P.stamp(t, lt, 'DAY 9', { d: 1.6, y: 230, size: 170 }); }, { tr: 'whip', dir: 1 });
  fx(p(16), 'stamp', -8);
  sh(A('middle', 16) - .2, (lt, d, t) => { cam(lt, d, [[0, 960, 540, 1.1], [d, 960, 540, 1.0]], { hand: 3 }, () => P.summerSnow(t + 3)); pill(t, A('august', 16) - .1, 1e9, 960, 230, 'AUGUST', { bg: '#2a8a4a', size: 100, rot: -.03 }); });
  fx(A('snowing', 16), 'sparkle', -6);
  sh(A('snowing', 16) - .5, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.0, 1.08), { hand: 3 }, () => P.palmFlake(t, lt)), { tr: 'whip', dir: -1 });

  // ================= 17. Агнес =================
  fx(p(17), 'amb:wind'); fx(p(17), 'mus', .4);
  const agX = t => lerp(-9, 1.5, clamp((t - p(17)) / (A('owns', 17) - p(17) + .4)));
  sh(p(17) - .05, (lt, d, t) => { const X0 = agX(t); cam(lt, d, [[0, 760, 740, 1.7], [d, 960, 760, 1.8]], { hand: 4 },
    () => NUR(t, { actors: [AC('agnes', X0, 17.6, { facing: 1, walk: X0 / 1.2 * (t > A('owns', 17) ? 0 : 1) }), AC('hero', 4, 18.6, { facing: -1, lamp: true })] })); }, { tr: 'dip' });
  for (let k = 0; k < 4; k++) fx(p(17) + .3 + k * .55, 'crunch', -12);
  sh(A('owns', 17) - .3, (lt, d, t) => { bust('agnes', lt, d, t, { talk: false, mood: 'neutral', bgo: { warm: .15, col: '#5a7a9a' }, ks: push(d, 960, 540, 1.0, 1.1), over: () => pill(t, A('hollow', 17) - .1, 1e9, 960, 180, 'AGNES OWNS HOLLOW CREEK', { bg: '#2a6a4a', size: 54, rot: -.02 }) }); }, { tr: 'whip', dir: 1 });
  sh(A('seventyone', 17) - .3, (lt, d, t) => { bust('agnes', lt, d, t, { talk: false, mood: 'determined', bgo: { warm: .2 }, ks: push(d, 960, 600, 1.1, 1.3), dx: -250, hits: [.15] });
    outlined('71', 1500, 480, 400, { fill: '#ffd23f', scale: .7 + .3 * spring(t, A('seventyone', 17), 3, .4), alpha: clamp((t - A('seventyone', 17)) * 5) }); }, { tr: 'whip', dir: -1 });
  fx(A('seventyone', 17), 'hit', -6);
  sh(A('before', 17) - .3, (lt, d, t) => cam(lt, d, push(d, 700, 440, 1.2, 1.6), { hand: 2 }, () => DUI.svalbard(lt + .6, {})), { tr: 'whip', dir: 1 });
  sh(A('growing', 17) - .3, (lt, d, t) => DIN.greenhouse(lt, { lamps: 12, plants: 'kale', wrap: .6, actors: st => DIN.personAt3(0, 500, DCAST.agnes, { st, facing: 1, mood: 'neutral', armR: [1.2, .5] }) }), { tr: 'dip' });

  // ================= 18. Свальбард =================
  const svT = t => warp(t, [[p(18), .2], [A('longyearbyen', 18), 2.4], [A('late', 18), 3.8], [A('rise', 18), 5.0], [A('march', 18), 6.0], [A('whole', 18), 9.4]]);
  sh(p(18) - .1, (lt, d, t) => cam(lt, d, [[0, 520, 440, 1.5], [d, 520, 440, 1.9]], { hand: 2 }, () => DUI.svalbard(svT(t), {})), { tr: 'dip' });
  sh(A('longyearbyen', 18) - .3, (lt, d, t) => cam(lt, d, [[0, 520, 700, 1.7], [d, 1000, 780, 1.5]], { hand: 2 }, () => DUI.svalbard(svT(t), {})));
  sh(A('late', 18) - .3, (lt, d, t) => cam(lt, d, pan(d, 600, 1100, 790, 1.9, 1.9), { hand: 2 }, () => DUI.svalbard(svT(t), {})), { tr: 'whip', dir: 1 });
  fx(A('rise', 18), 'tick', -10);
  sh(A('rise', 18) - .3, (lt, d, t) => cam(lt, d, [[0, 1300, 800, 1.8], [d, 1500, 800, 1.8]], { hand: 2 }, () => DUI.svalbard(svT(t), {})));
  sh(A('first', 18) - .3, (lt, d, t) => cam(lt, d, [[0, 1380, 460, 1.8], [d, 1380, 480, 2.0]], { hand: 2 }, () => DUI.svalbard(svT(t), {})), { tr: 'whip', dir: -1 });
  fx(A('sunlight', 18), 'sparkle', -8);
  sh(A('whole', 18) - .3, (lt, d, t) => cam(lt, d, push(d, 960, 640, 1.0, 1.18), { hand: 4 }, () => DOUT.mine(t, { crowd: 18, sunrise: .85, exit: .55 })), { tr: 'flash' });
  fx(A('whole', 18), 'amb:crowd');

  // ================= 19. Агнес говорит о правилах =================
  fx(p(19), 'amb:calm');
  sh(p(19) - .1, (lt, d, t) => bust('agnes', lt, d, t, { talk: true, mood: 'neutral', bg: (tt) => P.nightBg(tt, { snow: false, top: '#1a1008', bot: '#2a1a0c', col: '#ff9a3a', ga: .25, gx: 1500 }), dx: -120, ks: push(d, 960, 540, 1.0, 1.1) }), { tr: 'dip' });
  sh(A('problem', 19, 1) - .3, (lt, d, t) => face(lt, d, t, { h: { mood: 'worried', look: [-.6, 0], lamp: false }, bg: (tt) => P.nightBg(tt, { snow: false, top: '#1a1008', bot: '#2a1a0c', col: '#ff9a3a', ga: .2, gx: 400 }), dx: 120, hits: [.2], ks: push(d, 960, 540, 1.0, 1.1) }), { tr: 'whip', dir: 1 });
  sh(A('rules', 19) - .5, (lt, d, t) => { cam(lt, d, [[0, 960, 540, 1.0], [d, 960, 560, 1.15]], { hand: 3 }, () => DIN.office(t, { curtain: 0, radio: 0, talk: .5 + .5 * Math.sin(t * 10), actors: st => { DIN.personAt3(-70, 330, DCAST.agnes, { st, facing: 1, mood: 'determined' }); DIN.heroAt3(60, 270, { st, view: 'front', mood: 'worried', lamp: false, facing: -1 }); } }));
    P.stamp(t, lt, 'RULES', { d: d + 1, y: 230, size: 180, fill: '#ffd23f' }); }, { tr: 'whip', dir: -1 });
  fx(A('rules', 19), 'stamp', -6);

  // ================= 20. Правило 1: свет только внутри =================
  fx(p(20) - .2, 'amb:calm');
  sh(p(20) - .15, (lt, d, t) => DUI.rules(lt, { n: Math.min(1, lt / 1.4), hi: lt > 1.6 ? 0 : -1 }), { tr: 'flash' });
  fx(p(20) + .5, 'click', -8);
  sh(A('blackout', 20) - .3, (lt, d, t) => cam(lt, d, push(d, 960, 560, 1.0, 1.1), { hand: 3 }, () => DIN.office(t, { curtain: ramp(lt, .2, 1.0), radio: 0, actors: st => DIN.heroAt3(120, 340, { st, view: 'back', mood: 'neutral', lamp: false, armR: [2.7, .3], armL: [2.5, .4] }) })), { tr: 'whip', dir: 1 });
  fx(A('blackout', 20) + .3, 'flap', -8);
  fx(A('tape', 20) - .2, 'click', -6); fx(A('tape', 20) + .3, 'film', -8); fx(A('crack', 20) - .1, 'film', -8);
  sh(A('tape', 20) - .35, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.0, 1.08), { hand: 3 }, () => P.tapeCrack(t, { k: ramp(lt, .2, d - .3) })), { tr: 'whip', dir: -1 });
  sh(A('nobody', 20) - .3, (lt, d, t) => cam(lt, d, push(d, 1000, 600, 1.1, 1.3), { hand: 3 }, () => NUR(t, { lit: 1, curtained: 1, leak: ramp(t, A('light', 20) - .8, A('light', 20)), actors: [AC('lantern', -4, 17.2, { i: 1, facing: 1, back: true, lamp: 'R' }), AC('lantern', -1, 16.9, { i: 2, facing: 1, back: true })] })), { tr: 'dip' });
  fx(A('light', 20), 'zap', -12);

  // ================= 21. Правило 2: держи часы =================
  const ckT = t => warp(t, [[p(21), .2], [A('wake', 21), .9], [A('eat', 21), 2.0], [A('sleep', 21), 3.2], [A('even', 21), 6.5]]);
  sh(p(21) - .1, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.0, 1.1), { hand: 2 }, () => DUI.clock(ckT(t), {})), { tr: 'flash' });
  fx(A('wake', 21), 'ping', -8); fx(A('eat', 21), 'ping', -8); fx(A('sleep', 21), 'ping', -8);
  sh(A('eat', 21) - .3, (lt, d, t) => { cam(lt, d, [[0, 960, 540, 1.0], [d, 1000, 560, 1.18]], { hand: 3 }, () => DIN.kitchen(t, { time: 12, bowls: 2, steam: 1, actors: st => { DIN.personAt3(-95, 335, DCAST.agnes, { st, facing: 1, mood: 'neutral', y: 0 }); DIN.heroAt3(95, 335, { st, view: 'front', mood: 'neutral', lamp: false, facing: -1 }); } })); }, { tr: 'whip', dir: 1 });
  fx(A('eat', 21), 'pour', -10);
  sh(A('sleep', 21) - .3, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.05, 1.0), { hand: 2, hits: [.3] }, () => DUI.clock(ckT(t), {})), { tr: 'whip', dir: -1 });
  sh(A('even', 21) - .3, (lt, d, t) => face(lt, d, t, { h: { mood: 'tired', look: [0, -.3], lamp: false }, bgo: { top: '#000', bot: '#05070d', ga: .04 }, ks: push(d, 960, 540, 1.0, 1.15) }), { tr: 'dip' });

  // ================= 22. Мишель Сифр =================
  const sfT = t => warp(t, [[A('lived', 22), .2], [A('pulled', 22), 3.3], [A('twentieth', 22), 5.0], [A('september', 22), 6.0], [A('almost', 22), 7.2]]);
  fx(p(22), 'mus', .3);
  sh(p(22) - .1, (lt, d, t) => face(lt, d, t, { h: { mood: 'neutral', look: [-.4, -.1], lamp: false }, bg: (tt) => P.nightBg(tt, { snow: false, top: '#1a1008', bot: '#2a1a0c', col: '#ff9a3a', ga: .22, gx: 300 }), dx: 120, ks: push(d, 960, 540, 1.0, 1.1) }), { tr: 'dip' });
  sh(A('nineteen', 22) - .3, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.0, 1.04), { hand: 2 }, () => DUI.siffre(sfT(t) - .6, {})), { tr: 'whip', dir: 1 });
  sh(A('lived', 22) - .2, (lt, d, t) => cam(lt, d, [[0, 330, 400, 1.7], [d, 330, 440, 1.9]], { hand: 3 }, () => DUI.siffre(sfT(t), {})));
  sh(A('clock', 22) - .3, (lt, d, t) => cam(lt, d, push(d, 330, 460, 2.0, 2.3), { hand: 3 }, () => DUI.siffre(sfT(t), {})), { tr: 'whip', dir: -1 });
  sh(A('pulled', 22) - .3, (lt, d, t) => cam(lt, d, [[0, 1450, 430, 1.4], [d, 1450, 450, 1.5]], { hand: 3 }, () => DUI.siffre(sfT(t), {})), { tr: 'whip', dir: 1 });
  sh(A('twentieth', 22) - .3, (lt, d, t) => cam(lt, d, push(d, 1450, 430, 1.5, 1.7), { hand: 3, hits: [.2] }, () => DUI.siffre(sfT(t), {})));
  sh(A('september', 22) - .4, (lt, d, t) => cam(lt, d, [[0, 1450, 640, 1.6], [d, 1450, 600, 1.45]], { hand: 3, hits: [.3] }, () => DUI.siffre(sfT(t), {})), { tr: 'whip', dir: -1 });
  fx(A('september', 22), 'hit', -6);
  sh(A('almost', 22) - .3, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.0, 1.1), { hand: 3 }, () => DUI.siffre(sfT(t), {})), { tr: 'whip', dir: 1 });
  sh(A('just', 22) - .3, (lt, d, t) => face(lt, d, t, { h: { mood: 'scared', look: [0, -.8], lamp: true }, bgo: { top: '#000', bot: '#05070d', ga: .05 }, ks: push(d, 960, 540, 1.0, 1.2), hits: [.3] }), { tr: 'dip' });

  // ================= 23. Правило 3 =================
  fx(p(23) - .2, 'amb:calm');
  sh(p(23) - .15, (lt, d, t) => DUI.rules(lt + 2.5, { n: 3.0, hi: lt > 2.2 ? 2 : -1 }), { tr: 'flash' });
  sh(A('see', 23) - .3, (lt, d, t) => cam(lt, d, push(d, 1180, 420, 1.5, 1.9), { hand: 3 }, () => DOUT.tower(t, { far: 1, sosT: lt + 2.4 })), { tr: 'whip', dir: 1 });
  fx(A('never', 23) - .1, 'hit', -2);
  sh(A('never', 23) - .45, (lt, d, t) => bust('agnes', lt, d, t, { talk: true, mood: 'determined', bg: (tt) => P.nightBg(tt, { snow: false, top: '#1a0a06', bot: '#2a1008', col: '#ff6a3a', ga: .22 }), ks: push(d, 960, 540, 1.1, 1.3), hits: [.45] }), { tr: 'whip', dir: -1 });

  // ================= 24. «Почему?» — она не объясняет =================
  fx(p(24), 'amb:calm');
  sh(p(24) - .1, (lt, d, t) => DIN.office(t, { curtain: 1, radio: 0, talk: .2 + .2 * Math.sin(t * 9), cam: { x: 20, y: 140, z: -70 + lt * 6, f: 950 }, actors: st => { DIN.personAt3(-60, 320, DCAST.agnes, { st, facing: 1, back: lt > 1.6, mood: 'neutral' }); DIN.heroAt3(70, 300, { st, view: 'front', mood: 'worried', lamp: false, facing: -1 }); } }), { tr: 'dip' });
  sh(A("doesn't", 24) - .35, (lt, d, t) => bust('agnes', lt, d, t, { talk: false, mood: 'neutral', look: [-.9, 0], bg: (tt) => P.nightBg(tt, { snow: false, top: '#1a1008', bot: '#2a1a0c', col: '#ff9a3a', ga: .2 }), b: { facing: -1 }, dx: 100, ks: push(d, 960, 540, 1.0, 1.1) }), { tr: 'whip', dir: -1 });
  const qm = (x, y, k, sz) => outlined('?', x, y, sz, { fill: '#ffd23f', scale: .7 + .3 * spring(S.t, k, 3, .4), alpha: clamp((S.t - k) * 6) });
  sh(A('hundred', 24) - .15, (lt, d, t) => { DIN.kitchen(t, { time: 12, bowls: 2, steam: 1, actors: st => { DIN.personAt3(-95, 335, DCAST.agnes, { st, facing: 1, back: true }); DIN.heroAt3(95, 335, { st, view: 'front', mood: 'worried', lamp: false, facing: -1 }); } }); qm(960, 260, t - lt, 220); }, { tr: 'whip', dir: 1 });
  sh(A('hundred', 24) + .55, (lt, d, t) => { DIN.greenhouse(lt, { lamps: 12, plants: 'mixed', wrap: .5, actors: st => { DIN.personAt3(-40, 520, DCAST.agnes, { st, back: true, facing: 1 }); DIN.heroAt3(30, 440, { st, view: 'front', mood: 'worried', lamp: false }); } }); qm(1100, 260, t - lt, 220); }, { tr: 'whip', dir: -1 });
  sh(A('hundred', 24) + 1.2, (lt, d, t) => { DIN.office(t, { curtain: 1, radio: 0, actors: st => { DIN.personAt3(-60, 320, DCAST.agnes, { st, back: true, facing: 1 }); DIN.heroAt3(70, 300, { st, view: 'front', mood: 'worried', lamp: false, facing: -1 }); } }); qm(820, 260, t - lt, 220); }, { tr: 'whip', dir: 1 });
  fx(A('hundred', 24) + .1, 'pop', -8); fx(A('hundred', 24) + .75, 'pop', -8); fx(A('hundred', 24) + 1.4, 'pop', -8);
  sh(A('last', 24) - .5, (lt, d, t) => bust('agnes', lt, d, t, { talk: false, mood: 'tired', b: { sick: 1, bed: true, eyes: 'closed' }, bg: (tt) => P.nightBg(tt, { snow: false, top: '#050404', bot: '#100a06', col: '#c86a2a', ga: .12, gx: 1450, gy: 800 }), ks: push(d, 960, 540, 1.0, 1.14) }), { tr: 'dip' });
  fx(A('last', 24) - .5, 'mus', .12);

  // ================= 25. DAY 30: гаснет город =================
  dayCardAt(X, 25, 'THE DARK', 'DAY 30', 'THE GRID GOES DOWN');
  resAt(p(25), { day: 30, temp: -15, lamps: 12, people: 2 });
  fx(p(25), 'amb:wind'); fx(p(25), 'mus', .35);
  const bo = t => t < A('hospital', 25) ? .03 + .9 * ramp(t, A('goes', 25) - .4, A('hospital', 25) + .2) : (t < A('then', 25) + .3 ? .95 : 1);
  const hill = (t, o = {}) => DOUT.townFromHill(t, { blackout: bo(t), sky: 'black', actors: [AC('hero', -2.6, 5.6, { view: 'back', lamp: true })], ...o });
  sh(p(25) - .05, (lt, d, t) => cam(lt, d, push(d, 960, 520, 1.0, 1.1), { hand: 3 }, () => hill(t)), { tr: 'dip' });
  fx(A('goes', 25), 'powerdown', -6);
  sh(A('watch', 25) - .35, (lt, d, t) => cam(lt, d, [[0, 700, 800, 1.9], [d, 740, 780, 1.6]], { hand: 3 }, () => hill(t)), { tr: 'whip', dir: 1 });
  sh(A('town', 25, 0) - .3, (lt, d, t) => cam(lt, d, pan(d, 1500, 700, 560, 1.15, 1.15), { hand: 3 }, () => hill(t)));
  fx(A('street', 25), 'tick', -10);
  sh(A('candles', 25) - .3, (lt, d, t) => P.candleOut(t, lt, { at: .9 }), { tr: 'whip', dir: -1 });
  fx(A('candles', 25) + .9, 'sparkle', -12);
  sh(A('hospital', 25) - .3, (lt, d, t) => cam(lt, d, [[0, 880, 540, 1.3], [d, 800, 500, 2.5]], { hand: 3 }, () => hill(t)), { tr: 'dip' });
  sh(A('dark', 25, 0) - .3, (lt, d, t) => cam(lt, d, push(d, 800, 500, 2.5, 2.7), { hand: 3, shakes: [.1] }, () => hill(t)));
  fx(A('then', 25), 'powerdown', -3);

  // ================= 26. Ветряк и батареи =================
  fx(p(26), 'amb:wind');
  sh(p(26) - .1, (lt, d, t) => cam(lt, d, push(d, 960, 560, 1.0, 1.15), { hand: 3 }, () => NUR(t, {})), { tr: 'dip' });
  sh(A('hill', 26) - .3, (lt, d, t) => cam(lt, d, [[0, 1000, 420, 1.4], [d, 1130, 250, 3.2]], { hand: 3 }, () => NUR(t, {})), { tr: 'whip', dir: 1 });
  fx(A('turbine', 26), 'wind', -8);
  sh(A('shed', 26) - .3, (lt, d, t) => DIN.shed(t, { charge: .9, wrapped: 0 }), { tr: 'whip', dir: -1 });
  sh(A('wall', 26) - .3, (lt, d, t) => cam(lt, d, [[0, 700, 560, 1.4], [d, 620, 520, 1.9]], { hand: 3 }, () => DIN.shed(t, { charge: .9, wrapped: 0 })));
  sh(A('built', 26) - .5, (lt, d, t) => DIN.shed(t, { charge: .9, wrapped: 0, actors: st => DIN.personAt3(-40, 330, DCAST.agnes, { st, facing: 1, mood: 'happy', armR: [1.3, .4] }) }), { tr: 'whip', dir: 1 });
  sh(A('heating', 26) - .3, (lt, d, t) => bust('agnes', lt, d, t, { talk: false, mood: 'happy', bg: (tt) => P.nightBg(tt, { snow: false, top: '#1a1008', bot: '#2a1a0c', col: '#ff9a3a', ga: .22 }), ks: push(d, 960, 540, 1.0, 1.1), over: () => pill(t, A('heating', 26) - .1, 1e9, 1450, 300, 'SAVE MONEY', { bg: '#2a8a4a', size: 60, rot: .04 }) }), { tr: 'dip' });

  // ================= 27. Ветер никогда не стихает =================
  const streaks = (t, k = 1) => { const c = S.c; c.save(); c.strokeStyle = 'rgba(220,235,250,.35)'; c.lineWidth = 3; for (let i = 0; i < 50; i++) { const y = rnd(i, 1) * H, x = ((rnd(i, 2) * (W + 600) - t * (900 + rnd(i, 3) * 700)) % (W + 600) + W + 600) % (W + 600) - 300, L = 100 + rnd(i, 4) * 220; c.globalAlpha = k * (.3 + .5 * rnd(i, 5)); c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y + 6); c.stroke(); } c.restore(); };
  sh(p(27) - .1, (lt, d, t) => { cam(lt, d, [[0, 1130, 270, 3.0], [d, 1130, 260, 3.4]], { hand: 5 }, () => NUR(t, { wind: 2.4, snowN: 260 })); streaks(t, .8); }, { tr: 'whip', dir: 1 });
  fx(p(27), 'wind', -4);
  sh(A('because', 27) - .3, (lt, d, t) => { cam(lt, d, [[0, 960, 340, 1.5], [d, 960, 120, 1.6]], { hand: 3 }, () => NUR(t, {})); pill(t, A('sun', 27) - .1, 1e9, 960, 300, 'NO SUN', { bg: '#101828', size: 90, rot: -.03 }); }, { tr: 'dip' });
  sh(A('wind', 27, 1) - .3, (lt, d, t) => { cam(lt, d, push(d, 1130, 250, 3.8, 4.4), { hand: 6, hits: [.1] }, () => NUR(t, { wind: 3, snowN: 320 })); streaks(t, 1); }, { tr: 'whip', dir: -1 });
  fx(A('wind', 27, 1), 'whoosh', -6);
  sh(A('never', 27) - .3, (lt, d, t) => { cam(lt, d, pan(d, 1020, 1240, 330, 2.2, 2.2), { hand: 4 }, () => NUR(t, { wind: 2.4, snowN: 240 })); streaks(t, .7); });

  // ================= 28. Арифметика ламп =================
  const lmT = t => warp(t, [[A('twelve', 28), .1], [A('four', 28), .6], [A('two', 28), 1.1], [A('one', 28, 1), 2.6], [A('other', 28), 4.8], [A('freeze', 28), 6.3]]);
  sh(p(28) - .1, (lt, d, t) => face(lt, d, t, { h: { mood: 'worried', look: [.5, -.7], lamp: false }, bg: (tt) => P.nightBg(tt, { snow: false, top: '#1a1008', bot: '#2a1a0c', col: '#ff9a3a', ga: .2, gx: 1400 }), dx: -100, ks: push(d, 960, 540, 1.0, 1.1) }), { tr: 'dip' });
  sh(A('twelve', 28) - .2, (lt, d, t) => cam(lt, d, [[0, 600, 300, 1.5], [d, 800, 400, 1.2]], { hand: 3 }, () => DUI.lampMath(lmT(t), {})), { tr: 'whip', dir: 1 });
  fx(A('twelve', 28), 'pop', -8); fx(A('four', 28), 'pop', -8); fx(A('two', 28), 'pop', -8);
  sh(A('four', 28) - .25, (lt, d, t) => cam(lt, d, [[0, 960, 420, 1.6], [d, 960, 600, 1.4]], { hand: 3 }, () => DUI.lampMath(lmT(t), {})));
  sh(A('two', 28) - .25, (lt, d, t) => cam(lt, d, pan(d, 1560, 420, 540, 1.9, 1.7), { hand: 3 }, () => DUI.lampMath(lmT(t), {})), { tr: 'whip', dir: -1 });
  sh(A('one', 28, 1) - .3, (lt, d, t) => cam(lt, d, [[0, 900, 520, 1.5], [d, 960, 540, 1.1]], { hand: 3 }, () => DUI.lampMath(lmT(t), {})), { tr: 'whip', dir: 1 });
  fx(A('other', 28), 'sparkle', -6);
  sh(A('other', 28) - .3, (lt, d, t) => cam(lt, d, [[0, 960, 640, 1.5], [d, 960, 640, 1.2]], { hand: 3 }, () => DUI.lampMath(lmT(t), {})), { tr: 'whip', dir: -1 });

  // ================= 29. Вопрос зрителю =================
  fx(p(29), 'mus', .3);
  sh(p(29) - .1, (lt, d, t) => cam(lt, d, push(d, 960, 540, 1.0, 1.05), { hand: 2 }, () => DUI.commentQ(lt, {})), { tr: 'dip' });
  fx(p(29) + .4, 'pop', -8);
  sh(A('agnes', 29) - .4, (lt, d, t) => bust('agnes', lt, d, t, { talk: false, mood: 'determined', bg: (tt) => P.nightBg(tt, { snow: false, top: '#050404', bot: '#10100c', col: '#ff9a3a', ga: .16 }), ks: push(d, 960, 540, 1.0, 1.15) }), { tr: 'whip', dir: 1 });
}
