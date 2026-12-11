// Эпизод 4 «What If the Sun Never Rose for 10 Years?» — сцена целиком. Тайминги из words.json (Whisper по озвучке),
// до озвучки — words_fake.json (?fake=1). Части по главам: part1 (абз. 0–29), part2 (30–52), part3 (53–76), part4 (77–103).
import { S } from '../../engine2/core.js';
import { finish, scenes } from '../../engine2/fx.js';
import { subtitles, chunkWords } from '../../engine2/ui.js';
import { hudDark } from '../../engine2/dark_ui.js';
import { part1 } from './part1.js';
import { part2 } from './part2.js';
import { part3 } from './part3.js';
import { part4 } from './part4.js';
const { W, H } = S;
const EP = '/videos/ep04_dark/';
let WORDS, DUR, PARAS, SFX = [], RES = [], NOSUB = [], SHOTS = [];
const nw = s => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function A(word, p, n = 0) {
  const ws = WORDS.filter(x => x.p === p); if (!ws.length) return 0;
  const direct = ws.filter(x => nw(x.w) === word); if (direct[n]) return direct[n].s;
  const toks = PARAS[p].split(/\s+/).map(nw); let k = -1, c = 0; for (let i = 0; i < toks.length; i++) if (toks[i] === word) { if (c === n) { k = i; break; } c++; }
  if (k < 0) { console.log('no word ' + word + ' ' + p); return ws[0].s; }
  return ws[Math.min(ws.length - 1, Math.round(k * ws.length / toks.length))].s;
}
const P0 = p => { const ws = WORDS.filter(x => x.p === p); return ws.length ? ws[0].s : 0; };
const PE = p => { const ws = WORDS.filter(x => x.p === p); return ws.length ? ws[ws.length - 1].e : 0; };
const AT = (p, f) => { const a = P0(p), b = PE(p); return a + (b - a) * f; };
const fx = (t, kind, g, arg) => SFX.push(arg !== undefined ? [t, kind, g ?? 0, arg] : [t, kind, g ?? 0]);
const shot = (t0, fn, o) => SHOTS.push([t0, fn, o]);
const resAt = (t, st) => RES.push([t, st]);
const noSubAt = (a, b) => NOSUB.push([a, b]);
function build() {
  SFX = []; RES = []; NOSUB = []; SHOTS = [];
  const X = { A, P0, PE, AT, fx, shot, resAt, noSubAt, hudAt: () => {}, get WORDS() { return WORDS; }, has: p => WORDS.some(x => x.p === p) };
  part1(X); if (X.has(30)) part2(X); if (X.has(53)) part3(X); if (X.has(77)) part4(X);
  SHOTS.sort((a, b) => a[0] - b[0]);
  for (const [t0, , o] of SHOTS) if (o && o.tr === 'whip') fx(t0, 'whoosh', -10); else if (o && o.tr === 'flash') fx(t0, 'hit', -10);
}
function resState(t) { let st = null; const ch = {}; let prev = {};
  for (const [t0, s] of RES.slice().sort((a, b) => a[0] - b[0])) { if (t0 > t) break; if (s === null) { st = null; prev = {}; continue; } st = { ...(st || {}), ...s }; for (const k in s) if (prev[k] !== s[k]) ch[k] = t0; prev = { ...st }; }
  return [st, ch]; }
const noSubs = t => NOSUB.some(([a, b]) => t >= a && t < b);
export async function setup(q) {
  const fake = q && q.get && q.get('fake');
  const j = await (await fetch(EP + (fake ? 'words_fake.json' : 'words.json') + '?' + Date.now())).json();
  PARAS = await (await fetch(EP + 'paras.json')).json();
  DUR = j.duration; WORDS = chunkWords(j.words.map(x => ({ ...x })), 6);
  build(); return { duration: DUR };
}
export function frame(t) {
  const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  if (SHOTS.length) scenes(t, SHOTS, DUR);
  const [st, ch] = resState(t); if (st) hudDark(t, { ...st, changed: ch });
  if (!noSubs(t)) subtitles(t, WORDS, { y: 1000, size: 48, keys: ['agnes', 'mila', 'tomas', 'cole', 'tower', 'lamps', 'day', 'year', 'twelve', 'nine', 'rule', 'sun'],
    hot: ['never', 'dark', 'black', 'smash', 'answer', 'answered', 'trap', 'gone', 'dies', 'snowing', 'wrong'] });
  finish(t, { grain: .06, vignette: .55 });
  if (t < .05) { c.fillStyle = '#000'; c.globalAlpha = 1 - t / .05; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}
export function sfx() { return { dur: DUR, ev: SFX.sort((a, b) => a[0] - b[0]), music: { root: 41 } }; }
