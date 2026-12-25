import React from "react";
import { AbsoluteFill, Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../theme";
import { DotExit, DotReveal, Rise, Sfx } from "../ui";

const COLUMNS = [
  ["generative-ai", "databases", "layout", "cybersecurity", "digital-mindset", "omada", "typography"],
  ["ai-foundations", "ai-literacy", "computer-systems", "packet-tracer", "professional-skills", "design-concepts", "internship"],
  ["language-vision", "intro-cybersecurity", "trainers-methodology", "emerging-tech", "technology", "design-careers", "digital-literacy"],
];

export const Certificates: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill name="Certificates" style={{ backgroundColor: "#000", color: "#fff" }}>
      {COLUMNS.map((ids, col) => {
        const drift = interpolate(frame, [0, 180], col === 1 ? [-1130, -500] : [-220, -850]);
        const enter = interpolate(frame, [col * 4, 26 + col * 4], [col === 1 ? -1100 : 1100, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
        return (
          <div key={col} style={{ position: "absolute", left: 890 + col * 348, top: 0, width: 326, translate: `0px ${drift + enter}px` }}>
            {ids.map((id) => (
              <Img key={id} src={staticFile(`certificates/${id}-thumb.webp`)} style={{ width: 326, height: 252, objectFit: "cover", display: "block", borderRadius: 16, marginBottom: 22 }} />
            ))}
          </div>
        );
      })}
      <DotReveal at={4} style={{ position: "absolute", left: 140, top: 270 }}>
        <Interactive.Div name="Count" style={{ font: "900 380px/0.8 Doto", letterSpacing: "-0.06em" }}>21</Interactive.Div>
      </DotReveal>
      <Rise at={14} style={{ position: "absolute", left: 140, top: 630 }}>
        <Interactive.Div name="Label" style={{ font: "600 68px/1.1 Geist", letterSpacing: "-0.025em" }}>certificates</Interactive.Div>
      </Rise>
      <Rise at={45} style={{ position: "absolute", left: 140, top: 730, width: 640 }}>
        <Interactive.Div name="Detail" style={{ font: "400 44px/1.35 Geist", color: "#b9b9bb" }}>
          Including four AI courses from IBM SkillsBuild
        </Interactive.Div>
      </Rise>
      <Sfx name="whoosh" at={0} volume={0.45} />
      <Sfx name="pop-5" at={45} volume={0.4} />
      <DotExit color="#fff" />
    </AbsoluteFill>
  );
};
