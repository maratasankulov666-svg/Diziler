// The whole 3D world of the short: a big supermarket (inside + its parking lot under an aurora), a break room and a
// water-tower insert. Built once; story.ts poses it per frame (lights, doors, props, actors, camera).
// Materials go through shade.ts twoTone (stylised two-tone light) so the ink pass + grade give the cartoon look.
import * as THREE from "three";
import { twoTone, TONE, CHAR } from "./lib/shade";
import { ctex, rng } from "./lib/paint";
import { NOINK } from "./lib/ink";
import { cardShade, CARD_K } from "./lib/cardshade";
import { Pen, bodyFront, Outfit, FrontOpts, setLamp } from "./lib/toon";

export type V3 = [number, number, number];
const lamMats = new Map<string, THREE.MeshLambertMaterial>();
export const lam = (col: string, map?: THREE.Texture) => {
  const k = col + (map ? map.uuid : "");
  let m = lamMats.get(k);
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial({ color: col, map: map ?? null })); lamMats.set(k, m); }
  return m;
};
const glow = (col: string, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: true });
const BOX = new THREE.BoxGeometry(1, 1, 1);
export const box = (parent: THREE.Object3D, a: V3, b: V3, mat: THREE.Material, cast = true) => {
  const m = new THREE.Mesh(BOX, mat);
  m.scale.set(Math.abs(b[0] - a[0]) || 0.01, Math.abs(b[1] - a[1]) || 0.01, Math.abs(b[2] - a[2]) || 0.01);
  m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
};
const cyl = (parent: THREE.Object3D, r: number, h: number, at: V3, mat: THREE.Material, seg = 20) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
  m.position.set(...at); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
};

// ---------------- textures ----------------
const label = (key: string, w: number, h: number, bg: string, fg: string, text: string, font = "900 120px 'Archivo Black', Arial", border = "") =>
  ctex(key, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = border; g.lineWidth = h * 0.08; g.strokeRect(h * 0.04, h * 0.04, w - h * 0.08, h * 0.08 > 0 ? h - h * 0.08 : h); }
    g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + h * 0.04);
  });
const floorTex = () => ctex("floor", 1024, 1024, (g, r) => {
  const n = 8, s = 1024 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = 232 + Math.floor(r() * 14) - ((i + j) % 2 ? 10 : 0);
    g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.fillRect(i * s, j * s, s, s);
  }
  g.strokeStyle = "rgba(120,110,100,0.5)"; g.lineWidth = 3;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(1024, i * s); g.stroke(); }
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(90,80,70,${0.05 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, 7); g.fill(); }
});
const asphalt = () => ctex("asphalt", 1024, 1024, (g, r) => {
  g.fillStyle = "#4a4d55"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 4000; k++) { const v = 60 + r() * 40; g.fillStyle = `rgba(${v},${v},${v + 8},0.5)`; g.fillRect(r() * 1024, r() * 1024, 3, 3); }
  for (let k = 0; k < 12; k++) { g.strokeStyle = "rgba(30,30,35,0.6)"; g.lineWidth = 3; g.beginPath(); let x = r() * 1024, y = r() * 1024; g.moveTo(x, y);
    for (let i = 0; i < 6; i++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); }
});
const wallTex = (key: string, col: string, band: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { g.fillStyle = "rgba(0,0,0,0.05)"; g.fillRect(0, y, 512, 3); }
  for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 8, 8); }
  g.fillStyle = band; g.fillRect(0, 440, 512, 40);
});
const rollTex = () => ctex("rolldoor", 512, 512, (g) => {
  g.fillStyle = "#8f979e"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = "#6c747c"; g.fillRect(0, y + 24, 512, 8); g.fillStyle = "#b3bbc2"; g.fillRect(0, y, 512, 4); }
});
const clockTex = (h: number, m: number) => ctex(`clock${h}_${m}`, 256, 256, (g) => {
  g.fillStyle = "#fbf7ea"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = "#222"; g.stroke();
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.fillStyle = "#222"; g.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 8, 8, 16); }
  const hand = (a: number, l: number, w: number) => { g.strokeStyle = "#111"; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); g.stroke(); };
  hand(((h % 12) / 12 + m / 720) * Math.PI * 2, 60, 12); hand((m / 60) * Math.PI * 2, 92, 8);
  g.fillStyle = "#c0262d"; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill();
});

// ---------------- aurora sky ----------------
const skyMat = () => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { uTime: { value: 0 }, uAur: { value: 1 }, uTop: { value: new THREE.Color("#050817") }, uHor: { value: new THREE.Color("#14204a") } },
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform float uTime; uniform float uAur; uniform vec3 uTop; uniform vec3 uHor; varying vec3 vDir;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    void main(){
      float el = clamp(vDir.y, -0.2, 1.0), az = atan(vDir.x, vDir.z);
      vec3 c = mix(uHor, uTop, smoothstep(0.0, 0.6, el));
      // stars
      vec2 sp = vec2(az * 260.0, el * 260.0); vec2 cell = floor(sp), fr = fract(sp) - 0.5;
      float st = step(0.985, h(cell)) * smoothstep(0.12, 0.0, length(fr)) * smoothstep(0.05, 0.3, el);
      c += vec3(st) * 1.2;
      // aurora curtains: folded vertical rays, green base, magenta top
      float t = uTime;
      float fold = az * 3.0 + 0.8 * sin(az * 2.0 + t * 0.35) + 0.4 * n(vec2(az * 4.0, t * 0.2));
      float band = smoothstep(0.08, 0.0, abs(sin(fold) * 0.5 + 0.08 * n(vec2(az * 9.0, t * 0.5)) - (el - 0.38) * 0.9));
      float rays = 0.55 + 0.45 * n(vec2(az * 80.0 + t * 1.5, 1.0)) * n(vec2(az * 23.0 - t * 0.7, 3.0));
      float hgt = smoothstep(0.08, 0.25, el) * (1.0 - smoothstep(0.55, 0.95, el));
      float k = band * rays * hgt;
      float curtain = smoothstep(0.1, 0.0, abs(fract(fold / 6.2831) - 0.5) - 0.32) * hgt * rays;
      vec3 aur = mix(vec3(0.15, 1.6, 0.55), vec3(1.2, 0.25, 0.9), smoothstep(0.32, 0.7, el));
      float streak = pow(n(vec2(az * 140.0 + t * 0.8, el * 2.0)), 3.0);
      c += aur * (k * 1.5 * (0.6 + streak) + curtain * 0.16 * streak) * uAur;
      c += vec3(0.05, 0.35, 0.18) * smoothstep(0.35, 0.0, el) * uAur * 0.6;
      gl_FragColor = vec4(c, 1.0);
    }`,
});

// ---------------- character cards ----------------
const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
export type ActorPlace = { o: Outfit; x: number; y?: number; z: number; opts: FrontOpts; scale?: number; mirror?: boolean; roll?: number; lamp?: number; yaw?: number; sy?: number; flat?: boolean };
class Actor {
  mesh: THREE.Mesh; cv: HTMLCanvasElement; tex: THREE.CanvasTexture; blob: THREE.Mesh; key = "";
  constructor(parent: THREE.Object3D) {
    this.cv = document.createElement("canvas"); this.cv.width = 1080; this.cv.height = 1800;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const mat = cardShade(new THREE.MeshLambertMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mesh = new THREE.Mesh(BODY, mat); this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.receiveShadow = true; this.mesh.castShadow = true;
    parent.add(this.mesh);
    const bt = ctex("blob", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,0.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.layers.set(NOINK); parent.add(this.blob);
  }
  pose(p: ActorPlace | null, cam: THREE.Camera, light2d: number) {
    this.mesh.visible = this.blob.visible = !!p;
    if (!p) return;
    const opts = { ...p.opts, light: light2d };
    const key = JSON.stringify([p.o, opts, p.lamp ?? 0], (_k, v) => (typeof v === "number" ? Math.round(v * 200) / 200 : v));
    if (key !== this.key) {
      this.key = key;
      const g = this.cv.getContext("2d")!;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1800); g.setTransform(1.8, 0, 0, 1.8, 0, 0);
      setLamp(p.lamp ?? 0); bodyFront(new Pen(g), p.o, opts); setLamp(0);
      this.tex.needsUpdate = true;
    }
    const s = p.scale ?? 1, y = p.y ?? 0;
    this.mesh.position.set(p.x, y, p.z);
    this.mesh.scale.set(s * (p.mirror ? -1 : 1), s * (p.sy ?? 1), s);
    if (p.flat) this.mesh.rotation.set(-Math.PI / 2, 0, p.roll ?? 0); else this.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
    this.blob.position.set(p.x, y + 0.02, p.z); this.blob.scale.set(1.3 * s, 0.7 * s, 1);
    this.blob.visible = !p.roll;
  }
}

// ---------------- sparks (deterministic ballistic points) ----------------
class Sparks {
  pts: THREE.Points; pos: Float32Array;
  constructor(parent: THREE.Object3D, n = 90) {
    this.pos = new Float32Array(n * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    const tex = ctex("spark", 64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,220,120,0.9)"); gr.addColorStop(1, "rgba(255,140,40,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ map: tex, size: 0.12, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(3, 2.4, 1.4) }));
    this.pts.layers.set(NOINK); this.pts.frustumCulled = false; parent.add(this.pts);
  }
  at(origin: V3 | null, t: number, seed = 1) {
    this.pts.visible = !!origin && t >= 0 && t < 1.6;
    if (!this.pts.visible || !origin) return;
    const r = rng(seed), n = this.pos.length / 3;
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, up = r() * 2 - 0.6, sp = 1.5 + r() * 4, life = 0.6 + r() * 0.9;
      const tt = Math.min(t, life), vis = t < life ? 1 : 0;
      let x = origin[0] + Math.cos(a) * sp * tt, z = origin[2] + Math.sin(a) * sp * tt, y = origin[1] + up * sp * tt - 4.9 * tt * tt;
      if (y < 0.03) y = 0.03;
      if (!vis) { x = 0; y = -50; z = 0; }
      this.pos.set([x, y, z], i * 3);
    }
    (this.pts.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
  }
}

// ---------------- the world ----------------
export const STORE = { x0: -20, x1: 20, z0: -16, z1: 16, h: 6 };
export const AISLE_X = [-12, -8, -4, 0, 4, 8, 12];   // aisle centres; labels below
export const AISLE_NO = ["7", "8", "9", "10", "11", "12", "CAMPING"];
export const SHELF_X = [-14, -10, -6, -2, 2, 6, 10, 14];
export const SHELF_Z: [number, number] = [-9, 7];
export const BREAK: V3 = [60, 0, 0];
export const TOWER: V3 = [140, 0, 0];
export const DOCK: V3 = [8, 0, STORE.z0];      // loading dock roll door centre (back wall)
export const EXIT: V3 = [-8, 0, STORE.z0];     // chained fire exit (back wall)
export const FRONT_DOOR: V3 = [0, 0, STORE.z1];

export class World {
  root = new THREE.Group();
  sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight;
  sky: THREE.Mesh; skyU: { uTime: { value: number }; uAur: { value: number } };
  panels: THREE.Mesh[] = []; panelMat: THREE.MeshBasicMaterial[] = [];
  sign: THREE.MeshBasicMaterial; lampHeads: THREE.MeshBasicMaterial[] = [];
  doorL: THREE.Object3D; doorR: THREE.Object3D; dock: THREE.Mesh; exitDoor: THREE.Group;
  actors: Actor[] = []; sparks: Sparks;
  beam: THREE.Mesh; beamMat: THREE.MeshBasicMaterial;
  cart: THREE.Group; mattress: THREE.Group; icecream: THREE.Group;
  faucetPuff: THREE.Mesh; underDoor: THREE.MeshBasicMaterial;
  water: THREE.Mesh; flow: THREE.Points; flowPos: Float32Array; pumpLight: THREE.MeshBasicMaterial; pipePath: THREE.CurvePath<THREE.Vector3>;
  clock: THREE.MeshBasicMaterial; roofParts: THREE.Mesh[] = [];
  constructor() {
    const R = this.root;
    this.sun = new THREE.DirectionalLight("#ffffff", 2.5);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera; sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 0.5; sc.far = 80;
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    R.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight("#ffffff", "#444444", 0.4); R.add(this.hemi);
    const sm = skyMat(); this.skyU = sm.uniforms as never;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), sm); this.sky.layers.set(NOINK); this.sky.renderOrder = -10; R.add(this.sky);
    this.buildStore(); this.buildOutside(); this.buildBreak(); this.buildTower();
    R.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.parent === R && m.position.y >= 5.3 && m.position.y < 8 && Math.abs(m.position.x) < 21 && Math.abs(m.position.z) < 17) this.roofParts.push(m); });
    for (let i = 0; i < 4; i++) this.actors.push(new Actor(R));
    this.sparks = new Sparks(R);
    // headlamp beam: additive soft cone (apex at the lamp)
    const bt = ctex("beamtex", 64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,250,215,0)"); gr.addColorStop(0.85, "rgba(255,250,215,0.4)"); gr.addColorStop(1, "rgba(255,250,215,0.75)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
      const hx = g.createLinearGradient(0, 0, 64, 0); hx.addColorStop(0, "rgba(0,0,0,1)"); hx.addColorStop(0.5, "rgba(0,0,0,0)"); hx.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = hx; g.fillRect(0, 0, 64, 256); });
    this.beamMat = new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, color: new THREE.Color(0.9, 0.85, 0.7) });
    const cg = new THREE.ConeGeometry(1, 1, 32, 1, true); cg.translate(0, -0.5, 0); cg.rotateX(-Math.PI / 2);
    this.beam = new THREE.Mesh(cg, this.beamMat); this.beam.layers.set(NOINK); this.beam.visible = false; R.add(this.beam);
  }

  private shelfUnit(x: number, z0: number, z1: number, seed: number) {
    const R = this.root, w = 0.5, H = 2.1;
    const frame = lam("#e9e6df"), dark = lam("#9aa0a6"), strip = lam("#f0b23a");
    box(R, [x - 0.08, 0, z0], [x + 0.08, H, z1], dark);                     // back panel
    box(R, [x - w, 0, z0], [x + w, 0.14, z1], frame);                          // kick plate
    box(R, [x - w, H - 0.06, z0 - 0.02], [x + w, H, z1 + 0.02], frame, false); // top
    box(R, [x - w, 0, z0 - 0.06], [x + w, H, z0], frame); box(R, [x - w, 0, z1], [x + w, H, z1 + 0.06], frame); // ends
    const levels = [0.14, 0.56, 0.98, 1.4];
    const PAL = ["#d8323a", "#f2c230", "#2f7fd1", "#3aa05a", "#f07a2a", "#8a4fc0", "#e64f8f", "#2bb3b1", "#f5f0e4", "#b5523a", "#5a3a2a", "#e8e15a"];
    const r = rng(seed);
    const mats = PAL.map((c) => lam(c));
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const per: Map<number, THREE.Matrix4[]> = new Map();
    for (const side of [-1, 1]) for (const y of levels) {
      box(R, side < 0 ? [x - w, y - 0.03, z0] : [x, y - 0.03, z0], side < 0 ? [x, y, z1] : [x + w, y, z1], frame, false);
      box(R, [x + side * w - 0.01, y - 0.06, z0], [x + side * (w + 0.015), y + 0.02, z1], strip, false);
      let z = z0 + 0.06;
      while (z < z1 - 0.2) {
        const ci = Math.floor(r() * PAL.length), run = 3 + Math.floor(r() * 7), iw = 0.12 + r() * 0.12, ih = 0.16 + r() * 0.2, id = 0.32 + r() * 0.1;
        for (let k = 0; k < run && z + iw < z1 - 0.05; k++) {
          const m = new THREE.Matrix4().compose(new THREE.Vector3(x + side * (w - id / 2 - 0.04), y + ih / 2, z + iw / 2),
            new THREE.Quaternion(), new THREE.Vector3(iw * 0.94, ih, id));
          if (!per.has(ci)) per.set(ci, []); per.get(ci)!.push(m); z += iw;
        }
        z += 0.03;
      }
    }
    for (const [ci, ms] of per) {
      const im = new THREE.InstancedMesh(geo, mats[ci], ms.length);
      ms.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = true; im.receiveShadow = true; R.add(im);
    }
  }

  private cartModel() {
    const g = new THREE.Group(), wire = lam("#c9ced4"), red = lam("#d8323a"), blk = lam("#2a2a2e");
    const bar = (a: V3, b: V3) => box(g, a, b, wire);
    // basket
    bar([-0.3, 0.45, -0.45], [0.3, 0.48, 0.45]);
    for (const x of [-0.3, 0.3]) for (let y = 0.48; y <= 0.95; y += 0.0) { bar([x - 0.015, 0.48, -0.5], [x + 0.015, 0.95, 0.45]); break; }
    for (let k = 0; k <= 6; k++) { const z = -0.45 + k * 0.15; bar([-0.31, 0.48, z - 0.01], [0.31, 0.95, z + 0.01]); }
    bar([-0.31, 0.93, -0.5], [0.31, 0.96, 0.45]);
    box(g, [-0.3, 0.98, 0.5], [0.3, 1.03, 0.55], red);                         // handle
    bar([-0.3, 0.95, 0.45], [-0.27, 1.03, 0.52]); bar([0.27, 0.95, 0.45], [0.3, 1.03, 0.52]);
    for (const x of [-0.25, 0.25]) for (const z of [-0.4, 0.4]) { bar([x - 0.015, 0.06, z - 0.015], [x + 0.015, 0.45, z + 0.015]);
      const wh = cyl(g, 0.06, 0.04, [x, 0.06, z], blk, 12); wh.rotation.z = Math.PI / 2; }
    this.root.add(g); return g;
  }

  private buildStore() {
    const R = this.root, S = STORE;
    const fl = floorTex(); fl.repeat.set(10, 8);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(S.x1 - S.x0, S.z1 - S.z0), lam("#ffffff", fl));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; R.add(floor);
    const wt = wallTex("wall", "#ede6d6", "#2f7f6a"); wt.repeat.set(8, 1);
    const wall = lam("#ffffff", wt);
    box(R, [S.x0 - 0.3, 0, S.z0 - 0.3], [S.x1 + 0.3, S.h, S.z0], wall);       // back
    box(R, [S.x0 - 0.3, 0, S.z0], [S.x0, S.h, S.z1], wall);                     // left
    box(R, [S.x1, 0, S.z0], [S.x1 + 0.3, S.h, S.z1], wall);                     // right
    // ceiling + beams
    box(R, [S.x0 - 0.3, S.h, S.z0 - 0.3], [S.x1 + 0.3, S.h + 0.3, S.z1 + 0.3], lam("#5d6068"), false);
    for (let z = S.z0 + 2; z < S.z1; z += 4) box(R, [S.x0, S.h - 0.35, z - 0.12], [S.x1, S.h, z + 0.12], lam("#7a7e86"), false);
    // front: low wall, glass, header, auto doors
    const fz = S.z1, fw = lam("#d9d2c2");
    box(R, [S.x0, 0, fz], [S.x1, 0.5, fz + 0.3], fw);
    box(R, [S.x0, 3.8, fz], [S.x1, S.h, fz + 0.3], fw);
    for (let x = S.x0; x <= S.x1; x += 4) box(R, [x - 0.12, 0, fz], [x + 0.12, 3.8, fz + 0.3], lam("#4a4f57"));
    const glass = new THREE.MeshBasicMaterial({ color: new THREE.Color("#8fd6c8"), transparent: true, opacity: 0.12, depthWrite: false });
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(S.x1 - S.x0, 3.3), glass); gl.position.set(0, 2.15, fz + 0.15); R.add(gl);
    const dg = new THREE.MeshBasicMaterial({ color: new THREE.Color("#a6e3d6"), transparent: true, opacity: 0.22, depthWrite: false });
    const door = (sx: number) => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 3.0), dg); p.position.y = 1.5; g.add(p);
      box(g, [-0.62, 0, -0.04], [-0.56, 3.0, 0.04], lam("#3a3f47")); box(g, [0.56, 0, -0.04], [0.62, 3.0, 0.04], lam("#3a3f47"));
      box(g, [-0.62, 2.94, -0.04], [0.62, 3.0, 0.04], lam("#3a3f47")); box(g, [-0.62, 0, -0.04], [0.62, 0.1, 0.04], lam("#3a3f47"));
      box(g, [sx * -0.45, 1.0, 0.04], [sx * -0.4, 1.6, 0.1], lam("#c9ced4"));
      g.position.set(sx * 0.62, 0.5, fz + 0.05); R.add(g); return g; };
    this.doorL = door(-1); this.doorR = door(1);
    box(R, [-1.6, 3.55, fz - 0.1], [1.6, 3.8, fz], lam("#4a4f57"));
    // ENTRANCE sign over the door inside
    const ent = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshBasicMaterial({ map: label("entr", 512, 108, "#1d6b4f", "#ffffff", "EXIT", "900 80px 'Archivo Black', Arial") }));
    ent.position.set(0, 4.3, fz - 0.02); ent.rotation.y = Math.PI; R.add(ent);
    // shelves + aisle signs + ceiling panels
    SHELF_X.forEach((x, i) => this.shelfUnit(x, SHELF_Z[0], SHELF_Z[1], 11 + i * 7));
    AISLE_X.forEach((x, i) => {
      const t = label("aisle" + i, 512, 256, "#1f6fbf", "#ffffff", AISLE_NO[i], AISLE_NO[i].length > 3 ? "900 92px 'Archivo Black', Arial" : "900 170px 'Archivo Black', Arial");
      for (const side of [1, -1]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), lam("#ffffff", t)); s.position.set(x, 4.2, SHELF_Z[1] + 0.6); s.rotation.y = side > 0 ? 0 : Math.PI; R.add(s); }
      box(R, [x - 0.02, 4.6, SHELF_Z[1] + 0.58], [x + 0.02, S.h, SHELF_Z[1] + 0.62], lam("#555"), false);
      for (let k = 0; k < 4; k++) {
        const z = SHELF_Z[0] + 1 + k * 4.2, mat = glow("#fffaf0", 2.2);
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 3.2), mat); p.position.set(x, 5.5, z); p.layers.set(NOINK); R.add(p);
        box(R, [x - 0.3, 5.54, z - 1.65], [x + 0.3, 5.6, z + 1.65], lam("#cfd3d8"), false);
        this.panels.push(p); this.panelMat.push(mat);
      }
    });
    for (const z of [10, 13.5]) for (const x of [-15, -9, -3, 3, 9, 15]) {
      const mat = glow("#fffaf0", 2.2), p = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.5), mat); p.position.set(x, 5.5, z); p.layers.set(NOINK); R.add(p);
      this.panels.push(p); this.panelMat.push(mat);
    }
    // checkouts near the front
    for (const x of [-12, -6, 6, 12]) {
      box(R, [x - 0.5, 0, 11], [x + 0.5, 0.9, 14], lam("#3a3f47"));
      box(R, [x - 0.45, 0.9, 11.1], [x + 0.45, 0.95, 13.2], lam("#1d1f24"));
      box(R, [x - 0.4, 0.95, 13.3], [x + 0.2, 1.25, 13.7], lam("#e9e6df"));
      const pole = box(R, [x - 0.03, 0.9, 13.8], [x + 0.03, 2.6, 13.86], lam("#555")); void pole;
      const n = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: label("lane" + x, 128, 128, "#d8323a", "#ffffff", String(Math.abs(x) / 3), "900 90px 'Archivo Black', Arial") }));
      n.position.set(x, 2.8, 13.83); R.add(n);
    }
    // freezers along the left wall (ice cream)
    for (let z = -8; z < 8; z += 2.2) {
      box(R, [S.x0, 0, z], [S.x0 + 1.2, 0.9, z + 2.1], lam("#f4f6f8"));
      const gm = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.9), new THREE.MeshBasicMaterial({ color: new THREE.Color("#bfe9ff"), transparent: true, opacity: 0.35, depthWrite: false }));
      gm.rotation.x = -Math.PI / 2; gm.position.set(S.x0 + 0.6, 0.92, z + 1.05); R.add(gm);
      const r = rng(Math.round(z * 10 + 99));
      for (let k = 0; k < 14; k++) box(R, [S.x0 + 0.15 + r() * 0.75, 0.6, z + 0.15 + r() * 1.7], [S.x0 + 0.3 + r() * 0.75, 0.78, z + 0.35 + r() * 1.7], lam(["#f7c6d9", "#fff0c9", "#8a5a3a", "#c9e8ff"][k % 4]), false);
    }
    const fsign = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.8), lam("#ffffff", label("frz", 512, 102, "#2bb3d8", "#ffffff", "FROZEN", "900 80px 'Archivo Black', Arial")));
    fsign.position.set(S.x0 + 0.05, 3.2, 0); fsign.rotation.y = Math.PI / 2; R.add(fsign);
    // ice cream tub (shown in the hero's hand area as a prop) + mattress display + carts + water pallets
    this.icecream = new THREE.Group(); R.add(this.icecream);
    this.mattress = new THREE.Group();
    box(this.mattress, [-1, 0, -0.75], [1, 0.12, 0.75], lam("#6b4e3a"));
    box(this.mattress, [-0.97, 0.12, -0.72], [0.97, 0.42, 0.72], lam("#ffffff", ctex("matt", 256, 256, (g) => { g.fillStyle = "#e9f1fb"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#9db8dc"; g.lineWidth = 4;
      for (let i = 0; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 32, 256); g.stroke(); g.beginPath(); g.moveTo(i + 32, 0); g.lineTo(i, 256); g.stroke(); } })));
    box(this.mattress, [-0.85, 0.42, -0.65], [-0.45, 0.55, -0.1], lam("#ffffff")); box(this.mattress, [-0.85, 0.42, 0.1], [-0.45, 0.55, 0.65], lam("#ffffff"));
    this.mattress.position.set(-15.5, 0, 12.5); R.add(this.mattress);
    const msign = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.7), lam("#ffffff", label("bed", 512, 180, "#ffffff", "#d8323a", "SALE!", "900 120px 'Archivo Black', Arial")));
    msign.position.set(-15.5, 1.6, 11.6); R.add(msign);
    this.cart = this.cartModel();
    for (const [x, z] of [[17.5, 14.5], [18.2, 14.5], [18.9, 14.5]] as [number, number][]) { const c = this.cartModel(); c.position.set(x, 0, z); c.rotation.y = Math.PI / 2; }
    // water bottle pallets at the back (x 0..5, z -14..-11)
    const bottle = new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10);
    const bm = new THREE.MeshLambertMaterial({ color: "#7fc8f0", transparent: true, opacity: 0.85 }); twoTone(bm);
    const ms: THREE.Matrix4[] = [];
    for (let p = 0; p < 3; p++) {
      const px = 0.5 + p * 1.8;
      box(R, [px - 0.6, 0, -13.6], [px + 0.6, 0.14, -12.4], lam("#a27b4e"));
      for (let lv = 0; lv < 5 - (p === 2 ? 2 : 0); lv++) for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++)
        ms.push(new THREE.Matrix4().makeTranslation(px - 0.54 + i * 0.12, 0.3 + lv * 0.32, -13.54 + j * 0.12));
    }
    const ib = new THREE.InstancedMesh(bottle, bm, ms.length); ms.forEach((m, i) => ib.setMatrixAt(i, m)); ib.castShadow = true; R.add(ib);
    const wsign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), lam("#ffffff", label("wat", 512, 128, "#1f6fbf", "#ffffff", "WATER", "900 90px 'Archivo Black', Arial")));
    wsign.position.set(2.3, 3.0, -15.95); R.add(wsign);
    // back wall: loading dock roll door + chained fire exit + clock
    const rt = rollTex(); rt.repeat.set(1, 3);
    this.dock = box(R, [DOCK[0] - 1.8, 0, S.z0 + 0.02], [DOCK[0] + 1.8, 3.6, S.z0 + 0.12], lam("#ffffff", rt));
    box(R, [DOCK[0] - 2.0, 3.6, S.z0], [DOCK[0] + 2.0, 3.9, S.z0 + 0.2], lam("#e2b22a"));
    for (const sx of [-1, 1]) box(R, [DOCK[0] + sx * 1.8 - 0.1, 0, S.z0], [DOCK[0] + sx * 1.8 + 0.1, 3.9, S.z0 + 0.2], lam("#e2b22a"));
    const dsign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.45), lam("#ffffff", label("dock", 512, 104, "#e2b22a", "#1d1f24", "LOADING DOCK", "900 64px 'Archivo Black', Arial")));
    dsign.position.set(DOCK[0], 4.3, S.z0 + 0.02); R.add(dsign);
    const gapMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), transparent: true, opacity: 1 });
    const gap = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 0.05), gapMat); gap.position.set(DOCK[0], 0.025, S.z0 + 0.13); R.add(gap);
    this.underDoor = gapMat;
    this.exitDoor = new THREE.Group();
    box(this.exitDoor, [-0.95, 0, 0], [0.95, 2.4, 0.08], lam("#b0382f"));
    box(this.exitDoor, [-0.8, 1.0, 0.08], [0.8, 1.1, 0.2], lam("#c9ced4"));
    box(this.exitDoor, [-0.02, 0, 0.08], [0.02, 2.4, 0.1], lam("#5a1c18"));
    // chain: torus links across the bars + padlock
    const linkG = new THREE.TorusGeometry(0.04, 0.011, 8, 14), linkM = lam("#9aa3ad");
    for (let k = 0; k < 22; k++) { const l = new THREE.Mesh(linkG, linkM); const x = -0.85 + k * 0.08 * 0.75 + 0.2; l.position.set(x, 1.05 + 0.05 * Math.sin(k * 0.7), 0.24); l.rotation.y = k % 2 ? Math.PI / 2 : 0; l.castShadow = true; this.exitDoor.add(l); }
    box(this.exitDoor, [-0.1, 0.8, 0.22], [0.1, 1.02, 0.3], lam("#d9b24a"));
    const es = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.4), new THREE.MeshBasicMaterial({ map: label("fexit", 512, 170, "#c0262d", "#ffffff", "FIRE EXIT", "900 90px 'Archivo Black', Arial") }));
    es.position.set(0, 2.75, 0.02); this.exitDoor.add(es);
    this.exitDoor.position.set(EXIT[0], 0, S.z0 + 0.02); R.add(this.exitDoor);
    this.clock = new THREE.MeshBasicMaterial({ map: clockTex(11, 58) });
    const ck = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), this.clock); ck.position.set(-2, 4.2, S.z0 + 0.03); R.add(ck);
  }

  private buildOutside() {
    const R = this.root, S = STORE;
    const at = asphalt(); at.repeat.set(12, 12);
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), lam("#ffffff", at)); lot.rotation.x = -Math.PI / 2; lot.position.set(0, -0.01, S.z1 + 60); lot.receiveShadow = true; R.add(lot);
    const line = lam("#e8e4d6");
    for (let x = -30; x <= 30; x += 3.2) for (const z of [26, 38]) box(R, [x - 0.06, 0, z], [x + 0.06, 0.012, z + 5], line, false);
    box(R, [S.x0 - 0.3, 0, S.z1 + 0.3], [S.x1 + 0.3, 0.15, S.z1 + 4], lam("#b9b3a6"));                          // sidewalk
    // facade above the glass, outside face
    const ft = wallTex("facade", "#e7dcc6", "#c0262d"); ft.repeat.set(6, 1);
    box(R, [S.x0 - 0.3, 3.8, S.z1 + 0.3], [S.x1 + 0.3, 7.2, S.z1 + 0.6], lam("#ffffff", ft));
    box(R, [S.x0 - 0.3, 0, S.z1 + 0.3], [S.x1 + 0.3, 0.5, S.z1 + 0.5], lam("#b9b3a6"));
    box(R, [-3, 3.6, S.z1 + 0.3], [3, 3.8, S.z1 + 2.5], lam("#c0262d"));                                      // canopy
    this.sign = new THREE.MeshBasicMaterial({ map: label("mega", 1024, 220, "#000000", "#ffe9a8", "MEGA MART", "900 170px 'Archivo Black', Arial"), color: new THREE.Color(2.2, 2.0, 1.6) });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.3), this.sign); sg.position.set(0, 5.5, S.z1 + 0.62); sg.layers.set(NOINK); R.add(sg);
    // cars
    const carCols = ["#c0262d", "#2f7fd1", "#e8e4d6", "#3a3f47", "#f2c230", "#3aa05a"];
    [[-14, 29], [-7.6, 29], [11.2, 29], [11.2, 41], [-7.6, 41], [17.6, 29]].forEach(([x, z], i) => {
      const g = new THREE.Group(), c = lam(carCols[i % 6]), dk = lam("#22252b"), win = lam("#5d7fa6");
      box(g, [-0.9, 0.3, -2.1], [0.9, 1.0, 2.1], c); box(g, [-0.8, 1.0, -1.1], [0.8, 1.6, 1.0], c); box(g, [-0.82, 1.08, -1.0], [0.82, 1.5, 0.9], win, false);
      for (const sx of [-0.85, 0.85]) for (const sz of [-1.3, 1.3]) { const w = cyl(g, 0.34, 0.25, [sx, 0.34, sz], dk, 14); w.rotation.z = Math.PI / 2; }
      g.position.set(x, 0, z + 2.5); g.rotation.y = i % 2 ? 0.05 : -0.04; R.add(g);
    });
    // lamp posts
    for (const [x, z] of [[-18, 34], [0, 34], [18, 34], [-9, 48], [9, 48]]) {
      cyl(R, 0.1, 7, [x, 3.5, z], lam("#4a4f57"), 10);
      box(R, [x - 0.1, 6.9, z - 0.1], [x + 1.2, 7.1, z + 0.1], lam("#4a4f57"));
      const hm = glow("#fff1c9", 3); const h = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.35), hm); h.position.set(x + 1.0, 6.85, z); h.layers.set(NOINK); R.add(h);
      this.lampHeads.push(hm);
    }
    // distant city: dark blocks with a few windows
    const r = rng(77);
    for (let k = 0; k < 40; k++) {
      const x = -150 + k * 7.5 + r() * 3, z = 110 + r() * 40, h = 10 + r() * 45, w = 5 + r() * 5;
      const t = ctex("city" + (k % 6), 128, 256, (g, rr) => { g.fillStyle = "#1c2238"; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 6; i++) for (let j = 0; j < 14; j++) { g.fillStyle = rr() < 0.08 ? "#ffd98a" : "#141a2c"; g.fillRect(10 + i * 19, 8 + j * 18, 10, 10); } });
      box(R, [x - w / 2, 0, z - w / 2], [x + w / 2, h, z + w / 2], lam("#ffffff", t), false);
      // behind the store (seen from the back) too
      box(R, [x - w / 2, 0, -z - w / 2 - 40], [x + w / 2, h, -z + w / 2 - 40], lam("#ffffff", t), false);
    }
    // roof
    box(R, [S.x0 - 0.3, 6.3, S.z0 - 0.3], [S.x1 + 0.3, 7.2, S.z1 + 0.3], lam("#bdb6a6"));
  }

  private buildBreak() {
    const R = this.root, [bx, , bz] = BREAK, g = new THREE.Group(); g.position.set(bx, 0, bz); R.add(g);
    const ft = floorTex(); ft.repeat.set(3, 3);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), lam("#e8d8c8", ft)); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; g.add(f);
    const wt = wallTex("bwall", "#cfe3e0", "#7a5a3a"); wt.repeat.set(3, 1);
    box(g, [-4, 0, -4], [4, 3.2, -3.8], lam("#ffffff", wt)); box(g, [-4, 0, -4], [-3.8, 3.2, 4], lam("#ffffff", wt)); box(g, [3.8, 0, -4], [4, 3.2, 4], lam("#ffffff", wt));
    box(g, [-4, 3.2, -4], [4, 3.4, 4], lam("#d9d6cf"), false);
    // counter + sink + faucet
    box(g, [-2.5, 0, -3.8], [2.5, 0.9, -3.1], lam("#7a5a3a")); box(g, [-2.55, 0.9, -3.85], [2.55, 0.96, -3.05], lam("#e9e6df"));
    box(g, [-0.5, 0.72, -3.7], [0.5, 0.96, -3.2], lam("#aab2ba"));
    cyl(g, 0.035, 0.4, [0, 1.15, -3.68], lam("#c9ced4"), 12);
    const sp = cyl(g, 0.03, 0.3, [0, 1.33, -3.55], lam("#c9ced4"), 12); sp.rotation.x = Math.PI / 2;
    box(g, [0.12, 1.05, -3.72], [0.32, 1.1, -3.62], lam("#c9ced4"));
    box(g, [1.3, 0.96, -3.7], [1.9, 1.25, -3.3], lam("#d8323a"));                                                 // microwave
    box(g, [-3.7, 0, -1.5], [-3.0, 1.9, -0.6], lam("#e9e6df"));                                                   // fridge
    box(g, [0.8, 0, 0.5], [2.4, 0.75, 1.5], lam("#a27b4e")); for (const x of [0.6, 2.6]) box(g, [x - 0.2, 0, 0.8], [x + 0.2, 0.45, 1.2], lam("#3a3f47"));
    const pt = ctex("poster", 256, 360, (c) => { c.fillStyle = "#f2c230"; c.fillRect(0, 0, 256, 360); c.fillStyle = "#1d1f24"; c.font = "900 46px 'Archivo Black', Arial"; c.textAlign = "center"; c.fillText("WASH", 128, 120); c.fillText("YOUR", 128, 180); c.fillText("HANDS", 128, 240); });
    const ps = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.0), lam("#ffffff", pt)); ps.position.set(-1.6, 1.9, -3.78); g.add(ps);
    const pm = new THREE.MeshBasicMaterial({ map: ctex("puff", 128, 128, (c) => { c.fillStyle = "rgba(230,235,240,0.9)"; for (const [x, y, rr] of [[64, 70, 34], [40, 60, 24], [88, 58, 26], [60, 40, 22]]) { c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); } }), transparent: true, depthWrite: false });
    this.faucetPuff = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), pm); this.faucetPuff.layers.set(NOINK); this.faucetPuff.visible = false; R.add(this.faucetPuff);
    const lp = glow("#fffaf0", 2.2); const l = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.4), lp); l.position.set(0, 3.15, -1); l.layers.set(NOINK); g.add(l); this.panelMat.push(lp); this.panels.push(l);
  }

  private buildTower() {
    const R = this.root, [tx, , tz] = TOWER, g = new THREE.Group(); g.position.set(tx, 0, tz); R.add(g);
    const gr = ctex("grassN", 512, 512, (c, r) => { c.fillStyle = "#3d6a3a"; c.fillRect(0, 0, 512, 512); for (let k = 0; k < 3000; k++) { c.fillStyle = r() < 0.5 ? "#4f8a48" : "#2f5530"; c.fillRect(r() * 512, r() * 512, 2, 6); } });
    gr.repeat.set(20, 20);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), lam("#ffffff", gr)); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; g.add(f);
    // tower: 4 legs, cross braces, tank cut away to show the water
    const leg = lam("#9aa3ad");
    for (const [x, z] of [[-2.5, -2.5], [2.5, -2.5], [2.5, 2.5], [-2.5, 2.5]]) { const l = cyl(g, 0.18, 14, [x * 0.85, 7, z * 0.85], leg, 10); l.rotation.set(z * 0.012, 0, -x * 0.012); }
    for (const y of [4, 9]) { box(g, [-2.3, y, -2.15], [2.3, y + 0.15, -2.0], leg); box(g, [-2.3, y, 2.0], [2.3, y + 0.15, 2.15], leg); }
    const tankM = lam("#d8dde2"); tankM.side = THREE.DoubleSide;
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 6, 40, 1, true, Math.PI * 0.35, Math.PI * 1.3), tankM); tank.position.y = 17; tank.castShadow = true; g.add(tank);
    const top = new THREE.Mesh(new THREE.ConeGeometry(4.3, 2.2, 40), lam("#c0262d")); top.position.y = 21.1; g.add(top);
    box(g, [-4.1, 13.85, -4.1], [4.1, 14.05, 4.1], leg);
    const wm = new THREE.MeshLambertMaterial({ color: "#2f8fe0" }); twoTone(wm);
    this.water = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 3.85, 1, 40), wm); this.water.position.y = 14.05; g.add(this.water);
    const tl = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.2), lam("#ffffff", label("city", 512, 120, "#d8dde2", "#1f6fbf", "CITY WATER", "900 70px 'Archivo Black', Arial")));
    tl.position.set(0, 19.2, -4.02); tl.rotation.y = Math.PI; g.add(tl);
    // pump house + pipe from the river side into the tower
    box(g, [-14, 0, -3], [-8, 3.5, 3], lam("#b5523a")); box(g, [-14.3, 3.5, -3.3], [-7.7, 3.8, 3.3], lam("#3a3f47"));
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.8), lam("#ffffff", label("pump", 512, 136, "#f2c230", "#1d1f24", "PUMP", "900 100px 'Archivo Black', Arial")));
    pl.position.set(-11, 2.6, 3.02); g.add(pl);
    this.pumpLight = glow("#66ff88", 3); const pk = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), this.pumpLight); pk.position.set(-9.2, 3.0, 3.05); pk.layers.set(NOINK); g.add(pk);
    const pts = [new THREE.Vector3(-8, 1.2, 0), new THREE.Vector3(-2.1, 1.2, 0), new THREE.Vector3(-2.1, 13.9, 0), new THREE.Vector3(-1.2, 14.6, 0)];
    this.pipePath = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < pts.length - 1; i++) this.pipePath.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    const pm = new THREE.MeshLambertMaterial({ color: "#6f7a86", transparent: true, opacity: 0.55, depthWrite: false }); twoTone(pm);
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], len = a.distanceTo(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, len, 16, 1, true), pm);
      c.position.copy(a).lerp(b, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(c); }
    const n = 70; this.flowPos = new Float32Array(n * 3);
    const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(this.flowPos, 3));
    const ft = ctex("drop", 64, 64, (c) => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(220,245,255,1)"); q.addColorStop(1, "rgba(60,160,255,0)"); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
    this.flow = new THREE.Points(fg, new THREE.PointsMaterial({ map: ft, size: 0.55, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.2, 1.8, 2.6) }));
    this.flow.frustumCulled = false; this.flow.layers.set(NOINK); g.add(this.flow);
    // a few houses with taps (dark windows)
    for (const [x, z] of [[14, -6], [20, 2], [14, 8]]) { box(g, [x - 2.5, 0, z - 2], [x + 2.5, 3.2, z + 2], lam("#d9c9a6")); const roof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2, 4), lam("#7a3a2a")); roof.position.set(x, 4.2, z); roof.rotation.y = Math.PI / 4; g.add(roof); }
  }

  // ---------------- per-frame posing ----------------
  hideRoof(h: boolean) { this.roofParts.forEach((m) => (m.visible = !h)); }
  setClock(hm: [number, number]) { const t = clockTex(hm[0], hm[1]); if (this.clock.map !== t) { this.clock.map = t; this.clock.needsUpdate = true; } }
  doorShake(d: number) { this.doorL.position.x = -0.62 + d; this.doorR.position.x = 0.62 - d; this.doorL.rotation.z = d * 0.5; this.doorR.rotation.z = -d * 0.5; }
  exitShake(d: number) { this.exitDoor.position.z = STORE.z0 + 0.02 + Math.abs(d); this.exitDoor.rotation.y = d * 0.6; }
  dockShake(d: number) { this.dock.position.z = STORE.z0 + 0.07 + d; this.dock.rotation.x = d * 0.4; }
  puffAt(at: V3 | null, k: number) {
    this.faucetPuff.visible = !!at && k >= 0;
    if (!at || k < 0) return;
    this.faucetPuff.position.set(at[0] + k * 0.05, at[1] - k * 0.12, at[2] + k * 0.25);
    const s = 0.4 + k * 1.2; this.faucetPuff.scale.set(s, s, s);
    (this.faucetPuff.material as THREE.MeshBasicMaterial).opacity = 1 - k;
  }
  setFlow(t: number, speed: number, on: boolean) {
    const n = this.flowPos.length / 3, L = this.pipePath.getLength();
    for (let i = 0; i < n; i++) {
      const u = (((i / n) + t * speed / L) % 1 + 1) % 1, p = this.pipePath.getPointAt(u);
      if (!on) p.y = -100;
      this.flowPos.set([p.x, p.y, p.z], i * 3);
    }
    (this.flow.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
  }
  setWater(level: number) { const h = Math.max(0.02, 5.6 * level); this.water.scale.y = h; this.water.position.y = 14.05 + h / 2; }
  setPanels(fn: (i: number, p: THREE.Mesh) => number) { this.panels.forEach((p, i) => { const k = fn(i, p); this.panelMat[i].color.setRGB(2.2 * k + 0.08, 2.15 * k + 0.08, 2.05 * k + 0.09); }); }
  setBeam(from: THREE.Vector3 | null, to: THREE.Vector3 | null, spread = 0.32, k = 1) {
    this.beam.visible = !!from && !!to && k > 0;
    if (!from || !to || !this.beam.visible) return;
    const len = from.distanceTo(to);
    this.beam.position.copy(from); this.beam.lookAt(to); this.beam.scale.set(len * spread, len * spread, len);
    this.beamMat.color.setRGB(0.9 * k, 0.85 * k, 0.7 * k);
  }
  poseActors(list: ActorPlace[], cam: THREE.Camera) {
    // 2D light angle on the cards: from upper left by default
    this.actors.forEach((a, i) => a.pose(list[i] ?? null, cam, (-120 * Math.PI) / 180));
  }
}

export { TONE, CHAR };
