import { S } from '../../engine2/core.js';
import * as L6 from '../ep06_insects/loc.js';
import * as LO from '../../engine2/lastman_out.js';
import * as UI2 from '../../engine2/lastman_ui.js';
import * as L5 from '../ep05_ocean/loc.js';
import * as SP from '../../engine2/space.js';
import * as L4 from '../ep04_sun/loc1.js';
import { personDraw } from '../../engine2/people.js';
import { hero } from '../../engine2/hero.js';
const F = [
 t => L6.roof(t, { tod: 'dawn', sunX: 900 }),
 t => LO.highway(t, {}),
 t => LO.roadNight(t, {}),
 t => L5.beach(t, { tod: 'day' }),
 t => UI2.phoneScreen(t, 1, { title: 'Mom', buzz: true }),
 t => UI2.newsTicker(t, 1, { text: 'EARTH IS SLOWING DOWN' }),
 t => { SP.spaceBg(t); SP.earth(t, 960, 540, 300); },
 t => L4.street(t, {}),
 t => L6.gasStation(t, {}),
 t => LO.townStreet(t, {}),
 t => L6.avenue(t, {}),
 t => { L6.sky(t, 'day'); L6.street(t, {day:1}); hero(700, 900, 60, {view:'front'}); personDraw(t, 1000, 900, 60, L6.CAST.nurse, {}); personDraw(t, 1200, 900, 40, L6.CAST.mia, {}); },
];
export async function setup() { return { duration: F.length }; }
export function frame(t) { const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080); F[Math.min(F.length - 1, Math.floor(t))](t); }
