// @ts-nocheck: the site's `astro check` covers the whole repo, where Remotion is not installed. Type-check in the project (see README).
import {Easing, interpolate} from 'remotion';
import {H, W} from './theme';

// The camera is a window onto the stage: a km range across and an altitude range up.
export type Cam = {k0: number; k1: number; a0: number; a1: number};

const WIDE: Cam = {k0: -14, k1: 212, a0: -422, a1: 3373}; // the whole stage
const CLIMB: Cam = {k0: 170.2, k1: 188.2, a0: 600, a1: 2701}; // the final 14 km
const ATTACK: Cam = {k0: 180.85, k1: 187.45, a0: 1642, a1: 2466}; // the last 6.6 km

// Zoom one axis about its fixed point, with the width moving in log space so the
// push feels even all the way in.
const zoomAxis = (p0: number, p1: number, q0: number, q1: number, t: number): [number, number] => {
	const wP = p1 - p0;
	const wQ = q1 - q0;
	const cP = (p0 + p1) / 2;
	const cQ = (q0 + q1) / 2;
	const w = wP * Math.pow(wQ / wP, t);
	const r = wQ / wP;
	const fixed = Math.abs(1 - r) < 1e-6 ? cQ : (cQ - cP * r) / (1 - r);
	const c = fixed + (cP - fixed) * (w / wP);
	return [c - w / 2, c + w / 2];
};

const between = (a: Cam, b: Cam, t: number): Cam => {
	const [k0, k1] = zoomAxis(a.k0, a.k1, b.k0, b.k1, t);
	const [a0, a1] = zoomAxis(a.a0, a.a1, b.a0, b.a1, t);
	return {k0, k1, a0, a1};
};

export const cameraAt = (frame: number, fps: number): Cam => {
	// Push 1: the whole stage into the final climb, with a breath back before it goes.
	const push = interpolate(frame, [2.05 * fps, 4.95 * fps], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.6, -0.06, 0.22, 1),
	});
	// Push 2: slower, it follows the attack up to the line.
	const follow = interpolate(frame, [5.2 * fps, 6.85 * fps], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.45, 0, 0.2, 1),
	});
	if (follow > 0) return between(CLIMB, ATTACK, follow);
	return between(WIDE, CLIMB, push);
};

export const project = (cam: Cam, km: number, alt: number): [number, number] => [
	((km - cam.k0) / (cam.k1 - cam.k0)) * W,
	H - ((alt - cam.a0) / (cam.a1 - cam.a0)) * H,
];
