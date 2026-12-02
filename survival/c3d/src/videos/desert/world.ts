// Desert world for short01 ("Don't Save Your Water"): dunes, dirt road, telegraph poles, mesas, rocks, saguaros,
// a broken-down car with the hood up, bottles. Built on the cartoon-3d-short look stack (two-tone world shading,
// lit character cards, ink pass, lens blur, grade). The story (story.ts) hands a State per frame.
import * as THREE from "three";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { LIGHTS, LOOK, Light } from "./lights";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, SU } from "./cast";
import { Pen, bodyFront, HERO, FrontOpts, setLamp, fxContact, fxShadow } from "./toon";

export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; soft?: boolean; flat?: boolean; rot?: number; add?: boolean };
export type State = {
  cam: Cam; light: Light; sunAz: number; sunEl: number;
  hero: null | { x: number; y?: number; z: number; o: FrontOpts; scale?: number };
  hood: number;                         // 0 shut .. 1 open
  bottles: number[];                    // per stack bottle: drop progress 0 (above) .. 1 (landed); empty = no stack
  saved: boolean;                       // the full bottle lying in the sand
  fx: FxCard[];
  lamp: boolean; sunFwd?: [number, number];
};

const lam = (c: string, opts: THREE.MeshLambertMaterialParameters = {}) => twoTone(new THREE.MeshLambertMaterial({ color: c, ...opts }));
const rnd = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** ground height: flat dirt road along z (x = 0), soft ripples near, big dunes away from the road */
export const groundY = (x: number, z: number) => {
  const away = sstep(5, 22, Math.abs(x)) , far = sstep(30, 120, Math.hypot(x, z));
  const dune = 2.2 * Math.sin(x * 0.07 + 1.7 * Math.sin(z * 0.021)) * Math.cos(z * 0.035 + x * 0.01) + 1.4;
  const big = 9 * Math.max(0, Math.sin(x * 0.012 + 0.6) * Math.cos(z * 0.009)) ;
  const ripple = 0.05 * Math.sin(x * 1.3 + z * 0.4);
  return away * dune + far * big + ripple * (1 - away * 0.5);
};

const glowTex = (inner: string, outer: string) => {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, inner); gr.addColorStop(0.25, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private hero: Actor; private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private stars: THREE.Points;
  private sunDisc: THREE.Sprite; private moon: THREE.Sprite;
  private fog = new THREE.Fog("#ecd6ae", 40, 520);
  private hood: THREE.Group; private stack: THREE.Group[] = []; private saved: THREE.Group;
  private beam: THREE.Mesh;

  constructor() {
    const R = this.root;
    // ---- sky ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    const sp: number[] = [];
    for (let i = 0; i < 900; i++) { const a = rnd(i, 1) * Math.PI * 2, e = 0.06 + Math.acos(1 - rnd(i, 2)) * 0.95; sp.push(Math.cos(a) * Math.cos(e) * 1000, Math.sin(e) * 1000, Math.sin(a) * Math.cos(e) * 1000); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: new THREE.Color(1.6, 1.6, 1.8), size: 2.2, sizeAttenuation: false, fog: false, depthWrite: false }));
    this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,255,255,1)", "rgba(255,240,200,0)"), color: new THREE.Color(7, 6, 4.2), fog: false, depthWrite: false, transparent: true }));
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,255,255,1)", "rgba(200,215,255,0)"), color: new THREE.Color(2.6, 2.7, 3.0), fog: false, depthWrite: false, transparent: true }));
    for (const m of [this.sunDisc, this.moon]) { m.layers.set(NOINK); m.frustumCulled = false; m.renderOrder = -0.5; R.add(m); }
    // ---- light ----
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
    // ---- ground ----
    const N = 260, S = 900, g = new THREE.PlaneGeometry(S, S, N, N); g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute, col: number[] = [];
    const sand = new THREE.Color("#e8bf84"), dark = new THREE.Color("#cf9f68"), road = new THREE.Color("#bd9466"), rut = new THREE.Color("#a87e55"), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      // denser near the origin: squeeze the grid toward the road / camera area
      let x = pos.getX(i), z = pos.getZ(i);
      x = Math.sign(x) * Math.pow(Math.abs(x) / (S / 2), 1.9) * (S / 2); z = Math.sign(z) * Math.pow(Math.abs(z) / (S / 2), 1.6) * (S / 2);
      const y = groundY(x, z);
      pos.setXYZ(i, x, y, z);
      c.copy(sand).lerp(dark, Math.min(1, Math.max(0, 0.5 - y * 0.18)) * 0.6 + 0.15 * rnd(i));
      const ax = Math.abs(x);
      if (ax < 2.6) c.lerp(road, sstep(2.6, 1.8, ax));
      if (Math.abs(ax - 0.85) < 0.16) c.lerp(rut, 0.55);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    const ground = new THREE.Mesh(g, lam("#ffffff", { vertexColors: true })); ground.receiveShadow = true; R.add(ground);
    // ---- far mesas ----
    const mesaM = lam("#c7785a");
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.33 + rnd(i, 3) * 0.12, d = 300 + rnd(i, 4) * 120, w = 30 + rnd(i, 5) * 50, h = 18 + rnd(i, 6) * 26;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.82, w, h, 7), mesaM);
      m.position.set(Math.cos(a) * d, h / 2 + groundY(Math.cos(a) * d, Math.sin(a) * d) - 2, Math.sin(a) * d); m.rotation.y = rnd(i, 7) * 3;
      R.add(m);
      const m2 = m.clone(); m2.position.z = -m.position.z; m2.position.x *= 0.8; R.add(m2);
    }
    // ---- rocks + saguaros ----
    const rockM = lam("#b56f4d"), cacM = lam("#6a9a4c");
    for (let i = 0; i < 70; i++) {
      const side = i % 2 ? 1 : -1, x = side * (4.5 + rnd(i, 8) * 40), z = 20 - rnd(i, 9) * 150;
      const s = 0.25 + rnd(i, 10) ** 2 * 1.4;
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockM);
      m.scale.set(1.3, 0.7, 1); m.position.set(x, groundY(x, z) + s * 0.25, z); m.rotation.set(rnd(i, 11), rnd(i, 12) * 3, 0);
      m.castShadow = m.receiveShadow = true; R.add(m);
    }
    const cactus = (x: number, z: number, h: number, k: number) => {
      const grp = new THREE.Group(), r = 0.22 * h / 4;
      const trunk = new THREE.Mesh(new THREE.CapsuleGeometry(r, h - 2 * r, 6, 12), cacM); trunk.position.y = h / 2; grp.add(trunk);
      for (const sd of k > 0.5 ? [-1, 1] : [1]) {
        const y0 = h * (0.4 + 0.15 * rnd(k * 9, sd)), L = h * 0.22, up = h * 0.3;
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.75, L, 4, 10), cacM); arm.rotation.z = Math.PI / 2; arm.position.set(sd * (L / 2 + r * 0.5), y0, 0); grp.add(arm);
        const arm2 = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.75, up, 4, 10), cacM); arm2.position.set(sd * (L + r * 0.5), y0 + up / 2, 0); grp.add(arm2);
      }
      grp.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true; } });
      grp.position.set(x, groundY(x, z) - 0.1, z); grp.rotation.y = k * 6; R.add(grp);
    };
    cactus(-6.5, -9, 4.2, 0.8); cactus(7.5, -26, 5, 0.3); cactus(-9, -40, 4.6, 0.9); cactus(5.5, 6, 3.6, 0.6);
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1; cactus(side * (8 + rnd(i, 20) * 45), 10 - rnd(i, 21) * 160, 3 + rnd(i, 22) * 2.5, rnd(i, 23)); }
    // ---- telegraph poles + wires along the road (x = -3.4) ----
    const poleM = lam("#7a5236"), wireM = new THREE.MeshBasicMaterial({ color: "#2a2220" });
    const tops: THREE.Vector3[] = [];
    for (let i = 0; i < 12; i++) {
      const z = 16 - i * 28, x = -3.6, y0 = groundY(x, z);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 6.2, 8), poleM); p.position.set(x, y0 + 3.1, z); p.castShadow = true; R.add(p);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.1), poleM); bar.position.set(x, y0 + 5.7, z); bar.castShadow = true; R.add(bar);
      tops.push(new THREE.Vector3(x, y0 + 5.75, z));
    }
    for (const dx of [-0.6, 0.6]) for (let i = 0; i + 1 < tops.length; i++) {
      const a = tops[i].clone().add(new THREE.Vector3(dx, 0, 0)), b = tops[i + 1].clone().add(new THREE.Vector3(dx, 0, 0)), pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(a.clone().lerp(b, t).add(new THREE.Vector3(0, -0.6 * 4 * t * (1 - t), 0))); }
      R.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.018, 4), wireM));
    }
    // ---- the car (front toward -z), at x = 1.2, z = 0 ----
    const car = new THREE.Group(), paint = lam("#4f86c6"), darkM = lam("#2b2d33"), glass = lam("#9ec9e4"), chrome = lam("#d9dde2"), rust = lam("#a4613f");
    const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; car.add(o); return o; };
    box(1.86, 0.62, 4.3, paint, 0, 0.72, 0);
    box(1.62, 0.62, 2.0, paint, 0, 1.33, 0.45);
    box(1.5, 0.48, 0.05, glass, 0, 1.36, -0.56).rotation.x = -0.25;
    box(1.5, 0.48, 0.05, glass, 0, 1.36, 1.46).rotation.x = 0.2;
    for (const s of [-1, 1]) { box(0.05, 0.44, 0.8, glass, s * 0.815, 1.36, 0.0); box(0.05, 0.44, 0.75, glass, s * 0.815, 1.36, 0.95); }
    box(1.9, 0.2, 0.14, chrome, 0, 0.5, -2.2); box(1.9, 0.2, 0.14, chrome, 0, 0.5, 2.2);
    box(1.2, 0.32, 0.06, darkM, 0, 0.78, -2.16);
    box(0.5, 0.3, 0.4, rust, 0.75, 0.55, 1.3);
    for (const s of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 16), chrome); hl.rotation.x = Math.PI / 2; hl.position.set(s * 0.68, 0.8, -2.17); car.add(hl);
      for (const z of [-1.35, 1.35]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 20), darkM); w.rotation.z = Math.PI / 2; w.position.set(s * 0.9, 0.38, z); w.castShadow = true; car.add(w);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 14), chrome); hub.rotation.z = Math.PI / 2; hub.position.copy(w.position); car.add(hub);
      }
    }
    // engine bay + radiator (visible with the hood up)
    box(1.6, 0.25, 1.3, darkM, 0, 1.0, -1.45);
    const rad = box(1.3, 0.42, 0.12, lam("#8a8f96"), 0, 1.02, -2.02);
    for (let i = -5; i <= 5; i++) box(0.03, 0.4, 0.14, darkM, i * 0.11, 1.02, -2.03);
    void rad;
    this.hood = new THREE.Group(); this.hood.position.set(0, 1.04, -0.62);
    const hoodM = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.07, 1.55), paint); hoodM.position.set(0, 0, -0.78); hoodM.castShadow = true; this.hood.add(hoodM);
    car.add(this.hood);
    car.position.set(1.2, groundY(1.2, 0), 0); car.rotation.y = 0.04; R.add(car);
    // ---- bottles: a stack of 19 (pyramid 6-5-4-3-1) beside the hero spot, and the saved one lying in the sand ----
    const bottleGeo = () => {
      const grp = new THREE.Group();
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.3, 16), lam("#7fc6ec")); b.position.y = 0.15; grp.add(b);
      const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.087, 0.087, 0.09, 16), lam("#f2f4f6")); lab.position.y = 0.15; grp.add(lab);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.06, 10), lam("#2459c9")); cap.position.y = 0.33; grp.add(cap);
      grp.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true; } });
      return grp;
    };
    const rows = [6, 5, 4, 3, 1];
    let k = 0;
    rows.forEach((n, r) => { for (let i = 0; i < n; i++) { const bt = bottleGeo(); bt.userData.home = new THREE.Vector3(-2.2 + (i - (n - 1) / 2) * 0.19 + (rnd(k, 30) - 0.5) * 0.02, r * 0.305, -12 + (r % 2) * 0.03); bt.visible = false; this.stack.push(bt); R.add(bt); k++; } });
    this.saved = bottleGeo(); this.saved.rotation.set(Math.PI / 2 - 0.15, 0, 1.1); this.saved.position.set(-1.0, groundY(-1, -30) + 0.05, -30); R.add(this.saved);
    // ---- the hero card + head lamp beam ----
    this.hero = new Actor(R);
    this.beam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.5, 0.3), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    this.beam.layers.set(NOINK); this.beam.visible = false; R.add(this.beam);
  }

  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(s: State, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const L = LIGHTS[s.light], K = LOOK[s.light];
    const c = s.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...c.look), dist = cam.position.distanceTo(focus);
    // camera-relative sun, frozen per shot by the story (az from the view axis, + = screen right)
    const fwd = s.sunFwd ? new THREE.Vector3(s.sunFwd[0], 0, s.sunFwd[1]) : new THREE.Vector3(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize();
    const az = THREE.MathUtils.degToRad(s.sunAz), el = THREE.MathUtils.degToRad(s.sunEl);
    const hx = fwd.x * Math.cos(az) - fwd.z * Math.sin(az), hz = fwd.z * Math.cos(az) + fwd.x * Math.sin(az);
    const sunDir = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 70);
    this.sun.position.copy(focus).addScaledVector(sunDir, 200); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 450; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position); this.stars.position.copy(cam.position);
    this.stars.visible = s.light === "night";
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = s.light !== "night"; this.moon.visible = s.light === "night";
    const disc = s.light === "night" ? this.moon : this.sunDisc;
    disc.position.copy(cam.position).addScaledVector(sunDir, 900);
    disc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.light === "golden" ? 3.2 : s.light === "night" ? 1.6 : 2.4)));
    (this.sunDisc.material as THREE.SpriteMaterial).color.set(s.light === "golden" ? new THREE.Color(6, 3.6, 1.6) : new THREE.Color(7, 6.4, 5));
    // ---- props ----
    this.hood.rotation.x = -1.05 * s.hood;
    this.stack.forEach((b, i) => {
      const u = s.bottles[i] ?? -1; b.visible = u >= 0;
      if (u < 0) return;
      const h = b.userData.home as THREE.Vector3, fall = Math.max(0, 1 - u), bounce = u > 1 ? 0 : 0;
      b.position.set(h.x, groundY(h.x, h.z) + h.y + 6 * fall * fall + bounce, h.z);
      b.rotation.z = 0.6 * fall;
    });
    this.saved.visible = s.saved;
    // ---- hero card ----
    const out: { key: string; draw: (p: Pen) => void }[] = [];
    void out;
    const fxList = [...s.fx];
    if (s.hero) {
      const h = s.hero, y = h.y ?? groundY(h.x, h.z), d = cam.position.distanceTo(new THREE.Vector3(h.x, y + 1.2, h.z)) / (h.scale ?? 1);
      const [w, hh, k] = d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
      const sx = sunDir.dot(right), sy = -sunDir.y, light = Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
      const o = { light, seed: 3, ...h.o };
      const key = JSON.stringify(o, (_k, v) => (typeof v === "number" ? Math.round(v * 120) / 120 : v)) + (s.lamp ? "L" : "");
      const lampOn = s.lamp;
      this.hero.r = this.pool.req(key, w, hh, k, (p) => { setLamp(lampOn ? "#fffbe0" : "#e8e2b0"); bodyFront(p, HERO, o); setLamp("#fff3b8"); });
      const m = this.hero.mesh; m.visible = true;
      const sc2 = h.scale ?? 1;
      m.position.set(h.x, y, h.z); m.scale.set(sc2, sc2, 1);
      m.rotation.set(0, Math.atan2(cam.position.x - h.x, cam.position.z - h.z), 0);
      // contact shadow under the feet
      const hl = Math.hypot(sunDir.x, sunDir.z) || 1, ox = -sunDir.x / hl, oz = -sunDir.z / hl, srot = Math.atan2(-ox, -oz);
      if (s.light === "day" || s.light === "golden") {
        const len = Math.min(3.2, Math.max(0.5, 1.6 / Math.tan(Math.max(0.12, el)))) * sc2, hgt = len + 0.55 * sc2, cc = 0.3 * hgt;
        fxList.push({ key: "blob|shadow", cw: 128, ch: 256, draw: (p) => fxShadow(p, "#6b6f9e"), x: h.x + ox * cc, y: y + 0.018, z: h.z + oz * cc, w: 0.72 * sc2, h: hgt, flat: true, rot: srot });
      }
      fxList.push({ key: "blob|contact", cw: 128, ch: 128, draw: (p) => fxContact(p, "#3a3560"), x: h.x, y: y + 0.022, z: h.z, w: 0.52 * sc2, h: 0.4 * sc2, flat: true, rot: srot });
      this.beam.visible = false;
      if (s.lamp) fxList.push({ key: "lamppool", cw: 256, ch: 256, draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,240,170,0.75)"); gr.addColorStop(0.5, "rgba(255,230,150,0.35)"); gr.addColorStop(1, "rgba(255,230,150,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); },
        x: h.x, y: groundY(h.x, h.z - 2.6) + 0.05, z: h.z - 2.6, w: 2.4, h: 4.2, flat: true, soft: true });
    } else { this.hero.mesh.visible = false; this.beam.visible = false; }
    // ---- fx cards ----
    fxList.forEach((f, i) => {
      const F = this.fx(i);
      F.r = this.pool.req(f.key, f.cw, f.ch, 1, f.draw);
      F.mesh.visible = true; F.use(!!f.soft);
      F.mesh.position.set(f.x, f.y, f.z); F.mesh.scale.set(f.w, f.h, 1);
      if (f.flat) F.mesh.rotation.set(-Math.PI / 2, 0, f.rot ?? 0);
      else { F.mesh.quaternion.copy(cam.quaternion); if (f.rot) F.mesh.rotateZ(f.rot); }
    });
    for (let i = fxList.length; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    this.hero.bind(); this.fxs.forEach((f) => f.bind());
    return focus;
  }
}
