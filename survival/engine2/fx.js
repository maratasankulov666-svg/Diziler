// engine2 — свет, материалы, частицы, камера, переходы. Основа — Born Wild (lib/10-physics, 20-materials, 00-core),
// плюс то, чего нет у животных: огонь, дым, искры, стекло, северное сияние, звёзды, фонарь с лучом и пылью, темнота со светом.
import { S, TAU, clamp, lerp, smooth, eIO, eOut, rnd, noise1, fbm1, noise2, ballistic, ell, additive, offscreen, rgba, shadeC, mixC } from './core.js';

// ---------- объёмная заливка (как shade() у Born Wild) ----------
export function shade(pathFn, base, { bbox, lx = -.6, ly = -.8, dark = -.45, light = .3, bounce = null, rim = 0, rimC = '#fff2d0', spec = .3, line = 3, lineC = null } = {}) {
  const c = S.c, [x, y, w, h] = bbox, cx = x + w / 2, cy = y + h / 2, R = Math.max(w, h) / 2;
  c.save(); pathFn(); c.fillStyle = base; c.fill();
  c.save(); pathFn(); c.clip();
  const g = c.createLinearGradient(cx + lx * R, cy + ly * R, cx - lx * R, cy - ly * R);
  g.addColorStop(0, rgba(shadeC(base, light), .85)); g.addColorStop(.45, rgba(base, 0)); g.addColorStop(1, rgba(shadeC(base, dark), .95));
  c.fillStyle = g; c.fillRect(x - 10, y - 10, w + 20, h + 20);
  if (bounce) { const b = c.createLinearGradient(0, y + h, 0, y + h * .55); b.addColorStop(0, rgba(bounce, .4)); b.addColorStop(1, rgba(bounce, 0)); c.fillStyle = b; c.fillRect(x - 10, y - 10, w + 20, h + 20); }
  if (rim > 0) { c.globalCompositeOperation = 'lighter'; pathFn(); c.lineWidth = Math.max(3, R * .12); c.strokeStyle = rgba(rimC, rim * .5); c.translate(lx * R * .08, ly * R * .08); c.stroke(); }
  c.restore();
  if (spec > 0) { const sx = cx + lx * R * .45, sy = cy + ly * R * .45; c.save(); pathFn(); c.clip(); c.globalCompositeOperation = 'lighter';
    const s = c.createRadialGradient(sx, sy, 0, sx, sy, R * .5); s.addColorStop(0, `rgba(255,255,255,${spec})`); s.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = s; c.fillRect(x - 10, y - 10, w + 20, h + 20); c.restore(); }
  if (line) { pathFn(); c.lineJoin = 'round'; c.lineWidth = line; c.strokeStyle = lineC || shadeC(base, -.75); c.stroke(); }
  c.restore();
}
export function glow(x, y, r, color = '#ffffff', a = 1) {
  if (a <= 0 || r <= 0) return; const c = S.c;
  additive(() => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(color, Math.min(1, a))); g.addColorStop(.25, rgba(color, Math.min(1, a) * .4)); g.addColorStop(1, rgba(color, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); });
}
// Контактная тень (обязательна у всего, что стоит/лежит): чем выше lift, тем шире и бледнее
export function contactShadow(x, y, w, lift = 0, a = .4) {
  const c = S.c, k = 1 / (1 + lift / 120), rw = w * (1 + lift / 300) * .5;
  c.save(); c.translate(x, y); c.scale(1, .22);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rw); g.addColorStop(0, `rgba(5,8,15,${a * k})`); g.addColorStop(.6, `rgba(5,8,15,${a * k * .55})`); g.addColorStop(1, 'rgba(5,8,15,0)');
  c.fillStyle = g; c.fillRect(-rw, -rw, rw * 2, rw * 2); c.restore();
}

// ---------- пыль / облака частиц (puff из Born Wild, воздух: быстро оседает) ----------
export function puff(t, t0, x, y, { n = 16, spread = 260, up = .7, life = 1.4, size = 16, color = '170,160,150', a = .45, drag = 3, g = 90, seed = 1, dir = 0, cone = Math.PI } = {}) {
  const x0 = t - t0; if (x0 < 0 || x0 > life) return; const c = S.c;
  c.save();
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + dir + (rnd(i, seed) - .5) * cone, sp = spread * (.35 + rnd(i, seed + 1) * .9);
    const k = (1 - Math.exp(-drag * x0)) / drag, px = x + Math.cos(ang) * sp * k, py = Math.min(y, y + Math.sin(ang) * sp * up * k) + g * x0 * x0 * .2;
    const r = size * (.5 + rnd(i, seed + 2)) * (1 + x0 * 1.8), al = a * (1 - x0 / life) ** 1.4;
    const gr = c.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, `rgba(${color},${al})`); gr.addColorStop(1, `rgba(${color},0)`);
    c.fillStyle = gr; c.fillRect(px - r, py - r, r * 2, r * 2);
  }
  c.restore();
}
// Пылинки в воздухе (видны только в свете): плавают, медленно опускаются
export function motes(t, x0, y0, w, h, { n = 60, a = .5, seed = 3, size = 2.2, inLight = null } = {}) {
  const c = S.c; c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const px = x0 + ((rnd(i, seed) * w + fbm1(t * .15 + i, seed) * 80 + t * 6) % w + w) % w, py = y0 + ((rnd(i, seed + 1) * h + t * (4 + rnd(i, seed + 2) * 8) + fbm1(t * .12 + i * 3, seed + 4) * 50) % h + h) % h;
    let k = a * (.4 + .6 * rnd(i, seed + 3)) * (.6 + .4 * Math.sin(t * 2 + i));
    if (inLight) k *= inLight(px, py); if (k < .02) continue;
    const r = size * (.6 + rnd(i, seed + 5) * 1.4); c.fillStyle = `rgba(255,245,215,${k})`; ell(px, py, r, r); c.fill();
  }
  c.restore();
}

// ---------- луч фонаря (объёмный свет) ----------
// origin, angle — направление, len, half — полуугол. Мягкие края, яркость падает с расстоянием, внутри — пылинки.
export function beam(t, x, y, ang, len, half, { a = .5, color = '255,236,180', motesN = 70, seed = 9 } = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(ang); c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 4; k++) {                                     // 4 слоя разной ширины = мягкий край
    const hh = half * (1 - k * .2), al = a * (.18 + k * .07);
    const g = c.createLinearGradient(0, 0, len, 0); g.addColorStop(0, `rgba(${color},${al})`); g.addColorStop(.5, `rgba(${color},${al * .45})`); g.addColorStop(1, `rgba(${color},0)`);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -4); c.lineTo(len, -Math.tan(hh) * len); c.lineTo(len, Math.tan(hh) * len); c.lineTo(0, 4); c.closePath(); c.fill();
  }
  for (let i = 0; i < motesN; i++) {                                // пылинки в луче
    const d = ((rnd(i, seed) * len * .95 + t * (10 + rnd(i, seed + 1) * 25)) % len), off = (rnd(i, seed + 2) * 2 - 1) * Math.tan(half) * d * .9 + fbm1(t * .3 + i, seed) * 10;
    const k = a * (1 - d / len) * (.5 + .5 * Math.sin(t * 3 + i * 1.7)); c.fillStyle = `rgba(255,248,225,${k})`; ell(d, off, 1.6 + rnd(i, seed + 3) * 2, 1.6 + rnd(i, seed + 3) * 2); c.fill();
  }
  c.restore();
}

// ---------- темнота со светом ----------
// level 0..1 — насколько темно; lights: [{x,y,r,a}] (круглые) и [{cone:[x,y,ang,len,half],a}] — «вырезаются» из темноты
let DK = null;
export function darkness(level, lights = [], color = '4,7,18') {
  if (level <= 0) return; const { W, H } = S;
  if (!DK) DK = offscreen(W, H, () => {}); const d = DK.getContext('2d');
  d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.fillStyle = `rgba(${color},${level})`; d.fillRect(0, 0, W, H);
  d.globalCompositeOperation = 'destination-out';
  for (const L of lights) {
    if (L.cone) { const [x, y, ang, len, half] = L.cone; d.save(); d.translate(x, y); d.rotate(ang);
      const g = d.createRadialGradient(0, 0, 0, 0, 0, len); g.addColorStop(0, `rgba(0,0,0,${L.a})`); g.addColorStop(.7, `rgba(0,0,0,${L.a * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g; for (let k = 0; k < 3; k++) { const hh = half * (1.25 - k * .25); d.globalAlpha = .45; d.beginPath(); d.moveTo(0, 0); d.lineTo(len, -Math.tan(hh) * len); d.lineTo(len, Math.tan(hh) * len); d.closePath(); d.fill(); } d.restore(); d.globalAlpha = 1; }
    else { const g = d.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r); g.addColorStop(0, `rgba(0,0,0,${L.a})`); g.addColorStop(.5, `rgba(0,0,0,${L.a * .55})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2); }
  }
  S.c.drawImage(DK, 0, 0);
}

// ---------- огонь ----------
// Язык пламени: контур из шума (колышется, вытягивается вверх), 3 слоя (красный край -> оранжевый -> белёсое ядро) + свечение.
function tongue(t, x, y, w, h, seed) {
  const c = S.c, n = 14, L = [], Rr = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, sway = noise1(t * 2.2 - k * 2.5, seed) * w * .7 * k * k + noise1(t * 5 - k * 4, seed + 4) * w * .15 * k;
    const half = w * .5 * Math.sin(Math.PI * Math.min(1, .15 + k * .95)) * (1 - k * .55) * (1 + .25 * noise1(t * 6 + k * 3, seed + 9));
    L.push([x + sway - half, y - k * h]); Rr.push([x + sway + half, y - k * h]);
  }
  c.beginPath(); c.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i <= n; i++) c.lineTo(L[i][0], L[i][1]);
  for (let i = n; i >= 0; i--) c.lineTo(Rr[i][0], Rr[i][1]); c.closePath();
}
export function fire(t, x, y, w, h, { n = 7, seed = 1, k = 1, smoke = true, embers = true, light = 1 } = {}) {
  if (k <= .01) return; const c = S.c; h *= k; w *= Math.sqrt(k);
  const fl = .85 + .15 * fbm1(t * 7, seed);
  if (smoke) fireSmoke(t, x, y - h * .9, w, h, seed, k);
  glow(x, y - h * .35, (w + h) * 1.1 * light, '#ff6a1a', .55 * fl * k);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let layer = 0; layer < 3; layer++) {
    const col = ['rgba(225,60,15,.55)', 'rgba(255,150,30,.6)', 'rgba(255,240,170,.7)'][layer], sc = [1, .72, .42][layer];
    for (let i = 0; i < n; i++) {
      const fx = x + (rnd(i, seed) - .5) * w * .8, ph = noise1(t * 1.6 + i * 3.1, seed + i) * .3;
      const th = h * (.45 + .55 * rnd(i, seed + 2)) * (1 + ph) * sc * (1 - Math.abs(fx - x) / w * .9);
      c.fillStyle = col; tongue(t + i * .37, fx, y, w * .32 * sc * (1 + rnd(i, seed + 5) * .5), th, seed * 13 + i); c.fill();
    }
  }
  // отрывающиеся «капли» пламени
  for (let i = 0; i < n * 2; i++) {
    const P = .55 + rnd(i, seed + 7) * .5, ph = ((t / P + rnd(i, seed + 8)) % 1), fx = x + (rnd(i, seed + 9) - .5) * w * .6 + noise1(t * 2 + i, seed) * w * .2;
    const fy = y - h * (.55 + ph * .7), r = Math.min(w * .07, 16) * (1 - ph) * (.6 + rnd(i, seed + 10));
    c.fillStyle = `rgba(255,${Math.round(200 - ph * 120)},60,${.7 * (1 - ph)})`; ell(fx, fy, r, r * 1.4); c.fill();
  }
  c.restore();
  if (embers) fireEmbers(t, x, y - h * .5, w, h * 2.6, seed, k);
}
function fireSmoke(t, x, y, w, h, seed, k) {
  const c = S.c; c.save();
  for (let i = 0; i < 16; i++) {
    const P = 3.2 + rnd(i, seed + 20) * 1.5, ph = ((t / P + rnd(i, seed + 21)) % 1), drift = ph * h * 1.6;
    const px = x + (rnd(i, seed + 22) - .5) * w * .7 + noise1(t * .4 + i, seed + 3) * w * .4 * ph + ph * w * .35, py = y - drift * 1.4;
    const r = w * (.25 + ph * .9) * (.7 + rnd(i, seed + 23) * .6), a = .42 * Math.sin(Math.PI * Math.min(1, ph * 1.3)) * k;
    const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(28,24,26,${a})`); g.addColorStop(.6, `rgba(40,34,36,${a * .6})`); g.addColorStop(1, 'rgba(40,34,36,0)');
    c.fillStyle = g; c.fillRect(px - r, py - r, r * 2, r * 2);
  }
  c.restore();
}
function fireEmbers(t, x, y, w, h, seed, k) {
  const c = S.c; c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) {
    const P = 1.6 + rnd(i, seed + 30) * 2.2, ph = ((t / P + rnd(i, seed + 31)) % 1);
    const px = x + (rnd(i, seed + 32) - .5) * w + noise1(t * 1.3 + i * 2, seed + 33) * 60 * ph + ph * 40, py = y - ph * h;
    const a = (1 - ph) * (.5 + .5 * Math.sin(t * 20 + i * 3)) * k, r = 1.5 + rnd(i, seed + 34) * 2.5;
    c.fillStyle = `rgba(255,${Math.round(190 - ph * 100)},80,${a})`; ell(px, py, r, r); c.fill();
  }
  c.restore();
}
// мерцание света от огня (множитель для освещения окружения)
export const fireFlicker = (t, seed = 1) => .82 + .18 * fbm1(t * 6, seed) + .06 * noise1(t * 17, seed + 2);

// ---------- искры: разлетаются по баллистике, отскакивают от пола, остывают (белый -> оранжевый -> тёмный) ----------
export function sparks(t, t0, x, y, { n = 40, speed = 900, floor = 1e9, g = 2200, life = 1.6, seed = 5, dir = -Math.PI / 2, cone = TAU } = {}) {
  const x0 = t - t0; if (x0 < 0 || x0 > life + .5) return; const c = S.c;
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const L = life * (.4 + .6 * rnd(i, seed + 1)); if (x0 > L) continue;
    const ang = dir + (rnd(i, seed) - .5) * cone, sp = speed * (.3 + .7 * rnd(i, seed + 2)), v = [Math.cos(ang) * sp, Math.sin(ang) * sp];
    const p = ballistic(t, t0, [x, y], v, { g, groundY: floor, bounce: .4, drag: 1.2, fric: .7 }), q = ballistic(t - .025, t0, [x, y], v, { g, groundY: floor, bounce: .4, drag: 1.2, fric: .7 });
    const heat = 1 - x0 / L, col = heat > .6 ? '255,250,220' : heat > .3 ? '255,200,90' : '255,120,40';
    c.strokeStyle = `rgba(${col},${Math.min(1, heat * 1.6)})`; c.lineWidth = 2 + heat * 2.5; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(p.x + (p.x - q.x) * .2, p.y + (p.y - q.y) * .2); c.stroke();
  }
  c.restore();
  if (x0 < .12) { glow(x, y, 420, '#fff6d0', 1 - x0 / .12); }
}
// осколки стекла: треугольники падают, вращаются, звенят об пол и остаются лежать с бликом
export function shards(t, t0, x, y, { n = 14, floor = 1e9, seed = 7, size = 14, spread = 400 } = {}) {
  if (t < t0) return; const c = S.c;
  for (let i = 0; i < n; i++) {
    const v = [(rnd(i, seed) - .5) * spread, -rnd(i, seed + 1) * 200], p = ballistic(t, t0, [x + (rnd(i, seed + 2) - .5) * 40, y], v, { g: 2600, groundY: floor - 3, bounce: .25, spin: (rnd(i, seed + 3) - .5) * 30, fric: .5 });
    const s = size * (.5 + rnd(i, seed + 4)); c.save(); c.translate(p.x, p.y); c.rotate(p.rot); if (p.onGround) c.scale(1, .45);
    c.fillStyle = 'rgba(210,235,255,.55)'; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-s, s * .4); c.lineTo(s * .2, -s); c.lineTo(s * .8, s * .6); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
}

// ---------- небо: звёзды и северное сияние ----------
export function stars(t, x0, y0, w, h, { n = 260, a = 1, seed = 11 } = {}) {
  const c = S.c; c.save();
  for (let i = 0; i < n; i++) { const x = x0 + rnd(i, seed) * w, y = y0 + Math.pow(rnd(i, seed + 1), 1.3) * h, m = rnd(i, seed + 2);
    const tw = .55 + .45 * Math.sin(t * (1 + m * 3) + i * 7), r = m > .97 ? 2.4 : m > .85 ? 1.6 : 1;
    c.fillStyle = `rgba(235,240,255,${a * tw * (.35 + .65 * m)})`; ell(x, y, r, r); c.fill();
    if (m > .985) glow(x, y, 14, '#dfe8ff', .4 * a * tw);
  }
  c.restore();
}
// Спрайт луча сияния: снизу ярко-зелёная кромка, выше — зелёный, сверху — пурпурно-красный, прозрачный край.
const AUR = offscreen(4, 512, g => {
  const gr = g.createLinearGradient(0, 512, 0, 0);
  gr.addColorStop(0, 'rgba(160,255,190,0)'); gr.addColorStop(.03, 'rgba(200,255,215,1)'); gr.addColorStop(.1, 'rgba(70,255,140,.9)'); gr.addColorStop(.38, 'rgba(40,220,120,.5)');
  gr.addColorStop(.62, 'rgba(90,120,200,.22)'); gr.addColorStop(.8, 'rgba(210,60,140,.2)'); gr.addColorStop(1, 'rgba(200,40,90,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
});
// Северное сияние: несколько «занавесов». Нижняя кромка — волнистая кривая, по ней складки (ярче там, где занавес
// складывается), вертикальная лучистая структура бежит вдоль занавеса. k — сила (0..1), рисовать на небе (аддитивно).
export function aurora(t, x0, x1, yBase, { k = 1, height = 520, bands = 3, seed = 4, step = 3 } = {}) {
  if (k <= .01) return; const c = S.c; c.save(); c.globalCompositeOperation = 'lighter';
  for (let b = 0; b < bands; b++) {
    const bs = seed + b * 17, hb = height * (1 - b * .18), yb = yBase - b * 70, ab = k * (1 - b * .22);
    // мягкое общее свечение под занавесом
    const gg = c.createLinearGradient(0, yb - hb * .7, 0, yb + 40); gg.addColorStop(0, 'rgba(40,255,140,0)'); gg.addColorStop(.8, `rgba(40,255,140,${.07 * ab})`); gg.addColorStop(1, 'rgba(40,255,140,0)');
    c.fillStyle = gg; c.fillRect(x0, yb - hb * .7, x1 - x0, hb * .7 + 40);
    for (let x = x0; x < x1; x += step) {
      const u = x * .0016, y = yb + fbm1(u * 1.3 + t * .05, bs) * 110 + Math.sin(u * 4 + t * .25 + b) * 40;
      const fold = Math.pow(Math.abs(Math.cos(u * 6 + fbm1(u + t * .08, bs + 3) * 3 + t * .15)), 6);   // складки — яркие вертикальные полосы
      const ray = .45 + .55 * Math.pow(.5 + .5 * noise1(x * .045 + t * 1.1 * (b % 2 ? -1 : 1), bs + 5), 2);  // лучистость, бежит вдоль
      const pulse = .7 + .3 * fbm1(t * .35 + u * 2, bs + 9);
      const edge = clamp((x - x0) / 260) * clamp((x1 - x) / 260);
      const a = Math.min(1, ab * (.22 + .78 * fold) * ray * pulse * edge * (.55 + .45 * Math.abs(fbm1(u * .7 - t * .03, bs + 11)) * 2));
      if (a < .015) continue;
      const hh = hb * (.55 + .45 * ray) * (.8 + .4 * fold);
      c.globalAlpha = a; c.drawImage(AUR, x, y - hh, step + 1.5, hh + 18);
    }
  }
  c.restore();
}

// ---------- снег, дождь ----------
export function snow(t, { n = 120, a = .8, seed = 3, wind = 40, speed = 70, size = 2.6 } = {}) {
  const c = S.c, { W, H } = S; c.save();
  for (let i = 0; i < n; i++) { const d = .4 + rnd(i, seed) * .9, x = ((rnd(i, seed + 1) * W + t * wind * d + Math.sin(t * .9 + i) * 18) % (W + 40) + W + 40) % (W + 40) - 20, y = ((rnd(i, seed + 2) * H + t * speed * d) % (H + 40)) - 20;
    c.fillStyle = `rgba(245,250,255,${a * (.5 + .5 * d)})`; ell(x, y, size * d, size * d); c.fill(); }
  c.restore();
}

// ---------- плёнка: зерно + виньетка + тон ----------
let GRAIN = null;
export function finish(t, { grain = .06, vignette = .55, tint = null, tintA = .25 } = {}) {
  const c = S.c, { W, H } = S;
  if (!GRAIN) GRAIN = [0, 1, 2].map(s => offscreen(640, 360, g => { const id = g.createImageData(640, 360), p = id.data; for (let i = 0; i < p.length; i += 4) { const v = rnd(i, s + 50) * 255; p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255; } g.putImageData(id, 0, 0); }));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.scale(S.cv.width / W, S.cv.height / H);
  if (tint) { c.globalCompositeOperation = 'soft-light'; c.globalAlpha = tintA; c.fillStyle = tint; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  c.globalCompositeOperation = 'overlay'; c.globalAlpha = grain; c.drawImage(GRAIN[Math.floor(t * 24) % 3], 0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const v = c.createRadialGradient(W / 2, H * .5, H * .35, W / 2, H * .5, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,3,10,${vignette})`); c.fillStyle = v; c.fillRect(0, 0, W, H);
  c.restore();
}

// ---------- камера (Born Wild camera): ключи [lt, cx, cy, s], ручная качка, punch-зум, тряска ----------
export function camera(lt, ks, opts, draw) {
  const c = S.c, { W, H } = S, { hand = 5, hits = [], shakes = [], punch = .1, shake = 18, roll = 0, seed = 1, ease = eIO } = opts || {};
  let a = ks[0], b = ks[0];
  for (let i = 0; i < ks.length - 1; i++) if (lt >= ks[i][0]) { a = ks[i]; b = ks[i + 1]; }
  if (lt >= ks[ks.length - 1][0]) a = b = ks[ks.length - 1];
  const u = a === b ? 0 : ease(clamp((lt - a[0]) / (b[0] - a[0])));
  let cx = lerp(a[1], b[1], u), cy = lerp(a[2], b[2], u), s = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  for (const h of hits) { const x = lt - h; if (x >= 0 && x < .45) s *= 1 + punch * (x < .06 ? eOut(x / .06) : Math.exp(-(x - .06) * 9) * Math.cos((x - .06) * 16)); }
  let dx = fbm1(lt * .5, seed) * hand, dy = fbm1(lt * .4, seed + 11) * hand * .8, r = roll + fbm1(lt * .3, seed + 5) * hand * .0005;
  for (const h of shakes) { const x = lt - h; if (x >= 0 && x < .6) { const e = Math.exp(-x * 8) * shake; dx += Math.sin(x * 83 + h) * e; dy += Math.cos(x * 71 + h) * e; r += Math.sin(x * 60) * e * .0006; } }
  c.save(); c.translate(W / 2 + dx, H / 2 + dy); c.rotate(r); c.scale(s, s); c.translate(-cx, -cy);
  draw({ cx, cy, s }); c.restore(); return { cx, cy, s };
}
// параллакс-слой внутри camera(): k=1 — основной план, k<1 — дальше (движется меньше), k>1 — ближе (передний план)
export function layer(view, k, ref, fn) {
  const c = S.c, [rx, ry] = ref; c.save();
  const sc = (1 + (view.s - 1) * k) / view.s;
  c.translate(view.cx, view.cy); c.scale(sc, sc); c.translate(-view.cx, -view.cy);
  c.translate((view.cx - rx) * (1 - k), (view.cy - ry) * (1 - k)); fn(); c.restore();
}

// ---------- сцены с переходами ----------
// SC = [[t0, fn, {tr:'cut'|'whip'|'flash'|'dip'|'fade', dir}], ...]; fn(lt, dur, t)
export function scenes(t, SC, dur) {
  const c = S.c, { W, H } = S;
  let i = 0; while (i + 1 < SC.length && t >= SC[i + 1][0]) i++;
  const [t0, fn, o = {}] = SC[i], t1 = i + 1 < SC.length ? SC[i + 1][0] : dur, lt = t - t0, tr = i ? (o.tr || 'cut') : 'none';
  c.save();
  if (tr === 'whip' && lt < .22) c.translate((o.dir || 1) * (1 - eOut(lt / .22)) * 520, 0);
  fn(lt, t1 - t0, t, i);
  c.restore();
  if (tr === 'whip' && lt < .22) whipBlur(1 - lt / .22, o.dir || 1);
  if (tr === 'flash' && lt < .25) { c.fillStyle = `rgba(255,255,255,${.9 * (1 - lt / .25)})`; c.fillRect(0, 0, W, H); }
  if (tr === 'dip' && lt < .35) { c.fillStyle = `rgba(0,0,0,${1 - lt / .35})`; c.fillRect(0, 0, W, H); }
  if (o.out === 'dip' && t1 - t < .3) { c.fillStyle = `rgba(0,0,0,${1 - (t1 - t) / .3})`; c.fillRect(0, 0, W, H); }
  return { i, t0, t1, lt };
}
export function whipBlur(k, dir = 1) {
  if (k <= .02) return; const c = S.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .2 * k;
  for (let j = 1; j <= 5; j++) c.drawImage(S.cv, -dir * j * 50 * k, 0); c.restore();
}
