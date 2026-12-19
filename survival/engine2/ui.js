// engine2 — экранные элементы: текст с обводкой, плашки-«таблетки» с пружиной, счётчики, HUD дня, субтитры фразами.
import { S, clamp, lerp, eIO, eOut, spring, rr, rgba, shadeC } from './core.js';
export const FONT = 'Anton';
export const UI = { key: '#ffd23f', hot: '#ff5a1f', ink: '#0b0d12', cool: '#7fd8ff', good: '#5adc7a' };
export function outlined(text, x, y, size, { fill = '#fff', stroke = UI.ink, sw = .16, align = 'center', rot = 0, scale = 1, shadow = true, alpha = 1 } = {}) {
  if (scale <= .001 || alpha <= .001) return; const c = S.c;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot); c.scale(scale, scale);
  c.font = `${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (shadow) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillText(text, 0, size * .07); }
  c.lineWidth = size * sw; c.strokeStyle = stroke; c.strokeText(text, 0, 0); c.fillStyle = fill; c.fillText(text, 0, 0); c.restore();
}
export const popScale = (t, t0, t1 = 1e9, f = 3.2) => t < t0 || t > t1 + .18 ? 0 : (t > t1 ? 1 - eIO((t - t1) / .18) : spring(t, t0, f, .38));
// плашка: выпрыгивает пружиной, может указывать пунктиром на точку
export function pill(t, t0, t1, x, y, text, { bg = UI.hot, fg = '#fff', size = 54, rot = -.03, to = null } = {}) {
  const k = popScale(t, t0, t1); if (k <= .01) return; const c = S.c;
  c.save(); c.font = `${size}px ${FONT}`;
  const w = c.measureText(text).width + size * 1.1, h = size * 1.5;
  if (to) { c.strokeStyle = '#fff'; c.lineWidth = 5; c.setLineDash([2, 13]); c.lineCap = 'round'; c.globalAlpha = k; c.beginPath(); c.moveTo(x, y + h * .4); c.quadraticCurveTo(x, to[1], to[0], to[1]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    c.fillStyle = '#fff'; c.beginPath(); c.arc(to[0], to[1], 7 * k, 0, 7); c.fill(); }
  c.translate(x, y); c.rotate(rot); c.scale(k, k);
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(-w / 2 + 6, -h / 2 + 9, w, h, h / 2); c.fill();
  c.fillStyle = UI.ink; rr(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, h / 2 + 5); c.fill();
  const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, shadeC(bg, .25)); g.addColorStop(1, shadeC(bg, -.15)); c.fillStyle = g; rr(-w / 2, -h / 2, w, h, h / 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.28)'; rr(-w / 2 + h * .3, -h / 2 + 6, w - h * .6, h * .26, h * .13); c.fill();
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, size * .04); c.restore();
}
// число, которое «набегает» от a до b за [t0, t1]
export const countUp = (t, t0, t1, a, b) => Math.round(lerp(a, b, eOut(clamp((t - t0) / (t1 - t0)))));
export const fmt = n => n.toLocaleString('en-US');
// HUD: счётчик дней/лет в левом верху. При смене значения цифры «перелистываются» с пружиной.
export function hudDay(t, label, changedAt = -9, { x = 48, y = 44 } = {}) {
  if (!label) return; const c = S.c, k = spring(t, changedAt, 3, .4), w = 70 + label.length * 30;
  c.save(); c.globalAlpha = .95;
  c.fillStyle = 'rgba(6,9,18,.62)'; rr(x, y, w, 76, 16); c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.stroke();
  // иконка-календарь
  c.fillStyle = '#d9473b'; rr(x + 16, y + 16, 40, 14, 4); c.fill(); c.fillStyle = '#f4f1ea'; rr(x + 16, y + 26, 40, 34, 4); c.fill();
  c.fillStyle = '#20242c'; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) c.fillRect(x + 22 + i * 11, y + 33 + j * 11, 6, 6);
  c.restore();
  const s = t - changedAt < 1.2 ? .85 + .15 * k + .25 * Math.max(0, 1 - (t - changedAt) * 2) : 1;
  outlined(label, x + 70, y + 40, 50, { align: 'left', sw: .12, scale: s, fill: t - changedAt < .8 ? UI.key : '#fff' });
}
// Субтитры фразами по 3–6 слов (как в образце), ключевые слова — жёлтым, «опасные» — оранжевым
export function subtitles(t, words, { y = 990, size = 50, keys = [], hot = [], maxW = 7 } = {}) {
  if (!words.length || globalThis.__NOSUB) return; let i = words.findIndex(w => w.e > t - .2);
  if (i < 0 || words[i].s > t + .05) return;
  const st = words[i].chunk, chunk = words.filter(w => w.chunk === st); if (!chunk.length) return;
  const c = S.c; c.save(); c.font = `${size}px ${FONT}`;
  const parts = chunk.map(w => ({ ...w, txt: w.w.toUpperCase().replace(/[.,!?;:"]+$/, '') })), sp = size * .28;
  const total = parts.reduce((a, p) => a + c.measureText(p.txt).width, 0) + sp * (parts.length - 1);
  let x = S.W / 2 - total / 2;
  c.fillStyle = 'rgba(0,0,0,.42)'; rr(S.W / 2 - total / 2 - 26, y - size * .78, total + 52, size * 1.56, 18); c.fill();
  for (const p of parts) { const wd = c.measureText(p.txt).width, n = p.w.toLowerCase().replace(/[^a-z0-9'а-яё]/g, ''), on = t >= p.s - .03;
    const col = hot.includes(n) ? UI.hot : keys.includes(n) ? UI.key : '#ffffff';
    outlined(p.txt, x + wd / 2, y, size, { fill: on ? col : 'rgba(255,255,255,.55)', sw: .14, shadow: false, scale: on && t - p.s < .15 ? 1 + .08 * (1 - (t - p.s) / .15) : 1 });
    x += wd + sp; }
  c.restore();
}
// разбить слова на фразы для субтитров: пауза > 0.35 с, конец предложения или > maxW слов
export function chunkWords(words, maxW = 6) {
  let ch = 0, n = 0;
  words.forEach((w, i) => { const prev = words[i - 1]; if (prev && (n >= maxW || /[.!?,]$/.test(prev.w) && n >= 2 || w.s - prev.e > .35)) { ch++; n = 0; } w.chunk = ch; n++; });
  return words;
}
