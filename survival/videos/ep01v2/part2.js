// Эпизод 1 v2, часть 2 (абзацы 8–24): Каррингтон 1859, Квебек 1989, трансформаторы, «what if», запертые двери, фонарь,
// день 2, склад, консервы 1865, «каникулы», день 4 — вода кончилась, насосы, подсчёт воды, стук в дверь, Марта, вопрос зрителю.
import { S, TAU, clamp, lerp, inv, smooth, eIO, eOut, keys, rnd, fbm1, noise1, spring, wobble, ballistic, impactsOf, blink, ell, rr, mixC, rgba, shadeC } from '../../engine2/core.js';
import { shade, glow, contactShadow, puff, motes, beam, darkness, fire, fireFlicker, sparks, shards, stars, aurora, snow, finish, camera, layer } from '../../engine2/fx.js';
import { drawAisle, setCam, cam, proj, AISLE } from '../../engine2/store3d.js';
import { hero, armTo } from '../../engine2/hero.js';
import { sky, skyline, storefront, parking, car, lampPost, cartSide, GY } from '../../engine2/outdoor.js';
import { spaceBg, sun, cme, earth, pylon, wires } from '../../engine2/space.js';
import { outlined, pill, countUp, fmt, UI } from '../../engine2/ui.js';
import { drawStick } from '../../styles/stick/stickman.js';
import { can, CANCOL, mitten, phone, extra, clock, breath, aisleLit, R0 } from './scene.js';

const { W, H } = S;
const c = () => S.c;
const bgGrad = (a, b) => { const g = S.c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); S.c.fillStyle = g; S.c.fillRect(-400, -400, W + 800, H + 800); };
const floor = (y, col = '#2a2420') => { S.c.fillStyle = col; S.c.fillRect(-400, y, W + 800, H + 400); const g = S.c.createLinearGradient(0, y, 0, y + 60); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); S.c.fillStyle = g; S.c.fillRect(-400, y, W + 800, 60); };
const sepia = (a = .35) => { S.c.save(); S.c.globalCompositeOperation = 'soft-light'; S.c.fillStyle = `rgba(180,120,50,${a})`; S.c.fillRect(-400, -400, W + 800, H + 800); S.c.restore(); };
const box = (x, y, w, h, col, o = {}) => shade(() => { S.c.beginPath(); S.c.rect(x, y, w, h); }, col, { bbox: [x, y, w, h], line: o.line ?? 4, spec: o.spec ?? .15, ...o });
const person = (x, y, R, outfit, o = {}) => { contactShadow(x, y, R * 2.4); drawStick(S.c, x, y, R, { outfit, blink: blink(S.t, o.seed || 2), ...o }); };
const OP = { skin: '#eceeea', top: '#3a3a44', topSh: '#2a2a33', shoes: '#2a2320', hair: '#3a2a20', kind: 'jacket' };
const MARTA = { skin: '#eceeea', top: '#7a5aa0', topSh: '#5e4580', shoes: '#4a3a30', hair: '#d9d9d9', kind: 'jacket' };
// Марта: пожилая, седой пучок, очки, фиолетовое пальто, трость, блокнот
function marta(x, y, R, o = {}) {
  const t = S.t, sway = Math.sin(t * 1.2) * .03;
  contactShadow(x, y, R * 2.6);
  drawStick(S.c, x, y, R, { outfit: MARTA, mood: o.mood || 'neutral', look: o.look || [-5, 0], armR: o.armR || [.35 + sway, .2], armL: o.armL || [-.2, .1], blink: blink(t, 11), lean: o.lean || .04 });
  const hx = x, hy = y - R * 4.95;
  S.c.fillStyle = '#e4e4e4'; S.c.strokeStyle = '#1b1b1f'; S.c.lineWidth = R * .07; ell(hx + R * .55, hy - R * .75, R * .42, R * .38); S.c.fill(); S.c.stroke();   // пучок
  S.c.lineWidth = R * .06; for (const s of [-1, 1]) { ell(hx + s * R * .3 + (o.look ? o.look[0] * .3 : -1.5), hy + R * .05, R * .2, R * .17); S.c.stroke(); }   // очки
  S.c.strokeStyle = '#5a3a22'; S.c.lineWidth = R * .14; S.c.lineCap = 'round'; S.c.beginPath(); S.c.moveTo(x + R * 1.5, y); S.c.lineTo(x + R * 1.3, y - R * 2.6); S.c.quadraticCurveTo(x + R * 1.3, y - R * 3.0, x + R * 1.0, y - R * 2.9); S.c.stroke();   // трость
  if (o.bucket) box(x - R * 1.7, y - R * 1.3, R * 1.0, R * 1.2, '#2f6fb5', { line: 3 });
  if (o.talk) { const k = Math.abs(Math.sin(t * 17)) * (.5 + .5 * Math.abs(Math.sin(t * 5.3))); S.c.fillStyle = '#7a2a2c'; S.c.strokeStyle = '#1b1b1f'; S.c.lineWidth = R * .05;
    ell(hx + (o.look ? o.look[0] * .6 : -3), hy + R * .45, R * .14, R * (.03 + .11 * k)); S.c.fill(); S.c.stroke(); }
}
export const talkingIn = (X, p) => t => X.WORDS.some(w => w.p === p && t >= w.s - .03 && t <= w.e + .03);
function card(ctx, t0, label, sub) {   // заставка-счётчик: «DAY 4», «WEEK 2»
  ctx.fx(t0, 'hit', -3); ctx.fx(t0 + .05, 'whoosh', -6, .6);
  ctx.shot(t0, (lt, d, t) => {
    bgGrad('#05070d', '#0b1020'); const k = spring(t, t0 + .1, 2.4, .45);
    for (let i = 0; i < 6; i++) { const ph = clamp((lt - i * .08) / .5); S.c.save(); S.c.translate(W / 2, 560); S.c.rotate((1 - eOut(ph)) * (i % 2 ? .3 : -.3)); S.c.globalAlpha = ph * .12; S.c.fillStyle = '#f4f1ea'; rr(-260, -200, 520, 380, 20); S.c.fill(); S.c.restore(); }
    outlined(label, W / 2, 520, 200, { fill: UI.key, scale: k, sw: .1 }); if (sub) outlined(sub, W / 2, 690, 60, { scale: spring(t, t0 + .3, 3, .45), alpha: .9 });
  }, { tr: 'dip', out: 'dip' });
}

export function buildPart2(X) {
  const { A, fx, shot, hudAt, noSubAt } = X; const mTalk = talkingIn(X, 22);
  // ================= 8. Каррингтон 1859 =================
  const t8 = A("it's", 8) - .3; fx(t8, 'whoosh', -2, 1.2); fx(t8, 'amb:space'); for (let i = 0; i < 12; i++) fx(t8 + .2 + i * .08, 'tick', -10);
  shot(t8, (lt, d, t) => {   // годы отматываются назад
    bgGrad('#1a120a', '#0a0704'); const y = Math.round(lerp(2026, 1859, eOut(clamp(lt / 1.2))));
    outlined(String(y), W / 2, 520, 300, { fill: '#ffd27a', sw: .08, scale: 1 + .03 * wobble(lt, 1.2, 4, 5) }); sepia(.4);
    for (let i = 0; i < 40; i++) { S.c.fillStyle = `rgba(255,230,190,${.05 + rnd(i, 3) * .08})`; S.c.fillRect(rnd(i, 4) * W, ((rnd(i, 5) * H + t * 200) % H), 2, 30); }
  }, { tr: 'dip' });
  fx(A('biggest', 8), 'sizzle', 0); fx(A('carrington', 8), 'hit', -5);
  shot(A('biggest', 8) - .15, (lt, d, t) => {
    camera(lt, [[0, 900, 540, 1.2], [d, 1100, 540, 1.0]], { hand: 3 }, () => { spaceBg(t); sun(t, 700, 540, 420); cme(t, 700, 540, 0, 1500, clamp(lt / 3), { r0: 80, r1: 700 }); cme(t, 700, 540, -.4, 1300, clamp(lt / 3.4), { r0: 60, r1: 500 }); });
    pill(t, A('carrington', 8), 99, W / 2, 160, 'THE CARRINGTON EVENT', { bg: '#e2622a', size: 60 }); sepia(.25);
  }, { tr: 'whip', dir: 1 });
  fx(A('caribbean', 8), 'sparkle', -2);
  shot(A('people', 8) - .15, (lt, d, t) => {   // пальмы, море и красно-зелёное сияние над Карибами
    camera(lt, [[0, W / 2, 500, 1.05], [d, W / 2 + 80, 520, 1.0]], { hand: 3 }, () => {
      bgGrad('#03050e', '#0f1a3a'); stars(t, -200, -200, W + 400, 800, { n: 300 }); aurora(t, -300, W + 300, 640, { k: .9, height: 700, bands: 2, seed: 9 });
      const sea = S.c.createLinearGradient(0, 700, 0, H); sea.addColorStop(0, '#0a2030'); sea.addColorStop(1, '#03080e'); S.c.fillStyle = sea; S.c.fillRect(-300, 700, W + 600, 600);
      S.c.save(); S.c.beginPath(); S.c.rect(-300, 700, W + 600, 600); S.c.clip(); S.c.translate(0, 1400); S.c.scale(1, -1); S.c.globalAlpha = .3; aurora(t, -300, W + 300, 640, { k: .9, height: 700, bands: 1, seed: 9 }); S.c.restore();
      for (let i = 0; i < 30; i++) { S.c.strokeStyle = 'rgba(160,255,200,.18)'; S.c.lineWidth = 2; const y = 720 + i * 12, x = (rnd(i, 3) * W + Math.sin(t + i) * 30); S.c.beginPath(); S.c.moveTo(x, y); S.c.lineTo(x + 60 + rnd(i, 4) * 120, y); S.c.stroke(); }
      S.c.fillStyle = '#05060a'; S.c.beginPath(); S.c.moveTo(-300, H + 100); S.c.quadraticCurveTo(500, 820, 1100, 900); S.c.lineTo(1100, H + 100); S.c.fill();
      for (const [px, py, h, k] of [[220, 900, 520, -.2], [480, 870, 420, .15]]) { S.c.strokeStyle = '#05060a'; S.c.lineWidth = 22; S.c.beginPath(); S.c.moveTo(px, py); S.c.quadraticCurveTo(px + k * 300, py - h * .6, px + k * 200 + 40, py - h); S.c.stroke();
        for (let l = 0; l < 7; l++) { const a = -Math.PI + l * .5 + Math.sin(t * 1.3 + l + px) * .07, tx = px + k * 200 + 40, ty = py - h; S.c.fillStyle = '#05060a'; S.c.beginPath(); S.c.moveTo(tx, ty); S.c.quadraticCurveTo(tx + Math.cos(a) * 160, ty + Math.sin(a) * 120 - 40, tx + Math.cos(a) * 240, ty + Math.sin(a) * 160 + 60); S.c.quadraticCurveTo(tx + Math.cos(a) * 140, ty + Math.sin(a) * 80, tx, ty); S.c.fill(); } }
    });
    pill(t, A('caribbean', 8), 99, W / 2 + 300, 170, 'AS FAR SOUTH AS THE CARIBBEAN', { bg: '#2f9e4f', size: 48 }); sepia(.15);
  }, { tr: 'whip', dir: 1 });
  // телеграфист: ключ искрит, его бьёт током, лента загорается
  const tTel = A('telegraph', 8); [0, .5, .9].forEach(o => fx(tTel + .3 + o, 'zap', -3)); fx(A('paper', 8) + .4, 'lighter', -2);
  const office = (lt, t, o = {}) => {
    bgGrad('#3a2a1a', '#1a120a'); S.c.fillStyle = '#2a1d12'; S.c.fillRect(-400, 820, W + 800, 500);
    S.c.fillStyle = '#0a1020'; S.c.fillRect(1250, 140, 420, 460); S.c.save(); S.c.beginPath(); S.c.rect(1250, 140, 420, 460); S.c.clip(); aurora(t, 1100, 1800, 560, { k: 1, height: 500, bands: 2, seed: 3 }); S.c.restore();
    S.c.strokeStyle = '#1a120a'; S.c.lineWidth = 16; S.c.strokeRect(1250, 140, 420, 460); S.c.beginPath(); S.c.moveTo(1460, 140); S.c.lineTo(1460, 600); S.c.moveTo(1250, 370); S.c.lineTo(1670, 370); S.c.stroke();
    glow(900, 380, 300, '#ffb050', .35); box(300, 640, 1100, 50, '#6a4a2a', { line: 4 }); box(340, 690, 40, 140, '#4a3220'); box(1320, 690, 40, 140, '#4a3220');
    box(700, 590, 220, 50, '#8a6a3a'); box(800, 560, 30, 40, '#b08a4a', { spec: .5 });   // ключ телеграфа
    const tape = clamp(lt * .3); S.c.fillStyle = '#efe6cf'; S.c.fillRect(940, 610, 300, 24); S.c.fillStyle = '#1a1a1a'; for (let i = 0; i < 12; i++) S.c.fillRect(950 + i * 24, 618, rnd(i, 7) > .5 ? 14 : 5, 6);
  };
  shot(tTel - .15, (lt, d, t) => {
    const zt = [.3, .8, 1.2].map(o => o + .15), hit = zt.find(z => lt > z && lt < z + .25);
    camera(lt, [[0, 900, 540, 1.1], [d, 860, 520, 1.2]], { hand: 3, shakes: zt }, () => {
      office(lt, t);
      const jump = zt.reduce((m, z) => Math.max(m, Math.max(0, Math.sin(clamp((lt - z) / .35) * Math.PI))), 0);
      person(620, 830, 62, OP, { armR: hit ? [1.6, 1.2] : [1.3, .6], armL: [-.3, .2], mood: hit ? 'scared' : 'neutral', look: [6, 0], lean: -jump * .15 });
      if (hit) { sparks(lt, zt.find(z => lt > z), 812, 560, { n: 30, speed: 500, g: 1200, life: .6, seed: 4 }); glow(812, 560, 200, '#bfe8ff', .9); }
      sepia(.2);
    });
    pill(t, A('shocks', 8), 99, W / 2, 160, 'ELECTRIC SHOCKS', { bg: '#e8a91f', size: 56 });
  }, { tr: 'whip', dir: 1 });
  shot(A('paper', 8) - .15, (lt, d, t) => {   // лента загорается
    camera(lt, [[0, 1090, 600, 2.4], [d, 1090, 590, 2.6]], { hand: 3 }, () => { office(lt + 3, t); const k = clamp((lt - .5) / .6); if (k > 0) { fire(t, 1060, 612, 90, 160 * k, { seed: 4, n: 4, light: .6 }); fire(t, 1160, 612, 60, 100 * clamp(k - .3), { seed: 7, n: 3, smoke: false }); } sepia(.15); });
  }, { tr: 'cut' });
  fx(A('unplugged', 8), 'chain', -12); for (let i = 0; i < 8; i++) fx(A('running', 8) + i * .22, 'tick', -6);
  shot(A('some', 8) - .15, (lt, d, t) => {   // батарея отключена, а ключ всё равно стучит — ток из неба
    camera(lt, [[0, W / 2, 560, 1.05], [d, W / 2, 540, 1.12]], { hand: 3 }, () => {
      bgGrad('#2a1d12', '#140d08'); floor(820, '#2a1d12');
      box(300, 560, 260, 260, '#3a6a7a', { spec: .4 }); S.c.fillStyle = 'rgba(160,220,255,.35)'; S.c.fillRect(320, 600, 220, 200); outlined('BATTERY', 430, 520, 40, { fill: '#ccc' });
      S.c.strokeStyle = '#c9a23a'; S.c.lineWidth = 8; S.c.beginPath(); S.c.moveTo(560, 640); S.c.quadraticCurveTo(640, 700, 700, 760); S.c.stroke();   // отсоединённый провод висит
      box(900, 700, 300, 60, '#8a6a3a'); const tap = Math.sin(t * 14) > .3; box(1020, tap ? 670 : 650, 40, 50, '#b08a4a', { spec: .5 });
      S.c.strokeStyle = 'rgba(140,240,255,.8)'; S.c.lineWidth = 6; S.c.beginPath(); S.c.moveTo(1200, 720); for (let i = 0; i < 12; i++) S.c.lineTo(1200 + i * 40, 720 - i * 50 + noise1(t * 6 + i, 3) * 20); S.c.stroke(); glow(1640, 140, 300, '#7dffb0', .5);
      aurora(t, 1300, 2200, 200, { k: .8, height: 300, bands: 1 }); sepia(.15);
    });
    pill(t, A('unplugged', 8), 99, 430, 900, 'BATTERIES: OFF', { bg: '#c62828', size: 46 }); pill(t, A('sky', 8), 99, 1400, 900, 'POWERED BY THE SKY', { bg: '#2f9e4f', size: 46 });
  }, { tr: 'whip', dir: 1 });
  // ================= 9. Квебек 1989 =================
  const tQ = A('in', 9) - .2; fx(tQ, 'amb:night'); fx(A('ninety', 9), 'powerdown', -2); for (let i = 0; i < 6; i++) fx(A('six', 9) + i * .1, 'tick', -8);
  const city = (t, lit, o = {}) => { sky(t, { aur: o.aur || .5 }); S.c.fillStyle = '#05070c';
    for (let i = 0; i < 26; i++) { const x = i * 80 - 100, h = 160 + rnd(i, 3) * 340, y = 900 - h; S.c.fillStyle = '#070a12'; S.c.fillRect(x, y, 70, h);
      for (let r = 0; r < h / 40 - 1; r++) for (let k = 0; k < 3; k++) { const on = rnd(i * 50 + r * 3 + k, 7) < .6 && lit(x / W, rnd(i * 50 + r * 3 + k, 8)); if (on) { S.c.fillStyle = 'rgba(255,214,140,.9)'; S.c.fillRect(x + 8 + k * 21, y + 14 + r * 40, 12, 18); } } }
    S.c.fillStyle = '#04060a'; S.c.fillRect(-200, 900, W + 400, 400); };
  shot(tQ, (lt, d, t) => {
    const tOff = A('ninety', 9) - tQ;
    camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.08]], { hand: 3 }, () => city(t, (x, r) => lt < tOff || (lt - tOff) / 1.5 < x * .9 + r * .1));
    pill(t, A('quebec', 9), 99, 330, 170, 'QUEBEC · 1989', { bg: '#2f6fb5', size: 50 });
    if (t > A('ninety', 9)) outlined(Math.max(0, 90 - Math.floor((t - A('ninety', 9)) * 40)) + ' SEC', W - 300, 170, 70, { fill: UI.hot });
  }, { tr: 'dip' });
  shot(A('six', 9) - .15, (lt, d, t) => {
    camera(lt, [[0, W / 2, 540, 1.1], [d, W / 2, 540, 1.0]], { hand: 3 }, () => city(t, () => false, { aur: .7 }));
    outlined(fmt(countUp(t, A('six', 9), A('six', 9) + .7, 0, 6000000)), W / 2, 420, 170, { fill: UI.key, sw: .1 }); outlined('PEOPLE IN THE DARK', W / 2, 570, 70);
  }, { tr: 'cut' });
  fx(A('nine', 9), 'pop', 0);
  shot(A('that', 9) - .15, (lt, d, t) => {
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.05]], { hand: 2 }, () => { bgGrad('#1a2030', '#0a0d14'); const m = keys(lt, [[0, 0], [1.6, 9 * 60]], eIO); clock(W / 2, 520, 280, 3 + Math.floor(m / 60), m % 60); });
    pill(t, A('nine', 9), 99, W / 2, 940, '9 HOURS', { bg: '#2f9e4f', size: 60 });
  }, { tr: 'whip', dir: 1 });
  // ================= 10. трансформаторы =================
  const tTr = A('this', 10) - .2; fx(tTr, 'buzz', -10, 4);
  const transformer = (x, y, s, heat = 0) => { S.c.save(); S.c.translate(x, y); S.c.scale(s, s);
    box(-260, -300, 520, 300, mixC('#5a6470', '#c0402a', heat * .6), { spec: .3 }); for (let i = 0; i < 9; i++) box(-250 + i * 56, -280, 22, 260, mixC('#4a525c', '#a0301e', heat * .6), { line: 2, spec: .1 });
    for (let i = 0; i < 3; i++) { box(-150 + i * 150, -460, 50, 160, '#c9ced4', { line: 3, spec: .5 }); for (let k = 0; k < 6; k++) { S.c.fillStyle = '#9aa3ae'; ell(-125 + i * 150, -440 + k * 26, 38, 9); S.c.fill(); S.c.strokeStyle = '#555'; S.c.lineWidth = 2; S.c.stroke(); } }
    S.c.restore(); if (heat > .3) glow(x, y - 150 * s, 500 * s, '#ff5a20', heat * .6); };
  shot(tTr, (lt, d, t) => {   // подстанция, трансформатор размером с дом
    camera(lt, [[0, 1100, 560, 1.2], [d, 960, 600, .95]], { hand: 3 }, v => {
      layer(v, .1, [960, 560], () => sky(t, { aur: .6 })); floor(820, '#14171c');
      for (let x = -200; x < 2200; x += 60) { S.c.strokeStyle = '#2a2f38'; S.c.lineWidth = 3; S.c.beginPath(); S.c.moveTo(x, 820); S.c.lineTo(x, 560); S.c.stroke(); } S.c.strokeStyle = '#2a2f38'; S.c.beginPath(); S.c.moveTo(-200, 580); S.c.lineTo(2200, 580); S.c.stroke();
      pylon(200, 820, 600, '#0c0f14'); pylon(1800, 820, 600, '#0c0f14'); transformer(1000, 820, .9);
      S.c.save(); S.c.translate(1560, 820); box(-120, -200, 240, 200, '#c9a27a'); S.c.fillStyle = '#7a3a2a'; S.c.beginPath(); S.c.moveTo(-150, -200); S.c.lineTo(0, -320); S.c.lineTo(150, -200); S.c.fill(); box(-30, -90, 60, 90, '#5a3a22'); S.c.restore();
    });
    pill(t, A('house', 10), 99, 1560, 380, 'SIZE OF A HOUSE', { bg: '#e8a91f', size: 48, to: [1300, 520] });
  }, { tr: 'dip' });
  for (let i = 0; i < 12; i++) fx(A('weighs', 10) + .2 + i * .1, 'clank', -18, 1.6);
  shot(A('it', 10) - .15, (lt, d, t) => {   // весы: трансформатор против 200 машин
    const n = Math.floor(clamp((lt - .3) / 1.8) * 200), tilt = (1 - n / 200) * .12;
    camera(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 560, 1.04]], { hand: 2 }, () => {
      bgGrad('#1a2234', '#0c111c'); floor(900, '#0e1218');
      S.c.save(); S.c.translate(W / 2, 760); box(-30, 0, 60, 140, '#5a6470'); S.c.rotate(tilt); box(-760, -20, 1520, 30, '#9aa3ae', { spec: .4 });
      transformer(-450, -20, .45);
      for (let i = 0; i < n; i++) { const col = i % 10, row = Math.floor(i / 10), x = 220 + col * 50, y = -40 - row * 22; S.c.fillStyle = ['#c8312b', '#2f6fb5', '#e8a91f', '#3c8a3a', '#ddd'][i % 5]; rr(x, y, 44, 18, 6); S.c.fill(); }
      S.c.restore();
    });
    outlined(String(n), W / 2 + 330, 200, 130, { fill: UI.key }); outlined('CARS', W / 2 + 330, 310, 60);
  }, { tr: 'whip', dir: 1 });
  const tBurn = A('overheat', 10); fx(tBurn, 'buzz', -2, 2); fx(tBurn + .9, 'hit', 0); fx(tBurn + .9, 'ignite', -2); fx(tBurn + .9, 'zap', 0);
  shot(A('and', 10) - .15, (lt, d, t) => {   // трансформатор перегревается и взрывается
    const tb = tBurn - (A('and', 10) - .15), heat = clamp((lt - tb + .6) / 1.5), boom = tb + .9;
    camera(lt, [[0, 1000, 600, 1.3], [d, 1000, 560, 1.15]], { hand: 3 + heat * 6, shakes: [boom], shake: 30 }, v => {
      layer(v, .1, [1000, 560], () => sky(t, { aur: .9 })); floor(820, '#14171c');
      transformer(1000, 820, .9, heat);
      if (lt > boom) { sparks(lt, boom, 1000, 450, { n: 70, speed: 1300, floor: 820, g: 2000, life: 2 }); fire(t, 1000, 600, 500, 600 * clamp((lt - boom) / .4), { seed: 6 }); }
      if (heat > .2) puff(t, t - (t % 1.2), 1000, 460, { n: 10, spread: 100, color: '60,55,55', a: .4, g: -60, life: 1.2 });
    });
    if (lt > boom && lt < boom + .15) { S.c.fillStyle = `rgba(255,240,200,${.9 * (1 - (lt - boom) / .15)})`; S.c.fillRect(0, 0, W, H); }
  }, { tr: 'cut' });
  for (let i = 0; i < 14; i++) fx(A('hundreds', 10) + i * .09, 'pop', -8);
  shot(A('hundreds', 10) - .1, (lt, d, t) => {   // по всему континенту вспыхивают красные точки
    camera(lt, [[0, W / 2, 560, 1.4], [d, W / 2, 560, 1.15]], { hand: 2 }, () => { spaceBg(t); earth(t, W / 2, 560, 440, { spin: 0, dayDir: 1, cityLights: clamp(1 - lt / 1.5) });
      for (let i = 0; i < 70; i++) { const tt = i * .025, k = spring(lt, tt, 4, .4); if (k <= 0) continue; const a = rnd(i, 3) * TAU, r = Math.sqrt(rnd(i, 4)) * 300; const x = W / 2 + Math.cos(a) * r - 60, y = 500 + Math.sin(a) * r * .7; glow(x, y, 30 * k, '#ff4020', 1); S.c.fillStyle = '#ffd0a0'; ell(x, y, 4 * k, 4 * k); S.c.fill(); } });
    pill(t, A('continent', 10), 99, W / 2, 940, 'HUNDREDS AT ONCE', { bg: '#c62828', size: 54 });
  }, { tr: 'whip', dir: 1 });
  fx(A('buy', 10), 'beep', 0); fx(A('buy', 10) + .15, 'beep', -2);
  shot(A('you', 10) - .15, (lt, d, t) => {   // «в магазине не купишь»: пустая полка с ценником SOLD OUT
    setCam({ x: 105, z: 400, y: 140, yaw: -Math.PI / 2, f: 1000 });
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.08]], { hand: 3 }, () => { aisleLit(t, {}); box(560, 380, 800, 330, '#2a303a', { line: 3, spec: 0 });
      const k = spring(t, A('buy', 10) + .1, 3, .4); S.c.save(); S.c.translate(W / 2, 560); S.c.scale(k, k); S.c.rotate(-.05); box(-300, -90, 600, 180, '#fff', { line: 6 }); outlined('TRANSFORMER', 0, -30, 60, { fill: '#1a2a5a', shadow: false, stroke: '#fff' }); outlined('SOLD OUT', 0, 45, 64, { fill: '#c62828', shadow: false, stroke: '#fff' }); S.c.restore(); });
  }, { tr: 'whip', dir: 1 });
  for (let i = 0; i < 8; i++) fx(A('years', 10) + i * .14, 'tick', -6);
  shot(A('each', 10) - .15, (lt, d, t) => {   // делают вручную: рабочие наматывают медную катушку, листается календарь
    camera(lt, [[0, W / 2, 560, 1.05], [d, W / 2 + 60, 560, 1.0]], { hand: 3 }, () => {
      bgGrad('#3a3f48', '#1a1d22'); floor(860, '#2a2d33'); glow(W / 2, 200, 700, '#fff2cf', .2);
      S.c.save(); S.c.translate(860, 600); for (let i = 0; i < 26; i++) { const a = lt * 3 + i * .24; S.c.strokeStyle = i % 2 ? '#c87a3a' : '#e09a5a'; S.c.lineWidth = 14; ell(0, -60 + i * 10 - 130, 170, 40); S.c.stroke(); } box(-30, -330, 60, 370, '#5a6470'); S.c.restore();
      person(560, 860, 58, { ...OP, top: '#2f6fb5' }, { armR: [1.9 + Math.sin(t * 4) * .3, .6], look: [6, 0] }); person(1160, 860, 58, { ...OP, top: '#e8a91f' }, { armL: [-1.9 - Math.sin(t * 4 + 1) * .3, -.6], look: [-6, 0] });
      const pg = Math.floor(clamp((t - A('years', 10)) / 1.1) * 8); box(1450, 260, 260, 300, '#f4f1ea'); S.c.fillStyle = '#c62828'; S.c.fillRect(1450, 260, 260, 60); outlined(String(2026 + Math.floor(pg / 2)), 1580, 440, 80, { fill: '#20242c', stroke: '#fff', shadow: false });
    });
    pill(t, A('hand', 10), 99, 760, 170, 'BUILT BY HAND', { bg: '#6a7484', size: 50 }); pill(t, A('years', 10), 99, 1580, 640, 'YEARS', { bg: '#c62828', size: 50 });
  }, { tr: 'whip', dir: 1 });
  // ================= 11. what if =================
  fx(A('that', 11) - .1, 'riser', -4, 1.6); fx(A('everything', 11), 'stamp', 0);
  shot(A('that', 11) - .2, (lt, d, t) => {
    bgGrad('#05070d', '#101a30'); stars(t, 0, 0, W, H, { n: 160, a: .5 });
    outlined('WHAT IF', W / 2, 330, 160, { fill: UI.key, scale: spring(t, A('that', 11), 2.6, .45) }); outlined('IT TAKES 10 YEARS TO FIX?', W / 2, 480, 76, { scale: spring(t, A('ten', 11), 2.6, .45) });
    const k = spring(t, A('everything', 11), 3, .4); S.c.save(); S.c.translate(W / 2, 700); S.c.rotate(-.08); S.c.scale(2 - k, 2 - k); S.c.globalAlpha = clamp(k * 2); S.c.strokeStyle = '#5adc7a'; S.c.lineWidth = 10; rr(-300, -70, 600, 140, 16); S.c.stroke(); outlined('EVERYTHING ELSE: REAL', 0, 0, 56, { fill: '#5adc7a', shadow: false }); S.c.restore();
  }, { tr: 'dip', out: 'dip' });
  // ================= 12. двери не открываются =================
  const t12 = A('you', 12) - .3; fx(t12, 'amb:dark'); fx(t12, 'mus', .3); for (let i = 0; i < 4; i++) fx(t12 + .3 + i * .45, 'step', -6);
  const entranceIn = (t, o = {}) => {   // вид изнутри на стеклянный фасад ночью
    bgGrad('#0a0f1c', '#05070d'); S.c.save(); S.c.beginPath(); S.c.rect(200, 120, 1520, 700); S.c.clip(); S.c.translate(-1100, -80); sky(t, { aur: .35 }); skyline(t, {}); parking(t, {}); car(t, 1900, 1050, 520, '#2f4f6a'); S.c.restore();
    S.c.fillStyle = 'rgba(120,160,200,.08)'; S.c.fillRect(200, 120, 1520, 700); S.c.strokeStyle = '#0b0e14'; S.c.lineWidth = 24; S.c.strokeRect(200, 120, 1520, 700); S.c.lineWidth = 14;
    for (const x of [580, 960, 1340]) { S.c.beginPath(); S.c.moveTo(x + (x === 960 ? (o.rattle || 0) : 0), 120); S.c.lineTo(x + (x === 960 ? (o.rattle || 0) : 0), 820); S.c.stroke(); }
    floor(820, '#14161c'); const g = S.c.createLinearGradient(0, 820, 0, 1000); g.addColorStop(0, 'rgba(120,200,160,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); S.c.fillStyle = g; S.c.fillRect(200, 820, 1520, 200);
  };
  shot(t12, (lt, d, t) => {
    camera(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 540, 1.1]], { hand: 3 }, () => { entranceIn(t); const wk = smooth(clamp(lt / 2)), R = lerp(90, 62, wk), y = lerp(1150, 900, wk), ph = lt * 6 * (1 - wk);
      hero(W / 2 + 60, y, R, { view: 'back', legL: [Math.sin(ph) * .3, 0], legR: [-Math.sin(ph) * .3, 0], tint: ['#060a18', .45], rim: { c: '#7dffb0', a: .4, dir: [0, -1] }, shadowA: .3 }); });
  }, { tr: 'dip' });
  const tPush = A('electric', 12) - .1; [0, .45, .9].forEach(o => fx(tPush + .2 + o, 'thud', -4)); fx(tPush + .25, 'chain', -10);
  shot(tPush, (lt, d, t) => {   // толкает двери — не открываются, стекло дрожит
    const hits = [.2, .65, 1.1], rat = hits.reduce((s, h) => s + wobble(lt, h, 9, 9), 0) * 6;
    camera(lt, [[0, W / 2, 520, 1.5], [d, W / 2, 520, 1.6]], { hand: 3, shakes: hits, shake: 8 }, () => { entranceIn(t, { rattle: rat }); hero(W / 2 + 20, 900, 66, { view: 'back', armL: armTo(66, 'front', -1, [-50, -66 * 4.6]), armR: armTo(66, 'front', 1, [50, -66 * 4.6]), lean: Math.max(0, rat) * .01 + .05, tint: ['#060a18', .45], rim: { c: '#7dffb0', a: .4, dir: [0, -1] } }); });
    pill(t, A('open', 12), 99, W / 2, 160, "DOORS DON'T OPEN", { bg: '#c62828', size: 54 });
  }, { tr: 'cut' });
  fx(A('emergency', 12) + .4, 'thud', -2); fx(A('chained', 12), 'chain', 0);
  shot(A('the', 12, 1) - .15, (lt, d, t) => {   // запасной выход: толкает штангу, снаружи цепь
    camera(lt, [[0, W / 2, 540, 1.05], [d, W / 2, 540, 1.12]], { hand: 3, shakes: [.55] }, () => {
      bgGrad('#141820', '#0a0c10'); floor(900, '#101216'); box(660, 200, 600, 700, '#5a6470', { spec: .2 }); box(700, 560, 520, 50, '#c9ced4', { spec: .6 });
      const gl = .7 + .3 * Math.sin(t * 3); glow(960, 130, 260, '#30ff80', .5 * gl); box(840, 90, 240, 80, '#1a2a1a'); outlined('EXIT', 960, 130, 56, { fill: '#5aff8a', shadow: false });
      box(860, 260, 200, 160, '#0a0f1c'); S.c.save(); S.c.beginPath(); S.c.rect(860, 260, 200, 160); S.c.clip(); S.c.strokeStyle = '#a8adb4'; S.c.lineWidth = 9; for (let i = 0; i < 8; i++) { ell(870 + i * 26, 340 + Math.sin(i + wobble(lt, .55, 6, 5) * 3) * 10, 14, 9, i % 2 ? 0 : 1.5); S.c.stroke(); } S.c.restore();
      const push = clamp(Math.sin(clamp((lt - .3) / .6) * Math.PI)); hero(1300 - push * 40, 900, 70, { view: 'side', facing: -1, mood: 'worried', armL: [-1.4, -.4], armR: [-1.2, -.3], lean: -push * .12, tint: ['#060a18', .35], rim: { c: '#5aff8a', a: .5, dir: [0, -1] } });
    });
    pill(t, A('chained', 12), 99, 500, 300, 'CHAINED OUTSIDE', { bg: '#c62828', size: 46 });
  }, { tr: 'whip', dir: 1 });
  fx(A('signal', 12) - .2, 'beep', -2);
  shot(A('your', 12) - .15, (lt, d, t) => {   // телефон: нет сети
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.06]], { hand: 3 }, () => { bgGrad('#05070d', '#020306'); glow(W / 2, 560, 600, '#9fc0ff', .2);
      phone(W / 2, 540, 2.2, -.04, (w2, h2) => { const g = S.c.createLinearGradient(0, 0, 0, h2); g.addColorStop(0, '#1a2a44'); g.addColorStop(1, '#0a1020'); S.c.fillStyle = g; S.c.fillRect(0, 0, w2, h2);
        S.c.fillStyle = '#fff'; S.c.font = '14px Anton'; S.c.fillText('NO SERVICE', 10, 22); for (let i = 0; i < 4; i++) { S.c.strokeStyle = '#fff'; S.c.lineWidth = 1.5; S.c.strokeRect(w2 - 60 + i * 12, 22 - i * 4, 8, 4 + i * 4); }
        S.c.font = '52px Anton'; S.c.textAlign = 'center'; S.c.fillText('11:58', w2 / 2, 120); S.c.font = '16px Anton'; S.c.fillStyle = '#ff8080'; S.c.fillText(Math.sin(t * 4) > 0 ? 'SEARCHING...' : 'NO SIGNAL', w2 / 2, 160); }); });
  }, { tr: 'whip', dir: 1 });
  fx(A('alone', 12), 'hit', -6);
  shot(A('you', 12, 1) - .15, (lt, d, t) => {   // один в тёмном магазине: камера отъезжает
    setCam({ x: 0, z: lerp(100, -500, eOut(lt / d)), y: 260, f: 1000, pitch: 60 });
    aisleLit(t, { light: () => 0, amb: .75, fridge: 0 }); const p = proj(0, 0, 500), R = cam.f * R0 / p[2], h = hero(p[0], p[1], R, { view: 'front', mood: 'scared', tint: ['#060a1c', .4] });
    glow(p[0] + R, p[1] - R * 3.5, R * 2, '#9fc0ff', .8); darkness(.95, [{ x: p[0] + R, y: p[1] - R * 3.5, r: R * 7, a: .9 }]);
  }, { tr: 'cut' });
  // ================= 13. фонарь =================
  fx(A('grab', 13), 'whoosh', -6, .4); fx(A('batteries', 13) + .2, 'tick', 0); fx(A('batteries', 13) + .45, 'tick', 0); fx(A('strap', 13) + .3, 'pop', 0); fx(A('shopping', 13), 'cart', 0); fx(A('free', 13), 'sparkle', 0);
  shot(A('so', 13) - .2, (lt, d, t) => {   // туристический отдел: снимает фонарь с крючка
    camera(lt, [[0, W / 2, 540, 1.1], [d, W / 2, 520, 1.2]], { hand: 3 }, () => {
      bgGrad('#2a303a', '#14181e'); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const x = 300 + i * 150, y = 200 + r * 170; S.c.fillStyle = '#6a7280'; S.c.fillRect(x, y, 6, 40); if (r === 2 && i === 4 && lt > .9) continue;
        box(x - 40, y + 30, 86, 110, ['#2f6468', '#c8473c', '#e8a91f'][(i + r) % 3], { line: 3, spec: .3 }); S.c.fillStyle = '#3a3a36'; rr(x - 18, y + 60, 40, 30, 6); S.c.fill(); S.c.fillStyle = '#ffe9a0'; ell(x + 2, y + 75, 10, 10); S.c.fill(); }
      const k = smooth(clamp((lt - .2) / .7)), mx = lerp(1700, 920, k), my = lerp(900, 600, k) + (lt > .9 ? (lt - .9) * 300 : 0); mitten(mx, my, 1.4, -.5);
      darkness(.6, [{ x: W / 2, y: 540, r: 900, a: .7 }]);
    });
  }, { tr: 'whip', dir: 1 });
  shot(A('you', 13, 1) - .15, (lt, d, t) => {   // батарейки щёлкают, фонарь загорается
    const on = A('strap', 13) - (A('you', 13, 1) - .15) + .3;
    camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.08]], { hand: 3, hits: [on] }, () => { bgGrad('#0a0c12', '#040508');
      box(760, 420, 400, 240, '#3a3a36', { spec: .3 }); const k1 = smooth(clamp((lt - .1) / .3)), k2 = smooth(clamp((lt - .35) / .3));
      for (const [i, k] of [[0, k1], [1, k2]]) { S.c.save(); S.c.translate(860 + i * 200, lerp(200, 540, k)); shade(() => { S.c.beginPath(); S.c.rect(-40, -100, 80, 200); }, '#c9a23a', { bbox: [-40, -100, 80, 200], spec: .6 }); S.c.fillStyle = '#20242c'; S.c.fillRect(-40, -100, 80, 70); S.c.restore(); }
      if (lt > on) { glow(960, 540, 900, '#fff2c0', .9 * spring(lt, on, 3, .5)); beam(t, 960, 540, Math.PI / 2 - Math.PI / 2, 1100, .3, { a: .6 }); } });
  }, { tr: 'cut' });
  shot(A('and', 13, 0) - .15, (lt, d, t) => {   // с тележкой и фонарём — «по магазинам, бесплатно»
    setCam({ x: 0, z: -200 + lt * 380, y: 150, f: 1050 });
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.0]], { hand: 5 }, () => { aisleLit(t, { light: () => 0, amb: .75 });
      const z = -200 + lt * 380 + 330, p = proj(0, 0, z), R = cam.f * R0 / p[2], bob = Math.abs(Math.sin(lt * 9)) * R * .1;
      const h = hero(p[0], p[1] - bob, R, { view: 'back', lamp: true, armL: armTo(R, 'front', -1, [-R * .6, -R * 2.8]), armR: armTo(R, 'front', 1, [R * .6, -R * 2.8]), legL: [Math.sin(lt * 9) * .35, 0], legR: [-Math.sin(lt * 9) * .35, 0], tint: ['#060a1c', .35] });
      const q = proj(0, 0, z + 60), s = cam.f / q[2]; S.c.save(); S.c.translate(q[0], q[1]); S.c.scale(s * 1.2, s * 1.2); S.c.strokeStyle = '#9aa3ae'; S.c.lineWidth = 2; S.c.strokeRect(-35, -75, 70, 45); for (let i = -30; i <= 30; i += 10) { S.c.beginPath(); S.c.moveTo(i, -75); S.c.lineTo(i, -30); S.c.stroke(); } S.c.restore();
      darkness(.9, [{ cone: [W / 2, h.lamp[1], -Math.PI / 2 + .02, 900, .4], a: .9 }, { x: p[0], y: p[1] - R * 4, r: R * 6, a: .5 }]); });
    pill(t, A('free', 13), 99, W / 2, 170, 'FOR FREE', { bg: '#2f9e4f', size: 66 });
  }, { tr: 'whip', dir: 1 });
  // ================= 14. день 2 =================
  const t14 = A('day', 14) - 2.0; card(X, t14, 'DAY 2', 'SATURDAY'); hudAt(t14 + .4, 'DAY 2'); noSubAt(t14, A('day', 14) - .05);
  fx(A('day', 14) - .1, 'amb:night'); fx(A('day', 14) - .1, 'mus', .4);
  shot(A('day', 14) - .15, (lt, d, t) => {   // днём парковка: всё стоит, ничего не движется
    camera(lt, [[0, 1700, 560, 1.05], [d, 2100, 560, 1.0]], { hand: 2 }, v => {
      layer(v, .08, [1900, 560], () => sky(t, { day: true })); layer(v, .35, [1900, 560], () => skyline(t, { day: true }));
      storefront(t, { lit: 0, sign: 0, day: true }); parking(t, { day: true }); car(t, 900, 1000, 520, '#c8312b'); car(t, 2900, 1030, 540, '#2f6fb5'); car(t, 1600, 1080, 520, '#e8e8e8');
      for (let i = 0; i < 3; i++) { const ph = (lt * .15 + i * .3) % 1; S.c.strokeStyle = '#222'; S.c.lineWidth = 3; const bx = 600 + ph * 2400, by = 200 + i * 60 + Math.sin(ph * 20) * 10, f = Math.sin(t * 10 + i) * 8; S.c.beginPath(); S.c.moveTo(bx - 14, by - f); S.c.lineTo(bx, by); S.c.lineTo(bx + 14, by - f); S.c.stroke(); }
    });
  }, { tr: 'dip' });
  shot(A('cars', 14) - .15, (lt, d, t) => {   // перекрёсток: светофоры мертвы, машины встали, водитель сидит на капоте
    camera(lt, [[0, W / 2, 560, 1.0], [d, W / 2 + 80, 560, 1.06]], { hand: 2 }, () => {
      sky(t, { day: true }); skyline(t, { day: true }); S.c.fillStyle = '#4a4e54'; S.c.fillRect(-400, 800, W + 800, 500); S.c.fillStyle = '#eee'; for (let x = 0; x < W; x += 180) S.c.fillRect(x, 930, 100, 10);
      for (const x of [500, 1500]) { S.c.fillStyle = '#2a2d33'; S.c.fillRect(x - 8, 380, 16, 430); box(x - 40, 300, 80, 200, '#2a2d33'); for (let k = 0; k < 3; k++) { S.c.fillStyle = '#111'; ell(x, 340 + k * 60, 22, 22); S.c.fill(); } }
      car(t, 700, 1000, 520, '#2f6fb5'); car(t, 1250, 1010, 500, '#c8312b'); car(t, 1820, 1000, 520, '#3c8a3a');
      person(1290, 830, 40, { ...OP, top: '#e8a91f' }, { armL: [-1.2, -1.6], armR: [.4, .3], mood: 'worried' });
    });
    pill(t, A('lights', 14), 99, 500, 200, 'DEAD', { bg: '#c62828', size: 50 });
  }, { tr: 'whip', dir: 1 });
  shot(A('a', 14, 0) - .15, (lt, d, t) => {   // пустое небо: старый след самолёта тает
    camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 500, 1.05]], { hand: 2 }, () => { sky(t, { day: true }); const a = clamp(1 - lt / 2.5); S.c.strokeStyle = `rgba(255,255,255,${.7 * a})`; S.c.lineWidth = 18 + lt * 20; S.c.beginPath(); S.c.moveTo(-100, 300); S.c.lineTo(W + 100, 180); S.c.stroke(); skyline(t, { day: true }); });
    pill(t, A('planes', 14), 99, W / 2, 900, 'NO PLANES', { bg: '#3a4a6a', size: 56 });
  }, { tr: 'whip', dir: 1 });
  fx(A('computer', 14), 'zap', -8);
  shot(A('every', 14) - .15, (lt, d, t) => {   // машина с открытым капотом, сгоревший чип
    camera(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 560, 1.08]], { hand: 2 }, () => { bgGrad('#8aa6c0', '#c9d4dc'); floor(860, '#5c6066'); car(t, W / 2, 940, 900, '#c8312b');
      const k = spring(t, A('computer', 14), 3, .4); S.c.save(); S.c.translate(1240, 420); S.c.scale(k, k); box(-90, -90, 180, 180, '#1a2a1a', { spec: .4 }); for (let i = 0; i < 8; i++) { S.c.fillStyle = '#c9a23a'; S.c.fillRect(-110, -80 + i * 22, 20, 8); S.c.fillRect(90, -80 + i * 22, 20, 8); } S.c.strokeStyle = '#ff3030'; S.c.lineWidth = 14; S.c.beginPath(); S.c.moveTo(-70, -70); S.c.lineTo(70, 70); S.c.moveTo(70, -70); S.c.lineTo(-70, 70); S.c.stroke(); S.c.restore(); if (lt > .5) puff(t, A('computer', 14) + .1, 1240, 330, { n: 10, color: '80,80,80', a: .4, g: -40 }); });
    pill(t, A('heavy', 14), 99, W / 2, 170, 'A VERY HEAVY BOX', { bg: '#6a7484', size: 54 });
  }, { tr: 'whip', dir: 1 });
  // ================= 15. склад и подсчёт =================
  fx(A('stockroom', 15), 'chain', -10); fx(A('stockroom', 15) + .5, 'pop', -4);
  const stockroom = (t, lt, o = {}) => {   // склад: стеллажи с паллетами, термоплёнка, тусклый дневной свет из окна под потолком
    bgGrad('#2a2e36', '#14161b'); floor(880, '#24272d'); glow(1500, 120, 600, '#fff2cf', .25);
    for (let col = 0; col < 3; col++) for (let lv = 0; lv < 3; lv++) { const x = 160 + col * 560, y = 880 - lv * 270; S.c.fillStyle = '#d96a2a'; S.c.fillRect(x - 10, 240, 18, 640); S.c.fillRect(x + 500, 240, 18, 640); S.c.fillStyle = '#3a6ab5'; S.c.fillRect(x - 10, y - 16, 528, 16);
      if (o.empty && rnd(col * 3 + lv, 4) < o.empty) continue;
      const kind = o.water ? 'water' : ['cans', 'boxes', 'water'][(col + lv) % 3];
      for (let k = 0; k < 2; k++) { const bx = x + 20 + k * 240; box(bx, y - 40, 220, 22, '#b08a5a', { line: 2 });
        if (kind === 'water') { for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) { S.c.fillStyle = 'rgba(150,200,235,.75)'; rr(bx + 6 + q * 35, y - 210 + r * 56, 30, 52, 6); S.c.fill(); S.c.fillStyle = '#2f86d8'; S.c.fillRect(bx + 6 + q * 35, y - 186 + r * 56, 30, 10); } }
        else box(bx, y - 210, 220, 170, kind === 'cans' ? '#c9a27a' : '#a07a4a', { line: 3, spec: .1 });
        S.c.fillStyle = 'rgba(255,255,255,.12)'; S.c.fillRect(bx, y - 210, 220, 170); S.c.strokeStyle = 'rgba(255,255,255,.25)'; S.c.lineWidth = 2; S.c.beginPath(); S.c.moveTo(bx + 30, y - 200); S.c.lineTo(bx + 60, y - 50); S.c.stroke(); } }
  };
  shot(A('you', 15) - .2, (lt, d, t) => {   // ключ на крючке в кабинете — герой забирает
    camera(lt, [[0, W / 2, 540, 1.15], [d, W / 2, 540, 1.25]], { hand: 3 }, () => { bgGrad('#5a5040', '#2a241c'); floor(860, '#3a2c22'); box(300, 640, 900, 60, '#6a4a2a'); box(320, 700, 40, 160, '#4a3220'); box(1140, 700, 40, 160, '#4a3220');
      box(1300, 300, 260, 200, '#8a6a3a'); for (let i = 0; i < 3; i++) { S.c.fillStyle = '#ccc'; S.c.fillRect(1330 + i * 80, 340, 6, 20); }
      const grab = lt > .9, ky = grab ? 360 + (lt - .9) * 0 : 380, kx = grab ? lerp(1413, 1250, smooth((lt - .9) / .5)) : 1413; S.c.strokeStyle = '#e8c040'; S.c.lineWidth = 8; ell(kx, ky + 20, 18, 18); S.c.stroke(); S.c.fillStyle = '#e8c040'; S.c.fillRect(kx - 4, ky + 36, 8, 50);
      const p = clamp(lt / .9); hero(1050, 860, 72, { view: 'side', facing: 1, mood: 'determined', armR: armTo(72, 'side', 1, [lerp(80, 1413 - 1050 - 10, smooth(p)) - (grab ? (1413 - kx) : 0), lerp(-220, 400 - 860, smooth(p))], 1), tint: ['#1a1408', .15] }); });
  }, { tr: 'whip', dir: 1 });
  [['forty', 0], ['two', 0], ['rice', 0], ['beans', 0], ['oats', 0], ['pasta', 0], ['peanut', 0]].forEach(([wd]) => fx(A(wd, 15), 'pop', -2));
  shot(A('and', 15) - .15, (lt, d, t) => {   // камера едет вдоль стеллажей, выпрыгивают запасы
    camera(lt, [[0, 760, 540, 1.1], [d, 1160, 540, 1.0]], { hand: 3 }, () => stockroom(t, lt));
    pill(t, A('forty', 15), 99, 520, 180, '40,000 CANS', { bg: '#c8312b', size: 54 }); pill(t, A('two', 15), 99, 1400, 180, '2,000 GALLONS', { bg: '#2f86d8', size: 54 });
    ['RICE', 'BEANS', 'OATS', 'PASTA', 'PEANUT BUTTER'].forEach((n, i) => pill(t, A(['rice', 'beans', 'oats', 'pasta', 'peanut'][i], 15), 99, 300 + i * 330, 880, n, { bg: ['#e8a91f', '#7a3a2a', '#c9a27a', '#e2622a', '#a0602a'][i], size: 40, rot: (i % 2 ? .04 : -.04) }));
  }, { tr: 'whip', dir: 1 });
  fx(A('lifetime', 15), 'hit', -3);
  shot(A('for', 15) - .15, (lt, d, t) => {   // «не год — целая жизнь»
    camera(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 540, 1.1]], { hand: 3, hits: [A('lifetime', 15) - (A('for', 15) - .15)] }, () => { stockroom(t, lt); hero(W / 2, 900, 80, { view: 'front', mood: t > A('lifetime', 15) ? 'happy' : 'neutral', armL: armTo(80, 'front', -1, [-150, -80 * 6]), armR: [.12, -.05], tint: ['#1a1d22', .15] }); });
    const strike = clamp((t - A('lifetime', 15) + .3) / .3); outlined('1 YEAR', W / 2, 200, 90, { alpha: 1 - strike * .5 }); if (strike > 0) { S.c.fillStyle = UI.hot; S.c.fillRect(W / 2 - 160, 196, 320 * strike, 10); }
    outlined('A LIFETIME', W / 2, 320, 110, { fill: UI.good, scale: spring(t, A('lifetime', 15), 3, .4) });
  }, { tr: 'cut' });
  // ================= 16. консервы 1865 =================
  fx(A('steamboat', 16), 'whoosh', -4, 1); fx(A('sank', 16), 'hit', -6); fx(A('opened', 16), 'clank', -4, .8);
  shot(A('canned', 16) - .2, (lt, d, t) => {   // пароход тонет в реке, банки уходят на дно
    camera(lt, [[0, W / 2, 500, 1.0], [d, W / 2, 620, 1.08]], { hand: 2 }, () => { bgGrad('#8aa0a8', '#c9c0a0'); sepia(.4);
      const wy = 560, sink = clamp((t - A('sank', 16) + .5) / 2.5); const r = S.c.createLinearGradient(0, wy, 0, H); r.addColorStop(0, '#5a6a50'); r.addColorStop(1, '#2a3020'); S.c.fillStyle = r; S.c.fillRect(-300, wy, W + 600, 700);
      S.c.save(); S.c.translate(900, wy - 40 + sink * 380); S.c.rotate(sink * .35); box(-420, -40, 840, 110, '#f0ece0'); box(-300, -150, 500, 110, '#e0d8c0'); for (const x of [-200, 60]) { box(x, -320, 50, 170, '#2a2a2a'); if (sink < .5) puff(t, t - (t % 1.4), x + 25, -330, { n: 8, color: '60,60,60', a: .4, g: -40, spread: 80 }); }
      S.c.save(); S.c.translate(440, 0); S.c.rotate(t * 1.4 * (1 - sink)); S.c.strokeStyle = '#7a3a2a'; S.c.lineWidth = 10; ell(0, 0, 90, 90); S.c.stroke(); for (let i = 0; i < 8; i++) { S.c.beginPath(); S.c.moveTo(0, 0); S.c.lineTo(Math.cos(i * .785) * 90, Math.sin(i * .785) * 90); S.c.stroke(); } S.c.restore(); S.c.restore();
      S.c.fillStyle = 'rgba(90,110,80,.55)'; S.c.fillRect(-300, wy, W + 600, 700); for (let i = 0; i < 12; i++) { const ph = (t * .5 + rnd(i, 3)) % 1; S.c.fillStyle = 'rgba(255,255,255,.4)'; ell(800 + rnd(i, 4) * 300, wy + 300 - ph * 300, 6, 6); S.c.fill(); } sepia(.3); });
    pill(t, A('1865', 16) || A('sank', 16), 99, 360, 180, '1865', { bg: '#7a5a3a', size: 70 });
  }, { tr: 'dip' });
  shot(A('in', 16) - .15, (lt, d, t) => {   // 1974: лаборатория, открывают банку — внутри всё цело
    camera(lt, [[0, W / 2, 560, 1.05], [d, W / 2, 540, 1.12]], { hand: 2 }, () => { bgGrad('#e4ecee', '#b9c6cc'); floor(780, '#9aa6ac'); box(200, 700, 1520, 80, '#e8eef0');
      const k = clamp((t - A('opened', 16)) / .8); can(W / 2, 700, 120, 230, '#7a5a3a', { lid: k < .5 }); if (k >= .5) { S.c.save(); S.c.translate(W / 2 + 60, 470 - k * 60); S.c.rotate(-.8 * k); S.c.fillStyle = '#c9ced4'; ell(0, 0, 120, 34); S.c.fill(); S.c.strokeStyle = '#6a7280'; S.c.lineWidth = 4; S.c.stroke(); S.c.restore(); S.c.fillStyle = '#c87a3a'; ell(W / 2, 470, 100, 26); S.c.fill(); }
      person(560, 780, 60, { ...OP, top: '#f4f4f4', topSh: '#d4d4d4' }, { armR: [1.2, .5], look: [6, 0], mood: k > .5 ? 'happy' : 'neutral' }); person(1360, 780, 60, { ...OP, top: '#f4f4f4', topSh: '#d4d4d4' }, { armL: [-1.2, -.5], look: [-6, 0], mood: k > .5 ? 'happy' : 'neutral' }); });
    pill(t, A('1974', 16) || A('in', 16), 99, 300, 180, '1974', { bg: '#2f6fb5', size: 60 }); pill(t, A('hundred', 16), 99, W / 2, 180, '100+ YEARS OLD', { bg: '#7a5a3a', size: 54 }); pill(t, A('safe', 16), 99, W / 2, 920, 'STILL SAFE', { bg: '#2f9e4f', size: 64 });
  }, { tr: 'whip', dir: 1 });
  // ================= 17. каникулы =================
  fx(A('vacation', 17), 'sparkle', 0); fx(A('vacation', 17), 'mus', .6);
  shot(A('so', 17) - .2, (lt, d, t) => {   // мороженое на завтрак — капает
    setCam({ x: 0, z: 0, y: 150, f: 1100 });
    camera(lt, [[0, W / 2, 520, 1.6], [d, W / 2, 500, 1.7]], { hand: 3 }, () => { aisleLit(t, { light: () => 0, amb: .85 }); const p = proj(0, 0, 330), R = cam.f * R0 / p[2], hd = [R * .3, -R * 4.6];
      hero(p[0], p[1], R, { view: 'front', mood: 'happy', armR: armTo(R, 'front', 1, [R * .9, -R * 3.0]), armL: armTo(R, 'front', -1, [-R * .2 + Math.sin(t * 5) * R * .2, -R * 4.4 + Math.abs(Math.sin(t * 5)) * R * .4]) });
      S.c.save(); S.c.translate(p[0] + R * .9, p[1] - R * 2.7); box(-R * .6, -R * .5, R * 1.2, R * .9, '#f4f1ea', { line: 3 }); S.c.fillStyle = '#c87a8a'; ell(0, -R * .5, R * .6, R * .2); S.c.fill(); S.c.fillStyle = '#c87a8a';
      for (let i = 0; i < 3; i++) { const ph = (t * .8 + i / 3) % 1; ell(-R * .4 + i * R * .4, -R * .1 + ph * R * 2, R * .05, R * .08); S.c.fill(); } S.c.restore(); });
    pill(t, A('ice', 17), 99, W / 2, 170, 'ICE CREAM FOR BREAKFAST', { bg: '#e07a9a', size: 52 });
  }, { tr: 'whip', dir: 1 });
  shot(A('you', 17, 1) - .15, (lt, d, t) => {   // спит на новом матрасе каждую ночь
    camera(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 560, 1.05]], { hand: 2 }, () => { bgGrad('#1a2030', '#0a0d14'); floor(820, '#14171c');
      for (let i = 0; i < 4; i++) box(200 + i * 400, 700, 340, 120, ['#e8e2f0', '#dfe8f0', '#f0e8e0', '#e0f0e8'][i], { line: 3, spec: .2 });
      S.c.save(); S.c.translate(1130, 690); S.c.rotate(-Math.PI / 2); hero(0, 0, 50, { view: 'side', facing: 1, mood: 'relieved', blink: 1, breath: Math.sin(t * 1.5) * .03, tint: ['#0a1020', .3] }); S.c.restore();
      for (let i = 0; i < 3; i++) { const ph = (t * .4 + i / 3) % 1; outlined('Z', 1050 + ph * 80, 520 - ph * 160, 40 + ph * 30, { alpha: Math.sin(ph * Math.PI), fill: '#9fc0ff', shadow: false }); } });
    pill(t, A('different', 17), 99, W / 2, 170, 'A DIFFERENT MATTRESS EVERY NIGHT', { bg: '#7a5aa0', size: 46 });
  }, { tr: 'whip', dir: 1 });
  fx(A('ride', 17), 'cart', 0); fx(A('speed', 17), 'whoosh', 0, .8);
  shot(A('you', 17, 2) - .15, (lt, d, t) => {   // катается на тележке по 12-му ряду на полной скорости
    setCam({ x: 0, z: -400 + lt * 700, y: 120, f: 1000 });
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.0]], { hand: 7, roll: Math.sin(lt * 3) * .02 }, () => { aisleLit(t, { light: () => 0, amb: .85, sign: 'AISLE 12' });
      const z = -400 + lt * 700 + 300 + Math.sin(lt * 2) * 30, p = proj(Math.sin(lt * 2.5) * 25, 0, z), R = cam.f * R0 / p[2], s = cam.f / p[2];
      S.c.save(); S.c.translate(p[0], p[1]); S.c.scale(s * 1.3, s * 1.3); S.c.strokeStyle = '#c9d0d8'; S.c.lineWidth = 2.5; S.c.strokeRect(-40, -80, 80, 50); for (let i = -36; i <= 36; i += 9) { S.c.beginPath(); S.c.moveTo(i, -80); S.c.lineTo(i, -30); S.c.stroke(); } S.c.fillStyle = '#111'; for (const x of [-30, 30]) { ell(x, -4, 5, 5); S.c.fill(); } S.c.restore();
      hero(p[0], p[1] - 70 * s * 1.3 * .55, R * .9, { view: 'back', mood: 'happy', armL: [-2.5, -.3], armR: [2.5, .3], vel: 600, scarfSwing: -.6 + Math.sin(t * 12) * .1 }); });
    for (let i = 0; i < 14; i++) { S.c.strokeStyle = 'rgba(255,255,255,.35)'; S.c.lineWidth = 3; const a = rnd(i, 3) * TAU, r = 500 + ((t * 2000 + i * 120) % 500); S.c.beginPath(); S.c.moveTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); S.c.lineTo(W / 2 + Math.cos(a) * (r + 90), H / 2 + Math.sin(a) * (r + 90)); S.c.stroke(); }
  }, { tr: 'whip', dir: 1 });
  // ================= 18. день 4: кран =================
  const t18 = A('on', 18) - 2.0; card(X, t18, 'DAY 4', 'WATER'); hudAt(t18 + .4, 'DAY 4'); noSubAt(t18, A('on', 18) - .05);
  fx(A('tap', 18), 'thud', -12); fx(A('coughs', 18), 'gurgle', 0); fx(A('spits', 18), 'gurgle', -2); fx(A('nothing', 18), 'drip', -6);
  shot(A('on', 18) - .1, (lt, d, t) => {   // крупно: рука крутит вентиль, кран кашляет воздухом
    camera(lt, [[0, 1000, 500, 1.05], [d, 1000, 500, 1.15]], { hand: 3, shakes: [A('coughs', 18) - A('on', 18), A('spits', 18) - A('on', 18)], shake: 6 }, () => {
      bgGrad('#2c3a44', '#1a232b'); S.c.fillStyle = '#3a2c22'; S.c.fillRect(-200, 740, W + 400, 60); S.c.fillStyle = '#2a2018'; S.c.fillRect(-200, 800, W + 400, 600);
      shade(() => { S.c.beginPath(); S.c.moveTo(300, 760); S.c.lineTo(1500, 760); S.c.quadraticCurveTo(1460, 1000, 900, 1010); S.c.quadraticCurveTo(340, 1000, 300, 760); S.c.closePath(); }, '#dfe6ea', { bbox: [300, 760, 1200, 250], spec: .4, line: 6 });
      box(860, 300, 80, 480, '#b8c2cc', { lx: -1, ly: 0, spec: .7 }); shade(() => { S.c.beginPath(); S.c.moveTo(880, 330); S.c.quadraticCurveTo(880, 200, 1080, 210); S.c.lineTo(1080, 290); S.c.quadraticCurveTo(960, 280, 960, 360); S.c.closePath(); }, '#b8c2cc', { bbox: [880, 200, 200, 160], spec: .7, line: 5 });
      const rot = smooth(clamp(lt / .5)) * 1.4; S.c.save(); S.c.translate(900, 260); S.c.rotate(rot); box(-90, -16, 180, 32, '#c62828', { spec: .5 }); S.c.restore(); mitten(900 + Math.cos(rot) * 60, 220 + Math.sin(rot) * 60, 1.0, rot - .4);
      for (const tc of [A('coughs', 18), A('spits', 18)]) { puff(t, tc, 1080, 300, { n: 14, spread: 220, color: '220,230,240', a: .45, dir: Math.PI / 2, cone: .8 }); for (let i = 0; i < 6; i++) { const b = ballistic(t, tc, [1080, 300], [(rnd(i, 3) - .5) * 300, 100 + rnd(i, 4) * 300], { g: 2600 }); if (t > tc && b.y < 790) { S.c.fillStyle = 'rgba(150,210,255,.9)'; ell(b.x, b.y, 6, 8); S.c.fill(); } } }
    });
  }, { tr: 'cut' });
  // ================= 19. насосы =================
  const t19 = A("here's", 19) - .2; fx(t19, 'whoosh', -4, .8);
  const waterCity = (t, lt, flow, o = {}) => {   // разрез: станция с насосом -> труба -> водонапорная башня -> дома
    bgGrad('#9ec4e0', '#d8e8ee'); floor(820, '#6a8a5a'); S.c.fillStyle = '#5a4030'; S.c.fillRect(-400, 860, W + 800, 400);
    box(140, 600, 300, 220, '#8a929c', { spec: .2 }); outlined('PUMP', 290, 560, 40, { fill: '#fff' });
    S.c.save(); S.c.translate(290, 720); S.c.rotate(t * 6 * flow); S.c.strokeStyle = '#2a2d33'; S.c.lineWidth = 10; for (let i = 0; i < 4; i++) { S.c.beginPath(); S.c.moveTo(0, 0); S.c.lineTo(Math.cos(i * 1.57) * 60, Math.sin(i * 1.57) * 60); S.c.stroke(); } S.c.restore();
    const pipe = [[440, 760], [960, 760], [960, 260]], pipe2 = [[1000, 260], [1000, 900], [1400, 900], [1400, 780], [1700, 900], [1700, 780]];
    S.c.strokeStyle = '#5a6470'; S.c.lineWidth = 26; S.c.lineJoin = 'round'; S.c.beginPath(); pipe.forEach((p, i) => i ? S.c.lineTo(...p) : S.c.moveTo(...p)); S.c.stroke(); S.c.beginPath(); [[1000, 260], [1000, 900], [1700, 900]].forEach((p, i) => i ? S.c.lineTo(...p) : S.c.moveTo(...p)); S.c.stroke();
    for (const x of [900, 1100]) box(x - 10, 260, 20, 560, '#6a7280', { line: 2 }); box(850, 150, 300, 200, '#c9ced4', { spec: .4 }); const lvl = o.level ?? 1; S.c.fillStyle = 'rgba(60,140,220,.7)'; S.c.fillRect(860, 340 - 180 * lvl, 280, 180 * lvl); outlined('WATER TOWER', 1000, 110, 40, { fill: '#fff' });
    for (const x of [1400, 1700]) { box(x - 110, 640, 220, 180, '#e0c8a0'); S.c.fillStyle = '#8a3a2a'; S.c.beginPath(); S.c.moveTo(x - 140, 640); S.c.lineTo(x, 520); S.c.lineTo(x + 140, 640); S.c.fill(); }
    if (flow > .05) { const pts = [...pipe, [960, 260]]; for (let i = 0; i < 18; i++) { const ph = (t * .6 * flow + i / 18) % 1, L = 520 + 500, d2 = ph * L, [x, y] = d2 < 520 ? [440 + d2, 760] : [960, 760 - (d2 - 520)]; glow(x, y, 26, '#8fd0ff', .9 * flow); }
      for (let i = 0; i < 14; i++) { const ph = (t * .8 * flow + i / 14) % 1, d2 = ph * 1340, [x, y] = d2 < 640 ? [1000, 260 + d2] : [1000 + (d2 - 640), 900]; glow(x, y, 22, '#8fd0ff', .9 * flow); } }
  };
  shot(t19, (lt, d, t) => { camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 520, 1.05]], { hand: 2 }, () => waterCity(t, lt, clamp((t - A('giant', 19)) / .5)));
    pill(t, A('pumps', 19), 99, 290, 440, 'ELECTRIC PUMPS', { bg: '#2f86d8', size: 42 }); pill(t, A('gravity', 19), 99, 1300, 300, 'GRAVITY', { bg: '#2f9e4f', size: 46, to: [1000, 600] }); }, { tr: 'dip' });
  const tGen = A('the', 19, 1) - .15; fx(tGen, 'buzz', -10, 3.5); fx(A('gone', 19) - .1, 'powerdown', -4);
  shot(tGen, (lt, d, t) => {   // резервный генератор: работает, стрелка топлива падает, глохнет
    const out = A('gone', 19) - tGen, run = lt < out ? 1 : clamp(1 - (lt - out) / .6);
    camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.1]], { hand: 2 + run * 2 }, () => { bgGrad('#3a3f48', '#1a1d22'); floor(820, '#2a2d33');
      const j = Math.sin(t * 60) * 3 * run; box(560 + j, 480, 700, 340, '#e8a91f', { spec: .3 }); box(620 + j, 540, 260, 200, '#2a2d33'); outlined('DIESEL', 1050 + j, 620, 56, { fill: '#20242c', stroke: '#e8a91f', shadow: false });
      if (run > .1) puff(t, t - (t % .5), 1300, 470, { n: 6, color: '70,70,70', a: .35 * run, g: -60, spread: 60 });
      S.c.save(); S.c.translate(960, 300); ell(0, 0, 130, 130); S.c.fillStyle = '#f4f1ea'; S.c.fill(); S.c.strokeStyle = '#20242c'; S.c.lineWidth = 8; S.c.stroke(); outlined('E', -90, 30, 40, { fill: '#c62828', shadow: false, stroke: '#fff' }); outlined('F', 90, 30, 40, { fill: '#2f9e4f', shadow: false, stroke: '#fff' });
      const a = lerp(.9, -.9, smooth(clamp(lt / out))) - Math.PI / 2; S.c.rotate(a + Math.PI / 2); S.c.strokeStyle = '#c62828'; S.c.lineWidth = 8; S.c.beginPath(); S.c.moveTo(0, 10); S.c.lineTo(0, -110); S.c.stroke(); S.c.restore(); });
    pill(t, A('generators', 19), 99, W / 2, 920, 'BACKUP GENERATOR', { bg: '#6a7484', size: 50 }); pill(t, A('gone', 19), 99, 1500, 300, 'EMPTY', { bg: '#c62828', size: 56 });
  }, { tr: 'whip', dir: 1 });
  // ================= 20. подсчёт воды =================
  fx(A("that's", 20) - .1, 'amb:dark');
  shot(A("that's", 20) - .2, (lt, d, t) => { camera(lt, [[0, W / 2, 560, 1.0], [d, W / 2 + 60, 540, 1.08]], { hand: 3 }, () => { stockroom(t, lt, { water: true }); hero(W / 2, 900, 80, { view: 'front', mood: 'neutral', armL: [-.5, -1.6], armR: [.5, 1.6], tint: ['#14161b', .15] }); });
    pill(t, A('two', 20), 99, W / 2, 170, '2,000 GALLONS', { bg: '#2f86d8', size: 60 }); }, { tr: 'cut' });
  for (let i = 0; i < 6; i++) fx(A('count', 20) + i * .18, 'tick', -8);
  shot(A('and', 20) - .15, (lt, d, t) => {   // пересчитывает в блокноте
    camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.06]], { hand: 2 }, () => { bgGrad('#2a2420', '#14110f'); S.c.save(); S.c.translate(W / 2, 540); S.c.rotate(-.05); box(-420, -280, 840, 560, '#f6f1e2', { line: 6 });
      S.c.strokeStyle = 'rgba(80,120,200,.35)'; S.c.lineWidth = 2; for (let y = -220; y < 260; y += 56) { S.c.beginPath(); S.c.moveTo(-380, y); S.c.lineTo(380, y); S.c.stroke(); }
      const lines = ['2,000 GAL', '÷ 2 GAL / DAY', '= 1,000 DAYS', '≈ 3 YEARS']; lines.forEach((l, i) => { const k = clamp((lt - .4 - i * .6) / .4); if (k <= 0) return; S.c.save(); S.c.beginPath(); S.c.rect(-380, -250 + i * 112, 760 * k, 110); S.c.clip(); S.c.font = 'italic 64px serif'; S.c.fillStyle = i === 3 ? '#c62828' : '#1a2a5a'; S.c.fillText(l, -340, -170 + i * 112); S.c.restore(); }); S.c.restore();
      mitten(W / 2 + 300 + Math.sin(t * 9) * 20, 700 + Math.cos(t * 7) * 10, 1.0, -.5); });
  }, { tr: 'whip', dir: 1 });
  fx(A('drinking', 20), 'drip', 0); fx(A('cooking', 20), 'sizzle', -10); fx(A('washing', 20), 'gurgle', -6);
  const uses = [['drinking', '#2f86d8'], ['cooking', '#e2622a'], ['washing', '#3c8a3a']];
  uses.forEach(([wd, col], i) => shot(A(wd, 20) - .1, (lt, d, t) => {
    camera(lt, [[0, W / 2, 540, 1.1], [d, W / 2, 540, 1.0]], { hand: 3 }, () => { bgGrad(shadeC(col, -.6), shadeC(col, -.85)); floor(820, shadeC(col, -.75));
      if (i === 0) { shade(() => { S.c.beginPath(); S.c.moveTo(820, 380); S.c.lineTo(1100, 380); S.c.lineTo(1070, 800); S.c.lineTo(850, 800); S.c.closePath(); }, '#cfe8ff', { bbox: [820, 380, 280, 420], spec: .6, line: 5 }); S.c.fillStyle = 'rgba(60,150,230,.6)'; const lv = 450 + lt * 120; S.c.fillRect(840, lv, 240, 790 - lv); }
      else if (i === 1) { box(700, 560, 520, 240, '#5a6470', { spec: .5 }); S.c.fillStyle = '#3a3f48'; ell(960, 560, 260, 40); S.c.fill(); fire(t, 960, 850, 400, 120, { seed: 3, smoke: false, n: 6 }); for (let k = 0; k < 4; k++) puff(t, t - ((t + k * .4) % 1.6), 900 + k * 40, 540, { n: 5, color: '230,235,240', a: .35, g: -80, spread: 40, life: 1.6 }); }
      else { box(760, 600, 400, 220, '#b8c2cc', { spec: .4 }); S.c.fillStyle = 'rgba(60,150,230,.6)'; ell(960, 610, 190, 30); S.c.fill(); mitten(880 + Math.sin(t * 10) * 30, 560, 1.0, .3); mitten(1040 - Math.sin(t * 10) * 30, 560, 1.0, -.3); puff(t, t - (t % .5), 960, 600, { n: 8, color: '200,230,255', a: .5, spread: 200, g: 300, life: .5 }); }
    }); pill(t, A(wd, 20), 99, W / 2, 170, wd.toUpperCase(), { bg: col, size: 60 });
  }, { tr: 'whip', dir: 1 }));
  fx(A('two', 20, 1) - .1, 'pop', 0);
  shot(A('a', 20, 0) - .15, (lt, d, t) => {   // человек = 2 галлона в день
    camera(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 560, 1.05]], { hand: 2 }, () => { bgGrad('#1a2234', '#0c111c'); floor(860, '#0e1218'); hero(700, 860, 80, { view: 'front', mood: 'neutral' });
      for (let i = 0; i < 2; i++) { const k = spring(t, A('two', 20, 1) + i * .2, 3, .4); S.c.save(); S.c.translate(1150 + i * 260, 860); S.c.scale(k, k); shade(() => { S.c.beginPath(); S.c.roundRect(-90, -300, 180, 300, 30); }, '#cfe8ff', { bbox: [-90, -300, 180, 300], spec: .5, line: 5 }); S.c.fillStyle = 'rgba(60,150,230,.55)'; S.c.fillRect(-84, -230, 168, 224); box(-30, -350, 60, 50, '#2f86d8'); S.c.restore(); } });
    pill(t, A('day', 20), 99, 1280, 300, '2 GALLONS / DAY', { bg: '#2f86d8', size: 52 });
  }, { tr: 'whip', dir: 1 });
  for (let i = 0; i < 12; i++) fx(A('three', 20) - .3 + i * .1, 'tick', -8); fx(A('three', 20) + .3, 'hit', -4);
  shot(A('two', 20, 2) - .15, (lt, d, t) => {   // штабель воды тает, календарь летит — 3 года
    camera(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 560, 1.08]], { hand: 2 }, () => { bgGrad('#1a2234', '#0c111c'); floor(860, '#0e1218');
      const left = 1 - clamp((lt - .4) / 2.2); for (let r = 0; r < 8; r++) for (let q = 0; q < 10; q++) { if ((r * 10 + q) / 80 > left) continue; S.c.fillStyle = 'rgba(150,200,235,.8)'; rr(400 + q * 70, 860 - (r + 1) * 70, 60, 64, 8); S.c.fill(); S.c.fillStyle = '#2f86d8'; S.c.fillRect(400 + q * 70, 860 - (r + 1) * 70 + 28, 60, 10); }
      const yrs = clamp((lt - .4) / 2.2) * 3; box(1300, 300, 300, 340, '#f4f1ea'); S.c.fillStyle = '#c62828'; S.c.fillRect(1300, 300, 300, 70); outlined('YEAR ' + Math.max(1, Math.ceil(yrs)), 1450, 500, 70, { fill: '#20242c', stroke: '#fff', shadow: false }); });
    outlined('3 YEARS', W / 2, 160, 120, { fill: UI.hot, scale: spring(t, A('three', 20), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  shot(A('if', 20) - .15, (lt, d, t) => {   // «если ничего не случится» — лицо тревожное, свет фонаря
    setCam({ x: 0, z: 0, y: 150, f: 1100 }); camera(lt, [[0, W / 2, 520, 1.7], [d, W / 2, 510, 1.9]], { hand: 3 }, () => { aisleLit(t, { light: () => 0, amb: .75 }); const p = proj(0, 0, 330), R = cam.f * R0 / p[2];
      const h = hero(p[0], p[1], R, { view: 'front', mood: 'worried', lamp: true, sweat: true, look: [4, 2], tint: ['#060a1c', .4] }); darkness(.85, [{ x: h.head[0], y: h.head[1] + R * 1.5, r: R * 6, a: .9 }]); glow(h.lamp[0], h.lamp[1], R * 1.6, '#fff2c0', .9); });
  }, { tr: 'cut' });
  // ================= 21. стук в дверь =================
  const t21 = A('that', 21) - .3, knocks = [0, 1, 2].map(i => A('three', 21) + .5 + i * .55); fx(t21, 'amb:dark'); fx(t21, 'mus', .15); knocks.forEach(k => fx(k, 'knock', 0)); fx(knocks[2] + .3, 'heartbeat', 0);
  const dockIn = (t, lt, o = {}) => {   // погрузочная изнутри ночью: рольставня, полоска света под ней
    bgGrad('#0e1118', '#06070a'); floor(860, '#0c0e12');
    const sh = knocks.reduce((s, k) => s + wobble(t, k, 10, 8), 0) * 10; box(560, 160 + sh * .2, 800, 700, '#4a525c', { spec: .1 }); S.c.strokeStyle = 'rgba(0,0,0,.35)'; S.c.lineWidth = 4; for (let y = 190; y < 860; y += 34) { S.c.beginPath(); S.c.moveTo(560, y + sh * .2); S.c.lineTo(1360, y + sh * .2); S.c.stroke(); }
    if (o.under) { const g = S.c.createLinearGradient(0, 855, 0, 960); g.addColorStop(0, `rgba(255,230,170,${o.under})`); g.addColorStop(1, 'rgba(255,230,170,0)'); S.c.fillStyle = g; S.c.fillRect(560, 855, 800, 110); }
    knocks.forEach(k => puff(t, k, 960, 300 + rnd(k, 2) * 200, { n: 8, color: '150,140,130', a: .3, g: 200, spread: 120 }));
  };
  shot(t21, (lt, d, t) => {
    camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.15]], { hand: 3, shakes: knocks.map(k => k - t21), shake: 7 }, () => { dockIn(t, lt, { under: .2 }); const h = hero(1560, 900, 76, { view: 'side', facing: -1, mood: t > knocks[0] ? 'scared' : 'neutral', lamp: true, beam: Math.PI + .15, beamLen: 900, tint: ['#060a1c', .3], rim: { c: '#ffe7a0', a: .6, dir: [1, 0] } });
      darkness(.8, [{ cone: [h.lamp[0], h.lamp[1], Math.PI + .15, 1100, .3], a: .9 }, { x: 1560, y: 650, r: 420, a: .8 }]); });
    pill(t, A('three', 21), 99, W / 2, 170, 'KNOCK. KNOCK. KNOCK.', { bg: '#3a4a6a', size: 54, rot: wobble(t, knocks[2], 6, 5) * .1 });
  }, { tr: 'dip' });
  shot(A('you', 21) - .15, (lt, d, t) => {   // с банкой фасоли как с оружием
    setCam({ x: 0, z: 0, y: 150, f: 1100 }); camera(lt, [[0, W / 2, 540, 1.5], [d, W / 2, 520, 1.65]], { hand: 4 }, () => { dockIn(t, lt); const R = 120, X0 = W / 2, Y0 = 1350;
      const h = hero(X0, Y0, R, { view: 'front', mood: 'scared', sweat: true, lamp: true, armR: armTo(R, 'front', 1, [R * 1.6, -R * 6.2 + Math.sin(t * 7) * 6]), armL: [-.4, .4], tint: ['#060a1c', .35] });
      can(X0 + R * 1.65, Y0 - R * 5.8 + Math.sin(t * 7) * 6, R * .32, R * .7, '#7a3a2a'); darkness(.8, [{ x: h.head[0], y: h.head[1] + R, r: R * 7, a: .9 }]); });
    pill(t, A('weapon', 21), 99, W / 2, 170, 'A CAN OF BEANS', { bg: '#7a3a2a', size: 54 });
  }, { tr: 'cut' });
  // ================= 22. Марта за дверью =================
  fx(A('i', 22) - .1, 'amb:night');
  shot(A('i', 22) - .2, (lt, d, t) => {   // снаружи: у ворот склада пожилая женщина с тростью, блокнотом и ведром
    camera(lt, [[0, W / 2, 560, 1.0], [d, W / 2 + 40, 540, 1.1]], { hand: 3 }, () => { S.c.save(); S.c.translate(-600, -260); sky(t, {}); S.c.restore(); box(-100, 150, 2200, 700, '#3a3f48', { spec: 0 });
      box(560, 200, 800, 650, '#5a6470', { spec: .1 }); S.c.strokeStyle = 'rgba(0,0,0,.3)'; S.c.lineWidth = 4; for (let y = 230; y < 850; y += 34) { S.c.beginPath(); S.c.moveTo(560, y); S.c.lineTo(1360, y); S.c.stroke(); } floor(850, '#14161c');
      const lx = 1000 + Math.sin(t * .8) * 30; glow(lx, 560, 220, '#ffe7a0', .4); marta(1200, 900, 66, { look: [-6, 0], armL: [-1.1, -1.0], bucket: true, talk: mTalk(t) }); });
  }, { tr: 'whip', dir: -1 });
  shot(A('my', 22) - .15, (lt, d, t) => { camera(lt, [[0, W / 2, 520, 1.0], [d, W / 2, 500, 1.08]], { hand: 3 }, () => { bgGrad('#141822', '#07090e'); glow(W / 2, 600, 600, '#ffe7a0', .15); marta(W / 2, 1420, 170, { mood: 'neutral', look: [0, 0], armL: [-.4, .2], talk: mTalk(t) }); });
    pill(t, A('marta', 22), 99, W / 2 + 380, 300, 'MARTA, 67', { bg: '#7a5aa0', size: 60 }); pill(t, A('street', 22), 99, W / 2 - 380, 300, 'ACROSS THE STREET', { bg: '#3a4a6a', size: 42 });
  }, { tr: 'cut' });
  fx(A('pumps', 22), 'buzz', -12, 2.5);
  shot(A('i', 22, 3) - .15, (lt, d, t) => {   // она 31 год работала на водоканале
    camera(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 520, 1.06]], { hand: 2 }, () => { waterCity(t, lt, 1); sepia(.25); marta(560, 820, 50, { look: [6, 0], armR: [1.4, .8], talk: mTalk(t) }); });
    pill(t, A('thirty', 22), 99, W / 2, 170, '31 YEARS AT THE WATER PLANT', { bg: '#2f86d8', size: 50 });
  }, { tr: 'whip', dir: 1 });
  shot(A('and', 22) - .15, (lt, d, t) => {   // «ты потратишь каждую каплю» — показывает на дверь тростью
    camera(lt, [[0, W / 2, 520, 1.0], [d, W / 2, 500, 1.12]], { hand: 3, hits: [A('drop', 22) - A('and', 22) + .15] }, () => { bgGrad('#141822', '#07090e'); marta(W / 2 - 100, 1420, 170, { mood: 'determined', look: [6, 0], armR: [2.0, .3], talk: mTalk(t) });
      const ph = (t * 1.2) % 1; S.c.fillStyle = 'rgba(140,200,255,.9)'; ell(W / 2 + 500, 200 + ph * 700, 22, 30); S.c.fill(); });
    pill(t, A('drop', 22), 99, W / 2 + 420, 300, 'EVERY DROP', { bg: '#2f86d8', size: 56 });
  }, { tr: 'cut' });
  // ================= 23. не открыл, думал до утра =================
  for (let i = 0; i < 8; i++) fx(A('think', 23) + i * .2, 'tick', -12);
  shot(A('you', 23) - .2, (lt, d, t) => {   // сидит спиной к двери всю ночь; полоска света под дверью меняется к рассвету
    const dawn = clamp((t - A('think', 23)) / 2.2);
    camera(lt, [[0, W / 2, 560, 1.05], [d, W / 2, 560, 1.0]], { hand: 2 }, () => { dockIn(t, lt, { under: lerp(.15, .8, dawn) }); const h = hero(960, 900, 70, { view: 'front', mood: 'tired', lamp: false, legL: [-1.3, 1.6], legR: [1.3, -1.6], lift: -0, armL: [-.6, -1.4], armR: [.6, 1.4], tint: ['#060a1c', .4 * (1 - dawn)] });
      darkness(lerp(.85, .35, dawn), [{ x: 960, y: 900, r: 600, a: .4 + dawn * .5 }], dawn > .5 ? '40,30,20' : '4,7,18'); });
    const m = Math.floor(keys(t, [[A('think', 23), 0], [A('think', 23) + 2.2, 6 * 60]], smooth)); outlined(`${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} AM`, W / 2, 170, 70, { fill: dawn > .7 ? UI.key : '#fff' });
  }, { tr: 'dip' });
  // ================= 24. вопрос зрителю =================
  const t24 = A('so', 24) - .2; fx(t24, 'riser', -4, 1.5); fx(A('door', 24), 'hit', -4); fx(A('comments', 24), 'pop', 0); fx(t24, 'mus', .5);
  shot(t24, (lt, d, t) => {
    bgGrad('#0c1020', '#05070d'); camera(lt, [[0, W / 2, 540, 1.05], [d, W / 2, 540, 1.0]], { hand: 2 }, () => { box(760, 220, 400, 620, '#5a6470', { spec: .1 }); S.c.strokeStyle = 'rgba(0,0,0,.3)'; S.c.lineWidth = 4; for (let y = 250; y < 840; y += 34) { S.c.beginPath(); S.c.moveTo(760, y); S.c.lineTo(1160, y); S.c.stroke(); }
      glow(960, 860, 400, '#ffe7a0', .25 + .1 * Math.sin(t * 2)); hero(500, 860, 60, { view: 'side', facing: 1, mood: 'worried', tint: ['#060a1c', .3] }); marta(1420, 860, 58, { look: [-6, 0] }); });
    outlined('DO YOU OPEN THE DOOR?', W / 2, 140, 84, { fill: '#fff', scale: spring(t, A('door', 24) - .6, 3, .4) });
    pill(t, A('door', 24), 99, 640, 960, 'OPEN', { bg: '#2f9e4f', size: 64, rot: -.04 }); pill(t, A('door', 24) + .2, 99, 1280, 960, 'KEEP IT SHUT', { bg: '#c62828', size: 64, rot: .04 });
    if (t > A('comments', 24)) outlined('💬 WRITE IT IN THE COMMENTS', W / 2, 260, 50, { fill: UI.key, scale: spring(t, A('comments', 24), 3, .4) });
  }, { tr: 'dip', out: 'dip' });
}
