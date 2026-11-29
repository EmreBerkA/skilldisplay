// @ts-nocheck: the site's `astro check` covers the whole repo, where Remotion is not installed. Type-check in the project (see README).
import React from 'react';
import {AbsoluteFill, Easing, Interactive, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Profile} from './Profile';
import {RESULT, STAGE, WINNING_TIME, climbAverage, fmtGap, fmtInt, totalClimbing} from './data';
import {AXIS_BOTTOM, AXIS_TOP, AXIS_X, HANDOFF, PX_PER_S, ROW_Y, chaseFlight, gapSeconds, slideFrames} from './layout';
import {C, H, W, type} from './theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const rise = Easing.bezier(0.2, 0.8, 0.2, 1);
const leave = Easing.bezier(0.6, 0, 0.8, 0.4);

// A line of type that rises out of its own baseline, then lifts away.
const Line: React.FC<{
	readonly inAt: number;
	readonly outAt?: number;
	readonly top: number;
	readonly left?: number;
	readonly height: number;
	readonly children: React.ReactNode;
	readonly style?: React.CSSProperties;
}> = ({inAt, outAt = 9999, top, left = 120, height, children, style}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'absolute', top, left, height, overflow: 'hidden', whiteSpace: 'nowrap'}}>
			<div
				style={{
					lineHeight: `${height}px`,
					whiteSpace: 'pre',
					translate: `0px ${
						interpolate(frame, [inAt, inAt + 18], [height, 0], {...clamp, easing: rise}) +
						interpolate(frame, [outAt, outAt + 11], [0, -height], {...clamp, easing: leave})
					}px`,
					opacity: interpolate(frame, [outAt + 2, outAt + 10], [1, 0], clamp),
					...style,
				}}
			>
				{children}
			</div>
		</div>
	);
};

const Kicker: React.FC<{readonly children: React.ReactNode}> = ({children}) => (
	<span style={{...type(100, 620), fontSize: 26, letterSpacing: '0.2em', color: C.red}}>{children}</span>
);

const TitleCard = () => (
	<>
		<Line inAt={4} outAt={96} top={112} height={34}>
			<Kicker>STAGE {STAGE.number}</Kicker>
		</Line>
		<Line inAt={8} outAt={98} top={150} height={118}>
			<span style={{...type(62, 820), fontSize: 112, color: C.bone, letterSpacing: '-0.01em'}}>
				{STAGE.start}
				<span style={{...type(62, 300), color: C.muted}}> — </span>
				{STAGE.finish}
			</span>
		</Line>
		<Line inAt={13} outAt={100} top={276} height={44}>
			<span style={{...type(92, 460), fontSize: 32, color: C.muted}}>
				<span style={{color: C.bone}}>{STAGE.lengthKm} km</span>
				{'   ·   '}
				<span style={{color: C.bone}}>{fmtInt(totalClimbing)} m</span> of climbing
			</span>
		</Line>
	</>
);

const ClimbCard = () => (
	<>
		<Line inAt={118} outAt={152} top={112} height={34}>
			<Kicker>FINAL CLIMB</Kicker>
		</Line>
		<Line inAt={121} outAt={154} top={150} height={118}>
			<span style={{...type(62, 820), fontSize: 112, color: C.bone}}>
				{(STAGE.lengthKm - STAGE.climbStartKm).toFixed(1)} km
				<span style={{...type(62, 300), color: C.muted}}> at </span>
				{climbAverage.toFixed(1)}
				<span style={{...type(62, 500), color: C.muted, fontSize: 72}}> %</span>
			</span>
		</Line>
	</>
);

const AttackCard = () => {
	const frame = useCurrentFrame();
	const letters = RESULT[0].last.toUpperCase().split('');
	return (
		<>
			<Line inAt={160} outAt={200} top={112} height={34}>
				<Kicker>ATTACK  ·  {(STAGE.lengthKm - STAGE.attackKm).toFixed(1)} KM TO GO</Kicker>
			</Line>
			<div
				style={{
					position: 'absolute',
					top: 128,
					left: 112,
					height: 300,
					overflow: 'hidden',
					whiteSpace: 'nowrap',
				}}
			>
				{letters.map((ch, i) => {
					const at = 163 + i * 2.2;
					return (
						<span
							key={i}
							style={{
								display: 'inline-block',
								...type(interpolate(frame, [at, at + 22], [96, 62], {...clamp, easing: rise}), 900),
								fontSize: 312,
								lineHeight: '300px',
								color: C.bone,
								translate: `0px ${
									interpolate(frame, [at, at + 16], [300, 0], {...clamp, easing: rise}) +
									interpolate(frame, [199 + i * 1.4, 211 + i * 1.4], [0, -300], {...clamp, easing: leave})
								}px`,
							}}
						>
							{ch}
						</span>
					);
				})}
			</div>
			<Line inAt={172} outAt={202} top={428} height={104}>
				<span style={{...type(70, 760), fontSize: 96, color: C.red}}>{fmtGap(gapSeconds(frame))}</span>
				<span style={{...type(92, 440), fontSize: 34, color: C.muted}}>{'   '}on the chasers</span>
			</Line>
		</>
	);
};

const ResultChart = () => {
	const frame = useCurrentFrame();
	const scaleIn = interpolate(frame, [222, 240], [0, 1], {...clamp, easing: rise});
	return (
		<>
			<Line inAt={HANDOFF.start + 8} top={112} height={34}>
				<Kicker>STAGE {STAGE.number}  ·  RESULT</Kicker>
			</Line>
			<Line inAt={HANDOFF.start + 11} top={150} height={118}>
				<span style={{...type(62, 820), fontSize: 112, color: C.bone}}>{STAGE.finish}</span>
			</Line>

			{/* time scale */}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}} opacity={scaleIn}>
				{[60, 120].map((s) => {
					const x = AXIS_X + s * PX_PER_S;
					return (
						<g key={s}>
							<line x1={x} x2={x} y1={AXIS_TOP} y2={AXIS_BOTTOM} stroke={C.dim} strokeDasharray="2 8" />
							<text x={x} y={AXIS_TOP - 18} fill={C.muted} fontSize={20} textAnchor="middle" style={type(100, 450)}>
								{fmtGap(s)}
							</text>
						</g>
					);
				})}
				<line
					x1={AXIS_X}
					x2={AXIS_X + 165 * PX_PER_S * scaleIn}
					y1={AXIS_TOP}
					y2={AXIS_TOP}
					stroke={C.dim}
				/>
			</svg>

			{RESULT.map((r, i) => {
				const land = i === 0 ? HANDOFF.end : chaseFlight(i - 1).land;
				const slide =
					i === 0
						? 1
						: interpolate(frame, [land, land + slideFrames(r.gapS)], [0, 1], {
								...clamp,
								easing: Easing.bezier(0.2, 0.7, 0.2, 1),
							});
				const textIn = interpolate(frame, [land - 5, land + 9], [0, 1], {...clamp, easing: rise});
				const y = ROW_Y[i];
				return (
					<React.Fragment key={r.last}>
						<div
							style={{
								position: 'absolute',
								left: 120,
								top: y - 40,
								height: 80,
								display: 'flex',
								alignItems: 'center',
								gap: 30,
								opacity: textIn,
								translate: `${interpolate(textIn, [0, 1], [-28, 0])}px 0px`,
								whiteSpace: 'nowrap',
							}}
						>
							<span style={{...type(80, 600), fontSize: 34, width: 34, color: i === 0 ? C.red : C.muted}}>{i + 1}</span>
							<span style={{...type(70, 780), fontSize: 60, color: C.bone}}>
								{r.last.toUpperCase()}
								<span style={{...type(92, 400), fontSize: 30, color: C.muted}}>{'  '}{r.first}</span>
							</span>
						</div>
						{i === 0 ? (
							<div
								style={{
									position: 'absolute',
									left: AXIS_X + 36,
									top: y - 40,
									height: 80,
									display: 'flex',
									alignItems: 'center',
									gap: 28,
									opacity: textIn,
									whiteSpace: 'nowrap',
								}}
							>
								<span style={{...type(70, 760), fontSize: 60, color: C.red}}>{WINNING_TIME}</span>
								<span
									style={{
										...type(100, 600),
										fontSize: 22,
										letterSpacing: '0.18em',
										color: C.muted,
										opacity: interpolate(frame, [250, 262], [0, 1], clamp),
										translate: `${interpolate(frame, [250, 264], [-12, 0], {...clamp, easing: rise})}px 0px`,
									}}
								>
									LEADS OVERALL
								</span>
							</div>
						) : (
							<div
								style={{
									position: 'absolute',
									left: AXIS_X + slide * r.gapS * PX_PER_S + 26,
									top: y - 40,
									height: 80,
									display: 'flex',
									alignItems: 'center',
									opacity: interpolate(frame, [land, land + 4], [0, 1], clamp),
									whiteSpace: 'nowrap',
								}}
							>
								<span style={{...type(80, 620), fontSize: 36, color: C.bone}}>{fmtGap(slide * r.gapS)}</span>
							</div>
						)}
					</React.Fragment>
				);
			})}
		</>
	);
};

const Grain = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{opacity: 0.085, mixBlendMode: 'screen', pointerEvents: 'none'}}>
			<svg width={W} height={H}>
				<filter id="grain">
					<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={1 + (frame % 12)} />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width={W} height={H} filter="url(#grain)" />
			</svg>
		</AbsoluteFill>
	);
};

export const Stage14 = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{backgroundColor: C.ground}}>
			<AbsoluteFill
				style={{
					background:
						'radial-gradient(1500px 1000px at 16% -12%, rgba(255,222,196,0.075), rgba(255,222,196,0) 62%)',
				}}
			/>
			<Interactive.Div
				name="Film"
				style={{
					position: 'absolute',
					inset: 0,
					opacity: interpolate(frame, [9.65 * fps, 10 * fps], [1, 0], clamp),
					scale: interpolate(frame, [HANDOFF.end, 10 * fps], [1, 1.022], clamp),
					transformOrigin: `${AXIS_X}px 640px`,
				}}
			>
				<Sequence name="Stage profile" layout="none">
					<Profile />
				</Sequence>
				<Sequence name="Title" durationInFrames={4 * fps} layout="none">
					<TitleCard />
				</Sequence>
				<Sequence name="Final climb" layout="none">
					<ClimbCard />
				</Sequence>
				<Sequence name="Attack" layout="none">
					<AttackCard />
				</Sequence>
				<Sequence name="Result" layout="none">
					<ResultChart />
				</Sequence>
			</Interactive.Div>
			<Grain />
			<AbsoluteFill
				style={{
					background: 'radial-gradient(ellipse 75% 75% at 50% 46%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.42) 100%)',
				}}
			/>
		</AbsoluteFill>
	);
};
