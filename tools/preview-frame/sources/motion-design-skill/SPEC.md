# Ostra-3: launch to orbit (motion spec)

## Brief (as given to the skill)

> Broadcast graphics for the launch of Ostra-3, an invented satellite: the countdown, liftoff, the climb
> through max-Q and stage separation, then the reveal that it is in orbit. Tension first, one big
> release, then calm. Dark warm graphite, one engine-amber accent, Archivo for the numbers and title,
> DM Mono for telemetry. 16:9, about 10 seconds, rendered to video.

Everything is invented: the mission, the rocket, the figures, the clock.

Signature feature shown: **motion directed from intent**: an emotional arc (tension, release, calm)
turned into a personality, a duration palette, one signature easing, a choreography and three motion
layers, written down before any code and then followed frame by frame.

## The 8-step checklist (from the skill), answered

1. **Emotional target.** Three beats: *tension* (countdown), *surprise / release* (liftoff),
   *calm + confidence* (orbit). Build-Up progression: low, rising, peak, settling.
2. **Personality.** Premium for 90 % of the film (slow, controlled, 0 % overshoot, generous pauses).
   Liftoff borrows **Energetic** for one moment only (ease-out-expo, radial outward), then eases back
   into Premium; no snap between the two.
3. **Primary property.** Position (the vehicle and the camera); the countdown digits use position in
   masks, never opacity alone.
4. **Duration palette (Premium).** Quick 350 ms, standard 500 ms, slow 800 ms. Dramatic reveals
   (title, orbit pull-back) 1200 ms and longer, as the table allows for a seen-once film. TV/kiosk
   scaling 1.3x is applied to type entrances: 500 ms becomes 650 ms.
5. **Easing.** Signature curve `cubic-bezier(0.4, 0, 0.2, 1)` for ~80 % of moves.
   Entrances decelerate (`(0.05, 0.7, 0.1, 1)`, MD3 emphasized), exits accelerate (`(0.3, 0, 1, 1)`)
   at 70 % of the entrance length. The vehicle itself accelerates (it is a rocket: slow in, then fast);
   linear only for clocks and counters.
6. **Hero.** The vehicle's light. Everything else is staged around it: the countdown leaves before it
   moves, telemetry dims to 60 % while events are marked, the title waits until the vehicle settles.
7. **Secondary + ambient layers.**
   - Secondary (30-50 % amplitude, 50-100 ms behind): the pad flash ring and ground dust after liftoff,
     event ticks and labels, the spent first stage falling away (follow-through), the camera trailing
     the vehicle by 0.25 s.
   - Ambient (10-20 %): stars drifting at 0.2x the camera (depth through speed), the dawn rim on the
     limb breathing on a sine, slow film grain.
8. **1/3 rules.** The camera never travels more than a third of the frame without a change of
   direction or speed (it follows a curved path: up, then along the arc, then back). No more than a
   third of the elements move at once: telemetry rows stagger 80 ms apart (240 ms budget), event labels
   arrive one at a time.

Narrative, four acts (Setup → Anticipation → Action → Reaction → Resolution), mapped to 10.5 s.

## Storyboard (10.5 s, 315 frames at 30 fps, 1920x1080)

| Time | Act | What moves |
|---|---|---|
| 0.0-0.8 | Setup | Ground up from black; the horizon line draws out from the pad (800 ms, signature). Stars at rest. |
| 0.6-2.3 | Anticipation | `T-3`, `2`, `1`: each digit rises into its mask (500 ms, emphasized), exits up (350 ms, accelerate). The pad glow builds; over the last 200 ms the whole ground dips 6 px (wind-up opposite to the climb). |
| 2.3-2.5 | | Held compressed, still. |
| 2.5-3.1 | Action (Energetic) | Ignition: a flash ring expands from the pad (600 ms, ease-out-expo), dust sprays sideways. The vehicle rises slowly, then faster. Clock switches to `T+`. |
| 2.7-3.0 | Reaction | Telemetry rows (ALT, VEL, RANGE) slide in from the left, 80 ms apart. |
| 3.0-7.6 | Action | Gravity turn: the vehicle pitches over along an arc, the camera follows 0.25 s behind and pulls back. Events marked one at a time: MAX-Q, MECO, STAGE SEP (the spent stage falls away, dimming; the upper stage's flame turns cooler), SECO. |
| 7.6-9.0 | Resolution | The camera pulls back (1.4 s, signature): the horizon is a limb; dawn rims it; the orbit closes as a fine dashed ring ahead of the vehicle. |
| 8.4-9.4 | | Title `OSTRA-3` rises into its mask letter by letter (40 ms stagger), then `IN ORBIT · 412 × 418 KM`. |
| 9.4-10.05 | | Held: only ambient motion (the vehicle coasting, the dawn breathing). |
| 10.05-10.5 | | Dip to the ground so the card loops cleanly. |

## Look

- Ground `#141413`; the planet a touch warmer `#1b1a18`, its limb lit by a low sun off frame right.
- Text `#ecebe8`, muted `#9d9a93`. One accent: engine amber `#f0a050` (flame, flash, the T+ marker);
  the upper stage burns a paler `#f4dcb0`.
- Type: Archivo (variable, width axis) condensed and heavy for the countdown, expanded and light for
  the title; DM Mono for telemetry and event labels.
- Grain at 12 % opacity, a new tile every 4th frame, so the explainer can encode crisp.
