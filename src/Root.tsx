import React from "react";
import { AbsoluteFill, Composition, Sequence, useCurrentFrame } from "remotion";
import { effects, getEffect } from "./effects";
import { TextAnimation } from "./TextAnimation";

const demoText = "TEXT";
const fps = 30;
const width = 1280;
const height = 720;
const singleDuration = 66;
const catalogDuration = 45;

const Backdrop: React.FC = () => (
  <AbsoluteFill style={{
    background: "radial-gradient(circle at 50% 44%, #1e3940 0%, #101821 42%, #080b10 100%)"
  }} />
);

export const TextAnimationSingle: React.FC<{ effectId?: string; text?: string }> = ({
  effectId = "enter_001",
  text = demoText
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop />
      <TextAnimation
        effect={getEffect(effectId)}
        text={text}
        frame={frame}
        durationInFrames={singleDuration}
      />
    </AbsoluteFill>
  );
};

export const TextAnimationCatalog: React.FC<{ text?: string }> = ({ text = demoText }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop />
      {effects.map((effect, index) => (
        <Sequence key={effect.id} from={index * catalogDuration} durationInFrames={catalogDuration}>
          <TextAnimation
            effect={effect}
            text={text}
            frame={frame - index * catalogDuration}
            durationInFrames={catalogDuration}
          />
          <div style={{
            position: "absolute",
            left: 34,
            bottom: 26,
            color: "#cfeef5",
            fontFamily: "PingFang SC, Microsoft YaHei, sans-serif",
            fontSize: 24,
            opacity: 0.82
          }}>
            {index + 1}/{effects.length} - {effect.group} - {effect.name} - {effect.id}
          </div>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TextAnimationSingle"
        component={TextAnimationSingle}
        durationInFrames={singleDuration}
        fps={fps}
        width={width}
        height={height}
        defaultProps={{ effectId: "enter_001", text: demoText }}
      />
      <Composition
        id="TextAnimationCatalog"
        component={TextAnimationCatalog}
        durationInFrames={Math.max(1, effects.length * catalogDuration)}
        fps={fps}
        width={width}
        height={height}
        defaultProps={{ text: demoText }}
      />
    </>
  );
};
