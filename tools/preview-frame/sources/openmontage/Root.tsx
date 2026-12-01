// @ts-nocheck: the site's `astro check` covers the whole repo, where Remotion is not installed. Type-check in the OpenMontage project (see README).
import { Composition } from "remotion";
import { Scene, calculateMetadata, SceneProps } from "./Composition";

export const Root: React.FC = () => (
  <Composition
    id="WaggleDance"
    component={Scene}
    durationInFrames={30 * 30}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={ { fps: 30, durationSeconds: 11.6, segments: [] } as SceneProps }
    calculateMetadata={calculateMetadata}
  />
);
