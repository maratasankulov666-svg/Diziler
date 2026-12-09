// ДУЭЛЬ — актёры: герой («ты»), Сонный Билл, бармен с двумя кружками, 3 стрелка-соперника + горожане.
import { INK, lighten, darken, spline, f, MOODS } from "../rig/char.js";
const J = (s1, s2) => s1 + s2.replace(/^M/, " L") + "Z";
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
// свои выражения: сонный прищур, взгляд вниз на руку, взгляд вниз + усмешка
MOODS.sleepy = { brow: { ang: 4, h: 0.006, dy: 0.02 }, eyeStyle: "ring", open: 0.62, lid: 0.5, look: 0, lookY: 0.2, mouth: "flat" };
MOODS.handLook = { brow: { ang: -6, h: 0.006, dy: 0.02 }, eyeStyle: "ring", open: 0.66, lid: 0.42, look: 0, lookY: 1.0, mouth: "flat" };
MOODS.handSmirk = { brow: { ang: 0, h: 0.008, dy: 0.01, asym: -0.025 }, eyeStyle: "ring", open: 0.66, lid: 0.42, look: 0, lookY: 1.0, mouth: "smirk" };
MOODS.sleepySmirk = { brow: { ang: 0, h: 0.01, dy: 0.015, asym: -0.025 }, eyeStyle: "ring", open: 0.6, lid: 0.5, look: 0, lookY: 0.2, mouth: "smirk" };
MOODS.ko = { brow: { ang: 10, h: 0.01, dy: -0.03 }, eyeStyle: "closed", mouth: "shockO" };

// ---------- шляпы ----------
const HAT = {
  cowboy: (col, band) => ({ a, b, hx, hy, lwHead, f }) => { // ковбойская: загнутые поля, вмятина на тулье
    const y0 = hy - b * 0.62, lw = f(lwHead * 0.9);
    const brim = `<path d="M${f(hx - a * 1.55)},${f(y0 - b * 0.28)} Q${f(hx - a * 1.2)},${f(y0 + b * 0.02)} ${f(hx)},${f(y0 + b * 0.06)} Q${f(hx + a * 1.2)},${f(y0 + b * 0.02)} ${f(hx + a * 1.55)},${f(y0 - b * 0.28)} Q${f(hx + a * 1.15)},${f(y0 - b * 0.12)} ${f(hx)},${f(y0 - b * 0.12)} Q${f(hx - a * 1.15)},${f(y0 - b * 0.12)} ${f(hx - a * 1.55)},${f(y0 - b * 0.28)}Z" fill="${darken(col, 0.08)}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/>`;
    const crown = `<path d="M${f(hx - a * 0.72)},${f(y0 - b * 0.08)} C${f(hx - a * 0.8)},${f(y0 - b * 0.7)} ${f(hx - a * 0.55)},${f(y0 - b * 0.92)} ${f(hx - a * 0.3)},${f(y0 - b * 0.86)} Q${f(hx)},${f(y0 - b * 0.7)} ${f(hx + a * 0.3)},${f(y0 - b * 0.86)} C${f(hx + a * 0.55)},${f(y0 - b * 0.92)} ${f(hx + a * 0.8)},${f(y0 - b * 0.7)} ${f(hx + a * 0.72)},${f(y0 - b * 0.08)} Q${f(hx)},${f(y0 + b * 0.02)} ${f(hx - a * 0.72)},${f(y0 - b * 0.08)}Z" fill="${col}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/>`;
    const bnd = `<path d="M${f(hx - a * 0.74)},${f(y0 - b * 0.16)} Q${f(hx)},${f(y0 - b * 0.04)} ${f(hx + a * 0.74)},${f(y0 - b * 0.16)} L${f(hx + a * 0.75)},${f(y0 - b * 0.3)} Q${f(hx)},${f(y0 - b * 0.18)} ${f(hx - a * 0.75)},${f(y0 - b * 0.3)}Z" fill="${band}" stroke="${INK}" stroke-width="${f(lwHead * 0.5)}"/>`;
    const hl = `<path d="M${f(hx - a * 0.5)},${f(y0 - b * 0.4)} Q${f(hx - a * 0.55)},${f(y0 - b * 0.7)} ${f(hx - a * 0.35)},${f(y0 - b * 0.78)}" fill="none" stroke="${lighten(col, 0.4)}" stroke-width="${f(lwHead * 0.4)}" stroke-linecap="round" opacity="0.7"/>`;
    return brim + crown + bnd + hl;
  },
  flat: (col, band) => ({ a, b, hx, hy, lwHead, f }) => { // плоская чёрная шляпа «картёжника»
    const y0 = hy - b * 0.6, lw = f(lwHead * 0.9);
    const brim = `<ellipse cx="${f(hx)}" cy="${f(y0)}" rx="${f(a * 1.45)}" ry="${f(b * 0.15)}" fill="${darken(col, 0.05)}" stroke="${INK}" stroke-width="${lw}"/>`;
    const crown = `<path d="M${f(hx - a * 0.7)},${f(y0)} L${f(hx - a * 0.64)},${f(y0 - b * 0.62)} Q${f(hx)},${f(y0 - b * 0.7)} ${f(hx + a * 0.64)},${f(y0 - b * 0.62)} L${f(hx + a * 0.7)},${f(y0)} Q${f(hx)},${f(y0 + b * 0.08)} ${f(hx - a * 0.7)},${f(y0)}Z" fill="${col}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/>`;
    const bnd = `<path d="M${f(hx - a * 0.69)},${f(y0 - b * 0.06)} Q${f(hx)},${f(y0 + b * 0.04)} ${f(hx + a * 0.69)},${f(y0 - b * 0.06)} L${f(hx + a * 0.67)},${f(y0 - b * 0.2)} Q${f(hx)},${f(y0 - b * 0.1)} ${f(hx - a * 0.67)},${f(y0 - b * 0.2)}Z" fill="${band}" stroke="${INK}" stroke-width="${f(lwHead * 0.5)}"/>`;
    return brim + crown + bnd;
  },
  bowler: (col) => ({ a, b, hx, hy, lwHead, f }) => { const y0 = hy - b * 0.6; return `<ellipse cx="${f(hx)}" cy="${f(y0)}" rx="${f(a * 1.05)}" ry="${f(b * 0.12)}" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}"/><path d="M${f(hx - a * 0.7)},${f(y0)} C${f(hx - a * 0.75)},${f(y0 - b * 0.75)} ${f(hx + a * 0.75)},${f(y0 - b * 0.75)} ${f(hx + a * 0.7)},${f(y0)}Z" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}"/>`; },
};
const hair = (col) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => [-1, 1].map((s) => `<path d="${spline([[hx + s * a * 0.98, hy - b * 0.5], [hx + s * a * 1.04, hy - b * 0.2], [hx + s * a * 0.9, hy - b * 0.05], [hx + s * a * 0.82, hy - b * 0.4]], true)}" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}"/>`).join("");
const both = (...fs) => (c) => fs.map((fn) => fn(c)).join("");
const stubble = (k = 1, sd = 777) => ({ W, H, hx, hy }) => { let s = ""; let q = sd; const r = () => { q = (q * 48271) % 2147483647; return q / 2147483647; }; for (let i = 0; i < 26 * k; i++) { const u = r() * Math.PI, rr = 0.36 + r() * 0.1; s += `<circle cx="${f(hx + Math.cos(u) * rr * W)}" cy="${f(hy + Math.sin(u) * rr * H * 0.95)}" r="${f(0.009 * W)}" fill="#5a3a2a" opacity="0.55"/>`; } return s; };
// усы (подкова) + зубочистка
const moust = (col, pick = false, big = 1) => ({ mx, my, W, mouth }) => { const y = my - 0.05 * W, w = 0.22 * W * big; let s = "";
  if (pick && mouth !== "shockO") s += `<path d="M${f(mx + 0.06 * W)},${f(my + 0.005 * W)} L${f(mx + 0.36 * W)},${f(my - 0.07 * W)}" stroke="#f2dc9a" stroke-width="${f(0.03 * W)}" stroke-linecap="round"/><path d="M${f(mx + 0.06 * W)},${f(my + 0.005 * W)} L${f(mx + 0.3 * W)},${f(my - 0.05 * W)}" stroke="${INK}" stroke-width="${f(0.034 * W)}" stroke-linecap="round" opacity="0.25"/>`;
  s += `<path d="M${f(mx - w)},${f(y + 0.11 * W)} Q${f(mx - w * 0.9)},${f(y - 0.02 * W)} ${f(mx - w * 0.3)},${f(y - 0.035 * W)} Q${f(mx)},${f(y - 0.01 * W)} ${f(mx + w * 0.3)},${f(y - 0.035 * W)} Q${f(mx + w * 0.9)},${f(y - 0.02 * W)} ${f(mx + w)},${f(y + 0.11 * W)} Q${f(mx + w * 0.75)},${f(y + 0.03 * W)} ${f(mx)},${f(y + 0.03 * W)} Q${f(mx - w * 0.75)},${f(y + 0.03 * W)} ${f(mx - w)},${f(y + 0.11 * W)}Z" fill="${col}" stroke="${INK}" stroke-width="${f(0.012 * W)}"/>`; return s; };

// ---------- одежда ----------
const SHIRT = (c2) => ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, P }) => { let s = `<path d="M${f(-0.17 * W)},${f(torsoTop - 6)} L0,${f(torsoTop + 0.18 * torsoH)} L${f(0.17 * W)},${f(torsoTop - 6)}Z" fill="${darken(P.cloth, 0.35)}" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}"/>`;
  for (const k of [0.32, 0.5, 0.68]) s += `<circle cx="0" cy="${f(torsoTop + k * torsoH)}" r="${f(0.022 * W)}" fill="${c2 || "#f2e6c8"}" stroke="${INK}" stroke-width="${f(lwBody * 0.3)}"/>`;
  for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.1 * W)},${f(torsoTop + 0.2 * torsoH)} h${f(s2 * 0.16 * W)} v${f(0.1 * torsoH)} h${f(-s2 * 0.16 * W)}Z" fill="${darken(P.cloth, 0.12)}" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`; return s; };
const VEST = (vc) => (c) => { const { W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken } = c; let s = SHIRT()(c);
  for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.12 * W)},${f(torsoTop - 6)} L${f(s2 * 0.06 * W)},${f(torsoTop + 0.5 * torsoH)} L${f(s2 * 0.1 * W)},${f(torsoBottom + 4)} L${f(s2 * 0.9 * W)},${f(torsoBottom + 4)} L${f(s2 * 0.9 * W)},${f(torsoTop - 6)}Z" fill="${vc}" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}" stroke-linejoin="round"/>`; return s; };
const DUSTER = (coat, shirt) => ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => { // длинный плащ поверх рубашки
  let s = `<rect x="${f(-0.2 * W)}" y="${f(torsoTop - 6)}" width="${f(0.4 * W)}" height="${f(torsoH + 30)}" fill="${shirt}"/>`;
  for (const k of [0.3, 0.5, 0.7]) s += `<circle cx="0" cy="${f(torsoTop + k * torsoH)}" r="${f(0.02 * W)}" fill="${darken(shirt, 0.45)}"/>`;
  for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.16 * W)},${f(torsoTop - 6)} L${f(s2 * 0.12 * W)},${f(torsoTop + 0.35 * torsoH)} L${f(s2 * 0.18 * W)},${f(torsoBottom + 30)} L${f(s2 * 0.9 * W)},${f(torsoBottom + 30)} L${f(s2 * 0.9 * W)},${f(torsoTop - 6)}Z" fill="${coat}" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}" stroke-linejoin="round"/><path d="M${f(s2 * 0.16 * W)},${f(torsoTop - 6)} L${f(s2 * 0.34 * W)},${f(torsoTop + 0.08 * torsoH)} L${f(s2 * 0.13 * W)},${f(torsoTop + 0.33 * torsoH)}Z" fill="${darken(coat, 0.18)}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}" stroke-linejoin="round"/>`;
  return s; };
const APRON = () => ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f }) => `<path d="M${f(-0.12 * W)},${f(torsoTop - 6)} L0,${f(torsoTop + 0.16 * torsoH)} L${f(0.12 * W)},${f(torsoTop - 6)}Z" fill="#fff"/><path d="M${f(-0.07 * W)},${f(torsoTop + 0.02 * torsoH)} l${f(0.07 * W)},${f(0.04 * torsoH)} l${f(0.07 * W)},${f(-0.04 * torsoH)} v${f(0.08 * torsoH)} l${f(-0.07 * W)},${f(-0.04 * torsoH)} l${f(-0.07 * W)},${f(0.04 * torsoH)}Z" fill="#9a1f22" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/><path d="M${f(-0.3 * W)},${f(torsoTop + 0.38 * torsoH)} h${f(0.6 * W)} l${f(0.06 * W)},${f(torsoH)} h${f(-0.72 * W)}Z" fill="#f4f0e6" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}"/>`;
// ремень + кобура на правом бедре (P.gunOut — револьвер в руке, кобура пустая)
export const REV = (W, col = "#5a5f6a", grip = "#6b3a1e") => `<g><rect x="${f(0.02 * W)}" y="${f(-0.045 * W)}" width="${f(0.42 * W)}" height="${f(0.07 * W)}" rx="${f(0.02 * W)}" fill="${col}" stroke="${INK}" stroke-width="${f(0.022 * W)}"/><rect x="${f(-0.02 * W)}" y="${f(-0.075 * W)}" width="${f(0.18 * W)}" height="${f(0.13 * W)}" rx="${f(0.04 * W)}" fill="${lighten(col, 0.15)}" stroke="${INK}" stroke-width="${f(0.022 * W)}"/><path d="M${f(0.0)},${f(-0.02 * W)} L${f(-0.14 * W)},${f(0.0)} L${f(-0.2 * W)},${f(0.2 * W)} L${f(-0.06 * W)},${f(0.22 * W)} L${f(0.0)},${f(0.06 * W)}Z" fill="${grip}" stroke="${INK}" stroke-width="${f(0.022 * W)}" stroke-linejoin="round"/><rect x="${f(0.38 * W)}" y="${f(-0.07 * W)}" width="${f(0.04 * W)}" height="${f(0.035 * W)}" fill="${INK}"/></g>`;
const BELT = (beltCol = "#3a2414", buckle = "#d9b44a", holster = "#6b3f1e", side = 1) => ({ W, torsoBottom, torsoH, lwBody, INK, f, darken, P }) => {
  let s = `<path d="M${f(-0.5 * W)},${f(torsoBottom - 0.13 * torsoH)} Q0,${f(torsoBottom - 0.06 * torsoH)} ${f(0.5 * W)},${f(torsoBottom - 0.13 * torsoH)} L${f(0.5 * W)},${f(torsoBottom - 0.02 * torsoH)} Q0,${f(torsoBottom + 0.05 * torsoH)} ${f(-0.5 * W)},${f(torsoBottom - 0.02 * torsoH)}Z" fill="${beltCol}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/><rect x="${f(-0.08 * W)}" y="${f(torsoBottom - 0.12 * torsoH)}" width="${f(0.16 * W)}" height="${f(0.12 * torsoH)}" rx="4" fill="${buckle}" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
  const hy = torsoBottom - 0.04 * torsoH; let g = "";
  const hx = 0.34 * W; if (!P.gunOut) g += `<g transform="translate(${f(hx + 0.02 * W)},${f(hy - 0.02 * W)}) rotate(-78)"><path d="M0,${f(-0.02 * W)} L${f(-0.14 * W)},${f(0.0)} L${f(-0.2 * W)},${f(0.2 * W)} L${f(-0.06 * W)},${f(0.22 * W)} L0,${f(0.06 * W)}Z" fill="#6b3a1e" stroke="${INK}" stroke-width="${f(0.022 * W)}" stroke-linejoin="round" transform="rotate(180) translate(${f(0.02 * W)},0)"/></g>`;
  g += `<path d="M${f(hx - 0.09 * W)},${f(hy)} L${f(hx + 0.11 * W)},${f(hy)} L${f(hx + 0.08 * W)},${f(hy + 0.46 * W)} Q${f(hx)},${f(hy + 0.52 * W)} ${f(hx - 0.06 * W)},${f(hy + 0.44 * W)}Z" fill="${holster}" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}" stroke-linejoin="round"/><path d="M${f(hx - 0.05 * W)},${f(hy + 0.06 * W)} L${f(hx + 0.07 * W)},${f(hy + 0.06 * W)}" stroke="${darken(holster, 0.35)}" stroke-width="${f(lwBody * 0.4)}" stroke-dasharray="${f(0.025 * W)},${f(0.02 * W)}"/>`;
  return s + (side < 0 ? `<g transform="scale(-1,1)">${g}</g>` : g); };
const BANDANA = (col) => ({ W, torsoTop, lwBody, INK, f }) => `<path d="M${f(-0.3 * W)},${f(torsoTop - 0.02 * W)} Q0,${f(torsoTop + 0.13 * W)} ${f(0.3 * W)},${f(torsoTop - 0.02 * W)} L${f(0.26 * W)},${f(torsoTop - 0.09 * W)} Q0,${f(torsoTop + 0.02 * W)} ${f(-0.26 * W)},${f(torsoTop - 0.09 * W)}Z" fill="${col}" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}"/><path d="M${f(-0.08 * W)},${f(torsoTop + 0.06 * W)} L0,${f(torsoTop + 0.24 * W)} L${f(0.09 * W)},${f(torsoTop + 0.06 * W)}Z" fill="${col}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}" stroke-linejoin="round"/>`;

const ARMS = { L: { e: [-0.14, 0.42], h: [-0.1, 0.8], hr: 1.5 }, R: { e: [0.14, 0.42], h: [0.1, 0.8], hr: 1.5 } };
// ================= ГЕРОЙ («ты»): круглая голова, красная рубашка, чёрная плоская шляпа, синий платок =================
export const hero = {
  name: "Hero", headW: 236, headH: 226, chinTaper: 0.06, chinDrop: 0.02, overlap: 0.14, faceShift: 0.0,
  torsoProfile: [0.62, 0.82, 0.88, 0.84, 0.74, 0.54], torsoH: 214, leg: 206, stance: 0.17, knee: 0.012,
  skin: "#f0c9a2", cloth: "#c8352c", shoe: "#3b2b22", sole: "#2a1c14",
  eyes: { style: "ring", rx: 0.068, pr: 0.03, sp: 0.16, y: 0.55, browY: 0.41, browLen: 0.17, browT: 0.05, browCol: "#2a1a14", mw: 0.15, mt: 0.036, mouthCol: "#5a1a24" },
  arms: ARMS, hairFront: both(hair("#3a2418"), HAT.flat("#24202a", "#8e221c")), faceExtra: stubble(1),
  clothing: SHIRT(), frontCloth: BELT(), neckLayer: BANDANA("#2b4f8a"),
};
// ================= СОННЫЙ БИЛЛ: высокий, вытянутое лицо, сонные веки, усы-подкова, зубочистка, плащ =================
export const bill = {
  name: "Bill", headW: 214, headH: 262, chinTaper: 0.14, chinDrop: 0.04, overlap: 0.13, faceShift: 0.0,
  torsoProfile: [0.6, 0.78, 0.82, 0.8, 0.76, 0.6], torsoH: 262, leg: 236, stance: 0.18, knee: 0.012,
  skin: "#e9b892", cloth: "#7a5230", shoe: "#2a1c14", sole: "#1a120c",
  eyes: { style: "ring", rx: 0.058, pr: 0.026, lid: 0.45, sp: 0.15, y: 0.5, browY: 0.38, browLen: 0.17, browT: 0.06, browCol: "#3a2418", mw: 0.12, mt: 0.032, mouthY: 0.76, mustache: moust("#4a2c18", true, 1.05) },
  arms: { L: { e: [-0.16, 0.44], h: [-0.14, 0.84], hr: 1.5 }, R: { e: [0.16, 0.44], h: [0.14, 0.84], hr: 1.5 } },
  hairFront: HAT.cowboy("#c9a56a", "#4a2c18"), clothing: DUSTER("#7a5230", "#d9b44a"), frontCloth: BELT("#2a1c14", "#c0c0c8", "#4a2c18", -1), holsterSide: -1,
};
// ================= БАРМЕН: круглый, лысина, бакенбарды, фартук, бабочка =================
export const barman = {
  name: "Barman", headW: 250, headH: 222, chinTaper: -0.06, chinDrop: 0.04, overlap: 0.13, faceShift: 0.0,
  torsoProfile: [0.78, 0.98, 1.08, 1.1, 1.02, 0.8], torsoH: 220, leg: 168, stance: 0.2, knee: 0.012,
  skin: "#f2c4a0", cloth: "#f1ede4", shoe: "#2a1c14", sole: "#1a120c",
  eyes: { style: "solid", sp: 0.17, y: 0.54, browY: 0.42, browLen: 0.18, browT: 0.06, browCol: "#5a3a22", mw: 0.16, mt: 0.036, rx: 0.05, pr: 0.026, mustache: moust("#5a3a22", false, 0.95) },
  arms: ARMS, hairFront: hair("#5a3a22"), clothing: APRON(),
};
// ================= СОПЕРНИКИ (3 стрелка) =================
export const gunA = { name: "GunA", headW: 222, headH: 236, chinTaper: 0.1, chinDrop: 0.02, overlap: 0.13, faceShift: 0.0, torsoProfile: [0.64, 0.82, 0.86, 0.84, 0.76, 0.58], torsoH: 230, leg: 214, stance: 0.18, knee: 0.012, skin: "#d9a67c", cloth: "#3d5a8a", shoe: "#2a1c14", sole: "#1a120c",
  eyes: { style: "solid", sp: 0.15, y: 0.56, browY: 0.44, browLen: 0.16, browT: 0.07, browCol: "#1d1418", mw: 0.13, mt: 0.034, rx: 0.05, pr: 0.025 }, arms: ARMS, hairFront: HAT.cowboy("#2a2a30", "#8a2a2a"), faceExtra: stubble(1.4, 31), clothing: VEST("#2a2420"), frontCloth: BELT(), neckLayer: BANDANA("#b8262f") };
export const gunB = { name: "GunB", headW: 256, headH: 214, chinTaper: -0.06, chinDrop: 0.05, overlap: 0.13, faceShift: 0.0, torsoProfile: [0.8, 1.0, 1.06, 1.04, 0.96, 0.76], torsoH: 214, leg: 176, stance: 0.21, knee: 0.012, skin: "#c58c66", cloth: "#6a3a2a", shoe: "#2a1c14", sole: "#1a120c",
  eyes: { style: "ring", rx: 0.05, pr: 0.026, lid: 0.3, sp: 0.18, y: 0.55, browY: 0.42, browLen: 0.19, browT: 0.08, browCol: "#1d1418", mw: 0.16, mt: 0.036, mustache: moust("#1d1418") }, arms: ARMS, hairFront: HAT.bowler("#3a3f4a"), clothing: VEST("#4a5a2a"), frontCloth: BELT() };
export const gunC = { name: "GunC", headW: 210, headH: 240, chinTaper: 0.16, chinDrop: 0.02, overlap: 0.13, faceShift: 0.0, torsoProfile: [0.6, 0.76, 0.8, 0.78, 0.72, 0.56], torsoH: 236, leg: 224, stance: 0.17, knee: 0.012, skin: "#f0c4a0", cloth: "#4a6a2a", shoe: "#2a1c14", sole: "#1a120c",
  eyes: { style: "ring", rx: 0.06, pr: 0.028, sp: 0.15, y: 0.55, browY: 0.42, browLen: 0.15, browT: 0.05, browCol: "#b8541f", mw: 0.13, mt: 0.034 }, arms: ARMS, hairFront: both(hair("#b8541f"), HAT.cowboy("#8a5a2a", "#2a1c14")), faceExtra: stubble(1.2, 91), clothing: SHIRT(), frontCloth: BELT("#2a1c14", "#c0c0c8"), neckLayer: BANDANA("#e8b830") };

// ================= ГОРОЖАНЕ (зеваки на террасах) =================
const SKIN = ["#f2cfb0", "#e8b48e", "#d9a67c", "#c58c66", "#b07650", "#8f5a3d", "#f0c4a0"];
const HAIRC = ["#2a1a14", "#3a2418", "#5a3a22", "#7a4a26", "#c9a052", "#8a8a92", "#b8541f"];
const CLOTHC = ["#3d5a8a", "#6b4a8e", "#2e6e5e", "#8a5a2a", "#5a6270", "#7a2e3a", "#4a6a2a", "#9a7a3a", "#6a3a2a", "#2f5f7f"];
export function townPerson(i) {
  seed = 1000 + i * 7919; for (let k = 0; k < 4; k++) rnd();
  const fem = rnd() < 0.4; const headW = 205 + rnd() * 55, headH = headW * (0.9 + rnd() * 0.2); const wide = 0.66 + rnd() * 0.36;
  const tp = [0.62, 0.8, 0.86, 0.84, 0.76, 0.56].map((v) => v * wide); const hc = pick(HAIRC), cc = pick(CLOTHC);
  const hatK = fem ? (rnd() < 0.5 ? "bonnet" : "none") : pick(["cowboy", "cowboy", "bowler", "flat", "none"]);
  const hf = hatK === "cowboy" ? HAT.cowboy(pick(["#c9a56a", "#8a5a2a", "#3a3f4a", "#e8dcc0"]), pick(["#2a1c14", "#8a2a2a"])) : hatK === "bowler" ? HAT.bowler(pick(["#2a2a30", "#5a3a22"])) : hatK === "flat" ? HAT.flat("#2a2a30", "#5a3a22") : null;
  const bob = ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => `<path d="${spline([ph(rad(160), 1.12), ph(rad(200), 1.14), ph(rad(250), 1.16), ph(rad(290), 1.16), ph(rad(340), 1.14), ph(rad(20), 1.12), [hx + a * 0.9, hy - b * 0.25], [hx, hy - b * 0.5], [hx - a * 0.9, hy - b * 0.25]], true)}" fill="${hc}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}"/>`;
  return { name: "T" + i, headW, headH, chinTaper: -0.08 + rnd() * 0.24, chinDrop: rnd() * 0.05, overlap: 0.13, faceShift: 0,
    torsoProfile: tp, torsoH: 200 + rnd() * 60, leg: 170 + rnd() * 50, stance: 0.16 + rnd() * 0.05, knee: 0.01, skin: pick(SKIN), cloth: cc, shoe: "#2a1c14", sole: "#1a120c",
    eyes: { style: rnd() < 0.5 ? "ring" : "solid", rx: 0.055, pr: 0.026, sp: 0.15 + rnd() * 0.04, y: 0.54, browY: 0.42, browLen: 0.15, browT: 0.04 + rnd() * 0.03, browCol: darken(hc, 0.3), mw: 0.13, mt: 0.034, lash: fem, mouthCol: fem ? "#a0303f" : undefined, mustache: !fem && rnd() < 0.35 ? moust(hc) : undefined },
    arms: ARMS, hairFront: fem ? bob : hf ? both(hair(hc), hf) : hair(hc), clothing: fem ? APRON() : rnd() < 0.5 ? VEST(pick(["#2a2420", "#4a3a2a", "#3a3f4a"])) : SHIRT() };
}
export const MAIN = { hero, bill, barman, gunA, gunB, gunC };
