// @ts-nocheck: the site's `astro check` covers the whole repo, where Remotion is not installed. Type-check in the project (see README).
import {Easing, interpolate} from 'remotion';
import {STAGE} from './data';

// Result chart: the finish line becomes the time axis, one row per rider.
export const AXIS_X = 700;
export const ROW_Y = [436, 542, 648, 754, 860];
export const AXIS_TOP = 372;
export const AXIS_BOTTOM = 914;
export const PX_PER_S = 6;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Where the race is, frame by frame (the attack compresses 4.2 km into 41 frames).
export const leaderKm = (f: number) => {
	if (f < 160) return 180.9 + (f - 126) * (0.9 / 34);
	return (
		STAGE.attackKm +
		(STAGE.lengthKm - STAGE.attackKm) *
			interpolate(f, [160, 201], [0, 1], {...clamp, easing: Easing.bezier(0.5, 0.15, 0.3, 1)})
	);
};

export const gapKm = (f: number) =>
	0.36 * interpolate(f, [162, 201], [0, 1], {...clamp, easing: Easing.bezier(0.4, 0, 0.3, 1)});

export const gapSeconds = (f: number) =>
	48 * interpolate(f, [163, 201], [0, 1], {...clamp, easing: Easing.bezier(0.4, 0, 0.3, 1)});

// Behind the front of the chase, in km.
export const CHASE_OFFSETS = [0, 0.032, 0.058, 0.09];

// Hand-off from the climb to the result chart.
export const HANDOFF = {start: 204, end: 228};

export const chaseFlight = (i: number) => {
	const start = 206 + i * 2;
	const land = start + 20;
	return {start, land};
};

export const slideFrames = (gapS: number) => Math.max(10, Math.round(gapS * 0.2));
