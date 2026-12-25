import React from "react";
import { AbsoluteFill, Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp } from "../theme";
import { DotExit, DotReveal, Icon, Rise, Sfx } from "../ui";

const FLOWS = [
  { at: 30, name: "Client inquiry", icons: ["googleforms", "googlesheets", "gmail", "gmail"], shot: "zapier-inquiry.png" },
  { at: 90, name: "Task request", icons: ["googleforms", "googlesheets", "trello", "gmail"], shot: "zapier-task.png" },
  { at: 150, name: "Client onboarding", icons: ["googleforms", "googlesheets", "googledrive", "gmail", "gmail"], shot: "zapier-onboarding.png" },
];

export const Workflows: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill name="Workflows" style={{ backgroundColor: "#000", color: "#fff" }}>
      <DotReveal at={0} style={{ position: "absolute", left: 140, top: 110 }}>
        <Interactive.Div name="Headline" style={{ font: "900 104px/1 Doto", letterSpacing: "-0.04em", whiteSpace: "pre" }}>
          {"3 Zapier\nworkflows,\ntested"}
        </Interactive.Div>
      </DotReveal>
      {FLOWS.map((flow, i) => {
        const next = FLOWS[i + 1]?.at ?? 999;
        const lit = interpolate(frame, [flow.at, flow.at + 6, next, next + 8], [0.4, 1, 1, 0.4], clamp);
        return (
          <React.Fragment key={flow.name}>
            <Rise at={12 + i * 5} style={{ position: "absolute", left: 140, top: 530 + i * 138 }}>
              <div style={{ opacity: lit }}>
                <div style={{ font: "600 48px/1 Geist", letterSpacing: "-0.025em" }}>{flow.name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 20 }}>
                  {flow.icons.map((icon, k) => (
                    <React.Fragment key={k}>
                      {k > 0 && <div style={{ width: 34, height: 4, borderRadius: 2, background: "#8f8f93" }} />}
                      <Icon name={icon} size={38} />
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </Rise>
            <div
              style={{
                position: "absolute", left: 800, top: 190, width: 980, height: 700, borderRadius: 28, overflow: "hidden", background: "#fff",
                boxShadow: "0 0 0 10px #000",
                visibility: frame < flow.at ? "hidden" : "visible",
                translate: interpolate(frame, [flow.at, flow.at + 18], ["0px 900px", "0px 0px"], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
                scale: String(interpolate(frame, [next, next + 20], [1, 0.93], clamp)),
              }}
            >
              <Img
                src={staticFile("work/" + flow.shot)}
                style={{ width: 980, transformOrigin: "0% 0%", scale: String(interpolate(frame, [flow.at, flow.at + 90], [1, 1.05], clamp)) }}
              />
            </div>
          </React.Fragment>
        );
      })}
      <Interactive.Div name="Caption" style={{ position: "absolute", left: 800, top: 930, font: "400 36px/1.3 Geist", color: "#b9b9bb" }}>
        Sample builds with test steps and troubleshooting notes
      </Interactive.Div>
      {FLOWS.map((flow) => <Sfx key={flow.name} name="whoosh" at={flow.at - 4} volume={0.35} />)}
      {FLOWS.map((flow, i) => <Sfx key={flow.name} name={"pop-" + (i + 2)} at={flow.at + 6} volume={0.4} />)}
      <DotExit color="#000" />
    </AbsoluteFill>
  );
};
