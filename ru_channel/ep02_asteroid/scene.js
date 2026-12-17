// RU эпизод 2 «Астероид упадёт через 30 дней. Знаешь только ты» — сцена целиком. Тайминги из words.json (Whisper по озвучке),
// до озвучки — words_fake.json (?fake=1). Части: part1 (0–42), part2 (43–96), part3 (97–146).
import { S } from '../../engine2/core.js';
import { finish, scenes } from '../../engine2/fx.js';
import { subtitles, chunkWords } from '../../engine2/ui.js';
import { setHeroStyle } from '../../engine2/hero.js';
import { hud } from './hud.js';
import { part1 } from './part1.js';
import { part2 } from './part2.js';
import { part3 } from './part3.js';
setHeroStyle('gosha');
const { W, H } = S, DIR = '/ru_channel/ep02_asteroid/';
let WORDS, DUR, PARAS, SFX = [], RES = [], NOSUB = [], SHOTS = [];
export const nw = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[^a-z0-9а-я']/g, '');
function A(word, p, n = 0) {
  const ws = WORDS.filter(x => x.p === p); if (!ws.length) return 0; word = nw(word);
  const direct = ws.filter(x => nw(x.w) === word); if (direct[n]) return direct[n].s;
  const toks = PARAS[p].split(/\s+/).map(nw); let k = -1, c = 0; for (let i = 0; i < toks.length; i++) if (toks[i] === word) { if (c === n) { k = i; break; } c++; }
  if (k < 0) { console.log('no word ' + word + ' ' + p); return ws[0].s; }
  return ws[Math.min(ws.length - 1, Math.round(k * ws.length / toks.length))].s;
}
const P0 = p => { const ws = WORDS.filter(x => x.p === p); return ws.length ? ws[0].s : 0; };
const PE = p => { const ws = WORDS.filter(x => x.p === p); return ws.length ? ws[ws.length - 1].e : 0; };
const AT = (p, f) => { const a = P0(p), b = PE(p); return a + (b - a) * f; };
const fx = (t, kind, g, arg) => SFX.push(arg !== undefined ? [t, kind, g ?? 0, arg] : [t, kind, g ?? 0]);
function build() {
  SFX = []; RES = []; NOSUB = []; SHOTS = [];
  const X = { A, P0, PE, AT, fx, shot: (t0, fn, o) => SHOTS.push([t0, fn, o]), resAt: (t, st) => RES.push([t, st]), noSubAt: (a, b) => NOSUB.push([a, b]), has: p => WORDS.some(x => x.p === p) };
  part1(X); if (X.has(43)) part2(X); if (X.has(97)) part3(X);
  SHOTS.sort((a, b) => a[0] - b[0]);
  for (const [t0, , o] of SHOTS) if (o && o.tr === 'whip') fx(t0, 'whoosh', -10); else if (o && o.tr === 'flash') fx(t0, 'hit', -10);
}
function resState(t) { let st = null; const ch = {}; let prev = {};
  for (const [t0, s] of RES.slice().sort((a, b) => a[0] - b[0])) { if (t0 > t) break; if (s === null) { st = null; prev = {}; continue; } st = { ...(st || {}), ...s }; for (const k in s) if (prev[k] !== s[k]) ch[k] = t0; prev = { ...st }; }
  return [st, ch]; }
const noSubs = t => NOSUB.some(([a, b]) => t >= a && t < b);
export async function setup(q) {
  const fake = q && q.get && q.get('fake');
  const j = await (await fetch(DIR + (fake ? 'words_fake.json' : 'words.json') + '?' + Date.now())).json();
  PARAS = await (await fetch(DIR + 'paras.json')).json();
  DUR = j.duration; WORDS = chunkWords(j.words.map(x => ({ ...x })), 5);
  build(); return { duration: DUR };
}
export function frame(t) {
  const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  if (SHOTS.length) scenes(t, SHOTS, DUR);
  const [st, ch] = resState(t); if (st) hud(t, { ...st, changed: ch });
  if (!noSubs(t)) subtitles(t, WORDS, { y: 1000, size: 50, keys: ['камень', 'камня', 'астероид', 'миша', 'лена', 'аня', 'аргентина', 'аргентину', 'вода', 'озон', 'солнце', 'ирина', 'павловна'], hot: ['никому', 'сто', 'процентов', 'нет', 'никто', 'не', 'утечка', 'паника', 'ноль'] });
  finish(t, { grain: .05, vignette: .5 });
  if (t < .05) { c.fillStyle = '#000'; c.globalAlpha = 1 - t / .05; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}
export function sfx() { return { dur: DUR, ev: SFX.sort((a, b) => a[0] - b[0]), music: { root: 38 } }; }
