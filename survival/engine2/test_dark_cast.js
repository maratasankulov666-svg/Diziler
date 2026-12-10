// Пробный лист CAST эпизода 4 (Agnes / Mila / Tomas / Lanterns / heroD / bust).
import { S } from './core.js';
import { finish } from './fx.js';
import * as D from './dark_cast.js';
export async function setup() { return { duration: 4 }; }
export function frame(t) {
  const c = S.c; c.fillStyle = '#10141c'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#2a3140'; c.fillRect(0, 760, 1920, 320);
  const Y = 900, s = 1.35;
  D.agnes(160, Y, s, { facing: 1 }); D.agnes(380, Y, s, { facing: 1, sick: 1, cane: true });
  D.mila(600, Y, s, { facing: 1, headlamp: { color: 'red' }, rim: { c: '#ffb070', a: .8 } }); D.mila(800, Y, s, { facing: -1, walk: t * .8, hood: false });
  D.tomas(960, Y, s, {}); D.tomas(1080, Y, s, { older: 1, facing: -1, walk: t * .9 });
  for (let i = 0; i < 4; i++) D.lantern(1280 + i * 150, Y, s, { i, facing: i % 2 ? -1 : 1, walk: i == 2 ? t * .8 : undefined });
  D.heroD(1830, Y, 36 * s, { red: true, facing: -1, view: 'side' });
  D.bust('agnes', 200, 330, 2.6, { sick: 1, bed: true, eyes: 'closed' }); D.bust('mila', 520, 330, 2.6, { hood: true }); D.bust('tomas', 840, 330, 2.6, {}); D.bust('agnes', 1160, 330, 2.6, {});
  finish(t, { vignette: .3 });
}
