// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import * as THREE from 'three';
import type { BoatSim } from '../game/BoatSim';

// Three game cameras, blended rather than cut:
//  chase  low behind the windward quarter, looking up the course into the low sun
//  track  abeam on the windward side, low over the ice, the lifted runner close to the lens
//  high   a raised broadcast chase that shows the next gate, the ridge and the village
// Trauma shake and FOV punch follow game-feel.md (trauma^2, linear decay, ~200 ms FOV decay),
// all driven by accumulated game time so replays are exact.

export type CamMode = 'chase' | 'track' | 'high';

type Pose = { pos: THREE.Vector3; look: THREE.Vector3; fov: number };

export class CameraRig {
  readonly camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 6000);
  private readonly poses: Record<CamMode, Pose> = {
    chase: { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 44 },
    track: { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 42 },
    high: { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 46 },
  };
  private readonly smoothPos = new THREE.Vector3();
  private readonly smoothLook = new THREE.Vector3();
  private readonly wPos = new THREE.Vector3();
  private readonly wLook = new THREE.Vector3();
  private trauma = 0;
  private fovPunch = 0;
  private time = 0;
  private initialised = false;
  private sideSmooth = 1;

  addTrauma(a: number): void { this.trauma = Math.min(1, this.trauma + a); }
  punchFov(deg: number): void { this.fovPunch = Math.min(10, this.fovPunch + deg); }
  reset(): void { this.initialised = false; this.trauma = 0; this.fovPunch = 0; this.time = 0; }

  private computePoses(b: BoatSim): void {
    const fx = b.fwdX;
    const fz = b.fwdZ;
    const rx = b.rightX;
    const rz = b.rightZ;
    // windward side (away from the sail): +1 = starboard (right)
    const w = this.sideSmooth;
    const c = this.poses.chase;
    c.pos.set(b.x - fx * 9.8 + rx * 2.9 * w, 2.2, b.z - fz * 9.8 + rz * 2.9 * w);
    c.look.set(b.x + fx * 14 - rx * 1.6 * w, 0.75, b.z + fz * 14 - rz * 1.6 * w);
    const t = this.poses.track;
    t.pos.set(b.x + fx * 7.5 + rx * 6.4 * w, 0.62, b.z + fz * 7.5 + rz * 6.4 * w);
    t.look.set(b.x + fx * 0.6 - rx * 0.4 * w, 1.75, b.z + fz * 0.6 - rz * 0.4 * w);
    const h = this.poses.high;
    h.pos.set(b.x - fx * 15 + rx * 4.5 * w, 5.2, b.z - fz * 15 + rz * 4.5 * w);
    h.look.set(b.x + fx * 30, 0.6, b.z + fz * 30);
  }

  /** weights: blend of the three modes (sum 1). */
  update(dt: number, b: BoatSim, weights: Record<CamMode, number>, speedFov: number): void {
    this.time += dt;
    this.sideSmooth += (b.heelSide - this.sideSmooth) * Math.min(1, dt * 1.5);
    this.computePoses(b);
    this.wPos.set(0, 0, 0);
    this.wLook.set(0, 0, 0);
    let fov = 0;
    for (const k of Object.keys(this.poses) as CamMode[]) {
      const wt = weights[k];
      if (wt <= 0) continue;
      this.wPos.addScaledVector(this.poses[k].pos, wt);
      this.wLook.addScaledVector(this.poses[k].look, wt);
      fov += this.poses[k].fov * wt;
    }
    // when two shots blend, swing wide of the boat instead of through the rig
    const ws = weights.chase * weights.track + weights.track * weights.high + weights.chase * weights.high;
    if (ws > 0) {
      this.wPos.x += b.rightX * this.sideSmooth * ws * 4 * 7;
      this.wPos.z += b.rightZ * this.sideSmooth * ws * 4 * 7;
      this.wPos.y += ws * 4 * 1.2;
    }
    if (!this.initialised) {
      this.smoothPos.copy(this.wPos);
      this.smoothLook.copy(this.wLook);
      this.initialised = true;
    }
    // light lag on position only; the look target stays locked so the boat never drifts off
    const k = 1 - Math.exp(-dt / 0.09);
    this.smoothPos.lerp(this.wPos, k);
    this.smoothLook.lerp(this.wLook, 1 - Math.exp(-dt / 0.05));
    this.camera.position.copy(this.smoothPos);

    this.trauma = Math.max(0, this.trauma - 1.4 * dt);
    const shake = this.trauma * this.trauma;
    if (shake > 0) {
      const tt = this.time * 23;
      this.camera.position.x += Math.sin(tt * 1.3) * 0.09 * shake;
      this.camera.position.y += Math.sin(tt * 1.7 + 2) * 0.06 * shake;
      this.camera.position.z += Math.sin(tt * 1.1 + 4) * 0.09 * shake;
    }
    // a slow rise and fall with speed (runner plank flex), smooth enough to stay cheap to encode
    this.camera.position.y += Math.sin(this.time * 2.1) * 0.03 * Math.min(1, b.speed / 35);
    this.camera.lookAt(this.smoothLook);

    this.fovPunch *= Math.exp(-dt / 0.2);
    const f = fov + this.fovPunch + speedFov;
    if (Math.abs(this.camera.fov - f) > 1e-4) {
      this.camera.fov = f;
      this.camera.updateProjectionMatrix();
    }
  }
}
