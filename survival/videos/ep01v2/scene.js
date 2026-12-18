// Эпизод 1 v2 «What If the Power Went Out for 10 Years?» — первые 2 минуты на новом движке engine2.
// Правила (как в Born Wild): смена плана каждые 2–4 с, в каждом плане действие, камера живая, физика (падение, отскок, осколки),
// свет и материалы, звук на каждое событие. Тайминги — из words.json (Whisper по озвучке).
import { S, TAU, clamp, lerp, inv, smooth, eIO, eOut, keys, rnd, fbm1, noise1, spring, wobble, ballistic, impactsOf, blink, ell, rr, mixC, rgba, shadeC, offscreen } from '../../engine2/core.js';
import { shade, glow, contactShadow, puff, motes, beam, darkness, fire, fireFlicker, sparks, shards, stars, aurora, snow, finish, camera, layer, scenes } from '../../engine2/fx.js';
import { drawAisle, shelfTex, setCam, cam, proj, AISLE } from '../../engine2/store3d.js';
import { hero, armTo, handPos } from '../../engine2/hero.js';
import { sky, skyline, storefront, parking, car, lampPost, cartSide, GY } from '../../engine2/outdoor.js';
import { spaceBg, sun, cme, earth, magneto, pylon, wires } from '../../engine2/space.js';
import { outlined, pill, countUp, fmt, hudDay, subtitles, chunkWords, UI } from '../../engine2/ui.js';
import { drawStick } from '../../styles/stick/stickman.js';
import { buildPart2 } from './part2.js';
import { buildPart3 } from './part3.js';
import { buildPart4 } from './part4.js';

const { W, H } = S;
let WD, WORDS, DUR, TX = {}, SFX = [], HUDS = [], NOSUB = [];
// время слова: w('luckiest', 0) — начало первого такого слова в абзаце 0
const nw = s => s.toLowerCase().replace(/[^a-z0-9']/g, '');
let IT = false, PARAS = null;   // ?lang=it: итальянская дорожка, время слова — по доле его позиции в EN-абзаце
const w = (word, p, n = 0) => {
  if (!IT) { const m = WORDS.filter(x => x.p === p && nw(x.w) === word); return m[n] ? m[n].s : (console.log('no word ' + word + ' ' + p), 0); }
  const ws = WORDS.filter(x => x.p === p); if (!ws.length) return 0;
  const toks = PARAS[p].split(/\s+/).map(nw); let k = -1, c = 0; for (let i = 0; i < toks.length; i++) if (toks[i] === word) { if (c === n) { k = i; break; } c++; }
  if (k < 0) { console.log('no word ' + word + ' ' + p); return ws[0].s; }
  return ws[Math.min(ws.length - 1, Math.round(k * ws.length / toks.length))].s;
};
const fx = (t, kind, g, arg) => SFX.push(arg !== undefined ? [t, kind, g ?? 0, arg] : [t, kind, g ?? 0]);
export const R0 = 27;   // радиус головы героя, см

// ---------- реквизит ----------
export function can(x, y, r, h, col, { lid = true, dent = 0 } = {}) {   // банка: цилиндр с объёмом, этикетка, обод, блик
  const c = S.c; contactShadow(x, y + 2, r * 2.4, 0, .45);
  const body = () => { c.beginPath(); c.moveTo(x - r, y - h); c.lineTo(x - r, y); c.ellipse(x, y, r, r * .28, 0, Math.PI, 0, true); c.lineTo(x + r, y - h); c.closePath(); };
  shade(body, '#c9ced6', { bbox: [x - r, y - h, r * 2, h], lx: -1, ly: 0, light: .55, dark: -.55, spec: .5, line: Math.max(1.5, r * .06) });
  c.save(); body(); c.clip(); const lg = c.createLinearGradient(x - r, 0, x + r, 0); lg.addColorStop(0, shadeC(col, -.45)); lg.addColorStop(.32, shadeC(col, .2)); lg.addColorStop(1, shadeC(col, -.6));
  c.fillStyle = lg; c.fillRect(x - r, y - h * .82, r * 2, h * .62); c.fillStyle = 'rgba(255,245,220,.85)'; ell(x - r * .05, y - h * .52, r * .45, h * .13); c.fill(); c.restore();
  if (lid) { c.fillStyle = '#e8ecf0'; ell(x, y - h, r, r * .28); c.fill(); c.strokeStyle = '#6a7280'; c.lineWidth = Math.max(1, r * .05); c.stroke(); ell(x, y - h, r * .78, r * .2); c.stroke(); }
}
export const CANCOL = ['#c8312b', '#2f6fb5', '#e8a91f', '#3c8a3a', '#e2622a', '#7b2f86'];
export function mitten(x, y, s, rot = 0, col = '#f4f8f9') {   // крупная варежка героя (крупные планы рук)
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  shade(() => { c.beginPath(); c.ellipse(0, 0, 60, 74, 0, 0, TAU); }, col, { bbox: [-60, -74, 120, 148], line: 6, lineC: '#16181d', spec: .2 });
  shade(() => { c.beginPath(); c.ellipse(-52, -20, 22, 36, .5, 0, TAU); }, col, { bbox: [-74, -56, 44, 72], line: 6, lineC: '#16181d', spec: 0 });
  c.fillStyle = '#2f6468'; c.strokeStyle = '#16181d'; c.lineWidth = 6; rr(-56, 60, 112, 70, 14); c.fill(); c.stroke(); c.restore();
}
export function lamp3(x, y, s, on = 1) {   // светильник крупно (взрыв лампы)
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#2a2f38'; rr(-420, -40, 840, 80, 10); c.fill(); c.fillStyle = mixC('#3a404a', '#f8fcff', on); rr(-400, -10, 800, 44, 8); c.fill();
  c.strokeStyle = '#11141a'; c.lineWidth = 6; c.stroke(); for (let i = -3; i <= 3; i++) { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(i * 110 - 2, -10, 4, 44); } c.restore();
  if (on > .02) glow(x, y + 20 * s, 700 * s, '#eaf4ff', .55 * on);
}
export function phone(x, y, s, rot, screenFn) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = '#111318'; rr(-110, -200, 220, 400, 30); c.fill(); c.strokeStyle = '#3a3f48'; c.lineWidth = 5; c.stroke();
  c.save(); rr(-98, -186, 196, 372, 20); c.clip(); c.translate(-98, -186); screenFn && screenFn(196, 372); c.restore();
  c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(-98, -186); c.lineTo(30, -186); c.lineTo(-98, 60); c.fill(); c.restore();
}
export function extra(x, y, R, seed, o = {}) {   // люди на парковке (силуэты в свете сияния) с поднятыми телефонами
  const t = S.t, up = o.phone ? 1 : 0, sway = Math.sin(t * 1.3 + seed) * .05;
  contactShadow(x, y, R * 2.4, 0, .5);
  drawStick(S.c, x, y, R, { outfit: { skin: '#cfd6dc', top: ['#5a4a7a', '#7a3a3a', '#3a5a7a', '#6a6a3a'][seed % 4], topSh: '#2a2a3a', shoes: '#222', hair: '#2a2420', kind: 'jacket' },
    armR: up ? [2.6 + sway, .5] : [.15, 0], armL: up ? [-2.5 - sway, -.6] : [-.15, 0], mood: 'happy', look: [0, -6], blink: blink(t, seed + 5) });
  if (up) { const hx = x + R * .1, hy = y - R * 7.2; S.c.fillStyle = '#111'; rr(hx - R * .35, hy - R * .55, R * .7, R * 1.1, R * .12); S.c.fill(); S.c.fillStyle = 'rgba(120,255,180,.85)'; rr(hx - R * .28, hy - R * .45, R * .56, R * .9, R * .08); S.c.fill(); glow(hx, hy, R * 2, '#80ffb0', .35); }
}
export function clock(x, y, r, hh, mm) {
  const c = S.c; contactShadow(x, y + r * 1.1, r * 1.6, 30, .3);
  shade(() => ell(x, y, r, r), '#f2efe6', { bbox: [x - r, y - r, r * 2, r * 2], line: r * .08, lineC: '#1a1d24', spec: .35 });
  c.strokeStyle = '#1a1d24'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.lineWidth = i % 3 ? r * .02 : r * .045; c.beginPath(); c.moveTo(x + Math.sin(a) * r * .78, y - Math.cos(a) * r * .78); c.lineTo(x + Math.sin(a) * r * .9, y - Math.cos(a) * r * .9); c.stroke(); }
  const hand = (a, l, wd) => { c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); c.stroke(); };
  hand((hh % 12 + mm / 60) / 12 * TAU, r * .5, r * .07); hand(mm / 60 * TAU, r * .75, r * .045); c.fillStyle = '#c62828'; ell(x, y, r * .06, r * .06); c.fill();
}
// туман дыхания (пар) — холод
export function breath(t, x, y, s, seed = 1) { for (let k = 0; k < 3; k++) { const ph = ((t * .55 + k / 3 + seed) % 1); puff(t, t - ph * 1.6, x, y, { n: 6, spread: 60 * s, up: .3, life: 1.6, size: 16 * s, color: '235,240,250', a: .35, drag: 1.5, g: -10, seed: seed * 7 + k, dir: Math.PI / 2 - .4, cone: .6 }); } }

// ---------- сцены ----------
// стандартные виды магазина: свет ламп (1 — горит), полки
export const aisleLit = (t, o = {}) => drawAisle(t, { tex: TX.L, texR: TX.R, light: o.light || (() => 1), amb: o.amb ?? .15, fridge: o.fridge ?? 1, sign: { z: 900, text: o.sign || 'CANNED GOODS' } });
export const heroAt = (X, Z, o = {}) => { const p = proj(X, 0, Z); if (p[2] < 20) return null; return hero(p[0], p[1], cam.f * R0 / p[2], o); };

const SHOTS = [];
const shot = (t0, fn, o) => SHOTS.push([t0, fn, o]);
export const hudAt = (t, label) => HUDS.push([t, label]);
export const noSubAt = (a, b) => NOSUB.push([a, b]);

function build() {
  SFX = []; HUDS = []; NOSUB = []; SHOTS.length = 0;
  const A = (wd, p, n) => w(wd, p, n);
  // ===== 0. ХУК: тьма, луч фонаря шарит по полкам, сверху падает банка — герой вздрагивает =====
  const hookCam = lt => setCam({ x: 105, z: 400 + lt * 14, y: 135, yaw: -Math.PI / 2, f: 820 });
  hookCam(0); const cs0 = proj(-114, 152, 330), cFloor = proj(-75, 0, 330)[1], cSc = cam.f / 200, CANV = [190 * cSc / 4, -170 * cSc / 4], CANO = { groundY: cFloor, bounce: .38, spin: 9, g: 3600 };
  const canHit = impactsOf(.25, [cs0[0], cs0[1]], CANV, CANO);
  fx(0, 'hit', 0); fx(0, 'amb:dark'); fx(0, 'mus', .35); canHit.forEach(([tt, v], i) => fx(tt, 'clank', -2 - i * 5, 1 + i * .05)); fx(canHit[0] ? canHit[0][0] + .05 : .6, 'heartbeat', -2);
  const tJump = canHit[0] ? canHit[0][0] - .25 : .55;
  shot(0, (lt, d, t) => {
    hookCam(lt);
    camera(lt, [[0, W / 2, H / 2, 1.08], [d, W / 2, H / 2, 1.0]], { hand: 6, shakes: [tJump + .25] }, () => {
      aisleLit(t, { light: () => 0, amb: .75, fridge: .1 });
      const p = proj(-45, 0, 400 + lt * 14 + 60), R = cam.f * R0 / p[2], jump = Math.max(0, Math.sin(clamp((lt - tJump) / .4) * Math.PI)) * R * .55;
      const sweep = keys(lt, [[0, -.05], [tJump - .1, .25], [tJump + .15, .42], [2.9, .3]]);
      const h = hero(p[0], p[1], R, { view: 'side', facing: -1, mood: lt > tJump ? 'scared' : 'worried', lamp: true, beam: Math.PI + sweep, beamLen: R * 26, beamHalf: .22, lift: jump, tint: ['#060a1c', .4], rim: { c: '#ffe7a0', a: .5, dir: [1, 0] }, armL: lt > tJump ? [-.9, -1.2] : null, armR: lt > tJump ? [.6, 1.3] : null });
      const b = ballistic(lt, .25, [cs0[0], cs0[1]], CANV, CANO), r = 8 * cSc;
      S.c.save(); S.c.translate(b.x, b.y - r * 1.1); S.c.rotate(b.rot); can(0, r * 1.1, r, r * 2.2, '#c8312b'); S.c.restore();
      if (canHit[0] && lt > canHit[0][0]) puff(lt, canHit[0][0], b.x, cFloor, { n: 10, spread: 120, color: '150,140,130', a: .3 });
      darkness(.92, [{ cone: [h.lamp[0], h.lamp[1], Math.PI + sweep, R * 30, .26], a: .97 }, { x: h.head[0], y: h.head[1] + R * 2, r: R * 4.5, a: .5 }]);
    });
  });
  // ===== 1. «самый везучий»: крупно, улыбка расползается =====
  shot(A('luckiest', 0) - .1, (lt, d, t) => {
    setCam({ x: 0, z: 0, y: 150, f: 1100 });
    camera(lt, [[0, W / 2, 560, 1.7], [d, W / 2, 540, 1.85]], { hand: 5 }, () => {
      aisleLit(t, { light: () => 0, amb: .75, fridge: .1 }); const p = proj(0, 0, 330), R = cam.f * R0 / p[2];
      const h = hero(p[0], p[1], R, { view: 'front', mood: lt < .4 ? 'neutral' : 'happy', lamp: true, look: [0, 2], tint: ['#060a1c', .4], rim: { c: '#9fc0ff', a: .35, dir: [-1, -.2] } });
      darkness(.86, [{ x: h.head[0], y: h.head[1] + R * 1.5, r: R * 6, a: .9 }]);
      glow(h.lamp[0], h.lamp[1], R * 1.6, '#fff2c0', .9);
    });
    outlined('LUCKIEST PERSON ALIVE?', W / 2, 150, 76, { fill: UI.key, scale: spring(t, A('luckiest', 0), 3, .4), rot: -.02 });
  });
  // ===== 2. «заперт в супермаркете»: фасад ночью, двери на цепи, внутри бродит огонёк фонаря =====
  fx(A('locked', 0), 'chain', -3); fx(A('locked', 0), 'amb:night');
  shot(A('locked', 0) - .2, (lt, d, t) => {
    camera(lt, [[0, 1920, 560, 1.15], [d, 1920, 600, .98]], { hand: 4 }, v => {
      layer(v, .1, [1920, 560], () => sky(t, {})); layer(v, .35, [1920, 560], () => skyline(t, { cityLights: 0 }));
      storefront(t, { lit: 0, sign: 0, chain: true, tint: ['#0a1230', .35] });
      const lx = 1920 + Math.sin(lt * 1.3) * 180, ly = 640 + Math.sin(lt * 2.1) * 15; S.c.save(); S.c.beginPath(); S.c.rect(1640, 500, 560, 300); S.c.clip(); glow(lx, ly, 160, '#fff0b0', .8); glow(lx, ly, 30, '#ffffff', 1); S.c.restore();
      parking(t, { refl: () => sky(t, {}), reflA: .2 }); car(t, 900, 980, 520, '#7a2f2a'); car(t, 2900, 1010, 560, '#2f4f6a');
    });
  }, { tr: 'whip', dir: -1 });
  // ===== 3. «40 000 банок»: рывок камеры по проходу, счётчик набегает =====
  for (let i = 0; i < 10; i++) fx(A('forty', 0) + i * .12, 'tick', -8);
  fx(A('forty', 0), 'whoosh', 0, .9); fx(A('cans', 0) + .2, 'pop', 0);
  shot(A('forty', 0) - .15, (lt, d, t) => {
    setCam({ x: 0, z: -100 + eOut(lt / d) * 1700, y: 140, f: 1000, pitch: 40 });
    camera(lt, [[0, W / 2, H / 2, 1.05], [d, W / 2, H / 2, 1.0]], { hand: 4 }, () => {
      const h = aisleLit(t, { light: i => .55, amb: .1 });
      motes(t, 0, 0, W, H, { n: 50, a: .25 });
    });
    const n = countUp(t, A('forty', 0), A('food', 0), 0, 40000);
    outlined(fmt(n), W / 2, 420, 220, { fill: UI.key, sw: .1, scale: 1 + .05 * wobble(t, A('food', 0), 4, 6) });
    outlined('CANS OF FOOD', W / 2, 580, 80, { scale: spring(t, A('cans', 0), 3, .4) });
  }, { tr: 'whip', dir: 1 });
  // ===== 4. «всё твоё»: герой за пирамидой банок, руки вверх =====
  fx(A('all', 0), 'hit', -4); fx(A('all', 0) + .05, 'sparkle', 0);
  shot(A('all', 0) - .15, (lt, d, t) => {
    setCam({ x: 0, z: 200, y: 150, f: 1150 });
    camera(lt, [[0, W / 2, 600, 1.0], [d, W / 2, 620, 1.08]], { hand: 4, hits: [A('yours', 0) - A('all', 0) + .15] }, () => {
      aisleLit(t, { light: () => .6, amb: .1 });
      const p = proj(0, 0, 520), R = cam.f * R0 / p[2], up = spring(lt, .1, 2.6, .4);
      const hy = -R * 6.2 * up - R * 3 * (1 - up);
      hero(p[0], p[1], R, { view: 'front', mood: 'happy', lamp: true, armL: armTo(R, 'front', -1, [-R * 2.2, hy]), armR: armTo(R, 'front', 1, [R * 2.2, hy]), lift: Math.max(0, Math.sin(clamp((lt - .1) / .45) * Math.PI)) * R * .5 });
      const q = proj(0, 0, 470), s = cam.f / q[2];
      for (let row = 0; row < 4; row++) for (let i = 0; i < 6 - row; i++) can(q[0] + (i - (5 - row) / 2) * 23 * s, q[1] - row * 21 * s, 11 * s, 20 * s, CANCOL[(row * 3 + i) % 6]);
    });
    outlined('ALL YOURS', W / 2, 160, 110, { fill: UI.good, scale: spring(t, A('yours', 0), 3, .35) });
  }, { tr: 'flash' });

  // ===== 5. «ты ошибаешься»: улыбка сползает =====
  fx(A('wrong', 1), 'hit', -6); fx(A('wrong', 1), 'mus', .5);
  shot(A('wrong', 1) - .3, (lt, d, t) => {
    setCam({ x: 0, z: 0, y: 150, f: 1100 });
    const z = 1.6 + eOut(clamp(lt / .5)) * .5;
    camera(lt, [[0, W / 2, 520, z], [d, W / 2, 510, z + .1]], { hand: 3, hits: [.3] }, () => {
      aisleLit(t, { light: () => .5, amb: .1 }); const p = proj(0, 0, 330), R = cam.f * R0 / p[2];
      hero(p[0], p[1], R, { view: 'front', mood: lt < .35 ? 'happy' : 'worried', lamp: true, look: [lt < .35 ? 0 : -3, 0], sweat: lt > .9 });
    });
  });
  // ===== 6–9. четыре угрозы — настоящие предметы, а не кружки =====
  fx(A('food', 1), 'stamp', 0);
  shot(A('food', 1) - .15, (lt, d, t) => {   // ЕДА: стена банок, штамп «галочка»
    camera(lt, [[0, W / 2, H / 2, 1.08], [d, W / 2 + 60, H / 2, 1.0]], { hand: 4, hits: [.15] }, () => {
      const g = S.c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b2420'); g.addColorStop(1, '#14110f'); S.c.fillStyle = g; S.c.fillRect(-200, -200, W + 400, H + 400);
      for (let row = 0; row < 4; row++) { const y = 360 + row * 230; S.c.fillStyle = '#8d949e'; S.c.fillRect(-200, y + 4, W + 400, 22);
        for (let i = 0; i < 16; i++) can(-60 + i * 140 + (row % 2) * 50, y, 60, 190, CANCOL[(i + row * 2) % 6]); }
    });
    const k = spring(t, A('food', 1) + .15, 2.5, .5);
    S.c.save(); S.c.translate(W / 2, H / 2 - 40); S.c.scale(3 - 2 * k, 3 - 2 * k); S.c.globalAlpha = clamp(k * 2);
    S.c.fillStyle = 'rgba(40,160,80,.9)'; ell(0, 0, 150, 150); S.c.fill(); S.c.strokeStyle = '#fff'; S.c.lineWidth = 26; S.c.lineCap = 'round'; S.c.beginPath(); S.c.moveTo(-62, 0); S.c.lineTo(-14, 52); S.c.lineTo(72, -54); S.c.stroke(); S.c.restore();
    pill(t, A('food', 1) + .3, 99, W / 2, 900, 'FOOD: FOREVER', { bg: '#2f9e4f', size: 64 });
  }, { tr: 'whip', dir: 1 });
  const dripT = A('water', 1); [0, .55, 1.25].forEach((o, i) => fx(dripT + o + .42, 'drip', -i * 3)); fx(dripT - .1, 'gurgle', -3);
  shot(dripT - .1, (lt, d, t) => {   // ВОДА: кран кашляет, последние капли
    camera(lt, [[0, 900, 520, 1.0], [d, 900, 600, 1.2]], { hand: 3 }, () => {
      const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2c3a44'); g.addColorStop(1, '#1a232b'); c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400);
      c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 3; for (let x = -200; x < W + 200; x += 110) { c.beginPath(); c.moveTo(x, -200); c.lineTo(x, H + 200); c.stroke(); } for (let y = -200; y < H + 200; y += 110) { c.beginPath(); c.moveTo(-200, y); c.lineTo(W + 200, y); c.stroke(); }
      c.fillStyle = '#3a2c22'; c.fillRect(-200, 740, W + 400, 60); c.fillStyle = '#2a2018'; c.fillRect(-200, 800, W + 400, 600);
      // раковина
      shade(() => { c.beginPath(); c.moveTo(300, 760); c.lineTo(1500, 760); c.quadraticCurveTo(1460, 1000, 900, 1010); c.quadraticCurveTo(340, 1000, 300, 760); c.closePath(); }, '#dfe6ea', { bbox: [300, 760, 1200, 250], spec: .4, line: 6 });
      c.fillStyle = '#9aa6b0'; ell(900, 790, 560, 36); c.fill(); c.fillStyle = '#2a3036'; ell(900, 800, 40, 12); c.fill();
      // кран
      shade(() => { c.beginPath(); c.roundRect(860, 300, 80, 480, 30); }, '#b8c2cc', { bbox: [860, 300, 80, 480], lx: -1, ly: 0, spec: .7, line: 5 });
      shade(() => { c.beginPath(); c.moveTo(880, 330); c.quadraticCurveTo(880, 200, 1080, 210); c.lineTo(1080, 290); c.quadraticCurveTo(960, 280, 960, 360); c.closePath(); }, '#b8c2cc', { bbox: [880, 200, 200, 160], spec: .7, line: 5 });
      shade(() => { c.beginPath(); c.roundRect(1050, 270, 60, 60, 10); }, '#9aa6b0', { bbox: [1050, 270, 60, 60], line: 5 });
      const sp = wobble(lt, .05, 9, 5) * 6; c.save(); c.translate(sp, 0);
      for (let i = 0; i < 3; i++) { const t0 = [0, .55, 1.25][i], s = 1 - i * .2, b = ballistic(lt, t0, [1080, 335], [0, 0], { g: 2600 }); if (lt >= t0 && b.y < 790) { c.fillStyle = 'rgba(150,210,255,.9)'; ell(1080, b.y, 12 * s, 17 * s); c.fill(); c.fillStyle = '#fff'; ell(1076, b.y - 5, 3, 4); c.fill(); }
        const ti = t0 + Math.sqrt(2 * (790 - 335) / 2600); if (lt > ti && lt < ti + .4) { const k = (lt - ti) / .4; c.strokeStyle = `rgba(170,220,255,${1 - k})`; c.lineWidth = 3; ell(1080, 790, 40 * k + 10, 8 * k + 3); c.stroke(); } }
      c.restore();
      if (lt < .5) puff(lt, 0, 1080, 340, { n: 10, spread: 160, color: '220,230,240', a: .4, dir: Math.PI / 2, cone: .6 });
    });
    pill(t, A('day', 1) - .05, 99, 560, 200, 'DAY 4', { bg: '#2f86d8', size: 70 });
    pill(t, A('day', 1) + .25, 99, 560, 330, 'NO WATER', { bg: '#c62828', size: 50, rot: .03 });
  }, { tr: 'whip', dir: 1 });
  fx(A('cold', 1), 'wind', 0); fx(A('winter', 1), 'sparkle', -4);
  shot(A('cold', 1) - .15, (lt, d, t) => {   // ХОЛОД: иней ползёт по стеклу двери, снаружи метель, изо рта пар
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.1]], { hand: 3 }, () => {
      const c = S.c; c.fillStyle = '#0d1a2c'; c.fillRect(-200, -200, W + 400, H + 400);
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#36506e'); g.addColorStop(1, '#a9c3d8'); c.fillStyle = g; c.fillRect(260, 80, 1400, 920);
      c.fillStyle = '#e8f0f8'; c.beginPath(); c.moveTo(260, 860); for (let x = 260; x <= 1660; x += 40) c.lineTo(x, 860 - 30 * Math.abs(noise1(x * .01, 2))); c.lineTo(1660, 1000); c.lineTo(260, 1000); c.fill();
      c.save(); c.beginPath(); c.rect(260, 80, 1400, 920); c.clip(); snow(t, { n: 260, wind: 260, speed: 220, size: 3.2 });
      // иней: кристаллы растут от краёв к центру (фрактальные «папоротники»)
      const k = clamp(lt / (d * .9)); c.strokeStyle = 'rgba(235,245,255,.75)'; c.lineCap = 'round';
      for (let i = 0; i < 70; i++) { const side = i % 4, u = rnd(i, 3); let x = side === 0 ? 260 : side === 1 ? 1660 : 260 + u * 1400, y = side === 2 ? 80 : side === 3 ? 1000 : 80 + u * 920;
        let a = side === 0 ? 0 : side === 1 ? Math.PI : side === 2 ? Math.PI / 2 : -Math.PI / 2; a += (rnd(i, 4) - .5) * 1.2;
        const L = (120 + rnd(i, 5) * 260) * k; c.lineWidth = 3; const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
        for (let j = 1; j < 6; j++) { const q = j / 6, bx = lerp(x, x2, q), by = lerp(y, y2, q), bl = L * .25 * (1 - q); c.lineWidth = 1.6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + s * .8) * bl, by + Math.sin(a + s * .8) * bl); c.stroke(); } } }
      const fg = c.createRadialGradient(960, 540, 300, 960, 540, 900); fg.addColorStop(0, 'rgba(230,240,255,0)'); fg.addColorStop(1, `rgba(230,240,255,${.55 * k})`); c.fillStyle = fg; c.fillRect(260, 80, 1400, 920); c.restore();
      c.strokeStyle = '#141a22'; c.lineWidth = 40; c.strokeRect(260, 80, 1400, 920); c.lineWidth = 20; c.beginPath(); c.moveTo(960, 80); c.lineTo(960, 1000); c.stroke();
      // герой спиной в профиль у края — пар изо рта
      const R = 90; hero(1700, 1180, R, { view: 'side', facing: -1, mood: 'worried', lamp: false, tint: ['#0a2040', .35], rim: { c: '#cfe6ff', a: .5, dir: [1, 0] }, armL: [-.4, -1.6], armR: [.5, 1.5], breath: Math.sin(t * 9) * .01 });
      breath(t, 1700 - R * .6, 1180 - R * 4.5, 1.6, 2);
    });
    pill(t, A('winter', 1) - .2, 99, W / 2, 170, 'WINTER 1', { bg: '#5aa9e6', size: 70 });
  }, { tr: 'whip', dir: 1 });
  fx(A('people', 1), 'heartbeat', 0); fx(A('people', 1, 1), 'heartbeat', -2); fx(A('time', 1), 'riser', -2, 1.3);
  shot(A('people', 1) - .1, (lt, d, t) => {   // ЛЮДИ: за стеклом входа силуэты с фонарями
    camera(lt, [[0, 1920, 600, 1.25], [d, 1920, 620, 1.4]], { hand: 5 }, v => {
      layer(v, .1, [1920, 600], () => sky(t, {})); layer(v, .35, [1920, 600], () => skyline(t, {}));
      storefront(t, { lit: 0, sign: 0, tint: ['#060b1d', .5], reflect: '#8090a0', reflectA: .1 }); parking(t, {});
      for (let i = 0; i < 4; i++) { const x = 1600 + i * 230 + Math.sin(t * .6 + i) * 25, y = 1000 + (i % 2) * 40, R = 46 - (i % 2) * 4;
        S.c.save(); S.c.filter = 'brightness(0.15)'; drawStick(S.c, x, y, R, { outfit: { skin: '#888', top: '#555', topSh: '#444', shoes: '#222', kind: 'jacket' }, armR: [-.9, -.6] }); S.c.restore();
        const ba = Math.PI + .5 + Math.sin(t * 1.4 + i * 2) * .5; beam(t, x + R * .8, y - R * 3.6, ba - Math.PI, 700, .16, { a: .45, motesN: 15 }); }
    });
    pill(t, A('time', 1) - .2, 99, W / 2, 170, '?', { bg: '#c62828', size: 90 });
  }, { tr: 'whip', dir: 1 });

  // ===== 10–13. флэшфорвард: год 7, магазин горит, зажигалка =====
  fx(A('year', 2), 'hit', -2); fx(A('year', 2), 'amb:none'); fx(A('year', 2), 'mus', .2);
  shot(A('year', 2) - .1, (lt, d, t) => {
    const c = S.c; c.fillStyle = '#050608'; c.fillRect(0, 0, W, H); fire(t, W / 2, H + 80, 1200, 300 * eOut(clamp(lt / 1.2)), { seed: 9, smoke: false });
    outlined('YEAR 7', W / 2, H / 2 - 30, 220, { fill: '#ff8a3a', scale: spring(t, A('year', 2) - .05, 2.6, .45), sw: .08 });
  }, { tr: 'dip' });
  fx(A('store', 2) - .2, 'ignite', 0); fx(A('store', 2) - .2, 'amb:fire');
  shot(A('store', 2) - .25, (lt, d, t) => {
    const fl = fireFlicker(t);
    camera(lt, [[0, 1920, 560, 1.0], [d, 1920, 600, 1.12]], { hand: 6 }, v => {
      layer(v, .1, [1920, 560], () => sky(t, { glowC: '#5a2010' })); layer(v, .35, [1920, 560], () => skyline(t, {}));
      storefront(t, { lit: .1, sign: 0, interiorFire: .9, tint: ['#ff6a20', .18 * fl] });
      for (let i = 0; i < 6; i++) fire(t, 800 + i * 470, 340 + (i % 2) * 20, 360, 520, { seed: i + 2, n: 6 });
      fire(t, 1920, 800, 640, 520, { seed: 31 });
      parking(t, { refl: () => { glow(1920, 500, 1200, '#ff6a20', .5 * fl); }, reflA: .5 });
      car(t, 1000, 1020, 560, '#3a3a3a', { reflect: '#ff7a30' }); cartSide(2700, 1020, 1.2, {});
    });
    // герой спиной на переднем плане, контровой свет огня
    hero(1180, 1180, 105, { view: 'back', tint: ['#1a0800', .55], rim: { c: '#ffb060', a: .9 * fl, dir: [0, 1], w: .14 }, lamp: false, shadowA: .6 });
    glow(W / 2, H * .6, 900, '#ff7020', .1 * fl);
  }, { tr: 'flash' });
  fx(A('lighter', 2) - .25, 'lighter', 0);
  shot(A('with', 2) - .1, (lt, d, t) => {   // зажигалка крупно: колёсико, искры, пламя
    const c = S.c, tf = A('lighter', 2) - .1 - A('with', 2);
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2 - 30, 1.12]], { hand: 3 }, () => {
      c.fillStyle = '#07080b'; c.fillRect(-200, -200, W + 400, H + 400); const L = lt > tf ? fireFlicker(t) : 0;
      glow(980, 380, 700, '#ff8a30', .25 * L);
      mitten(930, 760, 1.9, -.15);
      shade(() => { c.beginPath(); c.roundRect(880, 440, 150, 250, 18); }, '#c62828', { bbox: [880, 440, 150, 250], lx: -1, ly: 0, spec: .5, line: 5 });
      shade(() => { c.beginPath(); c.roundRect(880, 380, 150, 70, 8); }, '#b8c2cc', { bbox: [880, 380, 150, 70], spec: .7, line: 5 });
      c.save(); c.translate(985, 380); c.rotate(-keys(lt, [[tf - .2, 0], [tf, 2.4]])); c.fillStyle = '#5a606a'; ell(0, 0, 26, 26); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 4; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * .63) * 26, Math.sin(i * .63) * 26); c.stroke(); } c.restore();
      sparks(lt, tf, 955, 370, { n: 18, speed: 380, g: 900, life: .5, cone: 1.6, dir: -Math.PI / 2 });
      if (lt > tf) fire(t, 945, 378, 70, 210 * eOut(clamp((lt - tf) / .25)), { seed: 5, n: 4, smoke: false, embers: false, light: .5 });
      mitten(1130, 470, 1.3, -1.9);   // большой палец давит на колёсико
    });
  });
  shot(A('purpose', 2) - .25, (lt, d, t) => {   // лицо в свете огня — решимость
    const fl = fireFlicker(t);
    camera(lt, [[0, W / 2, 470, 1.0], [d, W / 2, 450, 1.1]], { hand: 3, hits: [.25] }, () => {
      S.c.fillStyle = '#0a0503'; S.c.fillRect(-200, -200, W + 400, H + 400); glow(W / 2, 700, 900, '#ff6a20', .35 * fl);
      hero(W / 2, 1480, 170, { view: 'front', mood: 'determined', age: .35, lamp: false, tint: ['#2a0a00', .25], rim: { c: '#ffb060', a: .9 * fl, dir: [0, 1], w: .1 }, lightDir: [0, 1] });
      fire(t, W / 2, 1150, 200, 260, { seed: 3, n: 5, smoke: false });
    });
  }, { out: 'dip' });
  // титр
  const tTitle = A('purpose', 2) + .65; fx(tTitle, 'hit', -3); fx(tTitle, 'amb:none');
  shot(tTitle, (lt, d, t) => {
    const c = S.c; c.fillStyle = '#04060c'; c.fillRect(0, 0, W, H); stars(t, 0, 0, W, H, { n: 200, a: .5 });
    const k = spring(t, tTitle, 2, .5);
    outlined('WHAT IF THE POWER', W / 2, 430, 110, { scale: k, alpha: clamp(k) }); outlined('WENT OUT FOR 10 YEARS?', W / 2, 570, 110, { fill: UI.key, scale: spring(t, tTitle + .15, 2, .5) });
    // лампочка гаснет
    const on = clamp(1 - (lt - .3) / .15) + (lt > .55 && lt < .6 ? .6 : 0); glow(W / 2, 760, 160, '#ffe7a0', .8 * on);
    shade(() => ell(W / 2, 760, 46, 52), mixC('#3a3a3a', '#fff6cc', on), { bbox: [W / 2 - 46, 708, 92, 104], line: 4, spec: .4 }); c.fillStyle = '#8a909a'; c.fillRect(W / 2 - 22, 808, 44, 30);
  }, { tr: 'dip', out: 'dip' });

  // ===== 14–23. «всё начинается в пятницу»: обычная смена =====
  const t14 = A('it', 3) - .3; fx(t14, 'amb:night'); fx(t14, 'mus', .45);
  shot(t14, (lt, d, t) => {
    camera(lt, [[0, 1700, 560, 1.12], [d, 2100, 560, 1.06]], { hand: 3 }, v => {
      layer(v, .08, [1900, 560], () => { sky(t, {}); const g = S.c.createLinearGradient(0, 200, 0, GY); g.addColorStop(0, 'rgba(255,120,60,0)'); g.addColorStop(1, 'rgba(255,120,60,.35)'); S.c.fillStyle = g; S.c.fillRect(-1200, 200, 6400, GY - 200); });
      layer(v, .35, [1900, 560], () => skyline(t, { cityLights: .5 }));
      storefront(t, { lit: 1, sign: 1 });
      parking(t, { refl: () => { glow(1920, 380, 600, '#ff5a3a', .35); glow(1920, 650, 900, '#fff2cf', .3); }, reflA: .45 });
      lampPost(t, 400, 1000); lampPost(t, 3300, 1000);
      const cx = keys(lt, [[0, 3600], [d, 2700]], smooth); car(t, cx, 1040, 520, '#2f6fb5', { lights: true }); car(t, 1150, 1020, 520, '#c9a23a');
    });
    pill(t, A('friday', 3), 99, 380, 170, 'FRIDAY · 9:58 PM', { bg: '#3a4a6a', size: 50 });
  }, { tr: 'dip' });
  fx(A('stock', 3), 'amb:store');
  shot(A('you', 3) - .2, (lt, d, t) => {   // идёт вдоль полки с коробкой (вид сбоку, полка за спиной)
    setCam({ x: 100, z: 300 + lt * 40, y: 120, yaw: -Math.PI / 2, f: 800 });
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.04]], { hand: 3 }, () => {
      aisleLit(t, {});
      const z = lerp(80, 560, smooth(lt / d)), p = proj(-55, 0, z), R = cam.f * R0 / p[2], ph = lt * 4.2;
      const legs = [Math.sin(ph) * .35, -Math.sin(ph) * .35], bob = Math.abs(Math.sin(ph)) * R * .08;
      const hd = [R * 1.1, -R * 3.2 - bob];
      hero(p[0], p[1] - bob, R, { view: 'side', facing: 1, mood: 'tired', lamp: false, legL: [legs[0], Math.max(0, -legs[0]) * .6], legR: [legs[1], Math.max(0, -legs[1]) * .6], armL: armTo(R, 'side', -1, hd, 1), armR: armTo(R, 'side', 1, [hd[0], hd[1] + R * .2], 1), vel: 200 });
      S.c.save(); S.c.translate(p[0] + R * 1.3, p[1] - R * 3.6 - bob); shade(() => { S.c.beginPath(); S.c.rect(-R * .9, -R * .9, R * 1.8, R * 1.4); }, '#b9864a', { bbox: [-R * .9, -R * .9, R * 1.8, R * 1.4], spec: .1, line: 3 }); S.c.fillStyle = '#c62828'; S.c.fillRect(-R * .5, -R * .55, R, R * .25); S.c.restore();
    });
  }, { tr: 'whip', dir: 1 });
  for (let i = 0; i < 6; i++) fx(A('you', 3) - .2 + i * .48, 'step', -4);
  shot(A('big', 3) - .2, (lt, d, t) => {   // «на краю города»: фасад издалека, город огоньками
    camera(lt, [[0, 1920, 560, .92], [d, 1920, 520, .82]], { hand: 2 }, v => {
      layer(v, .08, [1920, 560], () => sky(t, {})); layer(v, .35, [1920, 560], () => skyline(t, { cityLights: .7 }));
      storefront(t, { lit: 1, sign: 1 }); parking(t, { refl: () => glow(1920, 400, 700, '#ff5a3a', .3), reflA: .4 });
      lampPost(t, 300, 1000); lampPost(t, 3400, 1000);
    });
    pill(t, A('edge', 3), 99, W / 2, 940, 'EDGE OF THE CITY', { bg: '#3a4a6a', size: 46 });
  }, { tr: 'dip' });
  fx(A('twenty', 3), 'whoosh', 0, .6);
  shot(A('twenty', 3) - .15, (lt, d, t) => {   // 20 проходов — камера пролетает поперёк
    setCam({ x: -lt * 900, z: -300, y: 260, yaw: .5, f: 900 }); aisleLit(t, { sign: 'AISLE ' + (9 + Math.floor(lt * 6)) });
    outlined(String(countUp(t, A('twenty', 3), A('twenty', 3) + .5, 1, 20)), W / 2, 380, 220, { fill: UI.key, sw: .1 }); outlined('AISLES', W / 2, 540, 80);
  }, { tr: 'whip', dir: -1 });
  fx(A('pharmacy', 3) - .1, 'whoosh', -2, .4); fx(A('garden', 3) - .1, 'whoosh', -2, .4); fx(A('loading', 3) - .1, 'whoosh', -2, .4); fx(A('dock', 3) + .3, 'thud', -6);
  const insert = (bg, draw, label, col) => (lt, d, t) => {
    camera(lt, [[0, W / 2, H / 2, 1.08], [d, W / 2 + 40, H / 2, 1.0]], { hand: 4 }, () => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400);
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-200, 820, W + 400, 500); draw(lt, t); });
    pill(t, t - lt + .1, 99, W / 2, 160, label, { bg: col, size: 60 });
  };
  shot(A('pharmacy', 3) - .1, insert(['#e8eef0', '#b9c6cc'], (lt) => { const c = S.c;   // аптека: стойка, крест, полки с коробочками
    for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) { shade(() => { c.beginPath(); c.rect(260 + i * 100, 260 + r * 120, 80, 90); }, ['#fff', '#cfe8ff', '#ffe0e0', '#e0ffe8'][(i + r) % 4], { bbox: [260 + i * 100, 260 + r * 120, 80, 90], line: 3, spec: .1 }); }
    shade(() => { c.beginPath(); c.rect(160, 760, 1600, 240); }, '#5a7a8a', { bbox: [160, 760, 1600, 240], line: 5 });
    const k = .6 + .4 * Math.sin(lt * 6); glow(1600, 180, 160, '#30ff80', .5 * k); c.fillStyle = '#2fd060'; c.fillRect(1570, 110, 60, 140); c.fillRect(1530, 150, 140, 60); }, 'PHARMACY', '#2f9e4f'), { tr: 'whip', dir: 1 });
  shot(A('garden', 3) - .1, insert(['#cfe3c8', '#8fa880'], (lt, t) => { const c = S.c;   // садовый центр: горшки, листья качаются
    for (let i = 0; i < 9; i++) { const x = 220 + i * 190, y = 900;
      for (let l = 0; l < 7; l++) { const a = -Math.PI / 2 + (l - 3) * .35 + Math.sin(t * 1.5 + i + l) * .06, L = 140 + rnd(l, i) * 80; c.strokeStyle = '#2f7a36'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y - 120); c.quadraticCurveTo(x + Math.cos(a) * L * .5, y - 120 + Math.sin(a) * L * .6, x + Math.cos(a) * L, y - 120 + Math.sin(a) * L);
        c.stroke(); c.fillStyle = l % 2 ? '#3c9a44' : '#57b85a'; ell(x + Math.cos(a) * L, y - 120 + Math.sin(a) * L, 30, 14, a); c.fill(); }
      shade(() => { c.beginPath(); c.moveTo(x - 70, y - 130); c.lineTo(x + 70, y - 130); c.lineTo(x + 50, y); c.lineTo(x - 50, y); c.closePath(); }, '#c4663a', { bbox: [x - 70, y - 130, 140, 130], line: 4 }); contactShadow(x, y, 150); } }, 'GARDEN CENTER', '#3c8a3a'), { tr: 'whip', dir: 1 });
  shot(A('loading', 3) - .1, insert(['#3a3f48', '#22262d'], (lt, t) => { const c = S.c;   // погрузочная: рольставня, поддоны, вилочный погрузчик
    shade(() => { c.beginPath(); c.rect(560, 160, 800, 660); }, '#8a929c', { bbox: [560, 160, 800, 660], line: 6 }); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 4; for (let y = 190; y < 820; y += 34) { c.beginPath(); c.moveTo(560, y); c.lineTo(1360, y); c.stroke(); }
    c.fillStyle = '#f0c020'; for (let i = 0; i < 8; i++) { c.fillRect(560 + i * 100, 820, 50, 20); }
    for (let k = 0; k < 3; k++) { shade(() => { c.beginPath(); c.rect(1420, 880 - k * 26, 300, 24); }, '#b08a5a', { bbox: [1420, 880 - k * 26, 300, 24], line: 3 }); }
    const b = ballistic(lt, .35, [1570, 500], [0, 0], { groundY: 800, bounce: .2 }); shade(() => { c.beginPath(); c.rect(1490, b.y - 100, 160, 100); }, '#b9864a', { bbox: [1490, b.y - 100, 160, 100], line: 4 }); if (b.onGround) puff(lt, .35 + .29, 1570, 800, { n: 12, color: '160,150,140' }); }, 'LOADING DOCK', '#6a7484'), { tr: 'whip', dir: 1 });
  // ставит банки рядами (IK руки: коробка -> полка)
  const tCans = A('you', 3, 1) - .1; for (let i = 0; i < 3; i++) fx(tCans + .35 + i * .55, 'clank', -14, 1.2);
  shot(tCans, (lt, d, t) => {
    setCam({ x: 105, z: 400, y: 140, yaw: -Math.PI / 2, f: 820 });
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2 - 60, H / 2, 1.05]], { hand: 3 }, () => {
      aisleLit(t, {}); const p = proj(-62, 0, 360), R = cam.f * R0 / p[2];
      const k = (lt % .55) / .55, n = Math.min(3, Math.floor(lt / .55)), shelfY = proj(-112, 118, 400)[1], sx0 = proj(-112, 0, 430)[0];
      const box = [R * -1.0, -R * 2.4], tgt = [sx0 - p[0] + n * R * .55, shelfY - p[1] - R * .2];
      const hand = k < .5 ? [lerp(box[0], tgt[0], smooth(k * 2)), lerp(box[1], tgt[1], smooth(k * 2)) - Math.sin(k * 2 * Math.PI) * R * .4] : [lerp(tgt[0], box[0], smooth(k * 2 - 1)), lerp(tgt[1], box[1], smooth(k * 2 - 1))];
      for (let i = 0; i < n; i++) { const xx = sx0 + i * R * .55, ss = R / 70, bump = wobble(lt, i * .55 + .27, 6, 10) * 3; can(xx, shelfY + 6 - Math.abs(bump), 10 * ss * 2.6, 22 * ss * 2.6, CANCOL[i]); }
      hero(p[0], p[1], R, { view: 'side', facing: 1, mood: 'tired', lamp: false, armR: armTo(R, 'side', 1, [hand[0] * 1, hand[1]], 1), armL: armTo(R, 'side', -1, box, 1) });
      if (k < .5) { const ss = R / 70; can(p[0] + hand[0] + R * .1, p[1] + hand[1] + R * .35, 10 * ss * 2.6, 22 * ss * 2.6, CANCOL[n % 6]); }
      S.c.save(); S.c.translate(p[0] + box[0], p[1] + box[1] + R * .4); shade(() => { S.c.beginPath(); S.c.rect(-R * .8, 0, R * 1.6, R * 1.1); }, '#b9864a', { bbox: [-R * .8, 0, R * 1.6, R * 1.1], line: 3 }); S.c.restore();
    });
  }, { tr: 'whip', dir: 1 });
  for (let i = 0; i < 10; i++) fx(A('two', 3) - .2 + i * .12, 'tick', -10);
  shot(A('two', 3) - .2, (lt, d, t) => {
    camera(lt, [[0, W / 2, H / 2, 1.1], [d, W / 2, H / 2, 1.0]], { hand: 3 }, () => { S.c.fillStyle = '#d9d3c6'; S.c.fillRect(-200, -200, W + 400, H + 400); for (let i = 0; i < 30; i++) { S.c.fillStyle = 'rgba(0,0,0,.03)'; S.c.fillRect(rnd(i, 2) * W, -200, 3, H + 400); }
      const m = keys(lt, [[0, 10 * 60], [1.1, 14 * 60]], eIO); clock(W / 2, H / 2, 300, Math.floor(m / 60), m % 60); });
    pill(t, A('morning', 3), 99, W / 2, 960, '2:00 AM', { bg: '#3a4a6a', size: 56 });
  }, { tr: 'whip', dir: 1 });
  shot(A('and', 3, 1) - .1, (lt, d, t) => {   // наушники: качает головой в такт, ноты
    setCam({ x: 0, z: 0, y: 150, f: 1100 });
    camera(lt, [[0, W / 2, 540, 1.6], [d, W / 2, 520, 1.75]], { hand: 3 }, () => {
      aisleLit(t, {}); const p = proj(0, 0, 330), R = cam.f * R0 / p[2], beat = Math.sin(lt * Math.PI * 3.6);
      const tilt = beat * .1;
      hero(p[0], p[1], R, { view: 'front', mood: lt > .8 ? 'relieved' : 'neutral', tilt, lamp: false, armL: [-.12, .05], armR: armTo(R, 'front', 1, [R * 1.1, -R * 5.0 - R * .2], 1) });
      const hx = p[0] + Math.sin(tilt) * R * 4.9, hy = p[1] - R * 4.95; S.c.save(); S.c.translate(hx, hy); S.c.rotate(tilt);
      S.c.strokeStyle = '#1a1d24'; S.c.lineWidth = R * .14; S.c.beginPath(); S.c.arc(0, -R * .2, R * 1.08, Math.PI * 1.05, Math.PI * 1.95); S.c.stroke();
      for (const s of [-1, 1]) shade(() => { S.c.beginPath(); S.c.ellipse(s * R * 1.02, R * .05, R * .26, R * .38, 0, 0, TAU); }, '#2a2f38', { bbox: [s * R * 1.02 - R * .26, -R * .33, R * .52, R * .76], line: 3, spec: .4 }); S.c.restore();
      for (let i = 0; i < 6; i++) { const ph = (lt * .7 + i / 6) % 1, x = p[0] + (i % 2 ? 1 : -1) * R * (1.6 + ph * 1.2), y = p[1] - R * (5 + ph * 2.5); outlined(i % 3 ? '♪' : '♫', x, y, R * .8, { fill: UI.key, alpha: Math.sin(ph * Math.PI), rot: Math.sin(t * 3 + i) * .2, shadow: false, sw: .1 }); }
    });
    pill(t, A('nobody', 3), 99, W / 2, 940, 'NOBODY BOTHERS YOU', { bg: '#3a4a6a', size: 46 });
  }, { tr: 'whip', dir: 1 });

  // ===== 24–27. северное сияние =====
  const tG = A('green', 4); fx(A('eleven', 4) - .3, 'amb:night'); fx(tG - .8, 'riser', -4, 1.4); fx(tG, 'sizzle', -6); fx(A('whole', 4), 'whoosh', -2, .9); fx(A('curtains', 4), 'sparkle', -4); fx(tG, 'mus', .6);
  const aurK = t => smooth(inv(tG - .3, tG + 1.6, t)) * .7 + smooth(inv(A('whole', 4), A('whole', 4) + 1.2, t)) * .3;
  const night = (t, o = {}) => { const k = aurK(t); sky(t, { aur: k, glowC: mixC('#10264a', '#0f3a3a', k) }); };
  shot(A('at', 4) - .25, (lt, d, t) => {
    camera(lt, [[0, 1920, 520, 1.0], [d, 1920, 500, 1.05]], { hand: 3 }, v => {
      layer(v, .08, [1920, 520], () => night(t)); layer(v, .35, [1920, 520], () => skyline(t, { cityLights: .4 }));
      storefront(t, { lit: 1, sign: 1, reflect: '#3cff9a', reflectA: .3 * aurK(t), tint: ['#30ff90', .05 * aurK(t)] });
      parking(t, { refl: () => night(t), reflA: .35 }); lampPost(t, 400, 1000); car(t, 2900, 1030, 520, '#c9a23a', { reflect: mixC('#1a2a44', '#40ff9a', aurK(t)) });
    });
    pill(t, A('eleven', 4), 99, 330, 170, '11:40 PM', { bg: '#3a4a6a', size: 52 });
  }, { tr: 'dip' });
  shot(A('the', 4, 2) - .15, (lt, d, t) => {   // «всё небо»: камера задирается вверх
    camera(lt, [[0, 1920, 520, 1.0], [d * .8, 1920, -80, .8], [d, 1920, -100, .8]], { hand: 4 }, v => {
      layer(v, .3, [1920, 520], () => night(t)); layer(v, .5, [1920, 520], () => skyline(t, { cityLights: .4 }));
      storefront(t, { lit: 1, sign: 1, reflect: '#3cff9a', reflectA: .3, tint: ['#30ff90', .06] }); parking(t, { refl: () => night(t), reflA: .35 });
    });
  }, { tr: 'whip', dir: -1 });
  shot(A('long', 4) - .15, (lt, d, t) => {   // занавесы крупно над крышами — зелёный внизу, красный сверху
    camera(lt, [[0, 1500, 200, 1.0], [d, 2300, 180, 1.05]], { hand: 3 }, v => {
      layer(v, .2, [1900, 200], () => { sky(t, { aur: 0 }); aurora(t * 1.1, -1200, 5200, 640, { k: 1, height: 900, bands: 3, seed: 7 }); });
      layer(v, .6, [1900, 200], () => skyline(t, { cityLights: .3 }));
      S.c.fillStyle = '#05070c'; S.c.fillRect(-400, 640, 4800, 600);
      for (let i = 0; i < 9; i++) { const x = 200 + i * 470, h = 120 + rnd(i, 2) * 160; S.c.fillStyle = '#070a10'; S.c.fillRect(x, 640 - h, 380, h + 10); S.c.beginPath(); S.c.moveTo(x - 20, 640 - h); S.c.lineTo(x + 190, 640 - h - 90); S.c.lineTo(x + 400, 640 - h); S.c.fill();
        for (let k = 0; k < 4; k++) { S.c.fillStyle = rnd(i * 4 + k, 5) > .5 ? 'rgba(255,214,140,.8)' : 'rgba(40,60,60,.8)'; S.c.fillRect(x + 40 + k * 85, 640 - h + 40, 36, 48); } }
    });
    pill(t, A('green', 4, 2), 99, 600, 900, 'GREEN', { bg: '#2f9e4f', size: 54 }); pill(t, A('red', 4), 99, 900, 900, 'RED', { bg: '#c62828', size: 54 });
  }, { tr: 'whip', dir: 1 });
  shot(A('rippling', 4) - .15, (lt, d, t) => {   // общий план: сияние «трясут как одеяло» — быстрее
    const tt = t + lt * 1.5;
    camera(lt, [[0, 1920, 380, .9], [d, 1920, 420, .95]], { hand: 3 }, v => {
      layer(v, .08, [1920, 400], () => { sky(t, { aur: 0 }); aurora(tt * 1.6, -1200, 5200, 560, { k: 1, height: 760, bands: 3, seed: 4 }); });
      layer(v, .35, [1920, 400], () => skyline(t, { cityLights: .4 }));
      storefront(t, { lit: 1, sign: 1, reflect: '#3cff9a', reflectA: .35, tint: ['#30ff90', .06] });
      parking(t, { refl: () => { sky(t, { aur: 0 }); aurora(tt * 1.6, -1200, 5200, 560, { k: 1, height: 760, bands: 2, seed: 4 }); }, reflA: .4 }); lampPost(t, 400, 1000); lampPost(t, 3400, 1000);
    });
  }, { tr: 'dip' });

  // ===== 28–33. все снимают на телефон =====
  fx(A('go', 5) - .2, 'whoosh', -6, .5); for (let i = 0; i < 4; i++) fx(A('go', 5) + .2 + i * .42, 'step', -6);
  shot(A('you', 5) - .2, (lt, d, t) => {   // двери разъезжаются, герой выходит и смотрит вверх
    camera(lt, [[0, 1920, 600, 1.35], [d, 1920, 580, 1.45]], { hand: 3 }, v => {
      layer(v, .08, [1920, 600], () => sky(t, { aur: 1 }));
      storefront(t, { lit: 1, sign: 1, doorsOpen: smooth(lt / .5), reflect: '#3cff9a', reflectA: .35 });
      parking(t, { refl: () => sky(t, { aur: 1 }), reflA: .4 });
      const wk = smooth(clamp((lt - .3) / 1.0)), y = lerp(820, 960, wk), R = lerp(44, 62, wk), ph = lt * 6 * (wk < 1 ? 1 : 0);
      hero(1920, y, R, { view: 'front', mood: wk > .8 ? 'happy' : 'neutral', look: [0, wk > .8 ? -6 : 0], tilt: wk > .8 ? -.1 : 0, lamp: false, legL: [Math.sin(ph) * .3, 0], legR: [-Math.sin(ph) * .3, 0], rim: { c: '#7dffb0', a: .7, dir: [0, -1] }, tint: ['#0a2a2a', .25] });
    });
  });
  fx(A('film', 5) + .3, 'shutter', 0); fx(A('phone', 5) + .2, 'shutter', -2);
  shot(A('film', 5) - .15, (lt, d, t) => {   // через плечо: телефон с сиянием на экране
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2 - 20, 1.06]], { hand: 5 }, () => {
      S.c.save(); S.c.translate(-1100, 200); sky(t, { aur: 1 }); S.c.restore();
      hero(760, 1480, 150, { view: 'back', lamp: false, rim: { c: '#7dffb0', a: .8, dir: [0, -1] }, tint: ['#051515', .35], armL: armTo(150, 'front', -1, [-80, -150 * 7.1]), armR: armTo(150, 'front', 1, [80, -150 * 7.1]) });
      phone(760, 1480 - 150 * 7.6 + Math.sin(t * 1.3) * 6, .95, .04, (w2, h2) => { const c = S.c; c.fillStyle = '#04080c'; c.fillRect(0, 0, w2, h2); c.save(); c.scale(.12, .12); c.translate(-200, 1600); aurora(t, 0, 2000, 900, { k: 1, height: 800, bands: 2 }); c.restore();
        c.fillStyle = '#ff3030'; ell(w2 / 2, h2 - 40, 18, 18); c.fill(); outlined('● REC', 50, 30, 22, { fill: '#ff5050', shadow: false, sw: .1, alpha: Math.sin(t * 6) > 0 ? 1 : .3 }); });
      const fl = clamp(1 - Math.abs(lt - (A('film', 5) + .3 - (A('film', 5) - .15))) / .08); if (fl > 0) { S.c.fillStyle = `rgba(255,255,255,${fl * .6})`; S.c.fillRect(0, 0, W, H); }
    });
  }, { tr: 'whip', dir: 1 });
  shot(A('everybody', 5) - .15, (lt, d, t) => {   // все на парковке снимают
    camera(lt, [[0, 1920, 720, 1.35], [d, 2050, 720, 1.45]], { hand: 3 }, v => {
      layer(v, .08, [1920, 560], () => sky(t, { aur: 1 })); layer(v, .35, [1920, 560], () => skyline(t, {}));
      storefront(t, { lit: 1, sign: 1, reflect: '#3cff9a', reflectA: .35 }); parking(t, { refl: () => sky(t, { aur: 1 }), reflA: .4 });
      car(t, 900, 960, 500, '#7a2f2a', { lights: true, reflect: '#3aff9a' });
      for (let i = 0; i < 9; i++) { const x = 1100 + i * 230 + rnd(i, 3) * 60, y = 900 + rnd(i, 4) * 120; if (Math.abs(x - 1980) < 120) continue; extra(x, y, 40 + (y - 900) * .08, i, { phone: rnd(i, 6) > .15 }); }
      hero(1980, 1010, 56, { view: 'front', mood: 'happy', look: [0, -6], tilt: -.1, lamp: false, armR: [2.7, .3], rim: { c: '#7dffb0', a: .7, dir: [0, -1] } });
    });
  }, { tr: 'whip', dir: -1 });
  const tPost = A('post', 5); fx(tPost + .3, 'pop', 0); [0, .25, .5].forEach(o => fx(A('exclamation', 5) + o, 'pop', -4)); for (let i = 0; i < 6; i++) fx(A('marks', 5) + .2 + i * .22, 'ping', -6 - i);
  shot(tPost - .15, (lt, d, t) => {   // пост: «!!!», лайки летят
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.05]], { hand: 2 }, () => {
      S.c.fillStyle = '#0d1a22'; S.c.fillRect(-200, -200, W + 400, H + 400); glow(W / 2, H / 2, 900, '#40ff9a', .15);
      phone(W / 2, H / 2 + 10, 2.4, 0, (w2, h2) => { const c = S.c; c.fillStyle = '#f4f6f8'; c.fillRect(0, 0, w2, h2); c.fillStyle = '#fff'; c.fillRect(0, 0, w2, 40);
        c.fillStyle = '#2f6468'; ell(24, 22, 12, 12); c.fill(); c.fillStyle = '#20242c'; c.font = '13px Anton'; c.fillText('you', 42, 26);
        c.save(); c.beginPath(); c.rect(0, 46, w2, 200); c.clip(); c.fillStyle = '#04080c'; c.fillRect(0, 46, w2, 200); c.translate(0, 46); c.scale(.1, .1); aurora(t, 0, 2000, 1700, { k: 1, height: 1500, bands: 2 }); c.restore();
        const n = Math.floor(clamp((lt - (A('exclamation', 5) - tPost + .15)) / .7) * 3); c.fillStyle = '#20242c'; c.font = '20px Anton'; c.fillText('NORTHERN LIGHTS' + '!'.repeat(n), 10, 280);
        c.fillStyle = '#e0245e'; c.font = '18px Anton'; c.fillText('♥ ' + fmt(countUp(t, A('marks', 5), A('marks', 5) + 2, 0, 1247)), 10, 320); });
      for (let i = 0; i < 10; i++) { const t0 = A('marks', 5) + i * .18, ph = (t - t0) / 1.4; if (ph < 0 || ph > 1) continue; outlined('♥', W / 2 + 260 + rnd(i, 3) * 200 + Math.sin(ph * 6 + i) * 30, 700 - ph * 500, 60 + rnd(i, 4) * 40, { fill: '#ff3b6a', alpha: 1 - ph, shadow: false, sw: .08 }); }
    });
  }, { tr: 'whip', dir: 1 });
  shot(A("you've", 5) - .15, (lt, d, t) => {   // лицо в зелёном свете — восхищение
    camera(lt, [[0, W / 2, 470, 1.0], [d, W / 2, 450, 1.08]], { hand: 3 }, () => {
      S.c.save(); S.c.translate(-1000, -300); sky(t, { aur: 1 }); S.c.restore();
      hero(W / 2, 1650, 190, { view: 'front', mood: lt < .4 ? 'neutral' : 'happy', look: [0, -8], tilt: -.08, lamp: false, rim: { c: '#7dffb0', a: .8, dir: [0, -1], w: .1 }, tint: ['#0a3a2a', .25], lightDir: [0, -1] });
    });
  }, { tr: 'dip' });
  fx(A('thousand', 5), 'whoosh', -2, .7); fx(A('south', 5), 'stamp', -4);
  shot(A("you're", 5) - .2, (lt, d, t) => {   // глобус: овал сияния у полюса, а ты — далеко на юге
    camera(lt, [[0, W / 2, H / 2 + 100, 1.25], [d, W / 2, H / 2, 1.0]], { hand: 2 }, () => {
      spaceBg(t); const ex = W / 2, ey = 620, r = 420; earth(t, ex, ey, r, { aur: 1, spin: 2, dayDir: -1 });
      const px = ex + 60, py = ey - r * .05, k = spring(t, A('thousand', 5) - .2, 3, .4);
      S.c.save(); S.c.translate(px, py); S.c.scale(k, k); S.c.fillStyle = '#ff3030'; S.c.beginPath(); S.c.arc(0, -40, 22, Math.PI, 0); S.c.lineTo(0, 0); S.c.closePath(); S.c.fill(); S.c.strokeStyle = '#fff'; S.c.lineWidth = 4; S.c.stroke(); S.c.restore();
      const ay = ey - r * .78, ak = clamp((t - A('thousand', 5)) / .8); S.c.strokeStyle = '#ffd23f'; S.c.lineWidth = 6; S.c.setLineDash([16, 12]); S.c.beginPath(); S.c.moveTo(px, py - 50); S.c.lineTo(px, lerp(py - 50, ay + 20, ak)); S.c.stroke(); S.c.setLineDash([]);
      pill(t, A('miles', 5), 99, px + 260, (py + ay) / 2, '1,000 MILES', { bg: '#c9a23a', size: 50, to: [px + 8, (py + ay) / 2] });
      pill(t, A('south', 5), 99, px - 300, py + 70, 'YOU', { bg: '#c62828', size: 46, to: [px - 10, py - 10] });
    });
  }, { tr: 'whip', dir: 1 });

  // ===== 34–39. гул, искры, темнота =====
  fx(A('first', 6), 'hit', -5); fx(A('first', 6), 'mus', .2);
  shot(A("that's", 6) - .15, (lt, d, t) => {
    camera(lt, [[0, W / 2, 470, 1.0], [d, W / 2, 460, 1.15]], { hand: 3 }, () => {
      S.c.save(); S.c.translate(-1000, -300); sky(t, { aur: 1 }); S.c.restore();
      hero(W / 2, 1650, 190, { view: 'front', mood: lt < .5 ? 'happy' : 'worried', look: [lt < .5 ? 0 : 8, lt < .5 ? -8 : 0], lamp: false, rim: { c: '#7dffb0', a: .8, dir: [0, -1], w: .1 }, tint: ['#0a3a2a', .25] });
    });
  }, { tr: 'cut' });
  const tHum = A('hum', 6) - .5; fx(A('eleven', 6) - .2, 'amb:store'); fx(tHum, 'buzz', -2, 6); fx(A('freezers', 6), 'buzz', 0, 4.2);
  const flick = (i, t) => { const a = clamp((t - tHum) / 6); return 1 - a * .35 * (.5 + .5 * Math.sin(t * 50 + i * 3)) * (noise1(t * 8 + i, 3) > .3 ? 1 : .2); };
  shot(A('at', 6) - .2, (lt, d, t) => {
    setCam({ x: 0, z: -100 + lt * 50, y: 155, f: 1050 });
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.06]], { hand: 3, shakes: [] }, () => aisleLit(t, { light: flick }));
    pill(t, A('eleven', 6), 99, 330, 170, '11:52 PM', { bg: '#c62828', size: 52 });
  }, { tr: 'cut' });
  shot(A('then', 6) - .15, (lt, d, t) => {   // морозилки: стекло дрожит, свет мигает
    camera(lt, [[0, W / 2, H / 2, 1.05], [d, W / 2, H / 2, 1.12]], { hand: 3 + lt * 4 }, () => {
      const c = S.c; c.fillStyle = '#1a1e26'; c.fillRect(-200, -200, W + 400, H + 400);
      for (let i = 0; i < 5; i++) { const x = 120 + i * 350, jit = Math.sin(t * 90 + i) * 2.5 * clamp(lt / .5), L = flick(i, t);
        const g = c.createLinearGradient(0, 160, 0, 900); g.addColorStop(0, mixC('#1a2430', '#d8f0ff', L)); g.addColorStop(1, mixC('#121820', '#9ac8e8', L)); c.fillStyle = g; c.fillRect(x + jit, 160, 320, 760);
        for (let s = 0; s < 4; s++) { c.fillStyle = '#5a6470'; c.fillRect(x + jit, 330 + s * 150, 320, 10); for (let k = 0; k < 5; k++) { shade(() => { c.beginPath(); c.rect(x + 20 + k * 60 + jit, 260 + s * 150, 48, 68); }, CANCOL[(k + s + i) % 6], { bbox: [x + 20 + k * 60, 260 + s * 150, 48, 68], line: 2, spec: .2 }); } }
        c.fillStyle = 'rgba(220,240,255,.18)'; c.fillRect(x + jit, 160, 320, 760); c.strokeStyle = '#0d1016'; c.lineWidth = 14; c.strokeRect(x + jit, 160, 320, 760);
        c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(x + 40 + jit, 160); c.lineTo(x + 120 + jit, 160); c.lineTo(x + 20 + jit, 600); c.lineTo(x + jit, 600); c.fill(); }
    });
  }, { tr: 'whip', dir: 1 });
  const tBuzz = A('then', 6, 1) - .15;
  shot(tBuzz, (lt, d, t) => {   // гул «в зубах»: лицо дрожит, камера трясётся
    setCam({ x: 0, z: 0, y: 150, f: 1100 });
    const sh = 2 + lt * 5;
    camera(lt, [[0, W / 2, 520, 1.7], [d, W / 2, 500, 2.1]], { hand: sh * 2, seed: 4 }, () => {
      aisleLit(t, { light: flick }); const p = proj(0, 0, 330), R = cam.f * R0 / p[2], jx = Math.sin(t * 70) * R * .03 * (1 + lt);
      hero(p[0] + jx, p[1], R, { view: 'front', mood: 'scared', lamp: false, sweat: true, armL: armTo(R, 'front', -1, [-R * 1.0, -R * 4.6]), armR: armTo(R, 'front', 1, [R * 1.0, -R * 4.6]) });
      S.c.strokeStyle = 'rgba(255,240,180,.8)'; S.c.lineWidth = 5; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 2, r1 = R * 1.6 + Math.sin(t * 40 + i) * 6; S.c.beginPath(); S.c.moveTo(p[0] + Math.cos(a) * r1, p[1] - R * 4.95 + Math.sin(a) * r1); S.c.lineTo(p[0] + Math.cos(a) * (r1 + R * .5), p[1] - R * 4.95 + Math.sin(a) * (r1 + R * .5)); S.c.stroke(); }
    });
    pill(t, A('buzz', 6), 99, W / 2, 160, 'BZZZZZ', { bg: '#e8a91f', size: 70, rot: Math.sin(t * 40) * .04 });
  }, { tr: 'cut' });
  const tBoom = A('explodes', 6) + .05; fx(tBoom, 'glass', 0); fx(tBoom, 'zap', 0); fx(tBoom + .3, 'zap', -4); fx(tBoom, 'hit', -6);
  for (let i = 0; i < 5; i++) fx(tBoom + .45 + i * .13, 'clank', -22, 2.4);
  shot(A('light', 6) - .15, (lt, d, t) => {   // лампа над 9-м рядом взрывается: искры и осколки падают на пол
    const b = tBoom - (A('light', 6) - .15);
    camera(lt, [[0, W / 2, 420, 1.15], [b, W / 2, 380, 1.25], [d, W / 2, 520, 1.0]], { hand: 4, shakes: [b], shake: 26, hits: [b] }, () => {
      setCam({ x: 0, z: 100, y: 120, f: 900, pitch: 380 });
      aisleLit(t, { light: (i, tt) => i === 1 ? (tt < tBoom ? flick(i, tt) : 0) : flick(i, tt), sign: 'AISLE 9' });
      const lp = proj(0, AISLE.lampY, 480), fl = proj(0, 0, 480);
      sparks(t, tBoom, lp[0], lp[1] + 20, { n: 80, speed: 650, floor: fl[1] + 120, g: 1500, life: 2.4, seed: 3, dir: Math.PI / 2, cone: 3.6 });
      sparks(t, tBoom + .3, lp[0] + 80, lp[1] + 20, { n: 30, speed: 700, floor: fl[1] + 120, g: 2600, life: 1.2, seed: 8, dir: Math.PI / 2, cone: 2.4 });
      shards(t, tBoom, lp[0], lp[1] + 20, { n: 22, floor: fl[1] + 120, size: 16, spread: 900 });
      puff(t, tBoom, lp[0], lp[1] + 20, { n: 14, spread: 200, color: '220,220,210', a: .5, g: 0, cone: TAU });
    });
    if (t > tBoom && t < tBoom + .12) { S.c.fillStyle = `rgba(255,250,220,${.8 * (1 - (t - tBoom) / .12)})`; S.c.fillRect(0, 0, W, H); }
  }, { tr: 'cut' });
  const tDark = A('dark', 6) - .5; fx(A('everything', 6) - .1, 'powerdown', 0); fx(tDark + .9, 'amb:dark'); fx(tDark + .9, 'mus', 0); fx(tDark + 1.2, 'heartbeat', -3);
  shot(A('and', 6) - .15, (lt, d, t) => {   // лампы гаснут ряд за рядом — от дальних к ближним, остаются только глаза
    setCam({ x: 0, z: -150, y: 160, f: 1050 });
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2 + 40, 1.12]], { hand: 3 }, () => {
      const off = i => clamp(((A('everything', 6) - .1) + (10 - i) * .07 - t) / .05);
      aisleLit(t, { light: (i, tt) => off(i) * flick(i, tt), amb: .15 * clamp((tDark + .6 - t) / .5) + .02, fridge: clamp((tDark + .3 - t) / .3) });
      const p = proj(0, 0, 250), R = cam.f * R0 / p[2], dk = clamp((t - tDark - .2) / .6);
      hero(p[0], p[1], R, { view: 'front', mood: 'scared', lamp: false, tint: ['#02040a', .6 * dk] });
      if (dk > .9) { S.c.fillStyle = '#000'; S.c.fillRect(-200, -200, W + 400, H + 400); for (const s of [-1, 1]) { const ex = p[0] + s * R * .3, ey = p[1] - R * 4.9; const bl = blink(t, 7) ? .1 : 1; S.c.fillStyle = '#f4f4f4'; ell(ex, ey, R * .17, R * .17 * bl); S.c.fill(); S.c.fillStyle = '#000'; ell(ex + Math.sin(t * 2) * R * .05, ey, R * .07, R * .07 * bl); S.c.fill(); } }
    });
  }, { tr: 'cut' });

  // ===== 40–44. наука: солнечная буря =====
  const tSun = A("here's", 7) - .2; fx(tSun, 'amb:space'); fx(tSun, 'mus', .45); fx(A('throws', 7), 'sizzle', 0); fx(A('throws', 7), 'hit', -6);
  shot(tSun, (lt, d, t) => {
    camera(lt, [[0, 760, 540, 1.3], [d, 900, 540, 1.0]], { hand: 2 }, () => {
      spaceBg(t); sun(t, 640, 540, 380); cme(t, 640, 540, -.05, 1400, clamp((t - A('throws', 7)) / 4), { r0: 60, r1: 520 });
    });
    pill(t, A('sun', 7), 99, 640, 140, 'THE SUN', { bg: '#e2622a', size: 56 });
  }, { tr: 'dip' });
  fx(A('giant', 7), 'whoosh', 0, 1.2); fx(A('solar', 7), 'hit', -4);
  shot(A('giant', 7) - .2, (lt, d, t) => {   // облако частиц летит к Земле, магнитосфера сжимается
    const k = clamp((t - A('throws', 7)) / 4);
    camera(lt, [[0, 1200, 540, .62], [d, 1700, 540, .7]], { hand: 2 }, () => {
      spaceBg(t); sun(t, -200, 540, 380); cme(t, -200, 540, 0, 2600, k, { r0: 80, r1: 700 });
      magneto(t, 2700, 540, 180, clamp((k - .7) / .3), .5); earth(t, 2700, 540, 180, { spin: 4, dayDir: 1 });
    });
    pill(t, A('solar', 7), 99, W / 2, 160, 'SOLAR STORM', { bg: '#c62828', size: 64 });
  }, { tr: 'whip', dir: 1 });
  fx(A('hits', 7), 'hit', 0); fx(A('hits', 7), 'zap', -6); fx(A('sky', 7, 0), 'sparkle', -2);
  shot(A('when', 7) - .15, (lt, d, t) => {   // удар: овал сияния вспыхивает и сползает к югу
    const hk = clamp((t - A('hits', 7)) / 1.5);
    camera(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2 - 60, 1.2]], { hand: 3, shakes: [A('hits', 7) - (A('when', 7) - .15)] }, () => {
      spaceBg(t); magneto(t, W / 2, 560, 380, 1 - hk * .3, .5 + .3 * hk); earth(t, W / 2, 560, 380, { spin: 3, aur: .4 + hk * .6, spread: hk, dayDir: -1 });
      for (let i = 0; i < 80; i++) { const ph = ((t * .8 + rnd(i, 3)) % 1), y = 560 + (rnd(i, 4) - .5) * 900; S.c.fillStyle = `rgba(255,190,90,${.6 * (1 - ph)})`; ell(-100 + ph * 900 * (1 - hk * .2), y, 4, 4); S.c.fill(); }
    });
  }, { tr: 'cut' });
  fx(A('ground', 7), 'zap', -8); fx(A('electric', 7), 'buzz', -6, 2.5);
  shot(A('and', 7, 0) - .15, (lt, d, t) => {   // земля в разрезе: по грунту ползут токи
    camera(lt, [[0, W / 2, H / 2, 1.05], [d, W / 2, H / 2, 1.0]], { hand: 2 }, () => {
      const c = S.c; S.c.save(); S.c.translate(0, -500); sky(t, { aur: 1 }); S.c.restore();
      const g = c.createLinearGradient(0, 380, 0, H); g.addColorStop(0, '#3a2c22'); g.addColorStop(1, '#1a120c'); c.fillStyle = g; c.fillRect(-200, 380, W + 400, H);
      c.fillStyle = '#2a3a22'; c.fillRect(-200, 370, W + 400, 26);
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(0,0,0,${.15 + rnd(i, 2) * .2})`; ell(rnd(i, 3) * W, 450 + rnd(i, 4) * 600, 10 + rnd(i, 5) * 30, 6 + rnd(i, 6) * 12); c.fill(); }
      const k = clamp((t - A('ground', 7)) / 1.5);
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (let j = 0; j < 7; j++) { const y0 = 470 + j * 85; c.strokeStyle = `rgba(110,220,255,${.5 * k})`; c.lineWidth = 4; c.beginPath();
        for (let x = -100; x < W + 100; x += 20) { const y = y0 + noise1(x * .006 + j * 4, 2) * 40 + noise1(x * .03 - t * 3, j) * 8; x > -100 ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
        for (let p = 0; p < 4; p++) { const x = ((t * 500 + p * 520 + j * 170) % (W + 200)) - 100, y = y0 + noise1(x * .006 + j * 4, 2) * 40; glow(x, y, 50 * k, '#b8f0ff', .8 * k); } }
      c.restore();
    });
    pill(t, A('electric', 7), 99, W / 2, 300, 'ELECTRIC CURRENT', { bg: '#2f86d8', size: 56 });
  }, { tr: 'whip', dir: 1 });
  hudAt(0, null); hudAt(A('year', 2), 'YEAR 7'); hudAt(A('purpose', 2) + .6, null); hudAt(A('it', 3) - .3, 'DAY 1'); hudAt(A("here's", 7) - .2, null);
  noSubAt(A('year', 2) - .1, A('store', 2) - .25); noSubAt(A('purpose', 2) + .6, A('it', 3) - .3);
  const tLines = A('long', 7) - .15; fx(A('antennas', 7), 'zap', -2); fx(A('soak', 7), 'zap', 0); fx(A('soak', 7) + .2, 'hit', -4); fx(A('up', 7) + .1, 'glass', -10);
  shot(tLines, (lt, d, t) => {   // ЛЭП ночью: по проводам бегут импульсы, трансформатор искрит
    const cur = clamp((t - tLines) / 2);
    camera(lt, [[0, 1500, 560, 1.0], [d, 2300, 560, 1.05]], { hand: 3, shakes: [A('soak', 7) - tLines] }, v => {
      layer(v, .1, [1900, 560], () => sky(t, { aur: 1 })); layer(v, .4, [1900, 560], () => skyline(t, {}));
      S.c.fillStyle = '#06080d'; S.c.fillRect(-1200, 800, 6400, 600);
      const P = [0, 1, 2, 3, 4, 5].map(i => [400 + i * 700, 830]); P.forEach(([x, y]) => pylon(x, y, 560));
      for (const yy of [.72, .88]) for (const s of [-1, 1]) wires(t, P.map(([x, y]) => [x + s * 560 * .25, y - 560 * yy]), 50, cur, { seed: yy * 10 + s });
      const tx = 2900, ty = 830; shade(() => { S.c.beginPath(); S.c.rect(tx - 140, ty - 220, 280, 220); }, '#5a6470', { bbox: [tx - 140, ty - 220, 280, 220], line: 5 });
      for (let i = 0; i < 4; i++) { S.c.fillStyle = '#9aa3ae'; rr(tx - 120 + i * 70, ty - 290, 36, 80, 10); S.c.fill(); }
      if (t > A('soak', 7)) { sparks(t, A('soak', 7), tx, ty - 250, { n: 50, speed: 900, floor: ty, g: 2200, life: 1.4, seed: 4 }); glow(tx, ty - 150, 500, '#ff7a30', .4 * fireFlicker(t)); fire(t, tx, ty - 200, 200, 200 * clamp((t - A('soak', 7) - .3) / .5), { seed: 12, n: 5 }); }
    });
    pill(t, A('antennas', 7), 99, W / 2, 170, 'POWER LINES = ANTENNAS', { bg: '#e8a91f', size: 54 });
  }, { tr: 'whip', dir: 1 });
  if (WORDS.some(x => x.p >= 8)) buildPart2({ A, fx, shot, hudAt, noSubAt, w, TX, get WORDS() { return WORDS; } });
  if (WORDS.some(x => x.p >= 25)) buildPart3({ A, fx, shot, hudAt, noSubAt, w, TX, get WORDS() { return WORDS; } });
  if (WORDS.some(x => x.p >= 48)) buildPart4({ A, fx, shot, hudAt, noSubAt, w, TX, get WORDS() { return WORDS; } });
  SHOTS.sort((a, b) => a[0] - b[0]);
}

// ---------- HUD по времени ----------
function hudLabel(t) { let h = null; for (const e of HUDS) if (t >= e[0] && (!h || e[0] >= h[1])) h = [e[1], e[0]]; return h && h[0] ? h : null; }
const noSubs = t => NOSUB.some(([a, b]) => t >= a && t < b);

export async function setup(q) {
  IT = !!(q && q.get && q.get('lang') === 'it');
  if (IT) { globalThis.IT_LANG = true; await import('./it_text.js'); PARAS = await (await fetch('/videos/ep01_blackout/paras.json')).json(); }   // перевод надписей в кадре
  const j = await (await fetch('/videos/ep01v2/' + (IT ? 'it/words.json' : 'words.json') + '?' + Date.now())).json();
  DUR = j.duration; WORDS = chunkWords(j.words.map(x => ({ ...x })), 6);
  TX.L = [shelfTex('cans', 1), shelfTex('boxes', 2), shelfTex('cans', 4), shelfTex('mixed', 3)];
  TX.R = [shelfTex('mixed', 5), shelfTex('cans', 6), shelfTex('water', 7), shelfTex('boxes', 8)];
  build(); return { duration: DUR };
}
const SUB_IT = { y: 1000, size: 48, keys: ['fortunata', 'quarantamila', 'cibo', 'acqua', 'freddo', 'persone', 'settimo', 'fuoco', 'accendino', 'apposta', 'verde', 'rosse', 'scintille', 'buio', 'solare', 'tempesta', 'antenne', 'venerdì', 'venti', 'marta', 'royce', 'leo', 'esattori'],
  hot: ['fuoco', 'esplode', 'buio', 'sbagli', 'niente', 'mai', 'morta', 'muore', 'sangue', 'sanguinano', 'scorbuto', 'catene'] };
export function frame(t) {
  const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  scenes(t, SHOTS, DUR);
  const h = hudLabel(t); if (h) hudDay(t, h[0], h[1]);
  globalThis.NO_TR = true;   // субтитры не переводить (в IT они уже итальянские)
  if (!noSubs(t)) subtitles(t, WORDS, IT ? SUB_IT : { y: 1000, size: 48, keys: ['luckiest', 'forty', 'thousand', 'food', 'water', 'cold', 'people', 'seven', 'fire', 'lighter', 'purpose', 'green', 'red', 'thousand', 'sparks', 'dark', 'solar', 'storm', 'antennas', 'friday', 'twenty'], hot: ['fire', 'explodes', 'dark', 'wrong'] });
  globalThis.NO_TR = false;
  if (t < 2.7) { const k = 1 - clamp((t - 2.4) / .3); outlined('10 YEARS', W / 2, 140, 120, { scale: k, rot: -.02 }); outlined('NO POWER', W / 2, 262, 130, { fill: UI.key, scale: k, rot: .02 }); }
  finish(t, { grain: .06, vignette: .55 });
  if (t < .05) { c.fillStyle = '#000'; c.globalAlpha = 1 - t / .05; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}
export function sfx() { return { dur: DUR, ev: SFX.sort((a, b) => a[0] - b[0]) }; }
