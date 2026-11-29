import { S } from './core.js';
import { drawAisle, shelfTex, setCam, proj, cam } from './store3d.js';
import { hero } from './hero.js';
import { finish, darkness } from './fx.js';
let T;
export async function setup() { T = [shelfTex('cans', 1), shelfTex('boxes', 2), shelfTex('mixed', 3)]; return { duration: 10 }; }
export function frame(t) {
  const dark = t > 5;
  setCam({ z: -150 + t * 60, y: 150, x: 10 });
  drawAisle(t, { tex: T, texR: [T[2], T[0], T[1]], light: i => dark ? 0 : 1, amb: dark ? .05 : .15, sign: { z: 900, text: 'CANNED GOODS' } });
  const p = proj(-20, 0, 400 + t * 60 - 20), R = cam.f * 27 / p[2];
  const h = hero(p[0], p[1], R, { view: 'front', mood: dark ? 'scared' : 'neutral', lamp: dark, beam: dark ? -0.3 : null, tint: dark ? ['#0a1030', .35] : null, rim: dark ? { c: '#ffe7a0', a: .6, dir: [0, -1] } : null });
  if (dark) darkness(.9, [{ cone: [h.lamp[0], h.lamp[1], -0.3, 1400, .3], a: .95 }, { x: h.head[0], y: h.head[1], r: R * 5, a: .7 }]);
  finish(t);
}
