import { Composition } from "remotion";
import { AdVertical, AD_DURATION } from "./AdVertical";

// Same edit, two voiceovers: AdVertical (Hinglish) and AdVerticalEnglish.
export const Root: React.FC = () => (
  <>
    <Composition id="AdVertical" component={AdVertical} defaultProps={{ lang: "hi" as const }} durationInFrames={AD_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="AdVerticalEnglish" component={AdVertical} defaultProps={{ lang: "en" as const }} durationInFrames={AD_DURATION} fps={30} width={1080} height={1920} />
  </>
);
