// «ПОДПИСЬ», серия 1 — движок кадра. 3D-площадки + 2D-риг на билбордах; руки тянутся к реальным 3D-точкам.
// Детерминировано: никаких Math.random/Date.now в отрисовке.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildCharacter } from "../rig/char.js";
import { GAITS, gaitPose, idlePose, clamp, lerp } from "../rig/motion.js";
import { MAIN } from "./cast.js";
import { facePose, sitPose, armTo } from "./acting.js";
import { initShots, frameState, FPS, TALK } from "./shots.js";
import { box, sph, rcyl, at, ctex } from "../lib.js";

await document.fonts.load("900 40px Russo", "ПОДПИСЬ"); await document.fonts.load("700 40px Caveat", "Мой деда"); await document.fonts.ready;
const { buildWorld, X, DOC, DRAW_FLOOR } = await import("./world.js");
const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const W = 720, H = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(50, W / H, 0.03, 600); scene.background = new THREE.Color("#20202a");
const WD = await buildWorld(scene);
const J = async (n) => (await fetch("/chin/data/" + n)).json();
const data = { words: await J("words.json"), lines: await J("lines.json"), mouth: await J("mouth.json") };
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
    const r = buildCharacter({ ...Pfull, noShadow: true }, "a" + name);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
    if (svg !== last) { img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); ctx.clearRect(0, 0, px, px); ctx.drawImage(img, 0, 0, px, px); tex.needsUpdate = true; last = svg; }
    this.hands = r.hands; this.r = r; return r; } };
}
const ACT = {}; for (const [k, P] of Object.entries(MAIN)) ACT[k] = makeActor(k, P, k === "dima" ? 1024 : 1300);

// ---------------- реквизит
const PROP = {}; const add = (k, o) => { PROP[k] = o; scene.add(o); o.visible = false; return o; };
const flatMat = (map) => new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent: true, side: THREE.DoubleSide });
{ const g = new THREE.Group(); g.add(at(rcyl(0.006, 0.006, 0.14, "#1d1f26"), 0, 0.07, 0)); g.add(at(rcyl(0.0065, 0.0065, 0.03, "#c9a24a"), 0, 0.125, 0)); g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.014, 10), new THREE.MeshStandardMaterial({ color: "#c9a24a", metalness: 0.6 })), 0, -0.006, 0, 0, Math.PI)); add("pen", g); }
{ const t = ctex(256, 360, (g, Wd, Hh) => { g.fillStyle = "#1d1f26"; g.beginPath(); g.roundRect(0, 0, Wd, Hh, 22); g.fill(); g.fillStyle = "#eef3f8"; g.fillRect(14, 14, Wd - 28, Hh - 28); g.fillStyle = "#2f5aa0"; g.fillRect(14, 14, Wd - 28, 54); g.fillStyle = "#fff"; g.font = "900 28px Russo"; g.fillText("ИМПЕРИАЛ", 30, 52); g.fillStyle = "#9aa6b8"; for (let i = 0; i < 5; i++) g.fillRect(36, 96 + i * 34, 140 + (i % 2) * 40, 14); g.fillStyle = "#3a9a4c"; g.fillRect(40, 280, 60, -70); g.fillRect(120, 280, 60, -110); });
  const g = new THREE.Group(); g.add(box(0.2, 0.28, 0.012, "#1d1f26", { r: 0.01, out: false })); g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.27), flatMat(t)), 0, 0, 0.007)); add("tablet", g); }
add("draw", new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.255), flatMat(WD.drawTex)));
{ const g = new THREE.Group(); g.add(at(rcyl(0.014, 0.014, 1.25, "#a8743a"), 0, 0.625 + 0.12, 0)); const bh = new THREE.Group(); bh.add(at(box(0.3, 0.06, 0.08, "#6a4a2a", { r: 0.02 }), 0, 0.12, 0)); for (let i = 0; i < 9; i++) bh.add(at(rcyl(0.008, 0.002, 0.14, "#c9a24a", { out: false }), -0.13 + i * 0.0325, 0.05, 0, 0, 0, (i - 4) * 0.04)); g.add(bh); add("broom", g); }
{ // телефон (кнопочный) — экран рисуется на W.phoneC
  const g = new THREE.Group(); g.add(box(0.06, 0.12, 0.016, "#2a2c34", { r: 0.008, out: false })); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.1), flatMat(WD.phoneTex)); sc.position.z = 0.0085; g.add(sc); add("phone", g);
  const pg = WD.phoneC.getContext("2d"); pg.fillStyle = "#0e1420"; pg.fillRect(0, 0, 256, 512); pg.fillStyle = "#3a8a4a"; pg.beginPath(); pg.arc(128, 170, 70, 0, 7); pg.fill(); pg.fillStyle = "#fff"; pg.font = "900 52px Russo"; pg.textAlign = "center"; pg.fillText("ЖЭК", 128, 190); pg.font = "700 34px Arial"; pg.fillText("входящий...", 128, 300); pg.fillStyle = "#3ac25a"; pg.beginPath(); pg.arc(70, 420, 40, 0, 7); pg.fill(); pg.fillStyle = "#d8302a"; pg.beginPath(); pg.arc(186, 420, 40, 0, 7); pg.fill(); WD.phoneTex.needsUpdate = true; }
{ const g = new THREE.Group(); g.add(box(0.075, 0.15, 0.01, "#14161c", { r: 0.008, out: false })); g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.14), new THREE.MeshBasicMaterial({ color: "#2a3a5a", toneMapped: false })), 0, 0, 0.006)); add("smart", g); add("smart2", g.clone()); scene.add(PROP.smart2); }
{ const m = new THREE.MeshStandardMaterial({ color: "#1d1418", roughness: 0.6 }); PROP.arm = { a: new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 10), m), b: new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 10), m), el: new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 10), m), hand: new THREE.Mesh(new THREE.SphereGeometry(0.019, 16, 12), m) }; Object.values(PROP.arm).forEach((o) => { scene.add(o); o.visible = false; }); }
const seg = (mesh, a, b) => { const d = b.clone().sub(a), Ln = d.length(); mesh.position.copy(a).add(b).multiplyScalar(0.5); mesh.scale.set(1, Ln, 1); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
const flashEl = document.getElementById("fl"), ovEl = document.getElementById("ov"), scanEl = document.getElementById("scan");

// ---------------- пост-обработка
const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 6, aperture: 0.0001, maxblur: 0.01 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.1 }, vig: { value: 0.36 }, tint: { value: new THREE.Vector3(1, 1, 1) } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig;uniform vec3 tint;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat)*tint;col=(col-.5)*1.05+.5;vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*1.8;gl_FragColor=vec4(col,1.);}" }); composer.addPass(grade);

// ---------------- рука к 3D-точке
const tmpV = new THREE.Vector3(); const warned = new Set();
function worldToSvg(a, Pw) { a.g.updateMatrixWorld(true); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(a.g.quaternion); const dir = Pw.clone().sub(camera.position); const den = dir.dot(n); let Q = Pw.clone(); if (Math.abs(den) > 1e-6) { const tt = a.g.position.clone().sub(camera.position).dot(n) / den; Q = camera.position.clone().add(dir.multiplyScalar(tt)); } const L = a.g.worldToLocal(Q); return [L.x / K, -(L.y - 0.035) / K]; }
function handW(a, hand) { a.g.updateMatrixWorld(true); return a.g.localToWorld(new THREE.Vector3(hand[0] * K, -hand[1] * K + 0.035, 0.01)); }
// точка на плоскости спрайта, которую камера видит там же, где 3D-точку (для предметов, которые «в руке», но стоят ближе к камере)
function onRay(Pw, a) { return Pw; }
function solveArm(a, Pfull, key, svgT) { const probe = (h) => buildCharacter({ ...Pfull, pose: { ...Pfull.pose, arms: { ...Pfull.pose.arms, [key]: { e: [h[0] / 2, h[1] / 2], h, hr: 1.5 } } } }, "p").hands[key];
  const o0 = probe([0, 0]), ox = probe([1, 0]), oy = probe([0, 1]); const ax = ox[0] - o0[0], ay = ox[1] - o0[1], bx = oy[0] - o0[0], by = oy[1] - o0[1]; const dx = svgT[0] - o0[0], dy = svgT[1] - o0[1]; const det = ax * by - ay * bx; return [(dx * by - dy * bx) / det, (ax * dy - ay * dx) / det]; }
function reachArm(a, Pfull, key, target, k, t, over = false) { const side = key === "L" ? -1 : 1; const rest = Pfull.pose.arms[key]; const hT = solveArm(a, Pfull, key, worldToSvg(a, target)); const hh = [lerp(rest.h[0], hT[0], k), lerp(rest.h[1], hT[1], k)]; const ik = armTo(hh[0], hh[1], side);
  if (ik.reach > 1.03 && k > 0.5 && !over) { const id = a.name + key + Math.round(t); if (!warned.has(id)) { warned.add(id); console.error(`[REACH] ${a.name}.${key} t=${t.toFixed(2)} reach=${ik.reach.toFixed(2)}`); } }
  Pfull.pose.arms = { ...Pfull.pose.arms, [key]: { e: ik.e, h: ik.h, front: true, hr: 1.5 } }; }
const setArm = (Pfull, key, hx, hy, k = 1) => { const side = key === "L" ? -1 : 1; const rest = Pfull.pose.arms[key]; const ik = armTo(lerp(rest.h[0], hx, k), lerp(rest.h[1], hy, k), side); Pfull.pose.arms = { ...Pfull.pose.arms, [key]: { e: ik.e, h: ik.h, front: true, hr: 1.5 } }; };
const shoulderW = (s, y0, P) => new THREE.Vector3(s.x, y0 + (P.leg + 0.06 * P.headW + P.torsoH * 0.8) * K - (s.sit ? (P.leg * 0.55) * K : 0), s.z);
const dirMem = {};
function faceFromScreen(name, s, base) { const fx = camera.getWorldDirection(tmpV); const rx = -fx.z, rz = fx.x, L = Math.hypot(rx, rz) || 1; const d = ((s.vx || 0) * rx + (s.vz || 0) * rz) / L; if (Math.abs(d) > 0.002) dirMem[name] = Math.sign(d); return (dirMem[name] ?? 1) * Math.abs(base ?? 0.7); }
// высота земли у мэрии: ступени и площадка
function groundY(loc, z) { if (loc === "ext") { if (z < -6.395) return 0.45; if (z < -5.945) return 0.45; if (z < -5.495) return 0.3; if (z < -5.045) return 0.15; return 0; } if (loc === "road") return z < 1.4 ? 0.12 : 0; return 0; }
// подпись на постановлении: процент штриха
function drawDoc(k) { const c = WD.docC, g = c.getContext("2d"); if (WD._docK === k) return; WD._docK = k; g.fillStyle = "#f6f3ea"; g.fillRect(0, 0, 512, 680); g.fillStyle = "#1d1f26"; g.textAlign = "center"; g.font = "900 34px Russo"; g.fillText("ПОСТАНОВЛЕНИЕ", 256, 70); g.font = "700 22px Arial"; g.fillText("администрации города № 417", 256, 104); g.textAlign = "left"; g.font = "600 21px Arial"; const L = ["О закрытии МБУ «Детский дом", "«Солнышко» и передаче", "земельного участка", "ООО «Империал-Строй»"]; L.forEach((l, i) => g.fillText(l, 40, 170 + i * 34)); g.fillStyle = "#b8b4a8"; for (let i = 0; i < 6; i++) g.fillRect(40, 330 + i * 26, 430 - (i % 3) * 50, 9); g.fillStyle = "#1d1f26"; g.font = "600 21px Arial"; g.fillText("Зам. главы города", 40, 560); g.fillText("В.А. Беляков", 330, 620);
  // подпись: кривая, рисуем первые k
  const pts = []; for (let i = 0; i <= 80; i++) { const u = i / 80; pts.push([300 + u * 170, 575 + Math.sin(u * 19) * 18 * (1 - u * 0.4) - u * 20 + (u > 0.8 ? (u - 0.8) * 120 : 0)]); }
  const n = Math.floor(k * 80); if (n > 0) { g.strokeStyle = "#1a3aa0"; g.lineWidth = 5; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i <= n; i++) g.lineTo(...pts[i]); g.stroke(); }
  WD.docTex.needsUpdate = true; WD._sigTip = pts[Math.max(0, n)]; }
const docPt = (px, py) => new THREE.Vector3(DOC[0] - 0.21 + (px / 512) * 0.42 * Math.cos(0.06) , DOC[1] + 0.012, DOC[2] - 0.28 + (py / 680) * 0.56);

window.renderFrame = async (f) => {
  const S = frameState(f), t = S.t, sh = S.sh; const cam = window.__cam || S.cam;
  let pos = cam.pos.slice(); if (sh.shakeT != null) { const a = clamp((t - sh.shakeT) / 0.3) * 0.012; pos = [pos[0] + a * Math.sin(t * 37), pos[1] + a * Math.sin(t * 29 + 1), pos[2]]; }
  camera.position.set(...pos); camera.lookAt(...cam.look); camera.fov = cam.fov; camera.updateProjectionMatrix();
  // площадки, свет
  for (const [k, g] of Object.entries(WD.sets)) g.visible = k === S.loc;
  const L = S.loc, x0 = X[L], night = !!sh.night, out = L === "ext" || L === "road";
  const LIT = { ext: ["#dbe8ff", "#7a6a5a", 1.0, "#fff1d6", 2.6, [6, 12, 8]], road: ["#d8c8e8", "#5a4a5a", 0.75, "#ffc890", 1.8, [-8, 5, 6]], cab: ["#fff0dd", "#6a5a4a", 0.6, "#fff1d6", 1.6, [-3, 8, -6]], hall: ["#fff0dd", "#7a6a5a", 0.7, "#fff1d6", 0.6, [2, 8, 4]], car: ["#8a9ac8", "#2a2a3a", 0.9, "#8aa0d0", 0.0, [0, 8, 4]], room: ["#ffe6c8", "#5a4a3a", 0.55, "#ffd6a8", 1.2, [3, 6, -8]], bath: ["#f0f4ff", "#6a6a6a", 0.7, "#ffffff", 0.0, [0, 6, 4]] }[L];
  WD.hemi.color.set(LIT[0]); WD.hemi.groundColor.set(LIT[1]); WD.hemi.intensity = night ? (L === "car" ? 0.9 : 0.4) : LIT[2]; WD.sun.color.set(LIT[3]); WD.sun.intensity = night ? 0 : LIT[4]; WD.sun.position.set(x0 + LIT[5][0], LIT[5][1], LIT[5][2]); WD.sun.target.position.set(x0, 0, -1); WD.sun.target.updateMatrixWorld();
  scene.background.set(out ? "#9fc8f0" : "#20202a"); scene.fog.color.set(L === "road" ? "#c8a8b8" : out ? "#cfe0f0" : "#20202a"); scene.fog.near = out ? 40 : 30; scene.fog.far = out ? 200 : 90;
  if (L === "cab") { WD.cabCity.material.map = night ? WD.cityNight : WD.cityDay; WD.cabCity.material.needsUpdate = true; WD.cabLights.forEach((p) => (p.intensity = night ? 0.6 : 6)); WD.deskLamp.intensity = night ? 5 : 0; drawDoc(sh.sign ? sh.sign(t) : (t > TL.T0 + 6 ? 1 : 0)); }
  if (L === "car") { const sp = sh.shakeT ? 26 : 12; WD.streetGlows.forEach((gl, i) => { gl.position.set(x0 + (i % 2 ? 3.2 : -3.2), 2.8, -40 + ((t * sp + i * 13) % 78)); gl.material.opacity = 0.8; }); WD.carIn[0].intensity = 4; WD.frontSeats[1].visible = !(cam.pos[2] > 0.0 && cam.pos[0] > x0); }
  // хрущёвка: тараканы
  if (L === "room") WD.roaches.forEach((r, i) => { const u = t * (0.18 + i * 0.05) + i * 1.7; r.position.set(x0 - 1.6 + i * 0.5 + 0.3 * Math.sin(u * 2.1), 1.1 + 0.35 * Math.sin(u * 1.3 + i), -2.93); r.rotation.set(0, 0, Math.atan2(0.35 * 1.3 * Math.cos(u * 1.3 + i), 0.3 * 2.1 * Math.cos(u * 2.1)) - Math.PI / 2); });
  // коридор: рисунок/след
  const dd = S.actors.dropDraw; WD.drawFloor.visible = dd !== undefined ? dd >= 0.999 : t < TL.tStep - 3 ? false : t < S.lines[8].a + 1.0; if (L === "hall") WD.footprint.material.opacity = t > TL.tStep ? 0.75 : 0;
  // машины
  WD.extCar.visible = L === "ext" && t > TL.tArrive; if (WD.extCar.visible) { const u = clamp((t - TL.tArrive) / 1.5); const e = 1 - (1 - u) * (1 - u); WD.extCar.position.set(X.ext - 30 + 27.5 * e, 0, 2.0); }
  WD.roadCar.visible = L === "road" && !!sh.crash; PROP.draw.visible = false;
  if (WD.roadCar.visible) { const u = sh.crash(t); const e = u * u; const p0 = new THREE.Vector3(x0 - 34, 0, 2.6), p1 = new THREE.Vector3(x0 - 1.6, 0, 1.2); const p = p0.lerp(p1, e); WD.roadCar.position.copy(p); WD.roadCar.rotation.y = Math.atan2(1.4, 32.4); WD.roadGlow.forEach((gl, i) => { gl.position.copy(WD.roadCar.localToWorld(new THREE.Vector3(2.3, 0.72, i ? 0.6 : -0.6))); gl.material.opacity = 0.95; gl.scale.setScalar(2 + 3 * u); }); }
  else WD.roadGlow.forEach((gl) => (gl.material.opacity = 0));
  // ---------------- актёры
  const tint = { ext: [1, 1, 1], road: [1, 0.9, 0.86], cab: night ? [0.62, 0.62, 0.78] : [1, 0.97, 0.92], hall: [1, 0.98, 0.94], car: [0.78, 0.8, 0.95], room: [1, 0.95, 0.88], bath: [0.96, 0.98, 1] }[L];
  for (const k of ["pen", "tablet", "broom", "phone", "smart", "smart2"]) PROP[k].visible = false; let drawHeld = null;
  const line = S.line; const talker = line ? TALK[line.i] : null; const mouthV = data.mouth[f] || 0;
  for (const [k, a] of Object.entries(ACT)) {
    const s = S.actors[k]; a.g.visible = a.shadow.visible = !!s; if (!s) continue;
    const y0 = s.y ?? groundY(L, s.z);
    a.g.position.set(s.x, y0, s.z); a.g.rotation.y = Math.atan2(camera.position.x - s.x, camera.position.z - s.z);
    const walking = s.gait && s.vW > 0.25; const face = walking ? faceFromScreen(k, s, s.face) : (s.face ?? 0); const fp = facePose(face);
    let pose = walking ? gaitPose(a.P, GAITS[s.gait], s.gu, s.vW, fp.fd, 0.35 + 0.65 * Math.abs(face), 1) : idlePose(a.P, t * 0.8 + k.length * 0.7, fp.fd);
    if (s.sit) pose = sitPose(a.P, pose, fp.fd); if (s.crouch > 0.001) pose = sitPose(a.P, pose, fp.fd, 0.7 * s.crouch);
    pose = { ...pose, hox: fp.pose.hox, tilt: (pose.tilt || 0) + fp.pose.tilt + (s.whisper || 0) * 0.08 * fp.fd };
    const talk = talker === k ? mouthV : 0;
    const Pfull = { ...a.P, mood: s.mood || "deadpan", talk, look: fp.look, faceShift: (a.P.faceShift ?? 0) + fp.faceShift, blink: s.blink ? Math.floor(t * 6) % 3 === 0 : (t * 1000 + k.length * 777) % 3900 < 110, pose };
    const fd = fp.fd, F = fd > 0 ? "R" : "L", B = fd > 0 ? "L" : "R"; const sw = shoulderW(s, y0, a.P);
    // жесты
    if (s.cross) { setArm(Pfull, "L", 0.2, 0.26, s.cross); setArm(Pfull, "R", -0.2, 0.22, s.cross); }
    if (s.shrug) { setArm(Pfull, "L", -0.5, -0.05, s.shrug); setArm(Pfull, "R", 0.5, -0.05, s.shrug); }
    if (s.wave > 0.001) setArm(Pfull, F, fd * (0.45 + 0.1 * Math.sin(t * 9)), -0.05, s.wave);
    if (s.point && s.point.k > 0.001) { const d = new THREE.Vector3(...s.point.dir).normalize(); reachArm(a, Pfull, F, sw.clone().addScaledVector(d, 0.6), s.point.k, t, true); }
    if (s.shove > 0.001) setArm(Pfull, F, fd * 0.62, -0.02, s.shove);
    if (s.grab > 0.001) setArm(Pfull, F, fd * 0.56, 0.12, s.grab);
    if (s.whisper > 0.001) setArm(Pfull, F, fd * 0.16, -0.3, s.whisper);
    if (s.tablet) setArm(Pfull, B, -fd * 0.02, 0.3);
    if (s.drawing || s.holdDraw) { setArm(Pfull, "L", -0.08, 0.32); setArm(Pfull, "R", 0.08, 0.32); }
    if (s.phone || s.phoneEar) setArm(Pfull, F, fd * 0.2, -0.5);
    if (s.sign) { const tip = WD._sigTip || [300, 575]; const base = sh.sign && sh.sign(t) > 0 && sh.sign(t) < 1 ? docPt(tip[0], tip[1]) : docPt(420, 470); reachArm(a, Pfull, "R", base.clone().add(new THREE.Vector3(0, 0.02, 0)), 1, t); setArm(Pfull, "L", -0.1, 0.4); }
    if (s.wheel) { const c = WD.wheel.position; reachArm(a, Pfull, "L", c.clone().add(new THREE.Vector3(-0.17, 0.03, 0.02)), 1, t); reachArm(a, Pfull, "R", c.clone().add(new THREE.Vector3(0.17, 0.03 + (sh.shakeT ? 0.05 * Math.sin(t * 14) : 0), -0.02)), 1, t); }
    if (s.broom) { const sx = s.sweep ? 0.22 * Math.sin(t * 3.2) : 0; const bot = new THREE.Vector3(s.x + 0.32 + sx, y0, s.z + 0.15); const top = new THREE.Vector3(s.x + 0.12, y0 + 1.28, s.z + 0.05); PROP.broom.visible = true; PROP.broom.position.copy(bot); PROP.broom.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(bot).normalize()); const at2 = (u) => bot.clone().lerp(top, u); reachArm(a, Pfull, "R", at2(0.88), 1, t); reachArm(a, Pfull, "L", at2(0.62), 1, t); }
    if (s.reachPhone > 0.001) reachArm(a, Pfull, B, WD.phoneHome.clone().add(new THREE.Vector3(0, 0.02, 0)), s.reachPhone, t, true);
    if (s.pickDraw > 0.001 && !s.holdDraw) reachArm(a, Pfull, F, new THREE.Vector3(...DRAW_FLOOR), s.pickDraw, t, true);
    await a.draw(Pfull);
    a.mesh.material.color.setRGB(...tint); a.shadow.position.set(s.x, y0 + 0.012, s.z); a.shadow.scale.set(s.sit ? 0.0001 : 0.3, s.sit ? 0.0001 : 0.13, 1);
    // предметы — по реальной точке кисти
    const hand = (key) => handW(a, a.hands[key]); const toCam = (o) => { o.quaternion.copy(camera.quaternion); };
    if (s.sign) { const p = hand("R"); PROP.pen.visible = true; PROP.pen.position.copy(p).add(new THREE.Vector3(0, -0.01, 0)); PROP.pen.rotation.set(0.3, 0, -0.5); }
    if (s.tablet) { const p = hand(B); PROP.tablet.visible = true; PROP.tablet.position.copy(p).add(new THREE.Vector3(0, 0.08, 0.03)); toCam(PROP.tablet); PROP.tablet.rotateY(-0.3 * fd); }
    if (s.drawing || s.holdDraw) { const p = hand("L").add(hand("R")).multiplyScalar(0.5); drawHeld = p.add(new THREE.Vector3(0, 0.1, 0.03)); }
    if (s.pickDraw > 0.95 && !s.holdDraw) drawHeld = null;
    if (s.phone || s.phoneEar) { const p = hand(F); const o = k === "mihBed" ? PROP.phone : (PROP.smart.visible ? PROP.smart2 : PROP.smart); o.visible = true; o.position.copy(p).add(new THREE.Vector3(0, 0.05, 0.02)); toCam(o); o.rotateZ(0.25 * fd); }
  }
  // макро подписи: 3D-рука с ручкой (спрайт за столом руку не покажет)
  const macro = L === "cab" && sh.sign && cam.pos[2] > -0.3 && cam.pos[2] < 0.35 && cam.pos[1] < 1.3; Object.values(PROP.arm).forEach((o) => (o.visible = macro));
  if (macro) { const u = sh.sign(t); const tip = WD._sigTip || [300, 575]; const lift = u <= 0 || u >= 1 ? 0.05 : 0.004 + 0.006 * Math.abs(Math.sin(t * 9)); const pt = (u <= 0 ? docPt(300, 560) : docPt(tip[0], tip[1])).add(new THREE.Vector3(0, lift, 0));
    PROP.pen.visible = true; PROP.pen.position.copy(pt); PROP.pen.rotation.set(-0.35, 0, -0.45); PROP.pen.updateMatrixWorld(true); const top = PROP.pen.localToWorld(new THREE.Vector3(0, 0.07, 0)); const shd = new THREE.Vector3(X.cab + 0.3, 1.2, -1.35); const d = top.distanceTo(shd), L1 = 0.36; const mid = shd.clone().lerp(top, 0.5); const hgt = Math.sqrt(Math.max(0, L1 * L1 - (d / 2) * (d / 2))); const el = mid.add(new THREE.Vector3(0.6, -0.5, 0.2).normalize().multiplyScalar(hgt)); seg(PROP.arm.a, shd, el); seg(PROP.arm.b, el, top); PROP.arm.el.position.copy(el); PROP.arm.hand.position.copy(top); }
  if (drawHeld) { PROP.draw.visible = true; PROP.draw.position.copy(drawHeld); PROP.draw.quaternion.copy(camera.quaternion); }
  else if (S.actors.dropDraw > 0 && S.actors.dropDraw < 0.999) { const u = S.actors.dropDraw; const from = S.actors.dropFrom ? new THREE.Vector3(...S.actors.dropFrom) : new THREE.Vector3(DRAW_FLOOR[0] - 0.3, 0.8, DRAW_FLOOR[2] - 0.2); const to = new THREE.Vector3(...DRAW_FLOOR); PROP.draw.visible = true; PROP.draw.position.copy(from.lerp(to, u)); PROP.draw.position.x += 0.08 * Math.sin(u * 7); PROP.draw.rotation.set(-Math.PI / 2 * u, 0.3 * u, 0.6 * Math.sin(u * 5)); }
  // телефон на тумбочке
  if (L === "room" && !PROP.phone.visible) { PROP.phone.visible = true; const rg = sh.ring && t >= sh.ring[0] && t < sh.ring[1] ? 0.004 * Math.sin(t * 90) : 0; PROP.phone.position.copy(WD.phoneHome).add(new THREE.Vector3(rg, 0.01, 0)); PROP.phone.rotation.set(-Math.PI / 2, 0, 0.3 + rg * 10); if (!(sh.ring && t >= sh.ring[0])) PROP.phone.visible = t > S.lines[19].b; }
  // рисунок летит при ударе
  WD.flyDraw.visible = false; if (sh.crash) { const u = sh.crash(t); if (u > 0.78) { const k = (u - 0.78) / 0.22; WD.flyDraw.visible = true; WD.flyDraw.position.set(X.road + 0.3 + 0.6 * k, 1.1 + 0.4 * k, 0.4 + 0.45 * k); WD.flyDraw.rotation.set(k * 2.5, k * 4, k * 1.2); } }
  // DoF, тон
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); bokeh.uniforms.focus.value = dist; bokeh.uniforms.aperture.value = Math.min(0.00035, 0.0006 / Math.max(1.2, dist)); bokeh.uniforms.maxblur.value = 0.008;
  const rw = sh.rewind ? 1 : 0; grade.uniforms.sat.value = rw ? 0.25 : sh.end ? 0.5 : 1.1; grade.uniforms.tint.value.set(...(rw ? [0.9, 0.95, 1.15] : night ? [0.92, 0.95, 1.08] : sh.dawn ? [1.06, 0.98, 0.94] : [1, 1, 1]));
  composer.render();
  // ---------------- поверх: субтитры, карточки, вспышки
  const capEl = document.getElementById("cap"); const cp = (sh.title || sh.end || sh.rewind) ? null : S.cap; capEl.textContent = cp ? cp.text : ""; capEl.className = cp && cp.y ? "y" : ""; capEl.style.transform = `translate(-50%,0) scale(${cp ? (0.82 + 0.18 * Math.min(1, Math.max(0, t - cp.a) / 0.1)).toFixed(3) : 1})`;
  let fl = 0; if (sh.flash != null) fl = clamp((t - (sh.flash - 0.12)) / 0.12); if (sh.flashIn != null) fl = Math.max(fl, 1 - clamp((t - sh.flashIn) / 0.6)); if (sh.fadeOut) fl = 0; flashEl.style.opacity = fl.toFixed(3); flashEl.style.background = "#fff";
  let ov = ""; const pop = (t0) => (0.7 + 0.3 * clamp((t - t0) / 0.15)).toFixed(3);
  if (sh.hookTitle) ov = `<div class="hk" style="transform:scale(${pop(0.1)})"><span>ЧИНОВНИК ПРОСНУЛСЯ</span><b>В ТЕЛЕ ДВОРНИКА</b></div>`;
  if (sh.rewind) ov = `<div class="rw" style="transform:scale(${pop(sh.a)})">◀◀ ЗА ДЕНЬ<br>ДО ЭТОГО</div>`;
  if (sh.title) { const u = t - sh.a; ov = `<div class="tt" style="opacity:${clamp(u / 0.25).toFixed(3)}"><div class="t1" style="transform:scale(${(1.15 - 0.15 * clamp(u / 0.5)).toFixed(3)})">ПОДПИСЬ</div><div class="t2">серия 1 · «Бюджет не резиновый»</div><div class="st" style="opacity:${clamp((u - 0.7) / 0.1)};transform:rotate(-8deg) scale(${(1.6 - 0.6 * clamp((u - 0.7) / 0.12)).toFixed(3)})">ДО СНОСА ДЕТДОМА<br><b>7 ДНЕЙ</b></div></div>`; }
  if (sh.end) { const u = t - sh.a; ov = `<div class="en" style="opacity:${clamp(u / 0.3).toFixed(3)}"><div class="e1">КТО В ЕГО ТЕЛЕ?</div><div class="e2">Пиши в комментариях 👇</div><div class="e3" style="opacity:${clamp((u - 1) / 0.3)}">СЕРИЯ 2 — СКОРО</div></div>`; }
  if (sh.fadeOut) { const [a0, d] = sh.fadeOut; flashEl.style.background = "#000"; flashEl.style.opacity = (0.75 * clamp((t - a0) / d)).toFixed(3); }
  if (sh.end) { flashEl.style.background = "#000"; flashEl.style.opacity = "0.75"; }
  if (ovEl._last !== ov) { ovEl.innerHTML = ov; ovEl._last = ov; } scanEl.style.opacity = rw ? 1 : 0;
  // аудит: положение голов
  const scr = {}; for (const [k, a] of Object.entries(ACT)) { if (!a.g.visible) continue; const r = a.r; const hv = a.g.localToWorld(new THREE.Vector3(r.hx * K, -r.hy * K + 0.035, 0)).project(camera); scr[k] = { x: +hv.x.toFixed(3), hy: +hv.y.toFixed(3), z: +hv.z.toFixed(3) }; }
  return { t, loc: L, cap: !!cp, scr, talker };
};
window.NF = NF; window.__ready = true;
