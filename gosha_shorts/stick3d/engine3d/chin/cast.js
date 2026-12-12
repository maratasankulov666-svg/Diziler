// «ПОДПИСЬ» — актёры: Беляков (чиновник), Беляков с бинтом (в нём Михалыч), Михалыч-дворник (в нём Беляков), Михалыч в майке, Корнеев, Дима, охранник Стас, водитель Серёга.
import { INK, lighten, darken, spline, f } from "../rig/char.js";
import { HAIR, CLOTH, moust } from "../bunker/cast.js";
const J = (s1, s2) => s1 + s2.replace(/^M/, " L") + "Z";
const armsRest = (ex = 0.14, hx = 0.1) => ({ L: { e: [-ex, 0.42], h: [-hx, 0.8], hr: 1.5 }, R: { e: [ex, 0.42], h: [hx, 0.8], hr: 1.5 } });
// ---------- причёски ----------
const slick = (col, grey) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => { // зачёс набок, седые виски
  const outer = spline([ph(rad(184), 1.04), ph(rad(212), 1.12), ph(rad(250), 1.16), ph(rad(292), 1.15), ph(rad(330), 1.1), ph(rad(356), 1.04)], false);
  const line = [[hx + a * 1.03, hy - b * 0.18], [hx + a * 0.6, hy - b * 0.42], [hx + a * 0.1, hy - b * 0.5], [hx - a * 0.35, hy - b * 0.56], [hx - a * 0.8, hy - b * 0.42], [hx - a * 1.03, hy - b * 0.16]];
  let s = `<path d="${J(outer, spline(line, false))}" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>`;
  s += `<path d="${spline([ph(rad(205), 1.0), ph(rad(240), 1.06), ph(rad(285), 1.07), ph(rad(320), 1.03)], false)}" fill="none" stroke="${lighten(col, 0.3)}" stroke-width="${f(lwHead * 0.35)}" stroke-linecap="round"/>`;
  s += `<path d="M${f(hx - a * 0.62)},${f(hy - b * 0.52)} Q${f(hx - a * 0.5)},${f(hy - b * 0.86)} ${f(hx - a * 0.2)},${f(hy - b * 0.98)}" fill="none" stroke="${darken(col, 0.3)}" stroke-width="${f(lwHead * 0.4)}"/>`;
  for (const sx of [-1, 1]) s += `<path d="M${f(hx + sx * a * 1.0)},${f(hy - b * 0.2)} L${f(hx + sx * a * 1.02)},${f(hy + b * 0.12)}" stroke="${grey}" stroke-width="${f(a * 0.1)}" stroke-linecap="round"/>`;
  return s; };
const ushanka = (fur, top) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => {
  const dome = spline([ph(rad(182), 1.12), ph(rad(212), 1.22), ph(rad(250), 1.28), ph(rad(290), 1.28), ph(rad(328), 1.22), ph(rad(358), 1.12)], false);
  const brim = [[hx + a * 1.16, hy - b * 0.18], [hx + a * 0.5, hy - b * 0.36], [hx - a * 0.5, hy - b * 0.36], [hx - a * 1.16, hy - b * 0.18]];
  let s = `<path d="${J(dome, spline(brim, false))}" fill="${top}" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
  const bd = brim.map((p) => [p[0], p[1] + b * 0.2]);
  s += `<path d="${spline(brim, false)} L${bd.slice().reverse().map((p) => f(p[0]) + "," + f(p[1])).join(" L")}Z" fill="${fur}" stroke="${INK}" stroke-width="${f(lwHead * 0.75)}" stroke-linejoin="round"/>`;
  for (const sx of [-1, 1]) s += `<path d="M${f(hx + sx * a * 1.14)},${f(hy - b * 0.12)} Q${f(hx + sx * a * 1.32)},${f(hy + b * 0.3)} ${f(hx + sx * a * 1.16)},${f(hy + b * 0.62)} Q${f(hx + sx * a * 1.0)},${f(hy + b * 0.64)} ${f(hx + sx * a * 0.98)},${f(hy + b * 0.4)} L${f(hx + sx * a * 0.96)},${f(hy - b * 0.06)}Z" fill="${fur}" stroke="${INK}" stroke-width="${f(lwHead * 0.75)}" stroke-linejoin="round"/>`;
  s += `<path d="M${f(hx - a * 0.5)},${f(hy - b * 0.25)} q${f(a * 0.25)},${f(-b * 0.06)} ${f(a * 0.5)},0 M${f(hx + 0.1 * a)},${f(hy - b * 0.24)} q${f(a * 0.25)},${f(-b * 0.06)} ${f(a * 0.5)},0" fill="none" stroke="${darken(fur, 0.2)}" stroke-width="${f(lwHead * 0.3)}"/>`;
  return s; };
const bandage = () => ({ a, b, hx, hy, lwHead, f }) => `<path d="M${f(hx - a * 1.04)},${f(hy - b * 0.36)} Q${f(hx)},${f(hy - b * 0.72)} ${f(hx + a * 1.04)},${f(hy - b * 0.36)} L${f(hx + a * 1.02)},${f(hy - b * 0.14)} Q${f(hx)},${f(hy - b * 0.5)} ${f(hx - a * 1.02)},${f(hy - b * 0.14)}Z" fill="#f6f4ee" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}" stroke-linejoin="round"/><circle cx="${f(hx + a * 0.3)}" cy="${f(hy - b * 0.46)}" r="${f(a * 0.06)}" fill="#d0504a"/><rect x="${f(hx + a * 0.38)}" y="${f(hy + b * 0.02)}" width="${f(a * 0.3)}" height="${f(a * 0.2)}" rx="${f(a * 0.04)}" fill="#f2d6b4" stroke="${INK}" stroke-width="${f(lwHead * 0.4)}" transform="rotate(-14,${f(hx + a * 0.53)},${f(hy + b * 0.12)})"/>`;
const wrinkles = (col = "#b9876a") => ({ W, H, hx, hy }) => { const t = hy - H / 2; return `<path d="M${f(hx - 0.2 * W)},${f(t + 0.24 * H)} q${f(0.1 * W)},${f(-0.025 * H)} ${f(0.2 * W)},0 q${f(0.1 * W)},${f(0.025 * H)} ${f(0.2 * W)},0 M${f(hx - 0.15 * W)},${f(t + 0.3 * H)} q${f(0.15 * W)},${f(-0.02 * H)} ${f(0.3 * W)},0" fill="none" stroke="${col}" stroke-width="${f(0.012 * W)}" stroke-linecap="round" opacity=".8"/><path d="M${f(hx - 0.33 * W)},${f(t + 0.62 * H)} q${f(-0.02 * W)},${f(0.06 * H)} ${f(0.01 * W)},${f(0.11 * H)} M${f(hx + 0.33 * W)},${f(t + 0.62 * H)} q${f(0.02 * W)},${f(0.06 * H)} ${f(-0.01 * W)},${f(0.11 * H)}" fill="none" stroke="${col}" stroke-width="${f(0.012 * W)}" opacity=".7"/>`; };
const freckles = () => ({ W, H, hx, hy }) => { let s = ""; for (const sx of [-1, 1]) for (const [dx, dy] of [[0.2, 0.08], [0.26, 0.12], [0.18, 0.14]]) s += `<circle cx="${f(hx + sx * dx * W)}" cy="${f(hy + dy * H)}" r="${f(0.011 * W)}" fill="#c0703a" opacity="0.7"/>`; return s; };
// ---------- одежда ----------
const suit = (tie, lap) => (c) => { const { W, torsoTop, torsoBottom, torsoH, lwBody, f, darken, P } = c;
  let s = `<path d="M${f(-0.2 * W)},${f(torsoTop - 6)} L0,${f(torsoTop + 0.36 * torsoH)} L${f(0.2 * W)},${f(torsoTop - 6)}Z" fill="#f4f2ec" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
  s += `<path d="M${f(-0.04 * W)},${f(torsoTop + 0.02 * torsoH)} L${f(0.04 * W)},${f(torsoTop + 0.02 * torsoH)} L${f(0.055 * W)},${f(torsoTop + 0.32 * torsoH)} L0,${f(torsoTop + 0.38 * torsoH)} L${f(-0.055 * W)},${f(torsoTop + 0.32 * torsoH)}Z" fill="${tie}" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
  for (const sx of [-1, 1]) s += `<path d="M${f(sx * 0.2 * W)},${f(torsoTop - 6)} L${f(sx * 0.34 * W)},${f(torsoTop + 0.22 * torsoH)} L${f(sx * 0.06 * W)},${f(torsoTop + 0.5 * torsoH)} L${f(sx * 0.02 * W)},${f(torsoBottom + 20)} L${f(sx * 0.9 * W)},${f(torsoBottom + 20)} L${f(sx * 0.9 * W)},${f(torsoTop - 6)}Z" fill="${lap}" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}" stroke-linejoin="round"/>`;
  for (const k of [0.62, 0.8]) s += `<circle cx="${f(0.06 * W)}" cy="${f(torsoTop + k * torsoH)}" r="${f(0.022 * W)}" fill="${darken(P.cloth, 0.5)}"/>`;
  s += `<path d="M${f(-0.32 * W)},${f(torsoTop + 0.3 * torsoH)} l${f(0.12 * W)},0" stroke="#f4f2ec" stroke-width="${f(0.03 * W)}"/>`; return s; };
const janitor = (vest = "#f08a24") => (c) => { const { W, torsoTop, torsoBottom, torsoH, lwBody, f } = c;
  let s = `<path d="M${f(-0.2 * W)},${f(torsoTop - 6)} Q0,${f(torsoTop + 0.14 * torsoH)} ${f(0.2 * W)},${f(torsoTop - 6)}" fill="#d9d4cc" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
  for (const sx of [-1, 1]) { s += `<path d="M${f(sx * 0.2 * W)},${f(torsoTop - 8)} L${f(sx * 0.06 * W)},${f(torsoTop + 0.12 * torsoH)} L${f(sx * 0.06 * W)},${f(torsoBottom + 20)} L${f(sx * 0.9 * W)},${f(torsoBottom + 20)} L${f(sx * 0.9 * W)},${f(torsoTop - 8)}Z" fill="${vest}" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}" stroke-linejoin="round"/>`;
    for (const k of [0.45, 0.7]) s += `<rect x="${f(sx > 0 ? 0.08 * W : -0.9 * W)}" y="${f(torsoTop + k * torsoH)}" width="${f(0.82 * W)}" height="${f(0.07 * torsoH)}" fill="#e8ecef" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`; }
  s += `<rect x="${f(0.14 * W)}" y="${f(torsoTop + 0.2 * torsoH)}" width="${f(0.2 * W)}" height="${f(0.1 * torsoH)}" rx="3" fill="#fff" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`; return s; };
const tank = () => ({ W, torsoTop, torsoH, lwBody, f, P }) => `<path d="M${f(-0.22 * W)},${f(torsoTop - 8)} Q0,${f(torsoTop + 0.26 * torsoH)} ${f(0.22 * W)},${f(torsoTop - 8)}" fill="${P.skin}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/><path d="M${f(-0.15 * W)},${f(torsoTop + 0.55 * torsoH)} q${f(0.06 * W)},${f(0.03 * torsoH)} ${f(0.12 * W)},0" stroke="#c9b48c" stroke-width="${f(lwBody * 0.4)}" fill="none"/>`;
const guardUni = () => (c) => { const { W, torsoTop, torsoBottom, torsoH, lwBody, f, darken, P } = c; let s = CLOTH.shirt(null)(c);
  s = `<path d="M${f(-0.17 * W)},${f(torsoTop - 6)} L0,${f(torsoTop + 0.2 * torsoH)} L${f(0.17 * W)},${f(torsoTop - 6)}Z" fill="#2c3039" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}"/>`;
  s += `<rect x="${f(-0.36 * W)}" y="${f(torsoTop + 0.2 * torsoH)}" width="${f(0.24 * W)}" height="${f(0.11 * torsoH)}" rx="3" fill="#d9b84a" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/><text x="${f(-0.24 * W)}" y="${f(torsoTop + 0.285 * torsoH)}" font-family="Arial Black,Arial" font-weight="900" font-size="${f(0.065 * torsoH)}" text-anchor="middle" fill="#1f2229">ОХРАНА</text>`;
  s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.12 * torsoH)}" width="${f(4 * W)}" height="${f(0.09 * torsoH)}" fill="#111" /><rect x="${f(-0.07 * W)}" y="${f(torsoBottom - 0.13 * torsoH)}" width="${f(0.14 * W)}" height="${f(0.11 * torsoH)}" rx="3" fill="#c9c9c9" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`; return s; };
const kidSweater = (stripe) => ({ W, torsoTop, torsoH, lwBody, f }) => `<path d="M${f(-0.2 * W)},${f(torsoTop - 6)} Q0,${f(torsoTop + 0.14 * torsoH)} ${f(0.2 * W)},${f(torsoTop - 6)}" fill="none" stroke="${stripe}" stroke-width="${f(lwBody * 1.2)}"/><rect x="${f(-2 * W)}" y="${f(torsoTop + 0.4 * torsoH)}" width="${f(4 * W)}" height="${f(0.14 * torsoH)}" fill="${stripe}"/><rect x="${f(-2 * W)}" y="${f(torsoTop + 0.62 * torsoH)}" width="${f(4 * W)}" height="${f(0.06 * torsoH)}" fill="${stripe}"/>`;

const EY = (o) => ({ style: "ring", rx: 0.068, pr: 0.03, sp: 0.16, y: 0.55, browY: 0.41, browLen: 0.17, browT: 0.05, browCol: "#2a1a14", mw: 0.15, mt: 0.036, mouthCol: "#5a1a24", ...o });
// БЕЛЯКОВ — крупный, квадратная голова, зачёс с проседью, тёмный костюм, бордовый галстук
export const bel = { name: "Bel", headW: 262, headH: 244, chinTaper: -0.08, chinDrop: 0.05, overlap: 0.13,
  torsoProfile: [0.78, 0.98, 1.08, 1.1, 1.04, 0.84], torsoH: 238, leg: 196, stance: 0.2, knee: 0.012,
  skin: "#eec4a0", cloth: "#2a2f3d", shoe: "#141418", sole: "#0d0b0a",
  eyes: EY({ style: "solid", rx: 0.05, pr: 0.025, sp: 0.165, browT: 0.06, browCol: "#3a3430", mw: 0.16, mouthY: 0.75 }),
  arms: armsRest(0.2, 0.14), hairFront: slick("#4a4440", "#a8a29c"), clothing: suit("#8a1f2a", "#1d212c") };
export const belBand = { ...bel, name: "BelBand", hairOver: bandage() };
// МИХАЛЫЧ — пожилой, седые усы, ушанка, оранжевый жилет поверх тёмной куртки
export const mih = { name: "Mih", headW: 244, headH: 236, chinTaper: 0.04, chinDrop: 0.04, overlap: 0.14,
  torsoProfile: [0.66, 0.84, 0.92, 0.92, 0.86, 0.66], torsoH: 222, leg: 190, stance: 0.18, knee: 0.012,
  skin: "#e8b690", cloth: "#3d4250", shoe: "#2b2220", sole: "#1a1614",
  eyes: EY({ rx: 0.062, pr: 0.028, browCol: "#d2cdc6", browT: 0.055, mouthY: 0.76, mustache: moust("#d8d3cc") }),
  arms: armsRest(0.16, 0.12), hairFront: ushanka("#8a7560", "#5b4a3c"), faceExtra: wrinkles(), clothing: janitor() };
export const mihBed = { ...mih, name: "MihBed", cloth: "#ecebe4", hairFront: HAIR.bald("#d8d3cc"), clothing: tank(), skinArms: true };
// КОРНЕЕВ — худой, аккуратный пробор, очки, серый костюм, синий галстук
export const korn = { name: "Korn", headW: 224, headH: 240, chinTaper: 0.16, chinDrop: 0.02, overlap: 0.14,
  torsoProfile: [0.58, 0.76, 0.8, 0.8, 0.76, 0.6], torsoH: 236, leg: 224, stance: 0.15, knee: 0.01,
  skin: "#f2cdac", cloth: "#5a6170", shoe: "#1a1a1a", sole: "#0d0b0a",
  eyes: EY({ style: "solid", rx: 0.048, pr: 0.024, sp: 0.15, browT: 0.04, browCol: "#2b2420", mw: 0.13 }),
  glasses: { color: "#2a2d34" }, arms: armsRest(), hairFront: HAIR.short("#2b2420", 0.22), clothing: suit("#2f4a7a", "#4a505d") };
// ДИМА — мальчик 9 лет: большая голова, короткое тело, вихры, свитер в полоску
export const dima = { name: "Dima", headW: 232, headH: 222, chinTaper: 0.06, chinDrop: 0.0, overlap: 0.15,
  torsoProfile: [0.52, 0.66, 0.7, 0.7, 0.66, 0.5], torsoH: 150, leg: 128, stance: 0.14, knee: 0.01,
  skin: "#f5d2b4", cloth: "#4f86c2", shoe: "#c94d4a", sole: "#f0f0f0",
  eyes: EY({ rx: 0.08, pr: 0.034, sp: 0.15, y: 0.57, browT: 0.04, browCol: "#6a4020", mw: 0.13 }),
  arms: armsRest(0.12, 0.08), hairFront: HAIR.spiky("#7a5230"), faceExtra: freckles(), clothing: kidSweater("#f2d04a") };
// ОХРАННИК СТАС — широкий, коротко стриженный, чёрная форма
export const stas = { name: "Stas", headW: 252, headH: 240, chinTaper: -0.14, chinDrop: 0.06, overlap: 0.13,
  torsoProfile: [0.84, 1.04, 1.1, 1.08, 1.0, 0.84], torsoH: 240, leg: 200, stance: 0.21, knee: 0.012,
  skin: "#deae88", cloth: "#1f2229", shoe: "#111", sole: "#0a0a0a",
  eyes: EY({ style: "solid", rx: 0.045, pr: 0.024, sp: 0.16, browT: 0.065, browCol: "#2a2420" }),
  arms: armsRest(0.22, 0.16), hairFront: HAIR.short("#3a302a", 0.12), clothing: guardUni() };
// ВОДИТЕЛЬ СЕРЁГА — кепка, кожанка
export const ser = { name: "Ser", headW: 232, headH: 228, chinTaper: 0.04, chinDrop: 0.03, overlap: 0.14,
  torsoProfile: [0.62, 0.8, 0.86, 0.84, 0.76, 0.58], torsoH: 218, leg: 210, stance: 0.17, knee: 0.012,
  skin: "#e9bb94", cloth: "#3a3f4a", shoe: "#151515", sole: "#0a0a0a",
  eyes: EY({}), arms: armsRest(), hairFront: HAIR.cap("#1f2a4a", "#2a3a5a", null), clothing: CLOTH.jacket("#9a9ca4") };
for (const P of [bel, belBand, mih, mihBed, korn, dima, stas, ser]) P.legK = 0.51;
export const MAIN = { bel, belBand, mih, mihBed, korn, dima, stas, ser };
