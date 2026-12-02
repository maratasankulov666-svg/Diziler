import { W, H, flat, hero, S } from './kit.js';
import * as L from './loc4.js';
export function part4(X) {
  const { A, P0, PE, AT, fx, shot } = X;
  shot(P0(80), (lt, d, t) => flat(lt, [[0, 960, 540, 1], [d, 960, 540, 1.1]], {}, () => L.coast(t, {})));
  shot(P0(80) + 5, (lt, d, t) => flat(lt, [[0, 960, 540, 1.6], [d, 960, 600, 1.4]], {}, () => L.coast(t, { hz: 430, wy: 760, gate: { x: 960, w: 14, open: .5 } })));
  shot(P0(80) + 9, (lt, d, t) => flat(lt, [[0, 960, 540, 1], [d, 960, 540, 1.1]], {}, () => L.iceField(t, { glow: 1 })));
}
