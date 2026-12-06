// ep06: гигантские насекомые (вид сбоку/сверху), анимация без скольжения лап. Все функции: (t, x, y, размер, o).
// Масштаб мира: человек 1,75 м; муравей ~1 м; оса ~1,6 м; комар ~1,2 м (+ноги); богомол 3 м; царица ~6 м.
import { S, TAU, clamp, lerp, rnd, noise1, fbm1, ell, rgba, mixC } from '../../engine2/core.js';
import { glow } from '../../engine2/fx.js';

const c_ = () => S.c;
// 2 сустава: от бедра h к стопе f, сегменты a,b; up=-1 — колено вверх
function ik(h, f, a, b, up = -1) {   // колено выше линии бедро-стопа (up=-1) или ниже (up=1)
  const dx = f[0] - h[0], dy = f[1] - h[1], d = Math.max(1e-3, Math.min(Math.hypot(dx, dy), a + b - .01)), ang = Math.atan2(dy, dx);
  const k = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const p1 = [h[0] + Math.cos(ang + k) * a, h[1] + Math.sin(ang + k) * a], p2 = [h[0] + Math.cos(ang - k) * a, h[1] + Math.sin(ang - k) * a];
  return (p1[1] < p2[1]) === (up < 0) ? p1 : p2;
}
function seg(pts, w, col) { const c = c_(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
function blob(x, y, rx, ry, rot, col, o = {}) {
  const c = c_(); ell(x, y, rx, ry, rot); c.fillStyle = col; c.fill();
  if (o.line) { c.lineWidth = o.line; c.strokeStyle = o.lineC || '#050403'; c.stroke(); }
  if (o.sheen !== 0) { c.save(); ell(x, y, rx, ry, rot); c.clip(); const g = c.createRadialGradient(x - rx * .35, y - ry * .5, 0, x - rx * .35, y - ry * .5, Math.max(rx, ry) * 1.1);
    g.addColorStop(0, `rgba(255,255,255,${o.sheen ?? .22})`); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = g; c.fillRect(x - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * 2.4); c.restore(); }
}

// ---------------------------------------------------------------- МУРАВЕЙ (вид сбоку)
// x — центр груди над землёй, y — линия земли, L — длина тела (px). o: dist (пройденный путь, px; лапы ступают без скольжения),
// facing ±1, head (подъём головы, рад), jaw 0..1 (жвалы открыты), ant (усики: 'feel' — ощупывают вперёд-вниз), carry(c, [x,y], L) — ноша в жвалах,
// lift (подъём над землёй — несут), alarm 0..1 (брюшко вверх), col, queen, tint [hex, a] (тон ночи), legsUp (лапы держат ношу над головой)
export function ant(t, x, y, L, o = {}) {
  const c = c_(), f = o.facing || 1, q = o.queen ? 1 : 0, col = o.col || (q ? '#3a1d14' : '#191311'), line = Math.max(1.2, L * .012);
  const seed = o.seed || 1, dist = o.dist ?? 0, stride = L * .26, ph = dist / (2 * stride) + rnd(seed, 3);
  const idle = o.dist == null ? noise1(t * 1.3 + seed, seed) : 0;
  c.save(); c.translate(x, y - (o.lift || 0)); c.scale(f, 1);
  const bodyY = -L * .33 + Math.sin(ph * TAU * 2) * L * .006, hu = (o.head || 0) + idle * .04;
  const tx = 0, ty = bodyY;
  const gx = -L * (.36 + q * .25), gy = ty - L * .02 - (o.alarm || 0) * L * .12, grx = L * (.2 + q * .32), gry = L * (.14 + q * .16);
  const hx = L * .24, hy = ty - L * .05 - hu * L * .3;
  // лапы: 3 пары, крепление к груди; стопы по треноге
  const legs = [];
  for (let side = 0; side < 2; side++) for (let k = 0; k < 3; k++) {
    const grp = (k + side) % 2, p = (ph + grp * .5) % 1, base = [L * .44, L * .06, -L * .4][k] + (side ? L * .04 : 0);
    let fx_, fy_;
    if (o.legsUp && k < 2) { fx_ = L * (.18 + k * .05) + Math.sin(t * 2 + k) * L * .01; fy_ = ty - L * (.55 + k * .05); }
    else if (o.dist == null) { fx_ = base + noise1(t * .8 + k + side * 3, seed) * L * .02; fy_ = 0 + (o.lift ? -L * .1 * (1 + Math.sin(t * 7 + k * 2 + side)) : 0); }
    else if (p < .5) { fx_ = base + stride * (.5 - p * 2); fy_ = 0; }
    else { const u = (p - .5) * 2; fx_ = base + stride * (-.5 + u); fy_ = -Math.sin(u * Math.PI) * L * .07; }
    const hip = [L * (.06 - k * .06), ty + L * .035];
    const kn = [lerp(hip[0], fx_, .5), hip[1] - L * .2 + fy_ * .4];   // колено высоко над телом, как у муравья
    legs.push({ side, pts: [hip, kn, [fx_, fy_]] });
  }
  const far = mixC(col, '#000000', .35);
  legs.filter(l => l.side === 1).forEach(l => seg(l.pts, L * .028, far));
  // брюшко, стебелёк, грудь, голова
  blob(gx, gy, grx, gry, -.15 - (o.alarm || 0) * .4, col, { line, sheen: .26 });
  if (q) { c.strokeStyle = rgba('#000000', .4); c.lineWidth = L * .01; for (let i = 1; i < 5; i++) { c.beginPath(); c.ellipse(gx + grx * (i / 5 - .4) * 1.4, gy, grx * .08, gry * .95, 0, -1.3, 1.3); c.stroke(); } }
  blob(-L * .15, ty - L * .02, L * .045, L * .055, 0, col, { line });
  blob(tx, ty, L * .17, L * .075, -.12, col, { line, sheen: .2 });
  blob(L * .02, ty - L * .07, L * .07, L * .05, 0, col, { line, sheen: .15 });
  // усики (до головы — дальний)
  const antT = o.ant === 'feel' ? 1 : 0;
  const antenna = (i) => { const w1 = noise1(t * (1.8 + i) + seed * 3 + i, seed + i) - .5, sx = hx + L * .03, sy = hy - L * .07;
    const el = [sx + L * (.06 + antT * .06), sy - L * (.18 - antT * .06) + w1 * L * .05];
    const tip = [el[0] + L * (.16 + antT * .06), el[1] + L * (.05 + antT * .12) + w1 * L * .08 + Math.sin(t * 5 + i) * L * .015 * (1 + antT)];
    seg([[sx, sy], el, tip], L * .016, i ? far : col); };
  antenna(1);
  c.save(); c.translate(hx, hy); c.rotate(-hu * .6);
  blob(0, 0, L * .11, L * .09, .1, col, { line, sheen: .28 });
  c.fillStyle = '#2b2420'; ell(L * .035, -L * .025, L * .03, L * .025); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; ell(L * .028, -L * .033, L * .008, L * .006); c.fill();
  // жвалы
  const jo = (o.jaw ?? (.25 + .2 * Math.sin(t * 3 + seed))) * .5;
  for (const s of [-1, 1]) { c.save(); c.translate(L * .09, L * .035); c.rotate(s * jo); c.fillStyle = s > 0 ? col : far;
    c.beginPath(); c.moveTo(0, -L * .015); c.quadraticCurveTo(L * .09, -L * .02 + s * L * .01, L * .1, L * .02 * s + L * .01); c.lineTo(L * .02, L * .012); c.closePath(); c.fill(); c.restore(); }
  c.restore();
  antenna(0);
  if (o.carry) o.carry(c, [hx + L * .2, hy + L * .02], L);
  legs.filter(l => l.side === 0).forEach(l => seg(l.pts, L * .032, col));
  if (o.tint) { /* тон ночи: поверх силуэта не кладём, цвет уже тёмный */ }
  c.restore();
}
// человек, которого несут: лежит горизонтально, руки/ноги шевелятся. draw(c, x, y, R) — функция-кукла (personDraw/hero) в лёжку
export function carried(t, x, y, R, drawPerson, o = {}) {
  const c = c_(); c.save(); c.translate(x, y); c.rotate((o.facing || 1) * (-Math.PI / 2 + .1 * Math.sin(t * 2.3))); drawPerson(0, 0, R); c.restore();
}

// ---------------------------------------------------------------- ОСА (полёт, вид сбоку). x,y — грудь; L — длина
export function wasp(t, x, y, L, o = {}) {
  const c = c_(), f = o.facing || 1, line = Math.max(1, L * .01), seed = o.seed || 2;
  c.save(); c.translate(x, y); c.scale(f, 1); c.rotate(o.tilt ?? .12 * Math.sin(t * 1.3 + seed));
  const fl = Math.sin(t * 95 + seed);
  // дальние крылья
  const wing = (a, A) => { c.save(); c.translate(-L * .02, -L * .08); c.rotate(-1.9 + a); c.fillStyle = rgba('#d8e8f0', A); c.strokeStyle = rgba('#3a3020', A + .1); c.lineWidth = line;
    ell(L * .26, 0, L * .3, L * .07); c.fill(); c.stroke(); c.restore(); };
  for (const k of [-1, 0, 1]) wing(.9 + fl * .7 + k * .45, .1);
  // ноги висят
  for (let k = 0; k < 3; k++) { const hx = L * (.06 - k * .06), sw = Math.sin(t * 3 + k) * .1;
    seg([[hx, L * .06], [hx - L * .08 + sw * L * .1, L * .22], [hx - L * .12, L * .38 + k * L * .02]], L * .022, '#1c1608');
    c.fillStyle = '#e8b818'; ell(hx - L * .12, L * .38 + k * L * .02, L * .02, L * .015); c.fill(); }
  // брюшко: полосы, жало
  const ab = -L * .4, sting = o.sting || 0;
  c.save(); c.translate(-L * .12, L * .02); c.rotate(.35 + sting * .5 + Math.sin(t * 4) * .04);
  ell(-L * .26, 0, L * .28, L * .14); c.save(); c.clip(); c.fillStyle = '#f2c21a'; c.fillRect(-L * .6, -L * .2, L * .7, L * .4);
  c.fillStyle = '#16120a'; for (let i = 0; i < 4; i++) c.fillRect(-L * (.12 + i * .12), -L * .2, L * .055, L * .4); c.restore();
  ell(-L * .26, 0, L * .28, L * .14); c.lineWidth = line; c.strokeStyle = '#120e06'; c.stroke();
  blob(-L * .26, 0, L * .28, L * .14, 0, 'rgba(0,0,0,0)', { sheen: .25 });
  c.fillStyle = '#16120a'; c.beginPath(); c.moveTo(-L * .52, -L * .02); c.lineTo(-L * (.66 + sting * .06), L * .01); c.lineTo(-L * .52, L * .04); c.fill();
  c.restore();
  blob(-L * .1, L * .02, L * .03, L * .025, 0, '#16120a', {});
  blob(0, 0, L * .13, L * .1, 0, '#2a2008', { line, sheen: .3 });
  c.fillStyle = '#e8b818'; ell(L * .02, -L * .085, L * .07, L * .02); c.fill();
  // голова
  blob(L * .16, L * .01, L * .07, L * .08, 0, '#e8b818', { line, sheen: .25 });
  blob(L * .17, -L * .01, L * .045, L * .06, .2, '#1a1206', { sheen: .5 });
  seg([[L * .17, -L * .07], [L * .24, -L * .2], [L * .34, -L * .17 + Math.sin(t * 6) * L * .02]], L * .014, '#16120a');
  seg([[L * .2, L * .07], [L * .23, L * .1]], L * .02, '#16120a');
  // ближние крылья (размытые)
  for (const k of [-1, 0, 1]) wing(.6 + fl * .7 + k * .45, .16);
  c.restore();
}

// ---------------------------------------------------------------- КОМАР (вид сбоку). o.land — сидит (лапы вниз), o.pierce 0..1 — хоботок вперёд
export function mosquito(t, x, y, L, o = {}) {
  const c = c_(), f = o.facing || 1, seed = o.seed || 3;
  c.save(); c.translate(x, y); c.scale(f, 1); c.rotate(o.tilt ?? -.1);
  const fl = Math.sin(t * 120 + seed);
  const wing = (a, A) => { c.save(); c.translate(-L * .02, -L * .06); c.rotate(-2.2 + a); c.fillStyle = rgba('#cfe0ea', A); c.strokeStyle = rgba('#6a7a84', A + .1); c.lineWidth = 1.2;
    ell(L * .3, 0, L * .32, L * .05); c.fill(); c.stroke(); c.restore(); };
  for (const k of [-1, 0, 1]) wing(.7 + fl * .6 + k * .4, .08);
  // длинные полосатые ноги
  for (let k = 0; k < 3; k++) for (const s of [0, 1]) {
    const hx = L * (.06 - k * .05), dx = [L * .5, L * .1, -L * .45][k] + (s ? L * .06 : 0), dy = o.land ? L * .55 : L * (.5 + k * .08);
    const wob = Math.sin(t * 2 + k + s) * L * .03;
    const knee = [hx + dx * .45, L * .02 - L * .25 + wob];
    const tip = [hx + dx, dy + wob * .5];
    const col = s ? '#2e2a26' : '#4a423a';
    seg([[hx, L * .04], knee, tip], L * .012, col);
    c.strokeStyle = 'rgba(240,235,220,.6)'; c.lineWidth = L * .012; c.setLineDash([L * .02, L * .04]); c.beginPath(); c.moveTo(knee[0], knee[1]); c.lineTo(tip[0], tip[1]); c.stroke(); c.setLineDash([]);
  }
  // брюшко (полное крови — красное, если o.full)
  c.save(); c.translate(-L * .08, L * .02); c.rotate(.25);
  ell(-L * .25, 0, L * .27, L * (o.full ? .09 : .06)); c.fillStyle = o.full ? '#7a1a18' : '#4a3e34'; c.fill();
  c.strokeStyle = 'rgba(230,225,210,.45)'; c.lineWidth = L * .008; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-L * (.05 + i * .07), -L * .06); c.lineTo(-L * (.05 + i * .07), L * .06); c.stroke(); }
  c.restore();
  blob(0, 0, L * .09, L * .08, 0, '#5a4a3c', { line: 1.2, sheen: .3 });
  blob(L * .11, L * .02, L * .045, L * .045, 0, '#2a2420', { sheen: .5 });
  const pr = o.pierce || 0;
  seg([[L * .15, L * .04], [L * (.42 + pr * .15), L * (.16 + pr * .02)]], L * .014, '#1a1612');
  seg([[L * .13, 0], [L * .25, -L * .08], [L * .3, -L * .04]], L * .01, '#3a3026');
  for (const k of [-1, 0, 1]) wing(.5 + fl * .6 + k * .4, .13);
  c.restore();
}

// ---------------------------------------------------------------- БОГОМОЛ (стоит, вид сбоку). y — опора, Hh — высота. o.turn 0..1 (голова к камере), o.strike 0..1
export function mantis(t, x, y, Hh, o = {}) {
  const c = c_(), f = o.facing || 1, G = '#6cb33e', Gd = '#3f7a24', line = Math.max(1.2, Hh * .006);
  c.save(); c.translate(x, y); c.scale(f, 1);
  const sway = Math.sin(t * .9) * .03 * (1 - (o.strike || 0));
  c.rotate(sway);
  // задние ноги
  for (const [hx, fx_] of [[-Hh * .05, -Hh * .35], [Hh * .02, Hh * .1]]) { const hip = [hx, -Hh * .38], ft = [fx_, 0]; seg([hip, ik(hip, ft, Hh * .25, Hh * .25, -1), ft], Hh * .018, Gd); }
  // брюшко
  c.save(); c.translate(-Hh * .02, -Hh * .38); c.rotate(-.3);
  ell(-Hh * .22, 0, Hh * .26, Hh * .055); c.fillStyle = G; c.fill(); c.lineWidth = line; c.strokeStyle = '#2a4a18'; c.stroke();
  c.restore();
  // переднеспинка вверх
  const st = o.strike || 0;
  c.save(); c.translate(0, -Hh * .4); c.rotate(-1.2 + st * .5);
  c.fillStyle = G; c.beginPath(); c.roundRect(0, -Hh * .03, Hh * .42, Hh * .06, Hh * .03); c.fill(); c.lineWidth = line; c.strokeStyle = '#2a4a18'; c.stroke();
  // голова-треугольник
  c.save(); c.translate(Hh * .44, 0); c.rotate(1.2 - st * .3);
  const tu = o.turn || 0;
  c.fillStyle = G; c.beginPath(); c.moveTo(-Hh * .06 * (1 - tu * .3), -Hh * .04); c.lineTo(Hh * .06, -Hh * .04); c.lineTo(Hh * .015 + tu * Hh * .02, Hh * .07); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#c9e58a'; ell(-Hh * .045 + tu * Hh * .02, -Hh * .035, Hh * .025, Hh * .03); c.fill(); ell(Hh * .05, -Hh * .035, Hh * .025 * (.4 + tu * .6), Hh * .03); c.fill();
  c.fillStyle = '#1a2a10'; ell(-Hh * .04 + tu * Hh * .025, -Hh * .03, Hh * .007, Hh * .007); c.fill(); ell(Hh * .052, -Hh * .03, Hh * .007, Hh * .007); c.fill();
  seg([[0, -Hh * .06], [-Hh * .05, -Hh * .2]], Hh * .006, Gd); seg([[Hh * .02, -Hh * .06], [Hh * .08, -Hh * .2]], Hh * .006, Gd);
  c.restore();
  // хватательные лапы
  c.save(); c.translate(Hh * .36, 0);
  const a1 = lerp(1.9, .2, st), a2 = lerp(-2.6, -.3, st);
  c.rotate(a1); c.fillStyle = G; c.beginPath(); c.roundRect(0, -Hh * .025, Hh * .2, Hh * .05, Hh * .02); c.fill(); c.stroke();
  c.translate(Hh * .2, 0); c.rotate(a2); c.beginPath(); c.roundRect(0, -Hh * .02, Hh * .18, Hh * .04, Hh * .02); c.fill(); c.stroke();
  c.fillStyle = '#2a4a18'; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(Hh * .03 * i, Hh * .02); c.lineTo(Hh * .03 * i + Hh * .008, Hh * .045); c.lineTo(Hh * .03 * i + Hh * .016, Hh * .02); c.fill(); }
  c.restore();
  c.restore();
  // средние ноги
  for (const [hx, fx_] of [[Hh * .08, Hh * .32]]) { const hip = [hx, -Hh * .46], ft = [fx_, 0]; seg([hip, ik(hip, ft, Hh * .28, Hh * .28, -1), ft], Hh * .018, G); }
  c.restore();
}

// ---------------------------------------------------------------- БАБОЧКА / МОТЫЛЁК (вид сверху-сбоку, взмахи). W_ — размах. o.kind 'monarch' | 'moth', o.tear 0..1 (оса рвёт)
export function butterfly(t, x, y, W_, o = {}) {
  const c = c_(), seed = o.seed || 4, flap = o.flap ?? Math.cos(t * (o.kind === 'moth' ? 9 : 4) + seed), k = .25 + .75 * Math.abs(flap);
  c.save(); c.translate(x, y); c.rotate(o.rot ?? Math.sin(t * .8 + seed) * .12);
  const tear = o.tear || 0;
  const wing = (s, up) => { c.save(); c.scale(s * k, 1); c.rotate(tear * s * .3);
    c.beginPath(); if (up) { c.moveTo(0, -W_ * .02); c.bezierCurveTo(W_ * .2, -W_ * .32, W_ * .5, -W_ * .3, W_ * .48, -W_ * .08); c.bezierCurveTo(W_ * .4, W_ * .02, W_ * .15, W_ * .02, 0, 0); }
    else { c.moveTo(0, 0); c.bezierCurveTo(W_ * .2, W_ * .05, W_ * .38, W_ * .12, W_ * .32, W_ * .28); c.bezierCurveTo(W_ * .2, W_ * .36, W_ * .06, W_ * .2, 0, W_ * .04); }
    c.closePath();
    if (o.kind === 'moth') { const g = c.createLinearGradient(0, 0, W_ * .5, 0); g.addColorStop(0, '#6a5a48'); g.addColorStop(1, '#a8967a'); c.fillStyle = g; c.fill();
      if (up) { c.fillStyle = '#2a2018'; ell(W_ * .28, -W_ * .14, W_ * .06, W_ * .05); c.fill(); c.fillStyle = '#d8c8a0'; ell(W_ * .28, -W_ * .14, W_ * .025, W_ * .02); c.fill(); } }
    else { c.fillStyle = '#ee7a12'; c.fill(); c.save(); c.clip(); c.strokeStyle = '#1a1008'; c.lineWidth = W_ * .012;
      for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(W_ * (.1 + i * .06), up ? -W_ * .2 : W_ * .1, W_ * (.2 + i * .07), up ? -W_ * (.3 - i * .05) : W_ * (.1 + i * .05)); c.stroke(); }
      c.lineWidth = W_ * .04; c.stroke(); c.restore(); }
    c.lineWidth = W_ * .012; c.strokeStyle = '#1a1008'; c.stroke();
    if (o.kind !== 'moth') { c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { ell(up ? W_ * (.3 + i * .03) : W_ * (.2 + i * .02), up ? -W_ * (.22 - i * .025) : W_ * (.2 + i * .012), W_ * .01, W_ * .01); c.fill(); } }
    c.restore(); };
  for (const s of [-1, 1]) { wing(s, 0); wing(s, 1); }
  c.fillStyle = o.kind === 'moth' ? '#5a4a38' : '#1a1008'; ell(0, W_ * .02, W_ * .025, W_ * .13); c.fill(); ell(0, -W_ * .1, W_ * .03, W_ * .03); c.fill();
  seg([[0, -W_ * .12], [-W_ * .06, -W_ * .26]], W_ * .008, '#1a1008'); seg([[0, -W_ * .12], [W_ * .06, -W_ * .26]], W_ * .008, '#1a1008');
  c.restore();
}

// ---------------------------------------------------------------- СВЕТЛЯКИ: рой над парком. n, область, k — яркость
export function fireflies(t, x0, y0, w, h, { n = 120, k = 1, seed = 5, size = 1 } = {}) {
  const c = c_();
  for (let i = 0; i < n; i++) {
    const px = x0 + (rnd(i, seed) * w + fbm1(t * .15 + i, seed) * 120) % w, py = y0 + rnd(i, seed + 1) * h + Math.sin(t * .6 + i) * 25;
    const on = Math.max(0, Math.sin(t * (1.2 + rnd(i, seed + 2)) + i * 2.3)) ** 3 * k, r = (6 + rnd(i, seed + 3) * 10) * size * (.4 + .6 * py / (y0 + h));
    if (on < .03) continue;
    glow(px, py, r * 4, '#d8ff6a', .5 * on); c.fillStyle = rgba('#f4ffb0', on); ell(px, py, r * .45, r * .45); c.fill();
  }
}
// светлячок крупно (рядом с героем). L — длина
export function firefly(t, x, y, L, o = {}) {
  const c = c_(), on = .5 + .5 * Math.sin(t * 2.2 + (o.seed || 0));
  glow(x - L * .25, y + L * .05, L * 1.6, '#d8ff6a', .55 * on);
  c.save(); c.translate(x, y); c.scale(o.facing || 1, 1);
  ell(-L * .25, L * .03, L * .2, L * .1); c.fillStyle = mixC('#9aa860', '#f6ffb8', on); c.fill();
  blob(0, 0, L * .14, L * .09, 0, '#2a2420', { sheen: .3 }); blob(L * .15, 0, L * .06, L * .06, 0, '#c8503a', {});
  c.fillStyle = 'rgba(200,210,190,.18)'; const fl = Math.sin(t * 70); ell(-L * .05, -L * .1 - fl * L * .05, L * .25, L * .07, -.3); c.fill();
  c.restore();
}

// ---------------------------------------------------------------- КОЛОННА МУРАВЬЁВ (тропа): n муравьёв идут от x0 к x1 по линии y (в перспективе — масштаб s(y))
// o: speed (px/с), L, carry: (i) => fn|null, gap, seed, dir ±1, crowdY — разброс по y (несколько рядов)
export function column(t, o = {}) {
  const L = o.L || 110, sp = o.speed || 120, gap = o.gap || L * 1.25, dir = o.dir || 1, x0 = o.x0 ?? -300, x1 = o.x1 ?? 2220, span = x1 - x0, rows = o.rows || 1;
  const items = [];
  for (let r = 0; r < rows; r++) {
    const n = Math.ceil(span / gap) + 2, y = o.y + (r - (rows - 1) / 2) * (o.rowGap || L * .25), s = o.sOf ? o.sOf(y) : 1, LL = L * s;
    for (let i = 0; i < n; i++) { const off = (t * sp * s + i * gap * s + rnd(i + r * 50, o.seed || 1) * gap * .5 * s) % (span + gap); const x = dir > 0 ? x0 + off : x1 - off;
      items.push([y, () => ant(t, x, y, LL * (.9 + rnd(i + r * 9, 7) * .2), { facing: dir, dist: t * sp * s + i * 37, seed: i + r * 13, carry: o.carry ? o.carry(i, r) : null, col: o.col })]); }
  }
  items.sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
}
