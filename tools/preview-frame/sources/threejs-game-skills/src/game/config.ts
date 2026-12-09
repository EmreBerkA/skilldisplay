// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
// Skerrow: tuned constants in one place (live-tunable through lil-gui with ?debug).
// Units: metres, seconds, radians. Lake is the XZ plane, ice surface at y = 0.

export const SIM_DT = 1 / 120;

// True wind: air moves toward -X (it blows from the east, across the first leg).
export const WIND = {
  dirX: -1,
  dirZ: 0.12,
  speed: 7.2, // m/s, about 14 kn
};

// Low sun, just above the western treeline, ahead-left of the first leg.
export const SUN_DIR = { x: -0.34, y: 0.062, z: -0.94 };

export const TUNING = {
  sailArea: 0.0042, // drive gain (m/s^2 per (m/s)^2 of apparent wind)
  heelGain: 0.00011,
  linearDrag: 0.018,
  quadDrag: 0.00052,
  maxTurnRate: 0.95, // rad/s at low speed
  turnSpeedFalloff: 0.03, // turn rate shrinks with speed
  grip: 7.5, // lateral slip decay per second
  liftHeel: 0.07, // heel (rad) at which the windward runner leaves the ice
  spinHeel: 0.34, // sustained heel beyond this spins the boat out
  exposure: 1.0,
};

export const KNOTS = 1.943844;

export type Gate = { x: number; z: number; heading: number; width: number };

// Course: start line at the origin heading north (-Z) toward the low sun, a loop of eight gates.
// heading = direction the boat should cross the gate (radians, 0 = +Z, PI = -Z).
export const GATES: Gate[] = [
  { x: 0, z: -150, heading: Math.PI, width: 26 },
  { x: 34, z: -360, heading: Math.PI - 0.08, width: 24 },
  { x: -16, z: -566, heading: Math.PI + 0.14, width: 24 },
  { x: -250, z: -850, heading: Math.PI + 1.15, width: 28 },
  { x: -540, z: -690, heading: 0.35, width: 28 },
  { x: -560, z: -330, heading: 0.04, width: 24 },
  { x: -380, z: -40, heading: -0.7, width: 24 },
  { x: -120, z: 70, heading: -1.25, width: 26 },
];

export const START = { x: 6, z: 40, heading: Math.PI };

// Each gate is crossed along the direction from the previous gate to the next one.
for (let i = 0; i < GATES.length; i += 1) {
  const prev = i === 0 ? START : GATES[i - 1];
  const next = GATES[(i + 1) % GATES.length];
  GATES[i].heading = Math.atan2(next.x - prev.x, next.z - prev.z);
}

// Pressure ridges: heaved ice slabs along these polylines. Hitting one spins the boat out.
export const RIDGES: Array<Array<[number, number]>> = [
  [[-150, -130], [-118, -260], [-132, -380], [-96, -480], [-114, -560]],
  [[130, -430], [168, -540], [150, -660], [210, -780], [260, -860]],
  [[-330, -560], [-380, -470], [-360, -360], [-420, -250]],
];

// Ice-fishing shacks: a small village by gate 2 and a few strays.
export const SHACKS: Array<[number, number, number]> = [
  [96, -318, 0.3], [108, -334, -0.2], [92, -350, 0.1], [118, -352, 0.5], [104, -372, -0.4],
  [130, -320, 0.9], [126, -388, 0.2], [84, -392, -0.1], [142, -366, -0.6],
  [-210, -520, 0.4], [-196, -538, -0.3], [60, -720, 0.2], [-300, -120, 0.7],
];

// Gusts travel downwind as bands (they show on the ice as drifting snow).
export type GustBand = { x0: number; z0: number; length: number; depth: number; strength: number; t0: number };
export const GUSTS: GustBand[] = [
  { x0: 362, z0: -478, length: 150, depth: 55, strength: 0.34, t0: 0 },
  { x0: 640, z0: -170, length: 220, depth: 60, strength: 0.45, t0: 0 },
  { x0: -260, z0: -760, length: 240, depth: 70, strength: 0.5, t0: 0 },
  { x0: -360, z0: -300, length: 220, depth: 60, strength: 0.48, t0: 0 },
];
