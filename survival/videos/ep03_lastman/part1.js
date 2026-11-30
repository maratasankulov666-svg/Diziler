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
  shot(tBk, (lt, d, t) => { P.black(); const k = clamp((lt - .5) / .6); glow(W / 2, H / 2 + 40, 260 * k, '#ffe9a0', .35 * k); glow(W / 2, H / 2 + 40, 60 * k, '#fff4cc', .8 * k); }, { tr: 'dip' }, 'black lamp');
  fx(tBk, 'heartbeat', -5);

  // ---- 3
  fx(P0(3) - .1, 'amb:wind'); fx(P0(3) - .1, 'mus', .4);
  shot(P0(3) - .1, (lt, d, t) => { SC.caveWalk(t, lt, d); }, { tr: 'dip' }, 'cave exit dusk');
  ticks(P0(3) + .3, 5, .45, 'step', -14);
  const t300 = A('and', 3) - .05;
  shot(t300, (lt, d, t) => { SC.depthCard(t, lt, d); }, { tr: 'flash' }, '300 m card');
  fx(t300, 'riser', -8, 1.6); fx(t300 + 1.3, 'hit', -2); fx(t300 + 1.3, 'rumble', -8);
  // карточка «воскресенье» в паузе между 3 и 4
  const tCard = PE(3) + .12;
  shot(tCard, (lt, d, t) => { card(t, lt, d, 'THE DAY IT HAPPENED', 'SUNDAY', '3:12 PM'); }, { tr: 'dip' }, 'CARD SUNDAY');
  noSubAt(tCard, P0(4) - .02); fx(tCard, 'hit', -4);
}
