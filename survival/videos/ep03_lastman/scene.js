// Эпизод 3 «Every Man on Earth Disappeared. Except You.» — сцена целиком. Тайминги из words.json (Whisper по озвучке),
// до озвучки — words_fake.json (?fake=1). Части по главам: part1..part4. Правила: план 2–4 с, в каждом плане действие,
// живая камера, физика, звук на каждое событие.
import { S, clamp } from '../../engine2/core.js';
import { finish, scenes } from '../../engine2/fx.js';
import { hudDay, subtitles, chunkWords, outlined, UI } from '../../engine2/ui.js';
import { hudLast } from '../../engine2/lastman_ui.js';
import { part1 } from './part1.js';
import { part2 } from './part2.js';
import { part3 } from './part3.js';
import { part4 } from './part4.js';
const { W, H } = S;
let WORDS, DUR, PARAS, IT = false, SFX = [], HUDS = [], RES = [], NOSUB = [], SHOTS = [];
const nw = s => s.toLowerCase().replace(/[^a-z0-9']/g, '');
// время слова: ищем n-е вхождение слова в абзаце p в тексте сценария, переводим индекс в индекс распознанных слов
function A(word, p, n = 0) {
  const ws = WORDS.filter(x => x.p === p); if (!ws.length) return 0;
  const direct = IT ? [] : ws.filter(x => nw(x.w) === word); if (direct[n]) return direct[n].s;   // ?lang=it: только по доле позиции в EN-абзаце
  const toks = PARAS[p].split(/\s+/).map(nw); let k = -1, c = 0; for (let i = 0; i < toks.length; i++) if (toks[i] === word) { if (c === n) { k = i; break; } c++; }
  if (k < 0) { console.log('no word ' + word + ' ' + p); return ws[0].s; }
  return ws[Math.min(ws.length - 1, Math.round(k * ws.length / toks.length))].s;
}
const P0 = p => { const ws = WORDS.filter(x => x.p === p); return ws.length ? ws[0].s : 0; };            // начало абзаца
const PE = p => { const ws = WORDS.filter(x => x.p === p); return ws.length ? ws[ws.length - 1].e : 0; }; // конец абзаца
const AT = (p, f) => { const a = P0(p), b = PE(p); return a + (b - a) * f; };
const fx = (t, kind, g, arg) => SFX.push(arg !== undefined ? [t, kind, g ?? 0, arg] : [t, kind, g ?? 0]);
const shot = (t0, fn, o) => SHOTS.push([t0, fn, o]);
const hudAt = (t, label) => HUDS.push([t, label]);
const resAt = (t, st) => RES.push([t, st]);
const noSubAt = (a, b) => NOSUB.push([a, b]);
function build() {
  SFX = []; HUDS = []; RES = []; NOSUB = []; SHOTS = [];
  const X = { A, P0, PE, AT, fx, shot, hudAt, resAt, noSubAt, get WORDS() { return WORDS; }, has: p => WORDS.some(x => x.p === p) };
  part1(X); if (X.has(26)) part2(X); if (X.has(50)) part3(X); if (X.has(75)) part4(X);
  SHOTS.sort((a, b) => a[0] - b[0]);
  for (const [t0, , o] of SHOTS) if (o && o.tr === 'whip') fx(t0, 'whoosh', -10); else if (o && o.tr === 'flash') fx(t0, 'hit', -10);
}
function hudLabel(t) { let h = null; for (const e of HUDS) if (t >= e[0] && (!h || e[0] >= h[1])) h = [e[1], e[0]]; return h && h[0] ? h : null; }
function resState(t) { let st = null; const ch = {}; let prev = {};
  for (const [t0, s] of RES.slice().sort((a, b) => a[0] - b[0])) { if (t0 > t) break; if (s === null) { st = null; prev = {}; continue; } st = { ...(st || {}), ...s }; for (const k in s) if (prev[k] !== s[k]) ch[k] = t0; prev = { ...st }; }
  return [st, ch]; }
const noSubs = t => NOSUB.some(([a, b]) => t >= a && t < b);
export async function setup(q) {
  const fake = q && q.get && q.get('fake'); IT = !!(q && q.get && q.get('lang') === 'it');
  if (IT) await import('./it_text.js');   // перевод надписей в кадре (перехват fillText/strokeText/measureText)
  const j = await (await fetch('/videos/ep03_lastman/' + (IT ? (fake ? 'it/words_fake.json' : 'it/words.json') : fake ? 'words_fake.json' : 'words.json') + '?' + Date.now())).json();
  PARAS = await (await fetch('/videos/ep03_lastman/paras.json')).json();
  DUR = j.duration; WORDS = chunkWords(j.words.map(x => ({ ...x })), 6);
  build(); return { duration: DUR };
}
const SUB_IT = { y: 1000, size: 48, keys: ['lena', 'victor', 'programma', 'milioni', 'miliardi', 'giorno', 'mese', 'tre', 'dodici', 'cento', 'trecento', 'uomo', 'uomini', 'ultimo'],
  hot: ['tranne', 'spariti', 'scompare', 'mentito', 'bugia', 'venderà', 'venduto', 'cacciatori', 'sangue', 'morto', 'so', 'uno'] };
const SUB_EN = { y: 1000, size: 48, keys: ['lena', 'victor', 'program', 'million', 'billion', 'day', 'month', 'three', 'twelve', 'hundred', 'man', 'men', 'last'], hot: ['except', 'gone', 'disappears', 'lie', 'lied', 'sell', 'sold', 'hunters', 'blood', 'dead', 'know', 'one'] };
export function frame(t) {
  const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  if (SHOTS.length) scenes(t, SHOTS, DUR);
  const h = hudLabel(t); if (h) hudDay(t, h[0], h[1]);
  const [st, ch] = resState(t); if (st) hudLast(t, { ...st, changed: ch });
  globalThis.NO_TR = true;   // субтитры уже итальянские — не переводить
  if (!noSubs(t)) subtitles(t, WORDS, IT ? SUB_IT : SUB_EN);
  globalThis.NO_TR = false;
  finish(t, { grain: .06, vignette: .55 });
  if (t < .05) { c.fillStyle = '#000'; c.globalAlpha = 1 - t / .05; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}
export function sfx() { return { dur: DUR, ev: SFX.sort((a, b) => a[0] - b[0]), music: { root: 43 } }; }
