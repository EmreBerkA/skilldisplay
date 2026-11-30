// @ts-nocheck: the site's `astro check` covers the whole repo, where Remotion is not installed. Type-check in the project (see README).
import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

loadFont({
	family: 'Archivo',
	url: staticFile('fonts/archivo-latin-wdth-normal.woff2'),
	weight: '100 900',
	stretch: '62% 125%',
});

export const C = {
	ground: '#151413',
	bone: '#ecebe8',
	muted: '#9d9a93',
	dim: '#3b3936',
	red: '#e8573a',
};

// Archivo is variable in width and weight: one family, many voices.
export const type = (wdth: number, wght: number): React.CSSProperties => ({
	fontFamily: 'Archivo',
	fontVariationSettings: `'wdth' ${wdth}, 'wght' ${wght}`,
	fontFeatureSettings: "'tnum' 1, 'lnum' 1",
});

export const W = 1920;
export const H = 1080;
