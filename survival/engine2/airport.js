// engine2 — аэропорт (эпизод 2). 2.5D-терминал и салон самолёта в настоящей перспективе (камера cam из store3d),
// плюс 2D-локации в координатах кадра 1920x1080 (ширина мира до 3840, пол на FY): перрон, башня, багажный зал, вольеры,
// ангар, топливный склад, трасса, лагерь, забор, кухня. Всё рисуется кодом, кадр зависит только от t.
import { stage } from './depth.js';
import { S, TAU, clamp, lerp, rnd, fbm1, noise1, noise2, mixC, rgba, shadeC, ell, rr, poly, offscreen, eIO, smooth } from './core.js';
import { glow, shade, contactShadow, stars, puff } from './fx.js';
import { cam, proj, poly3 } from './store3d.js';
export const FY = 880;

// ---------- небо ----------
// kind: ash (серо-бурое днём), night, nightash, sun (финал), dusk, storm
export const SKY = {
  ash: ['#4a4540', '#7b746a', '#a29a8c'], night: ['#02040c', '#071330', '#10264a'], nightash: ['#070708', '#18171a', '#2a2724'],
  sun: ['#5f8fc4', '#a9c7de', '#f1e2c0'], dusk: ['#2a2230', '#6b4a44', '#c2805a'], storm: ['#2a2a2c', '#3e3d3e', '#5a5856'], dark: ['#0b0a0a', '#1b1918', '#2e2a26'] };
export function skyGrad(x0, y0, w, h, kind = 'ash') {
  const c = S.c, k = SKY[kind] || SKY.ash, g = c.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, k[0]); g.addColorStop(.65, k[1]); g.addColorStop(1, k[2]); c.fillStyle = g; c.fillRect(x0, y0, w, h);
}
export function skyDraw(t, kind = 'ash', o = {}) {
  const c = S.c, x0 = -1400, w = 6800, top = -900, h = (o.horizon ?? FY - 120) - top + 500;
  skyGrad(x0, top, w, h, kind);
  if (kind === 'night' || kind === 'sun' && o.stars) stars(t, x0, top, w, 900 + 500, { n: 380 });
  if (kind === 'sun') { glow(o.sunX ?? 1500, o.sunY ?? 220, 900, '#fff2c8', .6); c.fillStyle = '#fffbe8'; ell(o.sunX ?? 1500, o.sunY ?? 220, 70, 70); c.fill(); }
  if (kind === 'ash' || kind === 'storm' || kind === 'dusk') {   // слоистая пелена пепла, медленно ползёт
    const sun = o.sunCoin ?? (kind === 'ash' ? .5 : 0); if (sun > 0) { c.fillStyle = `rgba(240,225,200,${.45 * sun})`; ell(o.sunX ?? 1300, o.sunY ?? 230, 46, 46); c.fill(); glow(o.sunX ?? 1300, o.sunY ?? 230, 300, '#e8d8b8', .25 * sun); }
    for (let i = 0; i < 9; i++) { const y = top + 300 + i * 120, sp = (i % 2 ? 1 : -1) * (8 + i * 2);
      c.fillStyle = `rgba(${kind === 'dusk' ? '70,40,40' : '40,36,33'},${.07 + .03 * (i % 3)})`; c.beginPath(); c.moveTo(x0, y + 200);
      for (let x = x0; x <= x0 + w; x += 80) c.lineTo(x, y + fbm1(x * .0012 + t * sp * .001 + i * 3, i) * 120); c.lineTo(x0 + w, y + 260); c.closePath(); c.fill(); }
  }
}
// падающий пепел (как снег, но серый, медленнее, хлопьями), рисуется в кадре
export function ashFall(t, { n = 160, a = .7, wind = 30, speed = 55, size = 3.2, seed = 21, x0 = 0, y0 = 0, w = S.W, h = S.H, col = '200,192,180' } = {}) {
  const c = S.c; c.save();
  for (let i = 0; i < n; i++) { const d = .35 + rnd(i, seed) * .9;
    const x = x0 + ((rnd(i, seed + 1) * w + t * wind * d + Math.sin(t * .7 + i) * 22) % w + w) % w, y = y0 + ((rnd(i, seed + 2) * h + t * speed * d) % h);
    c.fillStyle = `rgba(${col},${a * (.35 + .55 * d)})`; ell(x, y, size * d, size * d * .8, i); c.fill(); }
  c.restore();
}
// слой пепла на поверхности (сугроб): полоса по верху контура
export function ashCap(x0, x1, y, th = 14, seed = 1, col = '#a8a196') {
  const c = S.c; c.fillStyle = col; c.beginPath(); c.moveTo(x0 - 4, y + 2);
  for (let x = x0; x <= x1; x += 12) c.lineTo(x, y - th * (.6 + .4 * Math.abs(noise1(x * .03, seed))));
  c.lineTo(x1 + 4, y + 2); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x0, y - th * .9, x1 - x0, 2);
}
export function ashGround(y = FY, col = '#8f887d', o = {}) {   // земля под пеплом, с мягкими волнами и следами
  const c = S.c, g = c.createLinearGradient(0, y - 30, 0, S.H + 300); g.addColorStop(0, shadeC(col, .15)); g.addColorStop(1, shadeC(col, -.45));
  c.fillStyle = g; c.beginPath(); c.moveTo(-1400, y + 6); for (let x = -1400; x <= 5400; x += 30) c.lineTo(x, y - 6 * noise1(x * .01, 7)); c.lineTo(5400, S.H + 400); c.lineTo(-1400, S.H + 400); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { const yy = y + 20 + i * i * 1.2, xx = -1400 + rnd(i, 3) * 6000; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 300, yy - 6, xx + 700, yy + 3); c.stroke(); }
  if (o.tracks) { c.fillStyle = 'rgba(40,36,32,.25)'; for (let i = 0; i < o.tracks.n; i++) { const x = o.tracks.x0 + i * o.tracks.dx; ell(x, y + 30 + (i % 2) * 18, 18, 6); c.fill(); } }
}

// ---------- самолёт сбоку (A320-подобный). x,y — точка на земле под центром, s — масштаб (1 => длина ~1100 px) ----------
export function plane(t, x, y, s = 1, o = {}) {
  const c = S.c, f = o.facing || 1, ash = o.ash ?? 0, L = 1100, body = '#e9edf0', tail = o.tail || '#2c5d8a';
  c.save(); c.translate(x, y); c.scale(s * f, s);
  const gy = -o.lift || 0;   // взлёт/посадка: lift в пикселях вверх
  c.translate(0, gy); c.rotate(o.pitch || 0);
  const fy = -150;   // ось фюзеляжа
  if (!o.lift) contactShadow(0, 6, 900, 0, .35);
  // шасси
  const gear = o.gear ?? 1; if (gear > 0) { c.strokeStyle = '#2a2e34'; c.lineWidth = 12; for (const gx of [-380, 60, 120]) { c.beginPath(); c.moveTo(gx, fy + 40); c.lineTo(gx, fy + 40 + 95 * gear); c.stroke(); }
    c.fillStyle = '#16181c'; for (const gx of [-380, 60, 120]) { ell(gx, fy + 40 + 95 * gear + 8, 26, 26); c.fill(); } }
  // киль
  shade(() => { c.beginPath(); c.moveTo(380, fy - 40); c.lineTo(520, fy - 330); c.lineTo(600, fy - 330); c.lineTo(560, fy - 40); c.closePath(); }, tail, { bbox: [380, fy - 330, 220, 290], line: 4, spec: .15 });
  // стабилизатор
  shade(() => { c.beginPath(); c.moveTo(430, fy - 20); c.lineTo(620, fy - 60); c.lineTo(640, fy - 40); c.lineTo(470, fy + 10); c.closePath(); }, '#d8dde2', { bbox: [430, fy - 60, 210, 70], line: 3 });
  // фюзеляж
  const fus = () => { c.beginPath(); c.moveTo(-L / 2, fy + 10); c.bezierCurveTo(-L / 2 - 40, fy - 30, -L / 2 + 10, fy - 70, -L / 2 + 90, fy - 72); c.lineTo(440, fy - 72); c.quadraticCurveTo(560, fy - 70, 600, fy - 40); c.lineTo(560, fy + 20); c.quadraticCurveTo(470, fy + 60, 300, fy + 62); c.lineTo(-L / 2 + 80, fy + 62); c.quadraticCurveTo(-L / 2 + 10, fy + 55, -L / 2, fy + 10); c.closePath(); };
  shade(fus, body, { bbox: [-L / 2 - 40, fy - 72, L + 140, 134], lx: 0, ly: -1, light: .25, dark: -.35, spec: .35, line: 4 });
  c.fillStyle = tail; c.save(); fus(); c.clip(); c.fillRect(-L / 2 - 50, fy + 30, L + 200, 8); c.restore();
  // окна и двери
  c.fillStyle = o.windows ? '#ffd890' : '#2b3440'; for (let wx = -L / 2 + 150; wx < 400; wx += 26) { rr(wx, fy - 32, 12, 16, 5); c.fill(); }
  if (o.windows) glow(-50, fy - 24, 520, '#ffc870', .18 * o.windows);
  c.strokeStyle = 'rgba(40,50,60,.6)'; c.lineWidth = 2.5; rr(-L / 2 + 110, fy - 52, 34, 90, 6); c.stroke(); rr(380, fy - 48, 30, 84, 6); c.stroke();
  c.fillStyle = '#1d2733'; c.beginPath(); c.moveTo(-L / 2 + 22, fy - 28); c.lineTo(-L / 2 + 70, fy - 50); c.lineTo(-L / 2 + 96, fy - 46); c.lineTo(-L / 2 + 70, fy - 22); c.closePath(); c.fill();
  // крыло (в перспективе, ближнее) и двигатель
  shade(() => { c.beginPath(); c.moveTo(-120, fy + 30); c.lineTo(160, fy + 34); c.lineTo(250, fy + 120); c.lineTo(110, fy + 120); c.closePath(); }, '#c9cfd5', { bbox: [-120, fy + 30, 370, 90], line: 3 });
  shade(() => { c.beginPath(); c.roundRect(-70, fy + 66, 200, 76, 36); }, '#d4d9de', { bbox: [-70, fy + 66, 200, 76], lx: 0, ly: -1, spec: .4, line: 4 });
  c.fillStyle = '#1a1e24'; ell(-66, fy + 104, 14, 36); c.fill(); c.fillStyle = '#3a4048'; ell(-62, fy + 104, 8, 28); c.fill();
  // огни
  if (o.lights) { const bl = (Math.floor(t * 1.2 + (o.seed || 0)) % 2) ? 1 : 0; glow(560, fy - 330, 60, '#ff4040', .9 * bl); glow(-60, fy + 66, 50, '#ff3030', .7 * (1 - bl));
    if (o.landing) { glow(-L / 2 + 40, fy + 50, 500 * o.landing, '#fffbe0', .9 * o.landing); glow(-L / 2 + 40, fy + 50, 80, '#ffffff', o.landing); } }
  // пепел на крыше, крыле и двигателе
  if (ash > 0) { c.save(); c.globalAlpha = clamp(ash * 1.5); ashCap(-L / 2 + 60, 560, fy - 70, 14 * ash, 3); ashCap(-110, 170, fy + 32, 10 * ash, 5); ashCap(-60, 120, fy + 68, 9 * ash, 6); c.restore();
    if (ash > .5 && gear > 0) { c.fillStyle = '#8f887d'; for (const gx of [-380, 90]) { ell(gx, fy + 150, 90 * ash, 26 * ash); c.fill(); } } }
  c.restore();
}

// ---------- диспетчерская башня (снаружи). x,y — основание, s — масштаб (1 => высота ~760 px) ----------
export function tower(t, x, y, s = 1, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  const sh = 560, cab = 140;
  shade(() => { c.beginPath(); c.moveTo(-70, 0); c.lineTo(-52, -sh); c.lineTo(52, -sh); c.lineTo(70, 0); c.closePath(); }, '#b9b4aa', { bbox: [-70, -sh, 140, sh], lx: -1, ly: 0, line: 4 });
  c.fillStyle = 'rgba(0,0,0,.25)'; for (let yy = -40; yy > -sh + 20; yy -= 60) { rr(-12, yy - 30, 24, 34, 4); c.fill(); }
  // кабина (стакан)
  shade(() => { c.beginPath(); c.moveTo(-150, -sh); c.lineTo(150, -sh); c.lineTo(130, -sh - 30); c.lineTo(-130, -sh - 30); c.closePath(); }, '#7d7a73', { bbox: [-150, -sh - 30, 300, 30], line: 4 });
  const lit = o.lit ?? 0;
  c.beginPath(); c.moveTo(-130, -sh - 30); c.lineTo(-165, -sh - 30 - cab); c.lineTo(165, -sh - 30 - cab); c.lineTo(130, -sh - 30); c.closePath();
  const gg = c.createLinearGradient(0, -sh - 30 - cab, 0, -sh - 30); gg.addColorStop(0, mixC('#1d2c38', '#ffe2a0', lit)); gg.addColorStop(1, mixC('#0f171e', '#d8b070', lit * .8)); c.fillStyle = gg; c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = '#2a2d33'; c.lineWidth = 5; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 38, -sh - 30); c.lineTo(i * 47, -sh - 30 - cab); c.stroke(); }
  if (lit > 0) glow(0, -sh - 100, 300, '#ffd88a', .35 * lit);
  shade(() => { c.beginPath(); c.moveTo(-175, -sh - 30 - cab); c.lineTo(175, -sh - 30 - cab); c.lineTo(150, -sh - 60 - cab); c.lineTo(-150, -sh - 60 - cab); c.closePath(); }, '#8b877e', { bbox: [-175, -sh - 60 - cab, 350, 30], line: 4 });
  // мачта с антенной
  const top = -sh - 60 - cab, mh = 220;
  c.strokeStyle = '#3a3d44'; c.lineWidth = 6; c.beginPath(); c.moveTo(-20, top); c.lineTo(0, top - mh); c.lineTo(20, top); c.stroke();
  c.lineWidth = 2.5; for (let k = 1; k < 8; k++) { const yy = top - k * mh / 8, ww = 20 * (1 - k / 8); c.beginPath(); c.moveTo(-ww, yy); c.lineTo(ww, yy - mh / 8); c.stroke(); }
  const ant = o.antenna ?? 1; if (ant > 0) { c.save(); c.translate(0, top - mh + 10); c.rotate((1 - ant) * 1.4); c.strokeStyle = '#4a4e56'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -90); c.moveTo(-40, -40); c.lineTo(40, -40); c.moveTo(-28, -70); c.lineTo(28, -70); c.stroke(); c.restore(); }
  if (o.beacon) { const b = (Math.floor(t * 1.1) % 2) ? 1 : .2; glow(0, top - mh, 70, '#ff3b30', b); }
  if (o.ash) { c.save(); c.globalAlpha = o.ash; ashCap(-175, 175, -sh - 60 - cab, 12, 4); ashCap(-150, 150, -sh, 10, 5); c.restore(); }
  // мигающий сигнал из окна (SOS / фонарь)
  if (o.signal > 0) { glow(-60, -sh - 95, 220, '#fff4c0', o.signal); glow(-60, -sh - 95, 40, '#ffffff', o.signal); }
  c.restore();
  return { cab: [x - 60 * s, y - (sh + 95) * s], mastTop: [x, y + (top - mh) * s], mastBase: [x, y + top * s] };
}
// SOS: три коротких, три длинных, три коротких; возвращает 0..1 по времени u (с)
export function sosLight(u) { const seq = [.25, .25, .25, .75, .75, .75, .25, .25, .25]; let tt = 0;
  for (const d of seq) { if (u >= tt && u < tt + d) return 1; tt += d + .25; } return 0; }

// ---------- терминал (здание снаружи) ----------
export function terminalFacade(t, x0, x1, y, o = {}) {
  const c = S.c, h = o.h || 260, lit = o.lit ?? 0;
  shade(() => { c.beginPath(); c.moveTo(x0, y); c.lineTo(x0, y - h); c.quadraticCurveTo((x0 + x1) / 2, y - h - 70, x1, y - h); c.lineTo(x1, y); c.closePath(); }, '#9a968e', { bbox: [x0, y - h - 70, x1 - x0, h + 70], line: 4 });
  c.fillStyle = mixC('#1a242c', '#ffd89a', lit); c.fillRect(x0 + 20, y - h + 50, x1 - x0 - 40, h - 90);
  c.strokeStyle = '#2a2d33'; c.lineWidth = 4; for (let xx = x0 + 20; xx <= x1 - 20; xx += 70) { c.beginPath(); c.moveTo(xx, y - h + 50); c.lineTo(xx, y - 40); c.stroke(); }
  c.beginPath(); c.moveTo(x0 + 20, y - h / 2); c.lineTo(x1 - 20, y - h / 2); c.stroke();
  if (lit > 0) glow((x0 + x1) / 2, y - h / 2, (x1 - x0) * .6, '#ffcf80', .15 * lit);
  if (o.ash) { c.save(); c.globalAlpha = o.ash; ashCap(x0, x1, y - h - 10, 16, 8); c.restore(); }
  // телетрапы
  if (o.bridges) for (const bx of o.bridges) { shade(() => { c.beginPath(); c.moveTo(bx, y - h * .55); c.lineTo(bx + 260, y - h * .62); c.lineTo(bx + 260, y - h * .38); c.lineTo(bx, y - h * .3); c.closePath(); }, '#b3b0a8', { bbox: [bx, y - h * .62, 260, h * .32], line: 3 });
    c.strokeStyle = '#3a3d44'; c.lineWidth = 8; c.beginPath(); c.moveTo(bx + 200, y - h * .4); c.lineTo(bx + 200, y); c.stroke(); }
}

// ---------- 2.5D терминал внутри ----------
export const HALL = { hw: 700, ceil: 1000, len: 5200 };
const box3 = (x0, x1, y0, y1, z0, z1, top, front, side, line = 'rgba(10,12,16,.6)') => {   // ящик: видимые грани (камера смотрит в +Z)
  const c = S.c;
  if (poly3([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]])) { c.fillStyle = top; c.fill(); }
  const sx = cam.x < x0 ? x0 : cam.x > x1 ? x1 : null;
  if (sx !== null && poly3([[sx, y0, z0], [sx, y1, z0], [sx, y1, z1], [sx, y0, z1]])) { c.fillStyle = side; c.fill(); }
  if (poly3([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]])) { c.fillStyle = front; c.fill(); c.strokeStyle = line; c.lineWidth = 1.5; c.stroke(); }
};
// o: lights 0..1, sky kind, ashA (пепел за стеклом), board ('cancel'|'off'|'delayed'|'landed'), wrap (плёнка у 32-го выхода), people (силуэты)
export function terminalHall(t, o = {}) {
  const c = S.c, { W, H } = S, Hl = HALL, L = o.lights ?? 1, day = o.day ?? (o.sky !== 'night' && o.sky !== 'nightash' && o.sky !== 'dark');
  const amb = clamp(L * .85 + (day ? .3 : .04)), wallC = mixC('#14161b', '#c9c4b8', amb), floorA = mixC('#0e1013', '#cfcabd', amb), floorB = mixC('#08090b', '#9f9a8e', amb);
  c.fillStyle = '#07080a'; c.fillRect(0, 0, W, H);
  // потолок
  if (poly3([[-Hl.hw, Hl.ceil, -500], [Hl.hw, Hl.ceil, -500], [Hl.hw, Hl.ceil, Hl.len], [-Hl.hw, Hl.ceil, Hl.len]])) { c.fillStyle = mixC('#0c0d10', '#8f8b82', amb * .9); c.fill(); }
  // дальняя стена
  if (poly3([[-Hl.hw, 0, Hl.len], [Hl.hw, 0, Hl.len], [Hl.hw, Hl.ceil, Hl.len], [-Hl.hw, Hl.ceil, Hl.len]])) { c.fillStyle = wallC; c.fill(); }
  // пол (глянец)
  if (poly3([[-Hl.hw, 0, -500], [Hl.hw, 0, -500], [Hl.hw, 0, Hl.len], [-Hl.hw, 0, Hl.len]])) { const hy = proj(0, 0, Hl.len)[1], g = c.createLinearGradient(0, hy, 0, H); g.addColorStop(0, floorB); g.addColorStop(1, floorA); c.fillStyle = g; c.fill(); }
  c.save(); c.strokeStyle = `rgba(0,0,0,${.1 + .1 * amb})`; c.lineWidth = 1.5;
  for (let z = 0; z < Hl.len; z += 120) { const a = proj(-Hl.hw, 0, z), b = proj(Hl.hw, 0, z); if (a[2] > 20 && b[2] > 20) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
  for (let x = -Hl.hw; x <= Hl.hw; x += 120) { const z0 = Math.max(cam.z + 30, -500), a = proj(x, 0, z0), b = proj(x, 0, Hl.len); if (a[2] > 20) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
  c.restore();
  // левая стеклянная стена: снаружи небо, перрон, самолёты
  const glassPts = [[-Hl.hw, 40, -500], [-Hl.hw, 40, Hl.len], [-Hl.hw, 880, Hl.len], [-Hl.hw, 880, -500]];
  c.save(); if (poly3(glassPts)) { c.clip();
    const hz = proj(-Hl.hw - 3000, 0, cam.z + 3000)[1];
    skyGrad(0, hz - 1400, W, 1500, o.sky || 'ash');
    if (o.sky === 'sun') { const sp = proj(-6000, 1800, cam.z + 2500); glow(sp[0], sp[1], 600, '#fff4d0', .5); }
    const gp = c.createLinearGradient(0, hz, 0, H); gp.addColorStop(0, day ? '#8a837a' : '#141416'); gp.addColorStop(1, day ? '#615c55' : '#09090a'); c.fillStyle = gp; c.fillRect(0, hz, W, H - hz);
    const out = stage();   // снаружи: башня и самолёты строго по глубине (дальние раньше)
    for (const pz of [600, 2200, 3800]) { const p = proj(-Hl.hw - 1600, 0, pz); if (p[2] > 60) out.add(p[2], () => plane(t, p[0], p[1], cam.f * .9 / p[2] * 1.6, { ash: o.planeAsh ?? .9, facing: -1, gear: 1 })); }
    const tp = proj(-Hl.hw - 5200, 0, 2600); if (tp[2] > 60 && o.towerOut !== false) out.add(tp[2], () => tower(t, tp[0], tp[1], cam.f * 1.5 / tp[2], { lit: o.towerLit || 0, ash: .8, signal: o.towerSignal || 0 }));
    out.flush();
    if (o.ashA ?? (day ? .7 : .3)) ashFall(t, { n: 220, a: o.ashA ?? (day ? .7 : .3), col: day ? '215,208,196' : '120,116,110' });
    if (o.wrapGlass) { c.fillStyle = 'rgba(220,230,240,.18)'; c.fillRect(0, 0, W, H); }
  } c.restore();
  // переплёты стекла
  c.strokeStyle = mixC('#05060a', '#3a3c42', amb); c.lineWidth = 3;
  for (let z = -500; z <= Hl.len; z += 300) { const a = proj(-Hl.hw, 40, z), b = proj(-Hl.hw, 880, z); if (a[2] > 20) { c.lineWidth = clamp(cam.f * 14 / a[2], 1, 30); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
  for (const yy of [40, 460, 880]) { const zz = Math.max(cam.z + 30, -500), a = proj(-Hl.hw, yy, zz), b = proj(-Hl.hw, yy, Hl.len); if (a[2] > 20) { c.lineWidth = 4; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
  // правая стена: стойки выходов, вывески, магазины
  if (poly3([[Hl.hw, 0, -500], [Hl.hw, 0, Hl.len], [Hl.hw, Hl.ceil, Hl.len], [Hl.hw, Hl.ceil, -500]])) { c.fillStyle = wallC; c.fill(); }
  const gates = o.gates || [[400, '32'], [1900, '31'], [3400, '30']];
  for (const [gz, num] of gates) {
    if (poly3([[Hl.hw, 0, gz - 200], [Hl.hw, 0, gz + 200], [Hl.hw, 300, gz + 200], [Hl.hw, 300, gz - 200]])) { c.fillStyle = mixC('#0b0c0f', '#4b4a47', amb); c.fill(); }   // проход к телетрапу
    if (poly3([[Hl.hw, 360, gz - 140], [Hl.hw, 360, gz + 140], [Hl.hw, 470, gz + 140], [Hl.hw, 470, gz - 140]])) { c.fillStyle = mixC('#2a2410', '#ffd23f', clamp(L + .15)); c.fill(); }
    const p = proj(Hl.hw - 2, 415, gz); if (p[2] > 40) { const s = cam.f / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(s * .55, s); c.fillStyle = '#111'; c.font = '90px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, 0, 0); c.restore(); }
    box3(Hl.hw - 160, Hl.hw - 30, 0, 110, gz - 380, gz - 240, mixC('#16181c', '#d6d2c8', amb), mixC('#0e1013', '#7a756c', amb), mixC('#0a0b0d', '#5e5a53', amb));   // стойка
  }
  if (o.shop) { const z0 = o.shop; if (poly3([[Hl.hw - 2, 0, z0], [Hl.hw - 2, 0, z0 + 700], [Hl.hw - 2, 420, z0 + 700], [Hl.hw - 2, 420, z0]])) { c.fillStyle = mixC('#0d0f14', '#f3e7c8', clamp(L * .9 + .05)); c.fill(); }
    const p = proj(Hl.hw - 2, 470, z0 + 350); if (p[2] > 40) { const s = cam.f / p[2]; c.save(); c.translate(p[0], p[1]); c.scale(s * .5, s); c.fillStyle = mixC('#333', '#c8312b', clamp(L + .2)); c.font = '70px Anton'; c.textAlign = 'center'; c.fillText('DUTY FREE', 0, 0); c.restore(); } }
  // потолочные фермы и светильники
  for (let z = 0; z < Hl.len; z += 600) { if (poly3([[-Hl.hw, Hl.ceil - 10, z], [Hl.hw, Hl.ceil - 10, z], [Hl.hw, Hl.ceil - 70, z + 20], [-Hl.hw, Hl.ceil - 70, z + 20]])) { c.fillStyle = mixC('#060709', '#5d5a54', amb * .8); c.fill(); }
    for (const lx of [-300, 300]) { if (poly3([[lx - 60, Hl.ceil - 80, z + 260], [lx + 60, Hl.ceil - 80, z + 260], [lx + 60, Hl.ceil - 80, z + 340], [lx - 60, Hl.ceil - 80, z + 340]])) { c.fillStyle = mixC('#1d2026', '#fffbef', L); c.fill(); }
      const p = proj(lx, Hl.ceil - 80, z + 300); if (p[2] > 40 && L > .05) glow(p[0], p[1], cam.f * 420 / p[2], '#fff6e0', .3 * L); } }
  // отражения света в полу
  if (L > .05) for (let z = 0; z < Hl.len; z += 600) for (const lx of [-300, 300]) { const p = proj(lx, -500, z + 300); if (p[2] < 40) continue; c.save(); c.translate(p[0], p[1]); c.scale(.5, 1.7); glow(0, 0, cam.f * 160 / p[2], '#fff6e0', .22 * L); c.restore(); }
  if (day) for (let z = -400; z < Hl.len; z += 300) { const p = proj(-Hl.hw + 200, 0, z + 150); if (p[2] < 40) continue; c.save(); c.translate(p[0], p[1]); c.scale(1.6, .35); glow(0, 0, cam.f * 220 / p[2], '#d8d2c4', .18); c.restore(); }
  // ряды кресел (у окна), дальние первыми
  const rows = []; for (let z = 200; z < Hl.len - 300; z += 260) rows.push(z);
  rows.reverse().forEach((z, ri) => { if (z < cam.z + 60) return;
    for (const [x0, x1] of [[-640, -400], [-320, -80]]) {
      box3(x0, x1, 0, 42, z, z + 70, mixC('#0d0f12', '#3d4450', amb), mixC('#050608', '#262b33', amb), mixC('#050608', '#1e232a', amb));   // сиденья
      box3(x0, x1, 42, 105, z + 55, z + 75, mixC('#0d0f12', '#46505e', amb), mixC('#06070a', '#2f3640', amb), mixC('#06070a', '#262b33', amb));   // спинки
      if (o.trash && rnd(ri, x0) > .55) { const p = proj(lerp(x0, x1, rnd(ri, 3)), 44, z + 30); if (p[2] > 40) { const s = cam.f / p[2]; c.fillStyle = mixC('#111', '#c8b48a', amb); rr(p[0] - 10 * s, p[1] - 12 * s, 20 * s, 12 * s, 3 * s); c.fill(); } }
    }
  });
  // табло вылетов (висит над проходом)
  if (o.board !== false) departureBoard(t, o.boardZ ?? 1500, o.board || 'cancel', L, o.boardT ?? 0);
  // плёнка вокруг зоны 32 (кокон)
  if (o.wrap) { const z = 300; c.save(); if (poly3([[-650, 0, z], [650, 0, z], [650, 700, z], [-650, 700, z]])) { c.fillStyle = 'rgba(215,228,240,.12)'; c.fill(); c.clip();
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3; for (let i = 0; i < 30; i++) { const a = proj(-650 + i * 45, 0, z), b = proj(-650 + i * 45 + 30, 700, z); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(a[0] + 40, (a[1] + b[1]) / 2, b[0], b[1]); c.stroke(); } } c.restore(); }
  return { amb };
}
// табло вылетов: строки рейсов; mode cancel/delayed/landed/off; flip — перелистывание букв 0..1 от boardT
export const FLIGHTS = [['07:40', 'OSLO', 'SK 492'], ['08:05', 'HOME', 'BA 1132'], ['08:20', 'DUBLIN', 'EI 155'], ['08:55', 'ROME', 'AZ 211'], ['09:10', 'BERLIN', 'LH 903'], ['09:35', 'LISBON', 'TP 1351'], ['10:00', 'PARIS', 'AF 1781']];
export function departureBoard(t, z, mode, L, t0 = 0) {
  const c = S.c, x0 = -260, x1 = 260, y0 = 560, y1 = 760;
  const lit = mode === 'off' ? 0 : 1;
  if (poly3([[x0 - 10, y0 - 10, z], [x1 + 10, y0 - 10, z], [x1 + 10, y1 + 10, z], [x0 - 10, y1 + 10, z]])) { c.fillStyle = '#0a0b0e'; c.fill(); c.strokeStyle = '#2b2e35'; c.lineWidth = 3; c.stroke(); }
  for (const xx of [x0 + 40, x1 - 40]) { const a = proj(xx, y1 + 10, z), b = proj(xx, HALL.ceil, z); if (a[2] > 30) { c.strokeStyle = '#1a1c20'; c.lineWidth = 3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
  if (!lit) return; const p = proj(x0, y1, z); if (p[2] < 40) return; const s = cam.f / p[2];
  c.save(); c.translate(p[0], p[1]); c.scale(s, s); c.font = '19px Anton'; c.textBaseline = 'top';
  FLIGHTS.forEach((f, i) => { const y = 14 + i * 26; c.fillStyle = '#ffd23f'; c.textAlign = 'left'; c.fillText(f[0], 14, y); c.fillText(f[1], 90, y); c.fillText(f[2], 230, y);
    let st = 'CANCELLED', col = '#ff5a3c'; if (mode === 'delayed' && i === 1) { st = 'DELAYED'; col = '#ffd23f'; } if (mode === 'landed' && i === 1) { st = 'LANDED'; col = '#5adc7a'; } if (mode === 'ontime') { st = i === 1 ? 'BOARDING' : 'ON TIME'; col = '#5adc7a'; }
    c.fillStyle = col; c.fillText(st, 360, y); });
  c.restore(); glow(p[0] + 260 * s, p[1] + 100 * s, 300 * s, '#ffcf60', .12);
}

// ---------- 2.5D салон самолёта ----------
export function cabin(t, o = {}) {
  const c = S.c, { W, H } = S, warm = o.warm ?? .8, len = 2400, hw = 180, hh = 210;
  c.fillStyle = '#050506'; c.fillRect(0, 0, W, H);
  const lt = z => clamp(.12 + warm * Math.exp(-Math.pow((z - (o.heaterZ ?? 250)) / 520, 2)) + (o.lights || 0));
  for (let z = len; z > cam.z; z -= 80) {   // кольца фюзеляжа: пол, стены, потолок
    const k = lt(z), z1 = z - 80;
    if (poly3([[-hw, 0, z], [hw, 0, z], [hw, 0, z1], [-hw, 0, z1]])) { c.fillStyle = mixC('#0a0809', '#5a4a52', k); c.fill(); }
    if (poly3([[-60, 1, z], [60, 1, z], [60, 1, z1], [-60, 1, z1]])) { c.fillStyle = mixC('#0b0607', '#7a3a3e', k); c.fill(); }   // ковровая дорожка
    for (const sd of [-1, 1]) { if (poly3([[sd * hw, 0, z], [sd * hw, 0, z1], [sd * (hw - 40), hh, z1], [sd * (hw - 40), hh, z]])) { c.fillStyle = mixC('#0c0c0e', '#cfc8bc', k * .9); c.fill(); }
      if (poly3([[sd * (hw - 40), hh, z], [sd * (hw - 40), hh, z1], [sd * 40, hh + 30, z1], [sd * 40, hh + 30, z]])) { c.fillStyle = mixC('#0a0a0c', '#e3ddd2', k * .8); c.fill(); }
      const wp = proj(sd * (hw - 8), 120, z - 40); if (wp[2] > 30) { const s = cam.f / wp[2]; c.fillStyle = o.night ? '#05070c' : mixC('#3a3632', '#a39b8e', .6); ell(wp[0], wp[1], 9 * s, 14 * s); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2 * s; c.stroke(); } }
  }
  for (let z = len; z > cam.z; z -= 80) { const k = lt(z); if (poly3([[-40, hh + 30, z], [40, hh + 30, z], [40, hh + 30, z - 80], [-40, hh + 30, z - 80]])) { c.fillStyle = mixC('#0a0a0c', '#ece6da', k * .8); c.fill(); }
    const lp = proj(0, hh + 28, z - 40); if (lp[2] > 30 && (o.lights || 0) > 0) glow(lp[0], lp[1], cam.f * 60 / lp[2], '#fff4d8', .4 * o.lights); }
  if (poly3([[-hw, 0, len], [hw, 0, len], [hw - 40, hh + 30, len], [-hw + 40, hh + 30, len]])) { c.fillStyle = mixC('#0a0a0c', '#b8b0a2', lt(len)); c.fill(); }
  for (let z = len - 80; z > cam.z + 40; z -= 85) { const k = lt(z);   // ряды кресел
    for (const sd of [-1, 1]) { const x0 = sd > 0 ? 62 : -hw + 20, x1 = sd > 0 ? hw - 20 : -62;
      box3(x0, x1, 0, 48, z, z + 50, mixC('#0b0d12', '#3b4a72', k), mixC('#06070a', '#2b3655', k), mixC('#05060a', '#222a44', k));
      box3(x0, x1, 48, 115, z + 44, z + 58, mixC('#0b0d12', '#45568a', k), mixC('#06070a', '#33406a', k), mixC('#05060a', '#28335a', k)); } }
  if (o.film) { const z = o.film; c.save(); if (poly3([[-hw, 0, z], [hw, 0, z], [hw - 40, hh + 30, z], [-hw + 40, hh + 30, z]])) { c.fillStyle = 'rgba(225,235,245,.32)'; c.fill(); c.clip();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; for (let i = 0; i < 22; i++) { const a = proj(-hw + i * 17, 0, z), b = proj(-hw + i * 17 + 20, hh, z); c.beginPath(); c.moveTo(a[0], a[1]); c.bezierCurveTo(a[0] + 30, a[1] - 100, b[0] - 30, b[1] + 100, b[0], b[1]); c.stroke(); } } c.restore(); }
  if (warm > 0) { const p = proj(0, 30, o.heaterZ ?? 250); if (p[2] > 30) { glow(p[0], p[1], cam.f * 300 / p[2], '#ff8a3a', .45 * warm); } }
}

// ---------- чемодан ----------
// x,y — низ по центру; w,h — размер; o: col, hard, tag (текст бирки), rot, open (0..1 — крышка), handle
export function suitcase(x, y, w, h, o = {}) {
  const c = S.c, col = o.col || '#5a6470';
  c.save(); c.translate(x, y); c.rotate(o.rot || 0);
  if (!o.noShadow) contactShadow(0, 2, w * 1.2, 0, .35);
  // колёсики и ручка
  c.fillStyle = '#15171b'; ell(-w * .35, -2, w * .07, w * .07); c.fill(); ell(w * .35, -2, w * .07, w * .07); c.fill();
  if (o.handle) { c.strokeStyle = '#2a2d33'; c.lineWidth = Math.max(2, w * .05); c.beginPath(); c.moveTo(-w * .2, -h); c.lineTo(-w * .2, -h - h * .45 * o.handle); c.lineTo(w * .2, -h - h * .45 * o.handle); c.lineTo(w * .2, -h); c.stroke(); }
  const body = () => { c.beginPath(); c.roundRect(-w / 2, -h, w, h - w * .06, Math.min(w, h) * .12); };
  shade(body, col, { bbox: [-w / 2, -h, w, h], lx: -.7, ly: -.6, spec: o.hard ? .35 : .1, line: Math.max(1.5, w * .035) });
  if (o.hard) { c.strokeStyle = rgba(shadeC(col, -.5), .5); c.lineWidth = Math.max(1, w * .02); for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-w / 2 + i * w / 5, -h + 8); c.lineTo(-w / 2 + i * w / 5, -w * .1); c.stroke(); } }
  else { c.strokeStyle = rgba(shadeC(col, -.5), .6); c.lineWidth = Math.max(1, w * .025); c.setLineDash([w * .04, w * .04]); c.beginPath(); c.roundRect(-w / 2 + w * .08, -h + w * .08, w * .84, h - w * .24, 8); c.stroke(); c.setLineDash([]); }
  c.fillStyle = '#1b1d22'; rr(-w * .18, -h - w * .06, w * .36, w * .08, w * .03); c.fill();   // верхняя ручка
  if (o.tag) { c.strokeStyle = '#d8d2c2'; c.lineWidth = 2; c.beginPath(); c.moveTo(w * .1, -h - w * .02); c.lineTo(w * .3, -h + h * .18); c.stroke();
    c.save(); c.translate(w * .3, -h + h * .18); c.rotate(.15); c.fillStyle = '#f2ecd8'; rr(-w * .14, 0, w * .28, w * .42, 4); c.fill(); c.strokeStyle = '#2a2d33'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#2a63b8'; c.fillRect(-w * .14, w * .03, w * .28, w * .06); c.fillStyle = '#111'; c.font = `${Math.max(8, w * .12)}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.tag, 0, w * .24); c.restore(); }
  if (o.lock) { c.fillStyle = '#c9a94a'; rr(-w * .08, -h * .62, w * .16, w * .12, 3); c.fill(); c.strokeStyle = '#4a3a10'; c.lineWidth = 1.5; c.stroke(); }
  c.restore();
}
export const BAGCOL = ['#5a6470', '#2f4f7a', '#7a2f3a', '#3c6a4a', '#2a2a2e', '#8a6a3a', '#6a4a7a', '#b24a2a', '#3a3a44', '#7a8088', '#1f5e6a', '#a08a5a'];
// гора чемоданов (кэш на offscreen): возвращает канвас; рисовать drawImage
export function bagPile(w, h, seed = 1, dens = 1) {
  return offscreen(w, h, (g, k) => { const sv = S.c; S.c = g;
    for (let i = 0; i < 70 * dens; i++) { const u = rnd(i, seed), v = Math.pow(rnd(i, seed + 1), .7), bw = 70 + rnd(i, seed + 2) * 70, bh = bw * (1.1 + rnd(i, seed + 3) * .5);
      const px = 40 + u * (w - 80), top = h - (1 - Math.abs(u - .5) * 1.6) * h * .9; const py = lerp(h, Math.max(top + bh, h * .1 + bh), v);
      suitcase(px, py, bw, bh, { col: BAGCOL[Math.floor(rnd(i, seed + 4) * BAGCOL.length)], hard: rnd(i, seed + 5) > .5, rot: (rnd(i, seed + 6) - .5) * 1.2, noShadow: true }); }
    S.c = sv; });
}

// ---------- собака Рук (спрингер-спаниель: белая с печёночно-коричневыми пятнами, длинные висячие уши) ----------
// x,y — пол под серединой, s — масштаб (1 => длина ~240 px). o: pose stand|walk|run|sit|lie|sniff, facing, ph (фаза шага), wag, bark (0..1), look
export function dog(t, x, y, s = 1, o = {}) {
  const c = S.c, f = o.facing || 1, pose = o.pose || 'stand', ph = o.ph ?? t * (pose === 'run' ? 2.6 : 1.6), WH = '#f4f1ea', BR = '#6b3a22', BRs = '#4e2a18', INK = '#16181d';
  const lw = 4;
  c.save(); c.translate(x, y); c.scale(s * f, s);
  contactShadow(0, 2, 240, 0, .4);
  const sit = pose === 'sit' ? 1 : 0, lie = pose === 'lie' ? 1 : 0, run = pose === 'run' ? 1 : 0, walk = pose === 'walk' || run ? 1 : 0, sniff = pose === 'sniff' ? 1 : 0;
  const bob = walk ? Math.abs(Math.sin(ph * TAU)) * (run ? 14 : 5) : 0, by = -95 + bob * -1 + lie * 52 + sit * 8;
  const tilt = sit ? -.42 : sniff ? .12 : run ? Math.sin(ph * TAU) * .08 : 0;
  const legSw = a => walk ? Math.sin((ph + a) * TAU) * (run ? .75 : .4) : 0;
  const leg = (lx, ly, a, near, back) => {   // нога: бедро + голень + лапа
    let ang = legSw(a), len = 58; if (lie) { ang = back ? -1.35 : 1.35; len = 50; }
    if (sit && back) { c.fillStyle = near ? WH : shadeC(WH, -.2); c.strokeStyle = INK; c.lineWidth = lw; ell(lx - 6, -24, 34, 24, 0); c.fill(); c.stroke(); ell(lx + 18, -8, 18, 9); c.fill(); c.stroke(); return; }
    const kx = lx + Math.sin(ang) * len * .55, ky = ly + Math.cos(ang) * len * .55, fx = kx + Math.sin(ang * (back ? .4 : 1.3)) * len * .5, fy = Math.min(-4, ky + Math.cos(ang) * len * .5);
    c.strokeStyle = INK; c.lineWidth = 19; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx, ly); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke();
    c.strokeStyle = near ? WH : shadeC(WH, -.22); c.lineWidth = 12; c.stroke(); c.fillStyle = near ? WH : shadeC(WH, -.22); ell(fx + 6, fy + 2, 12, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  };
  c.save(); c.translate(0, by); c.rotate(tilt);
  leg(-60, 6, .5, 0, 1); leg(52, 4, 0, 0, 0);   // дальние
  // хвост
  const wag = (o.wag ?? (walk ? .6 : .3)) * Math.sin(t * 14), tx = -92;
  c.save(); c.translate(tx, -14); c.rotate(-.5 + wag * .6 + sit * .9); c.fillStyle = WH; c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(-30, -30, -52, -26); c.quadraticCurveTo(-34, -6, 0, 8); c.closePath(); c.fill(); c.stroke(); c.restore();
  // туловище
  const torso = () => { c.beginPath(); c.ellipse(0, 0, 96, 40, 0, 0, TAU); };
  shade(torso, WH, { bbox: [-96, -40, 192, 80], line: lw, lineC: INK, spec: .15 });
  c.save(); torso(); c.clip(); c.fillStyle = BR; ell(-20, -26, 46, 26, .2); c.fill(); ell(46, -10, 26, 30); c.fill(); for (let i = 0; i < 9; i++) { ell(-70 + rnd(i, 3) * 140, -10 + rnd(i, 4) * 40, 4, 4); c.fill(); } c.restore();
  leg(-48, 10, 0, 1, 1); leg(62, 8, .5, 1, 0);   // ближние
  // голова
  const hx = 96, hy = -36 + (sniff ? 58 : 0) - sit * 6, hr = (o.look || 0) * .2 + (sniff ? .5 : 0) - (o.bark || 0) * .25;
  c.save(); c.translate(hx, hy); c.rotate(hr);
  c.fillStyle = BR; c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(-26, 14); c.quadraticCurveTo(-10, -42, 30, -34); c.quadraticCurveTo(62, -24, 70, 2); c.quadraticCurveTo(76, 16, 62, 22); c.lineTo(10, 26); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = WH; c.beginPath(); c.moveTo(34, -30); c.quadraticCurveTo(52, -10, 70, 4); c.quadraticCurveTo(70, 18, 58, 20); c.quadraticCurveTo(44, 0, 30, -24); c.closePath(); c.fill();   // белая проточина
  c.fillStyle = INK; ell(70, 2, 8, 6); c.fill();   // нос
  const bk = o.bark || 0; if (bk > 0) { c.fillStyle = '#3a1416'; c.beginPath(); c.moveTo(40, 20); c.lineTo(68, 16); c.lineTo(60, 20 + 16 * bk); c.closePath(); c.fill(); }
  const bl = (o.blink ?? 0) || ((t * .37 + x * .001) % 3.2 < .12) ? 1 : 0; c.fillStyle = INK; if (bl) { c.fillRect(22, -12, 12, 3); } else { ell(28, -12, 6, 7); c.fill(); c.fillStyle = '#fff'; ell(30, -15, 2, 2); c.fill(); }
  // ухо: длинное, висячее, качается
  const es = Math.sin(t * 3 + ph * TAU) * (walk ? .18 : .05) + (run ? .35 : 0);
  c.save(); c.translate(-4, -18); c.rotate(es); c.fillStyle = BRs; c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-24, 10, -26, 54, -6, 66); c.bezierCurveTo(10, 70, 22, 44, 14, 4); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-6 + i * 4, 14); c.quadraticCurveTo(-14 + i * 4, 40, -4 + i * 4, 60); c.stroke(); } c.restore();
  if (o.collar !== false) { c.strokeStyle = '#1f5fa8'; c.lineWidth = 7; c.beginPath(); c.moveTo(-22, 8); c.quadraticCurveTo(-14, 26, 6, 28); c.stroke(); c.fillStyle = '#e8c860'; ell(-6, 30, 6, 6); c.fill(); }
  c.restore(); c.restore();
  if (bk > .3) { c.save(); c.globalAlpha = bk; c.strokeStyle = '#fff'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { const a = -.5 + i * .5, r = 40 + i * 14; c.beginPath(); c.arc(hx + 70, hy - 4, r, a - .25, a + .25); c.stroke(); } c.restore(); }
  c.restore();
}

// ---------- люди (не герой): стикмен из styles/stick + маска, очки, жилет, борода ----------
export const PEOPLE = {
  dalton: { skin: '#e6e3dc', top: '#e8c51e', topSh: '#b89a12', shoes: '#2a2420', hair: '#8a8a86', kind: 'jacket', beard: '#9a9890' },
  staff: { skin: '#e6e3dc', top: '#f0a21e', topSh: '#c27c12', shoes: '#2a2420', hair: '#3a2c24', kind: 'jacket' },
  staff2: { skin: '#e2e5e8', top: '#d8e03a', topSh: '#aab02a', shoes: '#2a2420', hair: '#6b4426', kind: 'jacket' },
  kofi: { skin: '#dcd9d2', top: '#3a5a8a', topSh: '#2a4266', shoes: '#2a2420', hair: '#1a1614', kind: 'jacket' },
  henrik: { skin: '#ece9e2', top: '#6a6f78', topSh: '#4e535c', shoes: '#2a2420', hair: '#e8e6e0', kind: 'hoodie', beard: '#e2e0da' },
  shape: { skin: '#3a3a3e', top: '#2a2a2e', topSh: '#1a1a1e', shoes: '#111', hair: '#111', kind: 'jacket' },
  pilot: { skin: '#e9e6e0', top: '#1d2a44', topSh: '#121c30', shoes: '#111', hair: '#4a3020', kind: 'jacket' },
};
export function gearOn(c, X, Y, R, { mask = false, goggles = false, beard = null, lean = 0, bottle = false } = {}) {   // поверх drawStick (голова в Y - R*4.95)
  const hx = X + Math.sin(lean) * R * 4.95, hy = Y - R * 4.95 * Math.cos(lean);
  if (beard) { c.fillStyle = beard; c.strokeStyle = '#1b1b1f'; c.lineWidth = Math.max(1.5, R * .06); c.beginPath(); c.moveTo(hx - R * .7, hy + R * .25); c.quadraticCurveTo(hx, hy + R * 1.45, hx + R * .7, hy + R * .25); c.quadraticCurveTo(hx, hy + R * .62, hx - R * .7, hy + R * .25); c.fill(); c.stroke(); }
  if (mask) { c.fillStyle = bottle ? 'rgba(200,220,235,.85)' : '#e8ebee'; c.strokeStyle = '#1b1b1f'; c.lineWidth = Math.max(1.5, R * .06); c.beginPath(); c.ellipse(hx, hy + R * .45, R * .55, R * .38, 0, 0, TAU); c.fill(); c.stroke();
    if (bottle) { c.fillStyle = '#5a8a6a'; c.fillRect(hx - R * .2, hy + R * .75, R * .4, R * .25); } else { c.strokeStyle = 'rgba(0,0,0,.25)'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(hx - R * .4, hy + R * (.45 + i * .15)); c.lineTo(hx + R * .4, hy + R * (.45 + i * .15)); c.stroke(); } } }
  if (goggles) { c.fillStyle = 'rgba(140,200,230,.75)'; c.strokeStyle = '#1b1b1f'; c.lineWidth = Math.max(1.5, R * .07); rr(hx - R * .75, hy - R * .38, R * 1.5, R * .48, R * .2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; rr(hx - R * .6, hy - R * .3, R * .4, R * .12, R * .05); c.fill(); }
}

// ---------- 2D-локации ----------
// перрон: небо, терминал, башня вдали, самолёты, земля в пепле. o: sky, ash (0..1 толщина), planes:[[x, s, facing]], towerX, runway (огни 0..1)
export function apron(t, o = {}) {
  const c = S.c, gy = o.gy ?? FY - 80;
  skyDraw(t, o.sky || 'ash', { horizon: gy, sunCoin: o.sunCoin, sunX: o.sunX, sunY: o.sunY });
  c.fillStyle = mixC('#1a1816', '#6d665c', o.sky === 'night' || o.sky === 'nightash' ? .1 : .8); c.beginPath(); c.moveTo(-1400, gy); for (let x = -1400; x <= 5400; x += 60) c.lineTo(x, gy - 30 - 40 * Math.abs(noise1(x * .004, 9))); c.lineTo(5400, gy + 10); c.lineTo(-1400, gy + 10); c.fill();
  if (o.facade !== false) terminalFacade(t, o.fx0 ?? -600, o.fx1 ?? 1100, gy, { lit: o.termLit || 0, ash: 1, bridges: [700] });
  if (o.towerX != null) tower(t, o.towerX, gy, o.towerS ?? .62, { lit: o.towerLit || 0, ash: 1, signal: o.towerSignal || 0, antenna: o.antenna ?? 1, beacon: o.beacon });
  ashGround(gy, o.sky === 'sun' ? '#a39b8e' : o.sky === 'night' || o.sky === 'nightash' ? '#2e2c2a' : '#8f887d', { tracks: o.tracks });
  if (o.runway) runwayLights(t, gy, o.runway, o.runwayX ?? -1400);
  const st = stage(); for (const [px, ps, pf, po] of (o.planes || [])) st.add(1 / ps, () => plane(t, px, gy + 60 * ps, ps, { facing: pf, ash: o.planeAsh ?? (o.sky === 'sun' ? .4 : 1), ...(po || {}) })); st.flush();   // меньший — дальше
}
export function runwayLights(t, gy, k, x0 = -1400) {   // два ряда огней в перспективе
  const c = S.c; for (let i = 0; i < 40; i++) { const u = i / 40, x = x0 + u * 6800, yN = gy + 150, yF = gy + 40; for (const yy of [yF, yN]) { const on = clamp(k * 40 - i * .6); if (on <= 0) continue; glow(x, yy, yy === yN ? 46 : 26, '#fff0b8', .8 * on); c.fillStyle = `rgba(255,250,220,${on})`; ell(x, yy, yy === yN ? 6 : 4, 3); c.fill(); } }
}
// багажный зал: стена, лента (движется, если belt>0), горы чемоданов (кэш), чемодан 47 на ленте
export function baggageHall(t, o = {}) {
  const c = S.c, { W } = S, L = o.light ?? .6, fy = FY;
  const wall = c.createLinearGradient(0, -200, 0, fy); wall.addColorStop(0, mixC('#0b0c0e', '#5d5a55', L)); wall.addColorStop(1, mixC('#0f1012', '#8a857c', L)); c.fillStyle = wall; c.fillRect(-1400, -300, 6800, fy + 300);
  c.fillStyle = mixC('#08090a', '#3c3a36', L); for (let x = -1400; x < 5400; x += 420) c.fillRect(x, -300, 26, fy + 300);
  c.fillStyle = mixC('#1a1a10', '#ffd23f', clamp(L + .1)); rr(260, 60, 520, 90, 8); c.fill(); c.fillStyle = '#111'; c.font = '62px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BAGGAGE  RECLAIM  4', 520, 106);
  if (o.piles) for (const [img, x, y, sc] of o.piles) c.drawImage(img, x, y - img.height * sc, img.width * sc, img.height * sc);
  // пол
  const g = c.createLinearGradient(0, fy, 0, S.H + 300); g.addColorStop(0, mixC('#0c0d0f', '#7a766e', L)); g.addColorStop(1, mixC('#060707', '#4a4740', L)); c.fillStyle = g; c.fillRect(-1400, fy, 6800, 900);
  // лента-карусель (вид сбоку): короб + пластины
  const by = fy - 10, bh = 120, bx0 = o.bx0 ?? -200, bx1 = o.bx1 ?? 2400;
  shade(() => { c.beginPath(); c.rect(bx0, by - bh, bx1 - bx0, bh); }, mixC('#1a1c20', '#8c929a', L), { bbox: [bx0, by - bh, bx1 - bx0, bh], lx: 0, ly: -1, line: 4 });
  const off = (t * (o.belt || 0) * 60) % 70; c.fillStyle = mixC('#0c0d10', '#2e3238', L); c.fillRect(bx0, by - bh - 22, bx1 - bx0, 24);
  c.strokeStyle = mixC('#050607', '#15171a', L); c.lineWidth = 3; for (let x = bx0 + off; x < bx1; x += 70) { c.beginPath(); c.moveTo(x, by - bh - 22); c.lineTo(x - 12, by - bh + 2); c.stroke(); }
  if (o.bags) for (const b of o.bags) suitcase(b.x + ((o.belt || 0) * t * 60 % 1), by - bh - 20, b.w, b.h, { col: b.col, hard: b.hard, tag: b.tag, lock: b.lock, handle: 0 });
  return { beltTop: by - bh - 20 };
}
export function kennels(t, o = {}) {   // вольеры таможни: бетон, решётки
  const c = S.c, L = o.light ?? .5, fy = FY;
  c.fillStyle = mixC('#0b0c0d', '#6e6c66', L); c.fillRect(-1400, -300, 6800, fy + 300);
  c.fillStyle = mixC('#101112', '#2d4a7a', L); rr(300, 80, 700, 90, 6); c.fill(); c.fillStyle = mixC('#444', '#fff', L); c.font = '56px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BORDER FORCE  K9', 650, 126);
  const g = c.createLinearGradient(0, fy, 0, S.H + 200); g.addColorStop(0, mixC('#0a0a0a', '#5e5c56', L)); g.addColorStop(1, mixC('#050505', '#3a3934', L)); c.fillStyle = g; c.fillRect(-1400, fy, 6800, 800);
  for (let i = 0; i < 6; i++) { const x0 = -200 + i * 480;
    c.fillStyle = mixC('#070708', '#3e3d3a', L); c.fillRect(x0, 300, 440, fy - 300);
    if (o.open === i) continue;
    c.strokeStyle = mixC('#121315', '#8d939b', L); c.lineWidth = 7; for (let x = x0 + 20; x < x0 + 440; x += 34) { c.beginPath(); c.moveTo(x, 300); c.lineTo(x, fy); c.stroke(); }
    c.lineWidth = 12; c.strokeRect(x0, 300, 440, fy - 300); c.fillStyle = mixC('#222', '#e8e2d2', L); rr(x0 + 150, 330, 140, 50, 4); c.fill(); c.fillStyle = '#222'; c.font = '30px Anton'; c.fillText(i === 2 ? 'ROOK' : ['MAX', 'BELLA', '', 'TESS', 'ODIN', 'JUNO'][i], x0 + 220, 356);
    c.fillStyle = mixC('#111', '#b0aaa0', L); ell(x0 + 330, fy - 14, 36, 12); c.fill(); }
}
export function hangar(t, o = {}) {   // ангар техобслуживания: генератор, бочки, свет
  const c = S.c, L = o.light ?? .4, fy = FY;
  const g = c.createLinearGradient(0, -300, 0, fy); g.addColorStop(0, mixC('#060707', '#3a3c3e', L)); g.addColorStop(1, mixC('#0b0b0c', '#6a6860', L)); c.fillStyle = g; c.fillRect(-1400, -300, 6800, fy + 300);
  c.strokeStyle = mixC('#050505', '#26282a', L); c.lineWidth = 14; for (let x = -1200; x < 5200; x += 300) { c.beginPath(); c.moveTo(x, fy); c.lineTo(x + 150, -100); c.lineTo(x + 300, fy); c.stroke(); }
  const fg = c.createLinearGradient(0, fy, 0, S.H + 200); fg.addColorStop(0, mixC('#0a0a0a', '#5a5850', L)); fg.addColorStop(1, mixC('#050505', '#333230', L)); c.fillStyle = fg; c.fillRect(-1400, fy, 6800, 800);
}
export function generator(t, x, y, s = 1, o = {}) {   // дизель-генератор на раме, трясётся, когда работает, выхлоп
  const c = S.c, run = o.run ?? 0, jit = run * Math.sin(t * 90) * 1.6;
  c.save(); c.translate(x + jit, y); c.scale(s, s); contactShadow(0, 4, 520, 0, .5);
  shade(() => { c.beginPath(); c.rect(-250, -40, 500, 40); }, '#3a3d42', { bbox: [-250, -40, 500, 40], line: 4 });
  shade(() => { c.beginPath(); c.roundRect(-230, -260, 460, 220, 14); }, '#d8a21e', { bbox: [-230, -260, 460, 220], spec: .25, line: 5 });
  c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 8; i++) c.fillRect(-180 + i * 30, -220, 14, 120);
  c.fillStyle = '#1a1c20'; rr(80, -220, 120, 70, 6); c.fill(); c.fillStyle = run ? '#5adc7a' : '#3a2a2a'; ell(110, -185, 10, 10); c.fill(); c.fillStyle = run ? '#ffd23f' : '#3a3a2a'; ell(150, -185, 10, 10); c.fill();
  c.fillStyle = '#111'; c.font = '34px Anton'; c.textAlign = 'center'; c.fillText('DIESEL', 140, -110);
  c.fillStyle = '#2a2d33'; rr(-200, -320, 40, 70, 6); c.fill();
  c.restore();
  if (run > 0) for (let k = 0; k < 4; k++) { const ph = (t * .9 + k / 4) % 1; puff(t, t - ph * 1.8, x - 180 * s, y - 320 * s, { n: 5, spread: 100 * s, up: 1.2, life: 1.8, size: 22 * s, color: '60,58,56', a: .45 * run, drag: 1.2, g: -60, seed: 40 + k, cone: .7 }); }
}
export function fuelFarm(t, o = {}) {   // белые резервуары авиатоплива под пеплом
  const c = S.c, gy = FY - 40; skyDraw(t, o.sky || 'ash', { horizon: gy }); ashGround(gy);
  for (const [x, r, h] of [[300, 260, 420], [900, 300, 480], [1560, 260, 420], [2150, 230, 380]]) {
    shade(() => { c.beginPath(); c.rect(x - r, gy - h, r * 2, h); }, '#dcdad4', { bbox: [x - r, gy - h, r * 2, h], lx: -1, ly: 0, light: .3, dark: -.4, spec: .25, line: 5 });
    c.fillStyle = '#cac6be'; ell(x, gy - h, r, r * .16); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 4; c.stroke(); c.save(); c.globalAlpha = .95; ashCap(x - r, x + r, gy - h + 4, 16, x); c.restore();
    c.fillStyle = '#c62828'; c.fillRect(x - r, gy - h * .55, r * 2, 18); c.fillStyle = '#111'; c.font = `${r * .3}px Anton`; c.textAlign = 'center'; c.fillText('JET A-1', x, gy - h * .32);
    c.strokeStyle = '#555'; c.lineWidth = 3; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(x + r - 30, gy - k * h / 9); c.lineTo(x + r - 30, gy - (k + 1) * h / 9 + 4); c.stroke(); } }
  c.strokeStyle = '#6a6862'; c.lineWidth = 16; c.beginPath(); c.moveTo(-200, gy - 40); c.lineTo(2600, gy - 40); c.stroke();
  ashFall(t, { n: 120, a: .6 });
}
// трасса: мёртвые машины в пробке, заправка с рухнувшей крышей
export function highway(t, o = {}) {
  const c = S.c, gy = FY - 120; skyDraw(t, o.sky || 'ash', { horizon: gy });
  c.fillStyle = '#5d574f'; c.fillRect(-1400, gy - 4, 6800, 10); ashGround(gy + 60, '#958e83');
  c.fillStyle = '#6f695f'; c.fillRect(-1400, gy + 70, 6800, 160); c.fillStyle = 'rgba(255,255,255,.12)'; for (let x = -1400; x < 5400; x += 160) c.fillRect(x, gy + 145, 80, 8);
  for (let i = 0; i < (o.cars ?? 9); i++) { const x = -300 + i * 330 + rnd(i, 7) * 80, y = gy + 120 + (i % 2) * 70; deadCar(x, y, .9 + (i % 2) * .15, ['#7a2f2a', '#2f4f6a', '#d8d4cc', '#3a3d44', '#8a6a3a', '#2f6a4a'][i % 6], i); }
  if (o.station) { const sx = o.station; c.strokeStyle = '#3a3d44'; c.lineWidth = 16; for (const px of [sx - 280, sx + 280]) { c.beginPath(); c.moveTo(px, gy + 60); c.lineTo(px, gy - 60); c.stroke(); }
    c.save(); c.translate(sx, gy - 40); c.rotate(.22); shade(() => { c.beginPath(); c.rect(-380, -40, 760, 50); }, '#c8c2b4', { bbox: [-380, -40, 760, 50], line: 4 }); c.fillStyle = '#c62828'; c.fillRect(-380, -10, 760, 14); ashCap(-380, 380, -40, 26, 3); c.restore();
    for (const px of [sx - 120, sx + 120]) { shade(() => { c.beginPath(); c.rect(px - 40, gy - 50, 80, 110); }, '#d8d4cc', { bbox: [px - 40, gy - 50, 80, 110], line: 4 }); }
    c.fillStyle = '#16181d'; c.font = '40px Anton'; c.textAlign = 'center'; c.fillText('FUEL', sx, gy - 140); }
}
// лагерь эвакуации: палатки под пеплом, кресты, простыня с надписью
export function camp(t, o = {}) {
  const c = S.c, gy = FY - 80; skyDraw(t, o.sky || 'ash', { horizon: gy }); ashGround(gy, '#9a9388');
  for (let i = 0; i < 26; i++) { const x = -300 + i * 160 + rnd(i, 2) * 60, row = i % 3, y = gy + 40 + row * 70, s = .7 + row * .25;
    c.save(); c.translate(x, y); c.scale(s, s); const col = ['#3c6a8a', '#2f5a3a', '#8a6a3a', '#6a3a3a'][i % 4];
    shade(() => { c.beginPath(); c.moveTo(-80, 0); c.lineTo(0, -90 + rnd(i, 4) * 20 * (rnd(i, 5) > .7 ? 2 : 0)); c.lineTo(80, 0); c.closePath(); }, col, { bbox: [-80, -90, 160, 90], line: 4 });
    c.fillStyle = '#121212'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(0, -40); c.lineTo(14, 0); c.fill(); ashCap(-70, 10, -60, 12, i); c.restore(); }
  if (o.crosses) for (let i = 0; i < 18; i++) { const x = 1700 + (i % 6) * 110 + (i > 5 ? 50 : 0), y = gy - 10 + Math.floor(i / 6) * 60; c.strokeStyle = '#4a3a2a'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 70); c.moveTo(x - 26, y - 50); c.lineTo(x + 26, y - 50); c.stroke(); }
  if (o.sign) { const sx = o.sign[0], sy = o.sign[1]; c.strokeStyle = '#3a2a1a'; c.lineWidth = 12; c.beginPath(); c.moveTo(sx - 300, gy + 40); c.lineTo(sx - 300, sy - 20); c.moveTo(sx + 300, gy + 40); c.lineTo(sx + 300, sy - 20); c.stroke();
    c.fillStyle = '#ece6d6'; c.beginPath(); c.moveTo(sx - 300, sy); for (let x = -300; x <= 300; x += 30) c.lineTo(sx + x, sy + Math.sin(x * .05 + t * 2) * 6); c.lineTo(sx + 300, sy + 230); for (let x = 300; x >= -300; x -= 30) c.lineTo(sx + x, sy + 230 + Math.sin(x * .05 + t * 2.3) * 8); c.closePath(); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#9a1a14'; c.font = '62px Caveat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MOVED SOUTH', sx, sy + 50); c.fillText('CHOLERA', sx, sy + 115); c.font = '40px Caveat'; c.fillText('do not drink the water', sx, sy + 180); }
}
// забор ночью (сетка-рабица на столбах)
export function fence(t, x0, x1, y, h = 420, o = {}) {
  const c = S.c, rattle = o.rattle || 0;
  c.save(); for (let x = x0; x <= x1; x += 300) { c.strokeStyle = '#2a2c30'; c.lineWidth = 12; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); }
  c.strokeStyle = 'rgba(150,160,170,.45)'; c.lineWidth = 2; const sh = Math.sin(t * 40) * rattle * 6;
  for (let x = x0; x <= x1; x += 26) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + h * .5 + sh, y - h); c.stroke(); c.beginPath(); c.moveTo(x, y); c.lineTo(x - h * .5 + sh, y - h); c.stroke(); }
  c.strokeStyle = '#3a3c40'; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, y - h); c.lineTo(x1, y - h); c.stroke();
  c.strokeStyle = 'rgba(160,160,170,.6)'; c.lineWidth = 2; for (let x = x0; x < x1; x += 40) { c.beginPath(); c.arc(x + 20, y - h - 14, 14, 0, TAU); c.stroke(); }
  c.restore();
}
// пожарная машина аэропорта (сбоку): мигалки, фары
export function fireTruck(t, x, y, s = 1, o = {}) {
  const c = S.c, on = o.on ?? 0; c.save(); c.translate(x, y); c.scale(s * (o.facing || 1), s); contactShadow(0, 4, 900, 0, .5);
  shade(() => { c.beginPath(); c.roundRect(-420, -300, 840, 240, 20); }, '#c8231c', { bbox: [-420, -300, 840, 240], spec: .3, line: 5 });
  shade(() => { c.beginPath(); c.moveTo(250, -300); c.lineTo(420, -300); c.lineTo(440, -140); c.lineTo(250, -140); c.closePath(); }, '#d8d2c8', { bbox: [250, -300, 190, 160], line: 4 });
  c.fillStyle = '#1d2733'; rr(280, -280, 130, 90, 8); c.fill(); c.fillStyle = '#f2f0e8'; c.fillRect(-420, -180, 670, 16);
  for (const wx of [-300, -120, 300]) { c.fillStyle = '#16181c'; ell(wx, -50, 62, 62); c.fill(); c.fillStyle = '#8a8f96'; ell(wx, -50, 26, 26); c.fill(); }
  const b = Math.floor(t * 6) % 2; c.fillStyle = on ? (b ? '#3a8aff' : '#ff3a30') : '#5a2a2a'; rr(-200, -330, 160, 30, 8); c.fill();
  if (on) { glow(-120, -315, 600, b ? '#3a8aff' : '#ff3a30', .55); glow(430, -170, 500, '#fffbe0', .6); }
  c.restore();
}
// кухня бортового питания: здание снаружи
export function cateringBuilding(t, x, y, s = 1, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  shade(() => { c.beginPath(); c.rect(-500, -320, 1000, 320); }, '#b8b4aa', { bbox: [-500, -320, 1000, 320], line: 5 });
  c.fillStyle = '#2c5d8a'; c.fillRect(-500, -320, 1000, 60); c.fillStyle = '#fff'; c.font = '52px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SKY KITCHEN  FLIGHT CATERING', 0, -290);
  c.fillStyle = '#3a3d44'; for (let i = 0; i < 3; i++) { rr(-430 + i * 300, -200, 220, 200, 4); c.fill(); }
  c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) for (let k = 1; k < 8; k++) { c.beginPath(); c.moveTo(-430 + i * 300, -200 + k * 25); c.lineTo(-210 + i * 300, -200 + k * 25); c.stroke(); }
  if (o.lit) { c.fillStyle = '#ffd890'; rr(320, -230, 120, 80, 4); c.fill(); glow(380, -190, 200, '#ffc870', .4); }
  ashCap(-500, 500, -320, 20, 9); c.restore();
}
// кабина башни изнутри: панорамные окна, пульты с огоньками, рация
export function towerCab(t, o = {}) {
  const c = S.c, { W, H } = S, L = o.light ?? .4;
  skyDraw(t, o.sky || 'ash', { horizon: 700, sunCoin: o.sunCoin });
  c.fillStyle = mixC('#2a2724', '#7a746a', o.sky === 'sun' ? 1 : .6); c.fillRect(-1400, 700, 6800, 200);   // земля далеко внизу
  for (let i = 0; i < 6; i++) plane(t, -400 + i * 520, 760, .16, { ash: o.sky === 'sun' ? .4 : 1, facing: i % 2 ? 1 : -1 });
  if (o.ashA) ashFall(t, { n: 120, a: o.ashA });
  c.fillStyle = '#121316'; for (let x = -1400; x < 5400; x += 420) { c.beginPath(); c.moveTo(x, -300); c.lineTo(x + 60, -300); c.lineTo(x + 30, 740); c.lineTo(x - 10, 740); c.fill(); }
  c.fillStyle = mixC('#07080a', '#3a3a3e', L); c.fillRect(-1400, -300, 6800, 120);
  // пульт
  shade(() => { c.beginPath(); c.moveTo(-1400, 740); c.lineTo(5400, 740); c.lineTo(5400, 1400); c.lineTo(-1400, 1400); c.closePath(); }, mixC('#0d0e10', '#4a4c50', L), { bbox: [-1400, 740, 6800, 660], lx: 0, ly: -1, line: 4 });
  for (let i = 0; i < 90; i++) { const x = -1300 + i * 75, y = 790 + (i % 3) * 30, on = o.radio ? (rnd(i, 3) > .3 ? .6 + .4 * Math.sin(t * 2 + i) : 0) : 0; c.fillStyle = on ? (rnd(i, 4) > .5 ? '#5adc7a' : '#ffd23f') : '#1a1c1e'; ell(x, y, 6, 6); c.fill(); if (on) glow(x, y, 20, '#5adc7a', .35 * on); }
  if (o.radioAt) radioSet(t, o.radioAt[0], o.radioAt[1], o.radioAt[2] || 1, { on: o.radio, needle: o.needle });
}
export function radioSet(t, x, y, s = 1, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  shade(() => { c.beginPath(); c.roundRect(-220, -170, 440, 170, 14); }, '#3a3e44', { bbox: [-220, -170, 440, 170], spec: .2, line: 5 });
  c.fillStyle = o.on ? '#0e2a14' : '#0b0c0d'; rr(-190, -145, 220, 70, 6); c.fill();
  if (o.on) { c.fillStyle = '#7dff9a'; c.font = '40px Anton'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('121.500', -175, -108); glow(-80, -110, 160, '#5adc7a', .3); }
  for (let i = 0; i < 2; i++) { shade(() => ell(100 + i * 80, -100, 30, 30), '#22252a', { bbox: [70 + i * 80, -130, 60, 60], line: 4 }); c.strokeStyle = '#ddd'; c.lineWidth = 4; c.beginPath(); c.moveTo(100 + i * 80, -100); c.lineTo(100 + i * 80 + Math.sin(t * .3 + i) * 20, -122); c.stroke(); }
  for (let i = 0; i < 6; i++) { c.fillStyle = o.on && (i < 4 || Math.sin(t * 9 + i) > 0) ? '#5adc7a' : '#1d2022'; ell(-170 + i * 40, -40, 9, 9); c.fill(); }
  c.strokeStyle = '#16181d'; c.lineWidth = 6; c.beginPath(); c.moveTo(-200, -20); c.bezierCurveTo(-300, 40, -300, 120, -240, 150); c.stroke(); c.fillStyle = '#2a2d33'; rr(-280, 130, 70, 110, 20); c.fill();
  c.restore();
}
// ---------- реквизит крупно ----------
export function boardingPass(x, y, s, rot, text, k = 1) {   // посадочный талон, на обороте пишут правило
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(-330, -140, 680, 300, 16); c.fill();
  c.fillStyle = '#f4efe2'; rr(-340, -150, 680, 300, 16); c.fill(); c.strokeStyle = '#2a2d33'; c.lineWidth = 3; c.stroke();
  c.setLineDash([8, 8]); c.beginPath(); c.moveTo(160, -150); c.lineTo(160, 150); c.stroke(); c.setLineDash([]);
  c.fillStyle = 'rgba(42,99,184,.2)'; c.font = '44px Anton'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('BOARDING PASS', -310, -110);
  c.fillStyle = '#1a2a5a'; c.font = '52px Caveat'; const lines = text.split('\n'); lines.forEach((ln, i) => { const n = Math.floor(ln.length * clamp(k * lines.length - i)); c.fillText(ln.slice(0, n), -300, -30 + i * 62); });
  c.restore();
}
export function notebook(x, y, s, rot, lines, k = 1, o = {}) {   // журнал радиосвязи, строки появляются по k (0..1)
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(-470, -330, 960, 680, 12); c.fill();
  c.fillStyle = '#2a3a2a'; rr(-480, -340, 960, 680, 12); c.fill();
  c.fillStyle = '#efe8d4'; rr(-460, -320, 450, 640, 6); c.fill(); rr(10, -320, 450, 640, 6); c.fill();
  c.strokeStyle = 'rgba(80,110,160,.35)'; c.lineWidth = 2; for (let yy = -208; yy < 300; yy += 78) { c.beginPath(); c.moveTo(-440, yy); c.lineTo(-30, yy); c.moveTo(30, yy); c.lineTo(440, yy); c.stroke(); }
  c.strokeStyle = 'rgba(200,80,80,.4)'; c.beginPath(); c.moveTo(-390, -320); c.lineTo(-390, 320); c.moveTo(80, -320); c.lineTo(80, 320); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-12, -320, 24, 640);
  c.font = (o.size || 38) + 'px Caveat'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const total = lines.length; lines.forEach((ln, i) => { const kk = clamp(k * total - i); if (kk <= 0) return; const page = i < (o.split ?? 6) ? 0 : 1, row = page ? i - (o.split ?? 6) : i;
    c.fillStyle = ln.red ? '#a01a14' : '#1a2a5a'; const txt = ln.t || ln; c.fillText(txt.slice(0, Math.ceil(txt.length * kk)), page ? 90 : -380, -262 + row * 78 + 44);
    if (ln.strike && kk >= 1) { const tw = c.measureText(txt).width; c.strokeStyle = '#a01a14'; c.lineWidth = 4; c.beginPath(); c.moveTo((page ? 90 : -380) - 6, -262 + row * 78 + 54); c.lineTo((page ? 90 : -380) + tw + 6, -262 + row * 78 + 50); c.stroke(); } });
  c.restore();
}
export function splitFlap(t, x, y, s, from, to, t0, o = {}) {   // табло с перелистыванием букв (DELAYED -> LANDED)
  if (globalThis.FLAP_TR) { from = globalThis.FLAP_TR(from); to = globalThis.FLAP_TR(to); }   // ?lang=it: перевод табло
  const c = S.c, n = Math.max(from.length, to.length); c.save(); c.translate(x, y); c.scale(s, s);
  const cw = 110, ch = 160, ox = -n * cw / 2; const AL = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < n; i++) { const a = from[i] || ' ', b = to[i] || ' ', st = t0 + i * .09, u = clamp((t - st) / .6);
    let ch1 = a; if (u > 0 && u < 1) { const ia = AL.indexOf(a), ib = AL.indexOf(b), steps = ((ib - ia + AL.length) % AL.length) || AL.length; ch1 = AL[(ia + Math.floor(u * steps)) % AL.length]; } else if (u >= 1) ch1 = b;
    const xx = ox + i * cw; c.fillStyle = '#111215'; rr(xx + 4, -ch / 2, cw - 8, ch, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,.05)'; rr(xx + 4, -ch / 2, cw - 8, ch / 2, 10); c.fill();
    c.fillStyle = o.col && u >= 1 ? o.col : '#ffd23f'; c.font = '120px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch1, xx + cw / 2, 6);
    c.strokeStyle = '#000'; c.lineWidth = 4; c.beginPath(); c.moveTo(xx + 4, 0); c.lineTo(xx + cw - 4, 0); c.stroke(); }
  c.restore();
}
export function wand(x, y, s, ang, on = 1) {   // оранжевый сигнальный жезл
  const c = S.c; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.fillStyle = '#1a1c20'; rr(-8, 0, 16, 40, 4); c.fill(); c.fillStyle = on ? '#ff8a1a' : '#a8561a'; rr(-11, -150, 22, 152, 10); c.fill(); c.strokeStyle = '#16181d'; c.lineWidth = 3; c.stroke();
  c.restore(); if (on) { const ex = x + Math.sin(ang) * 75 * s, ey = y - Math.cos(ang) * 75 * s; glow(ex, ey, 120 * s, '#ff8a1a', .6 * on); }
}
export function morphineBox(x, y, s) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); shade(() => { c.beginPath(); c.rect(-90, -50, 180, 100); }, '#f2f0ea', { bbox: [-90, -50, 180, 100], line: 4 });
  c.fillStyle = '#c62828'; c.fillRect(-90, -18, 180, 20); c.fillStyle = '#111'; c.font = '26px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MORPHINE', 0, -34); c.font = '16px Anton'; c.fillText('10 mg / ml  ·  10 AMPOULES', 0, 26); c.restore(); }
export function photo(x, y, s, rot, t) {   // фото: молодой Хенрик с женой (простые фигуры), выцветшее
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(-150, -190, 310, 390, 6); c.fill(); c.fillStyle = '#f4f0e6'; rr(-160, -200, 320, 390, 6); c.fill();
  const g = c.createLinearGradient(0, -180, 0, 120); g.addColorStop(0, '#8fb0c8'); g.addColorStop(1, '#d8c8a0'); c.fillStyle = g; c.fillRect(-140, -180, 280, 290);
  c.fillStyle = '#5a8a5a'; c.fillRect(-140, 60, 280, 50);
  const fig = (fx, col, hair) => { c.fillStyle = col; rr(fx - 32, -40, 64, 110, 20); c.fill(); c.fillStyle = '#efe6da'; ell(fx, -70, 32, 32); c.fill(); c.fillStyle = hair; c.beginPath(); c.arc(fx, -76, 33, Math.PI, 0); c.fill(); c.fillStyle = '#2a2a2a'; ell(fx - 10, -70, 4, 4); c.fill(); ell(fx + 10, -70, 4, 4); c.fill(); c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.beginPath(); c.arc(fx, -60, 10, .2, Math.PI - .2); c.stroke(); };
  fig(-45, '#3a5a8a', '#c8a050'); fig(45, '#b24a5a', '#5a3a2a');
  c.fillStyle = 'rgba(255,240,200,.18)'; c.fillRect(-140, -180, 280, 290); c.fillStyle = '#3a3a3a'; c.font = '28px Caveat'; c.textAlign = 'center'; c.fillText('H & A, 1987', 0, 160); c.restore();
}

// машина под пеплом (сбоку): x,y — земля, s — масштаб (1 => ~300 px)
export function deadCar(x, y, s, col, seed = 1, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); contactShadow(0, 2, 320, 0, .45);
  shade(() => { c.beginPath(); c.moveTo(-150, -20); c.lineTo(-150, -62); c.lineTo(-90, -70); c.lineTo(-55, -112); c.lineTo(60, -112); c.lineTo(100, -70); c.lineTo(150, -60); c.lineTo(150, -20); c.closePath(); }, col, { bbox: [-150, -112, 300, 92], spec: .3, line: 4 });
  c.fillStyle = o.lit ? '#ffd890' : '#2a3440'; c.beginPath(); c.moveTo(-82, -72); c.lineTo(-50, -104); c.lineTo(0, -104); c.lineTo(0, -72); c.closePath(); c.fill(); c.beginPath(); c.moveTo(10, -72); c.lineTo(10, -104); c.lineTo(55, -104); c.lineTo(88, -72); c.closePath(); c.fill();
  c.fillStyle = '#15171b'; for (const wx of [-95, 95]) { ell(wx, -18, 30, 30); c.fill(); c.fillStyle = '#6a6e74'; ell(wx, -18, 12, 12); c.fill(); c.fillStyle = '#15171b'; }
  c.save(); c.globalAlpha = o.ash ?? .95; ashCap(-150, -90, -62, 10, seed); ashCap(-60, 60, -112, 16, seed + 1); ashCap(95, 150, -60, 10, seed + 2); c.fillStyle = '#9a9388'; ell(0, -4, 170, 18); c.fill(); c.restore();
  c.restore();
}
