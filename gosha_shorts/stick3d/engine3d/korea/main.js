// КОРЕЯ — движок кадра. Персонажи — 2D-риг на билбордах; руки дотягиваются до реальных 3D-точек (IK по проекции цели на плоскость спрайта).
// Детерминировано: нет Math.random/Date.now в отрисовке, нет тряски/«дыхания» камеры, нет размытия на склейках.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildCharacter } from "../rig/char.js";
import { GAITS, gaitPose, idlePose, clamp, lerp } from "../rig/motion.js";
import { crowdPerson } from "../bunker/cast.js";
import { MAIN } from "./cast.js";
import { facePose, sitPose, armTo } from "./acting.js";
import { initShots, frameState, FPS, ACTS, PEDS } from "./shots.js";
import { box, sph, rcyl, at, ctex, textTex, mk } from "../lib.js";

await document.fonts.load("900 40px KR", "사死F"); await document.fonts.ready;
const { buildWorld, CAR_PANEL, CALL_BTN, LOBBY, ROOM, KR } = await import("./world.js");
const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const W = 720, H = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(50, W / H, 0.03, 600); scene.background = new THREE.Color("#9fd0ff");
const WD = await buildWorld(scene);
const data = { words: await (await fetch("/korea/data/words.json")).json(), lines: await (await fetch("/korea/data/lines.json")).json() };
const TL = initShots(data); const NF = TL.NF;

// ---------------- актёры
function spriteBox(P) { const Wd = P.headW; const probe = buildCharacter({ ...P, mood: "smile" }, "pr"); return { Bs: Math.max((-probe.top + 0.9 * Wd) * 1.2, 3.6 * Wd), yBot: 0.18 * Wd }; }
function makeActor(name, P, px) {
  const { Bs, yBot } = spriteBox(P); const canvas = document.createElement("canvas"); canvas.width = canvas.height = px; const ctx = canvas.getContext("2d"); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(Bs * K, Bs * K), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, fog: false })); mesh.position.y = (Bs / 2 - yBot) * K + 0.035;
  const g = new THREE.Group(); g.add(mesh); scene.add(g);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x1a1020, transparent: true, opacity: 0.3, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const img = new Image(); let last = "";
  return { name, P, g, mesh, shadow, Bs, hands: null, async draw(Pfull) {
    const r = buildCharacter({ ...Pfull, noShadow: true }, "a");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
    if (svg !== last) { img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); ctx.clearRect(0, 0, px, px); ctx.drawImage(img, 0, 0, px, px); tex.needsUpdate = true; last = svg; }
    this.hands = r.hands; this.r = r; return r; } };
}
const ACT = {}; const PX = { hero: 1400, guard: 1200, teacher: 1200, friend: 1024, nurse: 900, granny: 900 };
for (const [k, P] of Object.entries(MAIN)) ACT[k] = makeActor(k, P, PX[k] || 900);
for (const i of PEDS) { const P = { ...crowdPerson(300 + i * 17), legK: 0.51 }; ACT["ped" + i] = makeActor("ped" + i, P, 512); }

// ---------------- реквизит
const PROP = {};
{ // телефон с чатом
  const t = ctex(256, 512, (g, Wd, Hh) => { g.fillStyle = "#14161c"; g.beginPath(); g.roundRect(0, 0, Wd, Hh, 34); g.fill(); g.fillStyle = "#eef3f8"; g.beginPath(); g.roundRect(12, 22, Wd - 24, Hh - 44, 22); g.fill(); g.fillStyle = "#3a8a6a"; g.fillRect(12, 22, Wd - 24, 70); g.fillStyle = "#fff"; g.font = "700 30px Arial"; g.textAlign = "left"; g.fillText("Минхо", 70, 68); g.beginPath(); g.arc(42, 57, 20, 0, 7); g.fillStyle = "#f2c230"; g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(24, 130, 200, 64, 18); g.fill(); g.fillStyle = "#1d1f26"; g.font = "600 24px Arial"; g.fillText("Привет! Жду :)", 38, 170); g.fillStyle = "#fff3a0"; g.beginPath(); g.roundRect(24, 214, 210, 110, 18); g.fill(); g.fillStyle = "#1d1f26"; g.font = "800 27px Arial"; g.fillText("Живу на", 38, 254); g.fillStyle = "#c8352c"; g.font = "900 34px Arial"; g.fillText("4 этаже!", 38, 298); });
  t.colorSpace = THREE.SRGBColorSpace; PROP.phone = new THREE.Group(); PROP.phone.add(box(0.085, 0.17, 0.012, "#14161c", { r: 0.008, out: false })); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.083, 0.166), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true })); sc.position.z = 0.0065; PROP.phone.add(sc); scene.add(PROP.phone); }
{ // чемодан на колёсах: pivot у колёс, ручка-телескоп вверх
  const s = new THREE.Group(); const body = box(0.36, 0.52, 0.22, "#3a6aa8", { r: 0.05 }); body.position.y = 0.32; s.add(body); for (const y of [0.2, 0.44]) s.add(at(box(0.37, 0.03, 0.225, "#2a4a7a", { out: false }), 0, y, 0)); for (const x of [-0.13, 0.13]) s.add(at(rcyl(0.035, 0.035, 0.03, "#1d1f26"), x, 0.035, 0.1, 0, 0, Math.PI / 2)); for (const x of [-0.06, 0.06]) s.add(at(rcyl(0.009, 0.009, 0.42, "#9a9ca4", { out: false }), x, 0.79, -0.06)); s.add(at(box(0.16, 0.035, 0.035, "#1d1f26", { r: 0.01 }), 0, 1.0, -0.06)); s.add(at(box(0.12, 0.1, 0.01, "#f2c230", { out: false }), 0.08, 0.45, 0.115)); PROP.suit = s; scene.add(s); }
PROP.pointer = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.011, 1, 8), new THREE.MeshStandardMaterial({ color: "#8a5a2a" })); scene.add(PROP.pointer); PROP.ptip = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), new THREE.MeshStandardMaterial({ color: "#d8302a" })); scene.add(PROP.ptip);
{ // кресло-каталка (смотрит в +x): сиденье h 0.32 (под рост рига), ручки сзади
  const c = new THREE.Group(); c.add(at(box(0.42, 0.05, 0.44, "#2a3a5a", { r: 0.02 }), 0, 0.32, 0)); c.add(at(box(0.05, 0.42, 0.44, "#2a3a5a", { r: 0.02 }), -0.22, 0.55, 0)); for (const s of [-1, 1]) { c.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 10, 32), new THREE.MeshStandardMaterial({ color: "#1d1f26" })), -0.06, 0.27, s * 0.26)); c.add(at(rcyl(0.012, 0.012, 0.5, "#b9bcc4"), -0.06, 0.27, s * 0.26, 0, Math.PI / 2)); c.add(at(rcyl(0.06, 0.06, 0.03, "#1d1f26"), 0.26, 0.06, s * 0.18, 0, Math.PI / 2)); c.add(at(box(0.36, 0.025, 0.025, "#b9bcc4", { out: false }), -0.04, 0.48, s * 0.23)); c.add(at(box(0.025, 0.5, 0.025, "#b9bcc4", { out: false }), -0.25, 0.55, s * 0.22)); c.add(at(box(0.12, 0.03, 0.03, "#1d1f26", { out: false }), -0.31, 0.8, s * 0.22)); }
  c.add(at(box(0.14, 0.02, 0.36, "#b9bcc4", { out: false }), 0.28, 0.16, 0)); PROP.chair = c; scene.add(c); PROP.chairHandles = [new THREE.Vector3(-0.36, 0.8, 0.22), new THREE.Vector3(-0.36, 0.8, -0.22)]; }
{ // 3D-рука для макро панели: плечо-локоть-кисть (чёрные «палочки», как у рига)
  const m = new THREE.MeshStandardMaterial({ color: "#1d1418", roughness: 0.6 }); PROP.arm = { a: new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 10), m), b: new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 10), m), el: new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), m), hand: new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), m) }; Object.values(PROP.arm).forEach((o) => scene.add(o));
  PROP.label = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.09), new THREE.MeshBasicMaterial({ map: textTex("F = FOUR", "#fff3a0", "#c8352c", 512, 176, { size: 110, border: "#c8352c", bw: 12, round: 30 }), transparent: true, toneMapped: false })); at(PROP.label, CAR_PANEL.x - 0.004, 1.42, CAR_PANEL.z - 0.17, -Math.PI / 2); scene.add(PROP.label); }
{ const qt = textTex("?", null, "#ffd23a", 128, 128, { size: 120 }); PROP.q = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), new THREE.MeshBasicMaterial({ map: qt, transparent: true, toneMapped: false, depthTest: false })); m.renderOrder = 5; scene.add(m); return m; }); }
const seg = (mesh, a, b) => { const d = b.clone().sub(a), L = d.length(); mesh.position.copy(a).add(b).multiplyScalar(0.5); mesh.scale.set(1, L, 1); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };

// ---------------- доска
const BOARD = WD.BOARD; const bxy = (cx, cy) => [BOARD.x - BOARD.w / 2 + (cx / 1024) * BOARD.w, BOARD.y + BOARD.h / 2 - (cy / 512) * BOARD.h, BOARD.z];
const BOARD_PTS = { sa: bxy(560, 300), death: bxy(330, 300), four: bxy(330, 300) };
let boardLast = "";
function drawBoard(mode) { if (mode === boardLast) return; boardLast = mode; const g = WD.boardCanvas.getContext("2d"); g.fillStyle = "#2f5a44"; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + (i % 5) * 0.008})`; g.fillRect((i * 173) % 1024, (i * 97) % 512, 80 + (i % 7) * 20, 3); }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f4f4ee"; const T = (txt, x, y, sz, col = "#f4f4ee", font = KR) => { g.fillStyle = col; g.font = `900 ${sz}px ${font}`; g.fillText(txt, x, y); };
  if (mode === "blank") { T("4 ?", 560, 280, 200, "#ffd8d0"); }
  if (mode === "sa") { T("4", 340, 300, 200, "#ff8a7a"); T("=", 450, 300, 120); T("사", 570, 300, 190, "#fff3a0"); T("[са]", 800, 300, 96, "#d8f4e8", "Arial Black, Arial"); }
  if (mode === "death") { T("死", 340, 300, 190, "#d8c8ff"); T("=", 450, 300, 120); T("사", 570, 300, 190, "#fff3a0"); T("смерть", 820, 300, 80, "#ffb0b0", "Arial Black, Arial"); T("4 = 사 = 死", 600, 100, 70, "#d8f4e8"); }
  if (mode === "four") { T("4", 340, 300, 200, "#ff8a7a"); g.strokeStyle = "#ff5a4a"; g.lineWidth = 16; g.beginPath(); g.moveTo(260, 400); g.lineTo(420, 190); g.stroke(); T("→", 520, 300, 140); T("F", 660, 300, 200, "#fff3a0"); T("four", 860, 300, 100, "#d8f4e8", "Arial Black, Arial"); }
  WD.boardTex.needsUpdate = true; }
function drawInd(txt) { const g = WD.indCanvas.getContext("2d"); g.fillStyle = "#0e1014"; g.fillRect(0, 0, 256, 96); g.fillStyle = "#ff7a2a"; g.font = "900 70px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 128, 52); WD.indTex.needsUpdate = true; }
drawInd("▲ 1");

// ---------------- пост-обработка
const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 6, aperture: 0.0001, maxblur: 0.01 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.1 }, vig: { value: 0.36 }, tint: { value: new THREE.Vector3(1, 1, 1) } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig;uniform vec3 tint;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat)*tint;col=(col-.5)*1.05+.5;vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*1.8;gl_FragColor=vec4(col,1.);}" }); composer.addPass(grade);

// ---------------- рука к 3D-точке
const tmpV = new THREE.Vector3(); const warned = new Set();
function worldToSvg(a, Pw) { a.g.updateMatrixWorld(true); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(a.g.quaternion); const dir = Pw.clone().sub(camera.position); const den = dir.dot(n); let Q = Pw.clone(); if (Math.abs(den) > 1e-6) { const tt = a.g.position.clone().sub(camera.position).dot(n) / den; Q = camera.position.clone().add(dir.multiplyScalar(tt)); } const L = a.g.worldToLocal(Q); return [L.x / K, -(L.y - 0.035) / K]; }
function handW(a, hand) { a.g.updateMatrixWorld(true); return a.g.localToWorld(new THREE.Vector3(hand[0] * K, -hand[1] * K + 0.035, 0.01)); }
// решаем: какое смещение кисти (в W от плеча) даёт нужную точку SVG — по трём пробным сборкам (преобразование аффинное)
function solveArm(a, Pfull, key, svgT) { const Wd = a.P.headW; const probe = (h) => buildCharacter({ ...Pfull, pose: { ...Pfull.pose, arms: { ...Pfull.pose.arms, [key]: { e: [h[0] / 2, h[1] / 2], h, hr: 1.5 } } } }, "p").hands[key];
  const o0 = probe([0, 0]), ox = probe([1, 0]), oy = probe([0, 1]); const ax = ox[0] - o0[0], ay = ox[1] - o0[1], bx = oy[0] - o0[0], by = oy[1] - o0[1]; const dx = svgT[0] - o0[0], dy = svgT[1] - o0[1]; const det = ax * by - ay * bx; return [(dx * by - dy * bx) / det, (ax * dy - ay * dx) / det]; }
function reachArm(a, Pfull, key, target, k, t, over = false) { const side = key === "L" ? -1 : 1; const rest = Pfull.pose.arms[key]; const hT = solveArm(a, Pfull, key, worldToSvg(a, target)); const hh = [lerp(rest.h[0], hT[0], k), lerp(rest.h[1], hT[1], k)]; const ik = armTo(hh[0], hh[1], side);
  if (ik.reach > 1.03 && k > 0.5 && !over) { const id = a.name + key + Math.round(t); if (!warned.has(id)) { warned.add(id); console.error(`[REACH] ${a.name}.${key} t=${t.toFixed(2)} reach=${ik.reach.toFixed(2)}`); } }
  Pfull.pose.arms = { ...Pfull.pose.arms, [key]: { e: ik.e, h: ik.h, front: true, hr: 1.5 } }; }
const shoulderW = (s, P) => new THREE.Vector3(s.x, (s.y || 0) + (P.leg + 0.06 * P.headW + P.torsoH * 0.8) * K - (s.sit ? (P.leg * 0.55) * K : 0), s.z);
const dirMem = {};
function faceFromScreen(name, s, base) { const fx = camera.getWorldDirection(tmpV); const rx = -fx.z, rz = fx.x, L = Math.hypot(rx, rz) || 1; const d = ((s.vx || 0) * rx + (s.vz || 0) * rz) / L; if (Math.abs(d) > 0.15) dirMem[name] = Math.sign(d); return (dirMem[name] ?? 1) * Math.abs(base ?? 0.7); }

window.renderFrame = async (f) => {
  const S = frameState(f), t = S.t; const cam = window.__cam || S.cam;
  camera.position.set(...cam.pos); camera.lookAt(...cam.look); camera.fov = cam.fov; camera.updateProjectionMatrix();
  // площадки и свет
  for (const [k, g] of Object.entries(WD.sets)) g.visible = (k === S.loc) || (k === "stair" && S.loc === "corr");
  WD.stairFront.visible = cam.pos[2] < 1.2; const out = S.loc === "ext"; WD.hemi.intensity = out ? 1.0 : 0.62; WD.hemi.color.set(out ? "#d8e6ff" : "#fff0dd"); WD.hemi.groundColor.set(out ? "#6a5a4a" : "#7a6a5a");
  scene.background.set(out ? "#9fd0ff" : "#20202a"); scene.fog.color.set(out ? "#cfe0f0" : "#20202a"); scene.fog.near = out ? 60 : 30; scene.fog.far = out ? 240 : 90;
  WD.sun.intensity = 2.6 * (1 - 0.35 * (S.dusk || 0)); WD.sun.color.set("#fff1d6").lerp(new THREE.Color("#ffb070"), S.dusk || 0);
  // табличка 4 → F, свечение
  WD.plate4.rotation.y = Math.PI * (S.plateFlip ?? 0); WD.plate4Glow.material.opacity = 0.9 * Math.max(S.plateGlow || 0, Math.sin(Math.PI * clamp(((S.plateFlip ?? 0) - 0.2) / 0.8)) * ((S.plateFlip ?? 0) < 1 ? 1 : 0));
  for (const c of WD.cars) { const x = ((c.off + t * c.v) % 120) - 60; c.g.position.set(c.dir * x, 0, c.lane); c.g.rotation.y = c.dir > 0 ? 0 : Math.PI; }
  // лифт, часы
  const lo = S.liftOpen ?? 0; WD.liftL.position.x = LOBBY.x - 0.275 - 0.54 * lo; WD.liftR.position.x = LOBBY.x + 0.275 + 0.54 * lo;
  const sec = Math.floor(t) + 14, mi = 42 + sec / 60; for (const [hs, set] of [[WD.clockHands, 1], [WD.roomHands, 1]]) { hs[0].rotation.z = -((10 + mi / 60) / 12) * Math.PI * 2; hs[1].rotation.z = -(mi / 60) * Math.PI * 2; hs[2].rotation.z = -(sec / 60) * Math.PI * 2; }
  // класс
  if (S.loc === "room") { drawBoard(S.board || "blank"); const sp = S.spin4 ? t * 1.1 : 0; WD.big4.rotation.y = Math.sin(sp) * 0.5; WD.big4.position.y = WD.big4Home.y + 0.04 * Math.sin(t * 2.0); WD.tomb.position.y = -1.7 * (1 - (S.tomb || 0)); WD.tomb.visible = (S.tomb || 0) > 0.01; WD.tombLight.intensity = 14 * (S.spooky || 0); const b = S.ban || 0; WD.ban.visible = b > 0.01; WD.ban.scale.setScalar(0.3 + 0.7 * b + 0.06 * Math.sin(Math.PI * b)); WD.ban.position.y = WD.big4.position.y; WD.ban.rotation.y = WD.big4.rotation.y; }
  // коридор
  WD.door4.visible = !!S.door4; WD.door4Light.intensity = S.door4 ? 9 * (0.75 + 0.25 * Math.sin(t * 7) * Math.sin(t * 2.3)) : 0; WD.fGlow.material.opacity = 0.9 * (S.fGlow || 0);
  const fd2 = WD.friendDoor.d.userData.leaf; fd2.rotation.y = -1.55 * (S.friendDoor || 0);
  // макро панели
  const M = S.macro; for (const [k2, b] of Object.entries(WD.carBtns)) { const on = !!(M && M.lit[k2]); b.m.material.map = on ? b.on : b.off; b.gl.material.opacity = on ? 0.55 : 0; if (M && M.press && k2 === "F") b.m.position.x = CAR_PANEL.x - 0.002 + 0.0025 * M.press; else b.m.position.x = CAR_PANEL.x - 0.002; }
  Object.values(PROP.arm).forEach((o) => (o.visible = !!M)); PROP.label.visible = !!(M && M.label > 0.01); if (PROP.label.visible) { PROP.label.material.opacity = M.label; PROP.label.scale.setScalar(0.85 + 0.15 * M.label); }
  if (M) { const ys = CAR_PANEL.ys; const btn = (k2) => new THREE.Vector3(CAR_PANEL.x, ys[k2], CAR_PANEL.z); let tip; if (M.hunt != null) tip = new THREE.Vector3(CAR_PANEL.x - 0.07, lerp(ys["3"], ys["5"], 0.5 + 0.5 * M.hunt), CAR_PANEL.z - 0.01); else { const a0 = btn(M.from), a1 = btn(M.to); tip = a0.lerp(a1, M.k); tip.x -= 0.035 - 0.012 * (M.press || 0) - 0.0; if (S.macro === "count") tip.x -= 0.0; } tip.x = Math.min(tip.x, CAR_PANEL.x - 0.02);
    const sh = new THREE.Vector3(LOBBY.x + 0.25, 0.92, -6.25); const d = tip.distanceTo(sh), L1 = 0.33, L2 = 0.33; const mid = sh.clone().lerp(tip, 0.5); const hgt = Math.sqrt(Math.max(0, L1 * L1 - (d / 2) * (d / 2))); const el = mid.add(new THREE.Vector3(0, -1, 0.3).normalize().multiplyScalar(hgt)); seg(PROP.arm.a, sh, el); seg(PROP.arm.b, el, tip); PROP.arm.el.position.copy(el); PROP.arm.hand.position.copy(tip); }
  // ---------------- актёры
  const tint = S.loc === "ext" ? [1, 1, 1] : S.loc === "room" ? [1, 0.97, 0.92] : S.loc === "lobby" ? [1, 0.98, 0.94] : [0.98, 0.98, 0.96]; const sp = S.spooky || 0; const tn = [lerp(tint[0], 0.78, sp), lerp(tint[1], 0.68, sp), lerp(tint[2], 1.0, sp)];
  let callPress = 0; PROP.phone.visible = PROP.suit.visible = PROP.pointer.visible = PROP.ptip.visible = PROP.chair.visible = false; PROP.q.forEach((m) => (m.visible = false));
  for (const [k, a] of Object.entries(ACT)) {
    const s = S.actors[k]; const vis = !!s && (k.startsWith("ped") ? S.loc === "ext" : true); a.g.visible = a.shadow.visible = vis; if (!vis) continue;
    const y0 = (s.y ?? (S.loc === "ext" ? 0.14 : 0)) + (s.inChair ? 0.11 : 0) + (k === "guard" ? 0.47 : 0);
    a.g.position.set(s.x, y0, s.z); a.g.rotation.y = Math.atan2(camera.position.x - s.x, camera.position.z - s.z);
    const walking = s.gait && s.vW > 0.25; const face = walking ? faceFromScreen(k, s, s.face) : (s.face ?? 0); const fp = facePose(face);
    let pose = walking ? gaitPose(a.P, GAITS[s.gait], s.gu, s.vW, fp.fd, 0.35 + 0.65 * Math.abs(face), 1) : idlePose(a.P, t * 0.8 + k.length * 0.7, fp.fd);
    if (s.sit) pose = sitPose(a.P, pose, fp.fd);
    pose = { ...pose, hox: fp.pose.hox, tilt: (pose.tilt || 0) + fp.pose.tilt };
    const blendAct = (p0, p1, w) => { if (w >= 0.999) return p1; const L2 = (a, b) => [lerp(a[0], b[0], w), lerp(a[1], b[1], w)]; const arms = {}; for (const sd of ["L", "R"]) { const a0 = p0.arms?.[sd] ?? a.P.arms[sd], a1 = p1.arms[sd]; arms[sd] = a0 === a1 ? a0 : { ...a1, e: L2(a0.e, a1.e), h: L2(a0.h, a1.h) }; } return { ...p1, arms, tilt: lerp(p0.tilt || 0, p1.tilt || 0, w) }; };
    if (s.scratch > 0.001) pose = blendAct(pose, ACTS.scratch(pose, t), +s.scratch); if (s.shrug > 0.001) pose = blendAct(pose, ACTS.shrug(pose), +s.shrug); if (s.wave) pose = ACTS.wave(pose, t);
    const Pfull = { ...a.P, mood: s.mood || "deadpan", sweat: s.sweat || 0, look: fp.look, faceShift: (a.P.faceShift ?? 0) + fp.faceShift, blink: (t * 1000 + k.length * 777) % 3900 < 110, pose };
    // руки к предметам
    if (s.reach && s.reach.k > 0.001) reachArm(a, Pfull, s.reach.hand, new THREE.Vector3(...s.reach.target), s.reach.k, t);
    if (k === "hero" && s.suitcase) { const dir = dirMem.hero ?? 1; const fx = camera.getWorldDirection(new THREE.Vector3()); const rx = -fx.z, rz = fx.x, L = Math.hypot(rx, rz); const back = new THREE.Vector3(-rx / L * dir, 0, -rz / L * dir); const wk = clamp((s.vW || 0) / 2.5); const wheel = new THREE.Vector3(s.x, y0, s.z).addScaledVector(back, lerp(0.3, 0.5, wk)).add(new THREE.Vector3(0, 0, 0.12)); const tilt = 0.42 * wk; PROP.suit.visible = true; PROP.suit.position.copy(wheel); PROP.suit.rotation.set(0, Math.atan2(back.x, back.z) + Math.PI, 0); PROP.suit.rotateX(tilt); PROP.suit.updateMatrixWorld(true); const top = PROP.suit.localToWorld(new THREE.Vector3(0, 1.0, -0.06)); reachArm(a, Pfull, dir > 0 ? "L" : "R", top, 1, t); }
    if (k === "hero" && s.phone > 0.01) { const key = (dirMem.hero ?? 1) > 0 ? "R" : "L"; const sg = key === "R" ? 1 : -1; const hh = [lerp(sg * 0.1, sg * 0.1, s.phone), lerp(0.8, 0.05, s.phone)]; const ik = armTo(hh[0], hh[1], sg); Pfull.pose.arms = { ...Pfull.pose.arms, [key]: { e: ik.e, h: ik.h, front: true, hr: 1.5 } }; }
    if (k === "guard") { const sw = shoulderW({ ...s, y: y0 }, a.P); if (s.point > 0.001) { const tg = new THREE.Vector3(LOBBY.x, 1.3, -5.9); const p = sw.clone().addScaledVector(tg.clone().sub(sw).normalize(), 0.42); reachArm(a, Pfull, "R", p, s.point, t, true); }
      if (s.tea) { const T0 = S.lines[15].a; const g1 = clamp((t - T0) / 0.35), lift = clamp((t - T0 - 0.45) / 0.4) * (1 - clamp((t - T0 - 1.6) / 0.4)); const mouth = new THREE.Vector3(s.x + 0.1, y0 + 0.78, s.z + 0.1); const tg = WD.cupHome.clone().add(new THREE.Vector3(0, 0.06, 0)).lerp(mouth, lift); reachArm(a, Pfull, "L", tg, g1, t); a._cup = g1 > 0.98; } else a._cup = false; }
    if (k === "teacher" && s.pointer) { const tgt = new THREE.Vector3(...BOARD_PTS[s.pointAt]); const sw = shoulderW(s, a.P); const p = sw.clone().addScaledVector(tgt.clone().sub(sw).normalize(), 0.3); reachArm(a, Pfull, "L", p, 1, t, true); a._ptr = tgt; }
    if (k === "nurse" && s.push && S.chairX != null) { const c = new THREE.Vector3(S.chairX, 0.14, 15.9); reachArm(a, Pfull, "L", c.clone().add(PROP.chairHandles[0]), 1, t); reachArm(a, Pfull, "R", c.clone().add(PROP.chairHandles[0]).add(new THREE.Vector3(0.02, -0.04, 0)), 1, t); }
    if (k === "friend" && s.wave) { /* волна — в позе */ }
    await a.draw(Pfull);
    a.mesh.material.color.setRGB(...tn); a.shadow.position.set(s.x, (s.y ?? (S.loc === "ext" ? 0.14 : 0)) + 0.014 + (s.inChair ? 0 : 0), s.z); a.shadow.scale.set(s.inChair ? 0.0001 : 0.3, s.inChair ? 0.0001 : 0.13, 1);
    // предметы в руках — по реальной точке кисти
    if (k === "hero" && s.phone > 0.01) { const key = (dirMem.hero ?? 1) > 0 ? "R" : "L"; const p = handW(a, a.hands[key]); PROP.phone.visible = true; PROP.phone.position.copy(p).add(new THREE.Vector3(0, 0.07, 0)); PROP.phone.quaternion.copy(camera.quaternion); PROP.phone.rotateY(-0.25 * (dirMem.hero ?? 1)); PROP.phone.rotateX(-0.1); PROP.phone.scale.setScalar((0.4 + 0.6 * s.phone) * 1.5); }
    if (k === "teacher" && a._ptr) { const p = handW(a, a.hands.L); PROP.pointer.visible = PROP.ptip.visible = true; seg(PROP.pointer, p, a._ptr.clone().add(new THREE.Vector3(0, 0, 0.02))); PROP.ptip.position.copy(a._ptr).add(new THREE.Vector3(0, 0, 0.02)); }
    if (k === "guard") { if (a._cup) { const p = handW(a, a.hands.L); WD.cup.position.copy(p).add(new THREE.Vector3(0, -0.05, 0.03)); } else WD.cup.position.copy(WD.cupHome); }
    if (k === "hero" && s.reach && s.reach.target === CALL_BTN) { const p = handW(a, a.hands.R); const sv = worldToSvg(a, new THREE.Vector3(...CALL_BTN)); const d = Math.hypot(a.hands.R[0] - sv[0], a.hands.R[1] - sv[1]) * K; if (d < 0.03 && s.reach.k > 0.95) callPress = 1; }
    if (k === "hero" && S.qmarks) { const r = a.r; PROP.q.forEach((m, i) => { m.visible = true; const hp = a.g.localToWorld(new THREE.Vector3((r.hx + (i - 1) * 0.42 * a.P.headW) * K, -(r.top - 0.18 * a.P.headW) * K + 0.035 + 0.05 * Math.sin(t * 4 + i * 2), 0.05)); m.position.copy(hp); m.quaternion.copy(camera.quaternion); m.scale.setScalar(clamp((t - S.lines[12].a - i * 0.12) / 0.2) * (i === 1 ? 1.3 : 0.9)); }); }
  }
  if (S.phoneCam && PROP.phone.visible) { const pp = PROP.phone.position; camera.position.set(pp.x + 0.08, pp.y + 0.05, pp.z + 0.52); camera.lookAt(pp.x - 0.02, pp.y + 0.005, pp.z); camera.fov = 40; camera.updateProjectionMatrix(); PROP.phone.quaternion.copy(camera.quaternion); PROP.phone.rotateZ(0.06); cam.look = [pp.x, pp.y, pp.z]; cam.pos = camera.position.toArray(); }
  if (S.chairX != null) { PROP.chair.visible = true; PROP.chair.position.set(S.chairX, 0.14, 15.9); }
  WD.callBtn.material.emissiveIntensity = callPress || (S.liftOpen > 0 && S.liftOpen < 1) ? 1.6 : 0;
  // DoF (мягкий), тон
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); bokeh.uniforms.focus.value = cam.focus ?? dist; bokeh.uniforms.aperture.value = Math.min(0.00035, 0.0006 / Math.max(1.2, dist)); bokeh.uniforms.maxblur.value = 0.008;
  const du = S.dusk || 0; grade.uniforms.tint.value.set(lerp(1, 1.06, du) * lerp(1, 0.86, sp), lerp(1, 0.94, du) * lerp(1, 0.8, sp), lerp(1, 0.86, du) * lerp(1, 1.08, sp));
  composer.render();
  const capEl = document.getElementById("cap"); const cp = S.cap; capEl.textContent = cp ? cp.text : ""; capEl.className = cp && cp.y ? "y" : ""; capEl.style.transform = `translate(-50%,0) scale(${cp ? (0.82 + 0.18 * Math.min(1, Math.max(0, t - cp.a) / 0.1)).toFixed(3) : 1})`;
  const scr = {}; for (const [k, a] of Object.entries(ACT)) { if (!a.g.visible || !(S.subj || []).includes(k)) continue; const r = a.r; const hv = a.g.localToWorld(new THREE.Vector3(r.hx * K, -r.hy * K + 0.035, 0)).project(camera); const fv = a.g.localToWorld(new THREE.Vector3(0, 0.035, 0)).project(camera); scr[k] = { x: +hv.x.toFixed(3), hy: +hv.y.toFixed(3), fy: +fv.y.toFixed(3), z: hv.z }; }
  return { t, loc: S.loc, cap: !!S.cap, scr };
};
function ramp01(t, s, key) { return 1; }
window.NF = NF; window.__ready = true;
