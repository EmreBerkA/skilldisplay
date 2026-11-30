# The Long Hour — title sequence (SPEC)

Brief given to the skill: "Make a 10-second title sequence for The Long Hour, a six-part thriller series
premiering 14 March. A flip clock in the dark turns from 03:59 to 04:00, then flips over to the title."

Rebuilt in run 4 at 1920x1080 from the run-3 commit message and a frame-by-frame study of the run-3 card
video (the run-3 source was not kept). Same story, timing, look.
Run 5: the push into 59 made one continuous move across the clock/minute cut (it used to overshoot, snap back 34 % and stop dead at the cut).

## Look

- A split-flap clock on a plaster wall at night. One sodium lamp off frame, upper left; it is the only light.
- Ground: warm graphite `#3b322a` wall, cards `#25211d` / `#201c19` (lower half a shade darker), split line `#0c0a09`.
- Print: ivory `#ebdfc5`. Amber `#f0a23b` only as the lamp's light and the date. Nothing else is coloured.
- Type: Big Shoulders Display 800 (digits, LONG HOUR), 600 (THE, 14 MARCH, tracked 0.34 em / 0.12 em);
  Fraunces Italic 400 (Six episodes). Both OFL, from npm (@fontsource).
- Lens: soft-light plaster texture at 22 %, overlay film grain at 16 % that changes 15 times a second (on twos),
  vignette to 55 % black at the corners. No glows, no lens flares, no bounces.
- Light model (pure CSS, tweened custom properties): `--lx/--ly` is the lamp in wall-plane pixels. The wall gets an
  amber pool (screen) and a falloff into the dark; every card gets its own shading relative to the lamp and a
  drop shadow cast away from it (offset = 0.045 x distance to the lamp).

## Shots (30 fps, 300 frames)

| Time | Scene | What happens |
|---|---|---|
| 0–2.45 s | `clock` | Wide: 03:59 on the wall, board turned 29° → 25° (camera eases round from the left, sine.inOut). The lamp rakes left → right across the four cards (x 230 → 1900 px, 2.5 s). Poster at 1.0 s: the light between the 0 and the 3. |
| 2.45–3.0 s | `clock` | Push in on the minutes, one camera move with `minute` (`camScale`, shared): the camera squares up to the wall (29°/25° → 0°, sine.inOut) and closes in, its speed peaking at the cut, with the 59 arriving centred at x 1040. The hours fall out of focus (blur to 16 px) and into the dark (fade out 2.6–3.0 s); the minutes blur to 9 px with the speed. |
| 3.0–3.4 s | `minute` | Cut close on 59 at the same size, place and speed; focus resolves (9 → 0 px, 0.4 s) as the push decelerates, landing at 3.5 s on the slow creep (to 1.04, power1.out, centred on the 59). Lamp upper left of the 5. |
| 3.92 s / 4.0 s | `minute` | The 5's top flap falls through the split line (−180°, 0.24 s, power1.in), darkening as it turns away from the lamp; the 9 follows 0.08 s later. 04:00. |
| 5.2–5.47 s | `title` | The whole board flips on the split line: the upper half folds down to −90° (0.15 s), then the title's lower half comes down over the clock's (90° → 0, 0.12 s). |
| 5.47–6.0 s | `title` | THE / LONG HOUR, unlit, grey on the dark wall. |
| 5.95–10 s | `title` | The lamp finds the title from the left (x −1100 → 900, expo.out over 4.1 s) and keeps drifting. "Six episodes" rises in at 6.7 s, "— 14 MARCH" at 7.0 s (0.9 s, power2.out). Hold to 10 s. |

## Banned

Default easing everywhere, centre-aligned title card, white-on-black, neon or teal, logos, any text but the title,
the line and the date, bounces, glitch, light leaks.
