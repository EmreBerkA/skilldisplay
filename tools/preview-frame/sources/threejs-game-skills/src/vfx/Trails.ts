// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import * as THREE from 'three';

// Runner scratch marks: one flat ribbon per runner, cut into the black ice and fading over
// half a minute. Samples are appended every 0.5 m; a lifted runner writes alpha 0, so the
// trail breaks exactly where the boat hiked. The arrays shift instead of wrapping, so no
// stray segment ever joins the head to the tail.

export class TrailRibbon {
  readonly mesh: THREE.Mesh;
  private readonly n: number;
  private readonly pos: Float32Array;
  private readonly side: Float32Array; // per-sample perpendicular (x, z)
  private readonly born: Float32Array;
  private readonly on: Float32Array;
  private count = 0;
  private lastX = 0;
  private lastZ = 0;
  private readonly geo = new THREE.BufferGeometry();
  private readonly aPos: THREE.BufferAttribute;
  private readonly aInfo: THREE.BufferAttribute;
  private readonly uniforms = { uTime: { value: 0 } };

  constructor(capacity = 1400, private readonly width = 0.06, strength = 1) {
    this.n = capacity;
    this.pos = new Float32Array(capacity * 2);
    this.side = new Float32Array(capacity * 2);
    this.born = new Float32Array(capacity);
    this.on = new Float32Array(capacity);
    this.aPos = new THREE.BufferAttribute(new Float32Array(capacity * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aInfo = new THREE.BufferAttribute(new Float32Array(capacity * 2 * 2), 2).setUsage(THREE.DynamicDrawUsage);
    const idx: number[] = [];
    for (let i = 0; i < capacity - 1; i += 1) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    this.geo.setIndex(idx);
    this.geo.setAttribute('position', this.aPos);
    this.geo.setAttribute('aInfo', this.aInfo);
    this.geo.setDrawRange(0, 0);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: true,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uStrength: { value: strength } }]),
      vertexShader: /* glsl */ `
        attribute vec2 aInfo; varying vec2 vInfo;
        #include <fog_pars_vertex>
        void main() {
          vInfo = aInfo;
          vec3 transformed = position;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform float uStrength; varying vec2 vInfo;
        #include <fog_pars_fragment>
        void main() {
          float age = uTime - vInfo.x;
          float a = vInfo.y * uStrength * exp(-age * 0.06) * smoothstep(0.0, 0.25, age + 0.25);
          if (a < 0.004) discard;
          gl_FragColor = vec4(vec3(0.78, 0.85, 0.9), a * 0.9);
          #include <fog_fragment>
        }`,
    });
    this.uniforms.uTime = mat.uniforms.uTime as { value: number };
    this.mesh = new THREE.Mesh(this.geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.mesh.name = 'runnerTrail';
  }

  reset(): void {
    this.count = 0;
    this.geo.setDrawRange(0, 0);
  }

  /** Append the runner's contact point. onIce = false leaves a gap. */
  push(x: number, z: number, onIce: boolean, time: number): void {
    if (this.count > 0 && Math.hypot(x - this.lastX, z - this.lastZ) < 0.5) return;
    if (this.count === this.n) {
      this.pos.copyWithin(0, 2);
      this.side.copyWithin(0, 2);
      this.born.copyWithin(0, 1);
      this.on.copyWithin(0, 1);
      this.count -= 1;
    }
    const i = this.count;
    let sx = 0;
    let sz = 1;
    if (i > 0) {
      const dx = x - this.lastX;
      const dz = z - this.lastZ;
      const l = Math.hypot(dx, dz) || 1;
      sx = -dz / l;
      sz = dx / l;
    }
    this.pos[i * 2] = x;
    this.pos[i * 2 + 1] = z;
    this.side[i * 2] = sx;
    this.side[i * 2 + 1] = sz;
    this.born[i] = time;
    this.on[i] = onIce ? 1 : 0;
    if (i === 1) { this.side[0] = sx; this.side[1] = sz; }
    this.count += 1;
    this.lastX = x;
    this.lastZ = z;
    this.rebuild();
  }

  setTime(t: number): void {
    this.uniforms.uTime.value = t;
  }

  private rebuild(): void {
    const p = this.aPos.array as Float32Array;
    const info = this.aInfo.array as Float32Array;
    const w = this.width * 0.5;
    for (let i = 0; i < this.count; i += 1) {
      const x = this.pos[i * 2];
      const z = this.pos[i * 2 + 1];
      const sx = this.side[i * 2] * w;
      const sz = this.side[i * 2 + 1] * w;
      // a gap needs both neighbours of the lifted sample dark
      const on = this.on[i] * (i > 0 ? this.on[i - 1] : 1);
      p[i * 6] = x - sx; p[i * 6 + 1] = 0.004; p[i * 6 + 2] = z - sz;
      p[i * 6 + 3] = x + sx; p[i * 6 + 4] = 0.004; p[i * 6 + 5] = z + sz;
      info[i * 4] = this.born[i]; info[i * 4 + 1] = on;
      info[i * 4 + 2] = this.born[i]; info[i * 4 + 3] = on;
    }
    this.aPos.needsUpdate = true;
    this.aInfo.needsUpdate = true;
    this.geo.setDrawRange(0, Math.max(0, (this.count - 1) * 6));
  }
}
