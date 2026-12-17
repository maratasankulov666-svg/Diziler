import { S } from '../../engine2/core.js';
import { setHeroStyle } from '../../engine2/hero.js';
import * as A from '../../engine2/airport.js';
import * as LI from '../../engine2/lastman_in.js';
import * as LO from '../../engine2/lastman_out.js';
import * as SP from '../../engine2/space.js';
import * as UIx from '../../engine2/lastman_ui.js';
import * as L2 from '../../videos/ep04_sun/loc2.js';
import * as L5 from '../../videos/ep05_ocean/loc.js';
import * as P5 from '../../videos/ep05_ocean/props.js';
setHeroStyle('gosha');
let Q; export async function setup(q) { Q = +(q.get('set') || 0); return { duration: 1 }; }
const SETS = [
 [t => L2.controlRoom(t, {}), t => L2.office(t, {}), t => LI.office(t, {}), t => LI.lab(t, {}), t => LI.farmKitchen(t, {}), t => LI.diner(t, {}), t => LI.motelRoom(t, {}), t => L2.greenhouse(t, {}), t => L2.radioRoom(t, {})],
 [t => A.terminalHall(t, {}), t => A.cabin(t, {}), t => A.apron(t, {}), t => LO.farm(t, {}), t => LO.townStreet(t, {}), t => LO.highway(t, {}), t => L5.harbour(t, {}), t => L5.vista(t, {}), t => SP.spaceBg(t, {}) ],
 [t => UIx.phoneScreen(t, 2, {}), t => UIx.newsTicker(t, 2, {}), t => UIx.worldClock(t, 2, {}), t => P5.globe(t, 960, 540, 400, 0, {}), t => { SP.spaceBg(t, {}); SP.earth(t, 960, 540, 300, {}); }, t => P5.nightSea(t, 2, {}), t => LO.roadNight(t, {}), t => LO.gasStation(t, {}), t => LI.hotelLobby(t, {})],
];
export function frame(t) { const c = S.c; c.fillStyle = '#333'; c.fillRect(0, 0, 1920, 1080);
  SETS[Q].forEach((f, i) => { c.save(); c.translate((i % 3) * 640, (i / 3 | 0) * 360); c.scale(1 / 3, 1 / 3); c.beginPath(); c.rect(0, 0, 1920, 1080); c.clip(); try { f(3); } catch (e) { console.log('E' + i + ' ' + e.message); } c.restore(); }); }
