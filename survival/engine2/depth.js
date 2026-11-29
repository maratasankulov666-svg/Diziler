// engine2 — глубина и перспектива. Главное правило: ДАЛЬНЕЕ РИСУЕТСЯ РАНЬШЕ, БЛИЖНЕЕ — ПОЗЖЕ, и размер объекта
// определяется тем, где он стоит на земле. Ошибки эпизода 2 (дальний самолёт поверх ближнего, дальние люди поверх голов
// ближних) были оттого, что объекты рисовались в порядке цикла, а не по глубине.
//
// 1) Очередь глубины (painter's algorithm):
//      const st = stage();  st.add(z, () => draw...);  ...  st.flush();
//    z — расстояние от камеры (больше = дальше). Одинаковые z рисуются в порядке добавления.
//    В 3D-сценах z = proj(...)[2]. В 2D-сценах z = ground.z(yНог).
// 2) Перспектива земли для 2D-сцен (камера на высоте глаз, горизонт на экране):
//      const g = ground({ horizon: 560, y0: 1000, s0: 1 });   // на y0 масштаб s0
//      g.s(y)   — масштаб объекта, стоящего ногами на y (0 на горизонте, растёт к зрителю)
//      g.y(s)   — где должен стоять объект масштаба s
//      g.z(y)   — глубина для очереди
//    Если ставишь человека на y=700 — его рост берётся из g.s(700), а не «на глаз».
// 3) Проверка (QA): при ?qa=1 каждое add(z, fn, info) с info {x,y,s,kind} записывается; qaReport() ищет:
//      - объект ближе по z, но меньше по масштабу у того же вида (нарушение перспективы),
//      - объект с ногами выше горизонта без флага fly,
//      - перекрытие «дальний поверх ближнего» в обход очереди (если рисовали без stage — не ловится, поэтому всё через stage).
import { S, clamp, rnd, lerp } from './core.js';

const QA = { on: false, log: [] };
export function qaEnable(on = true) { QA.on = on; QA.log = []; }
export function qaFrame() { QA.log = []; }

export function stage() {
  const q = [];
  return {
    add(z, fn, info) { q.push([z, q.length, fn, info]); return this; },
    flush() {
      q.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
      for (const it of q) { it[2](); if (QA.on && it[3]) QA.log.push({ z: it[0], ...it[3] }); }
      q.length = 0;
    },
    get size() { return q.length; },
  };
}

// перспектива плоской земли: масштаб пропорционален (y - horizon)
export function ground({ horizon, y0, s0 = 1 }) {
  const k = s0 / Math.max(1, y0 - horizon);
  return {
    horizon, k,
    s: y => Math.max(0, (y - horizon) * k),
    y: s => horizon + s / k,
    z: y => 1000 / Math.max(.5, y - horizon),   // условная глубина: чем ближе к горизонту, тем дальше
  };
}

// Расставить N объектов по полосе земли без наложений «голова в голову»: возвращает [{x, y, s, z, i}] от дальнего к ближнему.
// band: [yFar, yNear], xRange: [x0, x1] на ближней линии (на дальней сужается к точке схода vx, если задана).
// minGap — минимальный зазор между центрами в долях ширины фигуры (ширина фигуры = w * s).
export function scatter(g, n, { band, xRange, w = 90, minGap = .9, seed = 1, vx = null, tries = 30 } = {}) {
  const out = [];
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < tries; k++) {
      const u = rnd(i * 31 + k, seed), y = lerp(band[0], band[1], Math.sqrt(rnd(i * 17 + k, seed + 5)));
      let x = lerp(xRange[0], xRange[1], u);
      if (vx != null) { const f = (y - g.horizon) / (band[1] - g.horizon); x = vx + (x - vx) * clamp(f, .05, 1); }
      const s = g.s(y);
      const ok = out.every(o => { const dy = Math.abs(o.y - y), dx = Math.abs(o.x - x), ww = w * Math.max(o.s, s);
        return dx > ww * minGap || dy > ww * .55; });
      if (ok || k === tries - 1) { out.push({ x, y, s, z: g.z(y), i }); break; }
    }
  }
  return out.sort((a, b) => b.z - a.z);
}

// Отчёт QA за кадр: массив строк с нарушениями
export function qaReport(horizon = null) {
  const bad = [], L = QA.log;
  for (let i = 0; i < L.length; i++) {
    const a = L[i];
    if (horizon != null && a.y != null && a.y < horizon - 2 && !a.fly) bad.push(`${a.kind || '?'} ногами выше горизонта y=${a.y.toFixed(0)}`);
    for (let j = i + 1; j < L.length; j++) {
      const b = L[j]; if (!a.kind || a.kind !== b.kind || a.s == null || b.s == null) continue;
      // b нарисован позже => b ближе (или равен). Ближний не может быть заметно меньше дальнего того же вида.
      if (b.z < a.z - 1e-6 && b.s < a.s * .85 && !(a.big || b.small)) bad.push(`${b.kind}: ближний (z=${b.z.toFixed(1)}, s=${b.s.toFixed(2)}) меньше дальнего (z=${a.z.toFixed(1)}, s=${a.s.toFixed(2)})`);
    }
  }
  return bad;
}
export const qaLog = () => QA.log.slice();
