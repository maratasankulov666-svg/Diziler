import { S } from '../../engine2/core.js';
import * as K from './kit.js';
import { hero } from '../ep06_insects/sk.js';
const F = [
 t => { K.world(t, { light: .3, sun: { x: 1700, alt: 20 }, night: .4 }); K.scooterRide(t, 960, 940, 90); },
 t => K.world(t, { light: .35, sun: { x: 1600, alt: 40 }, night: .25, walkers: 40, cars: [300, 900, 1500], frost: 1 }),
 t => K.world(t, { light: .9, sun: { x: 1300, alt: 300 }, suburb: 1, road: false, extra: [] }),
 t => K.world(t, { light: .5, sun: { x: 1700, alt: 120 }, convoy: { x0: 1200, v: 180 }, walkers: 25, city: 1 }),
 t => { K.world(t, { light: .3, sun: { x: 1700, alt: 20 }, night: .4, walkers: 10 }); K.scooterRide(t, 960, 900, 46); },
 t => { K.world(t, { light: .2, night: .55, frost: 1 }); K.person(t, 800, 950, 50, 'ray', { mood: 'neutral', frost: 1 }); K.dog(t, 950, 950, 50); K.person(t, 1200, 950, 36, 'ben', { facing: -1, mood: 'scared' }); hero(1350, 950, 50, { view: 'front', mood: 'scared' }); },
 t => { K.infoBg(); K.inhaler(t, 1, 960, 600, 1.4, 58); K.starfish(400, 500, 1.4); },
 t => { K.infoBg(); K.earthSpin(t, 1, 960, 540, 300, { arrow: 1, night: 1 }); },
 t => { K.infoBg(); K.bucket(t, 1, 960, 540, 280, .5); },
 t => K.race(t, 2.5, 3, { sub: '-40 MILES EVERY DAY' }),
 t => K.yearDay(t, 2, 3),
 t => K.alertScreen(t, 3, ['NIGHT IS APPROACHING FROM THE WEST', 'NIGHT WILL LAST 6 MONTHS', 'MOVE EAST. STAY IN THE LIGHT.']),
 t => { K.world(t, { light: .6, sun: { x: 1500, alt: 80 } }); K.bust(t, 'deacon', { megaphone: 1, mood: 'happy', facing: 1 }); K.hud(t, { day: 12, night: 18, inhaler: 58 }); },
];
export async function setup() { return { duration: F.length }; }
export function frame(t) { const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080); F[Math.min(F.length - 1, Math.floor(t))](t); }
