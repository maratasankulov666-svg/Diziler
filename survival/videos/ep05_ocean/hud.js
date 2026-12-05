// HUD ep05: DAY / SEA −м / WATER (дней воды) / PEOPLE / AIR %. Значения: resAt(t, {day, sea, water, people, air}); null — убрать поле.
import { S, rr } from '../../engine2/core.js';
import { glow } from '../../engine2/fx.js';
import { outlined as T, UI, fmt } from '../../engine2/ui.js';
export function hudSea(t, o = {}) {
  const c = S.c, x = 44, y = 40, ch = o.changed || {};
  const rows = [['DAY', o.day, v => 'DAY ' + fmt(v)], ['SEA', o.sea, v => 'SEA −' + fmt(v) + ' M'], ['WATER', o.water, v => typeof v === 'number' ? 'WATER: ' + v + ' DAYS' : 'WATER: ' + v],
    ['PEOPLE', o.people, v => fmt(v) + ' PEOPLE'], ['AIR', o.air, v => 'AIR ' + v + '%']].filter(r => r[1] != null && r[1] !== '');
  if (!rows.length) return;
  const strs = rows.map(r => r[2](r[1]));
  c.save(); c.font = '34px Anton'; const w = Math.max(...strs.map(s => c.measureText(s).width)) + 64, h = rows.length * 44 + 22; c.restore();
  c.save(); c.fillStyle = 'rgba(6,9,18,.66)'; rr(x, y, w, h, 18); c.fill(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2; c.stroke(); c.restore();
  rows.forEach((r, i) => { const k = ch[r[0].toLowerCase()] ?? -9, dt = t - k, on = dt >= 0 && dt < 1.4, s = on ? 1 + .3 * Math.max(0, 1 - dt * 2.2) : 1;
    if (on) glow(x + w / 2, y + 34 + i * 44, 200, r[0] === 'SEA' ? '#6ab8ff' : '#ffd23f', .22 * Math.max(0, 1 - dt / 1.4));
    const col = on ? UI.key : r[0] === 'SEA' ? '#8fd0ff' : r[0] === 'AIR' && r[1] < 90 ? '#ff9a6a' : '#fff';
    c.save(); c.translate(x + 26, y + 34 + i * 44); c.scale(s, s); T(strs[i], 0, 0, 34, { align: 'left', fill: col, sw: .12, shadow: false }); c.restore(); });
}
