// Предпросмотр локаций: page.html?scene=videos/ep05_ocean/test_loc.js&loc=<i>  (кадр t = номер локации)
import { S } from '../../engine2/core.js';
import { finish } from '../../engine2/fx.js';
import { personDraw } from '../../engine2/people.js';
import { hero } from '../../engine2/hero.js';
import * as L from './loc.js';
const LOCS = [
  t => L.harbour(t, { sea: 0, tod: 'dusk', lamps: 1 }),
  t => L.harbour(t, { sea: 20, tod: 'day', fish: 1, crabs: 1, gullsN: 8, add: (st, g) => { st.add(g.z(1000), () => hero(700, 1000, 40, { view: 'front', mood: 'worried' })); st.add(g.z(990), () => personDraw(t, 900, 990, 38, L.CAST.ines, { mood: 'worried' })); } }),
  t => L.harbour(t, { sea: 0, drain: .5, tod: 'night' }),
  t => L.wall(t, { n: 3, k: .6, day0: 11 }),
  t => L.gaugeScreen(t, 2, { k: .8, alarm: 1, expect: u => .3 + .4 * Math.sin(u * 3.1), expectLabel: 'EXPECTED TURN 02:10', fn: u => .3 + u * .6 }),
  t => L.station(t, { board: 88, p: 900, sea: 600 }),
  t => L.vista(t, { sea: 1200, tod: 'day', cloudsBelow: 1 }),
  t => L.cape(t, { sea: 2100, tod: 'night', lightBelow: { x: 1300, y: 600, on: 1 }, scarf: 1 }),
  t => L.gallery(t, { lightBelow: { x: 1100, y: 560, on: 1 }, scarf: 1, add: () => hero(800, 990, 60, { view: 'back', lamp: true }) }),
  t => L.descent(t, { kind: 'cliff', add: () => { L.cable([780, -100], [900, 1200], 40); hero(860, 600, 34, { view: 'side', facing: 1 }); } }),
  t => L.descent(t, { kind: 'ridges' }),
  t => L.descent(t, { kind: 'hollow', tod: 'dusk' }),
  t => L.descent(t, { kind: 'ship', fireOn: 1 }),
  t => L.descent(t, { kind: 'shore', tod: 'dawn' }),
  t => L.beach(t, { lines: 7, tents: 1, spring: 1, boat: { x: 1300, y: 900 }, campfire: 1, gullsN: 5, rain: 1, add: (st, g) => st.add(g.z(980), () => personDraw(t, 1100, 980, 40, L.CAST.tom, { mood: 'happy' })) }),
  t => L.airstrip(t, {}),
  t => { L.vista(t, { sea: 300, tod: 'day' }); L.bust(t, L.CAST.ines, { mood: 'worried' }); },
  t => { L.harbour(t, { sea: 30, tod: 'day' }); L.heroBust(t, { mood: 'scared' }); },
];
export async function setup() { return { duration: LOCS.length }; }
export function frame(t) { const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080); S.t = t; LOCS[Math.min(LOCS.length - 1, Math.floor(t))](t); finish(t, { grain: .05, vignette: .5 }); }
