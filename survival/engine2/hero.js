// engine2 — герой с объёмом и светом сцены. Рисунок — styles/stick/hero.js (лист refs/hero/hero_sheet_nanobanana.jpg),
// поверх: объёмный свет (светлая сторона / тень), тон окружения (ночь синяя, огонь оранжевый), контровой свет по краю
// (сияние, огонь, лампа), контактная тень, дыхание, шарф с инерцией, IK рук (взять, положить, держать телефон).
import { S, clamp, lerp, offscreen, rgba, fbm1, blink as blinkF } from './core.js';
import { contactShadow, beam as beamFx } from './fx.js';
import { drawHeroBase } from './hero_base.js';
import { drawGoshaBase } from './gosha_base.js';
// Стиль героя: 'en' — герой EN-канала, 'gosha' — Гоша (RU). setHeroStyle('gosha') в сцене эпизода.
let STYLE = 'en'; export const setHeroStyle = s => { STYLE = s; };

let A = null, Bc = null; const SZ = 900;
const P = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];
// Плечо (в локальных координатах героя, ноги в 0,0) — как в hero_base
export const shoulder = (R, view, side) => [side * (view === 'side' ? R * 0.15 : R * 0.78), -R * 3.95 + R * 0.25];
// IK руки: какие углы [плечо, локоть] нужны, чтобы кисть оказалась в точке (локальные координаты героя)
export function armTo(R, view, side, [tx, ty], facing = 1, bend = 1) {
  if (view === 'side') tx *= facing;
  const sh = shoulder(R, view, side), L1 = R * 1.0, L2 = R * .95, dx = tx - sh[0], dy = ty - sh[1];
  const d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1, L1 + L2 - .5), a0 = Math.atan2(dx, dy);
  const al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), s = a0 + side * bend * al;
  const el = P(sh[0], sh[1], s, L1); return [s, Math.atan2(tx - el[0], ty - el[1]) - s];
}
export function handPos(R, view, side, [s, e], facing = 1) {
  const sh = shoulder(R, view, side), el = P(sh[0], sh[1], s, R), hd = P(el[0], el[1], s + e, R * .95);
  return [view === 'side' ? hd[0] * facing : hd[0], hd[1]];
}
export const lampLocal = (R, view, facing = 1) => view === 'side' ? [facing * R * 1.0, -R * 5.64] : [0, -R * 5.64];

// o: всё из hero_base (view, facing, mood, look, armL/armR, legL/legR, lean, tilt, groundDy, lamp, propL/propR, age)
//    + lift (над полом), tint:[color, a] — тон окружения, rim:{c, a, dir:[dx,dy]} — контровой свет,
//    light: сила объёмного света (0..1), beam: угол луча (рад) или null, beamLen, breath, vel — скорость (шарф отстаёт)
export function hero(X, Y, R, o = {}) {
  const c = S.c, t = S.t;
  if (!A) { A = offscreen(SZ, SZ, () => {}); Bc = offscreen(SZ, SZ, () => {}); }
  const k = Math.min(1, (SZ * .9) / (R * 8.5)), r = R * k;   // если герой крупнее буфера — рисуем в буфер мельче и растягиваем
  const ox = SZ / 2, oy = SZ - r * 1.3, g = A.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, SZ, SZ);
  const breath = o.breath ?? Math.sin(t * 1.7 + (o.seed || 0)) * .018;
  const pose = { ...o, noShadow: true, beam: null, blink: o.blink ?? blinkF(t, o.seed || 3),
    scarfSwing: o.scarfSwing ?? (Math.sin(t * 1.4) * .05 - clamp((o.vel || 0) / 600, -1, 1) * .35 + fbm1(t * .8, 5) * .04) };
  g.save(); g.translate(ox, oy - (o.lift || 0) * k); g.scale(1, 1 + breath); g.translate(-ox, -oy); (STYLE === 'gosha' ? drawGoshaBase : drawHeroBase)(g, ox, oy, r, pose); g.restore();
  // объём: светлая сторона сверху-слева (или по направлению света), тень снизу-справа
  const L = o.light ?? 1, ld = o.lightDir || [-.6, -.8];
  g.globalCompositeOperation = 'source-atop';
  const cx = ox, cy = oy - r * 3.2, gr = g.createLinearGradient(cx + ld[0] * r * 3, cy + ld[1] * r * 3, cx - ld[0] * r * 3, cy - ld[1] * r * 3);
  gr.addColorStop(0, `rgba(255,248,230,${.16 * L})`); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(8,12,28,${.32 * L})`);
  g.fillStyle = gr; g.fillRect(0, 0, SZ, SZ);
  if (o.tint) { g.fillStyle = rgba(o.tint[0], o.tint[1]); g.fillRect(0, 0, SZ, SZ); }
  // контровой свет: силуэт цветом света минус тот же силуэт, сдвинутый от света -> тонкий светящийся край
  if (o.rim && o.rim.a > 0) {
    const b = Bc.getContext('2d'), [dx, dy] = o.rim.dir || [-1, -.3], w = Math.max(2, r * (o.rim.w || .1));
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, SZ, SZ); b.drawImage(A, 0, 0);
    b.globalCompositeOperation = 'source-in'; b.fillStyle = rgba(o.rim.c, Math.min(1, o.rim.a)); b.fillRect(0, 0, SZ, SZ);
    b.globalCompositeOperation = 'destination-out'; b.drawImage(A, -dx * w, -dy * w);
    g.globalCompositeOperation = 'lighter'; g.drawImage(Bc, 0, 0);
  }
  g.globalCompositeOperation = 'source-over';
  // в кадр
  contactShadow(X, Y + 2, R * 2.6, o.lift || 0, o.shadowA ?? .45);
  c.save(); c.globalAlpha *= o.alpha ?? 1; c.drawImage(A, X - ox / k, Y - oy / k, SZ / k, SZ / k); c.restore();
  const lp = lampLocal(R, o.view || 'front', o.facing || 1), lamp = [X + lp[0], Y + lp[1] - (o.lift || 0)];
  if (o.lamp && o.beam != null) beamFx(t, lamp[0], lamp[1], o.beam, o.beamLen || R * 22, o.beamHalf || .3, { a: o.beamA ?? .55, color: o.beamColor });
  return { lamp, head: [X, Y - R * 4.95 - (o.lift || 0)] };
}
