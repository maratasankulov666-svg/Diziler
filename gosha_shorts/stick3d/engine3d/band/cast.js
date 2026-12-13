// «ПОСЛЕДНИЙ ЗВОНОК», серия 2 «Счётчик» — актёры: Тихонов (в нём Гром), Тихонов с синяком, Ксюша, коллекторы Бугай и Шнырь.
import { INK, lighten, darken, spline, f, MOODS } from "../rig/char.js";
import { HAIR, CLOTH } from "../bunker/cast.js";
const J = (s1, s2) => s1 + s2.replace(/^M/, " L") + "Z";
const armsRest = (ex = 0.14, hx = 0.1) => ({ L: { e: [-ex, 0.42], h: [-hx, 0.8], hr: 1.5 }, R: { e: [ex, 0.42], h: [hx, 0.8], hr: 1.5 } });
MOODS.pain = { brow: { ang: 14, h: 0.008, dy: -0.01 }, eyeStyle: "closed", mouth: "flat" };
MOODS.ko = { brow: { ang: 10, h: 0.01, dy: -0.03 }, eyeStyle: "closed", mouth: "shockO" };
// ---------- причёски ----------
const longBack = (col) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => `<path d="${spline([[hx - a * 1.05, hy + b * 1.05], ph(rad(170), 1.14), ph(rad(220), 1.17), ph(rad(270), 1.18), ph(rad(320), 1.17), ph(rad(10), 1.14), [hx + a * 1.05, hy + b * 1.05], [hx + a * 0.6, hy + b * 1.12], [hx - a * 0.6, hy + b * 1.12]], true)}" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>`;
const sideFringe = (col) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => { // пряди с косым пробором, до щёк
  const outer = spline([[hx - a * 1.06, hy + b * 0.5], ph(rad(180), 1.1), ph(rad(215), 1.14), ph(rad(250), 1.16), ph(rad(290), 1.16), ph(rad(325), 1.13), ph(rad(360), 1.09), [hx + a * 1.06, hy + b * 0.5]], false);
  const inner = [[hx + a * 0.9, hy + b * 0.5], [hx + a * 0.88, hy - b * 0.1], [hx + a * 0.5, hy - b * 0.34], [hx - a * 0.1, hy - b * 0.5], [hx - a * 0.55, hy - b * 0.2], [hx - a * 0.88, hy + b * 0.1], [hx - a * 0.9, hy + b * 0.5]];
  return `<path d="${J(outer, spline(inner, false))}" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/><path d="${spline([ph(rad(230), 1.0), ph(rad(262), 1.06), ph(rad(300), 1.05)], false)}" fill="none" stroke="${lighten(col, 0.35)}" stroke-width="${f(lwHead * 0.35)}" stroke-linecap="round"/>`; };
const buzz = (col) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => { // «ёжик» почти под ноль
  const outer = spline([ph(rad(188), 1.01), ph(rad(220), 1.05), ph(rad(255), 1.07), ph(rad(290), 1.07), ph(rad(322), 1.05), ph(rad(352), 1.01)], false);
  const line = [[hx + a * 1.0, hy - b * 0.22], [hx + a * 0.5, hy - b * 0.5], [hx, hy - b * 0.56], [hx - a * 0.5, hy - b * 0.5], [hx - a * 1.0, hy - b * 0.22]];
  return `<path d="${J(outer, spline(line, false))}" fill="${col}" opacity="0.9" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}" stroke-linejoin="round"/>`; };
// ---------- лицо ----------
const bruise = () => ({ W, H, hx, hy }) => `<ellipse cx="${f(hx + 0.17 * W)}" cy="${f(hy + 0.06 * H)}" rx="${f(0.1 * W)}" ry="${f(0.065 * W)}" fill="#7a4a8a" opacity=".55"/><path d="M${f(hx - 0.3 * W)},${f(hy + 0.2 * H)} l${f(0.05 * W)},${f(-0.02 * H)}" stroke="#c0303a" stroke-width="${f(0.012 * W)}"/><rect x="${f(hx - 0.36 * W)}" y="${f(hy - 0.2 * H)}" width="${f(0.13 * W)}" height="${f(0.06 * H)}" rx="3" fill="#f2d6b4" stroke="${INK}" stroke-width="2" transform="rotate(-20,${f(hx - 0.3 * W)},${f(hy - 0.17 * H)})"/>`;
const scar = () => ({ W, H, hx, hy }) => `<path d="M${f(hx - 0.3 * W)},${f(hy - 0.14 * H)} l${f(0.06 * W)},${f(0.1 * H)} M${f(hx - 0.31 * W)},${f(hy - 0.1 * H)} l${f(0.04 * W)},${f(-0.012 * H)} M${f(hx - 0.29 * W)},${f(hy - 0.06 * H)} l${f(0.04 * W)},${f(-0.012 * H)}" stroke="#b06a5a" stroke-width="${f(0.012 * W)}" stroke-linecap="round"/>`;
// ---------- одежда ----------
const sweater = (rh) => ({ W, torsoTop, torsoBottom, torsoH, lwBody, f, P }) => { // свитер с ромбами + воротник рубашки
  let s = `<path d="M${f(-0.16 * W)},${f(torsoTop - 6)} L${f(-0.04 * W)},${f(torsoTop + 0.12 * torsoH)} L${f(-0.2 * W)},${f(torsoTop + 0.08 * torsoH)}Z M${f(0.16 * W)},${f(torsoTop - 6)} L${f(0.04 * W)},${f(torsoTop + 0.12 * torsoH)} L${f(0.2 * W)},${f(torsoTop + 0.08 * torsoH)}Z" fill="#eef0f4" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
  s += `<path d="M${f(-0.22 * W)},${f(torsoTop - 6)} L0,${f(torsoTop + 0.2 * torsoH)} L${f(0.22 * W)},${f(torsoTop - 6)}" fill="none" stroke="${darken(P.cloth, 0.25)}" stroke-width="${f(lwBody * 0.9)}"/>`;
  const y0 = torsoTop + 0.42 * torsoH, d = 0.13 * W, h = 0.11 * torsoH;
  for (let i = -3; i <= 3; i++) { const x = i * d * 1.25; s += `<path d="M${f(x)},${f(y0 - h)} L${f(x + d * 0.6)},${f(y0)} L${f(x)},${f(y0 + h)} L${f(x - d * 0.6)},${f(y0)}Z" fill="${i % 2 ? rh : lighten(rh, 0.35)}" stroke="${INK}" stroke-width="${f(lwBody * 0.3)}"/>`; }
  for (const k of [-1, 1]) s += `<rect x="${f(-2 * W)}" y="${f(y0 + k * (h + 0.05 * torsoH) - 0.012 * torsoH)}" width="${f(4 * W)}" height="${f(0.024 * torsoH)}" fill="${rh}"/>`;
  s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.08 * torsoH)}" width="${f(4 * W)}" height="${f(0.08 * torsoH)}" fill="${darken(P.cloth, 0.2)}"/>`; return s; };
const hoodPhones = (phones) => (c) => { const { W, torsoTop, torsoH, lwBody, f } = c; let s = CLOTH.hoodie()(c); // наушники на шее
  s += `<path d="M${f(-0.24 * W)},${f(torsoTop + 0.02 * torsoH)} Q0,${f(torsoTop + 0.22 * torsoH)} ${f(0.24 * W)},${f(torsoTop + 0.02 * torsoH)}" fill="none" stroke="${INK}" stroke-width="${f(lwBody * 1.4)}"/>`;
  for (const sx of [-1, 1]) s += `<ellipse cx="${f(sx * 0.25 * W)}" cy="${f(torsoTop + 0.02 * torsoH)}" rx="${f(0.07 * W)}" ry="${f(0.09 * W)}" fill="${phones}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
  s += `<text x="0" y="${f(torsoTop + 0.58 * torsoH)}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="${f(0.16 * W)}" fill="#f6f2ea" opacity=".9">NO</text>`; return s; };
const leather = () => (c) => { const { W, torsoTop, torsoBottom, torsoH, lwBody, f } = c; // чёрная кожанка, майка, золотая цепь
  let s = `<path d="M${f(-0.2 * W)},${f(torsoTop - 6)} L${f(-0.12 * W)},${f(torsoBottom + 20)} L${f(0.12 * W)},${f(torsoBottom + 20)} L${f(0.2 * W)},${f(torsoTop - 6)}Z" fill="#e8e6e0" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
  s += `<path d="M${f(-0.17 * W)},${f(torsoTop)} Q0,${f(torsoTop + 0.3 * torsoH)} ${f(0.17 * W)},${f(torsoTop)}" fill="none" stroke="#e0b030" stroke-width="${f(lwBody * 1.0)}" stroke-dasharray="${f(lwBody * 0.9)} ${f(lwBody * 0.4)}"/>`;
  for (const sx of [-1, 1]) { s += `<path d="M${f(sx * 0.22 * W)},${f(torsoTop - 10)} L${f(sx * 0.4 * W)},${f(torsoTop + 0.18 * torsoH)} L${f(sx * 0.15 * W)},${f(torsoTop + 0.34 * torsoH)} L${f(sx * 0.12 * W)},${f(torsoBottom + 20)} L${f(sx * 0.9 * W)},${f(torsoBottom + 20)} L${f(sx * 0.9 * W)},${f(torsoTop - 10)}Z" fill="#1c1c22" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(sx * 0.3 * W)},${f(torsoTop + 0.2 * torsoH)} L${f(sx * 0.2 * W)},${f(torsoTop + 0.3 * torsoH)}" stroke="#3a3a44" stroke-width="${f(lwBody * 0.4)}"/>`; }
  s += `<path d="M${f(-0.35 * W)},${f(torsoTop + 0.55 * torsoH)} l${f(0.14 * W)},0 M${f(0.21 * W)},${f(torsoTop + 0.55 * torsoH)} l${f(0.14 * W)},0" stroke="#4a4a54" stroke-width="${f(lwBody * 0.5)}"/>`; return s; };
const track = () => (c) => { const { W, torsoTop, torsoBottom, torsoH, lwBody, f } = c; let s = CLOTH.jacket("#e8e8ee")(c); // олимпийка с лампасами
  for (const sx of [-1, 1]) for (const dx of [0.62, 0.7, 0.78]) s += `<path d="M${f(sx * dx * W)},${f(torsoTop)} L${f(sx * dx * W)},${f(torsoBottom + 20)}" stroke="#f4f4f6" stroke-width="${f(lwBody * 0.45)}"/>`;
  s += `<path d="M${f(-0.2 * W)},${f(torsoTop - 6)} L${f(0.2 * W)},${f(torsoTop - 6)} L${f(0.16 * W)},${f(torsoTop + 0.06 * torsoH)} L${f(-0.16 * W)},${f(torsoTop + 0.06 * torsoH)}Z" fill="#20283e" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`; return s; };

// ТИХОНОВ (в нём Гром) — круглая лысая голова с остатками волос по бокам, очки, пузо, коричневый свитер с ромбами
export const hero = { name: "Tikh", headW: 248, headH: 238, chinTaper: 0.02, chinDrop: 0.05, overlap: 0.14,
  torsoProfile: [0.66, 0.84, 0.96, 1.08, 1.1, 0.9], torsoH: 226, leg: 190, stance: 0.18, knee: 0.012,
  skin: "#efc39b", cloth: "#8a5a3c", shoe: "#3a2c24", sole: "#1a1410",
  eyes: { style: "solid", rx: 0.048, pr: 0.025, sp: 0.16, y: 0.56, browY: 0.42, browLen: 0.16, browT: 0.05, browCol: "#5b4a3a", mw: 0.14, mt: 0.034, mouthCol: "#5a1a24", mouthY: 0.76 },
  glasses: { color: "#2a2420" }, arms: armsRest(0.17, 0.12), hairFront: HAIR.bald("#6b5a4a"), clothing: sweater("#c99a5a") };
export const heroHurt = { ...hero, name: "TikhHurt", faceExtra: bruise() };
// КСЮША — 15 лет, длинные тёмные волосы с косым пробором, мятное худи, белые наушники
export const ksu = { name: "Ksu", headW: 222, headH: 222, chinTaper: 0.12, chinDrop: 0.0, overlap: 0.15,
  torsoProfile: [0.54, 0.7, 0.76, 0.76, 0.74, 0.6], torsoH: 196, leg: 196, stance: 0.14, knee: 0.01,
  skin: "#f3cdb0", cloth: "#7fb6ad", shoe: "#f0f0f0", sole: "#c9c9d2",
  eyes: { style: "ring", rx: 0.066, pr: 0.031, lid: 0.08, sp: 0.15, y: 0.57, browY: 0.44, browLen: 0.13, browT: 0.035, browCol: "#3a2a24", mw: 0.12, mt: 0.03, mouthCol: "#b0404f", lash: true },
  arms: armsRest(0.13, 0.09), hairBack: longBack("#3a2a24"), hairFront: sideFringe("#3a2a24"), clothing: hoodPhones("#f4f4f6") };
// БУГАЙ — коллектор: огромный, квадратная голова, ёжик, шрам на брови, кожанка, цепь
export const bug = { name: "Bug", headW: 268, headH: 236, chinTaper: -0.18, chinDrop: 0.07, overlap: 0.12,
  torsoProfile: [0.92, 1.14, 1.2, 1.16, 1.06, 0.88], torsoH: 250, leg: 206, stance: 0.23, knee: 0.012,
  skin: "#dca883", cloth: "#1c1c22", shoe: "#101014", sole: "#060606",
  eyes: { style: "solid", rx: 0.04, pr: 0.022, sp: 0.165, y: 0.56, browY: 0.43, browLen: 0.16, browT: 0.07, browCol: "#2a2420", mw: 0.15, mt: 0.036, mouthCol: "#5a1a24" },
  arms: armsRest(0.24, 0.18), hairFront: buzz("#2a2420"), faceExtra: scar(), clothing: leather() };
// ШНЫРЬ — коллектор: тощий, вытянутое лицо, кепка, синяя олимпийка, папка с бумагами
export const shn = { name: "Shn", headW: 212, headH: 250, chinTaper: 0.22, chinDrop: 0.03, overlap: 0.13,
  torsoProfile: [0.52, 0.66, 0.7, 0.68, 0.64, 0.52], torsoH: 224, leg: 222, stance: 0.14, knee: 0.01,
  skin: "#e9c09a", cloth: "#2e3f6e", shoe: "#ededed", sole: "#bdbdc6",
  eyes: { style: "ring", rx: 0.05, pr: 0.026, lid: 0.3, sp: 0.15, y: 0.56, browY: 0.44, browLen: 0.13, browT: 0.035, browCol: "#3a2a20", mw: 0.12, mt: 0.03, mouthCol: "#6a2a2a" },
  arms: armsRest(0.12, 0.08), hairFront: HAIR.cap("#20283e", "#2e3f6e", null), clothing: track() };
for (const P of [hero, heroHurt, ksu, bug, shn]) P.legK = 0.51;
export const MAIN = { hero, heroHurt, ksu, bug, shn };
