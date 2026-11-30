// Часть 1 ep03: крючок (0–3), пещера (4–11), выход и дорога (12–17), мир без мужчин (18–20), городок (21–25), диспетчер (24).
import { W, H, S, TAU, clamp, lerp, inv, eIO, eOut, eIn, rnd, noise1, spring, wobble, ballistic, impactsOf, ell, rr, rgba, mixC, glow, puff, contactShadow, sparks, stars, motes,
  hero, armTo, handPos, outlined, pill, UI, countUp, fmt, stage, flat, pan, push, closeUp, card, walkPose, stepPhase, OUT, IN, UIX, CAST, look, personDraw } from './kit.js';
import * as P from './props1.js';
import * as SC from './scenes1.js';

export function part1(X) {
  const { A, P0, PE, AT, fx, resAt, noSubAt } = X;
  const dbg = typeof location !== 'undefined' && location.search.includes('dbg=1');
  const shot = (t0, fn, o, label) => { if (dbg) console.log('SHOT ' + t0.toFixed(3) + ' ' + (label || '')); X.shot(t0, fn, o || {}); };
  const ticks = (t0, n, step, kind = 'tick', g = -8) => { for (let i = 0; i < n; i++) fx(t0 + i * step, kind, g); };

  // ======================================================================== ХУК 0–3
  fx(0, 'hit', -2); fx(0, 'amb:none'); fx(0, 'mus', .55);
  shot(0, (lt, d, t) => {   // чёрная карточка «12 минут после трёх»
    P.black(); const k = spring(lt, .05, 3, .45), k2 = spring(lt, .3, 3, .45);
    outlined('12 MINUTES', W / 2, H / 2 - 120, 240, { scale: .6 + .4 * k, sw: .06, alpha: clamp(lt * 8) }); outlined('PAST 3', W / 2, H / 2 + 120, 240, { fill: UI.key, scale: .6 + .4 * k2, sw: .06, alpha: clamp((lt - .25) * 8) });
  }, null, 'card 12 past 3');
  const tClock = A('three', 0) - .08;
  shot(tClock, (lt, d, t) => {   // циферблат: минутная стрелка тикает до 12
    flat(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.16]], { hits: [12 / 7] }, () => { P.black(); P.clockFace(t, lt, { rate: 7, settle: 12 / 7 }); });
    outlined('3:12', W / 2, 110, 110, { fill: UI.key, alpha: clamp((lt - 12 / 7) * 8) });
  }, { tr: 'whip', dir: 1 }, 'clock');
  ticks(tClock, 12, 1 / 7, 'tick', -8); fx(tClock + 12 / 7, 'hit', -3);
  const tWC = A('every', 0) - .1;
  shot(tWC, (lt, d, t) => { UIX.worldClock(t, lt, { count: [4000000000, 1] }); }, { tr: 'flash' }, 'worldClock');
  fx(tWC + .5, 'riser', -8, 1.8); fx(tWC + 2.4, 'hit', -2); fx(tWC + 2.4, 'powerdown', -8);
  const tCrowd = A('about', 0) - .05, tVan = A('gone', 0) - .06;
  shot(tCrowd, (lt, d, t) => {   // толпа, мужчины растворяются
    const v = tVan - tCrowd; let r;
    flat(lt, [[0, 960, 570, 1.08], [d, 960, 540, 1.0]], { hits: [v] }, () => { r = OUT.townStreet(lt, {}); P.streetPeople(lt, r, { n: 22, men: .5, vanish: v, d0: 6, d1: 30, seed: 20, speed: 1 }); });
    outlined(fmt(countUp(lt, .1, v, 0, 4000000000)), W / 2, 150, 120, { fill: lt < v ? UI.key : UI.hot, sw: .1, alpha: lt < v + .5 ? 1 : 1 - clamp((lt - v - .5) / .3) }); outlined('MEN', W / 2, 250, 60, { alpha: lt < v + .5 ? 1 : 1 - clamp((lt - v - .5) / .3) });
  }, { tr: 'whip', dir: -1 }, 'crowd');
  fx(tVan, 'sparkle', -4); fx(tVan, 'hit', -4); fx(tCrowd, 'amb:crowd');
  const tCup = A('midstep', 0) - .08; let cupLand;
  { const im = impactsOf(0, [960, 250], [60, -250], { g: 2600, groundY: 764, bounce: .28, spin: 7, fric: .5 }, 3); cupLand = im.length ? im[0][0] : .7; }
  shot(tCup, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.08], [d, 1000, 640, 1.3]], {}, () => P.cupFall(t, lt, {})); }, { tr: 'flash' }, 'cup');
  fx(tCup + cupLand, 'thud', -3); fx(tCup + cupLand + .02, 'glass', -8); fx(tCup, 'amb:none');
  const tPh = A('midsentence', 0) - .06;
  shot(tPh, (lt, d, t) => { flat(lt, [[0, 900, 560, 1.05], [d, 940, 540, 1.2]], {}, () => P.phoneLine(t, lt, { cut: 1.0 })); }, { tr: 'whip', dir: 1 }, 'phone');
  fx(tPh + .3, 'ping', -6); fx(tPh + 1.0, 'static', -4);
  const tEcg = A('midheartbeat', 0) - .06;
  shot(tEcg, (lt, d, t) => { P.ecgFlat(t, lt, { cutX: 640 }); }, { tr: 'flash' }, 'ecg');
  ticks(tEcg, 4, .45, 'beep', -8); fx(tEcg + 1.8, 'beep', -4);
  const tYou = A('except', 0) - .12;
  shot(tYou, (lt, d, t) => { flat(lt, [[0, W / 2, 800, 1.0], [d, W / 2, 770, 1.55]], {}, () => P.spotlight(t, lt, { y: 880, R: 30 })); }, { tr: 'dip' }, 'spotlight');
  fx(tYou, 'riser', -8, 1.5); fx(tYou + .9, 'heartbeat', -6);

  // ---- 1
  fx(P0(1) - .1, 'mus', .45);
  shot(P0(1) - .1, (lt, d, t) => { P.calendarWeek(t, lt, {}); }, { tr: 'whip', dir: -1 }, 'week');
  ticks(P0(1) - .1 + .1, 7, .13, 'pop', -12);
  const tProp = A('eleven', 1) - .12;
  shot(tProp, (lt, d, t) => { flat(lt, [[0, W / 2, H / 2, 1.02], [d, W / 2, H / 2, 1.1]], {}, () => UIX.proposalsCounter(t, lt, { to: 11000000 })); }, { tr: 'flash' }, 'proposals');
  ticks(tProp + .25, 22, .1, 'pop', -14); fx(tProp + 2.5, 'hit', -3);
  const tMon = A('within', 1, 1) - .1;
  shot(tMon, (lt, d, t) => { P.monthCalendar(t, lt, { label: 'WITHIN A MONTH' }); }, { tr: 'whip', dir: 1 }, 'month');
  ticks(tMon + .2, 8, .11, 'tick', -10);
  const tGov = A('three', 1) - .12;
  shot(tGov, (lt, d, t) => { P.govSeals(t, lt, { at: [.3, .8, 1.3] }); }, { tr: 'flash' }, 'seals');
  [.3, .8, 1.3].forEach(a => fx(tGov + a, 'stamp', -3));
  const tRew = A('try', 1) - .08;
  shot(tRew, (lt, d, t) => { flat(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.1]], { hits: [.2, .5, .8] }, () => UIX.rewardCounter(t, lt, { steps: [{ at: .1, v: 1000000 }, { at: .4, v: 5000000 }, { at: .7, v: 20000000 }] })); }, { tr: 'whip', dir: -1 }, 'reward');
  fx(tRew + .1, 'stamp', -6); fx(tRew + .4, 'stamp', -5); fx(tRew + .7, 'stamp', -3);
  const tTxt = A('and', 1, 0) - .05;
  shot(tTxt, (lt, d, t) => {
    UIX.phoneScreen(t, lt, { dark: true, title: 'Unknown', buzz: .1, msgs: [{ from: 'unknown', text: 'I know what you are.', at: Math.max(.5, A('know', 1) - tTxt - .1) }] });
  }, { tr: 'dip' }, 'lock text');
  fx(tTxt + .1, 'buzz', -6); fx(A('know', 1) - .1, 'ping', -4); fx(A('are', 1), 'hit', -3);

  // ---- 2
  fx(P0(2) - .05, 'mus', .5);
  shot(P0(2) - .05, (lt, d, t) => {
    P.black(); const n = countUp(lt, .1, d - .3, 0, 300);
    outlined('DAY', W / 2, 330, 200, { fill: UI.key, sw: .08, alpha: clamp(lt * 8) }); UIX.odometer(W / 2, 600, 360, n, { digits: 3, fill: '#fff' });
  }, { tr: 'dip' }, 'day 300');
  ticks(P0(2) + .1, 14, .12, 'tick', -12);
  const tPorch = A('woman', 2) - .1;
  shot(tPorch, (lt, d, t) => { flat(lt, [[0, 1100, 640, 1.05], [d, 1180, 700, 1.4]], {}, () => SC.porch(t, lt, {})); }, { tr: 'whip', dir: 1 }, 'porch');
  fx(tPorch, 'amb:night'); fx(tPorch + .2, 'wind', -14);
  const tFace = A('sell', 2) - .08;
  shot(tFace, (lt, d, t) => { flat(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2 + 40, H / 2 - 20, 1.14]], { hits: [.4] }, () => SC.lenaFace(t, lt, {})); }, { tr: 'flash' }, 'lena face');
  fx(tFace, 'riser', -9, 1.4); fx(tFace + .5, 'hit', -4);
  const tBk = A('and', 2, 1) - .05;
  shot(tBk, (lt, d, t) => { P.black(); const k = .3 + .7 * clamp(lt / .8); glow(W / 2, H / 2 + 40, 260 * k, '#ffe9a0', .35 * k); glow(W / 2, H / 2 + 40, 60 * k, '#fff4cc', .8 * k); }, { tr: 'dip' }, 'black lamp');
  fx(tBk, 'heartbeat', -5);

  // ---- 3
  fx(P0(3) - .1, 'amb:wind'); fx(P0(3) - .1, 'mus', .4);
  shot(P0(3) - .1, (lt, d, t) => { SC.caveWalk(t, lt, d); }, { tr: 'dip' }, 'cave exit dusk');
  ticks(P0(3) + .3, 5, .45, 'step', -14);
  const t300 = A('and', 3) - .05;
  shot(t300, (lt, d, t) => { SC.depthCard(t, lt, d); }, { tr: 'flash' }, 'depth300');
  fx(t300, 'riser', -8, 1.6); fx(t300 + 1.3, 'hit', -2); fx(t300 + 1.3, 'rumble', -8);
  // карточка «воскресенье» в паузе между 3 и 4
  const tCard = PE(3) + .12;
  shot(tCard, (lt, d, t) => { card(t, lt, d, 'THE DAY IT HAPPENED', 'SUNDAY', '3:12 PM'); }, { tr: 'dip' }, 'CARD SUNDAY');
  noSubAt(tCard, P0(4) - .02); fx(tCard, 'hit', -4);

  // ======================================================================== ПЕЩЕРА 4–11
  const FC = (lt, d, a, b) => [[0, a[0], a[1], a[2]], [d, b[0], b[1], b[2]]];
  const cw = (t, lt, d, o) => SC.cave(t, lt, o);
  const hw = (lt, k = 1) => walkPose(lt * 1.5, k);
  fx(P0(4), 'amb:wind'); fx(P0(4), 'mus', .3);
  shot(P0(4), (lt, d, t) => { flat(lt, FC(lt, d, [790, 800, 1.9], [790, 770, 2.4]), {}, () => { const r = OUT.caveExit(t, { dawn: .42 }); hero(r.stand.x + 30, r.stand.y + 10, r.stand.R, { view: 'front', mood: 'happy', lamp: true, tint: ['#e08a4a', .08] }); }); pill(t, P0(4) + .5, P0(4) + 3, 1350, 330, 'CAVER', { bg: UI.good, size: 80, rot: .03 }); }, { tr: 'dip' }, 'caver');
  fx(A('weekends', 4), 'amb:dark'); ticks(A('weekends', 4), 6, .5, 'step', -14);
  shot(A('weekends', 4) - .1, (lt, d, t) => { const k = lt * 70, ph = lt * 1.5; const w = hw(lt); cw(t, lt, d, { cam: { x: 0, y: 150, z: lerp(-300, -140, clamp(lt / d)), f: 1000 }, hero: { X: 0, Z: 330 + k, view: 'back', legL: w.legL, legR: w.legR, armL: w.armL, armR: w.armR } }); }, { tr: 'whip', dir: 1 }, 'crawl in');
  shot(A('up', 4) - .15, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.04, 1.12), {}, () => SC.caveFace(t, lt, d, { hero: { mood: 'neutral', armL: [-1.0, -.9], armR: [1.0, .9] } })); }, { tr: 'flash' }, 'nothing surprises');
  shot(A('this', 4) - .1, (lt, d, t) => { cw(t, lt, d, { cam: { x: 0, y: 150, z: lerp(-300, -60, eIO(clamp(lt / d))), f: 1000 }, hero: { X: 20, Z: 600, view: 'back', mood: 'neutral' } }); }, { tr: 'dip' }, 'deep alone');
  const tHL = A('headlamp', 4) - .1;
  shot(tHL, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.05, 1.15), {}, () => { P.rockWall(t, W / 2, 500, 900, { k: lt > .6 ? 1 : .2, dark: .95, seed: 4, motes: false }); P.headlamp(t, W / 2, 620, 1.2, lt > .6 ? 1 : 0); P.mitt(W / 2 + 330 - clamp(lt / .5) * 160, 470, 1, Math.PI * .85, { sleeve: 1800 }); }); }, { tr: 'whip', dir: -1 }, 'headlamp on');
  fx(tHL + .55, 'click', -3); fx(tHL + .6, 'hit', -9);
  const tRope = A('rope', 4) - .1;
  shot(tRope, (lt, d, t) => { flat(lt, pan(d, 800, 1000, 560, 1.05, 1.15), {}, () => SC.ropeBoulder(t, lt)); }, { tr: 'whip', dir: 1 }, 'rope');
  fx(tRope + .3, 'chain', -10); fx(tRope + 1, 'cloth' in {} ? 'cloth' : 'crunch', -10);
  const tPh4 = A('phone', 4) - .1;
  shot(tPh4, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.05, 1.14), {}, () => { P.rockWall(t, W / 2, 540, 1100, { k: .9, seed: 6, motes: false }); P.phoneNoSignal(t, lt, {}); P.mitt(W / 2 + 330, 760, 1, Math.PI * .88, { sleeve: 1800, thumb: true }); }); }, { tr: 'flash' }, 'no signal');
  fx(tPh4 + .3, 'beep', -8);
  const tTh = A('like', 4) - .1;
  shot(tTh, (lt, d, t) => { flat(lt, push(d, 900, 620, 1.05, 1.2), {}, () => SC.rockTable(t, lt, () => { P.thermos(t, 960, 790, 1.4, true); P.energyBar(1400, 770, .6, 0, .05); })); }, { tr: 'whip', dir: -1 }, 'thermos');

  // ---- 5
  fx(P0(5), 'amb:dark'); fx(P0(5), 'mus', .3);
  shot(P0(5) - .05, (lt, d, t) => { const w = hw(lt, .8); cw(t, lt, d, { cam: { x: 0, y: 150, z: -300, f: 1000 }, hero: { X: 0, Z: 380 + lt * 40, view: 'back', legL: w.legL, legR: w.legR, armL: w.armL, armR: w.armR } }); }, { tr: 'dip' }, 'walk before');
  const tSh = A('cave', 5) - .05;
  shot(tSh, (lt, d, t) => { cw(t, lt, d, { cam: { x: 0, y: 150, z: -250, f: 1000 }, collapse: .2, collapseK: .12, hero: { X: 0, Z: 420, view: 'front', mood: 'scared' } }); }, { tr: 'flash' }, 'shake');
  fx(tSh, 'rumble', -4); fx(tSh + .2, 'thud', -10);
  shot(A('not', 5) - .1, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.04, 1.1), { hits: [.8] }, () => SC.caveFace(t, lt, d, { hero: { mood: 'scared', look: [Math.sin(lt * 3) * 18, -6] } })); }, { tr: 'whip', dir: 1 }, 'shiver');
  const tCol = A('then', 5) - .1;
  shot(tCol, (lt, d, t) => { flat(lt, [[0, W / 2, H / 2, 1.04], [d, W / 2, H / 2, 1.04]], { shakes: [.3, .9] }, () => cw(t, lt, d, { cam: { x: 0, y: 150, z: -200, f: 1000 }, collapse: .3, collapseK: 1, hero: { X: 0, Z: 380, view: 'front', mood: 'scared' } })); }, { tr: 'flash' }, 'collapse');
  fx(tCol + .3, 'rumble', 0); [.5, .8, 1.1, 1.5].forEach(a => fx(tCol + a, 'thud', -3));
  const tSl = A('rock', 5) - .1;
  shot(tSl, (lt, d, t) => { flat(lt, push(d, W / 2, 600, 1.05, 1.18), { shakes: [.1] }, () => SC.sealed(t, lt, {})); }, { tr: 'whip', dir: -1 }, 'sealed');
  const tSi = A('silence', 5) - .15;
  shot(tSi, (lt, d, t) => {
    flat(lt, push(d, W / 2, H / 2, 1.05, 1.16), {}, () => { SC.caveFace(t, lt, d, { dark: .96, hero: { mood: 'tired', blink: lt > .5 ? 1 : 0 } }); P.mitt(W / 2 - 430, 640, 1, 0, { sleeve: 1800, thumb: false }); P.mitt(W / 2 + 430, 640, 1, Math.PI, { sleeve: 1800, thumb: false }); });
    for (let i = 0; i < 4; i++) { const k = ((lt * .8 + i / 4) % 1); S.c.strokeStyle = `rgba(255,255,255,${.35 * (1 - k)})`; S.c.lineWidth = 5; S.c.beginPath(); S.c.arc(W / 2, 470, 220 + k * 500, 0, TAU); S.c.stroke(); }
  }, { tr: 'dip' }, 'ears ringing');
  fx(tSi, 'amb:none'); fx(tSi, 'ping', -8); fx(A('pulse', 5) - .1, 'heartbeat', -3);

  // ---- 6
  shot(P0(6) - .05, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.05, 1.2), {}, () => P.watch(t, lt, { cracked: 1, stopped: .5 })); }, { tr: 'dip' }, 'watch');
  fx(P0(6) + .5, 'hit', -6);
  shot(A('notice', 6) - .15, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.04, 1.1), {}, () => SC.caveFace(t, lt, d, { hero: { mood: 'neutral', look: [Math.sin(lt * 2) * 22, 0] } })); }, { tr: 'whip', dir: 1 }, 'busy');
  shot(A('one', 6, 0) - .1, (lt, d, t) => { flat(lt, push(d, 960, 640, 1.05, 1.2), {}, () => SC.rockTable(t, lt, () => { const k = spring(lt, .0, 3, .5); S.c.save(); S.c.translate(960, 790 - (1 - k) * 200); P.bottle(0, 0, 1.4, 1); S.c.restore(); })); outlined('1 LITRE', 1300, 330, 110, { fill: '#7fd8ff', alpha: clamp(lt * 4) }); }, { tr: 'flash' }, 'water');
  fx(A('one', 6, 0), 'thud', -8);
  shot(A('two', 6) - .1, (lt, d, t) => { flat(lt, push(d, 960, 640, 1.05, 1.2), {}, () => SC.rockTable(t, lt, () => { P.bottle(560, 790, 1.4, 1); for (let i = 0; i < 2; i++) { const k = spring(lt, .0 + i * .3, 3, .5); P.energyBar(1100 + i * 80, 790 - i * 70 - (1 - k) * 200, .8, 0, -.05 + i * .1); } })); outlined('2 BARS', 1400, 330, 110, { fill: UI.key, alpha: clamp(lt * 4) }); }, { tr: 'whip', dir: -1 }, 'bars');
  fx(A('two', 6) + .1, 'thud', -8); fx(A('two', 6) + .4, 'thud', -8);
  shot(A('headlamp', 6) - .1, (lt, d, t) => { flat(lt, pan(d, 1500, 960, 640, 1.1, 1.05), {}, () => SC.rockTable(t, lt, () => { P.bottle(360, 790, 1.2, 1); P.energyBar(760, 790, .7); P.headlamp(t, 1380, 600, 1.1, 1); P.mitt(1750, 760, 1, Math.PI * .9, { sleeve: 1800 }); })); }, { tr: 'whip', dir: 1 }, 'lamp in hand');
  shot(A('mountain', 6) - .1, (lt, d, t) => { flat(lt, FC(lt, d, [960, 900, 1.2], [960, 360, 1.12]), {}, () => SC.mountain(t, lt)); }, { tr: 'dip' }, 'mountain');
  fx(A('mountain', 6), 'rumble', -9);

  // ---- 7
  const tHi = P0(7) - .05, tLo = A('low', 7, 0) - .1;
  shot(tHi, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.04, 1.1), {}, () => SC.lampMode(t, lt, { mode: 'high' })); }, { tr: 'flash' }, 'high');
  shot(tLo, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.04, 1.1), {}, () => SC.lampMode(t, lt, { mode: 'low' })); }, { tr: 'whip', dir: 1 }, 'low');
  const tSw = A('so', 7) - .1;
  shot(tSw, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.05, 1.14), {}, () => { P.rockWall(t, W / 2, 500, lt > .6 ? 480 : 900, { k: lt > .6 ? .6 : 1, seed: 4, motes: false }); P.headlamp(t, W / 2, 620, 1.2, lt > .6 ? .35 : 1); P.mitt(W / 2 + 330 - clamp(lt / .5) * 160, 470, 1, Math.PI * .85, { sleeve: 1800 }); }); }, { tr: 'whip', dir: -1 }, 'switch low');
  fx(tSw + .55, 'click', -3);
  const tCr = A('crawl', 7) - .1;
  shot(tCr, (lt, d, t) => { flat(lt, pan(d, 800, 1100, 560, 1.06, 1.1), {}, () => SC.crawlSide(t, lt, { d })); }, { tr: 'whip', dir: 1 }, 'crawl');
  ticks(tCr, 7, .45, 'crunch', -12);
  shot(A('count', 7) - .1, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.04, 1.1), {}, () => SC.caveFace(t, lt, d, { hero: { mood: 'tired' } })); ['1', '2', '3'].forEach((n, i) => outlined(n, 1300 + i * 110, 380 - lt * 40 - i * 20, 100, { fill: UI.key, alpha: clamp((lt - i * .3) * 4) * (1 - clamp((lt - 1.6) / .5)) })); }, { tr: 'dip' }, 'count');
  const tBi = A('eight', 7) - .1;
  shot(tBi, (lt, d, t) => { flat(lt, push(d, 960, 640, 1.05, 1.2), {}, () => SC.rockTable(t, lt, () => { const n = Math.min(8, Math.floor(lt * 3)); for (let i = 0; i < 8; i++) { const a = i < n ? 1 : 0; S.c.save(); S.c.globalAlpha = .3 + .7 * clamp((lt - i * .33) * 5 + .01 < 0 ? 0 : 1); S.c.restore(); const x = 460 + i * 140, y = 770 - Math.sin(clamp((lt - i * .33) * 3) * Math.PI) * 40; S.c.fillStyle = '#c95a1e'; S.c.strokeStyle = '#16181d'; S.c.lineWidth = 6; S.c.beginPath(); S.c.roundRect(x, y - 60, 110, 70, 14); S.c.fill(); S.c.stroke(); S.c.fillStyle = '#f0c030'; S.c.fillRect(x + 4, y - 36, 102, 16); } })); outlined(String(Math.min(8, Math.floor((lt - .1) * 3) + 1)) + ' / 8', 1500, 300, 120, { fill: UI.key }); }, { tr: 'whip', dir: -1 }, 'bites');
  ticks(tBi, 8, .33, 'pop', -8);
  const tSp = A('sixteen', 7) - .1;
  shot(tSp, (lt, d, t) => { flat(lt, push(d, 960, 640, 1.05, 1.2), {}, () => SC.rockTable(t, lt, () => { P.bottle(760, 790, 1.5, 1 - clamp(lt / 2) * .3); for (let i = 0; i < 16; i++) { S.c.fillStyle = i < Math.floor(lt * 6) ? '#7fd8ff' : 'rgba(255,255,255,.3)'; S.c.fillRect(1100 + (i % 8) * 60, 560 + Math.floor(i / 8) * 70, 40, 50); } })); outlined('16 SIPS A DAY', 1340, 380, 90, { fill: '#7fd8ff' }); }, { tr: 'whip', dir: 1 }, 'sips');
  ticks(tSp, 6, .17, 'pour', -14);
  shot(A('you', 7, 2) - .1, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.04, 1.14), {}, () => { SC.caveFace(t, lt, d, { hero: { mood: lt % .8 < .4 ? 'worried' : 'neutral' } }); ['8', '16', '8', '16'].forEach((n, i) => { const k = clamp((lt - i * .45) / 1.2); outlined(n, 1450 - i * 70 + k * 150, 600 - k * 280, 110, { fill: '#ffe9a0', alpha: Math.sin(k * Math.PI) }); }); }); }, { tr: 'dip' }, 'numbers out loud');
  shot(A('because', 7) - .1, (lt, d, t) => { P.rockWall(t, W / 2, 540, lerp(760, 520, clamp(lt / d)), { k: 1, dark: .97, seed: 8 }); outlined('8 · 16', W / 2, 540, 160, { fill: 'rgba(255,233,160,.8)', alpha: .8 }); }, { tr: 'flash' }, 'voice keeps dark away');
  fx(A('because', 7), 'heartbeat', -8);


  // ---- 8
  const tSc = P0(8) - .05;
  shot(tSc, (lt, d, t) => { flat(lt, push(d, 900, 560, 1.05, 1.2), {}, () => SC.wallScratch(t, lt, {})); }, { tr: 'dip' }, 'scratch arrow');
  ticks(tSc + .2, 7, .22, 'crunch', -6);
  shot(A('arrow', 8, 1) - .1, (lt, d, t) => { flat(lt, push(d, 900, 560, 1.05, 1.15), {}, () => { SC.wallScratch(t, 9, {}); }); pill(t, A('arrow', 8, 1), A('arrow', 8, 1) + 2.6, 1300, 330, 'I CAME FROM HERE', { bg: UI.good, size: 70 }); }, { tr: 'whip', dir: 1 }, 'arrow means');
  shot(A('for', 8) - .1, (lt, d, t) => { flat(lt, pan(d, 800, 1000, 600, 1.05, 1.15), {}, () => SC.sleeper(t, lt)); }, { tr: 'dip' }, 'sleep');
  fx(A('for', 8), 'amb:dark');
  const tTl = A('one', 8, 0) - .1;
  shot(tTl, (lt, d, t) => { flat(lt, push(d, 900, 560, 1.05, 1.15), {}, () => SC.wallScratch(t, lt, { arrow: false, tally: lt < .8 ? 1 : lt < 1.8 ? 2 : 3 })); }, { tr: 'flash' }, 'tally');
  fx(tTl + .1, 'crunch', -6); fx(tTl + .9, 'crunch', -6);
  shot(A('if', 8) - .1, (lt, d, t) => { cw(t, lt, d, { cam: { x: 0, y: 150, z: lerp(-300, -150, clamp(lt / d)), f: 1000 }, hero: { X: 0, Z: 700, view: 'back', mood: 'tired' } }); }, { tr: 'whip', dir: -1 }, 'arrows back dark');
  shot(A('calendar', 8) - .2, (lt, d, t) => { flat(lt, push(d, 900, 560, 1.05, 1.12), {}, () => { SC.wallScratch(t, 9, { arrow: false, tally: 12 }); const c = S.c; c.strokeStyle = 'rgba(255,255,255,' + .5 * clamp(lt * 2) + ')'; c.lineWidth = 4; for (let i = 0; i <= 7; i++) { c.beginPath(); c.moveTo(500 + i * 130, 240); c.lineTo(500 + i * 130, 640); c.stroke(); } for (let j = 0; j <= 3; j++) { c.beginPath(); c.moveTo(500, 240 + j * 133); c.lineTo(1410, 240 + j * 133); c.stroke(); } }); }, { tr: 'flash' }, 'calendar');

  // ---- 9
  const dayTxt = (t, a, b, txt) => outlined(txt, W / 2, 300, 200, { fill: UI.key, sw: .08, alpha: clamp((t - a) * 6) * (1 - clamp((t - b + .3) * 3)) });
  shot(P0(9) - .05, (lt, d, t) => { cw(t, lt, d, { cam: { x: 0, y: 150, z: -250, f: 1000 }, hero: { X: -50, Z: 450, view: 'back', mood: 'worried', legL: [Math.sin(lt * 7) * .35, 0], legR: [-Math.sin(lt * 7) * .35, 0] }, narrow: .9, narrowZ: 700 }); dayTxt(t, P0(9), A('narrow', 9), 'DAY 1'); }, { tr: 'dip' }, 'day1');
  shot(A('narrow', 9) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540, 1.04, 1.12), {}, () => SC.squeeze(t, lt)); }, { tr: 'whip', dir: 1 }, 'squeeze');
  fx(A('narrow', 9), 'groan', -8);
  const tD2 = A('day', 9, 1) - .1;
  shot(tD2, (lt, d, t) => { flat(lt, push(d, 960, 640, 1.05, 1.15), {}, () => SC.rockTable(t, lt, () => { P.bottle(960, 790, 1.5, Math.max(0, .1 - lt * .05), { rot: 0 }); const ph = (lt * 1.2) % 1; S.c.fillStyle = '#9fd0ff'; ell(960, 790 - 400 + ph * 400, 6, 11); S.c.fill(); })); dayTxt(t, tD2 + .1, tD2 + 3, 'DAY 2'); }, { tr: 'flash' }, 'day2 water gone');
  shot(A('lick', 9) - .1, (lt, d, t) => { flat(lt, push(d, 1000, 560, 1.05, 1.14), {}, () => SC.wetWall(t, lt)); }, { tr: 'whip', dir: -1 }, 'lick');
  fx(A('lick', 9), 'drip', -8); ticks(A('lick', 9), 3, .6, 'drip', -10);
  const tD3 = A('day', 9, 2) - .1;
  shot(tD3, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.05, 1.12), {}, () => SC.batteries(t, lt, { age: .12 })); dayTxt(t, tD3 + .1, tD3 + 2.4, 'DAY 3'); }, { tr: 'flash' }, 'day3 batteries');
  shot(A('white', 9) - .1, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.05, 1.1), {}, () => SC.batteries(t, lt, { age: clamp(lt / (d - .3)) })); }, { tr: 'dip' }, 'white yellow orange');

  // ---- 10
  shot(P0(10) - .05, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.05, 1.15), {}, () => SC.flicker(t, lt, {})); }, { tr: 'dip' }, 'dying lamp');
  ticks(P0(10), 6, .35, 'buzz', -14);
  shot(A('tap', 10) - .15, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.05, 1.15), {}, () => SC.flicker(t, lt, { tap: 1 })); }, { tr: 'flash' }, 'tap');
  ticks(A('tap', 10) + .1, 3, .3, 'click', -8);
  shot(A('swap', 10, 0) - .1, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.05, 1.12), {}, () => SC.swapHand(t, lt)); }, { tr: 'whip', dir: 1 }, 'swap');
  shot(A('then', 10) - .1, (lt, d, t) => { SC.shrinkLight(t, lt, d); }, { tr: 'dip' }, 'circle shrinks');
  fx(A('then', 10), 'powerdown', -6); fx(A('dark', 10) - .2, 'amb:none');

  // ---- 11
  shot(P0(11) - .05, (lt, d, t) => { flat(lt, push(d, W / 2, 500, 1.1, 1.3), {}, () => SC.windFace(t, lt, d)); }, { tr: 'dip' }, 'wind face');
  fx(A('wind', 11), 'wind', -6);
  shot(A('you', 11, 1) - .1, (lt, d, t) => { SC.tunnelToStars(t, lt, d); }, { tr: 'whip', dir: 1 }, 'follow wind');
  const tOut = A('push', 11) - .15;
  shot(tOut, (lt, d, t) => { flat(lt, push(d, 960, 700, 1.05, 1.2), {}, () => SC.headOut(t, lt, d)); }, { tr: 'flash' }, 'head out');
  fx(tOut + .3, 'wind', -4); fx(tOut + .3, 'amb:night'); resAt(tOut + .5, { day: 3, men: 1 });
  shot(A('under', 11) - .1, (lt, d, t) => { flat(lt, push(d, W / 2, 560, 1.05, 1.15), {}, () => SC.starFace(t, lt, d)); }, { tr: 'dip' }, 'stars tears');
  fx(A('under', 11), 'sparkle', -8);


  // ======================================================================== ВЫХОД И ДОРОГА 12–17
  fx(P0(12), 'amb:night'); fx(P0(12), 'mus', .3);
  shot(P0(12) - .05, (lt, d, t) => { flat(lt, pan(d, 1000, 1300, 800, 1.1, 1.2), {}, () => SC.stumble(t, lt, d)); }, { tr: 'dip' }, 'stumble');
  ticks(P0(12), 6, .5, 'step', -12);
  shot(A('stars', 12) - .1, (lt, d, t) => { flat(lt, [[0, 960, 300, 1.1], [d, 960, 380, 1.3]], {}, () => { SC.starSky(t, lt * .03); S.c.fillStyle = '#05080f'; S.c.fillRect(-50, 700, W + 100, 500); hero(960, 700, 40, { view: 'back', mood: 'happy', lamp: true }); }); }, { tr: 'whip', dir: 1 }, 'stars everywhere');
  shot(A('no', 12) - .1, (lt, d, t) => { flat(lt, push(d, 1000, 600, 1.05, 1.2), {}, () => { const r = SC.carparkScene(t, {}); hero(r.stand.x + 300, r.stand.y, r.stand.R, { view: 'back', mood: 'worried', facing: -1 }); }); }, { tr: 'dip' }, 'no hum');
  fx(A('no', 12), 'amb:none');
  shot(A('one', 12) - .1, (lt, d, t) => { flat(lt, pan(d, 1500, 960, 620, 1.0 + .05, 1.1), {}, () => SC.carparkScene(t, { clothes: true })); }, { tr: 'whip', dir: -1 }, 'other car');
  fx(A('one', 12), 'engine', -10);
  shot(A('engine', 12) - .1, (lt, d, t) => { flat(lt, push(d, 1180, 640, 1.8, 2.2), {}, () => SC.carparkScene(t, { clothes: true })); }, { tr: 'flash' }, 'exhaust');
  shot(A("driver's", 12) - .1, (lt, d, t) => { flat(lt, push(d, 940, 590, 2.0, 2.5), {}, () => SC.carparkScene(t, { clothes: true })); }, { tr: 'whip', dir: 1 }, 'open door');
  fx(A("driver's", 12), 'door', -10);

  // ---- 13
  const tJ = P0(13) - .05;
  shot(tJ, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.04, 1.1), {}, () => SC.seatClose(t, lt, {})); }, { tr: 'dip' }, 'seat clothes');
  [.2, .55, .9, 1.25, 1.6].forEach(a => fx(tJ + a + .1, 'thud', -10));
  shot(A('boots', 13) - .1, (lt, d, t) => { flat(lt, [[0, 1450, 800, 1.5], [d, 1450, 800, 1.8]], {}, () => SC.seatClose(t, 9, {})); }, { tr: 'whip', dir: 1 }, 'boots');
  shot(A('wedding', 13) - .1, (lt, d, t) => { flat(lt, push(d, 1000, 960, 1.9, 2.4), {}, () => { SC.seatClose(t, 9, {}); P.mitt(1300 - clamp(lt / 1.2) * 280, 760 + clamp(lt / 1.2) * 150, 1.1, Math.PI * .75, { sleeve: 1800 }); }); }, { tr: 'flash' }, 'ring');
  fx(A('wedding', 13) + 1, 'ping', -6);
  shot(A('everything', 13) - .1, (lt, d, t) => { flat(lt, pan(d, 1100, 900, 600, 1.1, 1.2), {}, () => { const r = SC.carparkScene(t, { clothes: true }); hero(r.stand.x + 100, r.stand.y, r.stand.R * 1.1, { view: 'side', facing: -1, mood: 'scared' }); }); }, { tr: 'dip' }, 'no man');

  // ---- 14
  fx(P0(14), 'amb:calm'); fx(P0(14), 'engine', -8);
  shot(P0(14) - .05, (lt, d, t) => { SC.carSide(t, lt, d, {}); }, { tr: 'whip', dir: 1 }, 'drive');
  shot(A('and', 14) - .1, (lt, d, t) => { flat(lt, push(d, 980, 560, 1.04, 1.12), {}, () => SC.roadScene(t, lt, { drive: lt * .012, hx: 1.6, hz: 6, view: 'back' })); }, { tr: 'dip' }, 'road tells');
  shot(A('cars', 14, 0) - .1, (lt, d, t) => { flat(lt, pan(d, 700, 1300, 560, 1.4, 1.5), {}, () => SC.roadScene(t, lt, { drive: .03, hx: 1.6, hz: 6, view: 'side', facing: 1, mood: 'scared', h: { armL: [0, 0] } })); }, { tr: 'whip', dir: -1 }, 'ditch');
  shot(A('cars', 14, 1) - .1, (lt, d, t) => { flat(lt, push(d, 830, 520, 2.2, 2.6), {}, () => SC.roadScene(t, lt, { drive: .35, hx: 1.2, hz: 8, view: 'back' })); }, { tr: 'whip', dir: 1 }, 'tree');
  shot(A('trucks', 14) - .1, (lt, d, t) => { flat(lt, push(d, 980, 520, 1.1, 1.3), {}, () => SC.roadScene(t, lt, { drive: .52, hx: .2, hz: 7, view: 'back' })); }, { tr: 'flash' }, 'trucks across');
  fx(A('trucks', 14), 'beep', -6);
  const tH = A('three', 14) - .1;
  shot(tH, (lt, d, t) => { flat(lt, [[0, 980, 480, 2.6], [d, 980, 470, 3.2]], {}, () => SC.roadScene(t, lt, { drive: .52, hero: false })); }, { tr: 'whip', dir: -1 }, 'hazard blink');
  ticks(tH, 8, .3, 'tick', -10);

  // ---- 15
  fx(P0(15), 'amb:wind');
  shot(P0(15) - .05, (lt, d, t) => { flat(lt, push(d, 960, 560, 1.04, 1.14), {}, () => SC.crashScene(t, lt, { hx: -2.5, hz: 6, view: 'back' })); }, { tr: 'dip' }, 'see field');
  shot(A('passenger', 15) - .1, (lt, d, t) => { flat(lt, pan(d, 1100, 800, 540, 1.7, 1.9), {}, () => SC.crashScene(t, lt, { hero: false })); }, { tr: 'whip', dir: 1 }, 'jet broken');
  shot(A('fire', 15) - .1, (lt, d, t) => { flat(lt, pan(d, 500, 1400, 580, 1.5, 1.5), {}, () => SC.crashScene(t, lt, { hero: false })); }, { tr: 'whip', dir: -1 }, 'fire trucks cold');
  shot(A('and', 15, 0) - .1, (lt, d, t) => { flat(lt, push(d, 780, 620, 2.0, 2.4), {}, () => SC.crashScene(t, lt, { hero: false })); pill(t, A('every', 15) , A('every', 15) + 3, 1300, 300, 'ALL WOMEN', { bg: UI.hot, size: 90, rot: .03 }); }, { tr: 'flash' }, 'all women');
  fx(A('every', 15), 'hit', -4);
  shot(A('woman', 15, 0) - .15, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.04, 1.12), {}, () => SC.womanFace(t, lt, {})); }, { tr: 'dip' }, 'woman face');

  // ---- 16
  fx(P0(16), 'amb:calm'); fx(P0(16), 'static', -4);
  shot(P0(16) - .05, (lt, d, t) => { flat(lt, push(d, 1400, 880, 1.2, 1.5), {}, () => SC.radioClose(t, lt, { static: true })); }, { tr: 'dip' }, 'radio dial');
  shot(A('woman', 16, 0) - .1, (lt, d, t) => { const c = S.c; P.vg('#0a1420', '#04080e'); const st = ['88.1', '92.5', '95.7', '99.3', '103.4'], i = Math.min(4, Math.floor(lt / 1.0)); outlined(st[i] + ' FM', W / 2, 330, 220, { fill: '#5cf0b0' }); P.eqBars(t, 560, 480, 800, 300, 40, lt % 1 > .15 ? 1 : .05, '#5cf0b0', i + 1); outlined('A WOMAN\'S VOICE', W / 2, 860, 70, { fill: '#ffb0d0' }); }, { tr: 'whip', dir: 1 }, 'stations');
  ticks(A('woman', 16, 0), 4, 1, 'beep', -8);
  shot(A('on', 16, 0) - .1, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.04, 1.12), {}, () => SC.caveFace(t, lt, d, { k: .1, hero: { mood: 'worried', lamp: false } })); }, { tr: 'dip' }, 'listen');

  // ---- 17
  shot(P0(17) - .05, (lt, d, t) => { UIX.newsTicker(t, lt, { text: 'ALL MALES DISAPPEARED' }); }, { tr: 'flash' }, 'news ticker');
  fx(P0(17), 'radio', -6);
  shot(A('men', 17) - .1, (lt, d, t) => { UIX.newsTicker(t, lt + 3, { text: 'MEN AND BOYS. EVERY AGE.' }); }, { tr: 'whip', dir: 1 }, 'men boys');
  shot(A('every', 17, 1) - .1, (lt, d, t) => { UIX.worldClock(t, lt + 3.2, {}); for (let i = 0; i < 3; i++) { const k = (lt * .8 + i / 3) % 1; S.c.strokeStyle = `rgba(255,210,63,${.6 * (1 - k)})`; S.c.lineWidth = 6; S.c.beginPath(); S.c.arc(960, 500, 100 + k * 700, 0, TAU); S.c.stroke(); } outlined('EVERY COUNTRY', 1300, 130, 80, { fill: UI.key }); }, { tr: 'whip', dir: -1 }, 'every country');
  shot(A('scientists', 17) - .1, (lt, d, t) => { flat(lt, push(d, 1400, 880, 1.2, 1.35), {}, () => SC.radioClose(t, lt, { static: false, freq: 95.7, dial: 1 })); pill(t, A('scientists', 17), A('scientists', 17) + 2.5, 600, 300, 'NO EXPLANATION', { bg: '#3a3d44', size: 80 }); }, { tr: 'dip' }, 'no explanation');
  fx(A('please', 17), 'radio', -6);
  shot(A('please', 17) - .1, (lt, d, t) => { P.vg('#0a1420', '#04080e'); P.eqBars(t, 460, 380, 1000, 360, 50, 1, '#5cf0b0', 4); outlined('STAY HOME. STAY CALM.', W / 2, 860, 90, { fill: '#9fc' }); }, { tr: 'flash' }, 'stay calm');


  // ======================================================================== МИР БЕЗ МУЖЧИН 18–20
  fx(P0(18), 'mus', .35); fx(P0(18), 'amb:calm');
  shot(P0(18) - .05, (lt, d, t) => { flat(lt, push(d, 1400, 880, 1.3, 1.1), {}, () => SC.radioClose(t, lt, { dial: 1, freq: 95.7 })); pill(t, A("here's", 18) , A("here's", 18) + 2.2, 700, 300, 'WHAT THE RADIO DOESN\'T SAY', { bg: UI.hot, size: 60 }); }, { tr: 'dip' }, 'radio doesnt say');
  fx(P0(18) + .6, 'click', -4);
  shot(A('think', 18) - .1, (lt, d, t) => { flat(lt, pan(d, 700, 1300, 560, 1.15, 1.3), {}, () => SC.roadScene(t, lt, { drive: .02, hx: 1.2, hz: 5, view: 'back' })); outlined('SUNDAY, 3:12 PM', W / 2, 150, 100, { fill: UI.key }); }, { tr: 'whip', dir: 1 }, 'who was driving');
  shot(A('america', 18) - .1, (lt, d, t) => { SC.jobs(t, lt, 1); }, { tr: 'flash' }, 'jobs truck');
  shot(A('ninetyseven', 18) - .1, (lt, d, t) => { SC.jobs(t, lt, 2); }, { tr: 'whip', dir: -1 }, 'jobs elec');
  shot(A('ninetyfive', 18, 0) - .1, (lt, d, t) => { SC.jobs(t, lt, 3); }, { tr: 'whip', dir: 1 }, 'jobs constr');
  shot(A('most', 18) - .1, (lt, d, t) => { SC.jobs(t, lt, 4); }, { tr: 'flash' }, 'jobs pilots');
  shot(A('almost', 18) - .1, (lt, d, t) => { SC.jobs(t, lt, 5); }, { tr: 'whip', dir: -1 }, 'jobs miners');
  ticks(A('america', 18), 5, 1.4, 'pop', -8);

  shot(P0(19) - .05, (lt, d, t) => { flat(lt, push(d, 960, 540, 1.04, 1.12), { shakes: [.3] }, () => SC.trucksSwerve(t, lt)); }, { tr: 'flash' }, 'trucks swerve');
  fx(P0(19), 'engine', -6); fx(P0(19) + 1.2, 'glass', -6);
  shot(A('planes', 19) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540, 1.04, 1.12), {}, () => SC.planesBank(t, lt)); }, { tr: 'whip', dir: 1 }, 'planes bank');
  fx(A('planes', 19), 'jet', -8);
  shot(A('power', 19) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540, 1.04, 1.1), {}, () => SC.powerPlant(t, lt)); }, { tr: 'whip', dir: -1 }, 'power plant');
  ticks(A('power', 19), 6, .35, 'zap', -12);
  shot(A('for', 19) - .1, (lt, d, t) => { SC.usDim(t, lt, d); }, { tr: 'dip' }, 'us map stumbles');
  fx(A('for', 19), 'powerdown', -6);

  shot(P0(20) - .05, (lt, d, t) => { SC.pieHalf(t, lt); }, { tr: 'flash' }, 'half workforce');
  fx(P0(20), 'mus', .4);
  shot(A('nurses', 20) - .1, (lt, d, t) => { SC.hospital(t, lt, d); }, { tr: 'whip', dir: 1 }, 'hospital');
  ticks(A('nurses', 20), 3, .8, 'cart', -10);
  shot(A('engineers', 20) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540, 1.04, 1.12), {}, () => SC.controlRoom(t, lt)); }, { tr: 'whip', dir: -1 }, 'control room');
  shot(A('pilots', 20) - .1, (lt, d, t) => { SC.liftoff(t, lt, d); }, { tr: 'whip', dir: 1 }, 'captain');
  fx(A('are', 20, 0) , 'jet', -8);
  shot(A('the', 20, 3) - .1, (lt, d, t) => { flat(lt, push(d, 960, 540, 1.04, 1.1), {}, () => { const r = SC.town(t, lt, { warm: .15, lit: 1 }); P.streetPeople(t, r, { n: 18, men: 0, d0: 5, d1: 18, x0: -3.5, x1: 3.5, seed: 31 }); }); }, { tr: 'dip' }, 'world changes');
  shot(A('fast', 20) - .1, (lt, d, t) => { flat(lt, [[0, 900, 540, 1.3], [d, 1100, 540, 1.7]], {}, () => { const r = SC.town(t, lt, { warm: .15, lit: 1 }); P.streetPeople(t, r, { n: 22, men: 0, d0: 4, d1: 14, x0: -3.5, x1: 3.5, seed: 33, speed: 2 }); }); }, { tr: 'flash' }, 'fast');
  fx(A('fast', 20), 'whoosh', -6);

  // ======================================================================== ГОРОДОК 21–25
  fx(P0(21), 'amb:calm'); fx(P0(21), 'mus', .3);
  shot(P0(21) - .05, (lt, d, t) => { flat(lt, push(d, 960, 560, 1.04, 1.1), {}, () => { const r = SC.town(t, lt, { warm: .22 }); const k = clamp(lt / d), s = OUT.standAt(r.cm, .5, lerp(5, 10, 1 - k)); const ph = stepPhase(lt * 90, s.R); const w = walkPose(ph, .8); hero(s.x, s.y, s.R, { view: 'back', mood: 'tired', legL: w.legL, legR: w.legR, armL: w.armL, armR: w.armR }); }); }, { tr: 'dip' }, 'reach town');
  ticks(P0(21), 6, .5, 'step', -12);
  shot(A('playground', 21) - .1, (lt, d, t) => { flat(lt, [[0, 1500, 470, 2.0], [d, 1640, 470, 2.6]], {}, () => SC.playground(t, lt)); }, { tr: 'whip', dir: 1 }, 'swing');
  fx(A('swing', 21), 'chain', -8); ticks(A('swing', 21), 3, 1, 'wind', -14);
  shot(A('red', 21) - .1, (lt, d, t) => { flat(lt, pan(d, 800, 1100, 700, 1.1, 1.2), {}, () => SC.sandBall(t, lt, d)); }, { tr: 'whip', dir: -1 }, 'red ball');
  shot(A('school', 21) - .1, (lt, d, t) => { flat(lt, pan(d, 800, 1150, 580, 1.1, 1.25), {}, () => SC.schoolBus(t, lt)); }, { tr: 'whip', dir: 1 }, 'school bus');
  fx(A('doors', 21), 'door', -8);
  shot(A("it's", 21) - .1, (lt, d, t) => { flat(lt, push(d, 960, 560, 1.04, 1.14), {}, () => { const r = SC.town(t, lt, { warm: .2 }); const s = OUT.standAt(r.cm, .5, 8); hero(s.x, s.y, s.R, { view: 'back', mood: 'tired' }); }); }, { tr: 'dip' }, 'quiet street');

  shot(P0(22) - .05, (lt, d, t) => { flat(lt, [[0, 960, 620, 1.5], [d, 1000, 640, 1.8]], { shakes: [.2] }, () => SC.powerLine(t, lt)); }, { tr: 'flash' }, 'power line');
  fx(P0(22), 'zap', -3); ticks(P0(22), 8, .3, 'zap', -8);
  shot(A('two', 22) - .1, (lt, d, t) => { flat(lt, push(d, 960, 700, 1.7, 1.9), {}, () => SC.readManual(t, lt)); }, { tr: 'whip', dir: 1 }, 'read manual');
  shot(A('one', 22, 0) - .1, (lt, d, t) => { flat(lt, push(d, 960, 560, 1.3, 1.5), {}, () => SC.ladderClimb(t, lt, d)); }, { tr: 'whip', dir: -1 }, 'climb');
  fx(A('one', 22, 0), 'clank', -8);
  shot(A('forty', 22) - .1, (lt, d, t) => { P.vg('#0a0d16', '#05070c'); P.clockFace(t, lt, { rate: 14, steps: 40 }); outlined('40 MINUTES LATER', W / 2, 960, 90, { fill: UI.key }); }, { tr: 'dip' }, '40 min');
  ticks(A('forty', 22), 12, .15, 'tick', -10);
  shot(A('every', 22, 0) - .1, (lt, d, t) => { flat(lt, push(d, 960, 560, 1.04, 1.12), {}, () => SC.lightsOn(t, lt, d)); }, { tr: 'flash' }, 'lights on');
  fx(A('every', 22, 0) + .5, 'zap', -4); fx(A('cheer', 22), 'crowd', -4);

  shot(P0(23) - .05, (lt, d, t) => { flat(lt, push(d, 960, 520, 1.04, 1.14), {}, () => SC.ferris(t, lt, d, {})); }, { tr: 'dip' }, 'ferris');
  shot(A('one', 23) - .1, (lt, d, t) => { flat(lt, [[0, 960, 220, 2.4], [d, 960, 200, 2.8]], {}, () => SC.ferris(t, lt, d, { girl: true })); }, { tr: 'whip', dir: 1 }, 'gondola');
  fx(A('one', 23), 'chain', -8);
  shot(A('girl', 23) - .1, (lt, d, t) => { flat(lt, [[0, 960, 150, 4.0], [d, 960, 150, 4.4]], {}, () => SC.ferris(t, lt, d, { girl: true })); }, { tr: 'flash' }, 'girl waves');
  shot(A('below', 23) - .1, (lt, d, t) => { SC.ladderTruck(t, lt, d); }, { tr: 'whip', dir: -1 }, 'ladder truck');
  fx(A('rolls', 23), 'engine', -8);
  shot(A('you', 23) - .1, (lt, d, t) => { flat(lt, push(d, W / 2, 500, 1.1, 1.2), {}, () => SC.caveFace(t, lt, d, { k: .05, hero: { mood: 'scared', lamp: false, tilt: 0 } })); }, { tr: 'dip' }, 'hold breath');

  fx(P0(24), 'radio', -5); fx(P0(24), 'amb:hall');
  shot(P0(24) - .05, (lt, d, t) => { flat(lt, push(d, 1000, 540, 1.04, 1.12), {}, () => SC.dispatcher(t, lt, {})); }, { tr: 'dip' }, 'police desk');
  shot(A('awake', 24) - .1, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.08), {}, () => SC.eyesClose(t, lt)); outlined('60 HOURS AWAKE', W / 2, 920, 90, { fill: UI.key }); }, { tr: 'whip', dir: 1 }, 'tired eyes');
  shot(A('nine', 24) - .1, (lt, d, t) => { flat(lt, push(d, 900, 540, 1.1, 1.3), {}, () => SC.dispatcher(t, lt, {})); outlined('911', 1500, 220, 200, { fill: UI.hot, rot: .04, alpha: 1 }); }, { tr: 'flash' }, '911');
  ticks(A('nine', 24), 3, .9, 'beep', -8);
  shot(A('stay', 24) - .1, (lt, d, t) => { flat(lt, push(d, W / 2, H / 2, 1.0, 1.08), {}, () => SC.eyesClose(t, lt)); P.eqBars(t, 760, 800, 400, 100, 24, 1, '#ffb0d0', 3); }, { tr: 'whip', dir: -1 }, 'stay with me');
  shot(A('she', 24, 0) - .1, (lt, d, t) => { flat(lt, pan(d, 1100, 800, 560, 1.1, 1.2), {}, () => SC.dispatcher(t, lt, {})); }, { tr: 'whip', dir: 1 }, 'never stops');
  shot(A('because', 24) - .1, (lt, d, t) => { flat(lt, push(d, 1000, 540, 1.04, 1.12), {}, () => SC.kitchenCall(t, lt)); }, { tr: 'dip' }, 'other end of call');

  shot(P0(25) - .05, (lt, d, t) => { SC.carWindow(t, lt); }, { tr: 'dip' }, 'stomach');
  fx(P0(25) + .3, 'groan', -6);
  shot(A('nobody', 25) - .1, (lt, d, t) => { flat(lt, push(d, 960, 560, 1.04, 1.12), {}, () => { const r = SC.town(t, lt, { warm: .1 }); P.streetPeople(t, r, { n: 10, men: 0, d0: 5, d1: 20, x0: -3.5, x1: 3.5, seed: 41 }); const s = OUT.standAt(r.cm, .5, 5); hero(s.x, s.y, s.R, { view: 'back', mood: 'tired' }); }); }, { tr: 'whip', dir: 1 }, 'nobody noticed');
  shot(A('next', 25) - .1, (lt, d, t) => { flat(lt, [[0, 1100, 500, 1.6], [d, 1100, 470, 2.4]], {}, () => SC.gasSign(t, lt, d)); }, { tr: 'flash' }, 'gas sign');
  shot(A('change', 25, 1) - .3, (lt, d, t) => { flat(lt, push(d, 960, 560, 1.04, 1.2), {}, () => { const r = SC.gasSign(t, lt, d); const k = clamp(lt / d), s = OUT.standAt(r.cm, .5, lerp(6, 14, k)); const w = walkPose(lt * 1.5, .8); hero(s.x, s.y, s.R, { view: 'back', mood: 'determined', legL: w.legL, legR: w.legR, armL: w.armL, armR: w.armR }); }); }, { tr: 'dip' }, 'walk to gas');
  ticks(A('change', 25, 1), 5, .5, 'step', -12); fx(A('next', 25), 'riser', -8, 2);

}
