// «ПОСЛЕДНИЙ ЗВОНОК», серия 2 — мир. Метры, пол y=0. Площадки по x, видна только нужная.
// YARD x=0  двор панельки в сумерках: фасад z=-7 (подъезд x=0, козырёк), скамейка x -2.2 z -5.6 (лицом в +z), фонарь x 3, «жигули» x 5 z -1.5, детская площадка x<-5.
// KIT  x=40 кухня ночью: задняя стена z=-2.2 (окно x 40.3..41.5), стол x 39.4..40.6 z -1.6..-0.8 (верх y .75), табурет героя x 39.75 z -1.95.
import { THREE, box, sph, rcyl, at, ctex, tileTex, plasterTex, glow, floor, skyDome, reseed, rnd, holeWall } from "../lib.js";
import { blackCar } from "../chin/world.js";
export const FONT = "'Russo', 'Arial Black', Arial, sans-serif";
export const X = { yard: 0, kit: 40 };
export const TABLE_Y = 0.75, DOC = [40.05, TABLE_Y + 0.006, -1.05], JOUR = [40.42, TABLE_Y + 0.02, -1.12];
export const FOLDER_FLOOR = [-2.6, 0.01, -2.4];
const basic = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: !!o.tr, fog: o.fog ?? false, side: o.side ?? THREE.FrontSide, toneMapped: false, opacity: o.op ?? 1 });
const sign = (text, bg, fg, w, h, mw, mh, o = {}) => { const t = ctex(w, h, (g, W, H) => { if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, W, H, o.round ?? H * 0.12); g.fill(); } g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; const sz = o.size ?? H * 0.6; g.font = `${o.weight ?? 900} ${sz}px ${o.font ?? FONT}`; g.fillText(text, W / 2, H / 2); }); return new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7 })); };
// фасад девятиэтажки: панели, окна (часть горит), балконы
const panelTex = (seed) => { reseed(seed); return ctex(1024, 1024, (g, W, H) => { g.fillStyle = "#b9b4a8"; g.fillRect(0, 0, W, H); const cols = 8, rows = 9, cw = W / cols, rh = H / rows; g.strokeStyle = "rgba(60,55,50,.35)"; g.lineWidth = 3; for (let r = 0; r <= rows; r++) { g.beginPath(); g.moveTo(0, r * rh); g.lineTo(W, r * rh); g.stroke(); } for (let c = 0; c <= cols; c++) { g.beginPath(); g.moveTo(c * cw, 0); g.lineTo(c * cw, H); g.stroke(); }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * cw + cw * 0.25, y = r * rh + rh * 0.24; g.fillStyle = "#e6e2d8"; g.fillRect(x - 4, y - 4, cw * 0.5 + 8, rh * 0.5 + 8); const lit = rnd() < 0.42; g.fillStyle = lit ? (rnd() < 0.5 ? "#ffd27a" : "#ffe6a8") : "#2c3444"; g.fillRect(x, y, cw * 0.5, rh * 0.5); g.fillStyle = "#e6e2d8"; g.fillRect(x + cw * 0.24, y, 4, rh * 0.5); if (lit && rnd() < 0.5) { g.fillStyle = "rgba(160,60,40,.45)"; g.fillRect(x, y, cw * 0.12, rh * 0.5); } }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 4, 20 + rnd() * 80); } }); };
const grassTex = () => ctex(256, 256, (g, W, H) => { g.fillStyle = "#4a6a38"; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { g.fillStyle = ["#557a40", "#3f5c30", "#5f8448", "#6a5a3a"][i % 4]; g.fillRect(rnd() * W, rnd() * H, 2, 5); } }, 20, 4);
const asphaltTex = () => ctex(256, 256, (g, W, H) => { g.fillStyle = "#4a4b50"; g.fillRect(0, 0, W, H); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? "255,255,255" : "0,0,0"},${0.04 + rnd() * 0.06})`; g.fillRect(rnd() * W, rnd() * H, 2, 2); } g.strokeStyle = "rgba(20,20,24,.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(30, 0); g.lineTo(60, 90); g.lineTo(40, 180); g.stroke(); }, 12, 6);
function tree(h = 4.5, col = "#3f6a34") { const g = new THREE.Group(); g.add(at(rcyl(0.12, 0.18, h * 0.6, "#5a4636"), 0, h * 0.3, 0)); for (const [x, y, z, r] of [[0, 0.75, 0, 1.1], [0.6, 0.62, 0.2, 0.8], [-0.55, 0.66, -0.1, 0.85], [0.1, 0.9, 0.3, 0.75]]) g.add(at(sph(r * h / 4.5, col, { seg: 14 }), x * h / 4.5, y * h, z)); return g; }
function lada(col) { const c = new THREE.Group(); c.add(at(box(4.0, 0.6, 1.62, col, { r: 0.08, rough: 0.5 }), 0, 0.6, 0)); c.add(at(box(2.1, 0.55, 1.5, col, { r: 0.06, rough: 0.5 }), -0.25, 1.15, 0));
  for (const s of [-1, 1]) c.add(at(box(1.9, 0.4, 0.02, "#2a3446", { metal: 0.5, rough: 0.2, out: false }), -0.25, 1.17, s * 0.755)); c.add(at(box(0.03, 0.42, 1.36, "#2a3446", { metal: 0.5, out: false }), 0.82, 1.15, 0, 0, 0, 0.25)); c.add(at(box(0.03, 0.42, 1.36, "#2a3446", { metal: 0.5, out: false }), -1.31, 1.15, 0, 0, 0, -0.25));
  for (const [x, z] of [[1.3, 0.78], [1.3, -0.78], [-1.3, 0.78], [-1.3, -0.78]]) c.add(at(rcyl(0.3, 0.3, 0.2, "#111"), x, 0.3, z, 0, Math.PI / 2));
  for (const z of [-0.55, 0.55]) c.add(at(rcyl(0.09, 0.09, 0.04, "#e8e4d0", { out: false }), 2.01, 0.68, z, 0, 0, Math.PI / 2)); c.add(at(box(0.04, 0.1, 1.6, "#9a9aa2", { out: false }), 2.02, 0.42, 0)); return c; }

export async function buildWorld(scene) {
  reseed(23); const W = { sets: {} };
  scene.fog = new THREE.Fog("#20202a", 30, 120); W.hemi = new THREE.HemisphereLight("#fff0dd", "#6a5a4a", 0.7); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight("#fff1d6", 2.2); W.sun.castShadow = true; W.sun.shadow.mapSize.set(2048, 2048); Object.assign(W.sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 }); W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.04; scene.add(W.sun, W.sun.target);
  const set = (k) => { const g = new THREE.Group(); scene.add(g); W.sets[k] = g; return g; };
  const ptl = (G, col, i, d, x, y, z) => { const p = new THREE.PointLight(col, i, d, 1.4); p.position.set(x, y, z); G.add(p); return p; };

  // ================= ДВОР =================
  { const G = set("yard"), x0 = X.yard;
    W.sky = skyDome([[0, "#141a3a"], [0.4, "#2c3468"], [0.58, "#6a5a8a"], [0.7, "#d88a6a"], [1, "#f2b88a"]]); G.add(at(W.sky, x0, 0, 0));
    G.add(at(floor(120, 60, asphaltTex()), x0, 0, -10));
    G.add(at(box(60, 0.1, 1.6, "#a3a098", { out: false }), x0, 0.05, -6.2)); // отмостка/тротуар у дома (y .1)
    G.add(at(floor(10, 4, grassTex()), x0 - 7, 0.012, -3.6)); G.add(at(floor(10, 4, grassTex()), x0 + 9, 0.012, -3.8));
    for (const [x, w] of [[-7, 10], [9, 10]]) for (const z of [-5.6, -1.6]) G.add(at(box(w, 0.14, 0.12, "#d8d4c8", { out: false }), x0 + x, 0.07, z));
    // дом: два корпуса, подъезд
    for (const [x, s] of [[-10, 3], [10, 5]]) G.add(at(box(20, 27, 12, "#b9b4a8", { map: panelTex(s), r: 0.05 }), x0 + x, 13.5, -13));
    { const t = panelTex(9); t.repeat.set(1, 1); G.add(at(box(40, 0.4, 12.2, "#8a857a", { out: false }), x0, 27.2, -13)); }
    // подъезд: дверь, козырёк, табличка, лампа
    G.add(at(box(1.4, 2.3, 0.12, "#5a3a2a", { r: 0.02 }), x0, 1.15 + 0.1, -6.98)); G.add(at(box(0.6, 2.1, 0.04, "#6e4a34", { r: 0.02, out: false }), x0 - 0.33, 1.15 + 0.1, -6.9)); G.add(at(box(0.6, 2.1, 0.04, "#6e4a34", { r: 0.02, out: false }), x0 + 0.33, 1.15 + 0.1, -6.9));
    G.add(at(box(0.16, 0.24, 0.06, "#2a2c34", { out: false }), x0 + 0.85, 1.4, -6.92)); // домофон
    G.add(at(box(2.4, 0.12, 1.4, "#c8c2b4"), x0, 2.7, -6.3)); for (const s of [-1, 1]) G.add(at(rcyl(0.04, 0.04, 2.6, "#6a6a72"), x0 + s * 1.1, 1.35, -5.7));
    G.add(at(sign("ПОДЪЕЗД 2  кв. 37–72", "#2f5aa0", "#ffffff", 512, 96, 1.1, 0.2, { size: 46 }), x0, 2.5, -6.9));
    W.porchLamp = ptl(G, "#ffd48a", 9, 9, x0, 2.5, -6.0); G.add(at(sph(0.08, "#fff2c8", { emissive: "#ffe2a0", ei: 2 }), x0, 2.58, -6.3)); { const gl = glow(0xffd890, 1.4, 0.8); gl.position.set(x0, 2.55, -6.2); G.add(gl); }
    // граффити и объявления
    G.add(at(sign("ЗАЙМЫ 24/7  8-800-…", "#f4f0e4", "#c0302a", 512, 128, 0.5, 0.13, { size: 44 }), x0 - 1.0, 1.5, -6.9)); G.add(at(sign("ВОВА + ЛЕНА", null, "#3a8a5a", 512, 128, 1.6, 0.4, { size: 90, font: "Arial Black" }), x0 + 2.6, 0.9, -6.92));
    // скамейка у подъезда
    { const b = new THREE.Group(); b.add(at(box(1.8, 0.06, 0.42, "#7a4a2a", { r: 0.01 }), 0, 0.45, 0)); b.add(at(box(1.8, 0.4, 0.05, "#7a4a2a", { r: 0.01 }), 0, 0.72, -0.2)); for (const s of [-1, 1]) b.add(at(box(0.08, 0.45, 0.4, "#3a3a40"), s * 0.8, 0.225, 0)); at(b, x0 - 2.2, 0.1, -5.6); G.add(b); }
    { const u = new THREE.Group(); u.add(at(rcyl(0.22, 0.18, 0.6, "#3a5a3a"), 0, 0.3, 0)); at(u, x0 - 3.4, 0.1, -5.7); G.add(u); }
    // фонарь у дороги
    { const l = new THREE.Group(); l.add(at(rcyl(0.07, 0.09, 5.0, "#3a3c44"), 0, 2.5, 0)); l.add(at(box(0.8, 0.06, 0.08, "#3a3c44", { out: false }), -0.35, 4.95, 0)); l.add(at(box(0.34, 0.1, 0.2, "#3a3c44"), -0.7, 4.9, 0)); l.add(at(box(0.28, 0.03, 0.16, "#fff6c8", { emissive: "#ffe8a0", ei: 2, out: false }), -0.7, 4.84, 0)); at(l, x0 + 3.2, 0, -0.4); G.add(l); const gl = glow(0xffe0a0, 3.2, 0.7); gl.position.set(x0 + 2.5, 4.75, -0.4); G.add(gl); W.streetLamp = ptl(G, "#ffd890", 12, 14, x0 + 2.5, 4.5, -0.6); }
    // машины, деревья, площадка, гаражи
    { const c = lada("#c9c2a8"); at(c, x0 + 6.0, 0, -2.0, 0.08); G.add(c); const c2 = lada("#7a2a2a"); at(c2, x0 - 9.5, 0, -0.6, -0.05); G.add(c2); const c3 = blackCar(); at(c3, x0 + 12, 0, -1.8, 0.04); G.add(c3); }
    for (const [x, z, h] of [[-5.2, -4.2, 5.2], [7.8, -4.6, 6], [-12, -3.5, 5.6], [13, -4, 4.8], [-3, 6, 6], [5, 7, 5.5]]) G.add(at(tree(h, h > 5.5 ? "#3a6230" : "#456e38"), x0 + x, 0, z));
    { const sw = new THREE.Group(); for (const s of [-1, 1]) sw.add(at(rcyl(0.04, 0.04, 2.2, "#c0402a"), s * 0.9, 1.1, 0, 0, 0, s * 0.12)); sw.add(at(rcyl(0.04, 0.04, 2.0, "#c0402a"), 0, 2.15, 0, 0, 0, Math.PI / 2)); for (const s of [-1, 1]) sw.add(at(rcyl(0.008, 0.008, 1.5, "#888", { out: false }), s * 0.22, 1.4, 0)); sw.add(at(box(0.5, 0.04, 0.2, "#e9c24a"), 0, 0.64, 0)); at(sw, x0 - 8, 0, 1.5); G.add(sw); }
    for (let i = 0; i < 5; i++) G.add(at(box(3, 2.4, 5, ["#6a7a8a", "#8a6a4a", "#5a6a5a", "#7a7a80", "#8a5a5a"][i], { r: 0.03 }), x0 - 14 + i * 3.1, 1.2, 9));
    // мигалки полиции (за кадром справа): свет красный/синий
    W.copR = ptl(G, "#ff2a2a", 0, 18, x0 + 9, 1.6, 2.5); W.copB = ptl(G, "#2a5aff", 0, 18, x0 + 9, 1.6, 3.5);
    // папка Шныря (на земле после бегства)
    W.folderTex = ctex(256, 340, (g, Wd, H) => { g.fillStyle = "#c83a2a"; g.fillRect(0, 0, Wd, H); g.fillStyle = "#f4f0e4"; g.fillRect(20, 40, Wd - 40, 60); g.fillStyle = "#1d1f26"; g.font = "900 26px Russo"; g.textAlign = "center"; g.fillText("ЗАЙМ-ЭКСПРЕСС", Wd / 2, 80); g.fillStyle = "#f4f0e4"; g.fillRect(30, 140, Wd - 60, 160); g.fillStyle = "#9aa"; for (let i = 0; i < 6; i++) g.fillRect(46, 160 + i * 22, 140 - (i % 2) * 30, 8); });
  }
  // ================= КУХНЯ =================
  { const G = set("kit"), x0 = X.kit;
    G.add(at(floor(6, 5, tileTex("#c9b89a", "#b8a888", "#8a7a64", 6, 4, 4)), x0, 0, -0.5)); G.add(at(box(6, 0.1, 5, "#ece6d8", { out: false }), x0, 2.6, -0.5));
    const wp = ctex(256, 256, (g, Wd, H) => { g.fillStyle = "#d8cfa8"; g.fillRect(0, 0, Wd, H); g.fillStyle = "#c4b88c"; for (let y = 0; y < H; y += 32) for (let x = (y / 32 % 2) * 16; x < Wd; x += 32) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }, 4, 2);
    const tile = tileTex("#eef0ea", "#e2e6de", "#b8bcb4", 8, 4, 1);
    G.add(at(holeWall(6, 2.6, [[0.9, 0.95, 1.2, 1.25]], wp, 0xffffff, { tw: 2, th: 1 }), x0, 0, -2.2)); for (const s of [-1, 1]) G.add(at(box(0.1, 2.6, 5, "#d8cfa8", { map: wp, out: false }), x0 + s * 3, 1.3, -0.5));
    for (const [w, h, x, y] of [[1.32, 0.08, 0.9, 2.2], [1.32, 0.1, 0.9, 0.95], [0.07, 1.3, 0.27, 1.58], [0.07, 1.3, 1.53, 1.58], [0.06, 1.25, 0.9, 1.58]]) G.add(at(box(w, h, 0.12, "#efe9dd"), x0 + x, y, -2.18)); G.add(at(box(1.5, 0.05, 0.28, "#efe9dd"), x0 + 0.9, 0.92, -2.06));
    G.add(at(new THREE.Mesh(new THREE.PlaneGeometry(6, 4), basic(ctex(512, 340, (g, Wd, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#0c1430"); gr.addColorStop(1, "#24305a"); g.fillStyle = gr; g.fillRect(0, 0, Wd, H); for (let i = 0; i < 6; i++) { const bx = i * 90 - 10, by = 130 + (i % 3) * 30; g.fillStyle = "#151c34"; g.fillRect(bx, by, 80, H); for (let y = by + 10; y < H; y += 18) for (let x = bx + 8; x < bx + 72; x += 14) if (((x * 7 + y * 13) % 5) < 2) { g.fillStyle = "#ffd27a"; g.fillRect(x, y, 6, 9); } } }))), x0 + 0.9, 1.6, -4));
    // гарнитур: плита, мойка, шкафчики, холодильник «ЗИЛ»
    G.add(at(box(2.2, 0.85, 0.6, "#e8e2d0", { r: 0.02 }), x0 - 1.8, 0.425, -1.88)); G.add(at(box(2.24, 0.04, 0.64, "#8a7a64", { out: false }), x0 - 1.8, 0.87, -1.88)); G.add(at(box(0.62, 0.86, 0.58, "#f4f4f0", { r: 0.02 }), x0 - 2.2, 0.43, -1.86)); for (const [dx, dz] of [[-0.14, -0.12], [0.14, -0.12], [-0.14, 0.12], [0.14, 0.12]]) G.add(at(rcyl(0.08, 0.08, 0.02, "#2a2a2a", { out: false }), x0 - 2.2 + dx, 0.88, -1.86 + dz));
    G.add(at(box(2.2, 0.7, 0.36, "#e8e2d0", { r: 0.02 }), x0 - 1.8, 1.85, -2.0)); G.add(at(box(2.2, 0.6, 0.04, tile ? "#eef0ea" : "#eee", { map: tile, out: false }), x0 - 1.8, 1.2, -2.17));
    { const k = new THREE.Group(); k.add(at(rcyl(0.11, 0.13, 0.2, "#c0302a"), 0, 0.1, 0)); k.add(at(sph(0.04, "#c0302a"), 0, 0.22, 0)); k.add(at(rcyl(0.015, 0.025, 0.12, "#c0302a"), 0.14, 0.12, 0, 0, 0, -0.8)); at(k, x0 - 2.08, 0.89, -1.74); G.add(k); }
    { const z = new THREE.Group(); z.add(at(box(0.62, 1.6, 0.6, "#f4f4ee", { r: 0.08 }), 0, 0.8, 0)); z.add(at(box(0.04, 0.3, 0.04, "#c9c9c9", { out: false }), 0.24, 1.1, 0.31)); z.add(at(sign("ЗИЛ", null, "#b0b0b0", 256, 96, 0.16, 0.06, { size: 70 }), 0, 1.45, 0.305)); at(z, x0 + 2.55, 0, -1.6, -Math.PI / 2 + 0.25); G.add(z); }
    { const cl = ctex(256, 256, (g, Wd, H) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = "#222"; g.lineWidth = 10; g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(186, 150); g.stroke(); }); const m = new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), new THREE.MeshStandardMaterial({ map: cl })); at(m, x0 - 0.6, 2.0, -2.14); G.add(m); }
    // стол с клеёнкой, табуреты
    const oil = ctex(256, 256, (g, Wd, H) => { g.fillStyle = "#f2ece0"; g.fillRect(0, 0, Wd, H); g.strokeStyle = "#c0503a"; g.lineWidth = 6; for (let x = 0; x <= Wd; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(Wd, x); g.stroke(); } }, 2, 2);
    G.add(at(box(1.3, 0.04, 0.85, "#f2ece0", { map: oil, r: 0.01 }), x0, TABLE_Y - 0.02, -1.2)); for (const [dx, dz] of [[-0.58, -0.36], [0.58, -0.36], [-0.58, 0.36], [0.58, 0.36]]) G.add(at(box(0.05, TABLE_Y - 0.04, 0.05, "#8a6a4a"), x0 + dx, (TABLE_Y - 0.04) / 2, -1.2 + dz));
    for (const [dx, dz] of [[-0.25, -1.95], [0.95, -1.2]]) { const st = new THREE.Group(); st.add(at(box(0.36, 0.04, 0.36, "#8a5a3a", { r: 0.01 }), 0, 0.45, 0)); for (const [a, b] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) st.add(at(box(0.03, 0.44, 0.03, "#6a4a2a"), a, 0.22, b)); at(st, x0 + dx, 0, dz); G.add(st); }
    { const cup = new THREE.Group(); cup.add(at(rcyl(0.04, 0.035, 0.09, "#f4f4f0"), 0, 0.045, 0)); at(cup, x0 - 0.42, TABLE_Y, -1.0); G.add(cup); }
    // лампа с абажуром
    G.add(at(rcyl(0.005, 0.005, 0.6, "#333", { out: false }), x0, 2.3, -1.2)); { const sh = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#d8a040", side: THREE.DoubleSide, emissive: "#a86a20", emissiveIntensity: 0.6 })); at(sh, x0, 1.95, -1.2); G.add(sh); G.add(at(sph(0.06, "#fff6e0", { emissive: "#fff2d0", ei: 2 }), x0, 1.88, -1.2)); }
    W.kitLights = [ptl(G, "#ffd8a0", 6, 7, x0, 1.8, -1.2), ptl(G, "#8aa0d0", 1.2, 6, x0 + 0.9, 1.6, -2.6)];
    // договор (холст) и журнал на столе
    W.docC = document.createElement("canvas"); W.docC.width = 512; W.docC.height = 680; W.docTex = new THREE.CanvasTexture(W.docC); W.docTex.colorSpace = THREE.SRGBColorSpace;
    W.doc = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshStandardMaterial({ map: W.docTex, roughness: 0.8 })); at(W.doc, DOC[0], DOC[1], DOC[2], 0, -Math.PI / 2, -0.12); G.add(W.doc);
    W.jourTex = ctex(512, 360, (g, Wd, H) => { g.fillStyle = "#f6f3ea"; g.fillRect(0, 0, Wd, H); g.strokeStyle = "#9ab"; g.lineWidth = 2; for (let y = 60; y < H; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(Wd, y); g.stroke(); } g.beginPath(); g.moveTo(170, 0); g.lineTo(170, H); g.stroke(); g.fillStyle = "#1d1f26"; g.font = "900 26px Russo"; g.fillText("ЖУРНАЛ 9 «Б» · История", 20, 40); g.font = "700 22px Arial"; ["Тема: Смутное время", "Тема: Реформы Петра", "Тема: 1812 год"].forEach((s, i) => g.fillText(s, 186, 88 + i * 68)); g.strokeStyle = "#1a3aa0"; g.lineWidth = 4; g.lineCap = "round"; for (let i = 0; i < 3; i++) { const y = 120 + i * 68; g.font = "italic 700 30px Caveat"; g.fillStyle = "#1a3aa0"; g.fillText("Тихонов", 330, y); g.beginPath(); g.moveTo(326, y + 6); g.lineTo(450, y + 4); g.stroke(); } });
    W.jour = new THREE.Group(); W.jour.add(at(box(0.3, 0.02, 0.22, "#2f5a8a", { r: 0.005 }), 0, -0.01, 0)); { const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.2), new THREE.MeshStandardMaterial({ map: W.jourTex, roughness: 0.8 })); at(pg, 0, 0.002, 0, 0, -Math.PI / 2); W.jour.add(pg); } at(W.jour, JOUR[0], JOUR[1], JOUR[2], 0.18); G.add(W.jour);
  }
  return W;
}
