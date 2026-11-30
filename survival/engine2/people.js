// engine2 — люди: разные женщины/мужчины (волосы, одежда), толпа с правильной глубиной и перспективой.
// Каждый человек — стикмен-кукла (styles/stick/stickman.js). Толпа: позиции на земле -> масштаб из ground() -> очередь stage().
// Никогда не рисуй людей циклом «как получится»: только crowd()/stage, иначе дальние лягут поверх ближних.
import { S, TAU, clamp, lerp, rnd, noise1 } from './core.js';
import { stage, ground, scatter } from './depth.js';
import { drawStick } from '../styles/stick/stickman.js';

const SKIN = ['#eceae4', '#e6e0d6', '#e8e4dc', '#dcd6cc', '#efebe6'];
const HAIR = ['#1a1614', '#3a2418', '#6b4426', '#8a5a2a', '#c8a050', '#e0c070', '#7a2a1a', '#2a2a30', '#9a9a96'];
const TOPS = ['#c8312b', '#2f6fb5', '#e8a91f', '#3c8a3a', '#7b2f86', '#e2622a', '#1f3c66', '#d86a9a', '#5a6a7a', '#f0efe8', '#3a3a40', '#4ab0a8'];
const dark = h => { const n = parseInt(h.slice(1), 16), f = v => Math.round((v & 255) * .78); return '#' + [f(n >> 16), f(n >> 8), f(n)].map(v => v.toString(16).padStart(2, '0')).join(''); };

// случайная, но детерминированная внешность. sex: 'f' | 'm'
export function look(i, seed = 1, sex = 'f') {
  const r = k => rnd(i * 7 + k, seed), top = TOPS[Math.floor(r(1) * TOPS.length)];
  const O = { skin: SKIN[Math.floor(r(2) * SKIN.length)], top, topSh: dark(top), shoes: '#2a2420', hair: HAIR[Math.floor(r(3) * HAIR.length)], kind: sex === 'f' ? 'jacket' : (r(4) < .5 ? 'jacket' : 'hoodie') };
  if (sex === 'f') {
    const st = r(5); if (st < .45) O.long = 1.3 + r(6) * .9; else if (st < .7) O.pony = 1; else if (st < .85) O.bun = 1; else O.long = .9;
    if (r(8) < .45) { O.skirt = TOPS[Math.floor(r(9) * TOPS.length)]; O.skirtL = .9 + r(10) * .5; }
  }
  return O;
}

// один человек. x,y — точка между ступнями, R — радиус головы. o: pose из stickman + walk (фаза), phone (держит телефон снимая), wave
export function personDraw(t, x, y, R, O, o = {}) {
  const c = S.c, i = o.i || 0, k = o.walk != null ? 1 : 0;
  let pose = { outfit: O, mood: o.mood || 'neutral', look: o.look || [0, 0], blink: o.blink || 0, lean: o.lean || 0, back: o.back, ponySw: Math.sin(t * 3 + i) * .2 };
  if (o.walk != null) { const s = Math.sin(o.walk * TAU), s2 = -s, b = Math.abs(Math.cos(o.walk * TAU)) * R * .12;
    pose = { ...pose, legL: [s * .42, Math.max(0, -s) * .55], legR: [s2 * .42, Math.max(0, -s2) * .55], armL: [-s * .4, -.3], armR: [-s2 * .4, -.3] }; y -= b; }
  else { const sw = noise1(t * .7 + i * 3.1, i) * .08; pose.armL = [-.15 + sw, 0]; pose.armR = [.15 - sw, 0]; pose.lean = (pose.lean || 0) + noise1(t * .4 + i, i + 9) * .03; }
  if (o.phone) pose.armR = [2.5 + Math.sin(t * 1.3 + i) * .04, .4];        // рука поднята сбоку от головы, телефон снимает
  if (o.wave) pose.armL = [2.6 + Math.sin(t * 9 + i) * .35, .3];
  if (o.reach) pose.armR = [-1.6, -.1];
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.facing === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
  drawStick(c, x, y, R, pose);
  if (o.phone) { const sx = x + R * .57, sy = y - R * 3.6, a1 = pose.armR[0], a2 = a1 + pose.armR[1];
    const hx = sx + Math.sin(a1) * R * .95 + Math.sin(a2) * R * .9, hy = sy + Math.cos(a1) * R * .95 + Math.cos(a2) * R * .9;
    c.fillStyle = '#15171c'; c.strokeStyle = '#000'; c.lineWidth = Math.max(1, R * .05);
    c.beginPath(); c.roundRect(hx - R * .05, hy - R * .75, R * .5, R * .85, R * .08); c.fill(); c.stroke();
    if (Math.sin(t * 2 + i * 1.7) > .6) { c.fillStyle = 'rgba(255,240,200,.9)'; c.beginPath(); c.arc(hx + R * .2, hy - R * .55, R * .09, 0, TAU); c.fill(); } }   // огонёк записи
  c.restore();
}

// Толпа в 2D-сцене на плоской земле.
//   g = ground({horizon, y0, s0}); R0 — радиус головы при s=1.
//   o: n, band [yFar, yNear], xRange, vx (точка схода), seed, sex ('f'|'m'|'mix'), phone (доля с телефонами), wave, face (+1/-1 или x цели),
//      walkTo: {x, speed} (идут к точке), extra: [{x,y,draw(s)}] — посторонние объекты, которые должны встать в ту же очередь глубины.
export function crowd(t, g, R0, o = {}) {
  const pts = scatter(g, o.n || 20, { band: o.band, xRange: o.xRange, vx: o.vx, seed: o.seed || 1, w: R0 * 2.4, minGap: o.gap ?? .85 });
  const st = o.stage || stage();
  for (const p of pts) {
    const i = p.i, sex = o.sex === 'mix' ? (rnd(i, 77) < .5 ? 'f' : 'm') : (o.sex || 'f'), O = look(i, o.seed || 1, sex), R = R0 * p.s;
    if (R < 1.2) continue;
    let x = p.x; const walk = o.walkTo ? (t * (o.walkTo.speed || 1) * .9 + rnd(i, 3)) : null;
    if (o.walkTo) x = lerp(x, o.walkTo.x, clamp(t * (o.walkTo.speed || 1) * .05));
    const tx = typeof o.face === 'number' && Math.abs(o.face) > 1 ? o.face : null;
    const facing = tx != null ? (tx < x ? -1 : 1) : (o.face || 1);
    st.add(p.z, () => personDraw(t, x, p.y, R, O, { i, phone: rnd(i, 5) < (o.phone || 0), wave: rnd(i, 6) < (o.wave || 0), facing, walk, mood: o.mood, look: [facing * R * .12, 0] }), { kind: 'person', x, y: p.y, s: p.s });
  }
  for (const e of (o.extra || [])) st.add(g.z(e.y), () => e.draw(g.s(e.y)), { kind: e.kind, y: e.y, s: g.s(e.y) });
  if (!o.stage) st.flush();
  return pts;
}
export { stage, ground };
