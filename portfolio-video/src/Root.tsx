import { Composition, Folder } from "remotion";
import { PortfolioVideo } from "./PortfolioVideo";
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

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="PortfolioVideo" component={PortfolioVideo} width={1920} height={1080} fps={30} durationInFrames={2700} />
    <Folder name="Scenes">
      <Composition id="Opening" component={Opening} width={1920} height={1080} fps={30} durationInFrames={480} />
      <Composition id="Automation" component={Automation} width={1920} height={1080} fps={30} durationInFrames={360} />
      <Composition id="Workflows" component={Workflows} width={1920} height={1080} fps={30} durationInFrames={240} />
      <Composition id="BuildSkill" component={BuildSkill} width={1920} height={1080} fps={30} durationInFrames={240} />
      <Composition id="Data" component={Data} width={1920} height={1080} fps={30} durationInFrames={300} />
      <Composition id="Support" component={Support} width={1920} height={1080} fps={30} durationInFrames={180} />
      <Composition id="Tools" component={Tools} width={1920} height={1080} fps={30} durationInFrames={180} />
      <Composition id="Experience" component={Experience} width={1920} height={1080} fps={30} durationInFrames={240} />
      <Composition id="Certificates" component={Certificates} width={1920} height={1080} fps={30} durationInFrames={180} />
      <Composition id="Close" component={Close} width={1920} height={1080} fps={30} durationInFrames={300} />
    </Folder>
  </>
);
