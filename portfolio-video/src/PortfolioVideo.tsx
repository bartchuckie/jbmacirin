import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Series, staticFile } from "remotion";
import { Automation } from "./scenes/Automation";
import { BuildSkill } from "./scenes/BuildSkill";
import { Certificates } from "./scenes/Certificates";
import { Close } from "./scenes/Close";
import { Data } from "./scenes/Data";
import { Experience } from "./scenes/Experience";
import { Opening } from "./scenes/Opening";
import { Support } from "./scenes/Support";
import { Tools } from "./scenes/Tools";
import { Workflows } from "./scenes/Workflows";

// The music runs at 120 BPM, so one bar is 60 frames. Every scene is a whole number of bars.
// Changing a scene's length shifts later scenes off the music's section changes.
export const PortfolioVideo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Audio name="Music" src={staticFile("audio/music.wav")} volume={0.62} />
    <Series>
      <Series.Sequence name="Opening" durationInFrames={480}><Opening /></Series.Sequence>
      <Series.Sequence name="Automation" durationInFrames={360}><Automation /></Series.Sequence>
      <Series.Sequence name="Workflows" durationInFrames={240}><Workflows /></Series.Sequence>
      <Series.Sequence name="BuildSkill" durationInFrames={240}><BuildSkill /></Series.Sequence>
      <Series.Sequence name="Data" durationInFrames={300}><Data /></Series.Sequence>
      <Series.Sequence name="Support" durationInFrames={180}><Support /></Series.Sequence>
      <Series.Sequence name="Tools" durationInFrames={180}><Tools /></Series.Sequence>
      <Series.Sequence name="Experience" durationInFrames={240}><Experience /></Series.Sequence>
      <Series.Sequence name="Certificates" durationInFrames={180}><Certificates /></Series.Sequence>
      <Series.Sequence name="Close" durationInFrames={300}><Close /></Series.Sequence>
    </Series>
  </AbsoluteFill>
);
