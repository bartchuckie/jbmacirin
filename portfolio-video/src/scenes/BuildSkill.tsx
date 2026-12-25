import React from "react";
import { AbsoluteFill, Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../theme";
import { DotExit, DotReveal, Rise, Sfx } from "../ui";

const FEATURES = ["Orders and bookings", "Access by role", "SMS notifications", "Demand forecasting"];

export const BuildSkill: React.FC = () => {
  const frame = useCurrentFrame();
  const move = { ...clamp, easing: Easing.bezier(0.7, 0, 0.15, 1) };
  return (
    <AbsoluteFill name="BuildSkill" style={{ backgroundColor: "#000", color: "#fff" }}>
      <div
        style={{
          position: "absolute", left: 420, top: 162, width: 1040, borderRadius: 28, overflow: "hidden", background: "#28282a",
          opacity: interpolate(frame, [0, 8], [0, 1], clamp),
          translate: interpolate(frame, [36, 62], ["0px 0px", "320px 0px"], move),
          scale: String(interpolate(frame, [0, 36, 62], [1.3, 1.26, 1], move)),
        }}
      >
        <div style={{ height: 72, display: "flex", alignItems: "center", gap: 14, padding: "0 28px" }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 18, height: 18, borderRadius: 9, background: "#8f8f93" }} />)}
          <div style={{ marginLeft: 20, font: "500 30px/1 Geist", color: "#fff" }}>buildskill.laravel.cloud</div>
        </div>
        <Img src={staticFile("work/buildskill.jpg")} style={{ width: 1040, display: "block" }} />
      </div>
      <DotReveal at={56} style={{ position: "absolute", left: 140, top: 160 }}>
        <Interactive.Div name="Headline" style={{ font: "900 96px/1 Doto", letterSpacing: "-0.04em" }}>BuildSkill</Interactive.Div>
      </DotReveal>
      <Rise at={66} style={{ position: "absolute", left: 140, top: 290, width: 540 }}>
        <Interactive.Div name="Summary" style={{ font: "400 42px/1.35 Geist", color: "#b9b9bb" }}>
          A live marketplace I built for local products and services
        </Interactive.Div>
      </Rise>
      {FEATURES.map((feature, i) => (
        <Rise key={feature} at={90 + i * 15} style={{ position: "absolute", left: 140, top: 520 + i * 74, font: "600 44px/1 Geist", letterSpacing: "-0.02em" }}>
          {feature}
        </Rise>
      ))}
      <Rise at={150} style={{ position: "absolute", left: 140, top: 868 }}>
        <Interactive.Div name="Stack" style={{ font: "400 38px/1 Geist", color: "#8f8f93" }}>Laravel, Vue.js, MySQL</Interactive.Div>
      </Rise>
      <Sfx name="whoosh" at={34} volume={0.45} />
      {FEATURES.map((feature, i) => <Sfx key={feature} name={"pop-" + (i + 1)} at={90 + i * 15} volume={0.45} />)}
      <DotExit color="#000" />
    </AbsoluteFill>
  );
};
