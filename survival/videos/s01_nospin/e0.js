// ШОРТС-трейлер серии 1 (вертикальный, ?vert=1). Отдельный текст и озвучка (e0/), монтаж быстрее: план 1–2 с.
// Действие держится в центральных 1300 px кадра (вертикальная вырезка). Сверху — название сериала.
import { makeScene } from './base.js';
import * as K from './kit.js';
import { S, clamp, lerp, eIO, eOut, glow, hero, personDraw, T, UI, pill, mk, PU, PA, PO } from '../ep06_insects/sk.js';
import * as UI2 from '../../engine2/lastman_ui.js';
import { snow } from '../../engine2/fx.js';
import { sub, hw, zoom, bgHosp, space, big, beach, darkRoad } from './sets.js';

const SC = makeScene('e0', X => {
  const M = mk(X), { A, P0, fx, seq, V, walkHero } = M;
  const PCb = (who, bg, o = {}) => V((t, lt, d) => { bg(t, lt, d); K.bust(t, who, o); }, o.ks || (d => PU(d, 960, 600, 1.05, 1.15)));
  const HB = (bg, o = {}) => V((t, lt, d) => { bg(t, lt, d); K.heroBust(t, o); }, o.ks || (d => PU(d, 960, 600, 1.05, 1.15)));
  const I10 = { light: .42, sun: { x: 1450, alt: 70 }, night: .12, walkers: 40, cars: [400, 900, 1500] };
  fx(0, 'amb:wind'); fx(0, 'mus', .55);
  seq(0, [
    [null, V(sub({ f: (lt, d) => ({ light: .5, sun: { x: 1200, alt: lerp(0, 160, eOut(clamp(lt / d))) } }) }), d => PU(d, 1100, 520, 1.15, 1.3)), { pre: 0 }],
    ['then', V(sub({ f: (lt, d) => ({ light: lerp(.5, .35, lt / d), sun: { x: 1200, alt: lerp(160, 20, eIO(clamp(lt / d))) } }) }), d => PU(d, 1100, 560, 1.3, 1.2)), { tr: 'whip' }],
    ['down', HB(zoom(sub({ light: .38, sun: { x: 1200, alt: 30 } }), 1.5, 1100, 620), { mood: 'scared', look: [8, -4], R: 170 }), { hits: [.05] }],
  ]);
  fx(0, 'riser', -8); fx(A('down', 0), 'hit', -4);
  seq(1, [
    [null, V((t, lt, d) => { space(t); const k = clamp(lt / d); K.earthSpin(t, lt, 960, 540, 360, { pos: 700 * (1 - (1 - k) ** 3), arrow: 1, arrowCol: k > .5 ? UI.hot : UI.key }); }, d => PU(d, 960, 540, 1, 1.12)), { tr: 'flash' }],
  ]);
  fx(P0(1), 'rumble', -6);
  seq(2, [
    [null, V(beach({ wet: 1, fish: 1, boat: 1 }), d => PA(d, 900, 1250, 640, 1.25)), { tr: 'whip' }],
    ['days', big('40 HOURS', { fill: UI.key, sub: 'ONE DAY', size: 220 }), { tr: 'whip' }],
    ['forever', big('FOREVER', { fill: UI.hot, size: 240 }), { tr: 'flash' }],
  ]);
  fx(P0(2), 'splash', -8); fx(A('forever', 2), 'hit', -4);
  seq(3, [
    [null, V((t, lt) => K.alertScreen(t, lt * 2, ['NIGHT FROM THE WEST', '6 MONTHS', 'MOVE EAST']), d => PU(d, 960, 500, 1.05, 1.12)), { tr: 'flash' }],
    ['six', V(hw({ light: .3, walkers: 20, f: (lt, d) => ({ night: lerp(.3, .6, lt / d), sun: { x: 1500, alt: 40 } }) }), d => PA(d, 800, 1100, 560, 1.15))],
  ]);
  fx(P0(3), 'siren', -10);
  seq(4, [
    [null, V((t, lt, d) => { K.infoBg('#0c1224'); walkHero(lt, d, 500, 500 + d * 120, 880, 80, { mood: 'neutral' }); K.bigText(lt, .05, '2.5 MPH', 960, 320, 210, { fill: UI.key }); }), { tr: 'whip' }],
    ['keep', V((t, lt, d) => { hw({ ...I10, night: .2 })(t, lt, d); walkHero(lt, d, 760, 760 + d * 130, 920, 76, { mood: 'neutral' }); }, d => PA(d, 900, 1150, 600, 1.2))],
    ['stop', V((t, lt, d) => { hw({ light: lerp(.38, .08, eIO(lt / d)), sun: { x: 1500, alt: 40 }, night: lerp(.3, .85, eIO(lt / d)), frost: lt > d * .5 ? 1 : 0 })(t, lt, d); hero(960, 920, 80, { view: 'front', mood: 'scared' }); }, d => PU(d, 960, 640, 1.1, 1.3)), { hits: [d => d * .5] }],
  ]);
  fx(A('stop', 4), 'heartbeat', -4);
  seq(5, [
    [null, PCb('mom', bgHosp({ alarm: 1 }), { mood: 'scared', R: 190 }), { tr: 'whip' }],
    ['east', V((t, lt, d) => { hw(I10)(t, lt, d); K.scooterRide(t, lerp(650, 1150, lt / d), 960, 80, { mood: 'worried', benMood: 'scared' }); }, d => PA(d, 850, 1100, 640, 1.25))],
  ]);
  fx(P0(5), 'siren', -14); fx(A('east', 5), 'motor', -8);
  seq(6, [
    [null, V((t, lt, d) => { hw({ ...I10, walkers: 26, convoy: { x0: 900 + lt * 200, dist: lt * 200 } })(t, lt, d); K.person(t, 900 + lt * 200 + 130, 800 - 330 * .78 + 6, 30, 'deacon', { megaphone: 1, mood: 'happy' }); }, d => PU(d, 1050, 560, 1.3, 1.45)), { tr: 'whip' }],
  ]);
  fx(P0(6) - .2, 'horn', -2);
  seq(7, [
    [null, V((t, lt) => { K.infoBg('#1a0806'); K.inhaler(t, lt, 960, 660, 1.7, 58); }, d => PU(d, 960, 440, 1.1, 1.3)), { tr: 'flash' }],
    ['night', V(hw({ light: .12, frost: 1, walkers: 6, f: (lt, d) => ({ night: lerp(.6, .8, lt / d) }) }), d => PU(d, 960, 600, 1.1, 1.25))],
  ]);
  fx(P0(7), 'cough', -6); fx(A('night', 7), 'rumble', -6);
  seq(8, [
    [null, V((t, lt, d) => darkRoad(t, lt, d, { night: .95, lamp: 900, walker: 1 }), d => PU(d, 800, 700, 1.25, 1.4))],
  ]);
  fx(P0(8), 'crunch', -8); fx(P0(8) + .6, 'crunch', -8);
  const rayBg = zoom((t, lt, d) => darkRoad(t, lt, d, { night: .9 }));
  seq(9, [
    [null, PCb('ray', rayBg, { mood: 'angry', frost: 1, R: 200, ks: d => PU(d, 960, 520, 1.1, 1.25) }), { hits: [.05] }],
    ['east', V((t, lt, d) => { darkRoad(t, lt, d, { night: .95 }); K.person(t, 900, 1000, 80, 'ray', { frost: 1 }); K.dog(t, 1080, 1000, 80); }, d => PU(d, 960, 700, 1.2, 1.35))],
  ]);
  fx(P0(9), 'hit', -4);
  seq(10, [
    [null, V((t, lt, d) => { K.infoBg('#05060a'); K.nightWall(t, .5, 0, 1080); glow(1300, 700, 500, '#ff8a40', .35);
      K.bigText(lt, .05, 'THE EARTH', 960, 380, 170); K.bigText(lt, .25, 'STOPPED SPINNING', 960, 560, 150, { fill: UI.key }); K.bigText(lt, .6, 'EPISODE 1 — ON THE CHANNEL', 960, 720, 64, { fill: '#fff' }); }), { tr: 'flash' }],
  ]);
  fx(P0(10), 'hit', -2);
}, {
  keys: ['benny', 'east', 'west', 'night', 'sun', 'convoy'], keysIt: ['benny', 'est', 'ovest', 'notte', 'sole', 'convoglio', 'inalatori', 'stella', 'mamma', 'deacon'], hotIt: ['fermata', 'fermati', 'sbagli', 'muoiono', 'notte', 'sempre', 'girare'], hot: ['stopped', 'stop', 'dies', 'forever', 'night'], root: 40,
  top: (t, m) => { T('THE EARTH', 540, 170, 110, { fill: '#fff' }); T('STOPPED SPINNING', 540, 290, 96, { fill: UI.key }); T('EPISODE 1', 540, 380, 50, { fill: '#c9c2b4' }); },
});
export const setup = SC.setup, frame = SC.frame, sfx = SC.sfx;
