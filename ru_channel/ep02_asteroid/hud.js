// HUD RU ep02: ОСТАЛОСЬ ДНЕЙ / ШАНС УДАРА / ДЕНЬГИ. resAt(t, {days, odds, money}); null — убрать поле. odds — строка ('4%'), money — число $.
import { S, rr } from '../../engine2/core.js';
import { glow } from '../../engine2/fx.js';
import { outlined as T, UI } from '../../engine2/ui.js';
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export function hud(t, o = {}) { const c = S.c, x = 40, y = 36, ch = o.changed || {};
  const rows = [['days', o.days != null ? (typeof o.days === 'string' ? o.days : `ОСТАЛОСЬ ДНЕЙ: ${o.days}`) : null], ['odds', o.odds != null ? `ШАНС УДАРА: ${o.odds}` : null], ['money', o.money != null ? `ДЕНЬГИ: $${fmt(o.money)}` : null]].filter(r => r[1]);
  if (!rows.length) return;
  c.save(); c.font = '32px Anton'; const w = Math.max(...rows.map(r => c.measureText(r[1]).width)) + 60, h = rows.length * 44 + 20; c.restore();
  c.save(); c.fillStyle = 'rgba(6,9,18,.62)'; rr(x, y, w, h, 16); c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.stroke(); c.restore();
  rows.forEach(([k, s], i) => { const dt = t - (ch[k] ?? -9), on = dt >= 0 && dt < 1.4, sc = on ? 1 + .25 * Math.max(0, 1 - dt * 2.2) : 1;
    if (on) glow(x + w / 2, y + 32 + i * 44, 180, '#ffd23f', .2 * (1 - dt / 1.4));
    const red = (k === 'odds' && /100/.test(s)) || (k === 'days' && o.days <= 7) || (k === 'money' && o.money < 10000);
    c.save(); c.translate(x + 24, y + 32 + i * 44); c.scale(sc, sc); T(s, 0, 0, 32, { align: 'left', fill: on ? UI.key : red ? '#ff7a5a' : '#fff', sw: .12, shadow: false }); c.restore(); }); }
