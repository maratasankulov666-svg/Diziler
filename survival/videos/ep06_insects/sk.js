// Общие приёмы раскадровки ep06: планы-шаблоны, ходьба, крупные планы, карточки дней.
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, poly } from '../../engine2/core.js';
import { glow, puff, sparks, fire, beam, stars, shards } from '../../engine2/fx.js';
import { hero, armTo } from '../../engine2/hero.js';
import { personDraw, crowd, ground, stage } from '../../engine2/people.js';
import { outlined as T, UI, fmt, pill } from '../../engine2/ui.js';
import { flat, walkPose, card } from '../ep04_sun/kit.js';
import * as L from './loc.js';
import * as P from './props.js';
import * as B from './bugs.js';
export { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, poly, glow, puff, sparks, fire, beam, stars, shards, hero, armTo, personDraw, crowd, ground, stage, T, UI, fmt, pill, flat, walkPose, card, L, P, B };
export const W = 1920, H = 1080;
export const PU = (d, x = 960, y = 540, s0 = 1, s1 = 1.08) => [[0, x, y, s0], [d, x, y, s1]];
export const PA = (d, x0, x1, y = 540, s = 1.08) => [[0, x0, y, s], [d, x1, y, s]];
export const PO = (d, x = 960, y = 540, s0 = 1.12, s1 = 1) => [[0, x, y, s0], [d, x, y, s1]];
export const C = L.CAST;

export function mk(X) {
  const { A, P0, PE, AT, fx, resAt, noSubAt } = X;
  const dbg = typeof location !== 'undefined' && location.search.includes('dbg=1');
  const shot = (t0, fn, o, label) => { if (dbg) console.log('SHOT ' + t0.toFixed(3) + ' ' + (label || '')); X.shot(t0, fn, o || {}); };
  // кадр с камерой: ks(d) или массив ключей; o.hits/o.shakes — доли или функции от d
  const V = (draw, ks, o = {}) => (lt, d, t) => flat(lt, typeof ks === 'function' ? ks(d) : Array.isArray(ks) ? ks : PU(d),
    { hand: 3, ...o, hits: (o.hits || []).map(h => typeof h === 'function' ? h(d) : h), shakes: (o.shakes || []).map(h => typeof h === 'function' ? h(d) : h) }, () => draw(t, lt, d));
  // герой крупно на фоне bg
  const HC = (bg, o = {}) => V((t, lt, d) => { bg(t, lt, d); const m = typeof o.mood === 'function' ? o.mood(lt, d) : o.mood, lk = typeof o.look === 'function' ? o.look(lt, d) : o.look; L.heroBust(t, { ...o, mood: m, look: lk }); if (o.after) o.after(t, lt, d); }, o.ks || (d => PU(d, 960, 600, 1, 1.07)), o);
  // персонаж крупно
  const PC = (O, bg, o = {}) => V((t, lt, d) => { bg(t, lt, d); const m = typeof o.mood === 'function' ? o.mood(lt, d) : o.mood, lk = typeof o.look === 'function' ? o.look(lt, d) : o.look; L.bust(t, O, { ...o, mood: m, look: lk }); if (o.after) o.after(t, lt, d); }, o.ks || (d => PU(d, 960, 600, 1, 1.06)), o);
  // фон-увеличение (для крупных планов)
  const zoomBg = (fn, s = 1.5, cx = 960, cy = 520) => (t, lt, d) => { const c = S.c; c.save(); c.translate(960, 540); c.scale(s, s); c.translate(-cx, -cy); fn(t, lt, d); c.restore(); };
  const bgInfo = (col) => (t) => P.infoBg(t, col);
  const bgCity = (o = {}) => zoomBg(t => { L.sky(t, o.tod || 'night'); L.skyline(t, { lit: o.lit ?? 0 }); L.facades(t, { lit: o.lit ?? 0, day: o.tod === 'day', broken: o.broken }); L.street(t, { lamps: o.lamps ?? 0, day: o.tod === 'day' }); }, o.z || 1.5, 960, o.cy || 600);
  const bgDepot = (o = {}) => zoomBg(t => L.depot(t, { lit: o.lit ?? .3 }), o.z || 1.5, 960, 560);
  const bgBus = (o = {}) => zoomBg(t => L.busAisle(t, { lit: o.lit ?? .5, night: o.night }), o.z || 1.3, 960, 520);
  const bgNest = (o = {}) => zoomBg(t => L.nest(t, { kind: o.kind || 'hall', dark: o.dark ?? .55, red: o.red ?? true }), o.z || 1.3, 960, 560);
  // герой и люди целиком
  const HR = (x, y, R, o = {}) => hero(x, y, R, { view: 'front', ...o });
  const PP = (t, x, y, R, O, o = {}) => personDraw(t, x, y, R, O, o);
  // ходьба героя без скольжения стоп
  const walkHero = (lt, d, x0, x1, y, R, o = {}) => { const u = clamp(lt / d), x = lerp(x0, x1, o.ease ? eIO(u) : u), ph = Math.abs(x - x0) / (4.4 * R), wp = walkPose(ph, o.k || 1);
    return hero(x, y - wp.bob, R, { view: 'side', facing: x1 > x0 ? 1 : -1, legL: wp.legL, legR: wp.legR, armL: wp.armL, armR: wp.armR, vel: (x1 - x0) / d, ...o }); };
  const walkP = (t, lt, d, x0, x1, y, R, O, o = {}) => { const x = lerp(x0, x1, clamp(lt / d)); personDraw(t, x, y, R, O, { walk: Math.abs(x - x0) / (4.4 * R), facing: x1 > x0 ? 1 : -1, ...o }); return x; };
  // карточка дня между абзацами p-1 и p
  const dayCard = (p, top, big, sub) => { const t0 = PE(p - 1) + .25; shot(t0, (lt, d, t) => card(t, lt, d, top, big, sub), { tr: 'dip' }, 'card ' + big); noSubAt(t0, P0(p)); fx(t0 + .05, 'hit', -6); };
  // последовательность планов абзаца p: [[якорь, fn, o]], якорь: 'word', ['word', n], число 0..1 (доля абзаца), null — начало абзаца
  const at = (k, p) => k == null ? P0(p) : typeof k === 'number' ? AT(p, k) : Array.isArray(k) ? A(k[0], p, k[1]) : A(k, p);
  const seq = (p, items) => items.forEach(([k, fn, o]) => shot(at(k, p) - (o && o.pre != null ? o.pre : .12), fn, o, p + ':' + (k || 0)));
  return { A, P0, PE, AT, fx, resAt, noSubAt, shot, V, HC, PC, zoomBg, bgInfo, bgCity, bgDepot, bgBus, bgNest, HR, PP, walkHero, walkP, dayCard, seq, at };
}
// два муравья несут человека над головами (O — внешность, R — голова человека). Порядок: дальний муравей, человек, ближний муравей.
export function carryGroup(t, x, y, L, O, o = {}) {
  const f = o.facing || 1, dist = o.dist ?? null, R = o.R || L * .17, k = o.n || 2;
  B.ant(t, x - f * L * .55, y - L * .04, L * .95, { facing: f, dist, seed: (o.seed || 1) + 1, legsUp: 1, head: .35, col: '#141010' });
  const px = x - f * L * .2, py = y - L * .62 + Math.sin(t * 6 + (o.seed || 0)) * L * .015;
  B.carried(t, px, py, R, (xx, yy, RR) => personDraw(t, xx, yy, RR, O, { mood: o.mood || 'scared', wave: o.wave ?? 1, look: [0, -3] }), { facing: f });
  B.ant(t, x, y, L, { facing: f, dist, seed: o.seed || 1, legsUp: 1, head: .35 });
  if (k > 2) B.ant(t, x + f * L * .6, y + L * .05, L * .9, { facing: f, dist, seed: (o.seed || 1) + 5 });
}
// ведро (prop для героя)
export const bucket = (cc, [x, y], R) => { cc.fillStyle = '#9aa2aa'; cc.strokeStyle = '#3a3e44'; cc.lineWidth = R * .05; cc.beginPath(); cc.moveTo(x - R * .45, y); cc.lineTo(x + R * .45, y); cc.lineTo(x + R * .35, y + R * .8); cc.lineTo(x - R * .35, y + R * .8); cc.closePath(); cc.fill(); cc.stroke(); };
// голубь (сбоку)
export function pigeon(t, x, y, s = 1, o = {}) { const c = S.c; c.save(); c.translate(x, y); c.scale(s * (o.facing || 1), s); c.fillStyle = '#8a8c96'; ell(0, -30, 44, 26); c.fill(); ell(36, -58, 18, 18); c.fill(); c.fillStyle = '#6a9a8a'; ell(26, -42, 12, 10); c.fill();
  c.fillStyle = '#e8a020'; poly([[52, -60], [66, -56], [52, -52]]); c.fill(); c.fillStyle = '#111'; ell(40, -62, 3, 3); c.fill(); c.strokeStyle = '#c86a4a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-4, -6); c.lineTo(-8, 0); c.moveTo(8, -6); c.lineTo(10, 0); c.stroke(); c.restore(); }
