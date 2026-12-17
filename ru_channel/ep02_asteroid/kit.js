// Приёмы раскадровки RU ep02: камера, крупные планы (Гоша, Лена, Аня, Миша, Ирина), ходьба, карточки, привязка к словам.
import { S, TAU, clamp, lerp, eIO, eOut, spring, ell, rr, rgba } from '../../engine2/core.js';
import { glow, puff, sparks, fire, darkness, motes, stars } from '../../engine2/fx.js';
import { hero } from '../../engine2/hero.js';
import { outlined as T, UI, pill } from '../../engine2/ui.js';
import { flat, walkPose, card } from '../../videos/ep04_sun/kit.js';
import { WHO } from './cast.js';
import * as L from './loc.js';
import * as P from './props.js';
export { S, TAU, clamp, lerp, eIO, eOut, spring, ell, rr, rgba, glow, puff, sparks, fire, darkness, motes, stars, hero, T, UI, pill, flat, walkPose, card, L, P, WHO };
export const W = 1920, H = 1080;
export const PU = (d, x = 960, y = 540, s0 = 1, s1 = 1.08) => [[0, x, y, s0], [d, x, y, s1]];
export const PA = (d, x0, x1, y = 540, s = 1.08) => [[0, x0, y, s], [d, x1, y, s]];
export const PO = (d, x = 960, y = 540, s0 = 1.12, s1 = 1) => [[0, x, y, s0], [d, x, y, s1]];

export function mk(X) {
  const { A, P0, PE, AT, fx, resAt, noSubAt } = X;
  const shot = (t0, fn, o) => X.shot(t0, fn, o || {});
  // камера не выходит за край кадра 1920×1080 (иначе чёрные поля): центр зажат по масштабу
  const CL = k => k.map(([tt, x, y, s]) => { const hw = 960 / Math.max(1, s), hh = 540 / Math.max(1, s); return [tt, clamp(x, hw, 1920 - hw), clamp(y, hh, 1080 - hh), Math.max(1, s)]; });
  const V = (draw, ks, o = {}) => (lt, d, t) => flat(lt, CL(typeof ks === 'function' ? ks(d) : Array.isArray(ks) ? ks : PU(d)),
    { hand: 3, ...o, hits: (o.hits || []).map(h => typeof h === 'function' ? h(d) : h), shakes: (o.shakes || []).map(h => typeof h === 'function' ? h(d) : h) }, () => draw(t, lt, d));
  const Z = (fn, s = 1.5, cx = 960, cy = 520) => (t, lt, d) => { const c = S.c; c.save(); c.translate(960, 540); c.scale(s, s); c.translate(-cx, -cy); fn(t, lt, d); c.restore(); };
  const fv = (v, lt, d) => typeof v === 'function' ? v(lt, d) : v;
  // крупный план (бюст). who: g l a m i
  const bust = (who, t, lt, d, o) => { const R = o.R || 170, y = (o.hy || 480) + 4.95 * R, b = { t };
    for (const k of ['view', 'facing', 'mood', 'look', 'armL', 'armR', 'tint', 'light', 'sweat', 'propR', 'propL', 'tilt', 'blink', 'lean']) { const v = k === 'propR' || k === 'propL' ? o[k] : fv(o[k], lt, d); if (v !== undefined) b[k] = v; }
    WHO[who](fv(o.x, lt, d) ?? 960, y, R, b); };
  const HC = (who, bg, o = {}) => V((t, lt, d) => { if (bg) bg(t, lt, d); bust(who, t, lt, d, o); if (o.after) o.after(t, lt, d); }, o.ks || (d => PU(d, 960, 560, 1, 1.07)), o);
  const TWO = (bg, [w1, o1], [w2, o2], o = {}) => V((t, lt, d) => { if (bg) bg(t, lt, d); bust(w1, t, lt, d, { x: 640, R: 150, ...o1 }); bust(w2, t, lt, d, { x: 1280, R: 150, ...o2 }); if (o.after) o.after(t, lt, d); }, o.ks || (d => PU(d, 960, 560, 1, 1.05)), o);
  // общий план: фон + актёры [who, x, y, R, o] (сортировка по y — дальние раньше); o-поля могут быть функциями (lt, d)
  const SC = (bg, actors, ks, o = {}) => V((t, lt, d) => { if (bg) bg(t, lt, d); const list = (typeof actors === 'function' ? actors(lt, d) : actors).slice().sort((a, b) => a[2] - b[2]);
    for (const [who, x, y, R, oo = {}] of list) { const b = { t }; for (const k in oo) b[k] = k === 'propR' || k === 'propL' ? oo[k] : fv(oo[k], lt, d); if (b.walk) { const { walk: wk, ...rest } = b; walk(who, lt, d, wk[0], wk[1], y, R, rest); } else WHO[who](fv(x, lt, d), y, R, b); }
    if (o.after) o.after(t, lt, d); }, ks || (d => PU(d, 960, 540, 1, 1.05)), o);
  // ходьба без скольжения
  const walk = (who, lt, d, x0, x1, y, R, o = {}) => { const u = clamp(lt / d), x = lerp(x0, x1, o.ease ? eIO(u) : u), wp = walkPose(Math.abs(x - x0) / (4.4 * R), o.k || 1);
    return WHO[who](x, y - wp.bob, R, { view: 'side', facing: x1 > x0 ? 1 : -1, legL: wp.legL, legR: wp.legR, armL: wp.armL, armR: wp.armR, ...o }); };
  // инфографика: фон + функции
  const I = (fn, col, ks) => V((t, lt, d) => { P.infoBg(t, col); fn(t, lt, d); }, ks || (d => PU(d, 960, 540, 1, 1.03)));
  const BIG = (txt, o = {}) => I((t, lt) => { P.big(lt, .05, txt, 960, o.sub ? 470 : 540, o.size || 170, { fill: o.fill || '#fff' }); if (o.sub) P.big(lt, .4, o.sub, 960, 660, o.subSize || 64, { fill: o.subFill || '#fff' }); }, o.bg);
  const PH = (title, msgs, o = {}) => V((t, lt) => P.phone(t, lt, title, msgs, o), d => PU(d, 960, 540, 1, 1.04));
  const at = (k, p) => k == null ? P0(p) : typeof k === 'number' ? AT(p, k) : Array.isArray(k) ? A(k[0], p, k[1]) : A(k, p);
  const seq = (p, items) => items.forEach(([k, fn, o]) => shot(Math.max(0, at(k, p) - (o && o.pre != null ? o.pre : .12)), fn, o));
  const chapter = (p, top, bigTxt, sub) => { const t0 = PE(p - 1) + .25; shot(t0, (lt, d, t) => card(t, lt, d, top, bigTxt, sub), { tr: 'dip' }); noSubAt(t0, P0(p)); fx(t0 + .05, 'hit', -6); };
  return { A, P0, PE, AT, fx, resAt, noSubAt, shot, V, Z, HC, TWO, SC, walk, I, BIG, PH, seq, at, chapter, bust };
}
