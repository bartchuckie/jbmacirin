import React from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { clamp } from "../theme";
import { Check, DotExit, DotReveal, Sfx } from "../ui";

const STEPS = [
  { at: 30, title: "Form", text: "“Can you fix a leaking tap this Friday morning? I’m in Tagum.”" },
  { at: 90, title: "AI step", text: "Service booking. Leaking tap, Friday morning, Tagum." },
  { at: 135, title: "Rule check", text: "Phone number is missing." },
  { at: 180, title: "Tracker", text: "Row added, waiting for details." },
  { at: 225, title: "Draft reply", text: "“Thanks for your message. What number can we call on Friday?”" },
];
const W = 720;
const H = 400;
const PITCH = 900;
const CLICK = 282;
const travel = Easing.bezier(0.65, 0, 0.2, 1);

export const Automation: React.FC = () => {
  const frame = useCurrentFrame();
  const times = STEPS.flatMap((s, i) => (i ? [s.at - 18, s.at] : [s.at]));
  const at = interpolate(frame, times, STEPS.flatMap((_, i) => (i ? [i - 1, i] : [0])), { ...clamp, easing: travel });
  const zoom = interpolate(frame, [300, 324], [0, 1], { ...clamp, easing: travel });
  const scale = 1 - zoom * 0.62;
  const focus = at * (1 - zoom) + 2 * zoom;
  const approved = frame >= CLICK;
  return (
    <AbsoluteFill name="Automation" style={{ backgroundColor: "#fff", color: "#0b0b0c" }}>
      <DotReveal at={2} style={{ position: "absolute", left: 140, top: 105 }}>
        <Interactive.Div name="Headline" style={{ font: "900 124px/1 Doto", letterSpacing: "-0.04em", whiteSpace: "pre" }}>
          {"AI drafts the reply.\nA person approves it."}
        </Interactive.Div>
      </DotReveal>
      <div style={{ position: "absolute", left: 960, top: 690, scale: String(scale) }}>
        <div style={{ position: "absolute", left: -W / 2 - focus * PITCH, top: -H / 2 }}>
          {STEPS.map((step, i) => {
            const on = frame >= step.at;
            const now = on && (i === STEPS.length - 1 || frame < STEPS[i + 1].at - 14) && !zoom;
            const wire = i ? interpolate(at, [i - 1, i], [0, 1], clamp) : 0;
            return (
              <React.Fragment key={step.title}>
                {i > 0 && (
                  <div style={{ position: "absolute", left: i * PITCH - (PITCH - W), top: H / 2 - 3, width: PITCH - W, height: 6, background: "#d3d3d6" }}>
                    <div style={{ width: `${wire * 100}%`, height: 6, background: "#0b0b0c" }} />
                    {wire > 0 && wire < 1 && (
                      <div style={{ position: "absolute", left: `${wire * 100}%`, top: -17, width: 40, height: 40, marginLeft: -20, borderRadius: 20, background: "#0b0b0c" }} />
                    )}
                  </div>
                )}
                <div
                  style={{
                    position: "absolute", left: i * PITCH, top: 0, width: W, height: H, boxSizing: "border-box", padding: "44px 48px", borderRadius: 40,
                    background: now ? "#0b0b0c" : "#f1f1f2", color: now ? "#fff" : "#0b0b0c",
                    opacity: i ? 1 : interpolate(frame, [24, 32], [0, 1], clamp),
                    scale: String(interpolate(frame, [step.at, step.at + 5, step.at + 16], [i ? 0.94 : 0.8, 1.03, 1], clamp)),
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 60 }}>
                    <div style={{ font: "600 52px/1 Geist", letterSpacing: "-0.025em" }}>{step.title}</div>
                    {on && !now && <Check size={56} color="#0b0b0c" />}
                  </div>
                  <div style={{ font: "400 44px/1.32 Geist", marginTop: 26, opacity: on ? 1 : 0, color: now ? "#e6e6e8" : "#48484c" }}>{step.text}</div>
                  {i === 4 && (
                    <div
                      style={{
                        position: "absolute", right: 40, bottom: -44, height: 96, borderRadius: 48, padding: "0 44px", display: "flex", alignItems: "center", gap: 18,
                        background: "#fff", color: "#0b0b0c", border: "4px solid #0b0b0c", font: "600 42px/1 Geist",
                        opacity: interpolate(frame, [240, 246], [0, 1], clamp),
                        scale: String(interpolate(frame, [CLICK - 3, CLICK, CLICK + 8], [1, 0.92, 1], clamp)),
                      }}
                    >
                      {approved && <Check size={42} color="#0b0b0c" />}
                      {approved ? "Approved" : "Approve"}
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
      <svg
        width={76} height={76} viewBox="0 0 24 24"
        style={{
          position: "absolute", left: 0, top: 0,
          opacity: interpolate(frame, [250, 256, 298, 303], [0, 1, 1, 0], clamp),
          translate: interpolate(frame, [250, 276], ["1700px 1010px", "1160px 905px"], { ...clamp, easing: Easing.bezier(0.3, 0, 0.1, 1) }),
        }}
      >
        <path d="M5 2l14 11-6.5.8L9 20z" fill="#0b0b0c" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
      <Interactive.Div name="Sample label" style={{ position: "absolute", left: 140, bottom: 70, font: "400 32px/1 Geist", color: "#68686d" }}>
        Sample data
      </Interactive.Div>
      {STEPS.map((step, i) => <Sfx key={step.title} name={"pop-" + (i + 1)} at={step.at} volume={0.5} />)}
      {STEPS.slice(1).map((step) => <Sfx key={step.title} name="whoosh" at={step.at - 20} volume={0.16} />)}
      <Sfx name="click" at={CLICK - 2} volume={0.7} />
      <Sfx name="chime" at={CLICK + 3} volume={0.5} />
      <DotExit color="#000" />
    </AbsoluteFill>
  );
};
