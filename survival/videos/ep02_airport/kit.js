// Набор для раскадровки ep02: позы героя (ходьба, бег, кашель), обёртки локаций с камерой, HUD ресурсов, карточки DAY.
import { S, TAU, clamp, lerp, inv, eIO, eOut, keys, rnd, fbm1, spring, wobble, ell, rr, rgba, mixC } from '../../engine2/core.js';
import { glow, darkness, finish, camera, layer, puff, contactShadow } from '../../engine2/fx.js';
import { setCam, cam, proj } from '../../engine2/store3d.js';
import { hero, armTo, handPos } from '../../engine2/hero.js';
import { outlined, pill, UI } from '../../engine2/ui.js';
import * as AP from '../../engine2/airport.js';
import { drawStick } from '../../styles/stick/stickman.js';
export const W = 1920, H = 1080, R0 = 27;

// ---------- позы ----------
// шаг сбоку/спереди: фаза ph (циклы), k — амплитуда (бег > 1)
export function walkPose(ph, k = 1, view = 'side') {
  const s = Math.sin(ph * TAU), s2 = Math.sin(ph * TAU + Math.PI);
  const leg = v => [v * .42 * k, Math.max(0, -v) * .55 * k];
  const arm = v => [v * .45 * k, -.25 - .3 * k];
  return view === 'side' ? { legL: leg(s), legR: leg(s2), armL: arm(-s), armR: arm(-s2), bob: Math.abs(Math.cos(ph * TAU)) * 4 * k }
    : { legL: [s * .2 * k, Math.max(0, s) * .3], legR: [s2 * .2 * k, Math.max(0, s2) * .3], armL: [-.12 - s * .2 * k, 0], armR: [.12 - s2 * .2 * k, 0], bob: Math.abs(Math.cos(ph * TAU)) * 3 * k };
}
export const sitPose = { legL: [-1.45, 1.5], legR: [-1.35, 1.45] };
export const crouch = (R) => ({ legL: [-.9, 1.6], legR: [-.7, 1.4], lift: -R * .9 });
// персонаж-стикмен (Далтон, люди, Хенрик); o: outfit-ключ, mask, goggles, walk ph, armR/armL
export function person(x, y, R, key, o = {}) {
  const P = AP.PEOPLE[key] || AP.PEOPLE.staff, c = S.c, wp = o.ph != null ? walkPose(o.ph, o.k || 1) : {};
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.facing === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
  drawStick(c, x, y - (wp.bob || 0), R, { outfit: P, armL: o.armL || wp.armL || [-.15, 0], armR: o.armR || wp.armR || [.15, 0], legL: o.legL || wp.legL, legR: o.legR || wp.legR, mood: o.mood || 'neutral', look: o.look || [0, 0], blink: o.blink || 0, lean: o.lean || 0 });
  AP.gearOn(c, x, y - (wp.bob || 0), R, { mask: o.mask, goggles: o.goggles, beard: P.beard, bottle: o.bottle, lean: o.lean || 0 });
  c.restore();
}

// ---------- обёртки локаций ----------
// терминал: камера летит из a в b ({x,y,z,f,yaw,pitch}); fn(heroAt) — дорисовать людей/предметы
export function hall(t, lt, d, a, b, o = {}, fn) {
  const u = eIO(clamp(lt / d)); const cc = {}; for (const k of ['x', 'y', 'z', 'f', 'yaw', 'pitch']) cc[k] = lerp(a[k] ?? b[k] ?? 0, b[k] ?? a[k] ?? 0, u);
  if (cc.f === 0) cc.f = 1000; setCam(cc);
  camera(lt, [[0, W / 2, H / 2, o.z0 || 1.02], [d, W / 2, H / 2, o.z1 || 1.0]], { hand: o.hand ?? 3, shakes: o.shakes || [], hits: o.hits || [] }, () => {
    AP.terminalHall(t, o); if (fn) fn(heroAt);
  });
}
export const heroAt = (X, Z, o = {}) => { const p = proj(X, 0, Z); if (p[2] < 20) return null; return hero(p[0], p[1], cam.f * R0 / p[2], o); };
export const dogAt = (X, Z, o = {}) => { const p = proj(X, 0, Z); if (p[2] < 20) return; AP.dog(S.t, p[0], p[1], cam.f * .55 / p[2] * (o.s || 1), o); };
export const personAt = (X, Z, key, o = {}) => { const p = proj(X, 0, Z); if (p[2] < 20) return; person(p[0], p[1], cam.f * R0 / p[2], key, o); };
// 2D-сцена с камерой: keys [[lt, cx, cy, s]...]
export function flat(lt, ks, o, draw) { return camera(lt, ks, { hand: 3, ...(o || {}) }, draw); }
export const pan = (d, x0, x1, y = H / 2, s0 = 1.05, s1 = 1.0) => [[0, x0, y, s0], [d, x1, y, s1]];
export const push = (d, x, y, s0 = 1, s1 = 1.12) => [[0, x, y, s0], [d, x, y, s1]];
// ночь с фонарём героя: затемнение с вырезом луча
export function headlampDark(h, ang, R, level = .9, extra = []) {
  if (!h) return; darkness(level, [{ cone: [h.lamp[0], h.lamp[1], ang, R * 30, .26], a: .97 }, { x: h.head[0], y: h.head[1] + R * 2, r: R * 5, a: .5 }, ...extra]);
}
// кашель: плечи вздрагивают (наклон) — множитель в момент t
export const coughLean = (lt, t0) => { const x = lt - t0; return x < 0 || x > 1.2 ? 0 : Math.sin(x * 22) * .08 * Math.exp(-x * 2.5); };

// ---------- карточка «DAY N» на чёрном ----------
export function card(t, lt, d, top, big, sub) {
  const c = S.c; c.fillStyle = '#050505'; c.fillRect(0, 0, W, H);
  const k = spring(lt, .05, 2.6, .45); outlined(big, W / 2, H / 2 - 10, 230, { scale: .6 + .4 * k, alpha: clamp(lt * 4) * clamp((d - lt) * 4), sw: .08 });
  if (top) outlined(top, W / 2, H / 2 - 190, 60, { fill: UI.key, alpha: clamp(lt * 3 - .4) * clamp((d - lt) * 4), sw: .1 });
  if (sub) outlined(sub, W / 2, H / 2 + 170, 54, { fill: '#c9c2b4', alpha: clamp(lt * 3 - .8) * clamp((d - lt) * 4), sw: .1 });
}

// ---------- HUD ресурсов (справа сверху): AIR / WATER / FOOD / PEOPLE ----------
const ICON = {
  AIR: (x, y, s) => { const c = S.c; c.strokeStyle = '#cfe8ff'; c.lineWidth = 3 * s; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - 14 * s, y - 8 * s + i * 8 * s); c.quadraticCurveTo(x, y - 14 * s + i * 8 * s, x + 14 * s, y - 8 * s + i * 8 * s); c.stroke(); } },
  WATER: (x, y, s) => { const c = S.c; c.fillStyle = '#5ab8ff'; c.beginPath(); c.moveTo(x, y - 14 * s); c.quadraticCurveTo(x + 12 * s, y + 2 * s, x, y + 10 * s); c.quadraticCurveTo(x - 12 * s, y + 2 * s, x, y - 14 * s); c.fill(); },
  FOOD: (x, y, s) => { const c = S.c; c.fillStyle = '#e8a91f'; rr(x - 9 * s, y - 12 * s, 18 * s, 24 * s, 3 * s); c.fill(); c.fillStyle = '#c8312b'; c.fillRect(x - 9 * s, y - 4 * s, 18 * s, 8 * s); },
  PEOPLE: (x, y, s) => { const c = S.c; c.fillStyle = '#f1f6f8'; ell(x, y - 7 * s, 6 * s, 6 * s); c.fill(); rr(x - 9 * s, y, 18 * s, 12 * s, 5 * s); c.fill(); },
  HEAT: (x, y, s) => { const c = S.c; c.fillStyle = '#ff7a30'; c.beginPath(); c.moveTo(x, y - 14 * s); c.quadraticCurveTo(x + 12 * s, y, x, y + 10 * s); c.quadraticCurveTo(x - 12 * s, y, x, y - 14 * s); c.fill(); },
};
// st: {AIR:0..1, WATER:0..1, FOOD:0..1, PEOPLE:n, HEAT}, ch — время последнего изменения по ключу
export function hudRes(t, st, ch = {}) {
  const c = S.c, keys_ = Object.keys(st).filter(k => st[k] != null); if (!keys_.length) return;
  const x0 = W - 330, y0 = 44, rowH = 50; c.save(); c.fillStyle = 'rgba(6,9,18,.62)'; rr(x0, y0, 290, 20 + rowH * keys_.length, 16); c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.stroke(); c.restore();
  keys_.forEach((k, i) => { const y = y0 + 36 + i * rowH, v = st[k], hot = t - (ch[k] ?? -9) < 1.2, sc = hot ? 1 + .15 * Math.max(0, 1 - (t - ch[k]) * 2) : 1;
    ICON[k](x0 + 30, y, 1.1 * sc); outlined(k, x0 + 56, y, 26, { align: 'left', sw: .1, shadow: false, fill: hot ? UI.key : '#e8e8e8' });
    if (k === 'PEOPLE') { outlined(String(v), x0 + 250, y, 36, { sw: .1, fill: hot ? UI.key : '#fff', scale: sc }); return; }
    const bw = 110, bx = x0 + 160; c.fillStyle = 'rgba(255,255,255,.12)'; rr(bx, y - 9, bw, 18, 9); c.fill();
    c.fillStyle = v < .25 ? '#e24a3a' : v < .5 ? '#e8a91f' : '#5adc7a'; rr(bx, y - 9, Math.max(6, bw * clamp(v)), 18, 9); c.fill(); });
}
export { outlined, pill, UI, glow, darkness, puff, contactShadow, camera, layer, hero, armTo, handPos, setCam, cam, proj, AP, spring, wobble, eIO, eOut, clamp, lerp, inv, keys, rnd, fbm1, ell, rr, rgba, mixC, S, TAU };
