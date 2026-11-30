// @ts-nocheck: the site's `astro check` covers the whole repo, where Remotion is not installed. Type-check in the project (see README).
import {AbsoluteFill, Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig} from 'remotion';
import {cameraAt, project, type Cam} from './camera';
import {GRADIENTS, STAGE, altitudeAt, fmtInt} from './data';
import {C, H, W, type} from './theme';
import {
	AXIS_BOTTOM, AXIS_TOP, AXIS_X, CHASE_OFFSETS, HANDOFF, PX_PER_S, ROW_Y,
	chaseFlight, gapKm, leaderKm, slideFrames,
} from './layout';
import {RESULT} from './data';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const linePoints = (cam: Cam, from: number, to: number) => {
	const pts: [number, number][] = [];
	if (to <= from) return pts;
	const step = (cam.k1 - cam.k0) / 900;
	for (let km = from; km < to; km += step) pts.push(project(cam, km, altitudeAt(km)));
	pts.push(project(cam, to, altitudeAt(to)));
	return pts;
};

const toPath = (pts: [number, number][]) =>
	pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

const toArea = (pts: [number, number][], base: number) =>
	pts.length < 2
		? ''
		: `${toPath(pts)}L${pts[pts.length - 1][0].toFixed(1)} ${base}L${pts[0][0].toFixed(1)} ${base}Z`;

export const Profile = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const cam = cameraAt(frame, fps);
	const pxPerKm = W / (cam.k1 - cam.k0);

	const drawKm =
		STAGE.lengthKm *
		interpolate(frame, [6, 84], [0, 1], {...clamp, easing: Easing.bezier(0.42, 0.04, 0.36, 1)});
	const colorIn = interpolate(frame, [70, 104], [0, 1], {...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1)});
	const base = Math.min(project(cam, 0, 0)[1], H + 40);

	const visFrom = Math.max(0, cam.k0 - 1);
	const road = linePoints(cam, visFrom, Math.min(drawKm, STAGE.climbStartKm, cam.k1 + 1));
	const climb = linePoints(cam, Math.max(STAGE.climbStartKm, visFrom), Math.min(drawKm, cam.k1 + 1));
	const all = linePoints(cam, visFrom, Math.min(drawKm, cam.k1 + 1));
	const head = project(cam, drawKm, altitudeAt(drawKm));
	const summit = project(cam, STAGE.lengthKm, STAGE.summitM);
	// keep the summit label inside the safe area while the camera travels
	const labelY = Math.max(summit[1], 214);

	// The world drops away when the result takes over.
	const drop = interpolate(frame, [HANDOFF.start, HANDOFF.start + 16], [0, 1], {
		...clamp,
		easing: Easing.bezier(0.55, 0, 0.85, 0.35),
	});

	const handoff = interpolate(frame, [HANDOFF.start, HANDOFF.end], [0, 1], {
		...clamp,
		easing: Easing.bezier(0.65, 0, 0.25, 1),
	});

	// Finish line: drawn at the summit, then becomes the result's time axis.
	const finishDraw = interpolate(frame, [186, 200], [0, 1], {...clamp, easing: Easing.bezier(0.3, 0, 0.1, 1)});
	const fx = interpolate(handoff, [0, 1], [summit[0], AXIS_X]);
	const fTop = interpolate(handoff, [0, 1], [summit[1] - summit[1] * finishDraw, AXIS_TOP]);
	const fBottom = interpolate(handoff, [0, 1], [summit[1] + (H - summit[1]) * finishDraw, AXIS_BOTTOM]);

	// Riders.
	const ridersIn = interpolate(frame, [124, 136], [0, 1], clamp);
	const lk = Math.min(leaderKm(frame), STAGE.lengthKm);
	const lw = project(cam, lk, altitudeAt(lk));
	const leader: [number, number] = [
		interpolate(handoff, [0, 1], [lw[0], AXIS_X]),
		interpolate(handoff, [0, 1], [lw[1], ROW_Y[0]]),
	];
	const pulse = interpolate(frame, [160, 180], [0, 1], clamp);

	const chasers = CHASE_OFFSETS.map((off, i) => {
		const km = lk - gapKm(frame) - off;
		const w = project(cam, km, altitudeAt(km));
		const {start, land} = chaseFlight(i);
		const fly = interpolate(frame, [start, land], [0, 1], {...clamp, easing: Easing.bezier(0.6, 0, 0.3, 1)});
		const gap = RESULT[i + 1].gapS;
		const slide = interpolate(frame, [land, land + slideFrames(gap)], [0, 1], {
			...clamp,
			easing: Easing.bezier(0.2, 0.7, 0.2, 1),
		});
		const x = interpolate(fly, [0, 1], [w[0], AXIS_X]) + slide * gap * PX_PER_S;
		const y = interpolate(fly, [0, 1], [w[1], ROW_Y[i + 1]]);
		return {x, y, slide, landed: fly >= 1};
	});

	const gridAlpha = interpolate(frame, [0, 14], [0, 1], clamp);
	const tickAlpha = interpolate(frame, [4, 18, 62, 84], [0, 1, 1, 0], clamp);
	const labelZoom = interpolate(pxPerKm, [50, 95], [0, 1], clamp);
	const finishGlow = interpolate(frame, [150, 200, HANDOFF.start, HANDOFF.end], [0, 1, 1, 0], clamp);

	return (
		<AbsoluteFill>
			{/* warm light gathering at the finish during the climb */}
			<AbsoluteFill
				style={{
					opacity: finishGlow,
					background: `radial-gradient(760px 620px at ${summit[0]}px ${summit[1]}px, rgba(232,87,58,0.11), rgba(232,87,58,0) 70%)`,
				}}
			/>
			<AbsoluteFill
				style={{
					opacity: 1 - drop,
					translate: `0px ${interpolate(drop, [0, 1], [0, 170])}px`,
				}}
			>
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<defs>
						<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse">
							<rect width="1.4" height="7" fill={C.bone} />
						</pattern>
						<pattern id="hatchRed" width="5" height="5" patternUnits="userSpaceOnUse">
							<rect width="1.6" height="5" fill={C.red} />
						</pattern>
						<filter id="glow" x="-10%" y="-10%" width="120%" height="120%">
							<feGaussianBlur stdDeviation="6" />
						</filter>
					</defs>

					{/* altitude grid */}
					{[1000, 2000].map((m) => {
						const y = project(cam, 0, m)[1];
						return (
							<g key={m} opacity={gridAlpha}>
								<line x1={0} x2={W} y1={y} y2={y} stroke={C.dim} strokeWidth={1} strokeDasharray="2 8" />
								<text
									x={120}
									y={y - 12}
									fill={C.muted}
									fontSize={20}
									style={type(100, 450)}
									opacity={0.75 * interpolate(frame, [152, 160], [1, 0], clamp)}
								>
									{fmtInt(m)} m
								</text>
							</g>
						);
					})}

					{/* sea-level base and km ticks, wide view only */}
					<g opacity={tickAlpha}>
						<line
							x1={project(cam, 0, 0)[0]}
							x2={project(cam, drawKm, 0)[0]}
							y1={base}
							y2={base}
							stroke={C.muted}
							strokeOpacity={0.5}
						/>
						{[0, 20, 40, 60, 80, 100, 120, 140, 160, 186].map((km) => {
							const [x] = project(cam, km, 0);
							const on = interpolate(drawKm, [km - 2, km + 4], [0, 1], clamp);
							return (
								<g key={km} opacity={on}>
									<line x1={x} x2={x} y1={base} y2={base + 10} stroke={C.muted} />
									<text x={x} y={base + 38} fill={C.muted} fontSize={20} textAnchor="middle" style={type(100, 450)}>
										{km === 0 ? '0 km' : km}
									</text>
								</g>
							);
						})}
					</g>

					{/* ground under the road */}
					<path d={toArea(all, base)} fill="url(#hatch)" opacity={0.17} />

					{/* the final climb, one column per kilometre, toned by gradient */}
					{GRADIENTS.map((g, i) => {
						const k0 = STAGE.climbStartKm + i;
						const k1 = Math.min(k0 + 1, drawKm);
						if (k1 <= k0 || k1 < cam.k0 - 1 || k0 > cam.k1 + 1) return null;
						const pts = linePoints(cam, k0, k1);
						const s = interpolate(g, [6, 11.4], [0, 1], clamp);
						const gapPx = Math.min(3, pxPerKm * 0.03);
						const x0 = pts[0][0] + gapPx / 2;
						const x1 = pts[pts.length - 1][0] - gapPx / 2;
						const clip = `col${i}`;
						return (
							<g key={i}>
								<clipPath id={clip}>
									<rect x={x0} y={0} width={Math.max(0, x1 - x0)} height={H + 200} />
								</clipPath>
								<g clipPath={`url(#${clip})`}>
									<path d={toArea(pts, base)} fill={C.red} opacity={colorIn * (0.03 + 0.15 * s)} />
									<path d={toArea(pts, base)} fill="url(#hatchRed)" opacity={colorIn * (0.16 + 0.52 * s)} />
								</g>
							</g>
						);
					})}

					{/* light falls off towards the ground */}
					<linearGradient id="falloff" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0.35" stopColor={C.ground} stopOpacity={0} />
						<stop offset="1" stopColor={C.ground} stopOpacity={0.78} />
					</linearGradient>
					<rect x={0} y={0} width={W} height={H} fill="url(#falloff)" />

					{/* the road */}
					<path d={toPath(road)} fill="none" stroke={C.bone} strokeWidth={2.4} strokeLinejoin="round" />
					<path
						d={toPath(climb)}
						fill="none"
						stroke={C.red}
						strokeWidth={8}
						opacity={0.5 * colorIn}
						filter="url(#glow)"
					/>
					<path
						d={toPath(climb)}
						fill="none"
						stroke={interpolateColors(colorIn, [0, 1], [C.bone, C.red])}
						strokeWidth={interpolate(colorIn, [0, 1], [2.4, 3.4])}
						strokeLinejoin="round"
					/>

					{/* drawing head with a live readout */}
					<g opacity={interpolate(frame, [6, 12], [0, 1], clamp) * interpolate(drawKm, [160, 172], [1, 0], clamp)}>
						<circle cx={head[0]} cy={head[1]} r={5} fill={C.bone} />
						<line x1={head[0]} x2={head[0]} y1={head[1] - 12} y2={head[1] - 64} stroke={C.muted} strokeWidth={1} />
						<text x={head[0] + 10} y={head[1] - 50} fill={C.bone} fontSize={22} style={type(90, 600)}>
							km {Math.round(drawKm)}
						</text>
						<text x={head[0] + 10} y={head[1] - 24} fill={C.muted} fontSize={22} style={type(90, 450)}>
							{fmtInt(altitudeAt(drawKm))} m
						</text>
					</g>

					{/* gradient per kilometre */}
					{GRADIENTS.map((g, i) => {
						const k = STAGE.climbStartKm + i + 0.5;
						const [x] = project(cam, k, 0);
						const on = interpolate(frame, [124 + i * 1.6, 136 + i * 1.6], [0, 1], {
							...clamp,
							easing: Easing.bezier(0.2, 0.7, 0.3, 1),
						});
						if (x < -80 || x > W + 80) return null;
						return (
							<text
								key={i}
								x={x}
								y={H - 54 + (1 - on) * 14}
								opacity={on * labelZoom}
								fill={C.bone}
								fontSize={30}
								textAnchor="middle"
								style={type(78, 640)}
							>
								{g.toFixed(1)}
								<tspan fill={C.muted} fontSize={18} dx={2}>
									%
								</tspan>
							</text>
						);
					})}

					{/* summit marker */}
					<g opacity={interpolate(frame, [76, 88], [0, 1], clamp)}>
						<line
							x1={summit[0]}
							x2={summit[0]}
							y1={summit[1] - 10}
							y2={summit[1] - 10 - 120 * interpolate(frame, [76, 92], [0, 1], {...clamp, easing: Easing.bezier(0.2, 0.7, 0.2, 1)})}
							stroke={C.bone}
							strokeWidth={1}
							strokeDasharray="3 5"
						/>
						<text x={summit[0] - 20} y={labelY - 96} fill={C.muted} fontSize={22} textAnchor="end" style={{...type(100, 560), letterSpacing: '0.16em'}}>
							{STAGE.finish.toUpperCase()}
						</text>
						<text x={summit[0] - 20} y={labelY - 40} fill={C.bone} fontSize={56} textAnchor="end" style={type(70, 760)}>
							{fmtInt(
								STAGE.summitM *
									interpolate(frame, [78, 100], [0, 1], {...clamp, easing: Easing.bezier(0.25, 0.6, 0.3, 1)}),
							)}
							<tspan fill={C.muted} fontSize={30} dx={8} style={type(90, 450)}>
								m
							</tspan>
						</text>
					</g>
				</svg>
			</AbsoluteFill>

			{/* finish line, riders: they survive the hand-off */}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<pattern id="hatchBar" width="5" height="5" patternUnits="userSpaceOnUse">
						<rect width="1.4" height="5" fill={C.bone} />
					</pattern>
				</defs>
				{finishDraw > 0 ? (
					<line x1={fx} x2={fx} y1={fTop} y2={fBottom} stroke={C.red} strokeWidth={interpolate(frame, [196, 201, 212, HANDOFF.end], [2.5, 6, 2.5, 2], clamp)} />
				) : null}
				<g opacity={ridersIn}>
					{chasers.map((c, i) => (
						<g key={i}>
							{c.landed ? (
								<>
									<rect x={AXIS_X} y={c.y - 9} width={Math.max(0, c.x - AXIS_X)} height={18} fill="url(#hatchBar)" opacity={0.22} />
									<line x1={AXIS_X} x2={c.x} y1={c.y} y2={c.y} stroke={C.bone} strokeOpacity={0.6} strokeWidth={2} />
								</>
							) : null}
							<circle cx={c.x} cy={c.y} r={7} fill={C.bone} stroke={C.ground} strokeWidth={3} />
						</g>
					))}
					<circle
						cx={leader[0]}
						cy={leader[1]}
						r={10 + 46 * pulse}
						fill="none"
						stroke={C.red}
						strokeWidth={2}
						opacity={pulse > 0 && pulse < 1 ? 1 - pulse : 0}
					/>
					<circle cx={leader[0]} cy={leader[1]} r={10} fill={C.red} stroke={C.ground} strokeWidth={3} />
				</g>
			</svg>
		</AbsoluteFill>
	);
};
