import { S } from '../../engine2/core.js';
import { finish } from '../../engine2/fx.js';
import { CAST, IN, OUT, hero, W, H, proj, stage, cam } from './kit.js';
const { personAt3, heroAt3 } = IN;
export async function setup() { return { duration: 12 }; }
export function frame(t) {
  const c = S.c, k = Math.floor(t), lt = t - k; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080); S.t = t;
  if (k === 0) IN.farmKitchen(t, { season: 'spring', actors: st => { heroAt3(-10, 262, { st, view: 'back', mood: 'worried', y: 6 }); personAt3(80, 440, CAST.scientist, { st, facing: 1, y: 6, mood: 'tired' }); personAt3(-250, 520, CAST.lena, { st, facing: 1, mood: 'worried' }); } });
  if (k === 1) IN.farmKitchen(t, { season: 'spring', cam: { x: 40, y: 120, z: 60, f: 1300 }, actors: st => { heroAt3(-10, 262, { st, view: 'back', mood: 'worried' }); personAt3(80, 440, CAST.scientist, { st, facing: 1, y: 8, mood: 'tired' }); } });
  if (k === 2) IN.lab(t, { actors: st => { heroAt3(-180, 200, { st, view: 'back' }); personAt3(60, 520, CAST.scientist, { st }); personAt3(0, 800, CAST.lena, { st }); } });
  if (k === 3) { const r = OUT.island(t, {}); }
  if (k === 4) { const r = OUT.farm(t, { season: 'summer', dust: .8, cars: [{ x: .55 }, { x: .5 }, { x: .45 }, { x: .4 }, { x: .35 }, { x: .3 }] }); }
  if (k === 5) IN.subRoom(t, { men: 3, actors: st => { personAt3(-40, 230, CAST.victor, { st }); } });
  finish(t, {});
}
