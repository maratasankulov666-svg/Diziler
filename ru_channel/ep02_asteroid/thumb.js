// Обложка RU ep02: огромный раскалённый астероид над камчатскими вулканами, Гоша крупно в ужасе, «30 ДНЕЙ» / «ЗНАЮ ТОЛЬКО Я».
import { S } from '../../engine2/core.js';
import { glow } from '../../engine2/fx.js';
import { setHeroStyle } from '../../engine2/hero.js';
import { outlined as T } from '../../engine2/ui.js';
import * as L from './loc.js';
import * as P from './props.js';
import { WHO } from './cast.js';
setHeroStyle('gosha');
export async function setup() { return { duration: 1 }; }
export function frame(t) { const c = S.c;
  L.kamchatka(2, { tod: 'dusk' }); c.fillStyle = 'rgba(255,90,30,.18)'; c.fillRect(0, 0, 1920, 1080);
  c.strokeStyle = 'rgba(255,210,150,.55)'; c.lineWidth = 120; c.lineCap = 'round'; c.beginPath(); c.moveTo(1950, -150); c.lineTo(1420, 300); c.stroke();
  P.rock(1330, 360, 230, .4, { hot: 1, glow: .9 }); glow(1330, 360, 700, '#ff7a30', .5);
  WHO.g(520, 610 + 4.95 * 300, 300, { mood: 'scared', look: [12, -8], sweat: 1, blink: 0, armL: [-.5, -2.2], armR: [.5, 2.2] });
  T('30 ДНЕЙ', 1340, 800, 210, { fill: '#ffd23f', rot: -.04 });
  T('ЗНАЮ ТОЛЬКО Я', 1340, 975, 110, { fill: '#fff', rot: -.04 });
}
