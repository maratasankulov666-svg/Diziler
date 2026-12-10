// Пробный лист уличных локаций эпизода 4. Без shot: кадр t -> локация Math.floor(t) (lt = t - k). С ?shot=name — одна локация, lt = t.
import { S } from './core.js';
import { finish } from './fx.js';
import * as D from './dark_out.js';
let shotName = null;
export async function setup(q) { shotName = q && q.get('shot'); return { duration: 24 }; }
const A = (who, X, d, o = {}) => ({ who, X, D: d, ...o });
export const SHOTS = {
  skies: lt => { const m = ['day', 'sunset', 'purple', 'brown', 'orangeSun', 'black', 'brownNoon', 'redline', 'dawn', 'sunrise']; const c = S.c;
    m.forEach((mm, i) => { c.save(); c.beginPath(); c.rect((i % 5) * 384, Math.floor(i / 5) * 540, 384, 540); c.clip(); c.translate((i % 5) * 384, Math.floor(i / 5) * 540); c.scale(.2, .5); c.translate(-0, 0); D.skyDark(lt, mm, { horizon: 1000, sunX: 1000 }); c.restore(); }); },
  nursery: lt => { D.nursery(lt, { lit: 1, sky: 'black', actors: [A('hero', -8, 18, { lamp: true, red: true, facing: 1 })], headlights: { n: 4, progress: .5 } }); finish(lt, {}); },
  nurseryDead: lt => { D.nursery(lt, { curtained: true, leak: 1, sky: 'brownNoon', dead: [2, 3, 4], collapsed2: true, turbineCut: 1 }); finish(lt, {}); },
  town: lt => { D.town(lt, { candles: [0, 3, 6], power: 0, dog: 1, sled: 1 }); finish(lt, {}); },
  townFromHill: lt => { D.townFromHill(lt, { blackout: .6 }); finish(lt, {}); },
  towerFar: lt => { D.tower(lt, { far: 1 }); finish(lt, {}); },
  towerBase: lt => { D.tower(lt, { base: 1 }); finish(lt, {}); },
  ridge: lt => { D.ridge(lt, { n: 5, progress: .5 }); finish(lt, {}); },
  farmDoor: lt => { D.farmDoor(lt, {}); finish(lt, {}); },
  bridge: lt => { D.bridge(lt, {}); finish(lt, {}); },
  mine: lt => { D.mine(lt, { crowd: 14 }); finish(lt, {}); },
  mineSunrise: lt => { D.mine(lt, { crowd: 14, sunrise: 1 }); finish(lt, {}); },
  gate: lt => { D.gate(lt, { flour: 1, seeds: 1, mitten: 1 }); finish(lt, {}); },
  grave: lt => { D.grave(lt, {}); finish(lt, {}); },
};
const ORDER = ['skies', 'nursery', 'nurseryDead', 'town', 'townFromHill', 'towerFar', 'towerBase', 'ridge', 'farmDoor', 'bridge', 'mine', 'mineSunrise', 'gate', 'grave'];
export function frame(t) {
  const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
  if (shotName && SHOTS[shotName]) return SHOTS[shotName](t);
  const k = Math.min(ORDER.length - 1, Math.floor(t)); SHOTS[ORDER[k]](t - k);
}
