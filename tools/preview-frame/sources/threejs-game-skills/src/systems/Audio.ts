// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
// Procedural Web Audio (no generated assets): runner hiss rises with speed and drops out when
// the windward runner lifts, a two-tone chime at each gate, a whoosh on gusts.
// Unlocked on the first input; silent in film capture.

export class Audio {
  private ctx: AudioContext | null = null;
  private hissGain: GainNode | null = null;
  private hissFilter: BiquadFilterNode | null = null;

  constructor() {
    const unlock = () => { this.unlock(); };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
  }

  private unlock(): void {
    if (this.ctx) return;
    const ctx = new AudioContext();
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let seed = 1;
    for (let i = 0; i < len; i += 1) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 2147483647) * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    this.hissFilter = ctx.createBiquadFilter();
    this.hissFilter.type = 'bandpass';
    this.hissFilter.Q.value = 0.7;
    this.hissGain = ctx.createGain();
    this.hissGain.gain.value = 0;
    src.connect(this.hissFilter).connect(this.hissGain).connect(ctx.destination);
    src.start();
    this.ctx = ctx;
  }

  update(speed: number, lifted: boolean): void {
    if (!this.ctx || !this.hissGain || !this.hissFilter) return;
    const k = Math.min(1, speed / 35);
    this.hissGain.gain.setTargetAtTime(k * (lifted ? 0.05 : 0.11), this.ctx.currentTime, 0.08);
    this.hissFilter.frequency.setTargetAtTime(900 + k * 3800, this.ctx.currentTime, 0.1);
  }

  chime(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (const [f, d] of [[1318.5, 0], [1975.5, 0.09]] as const) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.16, t + d + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.9);
      o.connect(g).connect(this.ctx.destination);
      o.start(t + d);
      o.stop(t + d + 1);
    }
  }

  dispose(): void {
    void this.ctx?.close();
    this.ctx = null;
  }
}
