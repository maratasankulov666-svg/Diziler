import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen, bodyFront, HERO, FrontOpts } from "./toon";
const POSES: FrontOpts[] = [
  { mode: "stand", expr: "neutral" }, { mode: "stand", expr: "smile", prop: ["bottle", 1] }, { mode: "stand", expr: "whistle", prop: ["sip", 0.8] },
  { mode: "stroll", phase: 0.25, expr: "nervous", sweat: true }, { mode: "stroll", phase: 0.1, back: true }, { mode: "sit", expr: "relief" },
  { mode: "stand", expr: "dazed", sweat: true }, { mode: "stand", expr: "shock" },
];
export const HeroSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#e9d3a8"; g.fillRect(0, 0, 1200, 2000);
    POSES.forEach((o, i) => { g.save(); g.translate((i % 4) * 300, Math.floor(i / 4) * 520 + 20); g.scale(0.5, 0.5); bodyFront(new Pen(g), HERO, { light: -2.1, seed: 3, ...o }); g.restore(); });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1200} height={1100} /></AbsoluteFill>;
};
