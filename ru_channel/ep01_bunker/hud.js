// HUD RU ep01: ГОД · ДЕНЬ / ЛЮДЕЙ / ЗЕРНО (вёдер). resAt(t, {year, day, people, grain}); null — убрать поле.
import { S, rr } from '../../engine2/core.js';
import { glow } from '../../engine2/fx.js';
import { outlined as T, UI } from '../../engine2/ui.js';
export function hud(t, o = {}) { const c = S.c, x = 40, y = 36, ch = o.changed || {};
  const rows = [['year', o.year != null ? (o.day != null ? `ГОД ${o.year} · ДЕНЬ ${o.day}` : `ГОД ${o.year}`) : null], ['people', o.people != null ? `ЛЮДЕЙ: ${o.people}` : null], ['grain', o.grain != null ? `ВЁДЕР ЗЕРНА: ${o.grain}` : null]].filter(r => r[1]);
  if (!rows.length) return;
  c.save(); c.font = '34px Anton'; const w = Math.max(...rows.map(r => c.measureText(r[1]).width)) + 60, h = rows.length * 46 + 20; c.restore();
  c.save(); c.fillStyle = 'rgba(6,9,18,.62)'; rr(x, y, w, h, 16); c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.stroke(); c.restore();
  rows.forEach(([k, s], i) => { const dt = t - (ch[k === 'year' ? (ch.day != null && ch.day > (ch.year ?? -9) ? 'day' : 'year') : k] ?? -9), on = dt >= 0 && dt < 1.4, sc = on ? 1 + .25 * Math.max(0, 1 - dt * 2.2) : 1;
    if (on) glow(x + w / 2, y + 33 + i * 46, 180, '#ffd23f', .2 * (1 - dt / 1.4));
    c.save(); c.translate(x + 24, y + 33 + i * 46); c.scale(sc, sc); T(s, 0, 0, 34, { align: 'left', fill: on ? UI.key : (k === 'grain' && o.grain < 20 ? '#ff9a6a' : '#fff'), sw: .12, shadow: false }); c.restore(); }); }
