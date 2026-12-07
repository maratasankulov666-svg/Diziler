import { S } from '../../engine2/core.js';
import * as L from './loc.js';
import * as B from './bugs.js';
import { hero } from '../../engine2/hero.js';
const C = L.CAST;
const LOCS = [
  t => { L.bridge(t, { trafficLight: 1500 }); L.bus(t, 800, 760, .9, { lights: 1, interior: 1, pax: [[-.6, C.dev, 'tired'], [.2, C.marisol]] }); },
  t => L.busFront(t, { outside: t => L.bridge(t, { trafficLight: 1400, gy: 600 }), crack: 1, mosq: { x: 1180, y: 380 }, rules: 0 }),
  t => L.busAisle(t, { people: [{ O: C.marisol, x: 600, y: 860, R: 70, mood: 'worried' }, { O: C.dev, x: 1320, y: 760, R: 50, mood: 'scared', phone: 1 }] }),
  t => { L.depot(t, { lit: .4 }); L.bus(t, 960, 880, .9, {}); },
  t => { L.sky(t, 'night'); L.skyline(t, {}); L.facades(t, { lit: .3 }); L.street(t, { lamps: 1 }); B.butterfly(t, 900, 300, 500, { kind: 'moth' }); },
  t => { L.gasStation(t, { mantis: { x: 700 } }); },
  t => { L.mall(t, {}); },
  t => { L.mallInside(t, { table: 960 }); },
  t => { L.stadium(t, { heli: [[960, 300, .6]] }); },
  t => { L.avenue(t, { metro: 1500, cars: [[400, '#7a2f2f', .1]] }); B.column(t, { y: 980, L: 160, x0: -300, x1: 1500 }); },
  t => L.nest(t, { kind: 'hall', lights: [[960, 600, 500, '#ff2a1a']] }),
  t => L.nest(t, { kind: 'eggs', dark: .5, lights: [[960, 700, 600]] }),
  t => L.riverbank(t, { fire: 1 }),
  t => L.roof(t, { tod: 'night', park: 1, rail: 1 }),
  t => { L.roof(t, { tod: 'day', barrels: 1 }); hero(700, 900, 40, {}); },
  t => L.aerial(t),
];
export async function setup() { return { duration: LOCS.length }; }
export function frame(t) { const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080); LOCS[Math.min(LOCS.length - 1, Math.floor(t))](t); }
