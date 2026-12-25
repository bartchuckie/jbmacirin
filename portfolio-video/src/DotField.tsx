import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Easing, interpolate, random, useCurrentFrame } from "remotion";
import { portrait } from "./portrait";
import { clamp } from "./theme";

// The portfolio's dot portrait. Dots assemble the face, then pour into one icon per service.
const { cols, rows, data } = portrait;
const CELL = 6.7;

type Draw = (c: CanvasRenderingContext2D) => void;
const icons: Draw[] = [
  // Workflow: one step feeding two others
  (c) => {
    c.lineWidth = 4;
    c.moveTo(20, 40); c.lineTo(40, 40); c.moveTo(56, 22); c.lineTo(40, 22); c.lineTo(40, 58); c.lineTo(56, 58);
    c.stroke(); c.beginPath();
    c.roundRect(2, 29, 22, 22, 6); c.roundRect(54, 11, 22, 22, 6); c.roundRect(54, 47, 22, 22, 6); c.fill();
  },
  // Browser window
  (c) => {
    c.roundRect(3, 10, 74, 60, 8); c.fill();
    c.globalCompositeOperation = "destination-out";
    c.beginPath(); c.roundRect(8, 24, 64, 41, 4); c.fill();
    for (const x of [11, 18, 25]) { c.beginPath(); c.arc(x, 17, 2.4, 0, 7); c.fill(); }
    c.globalCompositeOperation = "source-over";
    c.beginPath(); c.roundRect(13, 30, 26, 6, 2); c.roundRect(13, 40, 18, 5, 2); c.roundRect(13, 51, 16, 8, 4); c.roundRect(45, 30, 22, 29, 4); c.fill();
  },
  // Bar chart
  (c) => {
    c.roundRect(6, 46, 13, 22, 3); c.roundRect(25, 34, 13, 34, 3); c.roundRect(44, 40, 13, 28, 3); c.roundRect(63, 12, 13, 56, 3); c.rect(3, 72, 76, 4); c.fill();
  },
  // Server feeding a network
  (c) => {
    c.roundRect(14, 4, 52, 17, 5); c.roundRect(14, 25, 52, 17, 5); c.fill();
    c.lineWidth = 4; c.beginPath(); c.moveTo(40, 42); c.lineTo(40, 54); c.moveTo(12, 66); c.lineTo(12, 54); c.lineTo(68, 54); c.lineTo(68, 66); c.moveTo(40, 54); c.lineTo(40, 66); c.stroke();
    c.beginPath(); c.roundRect(4, 62, 16, 14, 4); c.roundRect(32, 62, 16, 14, 4); c.roundRect(60, 62, 16, 14, 4); c.fill();
    c.globalCompositeOperation = "destination-out";
    for (const y of [12.5, 33.5]) { c.beginPath(); c.arc(23, y, 3, 0, 7); c.fill(); c.fillRect(42, y - 1.5, 17, 3); }
  },
];

const build = () => {
  const spots = icons.map((draw) => {
    const art = document.createElement("canvas");
    art.width = art.height = 80;
    const c = art.getContext("2d")!;
    c.beginPath();
    draw(c);
    const pixels = c.getImageData(0, 0, 80, 80).data;
    const list: number[] = [];
    for (let i = 0; i < 6400; i++) if (pixels[i * 4 + 3] > 127) list.push(i);
    return list;
  });
  const dots = [];
  for (let i = 0; i < data.length; i++) {
    const value = parseInt(data[i], 36) / 35;
    if (!value) continue;
    const row = Math.floor(i / cols);
    const col = i % cols;
    const angle = random("angle" + i) * 6.283;
    const reach = 30 + random("reach" + i) * 110;
    dots.push({
      x: col + 0.5, y: row + 0.5,
      r: Math.sqrt(value) * 0.53 * Math.min(1, (rows - row) / 34),
      // The face resolves first, then the shoulders.
      wait: Math.min(1, Math.hypot(col - 68, row - 40) / 125) * 0.5 + random("wait" + i) * 0.12,
      sx: Math.cos(angle) * reach - 20, sy: Math.sin(angle) * reach,
      depth: Math.exp(-(((col - 68) / 34) ** 2) - ((row - 42) / 46) ** 2),
      late: random("late" + i),
    });
  }
  // Both lists run top to bottom, so the dots pour instead of crossing.
  return dots.map((dot, i) => ({
    ...dot,
    stops: spots.map((list) => {
      const spot = list[Math.floor((i / dots.length) * list.length)];
      return { x: 10 + (spot % 80) * 1.28, y: 26 + Math.floor(spot / 80) * 1.28 };
    }),
  }));
};

export const DotField: React.FC<{ morphs: number[] }> = ({ morphs }) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const dots = useMemo(build, []);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    ctx.clearRect(0, 0, 1920, 1080);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    const ease = Easing.bezier(0.2, 0.9, 0.25, 1);
    const pour = Easing.bezier(0.6, 0, 0.15, 1);
    const sway = Math.sin(frame / 38) * 2.2;
    for (const dot of dots) {
      const on = ease(Math.min(1, Math.max(0, (frame / 62 - dot.wait) / 0.42)));
      let x = dot.x + dot.sx * (1 - on) + dot.depth * sway;
      let y = dot.y + dot.sy * (1 - on);
      let r = dot.r * (0.35 + 0.65 * on) * Math.min(1, frame / 12);
      morphs.forEach((at, k) => {
        const start = at + dot.late * 8;
        const p = interpolate(frame, [start, start + 18], [0, 1], { ...clamp, easing: pour });
        if (!p) return;
        const arc = Math.sin(p * Math.PI) * (dot.late - 0.5) * 16;
        x += (dot.stops[k].x - x) * p + arc;
        y += (dot.stops[k].y - y) * p;
        r += (0.5 - r) * p;
      });
      const px = 1030 + x * CELL;
      const py = 1080 - (rows - y) * CELL;
      ctx.moveTo(px + r * CELL, py);
      ctx.arc(px, py, r * CELL, 0, 7);
    }
    ctx.fill();
  }, [frame, dots, morphs]);
  return <canvas ref={ref} width={1920} height={1080} />;
};
