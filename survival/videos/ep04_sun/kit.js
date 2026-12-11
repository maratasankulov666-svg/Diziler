// Набор для раскадровки ep04 «солнце погасло»: всё, что нужно частям part1..part4, одним импортом.
// Правила кадра: engine2/RULES.md (глубина через stage/ground, физика, логика, звук на каждое событие).
import { S, TAU, clamp, lerp, inv, eIO, eOut, eIn, keys, rnd, fbm1, noise1, spring, wobble, ballistic, impactsOf, ell, rr, rgba, mixC } from '../../engine2/core.js';
import { glow, darkness, finish, camera, layer, puff, contactShadow, beam, sparks, shards, fire, stars, snow, motes } from '../../engine2/fx.js';
import { setCam, cam, proj } from '../../engine2/store3d.js';
import { hero, armTo, handPos } from '../../engine2/hero.js';
import { outlined, pill, UI, countUp, fmt } from '../../engine2/ui.js';
import { stage, ground, scatter } from '../../engine2/depth.js';
import { crowd, personDraw, look } from '../../engine2/people.js';
import * as OUT from '../../engine2/lastman_out.js';
import * as IN from '../../engine2/lastman_in.js';
import * as UIX from '../../engine2/lastman_ui.js';
export const W = 1920, H = 1080;

// ходьба (стикмен-фигуры и герой): фаза ph в циклах, k — амплитуда (бег > 1)
export function walkPose(ph, k = 1) {
  const s = Math.sin(ph * TAU), s2 = -s, leg = v => [v * .42 * k, Math.max(0, -v) * .55 * k], arm = v => [v * .45 * k, -.25 - .3 * k];
  return { legL: leg(s), legR: leg(s2), armL: arm(-s), armR: arm(-s2), bob: Math.abs(Math.cos(ph * TAU)) * 4 * k };
}
// Шаг без скольжения: при скорости v (px/с) и радиусе головы R длина шага ≈ 2.2R -> фаза = путь / (2 * 2.2R)
export const stepPhase = (dist, R) => dist / (4.4 * R);
// 2D-план с живой камерой: ks [[lt, cx, cy, scale]...]; o: hand, hits:[lt], shakes:[lt]
export function flat(lt, ks, o, draw) { return camera(lt, ks, { hand: 3, ...(o || {}) }, draw); }
export const pan = (d, x0, x1, y = H / 2, s0 = 1.05, s1 = 1.0) => [[0, x0, y, s0], [d, x1, y, s1]];
export const push = (d, x, y, s0 = 1, s1 = 1.12) => [[0, x, y, s0], [d, x, y, s1]];
// крупный план героя на нейтральном фоне локации (эмоция на фразе): bg(t) — функция фона, o — опции hero()
export function closeUp(t, lt, d, bg, o = {}) {
  flat(lt, push(d, W / 2, H / 2 + 80, 1.0, 1.06), {}, () => { if (bg) bg(t); hero(W / 2, H + 520, 150, { view: 'front', ...o }); });
}
export function card(t, lt, d, top, big, sub) { UIX.dayCard(t, lt, d, top, big, sub); }

export { S, TAU, clamp, lerp, inv, eIO, eOut, eIn, keys, rnd, fbm1, noise1, spring, wobble, ballistic, impactsOf, ell, rr, rgba, mixC,
  glow, darkness, finish, camera, layer, puff, contactShadow, beam, sparks, shards, fire, stars, snow, motes,
  setCam, cam, proj, hero, armTo, handPos, outlined, pill, UI, countUp, fmt, stage, ground, scatter, crowd, personDraw, look, OUT, IN, UIX };
// Постоянные персонажи ep04 (одинаковы во всех частях — непрерывность!). Мир обычный: и мужчины, и женщины.
export const CAST = {
  isla:   { skin: '#ece6dc', top: '#e8e2d0', topSh: '#bdb7a6', shoes: '#2a2420', hair: '#b8542a', kind: 'jacket', pony: 1 },        // сестра, инженер АЭС: белый комбинезон, рыжий хвост
  holt:   { skin: '#dcd6cc', top: '#2b2f36', topSh: '#1b1e23', shoes: '#0c0c0e', hair: '#c9c9c4', kind: 'jacket' },                  // директор: тёмный костюм, седой; ключ на цепочке
  freyja: { skin: '#efebe6', top: '#3a5a7a', topSh: '#2a4058', shoes: '#1a1a1c', hair: '#e8dcb0', kind: 'jacket', long: 1.6 },      // Исландия, радистка, гарнитура
  tom:    { skin: '#dcd6cc', top: '#e0a020', topSh: '#b07c12', shoes: '#2a2420', hair: '#6b4426', kind: 'jacket' },                  // рыбак: жёлтая непромокаемая куртка, борода
  mother: { skin: '#e6e0d6', top: '#7b2f86', topSh: '#5a2262', shoes: '#2a2420', hair: '#1a1614', kind: 'jacket', long: 1.2 },      // женщина с трассы (в фиолетовом; после 25 — в куртке героя? нет: герой отдал второе пальто — серое пальто поверх)
  kidA:   { skin: '#eceae4', top: '#e2622a', topSh: '#b04a1e', shoes: '#2a2420', hair: '#1a1614', kind: 'hoodie' },                 // её мальчик ~8 лет (рост 0.6)
  kidB:   { skin: '#eceae4', top: '#d86a9a', topSh: '#a84f77', shoes: '#2a2420', hair: '#1a1614', kind: 'jacket', pony: 1 },       // её девочка ~6 лет (рост 0.5)
  nurse:  { skin: '#e8e4dc', top: '#4ab0a8', topSh: '#378a83', shoes: '#f0efe8', hair: '#8a5a2a', kind: 'jacket', bun: 1 },
  guard:  { skin: '#dcd6cc', top: '#3c4a3a', topSh: '#2a3428', shoes: '#0c0c0e', hair: '#1a1614', kind: 'jacket' },                 // охрана станции: термокуртка хаки
};
