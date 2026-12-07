// ep06: предметы и инфографика. Координаты кадра 1920×1080.
import { S, TAU, clamp, lerp, inv, eIO, eOut, rnd, noise1, spring, ell, rr, rgba, mixC, poly } from '../../engine2/core.js';
import { glow, puff } from '../../engine2/fx.js';
import { outlined as T, UI, fmt } from '../../engine2/ui.js';
import { personDraw } from '../../engine2/people.js';
import * as B from './bugs.js';
export { infoBg, bigText, phone, radio, gaugeBar } from '../ep05_ocean/props.js';
import { infoBg, bigText } from '../ep05_ocean/props.js';
const W = 1920, H = 1080;

// цифровые часы (4:16 -> 4:17)
export function clock(t, lt, x, y, s, txt, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#0a0c10'; rr(-260, -110, 520, 220, 26); c.fill(); c.strokeStyle = '#2a2e36'; c.lineWidth = 8; c.stroke();
  c.fillStyle = o.col || '#ff3a2a'; c.font = '150px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 6); glow(0, 0, 260, o.col || '#ff3a2a', .2);
  c.restore();
}
// сравнение масштаба: насекомое рядом с привычным предметом. kind: 'ant' | 'wasp' | 'mosq'; k — рост 0..1 (насекомое растёт)
export function scaleCmp(t, lt, kind, k, o = {}) {
  const c = S.c; infoBg(t, '#14100a'); const gy = 820;
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, gy, W, 4);
  const g = lerp(.01, 1, eIO(k));
  if (kind === 'ant') { dog(t, 620, gy, 1); B.ant(t, 1250, gy, 520 * g, { dist: lt * 120, seed: 4 }); }
  if (kind === 'wasp') { moto(620, gy, 1); B.wasp(t, 1300, gy - 260 - 60 * Math.sin(lt * 2), 640 * g, { facing: -1 }); }
  if (kind === 'mosq') { cow(t, 600, gy, 1); B.mosquito(t, 1320, gy - 300, 560 * g, { facing: -1 }); }
  if (o.label) bigText(lt, .2, o.label, W / 2, 180, 96, { fill: UI.key });
  if (o.sub) bigText(lt, .5, o.sub, W / 2, 960, 56);
}
export function dog(t, x, y, s) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#b07a3a';
  for (const lx of [-120, -80, 80, 120]) { c.fillRect(lx - 12, -160, 24, 160); } rr(-170, -260, 340, 130, 60); c.fill(); ell(200, -290, 70, 60); c.fill(); c.fillStyle = '#8a5a26'; ell(180, -330, 26, 46, .4); c.fill();
  c.fillStyle = '#111'; ell(225, -305, 8, 8); c.fill(); ell(268, -282, 12, 9); c.fill(); c.strokeStyle = '#b07a3a'; c.lineWidth = 20; c.beginPath(); c.moveTo(-170, -230); c.quadraticCurveTo(-230, -300 + Math.sin(t * 8) * 20, -250, -330); c.stroke(); c.restore(); }
export function moto(x, y, s) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#111'; ell(-220, -90, 90, 90); c.fill(); ell(220, -90, 90, 90); c.fill(); c.fillStyle = '#666'; ell(-220, -90, 40, 40); c.fill(); ell(220, -90, 40, 40); c.fill();
  c.fillStyle = '#c8302a'; poly([[-200, -150], [120, -170], [230, -120], [180, -230], [-40, -250], [-160, -210]]); c.fill(); c.fillStyle = '#222'; rr(-120, -270, 200, 40, 16); c.fill(); c.strokeStyle = '#888'; c.lineWidth = 12; c.beginPath(); c.moveTo(170, -220); c.lineTo(220, -320); c.stroke(); c.restore(); }
export function cow(t, x, y, s) { const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#f2f0ea';
  for (const lx of [-200, -140, 140, 200]) c.fillRect(lx - 16, -230, 32, 230); rr(-260, -440, 520, 230, 80); c.fill(); c.fillStyle = '#1a1a1a'; ell(-100, -350, 70, 50); c.fill(); ell(120, -390, 50, 36); c.fill();
  c.fillStyle = '#f2f0ea'; ell(300, -420, 80, 70); c.fill(); c.fillStyle = '#e8a0a0'; ell(350, -390, 36, 28); c.fill(); c.fillStyle = '#111'; ell(300, -440, 8, 8); c.fill(); c.restore(); }
// лист бумаги с записями (список Марисоль). lines — строки; k 0..1 — сколько написано
export function paperList(t, lt, x, y, s, title, lines, k, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rot ?? -.03);
  c.fillStyle = '#f4efe2'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; rr(-420, -360, 840, 720, 8); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = 'rgba(80,120,200,.25)'; c.lineWidth = 2; for (let yy = -260; yy < 340; yy += 64) { c.beginPath(); c.moveTo(-400, yy); c.lineTo(400, yy); c.stroke(); }
  c.fillStyle = '#1a1a2a'; c.font = '62px Caveat'; c.textAlign = 'left'; c.fillText(title, -360, -290);
  const n = lines.length * clamp(k); lines.forEach((l, i) => { const kk = clamp(n - i); if (kk <= 0) return; c.fillStyle = l.startsWith('!') ? '#c0302a' : '#1a1a2a'; const tx = l.replace(/^!/, ''); c.fillText(tx.slice(0, Math.ceil(tx.length * kk)), -360, -210 + i * 64); });
  c.restore();
}
// блокнот Марисоль: страница с записью (o.under — подчёркивание последней строки)
export function notebookPage(t, lt, x, y, s, lines, k = 1, o = {}) {
  const c = S.c; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rot ?? .02);
  c.fillStyle = '#2a3a5a'; rr(-470, -390, 940, 780, 20); c.fill(); c.fillStyle = '#efe8d4'; rr(-440, -360, 880, 720, 8); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -360); c.lineTo(0, 360); c.stroke();
  c.font = '54px Caveat'; c.textAlign = 'left'; const n = lines.length * clamp(k);
  lines.forEach((l, i) => { const kk = clamp(n - i); if (kk <= 0) return; const [tx, x0, y0, col] = l; c.fillStyle = col || '#1a2230'; c.fillText(tx.slice(0, Math.ceil(tx.length * kk)), x0, y0); });
  if (o.under) { c.strokeStyle = '#c0302a'; c.lineWidth = 5; c.beginPath(); c.moveTo(o.under[0], o.under[1]); c.lineTo(o.under[0] + o.under[2] * clamp(o.underK ?? 1), o.under[1]); c.stroke(); }
  c.restore();
}
// схема: муравьи идут по пахучему следу; cut 0..1 — полоса хлорки разрывает след
export function trailDiagram(t, lt, cut = 0) {
  const c = S.c; infoBg(t, '#101a10'); const y = 600;
  c.strokeStyle = 'rgba(120,220,120,.55)'; c.lineWidth = 26; c.setLineDash([2, 30]); c.lineDashOffset = -lt * 60; c.beginPath(); c.moveTo(-100, y); c.bezierCurveTo(500, 420, 1200, 760, 2100, 560); c.stroke(); c.setLineDash([]);
  if (cut > 0) { c.fillStyle = `rgba(240,250,255,${.85 * cut})`; c.fillRect(1000, 380, 80 * cut, 440); glow(1040, 600, 260, '#e0f4ff', .3 * cut); }
  for (let i = 0; i < 9; i++) { const u = ((lt * .08 + i / 9) % 1), x = lerp(-100, 2100, u), yy = y + Math.sin(u * 5) * 60 - 30;
    let stop = cut > .5 && x > 860 && x < 1000; const xx = stop ? 860 + i * 3 : x;
    B.ant(t, xx, yy + 40, 150, { dist: stop ? null : lt * 120 + i * 30, seed: i, head: stop ? .3 : 0, ant: stop ? 'feel' : null }); }
  bigText(lt, .2, 'ANTS WALK ON SMELL', W / 2, 200, 92, { fill: UI.key });
  if (cut > 0) bigText(lt, .2, 'BREAK THE TRAIL = BREAK THE LINE', W / 2, 820, 60, { fill: '#e0f4ff' });
}
// карта города: автопарк, стадион (4 км), метро Central, торговый центр. hl — что подсветить
export function cityMap(t, lt, hl = [], o = {}) {
  const c = S.c; infoBg(t, '#101418');
  c.strokeStyle = 'rgba(160,180,200,.18)'; c.lineWidth = 18; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 260 - 100, -50); c.lineTo(i * 220 + 100, 1130); c.stroke(); c.beginPath(); c.moveTo(-50, i * 140); c.lineTo(1970, i * 140 + 80); c.stroke(); }
  c.strokeStyle = '#2a4a6a'; c.lineWidth = 70; c.beginPath(); c.moveTo(-100, 980); c.bezierCurveTo(600, 820, 1200, 1060, 2100, 860); c.stroke();
  const P = { depot: [420, 640, 'BUS DEPOT'], stadium: [1520, 260, 'STADIUM'], central: [1060, 560, 'CENTRAL'], mall: [1480, 760, 'MALL'], river: [1300, 930, 'RIVER'] };
  if (hl.includes('route')) { const k = clamp(lt / 1.5); c.strokeStyle = UI.key; c.lineWidth = 8; c.setLineDash([22, 14]); c.beginPath(); c.moveTo(420, 640); c.lineTo(lerp(420, 1520, k), lerp(640, 260, k)); c.stroke(); c.setLineDash([]);
    if (k > .5) T('4 KM', 970, 400, 64, { fill: UI.key }); }
  if (hl.includes('fire')) { const k = clamp((lt - .3) / 2); c.fillStyle = `rgba(255,90,30,${.35 * k})`; c.fillRect(-100, -100, W + 200, H + 200); }
  for (const [k, [x, y, lab]] of Object.entries(P)) { if (o.only && !o.only.includes(k)) continue; const on = hl.includes(k), sc = on ? 1 + .15 * spring(lt, .1, 3, .4) : 1;
    c.fillStyle = on ? UI.hot : '#c8d0d8'; ell(x, y, 22 * sc, 22 * sc); c.fill(); if (on) glow(x, y, 120, UI.hot, .4); T(lab, x, y - 50, 44, { fill: on ? '#fff' : '#9aa4ae' }); }
}
// обратный отсчёт огня: большая цифра
export function fireCount(t, lt, n0, n1, o = {}) {
  const c = S.c; infoBg(t, '#1a0a06'); const v = Math.round(lerp(n0, n1, eIO(clamp(lt / (o.d || 1.5)))));
  glow(W / 2, 520, 600, '#ff5a1f', .25 + .1 * Math.sin(lt * 4));
  T(String(v), W / 2, 560, 360, { fill: UI.hot }); bigText(lt, .2, o.top || 'DAYS UNTIL THE FIRE', W / 2, 200, 84, { fill: '#fff' }); if (o.sub) bigText(lt, .6, o.sub, W / 2, 900, 60, { fill: '#ffd0b0' });
}
// карточка-вопрос в комментарии
export function questionCard(t, lt, q, opts, o = {}) {
  const c = S.c; infoBg(t, '#14101e'); bigText(lt, .1, q, W / 2, 170, 76, { fill: UI.key });
  opts.forEach((op, i) => { const x = W / 2 + (i - (opts.length - 1) / 2) * 560, k = spring(lt, .4 + i * .35, 3, .45); if (k <= 0) return;
    c.save(); c.translate(x, 560); c.scale(k, k); c.fillStyle = 'rgba(255,255,255,.06)'; rr(-240, -300, 480, 560, 30); c.fill(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 3; c.stroke(); c.restore();
    c.save(); c.translate(x, 560); c.scale(k, k); op.draw(t); c.restore(); T(op.label, x, 800, 56, { scale: k }); });
  if (o.foot) bigText(lt, 1.6, o.foot, W / 2, 960, 54, { fill: '#c9c2b4' });
}
// сладкая вода и соль: капля пота на коже, муравей слизывает. k 0..1
export function saltDiagram(t, lt) {
  const c = S.c; infoBg(t, '#120c06');
  c.fillStyle = '#e8d4c0'; rr(200, 560, 760, 300, 60); c.fill(); for (let i = 0; i < 6; i++) { const y = 600 + ((lt * 60 + i * 50) % 240); c.fillStyle = 'rgba(200,230,255,.8)'; ell(300 + i * 110, y, 12, 16); c.fill(); }
  T('SWEAT = SALT', 580, 480, 70, { fill: '#e0f4ff' });
  B.ant(t, 1350, 860, 520, { seed: 9, head: .1, jaw: .6 });
  c.strokeStyle = UI.key; c.lineWidth = 8; c.setLineDash([20, 14]); c.beginPath(); c.moveTo(980, 700); c.lineTo(1170, 700); c.stroke(); c.setLineDash([]);
  bigText(lt, .8, 'NO SALT UNDERGROUND', W / 2, 180, 86, { fill: UI.key });
}
// розовый носок на тропе (крупно)
export function sock(x, y, s, rot = 0) { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#f2a3c4'; c.beginPath(); c.moveTo(-30, -80); c.lineTo(30, -80); c.lineTo(30, 20); c.quadraticCurveTo(80, 30, 80, 60); c.quadraticCurveTo(70, 90, 10, 80); c.quadraticCurveTo(-30, 80, -30, 40); c.closePath(); c.fill();
  c.strokeStyle = '#c97c9c'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { ell(-10 + (i % 2) * 20, -50 + i * 22, 5, 5); c.fill(); } c.restore(); }
// огнетушитель (красный), шоколадка, кроссовок, пакет с «запахом»
export function extinguisher(x, y, s, rot = 0, spray = 0, t = 0) { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#d0281e'; rr(-40, -200, 80, 200, 30); c.fill(); c.fillStyle = '#222'; c.fillRect(-20, -240, 40, 40); c.strokeStyle = '#111'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, -230); c.quadraticCurveTo(80, -250, 110, -200); c.stroke();
  c.fillStyle = '#fff'; c.fillRect(-30, -150, 60, 50); c.restore(); }
export function chocolate(x, y, s, rot = 0, half = 0) { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#5a2e14'; c.fillRect(-90, -45, 180 * (1 - half * .5), 90); c.strokeStyle = '#3a1a08'; c.lineWidth = 4; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-90 + i * 45, -45); c.lineTo(-90 + i * 45, 45); c.stroke(); }
  c.fillStyle = '#c8302a'; c.fillRect(-90 + 180 * (1 - half * .5) - 60 * (1 - half), -48, 60 * (1 - half), 96); c.restore(); }
export function sneaker(x, y, s, rot = 0) { const c = S.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#f4f4f4'; rr(-70, -40, 140, 50, 20); c.fill(); c.fillStyle = '#3c8a3a'; c.fillRect(-70, 0, 140, 12); c.fillStyle = '#ddd'; rr(-60, -70, 70, 40, 14); c.fill(); c.restore(); }
// большая подпись-плашка (подписка)
export function subscribeCard(t, lt) {
  const c = S.c; infoBg(t, '#1a0808'); const k = spring(lt, .2, 3, .4);
  c.save(); c.translate(W / 2, 520); c.scale(k, k); c.fillStyle = '#e8261c'; rr(-300, -80, 600, 160, 30); c.fill(); T('SUBSCRIBE', 0, 26, 96, { shadow: false }); c.restore();
  bigText(lt, .8, '50 DAYS UNTIL THE FIRE', W / 2, 260, 80, { fill: UI.hot }); bigText(lt, 1.2, 'MIA IS IN THE NEST', W / 2, 820, 72, { fill: '#fff' });
}
