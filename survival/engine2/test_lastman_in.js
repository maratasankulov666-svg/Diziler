// Пробный лист интерьеров «последний мужчина»: кадр t -> локация floor(t), lt = t - floor(t).
import { S } from './core.js';
import { finish } from './fx.js';
import * as I from './lastman_in.js';
const { personAt3, heroAt3, LOOKS } = I;
const LOCS = [
  ['caveTunnel', (lt, st) => ({ lamp: 1, lampAge: .15, collapse: 9e9, heroAt: [0, 420], actors: st => { heroAt3(0, 420, { st, view: 'back', lamp: true, mood: 'worried' }); } })],
  ['gasShop', (lt, st) => ({ drop: .55, actors: st => { heroAt3(-130, 120, { st, view: 'back', mood: 'worried' }); } })],
];
export async function setup() { return { duration: LOCS.length }; }
export function frame(t) {
  const c = S.c, k = Math.min(LOCS.length - 1, Math.floor(t)), lt = t - k;
  c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
  const [name, mk] = LOCS[k]; I[name](lt, mk(lt));
  finish(t, {});
}
