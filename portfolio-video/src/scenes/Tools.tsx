import React from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { clamp } from "../theme";
import { DotExit, DotReveal, Icon, Sfx } from "../ui";

const TOOLS = [
  ["claude", "Claude"], ["openai", "OpenAI"], ["googlegemini", "Gemini"], ["githubcopilot", "Copilot"], ["zapier", "Zapier"], ["make", "Make"], ["n8n", "n8n"], ["hubspot", "HubSpot"],
  ["laravel", "Laravel"], ["php", "PHP"], ["mysql", "MySQL"], ["github", "GitHub"], ["python", "Python"], ["pandas", "pandas"], ["numpy", "NumPy"], ["looker", "Looker"],
  ["googlesheets", "Sheets"], ["airtable", "Airtable"], ["trello", "Trello"], ["shopify", "Shopify"], ["wordpress", "WordPress"], ["docker", "Docker"], ["cisco", "Cisco"], ["wireshark", "Wireshark"],
];

export const Tools: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill name="Tools" style={{ backgroundColor: "#000", color: "#fff" }}>
      <DotReveal at={0} style={{ position: "absolute", left: 140, top: 100 }}>
        <Interactive.Div name="Headline" style={{ font: "900 124px/1 Doto", letterSpacing: "-0.04em" }}>Tools I work with</Interactive.Div>
      </DotReveal>
      {TOOLS.map(([icon, name], i) => {
        const col = i % 8;
        const row = Math.floor(i / 8);
        // Tiles land on sixteenth notes.
        const at = 8 + Math.round(i * 3.75);
        const flash = interpolate(frame, [at + 2, at + 14], [1, 0], clamp);
        return (
          <div key={icon} style={{ position: "absolute", left: 140 + col * 208, top: 290 + row * 224, width: 184, textAlign: "center", visibility: frame < at ? "hidden" : "visible" }}>
            <div
              style={{
                height: 148, borderRadius: 32, display: "grid", placeItems: "center",
                background: `color-mix(in srgb, #fff ${flash * 100}%, #1a1a1c)`,
                scale: String(interpolate(frame, [at, at + 14], [0.4, 1], { ...clamp, easing: Easing.bezier(0.2, 1.6, 0.4, 1) })),
              }}
            >
              <Icon name={icon} size={72} dark={flash > 0.5} />
            </div>
            <div style={{ font: "500 30px/1 Geist", color: "#b9b9bb", marginTop: 16 }}>{name}</div>
          </div>
        );
      })}
      {TOOLS.map(([icon], i) => i % 2 === 0 && <Sfx key={icon} name={"pop-" + ((i / 2) % 5 + 1)} at={8 + Math.round(i * 3.75)} volume={0.26} />)}
      <DotExit color="#000" />
    </AbsoluteFill>
  );
};
