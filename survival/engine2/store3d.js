// engine2 — магазин в настоящей перспективе (2.5D): камера ездит по проходу, полки дают параллакс, а не «зум картинки».
// Мир в сантиметрах: X — поперёк прохода, Y — вверх от пола, Z — вдоль прохода. Камера: x, y (высота глаз), z, yaw, f (фокус), pitch.
// Полки — вертикальные плоскости с текстурой товаров (рисуются вертикальными полосками), пол — глянцевый, с отражениями ламп.
import { S, clamp, lerp, rnd, TAU, offscreen, rgba, mixC, shadeC, ell } from './core.js';
import { glow } from './fx.js';

export const AISLE = { half: 115, depth: 60, shelfH: 215, ceil: 430, len: 3200, lampY: 395, lampEvery: 320 };
export const cam = { x: 0, y: 160, z: -200, yaw: 0, f: 1100, pitch: 0 };
export function setCam(o) { Object.assign(cam, { x: 0, y: 160, z: -200, yaw: 0, f: 1100, pitch: 0 }, o); }
// мир -> камера
export function toCam(X, Y, Z) { const dx = X - cam.x, dz = Z - cam.z, cs = Math.cos(cam.yaw), sn = Math.sin(cam.yaw); return [dx * cs - dz * sn, Y - cam.y, dx * sn + dz * cs]; }
export function proj(X, Y, Z) { const [x, y, z] = toCam(X, Y, Z); return [S.W / 2 + cam.f * x / z, S.H / 2 + cam.pitch - cam.f * y / z, z]; }
const NEAR = 15;
// многоугольник в 3D с отсечением по ближней плоскости
export function poly3(pts) {
  const cp = pts.map(p => toCam(...p)), out = [];
  for (let i = 0; i < cp.length; i++) { const a = cp[i], b = cp[(i + 1) % cp.length];
    if (a[2] >= NEAR) out.push(a);
    if ((a[2] >= NEAR) !== (b[2] >= NEAR)) { const k = (NEAR - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k), NEAR]); } }
  const c = S.c; c.beginPath(); out.forEach((p, i) => { const sx = S.W / 2 + cam.f * p[0] / p[2], sy = S.H / 2 + cam.pitch - cam.f * p[1] / p[2]; i ? c.lineTo(sx, sy) : c.moveTo(sx, sy); }); c.closePath();
  return out.length > 2;
}

// ---------- текстуры полок (2 px на см) ----------
const PX = 3;
const PALS = [['#c8312b', '#f2e6c8'], ['#2f6fb5', '#fff'], ['#e8a91f', '#3a2a1a'], ['#3c8a3a', '#f6f0d0'], ['#7b2f86', '#ffd'], ['#e2622a', '#fff'], ['#1f3c66', '#f0c040'], ['#b0262c', '#ffe08a']];
function canRow(g, x0, x1, base, h, seed, { r = 9, pal = null } = {}) {   // ряд консервных банок: цилиндр, этикетка, обод, блик
  const w = r * 2 * PX + 2; let i = 0;
  for (let x = x0 + 3; x + w < x1; x += w, i++) {
    if (rnd(i, seed + 99) < (g.__empty || 0)) continue;
    const P = pal || PALS[Math.floor(rnd(Math.floor(i / 4), seed) * PALS.length)], hh = h * PX, y = base - hh;
    const cg = g.createLinearGradient(x, 0, x + w - 2, 0); cg.addColorStop(0, '#5a5f66'); cg.addColorStop(.3, '#d8dde2'); cg.addColorStop(.55, '#f4f6f8'); cg.addColorStop(1, '#4a4f56');
    g.fillStyle = cg; g.fillRect(x, y, w - 2, hh);
    const lg = g.createLinearGradient(x, 0, x + w - 2, 0); lg.addColorStop(0, shadeC(P[0], -.45)); lg.addColorStop(.35, shadeC(P[0], .15)); lg.addColorStop(1, shadeC(P[0], -.55));
    g.fillStyle = lg; g.fillRect(x, y + hh * .18, w - 2, hh * .64);
    g.fillStyle = P[1]; g.globalAlpha = .85; g.fillRect(x + w * .22, y + hh * .38, w * .5, hh * .2); g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + w * .3, y + 2, 2, hh - 4);
    g.strokeStyle = 'rgba(20,20,25,.55)'; g.lineWidth = 1.5; g.strokeRect(x, y, w - 2, hh);
  }
}
function boxRow(g, x0, x1, base, seed) {   // коробки (крупы, макароны): разные размеры, логотип-плашка, тень сбоку
  let x = x0 + 3, i = 0;
  while (x < x1 - 30) { const w = (22 + rnd(i, seed) * 16) * PX, h = (30 + rnd(i, seed + 1) * 12) * PX, P = PALS[Math.floor(rnd(i, seed + 2) * PALS.length)];
    if (x + w > x1) break; if (rnd(i, seed + 99) >= (g.__empty || 0)) { const y = base - h;
      const bg = g.createLinearGradient(x, 0, x + w, 0); bg.addColorStop(0, shadeC(P[0], .12)); bg.addColorStop(.8, P[0]); bg.addColorStop(1, shadeC(P[0], -.5));
      g.fillStyle = bg; g.fillRect(x, y, w - 3, h); g.fillStyle = P[1]; g.beginPath(); g.ellipse(x + w * .48, y + h * .35, w * .3, h * .12, 0, 0, TAU); g.fill();
      g.fillStyle = shadeC(P[0], -.3); g.fillRect(x + w * .15, y + h * .6, w * .6, h * .1);
      g.strokeStyle = 'rgba(15,15,20,.5)'; g.lineWidth = 1.5; g.strokeRect(x, y, w - 3, h); }
    x += w; i++; }
}
function bottleRow(g, x0, x1, base, seed, big = false) {   // вода: прозрачные бутыли с голубой этикеткой и бликами
  const w = (big ? 24 : 14) * PX; let i = 0;
  for (let x = x0 + 4; x + w < x1; x += w + 2, i++) { if (rnd(i, seed + 99) < (g.__empty || 0)) continue;
    const h = (big ? 46 : 30) * PX, y = base - h;
    g.fillStyle = 'rgba(150,200,235,.55)'; g.beginPath(); g.roundRect(x, y + h * .18, w, h * .82, 6); g.fill();
    g.beginPath(); g.roundRect(x + w * .3, y, w * .4, h * .2, 3); g.fill(); g.fillStyle = '#2a6fd0'; g.fillRect(x + w * .35, y - 4, w * .3, 7);
    g.fillStyle = '#e8f4ff'; g.fillRect(x, y + h * .45, w, h * .18); g.fillStyle = '#2f86d8'; g.fillRect(x + w * .1, y + h * .49, w * .8, h * .07);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x + w * .18, y + h * .22, 3, h * .7);
    g.strokeStyle = 'rgba(40,70,100,.5)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x, y + h * .18, w, h * .82, 6); g.stroke(); }
}
// Секция стеллажа: стойки, полки с ценниками, товары, тени под полками. kind: cans | boxes | water | mixed. empty 0..1 — сколько разобрано.
export function shelfTex(kind, seed = 1, empty = 0) {
  const Wd = 600 * PX, Hd = AISLE.shelfH * PX;
  return offscreen(Wd, Hd, g => {
    g.__empty = empty;
    const bk = g.createLinearGradient(0, 0, 0, Hd); bk.addColorStop(0, '#3b4350'); bk.addColorStop(1, '#2a303a'); g.fillStyle = bk; g.fillRect(0, 0, Wd, Hd);  // задняя перфопанель
    g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 10; y < Hd; y += 16) for (let x = 8 + (y / 16 % 2) * 8; x < Wd; x += 16) g.fillRect(x, y, 3, 3);
    const levels = [205, 160, 118, 76, 34, 4].map(v => (AISLE.shelfH - v) * PX);   // y полок (сверху вниз)
    for (let s = 1; s < levels.length; s++) {
      const top = levels[s - 1] + 8, base = levels[s] - 2, sd = seed * 31 + s * 7;
      const k = kind === 'mixed' ? ['cans', 'boxes', 'cans', 'water', 'boxes'][s - 1] : kind;
      for (let seg = 0; seg < 5; seg++) { const x0 = seg * 120 * PX + 10, x1 = (seg + 1) * 120 * PX - 10;
        if (k === 'cans') { canRow(g, x0, x1, base, 13 + rnd(seg, sd) * 4, sd + seg); if (base - top > 60 * PX && rnd(seg, sd + 3) > .3) canRow(g, x0 + 10, x1, base - 18 * PX, 12, sd + seg + 50); }
        else if (k === 'boxes') boxRow(g, x0, x1, base, sd + seg);
        else bottleRow(g, x0, x1, base, sd + seg, s >= 4); }
      const sh = g.createLinearGradient(0, top - 8, 0, top + 40); sh.addColorStop(0, 'rgba(0,0,0,.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, top - 8, Wd, 48);   // тень под полкой
    }
    for (let s = 0; s < levels.length; s++) {   // кромки полок с ценниками
      const y = levels[s]; const lg = g.createLinearGradient(0, y - 2, 0, y + 14); lg.addColorStop(0, '#dfe3e8'); lg.addColorStop(1, '#8d949e'); g.fillStyle = lg; g.fillRect(0, y - 2, Wd, 16);
      for (let x = 30; x < Wd; x += 90 + rnd(x, s) * 60) { g.fillStyle = rnd(x, s + 4) > .8 ? '#ffd23f' : '#ffffff'; g.fillRect(x, y + 1, 38, 11); g.fillStyle = '#c62828'; g.fillRect(x + 4, y + 4, 14, 4); } }
    for (let x = 0; x <= Wd; x += 120 * PX) { const ug = g.createLinearGradient(x - 9, 0, x + 9, 0); ug.addColorStop(0, '#596270'); ug.addColorStop(.5, '#9aa3ae'); ug.addColorStop(1, '#3a414c'); g.fillStyle = ug; g.fillRect(x - 9, 0, 18, Hd); }
    g.fillStyle = '#1c2027'; g.fillRect(0, Hd - 10, Wd, 10);
  });
}

// ---------- сцена прохода ----------
// o: tex — [левые секции], texR — [правые], light(i) — яркость лампы i (0..1), amb — общая подсветка, floorTint
export function drawAisle(t, o) {
  const c = S.c, { W, H } = S, A = AISLE, lamps = Math.ceil(A.len / A.lampEvery);
  const lampL = i => o.light ? o.light(i, t) : 1;
  const lightAt = z => { let s = o.amb ?? .12; for (let i = 0; i < lamps; i++) { const dz = z - (i + .5) * A.lampEvery; s += lampL(i) * .95 * Math.exp(-dz * dz / (2 * 260 * 260)); } return clamp(s, 0, 1.15); };
  // потолок и дальняя стена
  c.fillStyle = '#0d1016'; c.fillRect(0, 0, W, H);
  const ceilC = mixC('#1a1e26', '#5b6270', clamp(lightAt(cam.z + 600)));
  if (poly3([[-A.half - 400, A.ceil, -400], [A.half + 400, A.ceil, -400], [A.half + 400, A.ceil, A.len + 300], [-A.half - 400, A.ceil, A.len + 300]])) { c.fillStyle = ceilC; c.fill(); }
  // балки и воздуховоды на потолке
  for (let z = 0; z < A.len + 300; z += 160) if (poly3([[-A.half - 400, A.ceil - 2, z], [A.half + 400, A.ceil - 2, z], [A.half + 400, A.ceil - 14, z + 10], [-A.half - 400, A.ceil - 14, z + 10]])) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fill(); }
  if (poly3([[-A.half - 400, 0, A.len + 300], [A.half + 400, 0, A.len + 300], [A.half + 400, A.ceil, A.len + 300], [-A.half - 400, A.ceil, A.len + 300]])) {
    const fl = lightAt(A.len); c.fillStyle = mixC('#20242c', '#8a8f86', fl * .8); c.fill(); }
  // дальний конец: холодильники у задней стены (светятся, если есть свет)
  for (let k = -3; k <= 3; k++) { const x0 = k * 90 - 40; if (poly3([[x0, 10, A.len + 295], [x0 + 80, 10, A.len + 295], [x0 + 80, 200, A.len + 295], [x0, 200, A.len + 295]])) {
    const fr = o.fridge ?? 1; c.fillStyle = mixC('#1b2430', '#bfe6ff', fr * .8); c.fill(); c.strokeStyle = '#11151c'; c.lineWidth = 2; c.stroke(); } }
  // пол
  const flc = lightAt(cam.z + 400);
  if (poly3([[-A.half - 400, 0, -400], [A.half + 400, 0, -400], [A.half + 400, 0, A.len + 300], [-A.half - 400, 0, A.len + 300]])) {
    const [, hy] = proj(0, 0, A.len + 300); const g = c.createLinearGradient(0, hy, 0, H);
    g.addColorStop(0, mixC('#1a1d22', '#b9b5aa', flc * .75)); g.addColorStop(1, mixC('#121418', '#d8d4c8', flc * .85)); c.fillStyle = g; c.fill(); }
  c.save(); c.strokeStyle = `rgba(0,0,0,${.12 + .1 * flc})`; c.lineWidth = 1.5;    // плитка
  for (let z = 0; z < A.len + 300; z += 60) { const a = proj(-A.half, 0, z), b = proj(A.half, 0, z); if (a[2] > NEAR && b[2] > NEAR) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
  for (let x = -A.half; x <= A.half; x += 60) { const z0 = Math.max(cam.z + NEAR + 5, -400); const a = proj(x, 0, z0), b = proj(x, 0, A.len + 300); if (a[2] > NEAR) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
  c.restore();
  // отражения ламп на глянцевом полу (размытые, вытянутые)
  for (let i = 0; i < lamps; i++) { const L = lampL(i); if (L < .05) continue; const z = (i + .5) * A.lampEvery, p = proj(0, -A.lampY * .55, z); if (p[2] < NEAR) continue;
    const r = cam.f * 120 / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(.55, 1.6); glow(0, 0, r, '#eef4ff', .28 * L); c.restore(); }
  // полки: левая и правая стенки прохода (полосками, дальние первыми)
  const side = (sx, texs) => {
    const zs = []; for (let z = A.len; z > -400; z -= 25) zs.push(z);
    if (cam.yaw < -.3 || cam.yaw > .3) zs.reverse();
    for (const z of zs) { const z1 = z - 25;
      const a0 = proj(sx, A.shelfH, z), a1 = proj(sx, A.shelfH, z1), b1 = proj(sx, 0, z1); if (a0[2] < NEAR || a1[2] < NEAR) continue;
      const sec = Math.floor((z1 + 400) / 600), tex = texs[((sec % texs.length) + texs.length) % texs.length], u0 = (((z1 + 400) % 600) + 600) % 600 * PX, sw = 25 * PX;
      c.save(); c.transform((a0[0] - a1[0]) / sw, (a0[1] - a1[1]) / sw, 0, (b1[1] - a1[1]) / (A.shelfH * PX), a1[0], a1[1]);
      c.drawImage(tex, Math.min(u0, 600 * PX - sw - 1), 0, sw + .8, A.shelfH * PX, 0, 0, sw + .8, A.shelfH * PX);
      const dk = 1 - lightAt(z - 12); if (dk > 0) { c.fillStyle = `rgba(6,8,14,${clamp(dk * .97)})`; c.fillRect(0, 0, sw + .8, A.shelfH * PX); }
      c.restore();
      // верх стеллажа (тёмная крышка с коробками запаса)
      if (poly3([[sx, A.shelfH, z], [sx, A.shelfH, z1], [sx + Math.sign(sx) * A.depth, A.shelfH, z1], [sx + Math.sign(sx) * A.depth, A.shelfH, z]])) { c.fillStyle = mixC('#15181e', '#6b7280', lightAt(z) * .7); c.fill(); }
    }
    // за стеллажом: ящики запаса сверху
    for (let z = 40; z < A.len; z += 150) { const h = 30 + rnd(z, sx) * 35, x0 = sx + Math.sign(sx) * 8, x1 = sx + Math.sign(sx) * 50;
      if (poly3([[x0, A.shelfH, z], [x0, A.shelfH, z + 100], [x0, A.shelfH + h, z + 100], [x0, A.shelfH + h, z]])) { c.fillStyle = mixC('#2a2118', '#c49a62', lightAt(z) * .85); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5; c.stroke(); } }
  };
  side(-A.half, o.tex || []); side(A.half, o.texR || o.tex || []);
  // лампы (светящиеся панели) и висящий указатель
  for (let i = 0; i < lamps; i++) { const z = (i + .5) * A.lampEvery, L = lampL(i);
    if (poly3([[-18, A.lampY, z - 120], [18, A.lampY, z - 120], [18, A.lampY, z + 120], [-18, A.lampY, z + 120]])) { c.fillStyle = mixC('#2a2f38', '#f6fbff', L); c.fill(); c.strokeStyle = '#0c0e12'; c.lineWidth = 2; c.stroke(); }
    const p = proj(0, A.lampY, z); if (p[2] > NEAR && L > .05) glow(p[0], p[1], cam.f * 260 / p[2], '#e8f2ff', .35 * L); }
  if (o.sign) { const z = o.sign.z || 700, p = proj(0, 330, z); if (p[2] > NEAR) { const s = cam.f / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(s, s);
    c.strokeStyle = '#555'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-50, -26); c.lineTo(-50, -100); c.moveTo(50, -26); c.lineTo(50, -100); c.stroke();
    c.fillStyle = mixC('#0f2a4a', '#1f5fa8', lightAt(z)); c.beginPath(); c.roundRect(-95, -28, 190, 56, 6); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
    c.fillStyle = mixC('#555555', '#ffffff', lightAt(z)); c.font = '30px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.sign.text, 0, 2); c.restore(); } }
  return { lightAt };
}
