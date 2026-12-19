// Общая обвязка сцены серии: загрузка words.json, планы, HUD, субтитры, звук. Вертикальный режим (?vert=1) для шортса:
// кадр 1920×1080 рисуется во внутренний холст и кладётся в 1080×1920 (сверху название, снизу крупные субтитры).
import { S, clamp } from '../../engine2/core.js';
import { finish, scenes } from '../../engine2/fx.js';
import { subtitles, chunkWords, outlined as T, UI } from '../../engine2/ui.js';
import { hud } from './kit.js';
const nw = s => s.toLowerCase().replace(/[^a-z0-9']/g, '');
export function makeScene(dir, build, opt = {}) {
  let WORDS, DUR, PARAS, IT = false, SFX = [], HUDS = [], NOSUB = [], SHOTS = [], VERT = false, OFF = null, MAIN = null, MAINCV = null;
  function A(word, p, n = 0) {
    const ws = WORDS.filter(x => x.p === p); if (!ws.length) return 0;
    const direct = IT ? [] : ws.filter(x => nw(x.w) === word);   // ?lang=it: только по доле позиции в EN-абзаце if (direct[n]) return direct[n].s;
    const toks = PARAS[p].split(/\s+/).map(nw); let k = -1, c = 0; for (let i = 0; i < toks.length; i++) if (toks[i] === word) { if (c === n) { k = i; break; } c++; }
    if (k < 0) { console.log('no word ' + word + ' ' + p); return ws[0].s; }
    return ws[Math.min(ws.length - 1, Math.round(k * ws.length / toks.length))].s;
  }
  const P0 = p => { const ws = WORDS.filter(x => x.p === p); return ws.length ? ws[0].s : 0; };
  const PE = p => { const ws = WORDS.filter(x => x.p === p); return ws.length ? ws[ws.length - 1].e : 0; };
  const AT = (p, f) => { const a = P0(p), b = PE(p); return a + (b - a) * f; };
  const X = { A, P0, PE, AT, fx: (t, kind, g, arg) => SFX.push(arg !== undefined ? [t, kind, g ?? 0, arg] : [t, kind, g ?? 0]),
    shot: (t0, fn, o) => SHOTS.push([t0, fn, o]), resAt: (t, st) => HUDS.push([t, st]), noSubAt: (a, b) => NOSUB.push([a, b]), get DUR() { return DUR; } };
  function hudState(t) { let st = null; const ch = {}; let prev = {};
    for (const [t0, s] of HUDS.slice().sort((a, b) => a[0] - b[0])) { if (t0 > t) break; if (s === null) { st = null; prev = {}; continue; } st = { ...(st || {}), ...s }; for (const k in s) if (prev[k] !== s[k]) ch[k] = t0; prev = { ...st }; }
    return [st, ch]; }
  return {
    async setup(q) {
      const fake = q && q.get && q.get('fake'); VERT = !!(q && q.get && q.get('vert')); IT = !!(q && q.get && q.get('lang') === 'it');
      if (IT) { globalThis.TR_FIT = VERT ? 1.0 : 1.2; await import('./it_text.js'); }   // итальянские надписи в кадре (перехват fillText/measureText)
      const j = await (await fetch(`/videos/s01_nospin/${dir}/${IT ? 'it/' : ''}${fake ? 'words_fake.json' : 'words.json'}?` + Date.now())).json();
      PARAS = await (await fetch(`/videos/s01_nospin/${dir}/paras.json`)).json();
      DUR = j.duration; WORDS = chunkWords(j.words.map(x => ({ ...x })), VERT ? 3 : 6);
      build(X); SHOTS.sort((a, b) => a[0] - b[0]);
      for (const [t0, , o] of SHOTS) if (o && o.tr === 'whip') X.fx(t0, 'whoosh', -10); else if (o && o.tr === 'flash') X.fx(t0, 'hit', -10);
      if (VERT) { MAIN = S.c; MAINCV = S.cv; S.cv.width = 1080; S.cv.height = 1920; S.cv.style.width = '1080px'; S.cv.style.height = '1920px';
        OFF = document.createElement('canvas'); OFF.width = 1920; OFF.height = 1080; }
      return { duration: DUR };
    },
    frame(t) {
      if (VERT) { S.cv = OFF; S.c = OFF.getContext('2d'); S.c.setTransform(1, 0, 0, 1, 0, 0); S.c.globalAlpha = 1; }
      const c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
      if (SHOTS.length) scenes(t, SHOTS, DUR);
      const [st, ch] = hudState(t); if (st && !VERT) hud(t, { ...st, changed: ch });
      const noSub = NOSUB.some(([a, b]) => t >= a && t < b);
      globalThis.NO_TR = true;
      if (!VERT && !noSub) subtitles(t, WORDS, { y: 1000, size: 48, keys: (IT ? opt.keysIt : opt.keys) || [], hot: (IT ? opt.hotIt : opt.hot) || [] });
      globalThis.NO_TR = false;
      finish(t, { grain: .05, vignette: .5 });
      if (VERT) { S.c = MAIN; S.cv = MAINCV; const m = MAIN; m.setTransform(1, 0, 0, 1, 0, 0); m.fillStyle = '#05060a'; m.fillRect(0, 0, 1080, 1920);
        // кадр: центр 1300×1080 исходника -> 1080×897, по центру экрана
        const sw = 1100, sx = 410 + (opt.vx ? opt.vx(t) : 0), dh = 1080 * 1080 / sw, dy = 440;
        m.drawImage(OFF, sx, 0, sw, 1080, 0, dy, 1080, dh);
        const g = m.createLinearGradient(0, dy - 40, 0, dy + 60); g.addColorStop(0, '#05060a'); g.addColorStop(1, 'rgba(5,6,10,0)'); m.fillStyle = g; m.fillRect(0, dy - 40, 1080, 100);
        const g2 = m.createLinearGradient(0, dy + dh - 60, 0, dy + dh + 40); g2.addColorStop(0, 'rgba(5,6,10,0)'); g2.addColorStop(1, '#05060a'); m.fillStyle = g2; m.fillRect(0, dy + dh - 60, 1080, 100);
        if (opt.top) { S.c = m; opt.top(t, m); S.c = MAIN; }
        if (!noSub) { S.c = m; const w0 = S.W; S.W = 1080; globalThis.NO_TR = true; subtitles(t, WORDS, { y: 1560, size: 96, keys: (IT ? opt.keysIt : opt.keys) || [], hot: (IT ? opt.hotIt : opt.hot) || [] }); globalThis.NO_TR = false; S.W = w0; S.c = MAIN; }
      }
      if (t < .05) { const m = S.c; m.fillStyle = '#000'; m.globalAlpha = 1 - t / .05; m.fillRect(0, 0, 2000, 2000); m.globalAlpha = 1; }
    },
    sfx() { return { dur: DUR, ev: SFX.sort((a, b) => a[0] - b[0]), music: { root: opt.root || 41 } }; },
  };
}
