import React from "react";
import { AbsoluteFill, Interactive, Sequence, interpolate, useCurrentFrame } from "remotion";
import { clamp } from "../theme";
import { Check, DotExit, DotReveal, Rise, Sfx } from "../ui";

const ROWS = [["ES", 12, 12], ["NQ", 8, 8], ["GC", 15, 15], ["CL", 20, 18], ["ZN", 30, 30]] as const;

const Markets: React.FC = () => {
  const frame = useCurrentFrame();
  const count = Math.floor(interpolate(frame, [6, 60], [0, 60], clamp));
  return (
    <AbsoluteFill style={{ opacity: interpolate(frame, [112, 119], [1, 0], clamp) }}>
      <div style={{ position: "absolute", left: 140, top: 250, font: "900 460px/0.8 Doto", letterSpacing: "-0.06em" }}>{count === 60 ? "60+" : count}</div>
      <Rise at={56} style={{ position: "absolute", left: 140, top: 700 }}>
        <Interactive.Div name="Markets label" style={{ font: "600 64px/1.2 Geist", letterSpacing: "-0.025em" }}>futures markets analyzed</Interactive.Div>
      </Rise>
      <div style={{ position: "absolute", left: 1090, top: 190, width: 690, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 0 }}>
        {Array.from({ length: 60 }, (_, i) => {
          const at = 6 + (i + 1) * 0.9;
          return (
            <div key={i} style={{ height: 70, display: "grid", placeItems: "center" }}>
              <div
                style={{
                  width: 46, height: 46, borderRadius: 23, background: frame >= at ? "#fff" : "#28282a",
                  scale: String(interpolate(frame, [at, at + 3, at + 12], [0.5, 1.2, 1], clamp)),
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Reconcile: React.FC = () => {
  const frame = useCurrentFrame();
  const scan = interpolate(frame, [36, 76], [0, 3], clamp);
  const found = frame >= 76;
  const fixed = frame >= 124;
  return (
    <AbsoluteFill>
      <DotReveal at={0} style={{ position: "absolute", left: 140, top: 210 }}>
        <Interactive.Div name="Headline" style={{ font: "900 116px/1 Doto", letterSpacing: "-0.04em", whiteSpace: "pre" }}>
          {"I find where\nthe numbers\ndiffer"}
        </Interactive.Div>
      </DotReveal>
      <Rise at={14} style={{ position: "absolute", left: 140, top: 640, width: 740 }}>
        <Interactive.Div name="Detail" style={{ font: "400 44px/1.4 Geist", color: "#b9b9bb" }}>
          Trades checked against broker records in MySQL, Python and Excel, then reported in Looker Studio
        </Interactive.Div>
      </Rise>
      <Rise at={10} style={{ position: "absolute", left: 1010, top: 190, width: 770 }}>
        <div style={{ display: "grid", gridTemplateColumns: "210px 230px 230px 1fr", font: "400 38px/1 Geist", color: "#8f8f93", padding: "0 32px 30px" }}>
          <div>Market</div><div>Broker</div><div>Internal</div>
        </div>
        {ROWS.map(([market, broker, internal], i) => {
          const bad = i === 3;
          const hot = bad && found;
          const checked = bad ? fixed : frame >= 36 + i * 13 + 6;
          return (
            <div
              key={market}
              style={{
                display: "grid", gridTemplateColumns: "210px 230px 230px 1fr", alignItems: "center", height: 112, padding: "0 32px", borderRadius: 24,
                font: "500 54px/1 Geist", fontVariantNumeric: "tabular-nums",
                background: hot ? "#fff" : !found && Math.round(scan) === i && frame >= 36 ? "#28282a" : "transparent",
                color: hot ? "#000" : "#fff",
                scale: String(bad ? interpolate(frame, [76, 80, 92], [1, 1.06, 1], clamp) : 1),
              }}
            >
              <div>{market}</div>
              <div>{broker}</div>
              <div style={{ fontWeight: hot ? 700 : 500 }}>{bad && fixed ? broker : internal}</div>
              <div>{checked && <Check size={48} color={hot ? "#000" : "#fff"} />}</div>
            </div>
          );
        })}
        <div style={{ font: "400 38px/1 Geist", color: "#b9b9bb", padding: "36px 32px 0", opacity: found ? 1 : 0 }}>
          {fixed ? "Traced and corrected" : "Difference of 2 contracts"}
        </div>
      </Rise>
      <Interactive.Div name="Sample label" style={{ position: "absolute", right: 140, bottom: 70, font: "400 32px/1 Geist", color: "#8f8f93" }}>
        Sample data
      </Interactive.Div>
      {[36, 49, 62].map((at) => <Sfx key={at} name="tick" at={at} volume={0.5} />)}
      <Sfx name="alert" at={76} volume={0.5} />
      <Sfx name="chime" at={124} volume={0.5} />
    </AbsoluteFill>
  );
};

export const Data: React.FC = () => (
  <AbsoluteFill name="Data" style={{ backgroundColor: "#000", color: "#fff" }}>
    <Sequence name="Markets" durationInFrames={120}>
      <Markets />
      {Array.from({ length: 14 }, (_, i) => <Sfx key={i} name="tick" at={6 + i * 4} volume={0.2 + i * 0.02} />)}
      <Sfx name="pop-5" at={60} volume={0.6} />
    </Sequence>
    <Sequence name="Reconcile" from={120}>
      <Reconcile />
    </Sequence>
    <DotExit color="#000" />
  </AbsoluteFill>
);
