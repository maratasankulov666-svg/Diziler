// Пробный лист интерьеров «последний мужчина»: кадр t -> локация floor(t), lt = t - floor(t).
import { S } from './core.js';
import { finish, glow } from './fx.js';
import * as I from './lastman_in.js';
const { personAt3, heroAt3, LOOKS } = I;
const LOCS = [
  ['caveTunnel', lt => ({ lamp: 1, lampAge: .2, collapse: .15, collapseK: 1, narrow: .6, heroAt: [0, 420], actors: st => { heroAt3(0, 420, { st, view: 'back', lamp: true, mood: 'worried' }); } })],
  ['gasShop', lt => ({ drop: .55, actors: st => { heroAt3(-130, 100, { st, view: 'back', mood: 'worried' }); } })],
  ['motelRoom', lt => ({ curtain: .3 + lt * .7, buzz: 1, actors: st => { heroAt3(-40, 290, { st, view: 'back', mood: 'worried' }); } })],
  ['hotelSuite', lt => ({ gifts: .15 + lt * .8, knock: .2, actors: st => { heroAt3(-200, 260, { st, view: 'back', mood: 'scared' }); } })],
  ['hotelLobby', lt => ({ bags: .2 + lt * .7, actors: st => { heroAt3(0, 300, { st, view: 'back', mood: 'worried' }); personAt3(-120, 900, LOOKS.suitGrey, { st }); } })],
  ['office', lt => ({ folder: lt, buzz: 1, actors: st => { heroAt3(-230, 220, { st, view: 'side', facing: 1, mood: 'worried' }); } })],
  ['serviceCorridor', lt => ({ cart: { x: -150 + lt * 200, z: 900, speed: 90, dir: 1 }, actors: st => { heroAt3(-130, 420, { st, view: 'back', mood: 'scared' }); } })],
  ['diner', lt => ({ actors: st => { heroAt3(250, 160, { st, view: 'back', mood: 'happy' }); } })],
  ['farmKitchen', lt => ({ season: 'winter', actors: st => { heroAt3(-90, 230, { st, view: 'front', mood: 'tired' }); } })],
  ['farmKitchen', lt => ({ season: 2.5 + lt, actors: st => { heroAt3(-90, 230, { st, view: 'front', mood: 'tired' }); } })],
  ['lab', lt => ({ alarm: lt > .5 ? 1 : 0, actors: st => { heroAt3(-180, 200, { st, view: 'back', mood: 'scared' }); personAt3(60, 520, LOOKS.scientist, { st, facing: 1 }); } })],
  ['subRoom', lt => ({ actors: st => { heroAt3(-40, 230, { st, view: 'back', mood: 'scared' }); } })],
  ['props', null],
];
function props(t) {
  const c = S.c; const g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#2a2e36'); g.addColorStop(1, '#4a4338'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
  c.fillStyle = '#6a4a30'; c.fillRect(0, 760, 1920, 320);
  I.folder(260, 560, 8, -.05, 0); I.folder(700, 560, 8, .04, .9); I.coolerBag(1100, 760, 8); I.microscope(1450, 760, 9, { on: 1 }); I.burnerPhone(1720, 700, 14, { buzz: Math.floor(t * 2) % 2, t });
  I.laundryCart(500, 1000, 4.2, { speed: 60, t, towels: 1 }); I.noodleCup(1000, 1000, 8, { t, lift: 1 });
  glow(1720, 700, 80, '#9dffb0', .2);
}
export async function setup() { return { duration: LOCS.length }; }
export function frame(t) {
  const c = S.c, k = Math.min(LOCS.length - 1, Math.floor(t)), lt = t - k;
  c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
  const [name, mk] = LOCS[k]; if (name === 'props') props(t); else I[name](lt, mk(lt));
  finish(t, {});
}
