// Общие фоны и карточки сериала (серии + шортс).
import * as K from './kit.js';
import { S, clamp, lerp, eIO, eOut, rnd, ell, rr, poly, glow, puff, stars, hero, personDraw, T, UI, pill, mk, PU, PA, PO, mixC } from '../ep06_insects/sk.js';
import * as P6 from '../ep06_insects/props.js';
import * as L5 from '../ep05_ocean/loc.js';
import * as UI2 from '../../engine2/lastman_ui.js';
import { snow } from '../../engine2/fx.js';

export const c = () => S.c;
// ---------- фоны
export const sub = (o = {}) => (t, lt, d) => K.world(t, { suburb: 1, road: false, hz: 700, ...o, ...(o.f ? o.f(lt, d) : {}) });
export const hw = (o = {}) => (t, lt, d) => K.world(t, { ...o, ...(o.f ? o.f(lt, d) : {}) });
export const zoom = (fn, s = 1.5, cx = 960, cy = 560) => (t, lt, d) => { const g = c(); g.save(); g.translate(960, 540); g.scale(s, s); g.translate(-cx, -cy); fn(t, lt, d); g.restore(); };
export function hosp(t, lt, o = {}) { const g = c(); g.fillStyle = '#cfe0d8'; g.fillRect(0, 0, 1920, 1080); g.fillStyle = '#a9c4b8'; g.fillRect(0, 760, 1920, 320);
  g.fillStyle = '#e8f0ec'; rr(1300, 250, 300, 510, 10); g.fill(); g.strokeStyle = '#7a9a8a'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#9ab8d0'; rr(1350, 300, 200, 160, 8); g.fill();
  g.fillStyle = '#d23a2a'; g.fillRect(380, 200, 120, 36); g.fillRect(422, 158, 36, 120); g.strokeStyle = '#8a9aa0'; g.lineWidth = 10; g.beginPath(); g.moveTo(700, 760); g.lineTo(700, 300); g.stroke(); g.fillStyle = '#e8f4ff'; rr(650, 290, 100, 140, 20); g.fill();
  if (o.alarm) { const on = Math.sin(lt * 9) > 0; g.fillStyle = on ? 'rgba(255,40,30,.28)' : 'rgba(0,0,0,0)'; g.fillRect(0, 0, 1920, 1080); glow(960, 120, 400, '#ff3020', on ? .6 : .1); } }
export const bgHosp = o => (t, lt) => hosp(t, lt, o);
export const news = (txt, tick) => (t, lt) => { UI2.newsTicker(t, lt, { text: txt }); const g = c(); g.fillStyle = '#f2f4f8'; g.fillRect(0, 882, 1920, 64);
  g.save(); g.beginPath(); g.rect(0, 882, 1920, 64); g.clip(); const s0 = tick + '   •   ' + tick + '   •   '; T(s0, 1900 - (lt * 220) % 1400, 928, 40, { align: 'left', fill: '#14171f', stroke: 'rgba(0,0,0,0)', shadow: false }); g.restore(); };
export const space = (t) => { c().fillStyle = '#04060c'; c().fillRect(0, 0, 1920, 1080); stars(t, 0, 0, 1920, 1080, { n: 260, a: .8, seed: 3 }); };
// на крыше: двое со спины смотрят на восток (вправо)
export function roof(t, lt, d, o = {}) { K.world(t, { suburb: 1, road: false, hz: 640, light: o.light ?? .45, sun: o.sun });
  const g = c(); g.fillStyle = '#3a2a2a'; poly([[-100, 1080], [-100, 860], [2100, 800], [2100, 1080]]); g.fill(); g.strokeStyle = '#1a1212'; g.lineWidth = 6; for (let x = -80; x < 2100; x += 70) { g.beginPath(); g.moveTo(x, 870 - x * .03); g.lineTo(x + 40, 1080); g.stroke(); }
  hero(820, 930, 62, { view: 'back', mood: 'neutral' }); personDraw(t, 1000, 935, 44, K.CAST.ben, { back: true }); }
// большой циферблат
export const clock = (txt, col) => (t, lt, d) => { K.infoBg('#0a0f1e'); P6.clock(t, lt, 960, 520, 1.6, txt, col ? { col } : {}); };
export const big = (txt, o = {}) => (t, lt, d) => { if (o.bg) o.bg(t, lt, d); else K.infoBg(o.col || '#0a0f1e'); K.bigText(lt, .05, txt, 960, o.y || 560, o.size || 190, { fill: o.fill || '#fff' }); if (o.sub) K.bigText(lt, .35, o.sub, 960, (o.y || 560) + 170, 70, { fill: UI.key }); };
export const titleCard = (t, lt, d, ep, name) => { c().fillStyle = '#05060a'; c().fillRect(0, 0, 1920, 1080); K.nightWall(t, .5, 0, 1080); glow(1500, 700, 500, '#ff8a40', .35);
  K.bigText(lt, .05, 'THE EARTH STOPPED SPINNING', 960, 470, 140, { fill: '#fff' }); K.bigText(lt, .4, ep, 960, 610, 70, { fill: UI.key }); if (name) K.bigText(lt, .6, name, 960, 700, 60, { fill: '#c9c2b4' }); };
export const beach = (o = {}) => (t, lt, d) => { L5.beach(t, { tod: 'day' }); const g = c();
  if (o.wet) { g.fillStyle = 'rgba(120,100,70,.55)'; g.fillRect(-600, 760, 3200, 400); for (let i = 0; i < 9; i++) L5.puddle(t, 200 + i * 200, 850 + (i % 3) * 60, 60, 14); }
  if (o.fish) for (let i = 0; i < 7; i++) L5.fishFlop(t, 250 + i * 230, 900 + (i % 2) * 70, .9, i);
  if (o.boat) L5.boatSide(1350, 880, 1.1, { facing: -1 });
  if (o.people) { hero(o.hx ?? 760, 990, 60, { view: 'front', mood: o.mood || 'worried', look: [6, 0] }); K.person(t, (o.hx ?? 760) + 190, 995, 42, 'ben', { mood: 'worried', look: [-6, 0] }); } };
// люди на улице смотрят на восток
export const street = (o = {}) => (t, lt, d) => { K.world(t, { suburb: 1, hz: 640, light: .55, sun: { x: 1600, alt: 110 }, ...o, extra: [...Array(14)].map((_, i) => { const y = 790 + rnd(i, 3) * 150, s = (y - 640) / 260, x = 120 + i * 125 + rnd(i, 4) * 60;
  return { y, draw: () => personDraw(t, x, y, 26 * s, { skin: '#e6d6c4', top: ['#c8312b', '#2f6fb5', '#e8a91f', '#5a6a7a'][i % 4], topSh: '#333', shoes: '#222', hair: ['#1a1614', '#9a9a96', '#c8a050'][i % 3], kind: 'jacket', long: i % 3 ? 0 : 1.2 }, { facing: 1, mood: 'worried', look: [5, -4], i, phone: i % 5 === 1 }) }; }).concat(o.dog ? [{ y: 900, draw: () => K.dog(t, 1100, 900, 36, -1) }] : []) }); };
// свет фонарика из темноты
export function darkRoad(t, lt, d, o = {}) { K.world(t, { light: .05, night: o.night ?? .9, frost: 1, cars: [300, 1400], sun: null });
  if (o.lamp != null) { const x = lerp(-100, o.lamp, eOut(clamp(lt / d))), y = 760 + Math.sin(lt * 7) * 6; glow(x, y, 260, '#fff4d0', .55); glow(x, y, 60, '#ffffff', .9);
    if (o.walker) { personDraw(t, x - 30, 900, 36, K.CAST.ray, { walk: x / (4.4 * 36), facing: 1, mood: 'neutral' }); glow(x + 30, 760, 120, '#fff4d0', .4); } } }

