import React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame } from "remotion";
import { clamp } from "../theme";
import { DotExit, DotReveal, Rise, Sfx } from "../ui";

const ROLES = [
  ["2026 to present", "Data analyst", "Plusplus Capital Management"],
  ["2024 to 2026", "IT instructor", "University of Mindanao"],
  ["2024", "Social media virtual assistant", "EXE Media"],
  ["2023 to 2024", "Virtual administrative assistant", "JMJ Insurance"],
  ["2023", "Technical support intern", "Davao del Norte State College"],
];

export const Experience: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill name="Experience" style={{ backgroundColor: "#000", color: "#fff" }}>
      <DotReveal at={0} style={{ position: "absolute", left: 140, top: 100 }}>
        <Interactive.Div name="Headline" style={{ font: "900 124px/1 Doto", letterSpacing: "-0.04em" }}>Experience</Interactive.Div>
      </DotReveal>
      <div style={{ position: "absolute", left: 154, top: 330, width: 6, borderRadius: 3, background: "#37373a", height: interpolate(frame, [15, 82], [0, 560], clamp) }} />
      {ROLES.map(([dates, role, place], i) => {
        const at = 15 + i * 15;
        return (
          <React.Fragment key={role}>
            <div
              style={{
                position: "absolute", left: 140, top: 313 + i * 140, width: 34, height: 34, borderRadius: 17, background: i ? "#8f8f93" : "#fff", boxShadow: "0 0 0 10px #000",
                scale: String(interpolate(frame, [at, at + 5, at + 14], [0, 1.4, 1], clamp)),
              }}
            />
            <Rise at={at} from={34} style={{ position: "absolute", left: 230, top: 296 + i * 140, display: "flex", width: 1550 }}>
              <div style={{ width: 390, font: "400 42px/68px Geist", color: "#8f8f93" }}>{dates}</div>
              <div>
                <div style={{ font: "600 56px/64px Geist", letterSpacing: "-0.025em" }}>{role}</div>
                <div style={{ font: "400 38px/48px Geist", color: "#b9b9bb" }}>{place}</div>
              </div>
            </Rise>
          </React.Fragment>
        );
      })}
      {ROLES.map(([, role], i) => <Sfx key={role} name={"pop-" + (i + 1)} at={15 + i * 15} volume={0.45} />)}
      <DotExit color="#000" />
    </AbsoluteFill>
  );
};
