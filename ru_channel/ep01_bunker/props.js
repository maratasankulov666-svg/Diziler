// Инфографика и предметы RU ep01 (надписи по-русски). Все f(t, lt, ...) рисуют на весь кадр 1920×1080.
import { S, TAU, clamp, lerp, ell, rr, poly, rgba, spring, eOut, eIO } from '../../engine2/core.js';
import { glow } from '../../engine2/fx.js';
import { outlined as T, UI } from '../../engine2/ui.js';
import { hero } from '../../engine2/hero.js';
import { fo, bike } from './loc.js';
const W = 1920, H = 1080, c = () => S.c;
const ln = (pts, w = 4, col = '#1a1b20') => { const g = c(); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
const ap = (lt, t0, d = .35) => clamp((lt - t0) / d);
export function infoBg(t, col = '#0e1220') { const g = c(), gr = g.createRadialGradient(960, 480, 100, 960, 540, 1200); gr.addColorStop(0, col); gr.addColorStop(1, '#030408'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.04)'; g.lineWidth = 2; for (let x = 0; x < W; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
export const big = (lt, t0, txt, x, y, size, o = {}) => { const k = spring(lt, t0, 3, .45); if (lt < t0) return; T(txt, x, y, size, { scale: .5 + .5 * k, ...o }); };
// журнал деда: страница в клетку, строки рукописью появляются по очереди; o.tally — черты, o.title
export function journal(t, lt, lines, o = {}) { const g = c(); g.fillStyle = '#2a2018'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(960, 560); g.rotate(-.02); rr(-640, -440, 1280, 880, 14); fo('#efe6cc', 6); g.strokeStyle = 'rgba(90,120,170,.25)'; g.lineWidth = 2;
  for (let y = -400; y < 440; y += 56) { g.beginPath(); g.moveTo(-620, y); g.lineTo(620, y); g.stroke(); } ln([[-520, -440], [-520, 440]], 3, 'rgba(200,60,60,.5)');
  let y = -330; g.font = '64px Caveat'; g.textBaseline = 'middle';
  lines.forEach((L, i) => { const [txt, col] = Array.isArray(L) ? L : [L, '#24304a'], k = clamp((lt - .3 - i * (o.gap ?? .9)) / .7); if (k <= 0) { y += 84; return; }
    const n = Math.ceil(txt.length * k); g.fillStyle = col; g.fillText(txt.slice(0, n), -480, y); y += 84; });
  if (o.tally) { g.strokeStyle = '#24304a'; g.lineWidth = 5; const n = Math.min(o.tally, Math.floor(lt * (o.tallyRate || 30))); for (let i = 0; i < n; i++) { const x = -480 + (i % 50) * 22, yy = (o.tallyY ?? 100) + (i / 50 | 0) * 70; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + 4, yy + 50); g.stroke(); } }
  g.restore(); }
// записка
export function note(t, lt, lines, o = {}) { const g = c(); g.fillStyle = o.bg || '#1a1c20'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(960, 540 + (1 - eOut(clamp(lt / .6))) * 300); g.rotate(o.rot ?? .04); rr(-520, -340, 1040, 680, 8); fo(o.paper || '#e8e0c8', 5);
  if (o.book) { g.strokeStyle = 'rgba(40,40,60,.35)'; g.lineWidth = 2; for (let y = -300; y < 320; y += 34) { g.beginPath(); g.moveTo(-480, y); g.lineTo(-40, y); g.moveTo(40, y); g.lineTo(480, y); g.stroke(); } g.fillStyle = 'rgba(232,224,200,.85)'; g.fillRect(-460, -180, 920, 360); }
  g.font = `${o.size || 92}px Caveat`; g.textAlign = 'center'; g.fillStyle = o.ink || '#2a1a14'; lines.forEach((s, i) => { const k = clamp((lt - .4 - i * .7) / .6); g.globalAlpha = k; g.fillText(s, 0, -80 + i * 120 - (lines.length - 2) * 50); }); g.restore(); }
// карта: вспышка в 100 км, звуковая волна идёт к дому, секундомер
export function soundMap(t, lt, d) { infoBg(t, '#101828'); const g = c(), hx = 1500, fx = 300, k = clamp(lt / d);
  ln([[fx, 640], [hx, 640]], 4, 'rgba(255,255,255,.3)'); for (let i = 0; i <= 10; i++) ln([[fx + i * 120, 625], [fx + i * 120, 655]], 3, 'rgba(255,255,255,.4)');
  glow(fx, 640, 220, '#fff4d0', .8); T('ГОРОД', fx, 540, 50, { fill: '#ffb070' }); T('ТЫ', hx, 540, 50, { fill: UI.key });
  g.save(); g.translate(hx, 640); ell(0, 0, 40, 40); fo('#ffd23f', 5); g.restore();
  const r = 1200 * k; g.strokeStyle = rgba('#ffb070', .8); g.lineWidth = 8; g.beginPath(); g.arc(fx, 640, Math.max(1, r), -1.2, 1.2); g.stroke();
  T('100 КМ', 900, 720, 64); T('1 КМ ≈ 3 СЕК', 900, 800, 44, { fill: '#9ab' });
  const s = Math.floor(300 * k); T(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 960, 330, 150, { fill: UI.key }); }
// ослабление землёй: слои по 9 см, полоса радиации каждый раз вдвое
export function halving(t, lt, d) { infoBg(t, '#14100a'); const g = c(), n = Math.min(17, Math.floor(lt / (d * .7) * 17) + 1);
  for (let i = 0; i < 17; i++) { const y = 180 + i * 42; g.fillStyle = i < n ? (i % 2 ? '#6a4a2e' : '#7a5636') : 'rgba(255,255,255,.05)'; g.fillRect(300, y, 600, 40); }
  for (let i = 0; i < n; i++) { const w = 700 / Math.pow(2, i); g.fillStyle = '#ffd23f'; g.fillRect(1000, 190 + i * 42, Math.max(2, w), 22); }
  T('9 СМ ЗЕМЛИ', 600, 120, 54); T('= РАДИАЦИЯ ×½', 1350, 120, 54, { fill: UI.key });
  if (lt > d * .75) big(lt, d * .75, '1,5 М → В 100 000 РАЗ', 960, 940, 86, { fill: UI.hot }); }
// правило 7/10
export function rule710(t, lt, d) { infoBg(t, '#0e1a12'); const rows = [['ВЗРЫВ', 1], ['7 ЧАСОВ', .1], ['2 СУТОК', .01], ['2 НЕДЕЛИ', .001]];
  T('ВРЕМЯ ×7 → РАДИАЦИЯ ÷10', 960, 150, 70, { fill: UI.key });
  rows.forEach(([lab, v], i) => { const k = clamp((lt - .3 - i * d * .18) / .6); if (k <= 0) return; const y = 300 + i * 170, w = Math.max(6, 1100 * Math.pow(v, .33) * eOut(k));
    T(lab, 330, y + 40, 54, { align: 'right' }); const g = c(); g.fillStyle = i ? '#5adc7a' : '#ff5a1f'; rr(380, y, w, 80, 14); g.fill(); T(i ? '1/' + Math.round(1 / v) : '100%', 420 + w, y + 40, 54, { align: 'left' }); }); }
// энергия: велосипед → 100 Вт·ч → лампа весь день / вентилятор 3 ч
export function power(t, lt, d) { infoBg(t, '#151208'); bike(380, 760, 1.4, t, true); T('1 ЧАС', 380, 860, 56);
  const k1 = ap(lt, .8), k2 = ap(lt, d * .45); ln([[600, 560], [600 + 300 * k1, 560]], 10, UI.key); if (k1 >= 1) { const g = c(); rr(920, 470, 220, 180, 16); fo('#3a3e44', 6); g.fillStyle = '#5adc7a'; g.fillRect(940, 600 - 110 * clamp(lt / d), 180, 110 * clamp(lt / d)); T('100 ВТ·Ч', 1030, 720, 52, { fill: UI.key }); }
  if (k2 > 0) { ell(1500, 360, 50, 50); fo('#fff6c0', 5); glow(1500, 360, 200, '#fff0a0', .6 * k2); T('ЛАМПА — ВЕСЬ ДЕНЬ', 1500, 460, 46, { alpha: k2 });
    T('ИЛИ', 1500, 560, 40, { alpha: k2, fill: '#9ab' }); T('ВЕНТИЛЯТОР — 3 ЧАСА', 1500, 660, 46, { alpha: ap(lt, d * .6) }); } }
// еда: вёдра, тонны, дни
export function food(t, lt, d) { infoBg(t, '#14120c'); const g = c(), n = Math.min(200, Math.floor(lt / (d * .6) * 200));
  for (let i = 0; i < n; i++) { const x = 220 + (i % 25) * 36, y = 820 - (i / 25 | 0) * 52; poly([[x, y], [x + 30, y], [x + 27, y + 40], [x + 3, y + 40]]); fo('#ecebe4', 2); }
  T(n + ' ВЁДЕР', 670, 280, 90, { fill: UI.key }); if (lt > d * .5) { big(lt, d * .5, '≈ 3 ТОННЫ', 1450, 420, 80); big(lt, d * .7, '1 ВЕДРО = 25 ДНЕЙ', 1450, 560, 60, { fill: '#cfe' }); big(lt, d * .85, '30 ЛЕТ ХРАНЕНИЯ', 1450, 700, 56, { fill: '#9ab' }); } }
// три правила
export function rules(t, lt, n = 3, hl = -1) { const g = c(); g.fillStyle = '#1c140c'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(960, 540); g.rotate(-.015); rr(-700, -420, 1400, 840, 12); fo('#efe6cc', 6); g.restore();
  T('ПРАВИЛА', 960, 210, 90, { fill: '#7a2a20', shadow: false, stroke: '#efe6cc' });
  const L = ['1. НАВЕРХУ НИЧЕГО НЕ ВИДНО', '2. НИКТО НЕ ВХОДИТ', '3. ЛЮБОЙ ГОЛОС — ЧУЖОЙ'];
  L.slice(0, n).forEach((s, i) => { const k = clamp((lt - .3 - i * .8) / .5); T(s, 960, 380 + i * 150, 72, { alpha: k, fill: i === hl ? '#c8371c' : '#24304a', stroke: '#efe6cc', shadow: false });
    if (hl === i + 10) { ln([[400, 380 + i * 150], [1520, 380 + i * 150]], 12, '#c8371c'); } }); }
// зачёркнуть правило n (0..2)
export function rulesCross(t, lt, n) { rules(t, 9, 3, n); const k = eOut(clamp((lt - .3) / .5)); ln([[420, 380 + n * 150], [420 + 1080 * k, 380 + n * 150 + 10]], 14, '#c8371c'); }
// Мишель Сифр: пещера, часы со знаком вопроса
export function siffre(t, lt, d) { infoBg(t, '#0c0a08'); const g = c();
  g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 60) g.lineTo(x, 260 + Math.sin(x * .01) * 80 + Math.sin(x * .037) * 40); g.lineTo(W, H); g.fill();
  g.fillStyle = '#0c0a08'; ell(960, 640, 620, 300); g.fill(); glow(760, 640, 300, '#ffcf80', .4);
  hero(760, 860, 50, { view: 'front', mood: 'worried', colors: { hair: '#2a2420' } }); rr(1040, 560, 140, 140, 70); fo('#efe6cc', 5); T('?', 1110, 630, 110, { fill: '#c8371c', shadow: false, stroke: '#efe6cc' });
  T('1962 · МИШЕЛЬ СИФР', 960, 150, 64, { fill: UI.key }); if (lt > d * .5) big(lt, d * .5, '2 МЕСЯЦА БЕЗ ЧАСОВ → ОШИБСЯ НА МЕСЯЦ', 960, 960, 54); }
// ростки пшеницы
export function sprouts(t, lt, d) { infoBg(t, '#0e140a'); const g = c(), k = clamp(lt / d);
  for (let i = 0; i < 9; i++) { const x = 560 + i * 100, y = 700; ell(x, y, 22, 13, .3); fo('#c8a040', 3); const h = 140 * clamp(k * 1.5 - i * .05); if (h > 2) { ln([[x, y - 10], [x + 6, y - 10 - h]], 6, '#7ad04a'); ell(x + 10, y - 10 - h, 14, 6, -.5); fo('#8ae05a', 2); } }
  T('ЗЕРНО + ВОДА + 2 ДНЯ', 960, 220, 72); if (k > .5) big(lt, d * .5, 'ВИТАМИН C', 960, 380, 110, { fill: '#5adc7a' }); }
// давление: вентилятор держит дым снаружи
export function pressure(t, lt, d) { infoBg(t, '#120c0a'); const g = c();
  rr(700, 120, 520, 800, 10); fo('#3a3632', 6); rr(760, 680, 400, 220, 6); fo('#a8acae', 5); T('БУНКЕР', 960, 790, 50, { fill: '#1a1b20', shadow: false, stroke: '#a8acae' });
  for (let i = 0; i < 8; i++) { const ph = (t * .4 + i / 8) % 1; g.globalAlpha = .6; ell(960 + Math.sin(i * 2) * 150, 160 + ph * 360, 120, 40); g.fillStyle = '#4a4440'; g.fill(); } g.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { const y = 640 - ((t * 120 + i * 50) % 150); ln([[860 + i * 100, 680], [860 + i * 100, y]], 12, '#7ad0ff'); poly([[845 + i * 100, y], [875 + i * 100, y], [860 + i * 100, y - 30]]); g.fillStyle = '#7ad0ff'; g.fill(); }
  T('ДЫМ', 960, 90, 54, { fill: '#c8b0a0' }); T('ДАВЛЕНИЕ ВНИЗУ ВЫШЕ', 1500, 600, 50, { fill: '#7fd8ff' }); T('ДЫМ НЕ ПРОХОДИТ', 1500, 680, 50, { alpha: ap(lt, d * .5) }); }
// бетон в огне: вода → пар → трещина
export function concrete(t, lt, d) { infoBg(t, '#160a06'); const g = c(), k = clamp(lt / d);
  rr(560, 360, 800, 360, 10); fo('#8a8680', 6); for (let i = 0; i < 18; i++) { const x = 620 + (i % 6) * 120, y = 420 + (i / 6 | 0) * 100, r = 10 + 14 * k; ell(x, y, r, r); fo(k < .4 ? '#5ab8ff' : '#f0f0f0', 2); }
  glow(960, 760, 500, '#ff5a10', .6); if (k > .55) { g.strokeStyle = '#1a1612'; g.lineWidth = 9; g.beginPath(); g.moveTo(800, 360); g.lineTo(860, 480); g.lineTo(820, 580); g.lineTo(900, 720); g.moveTo(1120, 360); g.lineTo(1080, 500); g.lineTo(1160, 720); g.stroke(); }
  T('ВОДА В БЕТОНЕ', 960, 220, 64); if (k > .4) big(lt, d * .4, '→ ПАР → ТРЕЩИНА', 960, 880, 70, { fill: UI.hot }); }
// вопрос зрителю
export function question(t, lt, q, opts) { infoBg(t, '#1a1008'); big(lt, .1, q, 960, 330, 96, { fill: UI.key });
  opts.forEach((s, i) => { const x = 960 + (i - (opts.length - 1) / 2) * 520, k = spring(lt, .5 + i * .25, 3, .45); if (lt < .5 + i * .25) return; const g = c();
    g.save(); g.translate(x, 640); g.scale(.6 + .4 * k, .6 + .4 * k); rr(-200, -90, 400, 180, 30); fo(i ? '#c8371c' : '#2f8a4a', 6); T(s, 0, 0, 90); g.restore(); });
  T('НАПИШИ В КОММЕНТАРИЯХ', 960, 900, 54, { fill: '#cfe', alpha: ap(lt, 1.2) }); }
// радио крупно
export function radio(t, lt, o = {}) { const g = c(); g.fillStyle = '#16181c'; g.fillRect(0, 0, W, H);
  rr(560, 380, 800, 400, 30); fo('#3a3a3a', 8); rr(620, 440, 380, 280, 20); fo('#222', 5); for (let i = 0; i < 12; i++) ln([[640, 460 + i * 22], [980, 460 + i * 22]], 4, '#555');
  ell(1180, 520, 70, 70); fo('#5a5a5a', 6); rr(1060, 640, 240, 50, 10); fo(o.on ? '#a8ff9a' : '#3a4a3a', 4); if (o.on) glow(1180, 665, 160, '#7aff9a', .4);
  ln([[1240, 380], [1400, 120]], 8, '#888');
  if (o.on) for (let i = 0; i < 3; i++) { const r = ((t * 120 + i * 80) % 240) + 40; g.strokeStyle = rgba('#7aff9a', .5 * (1 - r / 280)); g.lineWidth = 6; g.beginPath(); g.arc(810, 580, r + 160, -.6, .6); g.stroke(); } }
// стена с чертами: два ряда
export function tally(t, lt, n1, n2, o = {}) { const g = c(); g.fillStyle = '#7e8284'; g.fillRect(0, 0, W, H); g.strokeStyle = o.chalk ? '#f4f2ea' : '#24304a'; g.lineWidth = 6;
  const draw = (n, y0, rate) => { const m = Math.min(n, Math.floor(o.anim ? lt * rate : n)); for (let i = 0; i < m; i++) { const x = 160 + (i % 52) * 31 + Math.floor((i % 52) / 5) * 6, y = y0 + (i / 52 | 0) * 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y + 70); g.stroke(); } };
  draw(n1, 160, 400); if (n2) { g.strokeStyle = '#c8371c'; draw(n2, 760, 20); } darkness_(o.dark); }
function darkness_(a) { if (!a) return; const g = c(); g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, W, H); }
// кружка/миска пшеницы, банка тушёнки
export function bowl(x, y, s, o = {}) { const g = c(); g.save(); g.translate(x, y); g.scale(s, s); ell(0, 0, 140, 36); fo('#c8a040', 5); poly([[-140, 0], [140, 0], [100, 100], [-100, 100]]); fo('#5a7a9a', 5); if (o.honey) { ell(20, -6, 50, 12); g.fillStyle = '#f0a020'; g.fill(); } g.restore(); }
export function can(x, y, s, o = {}) { const g = c(); g.save(); g.translate(x, y); g.scale(s, s); rr(-70, -100, 140, 200, 10); fo(o.empty ? '#9aa0a6' : '#c8473c', 5); g.fillStyle = '#efe6cc'; g.fillRect(-70, -40, 140, 70); T('ТУШЁНКА', 0, -5, 26, { fill: '#7a2a20', shadow: false, stroke: '#efe6cc' }); ell(0, -100, 70, 18); fo(o.empty ? '#3a3a3a' : '#b0b4b8', 4); g.restore(); }
