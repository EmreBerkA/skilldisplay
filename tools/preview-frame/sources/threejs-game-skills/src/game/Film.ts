// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import type { CamMode } from '../systems/CameraRig';

// Capture timeline for the preview film: the bot races from the gun; frame 0 of the film is
// race time FILM_T0. The film only chooses camera blends; everything on screen is the game.

export const FILM_FPS = 30;
export const FILM_T0 = 27.7;

const smoother = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** Camera mode weights at film time t (seconds). */
export function filmCamera(t: number): Record<CamMode, number> {
  const toTrack = smoother((t - 3.3) / 1.1);
  const toHigh = smoother((t - 6.5) / 1.2);
  const chase = (1 - toTrack) * (1 - toHigh);
  const track = toTrack * (1 - toHigh);
  return { chase, track, high: toHigh };
}
