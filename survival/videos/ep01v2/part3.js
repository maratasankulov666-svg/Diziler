// Эпизод 1 v2, часть 3 (абзацы 25–47): Марта входит, крыша — водосбор, солнечная дезинфекция, конвой, «остаёшься»,
// месяц 1 (морозилки), правила, угарный газ, первая зима, холодильная камера, садовые фонарики, цинга, ростки, огород на крыше,
// SOS из хозяйственного, воздушный змей, верёвка с корзиной через парковку, Лео и дети.
import { S, TAU, clamp, lerp, smooth, eIO, eOut, keys, rnd, fbm1, noise1, spring, wobble, ballistic, blink, ell, rr, mixC, rgba, shadeC } from '../../engine2/core.js';
import { shade, glow, contactShadow, puff, motes, beam, darkness, fire, fireFlicker, sparks, stars, aurora, snow, camera, layer } from '../../engine2/fx.js';
import { drawAisle, setCam, cam, proj } from '../../engine2/store3d.js';
import { hero, armTo } from '../../engine2/hero.js';
import { sky, skyline, storefront, parking, car, lampPost, cartSide, GY } from '../../engine2/outdoor.js';
import { spaceBg, earth } from '../../engine2/space.js';
import { outlined, pill, countUp, fmt, UI } from '../../engine2/ui.js';
import { drawStick } from '../../styles/stick/stickman.js';
import { can, CANCOL, mitten, phone, clock, breath, aisleLit, R0 } from './scene.js';
import { talkingIn } from './part2.js';

const { W, H } = S;
const bg = (a, b) => { const g = S.c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); S.c.fillStyle = g; S.c.fillRect(-500, -500, W + 1000, H + 1000); };
const floor = (y, col) => { S.c.fillStyle = col; S.c.fillRect(-500, y, W + 1000, H + 600); const g = S.c.createLinearGradient(0, y, 0, y + 60); g.addColorStop(0, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); S.c.fillStyle = g; S.c.fillRect(-500, y, W + 1000, 60); };
const box = (x, y, w, h, col, o = {}) => shade(() => { S.c.beginPath(); S.c.rect(x, y, w, h); }, col, { bbox: [x, y, w, h], line: o.line ?? 4, spec: o.spec ?? .15, ...o });
const person = (x, y, R, outfit, o = {}) => { contactShadow(x, y, R * 2.4); drawStick(S.c, x, y, R, { outfit, blink: blink(S.t, o.seed || 2), ...o }); };
const MARTA = { skin: '#eceeea', top: '#7a5aa0', topSh: '#5e4580', shoes: '#4a3a30', hair: '#d9d9d9', kind: 'jacket' };
const LEO = { skin: '#eceeea', top: '#3c6a8a', topSh: '#2c5068', shoes: '#3a2c24', hair: '#5a3a22', kind: 'jacket' };
const KID = [{ skin: '#eceeea', top: '#e8a91f', topSh: '#c08010', shoes: '#c62828', hair: '#3a2a20', kind: 'hoodie' }, { skin: '#eceeea', top: '#3c8a3a', topSh: '#2a6a2a', shoes: '#2f6fb5', hair: '#7a4a22', kind: 'hoodie' }];
function marta(x, y, R, o = {}) {
  const t = S.t; contactShadow(x, y, R * 2.6);
  drawStick(S.c, x, y, R, { outfit: MARTA, mood: o.mood || 'neutral', look: o.look || [-5, 0], armR: o.armR || [.35 + Math.sin(t * 1.2) * .03, .2], armL: o.armL || [-.2, .1], blink: blink(t, 11), lean: o.lean ?? .04, legL: o.legL, legR: o.legR });
  const hx = x, hy = y - R * 4.95; S.c.fillStyle = '#e4e4e4'; S.c.strokeStyle = '#1b1b1f'; S.c.lineWidth = R * .07; ell(hx + R * .55, hy - R * .75, R * .42, R * .38); S.c.fill(); S.c.stroke();
  S.c.lineWidth = R * .06; for (const s of [-1, 1]) { ell(hx + s * R * .3 + (o.look ? o.look[0] * .3 : -1.5), hy + R * .05, R * .2, R * .17); S.c.stroke(); }
  if (!o.noCane) { S.c.strokeStyle = '#5a3a22'; S.c.lineWidth = R * .14; S.c.lineCap = 'round'; S.c.beginPath(); S.c.moveTo(x + R * 1.5, y); S.c.lineTo(x + R * 1.3, y - R * 2.6); S.c.quadraticCurveTo(x + R * 1.3, y - R * 3.0, x + R * 1.0, y - R * 2.9); S.c.stroke(); }
  if (o.talk) { const k = Math.abs(Math.sin(t * 17)) * (.5 + .5 * Math.abs(Math.sin(t * 5.3))); S.c.fillStyle = '#7a2a2c'; S.c.strokeStyle = '#1b1b1f'; S.c.lineWidth = R * .05; ell(hx + (o.look ? o.look[0] * .6 : -3), hy + R * .45, R * .14, R * (.03 + .11 * k)); S.c.fill(); S.c.stroke(); }
}
function card(X, t0, label, sub) {
  X.fx(t0, 'hit', -3); X.fx(t0 + .05, 'whoosh', -6, .6);
  X.shot(t0, (lt, d, t) => { bg('#05070d', '#0b1020'); for (let i = 0; i < 6; i++) { const ph = clamp((lt - i * .08) / .5); S.c.save(); S.c.translate(W / 2, 560); S.c.rotate((1 - eOut(ph)) * (i % 2 ? .3 : -.3)); S.c.globalAlpha = ph * .12; S.c.fillStyle = '#f4f1ea'; rr(-260, -200, 520, 380, 20); S.c.fill(); S.c.restore(); }
    outlined(label, W / 2, 520, 200, { fill: UI.key, scale: spring(t, t0 + .1, 2.4, .45), sw: .1 }); if (sub) outlined(sub, W / 2, 690, 60, { scale: spring(t, t0 + .3, 3, .45) }); }, { tr: 'dip', out: 'dip' });
}
// ---------- окружение ----------
function roof(t, o = {}) {   // плоская крыша: гравий, водостоки, вентблоки, город на горизонте
  const night = o.night, snowy = o.snow;
  sky(t, { day: !night, aur: o.aur || 0 }); skyline(t, { day: !night, cityLights: night ? .15 : 0 });
  const g = S.c.createLinearGradient(0, 700, 0, H + 200); g.addColorStop(0, night ? '#1a1d24' : snowy ? '#e8eef4' : '#8a8a84'); g.addColorStop(1, night ? '#0c0e12' : snowy ? '#c8d4de' : '#6a6a64'); S.c.fillStyle = g; S.c.fillRect(-1200, 700, 6400, 900);
  for (let i = 0; i < 500; i++) { S.c.fillStyle = `rgba(0,0,0,${.06 + rnd(i, 2) * .08})`; S.c.fillRect(-1200 + rnd(i, 3) * 6400, 700 + rnd(i, 4) * 600, 4, 3); }
  S.c.fillStyle = night ? '#2a2d33' : '#b8b4aa'; S.c.fillRect(-1200, 690, 6400, 16);
  for (const x of [300, 2100, 3300]) { box(x, 520, 260, 180, night ? '#3a3f48' : '#c9ced4', { spec: .3 }); for (let k = 0; k < 6; k++) { S.c.fillStyle = 'rgba(0,0,0,.25)'; S.c.fillRect(x + 20 + k * 40, 540, 20, 120); } if (snowy) { S.c.fillStyle = '#f4f8fc'; rr(x - 6, 510, 272, 20, 10); S.c.fill(); } }
  for (const x of [900, 1700, 2700]) { S.c.fillStyle = '#20242a'; ell(x, 900, 46, 14); S.c.fill(); S.c.strokeStyle = '#555'; S.c.lineWidth = 3; for (let k = -2; k <= 2; k++) { S.c.beginPath(); S.c.moveTo(x + k * 16, 888); S.c.lineTo(x + k * 16, 912); S.c.stroke(); } }
}
function barrel(x, y, s, fill = 0, col = '#2f6fb5') { S.c.save(); S.c.translate(x, y); S.c.scale(s, s); contactShadow(0, 0, 170);
  shade(() => { S.c.beginPath(); S.c.moveTo(-70, -220); S.c.quadraticCurveTo(-84, -110, -70, 0); S.c.lineTo(70, 0); S.c.quadraticCurveTo(84, -110, 70, -220); S.c.closePath(); }, col, { bbox: [-84, -220, 168, 220], lx: -1, ly: 0, spec: .4, line: 4 });
  for (const yy of [-160, -60]) { S.c.strokeStyle = shadeC(col, -.4); S.c.lineWidth = 6; S.c.beginPath(); S.c.moveTo(-80, yy); S.c.lineTo(80, yy); S.c.stroke(); }
  if (fill > 0) { S.c.fillStyle = 'rgba(160,220,255,.35)'; S.c.fillRect(-60, -10 - 200 * fill, 120, 200 * fill); }
  S.c.fillStyle = shadeC(col, -.2); ell(0, -220, 70, 16); S.c.fill(); S.c.restore(); }
function bottle(x, y, s, o = {}) { S.c.save(); S.c.translate(x, y); S.c.rotate(o.rot || 0); S.c.scale(s, s);
  S.c.fillStyle = o.dirty ? 'rgba(170,160,120,.6)' : 'rgba(170,220,255,.5)'; rr(-28, -130, 56, 130, 12); S.c.fill(); rr(-12, -160, 24, 34, 4); S.c.fill(); S.c.fillStyle = '#2a6fd0'; S.c.fillRect(-12, -168, 24, 12);
  S.c.strokeStyle = 'rgba(255,255,255,.7)'; S.c.lineWidth = 4; S.c.beginPath(); S.c.moveTo(-16, -112); S.c.lineTo(-16, -20); S.c.stroke(); S.c.strokeStyle = 'rgba(40,70,100,.6)'; S.c.lineWidth = 2.5; rr(-28, -130, 56, 130, 12); S.c.stroke();
  if (o.dirty) for (let i = 0; i < 12; i++) { S.c.fillStyle = 'rgba(80,60,30,.7)'; ell(-18 + rnd(i, 3) * 36, -110 + rnd(i, 4) * 100 + Math.sin(S.t * 2 + i) * 4, 2.5, 2.5); S.c.fill(); }
  S.c.restore(); }
function germ(x, y, r, k = 1, seed = 1) { if (k <= 0) return; S.c.save(); S.c.translate(x, y); S.c.rotate(S.t * (rnd(seed, 2) - .5) * 2); S.c.globalAlpha = k; S.c.fillStyle = ['#7ac74a', '#c8a03a', '#a05ac8'][seed % 3];
  S.c.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU, rr2 = r * (1 + .2 * Math.sin(a * 5 + S.t * 6 + seed)); i ? S.c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : S.c.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } S.c.fill();
  S.c.fillStyle = '#fff'; ell(-r * .3, -r * .2, r * .22, r * .22); S.c.fill(); ell(r * .3, -r * .2, r * .22, r * .22); S.c.fill(); S.c.fillStyle = '#000'; ell(-r * .3, -r * .2, r * .1, r * .1); S.c.fill(); ell(r * .3, -r * .2, r * .1, r * .1); S.c.fill(); S.c.restore(); }
function hardware(t, x, lit = 0) {   // хозяйственный магазин через парковку
  box(x - 520, 450, 1040, 350, '#3a3530', { spec: .05 }); S.c.font = '70px Anton'; S.c.textAlign = 'center'; S.c.fillStyle = '#5a4a3a'; S.c.fillText('HARDWARE', x, 520);
  for (let i = 0; i < 4; i++) box(x - 460 + i * 240, 580, 200, 150, '#0a0d14', { spec: 0, line: 6 });
}
function sprout(x, y, k, seed) { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (rnd(i, seed) - .5) * 1.2, L = 70 * k * (.6 + rnd(i, seed + 1) * .6); S.c.strokeStyle = '#d8e8a0'; S.c.lineWidth = 3; S.c.beginPath(); S.c.moveTo(x + (rnd(i, seed + 2) - .5) * 60, y); const ex = x + Math.cos(a) * L + (rnd(i, seed + 2) - .5) * 60, ey = y + Math.sin(a) * L; S.c.quadraticCurveTo(ex, y - L * .3, ex, ey); S.c.stroke(); if (k > .5) { S.c.fillStyle = '#7ac74a'; ell(ex, ey, 7, 4, a); S.c.fill(); } } }
function plant(x, y, k, kind, t, seed) { const h = 260 * k; S.c.strokeStyle = '#3c8a3a'; S.c.lineWidth = 6; S.c.beginPath(); S.c.moveTo(x, y); S.c.quadraticCurveTo(x + Math.sin(t + seed) * 10, y - h * .5, x + Math.sin(t * 1.2 + seed) * 14, y - h); S.c.stroke();
  for (let i = 0; i < 6; i++) { const yy = y - h * (i + 1) / 7, s = i % 2 ? 1 : -1; S.c.fillStyle = i % 2 ? '#4aa04a' : '#5ab85a'; ell(x + s * 30 * k, yy, 34 * k, 14 * k, s * .4 + Math.sin(t * 1.5 + i) * .05); S.c.fill(); }
  if (k > .8) { const fc = { tomato: '#d8342a', bean: '#5ab85a', squash: '#e8a91f', potato: '#8a6a3a' }[kind]; for (let i = 0; i < 3; i++) { const yy = y - h * (.3 + i * .2); shade(() => ell(x + (i % 2 ? 26 : -26), yy, 20, kind === 'bean' ? 8 : 20), fc, { bbox: [x - 50, yy - 20, 100, 40], line: 2, spec: .6 }); } } }
const kidPool = (x, y, s) => { S.c.save(); S.c.translate(x, y); S.c.scale(s, s); shade(() => { S.c.beginPath(); S.c.ellipse(0, 0, 220, 60, 0, 0, TAU); }, '#2fa8d8', { bbox: [-220, -60, 440, 120], line: 4, spec: .4 }); S.c.fillStyle = '#5a3a22'; ell(0, -6, 196, 46); S.c.fill(); S.c.restore(); };

export function buildPart3(X) {
  const { A, fx, shot, hudAt, noSubAt } = X;
  const mTalk = p => { const f = talkingIn(X, p); return t => f(t) && !X.WORDS.some(w => w.p === p && /^(she|says)/i.test(w.w) && t >= w.s - .05 && t <= w.e + .05); };
  // ===== 25. день 5: открывает ворота =====
  const t25 = A('on', 25) - 2.0; card(X, t25, 'DAY 5', 'THE DOOR'); hudAt(t25 + .4, 'DAY 5'); noSubAt(t25, A('on', 25) - .05);
  fx(A('open', 25) - .1, 'cart', -2); fx(A('open', 25) - .1, 'amb:night');
  shot(A('on', 25) - .1, (lt, d, t) => {   // рольставня поднимается, внутрь бьёт дневной свет, в проёме — Марта
    const up = smooth(clamp((lt - .3) / 1.4));
    camera(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 560, 1.08]], { hand: 3 }, () => { bg('#0e1118', '#06070a'); floor(860, '#14161c');
      S.c.save(); S.c.beginPath(); S.c.rect(560, 160, 800, 700); S.c.clip(); bg('#cfe0ea', '#f4efe0'); S.c.fillStyle = '#8a8a84'; S.c.fillRect(560, 760, 800, 100); marta(1000, 860, 66, { look: [-4, 0], bucket: true }); S.c.restore();
      box(560, 160 - up * 700, 800, 700, '#4a525c', { spec: .1 }); glow(960, 860, 700 * up, '#fff2cf', .4 * up);
      if (up > .2) { const g = S.c.createLinearGradient(0, 860, 0, 1100); g.addColorStop(0, `rgba(255,240,200,${.45 * up})`); g.addColorStop(1, 'rgba(255,240,200,0)'); S.c.fillStyle = g; S.c.beginPath(); S.c.moveTo(560, 860); S.c.lineTo(1360, 860); S.c.lineTo(1700, 1100); S.c.lineTo(220, 1100); S.c.fill(); }
      motes(t, 560, 160, 800, 900, { n: 60, a: .5 * up }); hero(1550, 980, 76, { view: 'back', tint: ['#14100a', .2 * (1 - up)], rim: { c: '#fff2cf', a: .6 * up, dir: [0, -1] } }); });
  }, { tr: 'cut' });
  ['cane', 'notebook', 'bucket'].forEach(wd => fx(A(wd, 25), 'pop', 0));
  shot(A('marta', 25) - .15, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 520, 1.06]], { hand: 2 }, () => { bg('#cfe0ea', '#f4efe0'); floor(860, '#8a8a84'); marta(W / 2, 1300, 120, { look: [0, 0], bucket: true, armL: [-.9, -.6] }); });
    pill(t, A('sixty', 25), 99, W / 2, 160, 'MARTA, 67', { bg: '#7a5aa0', size: 60 }); pill(t, A('cane', 25), 99, 1350, 700, 'CANE', { bg: '#5a3a22', size: 44, to: [1110, 800] }); pill(t, A('notebook', 25), 99, 560, 520, 'NOTEBOOK', { bg: '#3a4a6a', size: 44, to: [800, 700] }); pill(t, A('bucket', 25), 99, 520, 860, 'BUCKET', { bg: '#2f6fb5', size: 44, to: [760, 1050] });
  }, { tr: 'whip', dir: 1 });
  shot(A('she', 25, 1) - .15, (lt, d, t) => {   // проходит мимо героя прямо к садовому центру
    setCam({ x: 105, z: 300 + lt * 60, y: 130, yaw: -Math.PI / 2, f: 820 });
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.03]], { hand: 3 }, () => { aisleLit(t, { light: () => 0, amb: .7, sign: 'GARDEN CENTER' }); const z = lerp(150, 620, smooth(lt / d)), p = proj(-40, 0, z), R = cam.f * 25 / p[2], ph = lt * 5;
      const ph2 = proj(-70, 0, 330), Rh = cam.f * R0 / ph2[2]; hero(ph2[0], ph2[1], Rh, { view: 'front', mood: 'worried', look: [lerp(-8, 8, smooth(lt / d)), 0] });
      marta(p[0], p[1], R, { look: [8, 0], legL: [Math.sin(ph) * .3, 0], legR: [-Math.sin(ph) * .3, 0], bucket: true }); });
  }, { tr: 'whip', dir: 1 });
  const tG = A('pulling', 25); [0, .25, .55, .8].forEach((o, i) => fx(tG + .3 + o, 'clank', -6, .6)); fx(tG + 1.3, 'thud', -2);
  shot(tG - .2, (lt, d, t) => {   // тянет с полки водостоки и бочки: падают и катятся
    camera(lt, [[0, W / 2, 540, 1.05], [d, W / 2, 540, 1.0]], { hand: 3, shakes: [1.5] }, () => { bg('#cfdcc8', '#9aa890'); floor(860, '#6a6a60');
      for (let i = 0; i < 3; i++) box(200, 300 + i * 180, 1000, 20, '#6a7280'); for (let i = 0; i < 6; i++) { const t0 = .5 + i * .25, b = ballistic(lt, t0, [300 + i * 130, 290], [140 + i * 20, -120], { g: 2600, groundY: 850, bounce: .3, spin: 3 }); S.c.save(); S.c.translate(b.x, b.y); S.c.rotate(b.onGround ? 0 : b.rot); S.c.fillStyle = '#d8dcd0'; S.c.fillRect(-110, -12, 220, 24); S.c.strokeStyle = '#8a8e84'; S.c.lineWidth = 3; S.c.strokeRect(-110, -12, 220, 24); S.c.restore(); }
      const bx = 1300 + clamp(lt - 1.5) * 260 * (1 - clamp(lt - 2.5)); barrel(bx, 860, .9, 0); marta(1650, 860, 66, { look: [-6, 0], armL: [-2.0, -.3] }); });
    pill(t, A('gutters', 25), 99, 500, 170, 'RAIN GUTTERS', { bg: '#6a7484', size: 46 }); pill(t, A('barrels', 25), 99, 1350, 170, 'BARRELS', { bg: '#2f6fb5', size: 46 });
  }, { tr: 'whip', dir: 1 });
  // ===== 26. крыша — водонапорный бак =====
  hudAt(A("you're", 26) - .3, 'DAY 6'); fx(A("you're", 26) - .3, 'wind', -8); fx(A("you're", 26) - .3, 'mus', .5);
  const t26 = mTalk(26);
  shot(A("you're", 26) - .3, (lt, d, t) => { camera(lt, [[0, 1800, 640, 1.2], [d, 1900, 620, 1.1]], { hand: 3 }, v => { roof(t); marta(1650, 960, 64, { look: [6, 0], armR: [2.2, .2], talk: t26(t) }); hero(2050, 990, 66, { view: 'front', mood: 'neutral', look: [-6, 0] }); }); }, { tr: 'dip' });
  shot(A('look', 26) - .15, (lt, d, t) => {   // вид сверху: огромная плоская крыша с водостоками
    camera(lt, [[0, W / 2, 540, 1.4], [d, W / 2, 540, 1.0]], { hand: 2 }, () => { bg('#6a7a5a', '#5a6a4a'); box(260, 160, 1400, 760, '#9a9890', { spec: 0 });
      for (let i = 0; i < 2000; i++) { S.c.fillStyle = `rgba(0,0,0,${.05 + rnd(i, 2) * .08})`; S.c.fillRect(260 + rnd(i, 3) * 1400, 160 + rnd(i, 4) * 760, 3, 3); }
      for (const [x, y] of [[560, 360], [960, 540], [1360, 360], [560, 720], [1360, 720]]) { S.c.fillStyle = '#20242a'; ell(x, y, 22, 22); S.c.fill(); const k = clamp((t - A('drains', 26)) / .5); if (k > 0) glow(x, y, 50, '#5ab8ff', .6 * k); }
      for (const x of [420, 1500]) box(x, 220, 120, 90, '#c9ced4'); parking(t, {}); });
    pill(t, A('flat', 26), 99, 400, 980, 'FLAT', { bg: '#6a7484', size: 44 }); pill(t, A('enormous', 26), 99, 800, 980, 'ENORMOUS', { bg: '#6a7484', size: 44 }); pill(t, A('drains', 26), 99, 1280, 980, 'DRAINS', { bg: '#2f86d8', size: 44 }); pill(t, A('acres', 26), 99, W / 2, 110, '2 ACRES', { bg: '#3c8a3a', size: 56 });
  }, { tr: 'whip', dir: 1 });
  fx(A('rain', 26), 'wind', -6);
  shot(A('one', 26) - .15, (lt, d, t) => {   // дождь на крышу: счётчик 50 000 галлонов
    camera(lt, [[0, 1900, 640, 1.0], [d, 1900, 640, 1.05]], { hand: 2 }, () => { roof(t); S.c.fillStyle = 'rgba(60,70,90,.35)'; S.c.fillRect(-1200, -900, 6400, 2600);
      S.c.strokeStyle = 'rgba(200,225,255,.55)'; S.c.lineWidth = 2.5; for (let i = 0; i < 260; i++) { const x = -200 + rnd(i, 3) * 4200 + ((t * 120) % 60), y = ((rnd(i, 4) * 1600 + t * 1500) % 1600) - 300; S.c.beginPath(); S.c.moveTo(x, y); S.c.lineTo(x - 8, y + 34); S.c.stroke(); }
      for (let i = 0; i < 30; i++) { const ph = (t * 2 + rnd(i, 7)) % 1, x = rnd(i, 8) * 3800, y = 760 + rnd(i, 9) * 500; S.c.strokeStyle = `rgba(220,235,255,${.6 * (1 - ph)})`; S.c.lineWidth = 2; ell(x, y, 20 * ph + 4, 6 * ph + 2); S.c.stroke(); } });
    outlined(fmt(countUp(t, A('gives', 26), A('gallons', 26) + .5, 0, globalThis.IT_LANG ? 190000 : 50000)), W / 2, 330, 170, { fill: '#7fd8ff', sw: .1 }); outlined('GALLONS', W / 2, 470, 70); pill(t, A('one', 26), 99, W / 2, 160, '1 INCH OF RAIN', { bg: '#2f86d8', size: 50 });
  }, { tr: 'whip', dir: 1 });
  // ===== 27. «самая уродливая система» =====
  for (let i = 0; i < 6; i++) fx(A('for', 27) + .3 + i * .25, 'clank', -14, 1.3 + rnd(i, 2) * .5);
  shot(A('for', 27) - .2, (lt, d, t) => {   // строят: герой крепит водосток, молоток
    camera(lt, [[0, 1500, 700, 1.4], [d, 1600, 700, 1.5]], { hand: 3 }, () => { roof(t); S.c.fillStyle = '#c9ced4'; S.c.fillRect(800, 700, 1400 * smooth(clamp(lt / 2)), 30); S.c.strokeStyle = '#8a8e84'; S.c.lineWidth = 3; S.c.strokeRect(800, 700, 1400 * smooth(clamp(lt / 2)), 30);
      const hm = Math.abs(Math.sin(t * 9)); hero(1500, 960, 64, { view: 'side', facing: -1, mood: 'determined', armR: [-2.1 - hm * .6, -.5], armL: [-1.5, -.4] }); marta(1900, 960, 60, { look: [-6, 0], armL: [-1.6, -1.0], talk: false }); });
    pill(t, A('ugliest', 27), 99, W / 2, 160, 'UGLIEST WATER SYSTEM IN THE STATE', { bg: '#7a5a3a', size: 46 });
  }, { tr: 'dip' });
  ['gutters', 'hoses', 'every'].forEach((wd, i) => fx(A(wd, 27), 'pop', -2));
  shot(A('gutters', 27) - .15, (lt, d, t) => {   // быстрый монтаж: водостоки / шланги / бочки
    camera(lt, [[0, W / 2, 540, 1.05], [d, W / 2, 540, 1.0]], { hand: 3 }, () => { bg('#cfdcc8', '#9aa890'); floor(860, '#6a6a60');
      const k1 = clamp((t - A('gutters', 27)) / .4), k2 = clamp((t - A('hoses', 27)) / .4), k3 = clamp((t - A('every', 27)) / .4);
      for (let i = 0; i < 5; i++) { S.c.save(); S.c.translate(400, 300 + i * 40); S.c.scale(k1, 1); S.c.fillStyle = '#d8dcd0'; S.c.fillRect(-200, -12, 400, 24); S.c.restore(); }
      if (k2) { S.c.strokeStyle = '#3c8a3a'; S.c.lineWidth = 18; S.c.beginPath(); for (let a = 0; a < TAU * 3 * k2; a += .1) { const r = 40 + a * 14; const x = 960 + Math.cos(a) * r, y = 420 + Math.sin(a) * r * .5; a ? S.c.lineTo(x, y) : S.c.moveTo(x, y); } S.c.stroke(); }
      for (let i = 0; i < 6; i++) { const kk = clamp(k3 * 6 - i); if (kk > 0) barrel(1300 + (i % 3) * 170, 860 - Math.floor(i / 3) * 0 - (i >= 3 ? 0 : 0) + (i >= 3 ? 0 : 0), .7 * spring(t, A('every', 27) + i * .15, 3, .4), 0, ['#2f6fb5', '#3c8a3a', '#e8a91f'][i % 3]); } });
  }, { tr: 'whip', dir: 1 });
  fx(A('rain', 27), 'wind', -6);
  shot(A('rain', 27) - .15, (lt, d, t) => {   // разрез: дождь -> крыша -> сетка -> бочки у погрузочной
    camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.05]], { hand: 2 }, () => { bg('#8a98a8', '#c8d0d8'); box(100, 300, 1300, 40, '#8a8a84'); box(100, 340, 1300, 560, '#c9c2b4', { spec: 0 }); floor(900, '#5a5a54');
      S.c.strokeStyle = 'rgba(200,225,255,.6)'; S.c.lineWidth = 2.5; for (let i = 0; i < 120; i++) { const x = rnd(i, 3) * 1400 + 100, y = ((rnd(i, 4) * 340 + t * 900) % 340) - 40; S.c.beginPath(); S.c.moveTo(x, y); S.c.lineTo(x - 6, y + 26); S.c.stroke(); }
      S.c.strokeStyle = '#9aa3ae'; S.c.lineWidth = 22; S.c.beginPath(); S.c.moveTo(1400, 300); S.c.lineTo(1480, 330); S.c.lineTo(1480, 640); S.c.stroke(); S.c.fillStyle = '#5a6470'; S.c.fillRect(1440, 640, 80, 24); S.c.strokeStyle = '#bbb'; S.c.lineWidth = 1.5; for (let i = 0; i < 8; i++) { S.c.beginPath(); S.c.moveTo(1440 + i * 10, 640); S.c.lineTo(1440 + i * 10, 664); S.c.stroke(); }
      for (let i = 0; i < 14; i++) { const ph = (t * 1.2 + i / 14) % 1, x = ph < .3 ? lerp(200, 1400, ph / .3) : ph < .4 ? 1480 : 1480, y = ph < .3 ? 300 : ph < .4 ? 330 : lerp(330, 900, (ph - .4) / .6); glow(x, y, 20, '#8fd0ff', .8); }
      for (let i = 0; i < 3; i++) barrel(1480 + i * 170, 900, .65, clamp((t - A('rain', 27)) / 6) * (1 - i * .2)); });
    pill(t, A('mesh', 27), 99, 1300, 560, 'MESH FILTER', { bg: '#6a7484', size: 40, to: [1480, 652] });
  }, { tr: 'whip', dir: 1 });
  // ===== 28. солнечная дезинфекция =====
  fx(A('dirt', 28) + .2, 'drip', -2); fx(A('pour', 28), 'gurgle', -6); for (let i = 0; i < 8; i++) fx(A('six', 28) + i * .12, 'tick', -8); fx(A('ultraviolet', 28), 'sizzle', -6); fx(A('kills', 28) + .2, 'pop', 0); fx(A('kills', 28) + .45, 'pop', -2);
  shot(A('then', 28) - .2, (lt, d, t) => { camera(lt, [[0, 1900, 640, 1.3], [d, 1900, 620, 1.4]], { hand: 3 }, () => { roof(t); marta(1800, 960, 70, { look: [6, 0], armR: armToStick(70, 1, [90, -70 * 5.2]) }); bottle(1920, 960 - 70 * 5.0, .7); hero(2150, 990, 70, { view: 'front', look: [-6, 0], mood: 'neutral' }); });
    pill(t, A('trick', 28), 99, W / 2, 160, 'THE TRICK', { bg: '#e8a91f', size: 56 }); }, { tr: 'whip', dir: 1 });
  shot(A('rainwater', 28) - .15, (lt, d, t) => {   // дождевая вода грязная: пыль, помёт
    camera(lt, [[0, W / 2, 540, 1.1], [d, W / 2, 540, 1.0]], { hand: 2 }, () => { bg('#2a3036', '#14181c'); bottle(W / 2, 900, 3.2, { dirty: true });
      const b = ballistic(t, A('bird', 28) - .3, [W / 2 + 300, -60], [0, 0], { g: 2600, groundY: 520 }); if (t > A('bird', 28) - .3) { S.c.fillStyle = '#f4f4e8'; ell(b.x, b.y, 22, 26); S.c.fill(); if (b.onGround) puff(t, A('bird', 28) - .3 + .65, b.x, 520, { n: 10, color: '240,240,230', spread: 160 }); }
      for (let i = 0; i < 4; i++) germ(W / 2 - 60 + i * 40, 600 + Math.sin(t * 2 + i) * 40, 14, 1, i); });
    pill(t, A('clean', 28), 99, W / 2, 160, "ISN'T CLEAN", { bg: '#c62828', size: 56 });
  }, { tr: 'whip', dir: 1 });
  shot(A('so', 28) - .15, (lt, d, t) => {   // бутылки на крыше на солнце — таймлапс 6 часов
    const sunK = clamp((t - A('six', 28)) / 1.5); camera(lt, [[0, 1900, 620, 1.1], [d, 1900, 640, 1.05]], { hand: 2 }, () => { roof(t); const sx = lerp(600, 3200, sunK), sy = 200 - Math.sin(sunK * Math.PI) * 200; glow(sx, sy, 400, '#ffe08a', .8); S.c.fillStyle = '#fff6c0'; ell(sx, sy, 60, 60); S.c.fill();
      for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) { bottle(1400 + i * 110 + r * 40, 920 + r * 70, .55, { rot: Math.PI / 2 - .05 }); glow(1420 + i * 110 + r * 40, 900 + r * 70, 30, '#fff6c0', .4 * Math.sin(sunK * Math.PI)); } });
    outlined('6 HOURS', W / 2, 160, 90, { fill: UI.key, scale: spring(t, A('six', 28), 3, .4) }); if (t > A('six', 28)) clock(W - 220, 260, 110, 9 + Math.floor(sunK * 6), Math.floor(sunK * 360) % 60);
  }, { tr: 'whip', dir: 1 });
  shot(A('the', 28, 2) - .15, (lt, d, t) => {   // внутри бутылки: УФ-лучи — микробы лопаются
    camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.08]], { hand: 2 }, () => { bg('#0a1a2a', '#05101a'); S.c.fillStyle = 'rgba(140,200,255,.18)'; ell(W / 2, 560, 700, 420); S.c.fill();
      S.c.save(); S.c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const x = 200 + i * 170 + ((t * 300) % 170); S.c.strokeStyle = 'rgba(170,110,255,.35)'; S.c.lineWidth = 10; S.c.beginPath(); S.c.moveTo(x, -50); S.c.lineTo(x - 260, 1200); S.c.stroke(); } S.c.restore();
      for (let i = 0; i < 12; i++) { const td = A('kills', 28) + i * .08, k = t < td ? 1 : clamp(1 - (t - td) / .15); const x = 500 + rnd(i, 3) * 900, y = 360 + rnd(i, 4) * 400; germ(x, y, 34 * (t < td ? 1 : 1 + (t - td) * 4), k, i); if (t > td && t < td + .4) puff(t, td, x, y, { n: 8, color: '200,160,255', spread: 120, g: 0 }); } });
    pill(t, A('ultraviolet', 28), 99, W / 2, 160, 'UV LIGHT', { bg: '#7a3ac8', size: 60 });
  }, { tr: 'whip', dir: 1 });
  shot(A("it's", 28) - .15, (lt, d, t) => {   // по всему миру так пьют воду
    camera(lt, [[0, W / 2, 560, 1.2], [d, W / 2, 560, 1.0]], { hand: 2 }, () => { spaceBg(t); earth(t, W / 2, 560, 420, { spin: 8, dayDir: -1 }); for (let i = 0; i < 40; i++) { const k = spring(t, A('millions', 28) + i * .03, 4, .4); if (k <= 0) continue; const a = rnd(i, 3) * TAU, r = Math.sqrt(rnd(i, 4)) * 340; glow(W / 2 + Math.cos(a) * r, 560 + Math.sin(a) * r * .6 + 60, 24 * k, '#7fd8ff', 1); } });
    pill(t, A('solar', 28), 99, W / 2, 160, 'SOLAR DISINFECTION (SODIS)', { bg: '#e8a91f', size: 50 }); pill(t, A('millions', 28), 99, W / 2, 960, 'MILLIONS DRINK IT DAILY', { bg: '#2f86d8', size: 46 });
  }, { tr: 'whip', dir: 1 });
  // ===== 29. «кипяти или на солнце, из реки — никогда» =====
  const t29 = mTalk(29); fx(A('boil', 29), 'sizzle', -10); fx(A('never', 29), 'hit', -6);
  shot(A('boil', 29) - .2, (lt, d, t) => { camera(lt, [[0, W / 2, 520, 1.0], [d, W / 2, 500, 1.06]], { hand: 2 }, () => { bg('#9ec4e0', '#d8e8ee'); marta(700, 1400, 150, { look: [6, 0], armR: [1.5, .4], talk: t29(t) });
      const isSun = t > A('sun', 29); box(1150, 640, 360, 200, isSun ? '#e8eef0' : '#5a6470', { spec: .5 }); if (!isSun) { fire(t, 1330, 900, 300, 120, { seed: 4, n: 5, smoke: false }); for (let k = 0; k < 3; k++) puff(t, t - ((t + k * .5) % 1.5), 1300 + k * 30, 630, { n: 5, color: '235,240,245', a: .4, g: -60, life: 1.5 }); } else { glow(1600, 200, 300, '#ffe08a', .8); bottle(1330, 830, 1.2); } });
    pill(t, A('boil', 29), 99, 1330, 400, 'BOIL IT', { bg: '#e2622a', size: 52 }); pill(t, A('sun', 29), 99, 1330, 520, 'OR SUN IT', { bg: '#e8a91f', size: 52 }); }, { tr: 'whip', dir: 1 });
  shot(A('and', 29) - .15, (lt, d, t) => {   // река ниже по течению всех — трубы сливают грязь
    camera(lt, [[0, W / 2, 540, 1.05], [d, W / 2 + 100, 540, 1.0]], { hand: 2 }, () => { sky(t, { day: true }); S.c.fillStyle = '#6a8a5a'; S.c.fillRect(-400, 500, W + 800, 700);
      const r = S.c.createLinearGradient(0, 640, 0, 900); r.addColorStop(0, '#6a7a5a'); r.addColorStop(1, '#4a5a3a'); S.c.fillStyle = r; S.c.beginPath(); S.c.moveTo(-400, 640); S.c.quadraticCurveTo(900, 560, W + 400, 700); S.c.lineTo(W + 400, 900); S.c.quadraticCurveTo(900, 820, -400, 900); S.c.fill();
      for (let i = 0; i < 4; i++) { const x = 200 + i * 480; box(x, 440, 160, 120, '#c9b48f'); S.c.fillStyle = '#7a3a2a'; S.c.beginPath(); S.c.moveTo(x - 20, 440); S.c.lineTo(x + 80, 380); S.c.lineTo(x + 180, 440); S.c.fill(); S.c.fillStyle = '#5a4a32'; for (let k = 0; k < 6; k++) { const ph = (t * .8 + k / 6) % 1; ell(x + 80, 600 + ph * 80, 8 + ph * 12, 5); S.c.fill(); } }
      for (let i = 0; i < 20; i++) { const ph = (t * .2 + i / 20) % 1; S.c.strokeStyle = 'rgba(255,255,255,.2)'; S.c.lineWidth = 3; S.c.beginPath(); S.c.moveTo(-200 + ph * (W + 400), 760 + rnd(i, 3) * 80); S.c.lineTo(-140 + ph * (W + 400), 760 + rnd(i, 3) * 80); S.c.stroke(); } });
    const k = spring(t, A('never', 29), 3, .4); if (k > 0) { S.c.save(); S.c.translate(W / 2, 760); S.c.scale(k, k); S.c.strokeStyle = '#e0262b'; S.c.lineWidth = 30; ell(0, 0, 200, 200); S.c.stroke(); S.c.rotate(-.8); S.c.beginPath(); S.c.moveTo(-200, 0); S.c.lineTo(200, 0); S.c.stroke(); S.c.restore(); }
    pill(t, A('downstream', 29), 99, W / 2, 160, 'DOWNSTREAM OF EVERYBODY', { bg: '#7a5a3a', size: 52 });
  }, { tr: 'whip', dir: 1 });
  // ===== 30. неделя 2: конвой =====
  const t30 = A('in', 30) - 2.0; card(X, t30, 'WEEK 2', 'THE CONVOY'); hudAt(t30 + .4, 'DAY 11'); noSubAt(t30, A('in', 30) - .05); fx(A('in', 30), 'cart', -4); fx(A('megaphone', 30), 'buzz', -12, 1.5);
  const convoy = (t, lt, o = {}) => { const vs = [['pickup', '#7a2f2a'], ['bus', '#e8b81f'], ['tractor', '#3c8a3a'], ['pickup', '#2f4f6a'], ['pickup', '#8a7a5a']];
    vs.forEach(([k, col], i) => { const x = ((lt * 120 + i * 620) % 3800) - 400, y = 940; if (k === 'bus') { box(x - 300, y - 220, 600, 190, col, { spec: .3 }); for (let w = 0; w < 6; w++) box(x - 270 + w * 90, y - 190, 70, 70, '#1a2a44', { line: 3 }); for (const s of [-1, 1]) { S.c.fillStyle = '#111'; ell(x + s * 200, y - 26, 34, 34); S.c.fill(); } if (o.mega) { person(x, y - 220, 34, { skin: '#eee', top: '#c62828', topSh: '#a02020', shoes: '#222', kind: 'jacket' }, { armR: [2.2, .2] }); for (let r = 0; r < 3; r++) { const ph = (t * 1.5 + r / 3) % 1; S.c.strokeStyle = `rgba(255,255,255,${1 - ph})`; S.c.lineWidth = 4; S.c.beginPath(); S.c.arc(x + 60, y - 470, 30 + ph * 120, -.6, .6); S.c.stroke(); } } }
      else if (k === 'tractor') { box(x - 120, y - 170, 160, 120, col); box(x - 40, y - 230, 100, 90, '#1a2a44'); S.c.fillStyle = '#111'; ell(x - 90, y - 50, 70, 70); S.c.fill(); ell(x + 90, y - 30, 40, 40); S.c.fill(); }
      else car(t, x, y, 440, col); puff(t, t - ((t + i * .3) % .8), x - 260, y - 10, { n: 4, color: '170,150,120', a: .3, spread: 80, life: .8 }); }); };
  shot(A('in', 30) - .1, (lt, d, t) => { camera(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 560, 1.04]], { hand: 2 }, v => { layer(v, .1, [960, 560], () => sky(t, { day: true })); layer(v, .35, [960, 560], () => skyline(t, { day: true })); S.c.fillStyle = '#4a4e54'; S.c.fillRect(-400, 820, W + 800, 400); convoy(t, lt); });
    pill(t, A('anything', 30), 99, W / 2, 160, 'NO COMPUTERS INSIDE', { bg: '#6a7484', size: 50 }); }, { tr: 'dip' });
  shot(A('someone', 30) - .15, (lt, d, t) => { camera(lt, [[0, W / 2, 560, 1.15], [d, W / 2, 560, 1.1]], { hand: 3 }, v => { const g = S.c.createLinearGradient(0, -200, 0, 820); g.addColorStop(0, '#3a2a5a'); g.addColorStop(1, '#ff9a4a'); S.c.fillStyle = g; S.c.fillRect(-400, -400, W + 800, 1300); glow(W / 2, 760, 400, '#ffb050', .6); skyline(t, {}); S.c.fillStyle = '#3a3330'; S.c.fillRect(-400, 820, W + 800, 400); convoy(t, lt + 2, { mega: true }); });
    pill(t, A('camp', 30), 99, W / 2, 170, 'CAMP AT THE RIVER', { bg: '#2f86d8', size: 54 }); pill(t, A('food', 30), 99, W / 2, 300, 'FOOD · DOCTORS · SHELTER', { bg: '#2f9e4f', size: 46 }); pill(t, A('last', 30), 99, W / 2, 430, 'LAST TRUCKS AT SUNSET', { bg: '#c62828', size: 46 }); }, { tr: 'whip', dir: 1 });
  // ===== 31–32. остаёшься =====
  shot(A('you', 31) - .2, (lt, d, t) => { camera(lt, [[0, 1920, 600, 1.3], [d, 1920, 600, 1.4]], { hand: 2 }, v => { storefront(t, { lit: 0, sign: 0, day: true }); S.c.save(); S.c.beginPath(); S.c.rect(1640, 500, 560, 300); S.c.clip(); S.c.translate(1100, -120); S.c.scale(.5, .5); convoy(t, lt); S.c.restore(); parking(t, { day: true });
      hero(1920, 760, 46, { view: 'back', tint: ['#1a1d22', .2] }); }); }, { tr: 'dip' });
  shot(A('then', 31) - .15, (lt, d, t) => { setCam({ x: 0, z: -100 + lt * 40, y: 150, f: 1050 }); aisleLit(t, { light: () => 0, amb: .8 }); pill(t, A('forty', 31), 99, W / 2, 170, '40,000 CANS', { bg: '#c8312b', size: 54 }); }, { tr: 'whip', dir: -1 });
  shot(A('then', 31, 1) - .15, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.06]], { hand: 2 }, () => { bg('#2a2420', '#14110f'); floor(860, '#2a2018'); box(560, 760, 400, 100, '#7a5a3a'); marta(760, 860, 80, { mood: 'tired', look: [4, 2], legL: [-1.3, 1.5], legR: [1.3, -1.5], lean: 0 }); });
    pill(t, A('two', 31), 99, 1400, 400, '2 MILES TO THE RIVER', { bg: '#2f86d8', size: 48 }); pill(t, A('cane', 31), 99, 1400, 540, 'WITH A CANE', { bg: '#5a3a22', size: 44 }); }, { tr: 'whip', dir: 1 });
  fx(A('stay', 32), 'hit', -4); fx(A('worst', 32), 'hit', 0); fx(A('worst', 32), 'mus', .2);
  shot(A('you', 32) - .2, (lt, d, t) => { setCam({ x: 0, z: 0, y: 150, f: 1100 }); camera(lt, [[0, W / 2, 520, 1.5], [d, W / 2, 500, 1.9]], { hand: 3 }, () => { aisleLit(t, { light: () => 0, amb: .7 }); const p = proj(0, 0, 330), R = cam.f * R0 / p[2]; hero(p[0], p[1], R, { view: 'front', mood: t > A('worst', 32) ? 'worried' : 'determined' }); });
    pill(t, A('smartest', 32), 99, W / 2, 170, 'SMARTEST DECISION', { bg: '#2f9e4f', size: 54 }); pill(t, A('worst', 32), 99, W / 2, 300, '...ALSO THE WORST', { bg: '#c62828', size: 54 }); }, { tr: 'dip' });
  // ===== 33. месяц 1: морозилки =====
  const t33 = A('by', 33) - 2.0; card(X, t33, 'MONTH 1', 'THE SMELL'); hudAt(t33 + .4, 'DAY 30'); noSubAt(t33, A('by', 33) - .05); fx(A('freezers', 33), 'buzz', -16, 3); fx(A('wrap', 33), 'cart', -10);
  shot(A('by', 33) - .1, (lt, d, t) => { camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.08]], { hand: 3 }, () => { bg('#1a1e1a', '#0a0c0a');
      for (let i = 0; i < 5; i++) { const x = 120 + i * 350; box(x, 160, 320, 760, '#2a3430', { spec: .05 }); for (let s = 0; s < 4; s++) for (let k = 0; k < 4; k++) box(x + 20 + k * 74, 220 + s * 170, 60, 70, ['#8a5a4a', '#6a7a4a', '#7a6a5a'][(k + s) % 3], { line: 2, spec: 0 }); }
      S.c.save(); S.c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const x = 100 + i * 120 + Math.sin(t + i) * 20; S.c.strokeStyle = 'rgba(150,200,80,.25)'; S.c.lineWidth = 8; S.c.beginPath(); for (let y = 900; y > 200; y -= 20) { const xx = x + Math.sin(y * .02 + t * 2 + i) * 20; y === 900 ? S.c.moveTo(xx, y) : S.c.lineTo(xx, y); } S.c.stroke(); } S.c.restore();
      for (let i = 0; i < 14; i++) { const x = W / 2 + Math.sin(t * 3 + i * 2.1) * 600, y = 400 + Math.cos(t * 4.3 + i) * 250; S.c.fillStyle = '#111'; ell(x, y, 6, 4); S.c.fill(); S.c.fillStyle = 'rgba(255,255,255,.5)'; ell(x - 3, y - 4, 4, 2, Math.sin(t * 60) ); S.c.fill(); }
      darkness(.55, [{ x: W / 2, y: 540, r: 900, a: .6 }]); });
    pill(t, A('rotting', 33), 99, W / 2, 170, 'ROTTING AT ONCE', { bg: '#6a7a2a', size: 54 }); }, { tr: 'cut' });
  shot(A('you', 33) - .15, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.06]], { hand: 3 }, () => { bg('#1a1e1a', '#0a0c0a'); floor(900, '#14161a');
      const k = clamp(lt / (d * .8)); S.c.fillStyle = 'rgba(220,235,240,.45)'; S.c.fillRect(200, 140, 1400 * k, 760); S.c.strokeStyle = 'rgba(255,255,255,.6)'; S.c.lineWidth = 3; for (let i = 0; i < 8; i++) { S.c.beginPath(); S.c.moveTo(200 + i * 180 * k, 140); S.c.lineTo(260 + i * 180 * k, 900); S.c.stroke(); }
      S.c.fillStyle = '#9aa3ae'; for (let i = 0; i < 5; i++) S.c.fillRect(200, 200 + i * 160, 1400 * k, 26); hero(200 + 1400 * k + 80, 900, 70, { view: 'side', facing: -1, mood: 'tired', armL: [-1.5, -.2], armR: [-1.4, -.2] });
      if (k > .9) { box(700, 460, 520, 120, '#c62828', { line: 5 }); outlined('DO NOT ENTER', 960, 520, 56, { shadow: false }); } });
  }, { tr: 'whip', dir: 1 });
  // ===== 34. правила на доске =====
  const rules = ['1. NEVER OPEN THE FRONT DOORS', '2. NO LIGHT NEAR WINDOWS AFTER DARK', '3. COUNT THE FOOD EVERY SUNDAY', '4. NEVER FIRE ANYTHING INDOORS'], rw = ['one', 'two', 'three', 'four'];
  rw.forEach(wd => fx(A(wd, 34), 'cart', -18)); fx(A('twice', 34), 'stamp', -2);
  shot(A('marta', 34) - .2, (lt, d, t) => { camera(lt, [[0, 1000, 520, 1.0], [d, 1000, 520, 1.08]], { hand: 2 }, () => { bg('#5a5a50', '#3a3a32'); floor(900, '#2a2a24'); box(260, 140, 1300, 700, '#f4f4f0', { line: 8, spec: .2 }); S.c.fillStyle = '#8a8a84'; S.c.fillRect(260, 840, 1300, 24);
      rules.forEach((r, i) => { const tw = A('rule', 34, i), k = clamp((t - tw) / .9); if (k <= 0) return; S.c.save(); S.c.beginPath(); S.c.rect(300, 200 + i * 150, 1240 * k, 130); S.c.clip(); S.c.font = '62px Anton'; S.c.fillStyle = i === 3 ? '#c62828' : '#1a2a5a'; S.c.fillText(r, 320, 300 + i * 150); S.c.restore(); });
      const u = clamp((t - A('twice', 34)) / .5); if (u > 0) { S.c.fillStyle = '#c62828'; S.c.fillRect(320, 316 + 3 * 150, 1100 * u, 8); S.c.fillRect(320, 332 + 3 * 150, 1100 * clamp(u * 2 - 1), 8); }
      marta(1700, 900, 70, { look: [-6, 0], armL: [-2.0, -.4] }); });
  }, { tr: 'dip' });
  // ===== 35. угарный газ =====
  fx(A("here's", 35), 'buzz', -10, 5); fx(A("don't", 35, 0), 'heartbeat', -2);
  shot(A("here's", 35) - .2, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.1]], { hand: 2 }, () => { bg('#3a3a3a', '#1a1a1a'); floor(860, '#2a2a2a'); box(200, 300, 700, 560, '#5a6470', { spec: 0 }); for (let y = 330; y < 860; y += 34) { S.c.fillStyle = 'rgba(0,0,0,.25)'; S.c.fillRect(200, y, 700, 4); }
      const j = Math.sin(t * 60) * 2; box(1000 + j, 660, 360, 200, '#e8a91f', { spec: .3 }); const co = clamp(lt / 4);
      S.c.save(); S.c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++) { const ph = (t * .3 + rnd(i, 3)) % 1, x = 1360 + ph * 500 * (rnd(i, 4) - .3) * 2, y = 700 - ph * 400 + Math.sin(t + i) * 30, r = 40 + ph * 120; const g = S.c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(170,90,220,${.18 * co})`); g.addColorStop(1, 'rgba(170,90,220,0)'); S.c.fillStyle = g; S.c.fillRect(x - r, y - r, r * 2, r * 2); } S.c.restore();
      if (co > .1) outlined('CO', 1500, 360, 120 * spring(t, A('carbon', 35), 3, .4), { fill: '#c890ff' }); const sleepy = clamp((t - A('tired', 35)) / 1.5); person(1700, 860, 56, { skin: '#eee', top: '#5a6a7a', topSh: '#3a4a5a', shoes: '#222', kind: 'jacket' }, { mood: sleepy > .5 ? 'tired' : 'neutral', lean: sleepy * .2 }); });
    pill(t, A('see', 35), 99, 500, 170, 'INVISIBLE', { bg: '#7a3ac8', size: 48 }); pill(t, A('smell', 35), 99, 900, 170, 'NO SMELL', { bg: '#7a3ac8', size: 48 }); pill(t, A('common', 35), 99, W / 2, 960, 'A TOP KILLER AFTER BLACKOUTS', { bg: '#c62828', size: 46 }); }, { tr: 'whip', dir: 1 });
  // ===== 36. первая зима =====
  const t36 = A('and', 36) - 2.0; card(X, t36, 'WINTER 1', 'THE COLD'); hudAt(t36 + .4, 'DAY 96'); noSubAt(t36, A('and', 36) - .05); fx(A('and', 36), 'amb:night'); fx(A('cold', 36), 'wind', 0);
  shot(A('and', 36) - .1, (lt, d, t) => { setCam({ x: 0, z: 0, y: 150, f: 1100 }); camera(lt, [[0, W / 2, 520, 1.6], [d, W / 2, 500, 1.75]], { hand: 3 }, () => { aisleLit(t, { light: () => 0, amb: .7 }); S.c.fillStyle = 'rgba(200,220,240,.18)'; S.c.fillRect(-200, -200, W + 400, H + 400); const p = proj(0, 0, 330), R = cam.f * R0 / p[2], sh = Math.sin(t * 40) * R * .02;
      hero(p[0] + sh, p[1], R, { view: 'front', mood: 'tired', armL: armTo(R, 'front', -1, [R * .7, -R * 3.3]), armR: armTo(R, 'front', 1, [-R * .7, -R * 3.3]), tint: ['#0a2040', .3] }); breath(t, p[0], p[1] - R * 4.5, 2.2, 3); snow(t, { n: 80, speed: 40, wind: 20, a: .5 }); });
    S.c.save(); S.c.translate(1700, 540); box(-30, -260, 60, 440, '#f4f4f0'); const tmp = keys(t, [[A('and', 36), .5], [A('refrigerator', 36), .1]]); S.c.fillStyle = '#2f86d8'; S.c.fillRect(-12, 160 - 400 * tmp, 24, 400 * tmp); S.c.fillStyle = '#2f86d8'; ell(0, 190, 40, 40); S.c.fill(); S.c.restore(); outlined(`${Math.round(lerp(-6, 10, (keys(t, [[A('and', 36), .5], [A('refrigerator', 36), .1]]) - .1) / .4))}°C`, 1700, 820, 60, { fill: '#9fd8ff' });
  }, { tr: 'cut' });
  shot(A('a', 36, 0) - .15, (lt, d, t) => {   // магазин = металлическая коробка со стеклом: тепло утекает
    camera(lt, [[0, W / 2, 540, 1.05], [d, W / 2, 540, 1.0]], { hand: 2 }, () => { bg('#1a2a3a', '#0a1420'); snow(t, { n: 150 }); floor(860, '#e8eef4'); box(360, 360, 1200, 500, '#7a8a9a', { spec: .4 }); S.c.fillStyle = 'rgba(160,210,255,.35)'; S.c.fillRect(360, 600, 1200, 260);
      for (let i = 0; i < 10; i++) { const ph = (t * .7 + i / 10) % 1, x = 420 + i * 120; S.c.strokeStyle = `rgba(255,90,50,${1 - ph})`; S.c.lineWidth = 8; S.c.beginPath(); S.c.moveTo(x, 600 - ph * 0); S.c.lineTo(x + Math.sin(t * 3 + i) * 10, 560 - ph * 300); S.c.stroke(); } });
    pill(t, A('metal', 36), 99, 700, 200, 'METAL BOX', { bg: '#6a7484', size: 48 }); pill(t, A('glass', 36), 99, 1250, 200, 'GLASS WALL', { bg: '#2f86d8', size: 48 }); pill(t, A('colder', 36), 99, W / 2, 960, 'COLDER THAN A FRIDGE', { bg: '#5aa9e6', size: 50 }); }, { tr: 'whip', dir: 1 });
  // ===== 37–38. холодильная камера =====
  fx(A('idea', 37), 'sparkle', 0); fx(A('heavy', 37), 'thud', 0); fx(A('drag', 37), 'cart', -6);
  const cooler = (t, lt, o = {}) => { bg('#2a3036', '#14181c'); floor(900, '#1a1e22'); box(300, 160, 1320, 740, '#c9ced4', { spec: .2 }); box(340, 200, 1240, 700, o.inside ? '#3a3020' : '#9aa3ae', { spec: 0 }); if (!o.inside) { box(1180, 300, 360, 600, '#b8c2cc', { spec: .5 }); box(1480, 520, 40, 140, '#5a6470'); } };
  shot(A('so', 37) - .2, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.06]], { hand: 2 }, () => { cooler(t, lt); marta(800, 900, 80, { look: [6, 0], armR: [2.3, .2] }); const k = spring(t, A('idea', 37), 3, .4); if (k > 0) { glow(800, 360, 160 * k, '#fff2a0', .9); S.c.fillStyle = '#fff6c0'; ell(800, 340, 40 * k, 46 * k); S.c.fill(); } });
    pill(t, A('walk', 37), 99, W / 2, 140, 'WALK-IN COOLER', { bg: '#6a7484', size: 54 }); pill(t, A('foam', 37), 99, 700, 960, 'THICK WALLS · FOAM', { bg: '#3a4a6a', size: 44 }); pill(t, A('heavy', 37), 99, 1360, 960, 'ONE HEAVY DOOR', { bg: '#3a4a6a', size: 44 }); }, { tr: 'whip', dir: 1 });
  shot(A('you', 37) - .15, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2 + 80, 540, 1.05]], { hand: 3 }, () => { cooler(t, lt, { inside: true }); const k = smooth(clamp(lt / 1.6));
      box(lerp(1700, 500, k), 760, 520, 120, '#e8e2f0', { line: 3, spec: .2 }); hero(lerp(1700, 500, k) + 600, 900, 72, { view: 'side', facing: -1, mood: 'determined', armL: [-1.4, -.6], armR: [-1.3, -.5], lean: -.12 });
      if (lt > 1.6) { for (let i = 0; i < 8; i++) { const x = 600 + i * 120, y = 640; box(x - 12, y, 24, 60, '#f4f1ea', { line: 2 }); fire(t, x, y, 18, 40, { seed: i, n: 2, smoke: false, embers: false, light: .2 }); } } });
    pill(t, A('candle', 37), 99, W / 2, 160, 'EVERY CANDLE IN THE STORE', { bg: '#e8a91f', size: 48 }); }, { tr: 'whip', dir: 1 });
  shot(A('a', 38) - .2, (lt, d, t) => {   // тепловизор: каждый человек — лампочка 100 Вт
    camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.05]], { hand: 2 }, () => { bg('#0a0420', '#050210'); for (const [x, s] of [[700, 0], [1220, 1]]) { const k = spring(t, A('two', 38) + s * .2, 3, .4) || (s === 0 ? 1 : 0);
        S.c.save(); S.c.globalCompositeOperation = 'lighter'; for (const [r, c] of [[260, 'rgba(255,40,20,.3)'], [180, 'rgba(255,160,20,.45)'], [100, 'rgba(255,240,120,.6)']]) { S.c.fillStyle = c; ell(x, 600, r * .55 * Math.max(k, .01), r * Math.max(k, .01)); S.c.fill(); } S.c.restore(); outlined('100 W', x, 940, 60, { scale: Math.max(k, .01) }); } });
    pill(t, A('bulb', 38), 99, W / 2, 160, '1 PERSON = 1 LIGHT BULB', { bg: '#e8a91f', size: 52 }); }, { tr: 'whip', dir: 1 });
  for (let i = 0; i < 10; i++) fx(A('timer', 38) - .3 + i * .25, 'tick', -10); fx(A('warm', 38), 'sparkle', -4);
  shot(A('you', 38) - .15, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.08]], { hand: 2 }, () => { cooler(t, lt, { inside: true }); box(400, 760, 1100, 120, '#e8e2f0', { line: 3 });
      S.c.save(); S.c.translate(860, 760); S.c.rotate(-Math.PI / 2); hero(0, 0, 54, { view: 'side', facing: 1, mood: 'relieved', blink: 1, breath: Math.sin(t * 1.4) * .03 }); S.c.restore(); S.c.save(); S.c.translate(1300, 760); S.c.rotate(-Math.PI / 2); marta(0, 0, 52, { mood: 'relieved', look: [0, 0], noCane: true }); S.c.restore();
      for (let i = 0; i < 8; i++) { const x = 500 + i * 130; box(x - 12, 640, 24, 60, '#f4f1ea', { line: 2 }); fire(t, x, 640, 16, 36, { seed: i, n: 2, smoke: false, embers: false, light: .2 }); }
      S.c.save(); S.c.translate(1560, 600); shade(() => ell(0, 0, 70, 60), '#f4f1ea', { bbox: [-70, -60, 140, 120], line: 4 }); S.c.rotate(t * 2); S.c.fillStyle = '#c62828'; S.c.fillRect(-3, -50, 6, 50); S.c.restore(); glow(960, 600, 900, '#ff9a40', .2); });
  }, { tr: 'dip' });
  // ===== 39. солнечные садовые фонарики =====
  fx(A('solar', 39), 'sparkle', 0); fx(A('night', 39), 'sparkle', -4);
  shot(A('and', 39) - .2, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.05], [d, W / 2, 540, 1.0]], { hand: 2 }, () => { bg('#cfdcc8', '#9aa890'); for (let r = 0; r < 3; r++) { box(200, 380 + r * 200, 1500, 16, '#6a7280'); for (let i = 0; i < 16; i++) { const x = 260 + i * 90; S.c.fillStyle = '#2a2d33'; S.c.fillRect(x - 3, 380 + r * 200 - 90, 6, 90); box(x - 22, 380 + r * 200 - 130, 44, 44, '#3a3f48', { line: 2 }); S.c.fillStyle = '#1a2a44'; S.c.fillRect(x - 18, 380 + r * 200 - 130, 36, 10); } } hero(1700, 900, 80, { view: 'front', mood: 'happy' }); });
    pill(t, A('solar', 39), 99, W / 2, 140, 'SOLAR GARDEN LIGHTS', { bg: '#e8a91f', size: 56 }); }, { tr: 'whip', dir: 1 });
  shot(A('you', 39) - .15, (lt, d, t) => { const night = t > A('night', 39) - .2; camera(lt, [[0, 1900, 640, 1.2], [d, 1900, 640, 1.1]], { hand: 2 }, () => {
      if (!night) { roof(t); for (let i = 0; i < 20; i++) { const x = 1200 + (i % 10) * 140, y = 920 + Math.floor(i / 10) * 90; S.c.fillStyle = '#2a2d33'; S.c.fillRect(x - 3, y - 60, 6, 60); box(x - 20, y - 90, 40, 36, '#3a3f48', { line: 2 }); glow(x, y - 90, 30, '#ffe08a', .5); } glow(600, 120, 400, '#ffe08a', .8); }
      else { cooler(t, lt, { inside: true }); bg('#06040a', '#020104'); for (let i = 0; i < 40; i++) { const x = 300 + (i % 10) * 150 + Math.sin(i) * 20, y = 300 + Math.floor(i / 10) * 160; const k = spring(t, A('night', 39) + i * .02, 4, .4); glow(x, y, 70 * k, '#ffe7a0', .8); S.c.fillStyle = '#fff6c0'; ell(x, y, 10 * k, 10 * k); S.c.fill(); } } });
    if (night) outlined(fmt(countUp(t, A('forty', 39), A('forty', 39) + .8, 0, 40)) + ' LITTLE SUNS', W / 2, 960, 70, { fill: UI.key }); }, { tr: 'whip', dir: 1 });
  // ===== 40–42. год 1: цинга и ростки =====
  const t40 = A('by', 40) - 2.0; card(X, t40, 'YEAR 1', 'SCURVY'); hudAt(t40 + .4, 'YEAR 1'); noSubAt(t40, A('by', 40) - .05); fx(A('bleeding', 40), 'heartbeat', -2); fx(A('cut', 40), 'hit', -8); fx(A('by', 40), 'amb:dark'); fx(A('by', 40), 'mus', .3);
  shot(A('by', 40) - .1, (lt, d, t) => { camera(lt, [[0, W / 2, 520, 1.0], [d, W / 2, 500, 1.1]], { hand: 3 }, () => { bg('#2a3036', '#14181c'); box(560, 120, 800, 600, '#9ab0c0', { spec: .6 }); S.c.save(); S.c.beginPath(); S.c.rect(560, 120, 800, 600); S.c.clip(); hero(960, 1080, 100, { view: 'front', mood: 'worried', age: .15, armR: armTo(100, 'front', 1, [10, -100 * 4.6]) });
      S.c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 8; i++) { ell(950 + rnd(i, 3) * 60, 1080 - 100 * 4.55 + rnd(i, 4) * 20, 10, 8); S.c.fill(); } const bl = clamp((t - A('bleeding', 40)) / .6); S.c.fillStyle = `rgba(200,30,40,${.8 * bl})`; for (let i = 0; i < 4; i++) { ell(960 + rnd(i, 5) * 40, 1080 - 100 * 4.5 + rnd(i, 6) * 14, 7, 5); S.c.fill(); } S.c.restore(); });
    pill(t, A('bleeding', 40), 99, W / 2, 900, 'BLEEDING GUMS', { bg: '#c62828', size: 52 }); pill(t, A('close', 40), 99, W / 2, 1010, "WOUNDS WON'T CLOSE", { bg: '#7a2a2a', size: 46 }); }, { tr: 'cut' });
  fx(A('sailors', 41), 'wind', -2);
  shot(A("it's", 41) - .2, (lt, d, t) => {   // старинный парусник в шторм
    camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.06]], { hand: 4, roll: Math.sin(t) * .03 }, () => { bg('#3a4a5a', '#1a2430'); S.c.strokeStyle = 'rgba(200,210,220,.4)'; S.c.lineWidth = 2; for (let i = 0; i < 120; i++) { const x = rnd(i, 3) * W, y = ((rnd(i, 4) * H + t * 900) % H); S.c.beginPath(); S.c.moveTo(x, y); S.c.lineTo(x - 20, y + 40); S.c.stroke(); }
      const sy = 640 + Math.sin(t * 1.5) * 30, sr = Math.sin(t * 1.5 + 1) * .08; S.c.save(); S.c.translate(W / 2, sy); S.c.rotate(sr); box(-380, -40, 760, 120, '#5a3a22'); S.c.fillStyle = '#5a3a22'; S.c.fillRect(-10, -460, 20, 430); S.c.fillRect(-250, -380, 16, 350); for (const [x, w] of [[0, 300], [-242, 200]]) { S.c.fillStyle = '#e8e0c8'; S.c.beginPath(); S.c.moveTo(x, -440); S.c.quadraticCurveTo(x + w * .7 + Math.sin(t * 2) * 20, -300, x, -120); S.c.fill(); } S.c.restore(); sepia(.2);
      S.c.fillStyle = '#1a3040'; S.c.beginPath(); S.c.moveTo(-200, H); for (let x = -200; x <= W + 200; x += 40) S.c.lineTo(x, 700 + Math.sin(x * .01 + t * 2) * 40); S.c.lineTo(W + 200, H); S.c.fill(); });
    pill(t, A('scurvy', 41), 99, W / 2, 160, 'SCURVY', { bg: '#c62828', size: 70 }); pill(t, A('sailors', 41), 99, W / 2, 290, 'THE DISEASE OF OLD SAILORS', { bg: '#5a3a22', size: 46 }); }, { tr: 'whip', dir: 1 });
  function sepia(a) { S.c.save(); S.c.globalCompositeOperation = 'soft-light'; S.c.fillStyle = `rgba(180,120,50,${a})`; S.c.fillRect(-500, -500, W + 1000, H + 1000); S.c.restore(); }
  fx(A('vitamin', 41), 'pop', 0);
  shot(A('your', 41) - .15, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.05]], { hand: 2 }, () => { bg('#2a1a10', '#140a06'); const k = spring(t, A('vitamin', 41), 3, .4); shade(() => ell(W / 2, 480, 220 * k, 220 * k), '#ff9a20', { bbox: [W / 2 - 220, 260, 440, 440], spec: .6, line: 6 });
      for (let i = 0; i < 8; i++) { S.c.strokeStyle = '#ffd080'; S.c.lineWidth = 4; S.c.beginPath(); S.c.moveTo(W / 2, 480); S.c.lineTo(W / 2 + Math.cos(i * .785) * 200 * k, 480 + Math.sin(i * .785) * 200 * k); S.c.stroke(); } outlined('C', W / 2, 480, 200 * k, { fill: '#fff' });
      const g = clamp((t - A('little', 41)) / 1); if (g > 0) { S.c.fillStyle = `rgba(0,0,0,${g * .7})`; ell(W / 2, 480, 222, 222); S.c.fill(); outlined('0', W / 2, 480, 220, { fill: UI.hot, scale: g }); } });
    pill(t, A('falling', 41), 99, W / 2, 930, 'FALLING APART FROM THE INSIDE', { bg: '#7a2a2a', size: 46 }); }, { tr: 'whip', dir: 1 });
  fx(A('sprout', 42), 'sparkle', 0); fx(A('stop', 42), 'stamp', -2);
  shot(A("marta's", 42) - .2, (lt, d, t) => {   // банки с чечевицей у окна: ростки растут
    camera(lt, [[0, W / 2, 540, 1.05], [d, W / 2, 540, 1.0]], { hand: 2 }, () => { bg('#3a3a32', '#1a1a14'); box(360, 120, 1200, 560, '#bcd4e0', { spec: .4 }); glow(960, 300, 700, '#fff2cf', .4); box(300, 680, 1320, 40, '#7a5a3a');
      const grow = clamp((t - A('three', 42)) / 1.6); for (let i = 0; i < 5; i++) { const x = 520 + i * 220; S.c.fillStyle = 'rgba(200,230,255,.35)'; rr(x - 70, 470, 140, 210, 20); S.c.fill(); S.c.fillStyle = 'rgba(140,180,220,.5)'; S.c.fillRect(x - 64, 600, 128, 76); for (let k = 0; k < 18; k++) { S.c.fillStyle = i % 2 ? '#c8a03a' : '#3a5a2a'; ell(x - 55 + rnd(k, i) * 110, 620 + rnd(k, i + 1) * 50, 7, 5); S.c.fill(); } sprout(x, 610, grow, i); S.c.strokeStyle = 'rgba(255,255,255,.6)'; S.c.lineWidth = 3; rr(x - 70, 470, 140, 210, 20); S.c.stroke(); } marta(1750, 900, 66, { look: [-6, 0] }); });
    pill(t, A('lentils', 42), 99, 600, 860, 'LENTILS', { bg: '#c8a03a', size: 44 }); pill(t, A('mung', 42), 99, 1000, 860, 'MUNG BEANS', { bg: '#3c8a3a', size: 44 }); pill(t, A('three', 42), 99, W / 2, 140, '3 DAYS', { bg: '#3a4a6a', size: 54 }); }, { tr: 'whip', dir: 1 });
  shot(A('sprouts', 42) - .15, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.4], [d, W / 2, 540, 1.6]], { hand: 2 }, () => { bg('#2a3a20', '#141a10'); sprout(W / 2, 760, 1, 7); sprout(W / 2 - 200, 760, 1, 3); sprout(W / 2 + 200, 760, 1, 5); for (let i = 0; i < 20; i++) { const ph = (t * .5 + i / 20) % 1; glow(W / 2 + (rnd(i, 3) - .5) * 600, 760 - ph * 400, 14, '#ffd060', 1 - ph); } });
    pill(t, A('vitamin', 42), 99, W / 2, 160, 'LIVING SPROUTS = VITAMIN C', { bg: '#2f9e4f', size: 50 }); pill(t, A('two', 42), 99, W / 2, 940, 'GUMS HEAL IN 2 WEEKS', { bg: '#2f9e4f', size: 48 }); }, { tr: 'cut' });
  // ===== 43. огород на крыше =====
  ['soil', 'seed', 'kiddie'].forEach(wd => fx(A(wd, 43), 'pop', -4)); fx(A('tomato', 43), 'bite', -2); fx(A('best', 43), 'sparkle', 0); fx(A('in', 43), 'mus', .6);
  shot(A('in', 43) - .2, (lt, d, t) => { const g = clamp((t - A('tomatoes', 43)) / 2.4); camera(lt, [[0, 1900, 660, 1.2], [d, 1900, 640, 1.1]], { hand: 2 }, () => { roof(t); for (let i = 0; i < 5; i++) { const x = 1100 + i * 360; kidPool(x, 960, .7); plant(x - 60, 950, g, ['tomato', 'bean', 'potato', 'squash', 'tomato'][i], t, i); plant(x + 60, 950, g * .9, ['tomato', 'bean', 'potato', 'squash', 'tomato'][i], t, i + 5); } marta(800, 980, 60, { look: [6, 0] }); });
    pill(t, A('soil', 43), 99, 500, 170, 'POTTING SOIL', { bg: '#5a3a22', size: 42 }); pill(t, A('seed', 43), 99, 960, 170, 'SEED PACKETS', { bg: '#3c8a3a', size: 42 }); pill(t, A('kiddie', 43), 99, 1420, 170, 'KIDDIE POOLS', { bg: '#2fa8d8', size: 42 }); }, { tr: 'dip' });
  shot(A('that', 43) - .15, (lt, d, t) => {   // первый свой помидор: укус, сок брызгает
    const tb = A('tomato', 43) - (A('that', 43) - .15); camera(lt, [[0, W / 2, 520, 1.0], [d, W / 2, 500, 1.1]], { hand: 3, hits: [tb] }, () => { bg('#9ec4e0', '#d8e8ee'); hero(W / 2, 1650, 190, { view: 'front', mood: lt > tb + .3 ? 'happy' : 'neutral', armR: armTo(190, 'front', 1, [60, -190 * 4.3]) });
      if (lt < tb) shade(() => ell(W / 2 + 60, 1650 - 190 * 4.3, 70, 64), '#d8342a', { bbox: [W / 2 - 10, 1650 - 190 * 4.3 - 64, 140, 128], spec: .7, line: 5 }); else for (let i = 0; i < 12; i++) { const b = ballistic(lt, tb, [W / 2 + 40, 1650 - 190 * 4.4], [(rnd(i, 3) - .5) * 800, -rnd(i, 4) * 600], { g: 2400 }); S.c.fillStyle = '#e8483a'; ell(b.x, b.y, 8, 8); S.c.fill(); } });
    pill(t, A('best', 43), 99, W / 2, 160, 'THE BEST THING YOU EVER ATE', { bg: '#d8342a', size: 52 }); }, { tr: 'whip', dir: 1 });
  // ===== 44–45. SOS =====
  const sos = [0, .35, .7, 1.2, 1.8, 2.4, 3.0, 3.35, 3.7], durs = [.15, .15, .15, .45, .45, .45, .15, .15, .15], tS = A('short', 44) - .1;
  const sosOn = t => sos.some((o, i) => t >= tS + o && t < tS + o + durs[i]); sos.forEach((o, i) => fx(tS + o, 'beep', -8)); fx(A('one', 44) - .3, 'amb:night'); fx(A('one', 44) - .3, 'mus', .25);
  const lot = (t, o = {}) => { sky(t, {}); skyline(t, {}); parking(t, {}); hardware(t, 1920); if (o.cart) o.cart(); };
  shot(A('one', 44) - .3, (lt, d, t) => { camera(lt, [[0, 1920, 620, 1.0], [d, 1920, 620, 1.3]], { hand: 3 }, () => { lot(t); if (sosOn(t)) { glow(1680, 650, 120, '#fff6d0', 1); glow(1680, 650, 30, '#ffffff', 1); } }); pill(t, A('hardware', 44), 99, W / 2, 170, 'THE HARDWARE STORE', { bg: '#5a4a3a', size: 50 });
    const ms = '•••———•••'.slice(0, sos.filter(o => t > tS + o).length); if (ms) outlined(ms, W / 2, 940, 80, { fill: UI.key }); }, { tr: 'dip' });
  const t45 = mTalk(45); fx(A('sos', 45), 'hit', -4); fx(A('grabs', 45), 'thud', -6); [0, .5, 1, 1.5].forEach(o => fx(A('on', 45) + o, 'tick', 0));
  shot(A('sos', 45) - .2, (lt, d, t) => { camera(lt, [[0, 1700, 640, 1.4], [d, 1750, 640, 1.5]], { hand: 3 }, () => { roof(t, { night: true }); const flash = t > A('on', 45) ? Math.floor((t - A('on', 45)) / .5) % 2 === 0 : false;
      marta(1500, 960, 64, { look: [6, 0], armR: [1.6, .6], talk: t45(t) }); const h = hero(1720, 990, 68, { view: 'side', facing: -1, mood: 'determined', lamp: flash, beam: flash ? Math.PI + .1 : null, beamLen: 1400 }); if (flash) glow(h.lamp[0], h.lamp[1], 120, '#fff2c0', 1); });
    outlined('SOS', W / 2, 170, 120, { fill: UI.hot, scale: spring(t, A('sos', 45), 3, .4) }); if (t > A('alive', 45)) outlined('SOMEONE IS ALIVE', W / 2, 940, 64, { fill: UI.key, scale: spring(t, A('alive', 45), 3, .4) }); }, { tr: 'whip', dir: -1 });
  // ===== 46. воздушный змей =====
  fx(A('kite', 46), 'whoosh', -4, .8); fx(A('puddle', 46) - .2, 'thud', -2); fx(A('ninth', 46), 'wind', -4); fx(A('grabs', 46), 'pop', 0);
  shot(A('the', 46) - .2, (lt, d, t) => { camera(lt, [[0, 1920, 620, 1.0], [d, 1920, 620, 1.02]], { hand: 2 }, () => { lot(t); S.c.strokeStyle = '#d8d4c8'; S.c.lineWidth = 6; S.c.setLineDash([20, 14]); S.c.beginPath(); S.c.moveTo(600, 700); S.c.lineTo(3240, 700); S.c.stroke(); S.c.setLineDash([]); });
    pill(t, A('five', 46), 99, W / 2, 170, '500 FT', { bg: '#3a4a6a', size: 60 }); }, { tr: 'whip', dir: 1 });
  const kite = (x, y, rot, s = 1) => { S.c.save(); S.c.translate(x, y); S.c.rotate(rot); S.c.scale(s, s); shade(() => { S.c.beginPath(); S.c.moveTo(0, -70); S.c.lineTo(50, 0); S.c.lineTo(0, 90); S.c.lineTo(-50, 0); S.c.closePath(); }, '#e0262b', { bbox: [-50, -70, 100, 160], line: 4, spec: .3 }); S.c.strokeStyle = '#ffd23f'; S.c.lineWidth = 4; S.c.beginPath(); S.c.moveTo(0, 90); for (let i = 1; i < 6; i++) S.c.lineTo(Math.sin(S.t * 6 + i) * 20, 90 + i * 30); S.c.stroke(); S.c.restore(); };
  shot(A('so', 46) - .15, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.06]], { hand: 3 }, () => { bg('#cfdcc8', '#9aa890'); floor(860, '#6a6a60'); marta(800, 860, 80, { look: [6, 0], armR: [1.5, .4] }); kite(1050, 560, .3, 1.4); S.c.strokeStyle = '#fff'; S.c.lineWidth = 2; S.c.beginPath(); S.c.moveTo(1050, 620); S.c.quadraticCurveTo(1150, 760, 1250, 760); S.c.stroke(); shade(() => ell(1260, 770, 40, 40), '#3a6ab5', { bbox: [1220, 730, 80, 80] }); });
    pill(t, A('kite', 46), 99, 1050, 220, 'A KITE FROM THE TOY AISLE', { bg: '#e0262b', size: 46 }); pill(t, A('fishing', 46), 99, 1350, 880, 'FISHING LINE', { bg: '#3a6ab5', size: 42 }); }, { tr: 'whip', dir: 1 });
  shot(A('the', 46, 2) - .15, (lt, d, t) => {   // первый — в лужу; девятый — долетает до крыши, его хватает рука
    const t1 = A('first', 46) - (A('the', 46, 2) - .15), t9 = A('ninth', 46) - (A('the', 46, 2) - .15);
    camera(lt, [[0, 1500, 600, 1.1], [t9, 1500, 600, 1.1], [d, 2300, 600, 1.15]], { hand: 3 }, () => { lot(t);
      if (lt < t9) { const k = clamp((lt - t1) / 1.2), x = lerp(700, 1300, k), y = 500 + k * k * 450; kite(x, y, k * 2, 1); if (k >= 1) { puff(lt, t1 + 1.2, 1300, 950, { n: 14, color: '150,180,210', a: .5, spread: 200 }); S.c.strokeStyle = 'rgba(200,220,255,.5)'; S.c.lineWidth = 3; ell(1300, 960, 90, 20); S.c.stroke(); } }
      else { const k = clamp((lt - t9) / 2.6), x = lerp(700, 2350, k), y = 400 - Math.sin(k * Math.PI) * 220 + k * 120 + Math.sin(t * 3) * 15; kite(x, y, Math.sin(t * 2) * .2, 1); S.c.strokeStyle = 'rgba(255,255,255,.6)'; S.c.lineWidth = 2; S.c.beginPath(); S.c.moveTo(700, 900); S.c.quadraticCurveTo((700 + x) / 2, y + 200, x, y + 60); S.c.stroke();
        if (k >= 1) mitten(2350 + 60, 400 + 60, .6, -.5); } });
    pill(t, A('ninth', 46), 99, W / 2, 170, 'KITE #9', { bg: '#e0262b', size: 54 }); }, { tr: 'whip', dir: 1 });
  // ===== 47. верёвка и корзина =====
  fx(A('rope', 47), 'chain', -8); fx(A('basket', 47), 'cart', -4); ['tools', 'wood', 'chainsaw'].forEach(wd => fx(A(wd, 47), 'pop', -2)); fx(A('trade', 47), 'stamp', 0);
  shot(A('by', 47) - .2, (lt, d, t) => { camera(lt, [[0, 1920, 640, 1.0], [d, 1920, 640, 1.05]], { hand: 2 }, () => { lot(t); S.c.strokeStyle = '#c9b48f'; S.c.lineWidth = 6; S.c.beginPath(); S.c.moveTo(700, 420); S.c.quadraticCurveTo(1920, 560, 3140, 480); S.c.stroke();
      const k = (Math.sin(t * .5) + 1) / 2, x = lerp(760, 3080, k), y = 420 + (560 - 420) * 2 * k * (1 - k) * 2 * .5 + (480 - 420) * k + 120 * k * (1 - k); S.c.strokeStyle = '#9aa3ae'; S.c.lineWidth = 4; S.c.beginPath(); S.c.moveTo(x, y); S.c.lineTo(x, y + 60); S.c.stroke(); S.c.strokeRect(x - 60, y + 60, 120, 70); for (let i = -50; i <= 50; i += 20) { S.c.beginPath(); S.c.moveTo(x + i, y + 60); S.c.lineTo(x + i, y + 130); S.c.stroke(); } can(x - 20, y + 125, 16, 36, '#c8312b'); can(x + 20, y + 125, 16, 36, '#2f6fb5'); });
    pill(t, A('basket', 47), 99, W / 2, 170, 'A SHOPPING CART BASKET', { bg: '#6a7484', size: 50 }); }, { tr: 'dip' });
  shot(A('on', 47, 1) - .15, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.05]], { hand: 2 }, () => { bg('#9ec4e0', '#d8e8ee'); floor(860, '#6a6a60'); person(700, 860, 76, LEO, { mood: 'happy', armR: [2.4, .3], look: [6, 0] }); S.c.strokeStyle = '#1b1b1f'; S.c.lineWidth = 5; for (const s of [-1, 1]) { ell(700 + s * 22, 860 - 76 * 4.95, 15, 13); S.c.stroke(); }
      person(560, 860, 46, KID[0], { mood: 'happy', armL: [-2.5, -.3] }); person(860, 860, 42, KID[1], { mood: 'neutral', look: [4, 0] });
      [['TOOLS', '#6a7484'], ['WOOD STOVE', '#3a3a3a'], ['CHAINSAW', '#e2622a']].forEach(([n, c], i) => pill(t, A(['tools', 'wood', 'chainsaw'][i], 47), 99, 1300, 360 + i * 140, n, { bg: c, size: 46 })); });
    pill(t, A('leo', 47), 99, 700, 200, 'LEO, TEACHER + 2 KIDS', { bg: '#3c6a8a', size: 46 }); outlined('A VERY GOOD TRADE', W / 2, 960, 70, { fill: UI.good, scale: spring(t, A('trade', 47), 3, .4) }); }, { tr: 'whip', dir: 1 });
}
const armToStick = (R, side, target) => { const [tx, ty] = target, shx = side * R * .6, shy = -R * 3.7, dx = tx - shx, dy = ty - shy; return [Math.atan2(dx, dy), 0]; };
