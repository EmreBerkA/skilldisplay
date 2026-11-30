// @ts-nocheck: the site's `astro check` covers the whole repo, where Remotion is not installed. Type-check in the project (see README).
import {Composition} from 'remotion';
import {Stage14} from './Stage14';

export const RemotionRoot = () => (
	<Composition
		id="Stage14"
		component={Stage14}
		width={1920}
		height={1080}
		fps={30}
		durationInFrames={300}
	/>
);
