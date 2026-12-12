// «ПОДПИСЬ» — мир. Метры, пол y=0. Площадки (группы) по x, видна только нужная; камера обычно с +z смотрит в -z.
// CAB  x=0   кабинет Белякова: задняя стена z=-3.5 (окно x -1.5..1.5), стол x -1.25..1.25 z -1.2..-0.4 (верх y .78), кресло z -1.75.
// HALL x=40  коридор мэрии: задняя стена z=-2, двери x 35/40/45, ковровая дорожка z 0..1.
// CAR  x=80  салон машины: лобовое z=0.1, руль x 79.63 z 0.42, водитель x 79.63 z 0.8, заднее сиденье z 1.9, Беляков x 80.35 z 1.7. Снаружи дорога в -z.
// ROAD x=120 улица на рассвете: тротуар z -1..1.4 (y .12), дорога z 1.4..9 вдоль x, хрущёвки z<-4.
// ROOM x=160 комната Михалыча: стены z=-3 / x 156 / x 164, кровать x 156.4..159.4 z -2.9..-1.3.
// BATH x=200 ванная: стена z=-1.2 с проёмом-зеркалом x 199.35..200.65 y 1.0..2.2; «отражение» — комната за стеной.
// HALLX x=260 мэрия снаружи: фасад z=-8, площадка y .45 z -8..-6.3, ступени до z=-5, тротуар, дорога z 0..8.
import { THREE, box, sph, rcyl, at, ctex, plane, textTex, tileTex, plankTex, plasterTex, glow, floor, skyDome, skylineTex, reseed, rnd, mk, holeWall } from "../lib.js";
export const FONT = "'Russo', 'Arial Black', Arial, sans-serif";
export const X = { cab: 0, hall: 40, car: 80, road: 120, room: 160, bath: 200, ext: 260 };
export const DESK_Y = 0.78, DOC = [0.05, DESK_Y + 0.015, -0.62]; // постановление на столе
export const DRAW_FLOOR = [39.75, 0.004, 0.55]; // рисунок на полу коридора
const basic = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: !!o.tr, fog: o.fog ?? false, side: o.side ?? THREE.FrontSide, toneMapped: false, opacity: o.op ?? 1 });
const sign = (text, bg, fg, w, h, mw, mh, o = {}) => { const t = ctex(w, h, (g, W, H) => { if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, W, H, o.round ?? H * 0.12); g.fill(); } if (o.border) { g.strokeStyle = o.border; g.lineWidth = o.bw ?? H * 0.06; g.stroke(); } g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; const lines = text.split("\n"); const sz = o.size ?? H * 0.6 / lines.length; g.font = `${o.weight ?? 900} ${sz}px ${o.font ?? FONT}`; lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * sz * 1.1 + sz * 0.04)); }); return new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), o.lit ? basic(t, { tr: !bg }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, transparent: !bg })); };
function door(col, w = 1.0, h = 2.1) { const g = new THREE.Group(); g.add(at(box(w + 0.16, h + 0.08, 0.1, "#cfc8b8", { r: 0.02 }), 0, h / 2, -0.03)); const leaf = new THREE.Group(); leaf.position.set(-w / 2, 0, 0.02); g.add(leaf); g.userData.leaf = leaf; const L = (o, x, y, z) => leaf.add(at(o, x + w / 2, y, z));
  L(box(w, h, 0.08, col, { r: 0.03 }), 0, h / 2, 0); L(box(w * 0.78, h * 0.36, 0.02, new THREE.Color(col).multiplyScalar(0.85), { r: 0.02, out: false }), 0, h * 0.7, 0.05); L(box(w * 0.78, h * 0.36, 0.02, new THREE.Color(col).multiplyScalar(0.85), { r: 0.02, out: false }), 0, h * 0.27, 0.05); L(sph(0.035, "#d8b45a"), w * 0.4, h * 0.47, 0.07); return g; }
function plant(s = 1) { const g = new THREE.Group(); g.add(at(rcyl(0.22 * s, 0.16 * s, 0.45 * s, "#c86a3a"), 0, 0.225 * s, 0)); for (let i = 0; i < 7; i++) { const a = i * 0.9; g.add(at(sph(0.2 * s, "#3e9a4c", { seg: 12 }), Math.cos(a) * 0.14 * s, (0.6 + (i % 3) * 0.16) * s, Math.sin(a) * 0.14 * s)); } return g; }
function fir(h = 2.2) { const g = new THREE.Group(); g.add(at(box(0.6, 0.5, 0.6, "#7a5a3a", { r: 0.04 }), 0, 0.25, 0)); for (let i = 0; i < 3; i++) g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.55 - i * 0.13, h * 0.45, 10), new THREE.MeshStandardMaterial({ color: ["#2f6a40", "#3a7a4a", "#448a55"][i], roughness: 0.9 })), 0, 0.5 + h * (0.22 + i * 0.22), 0)); return g; }
// городской герб: щит с башней
const emblemTex = () => ctex(256, 300, (g, W, H) => { g.fillStyle = "#2f5aa0"; g.strokeStyle = "#1d1418"; g.lineWidth = 10; g.beginPath(); g.moveTo(20, 20); g.lineTo(236, 20); g.lineTo(236, 150); g.quadraticCurveTo(236, 250, 128, 290); g.quadraticCurveTo(20, 250, 20, 150); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#e9c24a"; g.fillRect(88, 90, 80, 120); for (const x of [72, 112, 152]) g.fillRect(x, 64, 32, 34); g.fillStyle = "#2f5aa0"; g.beginPath(); g.moveTo(114, 210); g.lineTo(114, 160); g.quadraticCurveTo(128, 140, 142, 160); g.lineTo(142, 210); g.fill(); });
// окно хрущёвки/офиса — текстура сетки окон для фасада
const facadeTex = (base, lit, cols, rows, seed) => { reseed(seed); return ctex(512, 512, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${0.02 + rnd() * 0.03})`; g.fillRect(rnd() * W, rnd() * H, 30 + rnd() * 60, 2); } const cw = W / cols, rh = H / rows; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * cw + cw * 0.22, y = r * rh + rh * 0.22; g.fillStyle = "#e8e4da"; g.fillRect(x - 4, y - 4, cw * 0.56 + 8, rh * 0.56 + 8); g.fillStyle = rnd() < lit ? "#ffd884" : "#3a4458"; g.fillRect(x, y, cw * 0.56, rh * 0.56); g.fillStyle = "#e8e4da"; g.fillRect(x + cw * 0.27, y, 4, rh * 0.56); } }); };
// чёрная служебная машина (смотрит в +x), pivot — центр на земле
export function blackCar() { const c = new THREE.Group();
  c.add(at(box(4.4, 0.62, 1.8, "#15171d", { r: 0.18, metal: 0.4, rough: 0.35 }), 0, 0.62, 0)); c.add(at(box(2.5, 0.55, 1.62, "#15171d", { r: 0.2, metal: 0.4, rough: 0.35 }), -0.25, 1.18, 0));
  for (const s of [-1, 1]) c.add(at(box(2.2, 0.42, 0.02, "#5a7a9a", { metal: 0.6, rough: 0.15, out: false }), -0.25, 1.2, s * 0.815));
  c.add(at(box(0.04, 0.44, 1.4, "#6a8aaa", { metal: 0.6, rough: 0.15, out: false }), 1.0, 1.18, 0, 0, 0, 0.5)); c.add(at(box(0.04, 0.44, 1.4, "#6a8aaa", { metal: 0.6, rough: 0.15, out: false }), -1.5, 1.18, 0, 0, 0, -0.5));
  for (const [x, z] of [[1.4, 0.82], [1.4, -0.82], [-1.4, 0.82], [-1.4, -0.82]]) { c.add(at(rcyl(0.36, 0.36, 0.26, "#111"), x, 0.36, z, 0, Math.PI / 2)); c.add(at(rcyl(0.18, 0.18, 0.28, "#9a9aa2", { out: false }), x, 0.36, z, 0, Math.PI / 2)); }
  for (const z of [-0.6, 0.6]) { c.add(at(box(0.05, 0.14, 0.34, "#fff6c8", { emissive: "#fff6c8", ei: 1.4, out: false }), 2.21, 0.72, z)); c.add(at(box(0.05, 0.12, 0.3, "#c02020", { emissive: "#ff2020", ei: 0.8, out: false }), -2.21, 0.74, z)); }
  c.add(at(box(0.04, 0.16, 0.8, "#2a2c34", { out: false }), 2.22, 0.5, 0)); c.add(at(box(0.03, 0.12, 0.44, "#f4f4f4", { out: false }), 2.24, 0.36, 0)); return c; }

export async function buildWorld(scene) {
  reseed(77); const W = { sets: {}, roaches: [] };
  scene.fog = new THREE.Fog("#20202a", 30, 120); W.hemi = new THREE.HemisphereLight("#fff0dd", "#6a5a4a", 0.7); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight("#fff1d6", 2.2); W.sun.castShadow = true; W.sun.shadow.mapSize.set(2048, 2048); Object.assign(W.sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 }); W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.04; scene.add(W.sun, W.sun.target);
  const set = (k) => { const g = new THREE.Group(); scene.add(g); W.sets[k] = g; return g; };
  const ptl = (G, col, i, d, x, y, z) => { const p = new THREE.PointLight(col, i, d, 1.4); p.position.set(x, y, z); G.add(p); return p; };

  // ================= КАБИНЕТ =================
  { const G = set("cab"), x0 = X.cab;
    G.add(at(floor(9, 7, plankTex("#8a5a36", "#7a4e2e", "#4a2e1a", 6, 6)), x0, 0, -0.2)); G.add(at(box(5.6, 0.02, 3.6, "#8e2e2e", { out: false }), x0, 0.01, -0.8)); G.add(at(box(5.2, 0.022, 3.2, "#a33a36", { out: false }), x0, 0.012, -0.8));
    const wall = plasterTex("#e6dac4", 3, 1); const wain = ctex(256, 128, (g, Wd, H) => { g.fillStyle = "#7a4a2c"; g.fillRect(0, 0, Wd, H); for (let x = 0; x < Wd; x += 64) { g.strokeStyle = "rgba(0,0,0,.3)"; g.lineWidth = 4; g.strokeRect(x + 8, 10, 48, H - 20); } }, 8, 1);
    G.add(at(holeWall(9, 3.3, [[0, 1.0, 3.0, 1.85]], wall, 0xffffff, { tw: 2, th: 2 }), x0, 0, -3.5));
    G.add(at(box(9, 1.0, 0.06, "#7a4a2c", { map: wain, out: false }), x0 - 0, 0.5, -3.44)); for (const s of [-1, 1]) { G.add(at(box(0.1, 3.3, 7, "#e6dac4", { map: wall, out: false }), x0 + s * 4.5, 1.65, -0.2)); G.add(at(box(0.06, 1.0, 7, "#7a4a2c", { map: wain, out: false }), x0 + s * 4.44, 0.5, -0.2)); }
    G.add(at(box(9, 0.1, 7, "#f4efe4", { out: false }), x0, 3.35, -0.2));
    // окно: рама, шторы, город за окном (день/ночь)
    for (const [w, h, x, y] of [[3.16, 0.1, 0, 2.9], [3.16, 0.12, 0, 0.98], [0.1, 1.9, -1.53, 1.93], [0.1, 1.9, 1.53, 1.93], [0.07, 1.85, 0, 1.93], [3.0, 0.06, 0, 2.3]]) G.add(at(box(w, h, 0.14, "#f2ece0", { r: 0.01 }), x0 + x, y, -3.47));
    W.cityDay = skylineTex(1024, 512, { sky: [[0, "#7fb6e8"], [1, "#d4e8f8"]], layers: [{ color: "#9aa6b8", base: 0.98, minW: 60, maxW: 140, minH: 140, maxH: 360, gap: 10, windows: 0.3, lit: "#e6eef6" }, { color: "#7c889c", base: 1.0, minW: 80, maxW: 160, minH: 80, maxH: 220, gap: 20, windows: 0.25, lit: "#dfe8f2" }] });
    W.cityNight = skylineTex(1024, 512, { sky: [[0, "#0c1430"], [1, "#24305a"]], stars: true, layers: [{ color: "#1d2540", base: 0.98, minW: 60, maxW: 140, minH: 140, maxH: 360, gap: 10, windows: 0.35, lit: "#ffd884" }, { color: "#141a30", base: 1.0, minW: 80, maxW: 160, minH: 80, maxH: 220, gap: 20, windows: 0.3, lit: "#ffc860" }] });
    W.cabCity = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), basic(W.cityDay)); at(W.cabCity, x0, 1.9, -5.2); G.add(W.cabCity);
    for (const s of [-1, 1]) { const cur = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.9, 10, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: "#7a2230", roughness: 0.9, side: THREE.DoubleSide })); at(cur, x0 + s * 1.85, 1.6, -3.3, s * -0.3); G.add(cur); }
    G.add(at(box(3.9, 0.08, 0.16, "#c9a24a", { metal: 0.6 }), x0, 3.08, -3.32));
    const em = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.05), new THREE.MeshStandardMaterial({ map: emblemTex(), transparent: true, roughness: 0.5 })); at(em, x0 - 3.0, 2.1, -3.44); G.add(em);
    // шкаф с папками
    { const sh = new THREE.Group(); sh.add(at(box(1.6, 2.4, 0.45, "#6a4027", { r: 0.02 }), 0, 1.2, 0)); for (let r = 0; r < 4; r++) { sh.add(at(box(1.5, 0.04, 0.4, "#5a3420", { out: false }), 0, 0.35 + r * 0.55, 0.02)); for (let i = 0; i < 9; i++) sh.add(at(box(0.11, 0.42, 0.3, ["#2f5aa0", "#8a1f2a", "#e9c24a", "#3a7a4a", "#efe6d6"][(i + r) % 5], { r: 0.01, out: false }), -0.62 + i * 0.155, 0.58 + r * 0.55, 0.05)); } at(sh, x0 + 3.2, 0, -3.15); G.add(sh); }
    // стол
    const top = box(2.6, 0.08, 1.0, "#5a3420", { r: 0.02 }); G.add(at(top, x0, DESK_Y - 0.04, -0.8)); G.add(at(box(2.5, 0.72, 0.06, "#4a2a18", { r: 0.02 }), x0, 0.38, -0.32)); for (const s of [-1, 1]) G.add(at(box(0.6, 0.72, 0.9, "#4a2a18", { r: 0.02 }), x0 + s * 0.95, 0.37, -0.8));
    G.add(at(box(2.5, 0.012, 0.9, "#2f5a3a", { out: false }), x0, DESK_Y + 0.001, -0.8));
    W.doc = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), new THREE.MeshStandardMaterial({ map: null, roughness: 0.8 })); W.docC = document.createElement("canvas"); W.docC.width = 512; W.docC.height = 680; W.docTex = new THREE.CanvasTexture(W.docC); W.docTex.colorSpace = THREE.SRGBColorSpace; W.doc.material.map = W.docTex; W.doc.material.needsUpdate = true; at(W.doc, DOC[0], DOC[1], DOC[2], 0, -Math.PI / 2, 0.06); G.add(W.doc);
    for (const [x, z, r] of [[-0.85, -0.7, 0.1], [-0.8, -0.72, -0.05]]) G.add(at(box(0.36, 0.03, 0.48, "#f4f1e8", { out: false }), x0 + x, DESK_Y + 0.015, z, r));
    { const np = sign("В.А. БЕЛЯКОВ", "#c9a24a", "#2a1c14", 512, 96, 0.6, 0.11, { size: 56 }); at(np, x0 + 0.75, DESK_Y + 0.07, -0.42, 0, -0.35); G.add(np); G.add(at(box(0.62, 0.12, 0.04, "#7a5a2a", { out: false }), x0 + 0.75, DESK_Y + 0.06, -0.44, 0, -0.35)); }
    G.add(at(box(0.14, 0.06, 0.1, "#1d1f26"), x0 - 0.45, DESK_Y + 0.03, -1.0)); W.penHome = new THREE.Vector3(x0 - 0.45, DESK_Y + 0.1, -0.98);
    { const lamp = new THREE.Group(); lamp.add(at(rcyl(0.1, 0.12, 0.04, "#c9a24a"), 0, 0.02, 0)); lamp.add(at(rcyl(0.015, 0.015, 0.4, "#c9a24a"), 0, 0.22, 0)); lamp.add(at(box(0.36, 0.1, 0.16, "#2f6a40", { r: 0.05 }), 0.08, 0.44, 0)); at(lamp, x0 + 1.0, DESK_Y, -1.05); G.add(lamp); W.deskLamp = ptl(G, "#ffd08a", 0, 3, x0 + 1.05, DESK_Y + 0.35, -0.9); }
    G.add(at(rcyl(0.2, 0.2, 0.02, "#e8e4da"), x0 + 0.6, DESK_Y + 0.01, -1.0)); // блюдце
    // кресло
    { const ch = new THREE.Group(); ch.add(at(box(0.8, 1.3, 0.2, "#3b2a24", { r: 0.1 }), 0, 1.05, -0.25)); ch.add(at(box(0.72, 0.14, 0.62, "#3b2a24", { r: 0.06 }), 0, 0.5, 0.05)); for (const s of [-1, 1]) ch.add(at(box(0.1, 0.3, 0.55, "#2c1f19", { r: 0.04 }), s * 0.42, 0.68, 0.05)); at(ch, x0, 0, -1.62); G.add(ch); }
    W.cabLights = [ptl(G, "#fff1d8", 6, 10, x0 - 1.5, 3.0, 0.5), ptl(G, "#fff1d8", 6, 10, x0 + 1.5, 3.0, 0.5), ptl(G, "#fff6e8", 4, 8, x0, 2.6, -2.6)];
    for (const x of [-1.5, 1.5]) G.add(at(box(0.8, 0.04, 0.8, "#ffffff", { emissive: "#fff6e0", ei: 1.2, out: false }), x0 + x, 3.29, 0.3));
    G.add(at(plant(1.3), x0 - 3.6, 0, -2.8));
  }
  // ================= КОРИДОР МЭРИИ =================
  { const G = set("hall"), x0 = X.hall;
    G.add(at(floor(18, 6, tileTex("#e3dacb", "#cfc4b2", "#b8ae9c", 4, 9, 3)), x0, 0, 0.6)); G.add(at(box(16, 0.014, 1.0, "#9b2f2f", { out: false }), x0, 0.007, 0.5)); G.add(at(box(16, 0.016, 0.8, "#b33a36", { out: false }), x0, 0.009, 0.5));
    const up = plasterTex("#efe6d2", 4, 1); G.add(at(box(18, 3.3, 0.12, "#efe6d2", { map: up, out: false }), x0, 1.65, -2.06)); G.add(at(box(18, 1.05, 0.04, "#c9b48c", { out: false }), x0, 0.525, -1.99)); G.add(at(box(18, 0.06, 0.06, "#9a8460", { out: false }), x0, 1.06, -1.97));
    G.add(at(box(18, 0.1, 6, "#f6f2ea", { out: false }), x0, 3.35, 0.6)); for (const x of [-6, -2, 2, 6]) { G.add(at(box(0.9, 0.04, 0.5, "#ffffff", { emissive: "#fff6e0", ei: 1.2, out: false }), x0 + x, 3.29, 0)); ptl(G, "#fff1d8", 5, 8, x0 + x, 2.9, 0.2); }
    for (const [x, t] of [[-5, "ПРИЁМНАЯ"], [0, "ЗАМ. ГЛАВЫ"], [5, "ОТДЕЛ ОПЕКИ"]]) { const d = door("#7a4f33", 1.0, 2.2); at(d, x0 + x, 0, -1.98); G.add(d); const pl = sign(t, "#e9c24a", "#2a1c14", 512, 110, 0.9, 0.19, { size: 54 }); at(pl, x0 + x, 2.5, -1.97); G.add(pl); }
    for (const x of [-7.5, -2.5, 2.5, 7.5]) G.add(at(box(0.3, 3.3, 0.16, "#e2d6bc", { out: false }), x0 + x, 1.65, -1.95));
    const em = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.7), new THREE.MeshStandardMaterial({ map: emblemTex(), transparent: true })); at(em, x0 - 2.5, 2.3, -1.85); G.add(em);
    G.add(at(plant(1.1), x0 + 2.5, 0, -1.6)); G.add(at(plant(1.1), x0 - 7.5, 0, -1.6));
    { const bn = new THREE.Group(); bn.add(at(box(1.6, 0.08, 0.45, "#7a4a2c"), 0, 0.46, 0)); for (const s of [-1, 1]) bn.add(at(box(0.08, 0.46, 0.4, "#3a3f4a"), s * 0.7, 0.23, 0)); at(bn, x0 + 7, 0, -1.6); G.add(bn); }
    // рисунок на полу + след ботинка
    W.drawTex = ctex(320, 240, (g, Wd, H) => { g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, Wd, H); g.strokeStyle = "#ccc"; g.lineWidth = 3; g.strokeRect(2, 2, Wd - 4, H - 4); g.fillStyle = "#f5c542"; g.beginPath(); g.arc(255, 55, 28, 0, 7); g.fill(); g.strokeStyle = "#2a62b8"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.arc(110, 95, 20, 0, 7); g.moveTo(110, 115); g.lineTo(110, 170); g.moveTo(110, 130); g.lineTo(82, 150); g.moveTo(110, 130); g.lineTo(140, 145); g.moveTo(110, 170); g.lineTo(90, 210); g.moveTo(110, 170); g.lineTo(130, 210); g.stroke(); g.strokeStyle = "#8a5a2a"; g.beginPath(); g.moveTo(150, 215); g.lineTo(150, 110); g.stroke(); g.fillStyle = "#c98a3a"; g.fillRect(136, 205, 30, 18); g.fillStyle = "#d0342c"; g.font = "700 38px Caveat, cursive"; g.fillText("Мой деда", 20, 48); });
    W.drawFloor = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), new THREE.MeshStandardMaterial({ map: W.drawTex, roughness: 0.9 })); at(W.drawFloor, ...DRAW_FLOOR, 0.3, -Math.PI / 2); G.add(W.drawFloor);
    W.footprint = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.3), new THREE.MeshBasicMaterial({ color: "#6a5a4a", transparent: true, opacity: 0, depthWrite: false, map: ctex(64, 128, (g) => { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(32, 40, 26, 36, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 104, 20, 22, 0, 0, 7); g.fill(); }) })); at(W.footprint, DRAW_FLOOR[0] + 0.02, 0.008, DRAW_FLOOR[2], 0.2, -Math.PI / 2); G.add(W.footprint);
  }
  // ================= САЛОН МАШИНЫ (ночь) =================
  { const G = set("car"), x0 = X.car;
    G.add(at(floor(30, 80, tileTex("#2a2b30", "#26272c", "#1d1e22", 2, 4, 10)), x0, -0.3, -20)); for (let z = -60; z < 10; z += 6) G.add(at(box(0.18, 0.01, 2.4, "#d9d6cc", { out: false }), x0 + 0.1, -0.29, z));
    G.add(at(box(3, 0.04, 3, "#1d1f26", { out: false }), x0, 0.25, 1.2)); // пол салона
    const seat = (w, h, x, z) => { const s = new THREE.Group(); s.add(at(box(w, h, 0.22, "#3a3b45", { r: 0.1 }), 0, h / 2, 0)); s.add(at(box(w * 0.55, 0.22, 0.16, "#34353e", { r: 0.07 }), 0, h + 0.12, 0)); at(s, x0 + x, 0.45, z); G.add(s); (W.frontSeats ??= []).push(s); };
    seat(0.6, 0.78, -0.37, 1.05); seat(0.6, 0.78, 0.37, 1.05); G.add(at(box(1.5, 0.8, 0.26, "#3a3b45", { r: 0.12 }), x0, 0.85, 2.15));
    G.add(at(box(1.7, 0.04, 2.6, "#26272e", { out: false }), x0, 1.6, 1.0)); // крыша
    for (const s of [-1, 1]) G.add(at(box(0.05, 1.3, 2.6, "#1d1e24", { out: false }), x0 + s * 0.86, 0.95, 1.0));
    W.rearWin = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.5), basic(skylineTex(512, 170, { sky: [[0, "#0c1430"], [1, "#1d2540"]], layers: [{ color: "#141a30", base: 1, minW: 30, maxW: 70, minH: 40, maxH: 120, gap: 6, windows: 0.35, lit: "#ffd884" }] }))); at(W.rearWin, x0, 1.3, 2.3, Math.PI); W.rearWin.rotation.y = Math.PI; W.rearWin.position.z = 2.29; W.rearWin.material.side = THREE.DoubleSide; G.add(W.rearWin);
    // приборная панель, руль, стойки, лобовое
    G.add(at(box(1.8, 0.36, 0.5, "#1d1f27", { r: 0.08 }), x0, 0.85, 0.32)); G.add(at(box(0.32, 0.12, 0.04, "#0e1a12", { emissive: "#0e2a18", ei: 1, out: false }), x0 + 0.1, 0.98, 0.07)); G.add(at(sign("04:47", null, "#5bd27a", 256, 96, 0.28, 0.1, { lit: true, size: 70 }), x0 + 0.1, 0.98, 0.04));
    W.wheel = new THREE.Group(); W.wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 10, 36), new THREE.MeshStandardMaterial({ color: "#111", roughness: 0.6 }))); W.wheel.add(at(rcyl(0.05, 0.05, 0.04, "#22242c"), 0, 0, 0, 0, Math.PI / 2)); for (const a of [0, 2.1, 4.2]) W.wheel.add(at(box(0.18, 0.025, 0.02, "#1a1a1a", { out: false }), Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0, 0, 0, a)); at(W.wheel, x0 - 0.37, 1.02, 0.46, 0, -0.35); G.add(W.wheel);
    for (const s of [-1, 1]) G.add(at(box(0.06, 0.7, 0.06, "#111", { out: false }), x0 + s * 0.84, 1.3, 0.12, 0, -0.35));
    W.glass = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.75), new THREE.MeshBasicMaterial({ color: "#9fc4e8", transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })); at(W.glass, x0, 1.32, 0.1, 0, -0.35); G.add(W.glass);
    W.mirror = at(box(0.24, 0.07, 0.04, "#222"), x0, 1.52, 0.2); G.add(W.mirror);
    // рисунок на лобовом (появляется при ударе)
    W.drawGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.32), new THREE.MeshBasicMaterial({ map: W.drawTex, transparent: true, opacity: 0, side: THREE.DoubleSide })); at(W.drawGlass, x0 - 0.2, 1.3, 0.06, 0, -0.35, 0.2); G.add(W.drawGlass);
    W.carIn = [ptl(G, "#6a8acc", 1.6, 3, x0, 1.45, 1.4), ptl(G, "#5bd27a", 0.4, 1.2, x0 + 0.1, 1.0, 0.1)];
    W.headL = new THREE.SpotLight("#fff6c8", 0, 30, 0.5, 0.6, 1); W.headL.position.set(x0, 0.7, -0.4); W.headL.target.position.set(x0, 0, -12); G.add(W.headL, W.headL.target);
    W.streetGlows = []; for (let i = 0; i < 6; i++) { const gl = glow(0xffd884, 2.4, 0.8); G.add(gl); W.streetGlows.push(gl); }
  }
  // ================= УЛИЦА НА РАССВЕТЕ =================
  { const G = set("road"), x0 = X.road;
    W.skyDawn = skyDome([[0, "#1d2a55"], [0.45, "#3b4a80"], [0.62, "#8c7fa8"], [0.72, "#e8a88a"], [1, "#f6d0a0"]]); G.add(at(W.skyDawn, x0, 0, 0));
    G.add(at(floor(200, 60, tileTex("#8f8f8a", "#878782", "#6a6a66", 4, 80, 24)), x0, 0, -20)); G.add(at(box(200, 0.12, 2.4, "#a9a9a2", { out: false }), x0, 0.06, 0.2)); G.add(at(box(200, 0.14, 0.2, "#c9c9c2", { out: false }), x0, 0.07, 1.4));
    G.add(at(floor(200, 7.6, tileTex("#3f4148", "#3b3d44", "#34363c", 2, 60, 3)), x0, 0.005, 5.3)); for (let x = -96; x < 100; x += 5) G.add(at(box(2.2, 0.01, 0.16, "#e9e6dc", { out: false }), x0 + x, 0.012, 5.3));
    for (const [x, w, s] of [[-26, 22, 3], [0, 24, 5], [26, 22, 9], [52, 24, 11], [-52, 24, 13]]) { const t = facadeTex("#b8b2a6", 0.25, 12, 5, s); t.repeat.set(1, 1); const b = box(w, 15, 10, "#b8b2a6", { map: t, r: 0.05 }); at(b, x0 + x, 7.5, -10); G.add(b); G.add(at(box(w + 0.3, 0.3, 10.3, "#8a847a", { out: false }), x0 + x, 15.1, -10)); }
    for (const x of [-12, 6, 24]) { const l = new THREE.Group(); l.add(at(rcyl(0.07, 0.09, 5.2, "#3a3c44"), 0, 2.6, 0)); l.add(at(box(0.9, 0.06, 0.08, "#3a3c44", { out: false }), 0.4, 5.15, 0)); l.add(at(box(0.36, 0.12, 0.22, "#3a3c44"), 0.8, 5.08, 0)); l.add(at(box(0.3, 0.03, 0.18, "#fff6c8", { emissive: "#ffe8a0", ei: 2, out: false }), 0.8, 5.01, 0)); at(l, x0 + x, 0, 1.0); G.add(l); const gl = glow(0xffe0a0, 3.2, 0.7); gl.position.set(x0 + x + 0.8, 4.9, 1.0); G.add(gl); ptl(G, "#ffd890", 6, 9, x0 + x + 0.8, 4.6, 1.3); }
    for (let i = 0; i < 16; i++) G.add(at(box(0.12, 0.01, 0.06, ["#c98a3a", "#a8642e", "#d9a94a"][i % 3], { out: false }), x0 - 6 + rnd() * 12, 0.125, -0.6 + rnd() * 1.8, rnd() * 3));
    W.roadCar = blackCar(); G.add(W.roadCar); W.roadGlow = [glow(0xfff6c8, 3, 0), glow(0xfff6c8, 3, 0)]; W.roadGlow.forEach((g) => G.add(g));
    W.flyDraw = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), new THREE.MeshBasicMaterial({ map: W.drawTex, side: THREE.DoubleSide })); W.flyDraw.visible = false; G.add(W.flyDraw);
  }
  // ================= КОМНАТА МИХАЛЫЧА =================
  { const G = set("room"), x0 = X.room;
    const wp = ctex(256, 256, (g, Wd, H) => { g.fillStyle = "#c9c09a"; g.fillRect(0, 0, Wd, H); g.fillStyle = "#b0a67c"; for (let y = 16; y < H; y += 64) for (let x = (y / 64 % 2) * 32; x < Wd; x += 64) { g.beginPath(); g.moveTo(x, y - 12); g.quadraticCurveTo(x + 10, y, x, y + 12); g.quadraticCurveTo(x - 10, y, x, y - 12); g.fill(); g.beginPath(); g.arc(x, y + 26, 4, 0, 7); g.fill(); } }, 4, 2);
    G.add(at(floor(8, 6, plankTex("#7a6650", "#6e5a46", "#4a3a2a", 6, 4)), x0, 0, 0)); G.add(at(box(8, 0.1, 6, "#e6e0cc", { out: false }), x0, 2.75, 0));
    G.add(at(holeWall(8, 2.7, [[2.2, 0.9, 1.3, 1.45]], wp, 0xffffff, { tw: 2, th: 1.35 }), x0, 0, -3)); for (const s of [-1, 1]) G.add(at(box(0.1, 2.7, 6, "#c9c09a", { map: wp, out: false }), x0 + s * 4, 1.35, 0));
    G.add(at(box(8, 0.1, 0.04, "#6a5a48", { out: false }), x0, 0.05, -2.97));
    for (const [w, h, x, y] of [[1.42, 0.08, 2.2, 2.38], [1.42, 0.1, 2.2, 0.9], [0.07, 1.5, 1.53, 1.63], [0.07, 1.5, 2.87, 1.63], [0.06, 1.45, 2.2, 1.63]]) G.add(at(box(w, h, 0.12, "#efe9dd"), x0 + x, y, -2.98)); G.add(at(box(1.6, 0.05, 0.3, "#efe9dd"), x0 + 2.2, 0.86, -2.85));
    W.roomOut = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), basic(skylineTex(512, 340, { sky: [[0, "#5a6aa0"], [0.7, "#c9a8c8"], [1, "#f0c8a8"]], layers: [{ color: "#8a8c9a", base: 1, minW: 50, maxW: 110, minH: 120, maxH: 260, gap: 8, windows: 0.25, lit: "#ffd884" }] }))); at(W.roomOut, x0 + 2.2, 1.6, -5); G.add(W.roomOut);
    { const rug = ctex(512, 360, (g, Wd, H) => { g.fillStyle = "#9b2f2f"; g.fillRect(0, 0, Wd, H); g.fillStyle = "#c4473b"; g.fillRect(24, 24, Wd - 48, H - 48); g.fillStyle = "#2f4b7a"; g.strokeStyle = "#e8c76a"; g.lineWidth = 10; g.beginPath(); g.moveTo(Wd / 2, 50); g.lineTo(Wd - 110, H / 2); g.lineTo(Wd / 2, H - 50); g.lineTo(110, H / 2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#e8c76a"; g.beginPath(); g.moveTo(Wd / 2, 120); g.lineTo(Wd / 2 + 80, H / 2); g.lineTo(Wd / 2, H - 120); g.lineTo(Wd / 2 - 80, H / 2); g.fill(); }); at(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshStandardMaterial({ map: rug, roughness: 1 })), 0, 0, 0); const r = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshStandardMaterial({ map: rug, roughness: 1 })); at(r, x0 - 2.1, 1.75, -2.96); G.add(r); }
    G.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: "#9a8c64", transparent: true, opacity: 0.55 })), x0 + 0.4, 2.69, -1.0, 0, Math.PI / 2)); // пятно протечки
    // кровать
    G.add(at(box(3.0, 0.9, 0.12, "#6a5a48", { r: 0.03 }), x0 - 2.1, 0.45, -2.9)); G.add(at(box(3.0, 0.32, 1.6, "#6a5a48", { r: 0.03 }), x0 - 2.1, 0.16, -2.1)); G.add(at(box(0.8, 0.22, 0.5, "#e6e0d0", { r: 0.1 }), x0 - 2.9, 0.52, -2.55));
    W.blanket = box(2.4, 0.28, 1.0, "#7a6a8a", { r: 0.12 }); at(W.blanket, x0 - 2.0, 0.42, -1.75); G.add(W.blanket);
    // тумбочка с телефоном, телевизор, ведро, фото, жилет на крючке у двери
    G.add(at(box(0.5, 0.55, 0.45, "#8a6a4a", { r: 0.02 }), x0 - 0.2, 0.275, -2.6)); W.phoneHome = new THREE.Vector3(x0 - 0.2, 0.565, -2.55);
    { const tv = new THREE.Group(); tv.add(at(box(0.9, 0.6, 0.5, "#6a4a32", { r: 0.02 }), 0, 0.3, 0)); tv.add(at(box(0.7, 0.55, 0.5, "#3a3a3a", { r: 0.04 }), 0, 0.88, 0)); tv.add(at(box(0.5, 0.4, 0.02, "#56606a", { out: false }), -0.05, 0.88, 0.26)); for (const s of [-1, 1]) tv.add(at(rcyl(0.008, 0.008, 0.45, "#666", { out: false }), s * 0.12, 1.3, 0, 0, 0, s * 0.5)); at(tv, x0 + 3.2, 0, -1.6, -0.6); G.add(tv); }
    { const bk = new THREE.Group(); bk.add(at(rcyl(0.18, 0.14, 0.32, "#8a9aa8"), 0, 0.16, 0)); bk.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshStandardMaterial({ color: "#5a6a7a" })), 0, 0.3, 0, 0, -Math.PI / 2)); at(bk, x0 + 0.4, 0, -1.0); G.add(bk); }
    { const ph = ctex(320, 260, (g, Wd, H) => { g.fillStyle = "#9a7a4a"; g.fillRect(0, 0, Wd, H); g.fillStyle = "#cfe0ee"; g.fillRect(18, 18, Wd - 36, H - 36); g.fillStyle = "#e8b690"; g.beginPath(); g.arc(120, 110, 40, 0, 7); g.fill(); g.fillStyle = "#5b4a3c"; g.fillRect(78, 62, 84, 30); g.fillStyle = "#f08a24"; g.fillRect(85, 150, 70, 90); g.fillStyle = "#f5d2b4"; g.beginPath(); g.arc(215, 140, 30, 0, 7); g.fill(); g.fillStyle = "#7a5230"; g.fillRect(188, 105, 54, 20); g.fillStyle = "#4f86c2"; g.fillRect(190, 170, 50, 70); g.fillStyle = "#1d1418"; for (const [x, y] of [[106, 105], [134, 105], [205, 138], [225, 138]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.4), new THREE.MeshStandardMaterial({ map: ph })); at(p, x0 + 0.5, 1.65, -2.95, 0, 0, 0.05); G.add(p); }
    { W.vest = new THREE.Group(); const V = W.vest; V.add(at(box(0.5, 0.06, 0.06, "#8a6a4a"), 0, 0.42, -0.06)); V.add(at(box(0.56, 0.72, 0.1, "#3d4250", { r: 0.05 }), 0, 0, 0)); for (const s of [-1, 1]) { V.add(at(box(0.22, 0.72, 0.03, "#f08a24", { r: 0.02 }), s * 0.17, 0, 0.06)); for (const y of [-0.05, -0.2]) V.add(at(box(0.22, 0.05, 0.01, "#e8ecef", { out: false }), s * 0.17, y, 0.082)); } V.add(at(sign("САВЕЛЬЕВ\nдворник", "#ffffff", "#222", 256, 128, 0.14, 0.07, { size: 40, weight: 700, font: "Arial" }), 0.17, 0.18, 0.08)); at(V, x0 + 3.9, 1.6, 0.6, -Math.PI / 2); G.add(V); }
    { const dr = door("#b89a72", 0.9, 2.1); at(dr, x0 + 3.95, 0, 1.6, -Math.PI / 2); G.add(dr); }
    W.roomLights = [ptl(G, "#ffe6c0", 4, 9, x0 - 1, 2.4, 0.5), ptl(G, "#ffd6a8", 3, 8, x0 + 2, 2.2, -1)];
    G.add(at(sph(0.12, "#fff6e0", { emissive: "#fff2d0", ei: 1.5 }), x0, 2.4, 0)); G.add(at(rcyl(0.005, 0.005, 0.3, "#333", { out: false }), x0, 2.6, 0));
    // тараканы
    for (let i = 0; i < 4; i++) { const r = new THREE.Group(); r.add(at(sph(0.035, "#5a3218", { seg: 10 }), 0, 0, 0)); r.children[0].scale.set(1, 0.6, 0.4); for (const s of [-1, 1]) for (const k of [-1, 0, 1]) r.add(at(box(0.04, 0.004, 0.004, "#2a1c14", { out: false }), s * 0.03, k * 0.015, 0, 0, 0, s * 0.4)); G.add(r); W.roaches.push(r); }
    // телефон (большой, для крупного плана)
    W.phoneC = document.createElement("canvas"); W.phoneC.width = 256; W.phoneC.height = 512; W.phoneTex = new THREE.CanvasTexture(W.phoneC); W.phoneTex.colorSpace = THREE.SRGBColorSpace;
  }
  // ================= ВАННАЯ =================
  { const G = set("bath"), x0 = X.bath;
    const tile = tileTex("#e0dcc6", "#d4d0b8", "#b9b394", 6, 3, 3);
    G.add(at(floor(4, 3, tileTex("#c9c4b0", "#bdb8a2", "#a8a28a", 4, 3, 2)), x0, 0, 0)); G.add(at(holeWall(4, 2.7, [[0, 1.0, 1.3, 1.2]], tile, 0xffffff, { tw: 1, th: 1 }), x0, 0, -1.2));
    for (const s of [-1, 1]) G.add(at(box(0.1, 2.7, 3, "#e0dcc6", { map: tile, out: false }), x0 + s * 2, 1.35, 0.3)); G.add(at(box(4, 0.1, 3, "#eeeadb", { out: false }), x0, 2.75, 0.3));
    // «отражение»: та же ванная за стеной
    G.add(at(floor(4, 3, tileTex("#c9c4b0", "#bdb8a2", "#a8a28a", 4, 3, 2)), x0, 0, -2.7)); G.add(at(box(4, 2.7, 0.1, "#e0dcc6", { map: tile, out: false }), x0, 1.35, -4.2)); for (const s of [-1, 1]) G.add(at(box(0.1, 2.7, 3, "#e0dcc6", { map: tile, out: false }), x0 + s * 2, 1.35, -2.7)); G.add(at(box(4, 0.1, 3, "#eeeadb", { out: false }), x0, 2.75, -2.7));
    ptl(G, "#fff1d8", 3, 6, x0, 2.4, -2.4);
    for (const [w, h, x, y] of [[1.46, 0.08, 0, 2.24], [1.46, 0.08, 0, 0.96], [0.08, 1.3, -0.69, 1.6], [0.08, 1.3, 0.69, 1.6]]) G.add(at(box(w, h, 0.08, "#a8a8a0"), x0 + x, y, -1.14));
    W.crack = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: ctex(256, 240, (g, Wd, H) => { g.fillStyle = "rgba(190,215,225,.16)"; g.fillRect(0, 0, Wd, H); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(190, 0); g.lineTo(170, 60); g.lineTo(195, 100); g.lineTo(150, 170); g.moveTo(170, 60); g.lineTo(130, 75); g.moveTo(195, 100); g.lineTo(240, 120); g.stroke(); g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.moveTo(20, 20); g.lineTo(90, 20); g.lineTo(25, 130); g.fill(); }) })); at(W.crack, x0, 1.6, -1.19); G.add(W.crack);
    G.add(at(box(1.3, 0.16, 0.5, "#eeeae0", { r: 0.06 }), x0, 0.84, -0.9)); G.add(at(rcyl(0.04, 0.04, 0.6, "#eeeae0"), x0, 0.45, -1.0)); G.add(at(rcyl(0.02, 0.02, 0.18, "#a9a9a0"), x0, 1.0, -1.08)); G.add(at(box(0.04, 0.03, 0.14, "#a9a9a0", { out: false }), x0, 1.08, -1.0));
    G.add(at(rcyl(0.04, 0.035, 0.12, "#d9d4c0"), x0 + 0.45, 0.98, -1.02)); G.add(at(rcyl(0.008, 0.008, 0.2, "#6a8a6a", { out: false }), x0 + 0.45, 1.08, -1.02, 0, 0, 0.2));
    ptl(G, "#fff1d8", 5, 6, x0, 2.4, 0.4);
  }
  // ================= МЭРИЯ СНАРУЖИ =================
  { const G = set("ext"), x0 = X.ext;
    W.skyDay = skyDome([[0, "#3d86e0"], [0.45, "#7ab8f0"], [0.65, "#b6dcff"], [1, "#eef4fa"]]); G.add(at(W.skyDay, x0, 0, 0));
    G.add(at(floor(200, 80, tileTex("#a9a49a", "#a19c92", "#8a857c", 4, 60, 24)), x0, 0, -20)); G.add(at(floor(200, 8, tileTex("#4f5158", "#4a4c53", "#404248", 2, 60, 3)), x0, 0.006, 4)); for (let x = -96; x < 100; x += 5) G.add(at(box(2.2, 0.01, 0.16, "#e9e6dc", { out: false }), x0 + x, 0.013, 4)); G.add(at(box(200, 0.12, 0.25, "#c9c9c2", { out: false }), x0, 0.06, -0.05));
    const fac = plasterTex("#ece4d2", 6, 3); G.add(at(box(26, 10, 6, "#ece4d2", { map: fac, r: 0.05 }), x0, 5, -11.2)); G.add(at(box(26.6, 0.5, 6.4, "#d9d0bc"), x0, 10.2, -11.2));
    for (let i = 0; i < 8; i++) { const x = -11.4 + i * 3.25; if (Math.abs(x) < 2.2) continue; for (const y of [2.2, 5.2, 8.0]) G.add(at(box(1.4, 1.8, 0.1, "#8fb0c8", { metal: 0.5, rough: 0.2 }), x0 + x, y, -8.15)); }
    for (const x of [-3.2, -1.9, 1.9, 3.2]) G.add(at(rcyl(0.26, 0.3, 6.5, "#f4efe4"), x0 + x, 3.7, -7.6));
    G.add(at(box(7.6, 0.4, 1.6, "#e2d8c4"), x0, 7.1, -7.6)); G.add(at(sign("АДМИНИСТРАЦИЯ ГОРОДА", "#2f5aa0", "#ffffff", 1024, 120, 6.2, 0.72, { size: 74 }), x0, 7.95, -7.9));
    { const em = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), new THREE.MeshStandardMaterial({ map: emblemTex(), transparent: true })); at(em, x0, 9.2, -7.95); G.add(em); }
    // стеклянные двери
    G.add(at(box(3.2, 3.1, 0.12, "#3a4a5a", { r: 0.02 }), x0, 2.0, -8.12)); for (const s of [-1, 1]) { G.add(at(box(1.45, 2.85, 0.05, "#8fb0c8", { metal: 0.5, rough: 0.12, opacity: 0.85 }), x0 + s * 0.76, 1.95, -8.05)); G.add(at(rcyl(0.02, 0.02, 0.6, "#c9c9c9"), x0 + s * 0.12, 1.75, -7.98)); }
    // площадка и ступени
    G.add(at(box(9, 0.45, 1.8, "#d9d2c2", { r: 0.02 }), x0, 0.225, -7.3)); for (let i = 0; i < 3; i++) G.add(at(box(9 + i * 0.6, 0.15 * (3 - i), 0.45, i % 2 ? "#cfc8b6" : "#d9d2c2", { r: 0.01 }), x0, 0.075 * (3 - i), -6.17 + i * 0.45));
    for (const x of [-5.6, 5.6]) G.add(at(fir(2.6), x0 + x, 0.45, -7.2));
    for (const x of [-9, 9]) { const l = new THREE.Group(); l.add(at(rcyl(0.07, 0.09, 4.2, "#2a2c34"), 0, 2.1, 0)); l.add(at(sph(0.22, "#f4f0e0", { emissive: "#fff6e0", ei: 0.4 }), 0, 4.3, 0)); at(l, x0 + x, 0, -0.6); G.add(l); }
    W.extCar = blackCar(); G.add(W.extCar);
  }
  return W;
}
