// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxNote, fxBurst, fxSteam, fxShadow, fxContact, fxZ, fxHalo,
  Outfit, Expr, FrontOpts, SideOpts, folk, TROFFEA, COUNCIL, DOCTOR, MUSICIAN, STRONG, STATUE_O,
} from "./toon";
import { FPS, D0, SHOTS, V3, smooth, clamp01, STAGE, WELL, STATUE, SIGN_AT, DOOR, TROF, HAMMER } from "./story";
import { LIGHTS } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const vOf = (i: number) => (i * 7 + (i >> 2)) % 4;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
const SWAPS: Record<number, number[]> = {};
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- Strasbourg 1518: who is where in each shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
const F = (t: number) => t * FPS;
const FOLKS = Array.from({ length: 16 }, (_, v) => folk(v));
const REDSHOE = FOLKS.map((o) => ({ ...o, boots: "#c8323a" }));
const who = (i: number, o?: Outfit, k?: string): Who => ({ i, o: o ?? FOLKS[i % 16], okey: k ?? `f${i % 16}` });
const front0 = { side: false, mirror: false };

/** one dancer: hop phase quantised (12 steps) and shared by 5 groups so canvases are reused */
const dancer = (cam: CamInfo, out: Stage, w: Who, x: number, z: number, t: number, expr: Expr, rate = 1.7, lift = 60, y = 0, shadow = true) => {
  const off = (w.i % 5) / 5, ph = q(((t * rate + off) % 1 + 1) % 1, 12);
  const jx = 0.22 * Math.sin(t * 0.8 + w.i * 1.7), jz = 0.18 * Math.cos(t * 0.7 + w.i * 2.3);
  out.places.push(person(cam, w, x + jx, y, z + jz, front0, { mode: "dance", phase: ph, expr, lift, blink: lidAt(t, w.i), look: 0 }, {}));
  if (shadow) blob(out, x + jx, y, z + jz);
};
const stander = (cam: CamInfo, out: Stage, w: Who, x: number, z: number, t: number, fo: FrontOpts, y = 0) => {
  out.places.push(person(cam, w, x, y, z, front0, { mode: "stand", blink: lidAt(t, w.i), look: 0, ...fo }, {}));
  blob(out, x, y, z);
};
const walker = (cam: CamInfo, out: Stage, w: Who, x: number, z: number, t: number, dx: number, dz: number, expr: Expr, rate = 0.9) => {
  const view = viewOf(cam, x, z, dx, dz), ph = q(((t * rate + (w.i % 4) / 4) % 1 + 1) % 1, 16);
  out.places.push(person(cam, w, x, 0, z, view, { mode: "stroll", phase: ph, expr, blink: lidAt(t, w.i), look: 0 }, { phase: ph, expr, mode: "march", blink: lidAt(t, w.i), stomp: 0.6, stride: view.fs }));
  blob(out, x, 0, z);
};

type Box = [number, number, number, number]; // x0 x1 z0 z1
const SQUARE: Box = [-14, 14, -15, 16];
const STREET: Box = [-7, 7, -64, -34];
const blocked = (x: number, z: number) =>
  (x > STAGE[0] - 4.2 && x < STAGE[0] + 4.2 && z > STAGE[2] - 3.6 && z < STAGE[2] + 2.8) ||
  Math.hypot(x - WELL[0], z - WELL[2]) < 2.6 || Math.hypot(x - STATUE[0], z - STATUE[2]) < 1.8 || Math.hypot(x - SIGN_AT[0], z - SIGN_AT[2]) < 1.6;
/** a crowd of n dancers spread over a box (deterministic spots), with optional keep-out test */
const crowd = (cam: CamInfo, out: Stage, t: number, n: number, box: Box, exprs: Expr[], rate = 1.7, lift = 60, skip: (x: number, z: number) => boolean = () => false, base = 0) => {
  let k = 0;
  for (let i = 0; k < n && i < n * 4; i++) {
    const x = box[0] + (box[1] - box[0]) * hh(i + base, 21), z = box[2] + (box[3] - box[2]) * hh(i + base, 22);
    if (blocked(x, z) || skip(x, z)) continue;
    k++;
    if (cam.pos.distanceTo(tmp.set(x, 1, z)) < 1.6) continue;
    dancer(cam, out, who(i + base), x, z, t, exprs[(i + base) % exprs.length], rate * (0.9 + 0.2 * hh(i + base, 23)), lift);
  }
};
const HAPPY: Expr[] = ["grin", "laugh", "wild", "grin", "smile_closed"];
const TIRED: Expr[] = ["tired", "pained", "tired", "grin", "pained"];

const notes = (out: Stage, t: number, x: number, y: number, z: number, cam: CamInfo, seed: number) => {
  for (let n = 0; n < 4; n++) {
    const age = ((t + n * 0.42 + hh(seed, 5)) % 1.68) / 1.68;
    const pop = Math.min(1, age * 7) * (age > 0.82 ? (1 - age) / 0.18 : 1);
    if (pop <= 0.02) continue;
    const kind = (n + seed) % 2, side = 0.2 + 0.4 * age + 0.05 * Math.sin(age * 9 + n);
    out.fx.push({ key: `note${kind}`, cw: 220, ch: 260, draw: (p) => fxNote(p, kind), x: x + cam.right.x * side, y: y + 0.85 * age, z: z + cam.right.z * side - 0.1,
      w: 0.2 * pop, h: 0.24 * pop, rot: 0.3 * Math.sin(age * 6 + n) });
  }
};
const hammerK = (t: number) => {
  let k = 1;
  for (const th of HAMMER) {
    const n = (t - th) * FPS;
    if (n >= -11 && n < -7) k = Math.min(k, 1 - smooth((n + 11) / 4));
    else if (n >= -7 && n < 0) k = 0;
  }
  return k;
};
const hungry = (cam: CamInfo, out: Stage, t: number) => {
  const spots: [number, number][] = [[-13.6, -12.6], [-12.3, -13.3], [-10.9, -12.9], [-14.6, -11.4], [-9.8, -11.9]];
  const ex: Expr[] = ["nervous", "tired", "nervous", "stern", "tired"];
  spots.forEach(([x, z], k) => stander(cam, out, who(40 + k), x, z, t, { expr: ex[k], tilt: k % 2 ? -3 : 2 }));
};

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (id) {
    case 1: crowd(cam, out, t, 130, SQUARE, HAPPY); break;
    case 2: {
      const fast = f >= 159 - 2;
      crowd(cam, out, t, 90, SQUARE, fast ? ["wild", "laugh", "grin"] : HAPPY, fast ? 2.4 : 1.7, fast ? 75 : 60, (x, z) => !fast && z < -7);
      if (!fast) stander(cam, out, { i: 90, o: DOCTOR, okey: "doc" }, 2, -10.4, t, { expr: f < 127 ? "stern" : "smile", wave: f >= 127 ? 0.6 + 0.4 * Math.sin(t * 6) : undefined, facing: -1 });
      break;
    }
    case 3: if (f >= 248) hungry(cam, out, t); break;
    case 4: {
      const T = TROFFEA, w: Who = { i: 7, o: T, okey: "trof" };
      if (f >= 341 && f < 372) {
        const u = smooth((f - 341) / 31), x = DOOR[0] + (TROF[0] - DOOR[0]) * u, z = DOOR[2] + (TROF[2] - DOOR[2]) * u;
        walker(cam, out, w, x, z, t, TROF[0] - DOOR[0], TROF[2] - DOOR[2], "neutral");
      } else if (f >= 372 && f < 387) stander(cam, out, w, TROF[0], TROF[2], t, { expr: "smile" });
      else if (f >= 387) dancer(cam, out, w, TROF[0], TROF[2], t, f < 402 ? "grin" : "wild", 1.6, 70);
      if (f >= 380) { stander(cam, out, who(51), 3.2, -44.5, t, { expr: "nervous", facing: -1 }); stander(cam, out, who(52), -6.6, -57, t, { expr: "shock", facing: 1 }); }
      break;
    }
    case 5: case 6: case 7: dancer(cam, out, { i: 7, o: TROFFEA, okey: "trof" }, TROF[0], TROF[2], t, id === 5 ? "grin" : id === 6 ? "tired" : "wild", 1.6, id === 6 ? 45 : 70); break;
    case 8: {
      out.places.push({ ...person(cam, { i: 7, o: TROFFEA, okey: "trof" }, -0.95, 0.32, TROF[2], front0, { mode: "sit", expr: "sleep", blink: 1 }, {}), roll: -Math.PI / 2 });
      const u = q((t * 0.6) % 1, 30);
      out.fx.push({ key: `z${u}`, cw: 300, ch: 300, draw: (p) => fxZ(p, u), x: -2.0, y: 1.05, z: TROF[2] - 0.1, w: 0.8, h: 0.8 });
      break;
    }
    case 9: {
      dancer(cam, out, { i: 7, o: TROFFEA, okey: "trof" }, TROF[0], TROF[2], t, "wild", 1.6, 70);
      const N: [number, number][] = [[-6.9, -45.5], [-7.0, -54.0], [5.6, -46.0], [6.0, -52.5]];
      N.forEach(([x, z], k) => {
        if (f < 600) stander(cam, out, who(60 + k), x, z, t, { expr: k % 2 ? "laugh" : "grin", facing: x < 0 ? 1 : -1 });
        else dancer(cam, out, who(60 + k), x * 0.75, z, t, k % 2 ? "laugh" : "grin");
      });
      if (f >= 640) crowd(cam, out, t, 30, STREET, HAPPY, 1.7, 60, (x, z) => Math.hypot(x - TROF[0], z - TROF[2]) < 1.4, 200);
      break;
    }
    case 10:
      if (f < 755) crowd(cam, out, t, 220, SQUARE, HAPPY);
      else crowd(cam, out, t, 70, [-6, 6, -5, 8], TIRED, 1.4, 40);
      break;
    case 11: {
      if (f >= 912 && f < 943) {
        crowd(cam, out, t, 40, [-9, 4, -2, 10], HAPPY, 1.7, 60, () => false, 300);
        dancer(cam, out, who(77), -3, -4.2, t, "wild", 2.0, 70);
        for (let k = 0; k < 3; k++) {
          const u = q(((t * 1.3 + k / 3) % 1), 20);
          out.fx.push({ key: `steam${u}`, cw: 300, ch: 300, draw: (p) => fxSteam(p, u), x: -3 + (k - 1) * 0.35, y: 2.45 + u * 0.9, z: -4.3, w: 0.55 + u * 0.5, h: 0.55 + u * 0.5 });
        }
        break;
      }
      crowd(cam, out, t, 70, [-17, 9, -19, 19], HAPPY, 1.7, 60, () => false, 300);
      const C: [number, number][] = [[15.9, -1.2], [16.3, -2.9], [16.0, 2.5]];
      C.forEach(([x, z], k) => stander(cam, out, { i: 80 + k, o: COUNCIL(k), okey: `c${k}` }, x, z, t, { expr: k === 1 ? "nervous" : "stern", facing: -1 }));
      const point = f >= 943;
      stander(cam, out, { i: 90, o: DOCTOR, okey: "doc" }, 15.2, 0.7, t, { expr: f >= 897 && f < 943 ? "stern" : point ? "grin" : "neutral", facing: -1, wave: point ? 0.6 + 0.4 * Math.sin(t * 6) : undefined });
      break;
    }
    case 12: case 13: {
      const drumW: Who = { i: 95, o: MUSICIAN(0), okey: "mus0" }, horn: Who = { i: 96, o: MUSICIAN(1), okey: "mus1" };
      const bp = q((t * 2) % 1, 12);
      out.places.push(person(cam, drumW, STAGE[0] - 0.75, STAGE[1], STAGE[2] + 0.6, front0, { mode: "stand", prop: "drum", phase: bp, expr: "grin", blink: lidAt(t, 95) }, {}));
      out.places.push(person(cam, horn, STAGE[0] + 0.75, STAGE[1], STAGE[2] + 0.6, front0, { mode: "stand", prop: "shawm", phase: bp, expr: "whistle", blink: 0 }, {}));
      blob(out, STAGE[0] - 0.75, STAGE[1], STAGE[2] + 0.6); blob(out, STAGE[0] + 0.75, STAGE[1], STAGE[2] + 0.6);
      if (id === 13 && f < 1222) { notes(out, t, STAGE[0] - 0.5, STAGE[1] + 1.9, STAGE[2] + 0.4, cam, 1); notes(out, t + 0.7, STAGE[0] + 1.0, STAGE[1] + 1.7, STAGE[2] + 0.4, cam, 2); }
      const n = id === 13 && f >= 1222 ? Math.round(120 + 110 * smooth((f - 1222) / 70)) : 110;
      const strong = id === 12 && f >= 1094;
      crowd(cam, out, t, n, SQUARE, HAPPY, 1.7, 60, (x, z) => strong && Math.hypot(x - 3, z + 2) < 2.2);
      if (strong) {
        stander(cam, out, { i: 97, o: STRONG(0), okey: "st0" }, 2.15, -2.25, t, { expr: "stern", prop: "hold", facing: 1 });
        stander(cam, out, { i: 98, o: STRONG(1), okey: "st1" }, 3.85, -2.25, t, { expr: "stern", prop: "hold", facing: -1 });
        dancer(cam, out, who(99), 3, -1.95, t, "tired", 1.2, 35, 0.12, false);
      }
      break;
    }
    case 14: crowd(cam, out, t, 26, [-8, 8, -2, 14], TIRED, 1.3, 45); break;
    case 15:
      if (f < 1413) crowd(cam, out, t, 140, SQUARE, HAPPY);
      else if (f < 1489) hungry(cam, out, t);
      else if (f < 1536) {
        out.places.push(person(cam, { i: 120, o: STATUE_O, okey: "statue" }, STATUE[0], 1.55, STATUE[2], front0, { mode: "stand", expr: "stern", blink: 0, wave: 0.2 }, {}));
        out.fx.push({ key: "halo", cw: 200, ch: 200, draw: fxHalo, x: STATUE[0], y: 1.55 + 1.62, z: STATUE[2] + 0.15, w: 0.85, h: 0.85 });
        const K: [number, number][] = [[6.6, -17.6], [8.2, -18.2], [9.6, -17.4]];
        K.forEach(([x, z], k) => { out.places.push(person(cam, who(110 + k), x, 0, z, front0, { mode: "sit", expr: k === 1 ? "shock" : "nervous", blink: lidAt(t, 110 + k), look: 0 }, {})); blob(out, x, 0, z); });
      } else crowd(cam, out, t, 80, SQUARE, ["wild", "tired", "wild", "pained"], 2.0, 70);
      break;
    case 16: {
      const A: Who = who(130), B: Who = who(133);
      if (f < 1688) {
        const ea: Expr = f >= 1615 - 2 && f < 1645 ? "yawn" : f >= 1645 ? "tired" : "neutral";
        const eb: Expr = f >= 1640 - 2 && f < 1672 ? "yawn" : f < 1615 ? "neutral" : "smile";
        for (const [w2, z, e] of [[A, 12.25, ea], [B, 13.35, eb]] as const) {
          out.places.push(person(cam, w2, -17.0, 0, z, front0, { mode: "sit", expr: e, blink: e === "yawn" ? 0 : lidAt(t, w2.i), look: 0 }, {}));
          blob(out, -17.0, 0, z);
        }
      } else { dancer(cam, out, A, -16.6, 12.2, t, "wild", 2.0, 70); dancer(cam, out, B, -16.6, 13.4, t, "grin", 2.0, 70); }
      break;
    }
    case 17: case 19: {
      const off: Who = { i: 140, o: COUNCIL(1), okey: "c1" };
      if (id === 17) {
        stander(cam, out, off, SIGN_AT[0] + 1.05, SIGN_AT[2] - 0.45, t, { expr: "stern", prop: ["hammer", q(hammerK(t), 30)], facing: -1 });
        for (const th of HAMMER) if (t >= th && t < th + 5 / FPS) {
          const u = (t - th) / (5 / FPS);
          out.fx.push({ key: `burst${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30)), x: SIGN_AT[0] + 0.6, y: 1.7, z: SIGN_AT[2] - 0.15, w: 0.9, h: 0.9 });
        }
        if (f >= 1758) for (let k = 0; k < 2; k++) walker(cam, out, { i: 95 + k, o: MUSICIAN(k), okey: `mus${k}` }, 1.2 - (t - 1758 / 30) * 0.9 - k * 1.1, -15.5 + k * 0.6, t, -1, 0.1, "nervous");
        break;
      }
      // 19: calm September square
      if (f < 1943 || f >= 2030) for (let k = 0; k < 18; k++) {
        const ang = hh(k, 31) * 6.28 + t * 0.06 * (k % 2 ? 1 : -1), r = 5 + 10 * hh(k, 32);
        const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
        if (blocked(x, z)) continue;
        walker(cam, out, who(150 + k), x, z, t, -Math.sin(ang) * (k % 2 ? 1 : -1), Math.cos(ang) * (k % 2 ? 1 : -1), "smile");
      }
      const strict = f >= 1994 - 2;
      stander(cam, out, off, SIGN_AT[0] + 1.05, SIGN_AT[2] - 0.45, t, { expr: strict ? "stern" : "neutral", facing: -1, wave: strict && f < 2030 ? 0.8 : undefined });
      if (f >= 1943) dancer(cam, out, who(170), SIGN_AT[0] - 1.0, SIGN_AT[2] - 0.9, t, strict ? "nervous" : "smile_closed", strict ? 0.6 : 1.4, strict ? 8 : 22);
      break;
    }
    case 18:
      for (let k = 0; k < 12; k++) {
        const x = -6 - k * 1.5 - (t - 1800 / FPS) * 1.0, z = -150 + (k % 2 ? 0.6 : -0.6);
        walker(cam, out, { i: 180 + k, o: REDSHOE[k % 16], okey: `r${k % 16}` }, x, z, t, -1, 0, k % 3 ? "tired" : "relief");
      }
      break;
  }
  return out;
};
export { FPS };
