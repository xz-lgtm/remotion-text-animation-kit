import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { getEffect } from "../src/effects";
import { TextAnimation } from "../src/TextAnimation";

export const BasicTextAnimationExample: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: "#101116" }}>
      <TextAnimation
        effect={getEffect("enter_009")}
        text="Your text"
        frame={frame}
        durationInFrames={66}
      />
    </AbsoluteFill>
  );
};
