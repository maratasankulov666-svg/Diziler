// Эпизод 8: одна анимация, три языка (?lang=en|ru|it). Планы режутся по меткам "|" из script.txt (words.json: у слова p — абзац, ch — кусок).
import { S, clamp, lerp, flat, card, PU, PA, PO, T, UI, rr, spring } from './lib.js';
import { finish, scenes } from '../../engine2/fx.js'; import { subtitles } from '../../engine2/ui.js'; import { setHeroStyle } from '../../engine2/hero.js';
import { setLang, L } from './moon.js';
let SH, W0, DUR, SHOTS = [], SFX = [], NOSUB = [], HUD = [];
const MI = { h1: null, a1: [1, 384], b1: [6, 380], c1: [40, 300], d1: [120, 190], e1: [141, 150], f1: [170, 110], f3: [200, 96], g1: [262, 42], i1: [300, 34], j1: [318, 26], k1: [331, 18], l1: [366, 0], l5: null };
const camOf = k => d => k === 'in' ? PU(d, 960, 560, 1, 1.08) : k === 'out' ? PO(d, 960, 560, 1.12, 1.01) : k === 'l' ? PA(d, 890, 1030, 545, 1.1) : k === 'r' ? PA(d, 1030, 890, 545, 1.1) : PU(d, k[0], k[1], k[2], k[3]);
export async function setup(q) { const lang = q.get('lang') || 'en'; setLang(lang); ({ SH } = await import('./shots.js')); // после setLang: часть надписей берётся при загрузке
  setHeroStyle(lang === 'ru' ? 'gosha' : 'en');
  const base = '/videos/ep08_moon/', get = async f => (await fetch(base + f + '?' + Date.now())).json(); const j = await get(lang + (q.get('fake') ? '/words_fake.json' : '/words.json')), IT = await get('script.json');
  DUR = j.duration; const by = {}; j.words.forEach(w => (by[w.p] = by[w.p] || []).push(w)); let k = 0, n = 0; W0 = j.words.map((w, i) => { const v = j.words[i - 1]; if (v && (v.p !== w.p || v.ch !== w.ch || /[.?!…]»?$/.test(v.w) || (/,$/.test(v.w) && n >= 3) || n >= 6 || w.s - v.e > .45)) { k++; n = 0; } n++; return { ...w, chunk: k }; }); // строка не переходит через конец фразы и смену плана
  let prevE = 0, pend = null; const dbg = q.get('dbg'); SFX.push([0, 'amb:sea'], [0, 'mus', .7]);
  for (const it of IT) { if (it.card) { pend = it; continue; } const ws = by[it.id], P = ws[0].s, sh = SH[it.id], n = it.en.length; if (!sh || sh.length !== n) console.log('SHOTS MISMATCH ' + it.id + ' ' + (sh ? sh.length : 0) + '/' + n);
    if (pend) { const t0 = prevE + .3, [a, b, z] = pend[lang]; SHOTS.push([t0, (lt, d, t) => card(t, lt, d, a, b, z), { tr: 'dip' }]); NOSUB.push([t0, P - .1]); SFX.push([t0 + .05, 'hit', -5]); pend = null; }
    if (it.id in MI) HUD.push([P - .1, MI[it.id]]);
    sh.forEach((s, i) => { const w = ws.find(x => x.ch === i); if (!w) { console.log('no words ' + it.id + ' ' + i); return; } const t0 = Math.max(0, i === 0 && !P ? 0 : w.s - .12), o = s.o; if (dbg) console.log('SHOT ' + t0.toFixed(2) + ' ' + it.id + ':' + i);
      SHOTS.push([it.id === 'h1' && !i ? 0 : t0, (lt, d, t) => { S.c.save(); flat(lt, camOf(s.cam)(d), { hand: 3, shakes: o.shakes || [], hits: o.hits || [] }, () => s.draw(t, lt, d)); S.c.restore(); if (o.over) o.over(t, lt, d); }, { tr: o.tr }]);
      for (const e of s.sfx.split(',')) { if (!e) continue; if (e.startsWith('amb:')) { SFX.push([t0, e]); continue; } if (/^mus\d/.test(e)) { SFX.push([t0, 'mus', +e.slice(3)]); continue; } const [k, g, dt] = e.split(':'); SFX.push([t0 + (+dt || 0), k, +g || 0]); } });
    prevE = ws[ws.length - 1].e; }
  SHOTS.sort((a, b) => a[0] - b[0]); return { duration: DUR }; }
function hud(t) { let h = null, at = 0; for (const [a, v] of HUD) if (a <= t) { h = v; at = a; } if (!h || NOSUB.some(([a, b]) => t >= a && t < b)) return; const c = S.c, d = L('DAY ', 'ДЕНЬ ', 'GIORNO ') + h[0], u = L('mi', 'км', 'km'), v = L(.6214, 1, 1), n = Math.round(h[1] * v), m = L('MOON: ', 'ЛУНА: ', 'LUNA: ') + (h[1] ? `${n}${L(',', ' ', '.')}000 ${u.toUpperCase()}` : L('GONE', 'НЕТ', 'SPARITA'));
  c.save(); c.font = '40px Anton'; const w = Math.max(c.measureText(d).width, c.measureText(m).width) + 56; c.fillStyle = 'rgba(6,9,18,.66)'; rr(44, 40, w, 116, 18); c.fill(); c.restore(); const k = spring(t, at, 3, .4), on = t - at < 1.4; T(d, 70, 74, 40, { align: 'left', sw: .1, shadow: false, fill: on ? UI.key : '#fff', scale: .8 + .2 * k }); T(m, 70, 124, 34, { align: 'left', sw: .1, shadow: false, fill: h[1] < 50 ? '#ff9a7a' : '#cfe0ff' }); }
export function frame(t) { const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080); scenes(t, SHOTS, DUR); hud(t); if (!NOSUB.some(([a, b]) => t >= a && t < b)) subtitles(t, W0, { y: 1000, size: 50 }); finish(t, { grain: .05, vignette: .42 }); if (t < .3) { c.fillStyle = `rgba(0,0,0,${1 - t / .3})`; c.fillRect(0, 0, 1920, 1080); } if (DUR - t < .8) { c.fillStyle = `rgba(0,0,0,${clamp(1 - (DUR - t) / .8)})`; c.fillRect(0, 0, 1920, 1080); } }
export function sfx() { return { dur: DUR, ev: SFX.sort((a, b) => a[0] - b[0]), music: { root: 41 } }; }
