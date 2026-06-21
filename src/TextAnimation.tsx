import React, { CSSProperties } from "react";
import { Easing, interpolate, spring, useVideoConfig } from "remotion";
import { EffectSpec } from "./effects";

type Props = {
  effect: EffectSpec;
  text: string;
  frame: number;
  durationInFrames: number;
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));

const ease = (frame: number, duration: number, easing = Easing.out(Easing.cubic)) =>
  interpolate(frame, [0, Math.max(1, duration)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing
  });

const chars = (text: string) => [...text];
const has = (effect: EffectSpec, words: string[]) => words.some((word) => effect.name.includes(word));

const baseText: CSSProperties = {
  position: "relative",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  whiteSpace: "pre",
  color: "#f4fbff",
  fontFamily: "STHeiti, PingFang SC, Microsoft YaHei, sans-serif",
  fontSize: 96,
  fontWeight: 900,
  lineHeight: 1.05,
  letterSpacing: 0,
  textShadow: "0 0 10px rgba(128,236,255,0.68), 0 0 32px rgba(79,211,255,0.34)"
};

const tone = (key: EffectSpec["styleKey"]): CSSProperties => {
  if (key === "light") return { color: "#fff6c8", textShadow: "0 0 10px rgba(255,227,121,0.8), 0 0 36px rgba(255,181,62,0.44)" };
  if (key === "ink") return { color: "#e9fbff", textShadow: "0 0 9px rgba(128,231,255,0.58), 0 0 30px rgba(65,124,151,0.38)" };
  if (key === "ice") return { color: "#e2fbff", textShadow: "0 0 10px rgba(180,244,255,0.85), 0 0 34px rgba(87,185,255,0.42)" };
  if (key === "cute") return { color: "#ffd4ef", textShadow: "0 0 10px rgba(255,136,213,0.72), 0 0 34px rgba(255,80,185,0.38)" };
  if (key === "glitch") return { color: "#f5fbff", textShadow: "3px 0 rgba(255,67,111,0.72), -3px 0 rgba(60,225,255,0.72), 0 0 28px rgba(119,230,255,0.38)" };
  if (key === "impact") return { color: "#fff1dc", textShadow: "0 0 10px rgba(255,190,92,0.78), 0 0 36px rgba(255,96,48,0.42)" };
  return {};
};

const namedTone = (effect: EffectSpec): CSSProperties => {
  if (has(effect, ["彩虹", "彩色", "缤纷", "马卡龙", "蓝黄"])) {
    return {
      color: "transparent",
      background: "linear-gradient(90deg,#ff5f8f,#ffd166,#55efc4,#5ad7ff,#b388ff)",
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      textShadow: "0 0 16px rgba(114,227,245,0.42)"
    };
  }
  if (has(effect, ["火", "焰", "南瓜", "爆", "炸", "重磅"])) {
    return { color: "#fff0c9", textShadow: "0 0 10px rgba(255,214,79,0.88), 0 0 28px rgba(255,83,28,0.62), 0 0 46px rgba(255,30,20,0.38)" };
  }
  if (has(effect, ["描边", "镂空", "粉笔"])) {
    return {
      color: "rgba(245,252,255,0.14)",
      WebkitTextStroke: "2px #f5fcff",
      textShadow: "0 0 12px rgba(120,230,255,0.5)"
    };
  }
  if (has(effect, ["卡拉OK", "歌词"])) {
    return {
      color: "transparent",
      background: "linear-gradient(90deg,#66f0ff 0%,#66f0ff 52%,#ffffff 53%,#ffffff 100%)",
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      textShadow: "0 0 14px rgba(102,240,255,0.5)"
    };
  }
  if (has(effect, ["便利贴"])) {
    return { color: "#25313a", textShadow: "none" };
  }
  return {};
};

const textTone = (effect: EffectSpec): CSSProperties => ({ ...tone(effect.styleKey), ...namedTone(effect) });

const vector = (direction: EffectSpec["direction"], amount: number) => {
  const map = {
    left: [-amount, 0],
    right: [amount, 0],
    up: [0, -amount],
    down: [0, amount],
    "left-up": [-amount, -amount * 0.62],
    "right-up": [amount, -amount * 0.62],
    "left-down": [-amount, amount * 0.62],
    "right-down": [amount, amount * 0.62],
    center: [0, 0]
  } as const;
  return map[direction];
};

const CharRun: React.FC<{
  effect: EffectSpec;
  text: string;
  frame: number;
  duration: number;
  mode: "wave" | "gather" | "scatter" | "type" | "rotate" | "bounce" | "glitch";
}> = ({ effect, text, frame, duration, mode }) => {
  const { fps } = useVideoConfig();
  const list = chars(text);
  return (
    <span style={{ ...baseText, ...textTone(effect) }}>
      {list.map((ch, i) => {
        const delay = i * 2.25;
        const local = Math.max(0, frame - delay);
        const p = ease(local, duration * 0.72, Easing.out(Easing.cubic));
        const s = spring({ frame: local, fps, config: { damping: 8, stiffness: 165, mass: 0.7 } });
        let style: CSSProperties = { display: "inline-block", transformOrigin: "50% 62%", willChange: "transform, opacity, filter" };
        if (mode === "wave") {
          const y = Math.sin(frame * 0.19 + i * 0.72 + effect.seed * 0.01) * 18 * effect.intensity;
          style.transform = `translateY(${y}px)`;
        } else if (mode === "gather") {
          const side = i < list.length / 2 ? -1 : 1;
          style.opacity = p;
          style.transform = `translateX(${side * (260 + i * 7) * (1 - p)}px) scale(${0.72 + 0.28 * p})`;
        } else if (mode === "scatter") {
          const q = ease(frame - delay, duration * 0.75, Easing.in(Easing.cubic));
          const side = i < list.length / 2 ? -1 : 1;
          style.opacity = 1 - q;
          style.transform = `translateX(${side * 190 * q}px) rotate(${side * q * 14}deg)`;
        } else if (mode === "rotate") {
          style.opacity = p;
          style.transform = `perspective(760px) rotateY(${(1 - p) * -105}deg) translateY(${(1 - p) * 22}px)`;
        } else if (mode === "bounce") {
          style.opacity = p;
          style.transform = `translateY(${(1 - s) * -76}px) scale(${0.56 + 0.44 * s})`;
        } else if (mode === "glitch") {
          const jump = Math.sin((frame + i * 11 + effect.seed) * 1.9) * 8 * (1 - p);
          style.opacity = p;
          style.filter = `blur(${(1 - p) * 3}px)`;
          style.transform = `translate(${jump}px, ${Math.cos(frame * 1.4 + i) * 5 * (1 - p)}px) skewX(${jump * 0.9}deg)`;
        } else {
          style.opacity = i < Math.ceil(p * list.length) ? 1 : 0;
        }
        return <span key={`${ch}-${i}`} style={style}>{ch}</span>;
      })}
    </span>
  );
};

const Particles: React.FC<{ effect: EffectSpec; frame: number; opacity: number }> = ({ effect, frame, opacity }) => {
  const count = effect.styleKey === "clean" ? 14 : 26;
  return (
    <div style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const seed = (effect.seed % 997) + i * 37;
        const x0 = ((seed * 17) % 100) - 50;
        const y0 = ((seed * 29) % 80) - 40;
        const drift = Math.sin((frame + seed) * 0.035) * 28 * effect.intensity;
        const color = effect.styleKey === "cute" ? "rgba(255,142,214,0.72)" : effect.styleKey === "light" ? "rgba(255,226,102,0.78)" : "rgba(112,229,255,0.62)";
        return <span key={i} style={{
          position: "absolute",
          left: `calc(50% + ${x0 * 6 + drift}px)`,
          top: `calc(50% + ${y0 * 4 - Math.sin(frame * 0.025 + i) * 34}px)`,
          width: 5 + (seed % 5),
          height: 5 + (seed % 5),
          borderRadius: 999,
          background: color,
          boxShadow: `0 0 12px ${color}`,
          transform: `scale(${0.55 + Math.abs(Math.sin(frame * 0.08 + i)) * 0.8})`
        }} />;
      })}
    </div>
  );
};

const Typewriter: React.FC<{ effect: EffectSpec; text: string; frame: number; duration: number }> = ({ effect, text, frame, duration }) => {
  const p = ease(frame, duration, Easing.linear);
  const visible = effect.group === "exit" ? Math.max(0, text.length - Math.floor(p * text.length)) : Math.ceil(p * text.length);
  const cursorOn = Math.floor(frame / 8) % 2 === 0;
  return (
    <span style={{ ...baseText, ...textTone(effect) }}>
      <span>{text.slice(0, visible)}</span>
      <span style={{
        display: "inline-block",
        width: 8,
        height: 92,
        marginLeft: 8,
        borderRadius: 5,
        background: effect.styleKey === "cute" ? "#ff8ed6" : "#8ff4ff",
        boxShadow: "0 0 18px rgba(143,244,255,0.9)",
        opacity: cursorOn ? 1 : 0.12
      }} />
    </span>
  );
};

const Motifs: React.FC<{ effect: EffectSpec; frame: number; opacity: number }> = ({ effect, frame, opacity }) => {
  const name = effect.name;
  const seedBase = effect.seed % 997;
  const particle = (i: number, count: number) => {
    const seed = seedBase + i * 41;
    const left = 50 + (((seed * 17) % 84) - 42);
    const top = 50 + (((seed * 29) % 62) - 31);
    const phase = frame * 0.045 + i * 0.8;
    return { seed, left, top, phase, count };
  };

  const layer: CSSProperties = {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    opacity,
    overflow: "hidden"
  };

  if (has(effect, ["便利贴"])) {
    const tilt = Math.sin(frame * 0.06 + seedBase) * 2.8;
    return (
      <div style={layer}>
        <div style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 520,
          height: 190,
          borderRadius: 14,
          background: "linear-gradient(135deg,#ffe873,#ffd041)",
          boxShadow: "0 20px 34px rgba(0,0,0,0.28), 0 0 20px rgba(255,224,91,0.28)",
          transform: `translate(-50%,-50%) rotate(${tilt}deg)`,
          border: "2px solid rgba(255,255,255,0.38)"
        }} />
      </div>
    );
  }

  if (has(effect, ["倒数"])) {
    const digits = ["3", "2", "1"];
    return (
      <div style={layer}>
        {digits.map((digit, i) => {
          const active = Math.floor(frame / 18) % 3 === i;
          return <span key={digit} style={{
            position: "absolute",
            left: `${33 + i * 17}%`,
            top: "31%",
            color: active ? "rgba(255,245,182,0.86)" : "rgba(255,255,255,0.18)",
            fontFamily: "PingFang SC, Microsoft YaHei, sans-serif",
            fontSize: active ? 68 : 42,
            fontWeight: 900,
            textShadow: active ? "0 0 20px rgba(255,220,88,0.76)" : "none",
            transform: `translate(-50%,-50%) scale(${active ? 1.08 : 0.82})`
          }}>{digit}</span>;
        })}
      </div>
    );
  }

  if (has(effect, ["开幕", "闭幕"])) {
    const close = has(effect, ["闭幕"]);
    const slide = close ? Math.min(34, frame * 0.7) : Math.max(0, 34 - frame * 0.7);
    return (
      <div style={layer}>
        {[-1, 1].map((side) => (
          <div key={side} style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: "36%",
            left: side < 0 ? `${-slide}%` : undefined,
            right: side > 0 ? `${-slide}%` : undefined,
            background: "linear-gradient(90deg,rgba(114,17,36,0.72),rgba(205,42,67,0.42),rgba(114,17,36,0.72))",
            boxShadow: "0 0 24px rgba(255,55,94,0.25)"
          }} />
        ))}
      </div>
    );
  }

  if (has(effect, ["日出", "日落"])) {
    const down = has(effect, ["日落"]);
    const y = down ? 42 + Math.min(22, frame * 0.36) : 64 - Math.min(30, frame * 0.5);
    return (
      <div style={layer}>
        <div style={{
          position: "absolute",
          left: "50%",
          top: `${y}%`,
          width: 170,
          height: 170,
          borderRadius: 999,
          background: "radial-gradient(circle,#fff1a8 0%,#ff9f3f 48%,rgba(255,96,54,0) 70%)",
          boxShadow: "0 0 48px rgba(255,159,63,0.48)",
          transform: "translate(-50%,-50%)"
        }} />
        <div style={{ position: "absolute", left: "24%", right: "24%", top: "57%", height: 3, background: "rgba(255,220,130,0.45)", boxShadow: "0 0 18px rgba(255,190,80,0.35)" }} />
      </div>
    );
  }

  if (has(effect, ["猫"])) {
    const nibble = Math.abs(Math.sin(frame * 0.18));
    return (
      <div style={layer}>
        <div style={{
          position: "absolute",
          left: "50%",
          top: "32%",
          width: 96,
          height: 68,
          borderRadius: "46% 46% 42% 42%",
          background: "rgba(255,215,164,0.9)",
          boxShadow: "0 0 22px rgba(255,184,94,0.35)",
          transform: `translate(-50%,-50%) scale(${0.94 + nibble * 0.08})`
        }}>
          <span style={{ position: "absolute", left: 12, top: -24, width: 0, height: 0, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderBottom: "34px solid rgba(255,215,164,0.9)" }} />
          <span style={{ position: "absolute", right: 12, top: -24, width: 0, height: 0, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderBottom: "34px solid rgba(255,215,164,0.9)" }} />
        </div>
      </div>
    );
  }

  if (has(effect, ["兔"])) {
    const hop = Math.abs(Math.sin(frame * 0.16));
    return (
      <div style={layer}>
        <div style={{
          position: "absolute",
          left: "50%",
          top: `calc(50% - ${70 + hop * 32}px)`,
          width: 88,
          height: 58,
          borderRadius: "50% 50% 44% 44%",
          background: "rgba(255,212,239,0.86)",
          boxShadow: "0 0 22px rgba(255,136,213,0.42)",
          transform: "translateX(-50%)"
        }}>
          <span style={{ position: "absolute", left: 16, top: -38, width: 16, height: 46, borderRadius: 999, background: "rgba(255,212,239,0.9)", transform: "rotate(-13deg)" }} />
          <span style={{ position: "absolute", right: 16, top: -38, width: 16, height: 46, borderRadius: 999, background: "rgba(255,212,239,0.9)", transform: "rotate(13deg)" }} />
        </div>
      </div>
    );
  }

  if (has(effect, ["蝴蝶"])) {
    const flap = Math.sin(frame * 0.28) * 18;
    return (
      <div style={layer}>
        {[0, 1, 2].map((i) => {
          const x = 32 + i * 18 + Math.sin(frame * 0.05 + i) * 7;
          const y = 36 + Math.cos(frame * 0.07 + i) * 11;
          return <div key={i} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) rotate(${i * 16 - 12}deg)` }}>
            <span style={{ position: "absolute", width: 30, height: 38, borderRadius: "70% 30% 70% 30%", background: "rgba(118,231,255,0.68)", transform: `translateX(-28px) rotate(${-28 - flap}deg)`, boxShadow: "0 0 16px rgba(118,231,255,0.44)" }} />
            <span style={{ position: "absolute", width: 30, height: 38, borderRadius: "30% 70% 30% 70%", background: "rgba(255,142,214,0.68)", transform: `translateX(-2px) rotate(${28 + flap}deg)`, boxShadow: "0 0 16px rgba(255,142,214,0.44)" }} />
          </div>;
        })}
      </div>
    );
  }

  if (has(effect, ["圣诞"])) {
    return (
      <div style={layer}>
        <div style={{ position: "absolute", left: "49%", top: "29%", width: 130, height: 92, transform: "translate(-50%,-50%)" }}>
          <div style={{ position: "absolute", left: 16, top: 0, width: 96, height: 74, clipPath: "polygon(50% 0, 100% 100%, 0 100%)", background: "rgba(46,180,104,0.72)", boxShadow: "0 0 22px rgba(79,224,139,0.36)" }} />
          <div style={{ position: "absolute", left: 42, top: -18, width: 72, height: 46, borderRadius: "55% 55% 35% 35%", background: "rgba(220,44,64,0.84)", transform: "rotate(-14deg)" }} />
          <span style={{ position: "absolute", left: 100, top: 6, width: 18, height: 18, borderRadius: 999, background: "rgba(255,255,255,0.9)", boxShadow: "0 0 10px rgba(255,255,255,0.62)" }} />
        </div>
      </div>
    );
  }

  if (has(effect, ["风扇"])) {
    const spin = frame * 10;
    return (
      <div style={layer}>
        <div style={{ position: "absolute", left: "50%", top: "36%", width: 150, height: 150, borderRadius: 999, border: "2px solid rgba(155,239,255,0.36)", transform: "translate(-50%,-50%)" }}>
          {[0, 90, 180, 270].map((deg) => (
            <span key={deg} style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 20,
              height: 64,
              borderRadius: "50% 50% 8px 8px",
              background: "rgba(155,239,255,0.48)",
              transformOrigin: "50% 0%",
              transform: `rotate(${spin + deg}deg) translate(-50%,0)`,
              boxShadow: "0 0 12px rgba(155,239,255,0.34)"
            }} />
          ))}
        </div>
      </div>
    );
  }

  if (has(effect, ["流泪"])) {
    return (
      <div style={layer}>
        {Array.from({ length: 14 }).map((_, i) => {
          const p = particle(i, 14);
          const fall = (frame * (1.8 + (p.seed % 4) * 0.2) + p.seed) % 250;
          return <span key={i} style={{
            position: "absolute",
            left: `${p.left}%`,
            top: `calc(18% + ${fall}px)`,
            width: 12,
            height: 20,
            borderRadius: "60% 60% 70% 70%",
            background: "rgba(104,210,255,0.72)",
            clipPath: "polygon(50% 0, 100% 62%, 50% 100%, 0 62%)",
            boxShadow: "0 0 14px rgba(104,210,255,0.42)"
          }} />;
        })}
      </div>
    );
  }

  if (has(effect, ["破碎", "碎屑", "碎落"])) {
    return (
      <div style={layer}>
        {Array.from({ length: 22 }).map((_, i) => {
          const p = particle(i, 22);
          const spread = Math.min(1, frame / 42);
          const dx = (((p.seed * 17) % 120) - 60) * spread;
          const dy = (((p.seed * 23) % 90) - 45) * spread;
          return <span key={i} style={{
            position: "absolute",
            left: `calc(50% + ${dx}px)`,
            top: `calc(50% + ${dy}px)`,
            width: 18 + (p.seed % 22),
            height: 8 + (p.seed % 12),
            background: i % 2 ? "rgba(255,255,255,0.48)" : "rgba(102,240,255,0.42)",
            clipPath: "polygon(8% 10%, 100% 0, 76% 100%, 0 72%)",
            transform: `rotate(${frame * 3 + p.seed}deg)`,
            boxShadow: "0 0 12px rgba(122,230,255,0.28)"
          }} />;
        })}
      </div>
    );
  }

  if (has(effect, ["稻草"])) {
    const sway = Math.sin(frame * 0.12) * 8;
    return (
      <div style={layer}>
        <div style={{ position: "absolute", left: "50%", top: "31%", width: 118, height: 118, transform: `translate(-50%,-50%) rotate(${sway}deg)` }}>
          <span style={{ position: "absolute", left: 54, top: 18, width: 10, height: 92, background: "rgba(229,172,76,0.72)", boxShadow: "0 0 12px rgba(229,172,76,0.32)" }} />
          <span style={{ position: "absolute", left: 16, top: 48, width: 86, height: 10, background: "rgba(229,172,76,0.72)" }} />
          <span style={{ position: "absolute", left: 34, top: 0, width: 52, height: 38, clipPath: "polygon(50% 0, 100% 100%, 0 100%)", background: "rgba(248,201,91,0.76)" }} />
        </div>
      </div>
    );
  }

  if (has(effect, ["红色灰尘"])) {
    return (
      <div style={layer}>
        {Array.from({ length: 32 }).map((_, i) => {
          const p = particle(i, 32);
          return <span key={i} style={{
            position: "absolute",
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: 5 + (p.seed % 8),
            height: 5 + (p.seed % 8),
            borderRadius: 999,
            background: "rgba(255,68,68,0.62)",
            boxShadow: "0 0 12px rgba(255,68,68,0.38)",
            transform: `translate(${Math.sin(p.phase) * 28}px, ${Math.cos(p.phase) * 18}px)`
          }} />;
        })}
      </div>
    );
  }

  if (has(effect, ["福袋"])) {
    const shake = Math.sin(frame * 0.24) * 4;
    return (
      <div style={layer}>
        <div style={{
          position: "absolute",
          left: "50%",
          top: "37%",
          width: 96,
          height: 104,
          borderRadius: "26px 26px 36px 36px",
          background: "linear-gradient(180deg,#ff5959,#c71f3c)",
          boxShadow: "0 0 28px rgba(255,70,70,0.42)",
          transform: `translate(-50%,-50%) rotate(${shake}deg)`
        }}>
          <span style={{ position: "absolute", left: 28, top: 28, color: "#ffd66b", fontFamily: "PingFang SC, Microsoft YaHei, sans-serif", fontSize: 38, fontWeight: 900 }}>福</span>
        </div>
      </div>
    );
  }

  if (has(effect, ["甜甜圈"])) {
    const spin = frame * 2;
    return (
      <div style={layer}>
        <div style={{
          position: "absolute",
          left: "50%",
          top: "36%",
          width: 132,
          height: 132,
          borderRadius: 999,
          border: "28px solid rgba(255,159,205,0.78)",
          boxShadow: "0 0 22px rgba(255,159,205,0.36)",
          transform: `translate(-50%,-50%) rotate(${spin}deg)`
        }} />
      </div>
    );
  }

  if (has(effect, ["放大镜"])) {
    const wobble = Math.sin(frame * 0.12) * 5;
    return (
      <div style={layer}>
        <div style={{
          position: "absolute",
          left: "55%",
          top: "35%",
          width: 118,
          height: 118,
          borderRadius: 999,
          border: "8px solid rgba(255,255,255,0.72)",
          boxShadow: "0 0 24px rgba(118,231,255,0.35)",
          transform: `translate(-50%,-50%) rotate(${wobble}deg)`
        }}>
          <span style={{ position: "absolute", right: -42, bottom: -38, width: 62, height: 10, borderRadius: 10, background: "rgba(255,255,255,0.72)", transform: "rotate(45deg)", transformOrigin: "0 50%" }} />
        </div>
      </div>
    );
  }

  if (has(effect, ["拉链"])) {
    return (
      <div style={layer}>
        {Array.from({ length: 18 }).map((_, i) => (
          <span key={i} style={{
            position: "absolute",
            left: `${27 + i * 2.7}%`,
            top: i % 2 ? "36%" : "42%",
            width: 16,
            height: 18,
            borderRadius: 3,
            background: "rgba(235,245,255,0.58)",
            transform: `rotate(${i % 2 ? -18 : 18}deg)`
          }} />
        ))}
      </div>
    );
  }

  if (has(effect, ["雨刷"])) {
    const swing = -32 + Math.abs(Math.sin(frame * 0.11)) * 64;
    return (
      <div style={layer}>
        <span style={{
          position: "absolute",
          left: "50%",
          top: "54%",
          width: 250,
          height: 9,
          borderRadius: 10,
          background: "rgba(210,240,255,0.66)",
          boxShadow: "0 0 18px rgba(118,231,255,0.34)",
          transformOrigin: "0 50%",
          transform: `rotate(${swing}deg)`
        }} />
      </div>
    );
  }

  if (has(effect, ["动物", "尾巴"])) {
    const wag = Math.sin(frame * 0.16) * 16;
    return (
      <div style={layer}>
        <span style={{
          position: "absolute",
          left: "55%",
          top: "32%",
          width: 130,
          height: 70,
          borderRadius: "50%",
          border: "8px solid rgba(255,212,120,0.55)",
          borderLeftColor: "transparent",
          borderBottomColor: "transparent",
          transform: `translate(-50%,-50%) rotate(${35 + wag}deg)`,
          boxShadow: "0 0 18px rgba(255,212,120,0.28)"
        }} />
      </div>
    );
  }

  if (has(effect, ["碰碰车"])) {
    const bump = Math.sin(frame * 0.18) * 18;
    return (
      <div style={layer}>
        {[-1, 1].map((side) => (
          <span key={side} style={{
            position: "absolute",
            left: `calc(50% + ${side * (70 - bump)}px)`,
            top: "34%",
            width: 92,
            height: 48,
            borderRadius: 18,
            background: side < 0 ? "rgba(255,94,128,0.72)" : "rgba(86,218,255,0.72)",
            boxShadow: "0 0 18px rgba(118,231,255,0.28)",
            transform: "translate(-50%,-50%)"
          }} />
        ))}
      </div>
    );
  }

  if (has(effect, ["火", "焰", "南瓜", "爆", "炸", "烟花", "礼花"])) {
    return (
      <div style={layer}>
        {Array.from({ length: 28 }).map((_, i) => {
          const p = particle(i, 28);
          const lift = ((frame * (2.1 + (p.seed % 4) * 0.28) + p.seed) % 170) - 85;
          const size = 8 + (p.seed % 14);
          const color = i % 3 === 0 ? "rgba(255,224,94,0.9)" : i % 3 === 1 ? "rgba(255,102,42,0.82)" : "rgba(255,38,38,0.66)";
          return <span key={i} style={{
            position: "absolute",
            left: `${p.left}%`,
            top: `calc(${p.top}% - ${lift}px)`,
            width: size,
            height: size * 1.45,
            borderRadius: "60% 60% 60% 12%",
            background: color,
            boxShadow: `0 0 18px ${color}`,
            transform: `rotate(${45 + Math.sin(p.phase) * 22}deg) scale(${0.55 + Math.abs(Math.sin(p.phase)) * 0.9})`
          }} />;
        })}
      </div>
    );
  }

  if (has(effect, ["雪", "冰", "冷", "玩雪"])) {
    return (
      <div style={layer}>
        {Array.from({ length: 34 }).map((_, i) => {
          const p = particle(i, 34);
          const fall = (frame * (1.2 + (p.seed % 5) * 0.22) + p.seed) % 260;
          const size = 3 + (p.seed % 5);
          return <span key={i} style={{
            position: "absolute",
            left: `${p.left}%`,
            top: `calc(-12% + ${fall}px)`,
            width: size,
            height: size,
            borderRadius: 999,
            background: "rgba(230,252,255,0.9)",
            boxShadow: "0 0 10px rgba(160,234,255,0.75)",
            transform: `translateX(${Math.sin(p.phase) * 22}px)`
          }} />;
        })}
      </div>
    );
  }

  if (has(effect, ["爱心", "心动", "心跳", "情人节"])) {
    return (
      <div style={layer}>
        {Array.from({ length: 18 }).map((_, i) => {
          const p = particle(i, 18);
          const pulse = 0.7 + Math.abs(Math.sin(p.phase)) * 0.75;
          return <span key={i} style={{
            position: "absolute",
            left: `${p.left}%`,
            top: `${p.top}%`,
            color: "rgba(255,103,190,0.84)",
            fontSize: 18 + (p.seed % 18),
            textShadow: "0 0 14px rgba(255,103,190,0.82)",
            transform: `translateY(${Math.sin(p.phase) * -22}px) scale(${pulse}) rotate(${Math.sin(p.phase) * 14}deg)`
          }}>♥</span>;
        })}
      </div>
    );
  }

  if (has(effect, ["彩带", "礼花", "新年", "福袋", "喜庆", "缤纷", "彩色", "彩虹"])) {
    const colors = ["#ff5f8f", "#ffd166", "#55efc4", "#5ad7ff", "#b388ff"];
    return (
      <div style={layer}>
        {Array.from({ length: 30 }).map((_, i) => {
          const p = particle(i, 30);
          const fall = (frame * (1.7 + (p.seed % 6) * 0.18) + p.seed) % 260;
          return <span key={i} style={{
            position: "absolute",
            left: `${p.left}%`,
            top: `calc(-10% + ${fall}px)`,
            width: 6 + (p.seed % 18),
            height: 4,
            borderRadius: 2,
            background: colors[i % colors.length],
            boxShadow: `0 0 10px ${colors[i % colors.length]}`,
            transform: `rotate(${p.seed + frame * 6}deg)`
          }} />;
        })}
      </div>
    );
  }

  if (has(effect, ["星", "光", "辉", "闪", "激光", "电光", "扫光", "流光", "探照灯", "金粉", "蓝芒", "青粒", "蓝瓣"])) {
    return (
      <div style={layer}>
        <div style={{
          position: "absolute",
          left: `${(frame * 2.4 + seedBase) % 128 - 14}%`,
          top: "0%",
          width: "18%",
          height: "100%",
          background: "linear-gradient(90deg,transparent,rgba(255,255,220,0.38),transparent)",
          filter: "blur(2px)",
          transform: "skewX(-18deg)"
        }} />
        {Array.from({ length: 26 }).map((_, i) => {
          const p = particle(i, 26);
          return <span key={i} style={{
            position: "absolute",
            left: `${p.left}%`,
            top: `${p.top}%`,
            color: "rgba(255,245,165,0.9)",
            fontSize: 10 + (p.seed % 16),
            textShadow: "0 0 13px rgba(255,231,89,0.85)",
            transform: `scale(${0.35 + Math.abs(Math.sin(p.phase)) * 1.2}) rotate(${frame * 3 + p.seed}deg)`
          }}>✦</span>;
        })}
      </div>
    );
  }

  if (has(effect, ["声波", "呐喊", "音符", "歌词", "卡拉OK", "扩音器"])) {
    return (
      <div style={layer}>
        {Array.from({ length: 4 }).map((_, i) => {
          const scale = ((frame * 0.035 + i * 0.22) % 1) * 2.15;
          return <span key={i} style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 150,
            height: 82,
            borderRadius: 999,
            border: "3px solid rgba(102,240,255,0.34)",
            boxShadow: "0 0 18px rgba(102,240,255,0.3)",
            transform: `translate(-50%,-50%) scale(${scale})`,
            opacity: 1 - Math.min(1, scale / 2.15)
          }} />;
        })}
        {Array.from({ length: 20 }).map((_, i) => {
          const height = 34 + Math.abs(Math.sin(frame * 0.2 + i * 0.65)) * 92;
          return <span key={`bar-${i}`} style={{
            position: "absolute",
            left: `${15 + i * 3.7}%`,
            top: `calc(50% - ${height / 2}px)`,
            width: 8,
            height,
            borderRadius: 8,
            background: "rgba(102,240,255,0.58)",
            boxShadow: "0 0 13px rgba(102,240,255,0.52)"
          }} />;
        })}
      </div>
    );
  }

  if (has(effect, ["水", "波", "涟漪", "泡泡", "漩涡", "海"])) {
    return (
      <div style={layer}>
        {Array.from({ length: 10 }).map((_, i) => {
          const p = particle(i, 10);
          const scale = ((frame * 0.025 + i * 0.18) % 1) * 2.2;
          return <span key={i} style={{
            position: "absolute",
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: 30 + (p.seed % 40),
            height: 30 + (p.seed % 40),
            borderRadius: 999,
            border: "2px solid rgba(118,231,255,0.46)",
            boxShadow: "0 0 18px rgba(118,231,255,0.32)",
            transform: `translate(-50%,-50%) scale(${scale})`,
            opacity: 1 - Math.min(1, scale / 2.2)
          }} />;
        })}
      </div>
    );
  }

  if (has(effect, ["故障", "乱码", "VHS", "像素", "撕裂", "色差", "数字", "科技"])) {
    return (
      <div style={layer}>
        {Array.from({ length: 9 }).map((_, i) => {
          const y = (i * 13 + frame * (1.2 + i * 0.12) + seedBase) % 100;
          return <span key={i} style={{
            position: "absolute",
            left: `${((seedBase + i * 17) % 18) - 9}%`,
            top: `${y}%`,
            width: "118%",
            height: 2 + (i % 3),
            background: i % 2 ? "rgba(255,64,120,0.28)" : "rgba(79,228,255,0.26)",
            transform: `translateX(${Math.sin(frame * 0.7 + i) * 28}px)`
          }} />;
        })}
      </div>
    );
  }

  if (has(effect, ["圆形", "圆环", "环形", "环绕"])) {
    const spin = frame * 2.2;
    return (
      <div style={layer}>
        <div style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 430,
          height: 220,
          borderRadius: "50%",
          border: "3px solid rgba(127,231,255,0.42)",
          borderTopColor: "rgba(255,236,135,0.9)",
          transform: `translate(-50%,-50%) rotate(${spin}deg)`,
          boxShadow: "0 0 26px rgba(118,231,255,0.28)"
        }} />
      </div>
    );
  }

  if (has(effect, ["鼠标", "点击"])) {
    const click = Math.abs(Math.sin(frame * 0.2));
    return (
      <div style={layer}>
        <div style={{
          position: "absolute",
          left: "56%",
          top: "39%",
          width: 62,
          height: 82,
          background: "rgba(255,255,255,0.94)",
          clipPath: "polygon(0 0, 0 82%, 22% 63%, 36% 100%, 52% 94%, 38% 58%, 68% 58%)",
          filter: "drop-shadow(0 0 9px rgba(118,231,255,0.75))",
          transform: `translate(-50%,-50%) scale(${0.82 + click * 0.18}) rotate(-12deg)`
        }} />
        <div style={{
          position: "absolute",
          left: "55%",
          top: "38%",
          width: 116,
          height: 116,
          borderRadius: 999,
          border: "5px solid rgba(116,234,255,0.72)",
          boxShadow: "0 0 24px rgba(116,234,255,0.36)",
          transform: `translate(-50%,-50%) scale(${0.35 + click * 1.05})`,
          opacity: 0.18 + (1 - click) * 0.82
        }} />
      </div>
    );
  }

  return null;
};

export const TextAnimation: React.FC<Props> = ({ effect, text, frame, durationInFrames }) => {
  const { fps } = useVideoConfig();
  const phase = frame / fps;
  const p = ease(frame, durationInFrames * 0.72, Easing.out(Easing.cubic));
  const q = ease(frame, durationInFrames * 0.74, Easing.in(Easing.cubic));
  const spr = spring({ frame, fps, config: { damping: 8, stiffness: 160, mass: 0.72 } });
  const amount = 260 * effect.intensity;
  const [vx, vy] = vector(effect.direction, amount);
  let style: CSSProperties = {};
  let before: React.ReactNode = <Motifs effect={effect} frame={frame} opacity={0.72} />;
  let content: React.ReactNode = <span style={{ ...baseText, ...textTone(effect) }}>{text}</span>;

  const out = effect.group === "exit";
  const loop = effect.group === "loop";

  if (effect.preset === "typewriter") {
    content = <Typewriter effect={effect} text={text} frame={frame} duration={durationInFrames * 0.78} />;
  } else if (effect.preset === "slide") {
    if (loop) {
      style = { transform: `translate(${Math.sin(phase * Math.PI * 2) * 34}px, ${Math.cos(phase * Math.PI * 2) * 10}px)` };
    } else if (out) {
      style = { opacity: 1 - q, transform: `translate(${vx * q}px, ${vy * q}px)`, filter: `blur(${q * 5}px)` };
    } else {
      style = { opacity: p, transform: `translate(${vx * (1 - p)}px, ${vy * (1 - p)}px)`, filter: `blur(${(1 - p) * 5}px)` };
    }
  } else if (effect.preset === "bounce") {
    if (out) style = { opacity: 1 - q, transform: `translateY(${-80 * q}px) scale(${1 + q * 0.36})` };
    else content = <CharRun effect={effect} text={text} frame={frame} duration={durationInFrames} mode="bounce" />;
  } else if (effect.preset === "rotate") {
    if (out) style = { opacity: 1 - q, transform: `rotate(${q * 120}deg) scale(${1 - q * 0.42})` };
    else content = <CharRun effect={effect} text={text} frame={frame} duration={durationInFrames} mode="rotate" />;
  } else if (effect.preset === "fold") {
    const r = out ? q : 1 - p;
    style = { opacity: out ? 1 - q : p, transform: `perspective(900px) rotateX(${r * -76}deg) scaleY(${out ? 1 - q * 0.42 : 0.62 + p * 0.38})`, transformOrigin: "50% 100%" };
  } else if (effect.preset === "blur") {
    style = out
      ? { opacity: 1 - q, filter: `blur(${q * 18}px)`, transform: `scale(${1 + q * 0.08})` }
      : { opacity: p, filter: `blur(${(1 - p) * 18}px)`, transform: `scale(${0.92 + p * 0.08})` };
  } else if (effect.preset === "zoom") {
    const fromLarge = effect.name.includes("缩小") || effect.name.includes("收");
    const start = fromLarge ? 1.68 : 0.42;
    style = out
      ? { opacity: 1 - q, transform: `scale(${1 + q * (fromLarge ? -0.82 : 0.88)})`, filter: `blur(${q * 6}px)` }
      : { opacity: p, transform: `scale(${start + (1 - start) * spr})`, filter: `blur(${(1 - p) * 4}px)` };
  } else if (effect.preset === "fade") {
    style = loop ? { opacity: 0.68 + Math.abs(Math.sin(phase * Math.PI * 2)) * 0.32 } : { opacity: out ? 1 - q : p };
  } else if (effect.preset === "wipe") {
    const w = out ? q : p;
    style = { opacity: out ? 1 - q * 0.25 : p, clipPath: `inset(0 ${out ? w * 100 : (1 - w) * 100}% 0 0)` };
  } else if (effect.preset === "gather") {
    content = <CharRun effect={effect} text={text} frame={frame} duration={durationInFrames} mode={out ? "scatter" : "gather"} />;
  } else if (effect.preset === "fluid") {
    before = <>
      {before}
      <Particles effect={effect} frame={frame} opacity={0.22 + (out ? 1 - q : p) * 0.35} />
    </>;
    content = <CharRun effect={effect} text={text} frame={frame} duration={durationInFrames} mode="wave" />;
    style = out ? { opacity: 1 - q, filter: `blur(${q * 10}px)` } : { opacity: p, filter: `blur(${(1 - p) * 8}px)` };
  } else if (effect.preset === "particle") {
    before = <>
      {before}
      <Particles effect={effect} frame={frame} opacity={loop ? 0.75 : out ? 1 - q : p} />
    </>;
    style = out ? { opacity: 1 - q, transform: `scale(${1 + q * 0.18})` } : { opacity: p, transform: `scale(${0.86 + p * 0.14})` };
  } else if (effect.preset === "glitch") {
    content = <CharRun effect={effect} text={text} frame={frame} duration={durationInFrames} mode="glitch" />;
    const shake = Math.sin(frame * 1.8 + effect.seed) * 7 * (loop ? 1 : out ? q : 1 - p) * effect.intensity;
    style = { opacity: loop ? 0.82 + Math.abs(Math.sin(phase * Math.PI * 4)) * 0.18 : out ? 1 - q : 1, transform: `translateX(${shake}px)` };
  } else {
    style = loop
      ? { transform: `scale(${1 + Math.sin(phase * Math.PI * 2) * 0.05}) rotate(${Math.sin(phase * Math.PI * 2) * 3}deg)` }
      : { opacity: out ? 1 - q : p };
  }

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", perspective: 900, overflow: "hidden" }}>
      {before}
      <div style={{ position: "relative", ...style }}>{content}</div>
    </div>
  );
};
