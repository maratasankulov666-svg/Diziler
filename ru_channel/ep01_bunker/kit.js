// Приёмы раскадровки RU ep01: камера, крупные планы Гоши и Коли, ходьба, карточки, привязка к словам.
import { S, TAU, clamp, lerp, eIO, eOut, spring, ell, rr, rgba } from '../../engine2/core.js';
import { glow, puff, sparks, fire, snow, darkness } from '../../engine2/fx.js';
import { hero } from '../../engine2/hero.js';
import { outlined as T, UI, pill } from '../../engine2/ui.js';
import { flat, walkPose, card } from '../../videos/ep04_sun/kit.js';
import * as L from './loc.js';
import * as P from './props.js';
export { S, TAU, clamp, lerp, eIO, eOut, spring, ell, rr, rgba, glow, puff, sparks, fire, snow, darkness, hero, T, UI, pill, flat, walkPose, card, L, P };
export const W = 1920, H = 1080;
export const PU = (d, x = 960, y = 540, s0 = 1, s1 = 1.08) => [[0, x, y, s0], [d, x, y, s1]];
export const PA = (d, x0, x1, y = 540, s = 1.08) => [[0, x0, y, s], [d, x1, y, s]];
export const PO = (d, x = 960, y = 540, s0 = 1.12, s1 = 1) => [[0, x, y, s0], [d, x, y, s1]];
// Коля: каштановая чёлка, без щетины. В финале (25 лет) — борода.
export const KOLYA = { colors: { hair: '#7a4a26', hairHi: '#a0703e', beard: '#6a4428' }, young: true, hairStyle: 'shaggy' };
export const kolya = (x, y, R, o = {}) => hero(x, y, R, { ...KOLYA, view: 'front', seed: 7, ...o, colors: { ...KOLYA.colors, ...(o.colors || {}) } });
export const gosha = (x, y, R, o = {}) => hero(x, y, R, { view: 'front', ...o });
// тёмный силуэт-незнакомец
export const shadowMan = (x, y, R, o = {}) => hero(x, y, R, { view: 'side', ...o, tint: ['#05060a', .92], light: 0 });
// возраст Гоши по году (борода растёт)
export const AGE = y => clamp((y - 1) / 9) * .9;

export function mk(X) {
  const { A, P0, PE, AT, fx, resAt, noSubAt } = X;
  const shot = (t0, fn, o, label) => X.shot(t0, fn, o || {});
  const V = (draw, ks, o = {}) => (lt, d, t) => flat(lt, typeof ks === 'function' ? ks(d) : Array.isArray(ks) ? ks : PU(d),
    { hand: 3, ...o, hits: (o.hits || []).map(h => typeof h === 'function' ? h(d) : h), shakes: (o.shakes || []).map(h => typeof h === 'function' ? h(d) : h) }, () => draw(t, lt, d));
  // фон-увеличение
  const Z = (fn, s = 1.5, cx = 960, cy = 520) => (t, lt, d) => { const c = S.c; c.save(); c.translate(960, 540); c.scale(s, s); c.translate(-cx, -cy); fn(t, lt, d); c.restore(); };
  // крупный план (бюст): who 'g' | 'k'; o.x — смещение; o.bg — фон; mood/look могут быть функциями (lt, d)
  const bust = (who, t, lt, d, o) => { const m = typeof o.mood === 'function' ? o.mood(lt, d) : o.mood, lk = typeof o.look === 'function' ? o.look(lt, d) : o.look, R = o.R || 170, y = (o.hy || 480) + 4.95 * R;
    const base = { view: o.view || 'front', facing: o.facing, mood: m, look: lk, armL: o.armL, armR: o.armR, tint: o.tint, light: o.light, age: o.age, sweat: o.sweat, propR: o.propR, propL: o.propL, outfit: o.outfit, dirt: o.dirt, tilt: o.tilt, blink: o.blink };
    Object.keys(base).forEach(k => base[k] === undefined && delete base[k]);
    (who === 'k' ? kolya : gosha)(o.x ?? 960, y, R, base); };
  const HC = (bg, o = {}) => V((t, lt, d) => { if (bg) bg(t, lt, d); bust('g', t, lt, d, o); if (o.after) o.after(t, lt, d); if (o.dark) darkness(o.dark, [{ x: o.x ?? 960, y: 480, r: 700, a: .9 }]); }, o.ks || (d => PU(d, 960, 560, 1, 1.07)), o);
  const KC = (bg, o = {}) => V((t, lt, d) => { if (bg) bg(t, lt, d); bust('k', t, lt, d, o); if (o.after) o.after(t, lt, d); if (o.dark) darkness(o.dark, [{ x: o.x ?? 960, y: 480, r: 700, a: .9 }]); }, o.ks || (d => PU(d, 960, 560, 1, 1.07)), o);
  // два бюста рядом
  const TWO = (bg, og, ok, o = {}) => V((t, lt, d) => { if (bg) bg(t, lt, d); bust('g', t, lt, d, { x: 640, R: 150, ...og }); bust('k', t, lt, d, { x: 1280, R: 150, ...ok }); if (o.dark) darkness(o.dark, [{ x: 960, y: 480, r: 900, a: .9 }]); }, o.ks || (d => PU(d, 960, 560, 1, 1.05)), o);
  // ходьба без скольжения
  const walk = (who, lt, d, x0, x1, y, R, o = {}) => { const u = clamp(lt / d), x = lerp(x0, x1, o.ease ? eIO(u) : u), wp = walkPose(Math.abs(x - x0) / (4.4 * R), o.k || 1);
    return (who === 'k' ? kolya : who === 's' ? shadowMan : gosha)(x, y - wp.bob, R, { view: 'side', facing: x1 > x0 ? 1 : -1, legL: wp.legL, legR: wp.legR, armL: wp.armL, armR: wp.armR, vel: (x1 - x0) / d, ...o }); };
  const dayCard = (p, top, bigTxt, sub) => { const t0 = PE(p - 1) + .25; shot(t0, (lt, d, t) => card(t, lt, d, top, bigTxt, sub), { tr: 'dip' }); noSubAt(t0, P0(p)); fx(t0 + .05, 'hit', -6); };
  const at = (k, p) => k == null ? P0(p) : typeof k === 'number' ? AT(p, k) : Array.isArray(k) ? A(k[0], p, k[1]) : A(k, p);
  const seq = (p, items) => items.forEach(([k, fn, o]) => shot(Math.max(0, at(k, p) - (o && o.pre != null ? o.pre : .12)), fn, o));
  return { A, P0, PE, AT, fx, resAt, noSubAt, shot, V, Z, HC, KC, TWO, walk, dayCard, seq, at };
}
