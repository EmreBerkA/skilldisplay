// @ts-nocheck: type-checked in its own project (kinetograph check), not in this repo
import React from 'react';
import { AbsoluteFill, Easing, Image, Layer, Rect, Text, grain, interpolate, linearGradient, radialGradient,
         registerFont, staticFile, useCurrentFrame } from '@kinetographdev/core';
import { measureText } from '@remotion/layout-utils';
import { T, clock, days, daysToFinish } from '../lib/pace';

registerFont({ family: 'Saira', weight: 700, path: staticFile('fonts/saira-extra-condensed-latin-700-normal.woff2') });
registerFont({ family: 'Saira', weight: 600, path: staticFile('fonts/saira-extra-condensed-latin-600-normal.woff2') });
registerFont({ family: 'Plex Mono', weight: 500, path: staticFile('fonts/ibm-plex-mono-latin-500-normal.woff2') });

const C = { white: '#f6f4ec', soft: '#a9c6da', amber: '#ffc247', tag: '#6fb7de', night: '#04101c' };
const X0 = 130, METRE = 1280, LANE = 210, TOP = 315, COL = 1462;      // px on the track plate
const MONO = 44, ADV = MONO * 0.6;                                   // one character of the code
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1), io = Easing.bezier(0.65, 0, 0.2, 1);
const tw = (f: number, a: number, b: number, from = 0, to = 1, easing = out) => interpolate(f, [a, b], [from, to], { ...clamp, easing });

type RunnerProps = { name: string; pace: string };
export const Runner = (_: RunnerProps) => null;                        // a line of the script; Race reads its props

/** one line of the script, typed on, coloured by token */
const Code = ({ parts, x, y, at, gone }: { parts: [string, string][]; x: number; y: number; at: number; gone: number }) => {
  const f = useCurrentFrame();
  const total = parts.reduce((n, [s]) => n + s.length, 0);
  let left = Math.round(tw(f, at, at + total / 2.6, 0, total, (t) => t)), cx = x;
  return <Layer opacity={gone}>{parts.map(([s, col], i) => {
    const n = Math.max(0, Math.min(s.length, left)); left -= n; const px = cx; cx += s.length * ADV;
    return n > 0 && col !== 'keep' ? <Text key={i} font="Plex Mono" weight={500} size={MONO} color={col} x={px} y={y}>{s.slice(0, n)}</Text> : null;
  })}</Layer>;
};

/** a word that starts as code and lands as a title */
const Morph = ({ word, title, from, to, size, at, typed }: { word: string; title: string; from: [number, number]; to: [number, number]; size: number; at: number; typed: number }) => {
  const f = useCurrentFrame();
  const k = tw(f, at, at + 22, 0, 1, io), x = from[0] + (to[0] - from[0]) * k, y = from[1] + (to[1] - from[1]) * k;
  const n = Math.max(0, Math.round((f - typed) * 2.6)), s0 = (MONO * 1.05) / size, s = s0 + (1 - s0) * k, face = tw(f, at + 6, at + 9, 0, 1, (t) => t);
  return <>
    {face < 1 && n > 0 && <Text font="Plex Mono" weight={500} size={MONO} color={C.amber} x={x} y={y} scale={s / s0} opacity={1 - face}>{word.slice(0, n)}</Text>}
    {face > 0 && <Text font="Saira" weight={700} size={size} color={C.white} x={x} y={y} scale={s} opacity={face}>{title}</Text>}
  </>;
};

const LaneTitle = ({ r, i, done, time }: { r: RunnerProps; i: number; done: number; time: string }) => {
  const f = useCurrentFrame();
  const y = TOP + LANE * i, k = tw(f, done, done + 14, 0, 1, io), at = T.lights + i * 3;
  const pre = '<Runner name="'.length, codeX = 206;
  const paceAt = codeX + (pre + r.name.length + '" pace="'.length) * ADV;
  const m = tw(f, at, at + 22, 0, 1, io);
  return <>
    {/* the name: from the script to the end of the lane; it steps up when its runner finishes */}
    <Layer x={COL} y={y - 82} scale={1 - 0.42 * k}>
      <Layer x={-COL} y={-(y - 82)}>
        <Morph word={r.name} title={r.name.toUpperCase()} from={[codeX + pre * ADV, y - 28]} to={[COL, y - 82]} size={104} at={at} typed={T.code + i * 7 + pre / 2.6} />
      </Layer>
    </Layer>
    <Text font="Plex Mono" weight={500} size={MONO} color={C.amber} x={paceAt + (COL + 4 - paceAt) * m} y={y - 28 + 74 * m} scale={1 - 0.12 * m}
      opacity={tw(f, done, done + 6, 1, 0)}>{r.pace.slice(0, Math.max(0, Math.round((f - T.code - i * 7) * 2.6) - (pre + r.name.length + 8)))}</Text>
    {k > 0 && <Text font="Saira" weight={700} size={132} color={C.amber} x={COL} y={y - 38 + 26 * (1 - k)} opacity={tw(f, done + 3, done + 12)}>{time}</Text>}
  </>;
};

export const Race = ({ distance, children }: { distance: string; children: React.ReactElement<RunnerProps>[] }) => {
  const f = useCurrentFrame();
  const runners = React.Children.map(children, (c) => c.props)!;
  const need = runners.map((r) => daysToFinish(r.pace));
  const now = days(f, need);
  const doneAt = [T.first, T.hair, T.land, 1e6];
  const [n, unit] = clock(now);
  const gone = tw(f, T.lights - 2, T.lights + 8, 1, 0);
  // floodlights: two banks strike one after the other
  const strike = (a: number) => interpolate(f, [a, a + 1, a + 3, a + 4, a + 16], [0, 0.55, 0.2, 0.7, 1], clamp);
  const L = strike(T.lights + 2), R = strike(T.lights + 9), dark = 0.86 * (1 - 0.5 * L - 0.5 * R);
  // the overhead camera: drifts in a little; at the end it dives to lane 4 in one move (rendered, images/fly)
  const fly = tw(f, T.land + 6, T.cut, 0, 1, (t) => t);             // 0..1 over the flight down to lane 4
  const zoom = 1.075 - 0.075 * tw(f, 0, T.gun + 8, 0, 1, io) + 0.012 * tw(f, T.gun, T.land, 0, 1, (t) => t) , turn = -1.1 * (1 - tw(f, 0, T.gun + 8, 0, 1, io));
  const over = io(Math.min(1, fly * 1.7));                                             // the grade of the overhead shot lets go on the way down
  const sprites = ['bamboo', 'hair', 'continent'];

  return (
    <AbsoluteFill style={{ backgroundColor: C.night }}>
      {f < T.cut && (
        <Layer effects={[grain(0.009, { seed: 5 })]}>
          <Layer x={960} y={540} scale={zoom} rotation={turn} anchorX={960} anchorY={540}>
            <Image src={staticFile('images/plate.png')} x={-480} y={-270} width={2880} height={1620} />
            {sprites.map((s, i) => {
              const p = Math.min(1, now / need[i]);
              return <Layer key={s} motionBlur={{ samples: 8, shutter: 110 }}>
                <Image src={staticFile(`images/${s}.png`)} x={X0 + METRE * (p - 1) - 160 - (p <= 0 ? 30 : 0)} y={TOP + LANE * i - 200} width={1520} height={400} />
              </Layer>;
            })}
            {/* the gate is taller than the runners: before the dive it eases into the 3D camera's perspective, so nothing doubles */}
            <Layer x={960} y={540} anchorX={960} anchorY={540} scale={1 + 0.0292 * tw(f, T.third, T.land - 1, 0, 1, io)}>
              <Image src={staticFile('images/gate.png')} x={X0 - 250} y={80} width={400} height={1100} />
            </Layer>
            {/* the finish line lights up in the lane that has just been won */}
            {doneAt.slice(0, 3).map((d, i) => f >= d && (
              <React.Fragment key={i}>
                <Rect x={1402} y={TOP + LANE * i - 102} width={16} height={204} fill={C.amber} opacity={tw(f, d, d + 4)} />
                <Rect x={X0} y={TOP + LANE * i - 102} width={1790} height={204} blendMode="screen" opacity={interpolate(f, [d, d + 3, d + 26], [0, 0.55, 0], clamp)}
                  fill={linearGradient(['#8a5a1000', '#8a5a10', '#8a5a1000'], { angle: 90 })} />
              </React.Fragment>))}
          </Layer>
          {/* the dive: the same track and runners in 3D, one camera from above the stadium to the edge of lane 4 */}
          {f >= T.land && <Image src={staticFile(`images/fly/f_${String(Math.min(FLY, Math.max(1, f - T.cut + FLY + 1))).padStart(4, '0')}.png`)} width={1920} height={1080} opacity={tw(f, T.land, T.land + 5, 0, 1, (t) => t)} />}
          {/* light: the bank on the left is the key, the right one fills; both fall off into the night */}
          <Rect width={1920} height={1080} blendMode="screen" opacity={0.30 * L * (1 - over)} fill={radialGradient(['#5d8fb8', '#1d3f5c', '#1d3f5c00'], { cx: 0.25, cy: 0.35, r: 0.7 })} />
          <Rect width={1920} height={330} opacity={1 - over} fill={linearGradient(['#030c16f0', '#030c16c0', '#030c1600'])} />
          <Rect width={1920} height={1080} opacity={1 - over} fill={linearGradient([[0, '#030c1600'], [0.70, '#030c1600'], [0.78, '#030c1699'], [1, '#030c16cc']], { angle: 90 })} />
          <Rect width={1920} height={1080} fill={C.night} opacity={dark} />

          <Layer opacity={tw(f, T.land + 9, T.land + 17, 1, 0)}>
            <Code x={140} y={92} at={T.code - 2} gone={gone} parts={[['<Race', C.tag], [' distance=', C.soft], ['"', C.soft], [distance, 'keep'], ['">', C.soft]]} />
            <Morph word={distance} title={`${distance.toUpperCase()} FINAL`} from={[140 + 16 * ADV, 92]} to={[136, 56]} size={116} at={T.lights} typed={T.code - 2 + 6} />
            {runners.map((r, i) => <React.Fragment key={r.name}>
              <Code x={206} y={TOP + LANE * i - 28} at={T.code + i * 7} gone={gone}
                parts={[['<Runner', C.tag], [' name="', C.soft], [r.name, 'keep'], ['" pace="', C.soft], [r.pace, 'keep'], ['" />', C.soft]]} />
              <LaneTitle r={r} i={i} done={doneAt[i]} time={clock(need[i]).join(' ')} />
            </React.Fragment>)}
            <Layer opacity={tw(f, T.gun - 14, T.gun - 2)}>
              <Text font="Saira" weight={700} size={148} color={C.white} x={COL} y={32}>{n}</Text>
              <Text font="Saira" weight={600} size={62} color={C.soft} x={COL + 18 + measureText({ text: n, fontFamily: 'Saira', fontWeight: 700, fontSize: 148 }).width} y={100}>{unit}</Text>
            </Layer>
          </Layer>
        </Layer>
      )}
      {/* ground level: the fourth lane, forty years in */}
      {f >= T.cut && (
        <Layer effects={[grain(0.009, { seed: 9 })]}>
          <Layer x={620} y={600} anchorX={620} anchorY={600} scale={tw(f, T.cut, T.end, 1.0, 1.05, Easing.bezier(0.35, 0, 0.75, 0.9))}>
            <Image src={staticFile('images/macro.png')} width={1920} height={1080} />
            {/* the drop that builds it: swells, lets go, falls (rendered on twos) */}
            {f >= T.cut + 14 && f < T.cut + 58 && (
              <Image src={staticFile(`images/drop/d_${String(1 + ((f - T.cut - 14) >> 1)).padStart(4, '0')}.png`)} x={DROP.x} y={DROP.y} width={DROP.w} height={DROP.h}
                mask={{ gradient: linearGradient([[0, '#fff0'], [0.12, '#fff'], [0.88, '#fff'], [1, '#fff0']], { angle: 90 }) }} />)}
          </Layer>
          <Text font="Saira" weight={700} size={190} color={C.white} x={840 + 20 * (1 - tw(f, T.cut - 2, T.cut + 16))} y={300} opacity={tw(f, T.cut - 2, T.cut + 10)}>{runners[3].name.toUpperCase()}</Text>
          <Text font="Saira" weight={600} size={84} color={C.amber} x={846 + 20 * (1 - tw(f, T.cut + 18, T.cut + 36))} y={514} opacity={tw(f, T.cut + 18, T.cut + 30)}>4 MM IN. 9,960 YEARS TO GO.</Text>
        </Layer>
      )}
    </AbsoluteFill>
  );
};
const FLY = 30;                                                          // frames of the dive
const DROP = { x: 0.27 * 1920, y: 0.48 * 1080, w: 192, h: 497 };         // where the drop's strip sits in the macro plate
