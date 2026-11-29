// Пробный лист локаций аэропорта: каждый кадр t = номер локации.
import { S } from './core.js';
import { finish, darkness } from './fx.js';
import { setCam, cam, proj } from './store3d.js';
import { hero } from './hero.js';
import * as A from './airport.js';
import { drawStick } from '../styles/stick/stickman.js';
let PILE;
export async function setup() { PILE = A.bagPile(1400, 700, 3); return { duration: 20 }; }
export function frame(t) {
  const c = S.c, k = Math.floor(t), lt = t - k; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
  if (k === 0) { setCam({ x: 150, y: 165, z: -300, f: 1000 }); A.terminalHall(t, { lights: 1, sky: 'ash', board: 'delayed', shop: 2600 }); const p = proj(80, 0, 300); hero(p[0], p[1], cam.f * 27 / p[2], { view: 'front', mood: 'worried' }); }
  if (k === 1) { setCam({ x: -100, y: 160, z: -200, f: 1000 }); A.terminalHall(t, { lights: 0, sky: 'ash', board: 'off', trash: 1 }); const p = proj(0, 0, 400); hero(p[0], p[1], cam.f * 27 / p[2], { view: 'side', facing: 1, mood: 'scared', lamp: true }); }
  if (k === 2) { A.apron(t, { sky: 'ash', towerX: 1500, planes: [[300, .7, 1], [1250, .45, -1]] }); A.ashFall(t, {}); hero(900, 1000, 26, { view: 'front', mood: 'worried' }); }
  if (k === 3) { A.baggageHall(t, { light: .7, piles: [[PILE, -100, 820, 1], [PILE, 1000, 780, .8]], bags: [{ x: 600, w: 120, h: 160, col: '#7a8088', hard: true, tag: '047', lock: true }, { x: 1000, w: 100, h: 140, col: '#7a2f3a' }] }); A.dog(t, 760, 1000, 1, { pose: 'sit', facing: 1 }); }
  if (k === 4) { A.kennels(t, { light: .5, open: 2 }); A.dog(t, 900, 1000, 1.3, { pose: 'walk', facing: -1 }); A.dog(t, 1400, 1000, 1.1, { pose: 'run', facing: 1 }); A.dog(t, 400, 1000, 1, { pose: 'lie', facing: 1 }); }
  if (k === 5) { A.apron(t, { sky: 'night', towerX: 960, towerS: 1.1, towerSignal: A.sosLight((lt * 8) % 6), planes: [] }); }
  if (k === 6) { A.hangar(t, {}); A.generator(t, 900, 980, 1.2, { run: 1 }); hero(1400, 1000, 30, { view: 'side', facing: -1, mood: 'happy' }); }
  if (k === 7) { A.fuelFarm(t, {}); }
  if (k === 8) { A.highway(t, { station: 1300 }); }
  if (k === 9) { A.camp(t, { crosses: 1, sign: [1100, 420] }); }
  if (k === 10) { setCam({ x: 0, y: 120, z: -100, f: 900 }); A.cabin(t, { warm: .9, film: 1100 }); A.dog(t, 960, 1060, 1.2, { pose: 'lie' }); }
  if (k === 11) { A.towerCab(t, { light: .5, radio: 1, radioAt: [1300, 740, 1.3] }); }
  if (k === 12) { c.fillStyle = '#d8d0bc'; c.fillRect(0, 0, 1920, 1080); A.notebook(960, 540, 1, -.03, ['Day 41. Convoy Delta asks:', 'survivors at airport?', { t: 'NEGATIVE. Airport empty.', red: 1, strike: 1 }, 'Day 77. Rescue asks again.', { t: 'NEGATIVE.', red: 1 }, 'Day 118.', { t: 'NEGATIVE.', red: 1 }]); }
  if (k === 13) { c.fillStyle = '#111'; c.fillRect(0, 0, 1920, 1080); A.splitFlap(t, 960, 540, 1.3, 'DELAYED', 'LANDED', 13.2, { col: '#5adc7a' }); }
  if (k === 14) { A.apron(t, { sky: 'night', runway: 1, towerX: 1600, planes: [[900, .5, -1, { lift: 300, gear: 1, lights: 1, landing: 1, pitch: -.05 }]] }); }
  if (k === 15) { A.apron(t, { sky: 'nightash', facade: false }); A.fence(t, -100, 2100, 900, 420, { rattle: 1 }); A.fireTruck(t, 1300, 1040, .8, { on: 1 }); [300, 520, 700].forEach((x, i) => { drawStick(c, x, 860, 26, { outfit: A.PEOPLE.shape, armR: [2.8, .4], armL: [-2.6, -.3] }); A.gearOn(c, x, 860, 26, { mask: 1, bottle: 1 }); }); }
  if (k === 16) { A.apron(t, { sky: 'ash', facade: false }); A.cateringBuilding(t, 1200, 820, .9); [[400, 'dalton'], [560, 'staff'], [700, 'staff2']].forEach(([x, k2]) => { drawStick(c, x, 1000, 30, { outfit: A.PEOPLE[k2] }); A.gearOn(c, x, 1000, 30, { beard: A.PEOPLE[k2].beard, goggles: k2 !== 'dalton', mask: k2 !== 'dalton' }); }); }
  if (k === 17) { c.fillStyle = '#3a3530'; c.fillRect(0, 0, 1920, 1080); A.suitcase(700, 900, 420, 560, { col: '#7a8088', hard: 1, tag: '047', lock: 1 }); A.morphineBox(1300, 500, 1.4); A.photo(1400, 800, .8, .1, t); A.boardingPass(600, 250, .9, -.05, 'RULE 1. Never go outside\nwithout mask + goggles.\nASH IS GLASS.', 1); }
  if (k === 18) { A.apron(t, { sky: 'sun', towerX: 1300, towerS: 1.0, planes: [[500, .6, 1]] }); }
  if (k === 19) { setCam({ x: 0, y: 165, z: -300, f: 1000 }); A.terminalHall(t, { lights: 0, sky: 'night', board: 'off', wrap: 1 }); darkness(.8, [{ x: 960, y: 600, r: 400, a: .9 }]); }
  finish(t, {});
}
