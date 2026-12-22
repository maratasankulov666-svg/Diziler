import { S, hero, clamp, lerp } from '../ep06_insects/sk.js'; import { finish } from '../../engine2/fx.js'; import * as M from './moon.js';
const V = [
 t => M.harbour(t, { sky: 'day', tide: .5, moon: [900, 200, 60], ground: () => { hero(760, 800, 34, { view: 'front' }); M.ada(t, 900, 800, 32, { look: [0, 6] }); M.voss(t, 1060, 800, 34); M.june(t, 1240, 800, 34); } }),
 t => M.harbour(t, { sky: 'bright', tide: 1.35, moon: [900, 260, 190], crane: { hook: [1000, 560], load: (x, y) => M.container(x, y + 160, .9, 'bright', { win: 1 }) } }),
 t => M.flood(t, { sky: 'dusk', moon: [1300, 240, 110] }),
 t => M.seabed(t, { sky: 'bright', moon: [500, 260, 200], line: 6, items: [{ y: 700, draw: () => M.wreck(1450, 720, .8, 'bright') }, { y: 800, draw: () => M.whale(420, 830, .7, 'bright') }, { y: 950, draw: () => M.truck(t, 1100, 960, 1, { sky: 'bright' }) }, { y: 990, draw: () => M.anchor(200, 1010, .7, 'bright') }] }),
 t => M.seabed(t, { sky: 'day', wave: .8, items: [{ y: 950, draw: () => M.truck(t, 1100, 960, 1, {}) }] }),
 t => M.crater(t, { sky: 'night', moon: [900, 300, 260], items: [{ y: 960, draw: () => M.campfire(t, 800, 960, 1, 1) }] }),
 t => M.crater(t, { sky: 'red', moon: [900, 320, 380, { crack: 1 }] }),
 t => M.crater(t, { sky: 'red', moon: [900, 320, 330, { open: .7, stretch: 1.25 }] }),
 t => M.crater(t, { sky: 'night', ring: {}, snow: 1 }),
 t => M.crater(t, { sky: 'red', met: { x0: 0, x1: 1400 } }),
 t => M.tunnel(t, { beds: 1, door: .4, items: [{ y: 900, draw: () => M.ada(t, 800, 940, 50, { note: 1 }) }] }),
 t => M.tunnel(t, { plants: 1 }),
 t => M.adaRoom(t, { sky: 'night', moon: [1250, 280, 110], behind: () => M.ada(t, 640, 1080, 80), front: () => M.radioSet(t, 1000, 852, .8, { live: 1 }) }),
 t => M.andes(t, { door: .6, moon: [400, 200, 120] }),
 t => { M.space(t); M.planetRing(t, 960, 540, 250, 1, 'back'); M.earth(t, 960, 540, 250, { belt: .6 }); M.planetRing(t, 960, 540, 250, 1, 'front'); },
 t => { M.notebook(t, 1, { draw: () => { M.hand('Day 366', -320, -200, 120); M.pencil(100, 0); } }); M.ticket(1300, 700, .7, .1, { burn: .4 }); },
 t => M.map(t, 1, 3, { finger: 1 }), t => M.craterTop(t, 1), t => M.watch(t, 1, { arc: 4 }), t => M.ops(t, {}),
];
export const setup = async () => ({ duration: V.length }); export const frame = t => { const i = Math.min(V.length - 1, Math.floor(t)); S.c.fillStyle = '#000'; S.c.fillRect(0, 0, 1920, 1080); V[i](t); finish(t, { grain: .05, vignette: .4 }); };
