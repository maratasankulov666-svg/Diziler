// engine2 — космос для научных вставок: Солнце с кипящей поверхностью и выбросом плазмы, Земля с облаками,
// терминатором, магнитосферой и овалом сияния, линии электропередачи с наведённым током.
import { S, TAU, clamp, lerp, rnd, noise1, noise2, fbm1, ell, offscreen, rgba, mixC } from './core.js';
import { glow, stars, sparks } from './fx.js';

export function spaceBg(t, o = {}) {
  const c = S.c, { W, H } = S; const g = c.createRadialGradient(W * .3, H * .5, 50, W * .5, H * .5, W); g.addColorStop(0, '#0b0f24'); g.addColorStop(1, '#020309');
  c.fillStyle = g; c.fillRect(-2000, -2000, W + 4000, H + 4000); stars(t, -2000, -1500, W + 4000, H + 3000, { n: 700, a: .9, seed: 21 });
}
// Солнце: зернистая кипящая поверхность (грануляция), тёмное лимб-затемнение, корона, протуберанцы
let GRAN = null;
export function sun(t, x, y, r, o = {}) {
  const c = S.c;
  if (!GRAN) GRAN = offscreen(512, 512, g => { const id = g.createImageData(512, 512); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) {
    const v = .5 + .5 * (noise2(i * .06, j * .06, 3) * .6 + noise2(i * .17, j * .17, 5) * .4), p = (j * 512 + i) * 4; id.data[p] = 255; id.data[p + 1] = 120 + v * 110; id.data[p + 2] = 20 + v * 50; id.data[p + 3] = 255; } g.putImageData(id, 0, 0); });
  glow(x, y, r * 3.2, '#ff8a20', .5); glow(x, y, r * 1.8, '#ffd070', .6);
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU + noise1(t * .2 + i, 4) * .1, l = r * (1.08 + .25 * Math.max(0, noise1(t * .5 + i * 3, 7))); c.strokeStyle = `rgba(255,170,60,${.35})`; c.lineWidth = r * .03;
    c.beginPath(); c.moveTo(x + Math.cos(a) * r * .95, y + Math.sin(a) * r * .95); c.quadraticCurveTo(x + Math.cos(a + .05) * l * 1.1, y + Math.sin(a + .05) * l * 1.1, x + Math.cos(a + .12) * r * .96, y + Math.sin(a + .12) * r * .96); c.stroke(); }
  c.save(); ell(x, y, r, r); c.clip();
  c.translate(x, y); c.rotate(t * .03); const s = r * 2.4 / 512; c.scale(s, s); c.drawImage(GRAN, -256 + Math.sin(t * .2) * 20, -256); c.drawImage(GRAN, -256 - Math.cos(t * .17) * 20, -256 + 30 * Math.sin(t * .1)); c.restore();
  c.save(); ell(x, y, r, r); c.clip(); const lg = c.createRadialGradient(x, y, r * .2, x, y, r); lg.addColorStop(0, 'rgba(255,250,200,.35)'); lg.addColorStop(.75, 'rgba(255,120,20,0)'); lg.addColorStop(1, 'rgba(150,30,0,.75)'); c.fillStyle = lg; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
// Выброс плазмы (CME): расширяющееся облако-«пузырь» с волокнами от точки (x,y) в направлении ang; k — прогресс 0..1
export function cme(t, x, y, ang, dist, k, { r0 = 60, r1 = 600 } = {}) {
  if (k <= 0) return; const c = S.c; c.save(); c.translate(x, y); c.rotate(ang); c.globalCompositeOperation = 'lighter';
  const d = dist * k, R = lerp(r0, r1, k);
  for (let i = 0; i < 160; i++) {
    const a = (rnd(i, 3) - .5) * 2.2, rr = R * (.6 + .4 * rnd(i, 4)), px = d - R * .3 + Math.cos(a) * rr * .7 + noise1(t + i, 5) * 20, py = Math.sin(a) * rr;
    const s = 8 + rnd(i, 6) * 26; const g = c.createRadialGradient(px, py, 0, px, py, s); g.addColorStop(0, `rgba(255,${150 + rnd(i, 7) * 90},80,${.35 * (1 - k * .5)})`); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(px - s, py - s, s * 2, s * 2);
  }
  for (let i = 0; i < 18; i++) { const a = (rnd(i, 9) - .5) * 1.8; c.strokeStyle = `rgba(255,200,120,${.25 * (1 - k * .4)})`; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(d * .5, Math.sin(a) * R * .5 + noise1(t * .5 + i, 2) * 40, d - R * .2 + Math.cos(a) * R * .6, Math.sin(a) * R * .9); c.stroke(); }
  c.restore();
}
// Земля: океан, «материки» из шума, облака плывут, ночная сторона с огнями городов (cityLights 0..1), атмосфера
let EARTH = null;
export function earth(t, x, y, r, o = {}) {
  const c = S.c;
  if (!EARTH) EARTH = offscreen(1024, 512, g => { const id = g.createImageData(1024, 512); for (let j = 0; j < 512; j++) for (let i = 0; i < 1024; i++) {
    const lat = (j / 512 - .5) * Math.PI, n = noise2(i * .012, j * .012, 11) * .65 + noise2(i * .035, j * .035, 12) * .35, land = n > .08, ice = Math.abs(lat) > 1.2, p = (j * 1024 + i) * 4;
    const col = ice ? [235, 242, 250] : land ? (n > .3 ? [120, 110, 80] : [70, 120, 60]) : [20, 60 + n * 30, 130 + n * 40];
    id.data[p] = col[0]; id.data[p + 1] = col[1]; id.data[p + 2] = col[2]; id.data[p + 3] = 255; } g.putImageData(id, 0, 0); });
  glow(x, y, r * 1.35, '#4aa8ff', .45);
  c.save(); ell(x, y, r, r); c.clip();
  const off = ((t * (o.spin ?? 6)) % 1024 + 1024) % 1024, sc = r * 2 / 512; c.translate(x - r, y - r); c.scale(sc, sc); c.drawImage(EARTH, -off, 0); c.drawImage(EARTH, 1024 - off, 0); c.setTransform(1, 0, 0, 1, 0, 0); c.restore();
  c.save(); ell(x, y, r, r); c.clip();
  for (let i = 0; i < 40; i++) { const cx = x - r + ((rnd(i, 30) * r * 2.4 + t * 8) % (r * 2.4)), cy = y - r + rnd(i, 31) * r * 2, s = r * (.08 + rnd(i, 32) * .2); c.fillStyle = 'rgba(255,255,255,.35)'; ell(cx, cy, s * 1.8, s * .5); c.fill(); }
  const sh = c.createLinearGradient(x - r * (o.dayDir || 1), y, x + r * (o.dayDir || 1), y); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.55, 'rgba(0,4,15,.15)'); sh.addColorStop(.8, 'rgba(0,4,15,.8)'); sh.addColorStop(1, 'rgba(0,4,15,.92)');
  c.fillStyle = sh; c.fillRect(x - r, y - r, r * 2, r * 2);
  if (o.cityLights) for (let i = 0; i < 160; i++) { const a = rnd(i, 40), px = x + r * (.45 + .5 * a) * (o.dayDir || 1), py = y + (rnd(i, 41) - .5) * r * 1.5 * Math.sqrt(1 - a * .6); if (rnd(i, 42) > o.cityLights) continue; c.fillStyle = 'rgba(255,210,120,.9)'; c.fillRect(px, py, 2.5, 2.5); }
  c.restore();
  const at = c.createRadialGradient(x, y, r * .9, x, y, r * 1.06); at.addColorStop(0, 'rgba(90,170,255,0)'); at.addColorStop(.8, 'rgba(110,190,255,.45)'); at.addColorStop(1, 'rgba(110,190,255,0)'); c.fillStyle = at; ell(x, y, r * 1.06, r * 1.06); c.fill();
  // овал сияния над северным полюсом; spread — насколько опустился к югу
  if (o.aur) { const a = o.aur, sp = o.spread || 0; c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { c.strokeStyle = k ? `rgba(80,255,150,${.25 * a})` : `rgba(200,255,220,${.6 * a})`; c.lineWidth = r * (.03 + k * .05);
      c.beginPath(); c.ellipse(x, y - r * (.78 - sp * .45), r * (.42 + sp * .35), r * (.1 + sp * .08), 0, 0, TAU); c.stroke(); }
    c.restore(); }
}
// Магнитосфера: силовые линии, сжатые со стороны Солнца (squeeze 0..1) и вытянутые в хвост
export function magneto(t, x, y, r, squeeze = 0, a = .5) {
  const c = S.c; c.save(); c.globalCompositeOperation = 'lighter'; c.lineWidth = 2.5;
  for (let i = 1; i <= 6; i++) { const L = r * (1.4 + i * .45);
    for (const s of [-1, 1]) { c.strokeStyle = `rgba(120,190,255,${a * (1 - i * .1)})`; c.beginPath();
      for (let k = 0; k <= 60; k++) { const th = -Math.PI / 2 + (k / 60) * Math.PI, rr = L * Math.cos(th) ** 2 + r * .9, sq = s < 0 ? 1 - squeeze * .45 : 1 + squeeze * 1.2, px = x + s * Math.cos(th) * rr * sq, py = y + Math.sin(th) * rr * .9;
        k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); } }
  c.restore();
}
// Опора ЛЭП и провода; current 0..1 — по проводам бегут светящиеся импульсы наведённого тока
export function pylon(x, y, h, col = '#141820') {
  const c = S.c; c.strokeStyle = col; c.lineWidth = 6; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - h * .16, y); c.lineTo(x - h * .04, y - h); c.lineTo(x + h * .04, y - h); c.lineTo(x + h * .16, y); c.stroke();
  for (let k = 0; k < 5; k++) { const y0 = y - h * k / 5, y1 = y - h * (k + 1) / 5, w0 = lerp(.16, .04, k / 5) * h, w1 = lerp(.16, .04, (k + 1) / 5) * h; c.beginPath(); c.moveTo(x - w0, y0); c.lineTo(x + w1, y1); c.moveTo(x + w0, y0); c.lineTo(x - w1, y1); c.stroke(); }
  for (const yy of [.72, .88]) { c.beginPath(); c.moveTo(x - h * .26, y - h * yy); c.lineTo(x + h * .26, y - h * yy); c.stroke(); }
}
export function wires(t, pts, sag, current = 0, { col = '#0c0f14', seed = 1 } = {}) {
  const c = S.c;
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const pt = k => [lerp(x0, x1, k), lerp(y0, y1, k) + sag * 4 * k * (1 - k)];
    c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); c.stroke();
    if (current > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(120,220,255,${.35 * current})`; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); c.stroke(); c.restore();
      for (let k = 0; k < 4; k++) { const ph = ((t * .9 + k / 4 + i * .13 + seed * .07) % 1), [px, py] = pt(ph); glow(px, py, 40 * current, '#b8f0ff', .9 * current); } }
  }
}
