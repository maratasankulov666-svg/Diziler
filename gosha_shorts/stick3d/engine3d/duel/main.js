// ДУЭЛЬ — движок кадра: мир, актёры (2D-риг на билбордах), горожане, реквизит (револьвер, кружки, телефон), эффекты, накладки, субтитры.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildWorld, TABLE } from "./world.js";
import { buildCharacter, INK } from "../rig/char.js";
import { GAITS, gaitPose, idlePose, clamp } from "../rig/motion.js";
import { MAIN, townPerson, REV } from "./cast.js";
import { initShots, frameState, FPS, PHONE } from "./shots.js";

const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const W = 720, H = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 600);
const WD = buildWorld(scene); scene.background = new THREE.Color("#9fd0ff");
const data = { words: await (await fetch("/duel/data/words.json")).json(), lines: await (await fetch("/duel/data/lines.json")).json() };
const TL = initShots(data); const NF = TL.NF;
const f1 = (n) => (Math.round(n * 10) / 10).toString();

// ---------------- реквизит в SVG спрайта (револьвер, вспышка, дым, кружки)
function gunSvg(P, r, g) { // g: {side, ang, flash, smoke, blow}
  const Wd = P.headW, hp = r.hands[g.side < 0 ? "L" : "R"]; const sx = g.side < 0 ? -1 : 1;
  const tr = `translate(${f1(hp[0])},${f1(hp[1])}) scale(${sx},1) rotate(${f1(-(g.ang || 0))}) translate(${f1(0.1 * Wd)},${f1(-0.1 * Wd)})`;
  let s = `<g transform="${tr}">${REV(Wd)}`;
  if (g.flash > 0) { const R1 = 0.34 * Wd * (0.7 + 0.5 * g.flash), cx = 0.5 * Wd + R1 * 0.6, cy = -0.01 * Wd; let pts = ""; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, rr = i % 2 ? R1 * 0.42 : R1 * (i % 4 ? 0.8 : 1.1); pts += `${f1(cx + Math.cos(a) * rr * 1.3)},${f1(cy + Math.sin(a) * rr * 0.75)} `; } s += `<polygon points="${pts}" fill="#ffd23a" stroke="#ff7a1a" stroke-width="${f1(0.03 * Wd)}" opacity="${g.flash.toFixed(2)}"/><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(R1 * 0.45)}" ry="${f1(R1 * 0.28)}" fill="#fff8d0" opacity="${g.flash.toFixed(2)}"/>`; }
  s += `</g>`;
  if (g.smoke !== undefined && g.smoke > 0.05 && g.smoke < 2.6) { // дымок из ствола: поднимается и тает (координаты — после поворота ствола)
    const a = (-(g.ang || 0)) * Math.PI / 180; const mx = hp[0] + sx * (Math.cos(a) * 0.54 * Wd - Math.sin(a) * -0.11 * Wd), my = hp[1] + (Math.sin(a) * 0.54 * Wd + Math.cos(a) * -0.11 * Wd);
    for (let i = 0; i < 4; i++) { const d = g.smoke - i * 0.25; if (d < 0) continue; const k = clamp(d / 2.2); const rr = (0.05 + 0.12 * k) * Wd; const op = 0.55 * (1 - k) * clamp(d / 0.15);
      s += `<circle cx="${f1(mx + Math.sin(d * 2.3 + i) * 0.05 * Wd + (g.blow ? -sx * g.blow * 0.4 * Wd : 0))}" cy="${f1(my - d * 0.42 * Wd)}" r="${f1(rr)}" fill="#e8e4dc" opacity="${op.toFixed(2)}"/>`; } }
  return s;
}
function mugSvg(hp, Wd) { const w = 0.22 * Wd, h = 0.28 * Wd, x = hp[0] - w / 2, y = hp[1] - h * 0.55; return `<g><path d="M${f1(x + w)},${f1(y + h * 0.25)} q${f1(w * 0.45)},0 ${f1(w * 0.45)},${f1(h * 0.3)} q0,${f1(h * 0.3)} ${f1(-w * 0.45)},${f1(h * 0.3)}" fill="none" stroke="${INK}" stroke-width="${f1(0.045 * Wd)}"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(0.03 * Wd)}" fill="#f2a81e" stroke="${INK}" stroke-width="${f1(0.025 * Wd)}"/><rect x="${f1(x + w * 0.12)}" y="${f1(y + h * 0.2)}" width="${f1(w * 0.16)}" height="${f1(h * 0.65)}" fill="#ffd77a" opacity="0.8"/><path d="M${f1(x - 0.02 * Wd)},${f1(y + 0.02 * Wd)} q${f1(w * 0.15)},${f1(-0.1 * Wd)} ${f1(w * 0.35)},${f1(-0.04 * Wd)} q${f1(w * 0.2)},${f1(-0.09 * Wd)} ${f1(w * 0.4)},0 q${f1(w * 0.2)},${f1(-0.04 * Wd)} ${f1(w * 0.3)},${f1(0.04 * Wd)} z" fill="#fffaf0" stroke="${INK}" stroke-width="${f1(0.02 * Wd)}"/></g>`; }

// ---------------- актёры: спрайт на «шарнире» у стоп (для падения лицом вперёд)
function spriteBox(P) { const Wd = P.headW; const probe = buildCharacter({ ...P, mood: "smile" }, "pr"); return { Bs: Math.max((-probe.top + 0.9 * Wd) * 1.3, 3.8 * Wd), yBot: 0.18 * Wd }; }
function makeActor(P, px) {
  const { Bs, yBot } = spriteBox(P); const canvas = document.createElement("canvas"); canvas.width = canvas.height = px; const ctx = canvas.getContext("2d"); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(Bs * K, Bs * K), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, fog: false })); mesh.position.y = (Bs / 2 - yBot) * K + 0.0;
  const piv = new THREE.Group(); piv.add(mesh); const g = new THREE.Group(); g.add(piv); scene.add(g);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x2a1408, transparent: true, opacity: 0.34, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const img = new Image(); let last = "";
  return { P, g, piv, mesh, shadow, Bs, yBot, hands: null, async draw(pose, o) {
    const r = buildCharacter({ ...P, mood: o.mood, sweat: o.sweat, look: o.look, blink: o.blink, noShadow: true, gunOut: !!pose.gun, pose }, "a");
    let extra = ""; if (pose.gun) extra += gunSvg(P, r, pose.gun); if (pose.mugs) extra += mugSvg(r.hands.L, P.headW) + mugSvg(r.hands.R, P.headW);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}${extra}</svg>`;
    if (svg !== last) { img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); ctx.clearRect(0, 0, px, px); ctx.drawImage(img, 0, 0, px, px); tex.needsUpdate = true; last = svg; }
    this.hands = r.hands; return r; } };
}
const ACT = {}; for (const [k, P] of Object.entries(MAIN)) ACT[k] = makeActor(P, k === "hero" || k === "bill" ? 1280 : 896);
// точка SVG спрайта -> мир
function svgW(a, pt) { a.g.updateMatrixWorld(true); return a.piv.localToWorld(new THREE.Vector3(pt[0] * K, -pt[1] * K, 0.03)); }

// ---------------- горожане на террасах (спрайты заранее, без покадровой перерисовки)
const TOWN_POS = [[-14.2, -6.0], [-11.6, -6.1], [-7.8, -5.9], [-5.0, -6.1], [-1.6, -6.0], [1.4, -6.1], [5.0, -5.9], [7.8, -6.0], [10.6, -5.9], [16.4, -6.0], [-3.4, -5.95], [12.2, -6.1]];
const TVAR = [["calm", "smile", 0], ["calm2", "deadpan", 0], ["shock", "shock", 0], ["lookL", "deadpan", -1], ["lookR", "deadpan", 1]];
const TOWN = []; { const img = new Image();
  for (let i = 0; i < TOWN_POS.length; i++) { const P = townPerson(i + 3); const { Bs, yBot } = spriteBox(P); const px = 384; const texs = {};
    for (const [vn, mood, look] of TVAR) { const r = buildCharacter({ ...P, mood, look, noShadow: true, pose: idlePose(P, 0) }, "t"); const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); const c = document.createElement("canvas"); c.width = c.height = px; c.getContext("2d").drawImage(img, 0, 0, px, px); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texs[vn] = t; }
    const [x, z] = TOWN_POS[i]; const mat = new THREE.MeshBasicMaterial({ map: texs.calm, transparent: true, alphaTest: 0.05, fog: false }); const m = new THREE.Mesh(new THREE.PlaneGeometry(Bs * K, Bs * K), mat); m.position.y = (Bs / 2 - yBot) * K + 0.3; const g = new THREE.Group(); g.add(m); g.position.set(x, 0, z); scene.add(g);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: 0x2a1408, transparent: true, opacity: 0.3, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.scale.y = 0.45; sh.position.set(x, 0.305, z); scene.add(sh);
    TOWN.push({ g, mat, texs, sh, n: i }); } }

// ---------------- телефон
const phone = new THREE.Group(); { const body = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), new THREE.MeshStandardMaterial({ color: "#16161c", roughness: 0.35, metalness: 0.3 })); phone.add(body);
  const st = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 256; const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 128, 256); gr.addColorStop(0, "#3a7bd5"); gr.addColorStop(1, "#8a4ad5"); g.fillStyle = gr; g.fillRect(0, 0, 128, 256); g.fillStyle = "#fff"; g.font = "700 40px Arial"; g.textAlign = "center"; g.fillText("12:00", 64, 70); g.font = "700 16px Arial"; g.fillText("суббота", 64, 96); for (let i = 0; i < 8; i++) { g.fillStyle = ["#f2c94a", "#4dffb0", "#ff6a6a", "#fff"][i % 4]; g.beginPath(); g.roundRect(14 + (i % 4) * 27, 160 + Math.floor(i / 4) * 34, 20, 20, 5); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.138), new THREE.MeshBasicMaterial({ map: st, toneMapped: false })); scr.position.z = 0.0065; phone.add(scr); scene.add(phone); }

// ---------------- эффекты: пыль при падении, вспышка-свет у ствола
const puffTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.6, "rgba(255,255,255,.6)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
const PUFFS = Array.from({ length: 36 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xd9b27a, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); return s; });
const muzzleLight = new THREE.PointLight("#ffc060", 0, 6, 1.5); scene.add(muzzleLight); const muzzleGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xffd070, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); scene.add(muzzleGlow);

// ---------------- пост-обработка
const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 6, aperture: 0.0001, maxblur: 0.01 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.12 }, vig: { value: 0.38 }, flash: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig,flash;uniform vec3 tint;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat)*tint;col=(col-.5)*1.06+.5;vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*1.8;col=mix(col,vec3(1.,.97,.85),flash);gl_FragColor=vec4(col,1.);}" }); composer.addPass(grade);

// ---------------- накладки (2D)
const ov = document.getElementById("ov"), og = ov.getContext("2d");
function drawOverlay(S, f) {
  og.clearRect(0, 0, W, H); const fx = S.fx;
  if (fx.speed > 0) { let s = Math.floor(f / 3) * 9301 + 17; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; og.save(); og.globalAlpha = 0.55 * fx.speed; og.fillStyle = "#fff8e0";
    for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, r0 = 330 + r() * 120, r1 = r0 + 260 + r() * 300, w = 3 + r() * 7; const cx = 360, cy = 560; og.beginPath(); og.moveTo(cx + Math.cos(a - 0.004 * w) * r0, cy + Math.sin(a - 0.004 * w) * r0); og.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); og.lineTo(cx + Math.cos(a + 0.004 * w) * r0, cy + Math.sin(a + 0.004 * w) * r0); og.fill(); } og.restore(); }
  if (fx.bubble) { const b = fx.bubble; const v = new THREE.Vector3(...b.anchor).project(camera); const hx = (v.x * 0.5 + 0.5) * W, hy = (-v.y * 0.5 + 0.5) * H; const bx = Math.min(560, Math.max(170, hx + 150)), by = Math.max(150, hy - 170); const k = b.k;
    og.save(); og.translate(bx, by); og.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); og.globalAlpha = k; og.lineWidth = 7; og.strokeStyle = "#1d1418"; og.fillStyle = "#fff";
    og.beginPath(); const rw = 175, rh = 85; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; const px = Math.cos(a) * rw, py = Math.sin(a) * rh; if (i === 0) og.moveTo(px, py); else { const a0 = ((i - 0.5) / 12) * Math.PI * 2; og.quadraticCurveTo(Math.cos(a0) * rw * 1.18, Math.sin(a0) * rh * 1.25, px, py); } } og.closePath(); og.fill(); og.stroke();
    for (const [dx, dy, rr] of [[-120, 110, 18], [-150, 150, 11]]) { og.beginPath(); og.arc(dx, dy, rr, 0, 7); og.fill(); og.stroke(); }
    og.fillStyle = "#1d1418"; og.textAlign = "center"; og.textBaseline = "middle"; let fs = 40; og.font = `900 ${fs}px Arial Black, Arial`; const tw = og.measureText(b.text).width; if (tw > 300) { fs = Math.floor(40 * 300 / tw); og.font = `900 ${fs}px Arial Black, Arial`; } og.fillText(b.text, 0, 4); og.restore(); }
  if (fx.loading) { const L = fx.loading; og.save(); og.globalAlpha = L.k; og.fillStyle = "rgba(10,20,40,.78)"; og.beginPath(); og.roundRect(110, 150, 500, 140, 24); og.fill(); og.strokeStyle = "#8fd0ff"; og.lineWidth = 5; og.stroke(); og.fillStyle = "#e8f4ff"; og.font = "900 34px Arial Black, Arial"; og.textAlign = "center"; og.fillText("ПРИНИМАЮ РЕШЕНИЕ…", 360, 200);
    og.fillStyle = "#24324a"; og.beginPath(); og.roundRect(150, 228, 420, 34, 17); og.fill(); og.fillStyle = "#8fd0ff"; og.beginPath(); og.roundRect(150, 228, Math.max(34, 420 * L.p), 34, 17); og.fill(); og.fillStyle = "#fff"; og.font = "900 24px Arial"; og.fillText(Math.round(L.p * 97) + "%", 360, 253); og.restore(); }
}

// ---------------- кадр
const capEl = document.getElementById("cap");
const LOC = {
  day: { skyDay: 1, skyDusk: 0, sun: 2.8, sunPos: [20, 60, 30], sunCol: "#fff1d6", hemi: 1.3, hemiC: "#e4eeff", hemiG: "#c09a6a", fog: "#f2d9b0", near: 60, far: 320, bg: "#9fd0ff", inHemi: 0, lamps: 0 },
  dusk: { skyDay: 0, skyDusk: 1, sun: 2.4, sunPos: [-60, 13, 12], sunCol: "#ff9a5a", hemi: 0.75, hemiC: "#ffb48a", hemiG: "#5a3a4a", fog: "#e89a6a", near: 50, far: 300, bg: "#f07a4a", inHemi: 0, lamps: 0 },
  in: { skyDay: 0, skyDusk: 0, sun: 0, sunPos: [20, 60, 30], sunCol: "#fff1d6", hemi: 0.12, hemiC: "#cfe4ff", hemiG: "#b08a5a", fog: "#1a0f0a", near: 12, far: 40, bg: "#1a0f0a", inHemi: 0.75, lamps: 9 },
};
const tmpV = new THREE.Vector3();
window.renderFrame = async (f) => {
  const S = frameState(f); const t = S.t; const cam = window.__cam || S.cam;
  camera.position.set(...cam.pos); camera.lookAt(...cam.look); camera.rotation.z += cam.roll || 0; camera.fov = cam.fov; camera.updateProjectionMatrix();
  const L = LOC[S.loc]; WD.skyDay.visible = !!L.skyDay; WD.skyDusk.visible = !!L.skyDusk; WD.sunDisc.forEach((m) => (m.visible = !!L.skyDay)); WD.duskDisc.forEach((m) => (m.visible = !!L.skyDusk));
  WD.sun.intensity = L.sun; WD.sun.position.set(...L.sunPos); WD.sun.color.set(L.sunCol); WD.hemi.intensity = L.hemi; WD.hemi.color.set(L.hemiC); WD.hemi.groundColor.set(L.hemiG); scene.fog.color.set(L.fog); scene.fog.near = L.near; scene.fog.far = L.far; scene.background.set(L.bg); WD.inHemi.intensity = L.inHemi; WD.lamps.forEach((l) => (l.intensity = L.lamps));
  // перекати-поле
  WD.tumble.visible = S.tumble !== null; if (S.tumble !== null) { const x = -7 + S.tumble * 2.4; WD.tumble.position.set(x, 0.42 + Math.abs(Math.sin(S.tumble * 3.2)) * 0.28, -2.6); WD.tumble.rotation.set(0, 0.3, -x / 0.45); }
  // горожане
  for (const p of TOWN) { const vis = !!S.town; p.g.visible = p.sh.visible = vis; if (!vis) continue; let v = S.town === "calm" ? (p.n % 2 ? "calm2" : "calm") : S.town; if (v === "look") v = p.g.position.x < 1.5 ? "lookR" : "lookL"; p.mat.map = p.texs[v]; p.g.rotation.y = Math.atan2(camera.position.x - p.g.position.x, camera.position.z - p.g.position.z); }
  // актёры
  let muzzle = null; const puffSrc = [];
  for (const [k, a] of Object.entries(ACT)) {
    const s = S.actors[k]; a.g.visible = a.shadow.visible = !!s; if (!s) continue;
    const fd = s.fd ?? (s.vx >= 0 ? 1 : -1);
    let pose; if (s.gait && s.vW > 0.25) pose = gaitPose(a.P, GAITS[s.gait], s.gu, s.vW, fd, 0.9, 1); else pose = idlePose(a.P, t * 0.8 + k.length * 0.37, fd);
    pose = s.poseFn(pose);
    const r = await a.draw(pose, { mood: s.mood || "deadpan", look: s.look ?? 0, sweat: s.sweat || 0, blink: s.blink });
    a.g.position.set(s.x, s.y || 0, s.z); a.g.rotation.y = Math.atan2(camera.position.x - s.x, camera.position.z - s.z);
    const fall = s.fall || 0; const bounce = s.fallT > 0.5 && s.fallT < 0.9 ? 0.06 * Math.sin((s.fallT - 0.5) / 0.4 * Math.PI) : 0;
    a.piv.rotation.z = -fd * (fall * 1.48 - bounce * 1.2); a.piv.position.y = 0.2 * fall + bounce * 0.3;
    a.mesh.material.color.setRGB(...S.tint);
    a.shadow.position.set(s.x + fd * 0.75 * fall, 0.014, s.z); a.shadow.scale.set(0.34 + 0.6 * fall, 0.15 + 0.08 * fall, 1);
    if (pose.gun && pose.gun.flash > 0) { const hp = r.hands.L; muzzle = svgW(a, [hp[0] - 0.62 * a.P.headW, hp[1] - 0.12 * a.P.headW]); }
    if (s.fallT !== undefined && s.fallT > 0.35 && s.fallT < 1.9) puffSrc.push([s.x + fd * 1.1, s.z, s.fallT - 0.35, k.length]);
  }
  // пыль
  let pi = 0; for (const [x, z, d, sd] of puffSrc) for (let i = 0; i < 12 && pi < PUFFS.length; i++, pi++) { const p = PUFFS[pi]; const a = (i / 12) * Math.PI * 2 + sd; const k = clamp(d / 1.5); const rr = 0.25 + 0.9 * Math.sqrt(k) * (0.7 + 0.3 * Math.sin(i * 2.1 + sd)); p.visible = true; p.position.set(x + Math.cos(a) * rr * 0.8, 0.12 + 0.35 * k * (0.5 + 0.5 * Math.sin(i * 1.7)), z + Math.sin(a) * rr * 0.5); const sc = 0.35 + 0.7 * k; p.scale.set(sc, sc, 1); p.material.opacity = 0.75 * (1 - k); p.material.color.set(S.loc === "dusk" ? "#e0a070" : "#d9b27a"); }
  for (; pi < PUFFS.length; pi++) PUFFS[pi].visible = false;
  // свет вспышки
  if (muzzle) { muzzleLight.position.copy(muzzle); muzzleLight.intensity = 25; muzzleGlow.position.copy(muzzle); muzzleGlow.scale.set(1.4, 1.4, 1); muzzleGlow.material.opacity = 0.9; } else { muzzleLight.intensity = 0; muzzleGlow.material.opacity = 0; }
  // телефон: на столе -> скользит -> падает -> пойман рукой (позиция берётся из реальной руки)
  phone.visible = S.loc === "in"; if (phone.visible) { const E = PHONE(), T = TABLE; const P0 = new THREE.Vector3(T.x + 0.02, T.y + 0.012, T.z + 0.3), P1 = new THREE.Vector3(T.x + 0.5, T.y + 0.012, T.z + 0.36); const flat = new THREE.Euler(-Math.PI / 2, 0, 0.5);
    const hs = S.actors.hero; const a = ACT.hero; let handNow = a.hands ? svgW(a, a.hands.L).add(new THREE.Vector3(0, 0.03, 0.02)) : P1.clone();
    let catchP = handNow; if (t < E.catch && hs) { const cp = hs.poseFn(idlePose(a.P, t * 0.8 + 4 * 0.37, -1)); const rr = buildCharacter({ ...a.P, mood: "deadpan", pose: { ...cp, arms: { ...cp.arms, L: cp.catchArm }, lean: -0.1 } }, "q"); catchP = svgW(a, rr.hands.L).add(new THREE.Vector3(0, 0.03, 0.02)); }
    if (t < E.slide0) { phone.position.copy(P0); phone.rotation.copy(flat); }
    else if (t < E.drop) { const u = clamp((t - E.slide0) / (E.drop - E.slide0)); phone.position.lerpVectors(P0, P1, u * u); phone.rotation.set(-Math.PI / 2, 0, 0.5 + 0.3 * u * u); }
    else if (t < E.catch) { const u = clamp((t - E.drop) / (E.catch - E.drop)); phone.position.set(P1.x + (catchP.x - P1.x) * u, P1.y + (catchP.y - P1.y) * u * u, P1.z + (catchP.z - P1.z) * u); phone.rotation.set(-Math.PI / 2 + 1.3 * u, 0.4 * u, 0.8); }
    else { phone.position.copy(handNow); const u = clamp((t - E.catch) / 0.3); const qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + 1.3, 0.4, 0.8)); const qb = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.25, 0, 0.12))); phone.quaternion.copy(qa.slerp(qb, u * u * (3 - 2 * u))); } }
  // DoF, грейд
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); bokeh.uniforms.focus.value = dist; bokeh.uniforms.aperture.value = Math.min(0.00035, 0.0006 / Math.max(1.2, dist)); bokeh.uniforms.maxblur.value = 0.01;
  grade.uniforms.flash.value = S.flash || 0; grade.uniforms.tint.value.set(...S.grade); grade.uniforms.sat.value = S.sat;
  composer.render(); drawOverlay(S, f);
  // субтитры
  const cp = S.cap; capEl.textContent = cp ? cp.text : ""; capEl.className = cp && cp.y ? "y" : ""; capEl.style.transform = `translate(-50%,0) scale(${cp ? (0.8 + 0.2 * Math.min(1, Math.max(0, t - cp.a) / 0.1)).toFixed(3) : 1})`;
  return { t };
};
window.NF = NF; window.__ready = true;
