// Предметы части 1 ep04: чайка, бутерброд, чашка, самокат, качели, радио, термометр, трансформатор, реактор, машины и т.д.
// Все функции рисуют в мировых координатах текущего контекста S.c. (x, y) — точка опоры на земле, если не сказано иное.
import { S, TAU, clamp, lerp, eIO, eOut, rnd, noise1, fbm1, spring, ell, rr, rgba, mixC, glow, puff, outlined, UI, walkPose, W, H } from './kit.js';
import { drawStick } from '../../styles/stick/stickman.js';
export const INK = '#1b1b1f';
export { W, H };

// ---------------------------------------------------------------- люди
// стикмен-кукла (в нашем стиле вид всегда спереди). p: mood, look, blink, lean, armL, armR, legL, legR, facing, walk (фаза), tilt
export function stick(x, y, R, O, p = {}) {
  const c = S.c; let pose = { outfit: O, mood: p.mood || 'neutral', look: p.look || [0, 0], blink: p.blink || 0, lean: p.lean || 0, ponySw: p.ponySw ?? Math.sin(S.t * 3 + (p.i || 0)) * .2, tilt: p.tilt || 0, back: p.back };
  const i = p.i || 0;
  if (p.walk != null) { const w = walkPose(p.walk, p.k || 1); pose = { ...pose, legL: w.legL, legR: w.legR, armL: w.armL, armR: w.armR }; y -= w.bob * R / 36; }
  else { const sw = noise1(S.t * .7 + i * 3.1, i) * .08; pose.armL = [-.15 + sw, 0]; pose.armR = [.15 - sw, 0]; }
  for (const k of ['armL', 'armR', 'legL', 'legR']) if (p[k]) pose[k] = p[k];
  c.save(); if (p.alpha != null) c.globalAlpha *= p.alpha;
  if (p.facing === -1) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
  drawStick(c, x, y, R, pose);
  if (p.phone) phoneInHand(x, y, R, p.facing === -1 ? -1 : 1, p.phoneOn !== false);
  c.restore();
}
// телефон над головой (человек снимает на камеру): рука поднята, экран светится
export function phoneInHand(x, y, R, dir, on = true) {
  const c = S.c, hx = x + dir * R * 1.75, hy = y - R * 6.1;
  c.fillStyle = '#15171c'; c.strokeStyle = '#000'; c.lineWidth = Math.max(1, R * .05); c.beginPath(); c.roundRect(hx - R * .3, hy - R * .55, R * .6, R * 1.0, R * .08); c.fill(); c.stroke();
  if (on) { c.fillStyle = 'rgba(190,225,255,.95)'; c.fillRect(hx - R * .24, hy - R * .48, R * .48, R * .84); glow(hx, hy, R * 2.2, '#9fd0ff', .35); }
}
// посадить человека за стол: рисуем только то, что выше столешницы (clipTop — y линии среза), дальше столешница поверх
export function seatedClip(x, R, clipY, fn) {
  const c = S.c; c.save(); c.beginPath(); c.rect(x - R * 9, clipY - R * 12, R * 18, R * 12 + (clipY - clipY)); c.clip(); fn(); c.restore();
}
// ---------------------------------------------------------------- стол и мелочи кафе
// круглый столик на ножке; s — масштаб земли (g.s), возвращает y столешницы
export function table(x, y, s, o = {}) {
  const c = S.c, top = y - 88 * s, rx = 46 * s, ry = 12 * s;
  c.fillStyle = 'rgba(0,0,0,.22)'; ell(x, y + 2 * s, 36 * s, 7 * s); c.fill();
  c.fillStyle = '#2a2d33'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, 2.2 * s);
  rr(x - 4 * s, top, 8 * s, 84 * s, 2 * s); c.fill(); c.stroke();
  ell(x, y - 2 * s, 28 * s, 6.5 * s); c.fill(); c.stroke();
  c.fillStyle = o.col || '#e9e2d2'; ell(x, top, rx, ry); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; ell(x - rx * .25, top - ry * .2, rx * .5, ry * .35); c.fill();
  return top;
}
export function chair(x, y, s, dir = 1, o = {}) {      // бистро-стул (виден только спинка и ножки), dir — куда смотрит
  const c = S.c; c.strokeStyle = '#26282d'; c.lineWidth = Math.max(2, 3.5 * s); c.lineCap = 'round';
  const w = 24 * s, sh = 50 * s;
  c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * .8, y - sh); c.moveTo(x + w, y); c.lineTo(x + w * .8, y - sh); c.stroke();
  c.fillStyle = o.col || '#b53a2e'; ell(x, y - sh, w * 1.1, 6 * s); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(x - w * .9, y - sh); c.lineTo(x - w * .95, y - sh - 42 * s); c.moveTo(x + w * .9, y - sh); c.lineTo(x + w * .95, y - sh - 42 * s); c.stroke();
  c.beginPath(); c.moveTo(x - w * .95, y - sh - 38 * s); c.quadraticCurveTo(x, y - sh - 30 * s, x + w * .95, y - sh - 38 * s); c.stroke();
}
// чашка (x,y — центр основания), sc=1 -> ширина 44; steam — сила пара 0..1
export function cup(x, y, sc, t, steam = 1, o = {}) {
  const c = S.c;
  c.fillStyle = '#f2efe8'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, 2.2 * sc);
  ell(x, y, 34 * sc, 8 * sc); c.fill(); c.stroke();                                  // блюдце
  c.beginPath(); c.moveTo(x - 22 * sc, y - 34 * sc); c.lineTo(x + 22 * sc, y - 34 * sc); c.quadraticCurveTo(x + 20 * sc, y - 2 * sc, x, y - 2 * sc); c.quadraticCurveTo(x - 20 * sc, y - 2 * sc, x - 22 * sc, y - 34 * sc); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(x + 25 * sc, y - 21 * sc, 8 * sc, -1.2, 1.4); c.stroke();
  c.fillStyle = '#5b3a24'; ell(x, y - 34 * sc, 21 * sc, 4.5 * sc); c.fill(); c.strokeStyle = INK; c.stroke();
  c.fillStyle = 'rgba(255,230,190,.55)'; ell(x - 4 * sc, y - 34.5 * sc, 9 * sc, 2 * sc); c.fill();
  if (steam > 0) for (let i = 0; i < 7; i++) { const ph = ((t * .55 + i / 7) % 1), px = x + Math.sin(ph * 7 + i * 2.1) * 8 * sc * (1 + ph), py = y - 38 * sc - ph * 90 * sc, r = (7 + ph * 16) * sc;
    const gr = c.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, `rgba(255,255,255,${.5 * steam * (1 - ph)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(px - r, py - r, r * 2, r * 2); }
}
export function sandwich(x, y, sc, o = {}) {      // на тарелке; x,y — центр тарелки. o.noPlate — только бутерброд
  const c = S.c; c.lineJoin = 'round';
  if (!o.noPlate) { c.fillStyle = '#f4f1ea'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, 2.2 * sc); ell(x, y, 60 * sc, 13 * sc); c.fill(); c.stroke(); ell(x, y - 1 * sc, 40 * sc, 8 * sc); c.strokeStyle = '#d6d1c4'; c.stroke(); }
  c.save(); c.translate(x, y - 3 * sc); if (o.rot) c.rotate(o.rot);
  const tri = (dx, col) => { c.beginPath(); c.moveTo(dx - 26 * sc, 0); c.lineTo(dx + 26 * sc, 0); c.lineTo(dx - 26 * sc, -34 * sc); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1.5, 2 * sc); c.stroke(); };
  c.save(); c.translate(0, 0);
  c.beginPath(); c.moveTo(-26 * sc, 0); c.lineTo(26 * sc, 0); c.lineTo(26 * sc, -9 * sc); c.lineTo(-26 * sc, -34 * sc); c.closePath(); c.fillStyle = '#e8b86a'; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1.5, 2 * sc); c.stroke();
  c.fillStyle = '#d9473b'; c.beginPath(); c.moveTo(-24 * sc, -8 * sc); c.lineTo(24 * sc, -8 * sc); c.lineTo(24 * sc, -12 * sc); c.lineTo(-24 * sc, -12 * sc); c.fill();
  c.fillStyle = '#5ab04a'; c.beginPath(); c.moveTo(-24 * sc, -12 * sc); c.lineTo(24 * sc, -12 * sc); c.lineTo(24 * sc, -15 * sc); c.lineTo(-24 * sc, -15 * sc); c.fill();
  c.restore(); c.restore();
}
// чайка. o: fly (0 стоит .. 1 летит; махи по t), dir ±1 (куда смотрит), head (поворот головы -1..1), beak (клюв открыт 0..1), flap — фаза взмаха (если задана)
export function gull(x, y, sc, t, o = {}) {
  const c = S.c, dir = o.dir || 1, fly = o.fly || 0, ph = o.flap ?? (t * 3.2);
  c.save(); c.translate(x, y); c.scale(dir * sc, sc); c.lineJoin = c.lineCap = 'round';
  const body = () => { c.beginPath(); c.ellipse(0, -34, 38, 20, -.12, 0, TAU); };
  if (!fly) { c.strokeStyle = '#d98a3a'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-5, -16); c.lineTo(-5, 0); c.moveTo(7, -16); c.lineTo(7, 0); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(-5, 0); c.lineTo(4, 0); c.moveTo(7, 0); c.lineTo(16, 0); c.stroke(); }
  else { c.strokeStyle = '#d98a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, -16); c.lineTo(-22, -4); c.moveTo(6, -16); c.lineTo(-14, -2); c.stroke(); }
  c.fillStyle = '#f5f6f2'; c.strokeStyle = INK; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(-34, -38); c.lineTo(-64, -30); c.lineTo(-60, -44); c.closePath(); c.fillStyle = '#e8eae6'; c.fill(); c.stroke();      // хвост
  c.fillStyle = '#f5f6f2'; body(); c.fill(); c.stroke();
  // крыло: стоит — сложено, летит — машет
  const wa = fly ? Math.sin(ph * TAU) * .9 : 0;
  c.save(); c.translate(-6, -44); c.rotate(-wa - (fly ? .25 : 0));
  if (!fly) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-24, -4, -52, -8); c.lineTo(-36, 8); c.quadraticCurveTo(-14, 14, 4, 6); c.closePath(); c.fillStyle = '#b9bfc6'; c.fill(); c.stroke();
    c.fillStyle = '#23262c'; c.beginPath(); c.moveTo(-52, -8); c.lineTo(-36, 8); c.lineTo(-44, 2); c.fill(); }
  else { c.rotate(-.5); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-8, -50, -20, -112); c.lineTo(-4, -108); c.quadraticCurveTo(14, -50, 20, 4); c.closePath(); c.fillStyle = '#b9bfc6'; c.fill(); c.stroke();
    c.fillStyle = '#23262c'; c.beginPath(); c.moveTo(-20, -112); c.lineTo(-4, -108); c.lineTo(-10, -86); c.lineTo(-18, -88); c.fill(); }
  c.restore();
  // голова
  const hx = 34 + (o.head || 0) * 6, hy = -58 + (o.headY || 0);
  c.fillStyle = '#f5f6f2'; c.beginPath(); c.moveTo(22, -46); c.quadraticCurveTo(26, -50, hx - 6, hy + 10); c.lineTo(hx + 8, hy + 12); c.quadraticCurveTo(34, -44, 40, -36); c.closePath(); c.fill();
  c.beginPath(); c.arc(hx, hy, 15, 0, TAU); c.fill(); c.stroke();
  const bo = (o.beak || 0) * .35;
  c.fillStyle = '#f2b52a'; c.beginPath(); c.moveTo(hx + 12, hy - 2); c.lineTo(hx + 38, hy + 1 - bo * 18); c.lineTo(hx + 13, hy + 5); c.closePath(); c.fill(); c.stroke();
  if (bo > 0) { c.beginPath(); c.moveTo(hx + 12, hy + 5); c.lineTo(hx + 36, hy + 7 + bo * 18); c.lineTo(hx + 12, hy + 9); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = '#d83a2a'; c.beginPath(); c.arc(hx + 30, hy + 3 - bo * 8, 2.4, 0, TAU); c.fill();
  c.fillStyle = '#ffe58a'; c.beginPath(); c.arc(hx + 3, hy - 4, 4.4, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(hx + 4, hy - 4, 2, 0, TAU); c.fill();
  c.restore();
}
// самокат: y — земля под колёсами, dir — направление, ph — вращение колёс; возвращает [x руля, y руля]
export function scooter(x, y, sc, dir, ph) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(dir * sc, sc); c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = INK; c.lineWidth = 4; c.fillStyle = '#e24b3b';
  c.beginPath(); c.roundRect(-34, -17, 62, 7, 3); c.fill(); c.stroke();
  c.strokeStyle = '#8f949c'; c.lineWidth = 5; c.beginPath(); c.moveTo(34, -11); c.lineTo(40, -86); c.stroke();
  c.beginPath(); c.moveTo(30, -88); c.lineTo(52, -88); c.stroke();
  for (const wx of [-30, 34]) { c.save(); c.translate(wx, -9); c.fillStyle = '#23262c'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.stroke();
    c.rotate(ph); c.strokeStyle = '#8f949c'; c.lineWidth = 2; c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.moveTo(0, -7); c.lineTo(0, 7); c.stroke(); c.restore(); }
  c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(50, -94, 5.5, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();   // звонок
  c.restore(); return [x + dir * 46 * sc, y - 88 * sc];
}
// кошка на подоконнике (силуэт-мультяшка), глаза закрыты, хвост качается
export function cat(x, y, sc, t, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(sc, sc); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = o.col || '#d9893a';
  const tw = Math.sin(t * 1.6) * 14;
  c.beginPath(); c.moveTo(70, -8); c.quadraticCurveTo(122 + tw, -10, 110 + tw, -64); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.lineWidth = 8; c.strokeStyle = c.fillStyle; c.stroke(); c.lineWidth = 3; c.strokeStyle = INK;
  c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(-76, -78, 0, -86); c.quadraticCurveTo(76, -86, 80, 0); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(-28, -96, 34, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-56, -112); c.lineTo(-54, -146); c.lineTo(-34, -124); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0, -118); c.lineTo(2, -148); c.lineTo(-18, -128); c.closePath(); c.fill(); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.arc(-40, -98, 7, .3, Math.PI - .3); c.moveTo(-6, 0); c.stroke(); c.beginPath(); c.arc(-14, -98, 7, .3, Math.PI - .3); c.stroke();
  c.fillStyle = '#e88aa0'; c.beginPath(); c.arc(-27, -86, 3.5, 0, TAU); c.fill();
  c.lineWidth = 2; c.beginPath(); c.moveTo(-26, -84); c.lineTo(-48, -80); c.moveTo(-26, -82); c.lineTo(-46, -74); c.moveTo(-26, -84); c.lineTo(-4, -80); c.moveTo(-26, -82); c.lineTo(-6, -74); c.stroke();
  c.restore();
}
// качели: рама + два сиденья; kids — [{x offset, O (outfit), R, phase}] ; возвращает ничего. h — высота рамы
export function swingSet(t, x, y, h, kids, o = {}) {
  const c = S.c, col = '#c6483a'; c.save(); c.lineCap = 'round';
  const top = y - h, hw = h * .55;
  c.strokeStyle = col; c.lineWidth = h * .035;
  for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(x + sx * hw, top); c.lineTo(x + sx * (hw + h * .22), y); c.moveTo(x + sx * hw, top); c.lineTo(x + sx * (hw - h * .12), y + h * .08); c.stroke(); }
  c.beginPath(); c.moveTo(x - hw - h * .04, top); c.lineTo(x + hw + h * .04, top); c.stroke();
  kids.forEach((k, i) => {
    const px = x + k.dx, L = h * .78, a = (k.amp ?? .45) * Math.sin(t * (k.w ?? 2.1) + (k.ph ?? i * 1.7)), sx = px + Math.sin(a) * L, sy = top + Math.cos(a) * L;
    c.strokeStyle = '#3a3d44'; c.lineWidth = Math.max(1.5, h * .012); c.beginPath(); c.moveTo(px - h * .06, top); c.lineTo(sx - h * .06, sy); c.moveTo(px + h * .06, top); c.lineTo(sx + h * .06, sy); c.stroke();
    c.save(); c.translate(sx, sy); c.rotate(a);
    if (k.O) { const R = k.R, q = 5, kick = Math.sin(t * (k.w ?? 2.1) + (k.ph ?? i * 1.7) + 1.3); c.save(); c.scale(1 / q, 1 / q);
      stick(0, (R * 2.25 - R * .05) * q, R * q, k.O, { mood: 'happy', armL: [.25, .3], armR: [-.25, -.3], legL: [1.45, -1.2 + kick * .3], legR: [1.45, -1.2 + kick * .3], blink: 0, ponySw: a }); c.restore(); }
    c.fillStyle = '#7a4a2a'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(-h * .1, -h * .015 + (k.O ? k.R * 0 : 0), h * .2, h * .03, h * .01); c.fill(); c.stroke();
    c.restore();
  });
  c.restore();
}
// ---------------------------------------------------------------- табло и UI
// красный LED-таймер в правом верхнем углу экрана (screen coords). sec — секунд осталось (может дробным)
export function timerHud(t, sec, o = {}) {
  const c = S.c, s = Math.max(0, sec), m = Math.floor(s / 60), ss = Math.floor(s % 60), txt = m + ':' + String(ss).padStart(2, '0'), big = o.big;
  const w = big ? 520 : 300, h = big ? 200 : 112, x = o.x ?? (W - w - 44), y = o.y ?? 40, urgent = s < 12 ? 1 : 0, bl = urgent && Math.floor(t * 2) % 2 ? .55 : 1;
  c.save(); c.globalAlpha *= o.alpha ?? 1;
  c.fillStyle = 'rgba(8,4,6,.82)'; rr(x, y, w, h, 18); c.fill(); c.strokeStyle = urgent ? '#ff3a2a' : 'rgba(255,90,60,.6)'; c.lineWidth = 4; c.stroke();
  glow(x + w / 2, y + h / 2, w * .75, '#ff2a1a', (.22 + .1 * urgent) * bl);
  c.font = `${h * .72}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(255,40,30,.14)'; c.fillText('8:88', x + w / 2, y + h / 2 + h * .03);
  c.fillStyle = '#ff3b2e'; c.globalAlpha *= bl; c.fillText(txt, x + w / 2, y + h / 2 + h * .03); c.restore();
}
// штамп-плашка
export function stampText(t, t0, text, x, y, size, o = {}) {
  const k = spring(t, t0, 3.4, .42); if (t < t0) return; const c = S.c;
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -.08); const sc = (1.7 - .7 * Math.min(1, k * 1.1)) * (o.scale || 1); c.scale(sc, sc);
  c.font = `${size}px Anton`; const w = c.measureText(text).width + size * .8;
  c.globalAlpha *= clamp((t - t0) * 12); c.strokeStyle = o.col || '#e83a2a'; c.lineWidth = size * .09; c.fillStyle = o.bg || 'rgba(10,6,8,.55)'; rr(-w / 2, -size * .62, w, size * 1.24, size * .12); c.fill(); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.col || '#e83a2a'; c.fillText(text, 0, size * .03); c.restore();
}
// ---------------------------------------------------------------- радио, термометр
export function radio(t, x, y, sc, o = {}) {      // старое ламповое радио; x,y — центр основания
  const c = S.c, on = o.on ?? 1; c.save(); c.translate(x, y); c.scale(sc, sc); c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.3)'; ell(0, 4, 190, 16); c.fill();
  c.strokeStyle = '#b8b2a4'; c.lineWidth = 5; c.beginPath(); c.moveTo(120, -250); c.lineTo(230, -520); c.stroke(); c.beginPath(); c.arc(230, -522, 7, 0, TAU); c.fillStyle = '#b8b2a4'; c.fill();
  c.fillStyle = '#8a5a34'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-175, -260, 350, 255, 26); c.fill(); c.stroke();
  c.fillStyle = '#a06c3e'; c.beginPath(); c.roundRect(-165, -252, 330, 40, 20); c.fill();
  c.fillStyle = '#2a2420'; c.beginPath(); c.roundRect(-150, -205, 190, 175, 14); c.fill(); c.stroke();
  c.strokeStyle = '#5b4a38'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-142, -192 + i * 19); c.lineTo(32, -192 + i * 19); c.stroke(); }
  c.fillStyle = '#e8d9a8'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(60, -205, 100, 62, 8); c.fill(); c.stroke();
  glow(110, -174, 150 * sc, '#ffcf6a', .22 * on);
  c.fillStyle = INK; c.font = '14px Anton'; c.textAlign = 'center'; c.fillText('BBC  FM  LW', 110, -190); c.strokeStyle = '#c9362a'; c.lineWidth = 3; c.beginPath(); const nx = 78 + (o.needle ?? .45) * 64 + Math.sin(t * 1.3) * 1.5 * on; c.moveTo(nx, -202); c.lineTo(nx, -146); c.stroke();
  for (const kx of [90, 140]) { c.fillStyle = '#2a2420'; c.beginPath(); c.arc(kx, -90, 24, 0, TAU); c.fill(); c.strokeStyle = '#d8d0bc'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(kx, -90); c.lineTo(kx + Math.cos(kx) * 18, -90 + Math.sin(kx) * 18); c.stroke(); }
  c.restore();
}
// осциллограмма голоса: рисует в экранных координатах рамку x,y,w,h; амплитуда a
export function wave(t, x, y, w, h, o = {}) {
  const c = S.c, a = o.a ?? 1, col = o.col || '#ffd23f'; c.save();
  if (o.bg !== false) { c.fillStyle = 'rgba(6,10,16,.75)'; rr(x - 16, y - h / 2 - 16, w + 32, h + 32, 18); c.fill(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2; c.stroke(); }
  c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 12; c.beginPath();
  for (let i = 0; i <= 120; i++) { const u = i / 120, env = Math.pow(Math.sin(u * Math.PI), .7), v = (Math.sin(u * 40 + t * 17) * .5 + noise1(u * 20 + t * 9, 3) * .8) * env * a * (.5 + .5 * Math.abs(Math.sin(t * 3.1 + u * 4)));
    i ? c.lineTo(x + u * w, y + v * h * .45) : c.moveTo(x + u * w, y + v * h * .45); }
  c.stroke(); c.restore();
}
// термометр во весь экран: значение v (°C) считается снаружи
export function thermometer(t, x, y, h, v, o = {}) {
  const c = S.c, lo = o.lo ?? -80, hi = o.hi ?? 30, f = clamp((v - lo) / (hi - lo)), tw = 70; c.save();
  c.fillStyle = 'rgba(220,235,250,.92)'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(x - tw / 2, y - h, tw, h, tw / 2); c.fill(); c.stroke();
  c.beginPath(); c.arc(x, y + 40, 78, 0, TAU); c.fill(); c.stroke();
  const col = v > 5 ? '#e8503a' : v > -30 ? '#6ec0ff' : '#3a7cff';
  c.fillStyle = col; c.beginPath(); c.arc(x, y + 40, 62, 0, TAU); c.fill();
  c.beginPath(); c.roundRect(x - 17, y - h * f - 4, 34, h * f + 60, 17); c.fill();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x - 10, y - h * f + 6, 6, Math.max(0, h * f - 6));
  c.font = '34px Anton'; c.textAlign = 'right'; c.textBaseline = 'middle';
  for (let d = hi; d >= lo; d -= 10) { const yy = y - h * (d - lo) / (hi - lo); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - tw / 2 - 26, yy); c.lineTo(x - tw / 2 - 4, yy); c.stroke(); c.fillStyle = d < 0 ? '#9fd8ff' : '#fff'; c.fillText(d + '°', x - tw / 2 - 36, yy); }
  c.restore();
}
// ---------------------------------------------------------------- электрика
export function pole(x, y, h, o = {}) {           // деревянный столб, поперечина, провода уходят за кадр
  const c = S.c, w = h * .035; c.save(); c.fillStyle = '#3a2c20'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.rect(x - w / 2, y - h, w, h); c.fill(); c.stroke();
  c.fillRect(x - h * .24, y - h * .96, h * .48, h * .035); c.strokeRect(x - h * .24, y - h * .96, h * .48, h * .035);
  c.strokeStyle = '#111'; c.lineWidth = 3; for (const dx of [-.22, 0, .22]) { c.beginPath(); c.moveTo(x - 2200, y - h * .94 + 60); c.quadraticCurveTo(x + dx * h * .5 - 900, y - h * .94 + 30, x + dx * h, y - h * .94); c.quadraticCurveTo(x + 900 + dx * h * .5, y - h * .94 + 30, x + 2200, y - h * .94 + 60); c.stroke(); }
  c.restore();
}
// трансформатор-бочка на столбе (центр x,y — центр бака); hum 0..1 — дрожит и светится
export function transformer(t, x, y, sc, hum = 0, o = {}) {
  const c = S.c, sh = hum * (Math.sin(t * 90) * 1.6 + Math.sin(t * 61) * 1.2); c.save(); c.translate(x + sh * sc, y); c.scale(sc, sc); c.lineJoin = 'round';
  c.fillStyle = '#6b727a'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(-60, -80, 120, 160, 20); c.fill(); c.stroke();
  const gr = c.createLinearGradient(-60, 0, 60, 0); gr.addColorStop(0, 'rgba(255,255,255,.25)'); gr.addColorStop(.35, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = gr; c.beginPath(); c.roundRect(-60, -80, 120, 160, 20); c.fill();
  c.strokeStyle = '#4a4f56'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-58, -50 + i * 30); c.lineTo(58, -50 + i * 30); c.stroke(); }
  c.fillStyle = '#d7d2c4'; c.strokeStyle = INK; c.lineWidth = 4; for (const bx of [-34, 0, 34]) { c.beginPath(); c.roundRect(bx - 9, -118, 18, 40, 6); c.fill(); c.stroke(); }
  if (hum > 0) { c.globalAlpha = hum * .55; c.fillStyle = '#ff8a3a'; c.beginPath(); c.roundRect(-60, -80, 120, 160, 20); c.globalCompositeOperation = 'lighter'; c.fill(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1; c.strokeStyle = `rgba(255,235,200,${.5 * (1 - ph) * hum})`; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 80 + ph * 120, 0, TAU); c.stroke(); } }
  c.restore();
}
export function lightbulb(x, y, r, on, t = 0, o = {}) {
  const c = S.c; if (on > 0) glow(x, y, r * 4.5, '#ffe9a0', .55 * on); c.save(); c.fillStyle = on > .3 ? '#fff4c8' : '#8a8f98'; c.strokeStyle = INK; c.lineWidth = Math.max(2, r * .09);
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#6c7078'; c.beginPath(); c.roundRect(x - r * .42, y + r * .85, r * .84, r * .6, r * .1); c.fill(); c.stroke(); c.restore();
}
// ---------------------------------------------------------------- машины (вид сбоку / сзади)
// кузов-хэтчбек сбоку: x,y — центр низа, w — длина; dir — куда едет; frost — иней 0..1; lights — фары горят; hazard — аварийка
export function carSide(t, x, y, w, col, o = {}) {
  const c = S.c, dir = o.dir || 1, h = w * .33, fr = o.frost || 0; c.save(); c.translate(x, y); c.scale(dir, 1); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.3)'; ell(0, 3, w * .55, h * .1); c.fill();
  const bob = o.bob || 0; c.translate(0, bob);
  c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .012);
  c.fillStyle = col; c.beginPath(); c.moveTo(-w * .5, -h * .18); c.lineTo(-w * .5, -h * .55); c.quadraticCurveTo(-w * .5, -h * .66, -w * .4, -h * .68); c.lineTo(-w * .27, -h * .72); c.lineTo(-w * .16, -h * 1.12); c.quadraticCurveTo(-w * .14, -h * 1.2, -w * .06, -h * 1.2);
  c.lineTo(w * .14, -h * 1.2); c.quadraticCurveTo(w * .2, -h * 1.18, w * .24, -h * 1.0); c.lineTo(w * .31, -h * .74); c.lineTo(w * .45, -h * .66); c.quadraticCurveTo(w * .5, -h * .62, w * .5, -h * .45); c.lineTo(w * .5, -h * .18); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = fr > .2 ? mixC('#2a3a4a', '#cfe0ee', fr * .7) : '#2a3442'; c.beginPath(); c.moveTo(-w * .14, -h * .76); c.lineTo(-w * .09, -h * 1.08); c.lineTo(w * .12, -h * 1.08); c.lineTo(w * .2, -h * .76); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(w * .03, -h * .76); c.lineTo(w * .03, -h * 1.08); c.stroke();
  for (const wx of [-w * .3, w * .3]) { c.fillStyle = '#16181c'; c.beginPath(); c.arc(wx, -h * .17, h * .24, 0, TAU); c.fill(); c.fillStyle = '#9aa0a8'; c.beginPath(); c.arc(wx, -h * .17, h * .13, 0, TAU); c.fill(); c.stroke(); }
  if (fr > 0) { c.fillStyle = `rgba(235,244,250,${.5 * fr})`; c.beginPath(); c.moveTo(-w * .5, -h * .6); c.lineTo(w * .5, -h * .5); c.lineTo(w * .5, -h * .66); c.quadraticCurveTo(w * .4, -h * .7, w * .3, -h * .76); c.lineTo(-w * .27, -h * .76); c.lineTo(-w * .5, -h * .64); c.fill();
    c.fillStyle = `rgba(240,248,252,${.8 * fr})`; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(-w * .45 + rnd(i, 4) * w * .9, -h * (.2 + rnd(i, 5) * .45), 1.4 + rnd(i, 6) * 2, 0, TAU); c.fill(); } }
  if (fr > .5) { c.fillStyle = `rgba(245,250,255,${.85 * fr})`; for (let i = 0; i < 34; i++) { c.beginPath(); c.arc(-w * .13 + rnd(i, 11) * w * .3, -h * (.8 + rnd(i, 12) * .28), 1.5 + rnd(i, 13) * 3, 0, TAU); c.fill(); } c.strokeStyle = `rgba(245,250,255,${.7 * fr})`; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const x0 = -w * .1 + i * w * .05; c.beginPath(); c.moveTo(x0, -h * .78); c.lineTo(x0 + w * .03, -h * 1.0); c.stroke(); } }
  if (o.lights) { c.fillStyle = '#fff6d0'; c.beginPath(); c.ellipse(w * .49, -h * .5, w * .02, h * .08, 0, 0, TAU); c.fill(); }
  if (o.tail) { c.fillStyle = '#ff2a1a'; c.beginPath(); c.ellipse(-w * .5, -h * .5, w * .015, h * .09, 0, 0, TAU); c.fill(); }
  if (o.hazard && Math.sin(t * 6.5) > 0) { for (const sx of [-w * .5, w * .5]) { c.fillStyle = '#ffa81e'; c.beginPath(); c.ellipse(sx, -h * .5, w * .02, h * .08, 0, 0, TAU); c.fill(); } }
  c.restore();
  if (o.lights) { c.save(); c.globalCompositeOperation = 'lighter'; const ex = x + dir * w * .5, ey = y - h * .5; const g = c.createLinearGradient(ex, ey, ex + dir * w * 3.6, ey + h * .6); g.addColorStop(0, 'rgba(255,240,190,.5)'); g.addColorStop(1, 'rgba(255,240,190,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(ex, ey - h * .06); c.lineTo(ex + dir * w * 3.6, ey - h * .6); c.lineTo(ex + dir * w * 3.6, ey + h * 1.2); c.lineTo(ex, ey + h * .08); c.fill(); c.restore(); }
  if (o.hazard && Math.sin(t * 6.5) > 0) { glow(x - w * .5 * dir, y - h * .5, w * .45, '#ffa81e', .5); glow(x + w * .5 * dir, y - h * .5, w * .45, '#ffa81e', .5); }
}
// вид сзади: легковушка (stoplights, окно с лицами/силуэтами)
export function carRear(t, x, y, w, col, o = {}) {
  const c = S.c, h = w * .62, fr = o.frost || 0; c.save(); c.translate(x, y + (o.bob || 0)); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.35)'; ell(0, 4, w * .6, h * .06); c.fill();
  c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .012);
  c.fillStyle = '#16181c'; for (const sx of [-1, 1]) { c.beginPath(); c.roundRect(sx * w * .4 - w * .07, -h * .24, w * .14, h * .24, 4); c.fill(); }
  c.fillStyle = col; c.beginPath(); c.roundRect(-w * .5, -h * .62, w, h * .46, w * .05); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-w * .44, -h * .6); c.lineTo(-w * .36, -h * 1.0); c.quadraticCurveTo(0, -h * 1.1, w * .36, -h * 1.0); c.lineTo(w * .44, -h * .6); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = fr > .1 ? mixC('#1c2430', '#c8dae8', fr * .75) : '#1c2430'; c.beginPath(); c.moveTo(-w * .38, -h * .66); c.lineTo(-w * .31, -h * .96); c.quadraticCurveTo(0, -h * 1.04, w * .31, -h * .96); c.lineTo(w * .38, -h * .66); c.closePath(); c.fill(); c.stroke();
  if (o.faces) o.faces(c, w, h);
  const br = o.brake ?? 0, tl = .55 + .45 * br;
  for (const sx of [-1, 1]) { c.fillStyle = `rgba(255,${40 + 30 * (1 - br)},30,${tl})`; c.beginPath(); c.roundRect(sx * w * .44 - w * .06, -h * .56, w * .12, h * .1, 4); c.fill(); c.stroke(); glow(sx * w * .44, -h * .5, w * (.3 + .3 * br), '#ff2a1a', .45 * tl); }
  c.fillStyle = '#e8e6dc'; c.beginPath(); c.roundRect(-w * .1, -h * .4, w * .2, h * .08, 3); c.fill(); c.stroke();
  c.restore();
}
export function fireBarrel(t, x, y, sc, seed = 1) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(sc, sc); c.fillStyle = '#4a3a30'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-28, -64); c.lineTo(28, -64); c.lineTo(32, 0); c.lineTo(-32, 0); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#2a2018'; for (const yy of [-44, -22]) { c.beginPath(); c.moveTo(-30, yy); c.lineTo(30, yy); c.stroke(); } c.restore();
}
// ---------------------------------------------------------------- реактор и энергетика
export function reactorDome(t, x, y, sc, o = {}) {      // купол реактора + труба/градирня; x,y — основание купола
  const c = S.c; c.save(); c.translate(x, y); c.scale(sc, sc); c.lineJoin = 'round';
  const lit = o.lit ?? 1;
  c.fillStyle = '#b9c0c8'; c.strokeStyle = INK; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-170, 0); c.lineTo(-170, -150); c.bezierCurveTo(-170, -330, 170, -330, 170, -150); c.lineTo(170, 0); c.closePath(); c.fill(); c.stroke();
  const gr = c.createLinearGradient(-170, 0, 170, 0); gr.addColorStop(0, 'rgba(255,255,255,.3)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = gr; c.fill();
  c.strokeStyle = '#8a929c'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-170, -30 - i * 38); c.lineTo(170, -30 - i * 38); c.stroke(); }
  c.fillStyle = '#e8503a'; c.fillRect(-60, -120, 120, 18);
  if (lit) { c.fillStyle = '#ffe9a0'; for (let i = 0; i < 6; i++) c.fillRect(-140 + i * 50, -24, 22, 14); }
  c.restore();
}
export function coolingTower(t, x, y, sc, steam = 1) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(sc, sc); c.fillStyle = '#c8cdd2'; c.strokeStyle = INK; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-130, 0); c.bezierCurveTo(-70, -120, -70, -240, -100, -400); c.lineTo(100, -400); c.bezierCurveTo(70, -240, 70, -120, 130, 0); c.closePath(); c.fill(); c.stroke();
  const gr = c.createLinearGradient(-130, 0, 130, 0); gr.addColorStop(0, 'rgba(255,255,255,.3)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = gr; c.fill();
  c.restore();
  if (steam > 0) { const k = sc; for (let i = 0; i < 14; i++) { const ph = (t * .12 + i / 14) % 1, px = x + (rnd(i, 2) - .5) * 120 * k + Math.sin(ph * 5 + i) * 30 * k, py = y - 400 * sc - ph * 420 * k, r = (50 + ph * 120) * k;
    const g2 = c.createRadialGradient(px, py, 0, px, py, r); g2.addColorStop(0, `rgba(235,240,245,${.4 * steam * (1 - ph)})`); g2.addColorStop(1, 'rgba(235,240,245,0)'); c.fillStyle = g2; c.fillRect(px - r, py - r, r * 2, r * 2); } }
}
// ---------------------------------------------------------------- еда / растения
export function plant(t, x, y, sc, health, o = {}) {      // росток в горшке: health 1 зелёный .. 0 бурый, поникший
  const c = S.c, col = mixC('#7a5a2a', '#4fb04a', health), col2 = mixC('#5a4220', '#2f8a34', health); c.save(); c.translate(x, y); c.scale(sc, sc); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = '#b5663a'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-50, -90); c.lineTo(50, -90); c.lineTo(38, 0); c.lineTo(-38, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#5a3a24'; ell(0, -90, 50, 10); c.fill(); c.stroke();
  const droop = 1 - health, sway = Math.sin(t * 1.4) * .03 * health;
  c.strokeStyle = col2; c.lineWidth = 9; c.beginPath(); c.moveTo(0, -92); c.quadraticCurveTo(droop * 30, -200 + droop * 40, droop * 120, -250 + droop * 150); c.stroke();
  for (const [k, side, ln] of [[.45, -1, 80], [.7, 1, 90], [.95, -1, 64]]) { const px = droop * 120 * k * k, py = -92 - (158 - droop * 110) * k; c.save(); c.translate(px, py); c.rotate(side * (1.0 + droop * 1.2) + sway);
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(ln * .5, -ln * .45, ln, 0); c.quadraticCurveTo(ln * .5, ln * .3, 0, 0); c.fill(); c.stroke(); c.restore(); }
  c.restore();
}
export function wheat(t, x, y, h, health, seed = 1) {   // колос пшеницы
  const c = S.c, col = mixC('#6a5230', '#e0b84a', health), g = mixC('#4a3a24', '#7aa840', health), bend = (1 - health) * (.6 + rnd(seed, 3) * .6) * (rnd(seed, 4) > .5 ? 1 : -1);
  c.save(); c.translate(x, y); c.rotate(bend + Math.sin(t * 1.5 + seed) * .03 * health); c.lineCap = 'round'; c.strokeStyle = g; c.lineWidth = h * .035; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h); c.stroke();
  c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 1.5; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * h * .03, -h * (.72 + i * .045), h * .028, h * .05, s * .4, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
export function tree(t, x, y, h, health, o = {}) {      // дерево: крона живая/мёртвая
  const c = S.c, tr = '#4a3626', lf = mixC('#3a3128', '#3f8a3a', health); c.save(); c.lineCap = 'round'; c.strokeStyle = tr; c.lineWidth = h * .06; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h * .5); c.stroke();
  for (const [a, l] of [[-.7, .35], [.6, .38], [-.25, .45], [.2, .5]]) { c.lineWidth = h * .035; c.beginPath(); c.moveTo(x, y - h * .38); c.lineTo(x + Math.sin(a) * h * l, y - h * (.38 + Math.cos(a) * l * .9)); c.stroke(); }
  c.fillStyle = lf; for (const [dx, dy, r] of [[0, -.78, .26], [-.2, -.62, .2], [.22, -.64, .2], [-.12, -.9, .16], [.14, -.88, .16]]) { c.globalAlpha = .45 + .55 * health; c.beginPath(); c.arc(x + dx * h, y + dy * h, r * h, 0, TAU); c.fill(); }
  c.globalAlpha = 1; c.restore();
}
// ---------------------------------------------------------------- небо: планеты, Луна
export function planet(t, x, y, r, kind, a = 1) {
  const c = S.c; if (a <= 0) return; c.save(); c.globalAlpha *= a;
  glow(x, y, r * 4, kind === 'mars' ? '#ff7a4a' : kind === 'jup' ? '#ffd9a0' : '#ffe9b8', .35);
  if (kind === 'sat') { c.strokeStyle = 'rgba(230,200,150,.85)'; c.lineWidth = r * .22; c.beginPath(); c.ellipse(x, y, r * 2.1, r * .6, -.35, Math.PI, TAU); c.stroke(); }
  const base = kind === 'mars' ? '#d8602f' : kind === 'jup' ? '#e2c49a' : '#e8d3a0'; c.fillStyle = base; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
  if (kind === 'jup') for (let i = -3; i <= 3; i++) { c.fillStyle = i % 2 ? 'rgba(150,100,60,.5)' : 'rgba(255,240,220,.35)'; c.fillRect(x - r, y + i * r * .26 - r * .08, r * 2, r * .16); }
  if (kind === 'mars') { c.fillStyle = 'rgba(120,40,20,.4)'; c.beginPath(); c.arc(x - r * .2, y + r * .1, r * .35, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x, y - r * .92, r * .3, 0, TAU); c.fill(); }
  const sh = c.createRadialGradient(x - r * .4, y - r * .4, r * .1, x, y, r * 1.05); sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = sh; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  if (kind === 'sat') { c.strokeStyle = 'rgba(240,215,170,.9)'; c.lineWidth = r * .22; c.beginPath(); c.ellipse(x, y, r * 2.1, r * .6, -.35, 0, Math.PI); c.stroke(); }
  c.restore();
}
export function moon(t, x, y, r, lit = 1) {
  const c = S.c; glow(x, y, r * 3.2, '#cfe0ff', .3 * lit); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
  c.fillStyle = mixC('#0c0f16', '#e8e6dc', lit); c.fillRect(x - r, y - r, r * 2, r * 2);
  c.fillStyle = `rgba(120,120,130,${.35 * lit})`; for (const [dx, dy, rr2] of [[-.3, -.2, .22], [.25, .1, .3], [-.1, .4, .16], [.35, -.35, .12]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, rr2 * r, 0, TAU); c.fill(); }
  c.restore(); c.strokeStyle = rgba('#8aa0c8', .12 + .1 * lit); c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
}
// чёрная «дыра» на месте Солнца: круглый диск без звёзд + тонкое слабое кольцо
export function sunHole(t, x, y, r, o = {}) {
  const c = S.c, a = o.a ?? 1; c.save(); c.globalAlpha *= a; c.fillStyle = '#000'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  const pulse = .6 + .4 * Math.sin(t * 1.3); c.strokeStyle = `rgba(255,190,120,${(o.ring ?? .22) * pulse})`; c.lineWidth = Math.max(1.5, r * .02); c.beginPath(); c.arc(x, y, r * 1.03, 0, TAU); c.stroke();
  c.strokeStyle = `rgba(150,170,255,${(o.ring ?? .22) * .5})`; c.lineWidth = Math.max(1, r * .012); c.beginPath(); c.arc(x, y, r * 1.09, 0, TAU); c.stroke(); c.restore();
}
// большой рубильник (выключатель неба): angle 0 = включено (вверх), 1 = выключено (вниз)
export function bigSwitch(t, x, y, sc, k) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(sc, sc); c.lineJoin = 'round';
  c.fillStyle = '#d8d3c6'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.roundRect(-110, -170, 220, 340, 28); c.fill(); c.stroke();
  c.fillStyle = '#2a2d33'; c.beginPath(); c.roundRect(-52, -110, 104, 220, 26); c.fill(); c.stroke();
  const ang = lerp(-.55, .55, k); c.save(); c.translate(0, 0); c.rotate(0); const ty = lerp(-60, 60, k);
  c.fillStyle = k < .5 ? '#f4efe0' : '#c9362a'; c.beginPath(); c.roundRect(-40, ty - 44, 80, 88, 14); c.fill(); c.stroke(); c.restore();
  c.fillStyle = '#2a2d33'; c.font = '34px Anton'; c.textAlign = 'center'; c.fillText('ON', 0, -128); c.fillText('OFF', 0, 150);
  c.restore();
}
// телефон у уха (разговор): рука поднята, x,y — ноги человека, R — радиус головы
export function phoneEar(x, y, R, dir = 1) {
  const c = S.c, hx = x + dir * R * 1.02, hy = y - R * 4.95; c.save(); c.translate(hx, hy); c.rotate(dir * .12);
  c.fillStyle = '#15171c'; c.strokeStyle = '#000'; c.lineWidth = Math.max(1.5, R * .05); c.beginPath(); c.roundRect(-R * .17, -R * .55, R * .34, R * 1.1, R * .07); c.fill(); c.stroke();
  c.fillStyle = 'rgba(190,225,255,.9)'; c.fillRect(-R * .11, -R * .46, R * .1, R * .8); c.restore(); glow(hx + dir * R * .1, hy, R * 1.2, '#9fd0ff', .18);
}
