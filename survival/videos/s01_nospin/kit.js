// Сериал «The Earth Stopped Spinning»: общие локации и предметы (все 5 серий + шортс). Кадр 1920×1080.
// Направления: восток = вправо, запад = влево. Ночь приходит слева, люди идут вправо (правило 180° на весь сериал).
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, spring, ell, rr, rgba, mixC, poly, glow, puff, stars, hero, personDraw, stage, T, UI, pill } from '../ep06_insects/sk.js';
import * as P6 from '../ep06_insects/props.js';
export const W = 1920, H = 1080;

// ---------------------------------------------------------------- персонажи
export const CAST = {
  ben:    { skin: '#efe0cf', top: '#3c8a3a', topSh: '#2a6628', shoes: '#e8e8e8', hair: '#5a3418', kind: 'hoodie' },              // Бенни, 9: зелёное худи, рюкзак-динозавр
  benCoat:{ skin: '#efe0cf', top: '#b0485a', topSh: '#8a3444', shoes: '#e8e8e8', hair: '#5a3418', kind: 'jacket' },              // Бенни в маминой куртке (с главы 4)
  mom:    { skin: '#e8d8c8', top: '#5ab0b0', topSh: '#3e8a8a', shoes: '#f0f0f0', hair: '#3a2418', kind: 'jacket', bun: 1 },     // мама, медсестра, бирюзовая форма
  ray:    { skin: '#e2cbb4', top: '#7a5434', topSh: '#5a3c22', shoes: '#2a2018', hair: '#d8d4cc', kind: 'jacket' },             // Рэй, 67: коричневая куртка, седой
  deacon: { skin: '#e6d0bc', top: '#1c1e22', topSh: '#101114', shoes: '#0c0c0c', hair: '#2a2420', kind: 'jacket' },             // Дикон: чёрная куртка, шляпа
};
// человек со своими деталями; x,y — ноги, R — радиус головы
export function person(t, x, y, R, who, o = {}) {
  const O = CAST[who] || who, f = o.facing || 1, c = S.c, hy = y - R * 4.95;
  if (who === 'ben' && o.walk == null && !o.back) {}
  if ((who === 'ben' || who === 'benCoat') && (o.facing || o.walk != null)) { // рюкзак за спиной (сбоку)
    c.save(); c.fillStyle = '#4caa50'; c.strokeStyle = '#0b0d12'; c.lineWidth = R * .08; rr(x - f * R * 1.25 - R * .45, y - R * 3.7, R * .9, R * 1.3, R * .3); c.fill(); c.stroke();
    c.fillStyle = '#2e7a32'; for (let i = 0; i < 3; i++) poly([[x - f * R * 1.25 - R * .3 + i * R * .3, y - R * 3.7], [x - f * R * 1.25 - R * .15 + i * R * .3, y - R * 4.05], [x - f * R * 1.25 + i * R * .3, y - R * 3.7]]), c.fill();
    c.restore(); }
  personDraw(t, x, y, R, O, o);
  if (who === 'ray' && !o.back) { c.save(); c.fillStyle = '#d6d0c4'; c.strokeStyle = '#0b0d12'; c.lineWidth = R * .07; c.beginPath();
    c.moveTo(x - R * .86, hy + R * .05); c.bezierCurveTo(x - R * .8, hy + R * 1.5, x + R * .8, hy + R * 1.5, x + R * .86, hy + R * .05);
    c.quadraticCurveTo(x + R * .5, hy + R * .3, x + R * .2, hy + R * .32); c.quadraticCurveTo(x, hy + R * .22, x - R * .2, hy + R * .32); c.quadraticCurveTo(x - R * .5, hy + R * .3, x - R * .86, hy + R * .05); c.fill(); c.stroke();
    c.fillStyle = '#b8b0a4'; rr(x - R * .3, hy + R * .3, R * .6, R * .12, R * .06); c.fill();
    if (o.frost) { c.fillStyle = 'rgba(230,245,255,.9)'; for (let i = 0; i < 9; i++) ell(x + (rnd(i, 3) - .5) * R * 1.2, hy + R * (.6 + rnd(i, 4) * .6), R * .07, R * .07), c.fill(); }
    c.restore(); }
  if (who === 'deacon' && !o.back) { c.save(); c.fillStyle = '#2a1e14'; c.strokeStyle = '#0b0d12'; c.lineWidth = R * .07;   // шляпа
    ell(x, hy - R * .55, R * 1.45, R * .3); c.fill(); c.stroke(); rr(x - R * .7, hy - R * 1.35, R * 1.4, R * .85, R * .3); c.fill(); c.stroke();
    c.fillStyle = '#8a1e1a'; c.fillRect(x - R * .7, hy - R * .75, R * 1.4, R * .16); c.restore(); }
  if (o.megaphone) { c.save(); const mx = x + f * R * 1.2, my = hy + R * .3; c.fillStyle = '#e8c020'; c.strokeStyle = '#0b0d12'; c.lineWidth = R * .07;
    poly([[mx, my - R * .25], [mx + f * R * 1.3, my - R * .6], [mx + f * R * 1.3, my + R * .6], [mx, my + R * .25]]); c.fill(); c.stroke(); c.restore(); }
}
export function bust(t, who, o = {}) { const R = o.R || 150; person(t, o.x ?? W / 2, o.y ?? H + 300, R, who, { mood: o.mood || 'neutral', look: o.look || [0, 0], facing: o.facing, megaphone: o.megaphone, frost: o.frost, back: o.back }); }
export function heroBust(t, o = {}) { const R = o.R || 150; return hero(o.x ?? W / 2, o.y ?? H + 520, R, { view: o.view || 'front', facing: o.facing || 1, mood: o.mood || 'neutral', look: o.look || [0, 0], tint: o.tint, rim: o.rim, armL: o.armL, armR: o.armR, propR: o.propR, age: o.age }); }

// ---------------------------------------------------------------- мир заката (вид сбоку на трассу)
// o: light 0..1 (1 — день, 0 — глубокие сумерки), sun:{x,alt} (alt>0 над горизонтом, px), night 0..1 (стена ночи слева: 0 нет, 1 всё),
//    hz, city, suburb, road, cars:[x], walkers:n, wSpeed, convoy:{x0,v,t0}, frost, extra:[{y,draw}], snowy, beach
export function world(t, o = {}) {
  const c = S.c, hz = o.hz ?? 640, L = o.light ?? .4, nw = o.night ?? 0;
  const g = c.createLinearGradient(0, -200, 0, hz);
  g.addColorStop(0, mixC('#141c44', '#3a78c0', L)); g.addColorStop(.62, mixC('#9a4a6a', '#8ab8e0', L)); g.addColorStop(1, mixC('#ffa054', '#e4eef0', L));
  c.fillStyle = g; c.fillRect(-600, -600, W + 1200, hz + 600);
  if (o.sun) { const sx = o.sun.x, sy = hz - o.sun.alt, col = mixC('#ff7a30', '#fff6d0', clamp(o.sun.alt / 400));
    glow(sx, sy, 900, col, .5); glow(sx, sy, 260, '#fff0c0', .55); c.fillStyle = col; ell(sx, sy, 62, 62); c.fill(); }
  if (o.suburb) suburbRow(t, hz, L);
  if (o.city) { c.fillStyle = mixC('#2a2236', '#6a7a90', L); const xs = [[260, 120, 300], [420, 80, 420], [520, 140, 360], [700, 90, 520], [820, 130, 330], [990, 70, 460], [1080, 110, 280]];
    for (const [x, w, h] of xs) c.fillRect(x + (o.cityX || 0), hz - h * .55, w * .55, h * .55); }
  if (nw > 0) nightWall(t, nw, 0, hz);
  // земля
  const gg = c.createLinearGradient(0, hz, 0, H); gg.addColorStop(0, mixC('#4a4038', '#8a9a6a', L)); gg.addColorStop(1, mixC('#2a2420', '#5a6a40', L));
  c.fillStyle = o.snowy ? mixC('#8a96aa', '#dfe6ee', L) : gg; c.fillRect(-600, hz, W + 1200, H - hz + 600);
  if (o.road !== false) roadSide(t, o, L);
  // глубина: машины, грузовики, люди, extra
  const st = stage(), sOf = y => clamp((y - hz) / (900 - hz), .05, 1.6);
  for (const cx of (o.cars || [])) { const y = 776 + (rnd(cx, 2) - .5) * 20; st.add(-y, () => car2d(cx, y, .62 * sOf(y), ['#7a2f2f', '#2f4f7a', '#c9c9c0', '#3a3a40', '#6a7a3a'][Math.floor(rnd(cx, 3) * 5)], { dead: 1, frost: o.frost })); }
  if (o.convoy) { const { x0, v = 0, t0 = 0 } = o.convoy, dx = (t - t0) * v, dist = o.convoy.dist ?? dx; ['tanker', 'trailer', 'tanker', 'trailer'].forEach((k, i) => { const x = x0 + dx - i * 760, y = 800; st.add(-y, () => truck2d(t, x, y, .78, k, { lead: i === 0, dist })); }); }
  const n = o.walkers || 0;
  for (let i = 0; i < n; i++) { const y = 790 + rnd(i, 11) * 150, s = sOf(y), R = 24 * s * (rnd(i, 12) < .15 ? .7 : 1), v = (o.wSpeed ?? 34) * s * (.8 + rnd(i, 13) * .4);
    const span = W + 900, x = ((rnd(i, 14) * span + t * v) % span) - 450, O = i % 7 === 3 ? CAST.ray : undefined;
    st.add(-y, () => { personDraw(t, x, y, R, O || look6(i), { walk: (rnd(i, 14) * span + t * v) / (4.4 * R), facing: 1, mood: o.mood || 'tired', i });
      if (rnd(i, 15) < .25) { c.fillStyle = '#6a5a4a'; rr(x - R * 1.5, y - R * 3.6, R * .8, R * 1.1, R * .2); c.fill(); }
      if (o.frost && Math.sin(t * 2 + i) > .6) puff(t, Math.floor(t * 2 + i) / 2 - i / 2, x + R * .9, y - R * 4.6, { n: 5, spread: 40 * s, size: 6 * s, life: .8, a: .25, color: '235,240,250', g: -20, seed: i }); }); }
  for (const e of (o.extra || [])) st.add(-e.y, e.draw);
  st.flush();
  if (nw > 0) nightShade(nw);
  if (o.frost) { c.fillStyle = 'rgba(200,220,255,.08)'; c.fillRect(0, 0, W, H); }
}
const look6 = i => { const tops = ['#c8312b', '#2f6fb5', '#e8a91f', '#5a6a7a', '#7b2f86', '#3a3a40', '#e2622a', '#4ab0a8']; const top = tops[i % tops.length];
  return { skin: ['#eceae4', '#d8c0a8', '#b08a6a', '#e6d6c4'][i % 4], top, topSh: mixC(top, '#000', .22), shoes: '#2a2420', hair: ['#1a1614', '#6b4426', '#c8a050', '#9a9a96'][i % 4], kind: i % 2 ? 'jacket' : 'hoodie', long: i % 3 === 0 ? 1.3 : 0 }; };
function suburbRow(t, hz, L) { const c = S.c; c.fillStyle = mixC('#1e1a28', '#5a6070', L);
  for (let i = 0; i < 14; i++) { const x = -100 + i * 150, w = 120, h = 50 + rnd(i, 2) * 25; c.fillRect(x, hz - h, w, h); poly([[x - 10, hz - h], [x + w / 2, hz - h - 45], [x + w + 10, hz - h]]); c.fill();
    if (rnd(i, 4) < .4) { c.fillRect(x + w * .7, hz - h - 70, 14, 40); } }
  c.fillStyle = mixC('#16201a', '#4a6a3a', L); for (let i = 0; i < 10; i++) { const x = rnd(i, 7) * 1900; ell(x, hz - 60, 50, 60); c.fill(); } }
export function nightWall(t, nw, y0 = -600, y1 = H) {   // стена ночи слева: тёмно-синяя, со звёздами, край размыт
  const c = S.c, ex = lerp(-500, 2400, nw);
  c.save(); const g = c.createLinearGradient(ex - 520, 0, ex + 120, 0); g.addColorStop(0, 'rgba(4,8,24,.97)'); g.addColorStop(.75, 'rgba(14,26,70,.7)'); g.addColorStop(1, 'rgba(30,50,110,0)');
  c.fillStyle = 'rgba(4,8,24,.97)'; c.fillRect(-600, y0, Math.max(0, ex - 520 + 600), y1 - y0); c.fillStyle = g; c.fillRect(ex - 520, y0, 640, y1 - y0);
  c.beginPath(); c.rect(-600, y0, ex - 300 + 600, y1 - y0); c.clip(); stars(t, -600, y0, ex + 300, Math.min(700, y1 - y0), { n: 160, a: .9, seed: 21 }); c.restore(); }
function nightShade(nw) { const c = S.c, ex = lerp(-500, 2400, nw), g = c.createLinearGradient(ex - 700, 0, ex + 200, 0);
  g.addColorStop(0, 'rgba(3,6,20,.82)'); g.addColorStop(1, 'rgba(3,6,20,0)'); c.fillStyle = g; c.fillRect(-600, 0, ex + 800, H); }
function roadSide(t, o, L) { const c = S.c;
  c.fillStyle = mixC('#2a2a30', '#5a5c60', L); c.fillRect(-600, 760, W + 1200, 170);   // асфальт
  c.fillStyle = mixC('#a09060', '#e8d070', L); for (let x = -40; x < W + 80; x += 160) c.fillRect(x, 842, 80, 6);
  c.fillStyle = mixC('#6a6a70', '#b8bcc0', L); c.fillRect(-600, 742, W + 1200, 10); for (let x = -20; x < W + 40; x += 120) c.fillRect(x, 742, 8, 22);   // ограждение
  if (o.frost) { c.fillStyle = 'rgba(235,245,255,.85)'; c.fillRect(-600, 740, W + 1200, 4); for (let x = -20; x < W + 40; x += 120) c.fillRect(x, 740, 8, 3); }
  c.fillStyle = mixC('#1e1a16', '#4a5a34', L); c.fillRect(-600, 930, W + 1200, 200); }
// ---------------------------------------------------------------- транспорт (вид сбоку, едет вправо)
export function car2d(x, y, s, col, o = {}) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  ell(0, 4, 230, 16); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill();
  c.fillStyle = col; c.strokeStyle = '#0b0d12'; c.lineWidth = 6; rr(-220, -110, 440, 80, 26); c.fill(); c.stroke();
  poly([[-130, -110], [-80, -175], [90, -175], [150, -110]]); c.fill(); c.stroke();
  c.fillStyle = o.dead ? '#3a4450' : '#9ab8d0'; poly([[-112, -114], [-74, -162], [0, -162], [0, -114]]); c.fill(); poly([[12, -114], [12, -162], [84, -162], [132, -114]]); c.fill();
  if (o.frost) { c.fillStyle = 'rgba(235,245,255,.8)'; rr(-130, -182, 280, 10, 5); c.fill(); }
  for (const wx of [-130, 130]) { c.fillStyle = '#111'; ell(wx, -30, 42, 42); c.fill(); c.fillStyle = '#777'; ell(wx, -30, 16, 16); c.fill(); }
  c.restore(); }
export function truck2d(t, x, y, s, kind = 'tanker', o = {}) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); const rot = (o.dist || 0) / 46;
  ell(-200, 4, 420, 18); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill(); c.strokeStyle = '#0b0d12'; c.lineWidth = 7;
  // кабина справа
  c.fillStyle = o.lead ? '#8a1e1a' : '#2a3a5a'; rr(60, -300, 200, 250, 24); c.fill(); c.stroke(); c.fillStyle = '#9ab8d0'; rr(150, -280, 90, 90, 12); c.fill(); c.stroke();
  c.fillStyle = '#ffe9a0'; ell(262, -90, 12, 22); c.fill(); glow(300, -90, 160, '#fff2c0', .5);
  c.fillStyle = '#9aa0a6'; c.fillRect(60, -330, 16, 60);
  if (kind === 'tanker') { c.fillStyle = '#c8ccd2'; rr(-560, -280, 600, 200, 100); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; rr(-520, -262, 520, 26, 13); c.fill();
    c.fillStyle = '#d23a2a'; c.fillRect(-300, -200, 120, 40); T('FUEL', -240, -170, 30, { sw: .1 }); }
  else { c.fillStyle = '#e8e2d4'; rr(-580, -320, 620, 250, 10); c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { c.fillStyle = '#ffcf70'; rr(-540 + i * 145, -280, 90, 60, 8); c.fill(); glow(-495 + i * 145, -250, 90, '#ffb040', .35); } }
  for (const wx of [-480, -380, 100, 200]) { c.fillStyle = '#111'; ell(wx, -40, 44, 44); c.fill(); c.save(); c.translate(wx, -40); c.rotate(rot); c.fillStyle = '#888'; c.fillRect(-18, -4, 36, 8); c.restore(); }
  c.restore(); }
// скутер развозчика пиццы с героем и Бенни (едут вправо). o.ride 0..1 (тряска), o.dead — заглох
export function scooterRide(t, x, y, R, o = {}) { const c = S.c, bob = o.dead ? 0 : Math.sin(t * 14) * R * .04;
  const s = R / 26, seat = y - 52 * s;
  if (o.ben !== false) person(t, x - R * 1.25, seat + R * 2.0 + bob, R * .72, o.coat ? 'benCoat' : 'ben', { facing: 1, mood: o.benMood || 'worried', look: [4, 0], legL: [1.4, -1.4], legR: [1.4, -1.4] });
  if (o.rider !== false) hero(x, seat + R * 2.25 + bob, R, { view: 'side', facing: 1, mood: o.mood || 'worried', armR: [-1.3, -.5], armL: [-1.3, -.5], legL: [1.5, -1.5], legR: [1.5, -1.5] });
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#0b0d12'; c.lineWidth = 5;
  c.fillStyle = '#c8312b'; poly([[-90, -40], [60, -40], [90, -110], [110, -110], [80, -20], [-100, -20]]); c.fill(); c.stroke();   // корпус
  c.fillStyle = '#e8e2d4'; rr(-150, -130, 60, 60, 6); c.fill(); c.stroke(); T('PIZZA', -120, -92, 16, { sw: .08, fill: '#c8312b' });
  c.strokeStyle = '#222'; c.lineWidth = 8; c.beginPath(); c.moveTo(95, -110); c.lineTo(80, -170); c.stroke();
  for (const wx of [-80, 80]) { c.fillStyle = '#111'; ell(wx, -12, 26, 26); c.fill(); c.fillStyle = '#666'; ell(wx, -12, 9, 9); c.fill(); }
  if (!o.dead) { c.fillStyle = '#ffe9a0'; ell(105, -100, 8, 8); c.fill(); }
  c.restore(); }
// ---------------------------------------------------------------- предметы
export function inhaler(t, lt, x, y, s, n, o = {}) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#0b0d12'; c.lineWidth = 8;
  c.fillStyle = '#3a7ac8'; rr(-70, -260, 140, 300, 40); c.fill(); c.stroke(); c.fillStyle = '#2a5a9a'; rr(-60, 20, 200, 90, 30); c.fill(); c.stroke();
  c.fillStyle = '#d8dee6'; rr(-60, -330, 120, 90, 14); c.fill(); c.stroke();
  c.fillStyle = '#0d1a10'; rr(-48, -170, 96, 72, 10); c.fill(); const low = n <= 20; T(String(n), 0, -110, 56, { fill: low ? '#ff5a3a' : '#7dff8a', sw: 0, shadow: false });
  if (low && Math.sin(lt * 8) > 0) glow(0, -134, 120, '#ff3a2a', .35);
  c.restore(); }
export function starfish(x, y, s, rot = 0) { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#ff8a4a'; c.strokeStyle = '#0b0d12'; c.lineWidth = 6;
  c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 34 : 90; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ffd0a0'; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; ell(Math.cos(a) * 40, Math.sin(a) * 40, 7, 7); c.fill(); } c.restore(); }
export const dog = (t, x, y, R, f = 1) => { const c = S.c; c.save(); c.translate(x, y); c.scale(f, 1); P6.dog(t, 0, 0, R * .0075); c.restore(); };   // R — голова хозяина
export const scooterBig = (t, x, y, s) => scooterRide(t, x, y, 40 * s, { ben: false });

// ---------------------------------------------------------------- инфографика
export function infoBg(c0 = '#0b1020') { const c = S.c, g = c.createRadialGradient(960, 540, 100, 960, 540, 1200); g.addColorStop(0, mixC(c0, '#ffffff', .08)); g.addColorStop(1, c0); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200); }
export function bigText(lt, t0, text, x, y, size, o = {}) { const k = spring(lt, t0, 3, .42); if (k <= 0) return; T(text, x, y, size, { scale: .5 + .5 * k, alpha: clamp((lt - t0) * 6), ...o }); }
// Земля, вращение замедляется: spin — скорость, k — сколько «тормозит» (стрелка)
export function earthSpin(t, lt, x, y, r, o = {}) { const c = S.c; glow(x, y, r * 1.5, '#4aa8ff', .3);
  // свой глобус: океан + материки полосами, прокрутка по spinPos
  c.save(); ell(x, y, r, r); c.clip(); c.fillStyle = '#1c5aa0'; c.fillRect(x - r, y - r, 2 * r, 2 * r); const off = (o.pos ?? lt * 60) % (r * 4);
  c.fillStyle = '#4a8a4a'; for (let i = -2; i < 6; i++) { const bx = x - r + i * r * .9 - off % (r * .9 * 4.444) + 0; ell(bx, y - r * .35 + (i % 2) * r * .5, r * .32, r * .45, .3); c.fill(); ell(bx + r * .3, y + r * .45, r * .2, r * .25); c.fill(); }
  c.fillStyle = '#eef4fa'; c.fillRect(x - r, y - r, 2 * r, r * .22); c.fillRect(x - r, y + r * .8, 2 * r, r * .2);
  if (o.night) { const g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, 'rgba(2,4,14,.92)'); g.addColorStop(.48, 'rgba(2,4,14,.85)'); g.addColorStop(.56, 'rgba(255,140,60,.25)'); g.addColorStop(.64, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  c.restore(); c.strokeStyle = '#0b0d12'; c.lineWidth = 6; ell(x, y, r, r); c.stroke();
  if (o.arrow) { c.strokeStyle = o.arrowCol || UI.key; c.lineWidth = 14; c.beginPath(); c.ellipse(x, y, r * 1.2, r * .32, 0, .2, Math.PI - .2); c.stroke();
    poly([[x - r * 1.12, y + r * .14], [x - r * 1.28, y + r * .02], [x - r * 1.05, y - .02 * r]]); c.fillStyle = o.arrowCol || UI.key; c.fill(); } }
// круг воды: экваториальный горб уходит к полюсам (k 0..1)
export function bucket(t, lt, x, y, r, k) { const c = S.c; c.fillStyle = '#2a6aa8'; c.strokeStyle = '#0b0d12'; c.lineWidth = 8;
  const bulge = lerp(.22, 0, k), pole = lerp(0, .2, k); c.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, lat = Math.sin(a), rr2 = r * (1 + bulge * Math.cos(a) ** 2 + pole * lat * lat); c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
  c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8a7a4a'; ell(x, y, r * .92, r * .92); c.fill(); c.stroke(); c.fillStyle = '#5a8a4a'; ell(x - r * .3, y - r * .1, r * .3, r * .4); c.fill(); ell(x + r * .35, y + r * .2, r * .25, r * .3); c.fill();
  for (const sg of [-1, 1]) { c.strokeStyle = UI.key; c.lineWidth = 12; const a0 = y + sg * r * .2, a1 = y + sg * r * (.75 + .25 * k); c.beginPath(); c.moveTo(x + r * 1.35, a0); c.lineTo(x + r * 1.35, a1); c.stroke();
    poly([[x + r * 1.35 - 22, a1 - sg * 10], [x + r * 1.35 + 22, a1 - sg * 10], [x + r * 1.35, a1 + sg * 26]]); c.fillStyle = UI.key; c.fill(); } }
// гонка: ночь vs человек (мили в день)
export function race(t, lt, d, o = {}) { const c = S.c; infoBg('#0a0f1e'); const k = eOut(clamp(lt / Math.min(2.2, d * .7)));
  const bars = [['NIGHT', o.night ?? 60, '#3a5aff'], [o.youLabel || 'YOU', o.you ?? 20, UI.hot]]; const max = Math.max(...bars.map(b => b[1]));
  bars.forEach(([lab, v, col], i) => { const y = 360 + i * 230, w = 1100 * v / max * k; T(lab, 320, y + 58, 70, { align: 'right', fill: '#fff' });
    c.fillStyle = 'rgba(255,255,255,.08)'; rr(360, y, 1100, 100, 20); c.fill(); c.fillStyle = col; rr(360, y, Math.max(1, w), 100, 20); c.fill();
    T(Math.round(v * k) + (o.unit || ' MILES / DAY'), 380 + w, y + 66, 54, { align: 'left', fill: '#fff' }); });
  if (o.sub && lt > 1.2) bigText(lt, 1.2, o.sub, 960, 900, 80, { fill: UI.key }); }
// 1 сутки = 1 год: Солнце, орбита, Земля повёрнута одной стороной
export function yearDay(t, lt, d) { const c = S.c; infoBg('#05070f'); stars(t, 0, 0, W, H, { n: 200, a: .6, seed: 4 });
  const cx = 960, cy = 520; c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 4; c.setLineDash([16, 14]); ell(cx, cy, 620, 300); c.stroke(); c.setLineDash([]);
  glow(cx, cy, 300, '#ffb040', .6); c.fillStyle = '#ffd060'; ell(cx, cy, 90, 90); c.fill();
  const a = Math.PI * .1 + lt * .25, ex = cx + Math.cos(a) * 620, ey = cy + Math.sin(a) * 300;
  c.save(); ell(ex, ey, 70, 70); c.clip(); c.fillStyle = '#2a6ab0'; c.fillRect(ex - 70, ey - 70, 140, 140); const dir = Math.atan2(cy - ey, cx - ex);
  c.translate(ex, ey); c.rotate(dir); c.fillStyle = 'rgba(2,4,12,.88)'; c.fillRect(-70, -70, 70, 140); c.restore(); c.strokeStyle = '#0b0d12'; c.lineWidth = 5; ell(ex, ey, 70, 70); c.stroke();
  bigText(lt, .3, '1 DAY = 1 YEAR', 960, 130, 110, { fill: UI.key });
  if (lt > 1.4) { bigText(lt, 1.4, '6 MONTHS LIGHT', 520, 960, 70); bigText(lt, 1.8, '6 MONTHS NIGHT', 1400, 960, 70, { fill: '#8aa8ff' }); } }
// экран экстренного оповещения
export function alertScreen(t, lt, lines) { const c = S.c; c.fillStyle = '#05060a'; c.fillRect(0, 0, W, H);
  const on = Math.sin(lt * 7) > -.2; c.fillStyle = on ? '#c81e1e' : '#7a1010'; c.fillRect(0, 70, W, 170); T('EMERGENCY ALERT', 960, 185, 110, { sw: .08 });
  lines.forEach((s, i) => { if (lt > .3 + i * .5) T(s, 960, 420 + i * 120, 74, { fill: i === lines.length - 1 ? UI.key : '#fff', alpha: clamp((lt - .3 - i * .5) * 5) }); }); }
// HUD серии: DAY / NIGHT (мили до ночи) / INHALER
export function hud(t, o = {}) { const c = S.c, x = 44, y = 40, ch = o.changed || {};
  const rows = [['DAY', o.day, v => 'DAY ' + v], ['NIGHT', o.night, v => typeof v === 'number' ? 'NIGHT: ' + v + ' MI BEHIND' : v], ['INHALER', o.inhaler, v => 'INHALER: ' + v]].filter(r => r[1] != null);
  if (!rows.length) return; const strs = rows.map(r => r[2](r[1]));
  c.save(); c.font = '34px Anton'; const w = Math.max(...strs.map(s => c.measureText(s).width)) + 64, h = rows.length * 44 + 22; c.restore();
  c.save(); c.fillStyle = 'rgba(6,9,18,.66)'; rr(x, y, w, h, 18); c.fill(); c.restore();
  rows.forEach((r, i) => { const k = ch[r[0].toLowerCase()] ?? -9, dt = t - k, on = dt >= 0 && dt < 1.4, s = on ? 1 + .3 * Math.max(0, 1 - dt * 2.2) : 1;
    const col = on ? UI.key : (r[0] === 'INHALER' && r[1] <= 20) || (r[0] === 'NIGHT' && r[1] <= 5) ? '#ff7a5a' : '#fff';
    c.save(); c.translate(x + 26, y + 34 + i * 44); c.scale(s, s); T(strs[i], 0, 0, 34, { align: 'left', fill: col, sw: .12, shadow: false }); c.restore(); }); }

export function subscribe(t, lt, top, mid) { const c = S.c; infoBg('#07090f'); nightWall(t, .45, 0, 1080); glow(1500, 760, 500, '#ff8a40', .3);
  if (top) bigText(lt, .05, top, 960, 260, 80, { fill: UI.key }); const k = spring(lt, .25, 3, .4);
  c.save(); c.translate(960, 540); c.scale(.6 + .4 * k, .6 + .4 * k); c.fillStyle = '#e8201e'; rr(-300, -70, 600, 140, 26); c.fill(); T('SUBSCRIBE', 0, 26, 86, { sw: .06 }); c.restore();
  if (mid) bigText(lt, .6, mid, 960, 800, 64, { fill: '#fff' }); }
