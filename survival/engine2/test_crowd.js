// Тест глубины: толпа женщин перед мотелем, дальние меньше и ЗА ближними; столбы фонарей в той же очереди глубины.
import { S } from './core.js';
import { crowd, ground } from './people.js';
import { finish } from './fx.js';
export async function setup() { return { duration: 4 }; }
export function frame(t) {
  const c = S.c, g = ground({ horizon: 520, y0: 1080, s0: 1 });
  const sk = c.createLinearGradient(0, 0, 0, 520); sk.addColorStop(0, '#7fa6c8'); sk.addColorStop(1, '#e8d8c0'); c.fillStyle = sk; c.fillRect(0, 0, 1920, 520);
  c.fillStyle = '#b8a890'; c.fillRect(0, 520, 1920, 560);
  c.fillStyle = '#c86a4a'; c.fillRect(600, 300, 900, 230); c.fillStyle = '#f2e6c8'; c.font = '60px Anton'; c.fillText('MOTEL', 900, 380);
  const pole = (x, y) => ({ x, y, kind: 'pole', draw: s => { c.fillStyle = '#333'; c.fillRect(x - 6 * s, y - 520 * s, 12 * s, 520 * s); } });
  crowd(t, g, 34, { n: 60, band: [560, 1060], xRange: [-100, 2020], seed: 4, sex: 'f', phone: .4, wave: .15, face: 1050, extra: [pole(300, 700), pole(1600, 620), pole(900, 980)] });
  finish(t, {});
}
