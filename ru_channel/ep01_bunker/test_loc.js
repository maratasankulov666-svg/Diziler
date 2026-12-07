import { S } from '../../engine2/core.js';
import { hero, setHeroStyle } from '../../engine2/hero.js';
import * as L from './loc.js';
setHeroStyle('gosha');
export async function setup() { return { duration: 1 }; }
const cell = (i, fn) => { const c = S.c; c.save(); c.translate((i % 3) * 640, (i / 3 | 0) * 360); c.scale(1 / 3, 1 / 3); c.beginPath(); c.rect(0, 0, 1920, 1080); c.clip(); fn(); c.restore(); };
export function frame(t) { const c = S.c;
  cell(0, () => { L.yard(t, { tod: 'night', flash: .6, mush: .7, lit: 1, doorLit: 1, car: [800, 960, .9] }); hero(1000, 1000, 40, { view: 'front', mood: 'scared' }); });
  cell(1, () => { L.barnIn(t, { wood: .7, light: 'night', fan: 1, lamp: [960, 700, 600] }); hero(700, 860, 60, { view: 'side', facing: 1, mood: 'worried', armR: [-1.6, -.3] }); });
  cell(2, () => L.cutaway(t, { hl: 'air', people: [[700, 'neutral']] }));
  cell(3, () => { L.room(t, { lamp: 1, photo: 1, pedal: 1 }); hero(960, 900, 70, { view: 'front', mood: 'tired', age: .3 }); });
  cell(4, () => L.storage(t, { cans: .7, buckets: .9 }));
  cell(5, () => L.shaft(t, { braces: 4, crack: .8, hot: .4 }));
}
