// Эпизод 6 «What If Every Insect Became 100 Times Bigger?» — сцена целиком. Тайминги из words.json (Whisper по озвучке),
// до озвучки — words_fake.json (?fake=1). Части: part1 (0–31), part2 (32–63), part3 (64–87). Правила кадра: engine2/RULES.md.
import { S, clamp } from '../../engine2/core.js';
import { finish, scenes } from '../../engine2/fx.js';
import { hudDay, subtitles, chunkWords } from '../../engine2/ui.js';
import { hudBug } from './hud.js';
import { part1 } from './part1.js';
import { part2 } from './part2.js';
import { part3 } from './part3.js';
const { W, H } = S;
let WORDS, DUR, PARAS, IT = false, SFX = [], HUDS = [], RES = [], NOSUB = [], SHOTS = [];
const nw = s => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function A(word, p, n = 0) {
  const ws = WORDS.filter(x => x.p === p); if (!ws.length) return 0;
  const direct = IT ? [] : ws.filter(x => nw(x.w) === word);   // ?lang=it: только по доле позиции в EN-абзаце
  if (direct[n]) return direct[n].s;
  const toks = PARAS[p].split(/\s+/).map(nw); let k = -1, c = 0; for (let i = 0; i < toks.length; i++) if (toks[i] === word) { if (c === n) { k = i; break; } c++; }
  if (k < 0) { console.log('no word ' + word + ' ' + p); return ws[0].s; }
  return ws[Math.min(ws.length - 1, Math.round(k * ws.length / toks.length))].s;
}
const P0 = p => { const ws = WORDS.filter(x => x.p === p); return ws.length ? ws[0].s : 0; };
const PE = p => { const ws = WORDS.filter(x => x.p === p); return ws.length ? ws[ws.length - 1].e : 0; };
const AT = (p, f) => { const a = P0(p), b = PE(p); return a + (b - a) * f; };
const fx = (t, kind, g, arg) => SFX.push(arg !== undefined ? [t, kind, g ?? 0, arg] : [t, kind, g ?? 0]);
const shot = (t0, fn, o) => SHOTS.push([t0, fn, o]);
const hudAt = (t, label) => HUDS.push([t, label]);
const resAt = (t, st) => RES.push([t, st]);
const noSubAt = (a, b) => NOSUB.push([a, b]);
function build() {
  SFX = []; HUDS = []; RES = []; NOSUB = []; SHOTS = [];
  const X = { A, P0, PE, AT, fx, shot, hudAt, resAt, noSubAt, get WORDS() { return WORDS; }, has: p => WORDS.some(x => x.p === p) };
  part1(X); if (X.has(32)) part2(X); if (X.has(64)) part3(X);
  SHOTS.sort((a, b) => a[0] - b[0]);
  for (const [t0, , o] of SHOTS) if (o && o.tr === 'whip') fx(t0, 'whoosh', -10); else if (o && o.tr === 'flash') fx(t0, 'hit', -10);
}
function resState(t) { let st = null; const ch = {}; let prev = {};
  for (const [t0, s] of RES.slice().sort((a, b) => a[0] - b[0])) { if (t0 > t) break; if (s === null) { st = null; prev = {}; continue; } st = { ...(st || {}), ...s }; for (const k in s) if (prev[k] !== s[k]) ch[k] = t0; prev = { ...st }; }
  return [st, ch]; }
const noSubs = t => NOSUB.some(([a, b]) => t >= a && t < b);
export async function setup(q) {
  const fake = q && q.get && q.get('fake'); IT = !!(q && q.get && q.get('lang') === 'it');
  if (IT) await import('./it_text.js');   // перевод надписей в кадре (перехват fillText/strokeText/measureText)
  const j = await (await fetch('/videos/ep06_insects/' + (IT ? (fake ? 'it/words_fake.json' : 'it/words.json') : fake ? 'words_fake.json' : 'words.json') + '?' + Date.now())).json();
  PARAS = await (await fetch('/videos/ep06_insects/paras.json')).json();
  DUR = j.duration; WORDS = chunkWords(j.words.map(x => ({ ...x })), 6);
  build(); return { duration: DUR };
}
const SUB_IT = { y: 1000, size: 48, keys: ['marisol', 'mia', 'dev', 'brandt', 'hana', 'giorno', 'formiche', 'formica', 'vespa', 'vespe', 'zanzara', 'novantanove', 'cento', 'odore', 'fuoco', 'vivo', 'viva', 'regola'],
  hot: ['sbagli', 'portano', 'portata', 'brucia', 'bruciare', 'muore', 'immobile', 'corri', 'correte', 'mai', 'niente', 'sparita', 'buio', 'gregge'] };
export function frame(t) {
  const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  if (SHOTS.length) scenes(t, SHOTS, DUR);
  const [st, ch] = resState(t); if (st) hudBug(t, { ...st, changed: ch });
  globalThis.NO_TR = true;   // субтитры уже итальянские — не переводить
  if (!noSubs(t)) subtitles(t, WORDS, IT ? SUB_IT : { y: 1000, size: 48, keys: ['marisol', 'mia', 'dev', 'brandt', 'hana', 'day', 'ants', 'ant', 'wasp', 'wasps', 'mosquito', 'ninety', 'hundred', 'smell', 'fire', 'alive', 'rule'], hot: ['wrong', 'carry', 'carried', 'burn', 'burned', 'dies', 'freeze', 'run', 'never', 'nothing', 'gone', 'stop', 'dark', 'herd'] });
  globalThis.NO_TR = false;
  finish(t, { grain: .06, vignette: .55 });
  if (t < .05) { c.fillStyle = '#000'; c.globalAlpha = 1 - t / .05; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}
export function sfx() { return { dur: DUR, ev: SFX.sort((a, b) => a[0] - b[0]), music: { root: 43 } }; }
