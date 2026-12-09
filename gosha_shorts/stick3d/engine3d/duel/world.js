// ДУЭЛЬ: мир. Единицы — метры, земля y=0.
// УЛИЦА вдоль оси x (x -45..45), проезжая часть z -6..6. Северный ряд домов: фасады на z=-7.5 (смотрят в +z). Южный ряд: z=+7.5 (смотрят в -z).
// Дуэль: герой x=-5, Билл x=+5, z=0. САЛУН — северный ряд, x 9..15. Часы на банке (северный ряд, x -3..3) показывают 12:00.
// ИНТЕРЬЕР САЛУНА — отдельная комната в стороне: x 96..106, z -6..2 (стойка у задней стены z=-5, стол в центре).
import { THREE, box, sph, rcyl, at, grp, ctex, plane, textTex, plankTex, plasterTex, glow, floor, skyDome, reseed, rnd, mk } from "../lib.js";
export const ROOM = { x0: 96, x1: 106, z0: -6, z1: 2, h: 3.4 };
export const TABLE = { x: 101, z: -1.6, y: 0.56, r: 0.62 };

const css = (c) => "#" + new THREE.Color(c).getHexString();
function sandTex() { return ctex(1024, 1024, (g, W, H) => { g.fillStyle = "#d9b27a"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,240,200,.10)" : "rgba(120,70,30,.08)"; const s = 2 + rnd() * 5; g.fillRect(rnd() * W, rnd() * H, s, s); }
  for (let i = 0; i < 120; i++) { g.fillStyle = "rgba(110,70,40,.25)"; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 3 + rnd() * 6, 2 + rnd() * 4, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(120,80,40,.16)"; g.lineWidth = 10; for (const y of [0.32, 0.36, 0.62, 0.67]) { g.beginPath(); g.moveTo(0, y * H); for (let x = 0; x <= W; x += 64) g.lineTo(x, y * H + Math.sin(x * 0.01 + y * 9) * 8); g.stroke(); } }, 8, 8); }
function woodTex(base, rx = 1, ry = 1, vertical = true) { return ctex(256, 512, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); const n = 5; for (let i = 0; i < n; i++) { const x = (i * W) / n; const k = 0.85 + rnd() * 0.3; g.fillStyle = css(new THREE.Color(base).multiplyScalar(k)); g.fillRect(x + 2, 0, W / n - 4, H); g.fillStyle = "rgba(40,20,10,.55)"; g.fillRect(x, 0, 3, H);
  for (let j = 0; j < 6; j++) { g.strokeStyle = "rgba(60,30,10,.18)"; g.lineWidth = 2; g.beginPath(); const yy = rnd() * H; g.moveTo(x + 6, yy); g.bezierCurveTo(x + W / n * 0.3, yy + 30, x + W / n * 0.6, yy - 30, x + W / n - 6, yy + 10); g.stroke(); } if (rnd() < 0.5) { g.fillStyle = "rgba(30,15,5,.5)"; g.beginPath(); g.arc(x + W / n / 2, rnd() * H, 3, 0, 7); g.fill(); } } if (!vertical) {} }, rx, ry); }
function signTex(text, bg, fg, w = 512, h = 128, size) { return textTex(text, bg, fg, w, h, { size: size ?? h * 0.5, border: "#2a1a10", bw: 10, round: 8 }); }
function windowTex(lit) { return ctex(128, 192, (g, W, H) => { g.fillStyle = lit ? "#ffd98a" : "#3a4a5a"; g.fillRect(0, 0, W, H); const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "rgba(255,255,255,.35)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = "#3a2414"; g.fillRect(W / 2 - 4, 0, 8, H); g.fillRect(0, H / 2 - 4, W, 8); g.strokeStyle = "#2a1a10"; g.lineWidth = 12; g.strokeRect(0, 0, W, H); if (!lit) { g.fillStyle = "rgba(240,230,210,.8)"; g.fillRect(6, 6, 22, H - 12); g.fillRect(W - 28, 6, 22, H - 12); } }); }
const basic = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: !!o.tr, fog: o.fog ?? false, side: o.side ?? THREE.FrontSide, toneMapped: false });

// фасад с «ложным фронтоном», навесом, террасой из досок, окнами и вывеской
function building(o) {
  const { x, w, h, d = 6, col, trim, sign, signCol = "#f2e6c8", signFg = "#5a1a14", dir = 1, door = "plain", lit = false } = o; const g = new THREE.Group();
  const ft = h + 1.2 + rnd() * 0.8; // высота фронтона
  const wt = woodTex(col, Math.max(1, Math.round(w / 1.6)), 1);
  const front = mk(new THREE.BoxGeometry(w, ft, 0.25), col, { map: wt }); at(front, 0, ft / 2, 0); g.add(front);
  const body = mk(new THREE.BoxGeometry(w - 0.2, h, d), col, { map: woodTex(col, 3, 1), out: false }); at(body, 0, h / 2, -d / 2 - 0.1); g.add(body);
  g.add(at(box(w + 0.3, 0.22, 0.4, trim), 0, ft + 0.05, 0.02)); g.add(at(box(w + 0.1, 0.12, 0.32, trim), 0, h + 0.15, 0.06));
  for (const s of [-1, 1]) g.add(at(box(0.2, ft, 0.34, trim), s * (w / 2 - 0.05), ft / 2, 0.02));
  // вывеска
  if (sign) { const st = signTex(sign, signCol, signFg, 640, 128); const sg = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w - 0.6, 4.6), 0.85, 0.08), [mk(new THREE.BoxGeometry(1, 1, 1), trim).material, mk(new THREE.BoxGeometry(1, 1, 1), trim).material, mk(new THREE.BoxGeometry(1, 1, 1), trim).material, mk(new THREE.BoxGeometry(1, 1, 1), trim).material, new THREE.MeshStandardMaterial({ map: st, roughness: 0.8 }), mk(new THREE.BoxGeometry(1, 1, 1), trim).material]); sg.castShadow = true; at(sg, 0, h + 0.75 + (ft - h - 1.2) / 2, 0.18); g.add(sg); }
  // окна второго этажа
  const n2 = Math.max(1, Math.floor(w / 2.2)); for (let i = 0; i < n2; i++) { const xx = -w / 2 + (i + 0.5) * (w / n2); const wn = plane(0.8, 1.15, windowTex(lit), { basic: true }); wn.material.toneMapped = false; at(wn, xx, h * 0.72, 0.14); g.add(wn); g.add(at(box(1.0, 0.1, 0.18, trim), xx, h * 0.72 - 0.64, 0.16)); }
  // окна первого этажа + дверь
  for (const s of [-1, 1]) { const wn = plane(1.1, 1.3, windowTex(lit), { basic: true }); wn.material.toneMapped = false; at(wn, s * Math.min(w / 2 - 1.1, 1.9), 1.45, 0.14); g.add(wn); }
  if (door === "saloon") { // распашные дверцы
    const dk = mk(new THREE.BoxGeometry(1.6, 2.4, 0.1), "#1a0f0a", { out: false }); at(dk, 0, 1.2, 0.08); g.add(dk);
    for (const s of [-1, 1]) { const leaf = box(0.74, 1.0, 0.06, "#b07a3a", { map: woodTex("#b07a3a", 1, 0.4) }); at(leaf, s * 0.39, 1.25, 0.2); g.add(leaf); }
  } else { const dr = box(1.1, 2.3, 0.1, css(new THREE.Color(col).multiplyScalar(0.7)), { map: woodTex(css(new THREE.Color(col).multiplyScalar(0.7)), 1, 1) }); at(dr, 0, 1.15, 0.12); g.add(dr); g.add(at(sph(0.05, "#d9b44a"), 0.4, 1.1, 0.2)); }
  // терраса + навес на столбах
  const deck = mk(new THREE.BoxGeometry(w + 0.2, 0.3, 2.2), "#8a5a32", { map: woodTex("#8a5a32", 1, 3) }); deck.material.map.rotation = Math.PI / 2; at(deck, 0, 0.15, 1.1); g.add(deck);
  const roof = box(w + 0.2, 0.12, 2.4, trim); at(roof, 0, h - 0.4, 1.2, 0, -0.12); g.add(roof);
  for (const s of [-1, 1, ...(w > 6 ? [0] : [])]) { const p = box(0.16, h - 0.4, 0.16, "#6b4426"); at(p, s * (w / 2 - 0.1) + (s === 0 ? 0 : 0), (h - 0.4) / 2, 2.15); if (s === 0) at(p, w / 4, (h - 0.4) / 2, 2.15); g.add(p); }
  g.add(at(box(w - 0.4, 0.08, 0.08, "#6b4426"), 0, 0.95, 2.15)); // перила/коновязь
  at(g, x, 0, dir > 0 ? -7.5 : 7.5, dir > 0 ? 0 : Math.PI); return g;
}
function cactus(s = 1) { const c = "#4f8a3a"; const g = new THREE.Group(); g.add(at(rcyl(0.22 * s, 0.24 * s, 2.2 * s, c, { r: 0.2 * s }), 0, 1.1 * s, 0)); for (const [sd, y, hh] of [[-1, 1.0, 0.9], [1, 1.35, 0.7]]) { g.add(at(rcyl(0.14 * s, 0.14 * s, 0.5 * s, c), sd * 0.38 * s, y * s, 0, 0, 0, Math.PI / 2)); g.add(at(rcyl(0.14 * s, 0.14 * s, hh * s, c, { r: 0.13 * s }), sd * 0.6 * s, (y + hh / 2 - 0.07) * s, 0)); } return g; }
function barrel() { const g = new THREE.Group(); g.add(at(rcyl(0.3, 0.3, 0.8, "#8a5a32", { map: woodTex("#8a5a32", 3, 1) }), 0, 0.4, 0)); for (const y of [0.15, 0.65]) g.add(at(mk(new THREE.TorusGeometry(0.305, 0.025, 6, 24), "#3a3a40", { out: false }), 0, y, 0, 0, Math.PI / 2)); return g; }
export function tumbleweed() { const g = new THREE.Group(); const m = new THREE.LineBasicMaterial({ color: "#7a5a32" }); reseed(77); for (let i = 0; i < 26; i++) { const pts = []; const a = rnd() * 6.28, b = rnd() * 3.14; for (let k = 0; k <= 16; k++) { const u = k / 16 * 6.28; const r = 0.42 + 0.06 * Math.sin(u * 3 + i); pts.push(new THREE.Vector3(r * Math.cos(u) * Math.cos(a) , r * Math.sin(u), r * Math.cos(u) * Math.sin(a)).applyAxisAngle(new THREE.Vector3(1, 0, 0), b)); } g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m)); } const core = sph(0.3, "#8a6a3a", { out: false, shadow: true }); core.material.transparent = true; core.material.opacity = 0.35; g.add(core); return g; }

export function buildWorld(scene) {
  reseed(31); const W = { lamps: [] };
  scene.fog = new THREE.Fog("#f2d9b0", 40, 140);
  W.skyDay = skyDome([[0, "#2f7fe0"], [0.4, "#5aa4f0"], [0.58, "#a8d4ff"], [0.7, "#f6e2c0"], [1, "#e8c890"]]); scene.add(W.skyDay);
  W.skyDusk = skyDome([[0, "#2a2a6a"], [0.35, "#7a4a8a"], [0.55, "#f07a4a"], [0.66, "#ffc070"], [0.75, "#ffe0a0"], [1, "#c88050"]]); W.skyDusk.visible = false; scene.add(W.skyDusk);
  W.hemi = new THREE.HemisphereLight("#cfe4ff", "#b08a5a", 1.15); scene.add(W.hemi);
  const sun = W.sun = new THREE.DirectionalLight("#fff1d6", 2.8); sun.position.set(20, 60, 30); sun.target.position.set(0, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 10, far: 160 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);
  const sd = new THREE.Mesh(new THREE.CircleGeometry(5, 40), new THREE.MeshBasicMaterial({ color: 0xfff8e0, fog: false })); sd.position.set(40, 110, 30); sd.lookAt(0, 0, 0); scene.add(sd); const sh = glow(0xfff2c0, 50, 0.6); sh.position.copy(sd.position); scene.add(sh); W.sunDisc = [sd, sh];
  const dd = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: 0xffd080, fog: false })); dd.position.set(-120, 14, -30); dd.lookAt(0, 0, 0); scene.add(dd); const dg = glow(0xff9a50, 90, 0.8); dg.position.copy(dd.position); scene.add(dg); W.duskDisc = [dd, dg]; dd.visible = dg.visible = false;
  // земля
  const gr = floor(300, 300, sandTex()); gr.material.map.repeat.set(36, 36); at(gr, 0, 0, 0); gr.receiveShadow = true; scene.add(gr);
  // дальние столовые горы
  for (let i = 0; i < 14; i++) { const a = -0.6 + i * 0.45 + rnd() * 0.2, R = 110 + rnd() * 30; const w = 14 + rnd() * 20, h = 8 + rnd() * 14; const m = mk(new THREE.CylinderGeometry(w * 0.42, w * 0.55, h, 7), i % 2 ? "#c2643a" : "#b0563a", { out: false }); at(m, Math.cos(a) * R * (i % 3 ? 1 : -1), h / 2, Math.sin(a) * R * (i % 2 ? 1 : -1)); scene.add(m); }
  // ряды домов
  const N = [ // северный ряд (смотрит на камеру в широких планах)
    { x: -26, w: 6, h: 4.6, col: "#b8743e", trim: "#5a3418", sign: "ЛАВКА" },
    { x: -19.5, w: 6.4, h: 5.2, col: "#5a7a9a", trim: "#2a3a4a", sign: "ГОСТИНИЦА" },
    { x: -12.8, w: 6.2, h: 4.4, col: "#a84a3a", trim: "#4a1e16", sign: "ЦИРЮЛЬНЯ" },
    { x: -6.3, w: 6.0, h: 4.8, col: "#d9c49a", trim: "#6a4a2a", sign: "ШЕРИФ", signCol: "#2a1a10", signFg: "#f2c94a" },
    { x: 0, w: 6.2, h: 5.6, col: "#c9b48a", trim: "#4a3a2a", sign: "БАНК", signCol: "#1f3a2a", signFg: "#f2e6c8" },
    { x: 6.5, w: 6.4, h: 4.6, col: "#8a6a9a", trim: "#3a2a4a", sign: "ФОТОГРАФ" },
    { x: 13.3, w: 7.0, h: 5.4, col: "#9a3a2a", trim: "#3a120c", sign: "САЛУН", signCol: "#f2c94a", signFg: "#5a1a14", door: "saloon", lit: true },
    { x: 20.6, w: 6.0, h: 4.4, col: "#6a8a5a", trim: "#2a3a1a", sign: "КУЗНЯ" },
    { x: 27, w: 6.2, h: 4.8, col: "#b88a4a", trim: "#4a3418", sign: "ПОЧТА" },
  ];
  const S = [
    { x: -24, w: 6.4, h: 4.6, col: "#8a6a4a", trim: "#3a2a1a", sign: "КОНЮШНЯ" },
    { x: -17.3, w: 6.6, h: 5, col: "#c98a5a", trim: "#4a2a14", sign: "АПТЕКА" },
    { x: -10.5, w: 6.2, h: 4.4, col: "#7a9aaa", trim: "#2a3a4a", sign: "ТЕЛЕГРАФ" },
    { x: -3.8, w: 6.6, h: 5.2, col: "#d9a86a", trim: "#5a3418", sign: "ОТЕЛЬ" },
    { x: 3.2, w: 6.4, h: 4.6, col: "#9a5a4a", trim: "#3a1a14", sign: "ПОРТНОЙ" },
    { x: 10, w: 6.6, h: 5.0, col: "#5a7a6a", trim: "#1a2a20", sign: "ЛАВКА" },
    { x: 17, w: 6.2, h: 4.4, col: "#c9a06a", trim: "#4a3418", sign: "ЗОЛОТО" },
  ];
  for (const b of N) scene.add(building({ ...b, dir: 1 })); for (const b of S) scene.add(building({ ...b, dir: -1 }));
  // часы на банке: 12:00
  const clk = ctex(256, 256, (g, Wc, Hc) => { g.fillStyle = "#f6f0dc"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = "#2a1a10"; g.stroke(); g.fillStyle = "#2a1a10"; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(128 + Math.sin(a) * 96 - 5, 128 - Math.cos(a) * 96 - 5, 10, 10); } g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.fillText("XII", 128, 62); g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.stroke(); g.lineWidth = 16; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 82); g.stroke(); g.beginPath(); g.arc(128, 128, 12, 0, 7); g.fill(); });
  const cm = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshStandardMaterial({ map: clk, roughness: 0.6 })); at(cm, 0, 7.75, -7.2); scene.add(cm); scene.add(at(mk(new THREE.TorusGeometry(0.78, 0.07, 8, 40), "#4a3a2a"), 0, 7.75, -7.22)); W.clock = cm;
  // реквизит улицы
  for (const [x, z] of [[-9, -4.8], [-8.4, -5.2], [17.5, -4.9], [-15, 4.9], [8, 5.0], [24, -4.9]]) scene.add(at(barrel(), x, 0, z));
  for (const [x, z, s] of [[-34, -2, 1.2], [36, 3, 1.4], [-38, 6, 1.0], [33, -3.5, 0.9], [-44, -1, 1.3], [46, 1, 1.1]]) scene.add(at(cactus(s), x, 0, z));
  for (const x of [-30, -15, 0, 15, 30]) { const p = rcyl(0.09, 0.11, 8.5, "#5a3a22"); at(p, x, 4.25, -10.5); scene.add(p); scene.add(at(box(1.8, 0.1, 0.1, "#5a3a22"), x, 8.0, -10.5)); }
  { const wm = new THREE.LineBasicMaterial({ color: "#2a1a10" }); for (const dy of [0, 0]) { const pts = []; for (let x = -30; x <= 30; x += 0.5) { const u = ((x + 30) % 15) / 15; pts.push(new THREE.Vector3(x, 8.0 - 0.6 * Math.sin(u * Math.PI) + dy, -10.5)); } scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wm)); } }
  // водонапорная башня за домами
  { const g = new THREE.Group(); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(at(box(0.2, 7, 0.2, "#5a3a22"), sx * 1.3, 3.5, sz * 1.3)); g.add(at(rcyl(2.0, 2.0, 2.6, "#8a5a32", { map: woodTex("#8a5a32", 6, 1) }), 0, 8.3, 0)); g.add(at(mk(new THREE.ConeGeometry(2.3, 1.2, 16), "#4a2a14"), 0, 10.2, 0)); at(g, -8, 0, -20); scene.add(g); }
  W.tumble = tumbleweed(); scene.add(W.tumble);
  // ---------------- ИНТЕРЬЕР САЛУНА
  const R = ROOM; const cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2; const inG = new THREE.Group(); W.inside = inG;
  const fl = floor(R.x1 - R.x0, R.z1 - R.z0 + 4, plankTex("#8a5a32", "#7a4a2a", "#3a2010", 3, 3)); at(fl, cx, 0.002, cz + 2); inG.add(fl);
  const wt = woodTex("#9a3a2a", 6, 1); const back = mk(new THREE.BoxGeometry(R.x1 - R.x0, R.h, 0.3), "#9a3a2a", { map: wt, out: false }); at(back, cx, R.h / 2, R.z0 - 0.15); inG.add(back);
  for (const s of [-1, 1]) { const sw = mk(new THREE.BoxGeometry(0.3, R.h, R.z1 - R.z0 + 4), "#9a3a2a", { map: woodTex("#9a3a2a", 5, 1), out: false }); at(sw, s < 0 ? R.x0 - 0.15 : R.x1 + 0.15, R.h / 2, cz + 2); inG.add(sw); }
  inG.add(at(box(R.x1 - R.x0, 0.9, 0.06, "#5a2a1a", { map: woodTex("#5a2a1a", 8, 0.3), out: false }), cx, 0.45, R.z0 + 0.02));
  const ceil = mk(new THREE.BoxGeometry(R.x1 - R.x0, 0.2, R.z1 - R.z0 + 4), "#3a2010", { out: false }); at(ceil, cx, R.h + 0.1, cz + 2); inG.add(ceil);
  // стойка бара и полки с бутылками
  inG.add(at(box(6.0, 1.05, 0.8, "#6b3a1e", { map: woodTex("#6b3a1e", 6, 1) }), cx, 0.525, R.z0 + 1.4)); inG.add(at(box(6.3, 0.08, 1.0, "#3a1e0e"), cx, 1.09, R.z0 + 1.4));
  for (const y of [1.6, 2.2]) { inG.add(at(box(5.6, 0.06, 0.3, "#4a2a14"), cx, y, R.z0 + 0.2)); for (let i = 0; i < 16; i++) { const col = ["#2e6e3a", "#8a3a1a", "#d9b44a", "#3a2a6a", "#6a2a1a"][i % 5]; const b = rcyl(0.06, 0.07, 0.3, col, { out: false }); b.material.roughness = 0.2; at(b, cx - 2.6 + i * 0.35, y + 0.18, R.z0 + 0.2); inG.add(b); } }
  const mir = plane(2.4, 0.9, ctex(256, 96, (g, Wc, Hc) => { const gg = g.createLinearGradient(0, 0, Wc, Hc); gg.addColorStop(0, "#9ab0c0"); gg.addColorStop(1, "#5a6a7a"); g.fillStyle = gg; g.fillRect(0, 0, Wc, Hc); g.strokeStyle = "#d9b44a"; g.lineWidth = 8; g.strokeRect(0, 0, Wc, Hc); }), { basic: true }); at(mir, cx, 2.85, R.z0 + 0.02); inG.add(mir);
  // круглый стол с картами и фишками
  const T = TABLE; inG.add(at(rcyl(T.r, T.r, 0.07, "#7a4a22", { map: woodTex("#7a4a22", 2, 1) }), T.x, T.y - 0.035, T.z)); inG.add(at(rcyl(0.06, 0.08, T.y - 0.07, "#4a2a14"), T.x, (T.y - 0.07) / 2, T.z)); inG.add(at(rcyl(0.3, 0.32, 0.05, "#4a2a14"), T.x, 0.025, T.z));
  const felt = new THREE.Mesh(new THREE.CircleGeometry(T.r * 0.86, 40), new THREE.MeshStandardMaterial({ color: "#2e6e4a", roughness: 0.95 })); felt.rotation.x = -Math.PI / 2; at(felt, T.x, T.y + 0.002, T.z); inG.add(felt);
  const cardT = ctex(64, 90, (g, Wc, Hc) => { g.fillStyle = "#fff"; g.fillRect(0, 0, Wc, Hc); g.strokeStyle = "#333"; g.lineWidth = 3; g.strokeRect(1, 1, Wc - 2, Hc - 2); g.fillStyle = "#b8262f"; g.font = "900 40px Arial"; g.textAlign = "center"; g.fillText("♥", 32, 60); });
  for (const [dx, dz, r] of [[-0.25, -0.15, 0.3], [-0.12, -0.25, -0.2], [0.2, 0.25, 0.8]]) { const cd = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.14), new THREE.MeshStandardMaterial({ map: cardT })); cd.rotation.set(-Math.PI / 2, 0, r); at(cd, T.x + dx, T.y + 0.004, T.z + dz); inG.add(cd); }
  for (let i = 0; i < 9; i++) { const c = rcyl(0.035, 0.035, 0.018, ["#b8262f", "#2b5fb8", "#f2f2f2"][i % 3], { out: false }); at(c, T.x - 0.32 + (i % 3) * 0.02, T.y + 0.01 + Math.floor(i / 3) * 0.02, T.z + 0.15 + (i % 3) * 0.08); inG.add(c); }
  for (const [dx, dz] of [[-0.9, 0.2], [0.15, -0.95]]) { const ch = new THREE.Group(); ch.add(at(box(0.42, 0.06, 0.42, "#6b3a1e"), 0, 0.42, 0)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ch.add(at(box(0.05, 0.42, 0.05, "#4a2a14"), a * 0.17, 0.21, b * 0.17)); ch.add(at(box(0.42, 0.5, 0.05, "#6b3a1e"), 0, 0.7, -0.19)); at(ch, T.x + dx, 0, T.z + dz, dx < 0 ? 0.6 : -0.8); inG.add(ch); }
  // лампы
  for (const [x, z] of [[cx - 2.5, -2], [cx + 2.5, -2], [T.x, T.z]]) { const sh2 = mk(new THREE.ConeGeometry(0.32, 0.26, 16, 1, true), "#2a3a2a", { side: THREE.DoubleSide }); at(sh2, x, R.h - 0.6, z); inG.add(sh2); const bulb = sph(0.08, "#fff2c0", { out: false }); bulb.material.emissive.set("#ffd27a"); bulb.material.emissiveIntensity = 3; at(bulb, x, R.h - 0.7, z); inG.add(bulb); const l = new THREE.PointLight("#ffc070", 9, 9, 1.6); at(l, x, R.h - 0.8, z); inG.add(l); W.lamps.push(l); const gl = glow(0xffc070, 1.2, 0.8); at(gl, x, R.h - 0.7, z); inG.add(gl); }
  inG.add(at(box(1.6, 1.3, 0.08, "#2a1a10"), R.x1 - 1.6, 1.9, R.z0 + 0.05)); { const wn = plane(1.4, 1.1, ctex(64, 64, (g) => { g.fillStyle = "#ffe8b0"; g.fillRect(0, 0, 64, 64); }), { basic: true }); at(wn, R.x1 - 1.6, 1.9, R.z0 + 0.1); inG.add(wn); }
  // свой свет для комнаты (тёплый), чтобы не зависеть от солнца
  W.inHemi = new THREE.HemisphereLight("#ffd8a0", "#5a2a14", 0); scene.add(W.inHemi);
  scene.add(inG);
  return W;
}
