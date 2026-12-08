// БУНКЕР — движок кадра: мир, актёры (2D-риг на билбордах), толпа (заранее отрисованные спрайты), табло, субтитры, пост-обработка.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildWorld, SCREEN } from "./world.js";
import { buildCharacter } from "../rig/char.js";
import { GAITS, gaitPose, idlePose, clamp } from "../rig/motion.js";
import { MAIN, crowdPerson } from "./cast.js";
import { initShots, frameState, FPS, CROWD_POS } from "./shots.js";

const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const W = 720, H = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 600);
const WD = buildWorld(scene); scene.background = new THREE.Color("#0b0a12");
const data = { words: await (await fetch("/bunker/data/words.json")).json(), lines: await (await fetch("/bunker/data/lines.json")).json() };
const TL = initShots(data); const NF = TL.NF;

// ---------------- актёры (рисуются каждый кадр)
function spriteBox(P) { const Wd = P.headW; const probe = buildCharacter({ ...P, mood: "smile" }, "pr"); return { Bs: Math.max((-probe.top + 0.9 * Wd) * 1.22, 3.6 * Wd), yBot: 0.18 * Wd }; }
function makeActor(P, px) {
  const { Bs, yBot } = spriteBox(P); const canvas = document.createElement("canvas"); canvas.width = canvas.height = px; const ctx = canvas.getContext("2d"); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(Bs * K, Bs * K), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, fog: false })); mesh.position.y = (Bs / 2 - yBot) * K + 0.035;
  const g = new THREE.Group(); g.add(mesh); scene.add(g);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x05030f, transparent: true, opacity: 0.38, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const img = new Image(); let last = "";
  return { P, g, mesh, shadow, Bs, hands: null, async draw(pose, o) {
    const r = buildCharacter({ ...P, mood: o.mood, sweat: o.sweat, look: o.look, blink: o.blink, noShadow: true, pose }, "a");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
    if (svg !== last) { img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); ctx.clearRect(0, 0, px, px); ctx.drawImage(img, 0, 0, px, px); tex.needsUpdate = true; last = svg; }
    this.hands = r.hands; return r.hands; } };
}
const ACT = {}; for (const [k, P] of Object.entries(MAIN)) ACT[k] = makeActor(P, k === "hero" || k === "commander" ? 1024 : 768);

// ---------------- толпа: варианты спрайта заранее
const VAR = [["calm", "smile", 0], ["calm2", "deadpan", 0], ["lookL", "deadpan", -1], ["lookR", "deadpan", 1], ["angL", "angry", -1], ["angR", "angry", 1], ["shoutL", "shout", -1], ["shoutR", "shout", 1], ["shock", "shock", 0], ["worry", "worry", 0]];
const NUNIQ = 64; const CROWD = [];
{ const img = new Image();
  for (let i = 0; i < NUNIQ; i++) { const P = crowdPerson(i); const { Bs, yBot } = spriteBox(P); const px = i < 28 ? 320 : 192; const texs = {};
    for (const [vn, mood, look] of VAR) { const r = buildCharacter({ ...P, mood, look, noShadow: true, pose: idlePose(P, 0) }, "c"); const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); const c = document.createElement("canvas"); c.width = c.height = px; c.getContext("2d").drawImage(img, 0, 0, px, px); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texs[vn] = t; }
    CROWD.push({ P, Bs, yBot, texs }); }
}
const crowd = CROWD_POS.map(([x, z, id], n) => { const C = CROWD[id % NUNIQ]; const mat = new THREE.MeshBasicMaterial({ map: C.texs.calm, transparent: true, alphaTest: 0.05, fog: false }); const m = new THREE.Mesh(new THREE.PlaneGeometry(C.Bs * K, C.Bs * K), mat); m.position.y = (C.Bs / 2 - C.yBot) * K + 0.03; const g = new THREE.Group(); g.add(m); g.position.set(x, 0, z); scene.add(g);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), new THREE.MeshBasicMaterial({ color: 0x05030f, transparent: true, opacity: 0.32, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.scale.y = 0.45; sh.position.set(x, 0.012, z); scene.add(sh); return { g, m, mat, C, sh, n, ph: (n * 0.618) % 1 }; });

// ---------------- реквизит
const PROP = {};
{ const t = new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = 256; c.height = 340; const g = c.getContext("2d"); g.fillStyle = "#1d2a24"; g.beginPath(); g.roundRect(0, 0, 256, 340, 22); g.fill(); g.strokeStyle = "#4dffb0"; g.lineWidth = 8; g.strokeRect(10, 10, 236, 320); g.fillStyle = "#fff"; g.font = "900 40px Arial Black, Arial"; g.textAlign = "center"; g.fillText("ПРОПУСК", 128, 64); g.strokeStyle = "#4dffb0"; g.lineWidth = 24; g.lineCap = "round"; g.beginPath(); g.moveTo(70, 170); g.lineTo(115, 215); g.lineTo(195, 120); g.stroke(); g.fillStyle = "#4dffb0"; g.font = "900 28px Arial"; g.fillText("ДЕЙСТВИТЕЛЕН", 128, 290); return c; })()); t.colorSpace = THREE.SRGBColorSpace;
  PROP.pass = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.225), new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false })); scene.add(PROP.pass);
  const mkScan = () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.17, 0.04), new THREE.MeshStandardMaterial({ color: "#f2c230" })); b.position.y = 0.06; g.add(b); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.05), new THREE.MeshBasicMaterial({ color: "#1a2a3a" })); sc.position.set(0, 0.1, 0.021); g.add(sc); const led = new THREE.Mesh(new THREE.CircleGeometry(0.014, 12), new THREE.MeshBasicMaterial({ color: "#3dff8a", fog: false })); led.position.set(0, 0.035, 0.022); g.add(led); const gl = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x3dff8a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.set(0.12, 0.12, 1); gl.position.copy(led.position); g.add(gl); g.userData = { led, gl }; scene.add(g); return g; };
  PROP.scan = mkScan(); PROP.scan2 = mkScan();
  const ct = new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = 256; c.height = 340; const g = c.getContext("2d"); g.fillStyle = "#8a5a32"; g.beginPath(); g.roundRect(0, 0, 256, 340, 16); g.fill(); g.fillStyle = "#f6f2e6"; g.fillRect(18, 40, 220, 286); g.fillStyle = "#c9c9d2"; g.fillRect(88, 14, 80, 40); g.fillStyle = "#1d2a6a"; g.font = "700 26px Arial"; g.textAlign = "left"; g.fillText("ЭКСПЕРИМЕНТ 7", 30, 84); g.font = "italic 700 30px Arial"; g.fillText("Изгнан: 1", 30, 150); g.fillText("Время:", 30, 200); g.fillStyle = "#b8262f"; g.font = "900 44px Arial"; g.fillText("9 мин", 60, 258); return c; })()); ct.colorSpace = THREE.SRGBColorSpace;
  PROP.clip = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.265), new THREE.MeshBasicMaterial({ map: ct, side: THREE.DoubleSide, fog: false, toneMapped: false })); scene.add(PROP.clip); }
// ---------------- экраны
function drawScreen(s, t) {
  const c = WD.screenCanvas, g = c.getContext("2d"), Wd = c.width, Ht = c.height; const red = s.mode !== "seats";
  g.fillStyle = red ? "#2a0608" : "#041a14"; g.fillRect(0, 0, Wd, Ht);
  for (let y = 0; y < Ht; y += 6) { g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, y, Wd, 2); }
  const col = red ? "#ff4a3a" : "#4dffb0"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 18;
  const T = (txt, y, sz) => { g.font = `900 ${sz}px Arial Black, Arial`; g.fillText(txt, Wd / 2, y); };
  if (s.mode === "seats") { T("МЕСТ", 90, 64); T("100", 230, 190); T("ВСЕ ЗАНЯТЫ", 400, 70); g.font = "700 30px Arial"; g.fillText("● ГЕРМЕТИЧНОСТЬ: НОРМА", Wd / 2, 490); }
  else if (s.mode === "alert" || s.mode === "denied") {
    const blink = Math.sin(t * 7) > -0.3; if (blink) T("ВНИМАНИЕ!", 70, 66); T("ОБНАРУЖЕНО", 150, 54); T(String(s.count ?? 101), 255, 140); T("ЧЕЛОВЕК", 352, 52);
    g.fillStyle = "#ffd23a"; g.shadowColor = "#ffd23a"; const sec = Math.max(0, Math.ceil(s.timer)); T(`${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`, 462, 96);
    if (s.mode === "denied") { g.shadowBlur = 0; g.fillStyle = "rgba(120,0,0,.92)"; g.fillRect(0, 0, Wd, Ht); g.fillStyle = "#fff"; g.strokeStyle = "#ff2a2a"; g.lineWidth = 12; g.strokeRect(30, 30, Wd - 60, Ht - 60); g.font = "900 120px Arial Black, Arial"; g.fillText("ДОСТУП", Wd / 2, 190); g.fillText("ЗАПРЕЩЁН", Wd / 2, 340); }
  } else if (s.mode === "extra") { if (Math.sin(t * 7) > -0.3) T("ВНИМАНИЕ!", 110, 80); T("ОБНАРУЖЕН", 240, 66); T("ЛИШНИЙ ЧЕЛОВЕК", 340, 66); }
  else if (s.mode === "final") { T("МЕСТ: 99", 170, 130); g.fillStyle = "#ffd23a"; g.shadowColor = "#ffd23a"; T("ЛЮДЕЙ: 100", 360, 130); }
  g.shadowBlur = 0; WD.screenTex.needsUpdate = true;
  const gc = red ? 0xff3a2a : 0x60ffc0; WD.screenGlow.material.color.setHex(gc); WD.screenLight.color.setHex(gc);
}
function drawTerm(mode, t) { const c = WD.termCanvas, g = c.getContext("2d"); g.fillStyle = "#06120c"; g.fillRect(0, 0, 512, 320); g.font = "700 30px monospace"; g.fillStyle = "#4dffb0"; g.textAlign = "left";
  g.fillText("> ОПЛОТ v3.1", 24, 50); g.fillText("> АДМИН: КОМАНДИР", 24, 95); g.fillText("> ОТКРЫТЬ ДАННЫЕ_", 24, 140);
  if (mode === "denied") { g.fillStyle = "#c0140c"; g.fillRect(16, 170, 480, 120); g.fillStyle = "#fff"; g.font = "900 46px Arial Black, Arial"; g.textAlign = "center"; g.fillText("ДОСТУП", 256, 218); g.fillText("ЗАПРЕЩЁН", 256, 268); } WD.termTex.needsUpdate = true; }
function drawCD(n, on) { const c = WD.cdCanvas, g = c.getContext("2d"); g.fillStyle = "#1a0404"; g.fillRect(0, 0, 256, 128); g.fillStyle = on ? "#ff3a2a" : "#5a1410"; g.font = "900 84px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "#ff3a2a"; g.shadowBlur = on ? 14 : 0; g.fillText(`00:${String(Math.max(0, n)).padStart(2, "0")}`, 128, 68); g.shadowBlur = 0; WD.cdTex.needsUpdate = true; }

// ---------------- пост-обработка
const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 6, aperture: 0.0001, maxblur: 0.012 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.12 }, vig: { value: 0.42 }, flash: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig,flash;uniform vec3 tint;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat)*tint;col=(col-.5)*1.06+.5;vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*1.8;col=mix(col,vec3(1.),flash);gl_FragColor=vec4(col,1.);}" }); composer.addPass(grade);
const feedCam = new THREE.PerspectiveCamera(70, 4 / 3, 0.1, 80);

// ---------------- кадр
const capEl = document.getElementById("cap"); const dirMem = {};
function fdOf(name, cam, vx, vz) { const fx = cam.look[0] - cam.pos[0], fz = cam.look[2] - cam.pos[2], L = Math.hypot(fx, fz) || 1; const rx = -fz / L, rz = fx / L; const h = Math.hypot(vx, vz); if (h < 0.05) return { fd: dirMem[name] ?? 1, sideK: 0.35 }; const d = (vx * rx + vz * rz) / h; const fd = Math.abs(d) < 0.06 ? (dirMem[name] ?? 1) : Math.sign(d); dirMem[name] = fd; return { fd, sideK: clamp(Math.abs(d), 0.22, 1) }; }
function handW(a, hand) { a.g.updateMatrixWorld(true); return a.g.localToWorld(new THREE.Vector3(hand[0] * K, -hand[1] * K + 0.035, 0.05)); }
const tmpV = new THREE.Vector3();

window.renderFrame = async (f) => {
  const t = f / FPS, S = frameState(f); const cam = window.__cam || S.cam;
  camera.position.set(...cam.pos); camera.lookAt(...cam.look); camera.rotation.z += cam.roll || 0; camera.fov = cam.fov; camera.updateProjectionMatrix();
  // освещение по локации
  const out = S.loc === "out";
  WD.sun.intensity = out ? 2.6 : 0; WD.sky.visible = out || S.loc === "lab"; WD.sunDisc.forEach((m) => (m.visible = out)); WD.hemi.intensity = out ? 1.1 : 0.42; WD.hemi.color.set(out ? "#cfe0ff" : "#b8c4ff"); scene.fog.color.set(out ? "#cfe0f0" : "#141220"); scene.fog.near = out ? 60 : 18; scene.fog.far = out ? 260 : 60; scene.background.set(out ? "#9fd0ff" : "#0b0a12");
  const hallOn = S.hallLight ?? 1; WD.hallLights.forEach((l, i) => (l.intensity = (i === WD.hallLights.length - 1 ? 0.9 : 9) * hallOn));
  const AL = S.alarm || 0, fl = 0.5 + 0.5 * Math.sin(t * 8.5); WD.alarm.forEach((a, i) => { const k = AL * (i ? 1 - fl : fl); a.l.intensity = 30 * k; a.bulb.material.emissiveIntensity = 0.2 + 3 * k; a.gl.material.opacity = 0.9 * k; });
  WD.hemi.color.lerp(new THREE.Color("#ff3a3a"), 0.35 * AL * fl);
  const AA = S.airAlarm || 0, fl2 = 0.5 + 0.5 * Math.sin(t * 10); WD.airLamps.forEach((a) => { a.l.intensity = 14 * AA * fl2; a.bulb.material.emissiveIntensity = 0.2 + 3 * AA * fl2; a.gl.material.opacity = 0.9 * AA * fl2; }); WD.airLight.intensity = 5 * (1 - 0.6 * AA);
  WD.corridorLight.intensity = 18 * (0.6 + 0.4 * Math.sin(t * 6));
  // двери
  WD.door.position.x = 2.75 * (1 - (S.doorClose ?? 1)); WD.innerDoor.position.y = 1.3 + 2.5 * (S.innerOpen ?? 0); WD.outerDoor.position.z = -3.7 - 1.5 * (S.outerOpen ?? 0);
  WD.btn.position.y = 1.13 - 0.035 * (S.btnPress ?? 0); WD.btn.material.emissiveIntensity = 0.4 + 2 * (S.btnPress ?? 0);
  WD.cars.forEach((c) => { const z = ((c.off + t * c.v) % 120) - 60; c.g.position.set(c.lane, 0, c.dir * z); c.g.rotation.y = c.dir > 0 ? 0 : Math.PI; });
  // экраны
  drawScreen(S.screen, t); drawTerm(S.term, t); drawCD(S.cd ?? 10, (S.airAlarm || 0) > 0);
  // актёры
  const SX = {}; for (const [k, s] of Object.entries(S.actors)) { tmpV.set(s.x, 1.0, s.z).project(camera); SX[k] = tmpV.x; }
  for (const [k, a] of Object.entries(ACT)) {
    const s = S.actors[k]; a.g.visible = a.shadow.visible = !!s; if (!s) continue;
    const { fd, sideK } = s.fd ? { fd: s.fd, sideK: s.sideK ?? 0.9 } : fdOf(k, cam, s.vx || 0, s.vz || 0);
    let pose; if (s.gait && s.vW > 0.25) pose = gaitPose(a.P, GAITS[s.gait], s.gu, s.vW, fd, sideK, 1); else pose = idlePose(a.P, t + (k.length * 0.37), fd);
    if (s.pose) Object.assign(pose, typeof s.pose === "function" ? s.pose(pose, fd, SX) : s.pose);
    await a.draw(pose, { mood: s.mood || "deadpan", look: s.look ?? 0, sweat: s.sweat || 0, blink: s.blink });
    a.g.position.set(s.x, (s.y || 0) + (s.dy || 0), s.z); a.g.rotation.y = Math.atan2(camera.position.x - s.x, camera.position.z - s.z);
    a.mesh.material.color.setRGB(...(S.tint || [1, 1, 1]));
    a.shadow.position.set(s.x, (s.y || 0) + 0.014, s.z); a.shadow.scale.set(0.34, 0.15, 1);
  }
  // реквизит в руках
  const hs = S.actors.hero; PROP.pass.visible = !!(hs && hs.pass > 0.25 && ACT.hero.hands); if (PROP.pass.visible) { const p = handW(ACT.hero, ACT.hero.hands.R); PROP.pass.position.copy(p).add(new THREE.Vector3(0, 0.07, 0)); PROP.pass.quaternion.copy(camera.quaternion); PROP.pass.scale.setScalar((0.6 + 0.4 * hs.pass) * 1.5); }
  PROP.scan.visible = false; PROP.scan2.visible = false; for (const [k, pr] of [["guardA", PROP.scan], ["guardB", PROP.scan2]]) { const s = S.actors[k]; if (!s || !s.scan || !ACT[k].hands) continue; pr.visible = true; const p = handW(ACT[k], ACT[k].hands.R); pr.position.copy(p); pr.quaternion.copy(camera.quaternion); const on = (t * 1.7 + (k === "guardB" ? 0.5 : 0)) % 1 < 0.25; pr.userData.led.material.color.set(on ? "#3dff8a" : "#1a5a3a"); pr.userData.gl.material.opacity = on ? 0.9 : 0; }
  const sa = S.actors.sciA; PROP.clip.visible = !!(sa && sa.write && ACT.sciA.hands); if (PROP.clip.visible) { const l = handW(ACT.sciA, ACT.sciA.hands.L), r = handW(ACT.sciA, ACT.sciA.hands.R); PROP.clip.position.copy(l).add(r).multiplyScalar(0.5).add(new THREE.Vector3(0, -0.03, 0)); PROP.clip.quaternion.copy(camera.quaternion); PROP.clip.rotateX(-0.25); PROP.clip.rotateZ(0.08); }
  // проп: пропуск / сканер / планшет — в руке
  // толпа
  const heroS = S.actors.hero; let hsx = 0; if (heroS) { tmpV.set(heroS.x, 1.2, heroS.z).project(camera); hsx = tmpV.x; }
  for (const c of crowd) { const vis = S.crowdVis ? S.crowdVis(c.n) : true; const dcam = Math.hypot(c.g.position.x - camera.position.x, c.g.position.z - camera.position.z); const vis2 = vis && dcam > (S.hideNear ?? 1.5); c.g.visible = c.sh.visible = vis2; if (!vis2) continue;
    let v = S.crowd || "calm"; if (v === "look0") v = c.n % 3 ? "shock" : "worry"; if (v === "calm") v = c.n % 3 ? "calm2" : "calm"; else if (v === "look" || v === "ang" || v === "shout") { tmpV.set(c.g.position.x, 1.2, c.g.position.z).project(camera); const side = hsx < tmpV.x ? "L" : "R"; v = (v === "look" ? "look" : v === "ang" ? "ang" : (c.n % 2 ? "shout" : "ang")) + side; if (S.crowdMix && c.n % 4 === 1) v = "worry"; }
    c.mat.map = c.C.texs[v] || c.C.texs.calm; c.g.rotation.y = Math.atan2(camera.position.x - c.g.position.x, camera.position.z - c.g.position.z);
    const br = Math.sin(t * 2.1 + c.ph * 6.28); c.m.scale.set(1 - 0.006 * br, 1 + 0.012 * br, 1); c.mat.color.setRGB(...(S.tint || [1, 1, 1])); }
  // мониторы лаборатории: картинка из зала
  if (S.loc === "lab" || S.loc === "out") { feedCam.position.set(-7, 3.9, 5.2); feedCam.lookAt(0, 0.8, -8); const vis = WD.sky.visible; WD.sky.visible = false; const sb = scene.background.clone(); scene.background.set("#0b0a12"); const hl = WD.hallLights.map((l) => l.intensity); WD.hallLights.forEach((l, i) => (l.intensity = i === WD.hallLights.length - 1 ? 0.9 : 9)); renderer.setRenderTarget(WD.feedRT); renderer.render(scene, feedCam); renderer.setRenderTarget(null); WD.hallLights.forEach((l, i) => (l.intensity = hl[i])); scene.background.copy(sb); WD.sky.visible = vis; }
  // DoF + переходы
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); bokeh.uniforms.focus.value = cam.focus ?? dist; bokeh.uniforms.aperture.value = Math.min(0.00045, 0.0007 / Math.max(1.2, dist)) * (cam.dof ?? 1); bokeh.uniforms.maxblur.value = 0.012;
  renderer.domElement.style.filter = S.blur > 0.4 ? `blur(${S.blur.toFixed(1)}px)` : "none"; grade.uniforms.flash.value = S.flash || 0; grade.uniforms.tint.value.set(...(S.grade || [1, 1, 1]));
  composer.render();
  // субтитры
  const cp = S.cap; capEl.textContent = cp ? cp.text : ""; capEl.className = cp && cp.y ? "y" : ""; capEl.style.transform = `translate(-50%,0) scale(${cp ? (0.8 + 0.2 * Math.min(1, Math.max(0, t - cp.a) / 0.1)).toFixed(3) : 1})`;
  return { t };
};
window.NF = NF; window.__ready = true;
