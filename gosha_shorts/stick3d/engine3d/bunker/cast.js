// БУНКЕР — новый актёрский состав (герой, командир, 2 охранника, 2 учёных) + генератор толпы.
import { INK, lighten, darken, spline, f } from "../rig/char.js";
const J = (s1, s2) => s1 + s2.replace(/^M/, " L") + "Z";
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = (a) => a[Math.floor(rnd() * a.length)];

// ---------- причёски (параметр: цвет) ----------
const HAIR = {
  short: (col, fr = 0.3) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => {
    const outer = spline([ph(rad(186), 1.05), ph(rad(214), 1.1), ph(rad(250), 1.13), ph(rad(290), 1.13), ph(rad(326), 1.1), ph(rad(354), 1.05)], false);
    const line = [[hx + a * 1.03, hy - b * 0.1], [hx + a * 0.6, hy - b * fr * 1.1], [hx + a * 0.1, hy - b * fr * 1.25], [hx - a * 0.3, hy - b * fr * 0.95], [hx - a * 0.75, hy - b * fr * 1.05], [hx - a * 1.03, hy - b * 0.1]];
    return `<path d="${J(outer, spline(line, false))}" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/><path d="${spline([ph(rad(215), 0.97), ph(rad(240), 0.99), ph(rad(262), 0.99)], false)}" fill="none" stroke="${lighten(col, 0.35)}" stroke-width="${f(lwHead * 0.3)}" stroke-linecap="round" opacity="0.7"/>`;
  },
  spiky: (col) => ({ a, b, hx, hy, ph, rad, lwHead, f }) => {
    const pts = []; for (let i = 0; i <= 14; i++) { const d = 182 + i * 12.6; pts.push(ph(rad(d), i % 2 ? 1.3 - 0.06 * Math.abs(i - 7) / 7 : 1.03)); }
    const line = [[hx + a * 1.03, hy - b * 0.12], [hx + a * 0.55, hy - b * 0.36], [hx + a * 0.2, hy - b * 0.28], [hx - a * 0.1, hy - b * 0.4], [hx - a * 0.5, hy - b * 0.3], [hx - a * 1.03, hy - b * 0.12]];
    const outer = "M" + pts.map((p) => f(p[0]) + "," + f(p[1])).join(" L");
    return `<path d="${outer} L${line.map((p) => f(p[0]) + "," + f(p[1])).join(" L")}Z" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>`;
  },
  bald: (col) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => {
    const side = (s) => { const A = s < 0 ? [150, 172, 196, 214, 206, 186, 166] : [30, 8, -16, -34, -26, -6, 14]; const K = [1, 1.02, 1.02, 1.0, 0.9, 0.89, 0.92]; return `<path d="${spline(A.map((d, i) => ph(rad(d), K[i])), true)}" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}"/>`; };
    return side(-1) + side(1);
  },
  bob: (col) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => {
    const outer = spline([ph(rad(160), 1.12), ph(rad(190), 1.12), ph(rad(230), 1.14), ph(rad(270), 1.14), ph(rad(310), 1.14), ph(rad(350), 1.12), ph(rad(20), 1.12)], false);
    const line = [[hx + a * 1.0, hy + b * 0.35], [hx + a * 0.86, hy - b * 0.2], [hx + a * 0.3, hy - b * 0.42], [hx - a * 0.4, hy - b * 0.5], [hx - a * 0.86, hy - b * 0.2], [hx - a * 1.0, hy + b * 0.35]];
    return `<path d="${J(outer, spline(line, false))}" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>`;
  },
  bobBack: (col) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => `<path d="${spline([ph(rad(150), 1.16), ph(rad(200), 1.16), ph(rad(270), 1.16), ph(rad(340), 1.16), ph(rad(30), 1.16), [hx + a * 1.1, hy + b * 0.55], [hx - a * 1.1, hy + b * 0.55]], true)}" fill="${darken(col, 0.15)}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}"/>`,
  bun: (col) => ({ a, b, hx, hy, spline, lwHead, f }) => { const cy = hy - b * 1.05, r = a * 0.36; return `<ellipse cx="${f(hx)}" cy="${f(cy)}" rx="${f(r)}" ry="${f(r * 0.85)}" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}"/>`; },
  beanie: (col, cuff) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => {
    const outer = spline([ph(rad(184), 1.07), ph(rad(214), 1.13), ph(rad(250), 1.2), ph(rad(290), 1.2), ph(rad(326), 1.13), ph(rad(356), 1.07)], false);
    const line = [[hx + a * 1.05, hy - b * 0.2], [hx + a * 0.5, hy - b * 0.33], [hx, hy - b * 0.35], [hx - a * 0.5, hy - b * 0.33], [hx - a * 1.05, hy - b * 0.2]];
    const c2 = line.map((p) => [p[0], p[1] + b * 0.15]);
    return `<path d="${J(outer, spline(line, false))}" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/><path d="${spline(line, false)} L${c2.slice().reverse().map((p) => f(p[0]) + "," + f(p[1])).join(" L")}Z" fill="${cuff}" stroke="${INK}" stroke-width="${f(lwHead * 0.65)}" stroke-linejoin="round"/>`;
  },
  cap: (col, band, badge) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => { // фуражка/кепи
    const dome = spline([ph(rad(186), 1.05), ph(rad(216), 1.13), ph(rad(250), 1.18), ph(rad(290), 1.18), ph(rad(324), 1.13), ph(rad(354), 1.05)], false);
    const line = [[hx + a * 1.06, hy - b * 0.2], [hx + a * 0.4, hy - b * 0.3], [hx - a * 0.4, hy - b * 0.3], [hx - a * 1.06, hy - b * 0.2]];
    const bd = line.map((p) => [p[0], p[1] + b * 0.14]);
    const visor = `<path d="M${f(hx - a * 0.95)},${f(hy - b * 0.08)} Q${f(hx)},${f(hy + b * 0.02)} ${f(hx + a * 0.95)},${f(hy - b * 0.08)} L${f(hx + a * 0.75)},${f(hy - b * 0.15)} Q${f(hx)},${f(hy - b * 0.08)} ${f(hx - a * 0.75)},${f(hy - b * 0.15)}Z" fill="${darken(col, 0.5)}" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}"/>`;
    const bg = badge ? `<path d="M${f(hx)},${f(hy - b * 0.8)} l${f(a * 0.07)},${f(b * 0.14)} l${f(a * 0.15)},${f(b * 0.01)} l${f(-a * 0.12)},${f(b * 0.1)} l${f(a * 0.05)},${f(b * 0.15)} l${f(-a * 0.15)},${f(-b * 0.08)} l${f(-a * 0.15)},${f(b * 0.08)} l${f(a * 0.05)},${f(-b * 0.15)} l${f(-a * 0.12)},${f(-b * 0.1)} l${f(a * 0.15)},${f(-b * 0.01)}Z" fill="${badge}" stroke="${INK}" stroke-width="${f(lwHead * 0.35)}"/>` : "";
    return `<path d="${J(dome, spline(line, false))}" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/><path d="${spline(line, false)} L${bd.slice().reverse().map((p) => f(p[0]) + "," + f(p[1])).join(" L")}Z" fill="${band}" stroke="${INK}" stroke-width="${f(lwHead * 0.7)}" stroke-linejoin="round"/>${visor}${bg}`;
  },
  helmet: (col) => ({ a, b, hx, hy, ph, rad, spline, lwHead, f }) => {
    const dome = spline([ph(rad(176), 1.12), ph(rad(210), 1.2), ph(rad(250), 1.24), ph(rad(290), 1.24), ph(rad(330), 1.2), ph(rad(364), 1.12)], false);
    const rim = [[hx + a * 1.16, hy - b * 0.04], [hx + a * 0.5, hy - b * 0.22], [hx - a * 0.5, hy - b * 0.22], [hx - a * 1.16, hy - b * 0.04]];
    return `<path d="${J(dome, spline(rim, false))}" fill="${col}" stroke="${INK}" stroke-width="${f(lwHead * 0.95)}" stroke-linejoin="round"/><path d="${spline(rim.map((p) => [p[0], p[1] - b * 0.06]), false)}" fill="none" stroke="${darken(col, 0.4)}" stroke-width="${f(lwHead * 0.7)}"/><path d="${spline([ph(rad(218), 1.08), ph(rad(245), 1.13), ph(rad(265), 1.14)], false)}" fill="none" stroke="${lighten(col, 0.4)}" stroke-width="${f(lwHead * 0.35)}" stroke-linecap="round" opacity="0.7"/>`;
  },
};
const stubble = (k = 1, sd = 777) => ({ W, H, hx, hy }) => { let s = ""; let q = sd; const r = () => { q = (q * 48271) % 2147483647; return q / 2147483647; }; /* фикс. зерно: точки не прыгают между кадрами */ for (let i = 0; i < 26 * k; i++) { const u = r() * Math.PI, rr = 0.36 + r() * 0.1; s += `<circle cx="${f(hx + Math.cos(u) * rr * W)}" cy="${f(hy + Math.sin(u) * rr * H * 0.95)}" r="${f(0.009 * W)}" fill="#5a3a2a" opacity="0.55"/>`; } return s; };
const moust = (col) => ({ mx, my, W, mouth }) => { if (mouth === "shockO" || mouth === "laugh") return ""; const y = my - 0.05 * W, w = 0.2 * W; return `<path d="M${f(mx - w)},${f(y + 0.03 * W)} Q${f(mx - w * 0.5)},${f(y - 0.05 * W)} ${f(mx)},${f(y)} Q${f(mx + w * 0.5)},${f(y - 0.05 * W)} ${f(mx + w)},${f(y + 0.03 * W)} Q${f(mx + w * 0.4)},${f(y + 0.05 * W)} ${f(mx)},${f(y + 0.025 * W)} Q${f(mx - w * 0.4)},${f(y + 0.05 * W)} ${f(mx - w)},${f(y + 0.03 * W)}Z" fill="${col}" stroke="${INK}" stroke-width="${f(0.012 * W)}"/>`; };

// ---------- одежда ----------
const CLOTH = {
  jacket: (zip = "#d8d8de", trim) => ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    let s = `<path d="M${f(-0.22 * W)},${f(torsoTop - 8)} Q0,${f(torsoTop + 0.12 * torsoH)} ${f(0.22 * W)},${f(torsoTop - 8)} L${f(0.26 * W)},${f(torsoTop + 0.06 * torsoH)} Q0,${f(torsoTop + 0.2 * torsoH)} ${f(-0.26 * W)},${f(torsoTop + 0.06 * torsoH)}Z" fill="${darken(P.cloth, 0.2)}" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    s += `<path d="M0,${f(torsoTop + 0.1 * torsoH)} L0,${f(torsoBottom + 20)}" stroke="${zip}" stroke-width="${f(lwBody * 0.7)}"/>`;
    for (const s2 of [-1, 1]) s += `<rect x="${f(s2 * 0.26 * W - 0.08 * W)}" y="${f(torsoBottom - 0.36 * torsoH)}" width="${f(0.16 * W)}" height="${f(0.04 * torsoH)}" rx="2" fill="${darken(P.cloth, 0.35)}"/>`;
    if (trim) s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.1 * torsoH)}" width="${f(4 * W)}" height="${f(0.1 * torsoH)}" fill="${trim}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    return s;
  },
  shirt: (tie) => ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, P }) => {
    let s = `<path d="M${f(-0.17 * W)},${f(torsoTop - 6)} L0,${f(torsoTop + 0.24 * torsoH)} L${f(0.17 * W)},${f(torsoTop - 6)}Z" fill="#f1ede4" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}"/>`;
    if (tie) s += `<path d="M${f(-0.035 * W)},${f(torsoTop + 0.02 * torsoH)} L${f(0.035 * W)},${f(torsoTop + 0.02 * torsoH)} L${f(0.05 * W)},${f(torsoTop + 0.3 * torsoH)} L0,${f(torsoTop + 0.35 * torsoH)} L${f(-0.05 * W)},${f(torsoTop + 0.3 * torsoH)}Z" fill="${tie}" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
    for (const k of [0.45, 0.62, 0.79]) s += `<circle cx="${f(0.03 * W)}" cy="${f(torsoTop + k * torsoH)}" r="${f(0.02 * W)}" fill="${darken(P.cloth, 0.4)}"/>`;
    return s;
  },
  hoodie: () => ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    let s = `<path d="M${f(-0.3 * W)},${f(torsoTop - 6)} Q0,${f(torsoTop + 0.2 * torsoH)} ${f(0.3 * W)},${f(torsoTop - 6)}" fill="none" stroke="${darken(P.cloth, 0.3)}" stroke-width="${f(lwBody * 1.3)}"/>`;
    for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.08 * W)},${f(torsoTop + 0.08 * torsoH)} l${f(s2 * 0.01 * W)},${f(0.2 * torsoH)}" stroke="#eee" stroke-width="${f(lwBody * 0.4)}" stroke-linecap="round"/>`;
    s += `<path d="M${f(-0.24 * W)},${f(torsoBottom - 0.36 * torsoH)} h${f(0.48 * W)} l${f(0.04 * W)},${f(0.22 * torsoH)} h${f(-0.56 * W)}Z" fill="${darken(P.cloth, 0.12)}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    return s;
  },
  stripes: (c2) => ({ W, torsoTop, torsoBottom, torsoH, lwBody, f }) => { let s = ""; for (let k = 0.18; k < 1; k += 0.2) s += `<rect x="${f(-2 * W)}" y="${f(torsoTop + k * torsoH)}" width="${f(4 * W)}" height="${f(0.08 * torsoH)}" fill="${c2}"/>`; return s; },
  coat: (lab) => ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, P }) => { // белый халат / пальто
    let s = `<path d="M${f(-0.2 * W)},${f(torsoTop - 6)} L0,${f(torsoTop + 0.32 * torsoH)} L${f(0.2 * W)},${f(torsoTop - 6)}Z" fill="${lab ? "#5d7fa8" : "#e9e2d0"}" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}"/>`;
    for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.2 * W)},${f(torsoTop - 6)} L${f(s2 * 0.36 * W)},${f(torsoTop + 0.2 * torsoH)} L${f(s2 * 0.02 * W)},${f(torsoTop + 0.38 * torsoH)}Z" fill="${darken(P.cloth, 0.06)}" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(0.01 * W)},${f(torsoTop + 0.38 * torsoH)} L${f(0.01 * W)},${f(torsoBottom + 20)}" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    s += `<rect x="${f(0.12 * W)}" y="${f(torsoTop + 0.32 * torsoH)}" width="${f(0.16 * W)}" height="${f(0.13 * torsoH)}" rx="3" fill="${darken(P.cloth, 0.08)}" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
    if (lab) s += `<path d="M${f(0.15 * W)},${f(torsoTop + 0.3 * torsoH)} v${f(0.08 * torsoH)} M${f(0.2 * W)},${f(torsoTop + 0.29 * torsoH)} v${f(0.08 * torsoH)}" stroke="#2b5fb8" stroke-width="${f(lwBody * 0.45)}" stroke-linecap="round"/>`;
    for (const k of [0.55, 0.75]) s += `<circle cx="${f(-0.05 * W)}" cy="${f(torsoTop + k * torsoH)}" r="${f(0.022 * W)}" fill="#c9c9d2" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`;
    return s;
  },
  military: (strap) => ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    let s = `<path d="M${f(-0.14 * W)},${f(torsoTop - 6)} L0,${f(torsoTop + 0.16 * torsoH)} L${f(0.14 * W)},${f(torsoTop - 6)}Z" fill="${darken(P.cloth, 0.35)}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    s += `<path d="M${f(-0.32 * W)},${f(torsoTop + 0.05 * torsoH)} L${f(0.3 * W)},${f(torsoBottom - 0.25 * torsoH)}" stroke="${strap}" stroke-width="${f(0.06 * W)}" stroke-linecap="round"/>`;
    for (const s2 of [-1, 1]) s += `<rect x="${f(s2 * 0.24 * W - 0.08 * W)}" y="${f(torsoTop + 0.28 * torsoH)}" width="${f(0.16 * W)}" height="${f(0.15 * torsoH)}" rx="3" fill="${darken(P.cloth, 0.1)}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    for (const k of [0.3, 0.5, 0.7]) s += `<circle cx="0" cy="${f(torsoTop + k * torsoH)}" r="${f(0.024 * W)}" fill="#d9b44a" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`;
    s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.2 * torsoH)}" width="${f(4 * W)}" height="${f(0.1 * torsoH)}" fill="#3b2a1a" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}"/><rect x="${f(-0.08 * W)}" y="${f(torsoBottom - 0.21 * torsoH)}" width="${f(0.16 * W)}" height="${f(0.12 * torsoH)}" rx="3" fill="#d9b44a" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
    return s;
  },
  vest: () => ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, P }) => { // тактический жилет
    let s = `<path d="M${f(-0.4 * W)},${f(torsoTop + 0.08 * torsoH)} L${f(0.4 * W)},${f(torsoTop + 0.08 * torsoH)} L${f(0.42 * W)},${f(torsoBottom - 0.05 * torsoH)} L${f(-0.42 * W)},${f(torsoBottom - 0.05 * torsoH)}Z" fill="#23262e" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    for (const x of [-0.24, 0, 0.24]) s += `<rect x="${f(x * W - 0.09 * W)}" y="${f(torsoTop + 0.45 * torsoH)}" width="${f(0.18 * W)}" height="${f(0.24 * torsoH)}" rx="4" fill="#33373f" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    s += `<rect x="${f(-0.2 * W)}" y="${f(torsoTop + 0.18 * torsoH)}" width="${f(0.4 * W)}" height="${f(0.13 * torsoH)}" rx="3" fill="#e8e3d0" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/><text x="0" y="${f(torsoTop + 0.285 * torsoH)}" font-family="Arial Black,Arial" font-weight="900" font-size="${f(0.1 * torsoH)}" text-anchor="middle" fill="#1d1418">ОХРАНА</text>`;
    return s;
  },
};
// браслет на запястье (рисуем как frontProp поверх) — зелёный огонёк
const bracelet = (col = "#3dff9a") => () => "";

// ================= ГЕРОЙ («ты»): средний рост, круглая голова, тёмные взъерошенные волосы, щетина, красная ветровка, серый шарф =================
export const hero = {
  name: "Hero", headW: 236, headH: 226, chinTaper: 0.06, chinDrop: 0.02, overlap: 0.14, faceShift: 0.0,
  torsoProfile: [0.62, 0.82, 0.88, 0.84, 0.74, 0.54], torsoH: 214, leg: 206, stance: 0.17, knee: 0.012,
  skin: "#f0c9a2", cloth: "#c8352c", shoe: "#3b2b22", sole: "#ece6d8",
  eyes: { style: "ring", rx: 0.068, pr: 0.03, sp: 0.16, y: 0.55, browY: 0.41, browLen: 0.17, browT: 0.05, browCol: "#2a1a14", mw: 0.15, mt: 0.036, mouthCol: "#5a1a24" },
  arms: { L: { e: [-0.14, 0.42], h: [-0.1, 0.8], hr: 1.5 }, R: { e: [0.14, 0.42], h: [0.1, 0.8], hr: 1.5 } },
  hairFront: HAIR.spiky("#3a2418"), faceExtra: stubble(1),
  clothing: CLOTH.jacket("#f0e6d0", "#8e221c"),
  neckLayer: ({ W, torsoTop, lwBody, INK, f }) => `<path d="M${f(-0.3 * W)},${f(torsoTop - 0.02 * W)} Q0,${f(torsoTop + 0.13 * W)} ${f(0.3 * W)},${f(torsoTop - 0.02 * W)} L${f(0.26 * W)},${f(torsoTop - 0.1 * W)} Q0,${f(torsoTop + 0.02 * W)} ${f(-0.26 * W)},${f(torsoTop - 0.1 * W)}Z" fill="#8d8f98" stroke="${INK}" stroke-width="${f(lwBody * 0.7)}" stroke-linejoin="round"/><path d="M${f(0.12 * W)},${f(torsoTop + 0.04 * W)} l${f(0.04 * W)},${f(0.28 * W)} l${f(0.09 * W)},${f(-0.02 * W)} l${f(-0.03 * W)},${f(-0.27 * W)}Z" fill="#7a7c86" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`,
};
// ================= КОМАНДИР: огромная квадратная голова, фуражка со звездой, чёрные усы, оливковый китель =================
export const commander = {
  name: "Commander", headW: 270, headH: 246, chinTaper: -0.14, chinDrop: 0.06, overlap: 0.12, faceShift: 0.0,
  torsoProfile: [0.86, 1.04, 1.1, 1.06, 0.98, 0.82], torsoH: 250, leg: 186, stance: 0.21, knee: 0.012,
  skin: "#e2a98a", cloth: "#4f5b34", shoe: "#16110f", sole: "#0d0b0a",
  eyes: { style: "solid", sp: 0.19, y: 0.55, browY: 0.42, browLen: 0.22, browT: 0.085, browCol: "#1a1412", mw: 0.18, mt: 0.04, rx: 0.05, pr: 0.026, mouthCol: "#6a1e28", mouthY: 0.76, mustache: moust("#1d1614") },
  arms: { L: { e: [-0.28, 0.36], h: [-0.02, 0.62], front: true, hr: 1.6 }, R: { e: [0.28, 0.36], h: [0.04, 0.64], front: true, hr: 1.6 } },
  hairFront: HAIR.cap("#56633a", "#2b3320", "#e2c04a"),
  clothing: CLOTH.military("#3b2a1a"),
  neckLayer: ({ W, torsoTop, lwBody, INK, f }) => [-1, 1].map((s) => `<rect x="${f(s * 0.36 * W - 0.1 * W)}" y="${f(torsoTop + 0.02 * W)}" width="${f(0.2 * W)}" height="${f(0.06 * W)}" rx="3" fill="#2f3820" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}" transform="rotate(${s * 8},${f(s * 0.36 * W)},${f(torsoTop)})"/>`).join(""),
};
// ================= ОХРАННИКИ =================
export const guardA = { // высокий, узкая длинная голова, шлем, жилет
  name: "GuardA", headW: 210, headH: 250, chinTaper: 0.12, chinDrop: 0.03, overlap: 0.13, faceShift: 0.02,
  torsoProfile: [0.66, 0.84, 0.88, 0.84, 0.78, 0.6], torsoH: 250, leg: 236, stance: 0.18, knee: 0.01,
  skin: "#c58c66", cloth: "#2d3340", shoe: "#121014", sole: "#2a2a2e",
  eyes: { style: "solid", sp: 0.15, y: 0.6, browY: 0.5, browLen: 0.16, browT: 0.06, browCol: "#120e0e", mw: 0.13, mt: 0.034, rx: 0.05, pr: 0.025 },
  arms: { L: { e: [-0.18, 0.38], h: [-0.1, 0.74], hr: 1.55 }, R: { e: [0.18, 0.38], h: [0.1, 0.74], hr: 1.55 } },
  hairFront: HAIR.helmet("#3c4250"), clothing: CLOTH.vest(),
};
export const guardB = { // приземистый, широкая голова, лысый с бакенбардами, кепи
  name: "GuardB", headW: 256, headH: 222, chinTaper: -0.06, chinDrop: 0.04, overlap: 0.13, faceShift: -0.02,
  torsoProfile: [0.82, 1.0, 1.08, 1.06, 0.98, 0.78], torsoH: 224, leg: 172, stance: 0.21, knee: 0.012,
  skin: "#efbf9a", cloth: "#2d3340", shoe: "#121014", sole: "#2a2a2e",
  eyes: { style: "ring", rx: 0.05, pr: 0.026, lid: 0.3, sp: 0.18, y: 0.55, browY: 0.42, browLen: 0.19, browT: 0.07, browCol: "#6a3418", mw: 0.16, mt: 0.036 },
  arms: { L: { e: [-0.28, 0.36], h: [-0.02, 0.62], front: true, hr: 1.6 }, R: { e: [0.28, 0.36], h: [0.04, 0.64], front: true, hr: 1.6 } },
  hairFront: HAIR.beanie("#20232b", "#2e323c"), faceExtra: stubble(1.6), clothing: CLOTH.vest(),
};
// ================= УЧЁНЫЕ =================
export const sciA = { // лысеющий, очки, длинный подбородок, белый халат, голубой галстук
  name: "SciA", headW: 222, headH: 248, chinTaper: 0.18, chinDrop: 0.02, overlap: 0.14, faceShift: 0.02,
  torsoProfile: [0.6, 0.76, 0.82, 0.82, 0.76, 0.58], torsoH: 240, leg: 214, stance: 0.16, knee: 0.01,
  skin: "#f2cfb0", cloth: "#f4f4f2", shoe: "#2a2420", sole: "#1a1614",
  eyes: { style: "solid", sp: 0.15, y: 0.56, browY: 0.44, browLen: 0.15, browT: 0.04, browCol: "#6a6a72", mw: 0.12, mt: 0.032, rx: 0.05, pr: 0.025 },
  glasses: { color: "#1d1418" },
  arms: { L: { e: [-0.16, 0.4], h: [-0.1, 0.78], hr: 1.45 }, R: { e: [0.16, 0.4], h: [0.1, 0.78], hr: 1.45 } },
  hairFront: HAIR.bald("#8f8f98"), clothing: CLOTH.coat(true),
};
export const sciB = { // женщина, седой пучок, круглое лицо, очки в красной оправе
  name: "SciB", headW: 228, headH: 216, chinTaper: 0.02, chinDrop: 0.0, overlap: 0.14, faceShift: -0.02,
  torsoProfile: [0.6, 0.78, 0.86, 0.9, 0.84, 0.62], torsoH: 214, leg: 200, stance: 0.16, knee: 0.01,
  skin: "#e8b48e", cloth: "#f4f4f2", shoe: "#5a2a2a", sole: "#1a1614",
  eyes: { style: "solid", lash: true, sp: 0.15, y: 0.55, browY: 0.43, browLen: 0.14, browT: 0.035, browCol: "#7a7a80", mw: 0.13, mt: 0.034, mouthCol: "#a0303f", rx: 0.06, pr: 0.03 },
  glasses: { color: "#b8262f" },
  arms: { L: { e: [-0.16, 0.4], h: [-0.1, 0.78], hr: 1.45 }, R: { e: [0.16, 0.4], h: [0.1, 0.78], hr: 1.45 } },
  hairBack: HAIR.bun("#c9c6cf"), hairFront: HAIR.short("#c9c6cf", 0.36), clothing: CLOTH.coat(true),
};

// ================= ТОЛПА: каждый человек из случайных параметров =================
const SKIN = ["#f2cfb0", "#e8b48e", "#d9a67c", "#c58c66", "#b07650", "#8f5a3d", "#f0c4a0", "#e0a882"];
const HAIRC = ["#2a1a14", "#3a2418", "#5a3a22", "#7a4a26", "#c9a052", "#1d1418", "#8a8a92", "#b8541f", "#3c2a40"];
const CLOTHC = ["#3d5a8a", "#6b4a8e", "#2e6e5e", "#8a5a2a", "#5a6270", "#7a2e3a", "#4a6a2a", "#2a4a6e", "#9a7a3a", "#5e3a5a", "#3a3f4a", "#6a3a2a", "#2f5f7f"];
export function crowdPerson(i) {
  seed = 1000 + i * 7919; for (let k = 0; k < 4; k++) rnd();
  const fem = rnd() < 0.45, old = rnd() < 0.2, kid = !old && rnd() < 0.08;
  const headW = 205 + rnd() * 60, headH = headW * (0.88 + rnd() * 0.22);
  const wide = 0.62 + rnd() * 0.42;
  const tp = [0.62, 0.8, 0.86, 0.84, 0.76, 0.56].map((v, j) => v * wide * (j >= 2 && rnd() < 0.3 ? 1.08 : 1));
  const hc = old ? pick(["#8a8a92", "#c9c6cf", "#a8a4ae"]) : pick(HAIRC), cc = pick(CLOTHC);
  const hs = fem ? pick(["bob", "bob", "bun", "short", "beanie"]) : pick(["short", "short", "spiky", "bald", "beanie", "cap", "none"]);
  let hairFront, hairBack;
  if (hs === "bob") { hairFront = HAIR.bob(hc); hairBack = HAIR.bobBack(hc); }
  else if (hs === "bun") { hairFront = HAIR.short(hc, 0.32); hairBack = HAIR.bun(hc); }
  else if (hs === "short") hairFront = HAIR.short(hc, 0.24 + rnd() * 0.14);
  else if (hs === "spiky") hairFront = HAIR.spiky(hc);
  else if (hs === "bald") hairFront = HAIR.bald(hc);
  else if (hs === "beanie") hairFront = HAIR.beanie(pick(CLOTHC), pick(["#e8e3d0", "#c8402f", "#2b2e3b", "#e8b830"]));
  else if (hs === "cap") hairFront = HAIR.cap(pick(CLOTHC), "#1d1d24", null);
  const ck = pick(["jacket", "shirt", "hoodie", "stripes", "coat", "plain"]);
  const clothing = ck === "jacket" ? CLOTH.jacket("#ddd") : ck === "shirt" ? CLOTH.shirt(rnd() < 0.4 ? pick(["#b8262f", "#1f5b46", "#2a3a8a"]) : null) : ck === "hoodie" ? CLOTH.hoodie() : ck === "stripes" ? CLOTH.stripes(lighten(cc, 0.35)) : ck === "coat" ? CLOTH.coat(false) : null;
  const ring = rnd() < 0.55;
  return {
    name: "C" + i, headW, headH, chinTaper: -0.1 + rnd() * 0.28, chinDrop: rnd() * 0.05, overlap: 0.13, faceShift: (rnd() - 0.5) * 0.06,
    torsoProfile: tp, torsoH: (kid ? 170 : 200) + rnd() * 70, leg: (kid ? 140 : 170) + rnd() * 60, stance: 0.15 + rnd() * 0.07, knee: 0.01,
    skin: pick(SKIN), cloth: cc, shoe: pick(["#2a2420", "#3b2b22", "#1d1a22", "#5a3a2a", "#e8e3d8"]), sole: pick(["#ece6d8", "#1a1614", "#d9cdb8"]),
    eyes: ring ? { style: "ring", rx: 0.055 + rnd() * 0.02, pr: 0.026, lid: rnd() < 0.4 ? 0.2 + rnd() * 0.15 : 0, sp: 0.14 + rnd() * 0.05, y: 0.53 + rnd() * 0.04, browY: 0.41, browLen: 0.14 + rnd() * 0.06, browT: 0.035 + rnd() * 0.04, browCol: darken(hc, 0.3), mw: 0.12 + rnd() * 0.06, mt: 0.034, lash: fem }
      : { style: "solid", lash: fem, sp: 0.14 + rnd() * 0.05, y: 0.54 + rnd() * 0.03, browY: 0.43, browLen: 0.13 + rnd() * 0.05, browT: 0.03 + rnd() * 0.04, browCol: darken(hc, 0.3), mw: 0.12 + rnd() * 0.05, mt: 0.034, rx: 0.05, pr: 0.025, mouthCol: fem ? "#a0303f" : undefined, mustache: !fem && rnd() < 0.15 ? moust(hc) : undefined },
    glasses: rnd() < 0.18 ? { color: pick(["#1d1418", "#7a4a26", "#2a3a8a"]) } : undefined,
    arms: { L: { e: [-0.14, 0.42], h: [-0.1, 0.8], hr: 1.5 }, R: { e: [0.14, 0.42], h: [0.1, 0.8], hr: 1.5 } },
    hairFront, hairBack, clothing, faceExtra: !fem && rnd() < 0.3 ? stubble(1) : undefined, kid,
  };
}
export const MAIN = { hero, commander, guardA, guardB, sciA, sciB };
export { HAIR, CLOTH, stubble, moust };
