// engine2 — HUD и инфографика эпизода 4 «What If the Sun Never Rose for 10 Years?».
// Все функции: (t, o) — t = секунды от начала графики (локальное время), рисуют полный кадр 1920x1080 (кроме hudDark — оверлей).
// Детерминированно: нет Math.random/Date. Текст >= 40px, низ ~120px кадра свободен под субтитры.
import { S, TAU, clamp, lerp, eIO, eOut, eIn, rnd, noise1, fbm1, spring, wobble, ell, rr, rgba, mixC } from './core.js';
import { glow } from './fx.js';
import { outlined, UI, fmt } from './ui.js';
export { dayCard } from './lastman_ui.js';

const W = 1920, H = 1080, INK = '#0b0d12', D = Math.PI / 180;
const T = (s, x, y, size, o = {}) => outlined(s, x, y, size, o);
const grad = (a, b) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40); };
const vign = (a = .5) => { const c = S.c, g = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const line = (x0, y0, x1, y1, col, w) => { const c = S.c; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
const ap = (t, t0, d = .6) => eOut(clamp((t - t0) / d));
const pop = (t, t0, f = 3, z = .45) => Math.min(1.12, spring(t, t0, f, z));
const polyP = (pts, ox = 0, oy = 0, sx = 1, sy = 1) => { const c = S.c; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(ox + p[0] * sx, oy + p[1] * sy) : c.moveTo(ox + p[0] * sx, oy + p[1] * sy)); c.closePath(); };
// падающий снег / пепел: лёгкое движение в каждом кадре
function flakes(t, n = 70, a = .5, col = '235,245,255', fall = 1) {
  const c = S.c; for (let i = 0; i < n; i++) {
    const sp = 30 + rnd(i, 3) * 60, x = ((rnd(i, 1) * W + Math.sin(t * .6 + i * 1.7) * 36 - t * (6 + rnd(i, 4) * 14)) % W + W) % W, y = ((rnd(i, 2) * H + t * sp * fall) % H + H) % H, r = 1.4 + rnd(i, 5) * 2.6;
    c.fillStyle = `rgba(${col},${a * (.45 + .55 * rnd(i, 6))})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
}
// плашка с текстом (ширина по тексту)
function tag(s, x, y, size, { bg = UI.hot, fg = '#fff', k = 1, align = 'center', rot = 0 } = {}) {
  if (k <= .01) return; const c = S.c; c.save(); c.font = `${size}px Anton`; const w = c.measureText(s).width + size * 1.1, h = size * 1.45;
  c.translate(x, y); c.rotate(rot); c.scale(k, k); const ox = align === 'left' ? 0 : align === 'right' ? -w : -w / 2;
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(ox + 5, -h / 2 + 8, w, h, h / 2); c.fill(); c.fillStyle = INK; rr(ox - 5, -h / 2 - 5, w + 10, h + 10, h / 2 + 5); c.fill();
  c.fillStyle = bg; rr(ox, -h / 2, w, h, h / 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; rr(ox + h * .3, -h / 2 + 6, w - h * .6, h * .22, h * .11); c.fill();
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, ox + w / 2, size * .04); c.restore();
}
// рукописный текст (Caveat) с постепенным проявлением слева направо (k 0..1), дрожью (shake) и кончиком пера
function hand(s, x, y, size, col, { k = 1, shake = 0, align = 'left', alpha = 1, t = 0, pen = false } = {}) {
  if (k <= 0 || alpha <= 0) return null; const c = S.c; c.save(); c.globalAlpha *= alpha; c.font = `${size}px Caveat`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = col;
  const w = c.measureText(s).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  c.beginPath(); c.rect(x0 - 12, y - size, w * k + 12, size * 2); c.clip();
  if (shake) { let cx = x0; for (let i = 0; i < s.length; i++) { const ch = s[i]; c.fillText(ch, cx + noise1(i * 1.3 + t * 8, 5) * shake, y + noise1(i * .9 + t * 7, 9) * shake * 1.2); cx += c.measureText(ch).width; } }
  else c.fillText(s, x0, y);
  c.restore();
  if (pen && k < 1) { c.save(); c.fillStyle = col; c.beginPath(); c.arc(x0 + w * k, y + size * .1, 5, 0, TAU); c.fill(); c.restore(); }
  return { x: x0 + w * k, w };
}
function snowflake(x, y, r, col, rot = 0, lw = 5) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(r, 0); c.moveTo(r * .55, 0); c.lineTo(r * .8, r * .22); c.moveTo(r * .55, 0); c.lineTo(r * .8, -r * .22); c.stroke(); c.restore(); }
  c.restore();
}
function person(x, y, s, col, { head = '#e8c9a0', bob = 0, arms = 0, sit = false } = {}) {
  const c = S.c; c.save(); c.translate(x, y + bob); c.scale(s, s); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round';
  if (!sit) { line(-7, 0, -9, 44, col, 10); line(7, 0, 9, 44, col, 10); }
  rr(-15, -48, 30, 52, 12); c.fill(); line(-14, -40, -22, -40 + 30 - arms * 56, col, 8); line(14, -40, 22, -40 + 30 - arms * 56, col, 8);
  c.fillStyle = head; c.beginPath(); c.arc(0, -64, 14, 0, TAU); c.fill(); c.restore();
}

// ============================================================ HUD
const hIcon = {
  moon: (x, y) => { const c = S.c; c.save(); c.beginPath(); c.arc(x, y, 17, 0, TAU); c.clip(); c.fillStyle = '#d8dff5'; c.fillRect(x - 20, y - 20, 40, 40); c.fillStyle = '#0a0f1a'; c.beginPath(); c.arc(x + 9, y - 6, 15, 0, TAU); c.fill(); c.restore(); },
  temp: (x, y, v) => { const c = S.c, col = mixC('#7fd8ff', '#3a7cff', clamp(-v / 40)); c.fillStyle = '#e8f0ff'; rr(x - 6, y - 22, 12, 36, 6); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y + 14, 11, 0, TAU); c.fill(); rr(x - 3, y - 4, 6, 18, 3); c.fill(); },
  lamp: (x, y, v, t) => { const c = S.c, on = v > 0, fl = on ? .8 + .2 * noise1(t * 9, 3) : 0; if (on) glow(x, y - 4, 44, '#ffd23f', .5 * fl); c.fillStyle = on ? '#ffd23f' : '#4a4f5c'; c.beginPath(); c.arc(x, y - 5, 14, 0, TAU); c.fill(); c.fillStyle = '#9aa3b4'; rr(x - 7, y + 7, 14, 10, 3); c.fill(); },
  people: (x, y) => { const c = S.c; c.fillStyle = '#dfe6f2'; c.beginPath(); c.arc(x, y - 12, 9, 0, TAU); c.fill(); rr(x - 12, y - 1, 24, 22, 9); c.fill(); }
};
// st: {day|year, temp (°C), lamps, people, changed:{day,year,temp,lamps,people}} — changed = время t последнего изменения (подсветка 1.4 с)
export function hudDark(t, st = {}) {
  const c = S.c, x = 48, y = 44, ch = st.changed || {}, rows = [];
  if (st.year != null) rows.push({ k: 'year', lab: 'YEAR ' + st.year, ic: 'moon', col: '#fff' }); else if (st.day != null) rows.push({ k: 'day', lab: 'DAY ' + fmt(st.day), ic: 'moon', col: '#fff' });
  if (st.temp != null) rows.push({ k: 'temp', lab: 'TEMP: ' + (st.temp > 0 ? '+' : '') + st.temp + '°C', ic: 'temp', v: st.temp, col: mixC('#9fe4ff', '#5a9cff', clamp(-st.temp / 40)) });
  if (st.lamps != null) rows.push({ k: 'lamps', lab: 'LAMPS: ' + st.lamps, ic: 'lamp', v: st.lamps, col: st.lamps > 0 ? '#ffd23f' : '#ff6a4a' });
  if (st.people != null) rows.push({ k: 'people', lab: 'PEOPLE: ' + st.people, ic: 'people', col: '#fff' });
  if (!rows.length) return; c.save(); c.font = '48px Anton'; const w = Math.max(...rows.map(r => c.measureText(r.lab).width)) + 112, h = rows.length * 64 + 30; c.restore();
  c.save(); c.fillStyle = 'rgba(6,9,18,.74)'; rr(x, y, w, h, 18); c.fill(); c.strokeStyle = 'rgba(160,200,255,.28)'; c.lineWidth = 2; c.stroke(); c.restore();
  rows.forEach((r, i) => {
    const dt = t - (ch[r.k] ?? -9), on = dt >= 0 && dt < 1.4, s = on ? 1 + .3 * Math.max(0, 1 - dt * 2.2) + .08 * Math.sin(dt * 18) * Math.max(0, 1 - dt) : 1, yy = y + 47 + i * 64;
    if (on) glow(x + w / 2, yy, 230, '#ffd23f', .22 * Math.max(0, 1 - dt / 1.4));
    c.save(); c.translate(x + 38, yy); c.scale(s, s); hIcon[r.ic](0, 0, r.v, t); c.restore();
    c.save(); c.translate(x + 76, yy); c.scale(s, s); T(r.lab, 0, 0, 48, { align: 'left', fill: on ? UI.key : r.col, sw: .12, shadow: false }); c.restore();
  });
}

// ============================================================ 1. GLOBE
const LAND = [[-100, 45, 22], [-110, 56, 15], [-85, 40, 12], [-122, 42, 8], [-95, 30, 9], [-150, 62, 8], [-42, 72, 9], [-60, -10, 14], [-65, -30, 9], [-72, -45, 5], [10, 50, 12], [25, 58, 8], [0, 42, 6],
  [15, 10, 16], [22, -5, 14], [25, -25, 10], [60, 55, 20], [90, 55, 18], [100, 35, 18], [75, 25, 10], [125, 50, 12], [110, 0, 6], [120, -3, 5], [135, -5, 6], [135, -25, 12], [145, 62, 12], [0, -82, 18], [100, -80, 16], [-100, -80, 16], [170, -42, 4], [142, 38, 4]];
export function globe(t, o = {}) {
  const c = S.c, cx = 960, cy = 490, R = 380, sp = o.spread ?? clamp((t - 1.9) / 6), lon0 = 158 + Math.sin(t * .35) * 3, tilt = .3, E = [118, -6], Y = [-130, 50];
  grad('#03050c', '#0a1020');
  for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(255,255,255,${.25 + .5 * rnd(i, 3) * (.6 + .4 * Math.sin(t * 2 + i))})`; c.fillRect(rnd(i, 1) * W, rnd(i, 2) * H, 2.4, 2.4); }
  const vec = (lon, lat) => { const l = (lon - lon0) * D, f = lat * D, x = Math.cos(f) * Math.sin(l), y0 = Math.sin(f), z0 = Math.cos(f) * Math.cos(l); return [x, Math.cos(tilt) * y0 - Math.sin(tilt) * z0, Math.sin(tilt) * y0 + Math.cos(tilt) * z0]; };
  const scr = (v, k = 1) => [cx + R * k * v[0], cy - R * k * v[1]];
  const e = scr(vec(E[0], E[1])), yv = vec(Y[0], Y[1]), yo = scr(yv);
  // атмосфера
  const halo = c.createRadialGradient(cx, cy, R * .96, cx, cy, R * 1.22); halo.addColorStop(0, rgba(mixC('#6ab4ff', '#a0663c', sp), .55)); halo.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = halo; c.beginPath(); c.arc(cx, cy, R * 1.22, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
  const oc = c.createRadialGradient(cx - 120, cy - 140, 30, cx, cy, R); oc.addColorStop(0, '#2f78ac'); oc.addColorStop(.6, '#154a74'); oc.addColorStop(1, '#08233e'); c.fillStyle = oc; c.fillRect(cx - R, cy - R, R * 2, R * 2);
  c.strokeStyle = 'rgba(160,210,255,.12)'; c.lineWidth = 2;
  for (let lo = -180; lo < 180; lo += 30) { c.beginPath(); let on = false; for (let la = -85; la <= 85; la += 5) { const v = vec(lo, la), p = scr(v); if (v[2] > 0) { on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true; } else on = false; } c.stroke(); }
  for (let la = -60; la <= 60; la += 30) { c.beginPath(); let on = false; for (let lo = -180; lo <= 180; lo += 5) { const v = vec(lo, la), p = scr(v); if (v[2] > 0) { on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true; } else on = false; } c.stroke(); }
  const landC = mixC('#5c9c64', '#4a3c34', sp * .75);
  for (const [lo, la, r] of LAND) { const v = vec(lo, la); if (v[2] < -.25) continue; const p = scr(v), px = r * D * R; c.fillStyle = landC; ell(p[0], p[1], px * Math.max(.1, v[2]), px, Math.atan2(p[1] - cy, p[0] - cx)); c.fill(); }
  // пепел расползается: мягкие пятна вокруг точки извержения
  const ar = sp * R * 2.5;
  if (sp > 0) { for (let i = 0; i < 34; i++) { const a = rnd(i, 1) * TAU + t * .05 * (rnd(i, 7) - .5), d = Math.pow(rnd(i, 2), .6) * ar, x = e[0] + Math.cos(a) * d, y = e[1] + Math.sin(a) * d * .8, r = 70 + rnd(i, 3) * 100, al = .9 * (1 - d / (ar + 1) * .5) * clamp(sp * 6);
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(58,40,32,${al})`); g.addColorStop(1, 'rgba(58,40,32,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    c.fillStyle = `rgba(34,24,22,${sp * .35})`; c.fillRect(cx - R, cy - R, R * 2, R * 2); }
  const sh = c.createRadialGradient(cx - 110, cy - 120, R * .35, cx + 60, cy + 40, R * 1.05); sh.addColorStop(0, 'rgba(255,255,255,.06)'); sh.addColorStop(.6, 'rgba(0,0,10,.15)'); sh.addColorStop(1, 'rgba(0,0,10,.7)'); c.fillStyle = sh; c.fillRect(cx - R, cy - R, R * 2, R * 2);
  c.restore();
  c.strokeStyle = rgba(mixC('#8ac4ff', '#c08a5a', sp), .8); c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, R + 2, 0, TAU); c.stroke();
  // столб извержения
  const k = eOut(clamp((t - .4) / 1.6)), nx = (e[0] - cx) / R, ny = (e[1] - cy) / R, dl = Math.hypot(nx * .35, ny * .35 - .9), dx = nx * .35 / dl, dy = (ny * .35 - .9) / dl, L = 250 * k;
  if (t > .3) { const fl = Math.max(0, 1 - (t - .35) * 1.6); glow(e[0], e[1], 120 + 260 * fl, '#ff8a3a', .5 + .6 * fl);
    for (let i = 0; i < 30; i++) { const u = ((i / 30 + t * .3) % 1) * k, r = 12 + u * 40 + 6 * noise1(i + t, 2), px = e[0] + dx * L * u + (-dy) * (noise1(i * 1.7 + t * .8, 4) * 26 * u), py = e[1] + dy * L * u + dx * (noise1(i * 1.7 + t * .8, 4) * 26 * u);
      const g = c.createRadialGradient(px, py, 0, px, py, r), hot = u < .3 ? 1 - u / .3 : 0; g.addColorStop(0, `rgba(${Math.round(90 + 150 * hot)},${Math.round(64 + 40 * hot)},${Math.round(50 - 20 * hot)},.85)`); g.addColorStop(1, 'rgba(60,44,40,0)'); c.fillStyle = g; c.fillRect(px - r, py - r, r * 2, r * 2); }
    for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2, r = 36 + 20 * rnd(i, 2), px = e[0] + dx * L + (-dy) * a * 90 * k + dx * Math.abs(a) * -20, py = e[1] + dy * L + dx * a * 90 * k + dy * Math.abs(a) * -20; const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(84,62,54,.85)'); g.addColorStop(1, 'rgba(60,44,40,0)'); c.fillStyle = g; c.fillRect(px - r, py - r, r * 2, r * 2); } }
  // дуга 12 000 km
  const v1 = vec(E[0], E[1]), v2 = yv, om = Math.acos(clamp(v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2], -1, 1)), ka = clamp((t - .9) / 1.6);
  const arc = u => { const a = Math.sin((1 - u) * om) / Math.sin(om), b = Math.sin(u * om) / Math.sin(om), v = [a * v1[0] + b * v2[0], a * v1[1] + b * v2[1], a * v1[2] + b * v2[2]]; return scr(v, 1 + .2 * Math.sin(Math.PI * u)); };
  c.save(); c.strokeStyle = '#ffd23f'; c.lineWidth = 6; c.setLineDash([2, 16]); c.lineCap = 'round'; c.lineDashOffset = -t * 30; c.beginPath(); for (let i = 0; i <= 60; i++) { const p = arc(i / 60 * ka); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); c.restore();
  const am = arc(.5); T('12 000 km', am[0] - 20, am[1] + 100, 96, { fill: UI.key, alpha: clamp((t - 1.5) * 3), scale: .7 + .3 * pop(t, 1.5) });
  // метки
  tag('ERUPTION', e[0] - 130, e[1] + 70, 46, { bg: '#d0201f', k: pop(t, .6) });
  const pu = (t * .9) % 1; c.strokeStyle = rgba('#ffd23f', .9 * (1 - pu)); c.lineWidth = 5; c.beginPath(); c.arc(yo[0], yo[1], 16 + pu * 50, 0, TAU); c.stroke();
  c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(yo[0], yo[1], 14, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  const yk = pop(t, 1.2); if (yk > .01) { line(yo[0] + 12, yo[1] - 12, 1330, 270, '#fff', 4); tag('YOU', 1380, 255, 72, { bg: '#ffd23f', fg: INK, k: yk }); }
  flakes(t, 24, .25, '200,170,140', .5); vign(.5);
}

// ============================================================ 2. TAMBORA
const ISL = {
  asia: [[160, 100], [520, 90], [520, 180], [440, 230], [380, 270], [330, 285], [280, 260], [220, 190]],
  sumatra: [[250, 300], [330, 285], [480, 400], [620, 520], [700, 600], [660, 650], [560, 610], [430, 520], [310, 400]],
  borneo: [[760, 260], [900, 230], [1020, 280], [1040, 400], [960, 500], [840, 490], [760, 400]],
  java: [[690, 640], [800, 610], [950, 620], [1090, 640], [1100, 670], [960, 680], [800, 670], [700, 665]],
  sumbawa: [[1130, 650], [1220, 634], [1290, 640], [1304, 665], [1220, 674], [1140, 674]],
  flores: [[1330, 656], [1450, 640], [1510, 660], [1440, 674], [1340, 674]],
  sulawesi: [[1100, 290], [1160, 260], [1180, 340], [1250, 390], [1290, 360], [1330, 410], [1250, 440], [1190, 420], [1170, 500], [1130, 560], [1100, 450], [1120, 370]],
  guinea: [[1500, 330], [1620, 300], [1780, 380], [1850, 470], [1760, 470], [1640, 420], [1540, 400]]
};
export function tamboraMap(t, o = {}) {
  const c = S.c, tx = 1217, ty = 648, ex = ap(t, 1.3, .3), er = clamp((t - 1.3) / 5);
  grad('#06222e', '#04141c');
  c.strokeStyle = 'rgba(120,200,230,.08)'; c.lineWidth = 2; for (let i = 0; i < 20; i++) { line(i * 100, 0, i * 100, H, c.strokeStyle, 2); } for (let i = 0; i < 11; i++) line(0, i * 100, W, i * 100, c.strokeStyle, 2);
  for (let i = 0; i < 6; i++) { c.strokeStyle = `rgba(150,220,255,${.06 + .04 * Math.sin(t * 1.4 + i)})`; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 150 + i * 130 + Math.sin(t + i) * 8); for (let x = 0; x <= W; x += 40) c.lineTo(x, 150 + i * 130 + Math.sin(x * .01 + t * 1.2 + i) * 12); c.stroke(); }
  const reveal = ap(t, 0, .8); c.save(); c.globalAlpha *= reveal;
  for (const k in ISL) { polyP(ISL[k]); c.fillStyle = '#2d4a3a'; c.fill(); c.strokeStyle = '#6fa88a'; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(); }
  c.restore();
  T('INDONESIA', 980, 120, 70, { fill: 'rgba(210,235,225,.7)', stroke: INK, alpha: ap(t, .3), sw: .1 });
  // кольца и пепел
  if (t > 1.3) { for (let j = 0; j < 3; j++) { const u = clamp(er * 1.3 - j * .15); if (u <= 0) continue; c.strokeStyle = `rgba(255,170,90,${.6 * (1 - u)})`; c.lineWidth = 8; c.beginPath(); c.arc(tx, ty, u * 900, 0, TAU); c.stroke(); }
    for (let i = 0; i < 40; i++) { const a = rnd(i, 1) * TAU, d = eOut(er) * (160 + rnd(i, 2) * 900), x = tx + Math.cos(a) * d, y = ty + Math.sin(a) * d * .8 - eOut(er) * 120, r = 60 + rnd(i, 3) * 90, al = .5 * (1 - er * .5); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(70,50,42,${al})`); g.addColorStop(1, 'rgba(70,50,42,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    const k = eOut(clamp((t - 1.3) / 1.8)), fl = Math.max(0, 1 - (t - 1.3) * 1.8); glow(tx, ty, 150 + 300 * fl, '#ff7a2a', .6 + .5 * fl);
    for (let i = 0; i < 26; i++) { const u = ((i / 26 + t * .35) % 1) * k, r = 16 + u * 44, px = tx + noise1(i * 1.3 + t, 3) * 36 * u, py = ty - u * 470, g = c.createRadialGradient(px, py, 0, px, py, r), hot = Math.max(0, 1 - u * 3); g.addColorStop(0, `rgba(${Math.round(80 + 170 * hot)},${Math.round(60 + 40 * hot)},${Math.round(50 - 20 * hot)},.9)`); g.addColorStop(1, 'rgba(60,44,40,0)'); c.fillStyle = g; c.fillRect(px - r, py - r, r * 2, r * 2); }
    for (let i = 0; i < 12; i++) { const a = (i / 11 - .5) * 2, r = 50 + 30 * rnd(i, 2), px = tx + a * 190 * k, py = ty - 470 * k + Math.abs(a) * 50; const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(92,70,60,.9)'); g.addColorStop(1, 'rgba(60,44,40,0)'); c.fillStyle = g; c.fillRect(px - r, py - r, r * 2, r * 2); } }
  c.fillStyle = '#ff4a2a'; c.beginPath(); c.arc(tx, ty, 12 + 3 * Math.sin(t * 8), 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
  tag('TAMBORA', tx - 20, ty + 105, 58, { bg: '#d0201f', k: pop(t, 1.0) });
  T('APRIL 1815', 420, 790, 110, { fill: UI.key, alpha: clamp((t - 1.0) * 3), scale: .8 + .2 * pop(t, 1.0) });
  T('BIGGEST ERUPTION IN RECORDED HISTORY', W / 2, 920, 56, { fill: '#fff', alpha: clamp((t - 2.6) * 3) });
  flakes(t, 20, .3, '210,180,150', .5); vign(.55);
}
function calGrid(x, y, w, month, start, nd, hi, t, k) {
  const c = S.c, cw = w / 7, ch = 78, DN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  DN.forEach((d, i) => T(d, x + cw * (i + .5), y, 40, { fill: i === 0 ? '#c8312b' : '#6a7080', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false }));
  for (let d = 1; d <= nd; d++) { const p = start + d - 1, col = p % 7, row = Math.floor(p / 7), px = x + cw * (col + .5), py = y + 62 + row * ch, h = hi && hi.includes(d) ? ap(t, 2.9 + hi.indexOf(d) * .35, .4) : 0;
    if (h > 0) { c.fillStyle = '#bfe6ff'; c.beginPath(); c.arc(px, py, 38 * h, 0, TAU); c.fill(); c.strokeStyle = '#4aa0e8'; c.lineWidth = 5; c.stroke(); }
    T(String(d), px, py + 2, 42, { fill: h > .5 ? '#0a2a4a' : (col === 0 ? '#c8312b' : '#2a2f3a'), stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false });
    if (h > .5) snowflake(px + 26, py - 28, 16 * h, '#3a8ad8', t * .5 + d, 3); }
}
const MONTHS = [['JANUARY', 1, 31], ['FEBRUARY', 4, 29], ['MARCH', 5, 31], ['APRIL', 1, 30], ['MAY', 3, 31], ['JUNE', 6, 30]];
export function tamboraYear(t, o = {}) {
  const c = S.c, x0 = 150, y0 = 170, pw = 840, ph = 760;
  grad('#10182a', '#070b14');
  T('YEAR WITHOUT A SUMMER', W / 2, 90, 84, { fill: UI.key, alpha: ap(t, 0, .5), scale: .8 + .2 * pop(t, .0) });
  const page = (i, kk) => { const [m, st, nd] = MONTHS[i]; c.save(); c.translate(x0, y0); c.scale(1, kk); c.fillStyle = '#f6f2e6'; rr(0, 0, pw, ph, 18); c.fill(); c.strokeStyle = '#9a927e'; c.lineWidth = 4; c.stroke();
    c.fillStyle = i === 5 ? '#2a6ab0' : '#c8312b'; rr(0, 0, pw, 130, 18); c.fill(); c.fillRect(0, 90, pw, 40); T(m, pw / 2, 66, 80, { fill: '#fff', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false }); T('1816', pw - 110, 100, 54, { fill: 'rgba(255,255,255,.8)', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false });
    calGrid(30, 180, pw - 60, m, st, nd, i === 5 ? [6, 7, 8] : null, t, 1); c.restore(); };
  const pk = ap(t, 0, .4); c.save(); c.globalAlpha *= pk; c.translate(0, (1 - pk) * 60);
  c.fillStyle = 'rgba(0,0,0,.45)'; rr(x0 + 14, y0 + 24, pw, ph, 18); c.fill();
  page(5, 1);
  for (let i = 4; i >= 0; i--) { const s0 = .5 + .24 * (4 - i), f = clamp((t - s0) / .3); if (f >= 1) continue; page(i, Math.cos(eIO(f) * Math.PI / 2) * (f > 0 ? 1 : 1) || .001); }
  c.restore();
  // справа: снег в июне
  const rx = 1480, sk = pop(t, 3.2);
  c.save(); glow(rx, 460, 360, '#7ac8ff', .18 * ap(t, 3.2)); c.restore();
  snowflake(rx, 400, 190 * sk, '#d8f2ff', t * .25, 12);
  T('NEW ENGLAND', rx, 700, 74, { fill: '#fff', alpha: clamp((t - 3.5) * 3) });
  T('SNOW IN JUNE', rx, 790, 74, { fill: '#8ad4ff', alpha: clamp((t - 3.8) * 3), scale: .85 + .15 * pop(t, 3.8) });
  flakes(t, 90, .7, '235,245,255', 1.4); vign(.45);
}
export function frankenBook(t, o = {}) {
  const c = S.c, bx = 560, by = 520, bw = 560, bh = 780, k = pop(t, .1, 2.6, .5), fl = Math.max(0, Math.sin(t * 2.3 + 1) * 6 - 5);
  grad('#0a0f1c', '#05070e');
  // молния
  const lt2 = [1.3, 3.1, 4.6].map(q => Math.max(0, 1 - Math.abs(t - q) * 6)).reduce((a, b) => Math.max(a, b), 0); c.fillStyle = `rgba(190,210,255,${.35 * lt2})`; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 110; i++) { const x = (rnd(i, 1) * W + t * 120) % W, y = ((rnd(i, 2) * H + t * 1300) % (H + 100)) - 50; line(x, y, x - 16, y + 50, 'rgba(170,200,255,.25)', 2.5); }
  c.save(); c.translate(bx, by + (1 - k) * 200); c.rotate(-.05); c.scale(.7 + .3 * k, .7 + .3 * k); c.globalAlpha *= clamp(t * 6);
  c.fillStyle = 'rgba(0,0,0,.5)'; rr(-bw / 2 + 18, -bh / 2 + 24, bw, bh, 12); c.fill();
  c.fillStyle = '#efe6cc'; rr(-bw / 2 + 12, -bh / 2 + 8, bw, bh, 8); c.fill();
  const g = c.createLinearGradient(-bw / 2, 0, bw / 2, 0); g.addColorStop(0, '#2f1d16'); g.addColorStop(.08, '#4a2c20'); g.addColorStop(1, '#3a2218'); c.fillStyle = g; rr(-bw / 2, -bh / 2, bw, bh, 10); c.fill();
  c.strokeStyle = '#c8a45a'; c.lineWidth = 6; rr(-bw / 2 + 36, -bh / 2 + 36, bw - 72, bh - 72, 6); c.stroke(); c.lineWidth = 2; rr(-bw / 2 + 50, -bh / 2 + 50, bw - 100, bh - 100, 4); c.stroke();
  T('FRANKENSTEIN', 10, -190, 104, { fill: '#e8c97a', stroke: '#1a0e08', sw: .1, shadow: false });
  c.fillStyle = '#c8a45a'; c.fillRect(-170, -120, 360, 4); hand('or, The Modern Prometheus', 10, -60, 52, '#e8c97a', { align: 'center' });
  c.save(); c.translate(10, 120); c.strokeStyle = '#c8a45a'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -90); c.lineTo(-30, -20); c.lineTo(8, -26); c.lineTo(-18, 60); c.lineTo(46, -34); c.lineTo(6, -28); c.lineTo(34, -90); c.closePath(); c.stroke(); c.restore();
  T('MARY SHELLEY', 10, 280, 52, { fill: '#e8c97a', stroke: '#1a0e08', sw: .1, shadow: false });
  c.restore();
  const rx = 1390; T('1818', rx, 360, 230, { fill: UI.key, alpha: ap(t, .7), scale: .8 + .2 * pop(t, .7), sw: .08 });
  T('BORN IN THE YEAR', rx, 550, 58, { fill: '#fff', alpha: clamp((t - 1.3) * 3) }); T('WITHOUT A SUMMER', rx, 625, 58, { fill: '#8ad4ff', alpha: clamp((t - 1.6) * 3) });
  vign(.55);
}
// tambora: карта (0..3.8) -> календарь 1816 (3.8..7.6) -> «Франкенштейн» (7.6..11.4). o.part: 'map'|'year'|'book' — один кусок со своим t.
export function tambora(t, o = {}) {
  const part = o.part; if (part) return ({ map: tamboraMap, year: tamboraYear, book: frankenBook })[part](t, o);
  const b1 = o.b1 ?? 3.8, b2 = o.b2 ?? 7.6, f = .45, c = S.c, fade = (t0, fn) => { c.save(); c.globalAlpha = Math.min(1, eOut((t - t0) / f)); fn(); c.restore(); };
  if (t < b1) tamboraMap(t, o);
  else if (t < b2) { if (t < b1 + f) tamboraMap(t, o); fade(b1, () => tamboraYear(t - b1, o)); }
  else { if (t < b2 + f) tamboraYear(t - b1, o); fade(b2, () => frankenBook(t - b2, o)); }
}

// ============================================================ 3. SVALBARD
const ARC = {
  eurasia: [[5, 60], [5, 70], [15, 69], [25, 71], [35, 69], [45, 68], [60, 69], [70, 73], [90, 76], [110, 76], [140, 72], [170, 70], [180, 68], [180, 55], [100, 55], [60, 55], [30, 55], [10, 55]],
  namer: [[-180, 68], [-168, 66], [-140, 70], [-120, 70], [-95, 72], [-80, 70], [-65, 60], [-60, 55], [-180, 55]],
  greenland: [[-73, 78], [-60, 82], [-30, 83], [-18, 80], [-20, 70], [-43, 60], [-52, 65], [-58, 75]],
  svalbard: [[11, 78.5], [16, 80.2], [25, 80.6], [27.5, 79], [20, 77], [15, 76.8]]
};
const dens = pts => { const o = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let s = 0; s < 8; s++) o.push([a[0] + (b[0] - a[0]) * s / 8, a[1] + (b[1] - a[1]) * s / 8]); } return o; };
export function svalbard(t, o = {}) {
  const c = S.c, mx = 460, my = 425, MR = 270, pr = (lon, lat) => { const a = -lon * D - Math.PI / 2, r = MR * (90 - lat) / 35; return [mx + r * Math.cos(a), my + r * Math.sin(a)]; };
  grad('#060b18', '#0b1224');
  const zk = eIO(clamp((t - 1.2) / 1.9)), z = 1 + 1.3 * zk, sv = pr(19, 78.5), ox = (sv[0] - mx) * z * zk;
  const mk = ap(t, 0, .7); c.save(); c.globalAlpha *= mk;
  c.beginPath(); c.arc(mx, my, MR + 6, 0, TAU); c.fillStyle = '#0c2236'; c.fill(); c.save(); c.clip();
  c.translate(mx - ox, my - (sv[1] - my) * z * zk); c.scale(z, z); c.translate(-mx, -my);
  c.strokeStyle = 'rgba(150,210,255,.18)'; c.lineWidth = 2 / z; for (const la of [60, 70, 80]) { c.beginPath(); c.arc(mx, my, MR * (90 - la) / 35, 0, TAU); c.stroke(); }
  for (let lo = 0; lo < 360; lo += 30) { const a = lo * D; line(mx, my, mx + Math.cos(a) * MR, my + Math.sin(a) * MR, 'rgba(150,210,255,.12)', 2 / z); }
  for (const k in ARC) { c.beginPath(); dens(ARC[k]).forEach((p, i) => { const q = pr(p[0], p[1]); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.fillStyle = k === 'svalbard' ? '#e8f4ff' : '#c5d6e4'; c.fill(); c.strokeStyle = '#5a7a96'; c.lineWidth = 3 / z; c.lineJoin = 'round'; c.stroke(); }
  c.restore(); c.restore();
  c.strokeStyle = '#6a8fb0'; c.lineWidth = 6; c.beginPath(); c.arc(mx, my, MR + 6, 0, TAU); c.stroke();
  const svp = (() => { const p = [mx + (sv[0] - mx) * z - ox, my + (sv[1] - my) * z - (sv[1] - my) * z * zk]; return p; })();
  const ring = (t * .8) % 1; c.strokeStyle = rgba('#ffd23f', .9 * (1 - ring)); c.lineWidth = 5; c.beginPath(); c.arc(svp[0], svp[1], 20 + ring * 60, 0, TAU); c.stroke();
  T('SVALBARD', mx, my - MR - 58, 76, { fill: UI.key, alpha: ap(t, .5) }); T('LONGYEARBYEN', mx, my + MR + 46, 48, { fill: '#fff', alpha: clamp((t - 2.6) * 3) });
  // календарь: полярная ночь
  const cw = 142, cx0 = 108, cy0 = 786, ch = 88, MN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], nightEnd = [1, .5, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1], nightStart = [0, 0, 0, 0, 0, 0, 0, 0, 0, .82, 0, 0];
  for (let i = 0; i < 12; i++) {
    const s0 = 3.0 + i * .2, k = ap(t, s0, .5), x = cx0 + i * cw; if (k <= 0) continue; c.save(); c.globalAlpha *= k; c.translate(0, (1 - k) * 40);
    const nf = i === 0 || i === 10 || i === 11 ? 1 : 0, dark = i === 1 ? .5 : i === 9 ? .18 : nf;
    c.save(); rr(x + 3, cy0, cw - 6, ch, 10); c.clip(); const gd = c.createLinearGradient(0, cy0, 0, cy0 + ch); gd.addColorStop(0, '#f3c85a'); gd.addColorStop(1, '#c98a2a'); c.fillStyle = gd; c.fillRect(x, cy0, cw, ch);
    const nx0 = i === 9 ? x + cw * .82 : x, nx1 = i === 1 ? x + cw * .5 : x + cw; if (dark > 0) { c.fillStyle = '#0a1230'; c.fillRect(nx0, cy0, nx1 - nx0, ch); for (let s = 0; s < 6; s++) { c.fillStyle = `rgba(255,255,255,${.4 + .5 * Math.sin(t * 3 + s + i)})`; c.fillRect(nx0 + 8 + rnd(s + i * 7, 1) * (nx1 - nx0 - 16), cy0 + 40 + rnd(s + i * 7, 2) * 50, 3, 3); } }
    c.restore(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; rr(x + 3, cy0, cw - 6, ch, 10); c.stroke();
    T(MN[i], x + cw / 2, cy0 + 28, 44, { fill: dark === 1 ? '#cfe0ff' : '#2a1a05', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false });
    c.restore();
  }
  const m1 = ap(t, 5.2, .5), m2 = ap(t, 5.6, .5), xo = cx0 + 9.82 * cw, xf = cx0 + 1.5 * cw;
  c.save(); c.globalAlpha *= m1; c.fillStyle = '#ff5a3c'; c.beginPath(); c.moveTo(xo, cy0 + ch + 8 + Math.sin(t * 5) * 4); c.lineTo(xo - 16, cy0 + ch + 36); c.lineTo(xo + 16, cy0 + ch + 36); c.fill(); c.restore();
  T('LATE OCTOBER: SUN SETS', xo - 40, cy0 + ch + 62, 46, { fill: '#ff9a7a', alpha: m1, align: 'center' });
  c.save(); c.globalAlpha *= m2; c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(xf, cy0 + ch + 8 + Math.sin(t * 5) * 4); c.lineTo(xf - 16, cy0 + ch + 36); c.lineTo(xf + 16, cy0 + ch + 36); c.fill(); c.restore();
  T('MID FEBRUARY: SUN RETURNS', xf + 120, cy0 + ch + 62, 46, { fill: UI.key, alpha: m2 });
  // ступени больницы в марте
  const sk = ap(t, 5.6, .6), px = 900, py = 130, pw = 900, ph = 500;
  if (sk > 0) { c.save(); c.globalAlpha *= sk; c.translate(0, (1 - sk) * 40);
    c.save(); rr(px, py, pw, ph, 24); c.clip(); const sg = c.createLinearGradient(0, py, 0, py + ph); sg.addColorStop(0, '#0f1a38'); sg.addColorStop(1, '#1a2a4a'); c.fillStyle = sg; c.fillRect(px, py, pw, ph);
    c.fillStyle = '#6c7584'; c.fillRect(px + 130, py + 70, 640, 230); c.fillStyle = '#4a5260'; c.fillRect(px + 130, py + 60, 640, 20);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { c.fillStyle = i === 2 && j === 0 && Math.sin(t * 2) > -.3 ? '#ffd88a' : '#1a2230'; c.fillRect(px + 160 + i * 100, py + 100 + j * 90, 56, 56); }
    c.fillStyle = '#2a303c'; c.fillRect(px + 410, py + 220, 80, 80);
    const lit = clamp((t - 6.3) / 1.6); for (let i = 0; i < 5; i++) { const y = py + 300 + i * 34, w2 = 560 + i * 54, on = clamp(lit * 6 - i * .9), x = px + pw / 2 - w2 / 2; c.fillStyle = mixC('#3a4254', '#f8dc90', on); c.fillRect(x, y, w2, 34); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, y + 28, w2, 6); }
    if (lit > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createLinearGradient(px + 70, py + 20, px + 450, py + 480); lg.addColorStop(0, `rgba(255,226,140,${.45 * lit})`); lg.addColorStop(1, `rgba(255,226,140,${.08 * lit})`); c.fillStyle = lg; c.beginPath(); c.moveTo(px + 20, py + 20); c.lineTo(px + 150, py); c.lineTo(px + pw - 80, py + ph); c.lineTo(px + 330, py + ph); c.fill(); c.restore(); glow(px + 90, py + 40, 200, '#ffe28a', .7 * lit); }
    for (let i = 0; i < 9; i++) { const up = Math.max(0, Math.sin(t * 5 + i * 1.7)) * .6 + .4 * lit; person(px + 120 + i * 82 + (rnd(i, 1) - .5) * 30, py + 470 - (i % 2) * 8, .85, ['#2a3550', '#3a2a40', '#2a4a4a'][i % 3], { arms: lit * (.4 + .6 * up), bob: -Math.abs(Math.sin(t * 6 + i)) * 10 * lit }); }
    c.restore(); c.strokeStyle = '#6a8fb0'; c.lineWidth = 5; rr(px, py, pw, ph, 24); c.stroke();
    T('MARCH: FIRST LIGHT', px + pw / 2, py - 36, 56, { fill: UI.key, alpha: clamp((t - 6.2) * 3) }); c.restore(); }
  flakes(t, 40, .35); vign(.5);
}

// ============================================================ 4. RULES (рукописная табличка Агнес)
const RULES = ['Every light stays inside.', 'Keep the clock.', 'Never answer a light.', 'Nothing burns without a window open.'];
function ruleIcon(i, x, y, t) {
  const c = S.c; c.save(); c.translate(x, y); c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#3a2a1a'; c.fillStyle = 'rgba(0,0,0,0)';
  if (i === 0) { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, -8, 22, 0, TAU); c.fill(); c.stroke(); rr(-10, 12, 20, 14, 3); c.stroke(); c.strokeStyle = '#7a2a1a'; for (let k = -2; k <= 2; k++) line(k * 14, -50, k * 14 + 4, 36, '#7a2a1a', 4); }
  if (i === 1) { c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.stroke(); line(0, 0, 0, -22, '#3a2a1a', 6); line(0, 0, Math.cos(t * 2) * 18, Math.sin(t * 2) * 18, '#3a2a1a', 5); }
  if (i === 2) { c.fillStyle = '#ffb347'; rr(-16, -18, 32, 40, 8); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -26, 12, Math.PI, 0); c.stroke(); c.strokeStyle = '#b02a1a'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.stroke(); line(-30, -30, 30, 30, '#b02a1a', 8); }
  if (i === 3) { rr(-34, -34, 68, 68, 6); c.stroke(); line(0, -34, 0, 34, '#3a2a1a', 5); line(-34, 0, 34, 0, '#3a2a1a', 5); c.fillStyle = '#ff7a2a'; c.beginPath(); c.moveTo(0, 30 - 8); c.quadraticCurveTo(-18, 10, -4, -10 + Math.sin(t * 9) * 3); c.quadraticCurveTo(0, 0, 4, -20); c.quadraticCurveTo(22, 8, 0, 22); c.fill(); }
  c.restore();
}
export function rules(t, o = {}) {
  const c = S.c, n = o.n ?? t / 1.3, hi = o.hi ?? -1, fl = .9 + .1 * noise1(t * 7, 2) + .04 * Math.sin(t * 19);
  grad('#1a1008', '#0a0603');
  for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? 'rgba(255,200,140,.035)' : 'rgba(0,0,0,.18)'; c.fillRect(0, i * 92, W, 92); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, i * 92, W, 3); }
  glow(960, 520, 1000, '#ff9a3a', .26 * fl);
  const px = 280, py = 70, pw = 1360, ph = 880; c.save(); c.translate(960, py + ph / 2); c.rotate(-.012 + Math.sin(t * .8) * .002); c.translate(-960, -py - ph / 2);
  c.fillStyle = 'rgba(0,0,0,.5)'; rr(px + 16, py + 26, pw, ph, 10); c.fill();
  const g = c.createLinearGradient(px, py, px + pw, py + ph); g.addColorStop(0, '#ecdcae'); g.addColorStop(1, '#d4bf8a'); c.fillStyle = g; rr(px, py, pw, ph, 10); c.fill();
  c.strokeStyle = 'rgba(120,90,40,.25)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) line(px + 20, py + 170 + i * 82, px + pw - 20, py + 170 + i * 82, 'rgba(90,120,170,.2)', 3);
  c.fillStyle = '#6a6a72'; c.beginPath(); c.arc(px + pw / 2, py + 26, 12, 0, TAU); c.fill();
  hand('AGNES’S RULES', px + pw / 2, py + 100, 96, '#2a1608', { align: 'center', k: clamp(t * 2) }); line(px + 420, py + 150, px + pw - 420, py + 150, '#8a2a1a', 5);
  RULES.forEach((r, i) => {
    const y = py + 270 + i * 155, k = clamp(n - i), bk = pop(n, i, 3, .45), hk = hi === i ? .5 + .5 * Math.sin(t * 5) : 0;
    if (hk) { c.fillStyle = `rgba(255,220,60,${.35 + .25 * hk})`; rr(px + 50, y - 62, pw - 100, 124, 14); c.fill(); }
    if (n > i) { c.save(); c.translate(px + 120, y); c.scale(bk, bk); c.fillStyle = '#9a1c14'; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill(); T(String(i + 1), 0, 4, 76, { fill: '#fff', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false }); c.restore(); }
    const pen = hand(r, px + 200, y, 76, '#1a2a5a', { k: eIO(k), pen: true, t });
    if (k >= 1) ruleIcon(i, px + pw - 90, y, t);
    if (o.strike === i && pen) { const sk = ap(t, o.strikeAt ?? 0, .5); line(px + 190, y + 4, px + 190 + (pen.w + 30) * sk, y - 6, '#c0201a', 9); }
  });
  c.restore();
  flakes(t, 18, .25, '255,220,170', .4); vign(.65);
}

// ============================================================ 5. CLOCK
export function clock(t, o = {}) {
  const c = S.c, cx = 960, cy = 500, R = 320, hAng = h => h / 24 * TAU - Math.PI / 2, xy = (h, r) => [cx + Math.cos(hAng(h)) * r, cy + Math.sin(hAng(h)) * r];
  grad('#05070d', '#0a0f1a');
  const k = pop(t, 0, 2.4, .5); c.save(); c.translate(cx, cy); c.scale(.7 + .3 * k, .7 + .3 * k); c.translate(-cx, -cy); c.globalAlpha *= clamp(t * 5);
  const rim = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R); rim.addColorStop(0, '#9aa4b4'); rim.addColorStop(.5, '#4a5262'); rim.addColorStop(1, '#8a94a4'); c.fillStyle = rim; c.beginPath(); c.arc(cx, cy, R + 26, 0, TAU); c.fill();
  c.fillStyle = '#050608'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
  const sw = eOut(clamp((t - .6) / 1.8));
  const arcR = (h0, h1, col, rad) => { c.strokeStyle = col; c.lineWidth = 34; c.beginPath(); c.arc(cx, cy, rad, hAng(h0), hAng(h0) + (h1 - h0) / 24 * TAU * sw); c.stroke(); };
  arcR(7, 23, '#c98a2a', R - 36); arcR(23, 31, '#2a3a8a', R - 36);
  for (let h = 0; h < 24; h++) { const a = xy(h, R - 4), b = xy(h, R - (h % 3 === 0 ? 26 : 14)); line(a[0], a[1], b[0], b[1], '#aab4c4', h % 3 === 0 ? 6 : 3); }
  for (let h = 0; h < 24; h += 3) { const p = xy(h, R - 84); T(String(h), p[0], p[1], 44, { fill: '#dfe6f2', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false }); }
  const hour = o.hour ?? (6.5 + eIO(clamp((t - 1.0) / 5.5)) * 17.5), hh = ((hour % 24) + 24) % 24;
  const mk = [[7, 'WAKE 7', '#ffd23f', 0.0], [12, 'EAT 12', '#7adc8a', 0.0], [23, 'SLEEP 23', '#8a9cff', 0.0]];
  mk.forEach(([h, lab, col], i) => {
    const d = ((hh - h + 24) % 24), hit = d < 1.2 && hour >= h - .05 ? 1 - d / 1.2 : 0, p = xy(h, R - 36), q = xy(h, R + 90), k2 = pop(t, 1.0 + i * .9, 3, .5);
    c.save(); c.translate(p[0], p[1]); c.scale(1 + hit * .5, 1 + hit * .5); c.fillStyle = col; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 4; c.stroke(); c.restore(); if (hit) glow(p[0], p[1], 150, col, .5 * hit);
    const ax = h === 12 ? q[0] : (h === 7 ? q[0] + 110 : q[0] - 160), ay = h === 12 ? q[1] + 24 : (h === 7 ? q[1] + 10 : q[1] + 60);
    tag(lab, ax, ay, 66, { bg: col, fg: INK, k: k2 });
  });
  // стрелка
  const a = hAng(hh); line(cx, cy, cx + Math.cos(a) * (R - 52), cy + Math.sin(a) * (R - 52), '#f4f6fb', 11); line(cx, cy, cx - Math.cos(a) * 36, cy - Math.sin(a) * 36, '#f4f6fb', 11); c.fillStyle = '#ff5a1f'; c.beginPath(); c.arc(cx, cy, 16, 0, TAU); c.fill();
  c.restore();
  const tm = String(Math.floor(hh)).padStart(2, '0') + ':00'; T(tm, cx, cy + 120, 96, { fill: hh >= 23 || hh < 7 ? '#8a9cff' : UI.key, alpha: clamp((t - .8) * 3) });
  T('KEEP THE CLOCK', W - 400, 90, 64, { fill: '#fff', alpha: ap(t, .1) });
  flakes(t, 26, .3); vign(.5);
}

// ============================================================ 6. SIFFRE
const MD = [['AUG', 31], ['SEP', 30]], dateOf = d => { let m = 0; d = Math.floor(d); while (d >= MD[m][1] && m < 1) { d -= MD[m][1]; m++; } return MD[m][0] + ' ' + (d + 1); };
export function siffre(t, o = {}) {
  const c = S.c, px = 60, py = 110, pw = 940, ph = 800, sy = 250;
  grad('#05080f', '#0a1018');
  c.save(); rr(px, py, pw, ph, 28); c.clip();
  const sg = c.createLinearGradient(0, py, 0, py + sy); sg.addColorStop(0, '#0c1a3a'); sg.addColorStop(1, '#27406a'); c.fillStyle = sg; c.fillRect(px, py, pw, sy);
  for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(90,230,170,${.12 + .05 * Math.sin(t + i)})`; c.beginPath(); c.moveTo(px, py + 40 + i * 24); for (let x = 0; x <= pw; x += 40) c.lineTo(px + x, py + 40 + i * 24 + Math.sin(x * .008 + t * .8 + i) * 20); c.lineTo(px + pw, py + 70 + i * 24); c.lineTo(px, py + 70 + i * 24); c.fill(); }
  const ig = c.createLinearGradient(0, py + sy, 0, py + ph); ig.addColorStop(0, '#dfeefa'); ig.addColorStop(.3, '#9ac4e0'); ig.addColorStop(1, '#3a6a96'); c.fillStyle = ig; c.fillRect(px, py + sy, pw, ph - sy);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(px, py + sy + 60 + i * 80); for (let x = 0; x <= pw; x += 60) c.lineTo(px + x, py + sy + 60 + i * 80 + noise1(x * .02 + i * 5, 3) * 26); c.stroke(); }
  c.fillStyle = '#f4faff'; c.beginPath(); c.moveTo(px, py + sy + 6); for (let x = 0; x <= pw; x += 20) c.lineTo(px + x, py + sy - 10 + fbm1(x * .01, 4) * 26); c.lineTo(px + pw, py + sy + 20); c.lineTo(px, py + sy + 20); c.fill();
  // шахта и пещера
  const cx = px + 470, cy = py + 570; c.fillStyle = '#0a1526'; c.fillRect(cx - 24, py + sy, 48, 150); ell(cx, cy, 380, 190); c.fill();
  const cg = c.createRadialGradient(cx - 40, cy + 30, 20, cx, cy, 380); cg.addColorStop(0, 'rgba(255,190,110,.5)'); cg.addColorStop(.5, 'rgba(60,70,110,.3)'); cg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = cg; ell(cx, cy, 380, 190); c.fill();
  for (let i = 0; i < 6; i++) { const x = cx - 250 + i * 100 + (rnd(i, 2) - .5) * 60, top = cy - 168 + Math.abs(x - cx) * .1, ln = 20 + rnd(i, 1) * 44; c.fillStyle = '#b8d8f0'; c.beginPath(); c.moveTo(x - 10, top); c.lineTo(x + (rnd(i, 4) - .5) * 6, top + ln); c.lineTo(x + 10, top); c.fill(); }
  c.fillStyle = '#1a2a46'; ell(cx, cy + 150, 340, 40); c.fill(); c.fillStyle = '#243a5c'; ell(cx, cy + 140, 330, 30); c.fill();
  // палатка, лампа, человек
  c.fillStyle = '#e8721a'; c.beginPath(); c.moveTo(cx - 180, cy + 140); c.lineTo(cx - 40, cy + 20); c.lineTo(cx + 100, cy + 140); c.fill(); c.fillStyle = '#b8500a'; c.beginPath(); c.moveTo(cx - 40, cy + 20); c.lineTo(cx + 100, cy + 140); c.lineTo(cx + 10, cy + 140); c.fill();
  const lf = .85 + .15 * noise1(t * 8, 3); glow(cx + 190, cy + 40, 150, '#ffc070', .55 * lf); c.fillStyle = '#ffd88a'; c.beginPath(); c.arc(cx + 190, cy + 40, 10 * lf, 0, TAU); c.fill(); line(cx + 190, cy + 50, cx + 190, cy + 140, '#555', 5);
  person(cx + 130, cy + 110, 1.8, '#3a6aa8', { sit: true, bob: Math.sin(t * 1.5) * 2, arms: .1 }); c.fillStyle = 'rgba(220,240,255,.6)'; for (let i = 0; i < 3; i++) { const u = (t * .6 + i / 3) % 1; c.beginPath(); c.arc(cx + 130 - u * 30, cy + 22 - u * 36, 4 + u * 8, 0, TAU); c.globalAlpha = .5 * (1 - u); c.fill(); c.globalAlpha = 1; }
  for (let i = 0; i < 10; i++) { const x = px + 60 + rnd(i, 4) * (pw - 120), y = py + sy + 40 + ((rnd(i, 5) * 500 + t * 12) % 520); c.fillStyle = `rgba(255,255,255,${.4 + .4 * Math.sin(t * 3 + i)})`; c.fillRect(x, y, 3, 3); }
  c.restore(); c.strokeStyle = '#6a8fb0'; c.lineWidth = 6; rr(px, py, pw, ph, 28); c.stroke();
  T('ICE CAVE, 1962', px + pw / 2, py + 52, 60, { fill: '#fff', alpha: ap(t, .2) }); T('NO CLOCK. NO SUN.', px + pw / 2, py + ph + 52, 52, { fill: '#8ad4ff', alpha: clamp((t - 1) * 3) });
  // календари
  const card = (y, lab, col, d, big, at) => { const k = pop(t, at, 3, .5), x = 1060, w = 800, h = 330; c.save(); c.translate(x + w / 2, y + h / 2); c.scale(k, k); c.translate(-x - w / 2, -y - h / 2); c.globalAlpha *= clamp((t - at) * 6);
    c.fillStyle = 'rgba(0,0,0,.45)'; rr(x + 10, y + 16, w, h, 20); c.fill(); c.fillStyle = '#f6f2e6'; rr(x, y, w, h, 20); c.fill(); c.fillStyle = col; rr(x, y, w, 96, 20); c.fill(); c.fillRect(x, y + 60, w, 36);
    T(lab, x + w / 2, y + 50, 64, { fill: '#fff', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false }); T(big, x + w / 2, y + 205, 150, { fill: col, stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false, scale: 1 + .06 * Math.sin(d * 3) * 0 }); c.restore(); };
  const dA = 19 * eOut(clamp((t - 1.6) / 3)), dB = 44 * eOut(clamp((t - 1.6) / 3.4));
  card(120, 'HE THOUGHT:', '#2a6ab0', dA, dateOf(dA), .5); card(560, 'REALITY:', '#c8312b', dB, dateOf(dB), 1.0);
  const lk = pop(t, 5.2, 3, .4); if (lk > .01) { tag('25 DAYS LOST', 1460, 498, 66, { bg: '#d0201f', k: lk, rot: -.05 }); }
  flakes(t, 30, .3); vign(.5);
}

// ============================================================ 7. LAMP MATH
function ghBox(x, y, w, h, n, lit, frost, t) {
  const c = S.c; c.save(); rr(x, y, w, h, 14); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, mixC('#1a3a4a', '#6a2a5a', lit * .6)); g.addColorStop(1, mixC('#0c1c28', '#3a1a30', lit * .6)); c.fillStyle = g; c.fillRect(x, y, w, h);
  if (lit > .01) { const gl = c.createLinearGradient(0, y, 0, y + h); gl.addColorStop(0, `rgba(255,120,200,${.35 * lit})`); gl.addColorStop(1, `rgba(255,220,160,${.25 * lit})`); c.fillStyle = gl; c.fillRect(x, y, w, h); }
  if (frost > 0) { const fg = c.createLinearGradient(x, 0, x + w, 0); fg.addColorStop(0, `rgba(140,200,255,${.75 * frost})`); fg.addColorStop(.5, `rgba(80,140,230,${.6 * frost})`); fg.addColorStop(1, `rgba(140,200,255,${.75 * frost})`); c.fillStyle = fg; c.fillRect(x, y, w * Math.min(1, frost * 1.3), h);
    c.strokeStyle = `rgba(230,246,255,${.8 * frost})`; c.lineWidth = 3; for (let i = 0; i < 20; i++) { const fx = x + rnd(i, 1) * w * frost, fy = y + rnd(i, 2) * h; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + (rnd(i, 3) - .5) * 50, fy + (rnd(i, 4) - .5) * 50); c.stroke(); } }
  c.strokeStyle = 'rgba(190,230,250,.4)'; c.lineWidth = 3; for (let i = 1; i < 12; i++) line(x + i * w / 12, y, x + i * w / 12, y + h, 'rgba(190,230,250,.3)', 3); c.restore();
  c.strokeStyle = frost > .5 ? '#9ac8ff' : '#9ad8e8'; c.lineWidth = 6; rr(x, y, w, h, 14); c.stroke();
  c.fillStyle = '#e8f0f8'; c.beginPath(); c.moveTo(x - 6, y); for (let i = 0; i <= 24; i++) c.lineTo(x + i * w / 24, y - 10 - 6 * Math.abs(Math.sin(i * 1.9 + n))); c.lineTo(x + w + 6, y); c.fill();
}
function bulb(x, y, k, t, i) { const c = S.c, on = k > .02; const fl = on ? .85 + .15 * noise1(t * 6 + i * 9, 3) : 0; if (on) glow(x, y, 90 * k, '#ff7ac0', .5 * fl * k); c.fillStyle = on ? mixC('#ffe6a0', '#ff9ad0', .3) : '#3a4252'; c.beginPath(); c.arc(x, y, 17 * (.9 + .1 * k), 0, TAU); c.fill(); c.fillStyle = '#aab2c0'; rr(x - 9, y + 12, 18, 12, 3); c.fill(); }
export function lampMath(t, o = {}) {
  const c = S.c, gx = 380, gw = 1160, gh = 124, ys = [300, 465, 630, 795].map(y => y - gh / 2);
  grad('#070a14', '#0d1322');
  T('12 LAMPS', 430, 100, 84, { fill: UI.key, alpha: ap(t, .1), scale: .8 + .2 * pop(t, .1) }); T('4 GREENHOUSES', 960, 100, 84, { fill: '#8ad4ff', alpha: ap(t, .6), scale: .8 + .2 * pop(t, .6) }); T('2 PEOPLE', 1500, 100, 84, { fill: '#fff', alpha: ap(t, 1.1), scale: .8 + .2 * pop(t, 1.1) });
  const fr = [0, 1, 2, 3].map(i => i === 0 ? 0 : eOut(clamp((t - (4.2 + i * .35)) / 1.6)));
  ys.forEach((y, i) => { const k = ap(t, .2 + i * .15, .5); c.save(); c.globalAlpha *= k; ghBox(gx, y, gw, gh, i, 1 - fr[i] * 1, fr[i], t); T(String(i + 1), 250, y + gh / 2, 80, { fill: '#fff' }); c.restore(); });
  // лампы
  const slotX = j => gx + 60 + j * ((gw - 120) / 11);
  const own = [1, 5, 9], rest = [0, 2, 3, 4, 6, 7, 8, 10, 11];
  for (let i = 0; i < 12; i++) {
    const gh0 = Math.floor(i / 3), jj = i % 3, k = ap(t, .5 + i * .06, .4); let x, y;
    if (gh0 === 0) { x = slotX(own[jj]); y = ys[0] + 34; }
    else { const home = [gx + 190 + jj * 380, ys[gh0] + 34], tg = [slotX(rest[i - 3]), ys[0] + 34], moved = eIO(clamp((t - (2.6 + (i - 3) * .17)) / 1.1));
      x = lerp(home[0], tg[0], moved); y = lerp(home[1], tg[1], moved) - Math.sin(moved * Math.PI) * 120; }
    c.save(); c.globalAlpha *= k; bulb(x, y, 1, t, i); c.restore();
  }
  // люди
  const pk = ap(t, 1.1, .6); person(1690, 440, 2.2, '#4a7ac8', { bob: Math.sin(t * 3) * 3 }); person(1800, 450, 1.9, '#c85a8a', { bob: Math.sin(t * 3 + 1) * 3 });
  T('ONE GREENHOUSE GETS THE LIGHT', 960, 900, 56, { fill: '#fff', alpha: clamp((t - 3.4) * 3) });
  if (t > 4.8) for (let i = 1; i < 4; i++) snowflake(gx + gw / 2 + Math.sin(t + i) * 8, ys[i] + gh / 2, 44 * pop(t, 4.6 + i * .35), '#e8f6ff', t * .3, 6);
  flakes(t, 40, .35); vign(.5);
}

// ============================================================ 8. THERMO (термометр / компостная куча)
function frostEdges(t, a) {
  if (a <= 0) return; const c = S.c, g = c.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * .98); g.addColorStop(0, 'rgba(170,215,255,0)'); g.addColorStop(1, `rgba(170,215,255,${.34 * a})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const e = i % 4, u = rnd(i, 1), off = 18 + rnd(i, 2) * 50, x = e === 0 ? off : e === 1 ? W - off : u * W, y = e === 2 ? off : e === 3 ? H - off : u * H;
    snowflake(x, y, (12 + rnd(i, 3) * 24) * (.5 + .5 * a), `rgba(225,243,255,${(.5 + .2 * Math.sin(t * 2 + i)) * a})`, rnd(i, 4) * 6 + t * .05, 3); }
}
function thermometer(t, o) {
  const c = S.c, temps = o.temps || [-10, -20, -30], at = [.8, 2.6, 4.4];
  let v = 5; temps.forEach((q, i) => { v = lerp(v, q, eOut(clamp((t - at[i]) / 1.3))); });
  grad('#0a1020', '#0c1830');
  const tx = 560, ty = 150, th = 640, bulbY = ty + th + 55, tw = 74, lo = -40, hi = 10, yOf = x => ty + th * (1 - (x - lo) / (hi - lo));
  const col = mixC('#7fd8ff', '#3a6cff', clamp(-v / 35));
  glow(tx, 520, 600, col, .12);
  c.fillStyle = '#e8f2fc'; rr(tx - tw / 2 - 12, ty - 20, tw + 24, th + 40, tw / 2 + 12); c.fill(); c.beginPath(); c.arc(tx, bulbY, 82, 0, TAU); c.fill();
  c.fillStyle = '#0a1428'; rr(tx - tw / 2, ty - 8, tw, th + 20, tw / 2); c.fill(); c.beginPath(); c.arc(tx, bulbY, 66, 0, TAU); c.fill();
  c.fillStyle = col; c.beginPath(); c.arc(tx, bulbY, 58, 0, TAU); c.fill(); rr(tx - 22, yOf(v), 44, bulbY - yOf(v), 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; rr(tx - 12, yOf(v) + 4, 8, bulbY - yOf(v) - 30, 4); c.fill();
  for (let x = lo; x <= hi; x += 10) { line(tx + tw / 2 + 24, yOf(x), tx + tw / 2 + 62, yOf(x), '#c8d6e8', 6); T(String(x), tx + tw / 2 + 140, yOf(x), 50, { fill: x === 0 ? '#fff' : '#9ab0cc', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false }); }
  c.fillStyle = col; c.beginPath(); c.moveTo(tx - tw / 2 - 40, yOf(v)); c.lineTo(tx - tw / 2 - 14, yOf(v) - 16); c.lineTo(tx - tw / 2 - 14, yOf(v) + 16); c.fill();
  const num = Math.round(v), sh = Math.abs(v - Math.round(v)) > .02 ? 0 : 0, pk = Math.max(...at.map(a => wobble(t, a + .9, 4, 5)));
  T(num + '°C', 1260, 440, 270, { fill: col, sw: .08, scale: 1 + .03 * pk, rot: pk * .01 });
  T('AT NOON', 1260, 620, 76, { fill: '#c9d8ee', alpha: clamp((t - 1.2) * 3) });
  frostEdges(t, clamp(-v / 30) * (.7 + .3 * Math.sin(t * 2) ** 2));
  flakes(t, 90, .6, '235,245,255', 1.6);
}
function compost(t, o) {
  const c = S.c, gy = 740, cx = 960, hy = gy - 130;
  grad('#060b14', '#101a2a'); flakes(t, 50, .5);
  const sn = c.createLinearGradient(0, gy - 20, 0, gy + 40); sn.addColorStop(0, '#dfe9f4'); sn.addColorStop(1, '#8aa0b8'); c.fillStyle = sn; c.fillRect(0, gy - 4, W, 44);
  c.fillStyle = '#2a1c14'; c.fillRect(0, gy + 40, W, H - gy);
  for (let i = 0; i < 40; i++) { c.fillStyle = rnd(i, 3) > .5 ? '#3a281c' : '#1a110c'; ell(rnd(i, 1) * W, gy + 70 + rnd(i, 2) * 270, 20 + rnd(i, 4) * 30, 8 + rnd(i, 5) * 10); c.fill(); }
  const ap2 = ap(t, 0, .8);
  c.save(); c.globalAlpha *= ap2; c.beginPath(); c.moveTo(cx - 740, gy + 30); c.bezierCurveTo(cx - 620, gy - 470, cx + 620, gy - 470, cx + 740, gy + 30); c.closePath(); c.save(); c.clip();
  const hg = c.createRadialGradient(cx, hy, 10, cx, hy, 560); hg.addColorStop(0, '#ff4a2a'); hg.addColorStop(.25, '#e8701e'); hg.addColorStop(.55, '#9a5a22'); hg.addColorStop(1, '#4a3220'); c.fillStyle = hg; c.fillRect(cx - 760, gy - 400, 1520, 460);
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${40 + rnd(i, 3) * 60},${20 + rnd(i, 4) * 30},10,.4)`; ell(cx - 700 + rnd(i, 1) * 1400, gy - 340 + rnd(i, 2) * 370, 14 + rnd(i, 5) * 24, 6 + rnd(i, 6) * 8, rnd(i, 7) * 3); c.fill(); }
  c.restore(); c.strokeStyle = '#2a1608'; c.lineWidth = 6; c.stroke(); c.restore();
  // труба с водой — проходит сквозь кучу
  c.fillStyle = '#7a8694'; rr(80, hy - 24, 1760, 48, 24); c.fill(); c.fillStyle = '#2a323c'; rr(92, hy - 14, 1736, 28, 14); c.fill();
  for (let i = 0; i < 46; i++) { const u = ((i / 46 + t * .12) % 1), x = 92 + u * 1736, hot = clamp((x - 600) / 500), cc = mixC('#4aa8ff', '#ff6a3a', hot); c.fillStyle = cc; c.beginPath(); c.arc(x, hy, 8, 0, TAU); c.fill(); }
  glow(cx, hy, 300, '#ff6a2a', .3 + .08 * Math.sin(t * 3));
  for (let i = 0; i < 18; i++) { const u = (t * .3 + rnd(i, 1)) % 1, x = cx + (rnd(i, 2) - .5) * 800 + Math.sin(u * 6 + i) * 30, y = gy - 300 - u * 380, r = 50 + u * 100; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(235,240,245,${.3 * (1 - u)})`); g.addColorStop(1, 'rgba(235,240,245,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  const pk = pop(t, 1.0); c.save(); c.translate(cx, gy - 345); c.scale(pk, pk); line(0, -80, 0, 215, '#c8d0dc', 12); c.fillStyle = '#ff4a2a'; c.beginPath(); c.arc(0, 215, 14, 0, TAU); c.fill(); c.restore();
  const tv = Math.round(lerp(-5, 60, eOut(clamp((t - 1.0) / 2.2))));
  tag(tv + '°C', cx, 190, 118, { bg: tv > 40 ? '#d0201f' : '#3a7cff', k: pop(t, 1.0, 3, .5) });
  T('COLD WATER IN', 90, hy - 80, 50, { fill: '#8ad4ff', alpha: ap(t, 1.4), align: 'left' }); T('WARM WATER OUT', 1830, hy - 80, 50, { fill: '#ffb07a', alpha: ap(t, 1.8), align: 'right' });
  T('FREE HEAT FROM ROTTING LEAVES', 960, 900, 62, { fill: '#fff', alpha: clamp((t - 2.4) * 3) });
}
export function thermo(t, o = {}) { (o.mode === 'compost' ? compost : thermometer)(t, o); vign(.5); }

// ============================================================ 9. SNOW LOAD
export function snowLoad(t, o = {}) {
  const c = S.c, p = o.p ?? clamp(t / 6.2), x0 = 480, x1 = 1440, base = 870, wall = 650, peak = 470, sag = 46 * p * p * p, ridge = peak + sag;
  grad('#0a1220', '#101c30'); const sk = (t > 5.6 ? Math.sin(t * 60) * 5 * clamp((t - 5.6) * 2) * (o.p == null ? 1 : 0) : 0); c.save(); c.translate(sk, 0);
  c.fillStyle = '#c8d8e8'; c.fillRect(0, base, W, H - base); c.fillStyle = '#9ab0c8'; c.fillRect(0, base + 6, W, 8);
  const mid = (x0 + x1) / 2, rl = x => x < mid ? lerp(wall, ridge, (x - x0) / (mid - x0)) + Math.sin((x - x0) / (mid - x0) * Math.PI) * sag * .4 : lerp(ridge, wall, (x - mid) / (x1 - mid)) + Math.sin((x1 - x) / (x1 - mid) * Math.PI) * sag * .4;
  // стекло и каркас
  c.beginPath(); c.moveTo(x0, base); c.lineTo(x0, wall); for (let x = x0; x <= x1; x += 20) c.lineTo(x, rl(x)); c.lineTo(x1, wall); c.lineTo(x1, base); c.closePath(); const gg = c.createLinearGradient(0, ridge, 0, base); gg.addColorStop(0, 'rgba(140,200,230,.35)'); gg.addColorStop(1, 'rgba(255,170,220,.25)'); c.fillStyle = gg; c.fill(); c.strokeStyle = '#a8d4e8'; c.lineWidth = 8; c.lineJoin = 'round'; c.stroke();
  for (let i = 1; i < 8; i++) { const x = x0 + i * (x1 - x0) / 8; line(x, rl(x), x, base, 'rgba(170,215,235,.55)', 5); }
  // снег
  const th = 14 + 120 * p; c.beginPath(); for (let x = x0 - 20; x <= x1 + 20; x += 20) { const y = rl(Math.max(x0, Math.min(x1, x))) - th * (1 - Math.abs(x - mid) / (mid - x0) * .35) + Math.sin(x * .05) * 3; x === x0 - 20 ? c.moveTo(x, y) : c.lineTo(x, y); } for (let x = x1 + 20; x >= x0 - 20; x -= 20) c.lineTo(x, rl(Math.max(x0, Math.min(x1, x))) + 2); c.closePath();
  const sg = c.createLinearGradient(0, ridge - th, 0, ridge + 30); sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#b8cde4'); c.fillStyle = sg; c.fill(); c.strokeStyle = '#dbe8f6'; c.lineWidth = 4; c.stroke();
  // стрелки нагрузки
  const na = 9; for (let i = 0; i < na; i++) { const x = x0 + 40 + i * (x1 - x0 - 80) / (na - 1), L = 40 + 70 * p, y2 = rl(x) - th * .9 - 14, bob = Math.sin(t * 5 + i) * 5;
    c.strokeStyle = mixC('#ffd23f', '#ff3a2a', p); c.fillStyle = c.strokeStyle; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y2 - L + bob); c.lineTo(x, y2 - 18 + bob); c.stroke(); c.beginPath(); c.moveTo(x - 20, y2 - 28 + bob); c.lineTo(x + 20, y2 - 28 + bob); c.lineTo(x, y2 + bob); c.fill(); }
  // трещина
  if (p > .84) { const ck = clamp((p - .84) / .16); c.strokeStyle = `rgba(255,255,255,${.4 + .6 * ck})`; c.lineWidth = 6; c.beginPath(); const pts = [[mid, ridge + 4], [mid + 40, ridge + 60], [mid + 10, ridge + 110], [mid + 70, ridge + 170], [mid + 40, ridge + 230]]; pts.slice(0, 1 + Math.ceil(ck * 4)).forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); glow(mid + 30, ridge + 100, 160, '#ff5a3a', .35 * ck); }
  c.restore();
  // индикатор нагрузки
  const gx = 1620, gy0 = 250, gh = 560; c.fillStyle = 'rgba(0,0,0,.5)'; rr(gx, gy0, 70, gh, 35); c.fill(); const fh = gh * p; c.fillStyle = mixC('#ffd23f', '#ff2a2a', p); rr(gx + 6, gy0 + gh - fh - 6 + 6, 58, Math.max(12, fh - 6), 29); c.fill(); c.strokeStyle = '#8a9ab0'; c.lineWidth = 4; rr(gx, gy0, 70, gh, 35); c.stroke();
  T('LOAD', gx + 35, gy0 - 40, 50, { fill: '#fff' });
  T('SNOW LOAD', W / 2, 80, 84, { fill: UI.key, alpha: ap(t, 0, .5) });
  T('HUNDREDS OF KG / M²', W / 2, 172, 70, { fill: '#fff', alpha: clamp((t - .6) * 3), scale: .85 + .15 * pop(t, .6) });
  if (p > .9) for (let i = 0; i < 14; i++) { const u = clamp((p - .9) * 10 + (t - 5.8) * .6); const x = mid + (rnd(i, 1) - .5) * 200, y = ridge + 60 + u * 360 * (.5 + rnd(i, 2)) * u; c.fillStyle = `rgba(200,235,255,${.8 - .4 * u})`; c.save(); c.translate(x, y); c.rotate(rnd(i, 3) * 6 + u * 4); c.beginPath(); c.moveTo(0, -14); c.lineTo(10, 12); c.lineTo(-10, 8); c.fill(); c.restore(); }
  flakes(t, 90, .6, '235,245,255', 1.6); vign(.5);
}

// ============================================================ 10. BATTERY
export function battery(t, o = {}) {
  const c = S.c, k = eOut(clamp((t - 1.6) / 3.2)), pct = Math.round(lerp(100, o.to ?? 50, k)), temp = Math.round(lerp(20, -30, k)), bx = 260, by = 330, bw = 900, bh = 380;
  grad('#080d18', '#0e1626'); const col = mixC('#5adc7a', '#ff8a2a', 1 - pct / 100 * .0 - (pct - 50) / 50 * 1);
  const sh = k > .05 && k < .98 ? Math.sin(t * 40) * 2 : 0; c.save(); c.translate(sh, 0);
  c.fillStyle = 'rgba(0,0,0,.45)'; rr(bx + 12, by + 18, bw, bh, 36); c.fill(); c.fillStyle = '#d8e0ee'; rr(bx + bw, by + 110, 56, bh - 220, 14); c.fill();
  c.fillStyle = '#e8eef8'; rr(bx, by, bw, bh, 36); c.fill(); c.fillStyle = '#10182a'; rr(bx + 20, by + 20, bw - 40, bh - 40, 24); c.fill();
  const fw = (bw - 60) * pct / 100; c.save(); rr(bx + 30, by + 30, bw - 60, bh - 60, 16); c.clip(); const fg = c.createLinearGradient(0, by, 0, by + bh); fg.addColorStop(0, col); fg.addColorStop(1, mixC(col, '#000000', .35)); c.fillStyle = fg; c.fillRect(bx + 30, by + 30, fw, bh - 60);
  c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(bx + 30, by + 40, fw, 40); for (let i = 1; i < 10; i++) line(bx + 30 + i * (bw - 60) / 10, by + 30, bx + 30 + i * (bw - 60) / 10, by + bh - 30, 'rgba(0,0,0,.35)', 4); c.restore();
  // «50%» пунктир
  const hx = bx + 30 + (bw - 60) * .5; c.save(); c.setLineDash([14, 12]); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(hx, by - 30); c.lineTo(hx, by + bh + 30); c.stroke(); c.restore();
  // иней по краям
  if (temp < 0) { const fa = clamp(-temp / 30); for (let i = 0; i < 24; i++) { const x = bx + rnd(i, 1) * bw, y = i % 2 ? by + 4 : by + bh - 4; snowflake(x, y, 10 + 14 * fa * rnd(i, 2), `rgba(210,238,255,${.8 * fa})`, i, 3); } }
  // молния
  const bf = pct < 60 ? (Math.sin(t * 14) > .2 ? 1 : .35) : 1; c.save(); c.globalAlpha *= bf; c.fillStyle = '#fff'; c.translate(bx + bw / 2, by + bh / 2); c.beginPath(); c.moveTo(14, -80); c.lineTo(-44, 14); c.lineTo(-6, 14); c.lineTo(-18, 82); c.lineTo(46, -22); c.lineTo(6, -22); c.closePath(); c.globalAlpha *= .8; c.fill(); c.restore();
  c.restore();
  odometerLite(1480, 410, pct, col, t);
  T('COLD BATTERY', 1480, 580, 60, { fill: '#9ad8ff', alpha: ap(t, .3) });
  // термометр-значок
  T(temp + '°C', 1480, 190, 130, { fill: mixC('#9fe4ff', '#4a7cff', clamp(-temp / 30)), alpha: ap(t, .1), sw: .1 });
  T('HOLDS ABOUT HALF ITS CHARGE', W / 2, 880, 62, { fill: '#fff', alpha: clamp((t - 4.2) * 3) });
  T('FULL', bx + 30, by - 50, 44, { fill: '#9ab0cc', align: 'left', alpha: .9 }); T('HALF', hx, by - 62, 44, { fill: '#fff', alpha: clamp((t - 1.2) * 3) });
  frostEdges(t, clamp(-temp / 30) * .8); flakes(t, 40, .35); vign(.5);
}
function odometerLite(x, y, v, col, t) { T(v + '%', x, y, 250, { fill: col, sw: .08, scale: 1 + .02 * Math.sin(t * 9) * (v < 100 ? 1 : 0) }); }

// ============================================================ 11. CO WARNING
function atom(x, y, r, col, a, name, t) {
  const c = S.c, g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, mixC(col, '#ffffff', .45)); g.addColorStop(.5, col); g.addColorStop(1, mixC(col, '#000000', .6)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  T(name, x, y + 2, r * .9, { fill: '#fff', stroke: 'rgba(0,0,0,.4)', sw: .06, shadow: false });
}
export function coWarning(t, o = {}) {
  const c = S.c; grad('#0a0d14', '#12161f');
  T('CARBON MONOXIDE', W / 2, 90, 88, { fill: '#ff6a4a', alpha: ap(t, 0, .5) });
  // молекула CO
  const mx = 500, my = 470, ang = Math.sin(t * .8) * .35, dx = Math.cos(ang) * 120, dy = Math.sin(ang) * 120, mk = pop(t, .3, 2.6, .5);
  c.save(); c.translate(mx, my); c.scale(mk, mk); c.translate(-mx, -my); glow(mx, my, 340, '#ff5a3a', .15);
  const bz = Math.cos(ang) > 0; c.strokeStyle = '#aab2c0'; c.lineWidth = 22; line(mx - dx, my - dy, mx + dx, my + dy, '#9aa2b0', 22); atom(mx - dx, my - dy, 100, '#4a4f5c', 0, 'C', t); atom(mx + dx, my + dy, 88, '#d0302a', 0, 'O', t); c.restore();
  T('CO', mx, 700, 130, { fill: '#fff', alpha: ap(t, .6) });
  // комната
  const rx = 980, ry = 190, rw = 860, rh = 600; c.save(); rr(rx, ry, rw, rh, 26); c.clip(); c.fillStyle = '#1a2230'; c.fillRect(rx, ry, rw, rh); c.fillStyle = '#10151e'; c.fillRect(rx, ry + rh - 110, rw, 110);
  const lg = c.createRadialGradient(rx + 560, ry + 360, 20, rx + 560, ry + 360, 420); lg.addColorStop(0, 'rgba(255,170,90,.35)'); lg.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = lg; c.fillRect(rx, ry, rw, rh);
  // стол с плиткой
  c.fillStyle = '#3a2a1c'; rr(rx + 520, ry + 380, 280, 24, 6); c.fill(); c.fillRect(rx + 540, ry + 404, 20, 96); c.fillRect(rx + 760, ry + 404, 20, 96);
  c.fillStyle = '#7a8694'; rr(rx + 600, ry + 340, 120, 40, 8); c.fill(); for (let i = 0; i < 3; i++) { const u = Math.sin(t * 11 + i * 2); c.fillStyle = '#ff9a3a'; c.beginPath(); c.moveTo(rx + 620 + i * 36, ry + 340); c.quadraticCurveTo(rx + 612 + i * 36, ry + 310 - u * 6, rx + 630 + i * 36, ry + 296 - u * 8); c.quadraticCurveTo(rx + 644 + i * 36, ry + 316, rx + 640 + i * 36, ry + 340); c.fill(); } glow(rx + 660, ry + 330, 110, '#ff8a2a', .4);
  // невидимый газ — едва заметные пунктирные волны
  c.strokeStyle = 'rgba(200,220,255,.13)'; c.lineWidth = 3; c.setLineDash([6, 14]); for (let i = 0; i < 7; i++) { c.lineDashOffset = -t * 20 * (i % 2 ? 1 : -1); c.beginPath(); for (let x = 0; x <= rw; x += 24) { const y = ry + 100 + i * 52 + Math.sin(x * .02 + t * 1.2 + i) * 14; x ? c.lineTo(rx + x, y) : c.moveTo(rx + x, y); } c.stroke(); } c.setLineDash([]);
  // человек в кресле
  const dr = eIO(clamp((t - 1.4) / 3.6)), px = rx + 330, py = ry + 470; c.fillStyle = '#3a2430'; rr(px - 90, py - 120, 180, 150, 26); c.fill(); rr(px - 110, py - 280, 80, 220, 26); c.fill();
  c.fillStyle = '#2a4a7a'; rr(px - 60, py - 180, 120, 130, 30); c.fill(); line(px - 20, py - 40, px + 120, py + 40, '#2a4a7a', 34); line(px + 120, py + 40, px + 120, py + 110, '#1a2a44', 30);
  c.save(); c.translate(px, py - 190); c.rotate(dr * .65); c.fillStyle = '#e8c9a0'; c.beginPath(); c.arc(0, -36, 42, 0, TAU); c.fill(); c.fillStyle = '#c8312b'; c.beginPath(); c.arc(0, -46, 44, Math.PI, 0); c.fill(); c.fillStyle = '#2a1a10'; c.fillRect(-20, -34, 14, 4 * (1 - dr) + 1); c.fillRect(8, -34, 14, 4 * (1 - dr) + 1); c.restore();
  c.restore(); c.strokeStyle = '#4a5a70'; c.lineWidth = 6; rr(rx, ry, rw, rh, 26); c.stroke();
  for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI) * clamp(dr * 3); T('Z', rx + 400 + u * 90 + i * 26, ry + 220 - u * 130, 50 + i * 16, { fill: '#8ad4ff' }); c.globalAlpha = 1; }
  tag('NO SMELL · NO COLOUR', W / 2, 880, 78, { bg: '#d0201f', k: pop(t, 1.2) });
  flakes(t, 20, .2); vign(.55);
}

// ============================================================ 12. VITAMIN D
function sunIcon(x, y, r, t, dim) { const c = S.c; glow(x, y, r * 2.2, '#ffd23f', .4 * (1 - dim)); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * .4; line(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3, x + Math.cos(a) * r * 1.8, y + Math.sin(a) * r * 1.8, mixC('#ffd23f', '#4a4a52', dim), 9); } c.fillStyle = mixC('#ffd23f', '#4a4a52', dim); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ashCloud(x, y, k, t) { const c = S.c; if (k <= 0) return; c.save(); c.globalAlpha *= k; for (let i = 0; i < 9; i++) { const g = c.createRadialGradient(x + (rnd(i, 1) - .5) * 160 + Math.sin(t + i) * 6, y + (rnd(i, 2) - .5) * 60, 0, x + (rnd(i, 1) - .5) * 160, y + (rnd(i, 2) - .5) * 60, 70); g.addColorStop(0, 'rgba(70,60,56,.95)'); g.addColorStop(1, 'rgba(70,60,56,0)'); c.fillStyle = g; c.fillRect(x - 240, y - 140, 480, 280); } c.restore(); }
function skinIcon(x, y, t) { const c = S.c; c.fillStyle = '#e8b890'; rr(x - 90, y - 60, 180, 120, 34); c.fill(); c.strokeStyle = '#a8785a'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#d09a74'; for (let i = 0; i < 10; i++) { c.beginPath(); c.arc(x - 70 + rnd(i, 1) * 140, y - 40 + rnd(i, 2) * 80, 3, 0, TAU); c.fill(); } }
function dBadge(x, y, k, col) { const c = S.c; glow(x, y, 150, col, .45 * k); c.fillStyle = col; c.beginPath(); c.arc(x, y, 80 * k, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); T('D', x, y + 4, 110 * k, { fill: INK, stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false }); }
function uvLamp(x, y, t, k) { const c = S.c; const lg = c.createLinearGradient(0, y, 0, y + 150); lg.addColorStop(0, `rgba(170,90,255,${.6 * k})`); lg.addColorStop(1, 'rgba(170,90,255,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(x - 60, y + 16); c.lineTo(x + 60, y + 16); c.lineTo(x + 130, y + 160); c.lineTo(x - 130, y + 160); c.fill();
  c.fillStyle = '#4a4458'; rr(x - 78, y - 34, 156, 26, 8); c.fill(); c.fillStyle = mixC('#6a4aa0', '#d8a8ff', .5 + .5 * Math.sin(t * 8) * .3); rr(x - 64, y - 8, 128, 24, 12); c.fill(); glow(x, y + 4, 140, '#b070ff', .5 * k); }
function mushroom(x, y, s) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#efe2cc'; rr(-26, -10, 52, 80, 16); c.fill(); c.fillStyle = '#c8a888'; c.beginPath(); c.ellipse(0, -20, 90, 60, 0, Math.PI, 0); c.fill(); c.fillStyle = '#e8d2b0'; c.beginPath(); c.ellipse(0, -20, 90, 20, 0, 0, Math.PI); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-40 + i * 26, -50 + (i % 2) * 12, 7, 0, TAU); c.fill(); } c.restore(); }
function arrowTo(x0, x1, y, t, k, col) { const c = S.c; if (k <= 0) return; const xe = lerp(x0, x1, k); c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 10; c.lineCap = 'round'; c.setLineDash([22, 16]); c.lineDashOffset = -t * 60; c.beginPath(); c.moveTo(x0, y); c.lineTo(xe - 20, y); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(xe, y); c.lineTo(xe - 32, y - 22); c.lineTo(xe - 32, y + 22); c.fill(); c.restore(); }
export function vitaminD(t, o = {}) {
  const c = S.c; grad('#0a0f1a', '#121a2a');
  const y1 = 330, y2 = 720, xs = [300, 800, 1300];
  // ряд 1: солнце → кожа → D, перечёркнуто
  const r1 = ap(t, 0, .5), dim = clamp((t - 1.3) / .8); c.save(); c.globalAlpha *= r1;
  sunIcon(xs[0], y1, 56, t, dim); ashCloud(xs[0] - 10, y1 - 10, dim, t); arrowTo(410, 650, y1, t, ap(t, .5, .5), '#ffd23f'); skinIcon(xs[1], y1, t); arrowTo(920, 1160, y1, t, ap(t, .9, .5), '#ffd23f'); dBadge(xs[2], y1, pop(t, 1.0), '#ffd23f');
  c.restore(); T('SUN', xs[0], y1 + 150, 46, { fill: '#fff', alpha: r1 }); T('SKIN', xs[1], y1 + 150, 46, { fill: '#fff', alpha: r1 }); T('VITAMIN D', xs[2], y1 + 150, 46, { fill: '#fff', alpha: r1 });
  const xk = pop(t, 2.0, 3, .45); if (xk > .01) { c.save(); c.translate(1660, y1); c.scale(xk, xk); line(-70, -70, 70, 70, '#e8281e', 26); line(70, -70, -70, 70, '#e8281e', 26); c.restore(); }
  // ряд 2
  const t2 = 3.4, r2 = ap(t, t2, .5); c.save(); c.globalAlpha *= r2;
  uvLamp(xs[0], y2 - 90, t, 1); arrowTo(410, 650, y2, t, ap(t, t2 + .5, .5), '#c08aff'); mushroom(xs[1], y2 - 10, 1); arrowTo(920, 1160, y2, t, ap(t, t2 + .9, .5), '#c08aff'); dBadge(xs[2], y2, pop(t, t2 + 1.0), '#7adc8a');
  c.restore(); T('UV LAMP', xs[0], y2 + 150, 46, { fill: '#fff', alpha: r2 }); T('MUSHROOM', xs[1], y2 + 150, 46, { fill: '#fff', alpha: r2 }); T('VITAMIN D', xs[2], y2 + 150, 46, { fill: '#fff', alpha: r2 });
  const ck = pop(t, t2 + 1.8, 3, .45); if (ck > .01) { c.save(); c.translate(1660, y2); c.scale(ck, ck); c.strokeStyle = '#4adc6a'; c.lineWidth = 30; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-70, 6); c.lineTo(-20, 56); c.lineTo(76, -56); c.stroke(); c.restore(); }
  flakes(t, 30, .3); vign(.5);
}

// ============================================================ 13. MORSE
// огонь вышки: S O S, единица u секунд, пауза между циклами; возвращает true, если лампа горит в момент t (t0 — старт цикла)
const SOS = [[1, 0], [1, 1], [1, 2], [3, 3], [3, 4], [3, 5], [1, 6], [1, 7], [1, 8]]; // [длина в u, индекс символа]
export function sosSchedule(u = .22) { const ev = []; let x = 0; SOS.forEach(([d], i) => { ev.push({ s: x, e: x + d * u, i }); x += d * u + (i === 2 || i === 5 ? 3 : 1) * u; }); return { ev, cycle: x + 4 * u + 1.4 }; }
export function morseOn(t, u = .22, t0 = 0) { const { ev, cycle } = sosSchedule(u), x = (((t - t0) % cycle) + cycle) % cycle; return ev.find(q => x >= q.s && x < q.e) ? true : false; }
export function morse(t, o = {}) {
  const c = S.c, u = o.u ?? .22, t0 = o.t0 ?? .8, { ev, cycle } = sosSchedule(u), x = (((t - t0) % cycle) + cycle) % cycle, started = t >= t0, act = started ? ev.find(q => x >= q.s && x < q.e) : null, on = !!act;
  grad('#04060c', '#0a0f1c');
  // вышка
  const tx = 400, ty0 = 230, ty1 = 900; c.strokeStyle = '#6a7586'; c.lineWidth = 8; c.lineCap = 'round';
  const hw = y => 28 + (y - ty0) / (ty1 - ty0) * 150;
  line(tx - hw(ty0), ty0, tx - hw(ty1), ty1, '#6a7586', 10); line(tx + hw(ty0), ty0, tx + hw(ty1), ty1, '#6a7586', 10);
  for (let i = 0; i < 9; i++) { const ya = ty0 + i * (ty1 - ty0) / 9, yb = ty0 + (i + 1) * (ty1 - ty0) / 9; line(tx - hw(ya), ya, tx + hw(yb), yb, 'rgba(120,135,155,.8)', 5); line(tx + hw(ya), ya, tx - hw(yb), yb, 'rgba(120,135,155,.8)', 5); line(tx - hw(yb), yb, tx + hw(yb), yb, 'rgba(120,135,155,.8)', 5); }
  c.fillStyle = '#dfe9f4'; c.fillRect(0, ty1, W, H - ty1); c.fillStyle = '#9ab0c8'; ell(tx, ty1 + 6, 330, 18); c.fill();
  if (on) { glow(tx, ty0 - 16, 520, '#ff5a3a', .7); glow(tx, ty0 - 16, 220, '#ffffff', .6); const bg = c.createRadialGradient(tx, ty0, 10, tx, ty0, 900); }
  c.fillStyle = on ? '#fff0e0' : '#4a2a2a'; c.beginPath(); c.arc(tx, ty0 - 16, 24, 0, TAU); c.fill(); c.strokeStyle = '#2a2f3a'; c.lineWidth = 5; c.stroke();
  // символы
  const widths = SOS.map(([d]) => d === 1 ? 46 : 116), gaps = SOS.map((_, i) => i === 2 || i === 5 ? 90 : 34), total = widths.reduce((a, b) => a + b, 0) + gaps.slice(0, 8).reduce((a, b) => a + b, 0);
  let px = 1180 - total / 2; const py = 540, xs0 = [], ls = [];
  SOS.forEach(([d, i], k) => { const w = widths[k], lit = act && act.i === k, done = started && !lit && (x > ev[k].e || false), k2 = ap(t, .2 + k * .06, .4); c.save(); c.globalAlpha *= k2;
    const col = lit ? '#ffffff' : done ? '#ff9a6a' : '#3a3f4c'; if (lit) glow(px + w / 2, py, 120, '#ff5a3a', .8); c.fillStyle = col; rr(px, py - 23, w, 46, 23); c.fill(); c.restore(); xs0.push(px + w / 2); px += w + gaps[k]; });
  [[0, 2, 'S'], [3, 5, 'O'], [6, 8, 'S']].forEach(([a, b, ch], gi) => { const mx = (xs0[a] + xs0[b]) / 2, litc = started && x > ev[b].s, cur = act && act.i >= a && act.i <= b;
    T(ch, mx, 700, 190, { fill: cur ? '#fff' : litc ? '#ff9a6a' : '#4a4f5c', scale: 1 + (cur ? .06 : 0), alpha: ap(t, .5 + gi * .1, .5) }); });
  T('THREE SHORT. THREE LONG. THREE SHORT.', 1180, 340, 56, { fill: '#cfe0f6', alpha: ap(t, .1) });
  T('= S O S', 1180, 880, 96, { fill: UI.key, alpha: clamp((t - 2.4) * 2) });
  flakes(t, 60, .4, '235,245,255', 1.2); vign(.55);
}

// ============================================================ 14. NOTEBOOK
function paper(x, y, w, h, t, o = {}) {
  const c = S.c; c.fillStyle = 'rgba(0,0,0,.5)'; rr(x + 14, y + 22, w, h, 12); c.fill(); const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, o.a || '#f0e6c8'); g.addColorStop(1, o.b || '#dccfa6'); c.fillStyle = g; rr(x, y, w, h, 12); c.fill();
  c.strokeStyle = 'rgba(70,110,170,.28)'; c.lineWidth = 3; for (let yy = y + 150; yy < y + h - 30; yy += 90) { c.beginPath(); c.moveTo(x + 20, yy); c.lineTo(x + w - 20, yy); c.stroke(); }
  c.strokeStyle = 'rgba(190,60,60,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 130, y); c.lineTo(x + 130, y + h); c.stroke();
  c.fillStyle = '#1a1a22'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x + 54, y + 90 + i * 100, 12, 0, TAU); c.fill(); }
}
export function notebook(t, o = {}) {
  const c = S.c, px = 380, py = 90, pw = 1160, ph = 830, fl = .9 + .1 * noise1(t * 6, 4);
  grad('#06070b', '#10131c'); glow(1500, 160, 900, '#ffd8a0', .12 * fl);
  if (o.mode === 'agnes') {
    const flip = eIO(clamp((t - 3.4) / .8)), kx = Math.cos(flip * Math.PI), pk = ap(t, 0, .6);
    c.save(); c.globalAlpha *= pk; c.translate(960, 0); c.scale(Math.abs(kx) < .02 ? .02 : Math.abs(kx), 1); c.translate(-960, 0);
    if (flip < .5) { paper(px, py, pw, ph, t); for (let col = 0; col < 3; col++) for (let r = 0; r < 7; r++) { const v = String(Math.round(10 + rnd(col * 9 + r, 3) * 89)), k = clamp((t - .4 - (col * 7 + r) * .1) / .3); hand(v, px + 220 + col * 320, py + 120 + r * 100, 70, '#2a3550', { k }); } }
    else { paper(px, py, pw, ph, t, { a: '#efe2c2', b: '#d6c79a' }); const L = ['The tower.', 'Go and see.', 'When the sky changes.']; L.forEach((s, i) => hand(s, px + 190, py + 215 + i * 190, 112, '#3a3f4a', { k: clamp((t - 4.3 - i * 1.0) / .9), shake: 4, t, pen: true })); }
    c.restore();
  } else {
    const lines = o.lines || ['NIGHT 41 – 9:12 SOS', 'NIGHT 42 – 9:12 SOS', 'NIGHT 43 – 9:12 SOS', 'NIGHT 44 – 9:12 SOS', 'NIGHT 45 – 9:12 SOS', 'NIGHT 46 – 9:12 SOS', 'NIGHT 47 – 9:12 SOS'];
    const pk = ap(t, 0, .6); c.save(); c.globalAlpha *= pk; c.translate(0, (1 - pk) * 50); paper(px, py, pw, ph, t);
    lines.forEach((s, i) => { const k = clamp((t - .5 - i * .95) / .8); hand(s, px + 190, py + 190 + i * 90, 78, '#1c3a8a', { k, pen: true, t }); if (k >= 1 && t > .5 + i * .95 + .8) { const a = clamp((t - .5 - i * .95 - .8) * 5); hand('✓', px + pw - 150, py + 190 + i * 90, 70, '#b02a1a', { alpha: a }); } });
    c.restore();
  }
  vign(.6);
}

// ============================================================ 15. LOGBOOK
export function logbook(t, o = {}) {
  const c = S.c, px = 220, py = 90, pw = 1480, ph = 840, fl = .88 + .12 * noise1(t * 7, 6), n = o.n ?? 99;
  grad('#05070c', '#0c1018'); glow(960, 500, 1100, '#cfe0ff', .12 * fl);
  const pk = ap(t, 0, .6); c.save(); c.globalAlpha *= pk; c.translate(0, (1 - pk) * 50);
  c.fillStyle = '#2a303a'; rr(px - 40, py - 40, pw + 80, ph + 80, 24); c.fill(); c.fillStyle = '#4a5262'; rr(px - 40, py - 40, pw + 80, 36, 16); c.fill();
  c.fillStyle = '#9aa2b0'; rr(px + pw / 2 - 120, py - 56, 240, 44, 10); c.fill();
  paper(px, py, pw, ph, t, { a: '#e8e4d8', b: '#cfcabb' });
  T('LOGBOOK', px + pw / 2, py + 54, 54, { fill: '#2a2f3a', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false, alpha: .8 });
  const A = [['HANSEN FARM — answered — night 80', .5], ['BROOK FARM — answered — night 204', 2.0], ['HOLLOW CREEK NURSERY — answered — night 602', 3.5]];
  A.forEach(([s, at], i) => hand(s, px + 170, py + 190 + i * 90, 68, '#1c3a9a', { k: clamp((t - at) / 1.3), pen: true, t }));
  const B = ['Lights went out. A child lives here.', 'Leave flour every winter.'];
  B.forEach((s, i) => hand(s, px + 170, py + 500 + i * 90, 72, '#7a1a1a', { k: clamp((t - 5.4 - i * 1.5) / 1.4), pen: true, t }));
  hand('Tomas. My Tomas.', px + 170, py + 740, 110, '#5a3a8a', { k: clamp((t - 8.6) / 1.4), shake: 3.5, t, pen: true });
  c.restore(); vign(.6);
}

// ============================================================ 16. MINE MAP
export function mineMap(t, o = {}) {
  const c = S.c, mx = 140, my = 110, mw = 1640, mh = 790; grad('#05080f', '#0b121f');
  c.save(); rr(mx, my, mw, mh, 26); c.clip(); const g = c.createLinearGradient(0, my, 0, my + mh); g.addColorStop(0, '#1a2a3c'); g.addColorStop(1, '#14202e'); c.fillStyle = g; c.fillRect(mx, my, mw, mh);
  const hills = [[900, 330, 7], [1560, 400, 6], [560, 640, 5]]; hills.forEach(([hx, hy, n2], hi) => { for (let r = 1; r <= n2; r++) { c.strokeStyle = `rgba(120,170,210,${.1 + .02 * r})`; c.lineWidth = 3; c.beginPath(); for (let a = 0; a <= 40; a++) { const q = a / 40 * TAU, rad = r * 42 * (1 + .12 * noise1(a * .5 + hi * 9 + r, 3)); c[a ? 'lineTo' : 'moveTo'](hx + Math.cos(q) * rad * 1.4, hy + Math.sin(q) * rad); } c.closePath(); c.stroke(); } });
  c.strokeStyle = 'rgba(90,160,230,.5)'; c.lineWidth = 12; c.beginPath(); for (let x = mx; x <= mx + mw; x += 30) { const y = my + 560 + Math.sin(x * .006) * 120 + Math.sin(x * .02 + t * 0) * 14; x === mx ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  c.restore(); c.strokeStyle = '#4a6a8a'; c.lineWidth = 6; rr(mx, my, mw, mh, 26); c.stroke();
  const N = [560, 640], Tw = [900, 330], Mn = [1560, 400];
  // линия 20 км
  const pk = ap(t, 2.2, 2.0); c.save(); c.strokeStyle = '#ffd23f'; c.lineWidth = 8; c.lineCap = 'round'; c.setLineDash([2, 22]); c.lineDashOffset = -t * 40; c.beginPath(); c.moveTo(N[0], N[1]); const cp = [1040, 760]; for (let i = 0; i <= 60; i++) { const u = i / 60 * pk, q = [(1 - u) * (1 - u) * N[0] + 2 * u * (1 - u) * cp[0] + u * u * Mn[0], (1 - u) * (1 - u) * N[1] + 2 * u * (1 - u) * cp[1] + u * u * Mn[1]]; c.lineTo(q[0], q[1]); } c.stroke(); c.restore();
  const md = [(1 - pk) * (1 - pk) * N[0] + 2 * pk * (1 - pk) * cp[0] + pk * pk * Mn[0], (1 - pk) * (1 - pk) * N[1] + 2 * pk * (1 - pk) * cp[1] + pk * pk * Mn[1]]; if (pk > 0 && pk < 1) { glow(md[0], md[1], 60, '#ffd23f', .8); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(md[0], md[1], 12, 0, TAU); c.fill(); }
  // питомник
  const kN = pop(t, .3); c.save(); c.translate(N[0], N[1]); c.scale(kN, kN); for (let i = 0; i < 3; i++) { c.fillStyle = '#9ad8e8'; rr(-70 + i * 4, -50 + i * 26, 140, 20, 4); c.fill(); } glow(0, -10, 100, '#ff9ad0', .25 + .05 * Math.sin(t * 4)); c.restore(); T('HOLLOW CREEK', N[0], N[1] + 90, 52, { fill: '#fff', alpha: kN > .3 ? 1 : 0 });
  const kT = pop(t, .9); c.save(); c.translate(Tw[0], Tw[1]); c.scale(kT, kT); line(-26, 50, 0, -70, '#cfd8e6', 7); line(26, 50, 0, -70, '#cfd8e6', 7); line(-14, 10, 14, 10, '#cfd8e6', 5); line(-20, 30, 20, 30, '#cfd8e6', 5); const bl = Math.sin(t * 6) > .2; if (bl) glow(0, -76, 90, '#ff5a3a', .8); c.fillStyle = bl ? '#ff6a4a' : '#6a2a2a'; c.beginPath(); c.arc(0, -76, 10, 0, TAU); c.fill(); c.restore(); T('PIKE HILL', Tw[0], Tw[1] + 110, 52, { fill: '#fff', alpha: kT > .3 ? 1 : 0 });
  const kM = pop(t, 1.5); c.save(); c.translate(Mn[0], Mn[1]); c.scale(kM, kM); c.fillStyle = '#7a5a3a'; c.beginPath(); c.moveTo(-50, 50); c.lineTo(-20, -60); c.lineTo(20, -60); c.lineTo(50, 50); c.closePath(); c.fill(); c.strokeStyle = '#2a1a0a'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#2a1a0a'; c.beginPath(); c.arc(0, -66, 22, 0, TAU); c.fill(); glow(0, 20, 100, '#ffb060', .35); c.restore(); T('THE MINE', Mn[0], Mn[1] + 100, 52, { fill: '#fff', alpha: kM > .3 ? 1 : 0 });
  const mid = [(N[0] + 2 * cp[0] + Mn[0]) / 4 - 10, (N[1] + 2 * cp[1] + Mn[1]) / 4]; tag('20 km', mid[0] + 40, mid[1] + 60, 78, { bg: '#d0201f', k: pop(t, 3.6) });
  T('SO CLOSE', W / 2, 835, 90, { fill: UI.key, alpha: clamp((t - 4.8) * 3), scale: .85 + .15 * pop(t, 4.8) });
  flakes(t, 40, .35); vign(.5);
}

// ============================================================ 17. COMMENT Q / SUBSCRIBE
export function commentQ(t, o = {}) {
  const c = S.c, q = o.q || 'WHAT WOULD YOU GROW?', opts = o.options || ['POTATOES', 'BEANS', 'TOMATOES'], cols = ['#e8b84a', '#7adc8a', '#ff6a5a', '#8ad4ff'];
  grad('#0b1020', '#141c30'); const bx = 260, by = 190, bw = 1400, bh = 640, k = pop(t, 0, 2.6, .5);
  c.save(); c.translate(W / 2, by + bh / 2); c.scale(.75 + .25 * k, .75 + .25 * k); c.globalAlpha *= clamp(t * 6); c.translate(-W / 2, -by - bh / 2);
  c.fillStyle = 'rgba(0,0,0,.45)'; rr(bx + 12, by + 18, bw, bh, 34); c.fill(); c.fillStyle = '#f4f6fa'; rr(bx, by, bw, bh, 34); c.fill();
  // иконка комментария
  c.fillStyle = '#2f7cf6'; c.beginPath(); c.arc(bx + 110, by + 120, 64, 0, TAU); c.fill(); c.fillStyle = '#fff'; rr(bx + 70, by + 90, 80, 56, 16); c.fill(); c.beginPath(); c.moveTo(bx + 88, by + 140); c.lineTo(bx + 80, by + 166); c.lineTo(bx + 112, by + 144); c.fill(); c.fillStyle = '#2f7cf6'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(bx + 92 + i * 18, by + 118 + Math.sin(t * 7 - i * .9) * 4, 6, 0, TAU); c.fill(); }
  T('COMMENTS', bx + 230, by + 120, 64, { fill: '#2a3140', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false, align: 'left' });
  T(q, bx + bw / 2, by + 260, 100, { fill: '#10151f', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false, alpha: clamp((t - .3) * 4) });
  const n = opts.length, cw = 380, gap = 40, x0 = bx + bw / 2 - (n * cw + (n - 1) * gap) / 2;
  opts.forEach((s, i) => { const kk = pop(t, .8 + i * .3, 3, .45), act = Math.floor(t * 1.2) % n === i && t > 2.2, sc = kk * (1 + (act ? .05 + .02 * Math.sin(t * 10) : 0)); c.save(); c.translate(x0 + i * (cw + gap) + cw / 2, by + 430); c.scale(sc, sc); c.fillStyle = cols[i % 4]; rr(-cw / 2, -62, cw, 124, 62); c.fill(); if (act) { c.strokeStyle = '#10151f'; c.lineWidth = 8; c.stroke(); } T(s, 0, 4, 58, { fill: '#10151f', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false }); c.restore(); });
  c.fillStyle = '#e4e8f0'; rr(bx + 60, by + 540, bw - 120, 64, 32); c.fill(); T('Add a comment...', bx + 110, by + 572, 44, { fill: '#8a93a6', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false, align: 'left' }); if (Math.sin(t * 7) > 0) { c.fillStyle = '#2f7cf6'; c.fillRect(bx + 110 + 300, by + 552, 4, 40); }
  c.restore(); flakes(t, 20, .25); vign(.4);
}
export function subscribe(t, o = {}) {
  const c = S.c; grad('#0b0f1a', '#161c2e'); const cx = 960, cy = 480, bw = 1040, bh = 250, ck = 1.7, click = t > ck, press = click ? Math.max(0, 1 - (t - ck) * 7) : 0, k = pop(t, .1, 2.6, .5), sc = k * (1 - .06 * press);
  c.save(); c.translate(cx, cy); c.scale(sc, sc); c.globalAlpha *= clamp(t * 6);
  c.fillStyle = 'rgba(0,0,0,.45)'; rr(-bw / 2 + 10, -bh / 2 + 18, bw, bh, 40); c.fill(); c.fillStyle = click && t > ck + .25 ? '#3a4050' : '#e8221e'; rr(-bw / 2, -bh / 2, bw, bh, 40); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; rr(-bw / 2 + 24, -bh / 2 + 10, bw - 48, 34, 17); c.fill();
  const done = click && t > ck + .25; T(done ? 'SUBSCRIBED' : 'SUBSCRIBE', -80, 6, done ? 130 : 150, { fill: '#fff', stroke: 'rgba(0,0,0,0)', sw: 0, shadow: false });
  const rg = done ? wobble(t, ck + .25, 5, 3) * .6 : Math.sin(t * 6) * .12 * Math.max(0, 1 - ((t * .5) % 1) * 1.6); c.save(); c.translate(bw / 2 - 120, -10); c.scale(1.4, 1.4); c.rotate(rg); c.fillStyle = done ? '#ffd23f' : '#fff'; c.beginPath(); c.moveTo(-34, 36); c.quadraticCurveTo(-34, -10, -22, -26); c.quadraticCurveTo(0, -56, 22, -26); c.quadraticCurveTo(34, -10, 34, 36); c.closePath(); c.fill(); rr(-44, 30, 88, 12, 6); c.fill(); c.beginPath(); c.arc(0, 54, 11, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -58, 8, 0, TAU); c.fill(); c.restore();
  c.restore();
  if (click) { const u = (t - ck) * 1.8; for (let i = 0; i < 3; i++) { const q = clamp(u - i * .15); if (q > 0 && q < 1) { c.strokeStyle = `rgba(255,255,255,${.6 * (1 - q)})`; c.lineWidth = 6; rr(cx - bw / 2 - q * 70, cy - bh / 2 - q * 40, bw + q * 140, bh + q * 80, 40 + q * 40); c.stroke(); } }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, d = eOut(clamp((t - ck - .2) / .7)) * (340 + rnd(i, 1) * 200), al = 1 - clamp((t - ck - .2) / .9); c.fillStyle = rgba(i % 2 ? '#ffd23f' : '#ffffff', al); c.beginPath(); c.arc(cx + 300 + Math.cos(a) * d, cy - 10 + Math.sin(a) * d * .7, 8, 0, TAU); c.fill(); } }
  // курсор
  const cu = eIO(clamp((t - .6) / 1.1)), curx = lerp(1550, cx + 300, cu), cury = lerp(860, cy + 30, cu) + (click ? press * 6 : 0);
  c.save(); c.translate(curx, cury); c.rotate(-.1); c.scale(2.2, 2.2); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30); c.lineTo(8, 23); c.lineTo(14, 36); c.lineTo(20, 33); c.lineTo(14, 21); c.lineTo(24, 21); c.closePath(); c.fill(); c.stroke(); c.restore();
  flakes(t, 24, .25); vign(.45);
}
