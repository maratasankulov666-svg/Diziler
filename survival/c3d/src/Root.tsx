import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { HeroSheet } from "./videos/desert/Sheet";
import { DesertShort, DESERT_FRAMES } from "./videos/desert/Desert";
export const Root: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HeroSheet" component={HeroSheet} durationInFrames={1} fps={30} width={1200} height={1100} />
    <Composition id="DesertShort" component={DesertShort} durationInFrames={DESERT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
