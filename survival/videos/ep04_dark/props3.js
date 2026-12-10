// Предметы и крупные планы части 3 (ep04): красный фонарь на двери, лампа и лопата, топор и кабель, лежащие в темноте,
// фары грузовика, сапоги в снегу, иней-«галактика», чердак с лампами, пакет семян, фонарик героя. Всё — функции кадра f(t).
import { S, TAU, clamp, lerp, eIO, eOut, rnd, noise1, fbm1, ell, rr, rgba, mixC, glow, shards, sparks, contactShadow, proj, cam, outlined, UI, DC, hero, handPos, armTo } from './kit.js';
const W = 1920, H = 1080, INK = '#0b0d12';
const cl = clamp;

// ---------------------------------------------------------------- предметы в руке героя (propL/propR(ctx,[x,y],R))
// фонарик: ang — направление луча (рад от вертикали вниз, как у drawStick: sin->x, cos->y); on 0..1
export const torchProp = (ang, on = 0) => (c, [x, y], R) => {
  const dx = Math.sin(ang), dy = Math.cos(ang), L = R * .95, w = R * .26;
  c.save(); c.translate(x, y); c.rotate(-ang + Math.PI); c.translate(0, 0);
  c.fillStyle = '#2b2f36'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, R * .05); c.beginPath(); c.roundRect(-w / 2, -L * .15, w, L * .7, w * .25); c.fill(); c.stroke();
  c.fillStyle = '#8a929e'; c.beginPath(); c.roundRect(-w * .72, -L * .45, w * 1.44, L * .32, w * .2); c.fill(); c.stroke();
  c.fillStyle = on > .01 ? mixC('#c8d0d8', '#ffffff', on) : '#5a6068'; c.beginPath(); c.ellipse(0, -L * .46, w * .6, w * .18, 0, 0, TAU); c.fill();
  c.restore();
};
// лопата/топор: ang — направление древка от кисти (как выше), blade — вынос лезвия
export const toolProp = (ang, kind = 'shovel') => (c, [x, y], R) => {
  c.save(); c.translate(x, y); c.rotate(-ang + Math.PI); const L = R * (kind === 'axe' ? 2.2 : 3.4);
  c.strokeStyle = '#6a4a2a'; c.lineWidth = R * .2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, R * .55); c.lineTo(0, -L); c.stroke();
  c.strokeStyle = INK; c.lineWidth = R * .04; c.beginPath(); c.moveTo(R * .1, R * .55); c.lineTo(R * .1, -L); c.stroke();
  if (kind === 'shovel') { c.fillStyle = '#9aa3ae'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, R * .05); c.beginPath(); c.moveTo(-R * .26, -L); c.lineTo(R * .26, -L); c.lineTo(R * .6, -L - R * 1.35); c.quadraticCurveTo(0, -L - R * 1.75, -R * .6, -L - R * 1.35); c.closePath(); c.fill(); c.stroke(); }
  else { c.fillStyle = '#aab2bc'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, R * .05); c.beginPath(); c.moveTo(-R * .1, -L + R * .2); c.lineTo(R * .15, -L + R * .1); c.lineTo(R * .95, -L - R * .45); c.lineTo(R * 1.05, -L + R * .75); c.lineTo(R * .15, -L + R * .55); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
};
// гриб в руке
export const mushProp = (c, [x, y], R) => { c.save(); c.translate(x, y - R * .25); c.fillStyle = '#e8dcc0'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, R * .05); c.beginPath(); c.roundRect(-R * .12, -R * .1, R * .24, R * .5, R * .06); c.fill(); c.stroke();
  c.fillStyle = '#b89a6a'; c.beginPath(); c.ellipse(0, -R * .14, R * .42, R * .28, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); };

// ---------------------------------------------------------------- грузовик Коула спереди (фары слепят на камеру)
export function truckFront(x, y, k, t, o = {}) {
  const c = S.c, w = 2.6 * k, h = 3.1 * k, bl = Math.sin(t * 11 + (o.seed || 0) * 2) > 0 ? 1 : .15;
  c.save(); c.translate(x, y); contactShadow(0, 2, w * 1.5, 0, .55);
  c.fillStyle = '#7e8590'; c.strokeStyle = INK; c.lineWidth = Math.max(2, k * .05); c.beginPath(); c.roundRect(-w * .62, -h * .38, w * 1.24, h * .38, k * .08); c.fill(); c.stroke();   // отвал
  c.fillStyle = '#c8760f'; c.beginPath(); c.roundRect(-w / 2, -h * .95, w, h * .62, k * .12); c.fill(); c.stroke();
  c.fillStyle = '#10151c'; c.beginPath(); c.roundRect(-w * .42, -h * .9, w * .84, h * .27, k * .08); c.fill(); c.stroke();
  c.fillStyle = '#1a1c20'; c.fillRect(-w * .3, -h * .36, w * .6, h * .1);
  c.fillStyle = '#e09020'; c.fillRect(-w * .26, -h * 1.05, w * .52, h * .11); c.fillStyle = rgba('#ffc040', bl); ell(0, -h * 1.1, k * .2, k * .13); c.fill();
  for (const sx of [-1, 1]) { c.fillStyle = '#fff6d8'; ell(sx * w * .36, -h * .52, k * .2, k * .15); c.fill(); }
  c.restore();
  const on = o.lit ?? 1; for (const sx of [-1, 1]) { glow(x + sx * w * .36, y - h * .52, k * 4, '#fff0c8', .3 * on); glow(x + sx * w * .36, y - h * .52, k * 2.2, '#ffffff', .9 * on); }
  glow(x, y - h * 1.1, k * 2.2, '#ffa010', .7 * bl * on);
}

// ---------------------------------------------------------------- красный фонарь на двери (краска, кисть)
export function doorPaint(t, lt, d, o = {}) {
  const c = S.c, k = eOut(cl((lt - .3) / (d - .9)));
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3a2a20'); g.addColorStop(1, '#241a14'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { const x = i * 330 - 20; c.fillStyle = i % 2 ? 'rgba(0,0,0,.12)' : 'rgba(255,230,200,.03)'; c.fillRect(x, 0, 330, H); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke();
    for (let j = 0; j < 9; j++) { c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 2; c.beginPath(); const y = rnd(i * 9 + j, 4) * H; c.moveTo(x + 20, y); c.bezierCurveTo(x + 120, y + 14, x + 220, y - 12, x + 310, y + 6); c.stroke(); } }
  // нарисованный фонарь проявляется мазками сверху вниз
  c.save(); c.translate(960, 480); const s = 4.2; c.scale(s, s); c.beginPath(); c.rect(-60, -110, 120, 40 + 190 * k); c.clip();
  c.strokeStyle = '#d02418'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(0, -72, 20, Math.PI, 0); c.stroke();
  c.fillStyle = '#c42216'; c.beginPath(); c.moveTo(-26, -62); c.lineTo(26, -62); c.lineTo(31, 48); c.lineTo(-31, 48); c.closePath(); c.fill();
  c.fillStyle = '#e8501e'; c.fillRect(-12, -36, 24, 62); c.strokeStyle = '#8a1208'; c.lineWidth = 2.6; for (const xx of [-16, 0, 16]) { c.beginPath(); c.moveTo(xx, -62); c.lineTo(xx * 1.2, 48); c.stroke(); }
  c.fillStyle = '#8a1208'; c.fillRect(-34, 46, 68, 7);
  c.fillStyle = 'rgba(208,36,24,.6)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-26 + i * 9, 52); c.lineTo(-24 + i * 9, 52 + 10 + rnd(i, 3) * 26 * k); c.lineTo(-18 + i * 9, 52); c.fill(); }
  c.restore();
  glow(960, 520, 520, '#ff2a18', .3 * k);
  // рука в чёрном рукаве с кистью
  const bx = 960 + Math.sin(lt * 3.1) * 50, tipY = 480 + (-70 + 190 * k) * 4.2 + 20;
  c.save(); c.translate(bx + 245, tipY + 342); c.rotate(-.55);
  c.fillStyle = '#12151a'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-70, 0, 190, 620, 50); c.fill(); c.stroke();     // рукав
  c.fillStyle = '#1b1f26'; c.beginPath(); c.roundRect(-84, -80, 218, 130, 46); c.fill(); c.stroke();                                               // перчатка
  c.strokeStyle = '#6a4a2a'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(20, -60); c.lineTo(-30, -330); c.stroke();             // кисть
  c.fillStyle = '#d02418'; c.beginPath(); c.moveTo(-58, -330); c.lineTo(0, -330); c.lineTo(-10, -420); c.lineTo(-46, -420); c.closePath(); c.fill();
  c.restore();
}

// ---------------------------------------------------------------- удар лопатой по лампе (макро). tHit — локальное время удара
export function lampClose(t, lt, d, tHit, o = {}) {
  const c = S.c, hit = lt >= tHit, u = hit ? lt - tHit : 0, fl = hit ? 0 : .85 + .15 * noise1(lt * 20, 3);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#12081a'); g.addColorStop(1, '#2a1030'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // каркас теплицы
  c.strokeStyle = 'rgba(120,140,180,.5)'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 90); c.lineTo(W, 40); c.moveTo(300, 0); c.lineTo(700, 1080); c.stroke();
  // лампа на цепях
  const lx = 920 + (hit ? Math.sin(u * 14) * 26 * Math.exp(-u * 4) : 0), ly = 440, lw = 1020, lh = 150;
  c.strokeStyle = '#8a929e'; c.lineWidth = 10; for (const dx of [-380, 380]) { c.beginPath(); c.moveTo(lx + dx, ly - lh / 2); c.lineTo(lx + dx * .7, -20); c.stroke(); }
  c.save(); c.translate(lx, ly); c.rotate(hit ? Math.sin(u * 14) * .05 * Math.exp(-u * 4) : 0);
  c.fillStyle = '#2f333b'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-lw / 2, -lh / 2, lw, lh, 18); c.fill(); c.stroke();
  const pan = hit ? mixC('#ff3fb0', '#1a1020', cl(u * 6)) : mixC('#3a1230', '#ff3fb0', fl);
  c.fillStyle = pan; c.beginPath(); c.roundRect(-lw / 2 + 24, -lh / 2 + 22, lw - 48, lh - 44, 10); c.fill();
  if (!hit) { c.fillStyle = rgba('#ffc4ec', fl); c.beginPath(); c.roundRect(-lw / 2 + 70, -22, lw - 140, 44, 20); c.fill(); }
  else { c.strokeStyle = `rgba(255,200,240,${.9 * Math.exp(-u * 5)})`; c.lineWidth = 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-60 + rnd(i, 3) * 120, -lh / 2); c.lineTo(-200 + rnd(i, 4) * 400, lh / 2 * (rnd(i, 5) - .5) * 2); c.stroke(); } }
  c.restore();
  if (!hit) { glow(lx, ly + 80, 900, '#ff3fb0', .55 * fl); glow(lx, ly + 60, 400, '#ffd0f0', .5 * fl); }
  else { const f = Math.exp(-u * 9); glow(lx, ly, 1100, '#ffd0f0', .9 * f); glow(lx, ly, 500, '#ffffff', f); }
  // растения внизу (бобы), на них сыплются осколки
  for (let i = 0; i < 9; i++) { const x = 80 + i * 220 + rnd(i, 9) * 60, h2 = 180 + rnd(i, 2) * 120; c.fillStyle = mixC('#1f5a28', '#3a7a30', rnd(i, 3)); c.beginPath(); c.ellipse(x, 1080, 90, h2, rnd(i, 5) * .4 - .2, Math.PI, 0); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
  if (!hit) glow(W / 2, 1000, 1000, '#ff3fb0', .18 * fl);
  // лопата: замах справа-снизу, удар
  const sw = hit ? 1 : eIO(cl(lt / tHit)), sx = lerp(1850, lx + 120, sw ** .8), sy = lerp(1180, ly + 40, sw ** .8) + (hit ? 0 : -Math.sin(sw * Math.PI) * 40), ang = lerp(-.4, -1.0, sw);
  c.save(); c.translate(sx, sy); c.rotate(ang + (hit ? Math.min(.15, u * 2) : 0));
  c.strokeStyle = '#6a4a2a'; c.lineWidth = 44; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 900); c.stroke();
  c.fillStyle = '#9aa3ae'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(-60, 0); c.lineTo(60, 0); c.lineTo(120, -250); c.quadraticCurveTo(0, -340, -120, -250); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(-40, -10); c.lineTo(-90, -220); c.lineTo(-60, -230); c.lineTo(-20, -10); c.fill();
  c.restore();
  if (hit) { shards(t, t - u, lx, ly + 20, { n: 46, floor: 1000, seed: o.seed || 7, size: 26, spread: 1100 }); sparks(t, t - u, lx, ly, { n: 36, speed: 900, floor: 1040, seed: 9, dir: Math.PI / 2, cone: Math.PI * 1.4 }); }
}

// ---------------------------------------------------------------- Мила закрывает глаза Томасу (по грудь, крупно)
export function coverEyes(x, y, s, t, o = {}) {
  const c = S.c, k = o.k ?? 1, tr = Math.sin(t * 40) * 1.2 * (o.shake ?? 1);
  DC.bust('mila', x + 50, y + 150, s * .95, { mood: 'scared', facing: -1, look: [-.3, .1] });
  const tx = x - 40 + tr, ty = y + 260, R = 36 * s * .7;
  DC.bust('tomas', tx, ty, s * 1.15, { mood: 'scared', eyes: 'closed', facing: 1 });
  // руки Милы: рукава от плеч к лицу Томаса, ладони поверх глаз
  const R2 = 36 * s * 1.15 * .7, ey = ty - R2 * 1.05 + R2 * .05, ex = tx;
  for (const sd of [-1, 1]) {
    const sx0 = x + 50 + sd * 36 * s * .95 * .96 * 1.1 + (sd > 0 ? 40 : -40), sy0 = y + 150 + 50;
    c.strokeStyle = '#7c1f33'; c.lineWidth = R2 * .5 * (1 + (sd > 0 ? 0 : .0)); c.lineCap = 'round'; c.beginPath(); c.moveTo(sx0, sy0); c.quadraticCurveTo((sx0 + ex) / 2 + sd * 50, (sy0 + ey) / 2 + 80, ex + sd * R2 * .3, ey + 10); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#e8e0d6'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(ex + sd * R2 * .32, ey + 6, R2 * .36, R2 * .3, sd * .2, 0, TAU); c.fill(); c.stroke();
  }
}

// ---------------------------------------------------------------- Агнес рубит кабель ветряка. tCut — локальное время удара
export function cableCut(t, lt, d, tCut) {
  const c = S.c, cut = lt >= tCut, u = cut ? lt - tCut : 0;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#02030a'); g.addColorStop(.62, '#0d1422'); g.addColorStop(1, '#1b2434'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(230,240,255,${.25 + .5 * rnd(i, 3)})`; c.fillRect(rnd(i, 1) * W, rnd(i, 2) * 560, 2, 2); }
  // холм со снегом
  c.fillStyle = '#c4d0e0'; c.beginPath(); c.moveTo(0, 760); c.bezierCurveTo(500, 690, 1100, 700, W, 640); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  const sg = c.createLinearGradient(0, 700, 0, H); sg.addColorStop(0, 'rgba(20,30,52,.35)'); sg.addColorStop(1, 'rgba(8,12,24,.8)'); c.fillStyle = sg; c.fillRect(0, 640, W, 440);
  // мачта и лопасти (замедляются после удара)
  const mx = 1560, my = 700, mh = 640, spd = 3.2 * (cut ? Math.exp(-u * 1.1) : 1), ang = (cut ? 3.2 * (1 - Math.exp(-u * 1.1)) / 1.1 * 0 : 0) + (cut ? 0 : 0);
  const a0 = cut ? 3.2 * tCut + 3.2 * (1 - Math.exp(-u * 1.1)) / 1.1 : 3.2 * lt;
  c.strokeStyle = '#b4bec8'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx, my - mh); c.stroke();
  for (let b = 0; b < 3; b++) { const a = a0 + b * TAU / 3, L = 520; c.fillStyle = '#dfe5ea'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(mx, my - mh); c.lineTo(mx + Math.sin(a) * L + Math.cos(a) * 26, my - mh - Math.cos(a) * L + Math.sin(a) * 26); c.lineTo(mx + Math.sin(a) * L - Math.cos(a) * 6, my - mh - Math.cos(a) * L - Math.sin(a) * 6); c.lineTo(mx - Math.cos(a) * 22, my - mh - Math.sin(a) * 22); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = '#b4bec8'; ell(mx, my - mh, 26, 26); c.fill();
  // кабель вдоль снега от основания мачты к кадру слева
  const cy = x => 800 + (x < 1000 ? 0 : -(x - 1000) * .12) + Math.sin(x * .004) * 6, cx0 = 960;
  c.strokeStyle = '#06080c'; c.lineWidth = 16; c.lineCap = 'round';
  c.beginPath(); c.moveTo(mx, my + 4); for (let x = mx; x >= (cut ? cx0 + 30 + u * 40 : -20); x -= 40) c.lineTo(x, cy(x)); c.stroke();
  c.beginPath(); c.moveTo(cut ? cx0 - 30 - u * 40 : cx0, cy(cx0)); for (let x = cx0 - 30; x >= -20; x -= 40) c.lineTo(x, cy(x) + (cut ? Math.sin(u * 6 + x * .01) * 4 * Math.exp(-u * 2) : 0)); c.stroke();
  // Агнес: замах и удар
  const sw = cut ? 1 : eIO(cl(lt / tCut)), aa = lerp(2.65, .35, sw), ea = lerp(.15, .5, sw), ax = 930, ay = 1000, s = 3.7;
  const info = DC.agnes(ax, ay, s, { facing: 1, mood: 'determined', armR: [aa, ea], armL: [aa - .5, ea], look: [.4, .5], lean: lerp(-.1, .12, sw) });
  const hd = info.hand(1), ang2 = aa + ea;
  c.save(); c.translate(hd[0], hd[1]); c.rotate(Math.PI - ang2); const L = info.R * 4.4;
  c.strokeStyle = '#6a4a2a'; c.lineWidth = info.R * .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, info.R * .5); c.lineTo(0, -L); c.stroke();
  c.fillStyle = '#aab2bc'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-info.R * .08, -L + info.R * .4); c.lineTo(info.R * .1, -L + info.R * .15); c.lineTo(info.R * 1.05, -L - info.R * .5); c.lineTo(info.R * 1.15, -L + info.R * .9); c.lineTo(info.R * .1, -L + info.R * .7); c.closePath(); c.fill(); c.stroke();
  c.restore();
  if (cut) { const f = Math.exp(-u * 7); glow(cx0, cy(cx0), 420, '#bfe0ff', .9 * f); glow(cx0, cy(cx0), 160, '#ffffff', f); sparks(t, t - u, cx0, cy(cx0) - 6, { n: 46, speed: 700, floor: 880, seed: 12, dir: -Math.PI / 2, cone: Math.PI * 1.1 }); }
}

// ---------------------------------------------------------------- лежащие в теплице (3D, вид с пола): голова + тело позади
const LIE = { hero: { top: '#2c9fa0', pants: '#33415c', skin: '#f1e8dc', hat: '#8c8a4e', sc: '#c8321e' }, agnes: { top: '#2b4a34', pants: '#6a6d72', skin: '#e6dfd4', hat: null, hair: '#dcdad4' },
  mila: { top: '#7c1f33', pants: '#26262e', skin: '#e8e0d6', hat: null, hair: '#241a16' }, tomas: { top: '#e0b020', pants: '#2a3550', skin: '#eadfd2', hat: '#2f5fb0' } };
export function lyingAt3(st, X, Z, who, o = {}) {
  const L = LIE[who], p0 = proj(X, 12, Z); if (p0[2] < 60) return;
  st.add(p0[2], () => {
    const c = S.c, f = cam.f, sc = o.sc ?? (who === 'tomas' ? .72 : who === 'agnes' ? .9 : who === 'mila' ? .96 : 1), side = o.side ?? 1, sh = side * 8;
    const P = (dx, y, dz) => proj(X + dx, y, Z + dz); const pts = (a) => a.map(q => P(...q));
    const body = pts([[-24 * sc + sh, 4, 34 * sc], [24 * sc + sh, 4, 34 * sc], [20 * sc + sh, 4, 100 * sc], [-20 * sc + sh, 4, 100 * sc]]), top = pts([[-24 * sc + sh, 32 * sc, 34 * sc], [24 * sc + sh, 32 * sc, 34 * sc], [20 * sc + sh, 26 * sc, 100 * sc], [-20 * sc + sh, 26 * sc, 100 * sc]]);
    const legs = pts([[-18 * sc + sh, 4, 100 * sc], [18 * sc + sh, 4, 100 * sc], [14 * sc + sh, 4, 175 * sc], [-14 * sc + sh, 4, 175 * sc]]), legT = pts([[-18 * sc + sh, 22 * sc, 100 * sc], [18 * sc + sh, 22 * sc, 100 * sc], [14 * sc + sh, 16 * sc, 175 * sc], [-14 * sc + sh, 16 * sc, 175 * sc]]);
    const poly = (q, fill) => { c.beginPath(); q.forEach((v, i) => i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1.5, f * .9 / p0[2]); c.stroke(); };
    const lit = o.lit ?? 1, tint = a => mixC('#04060b', a, .35 + .55 * lit);
    poly([legs[3], legs[2], legT[2], legT[3]], tint(L.pants)); poly([legT[0], legT[1], legT[2], legT[3]], tint(L.pants));
    poly([body[0], body[1], top[1], top[0]], tint(mixC(L.top, '#000', .3))); poly([top[0], top[1], top[2], top[3]], tint(L.top));
    if (who === 'hero') { const pk = P(sh, 40 * sc, 70 * sc); c.fillStyle = tint('#d9791a'); c.beginPath(); c.ellipse(pk[0], pk[1], f * 20 / pk[2], f * 14 / pk[2], 0, 0, TAU); c.fill(); c.stroke(); }
    // голова
    const hp = P(sh * .6, 22 * sc, -2), R = f * 13.5 * sc / hp[2]; c.fillStyle = tint(L.skin); c.strokeStyle = INK; c.lineWidth = Math.max(1.5, R * .09); c.beginPath(); c.arc(hp[0], hp[1], R, 0, TAU); c.fill(); c.stroke();
    if (L.hair) { c.fillStyle = tint(L.hair); c.beginPath(); c.arc(hp[0], hp[1] - R * .1, R * 1.02, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill(); c.stroke(); if (who === 'agnes') { c.beginPath(); c.arc(hp[0] - R * .1, hp[1] - R * 1.1, R * .38, 0, TAU); c.fill(); c.stroke(); } }
    if (L.hat) { c.fillStyle = tint(L.hat); c.beginPath(); c.ellipse(hp[0], hp[1] - R * .6, R * 1.15, R * .5, 0, Math.PI, 0); c.fill(); c.beginPath(); c.roundRect(hp[0] - R * 1.3, hp[1] - R * .75, R * 2.6, R * .26, R * .1); c.fill(); c.stroke(); }
    // глаза: широко открыты, смотрят вверх
    c.fillStyle = INK; for (const sd of [-1, 1]) { ell(hp[0] + sd * R * .36, hp[1] + R * .05, R * .12, R * .15); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = Math.max(1, R * .08); for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(hp[0] + sd * R * .6, hp[1] - R * .24); c.lineTo(hp[0] + sd * R * .2, hp[1] - R * .34); c.stroke(); }
    c.beginPath(); c.moveTo(hp[0] - R * .2, hp[1] + R * .55); c.lineTo(hp[0] + R * .2, hp[1] + R * .55); c.stroke();
    if (who === 'hero') { c.fillStyle = tint(L.sc); const nk = P(0, 12, 22); c.beginPath(); c.ellipse(nk[0], nk[1], f * 20 / nk[2], f * 8 / nk[2], 0, 0, TAU); c.fill(); }
    // контактная тень на полу
    contactShadow((body[0][0] + body[1][0]) / 2, (body[0][1] + legs[2][1]) / 2, Math.abs(body[1][0] - body[0][0]) * 1.5, 0, .5);
  }, { kind: 'lying' });
}

// ---------------------------------------------------------------- голова героя набок, крупно (лежит на полу)
export function faceLying(x, y, R, o = {}) {
  const c = S.c, ang = o.ang ?? -1.38; c.save(); c.translate(x, y); c.rotate(ang); c.translate(-x, -(y - R * 4.95));
  hero(x, y, R, { view: 'front', mood: o.mood || 'scared', lamp: false, look: o.look || [0, -.2], blink: o.blink ?? 0, light: o.light ?? .6, rim: o.rim });
  c.restore();
}
// косые полосы фар по кадру: dir ±1, t0 — старт (локально), speed px/с, a
export function lightBars(lt, t0, dir, a = .5, o = {}) {
  const c = S.c, u = (lt - t0) * (o.speed ?? 900); if (u < -400) return; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(dir > 0 ? -300 + u : W + 300 - u, 0);
  const g = c.createLinearGradient(-180, 0, 180, 0); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(.5, `rgba(255,244,214,${a})`); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g;
  for (const off of [0, 420]) { c.save(); c.transform(1, 0, -.35, 1, off, 0); c.fillRect(-180, -100, 360, H + 200); c.restore(); } c.restore();
}

// ---------------------------------------------------------------- сапоги в снегу (шаги к камере)
export function bootsSnow(t, lt, d) {
  const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0e18'); g.addColorStop(.5, '#1a2434'); g.addColorStop(1, '#2a3646'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  glow(960, 380, 1300, '#fff0c8', .38); glow(960, 420, 500, '#ffffff', .22);   // фары за спиной идущего
  c.fillStyle = '#c8d4e4'; c.fillRect(0, 640, W, 440); const sg = c.createLinearGradient(0, 640, 0, H); sg.addColorStop(0, 'rgba(255,240,210,.35)'); sg.addColorStop(1, 'rgba(10,16,30,.55)'); c.fillStyle = sg; c.fillRect(0, 640, W, 440);
  // отпечатки
  for (let i = 0; i < 5; i++) { const x = 1100 - i * 130 + (i % 2 ? 60 : -60), y = 700 + i * 55; c.fillStyle = 'rgba(20,30,50,.45)'; ell(x, y, 80 - i * 6, 28 - i * 2); c.fill(); }
  const step = (lt * 1.35) % 2, which = Math.floor(lt * 1.35) % 2, ph = lt * 1.35 % 1, lift = Math.sin(Math.min(1, ph / .8) * Math.PI) * 120;
  for (const sd of [-1, 1]) { const mine = (sd === 1) === (which === 0), x = 960 + sd * 220 + (mine ? ph * -sd * 30 : 0), y = 880 + (mine ? ph * 70 : 0), l = mine ? lift * (1 - ph * .2) : 0;
    c.save(); c.translate(x, y - l); contactShadow(0, l + 8, 380, l, .6);
    c.fillStyle = '#14100e'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(-90, -460); c.lineTo(90, -460); c.lineTo(100, -150); c.lineTo(150, -70); c.quadraticCurveTo(170, 0, 130, 10); c.lineTo(-130, 10); c.quadraticCurveTo(-170, 0, -150, -70); c.lineTo(-100, -150); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#2a2018'; c.fillRect(-135, 0, 270, 22); c.fillStyle = 'rgba(255,240,210,.22)'; c.beginPath(); c.moveTo(-90, -440); c.lineTo(-60, -440); c.lineTo(-70, -150); c.lineTo(-100, -150); c.fill();
    c.fillStyle = '#e4ecf6'; c.beginPath(); c.ellipse(-30, -150, 110, 26, 0, 0, TAU); c.fill(); c.restore(); }
  for (let i = 0; i < 14; i++) { const ph2 = (lt * .5 + rnd(i, 2)) % 1; c.fillStyle = `rgba(235,245,255,${.5 * (1 - ph2)})`; ell(300 + rnd(i, 3) * 1300, 900 - ph2 * 160, 8 + rnd(i, 4) * 12, 6); c.fill(); }
}

// ---------------------------------------------------------------- иней на стекле: свет фонаря превращает его в «галактику»
export function frostGalaxy(t, lt, d, tPeak) {
  const c = S.c, bx = lerp(260, 1660, eIO(cl(lt / (tPeak))) ) , by = 520 + Math.sin(lt * .8) * 30, act = lt < tPeak ? eIO(cl(lt / tPeak)) : Math.exp(-(lt - tPeak) * .5) * 0 + 1;
  const mv = lt > tPeak + .8 ? (lt - tPeak - .8) : 0, px = lt < tPeak ? bx : lerp(1660, 2400, eIO(cl(mv / 1.6))), a = lt < tPeak ? .45 + .55 * act : cl(1 - mv / 1.6);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05070d'); g.addColorStop(1, '#0b1220'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  glow(px, by, 1000, '#cfe4ff', .18 * a);
  // переплёт (стойка рамы)
  c.fillStyle = '#10161f'; c.fillRect(0, 0, 90, H); c.fillRect(W - 90, 0, 90, H);
  // кристаллы: ветви-«папоротники»
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const ox = rnd(i, 1) * W, oy = rnd(i, 2) * H, L = 120 + rnd(i, 3) * 220, a0 = rnd(i, 4) * TAU, dist = Math.hypot(ox - px, oy - by), light = Math.exp(-((dist / 520) ** 2)) * a;
    const br = (x, y, ang, len, dep) => { const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len; c.strokeStyle = `rgba(${150 + 105 * light},${185 + 70 * light},${230 + 25 * light},${.12 + .85 * light})`; c.lineWidth = Math.max(1, (4 - dep) * (1 + light)); c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
      if (dep < 3) { br(x + (x2 - x) * .45, y + (y2 - y) * .45, ang + .8, len * .5, dep + 1); br(x + (x2 - x) * .45, y + (y2 - y) * .45, ang - .8, len * .5, dep + 1); br(x2, y2, ang + .18, len * .55, dep + 1); } };
    br(ox, oy, a0, L, 0); }
  c.restore();
  // звёздная пыль: искры на кристаллах в луче
  for (let i = 0; i < 260; i++) { const x = rnd(i, 7) * W, y = rnd(i, 8) * H, dist = Math.hypot(x - px, y - by), light = Math.exp(-((dist / 480) ** 2)) * a; if (light < .05) continue;
    const tw = .4 + .6 * Math.sin(t * (3 + rnd(i, 9) * 6) + i); c.fillStyle = `rgba(235,246,255,${light * tw})`; ell(x, y, 1.5 + rnd(i, 10) * 3 * light, 1.5 + rnd(i, 10) * 3 * light); c.fill(); if (rnd(i, 11) > .93) glow(x, y, 26 * light + 4, '#ffffff', .8 * light * tw); }
  glow(px, by, 260, '#ffffff', .35 * a);
}

// ---------------------------------------------------------------- чердак: ящик с четырьмя старыми лампами
export function atticBox(t, lt, d) {
  const c = S.c, k = eOut(cl(lt / 1.2));
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e0a08'); g.addColorStop(1, '#241a12'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // стропила
  c.strokeStyle = '#2a1c12'; c.lineWidth = 30; for (const x of [200, 700, 1200, 1700]) { c.beginPath(); c.moveTo(x - 300, 0); c.lineTo(x + 100, 700); c.stroke(); }
  c.fillStyle = '#1a120c'; c.fillRect(0, 760, W, 320); c.fillStyle = 'rgba(255,255,255,.03)'; for (let i = 0; i < 10; i++) c.fillRect(0, 760 + i * 32, W, 3);
  const cx = 960, cy = 760, fl = .85 + .15 * fbm1(t * 6, 4);
  // фонарь Агнес слева на балке
  glow(420, 560, 900, '#ffb860', .5 * fl); glow(420, 560, 250, '#fff0c0', .6 * fl);
  c.fillStyle = '#3a2a1a'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(cx - 560, cy - 250, 1120, 260, 14); c.fill(); c.stroke();   // деревянный ящик
  c.fillStyle = '#4a3622'; c.fillRect(cx - 552, cy - 160, 1104, 14); c.fillRect(cx - 552, cy - 70, 1104, 14);
  // лампы в ящике: сложены, блестят
  for (let i = 0; i < 4; i++) { const x = cx - 420 + i * 280, y = cy - 270 - Math.sin(Math.min(1, k) * 3.14 + i) * 0, lift = (1 - k) * 90 * (1 - i * .1);
    c.save(); c.translate(x, y - lift); c.rotate((i - 1.5) * .04); c.fillStyle = '#3a3e46'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(-110, -34, 220, 64, 12); c.fill(); c.stroke();
    c.fillStyle = mixC('#40283a', '#ff9ad8', .35 * fl); c.beginPath(); c.roundRect(-96, -22, 192, 40, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-90, -26, 100, 6); c.restore();
    glow(x, y - 20 - lift, 190, '#ff9ad8', .25 * fl); }
  // тюль пыли в луче
  for (let i = 0; i < 70; i++) { const ph = (t * .05 + rnd(i, 2)) % 1; c.fillStyle = `rgba(255,220,170,${.4 * Math.sin(ph * 3.14)})`; ell(rnd(i, 1) * W, 100 + ph * 800 + Math.sin(t + i) * 10, 2, 2); c.fill(); }
  // Агнес справа, наклонилась
  DC.agnes(1530, 1070, 3.3, { facing: -1, mood: 'neutral', look: [-.5, .3], lean: -.05, armL: [-.8, .5], armR: [.3, .2] });
}

// ---------------------------------------------------------------- пакет семян (читает Томас)
export function seedPacket(x, y, s, lt, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.rotate(o.rot ?? -.05); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(-150 + 12, -210 + 16, 300, 420, 14); c.fill();
  c.fillStyle = '#e8dcb0'; c.strokeStyle = INK; c.lineWidth = 6; rr(-150, -210, 300, 420, 14); c.fill(); c.stroke();
  c.fillStyle = '#3f8a3a'; c.fillRect(-150, -210, 300, 110); c.fillStyle = '#d8f0c8'; c.font = '60px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POTATO', 0, -153);
  c.fillStyle = '#b8883a'; c.beginPath(); c.ellipse(0, 10, 90, 60, .2, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#8a6020'; for (let i = 0; i < 6; i++) { ell(-50 + i * 20, -10 + (i % 3) * 20, 5, 4); c.fill(); }
  c.fillStyle = '#3a3a3a'; c.font = '34px Anton'; c.fillText('PLANT IN SPRING', 0, 130); c.fillText('KEEP IN LIGHT', 0, 172);
  c.restore();
}
// детский палец ведёт по строке
export function fingerLine(x, y, k) { const c = S.c; c.fillStyle = '#eadfd2'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(x - 22, y, 44, 260, 22); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 22, y + 140); c.lineTo(x + 22, y + 140); c.stroke(); }

// ---------------------------------------------------------------- цифровой таймер «минута тишины»
export function timer(t, lt, t0, t1, x, y, size = 190) {
  const k = cl((lt - t0) / (t1 - t0)), sec = Math.floor(k * 60), s = `0:${String(sec).padStart(2, '0')}`; if (lt < t0 - .2) return;
  outlined(s, x, y, size, { fill: k > .98 ? '#ff6a4a' : '#cfe0f6', alpha: cl((lt - t0 + .2) * 5), sw: .1 });
}
