import React from "react";
import { AbsoluteFill, Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame } from "remotion";
import { DotReveal, Rise, Sfx } from "../ui";

export const Close: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill name="Close" style={{ backgroundColor: "#fff", color: "#0b0b0c" }}>
      <DotReveal at={4} cell={26} length={30} style={{ position: "absolute", left: 1220, top: 130, width: 560, height: 820, borderRadius: 28, overflow: "hidden" }}>
        <Img
          name="Photo"
          src={staticFile("work/photo.jpg")}
          style={{
            position: "absolute", left: -292, top: -190, width: 1152, height: 2048, transformOrigin: "50% 22%",
            scale: interpolate(frame, [0, 300], [1.08, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }),
          }}
        />
      </DotReveal>
      <DotReveal at={2} style={{ position: "absolute", left: 140, top: 140 }}>
        <Interactive.Div name="Headline" style={{ font: "900 134px/1 Doto", letterSpacing: "-0.04em", whiteSpace: "pre" }}>
          {"Let’s build\nsomething\nmeaningful."}
        </Interactive.Div>
      </DotReveal>
      <Rise at={45} style={{ position: "absolute", left: 140, top: 590, width: 960 }}>
        <Interactive.Div name="Offer" style={{ font: "400 44px/1.4 Geist", color: "#48484c" }}>
          Automation, web apps, data and IT support, tested before I hand it over
        </Interactive.Div>
      </Rise>
      <Rise at={75} style={{ position: "absolute", left: 140, top: 770 }}>
        <Interactive.Div name="Email" style={{ font: "600 50px/1 Geist", letterSpacing: "-0.02em", color: "#fff", backgroundColor: "#000", borderRadius: 60, padding: "33px 56px 35px" }}>
          jhunbartm@gmail.com
        </Interactive.Div>
      </Rise>
      <Rise at={90} style={{ position: "absolute", left: 140, top: 912 }}>
        <Interactive.Div name="LinkedIn" style={{ font: "500 40px/1 Geist", color: "#48484c" }}>
          linkedin.com/in/jhun-bart-macirin
        </Interactive.Div>
      </Rise>
      <Sfx name="pop-3" at={75} volume={0.45} />
      <Sfx name="pop-5" at={90} volume={0.4} />
      <Sfx name="chime" at={240} volume={0.35} />
    </AbsoluteFill>
  );
};
