// Персонажи RU ep02 «Астероид»: Гоша (ты), Лена, Аня, Миша, Ирина Павловна. Все — стиль Гоши (setHeroStyle('gosha')).
import { hero } from '../../engine2/hero.js';
const C = (o, b) => ({ ...b, ...o, colors: { ...(b.colors || {}), ...((o && o.colors) || {}) } });
export const LENA = { young: true, hairStyle: 'long', outfit: 'jacket', colors: { hair: '#6b3f24', hairHi: '#8e5a36', jacket: '#2f8f8a', jacketSh: '#226b67' } };
export const ANYA = { young: true, hairStyle: 'pony', outfit: 'jacket', colors: { hair: '#3a2a20', hairHi: '#5a4232', jacket: '#7b4fb0', jacketSh: '#5c3a86' } };
export const MISHA = { age: .45, outfit: 'jacket', colors: { hair: '#3a3c42', beard: '#3a3634', jacket: '#2f4f86', jacketSh: '#233b66' } };
export const IRINA = { young: true, hairStyle: 'bob', glasses: true, outfit: 'jacket', colors: { hair: '#a8a6a2', hairHi: '#c8c6c2', jacket: '#3a3d48', jacketSh: '#2a2c34' } };
export const GOSHA_WORK = { outfit: 'jacket', colors: { jacket: '#5d6b45', jacketSh: '#46522f' } };
const mk = B => (x, y, R, o = {}) => hero(x, y, R, C(o, { view: 'front', ...B }));
export const gosha = mk(GOSHA_WORK), lena = mk(LENA), anya = mk(ANYA), misha = mk(MISHA), irina = mk(IRINA);
export const WHO = { g: gosha, l: lena, a: anya, m: misha, i: irina };
