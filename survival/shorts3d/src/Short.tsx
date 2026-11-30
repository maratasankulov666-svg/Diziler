// Composition: one three.js world posed per frame from story.ts + the cartoon post chain (ink -> lens blur -> bloom ->
// neutral tone map -> grade) + 2D overlays (word captions, title cards, knock text, end call to action).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, Audio, getInputProps } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, Effect } from "postprocessing";
import { World } from "./world";
import { TONE, CHAR } from "./lib/shade";
import { InkPass, noInkFallback } from "./lib/ink";
import { LensBlur } from "./lib/lensblur";
import { GradeEffect, GRADES, gradeFor } from "./lib/grade";
import { shotAt, LP, words, CARDS, KNOCKS, CTA_AT, HOT, FPS, TOTAL, ShotOut } from "./story";

class ZoomBlur extends Effect {
  constructor() {
    super("ZoomBlur", /* glsl */ `
      uniform float strength;
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        if (strength < 1e-4) { outputColor = inputColor; return; }
        vec2 d = (vec2(0.5) - uv) * strength; vec4 acc = vec4(0.0);
        for (int i = 0; i < 10; i++) acc += texture2D(inputBuffer, uv + d * (float(i) / 9.0));
        outputColor = acc / 10.0;
      }`, { uniforms: new Map([["strength", new THREE.Uniform(0)]]) });
  }
}
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.7, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.65 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const tmpV = new THREE.Vector3(), fwd = new THREE.Vector3();
const applyLight = (w: World, s: ShotOut, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => {
  const p = LP[s.light];
  TONE.uLitCol.value.set(...p.lit); TONE.uShadeCol.value.set(...p.shade); TONE.uShadeLift.value.set(...p.lift);
  TONE.uLambert.value = p.lambert; TONE.uSideK.value = p.sideK; TONE.uTerm.value = p.term;
  CHAR.uCharTint.value.set(...p.charTint); CHAR.uCharShade.value = p.charShade;
  // sun: world direction, shadow box follows the look point
  const look = new THREE.Vector3(...s.cam.look);
  w.sun.position.copy(look).add(new THREE.Vector3(...p.sun).normalize().multiplyScalar(30));
  w.sun.target.position.copy(look); w.sun.target.updateMatrixWorld();
  scene.fog = new THREE.Fog(p.fog, p.fogNear, s.fogFar ?? p.fogFar);
  scene.background = null;
  w.skyU.uAur.value = Math.max(w.skyU.uAur.value * 0 + p.aur, 0);
  // pool light (headlamp / glow through the glass): view-space centre
  if (s.pool) {
    tmpV.set(...s.pool.at).applyMatrix4(cam.matrixWorldInverse);
    TONE.uPool.value.set(tmpV.x, tmpV.y, tmpV.z, s.pool.r); TONE.uPoolEdge.value = 1; TONE.uPoolPeak.value = s.pool.peak;
  } else TONE.uPool.value.set(0, 0, 0, 0);
};

const Inner: React.FC<{ world: World }> = ({ world }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const post = (getInputProps() as { post?: Record<string, boolean> }).post ?? {};
  const fx = useMemo(() => ({
    ink: new InkPass(scene, cam), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), zoom: new ZoomBlur(), bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.night, 1),
  }), [cam, scene]);
  const comp = useMemo(() => {
    const list: [boolean, object][] = [[post.ink !== false, fx.ink], [post.lens !== false, fx.lens.pre], [post.lens !== false, fx.lens.main], [true, fx.zoom], [post.bloom !== false, fx.bloom], [true, fx.tone], [post.grade !== false, fx.grade]];
    return <EffectComposer multisampling={4}>{list.filter(([u]) => u).map(([, o], i) => <primitive key={i} object={o} dispose={null} />)}</EffectComposer>;
  }, [fx]);
  const sh = shotAt(f), t = f - sh.a;
  // reset per-frame world state, then let the shot pose it
  world.hideRoof(false); world.sparks.at(null, 0); world.setBeam(null, null); world.puffAt(null, -1);
  world.cart.position.set(18.2, 0, 13.0); world.cart.rotation.y = Math.PI / 2;
  world.skyU.uTime.value = f / FPS;
  const s = sh.fn(f, t, world);
  world.hideRoof(!!s.hideRoof);
  // camera
  const c = s.cam, shake = s.shake ?? 0;
  cam.position.set(c.pos[0] + shake * (Math.sin(f * 7.1) * 0.6), c.pos[1] + shake * Math.sin(f * 9.3) * 0.5, c.pos[2] + shake * Math.sin(f * 5.7) * 0.4);
  cam.fov = c.fov ?? 40; cam.near = 0.15; cam.far = 1200; cam.updateProjectionMatrix();
  cam.lookAt(...c.look); if (c.roll) cam.rotateZ(c.roll);
  cam.updateMatrixWorld();
  applyLight(world, s, cam, scene);
  world.poseActors(s.actors, cam);
  if (s.beam) world.setBeam(new THREE.Vector3(...s.beam.from), new THREE.Vector3(...s.beam.to), s.beam.spread ?? 0.32, s.beam.k ?? 1);
  noInkFallback(world.root);
  // DOF
  cam.getWorldDirection(fwd);
  const fp = new THREE.Vector3(...(s.focus ?? c.look));
  fx.lens.focus = Math.max(0.3, fp.sub(cam.position).dot(fwd));
  fx.lens.cInf = s.coc ?? 0;
  gradeFor(fx.grade, LP[s.light].grade);
  fx.zoom.uniforms.get("strength")!.value = s.zoom ?? 0;
  return (<><primitive object={world.root} dispose={null} />{comp}</>);
};

// ---------------- overlays ----------------
const FONT = "'Archivo Black', Arial, sans-serif";
const stroke = (px: number, col = "#000") => ({ WebkitTextStroke: `${px}px ${col}`, paintOrder: "stroke fill" as const });
/** captions: groups of 1-3 words (break on punctuation), the current one pops */
const groups = (() => {
  const out: { s: number; e: number; ws: typeof words }[] = []; let cur: typeof words = [];
  words.forEach((w, i) => {
    cur.push(w);
    const nxt = words[i + 1];
    if (/[.,?!]$/.test(w.w) || cur.length >= 2 || !nxt || nxt.beat !== w.beat || nxt.s - w.e > 0.25) { out.push({ s: cur[0].s, e: w.e, ws: cur }); cur = []; }
  });
  return out.map((g, i) => ({ ...g, e: Math.max(g.e, out[i + 1] ? Math.min(out[i + 1].s, g.e + 0.35) : g.e + 0.4) }));
})();
const Captions: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const g = groups.find((x) => t >= x.s - 0.03 && t < x.e);
  if (!g || f >= CTA_AT) return null;
  const a = (t - g.s) * FPS, pop = a < 5 ? 0.82 + 0.26 * Math.sin((a / 5) * Math.PI * 0.75) : 1;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: "118%" }}>
      <div style={{ transform: `scale(${pop})`, fontFamily: FONT, fontSize: g.ws.map((w) => w.w).join(" ").length > 13 ? 76 : 92, lineHeight: 1.05, textAlign: "center", maxWidth: 960, color: "#fff", ...stroke(16), textShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>
        {g.ws.map((w, i) => {
          const hot = HOT.has(w.w.toLowerCase().replace(/[^a-z]/g, "")), on = t >= w.s - 0.03;
          return <span key={i} style={{ color: hot ? "#ffd23f" : "#ffffff", opacity: on ? 1 : 0.0, marginRight: 22 }}>{w.w.replace(/[.,]$/, "").toUpperCase()}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};
const Cards: React.FC<{ f: number }> = ({ f }) => {
  const c = CARDS.find((x) => f >= x.f0 && f < x.f1);
  if (!c) return null;
  const a = f - c.f0, b = c.f1 - f;
  const pop = a < 8 ? 0.4 + 0.6 * Math.sin((a / 8) * Math.PI * 0.6) / Math.sin(Math.PI * 0.6) + 0.1 * Math.sin((a / 8) * Math.PI) : 1, out = b < 5 ? b / 5 : 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: c.y ?? "16%" }}>
      <div style={{ transform: `scale(${pop * out}) rotate(${-3 + Math.sin(a / 10)}deg)`, textAlign: "center", fontFamily: FONT }}>
        <div style={{ fontSize: 200, lineHeight: 1, color: c.col ?? "#fff", ...stroke(22), textShadow: "0 12px 0 rgba(0,0,0,0.45)" }}>{c.text}</div>
        {c.sub && <div style={{ fontSize: 70, marginTop: 6, color: "#fff", ...stroke(12) }}>{c.sub}</div>}
      </div>
    </AbsoluteFill>
  );
};
const Knock: React.FC<{ f: number }> = ({ f }) => {
  const ks = KNOCKS(); const i = ks.findIndex((k) => f >= k && f < k + 14);
  if (i < 0) return null;
  const a = f - ks[i], s = 0.6 + 0.5 * Math.min(1, a / 4);
  const pos = [["30%", "18%"], ["58%", "24%"], ["22%", "34%"], ["52%", "14%"]][i % 4];
  return <div style={{ position: "absolute", left: pos[0], top: pos[1], transform: `scale(${s}) rotate(${i % 2 ? 8 : -8}deg)`, opacity: a > 9 ? 1 - (a - 9) / 5 : 1,
    fontFamily: FONT, fontSize: 130, color: "#ff5a3c", ...stroke(16) }}>KNOCK</div>;
};
const CTA: React.FC<{ f: number }> = ({ f }) => {
  if (f < CTA_AT) return null;
  const a = f - CTA_AT, pop = Math.min(1, a / 8), bob = Math.sin(a / 6) * 10;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.35 * pop})` }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * pop})`, textAlign: "center", fontFamily: FONT }}>
        <div style={{ fontSize: 96, color: "#fff", ...stroke(16), lineHeight: 1.05 }}>FULL STORY</div>
        <div style={{ fontSize: 96, color: "#ffd23f", ...stroke(16), lineHeight: 1.05 }}>ON MY CHANNEL</div>
        <div style={{ marginTop: 40, display: "inline-block", padding: "26px 60px", borderRadius: 30, background: "#e8262b", color: "#fff", fontSize: 72, ...stroke(0), boxShadow: "0 12px 0 #8a1014", transform: `translateY(${bob}px)` }}>SUBSCRIBE</div>
      </div>
    </AbsoluteFill>
  );
};

export const Short: React.FC = () => {
  const f = useCurrentFrame();
  const [world, setWorld] = useState<World | null>(null);
  const [handle] = useState(() => delayRender("world"));
  useEffect(() => {
    const ff = new FontFace("Archivo Black", `url(${staticFile("ArchivoBlack-Regular.ttf")})`);
    ff.load().then((x) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(x); setWorld(new World()); continueRender(handle); });
  }, [handle]);
  const audio = (getInputProps() as { audio?: boolean }).audio;
  if (!world) return null;
  const sh = shotAt(f), flash = sh.fn(f, f - sh.a, world).flash ?? 0;
  void TOTAL;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} shadows="soft" gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.15, far: 1200 }}>
        <Inner world={world} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(5,5,15,0.42) 100%)" }} />
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
      <Cards f={f} />
      <Knock f={f} />
      <Captions f={f} />
      <CTA f={f} />
      {audio && <Audio src={staticFile("mix.wav")} />}
    </AbsoluteFill>
  );
};
