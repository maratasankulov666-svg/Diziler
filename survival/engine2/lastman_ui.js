// engine2 — инфографика эпизода «Every man on Earth disappeared except you».
// Каждая функция рисует полный кадр (или оверлей); lt — время от начала графики, всё ведётся пружинами/изингами от lt.
// Детерминированно: нет Math.random/Date. Текст >= 40px, низ 130px свободен под субтитры.
import { S, TAU, clamp, lerp, inv, eIO, eOut, eIn, keys, rnd, noise1, spring, wobble, ell, rr, rgba, mixC, additive } from './core.js';
import { glow, puff } from './fx.js';
import { outlined, pill, UI, fmt, popScale } from './ui.js';
import { personDraw, look } from './people.js';

const W = 1920, H = 1080, INK = '#14171f', SANS = 'bold 40px "Helvetica Neue", Arial, sans-serif';
const grad = (y0, y1, a, b) => { const c = S.c, g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-50, -50, W + 100, H + 100); };
const vign = (a = .5) => { const c = S.c, g = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const T = (s, x, y, size, o = {}) => outlined(s, x, y, size, o);
const line = (x0, y0, x1, y1, col, w) => { const c = S.c; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
function heart(x, y, s, col, a = 1) {
  const c = S.c; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.fillStyle = col;
  c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-26, -8, -14, -26, 0, -12); c.bezierCurveTo(14, -26, 26, -8, 0, 10); c.fill(); c.restore();
}
// «одометр»: цифры прокручиваются. v — текущее (дробное) значение, digits — резерв ширины.
export function odometer(x, y, size, v, { align = 'center', fill = '#fff', stroke = UI.ink, prefix = '', digits = 0, cellK = .52, sw = .1, alpha = 1 } = {}) {
  const c = S.c; v = Math.max(0, v); const nd = digits || String(Math.floor(v)).length, cell = size * cellK, cm = cell * .5, pw = prefix ? cell * .7 : 0;
  const total = pw + nd * cell + Math.floor((nd - 1) / 3) * cm; let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  if (prefix) { T(prefix, cx + pw / 2, y, size, { fill, stroke, sw, shadow: false, alpha }); cx += pw; }
  for (let p = nd - 1; p >= 0; p--) {
    const vv = v / Math.pow(10, p), fl = Math.floor(vv), d = fl % 10, fr = vv - fl, r = p === 0 ? fr : (fr > .85 ? (fr - .85) / .15 : 0), vis = fl > 0 || p === 0;
    c.save(); c.beginPath(); c.rect(cx - 2, y - size * .5, cell + 4, size); c.clip();
    if (vis) T(String(d), cx + cell / 2, y - r * size, size, { fill, stroke, sw, shadow: false, alpha });
    if (r > 0 || (!vis && fr > .85)) T(String((d + 1) % 10), cx + cell / 2, y + (1 - r) * size, size, { fill, stroke, sw, shadow: false, alpha });
    c.restore(); cx += cell;
    if (p > 0 && p % 3 === 0) { if (fl > 0 || vv >= .999) T(',', cx + cm / 2, y + size * .14, size, { fill, stroke, sw, shadow: false, alpha }); cx += cm; }
  }
  return total;
}
// пересчёт значения -> сколько цифр у финала (для стабильной ширины)
const dig = v => String(Math.floor(v)).length;
function wrapText(c, s, maxW) {
  // ?lang=it: переводим фразу целиком ДО переноса; строки помечены \u200B, чтобы перехват fillText их не переводил повторно
  const TR = globalThis.TR_TEXT; if (TR && s[0] !== '\u200B') { const o = wrapText(c, '\u200B' + TR(s), maxW).map(l => '\u200B' + l); return o; }
  const ws = s.split(' '), out = []; let cur = '';
  for (const w of ws) { const t2 = cur ? cur + ' ' + w : w; if (c.measureText(t2).width > maxW && cur) { out.push(cur); cur = w; } else cur = t2; }
  out.push(cur); return out;
}

// ============================================================ 1. PHONE
function mittenBack(x, y) { const c = S.c; c.fillStyle = '#f4f2ee'; c.strokeStyle = INK; c.lineWidth = 7; rr(x - 215, y, 430, 330, 120); c.fill(); c.stroke(); }
export function phoneScreen(t, lt, o = {}) {
  const c = S.c, dark = !!o.dark, msgs = o.msgs || [], title = o.title || 'Unknown';
  grad(0, H, dark ? '#05070d' : '#2c4a66', dark ? '#0a0f1a' : '#1a2b3d');
  const cx = 960, px = cx - 280, py = 55, pw = 560, ph = 850;
  // вибрация
  const b0 = typeof o.buzz === 'number' ? o.buzz : 0.15, bz = o.buzz ? (lt > b0 && lt < b0 + 1.4 ? 1 - (lt - b0) / 1.4 * .3 : 0) : 0;
  let msgPulse = 0; for (const m of msgs) if (lt > m.at && lt < m.at + .35 && m.from !== 'me') msgPulse = Math.max(msgPulse, 1 - (lt - m.at) / .35);
  const sh = bz * 1 + msgPulse * .6, dx = Math.sin(lt * 90) * 9 * sh, dy = Math.cos(lt * 77) * 5 * sh, rot = Math.sin(lt * 63) * .012 * sh + .02;
  if (dark) glow(cx, 480, 700, '#2a5fa8', .22 + .1 * msgPulse);
  // кольца вибрации
  if (bz > 0) for (let j = 0; j < 3; j++) { const k = ((lt - b0) * 1.6 - j * .3) % 1; if (lt - b0 - j * .18 < 0 || k < 0) continue; const g = 20 + k * 120;
    c.strokeStyle = rgba('#ffffff', .5 * (1 - k)); c.lineWidth = 6; rr(px - g, py - g * .6, pw + 2 * g, ph + g * 1.2, 80 + g); c.stroke(); }
  c.save(); c.translate(cx + dx, 480 + dy); c.rotate(rot); c.translate(-cx, -480);
  mittenBack(cx, 700);
  // корпус
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(px + 10, py + 18, pw, ph, 70); c.fill();
  c.fillStyle = '#0c0e13'; rr(px, py, pw, ph, 70); c.fill(); c.strokeStyle = '#3a404c'; c.lineWidth = 6; c.stroke();
  const sx = px + 22, sy = py + 22, sw = pw - 44, sh2 = ph - 44;
  c.save(); rr(sx, sy, sw, sh2, 52); c.clip();
  c.fillStyle = dark ? '#0d1117' : '#f2f4f8'; c.fillRect(sx, sy, sw, sh2);
  // шапка
  c.fillStyle = dark ? '#161c27' : '#ffffff'; c.fillRect(sx, sy, sw, 140);
  c.fillStyle = dark ? '#8d96a8' : '#9aa3b2'; c.fillRect(sx + 40, sy + 22, 60, 12); c.fillStyle = dark ? '#e8ecf4' : '#222'; rr(sx + sw - 110, sy + 20, 56, 20, 6); c.fill(); rr(sx + sw - 52, sy + 26, 6, 8, 2); c.fill();
  c.fillStyle = '#8a93a6'; c.beginPath(); c.arc(sx + 80, sy + 88, 38, 0, TAU); c.fill(); c.fillStyle = '#d3d9e4'; ell(sx + 80, sy + 78, 14, 14); c.fill(); rr(sx + 58, sy + 94, 44, 26, 12); c.fill();
  c.font = SANS; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = dark ? '#f1f4fa' : '#1a1f2b'; c.fillText(title, sx + 140, sy + 88);
  c.fillStyle = dark ? '#262e3d' : '#e1e6ee'; c.fillRect(sx, sy + 140, sw, 3);
  // сообщения
  const aTop = sy + 170, aH = 520, maxW = 330; c.font = SANS;
  const items = msgs.map(m => { const lines = wrapText(c, m.text, maxW), w = Math.max(...lines.map(l => c.measureText(l).width)) + 44, h = lines.length * 50 + 28; return { m, lines, w, h }; });
  let yy = 0; const pos = []; for (const it of items) { pos.push(yy); yy += it.h + 22; }
  // смещение (прокрутка) по сообщениям
  let off = 0, prev = 0; items.forEach((it, i) => { const need = Math.max(0, pos[i] + it.h + 22 - aH); off += (need - prev) * eOut(clamp((lt - it.m.at) / .4)); prev = need; });
  // индикатор набора
  let typing = null; items.forEach((it, i) => { if (it.m.from !== 'me' && lt > it.m.at - .85 && lt < it.m.at) typing = { it, i }; });
  c.save(); c.beginPath(); c.rect(sx, aTop - 10, sw, aH + 20); c.clip();
  items.forEach((it, i) => {
    const m = it.m, k = lt - m.at; if (k < 0) return; const sc = .55 + .45 * Math.min(1.12, spring(lt, m.at, 3.4, .5)), a = clamp(k * 9), me = m.from === 'me', len = m.from === 'lena';
    const bx = me ? sx + sw - 24 - it.w : sx + 24, by = aTop + pos[i] - off;
    c.save(); c.globalAlpha *= a; c.translate(me ? bx + it.w : bx, by + it.h); c.scale(sc, sc); c.translate(me ? -it.w : 0, -it.h);
    c.fillStyle = me ? '#2f7cf6' : len ? (dark ? '#7a2f55' : '#f6c1da') : (dark ? '#262d3a' : '#dde2ea'); rr(0, 0, it.w, it.h, 34); c.fill();
    c.fillStyle = me || (dark) ? '#fff' : '#161a22'; c.font = SANS; c.textAlign = 'left'; c.textBaseline = 'middle'; it.lines.forEach((l, j) => c.fillText(l, 22, 14 + 25 + j * 50)); c.restore();
  });
  if (typing) { const i = typing.i, by = aTop + pos[i] - off, kk = clamp((lt - (typing.it.m.at - .85)) * 6) * clamp((typing.it.m.at - lt) * 12);
    c.save(); c.globalAlpha *= kk; c.fillStyle = dark ? '#262d3a' : '#dde2ea'; rr(sx + 24, by, 150, 76, 38); c.fill();
    for (let d = 0; d < 3; d++) { const u = Math.sin(lt * 9 - d * .9); c.fillStyle = dark ? '#aab3c4' : '#7a8496'; c.beginPath(); c.arc(sx + 70 + d * 34, by + 38 - u * 7, 9 + u * 1.5, 0, TAU); c.fill(); } c.restore(); }
  c.restore();
  // поле ввода
  c.fillStyle = dark ? '#161c27' : '#fff'; c.fillRect(sx, sy + sh2 - 120, sw, 120); c.fillStyle = dark ? '#262e3d' : '#e8ebf1'; rr(sx + 24, sy + sh2 - 96, sw - 110, 64, 32); c.fill();
  c.fillStyle = '#2f7cf6'; c.beginPath(); c.arc(sx + sw - 50, sy + sh2 - 64, 30, 0, TAU); c.fill();
  c.restore();
  // экран светится
  if (dark) glow(cx, 400, 420, '#7ab0ff', .08);
  // мягкий блик
  c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(px + 60, py + 20); c.lineTo(px + 260, py + 20); c.lineTo(px + 60, py + 420); c.fill();
  // варежка-рука поверх: палец сбоку и большой палец спереди
  c.fillStyle = '#f4f2ee'; c.strokeStyle = INK; c.lineWidth = 7;
  rr(px + pw - 36, py + ph - 330, 96, 250, 48); c.fill(); c.stroke();
  c.save(); c.translate(px + 62, py + ph - 140); c.rotate(.5); rr(-50, -110, 100, 230, 50); c.fill(); c.stroke(); c.restore();
  c.restore();
  vign(.45);
}

// ============================================================ 2. VIRAL VIDEO
function stickSandwich(cx, cy, s, t) {
  const c = S.c, bob = Math.sin(t * 5) * 3 * s;
  c.save(); c.translate(cx, cy + bob); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#1d2230'; c.lineWidth = 11;
  line(0, 40, 0, 190, '#1d2230', 11); line(0, 190, -45, 300, '#1d2230', 11); line(0, 190, 45, 300, '#1d2230', 11);
  const chew = Math.sin(t * 12) * 4;
  line(0, 70, -55, 120, '#1d2230', 11); line(-55, 120, 0, 50 - chew, '#1d2230', 11);
  line(0, 70, 55, 120, '#1d2230', 11); line(55, 120, 50, 50 + chew, '#1d2230', 11);
  c.fillStyle = '#f4f2ee'; c.beginPath(); c.arc(0, -10, 50, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#1d2230'; ell(-17, -18, 6, 8); c.fill(); ell(17, -18, 6, 8); c.fill(); c.lineWidth = 6; c.beginPath(); c.arc(0, 12 + chew * .3, 12, .1, Math.PI - .1); c.stroke();
  // сэндвич у рта
  c.save(); c.translate(30, 28); c.rotate(-.25); c.lineWidth = 5; c.fillStyle = '#e8b86a'; rr(-48, -26, 96, 18, 9); c.fill(); c.stroke();
  c.fillStyle = '#5ab04a'; rr(-52, -8, 104, 9, 4); c.fill(); c.fillStyle = '#d9473b'; rr(-46, 1, 92, 9, 4); c.fill();
  c.fillStyle = '#e8b86a'; rr(-48, 10, 96, 18, 9); c.fill(); c.stroke(); c.restore();
  c.restore();
}
export function viralVideo(t, lt, o = {}) {
  const c = S.c, from = o.from ?? 0, to = o.to ?? 40000000;
  grad(0, H, '#161a2e', '#0b0d18');
  // карточка видео
  const k = spring(lt, 0, 2.6, .55), vx = 110, vy = 110, vw = 1060, vh = 596;
  c.save(); c.translate(vx + vw / 2, vy + vh / 2); c.scale(.7 + .3 * k, .7 + .3 * k); c.globalAlpha *= clamp(lt * 6); c.translate(-vx - vw / 2, -vy - vh / 2);
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(vx + 10, vy + 16, vw, vh, 30); c.fill();
  c.save(); rr(vx, vy, vw, vh, 30); c.clip();
  grad(vy, vy + vh, '#ffe6b0', '#f2b97a'); c.fillStyle = '#ffd596'; c.fillRect(vx, vy + vh - 150, vw, 150); c.fillStyle = '#7ad0e8'; rr(vx + 60, vy + 50, 220, 170, 12); c.fill(); c.fillStyle = '#fff'; c.fillRect(vx + 168, vy + 50, 8, 170);
  stickSandwich(vx + vw / 2, vy + 190, 1.25, lt);
  c.restore();
  // плеер
  c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(vx, vy + vh - 60, vw, 60); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(vx + 70, vy + vh - 32, vw - 140, 8);
  c.fillStyle = '#ff2d4a'; c.fillRect(vx + 70, vy + vh - 32, (vw - 140) * clamp(.1 + lt * .25), 8); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(vx + 26, vy + vh - 48); c.lineTo(vx + 26, vy + vh - 14); c.lineTo(vx + 52, vy + vh - 31); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 5; rr(vx, vy, vw, vh, 30); c.stroke();
  c.restore();
  // подпись
  T(o.title || 'LUNCH BREAK', vx + vw / 2, vy + vh + 80, 64, { alpha: clamp((lt - .3) * 3) });
  const rx = 1520;
  // летящие сердца
  for (let i = 0; i < 26; i++) { const s0 = .3 + i * .085, u = (lt - s0) / 1.5; if (u < 0 || u > 1) continue;
    const x = rx - 190 + rnd(i, 4) * 420 + Math.sin(u * 7 + i) * 30, y = 600 - eOut(u) * (60 + rnd(i, 5) * 40) - u * 120;
    heart(x, y, 1.1 + rnd(i, 6) * 1.2, i % 3 ? '#ff3b5c' : '#ff8aa0', clamp(1 - Math.max(0, u - .6) / .4) * clamp(u * 8)); }
  // счётчик просмотров
  const v = lerp(from, to, eOut(clamp((lt - .15) / 2.3)));
  T('VIEWS', rx, 200, 70, { fill: UI.cool, alpha: clamp(lt * 4) });
  odometer(rx, 340, 124, v, { digits: dig(to), cellK: .5 });
  // лайки
  const lk = Math.round(lerp(from * .04, to * .045, eOut(clamp((lt - .3) / 2.2))));
  const hb = 1 + .12 * Math.max(0, Math.sin(lt * 9));
  heart(rx - 190, 545, 3.3 * hb, '#ff3b5c'); T(fmt(lk), rx + 40, 545, 80, { fill: '#fff' });
  vign(.5);
}

// ============================================================ 3. NEWS
export function newsTicker(t, lt, o = {}) {
  const c = S.c, txt = (o.text || 'ALL MEN HAVE VANISHED').toUpperCase();
  grad(0, H, '#12264a', '#0a1428');
  // экран за ведущей — глобус
  c.fillStyle = '#0c1a36'; rr(120, 190, 880, 480, 28); c.fill(); c.strokeStyle = '#3a6fd0'; c.lineWidth = 8; c.stroke();
  c.save(); rr(120, 190, 880, 480, 28); c.clip();
  for (let i = -6; i <= 6; i++) { c.strokeStyle = 'rgba(100,170,255,.18)'; c.lineWidth = 3; c.beginPath(); c.moveTo(560 + i * 90, 190); c.lineTo(560 + i * 90, 670); c.stroke(); }
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(120, 250 + i * 80); c.lineTo(1000, 250 + i * 80); c.stroke(); }
  c.fillStyle = 'rgba(80,170,255,.22)'; c.beginPath(); c.arc(560, 430, 190, 0, TAU); c.fill(); c.strokeStyle = '#6ab4ff'; c.lineWidth = 6; c.stroke();
  c.fillStyle = 'rgba(120,200,255,.35)'; for (let i = 0; i < 4; i++) { ell(500 + i * 40 + Math.sin(lt * .6 + i) * 20, 380 + i * 30, 60, 38, .4); c.fill(); }
  c.restore();
  // ведущая
  const O = look(5, 3, 'f'); O.top = '#c8312b'; O.topSh = '#8a1f1a'; O.kind = 'jacket';
  personDraw(t + lt, 1450, 930, 120, O, { mood: 'neutral', look: [-6, 0], facing: 1 });
  // стол
  c.fillStyle = '#1e3158'; c.fillRect(0, 690, W, 400); c.fillStyle = '#4a7cd8'; c.fillRect(0, 686, W, 8);
  glow(1450, 690, 400, '#4a7cd8', .12);
  // BREAKING
  const bp = spring(lt, .05, 3, .45), flash = (Math.sin(lt * 7) > 0);
  c.save(); c.translate(70, 70); c.scale(.4 + .6 * Math.min(1.1, bp), 1); c.globalAlpha *= clamp(lt * 8);
  c.fillStyle = '#d0201f'; rr(0, 0, 560, 116, 14); c.fill(); c.fillStyle = flash ? '#fff' : '#ffe0a0'; c.fillRect(0, 0, 18, 116);
  T('BREAKING', 295, 62, 88, { fill: '#fff', stroke: '#600', sw: .08, shadow: false }); c.restore();
  c.fillStyle = '#fff'; rr(W - 250, 70, 180, 82, 12); c.fill(); c.fillStyle = '#d0201f'; c.beginPath(); c.arc(W - 220 + (flash ? 0 : 0), 111, 14 * (flash ? 1 : .6), 0, TAU); c.fill(); T('LIVE', W - 130, 112, 54, { fill: '#14171f', stroke: '#fff', sw: 0, shadow: false });
  // нижняя плашка
  const lx = eOut(clamp((lt - .35) / .5)), fs = Math.min(84, 1560 / Math.max(1, txt.length) * 1.75);
  c.save(); c.translate((1 - lx) * -1700, 0);
  c.fillStyle = '#d0201f'; rr(70, 740, 1560, 120, 12); c.fill(); c.fillStyle = '#fff'; rr(70, 740, 36, 120, 12); c.fill();
  T(txt, 140, 802, fs, { align: 'left', fill: '#fff', stroke: '#500', sw: .08, shadow: false }); c.restore();
  // бегущая строка
  c.fillStyle = '#f2f4f8'; c.fillRect(0, 880, W, 66); c.fillStyle = '#14171f'; c.fillRect(0, 876, W, 6);
  c.save(); c.beginPath(); c.rect(0, 880, W, 66); c.clip(); c.font = '44px Anton'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#14171f';
  const segs = ['BREAKING NEWS', 'EVERY MAN ON EARTH IS MISSING', 'WOMEN WORLDWIDE REPORT EMPTY HOMES', 'NO ONE KNOWS WHY']; const ws = segs.map(q => c.measureText(q).width + 90), tw = ws.reduce((x, y) => x + y, 0);
  for (let rp = -1; rp < 3; rp++) { let xx = rp * tw - ((lt * 260) % tw); segs.forEach((q, i) => { c.fillStyle = '#14171f'; c.fillText(q, xx, 914); c.fillStyle = '#d0201f'; c.beginPath(); c.arc(xx + ws[i] - 45, 913, 10, 0, TAU); c.fill(); xx += ws[i]; }); }
  c.restore();
  vign(.4);
}

// ============================================================ 4. WORLD CLOCK
const CONT = [
  [[.03, .12], [.12, .07], [.25, .06], [.33, .1], [.30, .2], [.27, .3], [.25, .40], [.21, .46], [.17, .40], [.12, .30], [.06, .24]],
  [[.31, .03], [.38, .03], [.37, .12], [.33, .14]],
  [[.24, .50], [.31, .49], [.37, .56], [.34, .68], [.29, .84], [.26, .92], [.24, .74], [.22, .58]],
  [[.45, .15], [.50, .10], [.56, .12], [.55, .22], [.50, .27], [.45, .26]],
  [[.45, .30], [.52, .28], [.58, .36], [.62, .50], [.57, .66], [.53, .74], [.49, .62], [.45, .48], [.43, .38]],
  [[.56, .10], [.70, .06], [.88, .10], [.93, .20], [.86, .34], [.78, .42], [.72, .52], [.68, .40], [.62, .34], [.57, .26]],
  [[.80, .62], [.90, .60], [.94, .70], [.88, .78], [.80, .74]],
];
const inPoly = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
let FIGS = null;
function figs() {
  if (FIGS) return FIGS; FIGS = [];
  for (let k = 0; k < 2400 && FIGS.length < 360; k++) { const x = rnd(k, 71) * .96 + .02, y = rnd(k, 72) * .95 + .02;
    if (!CONT.some(p => inPoly(p, x, y))) continue; if (FIGS.some(f => Math.hypot((f.x - x) * 1500, (f.y - y) * 480) < 36)) continue; FIGS.push({ x, y, man: rnd(k, 73) < .5, i: FIGS.length }); }
  return FIGS;
}
export function worldClock(t, lt, o = {}) {
  const c = S.c, [a0, a1] = o.count || [4000000000, 1], mx = 210, my = 270, mw = 1500, mh = 470;
  grad(0, H, '#0e2a44', '#071423');
  const p = eIO(clamp((lt - .4) / 1.9)), front = mx + (-.06 + p * 1.14) * mw;
  c.save(); c.translate(mx, my);
  for (const poly of CONT) { c.beginPath(); poly.forEach((q, i) => i ? c.lineTo(q[0] * mw, q[1] * mh) : c.moveTo(q[0] * mw, q[1] * mh)); c.closePath(); c.fillStyle = '#2a4d68'; c.fill(); c.strokeStyle = '#5a8fb0'; c.lineWidth = 4; c.stroke(); }
  c.restore();
  const last = { x: .17, y: .22 };
  const drawFig = (x, y, s, col, a = 1) => { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(x, y - 17 * s, 6 * s, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - 9 * s, y); c.lineTo(x - 5 * s, y - 11 * s); c.lineTo(x + 5 * s, y - 11 * s); c.lineTo(x + 9 * s, y); c.closePath(); c.fill(); c.globalAlpha = 1; };
  for (const f of figs()) { const X = mx + f.x * mw, Y = my + f.y * mh, gone = X < front;
    if (f.man) { const k = gone ? clamp(1 - (front - X) / 90) : 1; if (k <= 0) continue; drawFig(X, Y, 1.4 + (1 - k) * .8, gone ? '#ffffff' : '#4aa8ff', k); if (gone && k < 1) puff(lt, 0, X, Y, { n: 0 }); }
    else drawFig(X, Y, 1.4, '#ff7ab0', 1); }
  // последний мужчина
  const lx = mx + last.x * mw, ly = my + last.y * mh, gold = clamp((front - lx) / 200), pu = 1 + .15 * Math.sin(lt * 7) * gold;
  drawFig(lx, ly, 2.0 * pu, mixC('#4aa8ff', '#ffd23f', gold)); if (gold > 0) { glow(lx, ly - 14, 90 * gold, '#ffd23f', .7); c.strokeStyle = rgba('#ffd23f', gold * (.9 - .5 * ((lt * 1.3) % 1))); c.lineWidth = 5; c.beginPath(); c.arc(lx, ly - 14, 30 + ((lt * 1.3) % 1) * 60, 0, TAU); c.stroke(); }
  // волна
  if (lt > .3 && p < 1) { const g = c.createLinearGradient(front - 160, 0, front + 6, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(180,230,255,.55)'); c.fillStyle = g; c.fillRect(front - 160, my - 30, 166, mh + 60); c.fillStyle = '#e8f6ff'; c.fillRect(front, my - 30, 5, mh + 60); glow(front, my + mh / 2, 300, '#8ad0ff', .25); }
  // часы
  const kc = spring(lt, 0, 3, .5), cx0 = 170, cy0 = 150, r = 80; c.save(); c.translate(cx0, cy0); c.scale(kc, kc);
  c.fillStyle = '#f4f2ee'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke();
  for (let i = 0; i < 12; i++) line(Math.sin(i * TAU / 12) * (r - 14), -Math.cos(i * TAU / 12) * (r - 14), Math.sin(i * TAU / 12) * (r - 6), -Math.cos(i * TAU / 12) * (r - 6), INK, 4);
  const ha = (3 + 12 / 60) / 12 * TAU, ma = 12 / 60 * TAU; line(0, 0, Math.sin(ha) * 40, -Math.cos(ha) * 40, INK, 9); line(0, 0, Math.sin(ma) * 62, -Math.cos(ma) * 62, INK, 6); c.restore();
  T(o.time || '15:12', 290, 150, 120, { align: 'left', fill: '#fff', alpha: clamp(lt * 4) });
  T(o.alert || 'EVERY MAN. GONE.', 1860, 150, 56, { align: 'right', fill: UI.hot, alpha: clamp((lt - .4) * 3) * (.6 + .4 * Math.sin(lt * 6) ** 2) });
  // счётчик
  const mv = p >= 1 ? a1 : Math.max(Math.max(a1, 1), Math.round(lerp(a0, a1, eOut(p))));
  T('MEN ON EARTH', W / 2, 790, 56, { fill: UI.cool }); odometer(W / 2, 878, 112, mv, { digits: dig(a0), fill: p >= 1 ? UI.key : '#fff' });
  vign(.45);
}

// ============================================================ 5. JOB BARS
const ICONS = {
  bolt: (x, y) => { const c = S.c; c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(x + 6, y - 34); c.lineTo(x - 20, y + 4); c.lineTo(x - 2, y + 4); c.lineTo(x - 8, y + 34); c.lineTo(x + 22, y - 8); c.lineTo(x + 4, y - 8); c.closePath(); c.fill(); },
  hat: (x, y) => { const c = S.c; c.fillStyle = '#ffb02e'; c.beginPath(); c.arc(x, y + 6, 26, Math.PI, 0); c.fill(); c.fillRect(x - 36, y + 6, 72, 10); c.fillStyle = '#ffd68a'; c.fillRect(x - 5, y - 20, 10, 26); },
  truck: (x, y) => { const c = S.c; c.fillStyle = '#e8e4dc'; rr(x - 40, y - 22, 46, 38, 4); c.fill(); c.fillStyle = '#c8312b'; rr(x + 8, y - 8, 30, 24, 4); c.fill(); c.fillStyle = '#14171f'; ell(x - 22, y + 20, 9, 9); c.fill(); ell(x + 24, y + 20, 9, 9); c.fill(); },
  plane: (x, y) => { const c = S.c; c.fillStyle = '#dfe9f4'; c.beginPath(); c.moveTo(x - 40, y + 6); c.lineTo(x + 40, y - 4); c.lineTo(x - 40, y - 10); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x - 6, y - 4); c.lineTo(x - 22, y - 34); c.lineTo(x + 6, y - 34); c.lineTo(x + 12, y - 4); c.fill(); c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x - 22, y + 30); c.lineTo(x + 6, y + 30); c.lineTo(x + 12, y); c.fill(); },
  pick: (x, y) => { const c = S.c; line(x - 4, y - 24, x + 10, y + 34, '#a8794a', 8); c.strokeStyle = '#c8d0da'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - 4, 32, Math.PI * 1.15, Math.PI * 1.9); c.stroke(); },
};
export function jobBars(t, lt, o = {}) {
  const c = S.c, rows = o.rows || [
    { label: 'ELECTRICIANS', pct: .97, text: '97%', icon: 'bolt' }, { label: 'CONSTRUCTION', pct: .95, text: '95%', icon: 'hat' },
    { label: 'TRUCK DRIVERS', pct: .9, text: '~90%', icon: 'truck' }, { label: 'PILOTS', pct: .85, text: 'MOST', icon: 'plane' }, { label: 'MINERS', pct: .95, text: 'ALMOST ALL', icon: 'pick' }];
  grad(0, H, '#16202e', '#0c121b');
  T(o.title || 'SHARE OF MEN', W / 2, 105, 96, { fill: UI.key, alpha: clamp(lt * 5) });
  const n = rows.length, y0 = 215, step = Math.min(135, 680 / n), bx = 780, bw = 700;
  rows.forEach((r, i) => {
    const s0 = .25 + i * .3, k = eOut(clamp((lt - s0) / .7)), ap = clamp((lt - s0 + .1) * 6), y = y0 + i * step, slide = (1 - eOut(clamp((lt - s0 + .1) / .4))) * -80;
    c.save(); c.globalAlpha *= ap; c.translate(slide, 0);
    c.fillStyle = 'rgba(255,255,255,.07)'; rr(60, y - step * .45, W - 120, step * .9, 22); c.fill();
    c.fillStyle = '#26354a'; c.beginPath(); c.arc(150, y, 48, 0, TAU); c.fill(); (ICONS[r.icon] || ICONS.bolt)(150, y);
    T(r.label, 235, y, 50, { align: 'left' });
    c.fillStyle = '#0a0f16'; rr(bx, y - 32, bw, 64, 32); c.fill();
    const bwid = Math.max(0, bw * r.pct * k); if (bwid > 4) { const g = c.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#2a7ad8'); g.addColorStop(1, '#4ac0ff'); c.fillStyle = g; rr(bx, y - 32, Math.max(64, bwid), 64, 32); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; rr(bx + 14, y - 24, Math.max(30, bwid - 28), 14, 7); c.fill(); }
    const vk = spring(lt, s0 + .55, 3, .45); T(r.text, bx + bw + 40, y, 58, { align: 'left', fill: UI.key, scale: .6 + .4 * Math.min(1.15, vk), alpha: clamp((lt - s0 - .5) * 8) });
    c.restore();
  });
  vign(.4);
}

// ============================================================ 6. REWARD
export function rewardCounter(t, lt, o = {}) {
  const c = S.c, steps = o.steps || [{ at: .2, v: 1000000 }, { at: 1.1, v: 5000000 }, { at: 1.9, v: 20000000 }];
  grad(0, H, '#2a1e16', '#150e0a');
  for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.08)'; c.fillRect(i * 170, 0, 170, H); }
  // текущее значение: переходы по ступеням
  let v = steps[0].v, last = steps[0].at; for (let i = 1; i < steps.length; i++) { const s = steps[i]; v = lerp(v, s.v, eOut(clamp((lt - s.at) / .5))); if (lt >= s.at) last = s.at; }
  let sk = 0; for (let i = 0; i < steps.length; i++) sk = Math.max(sk, i === 0 ? 0 : wobble(lt, steps[i].at, 9, 5)); const sw = sk, shx = Math.sin(lt * 70) * 14 * Math.abs(sw) * 2, shr = sw * .035;
  const k = spring(lt, 0, 2.4, .5), pw = 800, ph = 860, x0 = W / 2 - pw / 2, y0 = 50;
  c.save(); c.translate(W / 2 + shx, y0 + ph / 2); c.rotate(-.02 + shr); c.scale(.6 + .4 * k, .6 + .4 * k); c.globalAlpha *= clamp(lt * 6); c.translate(-W / 2, -y0 - ph / 2);
  c.fillStyle = 'rgba(0,0,0,.45)'; rr(x0 + 14, y0 + 20, pw, ph, 14); c.fill();
  const g = c.createLinearGradient(0, y0, 0, y0 + ph); g.addColorStop(0, '#e8d4a2'); g.addColorStop(1, '#d4b87c'); c.fillStyle = g; rr(x0, y0, pw, ph, 14); c.fill();
  c.strokeStyle = '#5a3a1a'; c.lineWidth = 8; rr(x0 + 22, y0 + 22, pw - 44, ph - 44, 8); c.stroke();
  T('WANTED', W / 2, y0 + 100, 140, { fill: '#3a1f0e', stroke: '#e8d4a2', sw: .04, shadow: false });
  // силуэт героя
  const fx = W / 2 - 170, fy = y0 + 185, fw = 340, fh = 330; c.fillStyle = '#6a4a2a'; rr(fx, fy, fw, fh, 10); c.fill(); c.save(); rr(fx, fy, fw, fh, 10); c.clip();
  c.fillStyle = '#2b1a0e'; c.beginPath(); c.arc(W / 2, fy + 170, 62, 0, TAU); c.fill(); rr(W / 2 - 100, fy + 240, 200, 120, 60); c.fill();
  c.strokeStyle = '#e8d4a2'; c.lineWidth = 7; c.fillStyle = '#2b1a0e'; ell(W / 2, fy + 118, 118, 24); c.fill(); c.stroke(); c.beginPath(); c.moveTo(W / 2 - 66, fy + 112); c.quadraticCurveTo(W / 2 - 60, fy + 40, W / 2, fy + 40); c.quadraticCurveTo(W / 2 + 60, fy + 40, W / 2 + 66, fy + 112); c.fill(); c.stroke();
  c.strokeStyle = '#e8d4a2'; c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2 - 64, fy + 96); c.lineTo(W / 2 + 64, fy + 96); c.stroke();
  c.restore(); c.strokeStyle = '#5a3a1a'; c.lineWidth = 8; rr(fx, fy, fw, fh, 10); c.stroke();
  T(o.name || 'THE LAST MAN', W / 2, y0 + 580, 70, { fill: '#3a1f0e', stroke: '#e8d4a2', sw: .03, shadow: false });
  odometer(W / 2, y0 + 685, 124, v, { prefix: '$', digits: dig(steps[steps.length - 1].v), fill: '#a8161b', stroke: '#e8d4a2', sw: .05, cellK: .5 });
  T('REWARD', W / 2, y0 + 785, 64, { fill: '#3a1f0e', stroke: '#e8d4a2', sw: .03, shadow: false });
  c.restore();
  // вспышка и монеты при смене
  for (let i = 1; i < steps.length; i++) { const dt = lt - steps[i].at; if (dt > 0 && dt < .7) { glow(W / 2, y0 + 690, 520, '#ffd23f', .5 * (1 - dt / .7));
    for (let j = 0; j < 12; j++) { const a = rnd(j, 11 + i) * TAU, d = eOut(dt / .7) * (300 + rnd(j, 12) * 280); c.fillStyle = rgba('#ffd23f', 1 - dt / .7); c.beginPath(); c.arc(W / 2 + Math.cos(a) * d, y0 + 700 + Math.sin(a) * d * .6, 14, 0, TAU); c.fill(); } } }
  vign(.5);
}

// ============================================================ 7. PROPOSALS
function envelope(x, y, s, rot, col, a = 1) {
  const c = S.c; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = col; c.strokeStyle = '#6a2a3a'; c.lineWidth = 4; rr(-60, -40, 120, 80, 8); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-60, -40); c.lineTo(0, 8); c.lineTo(60, -40); c.stroke(); heart(0, 6, .9, '#d0203f'); c.restore();
}
export function proposalsCounter(t, lt, o = {}) {
  const c = S.c, to = o.to ?? 11000000, N = 44, px = W / 2, py = 860;
  grad(0, H, '#3a1a34', '#1a0c1c');
  const land = i => .25 + i * .052, fl = .62;
  const pile = i => { const row = Math.floor(Math.sqrt(i * 1.6)), col = i - Math.floor(row * row / 1.6); return [px + (rnd(i, 3) - .5) * (420 - row * 36) + (rnd(i, 5) - .5) * 40, py - row * 34 + rnd(i, 4) * 10]; };
  // стопка
  for (let i = 0; i < N; i++) { if (lt < land(i)) continue; const [x, y] = pile(i), bounce = 1 + .08 * Math.max(0, 1 - (lt - land(i)) * 6); envelope(x, y, bounce * 1.5, (rnd(i, 6) - .5) * .7, i % 2 ? '#f6e2e8' : '#fff4dc'); }
  // летящие
  for (let i = 0; i < N; i++) { const u = (lt - (land(i) - fl)) / fl; if (u < 0 || u > 1) continue; const [x1, y1] = pile(i); const side = i % 2 ? 1 : -1, sx = px + side * (1100 + rnd(i, 7) * 200), sy = 200 + rnd(i, 8) * 400;
    const e = eIn(u) * .5 + eIO(u) * .5, x = lerp(sx, x1, e), y = lerp(sy, y1, e) - Math.sin(e * Math.PI) * 260; envelope(x, y, 1.5, side * (1 - e) * .8 + (rnd(i, 6) - .5) * .7 * e, i % 2 ? '#f6e2e8' : '#fff4dc'); }
  const v = Math.round(lerp(0, to, eOut(clamp((lt - .1) / 2.4)))), hit = Math.max(0, 1 - (lt - 2.5) * 4) * (lt > 2.5 ? 1 : 0);
  odometer(px, 250, 190, v, { digits: dig(to), fill: UI.key, cellK: .5 });
  T(o.label || 'PROPOSALS', px, 420, 100, { fill: '#fff', scale: 1 + .06 * hit, alpha: clamp(lt * 4) });
  for (let i = 0; i < 6; i++) { const u = ((lt * .5 + i / 6) % 1); heart(260 + i * 280 + Math.sin(i * 3) * 40, 760 - u * 700, 1.4 + rnd(i, 2), '#ff7a9a', .5 * Math.sin(u * Math.PI)); }
  vign(.5);
}

// ============================================================ 8. CRYO
export function cryoTank(t, lt, o = {}) {
  const c = S.c, cx = 1000, tx = cx - 250, tw = 500, ty = 240, tb = 880;
  grad(0, H, '#0a1a2c', '#0b2740');
  glow(cx, 560, 700, '#40c0ff', .12);
  // стойка
  c.fillStyle = '#1c2a3a'; rr(tx - 40, tb - 10, tw + 80, 36, 8); c.fill();
  // корпус
  const g = c.createLinearGradient(tx, 0, tx + tw, 0); g.addColorStop(0, '#6a7a8c'); g.addColorStop(.2, '#c8d4e0'); g.addColorStop(.5, '#e8eef4'); g.addColorStop(.8, '#9aa8b8'); g.addColorStop(1, '#5a6878');
  c.fillStyle = g; rr(tx, ty, tw, tb - ty, 70); c.fill(); c.strokeStyle = '#2a3442'; c.lineWidth = 7; c.stroke(); rr(cx - 110, ty - 70, 220, 90, 18); c.fill(); c.stroke();
  // вырез
  const ix = tx + 46, iw = tw - 92, iy = ty + 60, ib = tb - 50; c.fillStyle = '#0a1018'; rr(ix, iy, iw, ib - iy, 40); c.fill();
  c.save(); rr(ix, iy, iw, ib - iy, 40); c.clip();
  const liq = iy + 130; c.fillStyle = '#12304a'; c.fillRect(ix, iy, iw, ib - iy);
  const lg = c.createLinearGradient(0, liq, 0, ib); lg.addColorStop(0, 'rgba(110,220,255,.85)'); lg.addColorStop(1, 'rgba(30,110,170,.9)'); c.fillStyle = lg;
  c.beginPath(); c.moveTo(ix, liq); for (let x = 0; x <= iw; x += 12) c.lineTo(ix + x, liq + Math.sin(x * .05 + lt * 3) * 6); c.lineTo(ix + iw, ib); c.lineTo(ix, ib); c.fill();
  // ампулы
  const baby = o.babyYear != null; let bx = 0, by = 0;
  for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) { const x = ix + 62 + q * 82, y = liq + 70 + r * 120 + Math.sin(lt * 1.6 + q + r) * 3, hl = baby && r === 0 && q === 2;
    if (hl) { bx = x; by = y; glow(x, y + 30, 90, '#ffd23f', .5 + .2 * Math.sin(lt * 5)); }
    c.fillStyle = hl ? '#ffe9a0' : 'rgba(220,245,255,.8)'; rr(x - 17, y - 20, 34, 100, 14); c.fill(); c.strokeStyle = '#1a3a52'; c.lineWidth = 4; c.stroke();
    c.fillStyle = ['#d9473b', '#3a8ad8', '#4ab05a', '#e8a91f', '#8a4fc8'][(q + r * 2) % 5]; rr(x - 20, y - 36, 40, 20, 6); c.fill(); }
  // пузыри
  for (let i = 0; i < 28; i++) { const u = (lt * .5 + rnd(i, 3)) % 1, x = ix + 30 + rnd(i, 4) * (iw - 60) + Math.sin(u * 14 + i) * 8, y = ib - u * (ib - liq); c.fillStyle = `rgba(230,250,255,${.6 * (1 - u * .5)})`; ell(x, y, 5 + rnd(i, 5) * 5, 5 + rnd(i, 5) * 5); c.fill(); }
  c.restore();
  // туман
  for (let i = 0; i < 18; i++) { const u = (lt * .35 + rnd(i, 8)) % 1, x = cx + Math.sin(u * 5 + i) * 60 + (rnd(i, 9) - .5) * 120, y = ty - 70 - u * 150, r = 60 + u * 90; const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(210,240,255,${.35 * (1 - u)})`); gr.addColorStop(1, 'rgba(210,240,255,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 14; i++) { const u = (lt * .3 + rnd(i, 12)) % 1, side = i % 2 ? 1 : -1, x = cx + side * (130 + u * 280), y = ty - 40 + u * (u * 260 + 40), r = 50 + u * 60; const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(210,240,255,${.3 * (1 - u)})`); gr.addColorStop(1, 'rgba(210,240,255,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
  // иней
  for (let i = 0; i < 90; i++) { const u = (lt * .12 + rnd(i, 1)) % 1, x = rnd(i, 2) * W + Math.sin(lt * .8 + i) * 30, y = u * H; c.fillStyle = `rgba(235,248,255,${.35 + .4 * rnd(i, 3)})`; ell(x, y, 2.4, 2.4); c.fill(); }
  // подписи
  const a1 = spring(lt, .15, 3, .5);
  T('-196°C', 410, 360, 170, { fill: '#9ae4ff', scale: .6 + .4 * Math.min(1.1, a1), alpha: clamp(lt * 6) });
  T(o.label || 'frozen for decades', 410, 520, 70, { fill: '#fff', alpha: clamp((lt - .5) * 3) });
  if (baby) { const k = spring(lt, .8, 2.8, .5);
    c.save(); c.globalAlpha *= clamp((lt - .8) * 6); c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.setLineDash([2, 12]); c.beginPath(); c.moveTo(bx + 30, by + 30); c.lineTo(1440, 520); c.stroke(); c.setLineDash([]); c.restore();
    c.save(); c.translate(1600, 520); c.rotate(.04); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.4)'; rr(-210, -170, 440, 360, 24); c.fill(); c.fillStyle = '#f6f2e8'; rr(-220, -180, 440, 360, 24); c.fill();
    c.fillStyle = '#ffd9b8'; c.beginPath(); c.arc(0, -50, 62, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.beginPath(); c.moveTo(-8, -112); c.quadraticCurveTo(0, -140, 12, -114); c.stroke();
    c.beginPath(); c.arc(-22, -52, 10, .1, Math.PI - .1); c.stroke(); c.beginPath(); c.arc(22, -52, 10, .1, Math.PI - .1); c.stroke(); c.beginPath(); c.arc(0, -28, 8, .1, Math.PI - .1); c.stroke();
    c.font = '80px Caveat'; c.fillStyle = '#c8312b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.babyYear + ' years', 0, 105); c.restore(); }
  vign(.5);
}

// ============================================================ 9. FOLDER
export function folderProgram(t, lt, o = {}) {
  const c = S.c; grad(0, H, '#5a3a22', '#2a180e');
  for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,.1)' : 'rgba(255,255,255,.04)'; c.fillRect(0, i * 125, W, 125); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, i * 125, W, 3); }
  glow(W / 2, 300, 900, '#ffd9a0', .18);
  const slam = .95, sk = wobble(lt, slam, 9, 8), shx = lt > slam ? sk * 10 : 0;
  const cx = 960 + shx, cy = 520, fw = 820, fh = 580, hinge = cx - fw / 2, top = cy - fh / 2;
  const slide = eOut(clamp(lt / .7)), fx = lerp(-900, 0, slide), fr = lerp(-.14, -.01, slide);
  const open = eIO(clamp((lt - 1.7) / .6)), ang = open * Math.PI;
  c.save(); c.translate(fx, 0); c.translate(cx, cy); c.rotate(fr); c.translate(-cx, -cy);
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(hinge + 14, top + 24, fw, fh, 14); c.fill();
  // задняя часть
  c.fillStyle = '#7a8088'; rr(hinge, top, fw, fh, 14); c.fill(); c.fillStyle = '#8a9098'; rr(hinge + 40, top - 46, 230, 70, 14); c.fill();
  // страницы (лежат справа)
  const pg = [{ at: 2.1 }, { at: 2.35 }, { at: 2.6 }];
  const drawPage = (sc, lit) => { c.save(); c.translate(hinge, top + 18); c.scale(sc, 1); c.fillStyle = lit; rr(0, 0, fw - 30, fh - 36, 8); c.fill(); c.strokeStyle = '#b8b2a4'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#6a6458'; c.font = '44px Caveat'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('PROGRAM', 60, 70);
    for (let j = 0; j < 9; j++) { c.fillStyle = '#c4beb0'; c.fillRect(60, 130 + j * 48, (fw - 150) * (.55 + .4 * rnd(j, 8)), 10); } c.restore(); };
  if (open > 0) { drawPage(1, '#f4f0e4'); }
  for (let i = pg.length - 1; i >= 0; i--) { const f = eIO(clamp((lt - pg[i].at) / .45)); if (open < 1 || f >= 1) { if (f >= 1) { drawPage(-1, '#f4f0e4'); } continue; } if (f > 0) drawPage(Math.cos(f * Math.PI), '#f9f6ee'); else if (open > 0) drawPage(1, '#f9f6ee'); }
  // крышка
  const cs = Math.cos(ang); c.save(); c.translate(hinge, top); c.scale(cs, 1);
  if (cs > 0) { const g = c.createLinearGradient(0, 0, 0, fh); g.addColorStop(0, '#aeb4bc'); g.addColorStop(1, '#8e949c'); c.fillStyle = g; rr(0, 0, fw, fh, 14); c.fill(); c.strokeStyle = '#4a5058'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#e8e4d4'; rr(fw - 330, 50, 270, 110, 6); c.fill(); c.fillStyle = '#3a3a3a'; c.font = '56px Caveat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.label || 'FILE No. 7', fw - 195, 106);
    // штамп
    if (lt > slam) { const ks = spring(lt, slam, 4, .4), st = .8 + .25 * ks, a = clamp((lt - slam) * 20); c.save(); c.translate(fw / 2, fh / 2 + 60); c.rotate(-.14); c.scale(st, st); c.globalAlpha *= a;
      c.strokeStyle = '#c0302a'; c.lineWidth = 12; rr(-290, -90, 580, 180, 16); c.stroke(); c.lineWidth = 5; rr(-270, -72, 540, 144, 10); c.stroke();
      c.fillStyle = '#c0302a'; c.font = '132px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PROGRAM', 0, 6); c.restore(); }
  } else { c.fillStyle = '#9ea4ac'; rr(0, 0, fw, fh, 14); c.fill(); c.strokeStyle = '#4a5058'; c.lineWidth = 5; c.stroke(); c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(30, 30, fw - 60, fh - 60); }
  c.restore(); c.restore();
  // штамп-инструмент
  const du = lt < slam ? eIn(clamp((lt - .45) / (slam - .45))) : 1 - eOut(clamp((lt - slam - .12) / .35)), sy = lerp(-320, cy + 40, du);
  if (lt > .45 && lt < slam + .5) { c.save(); c.translate(cx + 20, sy); c.fillStyle = 'rgba(0,0,0,.35)'; ell(8, 190, 160, 20); c.fill();
    c.fillStyle = '#2a1a10'; rr(-30, -240, 60, 230, 16); c.fill(); rr(-60, -280, 120, 60, 26); c.fill(); c.fillStyle = '#c0302a'; rr(-170, -10, 340, 60, 12); c.fill(); c.fillStyle = '#7a1a16'; rr(-170, 30, 340, 22, 8); c.fill(); c.restore(); }
  if (lt > slam) { puff(lt, slam, cx - 40, cy + 200, { n: 22, spread: 520, up: .35, life: 1.1, size: 36, a: .5, color: '210,195,170', seed: 4 }); glow(cx, cy + 90, 420, '#ff3a30', .35 * Math.max(0, 1 - (lt - slam) * 3)); }
  vign(.55);
}

// ============================================================ 10. DAY CARD
export function dayCard(t, lt, d, top, big, sub) {
  const c = S.c; c.fillStyle = '#050505'; c.fillRect(0, 0, W, H);
  const k = spring(lt, .05, 2.6, .45), a = clamp(lt * 4) * clamp((d - lt) * 4);
  T(big, W / 2, H / 2 - 10, 230, { scale: .6 + .4 * k, alpha: a, sw: .08 });
  if (top) T(top, W / 2, H / 2 - 190, 60, { fill: UI.key, alpha: clamp(lt * 3 - .4) * clamp((d - lt) * 4), sw: .1 });
  if (sub) T(sub, W / 2, H / 2 + 170, 54, { fill: '#c9c2b4', alpha: clamp(lt * 3 - .8) * clamp((d - lt) * 4), sw: .1 });
}

// ============================================================ 11. HUD
// o: {day, men, bounty, changed:{day,men,bounty}} — changed = время (в секундах t) последнего изменения значения
export function hudLast(t, o = {}) {
  const c = S.c, x = 48, y = 44, ch = o.changed || {}, rows = [['DAY', o.day], ['MEN', o.men], ['BOUNTY', o.bounty]].filter(r => r[1] != null && r[1] !== '');
  const val = (key, v) => typeof v === 'number' ? (key === 'BOUNTY' ? '$' + fmt(v) : fmt(v)) : String(v);
  const strs = rows.map(r => r[0] + (r[0] === 'DAY' ? ' ' : ': ') + val(r[0], r[1]));
  c.save(); c.font = '48px Anton'; const w = Math.max(...strs.map(s => c.measureText(s).width)) + 70, h = rows.length * 64 + 30; c.restore();
  c.save(); c.fillStyle = 'rgba(6,9,18,.7)'; rr(x, y, w, h, 18); c.fill(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2; c.stroke(); c.restore();
  rows.forEach((r, i) => { const k = ch[r[0].toLowerCase()] ?? -9, dt = t - k, on = dt >= 0 && dt < 1.4, s = on ? 1 + .3 * Math.max(0, 1 - dt * 2.2) + .08 * Math.sin(dt * 18) * Math.max(0, 1 - dt) : 1;
    const cc = c; if (on) glow(x + w / 2, y + 45 + i * 64, 220, '#ffd23f', .22 * Math.max(0, 1 - dt / 1.4));
    cc.save(); cc.translate(x + 28, y + 47 + i * 64); cc.scale(s, s); T(strs[i], 0, 0, 48, { align: 'left', fill: on ? UI.key : r[0] === 'BOUNTY' ? '#ffb347' : '#fff', sw: .12, shadow: false }); cc.restore(); });
}

// ============================================================ 12. DNA SCAN
export function dnaScan(t, lt, o = {}) {
  const c = S.c, cx = 960, cy = 490, R = 400; grad(0, H, '#04080c', '#02050a');
  const kk = spring(lt, 0, 2.6, .55); c.save(); c.translate(cx, cy); c.scale(.6 + .4 * kk, .6 + .4 * kk); c.globalAlpha *= clamp(lt * 6); c.translate(-cx, -cy);
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
  const bg = c.createRadialGradient(cx, cy, 0, cx, cy, R); bg.addColorStop(0, '#16505a'); bg.addColorStop(1, '#082a30'); c.fillStyle = bg; c.fillRect(cx - R, cy - R, R * 2, R * 2);
  c.strokeStyle = 'rgba(120,230,220,.08)'; c.lineWidth = 2; for (let i = -8; i <= 8; i++) { line(cx + i * 60, cy - R, cx + i * 60, cy + R, c.strokeStyle, 2); line(cx - R, cy + i * 60, cx + R, cy + i * 60, c.strokeStyle, 2); }
  const sx = cx - R + ((lt * .5) % 1.2) / 1.2 * (R * 2);
  const anom = { x: cx + 90, y: cy - 40 };
  for (let i = 0; i < 15; i++) { const bx = cx + (rnd(i, 1) - .5) * 700 + Math.sin(lt * .6 + i * 2) * 26, by = cy + (rnd(i, 2) - .5) * 700 + Math.cos(lt * .5 + i * 3) * 24, r = 40 + rnd(i, 3) * 40, near = Math.abs(bx - sx) < 70;
    c.fillStyle = near ? 'rgba(160,255,230,.4)' : 'rgba(120,220,210,.2)'; c.strokeStyle = near ? '#9affea' : '#58b8b0'; c.lineWidth = 4; c.beginPath(); for (let a = 0; a <= 24; a++) { const q = a / 24 * TAU, rr2 = r * (1 + .08 * noise1(a * .8 + i * 5 + lt * .8, i)); c[a ? 'lineTo' : 'moveTo'](bx + Math.cos(q) * rr2, by + Math.sin(q) * rr2); } c.closePath(); c.fill(); c.stroke();
    c.fillStyle = near ? '#d0fff4' : '#3a8a88'; ell(bx + r * .1, by, r * .38, r * .38); c.fill(); }
  // аномальная клетка
  const ar = 70 + 5 * Math.sin(lt * 4); c.fillStyle = 'rgba(255,90,60,.3)'; c.strokeStyle = '#ff5a3c'; c.lineWidth = 6; ell(anom.x, anom.y, ar, ar * .9); c.fill(); c.stroke(); c.fillStyle = '#ffb090'; ell(anom.x, anom.y, 28, 28); c.fill();
  // спираль ДНК
  for (let s = 0; s < 2; s++) { const yb = cy + (s ? 200 : -230); for (let x = -R; x <= R; x += 14) { const ph = x * .035 + lt * 2.5 + s * 2, y1 = Math.sin(ph) * 46, y2 = -y1; c.fillStyle = '#ffd23f'; ell(cx + x, yb + y1, 6, 6); c.fill(); c.fillStyle = '#ff7ab0'; ell(cx + x, yb + y2, 6, 6); c.fill(); if ((x / 14) % 2 === 0) line(cx + x, yb + y1, cx + x, yb + y2, 'rgba(255,255,255,.4)', 3); } }
  // сканер
  const sg = c.createLinearGradient(sx - 120, 0, sx + 4, 0); sg.addColorStop(0, 'rgba(120,255,220,0)'); sg.addColorStop(1, 'rgba(120,255,220,.4)'); c.fillStyle = sg; c.fillRect(sx - 120, cy - R, 124, R * 2); c.fillStyle = '#c0ffee'; c.fillRect(sx, cy - R, 5, R * 2); glow(sx, cy, 280, '#6affd8', .25);
  c.restore();
  // окуляр
  c.strokeStyle = '#2a3238'; c.lineWidth = 34; c.beginPath(); c.arc(cx, cy, R + 17, 0, TAU); c.stroke(); c.strokeStyle = '#5a6670'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, R + 36, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, R - 12, Math.PI * 1.1, Math.PI * 1.4); c.stroke();
  c.restore();
  // метка аномалии
  const bk = popScale(lt, 1.1); if (bk > .01) { c.save(); c.strokeStyle = '#ff5a3c'; c.lineWidth = 7; const bs = 110 / Math.max(.4, bk) * 1; const L = 36; for (const [sxn, syn] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const bx = anom.x + sxn * bs, by = anom.y + syn * bs; c.beginPath(); c.moveTo(bx, by - syn * L); c.lineTo(bx, by); c.lineTo(bx - sxn * L, by); c.stroke(); } c.restore();
    pill(lt, 1.1, 1e9, 1640, 250, o.label || 'ANOMALY', { bg: '#d0201f', size: 64, to: [anom.x + 120, anom.y - 80] }); if (o.sub) T(o.sub, 1640, 350, 44, { fill: '#ffb090', alpha: clamp((lt - 1.5) * 3) }); }
  T('SCAN ' + Math.min(100, Math.round(lt / 3 * 100 * 1.15)) + '%', 280, 330, 70, { fill: '#6affd8', alpha: clamp(lt * 4) });
  T('SAMPLE: HUMAN', 280, 420, 48, { fill: '#9ad8d0', alpha: clamp(lt * 4) });
  vign(.5);
}
