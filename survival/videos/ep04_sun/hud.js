// HUD ep04: DAY (или ice — день на льду) / TEMP (°C) / FUEL (месяцев топлива реактора) / KM (осталось до Исландии). Значения с resAt(t, {day, temp, fuel, km}).
import { S, clamp, rr } from '../../engine2/core.js';
import { glow } from '../../engine2/fx.js';
import { outlined as T, UI, fmt } from '../../engine2/ui.js';
export function hudSun(t, o = {}) {
  const c = S.c, x = 48, y = 44, ch = o.changed || {};
  const rows = [o.ice != null ? ['ICE', o.ice, v => 'ON ICE: DAY ' + v] : ['DAY', o.day, v => 'DAY ' + fmt(v)], ['TEMP', o.temp, v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '°C'], ['FUEL', o.fuel, v => typeof v === 'number' ? 'FUEL: ' + v + ' MO' : 'FUEL: ' + v], ['KM', o.km, v => fmt(v) + ' KM LEFT']]
    .filter(r => r[1] != null && r[1] !== '');
  if (!rows.length) return;
  const strs = rows.map(r => r[2](r[1]));
  c.save(); c.font = '48px Anton'; const w = Math.max(...strs.map(s => c.measureText(s).width)) + 70, h = rows.length * 64 + 30; c.restore();
  c.save(); c.fillStyle = 'rgba(6,9,18,.7)'; rr(x, y, w, h, 18); c.fill(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2; c.stroke(); c.restore();
  rows.forEach((r, i) => { const k = ch[r[0].toLowerCase()] ?? -9, dt = t - k, on = dt >= 0 && dt < 1.4, s = on ? 1 + .3 * Math.max(0, 1 - dt * 2.2) + .08 * Math.sin(dt * 18) * Math.max(0, 1 - dt) : 1;
    if (on) glow(x + w / 2, y + 45 + i * 64, 220, r[0] === 'TEMP' ? '#6ab8ff' : '#ffd23f', .22 * Math.max(0, 1 - dt / 1.4));
    const col = on ? UI.key : r[0] === 'TEMP' ? (r[1] < -10 ? '#8fd0ff' : '#fff') : r[0] === 'FUEL' ? '#ffb347' : '#fff';
    c.save(); c.translate(x + 28, y + 47 + i * 64); c.scale(s, s); T(strs[i], 0, 0, 48, { align: 'left', fill: col, sw: .12, shadow: false }); c.restore(); });
}
