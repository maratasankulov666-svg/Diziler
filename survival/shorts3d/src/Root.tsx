import React from "react";
import { Composition } from "remotion";
import { Short } from "./Short";
import { TOTAL } from "./story";
export const Root: React.FC = () => (
  <Composition id="Blackout" component={Short} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
