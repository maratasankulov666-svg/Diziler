// Пробный лист интерьеров эпизода 4 «dark»: shot (?shot=NAME) выбирает план; без shot — кадр t -> план floor(t).
import { S } from './core.js';
import { finish } from './fx.js';
import { hero } from './hero.js';
import * as D from './dark_in.js';
const { heroAt3, personAt3, LOOKS } = D;
const H = (X, Z, o = {}) => st => heroAt3(X, Z, { st, view: 'back', mood: 'worried', lamp: false, ...o });
const SHOTS = {
  gh_potato: lt => D.greenhouse(lt, { lamps: 12, plants: 'mixed', state: 'healthy', wrap: .7, frost: .4, snowRoof: .3, actors: [{ X: 0, Z: 700, draw: p => hero(p.x, p.y, p.R, { view: 'back', mood: 'worried' }) }] }),
  gh_dark: lt => D.greenhouse(lt, { lamps: 0, plants: 'tomato', state: 'frozen', frost: .9, view: 'wide', actors: H(0, 500, { lamp: true, beam: .0 }), lights: [{ x: 0, y: 150, z: 600, k: .8, col: [.95, .9, .75], s: 220 }] }),
  gh_one: lt => D.greenhouse(lt, { lamps: 1 + lt * 3, plants: 'beans', state: 'healthy', wrap: .5 }),
  gh_yellow: lt => D.greenhouse(lt, { lamps: 8, broken: [3, 5], plants: 'beans', state: 'healthy', state2: 'yellow', mix: .8, view: 'low' }),
  gh_smash: lt => D.greenhouse(lt, { lamps: 12, smash: [{ i: 0, t0: .3 }, { i: 1, t0: .55 }, { i: 2, t0: .8 }], plants: 'mixed', wrap: .6, actors: H(0, 420, { view: 'back', lamp: false }) }),
  gh_sweep: lt => D.greenhouse(lt, { lamps: 0, sweep: .1 + lt * .5, wrap: .6, frost: .8, plants: 'mixed', state: 'frozen', view: 'wide' }),
  gh_tent: lt => D.greenhouse(lt, { lamps: 0, tent: 1, tentOpen: .7, view: 'tentOut', plants: 'beans', state: 'yellow', wrap: .6 }),
  gh_tentin: lt => D.greenhouse(lt, { view: 'tentIn', lamps: 4, plants: ['potato', 'beans', 'kale', 'potato'] }),
  gh_collapse: lt => D.greenhouse(lt, { lamps: 3, collapse: { t0: .2, z: 650, side: -1 }, snowRoof: .9, frost: .9, plants: 'potato', state: 'frozen' }),
  gh_compost: lt => D.greenhouse(lt, { lamps: 12, view: 'compost', plants: 'kale', wrap: .8 }),
  gh_back: lt => D.greenhouse(lt, { lamps: 12, view: 'back', plants: 'mixed', wrap: .7 }),
  gh_bed: lt => D.greenhouse(lt, { lamps: 6, view: 'bed', plants: 'tomato', state: 'frozen', frost: .8 }),
  gh_dead: lt => D.greenhouse(lt, { lamps: 0, plants: 'tomato', state: 'dead', frost: .9 }),
  office: lt => D.office(lt, { talk: lt, stove: 0, curtain: 1, actors: H(-60, 260) }),
  office_radio: lt => D.office(lt, { view: 'radio', talk: .5 + .5 * Math.sin(lt * 12), curtain: 1, mug: 'hot' }),
  office_stove: lt => D.office(lt, { talk: 0, stove: 1, curtain: 1 }),
  shed: lt => D.shed(lt, { charge: .8, wrapped: .6 }),
  shed_low: lt => D.shed(lt, { charge: .15, wrapped: 1 }),
  mush: lt => D.mushrooms(lt, { uv: 0 }),
  mush_uv: lt => D.mushrooms(lt, { uv: 1 }),
  bed: lt => D.bedroom(lt, {}),
  kitchen: lt => D.kitchen(lt, {}),
};
const ORDER = Object.keys(SHOTS);
export async function setup(q) { return { duration: ORDER.length }; }
export function frame(t) {
  const q = new URLSearchParams(location.search), name = q.get('shot');
  const k = name ? ORDER.indexOf(name) : Math.min(ORDER.length - 1, Math.floor(t)), lt = name ? t : t - Math.floor(t);
  S.c.fillStyle = '#000'; S.c.fillRect(0, 0, 1920, 1080);
  SHOTS[ORDER[k]](lt); finish(lt, { vignette: .5 });
}
