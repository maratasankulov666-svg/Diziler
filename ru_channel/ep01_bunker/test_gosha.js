import { S } from '../../engine2/core.js';
import { hero, setHeroStyle } from '../../engine2/hero.js';
setHeroStyle('gosha');
export async function setup() { return { duration: 1 }; }
export function frame(t) { const c = S.c; c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, 1920, 1080);
  hero(200, 640, 80, { view: 'front', mood: 'neutral', blink: 0 }); hero(520, 640, 80, { view: 'side', facing: 1, mood: 'neutral', blink: 0 });
  hero(820, 640, 80, { view: 'back' }); hero(1120, 640, 80, { view: 'front', mood: 'scared', blink: 0, armL: [-2.6, .3], armR: [2.6, -.3] });
  hero(1420, 640, 80, { view: 'side', facing: -1, mood: 'angry', blink: 0, legL: [.5, .3], legR: [-.4, .6], armL: [.6, -.4], armR: [-.6, -.3] });
  hero(1720, 640, 80, { view: 'front', mood: 'tired', age: .8, blink: 0, outfit: 'jacket' });
  ['neutral', 'happy', 'laugh', 'scared', 'worried', 'angry', 'sad', 'stern', 'tired', 'relieved'].forEach((m, i) => hero(110 + i * 190, 1060, 62, { view: 'front', mood: m, blink: 0, age: i === 9 ? .5 : 0 }));
}
