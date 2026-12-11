// Общие приёмы раскадровки ep05: планы-шаблоны (гавань, крупные планы, инфографика), ходьба, утопание в иле.
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, poly } from '../../engine2/core.js';
import { glow, puff, sparks, fire, beam, stars } from '../../engine2/fx.js';
import { hero, armTo } from '../../engine2/hero.js';
import { personDraw, crowd, ground, stage } from '../../engine2/people.js';
import { outlined as T, UI, fmt, pill } from '../../engine2/ui.js';
import { flat, walkPose, card } from '../ep04_sun/kit.js';
import * as L from './loc.js';
import * as P from './props.js';
export { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, poly, glow, puff, sparks, fire, beam, stars, hero, armTo, personDraw, crowd, ground, stage, T, UI, fmt, pill, flat, walkPose, card, L, P };
export const W = 1920, H = 1080;
export const PU = (d, x = 960, y = 540, s0 = 1, s1 = 1.08) => [[0, x, y, s0], [d, x, y, s1]];
export const PA = (d, x0, x1, y = 540, s = 1.08) => [[0, x0, y, s], [d, x1, y, s]];
export const PO = (d, x = 960, y = 540, s0 = 1.12, s1 = 1) => [[0, x, y, s0], [d, x, y, s1]];

export function mk(X) {
  const { A, P0, PE, AT, fx, resAt, noSubAt } = X;
  const dbg = typeof location !== 'undefined' && location.search.includes('dbg=1');
  const shot = (t0, fn, o, label) => { if (dbg) console.log('SHOT ' + t0.toFixed(3) + ' ' + (label || '')); X.shot(t0, fn, o || {}); };
  // кадр с камерой: ks(d) или массив ключей
  const V = (draw, ks, o = {}) => (lt, d, t) => flat(lt, typeof ks === 'function' ? ks(d) : Array.isArray(ks) ? ks : PU(d), { hand: 3, ...o, hits: (o.hits || []).map(h => typeof h === 'function' ? h(d) : h) }, () => draw(t, lt, d));
  // герой крупно на фоне bg
  const HC = (bg, o = {}) => V((t, lt, d) => { bg(t, lt, d); const m = typeof o.mood === 'function' ? o.mood(lt, d) : o.mood; L.heroBust(t, { ...o, mood: m }); if (o.after) o.after(t, lt, d); }, o.ks || (d => PU(d, 960, 600, 1, 1.07)));
  // персонаж крупно
  const PC = (O, bg, o = {}) => V((t, lt, d) => { bg(t, lt, d); const m = typeof o.mood === 'function' ? o.mood(lt, d) : o.mood; L.bust(t, O, { ...o, mood: m }); if (o.after) o.after(t, lt, d); }, o.ks || (d => PU(d, 960, 600, 1, 1.06)));
  // фон: увеличенный кусок гавани/вида (для крупных планов)
  const zoomBg = (fn, s = 1.5, cx = 960, cy = 520) => (t, lt, d) => { const c = S.c; c.save(); c.translate(960, 540); c.scale(s, s); c.translate(-cx, -cy); fn(t, lt, d); c.restore(); };
  const bgHarb = (o = {}) => zoomBg(t => L.harbour(t, { sea: 20, tod: 'day', ...o }), o.z || 1.6, o.cx || 960, o.cy || 600);
  const bgVista = (o = {}) => zoomBg(t => L.vista(t, { sea: 300, tod: 'day', ...o }), o.z || 1.3, 960, o.cy || 520);
  const bgNight = (o = {}) => (t) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#02040b'); g.addColorStop(1, o.bot || '#0e1a30'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800); stars(t, -400, -400, W + 800, 900, { n: 300, seed: 8 }); };
  const bgInfo = (col) => (t) => P.infoBg(t, col);
  // герой целиком
  const HR = (x, y, R, o = {}) => hero(x, y, R, { view: 'front', ...o });
  const PP = (t, x, y, R, O, o = {}) => personDraw(t, x, y, R, O, o);
  // ходьба героя: от x0 к x1 за время d (по lt), без скольжения стоп
  const walkHero = (lt, d, x0, x1, y, R, o = {}) => { const u = clamp(lt / d), x = lerp(x0, x1, u), ph = Math.abs(x - x0) / (4.4 * R), wp = walkPose(ph, o.k || 1);
    return hero(x, y - wp.bob, R, { view: 'side', facing: x1 > x0 ? 1 : -1, legL: wp.legL, legR: wp.legR, armL: wp.armL, armR: wp.armR, vel: (x1 - x0) / d, ...o }); };
  const walkP = (t, lt, d, x0, x1, y, R, O, o = {}) => { const x = lerp(x0, x1, clamp(lt / d)); personDraw(t, x, y, R, O, { walk: Math.abs(x - x0) / (4.4 * R), facing: x1 > x0 ? 1 : -1, ...o }); };
  // утопание: рисуем fn() только выше линии ила my, потом поверхность ила
  const sunk = (my, fn, col = '#5d5446') => { const c = S.c; c.save(); c.beginPath(); c.rect(-400, -400, W + 800, my + 400); c.clip(); fn(); c.restore(); c.fillStyle = col; ell(960, my, 1400, 40); c.fill(); c.fillStyle = 'rgba(255,255,255,.15)'; ell(900, my - 6, 300, 8); c.fill(); };
  // карточка дня (на весь экран) между абзацами p-1 и p
  const dayCard = (p, top, big, sub) => { const t0 = PE(p - 1) + .25; shot(t0, (lt, d, t) => card(t, lt, d, top, big, sub), { tr: 'dip' }, 'card ' + big); noSubAt(t0, P0(p)); fx(t0 + .05, 'hit', -6); };
  // последовательность планов абзаца p: [[якорь, fn, o]], якорь: 'word', ['word', n], число 0..1 (доля абзаца), null — начало абзаца
  const seq = (p, items) => items.forEach(([k, fn, o], i) => {
    const t0 = k == null ? P0(p) : typeof k === 'number' ? AT(p, k) : Array.isArray(k) ? A(k[0], p, k[1]) : A(k, p);
    shot(t0 - (o && o.pre != null ? o.pre : .12), fn, o, p + ':' + (k || 0));
  });
  const at = (k, p) => k == null ? P0(p) : typeof k === 'number' ? AT(p, k) : Array.isArray(k) ? A(k[0], p, k[1]) : A(k, p);
  return { A, P0, PE, AT, fx, resAt, noSubAt, shot, V, HC, PC, zoomBg, bgHarb, bgVista, bgNight, bgInfo, HR, PP, walkHero, walkP, sunk, dayCard, seq, at };
}
