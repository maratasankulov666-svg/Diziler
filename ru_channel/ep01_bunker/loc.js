// Локации «бункер» (RU ep01). Общие функции f(t, o) на кадре 1920×1080 — можно брать в другие эпизоды (см. survival/LIBRARY.md).
// yard — двор деревни (дом, сарай, забор со столбом-воздухозаборником, пень-вытяжка, поле); barnIn — сарай изнутри с люком;
// cutaway — бункер в разрезе (подсветка систем); room — жилая комната; storage — кладовая/ферма; shaft — шахта с люком снизу;
// pipeCeil — выход трубы в потолке (сетка, что падает); photo — фото деда.
import { S, TAU, clamp, lerp, ell, rr, poly, rgba, mixC, noise1, fbm1 } from '../../engine2/core.js';
import { glow, fire, puff, stars, snow, darkness, motes } from '../../engine2/fx.js';
import { hero } from '../../engine2/hero.js';
export const W = 1920, H = 1080, GY = 780;
const INK = '#1a1b20';
const c = () => S.c;
export const fo = (fill, lw = 4, ink = INK) => { const g = c(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); } };
const R = (x, y, w, h, fill, lw = 4) => { c().beginPath(); c().rect(x, y, w, h); fo(fill, lw); };
const ln = (pts, w = 4, col = INK) => { const g = c(); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
const rnd = s => { let x = Math.sin(s * 127.1) * 43758.5; return x - Math.floor(x); };

// ---------------------------------------------------------------- небо
export function sky(t, o = {}) {
  const g = c(), tod = o.tod || 'night', gy = o.gy ?? GY;
  const P = { night: ['#060a1a', '#16244a'], dusk: ['#1b2348', '#c0684a'], grey: ['#5d5d5a', '#8c8a84'], day: ['#7ab8e8', '#d6ecf6'], winter: ['#2a3040', '#6c7080'] }[tod];
  const gr = g.createLinearGradient(0, 0, 0, gy); gr.addColorStop(0, P[0]); gr.addColorStop(1, P[1]); g.fillStyle = gr; g.fillRect(0, 0, W, gy + 4);
  if (tod === 'night') stars(t, 0, 0, W, gy * .8, { n: 200, a: .8 });
  if (o.flash) { const k = o.flash; g.save(); g.globalCompositeOperation = 'lighter'; glow(o.fx ?? 300, gy - 20, 1400 * k, '#fff6e0', Math.min(1, k)); glow(o.fx ?? 300, gy - 20, 500, '#ffffff', k); g.restore(); }
  if (o.orange) { glow(o.fx ?? 300, gy, 700, '#ff7a2a', o.orange * .7); }
  if (o.mush) { const k = o.mush, x = o.fx ?? 300; g.save(); g.globalAlpha = Math.min(1, k) * .85;
    g.fillStyle = '#6a4a3a'; poly([[x - 26, gy], [x - 14, gy - 260 * k], [x + 14, gy - 260 * k], [x + 26, gy]]); g.fill();
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * .2; ell(x + Math.cos(a) * 80 * k, gy - 280 * k + Math.sin(a) * 30 * k, 90 * k, 60 * k); g.fillStyle = i % 2 ? '#8a5a40' : '#a86a44'; g.fill(); }
    glow(x, gy - 280 * k, 200 * k, '#ff9a50', .4); g.restore(); }
  if (tod === 'grey') { g.fillStyle = 'rgba(60,58,55,.35)'; for (let i = 0; i < 5; i++) { ell((i * 520 + t * 8) % (W + 600) - 300, 120 + i * 60, 420, 70); g.fill(); } }
}
// дальний лес, берёзы
function forest(t, gy, o = {}) { const g = c();
  g.fillStyle = o.col || '#0d1426'; g.beginPath(); g.moveTo(0, gy); for (let x = 0; x <= W; x += 40) g.lineTo(x, gy - 60 - 40 * noise1(x * .01 + 3) - 30 * Math.abs(Math.sin(x * .07))); g.lineTo(W, gy); g.fill(); }
// ---------------------------------------------------------------- дом (изба)
export function house(x, y, s = 1, o = {}) { const g = c(); g.save(); g.translate(x, y); g.scale(s, s);
  const wood = o.day ? '#a06a3e' : '#4a3426', woodSh = o.day ? '#7a4e2c' : '#33241a';
  poly([[-260, 0], [-260, -300], [260, -300], [260, 0]]); fo(wood, 5);
  for (let i = 1; i < 10; i++) ln([[-260, -i * 30], [260, -i * 30]], 2, woodSh);
  poly([[-300, -290], [0, -500], [300, -290]]); fo(o.snowRoof ? '#e8eef4' : (o.day ? '#5a6a7a' : '#2a3038'), 5);
  for (const wx of [-150, 150]) { rr(wx - 60, -230, 120, 130, 6); fo(o.lit ? '#ffd27a' : (o.day ? '#9ac0d8' : '#1a2a40'), 5); ln([[wx, -230], [wx, -100]], 4); ln([[wx - 60, -165], [wx + 60, -165]], 4);
    if (o.lit) glow(wx, -165, 160, '#ffb050', .35 * o.lit); poly([[wx - 76, -240], [wx + 76, -240], [wx + 66, -226], [wx - 66, -226]]); fo('#e8e2d0', 3); }
  g.restore(); }
// ---------------------------------------------------------------- сарай снаружи
export function barnOut(x, y, s = 1, o = {}) { const g = c(); g.save(); g.translate(x, y); g.scale(s, s);
  if (o.ruin) { g.fillStyle = '#1c1612'; poly([[-300, 0], [-280, -90], [-200, -40], [-120, -150], [-30, -60], [60, -170], [150, -70], [260, -120], [300, 0]]); g.fill();
    for (let i = 0; i < 6; i++) ln([[-250 + i * 100, 0], [-230 + i * 100 + (i % 2 ? 40 : -30), -80 - (i % 3) * 40]], 14, '#2a2018'); g.restore(); return; }
  const wood = o.fresh ? '#c99a62' : (o.day ? '#8a5a36' : '#3c2a1e'), sh = o.fresh ? '#a87a46' : (o.day ? '#6a4226' : '#2a1d14');
  poly([[-300, 0], [-300, -330], [0, -470], [300, -330], [300, 0]]); fo(wood, 6);
  for (let i = -280; i < 300; i += 40) ln([[i, -5], [i, -330 - (140 - Math.abs(i) * .46)]], 2, sh);
  rr(-110, -250, 220, 250, 4); fo(o.doorLit ? '#ffcc70' : sh, 5); if (o.doorLit) glow(0, -120, 300, '#ffb050', .4 * o.doorLit);
  ln([[-110, -250], [110, 0]], 4, o.doorLit ? '#a07a40' : INK); ln([[110, -250], [-110, 0]], 4, o.doorLit ? '#a07a40' : INK);
  if (o.panel) { g.save(); g.translate(150, -390); g.rotate(-.42); rr(-90, -30, 180, 60, 4); fo(o.panel === 'dead' ? '#3a4048' : '#1f3a6a', 4); for (let i = -1; i <= 1; i++) ln([[i * 45, -30], [i * 45, 30]], 2, '#8aa0c0'); g.restore(); }
  if (o.snowRoof) { poly([[-310, -325], [0, -478], [310, -325], [290, -310], [0, -455], [-290, -310]]); fo('#eef2f6', 3); }
  if (o.fresh) { R(-300, -12, 600, 12, '#b08050', 0); }
  g.restore(); }
// ---------------------------------------------------------------- двор
// o: tod, flash, orange, mush, snow, lit, doorLit, steam(0..1), circle(0..1), steps(0..1 — следы к пню), fire(0..1 — сарай горит), ruin, day, corn, wires, newBarn, car, panel, camX (сдвиг)
export function yard(t, o = {}) { const g = c(); const tod = o.tod || 'night', day = tod === 'day';
  sky(t, o); forest(t, GY - 10, { col: day ? '#4a7a52' : tod === 'grey' || tod === 'winter' ? '#3a3e44' : '#0d1426' });
  g.save(); g.translate(-(o.camX || 0), 0);
  // земля
  g.fillStyle = o.snow ? '#dfe6ee' : day ? '#7aa04a' : tod === 'grey' ? '#5a5a50' : '#1c2418'; g.fillRect(-400, GY, W + 800, H - GY);
  if (o.snow && tod !== 'day') { g.fillStyle = 'rgba(40,60,110,.35)'; g.fillRect(-400, GY, W + 800, H - GY); }
  if (o.wires) { for (let i = 0; i < 4; i++) { ln([[-200 + i * 700, GY - 10], [-200 + i * 700, GY - 300]], 10, '#3a3028'); ln([[-240 + i * 700, GY - 280], [-160 + i * 700, GY - 280]], 8, '#3a3028'); }
    for (const dy of [0, 20]) { g.strokeStyle = '#2a2a2a'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(-200 + i * 700, GY - 280 + dy); g.quadraticCurveTo(150 + i * 700, GY - 230 + dy, 500 + i * 700, GY - 280 + dy); } g.stroke(); } }
  house(330, GY + 10, .95, { lit: o.lit, day, snowRoof: o.snow });
  if (o.newBarn) barnOut(1180, GY + 20, 1, { fresh: true, day: true });
  else barnOut(1180, GY + 20, 1, { doorLit: o.doorLit, day, ruin: o.ruin, snowRoof: o.snow && !o.ruin, panel: o.panel });
  if (o.fire) { const k = o.fire; fire(t, 1180, GY + 10, 640, 520, { n: 11, k, seed: 4 }); glow(1180, GY - 200, 900, '#ff6a20', .5 * k); }
  if (o.corn) { for (let i = 0; i < 70; i++) { const x = 1500 + (i % 14) * 34 + (i / 14 | 0) * 9, y = GY + 30 + (i / 14 | 0) * 50; ln([[x, y], [x + 3, y - 110]], 5, '#5a8a2a'); ell(x + 3, y - 80, 8, 22, .3); fo('#d8b83a', 2); } }
  // забор со столбом-воздухозаборником
  for (let i = 0; i < 16; i++) { const x = -120 + i * 130; rr(x - 12, GY + 70, 24, 120, 3); fo(day ? '#8a6a4a' : '#3a2e24', 3); }
  ln([[-120, GY + 100], [1950, GY + 100]], 6, day ? '#7a5a3a' : '#33281e'); ln([[-120, GY + 150], [1950, GY + 150]], 6, day ? '#7a5a3a' : '#33281e');
  // пень-вытяжка
  const sx = o.stumpX ?? 1640, sy = GY + 120;
  if (o.circle) { g.save(); g.globalAlpha = o.circle; ell(sx, sy + 8, 120, 30); g.fillStyle = '#2a2a2a'; g.fill(); g.restore(); }
  if (!o.corn) { poly([[sx - 46, sy], [sx - 40, sy - 70], [sx + 40, sy - 70], [sx + 46, sy]]); fo('#5a4030', 4); ell(sx, sy - 70, 40, 12); fo('#c09a70', 3); }
  if (o.steam) { g.save(); for (let i = 0; i < 9; i++) { const ph = (t * .35 + i / 9) % 1, y = sy - 80 - ph * 300, x = sx + Math.sin(t + i) * 20 * ph + ph * 40;
    g.globalAlpha = o.steam * .35 * (1 - ph); ell(x, y, 24 + ph * 50, 18 + ph * 30); g.fillStyle = '#eef2f8'; g.fill(); } g.restore(); }
  if (o.steps) { const n = Math.floor(o.steps * 14); for (let i = 0; i < n; i++) { const a = i * .45, r = 170; ell(sx + Math.cos(a) * r, sy + 30 + Math.sin(a) * 40, 12, 5); g.fillStyle = 'rgba(50,60,80,.5)'; g.fill(); } }
  if (o.car) car(o.car[0], o.car[1], o.car[2] || .8, { day });
  g.restore();
  if (o.snow && o.snowing !== false) snow(t, { n: 140, a: .7 });
}
export function car(x, y, s = 1, o = {}) { const g = c(); g.save(); g.translate(x, y); g.scale(s, s);
  rr(-200, -110, 400, 80, 20); fo(o.day ? '#7a8a5a' : '#3a4430', 5); poly([[-120, -110], [-80, -190], [110, -190], [150, -110]]); fo(o.day ? '#7a8a5a' : '#3a4430', 5);
  poly([[-100, -115], [-70, -175], [0, -175], [0, -115]]); fo('#1a2836', 3); poly([[15, -115], [15, -175], [100, -175], [130, -115]]); fo('#1a2836', 3);
  for (const wx of [-120, 120]) { ell(wx, -30, 42, 42); fo('#15161a', 4); ell(wx, -30, 16, 16); fo('#8a8a8a', 3); }
  if (o.radio) glow(30, -140, 60, '#7aff9a', .5); g.restore(); }
// ---------------------------------------------------------------- сарай изнутри
// o: wood(0..1 — сколько дров ещё на люке), hatch(0..1 — открыт), light: 'night'|'flash'|'orange'|'dark'|'day', dust(t0), fan (вентилятор на трубе), fire(0..1), fresh (новый, день), marks (меловые черты), smoke
export function barnIn(t, o = {}) { const g = c(); const L = o.light || 'night', fresh = o.fresh;
  const wall = fresh ? '#c8975c' : '#5a4230', wallSh = fresh ? '#a87a46' : '#3e2c20', floor = fresh ? '#9a7048' : '#3a2a1e';
  g.fillStyle = wall; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 70) ln([[x, 0], [x, 700]], 3, wallSh);
  g.fillStyle = floor; poly([[0, 700], [W, 700], [W, H], [0, H]]); g.fill(); for (let i = 0; i < 9; i++) ln([[960 + (i - 4) * 120, 700], [960 + (i - 4) * 330, H]], 2, wallSh);
  ln([[0, 700], [W, 700]], 5);
  // балки
  for (const y of [90, 230]) { R(-10, y, W + 20, 34, fresh ? '#b0804a' : '#3a2a1c', 4); }
  for (const x of [380, 1540]) { R(x - 22, 0, 44, 700, fresh ? '#b0804a' : '#3a2a1c', 4); }
  // окно
  rr(1640, 300, 200, 170, 4); fo(L === 'day' || fresh ? '#cfe8f8' : L === 'flash' ? '#ffffff' : L === 'orange' ? '#ff9a40' : '#14203a', 5); ln([[1740, 300], [1740, 470]], 5); ln([[1640, 385], [1840, 385]], 5);
  // верстак, труба с вентилятором
  if (!fresh) { R(120, 520, 300, 28, '#4a3424', 4); R(140, 548, 20, 150, '#3a2a1c', 3); R(380, 548, 20, 150, '#3a2a1c', 3);
    R(250, 120, 44, 420, '#7a7e84', 4); ell(272, 360, 70, 70); fo('#5a5e64', 5); const a = o.fan ? t * 9 : .3; for (let k = 0; k < 3; k++) { g.save(); g.translate(272, 360); g.rotate(a + k * TAU / 3); ell(0, -34, 16, 30); fo('#9aa0a8', 3); g.restore(); } ell(272, 360, 12, 12); fo('#333', 3); }
  // люк в полу
  const hx = 960, hy = 870;
  g.save(); g.translate(hx, hy); g.scale(1, .42); ell(0, 0, 230, 230); fo('#5a5a58', 6); ell(0, 0, 200, 200); fo(o.hatch > .02 ? '#050505' : '#6e7072', 5);
  if ((o.hatch || 0) < .98 && (o.hatch || 0) > .02) { g.restore(); g.save(); g.translate(hx, hy - 0); const k = o.hatch; poly([[-200, 0], [200, 0], [200, -400 * Math.sin(k * 1.5)], [-200, -400 * Math.sin(k * 1.5)]]); fo('#7a7c7e', 6); }
  g.restore();
  if (o.hatch < .02 || o.hatch == null) { ell(hx, hy, 40, 17); fo(null, 8, '#2a2a2a'); ln([[hx - 40, hy], [hx + 40, hy]], 6, '#2a2a2a'); }
  if (o.hot) { g.save(); g.globalCompositeOperation = 'lighter'; ell(hx, hy, 200, 84); g.fillStyle = rgba('#ff4a10', .5 * o.hot); g.fill(); g.restore(); }
  // поленница поверх люка
  const wood = o.wood ?? 0; for (let i = 0; i < 22 * wood; i++) { const row = i / 6 | 0, col = i % 6; const x = hx - 250 + col * 95 + (row % 2) * 40, y = hy + 40 - row * 52;
    g.save(); g.translate(x, y); ell(0, 0, 54, 26); fo('#8a5a34', 4); ell(36, 0, 18, 24); fo('#d2a070', 3); g.restore(); }
  if (o.marks) { g.save(); g.strokeStyle = '#f4f2ea'; g.lineWidth = 5; for (let i = 0; i < o.marks; i++) { const gx = 1180 + (i % 26) * 15 + Math.floor((i % 26) / 5) * 8, gy = 420 + (i / 26 | 0) * 90; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + 3, gy + 60); g.stroke(); } g.restore(); }
  if (o.fire) fire(t, hx, hy + 30, 600, 420, { n: 10, k: o.fire, seed: 2 });
  // свет
  if (L === 'flash') { g.fillStyle = 'rgba(255,255,250,.55)'; g.fillRect(0, 0, W, H); }
  else if (L === 'orange') { g.fillStyle = 'rgba(255,120,40,.25)'; g.fillRect(0, 0, W, H); }
  else if (L === 'night' || L === 'dark') darkness(L === 'dark' ? .82 : .55, o.lamp ? [{ x: o.lamp[0], y: o.lamp[1], r: o.lamp[2] || 500, a: .95 }] : []);
  if (o.dust != null) motes(t, 0, 0, W, 700, { n: 90, a: .6 });
}
// ---------------------------------------------------------------- бункер в разрезе
// o: hl — что подсветить ('air','exhaust','water','power','toilet','gas','dirt','door','food'), people [[x, mood]], winter, steam, night, fire (сарай горит)
export const CUT = { gy: 300, top: 560, bot: 860, room1: [560, 1220], room2: [1240, 1640], shaftX: 470 };
export function cutaway(t, o = {}) { const g = c(), { gy, top, bot } = CUT, hl = o.hl || '';
  sky(t, { tod: o.tod || 'night', gy }); 
  // земля в разрезе
  const gr = g.createLinearGradient(0, gy, 0, H); gr.addColorStop(0, '#6a4a2e'); gr.addColorStop(1, '#3a2818'); g.fillStyle = gr; g.fillRect(0, gy, W, H - gy);
  for (let i = 0; i < 60; i++) { ell(rnd(i) * W, gy + 40 + rnd(i + 9) * (H - gy - 40), 6 + rnd(i + 3) * 10, 4 + rnd(i + 5) * 6); g.fillStyle = 'rgba(30,20,10,.35)'; g.fill(); }
  g.fillStyle = o.winter ? '#e6ecf2' : '#4a6a34'; g.fillRect(0, gy - 8, W, 16);
  if (hl === 'dirt') { g.save(); g.fillStyle = 'rgba(255,210,80,.18)'; g.fillRect(560, gy + 8, 1080, top - gy - 8); g.restore();
    for (let i = 0; i < 6; i++) ln([[1660, gy + 10 + i * 42], [1700, gy + 10 + i * 42]], 3, '#ffd23f'); }
  // сарай сверху
  g.save(); g.translate(470, gy + 4); g.scale(.55, .55); if (o.fire) { barnOut(0, 0, 1, { ruin: o.fire > .9 }); fire(t, 0, 0, 600, 500, { n: 9, k: Math.min(1, o.fire * 1.4), seed: 7 }); } else barnOut(0, 0, 1, { ruin: o.ruin, panel: 'live', snowRoof: o.winter }); g.restore();
  // забор-столб и пень
  rr(1780, gy - 130, 30, 136, 3); fo('#4a3a2a', 3); ln([[1700, gy - 90], [1900, gy - 90]], 5, '#4a3a2a');
  poly([[1320 - 40, gy], [1320 - 34, gy - 60], [1320 + 34, gy - 60], [1320 + 40, gy]]); fo('#5a4030', 4);
  if (o.steam) { g.save(); for (let i = 0; i < 7; i++) { const ph = (t * .35 + i / 7) % 1; g.globalAlpha = o.steam * .4 * (1 - ph); ell(1320 + ph * 30, gy - 70 - ph * 220, 20 + ph * 40, 14 + ph * 26); g.fillStyle = '#eef2f8'; g.fill(); } g.restore(); }
  // газгольдер, колодец
  ell(250, gy + 90, 110, 46); fo('#c8ccd0', 4); ln([[250, gy + 44], [250, gy]], 6, '#888');
  // шахта и лестница
  const sx = CUT.shaftX; R(sx - 50, gy, 100, bot - gy, '#24201c', 5); for (let y = gy + 30; y < bot; y += 40) ln([[sx - 30, y], [sx + 30, y]], 4, '#8a8a8a'); ln([[sx - 30, gy], [sx - 30, bot]], 4, '#8a8a8a'); ln([[sx + 30, gy], [sx + 30, bot]], 4, '#8a8a8a');
  R(sx - 60, gy - 6, 120, 14, '#7a7c7e', 4);
  // коридор за угол и двери
  R(sx + 50, bot - 170, 60, 170, '#2a2622', 4); R(CUT.room1[0] - 14, bot - 170, 14, 170, hl === 'door' ? '#ffd23f' : '#6a6e72', 4);
  // комнаты
  R(CUT.room1[0], top, CUT.room1[1] - CUT.room1[0], bot - top, '#8a8e90', 8); R(CUT.room2[0], top, CUT.room2[1] - CUT.room2[0], bot - top, '#7e8284', 8);
  g.fillStyle = '#a8acae'; g.fillRect(CUT.room1[0] + 8, top + 8, CUT.room1[1] - CUT.room1[0] - 16, bot - top - 16); g.fillRect(CUT.room2[0] + 8, top + 8, CUT.room2[1] - CUT.room2[0] - 16, bot - top - 16);
  if (o.night !== false) { g.fillStyle = 'rgba(255,214,140,.18)'; g.fillRect(CUT.room1[0] + 8, top + 8, CUT.room1[1] - CUT.room1[0] - 16, bot - top - 16); glow(890, top + 40, 260, '#ffe2a0', .35); }
  ell(890, top + 30, 12, 12); fo('#fff4c0', 3);
  // койки, стол, велосипед
  for (const [x, y] of [[620, bot - 150], [620, bot - 260]]) { R(x, y, 220, 22, '#5a6a7a', 3); R(x + 10, y - 26, 80, 26, '#e8e4d8', 3); } ln([[620, bot - 300], [620, bot - 10]], 6, '#4a4e52'); ln([[840, bot - 300], [840, bot - 10]], 6, '#4a4e52');
  R(900, bot - 110, 140, 16, '#7a5a3a', 3); ln([[915, bot - 94], [915, bot - 10]], 5, '#5a4030'); ln([[1025, bot - 94], [1025, bot - 10]], 5, '#5a4030');
  bike(1130, bot - 10, .55, t, o.pedal);
  // кладовая: вёдра
  const nb = o.buckets ?? 1; for (let i = 0; i < 40 * nb; i++) { const x = 1270 + (i % 10) * 36, y = bot - 46 - (i / 10 | 0) * 46; poly([[x, y], [x + 30, y], [x + 27, y + 42], [x + 3, y + 42]]); fo('#e8e8e0', 2); }
  // трубы: приток из столба забора
  const air = hl === 'air', ex = hl === 'exhaust';
  ln([[1795, gy - 120], [1795, top - 40], [1200, top - 40], [1200, top + 30]], 14, air ? '#7ad0ff' : '#5a5e62');
  R(1150, top + 30, 100, 60, '#4a5058', 4); if (air) flow(t, [[1795, gy - 120], [1795, top - 40], [1200, top - 40], [1200, top + 40]], '#bff0ff');
  ln([[1320, gy - 60], [1320, top - 10], [1080, top - 10], [1080, top + 10]], 12, ex ? '#ffb070' : '#5a5e62'); if (ex) flow(t, [[1080, top + 10], [1080, top - 10], [1320, top - 10], [1320, gy - 60]], '#ffe0c0');
  // вода: скважина под полом
  const wa = hl === 'water'; ln([[700, bot], [700, H - 10]], 12, wa ? '#5ab8ff' : '#5a5e62'); R(680, bot - 60, 40, 60, '#4a5058', 3); if (wa) { flow(t, [[700, H - 10], [700, bot - 40]], '#cfeaff'); g.fillStyle = 'rgba(80,160,255,.4)'; g.fillRect(0, H - 40, W, 40); }
  // туалет: труба вниз по склону
  const tl = hl === 'toilet'; ln([[1000, bot], [1000, bot + 60], [1700, bot + 160]], 12, tl ? '#c8a060' : '#5a5e62'); ell(1760, bot + 175, 80, 40); fo('#4a4a40', 4); if (tl) flow(t, [[1000, bot], [1000, bot + 60], [1700, bot + 160]], '#ffe8b0');
  // ток
  if (hl === 'power') { flow(t, [[540, gy - 200], [540, top + 100], [1130, top + 100], [1130, bot - 60]], '#ffe14a'); glow(890, top + 30, 200, '#ffe14a', .6); }
  if (hl === 'gas') { ln([[250, gy + 90], [250, top + 180], [960, top + 180]], 8, '#ff8a3a'); flow(t, [[250, gy + 90], [250, top + 180], [960, top + 180]], '#ffd0a0'); }
  if (o.people) for (const [x, mood, extra] of o.people) hero(x, bot - 12, 26, { view: 'front', mood, ...(extra || {}) });
  if (o.snow) snow(t, { n: 80, a: .6 });
}
// поток частиц по ломаной
export function flow(t, pts, col) { const g = c(); let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push([pts[i - 1], pts[i], L, d]); L += d; }
  for (let k = 0; k < L / 40; k++) { let s = (k * 40 + t * 160) % L; for (const [a, b, l0, d] of seg) if (s >= l0 && s < l0 + d) { const u = (s - l0) / d; ell(lerp(a[0], b[0], u), lerp(a[1], b[1], u), 6, 6); g.fillStyle = col; g.fill(); break; } } }
// велотренажёр
export function bike(x, y, s, t, pedal) { const g = c(); g.save(); g.translate(x, y); g.scale(s, s);
  ln([[-80, 0], [80, 0]], 12, '#3a3e44'); ln([[-40, 0], [0, -160], [70, -200]], 12, '#c8473c'); ln([[0, -160], [-40, -220]], 10, '#3a3e44'); R(-80, -235, 80, 18, '#222', 3); ln([[70, -200], [90, -240]], 8, '#3a3e44'); R(70, -250, 60, 14, '#222', 3);
  ell(30, -90, 60, 60); fo('#5a5e64', 6); const a = pedal ? t * 6 : 0; ln([[30 + Math.cos(a) * 40, -90 + Math.sin(a) * 40], [30 - Math.cos(a) * 40, -90 - Math.sin(a) * 40]], 8, '#222'); g.restore(); }
// ---------------------------------------------------------------- жилая комната (фронтально)
// o: lamp (0..1), flood (0..1 вода на полу), smoke (0..1), co2 (0..1 мутность), worn (0..1 износ), pedal, cold, steam (пар изо рта), photo, kolya (вторая койка занята), filter (мерцание у фильтра)
export function room(t, o = {}) { const g = c(); const lamp = o.lamp ?? 1;
  g.fillStyle = '#8e9294'; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { ell(rnd(i) * W, rnd(i + 4) * 760, 10 + rnd(i + 2) * 20, 6 + rnd(i + 7) * 12); g.fillStyle = 'rgba(60,64,66,.22)'; g.fill(); }
  for (const y of [260, 520]) ln([[0, y], [W, y]], 2, 'rgba(60,64,66,.4)');
  g.fillStyle = '#6a6e70'; poly([[0, 780], [W, 780], [W, H], [0, H]]); g.fill(); ln([[0, 780], [W, 780]], 6);
  // потолок с трубой и лампой
  R(0, 0, W, 60, '#7a7e80', 5); R(1300, 0, 46, 160, '#5a5e62', 4); R(1260, 160, 126, 110, '#4a5058', 5); for (let i = 0; i < 5; i++) ln([[1272 + i * 24, 175], [1272 + i * 24, 255]], 3, '#2a2e32');   // фильтр-короб
  ln([[960, 60], [960, 130]], 3); ell(960, 145, 22, 22); fo(lamp > .3 ? '#fff6c8' : '#7a7a70', 3);
  // полка с фото, радио, журнал
  R(120, 300, 360, 18, '#6a4a30', 4); photo(t, 200, 226, .9, o.photo); R(320, 250, 120, 50, '#3a3a3a', 4); ell(350, 275, 14, 14); fo('#888', 2); for (let i = 0; i < 4; i++) ln([[380 + i * 12, 262], [380 + i * 12, 290]], 2, '#777');
  // двухъярусные койки слева
  for (const bx of [120]) { ln([[bx, 400], [bx, 780]], 10, '#4a4e52'); ln([[bx + 420, 400], [bx + 420, 780]], 10, '#4a4e52');
    for (const y of [520, 700]) { R(bx, y, 420, 26, '#55636e', 4); R(bx + 14, y - 30, 120, 30, '#ece6d6', 3); R(bx + 140, y - 18, 270, 18, o.worn ? '#7a6a50' : '#3e5a7a', 3); } }
  // стол
  R(700, 640, 360, 24, '#7a5a3a', 4); ln([[720, 664], [720, 780]], 8, '#5a4030'); ln([[1040, 664], [1040, 780]], 8, '#5a4030');
  if (o.book !== false) { g.save(); g.translate(880, 628); g.rotate(-.05); R(-70, -12, 140, 12, '#6a2a24', 3); g.restore(); }
  // горелка под колпаком
  R(1500, 560, 160, 90, '#5a5e62', 4); poly([[1480, 450], [1680, 450], [1640, 400], [1520, 400]]); fo('#7a7e82', 4); ln([[1580, 400], [1580, 60]], 10, '#5a5e62');
  if (o.burner) { fire(t, 1580, 560, 60, 40, { n: 4, k: .6, seed: 3, smoke: false, embers: false }); }
  // велотренажёр справа
  bike(1320, 780, .95, t, o.pedal);
  if (o.flood) { const lv = 780 - 0 + (1 - o.flood) * 0; g.save(); g.globalAlpha = .55; g.fillStyle = '#3a6a8a'; g.fillRect(0, 780 - 60 * o.flood, W, H); g.globalAlpha = .4; g.strokeStyle = '#cfe8f8'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); const y = 780 - 60 * o.flood + 20 + i * 24; g.moveTo(((i * 170 + t * 60) % W), y); g.lineTo(((i * 170 + t * 60) % W) + 120, y); g.stroke(); } g.restore(); }
  if (o.smoke) { g.save(); for (let i = 0; i < 14; i++) { const ph = (t * .1 + i / 14) % 1; g.globalAlpha = o.smoke * .5; ell(1320 + Math.sin(i * 3 + t * .3) * 600 * ph, 200 + ph * 400, 200 + ph * 200, 80 + ph * 80); g.fillStyle = '#4a4440'; g.fill(); } g.restore(); }
  if (o.co2) { g.fillStyle = rgba('#2a3020', .35 * o.co2); g.fillRect(0, 0, W, H); }
  const lights = lamp > 0 ? [{ x: 960, y: 145, r: 900 * lamp, a: .95 }] : []; if (o.flash) lights.push({ x: o.flash[0], y: o.flash[1], r: 420, a: .9 });
  darkness(.5 + (1 - lamp) * .4, lights);
  if (o.cold) { g.fillStyle = 'rgba(120,160,220,.12)'; g.fillRect(0, 0, W, H); }
}
// фото деда в рамке
export function photo(t, x, y, s = 1, big) { const g = c(); g.save(); g.translate(x, y); g.scale(s, s);
  rr(-60, -76, 120, 150, 4); fo('#6a4a30', 5); rr(-48, -64, 96, 120, 2); fo('#d8cfb8', 3);
  g.save(); g.beginPath(); g.rect(-48, -64, 96, 120); g.clip(); hero(0, 120, 30, { view: 'front', mood: 'neutral', age: 1, blink: 0, colors: { hair: '#b9bcc0', hairHi: '#d8dadc', beard: '#c8c8c8' }, light: .3, breath: 0 }); g.fillStyle = 'rgba(140,110,60,.25)'; g.fillRect(-48, -64, 96, 120); g.restore();
  g.restore(); }
// ---------------------------------------------------------------- кладовая / ферма
// o: cans (0..1), buckets (0..1), farm (0..1 — вёшенки и черви), open (последнее ведро), mice (0..1 — дырки/помёт)
export function storage(t, o = {}) { const g = c();
  g.fillStyle = '#868a8c'; g.fillRect(0, 0, W, H); g.fillStyle = '#5e6264'; g.fillRect(0, 800, W, H - 800); ln([[0, 800], [W, 800]], 6);
  // стеллаж с консервами
  for (const y of [260, 450, 640]) { R(80, y, 700, 18, '#6a4a30', 4); const n = Math.round(14 * (o.cans ?? 1)); for (let i = 0; i < n; i++) { const x = 100 + i * 48; R(x, y - 64, 40, 64, ['#c8473c', '#3c7ac8', '#d8b03a'][(i + y) % 3], 3); R(x, y - 50, 40, 18, '#f0ece0', 0); } }
  ln([[90, 200], [90, 800]], 8, '#5a4030'); ln([[770, 200], [770, 800]], 8, '#5a4030');
  // стена вёдер
  const nb = Math.round(48 * (o.buckets ?? 1)); for (let i = 0; i < nb; i++) { const col = i % 8, row = i / 8 | 0, x = 900 + col * 118, y = 800 - 110 - row * 108;
    poly([[x, y], [x + 100, y], [x + 92, y + 104], [x + 8, y + 104]]); fo('#ecebe4', 4); R(x - 4, y - 10, 108, 14, '#d8d6ce', 3); ell(x + 50, y + 55, 26, 18); fo('#c8a040', 2); }
  if (o.open) { const x = 1420, y = 870; poly([[x, y], [x + 110, y], [x + 100, y + 120], [x + 10, y + 120]]); fo('#ecebe4', 4); ell(x + 55, y, 55, 14); fo('#d8b860', 3); }
  if (o.farm) { const k = o.farm; for (let i = 0; i < 5; i++) { const x = 160 + i * 130, y = 800; g.save(); g.globalAlpha = Math.min(1, k * 2); rr(x - 46, y - 210, 92, 200, 30); fo('#d8c890', 4);
      for (let j = 0; j < 6; j++) { const mx = x + (j % 2 ? 40 : -40), my = y - 170 + j * 26; ell(mx, my, 26 * k, 12 * k, j % 2 ? .3 : -.3); fo('#e8e0d0', 2); } g.restore(); }
    R(820, 720, 200, 80, '#7a5a3a', 4); for (let i = 0; i < 12 * k; i++) { g.strokeStyle = '#d8b070'; g.lineWidth = 6; g.beginPath(); const x = 840 + rnd(i) * 160, y = 740 + rnd(i + 3) * 40; g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 8 + Math.sin(t * 4 + i) * 4, x + 20, y); g.stroke(); } }
  if (o.mice) { for (let i = 0; i < 14; i++) { ell(200 + rnd(i) * 500, 780 + rnd(i + 2) * 15, 4, 2); g.fillStyle = '#2a2420'; g.fill(); } }
  darkness(.45, [{ x: 960, y: 120, r: 1100, a: .9 }]);
}
// ---------------------------------------------------------------- шахта снизу: лестница вверх к люку
// o: hot (0..1 люк раскалён), smoke (0..1), braces (0..4), crack (0..1), light (0..1 дневной свет из щели/открытый люк), open (0..1), knock (время удара — вибрация), dirt (0..1 сыплется)
export function shaft(t, o = {}) { const g = c();
  g.fillStyle = '#3a3632'; g.fillRect(0, 0, W, H);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5a5550'); gr.addColorStop(1, '#2a2622'); g.fillStyle = gr; poly([[560, 0], [1360, 0], [1180, H], [740, H]]); g.fill();
  ln([[560, 0], [740, H]], 6); ln([[1360, 0], [1180, H]], 6);
  // кольцо и люк
  const shake = o.knock != null ? Math.max(0, 1 - (t - o.knock) * 6) * Math.sin(t * 90) * 6 : 0;
  g.save(); g.translate(960 + shake, 120); g.scale(1, .3); ell(0, 0, 360, 360); fo('#6a6660', 8);
  if (o.crack) { g.strokeStyle = '#1a1612'; g.lineWidth = 8; g.beginPath(); for (let a = 0; a < TAU * o.crack; a += .2) { const r = 330 + Math.sin(a * 7) * 12; a ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(r, 0); } g.stroke(); }
  ell(0, 0, 280, 280); fo(o.open ? '#fffbe8' : '#7a7c7e', 7);
  if (!o.open) { ln([[-60, 0], [60, 0]], 18, '#4a4c4e'); ln([[0, -60], [0, 60]], 18, '#4a4c4e'); ell(0, 0, 70, 70); fo(null, 14, '#4a4c4e'); }
  if (o.hot) { g.globalCompositeOperation = 'lighter'; ell(0, 0, 290, 290); g.fillStyle = rgba('#ff3a00', .55 * o.hot); g.fill(); g.globalCompositeOperation = 'source-over'; }
  g.restore();
  if (o.open) { g.save(); g.globalCompositeOperation = 'lighter'; glow(960, 120, 900 * o.open, '#fff6dc', o.open); for (let i = 0; i < 5; i++) { g.globalAlpha = .12 * o.open; poly([[760 + i * 100, 130], [860 + i * 100, 130], [700 + i * 160, H], [600 + i * 160, H]]); g.fillStyle = '#fff8e0'; g.fill(); } g.restore(); }
  if (o.light && !o.open) glow(960, 120, 300, '#fff0c0', .4 * o.light);
  // лестница
  for (let y = 210; y < H; y += 90) { const w = lerp(150, 110, y / H); ln([[960 - w, y], [960 + w, y]], 12, '#8a8a8a'); }
  ln([[810, 150], [850, H]], 14, '#8a8a8a'); ln([[1110, 150], [1070, H]], 14, '#8a8a8a');
  // распорки крест-накрест
  for (let i = 0; i < (o.braces || 0); i++) { const y = 230 + (i / 2 | 0) * 70, s = i % 2 ? 1 : -1; g.save(); g.translate(960, y); g.rotate(s * .32); R(-420, -18, 840, 36, '#a07a4a', 5); g.restore(); }
  if (o.dirt) { g.fillStyle = '#5a4030'; for (let i = 0; i < 40 * o.dirt; i++) { const x = 640 + rnd(i) * 640, y = (rnd(i + 3) * H + t * 400 * (0.6 + rnd(i + 7))) % H; ell(x, y, 3, 5); g.fill(); } }
  if (o.smoke) { g.save(); for (let i = 0; i < 10; i++) { const ph = (t * .15 + i / 10) % 1; g.globalAlpha = o.smoke * .55 * (1 - ph * .5); ell(960 + Math.sin(i * 2 + t) * 200, 150 + ph * 700, 260, 90); g.fillStyle = '#3a3430'; g.fill(); } g.restore(); }
  if (!o.open) darkness(.45, [{ x: 960, y: 900, r: 700, a: .7 }, ...(o.hot ? [{ x: 960, y: 120, r: 500, a: .8 }] : [])]);
}
// ---------------------------------------------------------------- труба в потолке (снизу): сетка, что падает
// o: mesh, item: 'note'|'mouse'|'water'|'smoke'|'paper', k (0..1 падение), frost
export function pipeCeil(t, o = {}) { const g = c();
  g.fillStyle = '#7a7e80'; g.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { ell(rnd(i) * W, rnd(i + 4) * H, 14 + rnd(i) * 20, 8 + rnd(i + 1) * 10); g.fillStyle = 'rgba(50,54,56,.2)'; g.fill(); }
  R(780, -20, 360, 420, '#5a5e62', 8); ell(960, 400, 180, 40); fo('#1a1c1e', 8);
  if (o.frost) { g.fillStyle = 'rgba(230,245,255,.8)'; for (let i = 0; i < 40; i++) { ell(800 + rnd(i) * 320, 380 + rnd(i + 2) * 30, 6, 3); g.fill(); } }
  if (o.mesh) { g.save(); g.strokeStyle = '#b0b4b8'; g.lineWidth = 3; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(960 + i * 28, 362); g.lineTo(960 + i * 28, 438); g.stroke(); g.beginPath(); g.moveTo(780, 400 + i * 6); g.lineTo(1140, 400 + i * 6); g.stroke(); } g.restore(); }
  const k = o.k ?? 1, it = o.item;
  if (it === 'note' || it === 'paper') { const y = lerp(200, o.mesh ? 392 : 900, Math.min(1, k * k)); g.save(); g.translate(960 + Math.sin(k * 6) * 20, y); g.rotate(k * 2);
    if (it === 'note') { ell(0, 0, 40, 30); fo('#7a7a70', 4); } rr(-46, -36, 92, 72, 6); fo(it === 'note' ? '#d8d0b8' : '#fbfaf4', 3); for (let i = 0; i < 4; i++) ln([[-34, -20 + i * 14], [30, -20 + i * 14]], 2, '#7a7a90'); g.restore(); }
  if (it === 'water') { g.save(); g.globalAlpha = .8; g.fillStyle = '#7ab8e8'; g.fillRect(900, 400, 120, H); for (let i = 0; i < 20; i++) { ell(900 + rnd(i) * 120, (400 + (t * 900 + rnd(i) * 700) % 700), 8, 20); g.fillStyle = '#cfeaff'; g.fill(); } g.restore(); }
  if (it === 'smoke') { g.save(); for (let i = 0; i < 10; i++) { const ph = (t * .3 + i / 10) % 1; g.globalAlpha = .5 * (1 - ph); ell(960 + Math.sin(i * 3) * 200 * ph, 420 + ph * 500, 90 + ph * 260, 50 + ph * 120); g.fillStyle = '#3a3430'; g.fill(); } g.restore(); }
  if (it === 'mouse') { const y = lerp(300, 900, Math.min(1, k)); g.save(); g.translate(1000, y); ell(0, 0, 40, 24); fo('#8a8a8a', 4); ell(36, -10, 16, 14); fo('#8a8a8a', 3); ell(28, -26, 10, 10); fo('#d0a0a0', 2); ln([[-40, 0], [-90, -20 + Math.sin(t * 8) * 8]], 3, '#555'); ell(44, -12, 3, 3); g.fillStyle = '#111'; g.fill(); g.restore(); }
  darkness(.4, [{ x: 960, y: 500, r: 800, a: .85 }]);
}
