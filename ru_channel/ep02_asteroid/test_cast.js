import { S } from '../../engine2/core.js';
import { setHeroStyle } from '../../engine2/hero.js';
import { WHO } from './cast.js';
setHeroStyle('gosha');
export async function setup() { return { duration: 1 }; }
export function frame(t) { const c = S.c; c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, 1920, 1080);
  'glmai'.split('').forEach((k, i) => { WHO[k](150 + i * 380, 560, 85, { mood: 'neutral', blink: 0 }); WHO[k](330 + i * 380, 560, 55, { view: 'side', facing: 1, mood: 'worried', blink: 0 }); });
  'glmai'.split('').forEach((k, i) => WHO[k](200 + i * 380, 1060, 70, { mood: ['happy','scared','angry','sad','stern'][i], blink: 0, view: i == 2 ? 'back' : 'front' }));
}
