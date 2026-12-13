// «ПОСЛЕДНИЙ ЗВОНОК», серия 2 — движок кадра. 3D-площадки + 2D-риг на билбордах; руки тянутся к реальным 3D-точкам.
// Детерминировано: никаких Math.random/Date.now в отрисовке.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildCharacter, MOODS } from "../rig/char.js";
import { GAITS, gaitPose, idlePose, clamp, lerp } from "../rig/motion.js";
import { MAIN } from "./cast.js";
import { facePose, sitPose, armTo } from "./acting.js";
import { initShots, frameState, FPS, TALK } from "./shots.js";
import { box, at, ctex } from "../lib.js";
MOODS.read = { brow: { ang: -6, h: 0.006, dy: 0.01 }, eyeStyle: "ring", open: 0.7, lid: 0.35, look: 0, lookY: 0.35, mouth: "flat" };

await document.fonts.load("900 40px Russo", "ЗВОНОК"); await document.fonts.load("700 40px Caveat", "Тихонов"); await document.fonts.ready;
const { buildWorld, X, DOC, JOUR, TABLE_Y } = await import("./world.js");
const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const W = 720, H = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(50, W / H, 0.03, 600); scene.background = new THREE.Color("#20202a");
const WD = await buildWorld(scene);
const J = async (n) => (await fetch("/band/data/" + n)).json();
const data = { words: await J("words.json"), lines: await J("lines.json"), mouth: await J("mouth.json") };
const TL = initShots(data); const NF = TL.NF;

// ---------------- актёры
function spriteBox(P) { const Wd = P.headW; const probe = buildCharacter({ ...P, mood: "smile" }, "pr"); return { Bs: Math.max((-probe.top + 0.9 * Wd) * 1.2, 3.6 * Wd), yBot: 0.18 * Wd }; }
function makeActor(name, P, px) {
  const { Bs, yBot } = spriteBox(P); const canvas = document.createElement("canvas"); canvas.width = canvas.height = px; const ctx = canvas.getContext("2d"); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(Bs * K, Bs * K), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, fog: false })); const cy = (Bs / 2 - yBot) * K + 0.035; mesh.position.y = cy;
  const g = new THREE.Group(); g.add(mesh); scene.add(g);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x1a1020, transparent: true, opacity: 0.3, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const img = new Image(); let last = "";
  return { name, P, g, mesh, shadow, Bs, cy, hands: null, async draw(Pfull) {
    const r = buildCharacter({ ...Pfull, noShadow: true }, "a" + name);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
    if (svg !== last) { img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); ctx.clearRect(0, 0, px, px); ctx.drawImage(img, 0, 0, px, px); tex.needsUpdate = true; last = svg; }
    this.hands = r.hands; this.r = r; return r; } };
}
const ACT = {}; for (const [k, P] of Object.entries(MAIN)) ACT[k] = makeActor(k, P, 1300);

// ---------------- реквизит
const PROP = {}; const add = (k, o) => { PROP[k] = o; scene.add(o); o.visible = false; return o; };
const flatMat = (map) => new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent: true, side: THREE.DoubleSide });
{ const g = new THREE.Group(); g.add(box(0.075, 0.15, 0.01, "#14161c", { r: 0.008, out: false })); g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.14), new THREE.MeshBasicMaterial({ color: "#3a5a8a", toneMapped: false })), 0, 0, 0.006)); add("smart", g); }
{ const g = new THREE.Group(); g.add(box(0.24, 0.32, 0.02, "#c83a2a", { r: 0.008, out: false })); g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.3), flatMat(WD.folderTex)), 0, 0, 0.012)); add("folder", g); }
{ const t = ctex(256, 200, (g, Wd, Hh) => { g.fillStyle = "#3a7ac8"; g.fillRect(0, 0, Wd, Hh); g.fillStyle = "#fff"; g.font = "900 40px Russo"; g.textAlign = "center"; g.fillText("ПЕЛЬМЕНИ", Wd / 2, 80); g.font = "700 30px Arial"; g.fillText("❄ Сибирские ❄", Wd / 2, 140); });
  const g = new THREE.Group(); g.add(box(0.16, 0.13, 0.04, "#3a7ac8", { r: 0.02, out: false })); g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.12), flatMat(t)), 0, 0, 0.021)); add("ice", g); }
const flashEl = document.getElementById("fl"), ovEl = document.getElementById("ov"), scanEl = document.getElementById("scan");

// ---------------- пост-обработка
const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 6, aperture: 0.0001, maxblur: 0.01 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.1 }, vig: { value: 0.36 }, tint: { value: new THREE.Vector3(1, 1, 1) } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig;uniform vec3 tint;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat)*tint;col=(col-.5)*1.05+.5;vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*1.8;gl_FragColor=vec4(col,1.);}" }); composer.addPass(grade);

// ---------------- рука к 3D-точке
const tmpV = new THREE.Vector3(); const warned = new Set();
function worldToSvg(a, Pw) { a.g.updateMatrixWorld(true); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(a.g.quaternion); const dir = Pw.clone().sub(camera.position); const den = dir.dot(n); let Q = Pw.clone(); if (Math.abs(den) > 1e-6) { const tt = a.g.position.clone().sub(camera.position).dot(n) / den; Q = camera.position.clone().add(dir.multiplyScalar(tt)); } const L = a.g.worldToLocal(Q); return [L.x / K, -(L.y - 0.035) / K]; }
function handW(a, hand) { a.mesh.updateMatrixWorld(true); return a.mesh.localToWorld(new THREE.Vector3(hand[0] * K, -hand[1] * K + 0.035 - a.cy, 0.01)); }
function solveArm(a, Pfull, key, svgT) { const probe = (h) => buildCharacter({ ...Pfull, pose: { ...Pfull.pose, arms: { ...Pfull.pose.arms, [key]: { e: [h[0] / 2, h[1] / 2], h, hr: 1.5 } } } }, "p").hands[key];
  const o0 = probe([0, 0]), ox = probe([1, 0]), oy = probe([0, 1]); const ax = ox[0] - o0[0], ay = ox[1] - o0[1], bx = oy[0] - o0[0], by = oy[1] - o0[1]; const dx = svgT[0] - o0[0], dy = svgT[1] - o0[1]; const det = ax * by - ay * bx; return [(dx * by - dy * bx) / det, (ax * dy - ay * dx) / det]; }
function reachArm(a, Pfull, key, target, k, t, over = false) { const side = key === "L" ? -1 : 1; const rest = Pfull.pose.arms[key]; const hT = solveArm(a, Pfull, key, worldToSvg(a, target)); const hh = [lerp(rest.h[0], hT[0], k), lerp(rest.h[1], hT[1], k)]; const ik = armTo(hh[0], hh[1], side);
  if (ik.reach > 1.03 && k > 0.5 && !over) { const id = a.name + key + Math.round(t); if (!warned.has(id)) { warned.add(id); console.error(`[REACH] ${a.name}.${key} t=${t.toFixed(2)} reach=${ik.reach.toFixed(2)}`); } }
  Pfull.pose.arms = { ...Pfull.pose.arms, [key]: { e: ik.e, h: ik.h, front: true, hr: 1.5 } }; }
const setArm = (Pfull, key, hx, hy, k = 1) => { const side = key === "L" ? -1 : 1; const rest = Pfull.pose.arms[key]; const ik = armTo(lerp(rest.h[0], hx, k), lerp(rest.h[1], hy, k), side); Pfull.pose.arms = { ...Pfull.pose.arms, [key]: { e: ik.e, h: ik.h, front: true, hr: 1.5 } }; };
const shoulderW = (s, y0, P) => new THREE.Vector3(s.x, y0 + (P.leg + 0.06 * P.headW + P.torsoH * 0.8) * K - (s.sit ? (P.leg * 0.55) * K : 0), s.z);
const dirMem = {};
function faceFromScreen(name, s, base) { const fx = camera.getWorldDirection(tmpV); const rx = -fx.z, rz = fx.x, L = Math.hypot(rx, rz) || 1; const d = ((s.vx || 0) * rx + (s.vz || 0) * rz) / L; if (Math.abs(d) > 0.002) dirMem[name] = Math.sign(d); return (dirMem[name] ?? 1) * Math.abs(base ?? 0.7); }
// двор: тротуар у дома (y .1) при z < -5.4
function groundY(loc, z) { if (loc === "yard") return z < -5.4 ? 0.1 : 0; return 0; }
// договор займа: текст + «чужая» подпись; кольцо вокруг подписи (k)
const docXY = (px, py) => { const x = (px / 512 - 0.5) * 0.3, y = (0.5 - py / 680) * 0.4, a = -0.12; const xr = x * Math.cos(a) - y * Math.sin(a), yr = x * Math.sin(a) + y * Math.cos(a); return new THREE.Vector3(DOC[0] + xr, DOC[1], DOC[2] - yr); };
function drawDoc(k) { const c = WD.docC, g = c.getContext("2d"); const kk = Math.round(k * 40) / 40; if (WD._docK === kk) return; WD._docK = kk;
  g.fillStyle = "#f6f3ea"; g.fillRect(0, 0, 512, 680); g.fillStyle = "#c83a2a"; g.fillRect(0, 0, 512, 16); g.fillStyle = "#1d1f26"; g.textAlign = "center"; g.font = "900 30px Russo"; g.fillText("ДОГОВОР ЗАЙМА № 0417", 256, 70); g.font = "700 20px Arial"; g.fillText("ООО МФК «Займ-Экспресс»", 256, 102);
  g.textAlign = "left"; g.font = "600 22px Arial"; [["Заёмщик:", "Тихонов Пётр Семёнович"], ["Сумма займа:", "150 000 руб."], ["Ставка:", "1% в день"], ["Срок:", "30 дней"]].forEach(([a, b], i) => { g.fillStyle = "#555"; g.fillText(a, 36, 170 + i * 44); g.fillStyle = "#1d1f26"; g.font = "800 22px Arial"; g.fillText(b, 200, 170 + i * 44); g.font = "600 22px Arial"; });
  g.fillStyle = "#b8b4a8"; for (let i = 0; i < 7; i++) g.fillRect(36, 370 + i * 24, 440 - (i % 3) * 60, 8);
  g.fillStyle = "#1d1f26"; g.font = "600 21px Arial"; g.fillText("Подпись заёмщика:", 36, 600); g.fillRect(250, 612, 230, 2);
  // подпись: размашистая петля с росчерком (не «Тихонов»)
  g.strokeStyle = "#1a3aa0"; g.lineWidth = 4; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(262, 605); g.bezierCurveTo(280, 540, 320, 545, 300, 590); g.bezierCurveTo(290, 615, 335, 560, 350, 575); g.bezierCurveTo(365, 590, 360, 610, 385, 585); g.bezierCurveTo(410, 560, 400, 620, 430, 600); g.bezierCurveTo(470, 580, 470, 560, 490, 548); g.stroke(); g.beginPath(); g.moveTo(270, 618); g.quadraticCurveTo(380, 640, 485, 600); g.stroke();
  if (kk > 0) { g.strokeStyle = "#e0262a"; g.lineWidth = 7; g.beginPath(); g.ellipse(372, 585, 140, 52, -0.05, -Math.PI * 0.6, -Math.PI * 0.6 + Math.PI * 2.1 * kk); g.stroke(); }
  WD.docTex.needsUpdate = true; }
drawDoc(0);

window.renderFrame = async (f) => {
  const S = frameState(f), t = S.t, sh = S.sh; const cam = window.__cam || S.cam;
  let pos = cam.pos.slice(); if (sh.shakeT != null && t > sh.shakeT) { const a = Math.max(0, 1 - (t - sh.shakeT) / 0.45) * 0.03; pos = [pos[0] + a * Math.sin(t * 61), pos[1] + a * Math.sin(t * 47 + 1), pos[2]]; }
  camera.position.set(...pos); camera.lookAt(...cam.look); camera.fov = cam.fov; camera.updateProjectionMatrix();
  for (const [k, g] of Object.entries(WD.sets)) g.visible = k === S.loc;
  const L = S.loc, x0 = X[L];
  if (L === "yard") { WD.hemi.color.set("#c8c4ee"); WD.hemi.groundColor.set("#6a5a60"); WD.hemi.intensity = 1.9; WD.sun.color.set("#ffb886"); WD.sun.intensity = 2.4; WD.sun.position.set(x0 - 12, 6, 7); }
  else { WD.hemi.color.set("#ffe6c8"); WD.hemi.groundColor.set("#3a2a2a"); WD.hemi.intensity = 0.8; WD.sun.color.set("#fff1d6"); WD.sun.intensity = 0; WD.sun.position.set(x0, 8, 4); }
  WD.sun.target.position.set(x0, 0, -2); WD.sun.target.updateMatrixWorld();
  scene.background.set(L === "yard" ? "#6a5a8a" : "#20202a"); scene.fog.color.set(L === "yard" ? "#8a7aa0" : "#20202a"); scene.fog.near = L === "yard" ? 30 : 30; scene.fog.far = L === "yard" ? 150 : 90;
  // мигалки полиции
  const cop = L === "yard" && sh.cops != null && t > sh.cops; const ph = Math.floor(t * 6) % 2; WD.copR.intensity = cop ? (ph ? 40 : 4) * clamp((t - sh.cops) / 0.3) : 0; WD.copB.intensity = cop ? (ph ? 4 : 40) * clamp((t - sh.cops) / 0.3) : 0;
  // ---------------- актёры
  const tint = L === "yard" ? [0.96, 0.9, 0.95] : [1, 0.94, 0.86];
  for (const k of ["smart", "folder", "ice"]) PROP[k].visible = false;
  const line = S.line; const talker = line ? TALK[line.i] : null; const mouthV = data.mouth[f] || 0;
  for (const [k, a] of Object.entries(ACT)) {
    const s = S.actors[k]; a.g.visible = a.shadow.visible = !!s; if (!s) continue;
    // падение после удара: смещение к knockTo, присед → сидя на асфальте, наклон спрайта вокруг стоп
    let sx = s.x, sz = s.z, kn = s.knock || 0; if (kn > 0) { const e = kn * kn * (3 - 2 * kn); sx = lerp(s.x, s.knockTo[0], e); sz = lerp(s.z, s.knockTo[1], e); }
    const y0 = (s.y ?? groundY(L, sz)) - (kn > 0 ? 0.24 * clamp((kn - 0.5) / 0.5) : 0);
    a.g.position.set(sx, y0, sz); a.g.rotation.y = Math.atan2(camera.position.x - sx, camera.position.z - sz);
    const walking = s.gait && s.vW > 0.25; const face = walking ? faceFromScreen(k, s, s.face) : (s.face ?? 0); const fp = facePose(face);
    let pose = walking ? gaitPose(a.P, GAITS[s.gait], s.gu, s.vW, fp.fd, 0.35 + 0.65 * Math.abs(face), 1) : idlePose(a.P, t * 0.8 + k.length * 0.7, fp.fd);
    if (s.sit) pose = sitPose(a.P, pose, fp.fd); if (s.crouch > 0.001) pose = sitPose(a.P, pose, fp.fd, 0.7 * s.crouch); if (kn > 0.001) pose = sitPose(a.P, pose, fp.fd, Math.min(1, kn * 1.2));
    pose = { ...pose, hox: fp.pose.hox, tilt: (pose.tilt || 0) + fp.pose.tilt };
    const talk = talker === k ? mouthV : 0;
    const Pfull = { ...a.P, mood: s.mood || "deadpan", talk, look: fp.look, faceShift: (a.P.faceShift ?? 0) + fp.faceShift, blink: (t * 1000 + k.length * 777) % 3900 < 110, pose };
    const fd = fp.fd, F = fd > 0 ? "R" : "L", Bk = fd > 0 ? "L" : "R"; const sw = shoulderW({ ...s, x: sx, z: sz }, y0, a.P);
    // жесты
    if (s.cross) { setArm(Pfull, "L", 0.2, 0.26, s.cross); setArm(Pfull, "R", -0.2, 0.22, s.cross); }
    if (s.spread > 0.001) { setArm(Pfull, "L", -0.5, 0.1, s.spread); setArm(Pfull, "R", 0.5, 0.1, s.spread); }
    if (s.point && s.point.k > 0.001) { const d = new THREE.Vector3(...s.point.dir).normalize(); reachArm(a, Pfull, F, sw.clone().addScaledVector(d, 0.6), s.point.k, t, true); }
    if (s.punch > 0.001) setArm(Pfull, F, fd * 0.66, -0.16, s.punch);
    if (kn > 0.001) { setArm(Pfull, "L", -0.42, 0.05, Math.sin(Math.PI * Math.min(1, kn * 1.3))); setArm(Pfull, "R", 0.42, 0.05, Math.sin(Math.PI * Math.min(1, kn * 1.3))); }
    if (s.handsMouth) { setArm(Pfull, "L", 0.02, -0.38); setArm(Pfull, "R", -0.02, -0.38); }
    if (s.tap > 0.001) setArm(Pfull, Bk, -fd * 0.05, 0.3 - 0.08 * s.tap);
    if (s.folder) setArm(Pfull, Bk, -fd * 0.08, 0.32);
    if (s.phone || s.phoneEar) setArm(Pfull, F, fd * 0.2, s.phoneEar ? -0.5 : 0.1);
    if (s.ice > 0.001) setArm(Pfull, Bk, -fd * 0.12, -0.5, s.ice);
    if (s.read) { reachArm(a, Pfull, "L", docXY(60, 360).add(new THREE.Vector3(0, 0.02, 0)), 1, t, true); reachArm(a, Pfull, "R", docXY(452, 360).add(new THREE.Vector3(0, 0.02, 0)), 1, t, true); }
    await a.draw(Pfull);
    // наклон при падении: вращение спрайта вокруг стоп
    const th = kn > 0 ? -fd * 0.32 * Math.sin(Math.PI * Math.min(1, kn)) : 0; a.mesh.rotation.z = th; a.mesh.position.set(-Math.sin(th) * (a.cy - 0.035), 0.035 + Math.cos(th) * (a.cy - 0.035), 0);
    a.mesh.material.color.setRGB(...tint); a.shadow.position.set(sx, Math.max(y0, groundY(L, sz)) + 0.012, sz); a.shadow.scale.set(0.3, 0.13, 1);
    const hand = (key) => handW(a, a.hands[key]); const toCam = (o) => { o.quaternion.copy(camera.quaternion); };
    if (s.folder) { const p = hand(Bk); PROP.folder.visible = true; PROP.folder.position.copy(p).add(new THREE.Vector3(0, 0.1, 0.03)); toCam(PROP.folder); PROP.folder.rotateZ(0.12 * fd); }
    if (s.phone || s.phoneEar) { const p = hand(F); PROP.smart.visible = true; PROP.smart.position.copy(p).add(new THREE.Vector3(0, 0.05, 0.02)); toCam(PROP.smart); PROP.smart.rotateZ(0.25 * fd); }
    if (s.ice > 0.001) { const p = hand(Bk); PROP.ice.visible = true; PROP.ice.position.copy(p).add(new THREE.Vector3(0, 0.03, 0.04)); toCam(PROP.ice); PROP.ice.rotateZ(-0.3 * fd); }
  }
  // папка падает и лежит на асфальте
  const dr = sh.drop; if (dr && t >= dr.t) { const u = clamp((t - dr.t) / 0.45); PROP.folder.visible = true; PROP.folder.position.set(dr.at[0] + 0.2 * u, lerp(0.95, 0.02, u * u), dr.at[1] + 0.25 * u); PROP.folder.rotation.set(-Math.PI / 2 * u, 0.4 * u, 0.5 * Math.sin(u * 4)); }
  // договор: кольцо вокруг подписи
  if (L === "kit") drawDoc(sh.circle ? clamp((t - sh.circle[0]) / sh.circle[1]) : (sh.mem || sh.end ? 1 : 0));
  // DoF, тон
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); bokeh.uniforms.focus.value = dist; bokeh.uniforms.aperture.value = Math.min(0.00035, 0.0006 / Math.max(1.2, dist)); bokeh.uniforms.maxblur.value = 0.008;
  const rw = sh.rewind ? 1 : 0; grade.uniforms.sat.value = rw ? 0.25 : sh.end ? 0.5 : sh.mem ? 0.85 : 1.1; grade.uniforms.vig.value = sh.mem ? 0.7 : 0.36;
  grade.uniforms.tint.value.set(...(rw ? [0.9, 0.95, 1.15] : L === "kit" ? [1.02, 0.97, 0.92] : [1, 0.97, 1.02]));
  composer.render();
  // ---------------- поверх: субтитры, карточки, вспышки
  const capEl = document.getElementById("cap"); const cp = (sh.title || sh.end || sh.rewind) ? null : S.cap; capEl.textContent = cp ? cp.text : ""; capEl.className = cp && cp.y ? "y" : ""; capEl.style.transform = `translate(-50%,0) scale(${cp ? (0.82 + 0.18 * Math.min(1, Math.max(0, t - cp.a) / 0.1)).toFixed(3) : 1})`;
  let fl = 0; if (sh.flash != null) fl = Math.max(0, 1 - Math.abs(t - sh.flash) / 0.12) * 0.8; flashEl.style.opacity = fl.toFixed(3); flashEl.style.background = "#fff";
  let ov = ""; const pop = (t0) => (0.7 + 0.3 * clamp((t - t0) / 0.15)).toFixed(3);
  if (sh.hookTitle) ov = `<div class="hk" style="transform:scale(${pop(0.1)})"><span>БАНДИТ 90-Х ПРОСНУЛСЯ</span><b>В ТЕЛЕ УЧИТЕЛЯ</b></div>`;
  if (sh.rewind) ov = `<div class="rw" style="transform:scale(${pop(sh.a)})">◀◀ ЗА ЧАС<br>ДО ЭТОГО</div>`;
  if (sh.title) { const u = t - sh.a; ov = `<div class="tt" style="opacity:${clamp(u / 0.25).toFixed(3)}"><div class="t1" style="transform:scale(${(1.15 - 0.15 * clamp(u / 0.5)).toFixed(3)})">ПОСЛЕДНИЙ<br>ЗВОНОК</div><div class="t2">серия 2 · «Счётчик»</div><div class="st" style="opacity:${clamp((u - 0.7) / 0.1)};transform:rotate(-8deg) scale(${(1.6 - 0.6 * clamp((u - 0.7) / 0.12)).toFixed(3)})">ДОЛГ С ПРОЦЕНТАМИ<br><b>90 000 ₽</b></div></div>`; }
  if (sh.end) { const u = t - sh.a; ov = `<div class="en" style="opacity:${clamp(u / 0.3).toFixed(3)}"><div class="e1">ЧЬЯ ЭТО<br>ПОДПИСЬ?</div><div class="e2">Пиши в комментариях 👇</div><div class="e3" style="opacity:${clamp((u - 1) / 0.3)}">СЕРИЯ 3 — СКОРО</div></div>`; }
  if (sh.fadeOut) { const [a0, d] = sh.fadeOut; flashEl.style.background = "#000"; flashEl.style.opacity = (0.75 * clamp((t - a0) / d)).toFixed(3); }
  if (sh.end) { flashEl.style.background = "#000"; flashEl.style.opacity = "0.75"; }
  if (cop) { flashEl.style.background = ph ? "#ff2a2a" : "#2a5aff"; flashEl.style.opacity = "0.10"; }
  if (ovEl._last !== ov) { ovEl.innerHTML = ov; ovEl._last = ov; } scanEl.style.opacity = rw ? 1 : 0;
  // аудит: положение голов
  const scr = {}; for (const [k, a] of Object.entries(ACT)) { if (!a.g.visible) continue; const r = a.r; const hv = a.mesh.localToWorld(new THREE.Vector3(r.hx * K, -r.hy * K + 0.035 - a.cy, 0)).project(camera); scr[k] = { x: +hv.x.toFixed(3), hy: +hv.y.toFixed(3), z: +hv.z.toFixed(3) }; }
  return { t, loc: L, cap: !!cp, scr, talker };
};
window.NF = NF; window.__ready = true;
