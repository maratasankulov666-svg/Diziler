// КОРЕЯ — актёрская механика: поворот (лицо/тело), сидячая поза, дотягивание рукой до точки (IK двухзвенной руки).
import { clamp, lerp } from "../rig/motion.js";
// face: -1 (смотрит влево, 3/4) .. 0 (анфас) .. 1 (вправо). Поворот = сдвиг лица по голове + взгляд + лёгкий наклон головы и сжатие корпуса.
export function facePose(face) { const a = Math.abs(face); return { fd: face < 0 ? -1 : 1, faceShift: 0.17 * face, look: clamp(face * 1.4, -1, 1), pose: { hox: 0.03 * face, tilt: 0.04 * face } }; }
// сидячая поза: таз опущен, бёдра вперёд (колени согнуты в сторону взгляда). drop — на сколько опустить корпус (в W).
export function sitPose(P, p, fd, k = 1) { const W = P.headW, drop = (P.leg / W) * 0.55 * k, r = (P.stance ?? 0.2) + 0.1; return { ...p, bob: (p.bob || 0) + drop, sy: 1, sx: 1, dx: 0, lean: -0.03 * fd * k, feet: [{ x: -r * 0.7 + fd * 0.42 * k, y: 0, rot: 0, kd: fd }, { x: r * 0.7 + fd * 0.42 * k, y: 0, rot: 0, kd: fd }], sitDrop: drop }; }
// рука к цели: target — в координатах «плеча» (единицы W, y вниз). Возвращает {e,h} с локтем вниз/наружу.
export function armTo(tx, ty, side, out = 1) { const L1 = 0.34, L2 = 0.34, d = Math.max(1e-4, Math.hypot(tx, ty)), dd = Math.min(d, (L1 + L2) * 0.999); const ux = tx / d, uy = ty / d; const hx = ux * dd, hy = uy * dd; const a = (dd * dd + L1 * L1 - L2 * L2) / (2 * dd), hgt = Math.sqrt(Math.max(0, L1 * L1 - a * a)); let nx = -uy, ny = ux; if (ny < 0 || (Math.abs(ny) < 0.2 && nx * side < 0)) { nx = -nx; ny = -ny; } return { e: [ux * a + nx * hgt * out, uy * a + ny * hgt * out], h: [hx, hy], reach: d / (L1 + L2) }; }
