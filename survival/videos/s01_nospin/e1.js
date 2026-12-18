// Серия 1 «The Sun Rose. Then It Changed Its Mind.» — раскадровка. Тайминги: e1/words.json (до озвучки ?fake=1).
// Восток = вправо, запад = влево (ночь слева). Правила кадра: engine2/RULES.md.
import { makeScene } from './base.js';
import * as K from './kit.js';
import { S, clamp, lerp, eIO, eOut, rnd, ell, rr, poly, glow, puff, stars, hero, personDraw, T, UI, pill, mk, PU, PA, PO, mixC } from '../ep06_insects/sk.js';
import * as P6 from '../ep06_insects/props.js';
import * as L5 from '../ep05_ocean/loc.js';
import * as UI2 from '../../engine2/lastman_ui.js';
import { snow } from '../../engine2/fx.js';

import { c, sub, hw, zoom, hosp, bgHosp, news, space, roof, clock, big, titleCard, beach, street, darkRoad } from './sets.js';
const SC = makeScene('e1', X => {
  const M = mk(X), { A, P0, PE, AT, fx, resAt, seq, V, HC, walkHero, dayCard } = M;
  const PCb = (who, bg, o = {}) => V((t, lt, d) => { bg(t, lt, d); K.bust(t, who, { ...o, mood: typeof o.mood === 'function' ? o.mood(lt, d) : o.mood }); if (o.after) o.after(t, lt, d); }, o.ks || (d => PU(d, 960, 600, 1, 1.07)));
  const HB = (bg, o = {}) => V((t, lt, d) => { bg(t, lt, d); K.heroBust(t, o); if (o.after) o.after(t, lt, d); }, o.ks || (d => PU(d, 960, 600, 1, 1.07)));
  const breath = (t, lt) => { if (Math.sin(lt * 2.4) > .3) puff(t, Math.floor(lt * 2.4 / 6.283) * 2.618, 1060, 560, { n: 10, spread: 120, size: 22, life: 1.2, a: .35, color: '235,240,250', g: -40, seed: 3 }); };
  const DUSK = { light: .38, sun: { x: 1650, alt: 50 } };

  // ===================== КРЮЧОК (0–5)
  fx(P0(0), 'amb:calm'); fx(P0(0), 'mus', .4);
  seq(0, [
    [null, V(clock('6:12 AM'), d => PU(d, 960, 520, 1, 1.1)), { pre: .3 }],
    ['sun', V(sub({ f: (lt, d) => ({ light: .5, sun: { x: 1500, alt: lerp(0, 130, eOut(clamp(lt / d))) } }) }), d => PO(d, 1300, 560, 1.15, 1.02))],
    ['changed', V((t, lt, d) => { sub({ light: .55, sun: { x: 1500, alt: 130 + Math.sin(lt * 9) * 6 * Math.max(0, 1 - lt) } })(t, lt, d); K.heroBust(t, { x: 600, mood: 'scared', look: [8, -6], R: 140 }); }, d => PU(d, 900, 600, 1, 1.06)), { hits: [.05] }],
    ['going', V(sub({ f: (lt, d) => ({ light: lerp(.55, .4, lt / d), sun: { x: 1500, alt: lerp(130, 60, clamp(lt / d)) } }) }), d => PU(d, 1400, 600, 1.1, 1.2))],
    ['east', V((t, lt, d) => { sub({ light: .4, sun: { x: 1500, alt: 55 } })(t, lt, d); pill(lt, .05, 99, 1500, 420, 'EAST', { bg: UI.hot, size: 70 }); pill(lt, .3, 99, 300, 420, 'WEST', { bg: '#2a3a6a', size: 50 }); }, d => PO(d, 960, 540, 1.1, 1))],
  ]);
  fx(A('sun', 0), 'riser', -10); fx(A('changed', 0), 'hit', -6);
  seq(1, [
    [null, V((t, lt, d) => { space(t); const k = clamp(lt / d); K.earthSpin(t, lt, 960, 540, 330, { pos: 600 * (1 - (1 - k) ** 3), arrow: 1, arrowCol: k > .6 ? UI.hot : UI.key }); }, d => PU(d, 960, 540, 1, 1.08))],
    [['stopped', 1], big('STOPPED.', { fill: UI.hot, size: 240 }), { tr: 'flash' }],
  ]);
  fx(P0(1), 'amb:space'); fx(A('stopped', 1, 1), 'hit', -2);
  seq(2, [
    [null, V(hw({ ...DUSK, walkers: 30, f: lt => ({ night: .25 + lt * .006 }) }), d => PA(d, 1100, 820, 540, 1.1)), { tr: 'dip' }],
    ['two', V((t, lt, d) => { K.infoBg('#0c1224'); walkHero(lt, d, 300, 300 + d * 110, 860, 70, { mood: 'neutral' }); K.bigText(lt, .05, '2.5 MPH', 960, 330, 200, { fill: UI.key }); K.bigText(lt, .6, 'WALKING SPEED', 960, 480, 70); }), { tr: 'whip' }],
    ['behind', V(hw({ ...DUSK, walkers: 20, f: (lt, d) => ({ night: lerp(.25, .55, eIO(lt / d)) }) }), d => PA(d, 700, 1000, 540, 1.12))],
    ['six', big('6 MONTHS', { col: '#03050c', sub: 'OF NIGHT' })],
    ['minus', V((t, lt, d) => { K.infoBg('#0a1830'); snow(t, { n: 160 }); K.bigText(lt, .05, '-40°', 960, 560, 300, { fill: '#bfe6ff' }); }), { hits: [.05] }],
    ['mercy', HB((t, lt, d) => hw({ light: .1, night: .8 })(t, lt, d), { mood: 'scared', tint: ['#0a1840', .35] })],
  ]);
  fx(P0(2), 'amb:wind'); fx(A('minus', 2), 'hit', -6);
  seq(3, [
    [null, big('ONE RULE', { fill: UI.key })],
    ['keep', V((t, lt, d) => { hw({ ...DUSK, night: .2 })(t, lt, d); walkHero(lt, d, 500, 500 + d * 110, 900, 64, { mood: 'neutral', light: 1 }); }, d => PA(d, 800, 1000, 560, 1.15))],
    ['stop', V((t, lt, d) => { hw({ light: lerp(.38, .1, eIO(lt / d)), sun: { x: 1650, alt: 40 }, night: lerp(.3, .8, eIO(lt / d)), frost: lt > d * .5 ? 1 : 0 })(t, lt, d); hero(960, 900, 64, { view: 'front', mood: lt > d * .4 ? 'scared' : 'worried' }); }, d => PU(d, 960, 640, 1.05, 1.2)), { hits: [d => d * .5] }],
  ]);
  fx(A('stop', 3), 'heartbeat', -6);
  seq(4, [
    [null, big('DAY 41', { col: '#03050c', fill: UI.key, size: 230 }), { tr: 'flash' }],
    ['sit', V((t, lt, d) => { K.world(t, { light: .12, night: .62, snowy: 1, road: false, sun: { x: 1750, alt: lerp(14, -10, lt / d) } }); snow(t, { n: 120 }); hero(900, 930, 66, { view: 'back', legL: [1.4, -1.4], legR: [1.4, -1.4], groundDy: 70 }); }, d => PO(d, 1000, 600, 1.15, 1))],
    ['purpose', HB((t, lt, d) => { K.world(t, { light: .1, night: .7, snowy: 1, road: false }); snow(t, { n: 120 }); }, { mood: 'neutral', look: [8, 0], tint: ['#1a2a60', .3] })],
  ]);
  fx(A('purpose', 4), 'hit', -8);
  seq(5, [
    [null, V((t, lt) => UI2.phoneScreen(t, lt, { title: 'Mom', buzz: .1 }), d => PU(d, 960, 520, 1, 1.08))],
    ['mom', V((t, lt, d) => titleCard(t, lt, d, 'EPISODE 1', 'THE SUN ROSE. THEN IT CHANGED ITS MIND.')), { tr: 'flash' }],
  ]);
  fx(P0(5) + .2, 'beep', -8); fx(A('mom', 5), 'hit', -2); fx(A('mom', 5), 'riser', -12);

  // ===================== 1. СОЛНЦЕ ОПАЗДЫВАЕТ (6–9)
  dayCard(6, 'HOUSTON, TEXAS', 'DAY 1', 'THE SUN IS LATE');
  fx(P0(6), 'amb:calm');
  seq(6, [
    [null, V((t, lt, d) => { hw({ light: .85, sun: { x: 400, alt: 380 }, city: 1, walkers: 0 })(t, lt, d); K.scooterRide(t, lerp(200, 1600, lt / d), 880, 64, { ben: false, mood: 'happy' }); }, d => PO(d, 960, 560, 1.08, 1))],
    ['mom', PCb('mom', bgHosp({}), { mood: 'happy' })],
    ['benny', PCb('ben', sub({ light: .85, sun: { x: 500, alt: 300 } }), { mood: 'happy', R: 170 })],
    ['asthma', V((t, lt, d) => { sub({ light: .85 })(t, lt, d); K.bust(t, 'ben', { x: 760, R: 170, mood: 'neutral' }); K.inhaler(t, lt, 1400, 720, .9, 200); pill(lt, .05, 99, 1400, 260, 'ASTHMA', { size: 60 }); })],
    ['dinosaur', V((t, lt, d) => { sub({ light: .85 })(t, lt, d); K.person(t, 960, 960, 70, 'ben', { facing: -1, mood: 'happy' }); pill(lt, .05, 99, 700, 400, 'DINO BACKPACK', { bg: '#3c8a3a', size: 50 }); }, d => PU(d, 960, 640, 1.1, 1.18))],
    ['opinion', PCb('ben', sub({ light: .85 }), { mood: lt => (lt * 3 | 0) % 2 ? 'happy' : 'angry', R: 170 })],
  ]);
  fx(P0(6), 'motor', -10);
  seq(7, [
    [null, PCb('ben', sub({ light: .7, sun: { x: 300, alt: 140 } }), { mood: 'neutral', look: [0, 10], R: 170 })],
    ['window', V(sub({ light: .65, sun: { x: 300, alt: 150 } }), d => PA(d, 700, 500, 560, 1.1))],
    [['late', 0], PCb('ben', sub({ light: .65, sun: { x: 300, alt: 150 } }), { mood: 'worried', look: [-8, 0], R: 170 })],
    ['tell', HB(zoom(sub({ light: .7 })), { mood: 'happy' })],
    ['wrong', big("YOU'RE WRONG.", { fill: UI.hot }), { tr: 'flash' }],
  ]);
  fx(A('wrong', 7), 'hit', -4);
  seq(8, [
    [null, V(clock('6:05 PM'))],
    ['comes', V(clock('6:31 PM', '#ff6a4a'), d => PU(d, 960, 520, 1, 1.12)), { hits: [.05] }],
    ['twentysix', big('+26 MIN', { fill: UI.hot })],
    ['every', V(news('EARTH IS SLOWING DOWN', 'SUNSET 26 MINUTES LATE   •   SCIENTISTS: NO EXPLANATION   •   DAYS GETTING LONGER'), d => PU(d, 700, 500, 1, 1.06))],
    [['nobody', 0], V(news('NOBODY KNOWS WHY', 'WHITE HOUSE: STAY CALM   •   CLOCKS NO LONGER MATCH THE SUN   •   DAYS GETTING LONGER'), d => PU(d, 1000, 500, 1.05, 1.1))],
    [['nobody', 1], HB(zoom(sub({ light: .45, sun: { x: 300, alt: 40 } })), { mood: 'worried' })],
  ]);
  fx(A('comes', 8), 'hit', -6); fx(A('every', 8), 'ping', -8);
  seq(9, [
    [null, V((t, lt) => { space(t); K.earthSpin(t, lt, 960, 540, 330, { pos: lt * 260, arrow: 1 }); }, d => PO(d, 960, 540, 1.1, 1))],
    ['thousand', big('1,000 MPH', { fill: UI.key, bg: (t, lt) => { space(t); K.earthSpin(t, lt, 960, 540, 330, { pos: lt * 300 }); } })],
    ['riding', V((t, lt) => { space(t); K.earthSpin(t, lt, 960, 1100, 900, { pos: lt * 500 }); }, d => PU(d, 960, 540, 1, 1.05))],
    ['brakes', V((t, lt, d) => { space(t); K.earthSpin(t, lt, 960, 540, 330, { pos: 300 * eOut(clamp(lt / d)), arrow: 1, arrowCol: UI.hot }); K.bigText(lt, .2, 'BRAKING', 960, 960, 90, { fill: UI.hot }); }), { shakes: [.1] }],
  ]);
  fx(A('brakes', 9), 'rumble', -6);

  // ===================== 2. МОРЕ УХОДИТ (10–13)
  dayCard(10, '', 'DAY 4', 'ONE DAY = 40 HOURS');
  fx(P0(10), 'amb:wind');
  seq(10, [
    [null, big('40 HOURS', { fill: UI.key, sub: 'ONE DAY' })],
    ['schools', V((t, lt, d) => { sub({ light: .75 })(t, lt, d); pill(lt, .05, 99, 960, 420, 'SCHOOLS CLOSED', { size: 70 }); })],
    ['gas', V((t, lt, d) => { K.world(t, { light: .7, sun: { x: 500, alt: 300 }, road: true, extra: [...Array(6)].map((_, i) => ({ y: 790, draw: () => K.car2d(1700 - i * 330, 790, .55, ['#7a2f2f', '#2f4f7a', '#c9c9c0'][i % 3]) })) }); pill(lt, .1, 99, 960, 300, 'LINES A MILE LONG', { size: 60 }); }, d => PA(d, 1200, 700, 560, 1.1))],
    ['wind', V((t, lt, d) => { hw({ light: .55, sun: { x: 1500, alt: 200 }, walkers: 8 })(t, lt, d); const g = c(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = ((rnd(i, 1) * 2400 + lt * 1400) % 2400) - 200, y = rnd(i, 2) * 900; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 140, y); g.stroke(); } })],
    ['cold', HB(zoom(hw({ light: .5 })), { mood: 'worried', after: breath })],
  ]);
  fx(A('wind', 10), 'wind', -8);
  seq(11, [
    [null, V(beach({ wet: 1 }), d => PO(d, 960, 560, 1.12, 1)), { tr: 'dip' }],
    ['galveston', V(beach({ wet: 1, people: 1 }), d => PU(d, 960, 700, 1.05, 1.15))],
    ['half', big('HALF A MILE', { fill: UI.key, bg: (t, lt, d) => beach({ wet: 1 })(t, lt, d) })],
    ['fish', V(beach({ wet: 1, fish: 1 }), d => PU(d, 900, 860, 1.3, 1.4))],
    ['shrimp', V(beach({ wet: 1, boat: 1 }), d => PU(d, 1350, 760, 1.3, 1.38))],
  ]);
  fx(P0(11), 'amb:sea'); fx(A('fish', 11), 'splash', -8); fx(A('shrimp', 11), 'gull', -10);
  seq(12, [
    [null, V((t, lt) => { K.infoBg(); K.bucket(t, lt, 960, 540, 280, 0); }, d => PU(d))],
    ['fading', V((t, lt, d) => { K.infoBg(); K.bucket(t, lt, 960, 540, 280, eIO(clamp(lt / d))); K.bigText(lt, .4, 'NORTH', 1500, 200, 70, { fill: UI.key }); })],
    ['gulf', V((t, lt, d) => { beach({ wet: 1, fish: 1 })(t, lt, d); pill(lt, .05, 99, 960, 300, 'THE GULF IS DRAINING', { size: 64 }); }, d => PO(d, 960, 600, 1.2, 1.05))],
  ]);
  seq(13, [
    [null, V((t, lt) => { beach({ wet: 1 })(t, lt); K.starfish(960, 860, 1.1, Math.sin(lt) * .05); }, d => PU(d, 960, 840, 1.4, 1.55))],
    ['where', PCb('ben', beach({ wet: 1 }), { mood: 'worried', look: [0, -6], R: 170 })],
    ['remember', V((t, lt) => { K.infoBg('#120a08'); glow(960, 540, 400, '#ff8a4a', .3); K.starfish(960, 540, 2.4, lt * .05); }, d => PU(d, 960, 540, 1, 1.12))],
    ['backpack', V((t, lt, d) => { beach({ wet: 1 })(t, lt, d); K.person(t, 900, 1000, 80, 'ben', { facing: 1, mood: 'happy' }); K.starfish(780, 760 + lerp(0, 60, clamp(lt / d)), .4); }, d => PU(d, 900, 700, 1.15, 1.25))],
  ]);
  fx(A('remember', 13), 'sparkle', -8);

  // ===================== 3. СОЛНЦЕ ПЕРЕДУМАЛО (14–19)
  dayCard(14, '', 'DAY 9', '6:12 AM');
  fx(P0(14), 'amb:calm');
  seq(14, [
    [null, V(clock('6:12 AM'))],
    ['mom', PCb('mom', bgHosp({}), { mood: 'tired' })],
    ['roof', V((t, lt, d) => roof(t, lt, d, { light: .45, sun: { x: 1450, alt: 10 } }), d => PO(d, 960, 600, 1.1, 1))],
    ['climbs', V((t, lt, d) => roof(t, lt, d, { light: .5, sun: { x: 1450, alt: lerp(10, 100, eOut(clamp(lt / d))) } }), d => PU(d, 1200, 500, 1.05, 1.12))],
    [['stops', 0], V((t, lt, d) => roof(t, lt, d, { light: .52, sun: { x: 1450, alt: 100 } }), d => PU(d, 1450, 520, 1.3, 1.45)), { hits: [.05] }],
  ]);
  fx(A('stops', 14), 'hit', -4);
  seq(15, [
    [null, V((t, lt) => { sub({ light: .55, sun: { x: 1450, alt: 100 } })(t, lt); P6.clock(t, lt, 360, 300, .6, ['9:00', '15:00', '23:00', '4:00'][Math.min(3, lt * 2.2 | 0)]); })],
    ['whole', V(street({}), d => PA(d, 700, 1100, 560, 1.12))],
    ['dogs', V(street({ dog: 1 }), d => PU(d, 1100, 760, 1.3, 1.4))],
    ['grandma', V((t, lt) => { sub({ light: .55, sun: { x: 1450, alt: 100 } })(t, lt); personDraw(t, 960, 1380, 150, { skin: '#eadccc', top: '#7a4a8a', topSh: '#5a3468', shoes: '#222', hair: '#e8e4dc', kind: 'jacket', bun: 1 }, { mood: 'sad', look: [0, -10] }); })],
  ]);
  fx(A('dogs', 15), 'bark', -6); fx(A('dogs', 15) + .5, 'bark', -8);
  seq(16, [
    [null, V(sub({ light: .55, sun: { x: 1450, alt: 100 } }), d => PU(d))],
    ['backwards', big('BACKWARDS', { fill: UI.hot })],
    ['slowly', V(sub({ f: (lt, d) => ({ light: lerp(.55, .38, lt / d), sun: { x: 1450, alt: lerp(100, 35, eIO(clamp(lt / d))) } }) }), d => PU(d, 1300, 560, 1.05, 1.15))],
    ['east', HB(zoom(sub({ light: .4, sun: { x: 1450, alt: 35 } }), 1.5, 1300, 600), { mood: 'scared', look: [10, 0], rim: '#ffa060' })],
  ]);
  fx(A('backwards', 16), 'hit', -4); fx(A('slowly', 16), 'riser', -12);
  seq(17, [
    [null, V((t, lt, d) => K.yearDay(t, lt, d), d => PU(d, 960, 540, 1, 1.05))],
    ['rises', V((t, lt, d) => { sub({ light: .5, sun: { x: 1450, alt: 60 } })(t, lt, d); pill(lt, .05, 99, 420, 420, 'RISES: WEST', { bg: '#2a3a6a', size: 54 }); pill(lt, .6, 99, 1450, 420, 'SETS: EAST', { bg: UI.hot, size: 54 }); })],
  ]);
  seq(18, [
    [null, V((t, lt, d) => K.alertScreen(t, lt * 1.3, ['NIGHT IS APPROACHING FROM THE WEST', 'NIGHT WILL LAST 6 MONTHS', 'BELOW -40°', 'MOVE EAST. STAY IN THE LIGHT.']), d => PU(d, 960, 540, 1, 1.04)), { tr: 'flash' }],
  ]);
  fx(P0(18) - .1, 'siren', -12); fx(P0(18), 'beep', -6);
  seq(19, [
    [null, V((t, lt, d) => K.race(t, lt, d, { night: 60, you: 20, sub: '-40 MILES EVERY DAY' }))],
    ['week', V(hw({ light: .3, walkers: 26, f: (lt, d) => ({ night: lerp(.3, .85, eIO(lt / d)), sun: { x: 1700, alt: 25 } }) }), d => PA(d, 900, 1100, 560, 1.1))],
  ]);

  // ===================== 4. ЗВОНОК МАМЫ (20–23)
  seq(20, [
    [null, V((t, lt) => UI2.phoneScreen(t, lt, { title: 'Mom', buzz: .05 }), d => PU(d, 960, 520, 1, 1.1)), { tr: 'whip' }],
    ['behind', PCb('mom', bgHosp({ alarm: 1 }), { mood: 'scared', look: [-8, 0] })],
  ]);
  fx(P0(20), 'beep', -6); fx(A('behind', 20), 'siren', -14);
  seq(21, [
    [null, PCb('mom', bgHosp({ alarm: 1 }), { mood: 'scared', R: 175, ks: d => PU(d, 960, 560, 1.05, 1.15) })],
    ['ask', HB(zoom(sub({ light: .4, sun: { x: 1650, alt: 40 } })), { mood: 'scared', look: [0, 4] })],
    ['patients', PCb('mom', bgHosp({ alarm: 1 }), { mood: 'sad', R: 175 })],
    [['promise', 0], PCb('mom', bgHosp({ alarm: 1 }), { mood: 'sad', R: 200, ks: d => PU(d, 960, 520, 1.1, 1.2) })],
  ]);
  seq(22, [
    [null, HB(zoom(sub({ light: .4 })), { mood: 'sad' })],
    ['dead', V((t, lt) => UI2.phoneScreen(t, lt, { title: 'Call ended', dark: 1 }), d => PO(d, 960, 520, 1.1, 1))],
    ['hear', V((t, lt) => { K.infoBg('#05070d'); glow(960, 560, 300, '#7fd8ff', .2 + .1 * Math.sin(lt * 9)); P6.radio(t, lt, 960, 600, 1.2, {}); }, d => PU(d, 960, 560, 1, 1.12))],
  ]);
  fx(A('dead', 22), 'click', -6); fx(A('hear', 22), 'static', -14);
  seq(23, [
    [null, big('4 MINUTES', { fill: UI.key })],
    ['water', big('WATER', { size: 150 }), { tr: 'whip' }],
    ['peanut', big('PEANUT BUTTER', { size: 140 }), { tr: 'whip' }],
    ['coat', big("MOM'S COAT", { size: 150 }), { tr: 'whip' }],
    ['three', V((t, lt) => { K.infoBg(); [-1, 0, 1].forEach((k, i) => K.inhaler(t, lt, 960 + k * 360, 620, .8, [200, 150, 93][i])); K.bigText(lt, .05, '3 INHALERS', 960, 180, 100); })],
    ['counter', V((t, lt) => { K.infoBg(); K.inhaler(t, lt, 960, 640, 1.6, 93); }, d => PU(d, 960, 420, 1, 1.25))],
    ['remember', V((t, lt) => { K.infoBg('#1a0806'); K.inhaler(t, lt, 960, 640, 1.6, 93); }, d => PU(d, 960, 420, 1.25, 1.4)), { hits: [.05] }],
  ]);
  fx(A('counter', 23), 'beep', -10); fx(A('remember', 23), 'hit', -6);

  // ===================== 5. КОНВОЙ (24–28)
  dayCard(24, 'INTERSTATE 10', 'DAY 12', 'HEADING EAST');
  resAt(P0(24), { day: 12, night: 25, inhaler: 93 });
  fx(P0(24), 'amb:wind');
  const I10 = { light: .42, sun: { x: 1700, alt: 70 }, night: .12, walkers: 46, cars: [150, 700, 1250, 1800] };
  seq(24, [
    [null, V(hw(I10), d => PO(d, 960, 560, 1.15, 1))],
    ['river', V(hw(I10), d => PA(d, 600, 1300, 600, 1.25))],
    ['cars', V(hw({ ...I10, extra: [{ y: 860, draw: () => { const t = S.t, x = 600 + (t % 20) * 30; K.car2d(x, 860, .7, '#2f4f7a', { dead: 1 }); personDraw(t, x - 190, 870, 30, K.CAST.ray, { walk: x / 130, mood: 'tired', reach: 1 }); } }] }), d => PU(d, 800, 700, 1.3, 1.36))],
    ['carts', V(hw(I10), d => PU(d, 1200, 760, 1.35, 1.45))],
    ['benny', V((t, lt, d) => { hw({ ...I10, walkers: 30 })(t, lt, d); K.scooterRide(t, lerp(700, 1150, lt / d), 960, 70, { mood: 'worried', benMood: 'scared' }); }, d => PA(d, 800, 1150, 640, 1.2))],
    ['quarter', V((t, lt, d) => { K.infoBg(); P6.gaugeBar(560, 480, 800, 90, 25, 100, '#ff9a3a', 'FUEL', '1/4'); K.bigText(lt, .1, 'BETWEEN YOU AND THE NIGHT', 960, 760, 64, { fill: UI.key }); })],
  ]);
  fx(A('benny', 24), 'motor', -10);
  seq(25, [
    [null, HB(zoom(hw({ light: .35, night: .35 }), 1.5, 900, 600), { mood: 'worried', facing: -1, look: [-12, 0], view: 'front' })],
    ['west', V(hw({ light: .35, sun: { x: 1700, alt: 60 }, night: .38, walkers: 16 }), d => PA(d, 1100, 500, 560, 1.15)), { tr: 'whip' }],
    ['wall', V(hw({ light: .3, night: .48, walkers: 10 }), d => PU(d, 500, 420, 1.2, 1.35))],
    ['closer', V(hw({ light: .3, walkers: 10, f: (lt, d) => ({ night: lerp(.45, .55, lt / d) }) }), d => PU(d, 700, 500, 1.1, 1.18))],
    ['breath', HB(zoom(hw({ light: .3, night: .45, frost: 1 })), { mood: 'scared', after: breath })],
  ]);
  fx(A('wall', 25), 'rumble', -10);
  const CONV = (x0, o = {}) => hw({ ...I10, walkers: 30, ...o, f: lt => ({ convoy: { x0: x0 + lt * 160, dist: lt * 160 } }) });
  seq(26, [
    [null, V(CONV(-200), d => PO(d, 960, 560, 1.1, 1))],
    ['fuel', V(CONV(500), d => PA(d, 500, 1000, 640, 1.3))],
    ['heated', V(CONV(900), d => PU(d, 700, 600, 1.35, 1.45))],
    ['first', V((t, lt, d) => { CONV(1100)(t, lt, d); K.person(t, 1100 + 160 * lt + 130, 800 - 330 * .78 + 6, 30, 'deacon', { megaphone: 1, mood: 'happy', facing: 1 }); }, d => PU(d, 1300, 520, 1.35, 1.45))],
  ]);
  fx(P0(26), 'horn', -4); fx(P0(26) + .1, 'engine', -8, 5);
  seq(27, [
    [null, PCb('deacon', zoom(hw({ ...I10, walkers: 0 })), { megaphone: 1, mood: 'happy', facing: 1, R: 165 })],
    ['his', PCb('deacon', zoom(hw({ ...I10, walkers: 0 })), { mood: 'neutral', R: 165, after: (t, lt) => pill(lt, .05, 99, 1400, 300, 'DEACON', { size: 70 }) })],
    ['people', V(hw({ ...I10, walkers: 0, convoy: { x0: 1400 }, extra: [...Array(10)].map((_, i) => ({ y: 880 + (i % 3) * 30, draw: () => personDraw(S.t, 500 + i * 120, 880 + (i % 3) * 30, 34, { skin: '#e6d6c4', top: ['#c8312b', '#2f6fb5', '#e8a91f'][i % 3], topSh: '#333', shoes: '#222', hair: '#3a2418', kind: 'jacket' }, { wave: 1, facing: 1, mood: 'scared', i }) })) }), d => PU(d, 960, 640, 1.2, 1.3))],
    ['most', V(CONV(1300), d => PO(d, 960, 600, 1.2, 1.05))],
  ]);
  fx(A('people', 27), 'groan', -8);
  seq(28, [
    [null, HB(zoom(hw(I10)), { mood: 'worried', after: (t, lt) => pill(lt, .05, 99, 1400, 320, '$340', { bg: UI.good, size: 80 }) })],
    ['laughs', PCb('deacon', zoom(hw({ ...I10, walkers: 0 })), { mood: 'happy', R: 165 }), { hits: [.05] }],
    ['rolls', V(CONV(1500), d => PA(d, 900, 1300, 600, 1.1))],
  ]);
  fx(A('laughs', 28), 'hit', -10);

  // ===================== 6. НОЧЬ ИДЁТ (29–35)
  dayCard(29, 'LOUISIANA', 'DAY 14', 'OUT OF GAS');
  resAt(P0(29), { day: 14, night: 10 });
  const LA = { light: .3, sun: { x: 1760, alt: 30 }, night: .3, cars: [200, 800, 1500], walkers: 14 };
  seq(29, [
    [null, V((t, lt, d) => { hw(LA)(t, lt, d); const k = clamp(lt / d); K.scooterRide(t, lerp(700, 1000, eOut(k)), 940, 70, { dead: k > .7, mood: 'worried' }); }, d => PU(d, 900, 620, 1.15, 1.25))],
    ['empty', V((t, lt) => { K.infoBg(); P6.gaugeBar(560, 480, 800, 90, 0, 100, '#ff3a2a', 'FUEL', 'EMPTY'); }), { hits: [.05] }],
    ['push', V((t, lt, d) => { hw(LA)(t, lt, d); const x = lerp(500, 900, lt / d); K.scooterRide(t, x + 150, 940, 60, { ben: false, rider: false, dead: 1 }); walkHero(lt, d, 500 - 280, 900 - 280, 940, 60, { mood: 'tired', armR: [-1.4, -.2] }); })],
    ['leave', V((t, lt, d) => { hw({ ...LA, cars: [200, 500, 800, 1100, 1400, 1700] })(t, lt, d); K.scooterRide(t, 1000, 930, 50, { ben: false, rider: false, dead: 1 }); }, d => PO(d, 1000, 700, 1.3, 1.05))],
  ]);
  fx(P0(29) + .8, 'engine_start', -8); fx(A('empty', 29), 'hit', -6);
  seq(30, [
    [null, V((t, lt, d) => { hw({ ...LA, walkers: 10 })(t, lt, d); walkHero(lt, d, 700, 700 + d * 100, 940, 62, { mood: 'tired' }); K.person(t, 560 + lt * 100, 945, 42, 'benCoat', { walk: (560 + lt * 100) / (4.4 * 42), facing: 1, mood: 'tired' }); }, d => PA(d, 900, 1100, 640, 1.18))],
    ['twenty', V((t, lt, d) => K.race(t, lt + 1, d, { night: 60, you: 20 }))],
    ['sixty', V(hw({ light: .25, f: (lt, d) => ({ night: lerp(.4, .55, lt / d) }), walkers: 8 }), d => PU(d, 700, 520, 1.1, 1.2))],
  ]);
  resAt(A('frost', 31), { night: 4 });
  seq(31, [
    [null, V(hw({ light: .2, night: .45, frost: 1 }), d => PU(d, 700, 740, 1.9, 2.05))],
    ['benny', PCb('benCoat', zoom(hw({ light: .2, night: .5, frost: 1 })), { mood: 'sick', R: 170, after: (t, lt) => { if (Math.sin(lt * 5) > .4) puff(t, Math.floor(lt * 5 / 6.283), 1000, 520, { n: 8, spread: 90, size: 16, life: 1, a: .3, color: '235,240,250', g: -40 }); } })],
    [['puff', 0], V((t, lt) => { K.infoBg('#0a0f1e'); K.inhaler(t, lt, 960, 640, 1.6, lt < .4 ? 60 : 59); }, d => PU(d, 960, 420, 1.15, 1.22))],
    ['counter', V((t, lt) => { K.infoBg('#0a0f1e'); K.inhaler(t, lt, 960, 640, 1.6, 59); }, d => PU(d, 960, 420, 1.2, 1.3))],
    ['fiftyeight', V((t, lt) => { K.infoBg('#1a0806'); K.inhaler(t, lt, 960, 640, 1.6, 58); }, d => PU(d, 960, 420, 1.3, 1.4)), { hits: [.05] }],
  ]);
  resAt(A('fiftyeight', 31), { inhaler: 58 });
  fx(A('benny', 31), 'cough', -8); fx(A('puff', 31), 'hiss', -14); fx(A('fiftyeight', 31), 'hit', -6);
  resAt(P0(32), { night: 1 });
  seq(32, [
    [null, V((t, lt, d) => { hw({ light: .12, night: .7, frost: 1 })(t, lt, d); hero(1060, 930, 62, { view: 'front', mood: 'scared', look: [-8, 4] }); K.person(t, 880, 945 + 50 * eOut(clamp(lt * 2)), 42, 'benCoat', { mood: 'sad', look: [0, 6] }); }, d => PU(d, 960, 700, 1.15, 1.3))],
    ["can't", PCb('benCoat', zoom(hw({ light: .1, night: .75, frost: 1 })), { mood: 'sad', R: 175 })],
    ['behind', V(hw({ walkers: 0, frost: 1, cars: [300, 900, 1500], f: (lt, d) => ({ light: lerp(.12, .05, lt / d), night: lerp(.72, .9, lt / d), sun: { x: 1800, alt: lerp(8, -20, lt / d) } }) }), d => PA(d, 700, 1300, 560, 1.1))],
    ['alarms', V((t, lt, d) => { hw({ light: .05, night: .9, frost: 1, cars: [700, 1300] })(t, lt, d); const on = lt < d * .6 && Math.sin(lt * 12) > 0; if (on) { glow(560, 690, 80, '#ffa020', .8); glow(1160, 690, 80, '#ffa020', .8); } }, d => PU(d, 900, 650, 1.3, 1.4))],
  ]);
  fx(A('alarms', 32), 'beep', -14); fx(P0(32), 'amb:wind');
  seq(33, [
    [null, V((t, lt, d) => darkRoad(t, lt, d, { night: .95 }), d => PU(d, 600, 600, 1.1, 1.15))],
    ['flashlight', V((t, lt, d) => darkRoad(t, lt, d, { night: .95, lamp: 400 }), d => PU(d, 400, 700, 1.2, 1.3))],
    ['somebody', V((t, lt, d) => darkRoad(t, lt, d, { night: .95, lamp: 760, walker: 1 }), d => PU(d, 700, 700, 1.15, 1.25))],
    ['impossible', HB((t, lt, d) => darkRoad(t, lt, d, { night: .95 }), { mood: 'scared', look: [-12, 0], tint: ['#0a1840', .4] })],
  ]);
  fx(A('flashlight', 33), 'click', -8); fx(A('somebody', 33), 'crunch', -10); fx(A('somebody', 33) + .6, 'crunch', -10); fx(A('impossible', 33), 'heartbeat', -8);
  const rayBg = zoom((t, lt, d) => darkRoad(t, lt, d, { night: .9 }));
  seq(34, [
    [null, PCb('ray', rayBg, { mood: 'neutral', frost: 1, R: 165, after: t => glow(1300, 760, 200, '#fff4d0', .25) })],
    ['dog', V((t, lt, d) => { darkRoad(t, lt, d, { night: .85 }); K.person(t, 800, 960, 60, 'ray', { frost: 1, mood: 'neutral' }); K.dog(t, 980, 960, 60); glow(860, 700, 160, '#fff4d0', .3); }, d => PU(d, 900, 720, 1.15, 1.22))],
    ['benny', PCb('ray', rayBg, { mood: 'sad', frost: 1, R: 165, look: [8, 6] })],
    ['says', PCb('ray', rayBg, { mood: 'neutral', frost: 1, R: 165, look: [-6, 0] })],
    ["don't", PCb('ray', rayBg, { mood: 'angry', frost: 1, R: 210, ks: d => PU(d, 960, 520, 1.1, 1.22) }), { hits: [.05] }],
  ]);
  fx(A('dog', 34), 'bark', -10); fx(A("don't", 34), 'hit', -6);
  seq(35, [
    [null, V((t, lt, d) => { darkRoad(t, lt, d, { night: .95 }); K.person(t, 960, 1000, 70, 'ray', { frost: 1, mood: 'neutral' }); }, d => PU(d, 960, 640, 1.2, 1.3))],
    ['radio', V((t, lt) => { K.infoBg('#05070d'); glow(960, 560, 300, '#7fd8ff', .25 + .15 * Math.sin(lt * 11)); P6.radio(t, lt, 960, 680, 1.0, {}); K.bigText(lt, .3, "MOM'S VOICE?", 960, 120, 90, { fill: UI.key }); }, d => PU(d, 960, 560, 1, 1.15))],
    [['episode', 0], V((t, lt, d) => titleCard(t, lt, d, 'EPISODE 2', 'NEVER STOP WALKING')), { tr: 'flash' }],
    ['subscribe', V((t, lt) => K.subscribe(t, lt, 'EPISODE 2 IS NEXT', 'WHO IS THE MAN FROM THE DARK?'))],
  ]);
  fx(A('radio', 35), 'static', -10); fx(A('episode', 35), 'hit', -4); fx(A('subscribe', 35), 'ping', -6);
}, { keys: ['benny', 'mom', 'deacon', 'east', 'west', 'night', 'sun', 'convoy', 'inhalers', 'starfish', 'stopped'], keysIt: ['benny', 'est', 'ovest', 'notte', 'sole', 'convoglio', 'inalatori', 'stella', 'mamma', 'deacon'], hotIt: ['fermata', 'fermati', 'sbagli', 'muoiono', 'notte', 'sempre', 'girare'], hot: ['stopped', 'wrong', 'dies', 'night', 'stop'], root: 40 });

export const setup = SC.setup, frame = SC.frame, sfx = SC.sfx;
