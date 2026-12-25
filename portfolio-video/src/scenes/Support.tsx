import React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame } from "remotion";
import { clamp } from "../theme";
import { DotExit, DotReveal, Rise, Sfx } from "../ui";

const DESKS = [1000, 1240, 1480, 1720];
const DOWN = 2;
const LOST = 60;
const BACK = 105;

export const Support: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill name="Support" style={{ backgroundColor: "#000", color: "#fff" }}>
      <DotReveal at={0} style={{ position: "absolute", left: 140, top: 250 }}>
        <Interactive.Div name="Headline" style={{ font: "900 124px/1 Doto", letterSpacing: "-0.04em", whiteSpace: "pre" }}>
          {"Servers,\nnetworks\nand users"}
        </Interactive.Div>
      </DotReveal>
      <Rise at={14} style={{ position: "absolute", left: 140, top: 680, width: 700 }}>
        <Interactive.Div name="Detail" style={{ font: "400 44px/1.4 Geist", color: "#b9b9bb" }}>
          Active Directory, DNS and Group Policy in a Windows Server lab
        </Interactive.Div>
      </Rise>
      <svg width={1920} height={1080} style={{ position: "absolute", left: -30, top: 0 }}>
        <g opacity={interpolate(frame, [4, 14], [0, 1], clamp)}>
          {[210, 300].map((y) => (
            <g key={y}>
              <rect x={1200} y={y} width={320} height={78} rx={20} fill="#fff" />
              <circle cx={1242} cy={y + 39} r={11} fill="#000" />
              <rect x={1360} y={y + 33} width={124} height={12} rx={6} fill="#000" />
            </g>
          ))}
        </g>
        {DESKS.map((x, i) => {
          const lost = i === DOWN && frame >= LOST && frame < BACK;
          const grow = interpolate(frame, [12 + i * 3, 28 + i * 3], [0, 1], clamp);
          const path = `M1360 378 V500 H${x} V640`;
          const length = 262 + Math.abs(x - 1360);
          const packet = ((frame - 30 - i * 5) % 45) / 26;
          const travelled = Math.min(1, Math.max(0, packet)) * length;
          const side = Math.sign(x - 1360);
          const wide = Math.abs(x - 1360);
          const px = 1360 + side * Math.min(wide, Math.max(0, travelled - 122));
          const py = travelled < 122 ? 378 + travelled : 500 + Math.max(0, travelled - 122 - wide);
          const pop = interpolate(frame, [22 + i * 3, 30 + i * 3], [0, 1], clamp);
          return (
            <g key={x}>
              <path d={path} fill="none" stroke={lost ? "#55555a" : "#fff"} strokeWidth={6} strokeLinejoin="round" strokeDasharray={lost ? "14 16" : `${length * grow} ${length}`} />
              {packet > 0 && packet < 1 && !lost && <circle cx={px} cy={py} r={15} fill="#fff" />}
              <g opacity={pop}>
                <rect x={x - 90} y={640} width={180} height={128} rx={20} fill={lost ? "#000" : "#fff"} stroke={lost ? "#8f8f93" : "#fff"} strokeWidth={6} strokeDasharray={lost ? "14 12" : undefined} />
                <rect x={x - 48} y={788} width={96} height={12} rx={6} fill={lost ? "#55555a" : "#fff"} />
                {lost ? (
                  <path d={`M${x - 22} 682l44 44m0-44l-44 44`} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
                ) : (
                  <path d={`M${x - 28} 706l20 20 38-42`} fill="none" stroke="#000" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
                )}
              </g>
            </g>
          );
        })}
        <text x={1360} y={890} textAnchor="middle" fill="#b9b9bb" fontFamily="Geist" fontSize={40}>
          {frame < LOST ? "" : frame < BACK ? "One workstation offline" : "Fixed and back online"}
        </text>
      </svg>
      <Sfx name="pop-1" at={24} volume={0.4} />
      <Sfx name="alert" at={LOST} volume={0.5} />
      <Sfx name="click" at={BACK - 10} volume={0.5} />
      <Sfx name="chime" at={BACK} volume={0.5} />
      <DotExit color="#000" />
    </AbsoluteFill>
  );
};
