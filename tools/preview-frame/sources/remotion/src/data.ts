// @ts-nocheck: the site's `astro check` covers the whole repo, where Remotion is not installed. Type-check in the project (see README).
// Stage 14 of an invented stage race: Brena to Col d'Orve. Every number on screen comes from here.

export const STAGE = {
	number: 14,
	start: 'Brena',
	finish: "Col d'Orve",
	lengthKm: 186,
	summitM: 2214,
	climbStartKm: 172,
	attackKm: 181.8,
};

// Rolling road before the final climb: control points (km, metres), eased between.
const ROAD: [number, number][] = [
	[0, 420], [12, 470], [24, 610], [33, 540], [46, 760], [58, 690], [70, 880],
	[92, 1380], [104, 980], [118, 760], [131, 820], [140, 700], [152, 890],
	[160, 780], [172, 950],
];

// The final climb, one gradient per kilometre (percent), scaled so it tops out at 2,214 m.
const RAW_GRADIENTS = [6.2, 7.4, 8.0, 9.1, 8.6, 10.4, 9.8, 11.2, 9.0, 8.1, 9.6, 10.8, 8.4, 9.6];
const climbGain = STAGE.summitM - 950;
const rawSum = RAW_GRADIENTS.reduce((a, b) => a + b, 0) * 10;
export const GRADIENTS = RAW_GRADIENTS.map((g) => Math.round(((g * climbGain) / rawSum) * 10) / 10);
const gradScale = climbGain / (GRADIENTS.reduce((a, b) => a + b, 0) * 10);

const smooth = (t: number) => t * t * (3 - 2 * t);

// Small fixed ripples so the road reads like terrain, not a spline.
const ripple = (km: number) =>
	7 * Math.sin(km * 0.9) + 4 * Math.sin(km * 2.3 + 1.1) + 1.5 * Math.sin(km * 5.9 + 2.3);

export const altitudeAt = (km: number): number => {
	if (km <= 0) return ROAD[0][1];
	if (km >= STAGE.climbStartKm) {
		const d = Math.min(km, STAGE.lengthKm) - STAGE.climbStartKm;
		let alt = 950;
		for (let i = 0; i < GRADIENTS.length; i++) {
			const seg = Math.min(Math.max(d - i, 0), 1);
			alt += seg * GRADIENTS[i] * 10 * gradScale;
		}
		return alt;
	}
	for (let i = 0; i < ROAD.length - 1; i++) {
		const [k0, a0] = ROAD[i];
		const [k1, a1] = ROAD[i + 1];
		if (km >= k0 && km <= k1) {
			const fade = Math.min(1, km / 6, (STAGE.climbStartKm - km) / 3);
			return a0 + (a1 - a0) * smooth((km - k0) / (k1 - k0)) + ripple(km) * fade;
		}
	}
	return ROAD[ROAD.length - 1][1];
};

export const totalClimbing = (() => {
	let gain = 0;
	let prev = altitudeAt(0);
	for (let km = 0.05; km <= STAGE.lengthKm; km += 0.05) {
		const a = altitudeAt(km);
		if (a > prev) gain += a - prev;
		prev = a;
	}
	return Math.round(gain / 10) * 10;
})();

export const climbAverage =
	Math.round((climbGain / ((STAGE.lengthKm - STAGE.climbStartKm) * 1000)) * 1000) / 10;

export type Rider = {first: string; last: string; gapS: number};

export const RESULT: Rider[] = [
	{first: 'Aurel', last: 'Kesta', gapS: 0},
	{first: 'Mateo', last: 'Ondrak', gapS: 48},
	{first: 'Luc', last: 'Feyt', gapS: 72},
	{first: 'Ruben', last: 'Ibarne', gapS: 115},
	{first: 'Jari', last: 'Taavet', gapS: 150},
];

export const WINNING_TIME = '5:41:07';

export const fmtGap = (s: number) => {
	const v = Math.max(0, Math.round(s));
	return `+${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};

export const fmtInt = (n: number) => Math.round(n).toLocaleString('en-US');
