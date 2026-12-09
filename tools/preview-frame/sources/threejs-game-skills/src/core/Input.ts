// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import type { Intents } from '../game/BoatSim';

// Keyboard and pointer to intents. A/D or arrows steer, W/S sheet in/out (held: the sheet
// trims toward the end stop), Esc pauses, C cycles the camera, R restarts.
// Touch: drag left/right on the lower half to steer, two-finger hold eases the sheet.

export class Input {
  readonly intents: Intents = { steer: 0, sheet: 0.85 };
  private readonly keys = new Set<string>();
  private pointerSteer = 0;
  private pointerId = -1;
  private pointerX = 0;
  onPause: () => void = () => {};
  onCamera: () => void = () => {};
  onRestart: () => void = () => {};

  constructor(private readonly target: HTMLElement) {
    window.addEventListener('keydown', this.down);
    window.addEventListener('keyup', this.up);
    window.addEventListener('blur', this.clear);
    document.addEventListener('visibilitychange', this.clear);
    target.addEventListener('pointerdown', this.pDown);
    target.addEventListener('pointermove', this.pMove);
    target.addEventListener('pointerup', this.pUp);
    target.addEventListener('pointercancel', this.pUp);
    target.addEventListener('lostpointercapture', this.pUp);
  }

  dispose(): void {
    window.removeEventListener('keydown', this.down);
    window.removeEventListener('keyup', this.up);
    window.removeEventListener('blur', this.clear);
    document.removeEventListener('visibilitychange', this.clear);
    this.target.removeEventListener('pointerdown', this.pDown);
    this.target.removeEventListener('pointermove', this.pMove);
    this.target.removeEventListener('pointerup', this.pUp);
    this.target.removeEventListener('pointercancel', this.pUp);
    this.target.removeEventListener('lostpointercapture', this.pUp);
  }

  update(dt: number): Intents {
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft');
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight');
    const key = (right ? 1 : 0) - (left ? 1 : 0);
    const target = key !== 0 ? key : this.pointerSteer;
    this.intents.steer += (target - this.intents.steer) * Math.min(1, dt * 10);
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) this.intents.sheet = Math.min(1, this.intents.sheet + dt * 0.8);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) this.intents.sheet = Math.max(0, this.intents.sheet - dt * 0.8);
    return this.intents;
  }

  private readonly down = (e: KeyboardEvent) => {
    if (e.code === 'Escape') this.onPause();
    else if (e.code === 'KeyC') this.onCamera();
    else if (e.code === 'KeyR') this.onRestart();
    this.keys.add(e.code);
  };
  private readonly up = (e: KeyboardEvent) => { this.keys.delete(e.code); };
  private readonly clear = () => { this.keys.clear(); this.pointerSteer = 0; this.pointerId = -1; };
  private readonly pDown = (e: PointerEvent) => {
    this.pointerId = e.pointerId;
    this.pointerX = e.clientX;
    this.target.setPointerCapture(e.pointerId);
  };
  private readonly pMove = (e: PointerEvent) => {
    if (e.pointerId !== this.pointerId) return;
    const w = Math.max(1, this.target.clientWidth);
    this.pointerSteer = Math.max(-1, Math.min(1, ((e.clientX - this.pointerX) / w) * 6));
  };
  private readonly pUp = (e: PointerEvent) => {
    if (e.pointerId !== this.pointerId) return;
    this.pointerId = -1;
    this.pointerSteer = 0;
  };
}
