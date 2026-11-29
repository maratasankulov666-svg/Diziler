// Пробный лист локаций «Last man»: кадр t -> локация Math.floor(t), локальное время lt. Герой стоит на земле, масштаб из ground().
import { S } from './core.js';
import { finish } from './fx.js';
import { hero } from './hero.js';
import * as L from './lastman_out.js';

export async function setup() { return { duration: 11 }; }
const H = (r, o = {}) => hero(r.x, r.y, r.R, { view: 'front', mood: 'worried', ...o });
export function frame(t) {
  const c = S.c, k = Math.floor(t), lt = t - k; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
  if (k === 0) { const r = L.caveExit(lt, { dawn: .0 }); H(r.stand, { view: 'side', facing: 1, lamp: true, beam: .35, beamLen: 500 }); finish(lt, { vignette: .5 }); }
  if (k === 1) { const r = L.carpark(lt, { clothes: true, heroCar: true }); H(r.stand, { view: 'side', facing: -1, mood: 'scared' }); finish(lt, {}); }
  if (k === 2) { const r = L.highway(lt, { drive: lt * .08 }); const s = L.standAt(r.cm, .3, 6); H(s, { view: 'side', facing: 1 }); finish(lt, {}); }
  if (k === 3) { const r = L.crashField(lt, {}); H(L.standAt(r.cm, -1, 9), { view: 'side', facing: 1 }); finish(lt, {}); }
  if (k === 4) { const r = L.townStreet(lt, { crowd: 6 }); H(L.standAt(r.cm, .5, 9), { view: 'front' }); finish(lt, {}); }
  if (k === 5) { const r = L.gasStation(lt, { night: 1 }); H(L.standAt(r.cm, -1, 9), { view: 'side', facing: 1 }); finish(lt, {}); }
  if (k === 6) { const r = L.motelLot(lt, { curtain: 11 }); H(L.standAt(r.cm, 0, 3.4), { view: 'front', mood: 'scared' }); finish(lt, {}); }
  if (k === 7) { const r = L.farm(lt, { season: 'autumn', dust: .8, cars: [{ x: .55 }, { x: .38 }, { x: .25 }] }); H(L.standAt(r.cm, 3, 11), { view: 'side', facing: -1 }); finish(lt, {}); }
  if (k === 8) { const r = L.roadNight(lt, { speed: 18 }); finish(lt, {}); }
  if (k === 9) { const r = L.billboard(lt, { peel: .6 }); H(L.standAt(r.cm, -2, 7), { view: 'side', facing: 1 }); finish(lt, {}); }
  if (k === 10) { const r = L.island(lt, {}); H(L.standAt(r.cm, -1.5, 4.6), { view: 'side', facing: 1 }); finish(lt, {}); }
}
