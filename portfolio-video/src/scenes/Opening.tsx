import React from "react";
import { AbsoluteFill, Interactive, Sequence, interpolate, useCurrentFrame } from "remotion";
import { DotField } from "../DotField";
import { clamp } from "../theme";
import { DotExit, DotReveal, Rise, Sfx } from "../ui";

const MORPHS = [240, 300, 360, 420];

const Service: React.FC<{ from: number; durationInFrames: number; lines: [string, string]; detail: string }> = ({ from, durationInFrames, lines, detail }) => (
  <Sequence name={"Service: " + lines.join(" ")} from={from} durationInFrames={durationInFrames} style={{ flexDirection: "column", justifyContent: "center", paddingLeft: 140 }}>
    <DotReveal at={4} length={12}>
      <div style={{ font: "900 144px/1 Doto", letterSpacing: "-0.04em", color: "#fff", whiteSpace: "pre" }}>{lines.join("\n")}</div>
    </DotReveal>
    <Rise at={10} style={{ font: "400 46px/1.35 Geist", color: "#b9b9bb", marginTop: 44, width: 800 }}>{detail}</Rise>
  </Sequence>
);

export const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill name="Opening" style={{ backgroundColor: "#000" }}>
      <DotField morphs={MORPHS} />
      <Sequence name="Name" durationInFrames={240} style={{ flexDirection: "column", justifyContent: "center", paddingLeft: 140 }}>
        <div style={{ opacity: interpolate(frame, [230, 238], [1, 0], clamp) }}>
          <DotReveal at={58}>
            <Interactive.Div name="Name title" style={{ font: "900 176px/0.96 Doto", letterSpacing: "-0.04em", color: "#fff", whiteSpace: "pre" }}>
              {"Jhun Bart\nMacirin"}
            </Interactive.Div>
          </DotReveal>
          <Rise at={90}>
            <Interactive.Div name="Focus" style={{ font: "500 56px/1.25 Geist", letterSpacing: "-0.02em", color: "#fff", marginTop: 48 }}>
              AI automation, web apps and data
            </Interactive.Div>
          </Rise>
          <Rise at={105}>
            <Interactive.Div name="Location" style={{ font: "400 42px/1.4 Geist", color: "#8f8f93", marginTop: 14 }}>
              Davao City, Philippines
            </Interactive.Div>
          </Rise>
        </div>
      </Sequence>
      <Service from={240} durationInFrames={60} lines={["I automate", "repeat work"]} detail="Forms, spreadsheets, CRMs and email, connected" />
      <Service from={300} durationInFrames={60} lines={["I build", "web apps"]} detail="Orders, bookings, user roles and reports" />
      <Service from={360} durationInFrames={60} lines={["I turn data", "into reports"]} detail="SQL, Python, Excel and Looker Studio" />
      <Service from={420} durationInFrames={60} lines={["I keep", "IT running"]} detail="Windows Server, networks and user support" />
      <Sfx name="assemble" at={0} volume={0.45} />
      {MORPHS.map((at) => <Sfx key={at} name="pour" at={at} volume={0.5} />)}
      <DotExit color="#fff" length={16} />
    </AbsoluteFill>
  );
};
