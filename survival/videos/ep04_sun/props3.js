// Реквизит части 3 ep04: люди каравана с позами, сани на верёвке (физика), инфографика, радио, печка, руки.
// Всё — функции от времени. Караван идёт ВЛЕВО (на запад, как на карте): DIR = -1.
import { S, TAU, clamp, lerp, inv, eIO, eOut, eIn, rnd, noise1, fbm1, spring, wobble, ballistic, ell, rr, rgba, mixC,
  glow, puff, contactShadow, beam, sparks, motes, hero, outlined, pill, UI, fmt, stage, ground, OUT, UIX, CAST, W, H, walkPose } from './kit.js';
import { drawStick } from '../../styles/stick/stickman.js';

export const DIR = -1;
const INK = '#16181d';
export const lin = (x0, y0, x1, y1, col, w) => { const c = S.c; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
export const vg = (a, b, y0 = -200, y1 = H + 200) => { const c = S.c, g = c.createLinearGradient(0, y0, 0, y1); if (Array.isArray(a)) a.forEach(([k, col]) => g.addColorStop(k, col)); else { g.addColorStop(0, a); g.addColorStop(1, b); } c.fillStyle = g; c.fillRect(-600, y0, W + 1200, y1 - y0); };
export const black = () => { S.c.fillStyle = '#000'; S.c.fillRect(-600, -400, W + 1200, H + 800); };

// ------------------------------------------------------------------ внешность
export const C3 = {
  tom: { ...CAST.tom, hat: '#c8372d', hatSh: '#8f2620' },                       // рыбак: жёлтая куртка, красная шапка (она потом плавает)
  nurse: CAST.nurse, mother: CAST.mother, kidA: CAST.kidA, kidB: CAST.kidB, isla: CAST.isla, holt: CAST.holt,
  hero: { skin: '#f1f6f8', top: '#2f6468', topSh: '#234c50', shoes: '#6b4636', hair: '#6b4426', hat: '#9c9560', hatSh: '#7a7446', kind: 'jacket' },
  stuA: { skin: '#e6e0d6', top: '#3a5f8a', topSh: '#2a4668', shoes: '#2a2420', hair: '#2a1a10', kind: 'hoodie' },                       // студент: синяя толстовка
  stuB: { skin: '#eceae4', top: '#8a3a3a', topSh: '#662a2a', shoes: '#2a2420', hair: '#c8a050', kind: 'jacket', bun: 1 },                // студентка: бордовая куртка, пучок
};
const HF = { tom: 1.08, nurse: 1, mother: 1, stuA: 1.04, stuB: .98, kidA: .6, kidB: .5, isla: 1, holt: 1.02 };   // рост относительно R
export const hOf = id => HF[id] || 1;

// ------------------------------------------------------------------ пар изо рта, налобный фонарь, иней
export function breath(t, x, y, R, f = 1, seed = 0, a = .5) {
  const c = S.c; c.save();
  for (let i = 0; i < 4; i++) { const k = ((t * .65 + i / 4 + rnd(seed, 3) * .3) % 1), px = x + f * (R * .25 + k * R * 2.4) + noise1(t * 2 + i + seed) * R * .1, py = y - k * R * 1.5, r = R * (.16 + k * .55);
    const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(235,244,255,${a * (1 - k)})`); g.addColorStop(1, 'rgba(235,244,255,0)'); c.fillStyle = g; c.fillRect(px - r, py - r, r * 2, r * 2); }
  c.restore();
}
export function lamp(t, x, y, R, o = {}) {      // x,y — точка лампы (лоб)
  glow(x, y, R * 2.2, '#fff2c8', (o.a ?? .5) * (.9 + .1 * Math.sin(t * 7 + x)));
  const c = S.c; c.fillStyle = '#fffbe8'; ell(x, y, Math.max(1.5, R * .16), Math.max(1.2, R * .12)); c.fill();
  if (o.beam != null) beam(t, x, y, o.beam, o.len ?? R * 11, o.half ?? .2, { a: o.ba ?? .22, motesN: 6, seed: o.seed ?? 4 });
}
export function frostDots(x, y, R, k, seed = 1) {   // иней на лице/шапке: белые точки
  const c = S.c; c.save(); c.fillStyle = 'rgba(240,248,255,.85)';
  for (let i = 0; i < 14 * k; i++) { const a = rnd(i, seed) * TAU, r = Math.sqrt(rnd(i, seed + 1)) * R * .95; ell(x + Math.cos(a) * r, y + Math.sin(a) * r * .8, R * .035, R * .035); c.fill(); } c.restore();
}

// ------------------------------------------------------------------ человек с полной позой
// o: facing (±1), walk (фаза в циклах), k (размах), armL/armR, lean, mood, look, lie (0..1), dir (куда головой лёжа ±1), spread (руки в стороны лёжа),
//    lampOn, beamOn, breath, frost, harness, i, alpha, hOf — коэффициент роста берётся автоматически по id, если o.id
export function person3(t, x, y, R, O, o = {}) {
  const c = S.c, i = o.i || 0, f = o.facing || DIR, lie = o.lie || 0, dr = o.dir || DIR;
  let pose = { outfit: O, mood: o.mood || 'neutral', look: o.look || [f * R * .12, 0], blink: o.blink || 0, lean: o.lean ?? 0, back: o.back, tilt: o.tilt, ponySw: Math.sin(t * 3 + i) * .2 };
  let yy = y;
  if (o.walk != null) { const w = walkPose(o.walk, o.k || 1); pose.legL = w.legL; pose.legR = w.legR; pose.armL = o.armL || w.armL; pose.armR = o.armR || w.armR; yy -= w.bob * R / 36 * .5; }
  else { const sw = noise1(t * .7 + i * 3.1, i) * .05; pose.armL = o.armL || [-.15 + sw, 0]; pose.armR = o.armR || [.15 - sw, 0]; pose.legL = o.legL; pose.legR = o.legR; }
  if (lie > 0 && o.spread) { pose.armL = [-.7 * lie, 0]; pose.armR = [.7 * lie, 0]; pose.legL = [-.18 * lie, 0]; pose.legR = [.18 * lie, 0]; }
  const th = lie > 0 ? dr * lie * Math.PI / 2 : 0, lift = lie * R * .85, cosT = Math.cos(th), sinT = Math.sin(th);
  const G = (lx, ly) => { const X = lie > 0 ? lx : lx * f; return [x + X * cosT - ly * sinT, y - lift + X * sinT + ly * cosT]; };   // локальная точка (от ступней) -> экран
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (lie > 0) { c.translate(x, y - lift); c.rotate(th); drawStick(c, 0, 0, R, pose); }
  else { if (f === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); } drawStick(c, x, yy, R, pose);
    if (o.harness) { const y0 = yy - R * 3.55; c.strokeStyle = '#e0a020'; c.lineWidth = Math.max(2, R * .16); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - R * .55, y0); c.lineTo(x + R * .5, yy - R * 2.45); c.stroke(); } }
  c.restore();
  const head = G(0, -R * 4.95 + (lie ? 0 : yy - y)), mouth = G(f * R * .1, -R * 4.47 + (lie ? 0 : yy - y)), lp = G(f * R * .3, -R * 5.5 + (lie ? 0 : yy - y));
  if (o.frost) { c.save(); frostDots(head[0], head[1], R, o.frost, i + 3); c.restore(); }
  if (o.breath !== false && !o.back) breath(t, mouth[0], mouth[1], R, lie ? dr : f, i, o.breathA ?? .45);
  if (o.lampOn !== false) lamp(t, lp[0], lp[1], R, { a: o.lampA ?? .45, beam: o.beamOn ? (lie ? (dr > 0 ? .3 : Math.PI - .3) : (f > 0 ? .3 : Math.PI - .3)) : null, len: o.beamLen ?? R * 12, seed: i + 5 });
  return { head, mouth, lamp: lp, foot: [x, y], G };
}

// ------------------------------------------------------------------ верёвка, сани, физика
export function rope(x0, y0, x1, y1, ten = 1, col = '#d8d0b4') {
  const c = S.c, sag = (1 - ten) * Math.hypot(x1 - x0, 60) * .38, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag;
  c.save(); c.lineCap = 'round'; for (const [w, cl] of [[5, '#14110c'], [2.6, col]]) { c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke(); } c.restore();
}
// Сани: масса на упругой верёвке с трением по льду (интегрируем от t=0 с шагом 1/120). vel(tau) — скорость тянущего (px/с).
// Возвращает {xp: путь тянущего, d: расстояние до саней, ten: натяжение 0..1, vs: скорость саней}.
export function pullSim(tau, vel, { L = 130, d0 = null, k = 70, z = .3, mu = 40, dmin = 52, gs = 0 } = {}) {
  const dt = 1 / 120; let xp = 0, xs = -(d0 ?? L * .72), vs = 0, ten = 0, d = L * .72;
  for (let t = 0; t < tau; t += dt) {
    const vp = vel(t); xp += vp * dt; d = xp - xs; const ext = d - L; let a = 0;
    if (ext > 0) a += k * ext + 2 * z * Math.sqrt(k) * (vp - vs);
    a -= gs;
    const sgn = vs > 0 ? 1 : vs < 0 ? -1 : 0;
    if (sgn) { a -= mu * sgn; vs += a * dt; if (sgn * vs < 0) vs = 0; } else if (Math.abs(a) > mu) { vs += (a - mu * Math.sign(a)) * dt; }
    xs += vs * dt; if (xp - xs < dmin) { xs = xp - dmin; vs = Math.min(vs, vp); }
    ten = clamp(ext / 7);
  }
  return { xp, d: xp - xs, ten, vs };
}
// профиль скорости ходьбы: старт за ramp секунд, шаговая рябь, остановка в tStop за brake секунд
export const walkVel = (v0, { ramp = 1.2, tStop = 1e9, brake = .3, ripple = .22, fstep = 1.6 } = {}) => tau => {
  const a = eIO(clamp(tau / ramp)), b = 1 - clamp((tau - tStop) / brake); return v0 * a * b * (1 + ripple * Math.cos(TAU * fstep * tau) * a); };

// Сани (вид сбоку, едут по льду). x — центр, y — лёд под полозьями, L — длина. f: куда едут (±1). type: kit/food/med/tom. o: tilt, snow, hl (индекс подсвеченного предмета)
export function sledge(t, x, y, L, o = {}) {
  const c = S.c, f = o.f || DIR, type = o.type || 'kit', h = L * .1;
  contactShadow(x, y + 1, L * 1.15, 0, .4);
  c.save(); c.translate(x, y); c.rotate((o.tilt || 0) * f); if (f === -1) c.scale(-1, 1); c.lineJoin = 'round';
  c.lineWidth = 2.5; c.strokeStyle = INK;
  c.fillStyle = '#28313d'; c.fillRect(-L * .5, -h * .35, L, h * .35);                                           // полоз
  c.fillStyle = o.col || '#d0562a'; c.beginPath(); c.moveTo(-L * .5, -h * .35); c.lineTo(-L * .5, -h * 1.2); c.lineTo(L * .42, -h * 1.2); c.quadraticCurveTo(L * .56, -h * 1.2, L * .54, -h * 2.1); c.lineTo(L * .5, -h * 1.9); c.quadraticCurveTo(L * .5, -h * .35, L * .42, -h * .35); c.closePath(); c.fill(); c.stroke();
  const base = -h * 1.2;
  const box = (bx, bw, bh, col, col2) => { c.fillStyle = col; rr(bx, base - bh, bw, bh, bh * .12); c.fill(); c.stroke(); if (col2) { c.fillStyle = col2; c.fillRect(bx + bw * .08, base - bh * .62, bw * .84, bh * .12); } };
  const cap = (bx, bw, bh) => { c.fillStyle = 'rgba(240,247,255,.9)'; c.beginPath(); c.ellipse(bx + bw / 2, base - bh, bw * .52, h * .12, 0, Math.PI, TAU); c.fill(); };
  const items = [];
  if (type === 'kit') {                                             // палатка, печка, топливо, хлеб, ледорубы
    c.fillStyle = '#4a6a8a'; rr(-L * .46, base - h * 1.5, L * .62, h * 1.5, h * .6); c.fill(); c.stroke(); c.strokeStyle = '#1d2c3c'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-L * .38 + i * L * .18, base - h * 1.5); c.lineTo(-L * .38 + i * L * .18, base); c.stroke(); } c.strokeStyle = INK;
    box(L * .2, L * .13, h * 1.1, '#b8c0c8', '#8a929c'); box(L * .35, L * .1, h * 1.3, '#c63a2a', '#8f241a'); cap(-L * .46, L * .62, h * 1.5);
    c.fillStyle = '#d8b878'; rr(-L * .1, base - h * 1.5 - h * .5, L * .22, h * .55, h * .2); c.fill(); c.stroke();     // хлеб
    c.strokeStyle = '#7a5a3a'; c.lineWidth = 3; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(-L * .42 + i * L * .1, base - h * 1.9); c.lineTo(L * .26 + i * L * .08, base - h * 2.6); c.stroke(); }
    c.fillStyle = '#9aa4ae'; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(L * .26 + i * L * .08, base - h * 2.6); c.lineTo(L * .3 + i * L * .08, base - h * 2.45); c.lineTo(L * .2 + i * L * .08, base - h * 2.4); c.fill(); }
    items.push({ n: 'tent', p: [-L * .15, base - h * 1.5] }, { n: 'stove', p: [L * .26, base - h * 1.1] }, { n: 'fuel', p: [L * .4, base - h * 1.3] }, { n: 'bread', p: [L * .0, base - h * 2.05] }, { n: 'axes', p: [L * .0, base - h * 2.6] });
  } else if (type === 'food') {
    box(-L * .42, L * .36, h * 1.2, '#59636b', '#3d454c'); box(-L * .03, L * .3, h * 1.0, '#6f7a5a', '#4b5540'); box(L * .27, L * .17, h * .8, '#d8b030', '#a88618'); cap(-L * .42, L * .36, h * 1.2); cap(-L * .03, L * .3, h * 1.0);
  } else if (type === 'med') {
    box(-L * .42, L * .34, h * 1.1, '#e8ece8', '#c63a2a'); c.fillStyle = '#c63a2a'; c.fillRect(-L * .27, base - h * .85, L * .04, h * .55); c.fillRect(-L * .3, base - h * .6, L * .1, h * .1);
    c.fillStyle = '#8a8478'; rr(-L * .06, base - h * 1.0, L * .42, h * 1.0, h * .4); c.fill(); c.stroke(); cap(-L * .06, L * .42, h * 1.0);
  } else {                                                          // Том: бочки с топливом и мешок
    for (let i = 0; i < 2; i++) { box(-L * .44 + i * L * .24, L * .21, h * 1.5, '#2f5f9a', '#1e3f6a'); cap(-L * .44 + i * L * .24, L * .21, h * 1.5); }
    box(L * .06, L * .36, h * 1.0, '#6a5a3a', '#4a3e26'); cap(L * .06, L * .36, h * 1.0);
  }
  c.strokeStyle = '#1a1a20'; c.lineWidth = 3; c.beginPath(); c.moveTo(-L * .46, base); c.lineTo(L * .38, base - h * 1.4); c.moveTo(L * .38, base); c.lineTo(-L * .46, base - h * 1.4); c.stroke();   // стропы
  c.fillStyle = 'rgba(245,250,255,.55)'; c.beginPath(); c.ellipse(-L * .05, base - h * .1, L * .45, h * .16, 0, 0, TAU); c.fill();
  if (o.hl != null && items[o.hl]) { const p = items[o.hl].p; c.restore(); const hx = x + (f === -1 ? -p[0] : p[0]), hy = y + p[1]; glow(hx, hy, L * .5, '#ffd23f', .5); return { items: items.map(it => [x + (f === -1 ? -it.p[0] : it.p[0]), y + it.p[1]]) }; }
  c.restore();
  return { items: items.map(it => [x + (f === -1 ? -it.p[0] : it.p[0]), y + it.p[1]]) };
}

export function sledgeItems(x, y, L, f = DIR) { const h = L * .1, base = -h * 1.2, q = [[-.15 * L, base - h * 1.5], [.26 * L, base - h * 1.1], [.4 * L, base - h * 1.3], [0, base - h * 2.05], [0, base - h * 2.6]]; return q.map(([a, b]) => [x + (f === -1 ? -a : a), y + b]); }
// голова отдельно (для людей в спальниках): o.eyes 'open'|'closed'|'wide', o.mood
export function headDraw(x, y, R, O, o = {}) {
  const c = S.c, lw = Math.max(2, R * .085); c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = lw;
  c.fillStyle = O.skin; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.stroke();
  if (O.hat) { c.fillStyle = O.hat; c.beginPath(); c.moveTo(-R * 1.02, -R * .28); c.bezierCurveTo(-R * 1.05, -R * 1.45, R * 1.05, -R * 1.45, R * 1.02, -R * .28); c.closePath(); c.fill(); c.stroke(); c.fillStyle = O.hatSh; c.beginPath(); c.roundRect(-R * 1.08, -R * .52, R * 2.16, R * .36, R * .14); c.fill(); c.stroke(); }
  else { c.fillStyle = O.hair; c.beginPath(); c.moveTo(-R * .98, -R * .1); c.bezierCurveTo(-R * 1.1, -R * 1.25, R * 1.1, -R * 1.25, R * .98, -R * .1); c.quadraticCurveTo(R * .4, -R * .62, -R * .2, -R * .55); c.quadraticCurveTo(-R * .7, -R * .5, -R * .98, -R * .1); c.closePath(); c.fill(); c.stroke();
    if (O.bun) { c.beginPath(); c.arc(0, -R * 1.12, R * .38, 0, TAU); c.fill(); c.stroke(); } }
  const e = o.eyes || 'open', ey = R * .05, er = R * (e === 'wide' ? .11 : .075), lk = o.look || [0, 0];
  for (const sd of [-1, 1]) { if (e === 'closed') lin(sd * R * .32 - R * .09 + lk[0], ey, sd * R * .32 + R * .09 + lk[0], ey, INK, lw * .8); else { c.fillStyle = INK; c.beginPath(); c.ellipse(sd * R * .32 + lk[0], ey + lk[1], er, er * 1.15, 0, 0, TAU); c.fill(); } lin(sd * R * .54, -R * .24 + (o.sad ? R * .06 : 0), sd * R * .15, -R * .26 - (o.sad ? R * .1 : 0), INK, lw * .8); }
  c.lineWidth = lw * .85; c.beginPath(); if (o.smile) c.arc(0, R * .3, R * .22, .4, Math.PI - .4); else if (o.sad) c.arc(0, R * .62, R * .17, Math.PI + .5, -.5); else { c.moveTo(-R * .15, R * .48); c.lineTo(R * .15, R * .48); } c.stroke();
  c.restore(); }

// ------------------------------------------------------------------ караван
// Порядок (назад от ведущего): hero, stuA, stuB, [сани S], mother, kidA/kidB, nurse, [сани N], Tom, [сани T на длинной лине]
// Смещения «назад» b (px, на ближнем ряду), row 0 — ближний, 1 — дальний. Сани тянутся за ближним рядом.
export const CAR = [
  { id: 'hero', b: 0, row: 0, sl: { type: 'kit', L: 120, id: 'H' } },
  { id: 'stuA', b: 330, row: 1 }, { id: 'stuB', b: 360, row: 0, sl: { type: 'food', L: 118, id: 'S' } },
  { id: 'kidA', b: 640, row: 1 }, { id: 'mother', b: 690, row: 0 }, { id: 'kidB', b: 750, row: 1 },
  { id: 'nurse', b: 840, row: 0, sl: { type: 'med', L: 112, id: 'N' } },
  { id: 'tom', b: 1100, row: 0, sl: { type: 'tom', L: 120, id: 'T', rope: 260 } },
];
const ROWY = [800, 754];
// o: g (ground), hx (экранный x ведущего), v0 (px/с), lt (время ходьбы, 0 = стоят), tStop, noTom, lie:{id: t_lie}, only: [id], tilt, ropeSlack0, extra(id)->o
export function caravan(t, g, o = {}) {
  const st = o.stage || stage(), R0 = o.R0 ?? 42, hx = o.hx ?? 1500, v0 = o.v0 ?? 100, lt = o.lt ?? 0, out = { pos: {}, sled: {} };
  const vel = walkVel(v0, { tStop: o.tStop ?? 1e9, brake: o.brake ?? .35, ripple: o.ripple ?? .2 }), sNear = g.s(ROWY[0]);
  const pul = {}; const moving = o.moving !== false;
  for (const p of CAR) {
    if (o.noTom && p.id === 'tom') continue; if (o.only && !o.only.includes(p.id)) continue;
    const y = ROWY[p.row] + (o.dy || 0), R = R0 * g.s(y) * hOf(p.id), x = hx - DIR * p.b + (o.dx ? o.dx(p.id) : 0);
    const sim = pullSim(moving ? lt : 0, vel, { L: p.sl ? (p.sl.rope || p.sl.L * 1.25) : 100, k: 70, mu: o.mu ?? 40, gs: o.gs ?? 0 }); const ph = sim.xp * g.s(y) / sNear / (4.4 * R);
    const lieK = o.lie && o.lie[p.id] != null ? clamp((t - o.lie[p.id]) / .35) : 0, upK = o.up && o.up[p.id] != null ? clamp((t - o.up[p.id]) / .6) : 0, lk = lieK > 0 ? eOut(lieK) * (1 + .12 * Math.sin(lieK * 3.1)) * (1 - eIO(upK)) : 0;
    const ex = o.extra && o.extra(p.id), vp = vel(moving ? lt : 0);
    out.pos[p.id] = { x, y, R };
    st.add(g.z(y), () => {
      const walking = vp > 6 && lk === 0, pull = p.id === 'hero' || !!p.sl || p.id === 'stuA';
      const arms = (walking || o.holdRope) && pull && lk === 0 ? { armL: [.55, .9], armR: [.35, .9] } : {};
      if (p.id === 'hero') { const c = S.c, hw = walkPose(ph, .9), hm = (ex && ex.mood) || 'neutral'; c.save();
        if (lk > 0) { c.translate(x, y - R * .85 * lk); c.rotate(DIR * lk * Math.PI / 2); hero(0, 0, R, { view: 'side', facing: DIR, lamp: true, mood: 'scared', armL: [Math.PI * .5, .2], armR: [-Math.PI * .5, -.2], tint: ['#9fb8e0', .08], breath: 0 }); }
        else hero(x, y, R, { view: 'side', facing: DIR, lamp: true, mood: hm, tint: ['#9fb8e0', .08], rim: { c: '#bcd8ff', a: .3, dir: [-1, -.3] }, legL: walking ? hw.legL : undefined, legR: walking ? hw.legR : undefined, armL: walking ? [.55, .9] : undefined, armR: walking ? [.35, .9] : undefined, lean: walking ? -.07 : 0, beam: Math.PI + .28, beamLen: R * 14 });
        c.restore(); if (lk === 0) breath(t, x + DIR * R * .4, y - R * 4.47, R, DIR, 1, .45); return; }
      person3(t, x, y, R, C3[p.id], { i: CAR.indexOf(p) + 1, facing: DIR, walk: walking ? ph : null, lean: pull && walking ? .07 : .02, harness: pull, lie: lk, dir: DIR, spread: lk > 0, beamOn: p.id === 'hero' || p.id === 'tom', lampA: .5, frost: o.frost ?? .5, breath: true, ...arms, ...(ex || {}) });
    }, { kind: 'person', x, y, s: g.s(y) });
    if (p.sl) {
      const sy = ROWY[0] + (o.dy || 0), sx = x - DIR * (sim.d), L = p.sl.L * g.s(sy) / sNear * (R0 / 42);
      out.sled[p.sl.id] = { x: sx, y: sy };
      st.add(g.z(sy) + .001, () => {
        const sc = sledge(t, sx, sy, L, { type: p.sl.type, f: DIR, tilt: o.tilt || 0 }); const hy = y - R * 3.1, hxp = x - DIR * R * .1;
        rope(hxp, hy, sx + DIR * L * .5, sy - L * .12, sim.ten);
        if (p.id === 'stuB') { const A = out.pos.stuA; if (A) rope(A.x - DIR * A.R * .1, A.y - A.R * 3.1, sx + DIR * L * .5, sy - L * .12, sim.ten); }
      }, { kind: 'sledge' });
    }
  }
  if (!o.stage) st.flush();
  return out;
}

// ------------------------------------------------------------------ руки, шапка, радио, печка
export function mitt(x, y, s = 1, rot = 0, o = {}) {   // рука героя: рукав бирюзовой куртки + белая варежка; тянется за кадр
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = 8; c.fillStyle = o.col || '#2f6468'; c.beginPath(); c.roundRect(-30 - (o.sleeve ?? 1800), -62, (o.sleeve ?? 1800) + 22, 124, 40); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-26, -58, 6, 116);
  c.fillStyle = o.glove || '#f4f8f9'; c.beginPath(); c.ellipse(52, 4, 76, 62, 0, 0, TAU); c.fill(); c.stroke();
  if (o.thumb !== false) { c.beginPath(); c.ellipse(34, -56, 32, 22, -.5 + (o.thumbA || 0), 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
export function bareHand(x, y, s = 1, rot = 0, o = {}) {   // голая рука (онемевшая: синевато-бледная), для ремонта; рукав — куртка героя
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 7;
  c.fillStyle = '#2f6468'; c.beginPath(); c.roundRect(-30 - (o.sleeve ?? 1500), -58, (o.sleeve ?? 1500) + 10, 116, 38); c.fill(); c.stroke();
  const sk = o.skin || '#d8d2d4'; c.fillStyle = sk; c.beginPath(); c.roundRect(-18, -46, 90, 92, 26); c.fill(); c.stroke();
  const cur = o.curl ?? .3; for (let i = 0; i < 4; i++) { const fy = -40 + i * 26; c.beginPath(); c.roundRect(60, fy, 58 - cur * 30, 24, 12); c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(34, -54, 34, 16, -.5, 0, TAU); c.fill(); c.stroke(); c.restore();
}
export function hat(x, y, s, rot = 0, o = {}) {   // красная шапка Тома
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4;
  c.fillStyle = '#c8372d'; c.beginPath(); c.moveTo(-34, 0); c.bezierCurveTo(-36, -44, 36, -44, 34, 0); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#8f2620'; c.lineWidth = 3; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 12, -6); c.lineTo(i * 10, -34 + Math.abs(i) * 4); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 4; c.fillStyle = '#8f2620'; c.beginPath(); c.roundRect(-38, -4, 76, 18, 8); c.fill(); c.stroke(); c.restore();
}
// рация: корпус, антенна, динамик, дисплей частоты. o: on (светодиод), freq (число), led (цвет), sig (0..1 — полоски сигнала)
export function radio(t, x, y, s = 1, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6;
  c.fillStyle = '#2a2f36'; c.beginPath(); c.roundRect(-8, -330, 16, 200, 8); c.fill(); c.stroke();                // антенна
  c.fillStyle = '#3d4650'; c.beginPath(); c.roundRect(-110, -140, 220, 330, 28); c.fill(); c.stroke();
  c.fillStyle = '#242a31'; for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect(-70, 100 + i * 14 - 0, 140, 7, 3); c.fill(); }
  c.fillStyle = '#1a2a22'; c.beginPath(); c.roundRect(-84, -108, 168, 80, 10); c.fill(); c.stroke();
  const on = o.on !== false; if (on) { c.fillStyle = o.scr || '#7bffb0'; c.font = '54px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.freq ?? '7.185', 0, -66); }
  c.fillStyle = on ? (o.led || '#ff3b30') : '#3a1a18'; c.beginPath(); c.arc(-76, -134 + 0, 7, 0, TAU); c.fill();
  if (on && Math.sin(t * 5) > -.2) glow(-76, -134, 40, o.led || '#ff3b30', .55);
  if (o.sig != null) for (let i = 0; i < 4; i++) { c.fillStyle = i < Math.round(o.sig * 4) ? '#7bffb0' : '#27332d'; c.fillRect(30 + i * 14, -20 - i * 6, 9, 14 + i * 6); }
  c.fillStyle = '#c63a2a'; c.beginPath(); c.arc(-40, 40, 26, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#9aa4ae'; c.beginPath(); c.arc(42, 40, 26, 0, TAU); c.fill(); c.stroke();
  c.restore();
}
// печка: горелка с кастрюлей. flame: 0 нет, 1 искра (нет пламени), 2 синее пламя (k 0..1 сила). o.pot
export function stove(t, x, y, s = 1, o = {}) {
  const c = S.c, fl = o.flame || 0, k = o.k ?? 1; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 5;
  contactShadow(0, 8, 260, 0, .45);
  c.fillStyle = '#6a7480'; c.beginPath(); c.roundRect(-110, -34, 220, 40, 10); c.fill(); c.stroke();                      // основание
  c.fillStyle = '#c63a2a'; c.beginPath(); c.roundRect(-150, -26, 56, 30, 8); c.fill(); c.stroke();                         // баллон/бутыль с топливом
  c.fillStyle = '#9aa4ae'; c.beginPath(); c.roundRect(-38, -66, 76, 34, 8); c.fill(); c.stroke();                           // горелка
  if (fl === 2 && k > .02) { c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, fx = Math.cos(a) * 30, fh = (18 + 10 * (.5 + .5 * noise1(t * 14 + i * 3, 4))) * k; c.fillStyle = `rgba(90,170,255,${.85 * k})`; c.beginPath(); c.moveTo(fx - 5, -66); c.quadraticCurveTo(fx, -66 - fh * 1.2, fx + 1, -66 - fh); c.quadraticCurveTo(fx + 3, -66 - fh * .5, fx + 5, -66); c.fill(); }
    c.fillStyle = `rgba(200,235,255,${.5 * k})`; ell(0, -70, 36, 8); c.fill(); c.restore(); c.restore(); glow(x, y - 70 * s, 260 * s * k, '#5aa6ff', .55 * k); glow(x, y - 70 * s, 120 * s * k, '#c8e6ff', .5 * k); c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 5; }
  if (fl === 1) { for (let i = 0; i < 3; i++) { const ph = (t * 9 + i * .37) % 1; if (ph < .35) { c.fillStyle = `rgba(255,${210 + i * 10},120,${1 - ph * 2.5})`; ell(-20 + i * 20, -70, 6 - ph * 8, 3); c.fill(); } } }
  if (o.pot !== false) { c.fillStyle = '#b8c0c8'; c.beginPath(); c.moveTo(-70, -78); c.lineTo(70, -78); c.lineTo(62, -190); c.lineTo(-62, -190); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8a929c'; c.fillRect(-66, -190, 132, 12); c.strokeStyle = '#1a1a20'; c.lineWidth = 8; c.beginPath(); c.moveTo(70, -150); c.lineTo(120, -140); c.stroke(); }
  c.restore();
}
// пар/дымка: колонны медленно поднимающегося пара (мягкие радиальные пятна). x0,x1 — полоса источника на y, h — высота столба
export function steam(t, x0, x1, y, h, { n = 22, a = .35, seed = 2, size = 70, col = '225,235,245', drift = 30 } = {}) {
  const c = S.c; c.save();
  for (let i = 0; i < n; i++) { const P = 3.5 + rnd(i, seed + 1) * 2.5, ph = ((t / P + rnd(i, seed)) % 1), bx = lerp(x0, x1, rnd(i, seed + 2)), px = bx + noise1(t * .5 + i * 2, seed) * 30 * ph + drift * ph, py = y - ph * h, r = size * (.5 + ph * 1.3) * (.7 + rnd(i, seed + 3) * .6), al = a * Math.sin(Math.PI * Math.min(1, ph * 1.15)) * (1 - ph * .35);
    const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(.6, `rgba(${col},${al * .5})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(px - r, py - r, r * 2, r * 2); }
  c.restore();
}
// ледяные глыбы: падают по баллистике, бросают снежную пыль; уходят в воду при y > waterY (исчезают под поверхностью)
export function chunks(t, t0, x, y, { n = 8, seed = 3, spread = 260, up = 500, waterY = 1e9, size = 26, floor = 1e9 } = {}) {
  if (t < t0) return; const c = S.c;
  for (let i = 0; i < n; i++) { const v = [(rnd(i, seed) - .5) * spread, -rnd(i, seed + 1) * up], p = ballistic(t, t0, [x + (rnd(i, seed + 2) - .5) * 60, y], v, { g: 2200, groundY: floor, bounce: .3, spin: (rnd(i, seed + 3) - .5) * 14 });
    if (p.y > waterY + 40) continue; const s = size * (.5 + rnd(i, seed + 4)); c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = '#e8f2fb'; c.strokeStyle = '#7a93ad'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-s, s * .3); c.lineTo(-s * .3, -s * .8); c.lineTo(s * .9, -s * .2); c.lineTo(s * .5, s * .7); c.closePath(); c.fill(); c.stroke(); c.restore(); }
}
// снегопад отвесный (без ветра), покрывает расширенную область сцены
export function snowfall(t, { n = 150, a = .8, seed = 3, speed = 70, size = 2.6, x0 = -500, x1 = 2420, y0 = -300, y1 = 1300 } = {}) {
  const c = S.c, w = x1 - x0, h = y1 - y0; c.save();
  for (let i = 0; i < n; i++) { const d = .4 + rnd(i, seed) * .9, x = x0 + rnd(i, seed + 1) * w + Math.sin(t * .9 + i) * 8, y = y0 + ((rnd(i, seed + 2) * h + t * speed * d) % h);
    c.fillStyle = `rgba(245,250,255,${a * (.45 + .45 * d)})`; ell(x, y, size * d, size * d); c.fill(); }
  c.restore();
}
export const tint = (col, a) => { S.c.fillStyle = rgba(col, a); S.c.fillRect(-700, -500, W + 1400, H + 1000); };

// ------------------------------------------------------------------ инфографика
const NAVY = ['#0a1626', '#050b14'];
const txt = (s, x, y, size, o) => outlined(s, x, y, size, o);
export function thermoCard(t, lt, d, o = {}) {
  const at2 = o.at2 ?? .1, at40 = o.at40 ?? 2.2;   // морская вода замерзает при −2; снаружи −40
  const c = S.c; vg(...NAVY); const X = 560, y0 = 190, y1 = 880, T = v => lerp(y0, y1, (10 - v) / 70);
  c.fillStyle = '#e8f2fb'; rr(X - 34, y0 - 30, 68, y1 - y0 + 90, 34); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke();
  const cur = lt < at40 ? lerp(8, -2, eIO(clamp((lt - .2) / Math.max(.4, at2 + .5)))) : lerp(-2, -40, eIO(clamp((lt - at40) / 1.3))); c.fillStyle = '#ff5a3a'; rr(X - 16, T(cur), 32, y1 + 60 - T(cur), 16); c.fill(); c.beginPath(); c.arc(X, y1 + 62, 46, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke();
  for (let v = 10; v >= -60; v -= 10) { lin(X + 44, T(v), X + 76, T(v), '#c9d6e4', 4); txt((v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), X + 130, T(v), 36, { fill: '#c9d6e4', sw: .1, shadow: false }); }
  const k2 = spring(lt, at2, 3, .45); c.save(); c.globalAlpha = clamp((lt - at2) * 4 + .2); lin(X - 60, T(-2), 1250, T(-2), '#7fd8ff', 6);
  c.restore(); txt('SEA WATER FREEZES', 1340, T(-2) - 46, 56, { fill: '#7fd8ff', alpha: clamp((lt - at2) * 4), scale: .8 + .2 * k2 }); txt('−2°C', 1340, T(-2) + 30, 100, { fill: '#fff', alpha: clamp((lt - at2) * 4), scale: .7 + .3 * k2 });
  const k3 = spring(lt, at40, 3, .4); if (lt > at40) { lin(X - 60, T(-40), 1250, T(-40), '#ff5a3a', 6); txt('OUTSIDE', 1340, T(-40) - 56, 56, { fill: '#ffb0a0', scale: .8 + .2 * k3 }); txt('−40°C', 1340, T(-40) + 24, 120, { fill: '#ff6a4a', scale: .7 + .3 * k3 }); }
  glow(X, T(cur), 140, '#ff6a4a', .25);
}
export function iceThick(t, lt, d, o = {}) {
  const atO = o.atOver ?? 1.4;   // слой льда растёт до «более 1 м»; линейка
  const c = S.c; vg(...NAVY); const x0 = 360, x1 = 1560, top = 330, k = eOut(clamp(lt / 1.6)), th = 520 * k;
  c.fillStyle = '#04090f'; c.fillRect(x0, top, x1 - x0, 560);
  const gr = c.createLinearGradient(0, top, 0, top + 520); gr.addColorStop(0, '#f2f8fd'); gr.addColorStop(1, '#8fb4d4'); c.fillStyle = gr; c.fillRect(x0, top, x1 - x0, th);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { const xx = x0 + 40 + i * 85; c.beginPath(); c.moveTo(xx, top); c.lineTo(xx + noise1(i, 4) * 30, top + th * (.5 + .5 * rnd(i, 2))); c.stroke(); }
  c.fillStyle = '#e8f2fb'; c.fillRect(x0, top - 10, x1 - x0, 10); c.fillStyle = '#9aa8b8'; for (let i = 0; i < 9; i++) c.fillRect(x0 + 20 + i * 130, top - 22, 70, 14);          // снег сверху
  const rx = x1 + 70; lin(rx, top, rx, top + 520, '#ffd23f', 8); for (let i = 0; i <= 10; i++) lin(rx - (i % 5 ? 12 : 24), top + i * 52, rx + 4, top + i * 52, '#ffd23f', 5);
  lin(rx - 30, top + th, rx + 30, top + th, '#ff5a1f', 6); txt('1 M', rx + 110, top + 520, 70, { fill: '#ffd23f', alpha: clamp((lt - .6) * 4) });
  const k2 = spring(lt, atO, 3, .4); txt('OVER 1 METRE', 960, 190, 120, { fill: '#fff', scale: .6 + .4 * k2, alpha: clamp((lt - atO) * 5) });
  c.fillStyle = '#0a2a4a'; c.fillRect(x0, top + 520, x1 - x0, 60); for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(80,160,230,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, top + 540 + i * 8); for (let x = x0; x < x1; x += 40) c.lineTo(x, top + 540 + i * 8 + Math.sin(x * .03 + t * 2 + i) * 5); c.stroke(); }
}
export function iceTruck(t, lt, d) {   // пикап стоит на льду и лёд держит
  const c = S.c; vg(...NAVY); const x0 = -100, x1 = W + 100, top = 700, th = 150;
  c.fillStyle = '#04090f'; c.fillRect(x0, top, x1 - x0, 400); const gr = c.createLinearGradient(0, top, 0, top + th); gr.addColorStop(0, '#f2f8fd'); gr.addColorStop(1, '#8fb4d4'); c.fillStyle = gr; c.fillRect(x0, top, x1 - x0, th);
  c.fillStyle = '#0a2a4a'; c.fillRect(x0, top + th, x1 - x0, 300);
  const x = lerp(-300, 1000, eOut(clamp(lt / 1.6))); contactShadow(x, top, 520, 0, .5);
  OUT.pickup(t, x, top, 1.5, { v: lt < 1.6 ? 4 : 0, col: '#d8d8d4' });
  const k = spring(lt, 1.6, 3, .35); if (lt > 1.6) { txt('HOLDS A TRUCK', 960, 220, 130, { scale: .6 + .4 * k }); const ay = 560; c.save(); c.globalAlpha = clamp((lt - 1.8) * 3); for (const dx of [-160, 0, 160]) { lin(x + dx + 80, top + 40, x + dx + 80, top + 130, '#7fd8ff', 8); } c.restore();
    c.fillStyle = '#5adc7a'; c.beginPath(); c.arc(1560, 400, 70, 0, TAU); c.globalAlpha = clamp((lt - 2) * 4); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(1525, 400); c.lineTo(1552, 430); c.lineTo(1600, 366); c.stroke(); c.globalAlpha = 1; }
}
// Карта маршрута: Шотландия -> Шетланд -> Фареры -> Исландия (север сверху, идём вверх и влево). k — прогресс линии 0..1
const MP = (lon, lat) => [1480 + (lon + 2.4) * 44, 960 - (lat - 56) * 74];
const LAND = {
  scot: [[-5.3, 56.0], [-6.2, 57.2], [-5.0, 58.6], [-3.0, 58.6], [-2.0, 57.6], [-2.8, 56.5], [-2.4, 56.0], [-1.2, 55.3], [-4.0, 55.0]],
  shet: [[-1.3, 59.9], [-1.1, 60.4], [-0.8, 60.7], [-1.0, 60.1], [-1.2, 59.8]],
  iceland: [[-24.3, 64.9], [-22.0, 66.2], [-18.5, 66.1], [-15.0, 66.4], [-13.5, 65.2], [-14.7, 64.2], [-18.5, 63.4], [-22.5, 63.8]],
  faroe: [[[-7.3, 62.35], [-6.8, 62.3], [-6.6, 61.95], [-7.0, 61.9]], [[-6.6, 62.2], [-6.3, 62.1], [-6.4, 61.9]], [[-6.9, 61.6], [-6.6, 61.55], [-6.7, 61.4]]],
};
export const ROUTE = [[-2.4, 56.0], [-2.2, 58.8], [-1.6, 60.2], [-3.2, 61.2], [-6.5, 62.0], [-9.5, 62.9], [-14.0, 63.9], [-17.0, 64.1]];
const poly = (pts, fill, line, lw = 3) => { const c = S.c; c.beginPath(); pts.forEach((p, i) => { const q = MP(...p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); };
export function routeMap(t, lt, d, o = {}) {
  const c = S.c; vg('#0b1d33', '#061020'); c.strokeStyle = 'rgba(120,190,255,.08)'; c.lineWidth = 2; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(i * 90, 0); c.lineTo(i * 90, H); c.stroke(); } for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(0, i * 90); c.lineTo(W, i * 90); c.stroke(); }
  c.fillStyle = 'rgba(210,235,255,.1)'; c.fillRect(0, 0, W, H);                                                   // море покрыто льдом
  const LC = '#2a3a52', LL = '#dfeaf5'; poly(LAND.scot, LC, LL); poly(LAND.shet, LC, LL); LAND.faroe.forEach(p => poly(p, LC, LL)); poly(LAND.iceland, LC, LL);
  const pts = ROUTE.map(p => MP(...p)), segs = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(L); tot += L; }
  const k = o.k ?? eIO(clamp((lt - .5) / (o.dur ?? 3.4))), len = tot * k; let acc = 0, mx = pts[0][0], my = pts[0][1];
  c.save(); c.lineCap = 'round'; c.setLineDash([2, 18]); c.lineWidth = 9; c.strokeStyle = '#ffd23f'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) { const L = segs[i - 1]; if (acc + L <= len) { c.lineTo(pts[i][0], pts[i][1]); acc += L; mx = pts[i][0]; my = pts[i][1]; } else { const u = (len - acc) / L; mx = lerp(pts[i - 1][0], pts[i][0], u); my = lerp(pts[i - 1][1], pts[i][1], u); c.lineTo(mx, my); break; } }
  c.stroke(); c.restore();
  const lab = (s, p, at, dx = 0, dy = 0) => { const k2 = spring(lt, at, 3, .45); txt(s, p[0] + dx, p[1] + dy, 54, { fill: '#fff', scale: .5 + .5 * k2, alpha: clamp((lt - at) * 6), sw: .14 }); };
  const o0 = o.at || [.2, 1.4, 2.4, 3.4]; lab('SCOTLAND', MP(-4.6, 57.6), o0[0], 0, 0); lab('SHETLAND', MP(-0.1, 60.3), o0[1], 20, -60); lab('FAROE ISLANDS', MP(-6.5, 62.7), o0[2], 40, -50); lab('ICELAND', MP(-18.5, 65.0), o0[3], 0, 0);
  const hp = MP(...ROUTE[0]); glow(hp[0], hp[1], 90, '#ff8a3a', .7); c.fillStyle = '#ff8a3a'; c.beginPath(); c.arc(hp[0], hp[1], 16, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
  const tp = pts[pts.length - 1]; glow(tp[0], tp[1], 90, '#7bffb0', .5 * k); c.fillStyle = '#7bffb0'; c.beginPath(); c.arc(tp[0], tp[1], 14, 0, TAU); c.fill();
  glow(mx, my, 80, '#ffd23f', .7); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(mx, my, 12, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  UIX.odometer(420, 150, 150, Math.round(900 * k), { digits: 3, align: 'center', fill: '#fff' }); txt('KM', 640, 175, 70, { fill: '#ffd23f', align: 'left' }); txt('TO LIGHT', 420, 275, 56, { fill: '#9fc4e8' });
}
export function days50(t, lt, d, o = {}) {
  const a50 = o.at50 ?? 1.1, aM = o.atMaybe ?? 3;   // 20 км в день, 50 дней, «может больше»
  const c = S.c; vg(...NAVY); const k1 = spring(lt, .15, 3, .45), k2 = spring(lt, a50, 3, .45);
  txt('20 KM', 560, 200, 230, { fill: '#7fd8ff', scale: .6 + .4 * k1, alpha: clamp(lt * 8) }); txt('A DAY', 1150, 215, 130, { fill: '#fff', align: 'left', alpha: clamp(lt * 8) });
  const n = Math.min(50, Math.floor(clamp((lt - a50) / 1.8) * 50)), cw = 98, x0 = 190, y0 = 380;
  for (let i = 0; i < 50; i++) { const cx = x0 + (i % 10) * cw * 1.62 / 1.62 * 1.0 + 0, cy = y0 + Math.floor(i / 10) * 100, on = i < n, x = 200 + (i % 10) * 156; c.fillStyle = on ? '#2d6aa8' : '#0d1c2e'; rr(x, y0 + Math.floor(i / 10) * 100, 138, 82, 14); c.fill(); c.strokeStyle = on ? '#7fd8ff' : '#1d3550'; c.lineWidth = 4; c.stroke(); if (on) txt(String(i + 1), x + 69, y0 + Math.floor(i / 10) * 100 + 43, 44, { fill: '#fff', sw: .1, shadow: false }); }
  txt('50 DAYS', 1000, 880, 130, { fill: UI.key, scale: .6 + .4 * k2, alpha: clamp((lt - a50) * 6) });
  if (lt > aM) { const k3 = spring(lt, aM, 3, .4); txt('MAYBE MORE', 1560, 880, 76, { fill: UI.hot, scale: .6 + .4 * k3, rot: -.05 }); for (let i = 0; i < 5; i++) { const x = 1760 + i * 0, y = 380 + i * 100; c.globalAlpha = .45 * clamp((lt - aM) * 3); c.fillStyle = '#3a1e18'; rr(200 + 10 * 156, y, 138, 82, 14); c.fill(); c.strokeStyle = UI.hot; c.lineWidth = 4; c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; txt('?', 200 + 10 * 156 + 69, y + 43, 54, { fill: UI.hot, alpha: clamp((lt - aM) * 3) }); } }
}
export function iceRules(t, lt, d, o = {}) {   // серый лёд тонкий, белый толстый (мини-инфографика)
  const c = S.c; vg(...NAVY); const pan = (x, ttl, col, th, sub, at, good) => {
    const k = spring(lt, at, 3, .45), a = clamp((lt - at) * 5); c.save(); c.globalAlpha = a; c.translate(x, 500); c.scale((.7 + .3 * k) * .93, (.7 + .3 * k) * .93);
    c.fillStyle = '#04090f'; rr(-390, -300, 780, 640, 30); c.fill(); c.strokeStyle = good ? '#5adc7a' : '#ff8a3a'; c.lineWidth = 8; c.stroke();
    const g = c.createLinearGradient(0, -240, 0, 40); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; rr(-340, -240, 680, 280, 14); c.fill();          // вид сверху
    c.strokeStyle = good ? 'rgba(255,255,255,.6)' : 'rgba(10,20,34,.55)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-320 + i * 90, -230); c.lineTo(-300 + i * 90 + noise1(i, 3) * 30, 30); c.stroke(); }
    if (!good) { c.fillStyle = 'rgba(8,16,28,.5)'; ell(-60, -90, 150, 55); c.fill(); }
    c.fillStyle = col[0]; c.fillRect(-340, 90, 680, th); c.fillStyle = '#0a2a4a'; c.fillRect(-340, 90 + th, 680, 200 - th);                                                          // разрез
    lin(-366, 90, -366, 90 + th, '#ffd23f', 8); txt(sub, 0, 305 - 0, 54, { fill: '#ffd23f', sw: .12 });
    c.restore(); txt(ttl, x, 120, 100, { fill: good ? '#fff' : '#c8d0d8', alpha: a, scale: .7 + .3 * k }); };
  pan(700, 'GREY = THIN', ['#6a7686', '#46505e'], 22, '≈ 5 CM', o.at1 ?? .2, false); pan(1500, 'WHITE = THICK', ['#f4f9fd', '#c8dcef'], 150, '> 30 CM', o.at2 ?? 1.2, true);
}
export function lieFlat(t, lt, d, o = {}) {
  const aL = o.at2 ?? 1.6;   // не беги, ляг плашмя, распредели вес
  const c = S.c; vg(...NAVY); const sk = (x, y, lying, k) => { c.save(); c.translate(x, y); c.strokeStyle = '#e8f2fb'; c.lineWidth = 14; c.lineCap = 'round'; c.fillStyle = '#e8f2fb';
    if (!lying) { c.beginPath(); c.arc(0, -210, 34, 0, TAU); c.fill(); lin(0, -170, 0, -60, '#e8f2fb', 14); lin(0, -150, 60, -80, '#e8f2fb', 14); lin(0, -150, -50, -70, '#e8f2fb', 14); lin(0, -60, 55, 0, '#e8f2fb', 14); lin(0, -60, -45, 0, '#e8f2fb', 14); }
    else { c.beginPath(); c.arc(-150, -34, 34, 0, TAU); c.fill(); lin(-110, -30, 70, -26, '#e8f2fb', 14); lin(-70, -30, -20, -110, '#e8f2fb', 14); lin(-70, -26, -30, 50, '#e8f2fb', 14); lin(70, -26, 150, -70, '#e8f2fb', 14); lin(70, -26, 160, 10, '#e8f2fb', 14); }
    c.restore(); };
  c.fillStyle = '#c8dcef'; c.fillRect(0, 830, W, 12); c.fillStyle = '#f4f9fd'; c.fillRect(0, 842, W, 240);
  const k1 = spring(lt, .15, 3, .45); txt("DON'T RUN", 800, 150, 120, { fill: '#ff6a4a', scale: .6 + .4 * k1, alpha: clamp(lt * 8) });
  const dx = lt < aL ? Math.sin(lt * 14) * 14 : 0; sk(520 + dx, 830, false);
  for (let i = 0; i < 4; i++) { const k = clamp(lt - .4 - i * .12); if (k > 0 && i < 1) { lin(520 + dx, 700 + (lt * 60) % 8, 520 + dx, 826, '#ff6a4a', 10); } }
  c.strokeStyle = '#ff6a4a'; c.lineWidth = 6; c.beginPath(); c.moveTo(420, 860); c.lineTo(470, 900); c.lineTo(500, 850); c.lineTo(530, 910); c.lineTo(580, 860); c.stroke();   // трещины под ногой
  if (lt > .5) { c.globalAlpha = clamp((lt - .5) * 3); c.fillStyle = '#ff6a4a'; c.beginPath(); c.arc(520, 480, 110, 0, TAU); c.globalAlpha = 0; c.globalAlpha = 1; }
  const a2 = clamp((lt - aL) * 4), k2 = spring(lt, aL, 3, .4); txt('LIE FLAT', 1500, 150, 120, { fill: '#5adc7a', scale: .6 + .4 * k2, alpha: a2 });
  c.save(); c.globalAlpha = a2; sk(1400, 830, true); for (let i = -4; i <= 4; i++) { const ax = 1400 + i * 46; lin(ax, 700, ax, 800, '#5adc7a', 8); c.fillStyle = '#5adc7a'; c.beginPath(); c.moveTo(ax - 14, 794); c.lineTo(ax + 14, 794); c.lineTo(ax, 826); c.fill(); } c.restore();
  txt('SPREAD YOUR WEIGHT', 1400, 960 - 0, 56, { fill: '#fff', alpha: a2 });
}
export function freezeCycle(t, lt, d, o = {}) {   // море замёрзло, треснуло, замёрзло снова -> гряды (разрез, шаги)
  const c = S.c; vg(...NAVY); const t1 = o.t1 ?? (d - .4) * .33, t2 = o.t2 ?? (d - .4) * .66, k = clamp(lt / (d - .4)), base = 640, step = lt < t1 ? 0 : lt < t2 ? 1 : 2;
  const titles = ['FROZE', 'CRACKED', 'FROZE AGAIN'], cols = ['#7fd8ff', '#ff8a3a', '#fff'];
  c.fillStyle = '#082038'; c.fillRect(0, base + 60, W, 500);
  const push = eIO(clamp((lt - t1 + .3) / .9)), ex = 960 - 24, slabY = base - 90;
  const plate = (x0, x1, dir) => { c.fillStyle = '#e8f2fb'; c.strokeStyle = '#7a93ad'; c.lineWidth = 4; c.beginPath(); c.rect(Math.min(x0, x1), slabY, Math.abs(x1 - x0), 150); c.fill(); c.stroke(); };
  const mv = push * 120; plate(-60, 960 - 24 - mv + (step >= 1 ? 0 : 0), 1); plate(960 + 24 + mv, 2000, -1);
  if (step >= 1) { const rub = Math.min(1, (lt - t1) / .9), hgt = (step >= 2 ? 1 : rub) * 3;
    for (let i = 0; i < 22; i++) { const a = rnd(i, 3), side = i % 2 ? 1 : -1, px = 960 + side * (20 + a * 150) , ph = (1 - a * .9) * 220 * clamp((lt - t1) / .8), rot = side * (.3 + rnd(i, 5) * 1.0);
      c.save(); c.translate(px, slabY - ph * .45 * clamp(hgt / 3)); c.rotate(rot); c.fillStyle = rnd(i, 7) > .5 ? '#e8f2fb' : '#c8dcef'; c.strokeStyle = '#7a93ad'; c.lineWidth = 3; c.fillRect(-48 * (.6 + a), -22, 96 * (.6 + a), 44 * (.6 + a)); c.strokeRect(-48 * (.6 + a), -22, 96 * (.6 + a), 44 * (.6 + a)); c.restore(); } }
  if (step >= 2) { c.fillStyle = 'rgba(160,215,255,.35)'; c.beginPath(); c.moveTo(700, slabY - 60); c.lineTo(960, slabY - 250); c.lineTo(1230, slabY - 60); c.closePath(); c.fill(); }
  if (step === 0 && lt > t1 * .6) { c.strokeStyle = '#0b1424'; c.lineWidth = 5; c.beginPath(); c.moveTo(960, slabY); c.lineTo(954, slabY + 50); c.lineTo(966, slabY + 100); c.lineTo(960, slabY + 150); c.stroke(); }
  for (let i = 0; i < 2; i++) { const a = i ? 1 : -1; if (step === 1) { const ax = 960 + a * 360; lin(ax + a * 100, slabY + 70, ax, slabY + 70, '#ff8a3a', 14); c.fillStyle = '#ff8a3a'; c.beginPath(); c.moveTo(ax - a * 20, slabY + 40); c.lineTo(ax - a * 20, slabY + 100); c.lineTo(ax - a * 70, slabY + 70); c.fill(); } }
  txt(titles[step], 960, 190, 150, { fill: cols[step], scale: .85 + .15 * spring(lt, [.05, t1, t2][step], 3, .4), sw: .1 });
  if (step === 2) { const x = 1500, h = 3 * 130; lin(x, slabY, x, slabY - h, '#ffd23f', 8); for (let i = 0; i <= 3; i++) lin(x - 24, slabY - i * 130, x + 4, slabY - i * 130, '#ffd23f', 6); txt('3 M', x + 90, slabY - h / 2, 70, { fill: '#ffd23f' });
    c.save(); c.translate(1380, slabY); c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -108, 18, 0, TAU); c.fill(); lin(0, -88, 0, -40, '#fff', 8); lin(0, -40, -16, 0, '#fff', 8); lin(0, -40, 16, 0, '#fff', 8); lin(0, -80, 24, -50, '#fff', 8); lin(0, -80, -24, -50, '#fff', 8); c.restore(); }
}
export function frostFoot(t, lt, d, o = {}) {   // стопа крупно (тактично): пальцы белеют, потом сереют
  const c = S.c, k = clamp(lt / (d - .3)); vg('#10151e', '#070a10'); const cx = 960, cy = 560;
  glow(cx, cy, 700, '#bcd8ff', .12);
  c.save(); c.translate(cx, cy); c.rotate(-.12); c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = INK;
  const white = o.tWhite != null ? clamp((lt - o.tWhite) / 1.0 + .1) : clamp(k * 2), grey = o.tGrey != null ? clamp((lt - o.tGrey) / 1.2) : clamp(k * 2 - 1), skin = mixC(mixC('#dcc2b2', '#f1f3f6', white), '#7c8590', grey);
  c.fillStyle = '#b9b2a6'; c.beginPath(); c.moveTo(-330, -170); c.lineTo(-180, -190); c.lineTo(-180, 210); c.lineTo(-330, 230); c.closePath(); c.fill(); c.stroke();                      // носок/штанина
  c.fillStyle = '#6a7684'; c.fillRect(-330, -170, 60, 400);
  c.fillStyle = mixC('#dcc2b2', '#f1f3f6', white * .5); c.beginPath(); c.moveTo(-190, -150); c.bezierCurveTo(60, -230, 280, -190, 360, -110); c.bezierCurveTo(430, -40, 430, 90, 350, 150); c.bezierCurveTo(260, 230, 40, 250, -190, 190); c.closePath(); c.fill(); c.stroke();
  const toes = [[330, -100, 54, 40], [390, -20, 48, 38], [395, 62, 44, 36], [370, 130, 38, 32], [320, 175, 32, 28]];
  toes.forEach(([x, y, rx, ry], i) => { c.fillStyle = skin; ell(x, y, rx, ry, .2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; ell(x - 8, y - 8, rx * .5, ry * .35); c.fill(); });
  c.restore(); for (let i = 0; i < 24; i++) { const a = rnd(i, 3) * TAU, r = 80 + rnd(i, 4) * 120, px = cx + 330 + Math.cos(a) * r, py = cy + 30 + Math.sin(a) * r * .8, tw = .5 + .5 * Math.sin(t * 5 + i * 3); glow(px, py, 12, '#e8f6ff', .55 * tw * white); }
  pill(t, 0.3, d, 1480, 220, 'FROSTBITE', { bg: UI.hot, size: 70 });
  txt(grey > .05 ? 'GREY' : 'WHITE', 520, 880, 110, { fill: grey > .05 ? '#9aa4b0' : '#f4f9fd' });
}
export function rationBread(t, lt, d) {   // полбуханки на человека; 7 людей
  const c = S.c; vg(...NAVY); const loaf = (x, y, s, half, a = 1) => { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6; c.fillStyle = '#c8904a'; c.beginPath(); c.roundRect(-110, -50, half ? 110 : 220, 100, 50); c.fill(); c.stroke();
    c.fillStyle = '#e8c88a'; if (half) { c.beginPath(); c.ellipse(0, 0, 18, 46, 0, 0, TAU); c.fill(); } c.strokeStyle = '#9a6a2a'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-80 + i * 52 + (half ? -24 : 0), -34); c.lineTo(-66 + i * 52 + (half ? -24 : 0), 30); c.stroke(); } c.restore(); };
  const k = spring(lt, .1, 3, .45); loaf(620, 420, 1.7, false, clamp(lt * 5)); const sp = eIO(clamp((lt - .8) / .7)); if (lt > .8) { c.fillStyle = 'rgba(255,255,255,.9)'; lin(620, 250, 620, 590, '#fff', 6); }
  txt('HALF A LOAF', 1180, 360, 130, { fill: UI.key, scale: .6 + .4 * k, alpha: clamp((lt - .6) * 5) }); txt('PER PERSON', 1180, 490, 90, { fill: '#fff', alpha: clamp((lt - .9) * 5) });
  for (let i = 0; i < 7; i++) { const at = 1.4 + i * .18, kk = spring(lt, at, 3, .5), x = 380 + i * 195; c.save(); c.globalAlpha = clamp((lt - at) * 6); c.translate(x, 760); c.scale(.6 + .4 * kk, .6 + .4 * kk); c.strokeStyle = '#c8d4e0'; c.fillStyle = '#c8d4e0'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(0, -84, 24, 0, TAU); c.fill(); lin(0, -60, 0, 10, '#c8d4e0', 9); lin(0, -50, 30, -10, '#c8d4e0', 9); lin(0, -50, -30, -10, '#c8d4e0', 9); lin(0, 10, 22, 70, '#c8d4e0', 9); lin(0, 10, -22, 70, '#c8d4e0', 9); c.restore(); loaf(x, 930 - 70, .36, true, clamp((lt - at) * 6)); }
}
