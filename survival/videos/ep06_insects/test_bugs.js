import { S } from '../../engine2/core.js';
import * as B from './bugs.js';
import { personDraw, look } from '../../engine2/people.js';
export async function setup() { return { duration: 4 }; }
export function frame(t) {
  const c = S.c; c.fillStyle = '#8fa3b8'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#5a5248'; c.fillRect(0, 700, 1920, 380);
  B.ant(t, 300, 700, 260, { dist: t * 150, seed: 1 });
  B.ant(t, 800, 700, 260, { dist: t * 150, seed: 2, legsUp: 1, carry: null, head: .3 });
  B.ant(t, 1300, 700, 260, { queen: 1, seed: 3 });
  B.wasp(t, 300, 250, 300, {}); B.mosquito(t, 800, 220, 260, {}); B.mantis(t, 1550, 690, 500, { turn: .7 });
  B.butterfly(t, 1150, 200, 300, {}); B.butterfly(t, 1500, 200, 200, { kind: 'moth' });
  B.ant(t, 450, 1000, 200, { dist: t * 150, seed: 5, facing: -1, ant: 'feel' });
  B.fireflies(t, 0, 750, 1920, 300, { n: 40 });
  B.carried(t, 1000, 900, 26, (x, y, R) => personDraw(t, x, y, R, look(3, 1, 'f'), { mood: 'scared' }));
}
