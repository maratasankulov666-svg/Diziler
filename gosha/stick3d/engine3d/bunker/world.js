// БУНКЕР: мир. Единицы — метры, пол y=0.
// ЗАЛ: x -8..8, z -16..6, потолок 4.4. Табло на задней стене (z=-16), гермодверь входа в передней (z=6, x -1.3..1.3).
// ШЛЮЗ: x 8..11.5, z -7..-1; окно в зал x=8, z -6.6..-2.6; внутренняя дверь x=8, z -1.95..-0.75; наружная дверь x=11.5, z -4.4..-3.0.
// ЛАБОРАТОРИЯ: x 8..11.5, z 0..6, тонированное окно на улицу x=11.5, z 0.6..5.4. Стена мониторов z=0.15 (смотрит в +z).
// УЛИЦА: x>11.5 тротуар до 15, дорога 15..23 вдоль z, дома напротив x>26.
import { THREE, box, sph, rcyl, at, grp, ctex, plane, textTex, tileTex, brickTex, plasterTex, glow, shaft, floor, skyDome, reseed, rnd, mk } from "../lib.js";
export const HALL = { x0: -8, x1: 8, z0: -16, z1: 6, h: 4.4 };
export const AIR = { x0: 8, x1: 11.5, z0: -7, z1: -1 };
export const LAB = { x0: 8, x1: 11.5, z0: 0, z1: 6 };
export const SCREEN = { x: 0, y: 2.75, z: -15.9, w: 5.2, h: 2.7 };

function wallTex(base, rx, ry, panel = true) { return ctex(512, 512, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(10,10,30,.07)"; g.fillRect(rnd() * W, rnd() * H, 3, 3); } if (panel) { g.strokeStyle = "rgba(10,10,30,.28)"; g.lineWidth = 4; for (let x = 0; x <= W; x += W / 2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.beginPath(); g.moveTo(0, H * 0.62); g.lineTo(W, H * 0.62); g.stroke(); g.fillStyle = "rgba(10,10,30,.18)"; g.fillRect(0, H * 0.62, W, H * 0.38); for (let x = W / 4; x < W; x += W / 2) for (const y of [H * 0.1, H * 0.52, H * 0.7, H * 0.94]) { g.fillStyle = "rgba(20,20,40,.45)"; g.beginPath(); g.arc(x - W / 4 + 14, y, 5, 0, 7); g.arc(x + W / 4 - 14, y, 5, 0, 7); g.fill(); } } }, rx, ry); }
function hazardTex(rx = 1, ry = 1) { return ctex(256, 64, (g, W, H) => { g.fillStyle = "#f2c230"; g.fillRect(0, 0, W, H); g.fillStyle = "#1c1a20"; for (let x = -H; x < W + H; x += 48) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + 24, H); g.lineTo(x + 24 + H, 0); g.lineTo(x + H, 0); g.fill(); } }, rx, ry); }
function signTex(text, bg, fg, w = 512, h = 128, size) { return textTex(text, bg, fg, w, h, { size: size ?? h * 0.48, border: "#1a1620", bw: 8 }); }
const basic = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: !!o.tr, fog: false, side: o.side ?? THREE.FrontSide, toneMapped: false });

export function buildWorld(scene) {
  reseed(31); const W = { hallLights: [], alarm: [], airLamps: [], cars: [], lampMeshes: [] };
  scene.fog = new THREE.Fog("#141220", 18, 60);
  // ---------------- небо + солнце (снаружи)
  W.sky = skyDome([[0, "#2f7fe0"], [0.45, "#5aa4f0"], [0.62, "#9fd0ff"], [0.75, "#d9eeff"], [1, "#f4f0e0"]]); scene.add(W.sky);
  W.hemi = new THREE.HemisphereLight("#b8c4ff", "#2a2430", 0.55); scene.add(W.hemi);
  const sun = W.sun = new THREE.DirectionalLight("#fff1d6", 2.6); sun.position.set(60, 70, 30); sun.target.position.set(18, 0, -2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 10, far: 200 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);
  const sd = new THREE.Mesh(new THREE.CircleGeometry(6, 40), new THREE.MeshBasicMaterial({ color: 0xfff8e0, fog: false })); sd.position.set(140, 120, 50); sd.lookAt(0, 0, 0); scene.add(sd); const sh = glow(0xfff2c0, 60, 0.7); sh.position.copy(sd.position); scene.add(sh); W.sunDisc = [sd, sh];
  // ---------------- ЗАЛ
  const H = HALL;
  const fl = floor(16, 22, tileTex("#5e6470", "#585e6a", "#3a3e48", 4, 8, 11)); at(fl, 0, 0, -5); scene.add(fl);
  for (const z of [-11.5, 1.5]) scene.add(at(box(14.6, 0.012, 0.14, "#e3b52c", { out: false }), 0, 0.006, z));
  for (const x of [-7.3, 7.3]) scene.add(at(box(0.14, 0.012, 13.2, "#e3b52c", { out: false }), x, 0.006, -5));
  const wt = wallTex("#6f7a6e", 4, 1); const wtB = wallTex("#6f7a6e", 3, 1);
  // задняя стена
  scene.add(at(mk(new THREE.BoxGeometry(16.4, H.h, 0.4), "#6f7a6e", { map: wtB, out: false }), 0, H.h / 2, H.z0 - 0.2));
  // передняя стена с проёмом входа (x -1.3..1.3, y 0..3)
  const front = new THREE.Group(); front.add(at(mk(new THREE.BoxGeometry(6.7, H.h, 0.5), "#6f7a6e", { map: wallTex("#6f7a6e", 1.5, 1), out: false }), -4.65, H.h / 2, 0), at(mk(new THREE.BoxGeometry(6.7, H.h, 0.5), "#6f7a6e", { map: wallTex("#6f7a6e", 1.5, 1), out: false }), 4.65, H.h / 2, 0), at(mk(new THREE.BoxGeometry(2.6, H.h - 3, 0.5), "#6f7a6e", { out: false }), 0, 3 + (H.h - 3) / 2, 0)); at(front, 0, 0, H.z1 + 0.25); scene.add(front);
  // рама входа с жёлто-чёрной разметкой
  const hz = hazardTex(1, 1); for (const s of [-1, 1]) scene.add(at(box(0.32, 3.2, 0.62, "#f2c230", { map: hazardTex(0.25, 3), r: 0.04 }), s * 1.46, 1.6, H.z1 + 0.25)); scene.add(at(box(3.24, 0.32, 0.62, "#f2c230", { map: hazardTex(3, 0.3), r: 0.04 }), 0, 3.16, H.z1 + 0.25));
  // гермодверь (сдвигается вдоль x: открыта x=2.75, закрыта x=0)
  const door = W.door = new THREE.Group(); door.add(box(2.7, 3.05, 0.32, "#7b8590", { r: 0.08, map: wallTex("#7b8590", 1, 1, false) })); for (const y of [0.7, 1.5, 2.3]) door.add(at(box(2.4, 0.16, 0.06, "#59626c", { r: 0.03 }), 0, y - 1.52, 0.18)); door.add(at(rcyl(0.24, 0.24, 0.1, "#c9a23a"), 0.85, 0, 0.2, 0, Math.PI / 2)); door.add(at(box(0.1, 0.55, 0.08, "#2b2e36"), 0.85, 0, 0.28)); door.add(at(plane(1.3, 0.34, hazardTex(2, 1)), 0, -1.2, 0.2)); at(door, 2.75, 1.53, H.z1 + 0.02); scene.add(door);
  // за входом — коридор с красным светом
  scene.add(at(box(3.2, 0.2, 7, "#3a3036", { out: false }), 0, -0.09, H.z1 + 4)); for (const s of [-1, 1]) scene.add(at(box(0.3, 3.6, 7, "#3a3036", { map: wallTex("#4a3a40", 2, 1), out: false }), s * 1.7, 1.8, H.z1 + 4)); scene.add(at(box(3.6, 0.3, 7, "#2a2228", { out: false }), 0, 3.4, H.z1 + 4)); scene.add(at(box(3.2, 3.6, 0.3, "#2a2228", { out: false }), 0, 1.8, H.z1 + 7.4));
  const cl = new THREE.PointLight("#ff3020", 18, 9, 1.6); at(cl, 0, 3.0, H.z1 + 3.5); scene.add(cl); W.corridorLight = cl; const cg = glow(0xff3020, 1.4, 0.9); at(cg, 0, 3.15, H.z1 + 3.5); scene.add(cg); scene.add(at(sph(0.14, "#ff4030", { emissive: "#ff2010", ei: 2 }), 0, 3.2, H.z1 + 3.5));
  // вывеска «УБЕЖИЩЕ №12» над входом (внутри зала)
  const sg = at(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.62), basic(signTex("УБЕЖИЩЕ №12", "#d9d2bd", "#1a1620", 640, 124))), 0, 3.72, H.z1 - 0.02); sg.rotation.y = Math.PI; scene.add(sg);
  // красные маяки по бокам входа
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.add(box(0.36, 0.1, 0.36, "#2b2e36", { r: 0.02 })); const bulb = mk(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 20), "#ff3a2a", { emissive: "#ff2010", ei: 0.2, opacity: 0.92 }); bulb.position.y = 0.17; g.add(bulb); const l = new THREE.PointLight("#ff2a1a", 0, 12, 1.4); l.position.set(0, 0.2, -0.4); g.add(l); const gl = glow(0xff3020, 2.2, 0); gl.position.y = 0.2; g.add(gl); at(g, s * 2.3, 3.35, H.z1 - 0.12); scene.add(g); W.alarm.push({ bulb, l, gl }); }
  // боковые стены: левая сплошная, правая с окном шлюза и дверью
  scene.add(at(mk(new THREE.BoxGeometry(0.4, H.h, 22.4), "#6f7a6e", { map: wallTex("#6f7a6e", 5, 1), out: false }), H.x0 - 0.2, H.h / 2, -5));
  { const sw = new THREE.Shape(); sw.moveTo(H.z0, 0); sw.lineTo(H.z1, 0); sw.lineTo(H.z1, H.h); sw.lineTo(H.z0, H.h); sw.closePath(); const hole = (z0, z1, y0, y1) => { const p = new THREE.Path(); p.moveTo(z0, y0); p.lineTo(z0, y1); p.lineTo(z1, y1); p.lineTo(z1, y0); p.closePath(); sw.holes.push(p); }; hole(-6.6, -2.6, 0.95, 2.75); hole(-1.95, -0.75, 0, 2.6);
    const geo = new THREE.ExtrudeGeometry(sw, { depth: 0.4, bevelEnabled: false }); const uv = geo.attributes.uv, pos = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 4.4, pos.getY(i) / 4.4);
    const t = wallTex("#6f7a6e", 1, 1); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.rotation.y = -Math.PI / 2; m.position.set(H.x1 + 0.4, 0, 0); m.receiveShadow = m.castShadow = true; scene.add(m); }
  // рама окна шлюза + стекло
  for (const [a, b, c, d] of [[-6.7, -2.5, 0.88, 0.14], [-6.7, -2.5, 2.82, 0.14]]) scene.add(at(box(0.5, d, b - a, "#2f343c", { r: 0.03 }), H.x1 + 0.2, c, (a + b) / 2));
  for (const z of [-6.68, -4.6, -2.52]) scene.add(at(box(0.5, 1.95, 0.12, "#2f343c", { r: 0.03 }), H.x1 + 0.2, 1.85, z));
  W.glass = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.8), new THREE.MeshStandardMaterial({ color: "#a8d8f0", transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.3, depthWrite: false })); at(W.glass, H.x1 + 0.2, 1.85, -4.6, Math.PI / 2); scene.add(W.glass);
  const gls = glow(0xcfe8ff, 0.9, 0.18); at(gls, H.x1 + 0.1, 2.4, -5.8); scene.add(gls);
  // внутренняя дверь шлюза (сдвигается вверх по y)
  W.innerDoor = at(box(0.16, 2.6, 1.2, "#7b8590", { r: 0.04 }), H.x1 + 0.2, 1.3, -1.35); scene.add(W.innerDoor);
  for (const s of [-1, 1]) scene.add(at(box(0.55, 2.7, 0.14, "#f2c230", { map: hazardTex(0.3, 3) }), H.x1 + 0.2, 1.35, -1.35 + s * 0.68));
  const as = at(new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.42), basic(signTex("ВНЕШНИЙ ШЛЮЗ", "#b8262f", "#ffffff", 512, 112))), H.x1 - 0.02, 3.2, -4.6, -Math.PI / 2); scene.add(as);
  // потолок, лампы, трубы
  scene.add(at(mk(new THREE.BoxGeometry(16.4, 0.3, 22.4), "#4a5048", { map: wallTex("#4a5048", 5, 7, false), out: false }), 0, H.h + 0.15, -5));
  const lampMat = new THREE.MeshBasicMaterial({ color: "#fff3d0", fog: false, toneMapped: false });
  for (const x of [-4.2, 0, 4.2]) for (const z of [-13, -8, -3, 2]) { const g = new THREE.Group(); g.add(box(1.5, 0.1, 0.36, "#3a3e46", { r: 0.02 })); const tb = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 0.2), lampMat); tb.position.y = -0.07; g.add(tb); W.lampMeshes.push(tb); const gl = glow(0xfff0c8, 1.6, 0.35); gl.position.y = -0.15; g.add(gl); W.lampMeshes.push(gl); at(g, x, H.h - 0.12, z); scene.add(g); }
  for (const [x, z] of [[-4.2, -11], [4.2, -11], [-4.2, -1], [4.2, -1], [0, -6]]) { const l = new THREE.PointLight("#ffe9c4", 9, 14, 1.3); at(l, x, H.h - 0.5, z); scene.add(l); W.hallLights.push(l); }
  const key = W.hallKey = new THREE.DirectionalLight("#ffe6c0", 0.9); key.position.set(3, 30, 8); key.target.position.set(0, 0, -6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 5, far: 50 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03; scene.add(key, key.target); W.hallLights.push(key);
  for (const x of [-6.8, -6.3, 6.6]) scene.add(at(rcyl(0.11, 0.11, 22, "#8a8f86", { r: 0.02 }), x, H.h - 0.35 - (x > 0 ? 0.1 : 0), -5, 0, Math.PI / 2));
  for (const z of [-14.5, -9.5, -4.5, 0.5]) scene.add(at(rcyl(0.09, 0.09, 15.6, "#a0583a", { r: 0.02 }), 0, H.h - 0.55, z, 0, 0, Math.PI / 2));
  for (const z of [-15.6]) for (const x of [-7.5, 7.5]) scene.add(at(rcyl(0.12, 0.12, 4.4, "#8a8f86"), x, 2.2, z));
  // ТАБЛО на задней стене
  const S = SCREEN; scene.add(at(box(S.w + 0.4, S.h + 0.4, 0.3, "#23262e", { r: 0.06 }), S.x, S.y, S.z - 0.1));
  W.screenCanvas = document.createElement("canvas"); W.screenCanvas.width = 1024; W.screenCanvas.height = 532; W.screenTex = new THREE.CanvasTexture(W.screenCanvas); W.screenTex.colorSpace = THREE.SRGBColorSpace; W.screenTex.anisotropy = 8;
  W.screen = at(new THREE.Mesh(new THREE.PlaneGeometry(S.w, S.h), basic(W.screenTex)), S.x, S.y, S.z + 0.07); scene.add(W.screen);
  W.screenGlow = glow(0x80ffd0, 7, 0.22); at(W.screenGlow, S.x, S.y, S.z + 0.5); scene.add(W.screenGlow); W.screenLight = new THREE.PointLight("#80ffd0", 6, 10, 1.4); at(W.screenLight, S.x, S.y, S.z + 1.2); scene.add(W.screenLight);
  scene.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.42), basic(signTex("СИСТЕМА «ОПЛОТ»", "#1c2a38", "#9fe8ff", 600, 84))), S.x, S.y + S.h / 2 + 0.48, S.z + 0.02));
  // плакаты
  const poster = (txt, bg, fg, x, y, z, ry) => scene.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), new THREE.MeshStandardMaterial({ map: ctex(220, 280, (g, Wd, Ht) => { g.fillStyle = bg; g.fillRect(0, 0, Wd, Ht); g.strokeStyle = "#1a1620"; g.lineWidth = 8; g.strokeRect(6, 6, Wd - 12, Ht - 12); g.fillStyle = fg; g.font = "900 30px Arial"; g.textAlign = "center"; txt.split("\n").forEach((l, i) => g.fillText(l, Wd / 2, 70 + i * 40)); g.beginPath(); g.arc(Wd / 2, 215, 32, 0, 7); g.fill(); }), roughness: 0.9 })), x, y, z, ry));
  poster("СОХРАНЯЙ\nСПОКОЙ-\nСТВИЕ", "#e8dcc0", "#b8262f", -7.78, 2.2, -12, Math.PI / 2); poster("ВОДА\n3 Л\nВ ДЕНЬ", "#cfe0e8", "#1f4a7a", -7.78, 2.2, -3, Math.PI / 2); poster("ПРОПУСК\nВСЕГДА\nПРИ СЕБЕ", "#e8e0b0", "#1a1620", 4.6, 2.3, -15.78, 0);
  // нары вдоль левой стены
  for (const z of [-13.5, -9.5, -5.5, -1.5]) { const g = new THREE.Group(); for (const y of [0.5, 1.6]) { g.add(at(box(0.95, 0.12, 2.1, "#5a6a8a", { r: 0.03 }), 0, y, 0)); g.add(at(box(0.85, 0.1, 1.95, "#c9c2b0", { r: 0.04 }), 0, y + 0.1, 0)); g.add(at(box(0.6, 0.12, 0.35, "#e8e3d8", { r: 0.05 }), 0, y + 0.2, -0.75)); } for (const [px, pz] of [[-0.45, -1.02], [0.45, -1.02], [-0.45, 1.02], [0.45, 1.02]]) g.add(at(box(0.07, 2.1, 0.07, "#3a4250", { r: 0.02 }), px, 1.05, pz)); at(g, -7.35, 0, z); scene.add(g); }
  // ящики, бочки, огнетушитель, шкафчики, стол командира с терминалом
  const crate = (x, z, s = 0.7, ry = 0) => scene.add(at(box(s, s, s, "#8a6a3e", { r: 0.03, map: ctex(128, 128, (g) => { g.fillStyle = "#8a6a3e"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#5a4224"; g.lineWidth = 10; g.strokeRect(5, 5, 118, 118); g.beginPath(); g.moveTo(5, 5); g.lineTo(123, 123); g.stroke(); }) }), x, s / 2, z, ry));
  crate(6.9, -14.9); crate(6.9, -14.15, 0.7, 0.2); crate(6.85, -14.55, 0.6); scene.children[scene.children.length - 1].position.y = 0.7 + 0.3;
  crate(-6.2, 4.9, 0.8); crate(-5.35, 5.1, 0.7, 0.3);
  for (const [x, z] of [[7.25, 3.0], [7.25, 3.8], [6.55, 3.4]]) scene.add(at(rcyl(0.34, 0.34, 1.0, "#2a6ab8", { r: 0.05 }), x, 0.5, z));
  scene.add(at(rcyl(0.12, 0.12, 0.6, "#c8262c"), -7.6, 0.9, 1.2)); scene.add(at(box(0.1, 0.1, 0.1, "#1d1418"), -7.6, 1.25, 1.2));
  for (let i = 0; i < 5; i++) scene.add(at(box(0.5, 2.0, 0.45, "#4a6a7a", { r: 0.03, map: ctex(64, 128, (g) => { g.fillStyle = "#4a6a7a"; g.fillRect(0, 0, 64, 128); g.fillStyle = "#2a3a44"; for (let y = 14; y < 40; y += 6) g.fillRect(14, y, 36, 3); g.fillRect(48, 60, 6, 16); }) }), 2.2 + i * 0.52, 1.0, -15.55));
  // стол командира с терминалом (слева у задней стены)
  W.term = { x: -5.4, z: -14.4 }; scene.add(at(box(2.2, 0.1, 0.9, "#5a5e66", { r: 0.02 }), -5.4, 0.92, -14.6)); for (const s of [-1, 1]) scene.add(at(box(0.1, 0.9, 0.8, "#3a3e46"), -5.4 + s * 1.0, 0.45, -14.6));
  W.termCanvas = document.createElement("canvas"); W.termCanvas.width = 512; W.termCanvas.height = 320; W.termTex = new THREE.CanvasTexture(W.termCanvas); W.termTex.colorSpace = THREE.SRGBColorSpace;
  scene.add(at(box(1.2, 0.8, 0.08, "#23262e", { r: 0.03 }), -5.4, 1.42, -14.85)); W.termScreen = at(new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.68), basic(W.termTex)), -5.4, 1.42, -14.8); scene.add(W.termScreen); scene.add(at(box(0.12, 0.45, 0.12, "#23262e"), -5.4, 1.12, -14.9)); scene.add(at(box(0.8, 0.04, 0.28, "#2b2e36", { r: 0.01 }), -5.4, 0.98, -14.35));
  // ---------------- ШЛЮЗ (x 8..11.5, z -7..-1)
  const A = AIR; const at2 = (o, ...a) => { scene.add(at(o, ...a)); return o; };
  at2(mk(new THREE.BoxGeometry(3.5, 0.1, 6), "#4a4e56", { map: tileTex("#4a4e56", "#454950", "#2a2e34", 4, 2, 3), out: false }), 9.75, -0.04, -4);
  at2(mk(new THREE.BoxGeometry(3.6, 0.3, 6.4), "#3a3e46", { out: false }), 9.75, 3.15, -4);
  at2(mk(new THREE.BoxGeometry(3.6, 3.2, 0.3), "#5e6670", { map: wallTex("#5e6670", 1, 1), out: false }), 9.75, 1.6, A.z0 - 0.15);
  at2(mk(new THREE.BoxGeometry(3.6, 3.2, 0.3), "#5e6670", { map: wallTex("#5e6670", 1, 1), out: false }), 9.75, 1.6, A.z1 + 0.15);
  // наружная стена шлюза с проёмом наружной двери (z -4.4..-3.0, y 0..2.6)
  for (const [z, w] of [[-5.7, 2.6], [-2.0, 2.0]]) at2(mk(new THREE.BoxGeometry(0.4, 3.2, w), "#5e6670", { map: wallTex("#5e6670", 0.6, 1), out: false }), A.x1 + 0.2, 1.6, z);
  at2(mk(new THREE.BoxGeometry(0.4, 0.6, 1.4), "#5e6670", { out: false }), A.x1 + 0.2, 2.9, -3.7);
  for (const s of [-1, 1]) at2(box(0.5, 2.7, 0.16, "#f2c230", { map: hazardTex(0.3, 3) }), A.x1 + 0.2, 1.35, -3.7 + s * 0.78);
  W.outerDoor = at2(box(0.2, 2.62, 1.42, "#8a929c", { r: 0.05, map: wallTex("#8a929c", 1, 1, false) }), A.x1 + 0.1, 1.31, -3.7);
  W.outerDoor.add(at(rcyl(0.2, 0.2, 0.08, "#c9a23a"), -0.12, 0.1, 0.3, 0, 0, Math.PI / 2));
  // красная лампа и табло отсчёта в шлюзе
  { const g = new THREE.Group(); g.add(box(0.3, 0.1, 0.3, "#2b2e36")); const bulb = mk(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 18), "#ff3a2a", { emissive: "#ff2010", ei: 0.2 }); bulb.position.y = -0.14; g.add(bulb); const l = new THREE.PointLight("#ff2a1a", 0, 7, 1.3); l.position.y = -0.4; g.add(l); const gl = glow(0xff3020, 1.6, 0); gl.position.y = -0.15; g.add(gl); at(g, 9.75, 3.0, -4.0); scene.add(g); W.airLamps.push({ bulb, l, gl }); }
  W.cdCanvas = document.createElement("canvas"); W.cdCanvas.width = 256; W.cdCanvas.height = 128; W.cdTex = new THREE.CanvasTexture(W.cdCanvas); W.cdTex.colorSpace = THREE.SRGBColorSpace;
  at2(box(0.12, 0.6, 1.1, "#1d1f26", { r: 0.03 }), A.x1 - 0.02, 2.5, -5.6); W.cdScreen = at2(new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), basic(W.cdTex)), A.x1 - 0.09, 2.5, -5.6, -Math.PI / 2);
  W.airLight = new THREE.PointLight("#ffe4c4", 5, 8, 1.3); at(W.airLight, 9.75, 2.8, -4); scene.add(W.airLight);
  for (const z of [-6.6, -1.4]) at2(box(0.6, 0.06, 0.25, "#3a3e46"), 9.75, 3.0 - 0.0, z);
  // вентиляционная решётка + шланги
  at2(box(0.05, 0.6, 0.9, "#3a3e46", { map: ctex(64, 64, (g) => { g.fillStyle = "#3a3e46"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#1a1c22"; for (let y = 6; y < 60; y += 9) g.fillRect(6, y, 52, 4); }) }), A.x1 - 0.02, 0.8, -6.0);
  // ---------------- ЛАБОРАТОРИЯ (x 8..11.5, z 0..6)
  const L = LAB;
  at2(mk(new THREE.BoxGeometry(3.5, 0.1, 6), "#3c3f48", { out: false }), 9.75, -0.04, 3); at2(mk(new THREE.BoxGeometry(3.6, 0.3, 6.4), "#2a2d34", { out: false }), 9.75, 3.15, 3);
  at2(mk(new THREE.BoxGeometry(3.6, 3.2, 0.3), "#3f4450", { out: false }), 9.75, 1.6, L.z1 + 0.15);
  // стена мониторов (z=0.32): 3x2 экрана с картинкой из зала
  W.feedRT = new THREE.WebGLRenderTarget(512, 384, { colorSpace: THREE.SRGBColorSpace }); W.monitors = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = 8.75 + i * 1.0, y = 1.45 + j * 0.72; at2(box(0.96, 0.66, 0.08, "#16181e", { r: 0.02 }), x, y, 0.36); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.58), new THREE.MeshBasicMaterial({ map: W.feedRT.texture, fog: false, toneMapped: false })); m.geometry.attributes.uv.array.forEach((v, k, arr) => { if (k % 2 === 0) arr[k] = (v + i) / 3; else arr[k] = (v + j) / 2; }); at2(m, x, y, 0.41); W.monitors.push(m); }
  // стол, клавиатуры, пульт с красной кнопкой
  at2(box(3.0, 0.08, 0.8, "#e8e8ec", { r: 0.02 }), 9.75, 0.9, 1.2); for (const x of [8.4, 11.1]) at2(box(0.08, 0.9, 0.7, "#9aa0aa"), x, 0.45, 1.2);
  at2(box(0.6, 0.03, 0.2, "#2b2e36", { r: 0.01 }), 9.2, 0.955, 1.3); at2(box(0.5, 1.0, 0.5, "#9aa0aa", { r: 0.03 }), 11.0, 0.5, 2.6); W.btnBase = at2(box(0.36, 0.1, 0.36, "#d9d2bd", { r: 0.03 }), 11.0, 1.05, 2.6);
  W.btn = at2(rcyl(0.1, 0.1, 0.07, "#e0261c", { emissive: "#ff2010", ei: 0.4 }), 11.0, 1.13, 2.6);
  at2(box(0.4, 0.02, 0.3, "#f4f1e6"), 9.95, 0.955, 1.35);
  W.labLight = new THREE.PointLight("#bfe0ff", 6, 7, 1.4); at(W.labLight, 9.75, 2.6, 2.5); scene.add(W.labLight);
  const ll = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.3), lampMat); at(ll, 9.75, 3.0, 2.5); scene.add(ll);
  // стулья
  for (const x of []) { const g = new THREE.Group(); g.add(at(box(0.5, 0.08, 0.5, "#2b2e36"), 0, 0.5, 0)); g.add(at(box(0.5, 0.6, 0.08, "#2b2e36"), 0, 0.85, 0.24)); g.add(at(rcyl(0.04, 0.04, 0.45, "#6a6e78"), 0, 0.25, 0)); at(g, x, 0, 2.1); scene.add(g); }
  // ---------------- ФАСАД снаружи (x=11.5..11.9): бетонное здание без вывесок, тонированное окно лаборатории
  { const fw = new THREE.Shape(); fw.moveTo(-22, 0); fw.lineTo(12, 0); fw.lineTo(12, 9); fw.lineTo(-22, 9); fw.closePath(); const hole = (z0, z1, y0, y1) => { const p = new THREE.Path(); p.moveTo(z0, y0); p.lineTo(z0, y1); p.lineTo(z1, y1); p.lineTo(z1, y0); p.closePath(); fw.holes.push(p); }; hole(-4.4, -3.0, 0, 2.6); hole(0.6, 5.4, 0.7, 2.9);
    const geo = new THREE.ExtrudeGeometry(fw, { depth: 0.4, bevelEnabled: false }); const uv = geo.attributes.uv, pos = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 6, pos.getY(i) / 6);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: wallTex("#b9b4a8", 1, 1), roughness: 0.95 })); m.rotation.y = -Math.PI / 2; m.position.set(A.x1 + 0.0, 0, 0); m.castShadow = m.receiveShadow = true; m.scale.z = -1; scene.add(m);
    // фасад обрезан: внутренние стены дома за ним (чтобы снаружи не просвечивал зал)
    W.tint = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.2), new THREE.MeshStandardMaterial({ color: "#1a2030", transparent: true, opacity: 0.72, roughness: 0.08, metalness: 0.6 })); at(W.tint, A.x1 + 0.42, 1.8, 3.0, Math.PI / 2); scene.add(W.tint);
    for (const z of [0.55, 3.0, 5.45]) at2(box(0.2, 2.3, 0.1, "#2a2d34"), A.x1 + 0.45, 1.8, z); for (const y of [0.66, 2.94]) at2(box(0.24, 0.1, 4.95, "#2a2d34"), A.x1 + 0.45, y, 3.0);
    // крыша и края здания
    at2(box(0.9, 0.4, 34.4, "#8f8a80", { r: 0.04 }), A.x1 + 0.4, 9.1, -5); for (let k = 0; k < 4; k++) at2(box(0.3, 1.3, 0.9, "#8f8a80"), A.x1 + 0.55, 6.2, -14 + k * 6);
    for (let k = 0; k < 5; k++) for (const y of [4.6, 7.2]) { const z = -18 + k * 6.2; if (z > -6 && z < 7 && y < 5) continue; at2(box(0.12, 1.2, 1.6, "#1c2232", { r: 0.02 }), A.x1 + 0.45, y, z); }
  }
  // ---------------- УЛИЦА
  at2(mk(new THREE.BoxGeometry(220, 0.2, 260), "#6a8a4a", { out: false }), 30, -0.12, 0);
  at2(mk(new THREE.BoxGeometry(3.6, 0.16, 120), "#b8b2a6", { map: tileTex("#b8b2a6", "#aaa49a", "#8a857c", 4, 2, 60), out: false }), 13.4, 0.0, 0);
  at2(box(0.25, 0.18, 120, "#d9d4c8", { out: false }), 15.2, 0.05, 0);
  at2(mk(new THREE.BoxGeometry(8, 0.1, 120), "#3a3d44", { out: false }), 19.3, 0.0, 0);
  for (let z = -58; z < 60; z += 4) at2(box(0.16, 0.012, 2, "#f2f0e6", { out: false }), 19.3, 0.06, z);
  at2(box(0.25, 0.18, 120, "#d9d4c8", { out: false }), 23.4, 0.05, 0); at2(mk(new THREE.BoxGeometry(3, 0.16, 120), "#b8b2a6", { out: false }), 25, 0.0, 0);
  // дома напротив
  const wt2 = (seed, c) => { reseed(seed); return ctex(256, 512, (g, Wd, Ht) => { g.fillStyle = c; g.fillRect(0, 0, Wd, Ht); for (let r = 0; r < 12; r++) for (let k = 0; k < 4; k++) { g.fillStyle = rnd() < 0.2 ? "#ffe8b0" : "#5a8ab8"; g.fillRect(k * 64 + 12, r * 42 + 10, 40, 26); g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(k * 64 + 12, r * 42 + 10, 40, 4); g.fillStyle = "#e8e2d2"; g.fillRect(k * 64 + 8, r * 42 + 36, 48, 4); } }); };
  const cols = ["#d8c49a", "#c99a7a", "#b8c4cc", "#e0d6c0", "#a8b49a"]; let zz = -60;
  while (zz < 60) { const w = 9 + rnd() * 7, h = 14 + rnd() * 20, c = cols[Math.floor(rnd() * 5)]; const t = wt2(Math.floor(zz * 7 + 300), c); t.repeat.set(Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 12))); const b = at2(box(10, h, w - 0.6, c, { r: 0.1, map: t, t: 0.04 }), 32, h / 2, zz + w / 2); b.castShadow = true; zz += w; }
  for (let zz2 = -40; zz2 < 40; zz2 += 12) { const w = 10, h = 16 + rnd() * 20; at2(box(12, h, w, cols[Math.floor(rnd() * 5)], { r: 0.1, map: wt2(zz2 + 900, "#cbbca0"), t: 0.04 }), 46, h / 2, zz2); }
  // деревья и фонари на тротуаре
  for (let z = -40; z < 40; z += 9) { const g = new THREE.Group(); g.add(at(rcyl(0.14, 0.18, 2.2, "#6a4a2a"), 0, 1.1, 0)); g.add(at(sph(1.25, "#4f9a3a", { seg: 18 }), 0, 2.9, 0)); g.add(at(sph(0.9, "#5fb044", { seg: 16 }), 0.5, 3.4, 0.3)); at(g, 24.9, 0, z + 2); scene.add(g); }
  for (let z = -38; z < 40; z += 13) { const g = new THREE.Group(); g.add(at(rcyl(0.07, 0.09, 4.6, "#4a4e58"), 0, 2.3, 0)); g.add(at(box(0.9, 0.12, 0.2, "#4a4e58"), -0.4, 4.6, 0)); at(g, 15.0, 0, z); scene.add(g); }
  scene.add(at(box(1.6, 0.45, 0.5, "#8a5a32", { r: 0.05 }), 13.9, 0.45, -9)); for (const s of [-1, 1]) scene.add(at(box(0.1, 0.42, 0.45, "#3a3e46"), 13.9 + s * 0.7, 0.2, -9));
  // машины (едут вдоль z)
  const carCols = ["#d63a2e", "#2e6ad6", "#f0c030", "#e8e8ec", "#3a9a5a"];
  for (let i = 0; i < 8; i++) { const g = new THREE.Group(), c = carCols[i % 5]; g.add(at(box(1.8, 0.7, 4.0, c, { r: 0.22 }), 0, 0.65, 0)); g.add(at(box(1.6, 0.6, 2.2, c, { r: 0.2 }), 0, 1.25, -0.2)); g.add(at(box(1.62, 0.42, 2.0, "#9fd0ff", { r: 0.12, rough: 0.2 }), 0, 1.27, -0.2)); for (const [wx, wz] of [[-0.9, 1.3], [0.9, 1.3], [-0.9, -1.3], [0.9, -1.3]]) g.add(at(rcyl(0.36, 0.36, 0.26, "#1d1d22", { r: 0.06 }), wx, 0.36, wz, 0, 0, Math.PI / 2)); scene.add(g); W.cars.push({ g, lane: i % 2 ? 17.3 : 21.3, dir: i % 2 ? 1 : -1, off: i * 15 + (i % 2) * 7, v: 8 + (i % 3) * 2 }); }
  return W;
}
