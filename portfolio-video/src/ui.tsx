import { Audio } from "@remotion/media";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./theme";

const out = Easing.bezier(0.16, 1, 0.3, 1);

export const Sfx: React.FC<{ name: string; at: number; volume?: number }> = ({ name, at, volume = 0.5 }) => (
  <Audio name={"SFX " + name} from={at} src={staticFile(`audio/${name}.wav`)} volume={volume} />
);

// Prints its children as a grid of dots that grow until they join up.
export const DotReveal: React.FC<{ at: number; cell?: number; length?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  at, cell = 14, length = 20, style, children,
}) => {
  const frame = useCurrentFrame();
  const r = interpolate(frame, [at, at + length], [0, 78], { ...clamp, easing: Easing.out(Easing.quad) });
  const mask = r >= 78 ? undefined : `radial-gradient(circle at center, #000 ${r}%, transparent ${r + 6}%)`;
  return (
    <div style={{ ...style, opacity: frame < at ? 0 : 1, maskImage: mask, maskSize: `${cell}px ${cell}px` }}>{children}</div>
  );
};

export const Rise: React.FC<{ at: number; from?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ at, from = 50, style, children }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        ...style,
        opacity: interpolate(frame, [at, at + 8], [0, 1], clamp),
        translate: `0px ${interpolate(frame, [at, at + 20], [from, 0], { ...clamp, easing: out })}px`,
      }}
    >
      {children}
    </div>
  );
};

// The scene's exit: dots in the next scene's ground colour sweep across and close.
export const DotExit: React.FC<{ color: string; length?: number }> = ({ color, length = 18 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const start = durationInFrames - length;
  const p = interpolate(frame, [start, durationInFrames - 1], [0, 1], clamp);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    ctx.clearRect(0, 0, width, height);
    if (!p) return;
    ctx.fillStyle = color;
    ctx.beginPath();
    const cell = 30;
    for (let y = cell / 2; y < height + cell; y += cell) {
      for (let x = cell / 2; x < width + cell; x += cell) {
        const delay = (x / width) * 0.7 + (y / height) * 0.3;
        const r = Math.min(1, Math.max(0, p * 1.7 - delay * 0.7)) * cell * 0.75;
        if (r <= 0) continue;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, 7);
      }
    }
    ctx.fill();
  }, [p, color, width, height]);
  return (
    <>
      <AbsoluteFill style={{ zIndex: 10 }}>
        <canvas ref={ref} width={width} height={height} />
      </AbsoluteFill>
      <Sfx name="dissolve" at={start} volume={0.4} />
    </>
  );
};

export const Icon: React.FC<{ name: string; size: number; dark?: boolean }> = ({ name, size, dark }) => (
  <Img src={staticFile(`icons/${name}.svg`)} style={{ width: size, height: size, filter: dark ? "brightness(0)" : "brightness(0) invert(1)" }} />
);

export const Check: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12.5l5.5 5.5L20 6.5" />
  </svg>
);
