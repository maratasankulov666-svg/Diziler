// Timeline of «Танцевальная чума 1518» (Гоша шортс): shots timed to the voice words
// (gosha_shorts/videos/ep03_dance/words.json, frame = word onset x 30). Camera grammar from the bridge short.
export const FPS = 30;
export const TOTAL = 2079;
export const D0 = 0.0; // ground height
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- places ----------------
export const STAGE: V3 = [10, 0.9, 8]; // stage top centre (7 x 4 m) in front of the guildhall
export const WELL: V3 = [-12, 0, -10];
export const STATUE: V3 = [8, 0, -15]; // St Vitus on a plinth (1.4 m)
export const SIGN_AT: V3 = [4, 0, -17.5];
export const DOOR: V3 = [-8.6, 0, -50]; // Troffea's door (west side of the south street, facade x = -9)
export const TROF: V3 = [-2, 0, -48]; // where she dances
export const HILL: V3 = [-210, 0, -175]; // hill with St Vitus chapel
export const CHAPEL: V3 = [-210, 38, -175];

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; fogK?: number };
const S = (id: number, a: number, b: number, light: Light, x: Partial<ShotDef> = {}): ShotDef => ({ id, a, b, light, tau: (t) => t, ...x });
export const SHOTS: ShotDef[] = [
  S(1, 0, 112, "day"), S(2, 112, 200, "day"), S(3, 200, 305, "day", { fogK: 2.2 }), S(4, 305, 437, "day"),
  S(5, 437, 457, "day"), S(6, 457, 488, "golden"), S(7, 488, 539, "day"), S(8, 539, 556, "golden"),
  S(9, 556, 683, "day"), S(10, 683, 840, "day"), S(11, 840, 1010, "day"), S(12, 1010, 1165, "day"),
  S(13, 1165, 1300, "day"), S(14, 1300, 1345, "golden"), S(15, 1345, 1575, "golden", { fogK: 1.8 }), S(16, 1575, 1720, "day"),
  S(17, 1720, 1800, "day"), S(18, 1800, 1900, "golden", { fogK: 1.5, sunAz: 140, sunEl: 14 }), S(19, 1900, TOTAL, "day"),
];
export const XFADE: Record<number, number> = { 6: 6, 7: 6, 8: 6, 9: 6, 14: 8, 16: 8, 18: 8, 19: 8 };
export const FLASH_AT = 200;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
// Grammar (motion.md): every move is a symmetric smootherstep glide of 18-40 f (peak speed = 1.875 x distance / dur,
// so dur >= 0.075 x the move in 720p px keeps the peak near the reference 14-25 px/f); a reframe bigger than about
// half a frame width or 40 % zoom is a hard cut on its key frame. Glides are centred on the old key frame (the
// whoosh in the sound mix peaks there), so a glide key starts dur/2 earlier. Holds push in (dolly toward the look
// point or a fov zoom near walls/towers): 0.15-0.35 %/f, ~0.6 %/f for ~35 f on the punch words. Rolls of 4-8 deg
// over >= 18 f on emphasis beats, held tilt <= 0.07 rad.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
/** reference camera ease: symmetric smootherstep (attack = release, ~10 f each on a 23 f move) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (with 8 f soft edges) for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** zoom push (camera stays put, for lenses next to towers / houses): tan(fov/2) shrinks by k */
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
/** a roll-only move on top of an existing framing */
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });


// ---- framings ----
const d = (pos: V3, look: V3, f0: number, rate: number, rest: Partial<Cam> = {}, punch = 0, n = 35) => (f: number) => dolly(pos, look, pushK(f, f0, rate, punch, n), rest);
const z = (pos: V3, look: V3, fov: number, f0: number, rate: number, rest: Partial<Cam> = {}, punch = 0) => (f: number) => zoom(pos, look, fov, pushK(f, f0, rate, punch), rest);
const T0 = TROF;
const CAMS: Record<number, Key[]> = {
  1: [ // the whole square dancing: high wide -> MS of the dancers on "целый город"
    { f: 0, s: d([0, 21, -42], [0, 1.5, 0], 0, 0.0025, { fov: 44 }) },
    { f: 70, cut: true, s: d([1.2, 1.75, -11.5], [0, 1.45, -3.5], 70, 0.002, { fov: 40, roll: -0.03 }, 0.006, 30) },
  ],
  2: [ // the doctor prescribes; dancers behind him -> faster dancers on "танцевать ещё больше"
    { f: 112, s: d([2.6, 1.72, -14.4], [2.0, 1.68, -10.4], 112, 0.0025, { fov: 36 }) },
    { f: 159, cut: true, s: d([-0.6, 1.3, -8.2], [0, 1.5, -2.5], 159, 0.003, { fov: 42, roll: 0.05 }, 0.007, 30) },
  ],
  3: [ // aerial of Strasbourg with the cathedral spire -> hungry folk at the well
    { f: 196, s: z([8, 58, -118], [0, 8, 40], 44, 196, 0.0016) },
    { f: 248, cut: true, s: d([-8.6, 1.7, -18.6], [-12, 1.3, -11.4], 248, 0.0025, { fov: 40 }) },
  ],
  4: [ // the south street; Troffea steps out of her door and starts dancing -> CU "без всякой музыки"
    { f: 305, s: d([4.2, 1.75, -61], [-3.2, 1.3, -48.5], 305, 0.0018, { fov: 42 }) },
    { f: 387, dur: 26, s: d([0.6, 1.5, -53.4], [T0[0], 1.25, T0[2]], 387, 0.002, { fov: 40 }) },
    { f: 402, cut: true, s: d([-1.1, 1.62, -51.6], [T0[0], 1.55, T0[2]], 402, 0.0025, { fov: 36, roll: 0.035 }) },
  ],
  5: [{ f: 437, s: d([0.6, 1.45, -52.6], [T0[0], 1.3, T0[2]], 437, 0.003, { fov: 40, roll: -0.03 }) }],
  6: [{ f: 450, s: d([-4.8, 1.55, -52.4], [T0[0], 1.3, T0[2]], 450, 0.003, { fov: 40, roll: 0.03 }) }],
  7: [{ f: 482, s: d([1.4, 2.9, -52.6], [T0[0], 1.0, T0[2]], 482, 0.0025, { fov: 42 }) }],
  8: [{ f: 533, s: d([-2.05, 1.6, -54], [-2.05, 0.45, T0[2]], 533, 0.003, { fov: 38 }) }],
  9: [ // neighbours laugh -> join in -> thirty in the street
    { f: 550, s: d([1.4, 1.65, -58.5], [-1.8, 1.3, -48.5], 550, 0.002, { fov: 42 }) },
    { f: 600, cut: true, s: d([0.9, 1.55, -55.2], [-2.2, 1.3, -48.5], 600, 0.0025, { fov: 40, roll: -0.03 }) },
    { f: 644, cut: true, s: d([0.5, 8.5, -78], [0, 0.6, -50], 644, 0.002, { fov: 44 }) },
  ],
  10: [ // hundreds in the square (aerial) -> low over the feet on "ноги стёрты в кровь"
    { f: 683, s: d([-27, 19, -30], [0, 0, 0], 683, 0.0022, { fov: 44 }) },
    { f: 755, cut: true, s: d([0.6, 0.75, -8.6], [0, 0.65, -3.8], 755, 0.0025, { fov: 40, roll: 0.03 }) },
  ],
  11: [ // the council at the guildhall -> the doctor's verdict -> a "hot-blooded" dancer steaming -> the cure
    { f: 840, s: d([10.8, 1.75, -3.8], [15.8, 1.5, 0.2], 840, 0.002, { fov: 42 }) },
    { f: 892, cut: true, s: d([11.6, 1.72, -1.2], [15.2, 1.68, 0.7], 892, 0.0025, { fov: 36 }) },
    { f: 912, cut: true, s: d([-2.4, 1.72, -8.0], [-3, 1.6, -4.2], 912, 0.003, { fov: 38, roll: -0.03 }, 0.006, 25) },
    { f: 943, cut: true, s: d([10.6, 1.8, -4.4], [15.4, 1.5, 0.4], 943, 0.002, { fov: 42, roll: 0.03 }) },
  ],
  12: [ // the guildhall opens, the stage -> musicians -> strong men hold a tired dancer up
    { f: 1010, s: d([-5, 4.2, -11], [12, 2, 6], 1010, 0.002, { fov: 44 }) },
    { f: 1062, cut: true, s: d([10, 2.9, 1.2], [10, 2.1, 8.6], 1062, 0.002, { fov: 40 }) },
    { f: 1094, cut: true, s: d([3.2, 1.7, -8.8], [3, 1.35, -2], 1094, 0.0025, { fov: 40 }) },
  ],
  13: [ // musicians play well (notes) -> wide: the crowd swells
    { f: 1165, s: d([10.1, 2.6, 2.7], [10, 2.35, 8.6], 1165, 0.003, { fov: 36, roll: 0.03 }) },
    { f: 1222, cut: true, s: d([0, 14, -33], [0, 0.5, 0], 1222, 0.0025, { fov: 44 }) },
  ],
  14: [{ f: 1296, s: d([0.4, 1.15, -10.5], [0, 1.7, 0], 1296, 0.0025, { fov: 40 }, 0.004, 40) }],
  15: [ // explanation: golden town -> hungry, frightened folk -> St Vitus -> endless dance
    { f: 1341, s: z([-34, 30, -86], [0, 14, 90], 44, 1341, 0.0016) },
    { f: 1413, cut: true, s: d([-8.4, 1.7, -18.8], [-12, 1.3, -11.4], 1413, 0.0022, { fov: 40 }) },
    { f: 1489, cut: true, s: d([5.2, 1.5, -23.6], [8, 2.1, -15], 1489, 0.002, { fov: 42, roll: -0.03 }) },
    { f: 1536, cut: true, s: d([0.5, 1.6, -7.2], [0, 1.5, -2.2], 1536, 0.003, { fov: 40, roll: 0.04 }) },
  ],
  16: [ // yawning neighbours at a doorstep -> they jump up dancing
    { f: 1571, s: d([-10.6, 1.1, 12.8], [-17, 0.85, 12.8], 1571, 0.0018, { fov: 40 }) },
    { f: 1615, dur: 20, s: d([-11.6, 1.05, 12.5], [-17, 0.85, 12.6], 1615, 0.002, { fov: 38 }) },
    { f: 1688, cut: true, s: d([-10.4, 1.5, 12.9], [-16.6, 1.25, 12.8], 1688, 0.0025, { fov: 42, roll: 0.04 }) },
  ],
  17: [ // the council bans music: the sign is nailed up
    { f: 1720, s: d([1.9, 1.7, -22.8], [4, 1.5, -17.5], 1720, 0.0025, { fov: 40 }) },
    { f: 1758, cut: true, s: d([2.8, 1.75, -20.6], [4, 1.85, -17.6], 1758, 0.0025, { fov: 36 }) },
  ],
  18: [ // dancers in red shoes walk to the St Vitus chapel on the hill
    { f: 1796, s: d([-3.5, 2.0, -160.5], [-16, 1.8, -150], 1796, 0.0018, { fov: 42 }) },
    { f: 1852, dur: 30, s: d([-5, 2.6, -161], [-60, 12, -156], 1852, 0.0015, { fov: 44 }) },
  ],
  19: [ // September: a calm square -> the ban sign and a foot that still taps -> crane out
    { f: 1896, s: d([-15, 6.5, -26], [0, 1, 0], 1896, 0.0022, { fov: 44 }) },
    { f: 1943, cut: true, s: d([2.0, 1.7, -22.0], [4.2, 1.5, -17.6], 1943, 0.0025, { fov: 40 }) },
    { f: 1994, dur: 22, s: d([2.9, 1.7, -21.2], [4.4, 1.6, -17.6], 1994, 0.002, { fov: 36 }, 0.005, 25) },
    { f: 2030, dur: 49, s: d([6, 9, -34], [3, 1.5, -12], 2030, 0.001, { fov: 44 }) },
  ],
};

// impact kicks (reference v14): the image offset flips sign every frame (~3 px at 720p per unit), decays to 0 in
// 7 f, roll +-0.23 deg per unit; they start on the first frame at/after the event. No hand-held float.
export const HAMMER = [1734 / FPS, 1752 / FPS, 1770 / FPS];
const KICKS: [number, number][] = HAMMER.map((t) => [t, 0.5] as [number, number]);
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a; // metres at the look distance for 3 px x a
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
/** Lens blur per shot (thin lens). cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  Reference: DOF on in ~1/3 of shots; when on, background sigma720 CU 4.2, MS 4.0, FS 2.7, WS 1.9,
 *  foreground objects 4-8 (disc radius at 1080p = 3 x sigma720). Establishing/wide/most full shots stay sharp.
 *  Entries switch on cuts (no dur) or ramp with the camera glide they share f/dur with. focus = world point (else the
 *  camera look point). */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 70, cInf: 12 }, { f: 112, cInf: 14 }, { f: 159, cInf: 10 },
  { f: 200, cInf: 0 }, { f: 248, cInf: 11 }, { f: 305, cInf: 0 }, { f: 387, dur: 26, cInf: 7 }, { f: 402, cInf: 14 },
  { f: 437, cInf: 11 }, { f: 488, cInf: 6 }, { f: 539, cInf: 13 }, { f: 556, cInf: 6 }, { f: 644, cInf: 0 },
  { f: 755, cInf: 13 }, { f: 840, cInf: 7 }, { f: 892, cInf: 14 }, { f: 912, cInf: 14 }, { f: 943, cInf: 9 },
  { f: 1010, cInf: 0 }, { f: 1062, cInf: 11 }, { f: 1094, cInf: 12 }, { f: 1165, cInf: 14 }, { f: 1222, cInf: 0 },
  { f: 1300, cInf: 8 }, { f: 1345, cInf: 0 }, { f: 1413, cInf: 11 }, { f: 1489, cInf: 9 }, { f: 1536, cInf: 12 },
  { f: 1575, cInf: 10 }, { f: 1688, cInf: 9 }, { f: 1720, cInf: 11 }, { f: 1758, cInf: 14 }, { f: 1800, cInf: 4 },
  { f: 1900, cInf: 0 }, { f: 1943, cInf: 11 }, { f: 2030, dur: 40, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
/** what the lens focuses on (DOF): the DOF table's focus point, else the camera look point */
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 248, b: 305, kit: "plant_bushDetailed", pos: [-8.6, 0, -14.2], s: 1.0, yaw: 0.3 },
  { a: 1800, b: 1900, kit: "plant_bushLarge", pos: [2.2, 0, -159.5], s: 1.3, yaw: 0.6 },
];
