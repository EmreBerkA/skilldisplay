// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import * as THREE from 'three';
import { SUN_DIR } from '../game/config';
import { createSeededRandom } from '../utils/random';

// Pooled, zero-allocation particle families on one instanced quad each.
//  - PowderSystem (normal blending): runner spray, chimney smoke, ground-hugging snow snakes.
//    Lit by forward scattering of the low sun, faded where the quad meets the ice plane
//    (analytic contact softening: the ice is the plane y = 0, so no depth pre-pass is needed).
//  - GlintSystem (additive, HDR): ice chips stretched along their velocity; only these bloom.
// Every random number comes from a seeded RNG, so a replay is frame-exact.

export const enum Kind { Spray = 0, Smoke = 1, Snow = 2 }

const sun = new THREE.Vector3(SUN_DIR.x, SUN_DIR.y, SUN_DIR.z).normalize();

function puffTexture(): THREE.CanvasTexture {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  if (!g) throw new Error('2d');
  const rng = createSeededRandom(99);
  // soft gaussian core with faint lumps: reads as powder, never as a disc
  const img = g.createImageData(s, s);
  for (let y = 0; y < s; y += 1) {
    for (let x = 0; x < s; x += 1) {
      const dx = (x + 0.5) / s - 0.5;
      const dy = (y + 0.5) / s - 0.5;
      const r2 = (dx * dx + dy * dy) * 4;
      const lump = 0.75 + 0.25 * Math.sin(x * 0.31 + Math.sin(y * 0.23) * 2.0) * Math.sin(y * 0.27 + rng() * 0.2);
      const a = Math.exp(-r2 * 4.2) * lump * (1 - Math.min(1, r2));
      const k = (y * s + x) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = Math.round(255 * a);
      img.data[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

class Pool {
  readonly px: Float32Array; readonly py: Float32Array; readonly pz: Float32Array;
  readonly vx: Float32Array; readonly vy: Float32Array; readonly vz: Float32Array;
  readonly age: Float32Array; readonly life: Float32Array;
  readonly s0: Float32Array; readonly s1: Float32Array; readonly spin: Float32Array;
  readonly kind: Uint8Array; readonly alpha: Float32Array;
  head = 0;
  constructor(readonly cap: number) {
    this.px = new Float32Array(cap); this.py = new Float32Array(cap); this.pz = new Float32Array(cap);
    this.vx = new Float32Array(cap); this.vy = new Float32Array(cap); this.vz = new Float32Array(cap);
    this.age = new Float32Array(cap); this.life = new Float32Array(cap).fill(0);
    this.s0 = new Float32Array(cap); this.s1 = new Float32Array(cap); this.spin = new Float32Array(cap);
    this.kind = new Uint8Array(cap); this.alpha = new Float32Array(cap);
    this.age.fill(1e9);
  }
  next(): number {
    const i = this.head;
    this.head = (this.head + 1) % this.cap;
    return i;
  }
  clear(): void { this.age.fill(1e9); this.head = 0; }
}

const QUAD = new THREE.PlaneGeometry(1, 1);

export class PowderSystem {
  readonly mesh: THREE.Mesh;
  private readonly pool: Pool;
  private readonly geo: THREE.InstancedBufferGeometry;
  private readonly aPos: THREE.InstancedBufferAttribute;
  private readonly aData: THREE.InstancedBufferAttribute; // size, alpha, spin, kind
  private readonly aDir: THREE.InstancedBufferAttribute; // ground-aligned direction + length
  rng = createSeededRandom(4);
  windX = -1;
  windZ = 0;

  constructor(cap = 3000) {
    this.pool = new Pool(cap);
    this.geo = new THREE.InstancedBufferGeometry();
    this.geo.index = QUAD.index;
    this.geo.setAttribute('position', QUAD.attributes.position);
    this.geo.setAttribute('uv', QUAD.attributes.uv);
    this.aPos = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aData = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aDir = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.geo.setAttribute('aPos', this.aPos);
    this.geo.setAttribute('aData', this.aData);
    this.geo.setAttribute('aDir', this.aDir);
    this.geo.instanceCount = 0;
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: true,
      uniforms: THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        { tPuff: { value: puffTexture() }, uSun: { value: sun } },
      ]),
      vertexShader: /* glsl */ `
        attribute vec3 aPos; attribute vec4 aData; attribute vec3 aDir;
        varying vec2 vUv; varying float vAlpha; varying float vKind; varying float vScatter; varying float vY; varying float vSize;
        uniform vec3 uSun;
        #include <fog_pars_vertex>
        void main() {
          float size = aData.x; float spin = aData.z; vKind = aData.w; vAlpha = aData.y; vSize = size;
          vec2 q = position.xy;
          float c = cos(spin), s = sin(spin);
          q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
          vec3 transformed;
          vec4 mvPosition;
          if (vKind > 1.5) {
            // snow snake: lies on the ice, stretched along the wind
            vec3 d = normalize(vec3(aDir.x, 0.0, aDir.z) + vec3(1e-5));
            vec3 side = vec3(-d.z, 0.0, d.x);
            transformed = aPos + d * position.x * aDir.y + side * position.y * size;
            transformed.y = 0.03;
            mvPosition = modelViewMatrix * vec4(transformed, 1.0);
          } else {
            transformed = aPos;
            mvPosition = modelViewMatrix * vec4(aPos, 1.0);
            float asp = 1.0 + fract(spin * 7.31) * 1.1;
            mvPosition.xy += vec2(q.x * asp, q.y / asp) * size;
          }
          vY = (modelMatrix * vec4(aPos, 1.0)).y;
          vec3 wp = (modelMatrix * vec4(transformed, 1.0)).xyz;
          vScatter = pow(max(0.0001, dot(normalize(wp - cameraPosition), uSun)), 5.0);
          vAlpha *= smoothstep(2.0, 6.5, distance(wp, cameraPosition));
          vUv = uv;
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tPuff;
        varying vec2 vUv; varying float vAlpha; varying float vKind; varying float vScatter; varying float vY; varying float vSize;
        #include <fog_pars_fragment>
        void main() {
          float a = texture2D(tPuff, vUv).r;
          if (vKind > 1.5) a = texture2D(tPuff, vec2(0.5, vUv.y)).r * 1.6 * smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.55, vUv.x);
          a *= vAlpha;
          // soften where the quad cuts the ice plane (|y| mirrored in the reflection pass)
          if (vKind < 1.5) a *= smoothstep(0.0, vSize * 0.45, abs(vY));
          if (a < 0.003) discard;
          vec3 cold = vKind > 0.5 && vKind < 1.5 ? vec3(0.16, 0.15, 0.16) : vec3(0.42, 0.5, 0.58);
          vec3 lit = cold + vec3(2.4, 1.15, 0.48) * vScatter * (vKind > 0.5 && vKind < 1.5 ? 0.5 : 1.0);
          gl_FragColor = vec4(lit, a);
          #include <fog_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(this.geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    this.mesh.name = 'powder';
  }

  emit(kind: Kind, x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, s0: number, s1: number, alpha: number): void {
    const p = this.pool;
    const i = p.next();
    p.px[i] = x; p.py[i] = y; p.pz[i] = z;
    p.vx[i] = vx; p.vy[i] = vy; p.vz[i] = vz;
    p.age[i] = 0; p.life[i] = life; p.s0[i] = s0; p.s1[i] = s1;
    p.spin[i] = this.rng() * 6.283; p.kind[i] = kind; p.alpha[i] = alpha;
  }

  clear(): void { this.pool.clear(); }

  update(dt: number): void {
    const p = this.pool;
    let n = 0;
    const pos = this.aPos.array as Float32Array;
    const data = this.aData.array as Float32Array;
    const dir = this.aDir.array as Float32Array;
    for (let i = 0; i < p.cap; i += 1) {
      if (p.age[i] >= p.life[i]) continue;
      p.age[i] += dt;
      const k = p.kind[i];
      const t = Math.min(1, p.age[i] / p.life[i]);
      if (k === Kind.Spray) {
        const drag = Math.exp(-2.6 * dt);
        p.vx[i] = p.vx[i] * drag + this.windX * 3.2 * dt;
        p.vz[i] = p.vz[i] * drag + this.windZ * 3.2 * dt;
        p.vy[i] = p.vy[i] * Math.exp(-1.6 * dt) - 1.1 * dt;
      } else if (k === Kind.Smoke) {
        p.vx[i] += (this.windX * 2.4 - p.vx[i]) * dt * 0.6;
        p.vz[i] += (this.windZ * 2.4 - p.vz[i]) * dt * 0.6;
        p.vy[i] *= Math.exp(-0.25 * dt);
      }
      p.px[i] += p.vx[i] * dt;
      p.py[i] = Math.max(k === Kind.Spray ? 0.05 : 0, p.py[i] + p.vy[i] * dt);
      p.pz[i] += p.vz[i] * dt;
      const fade = k === Kind.Snow ? Math.sin(t * Math.PI) : (1 - t) * (1 - t) * Math.min(1, p.age[i] * 12);
      pos[n * 3] = p.px[i]; pos[n * 3 + 1] = p.py[i]; pos[n * 3 + 2] = p.pz[i];
      data[n * 4] = p.s0[i] + (p.s1[i] - p.s0[i]) * Math.sqrt(t);
      data[n * 4 + 1] = p.alpha[i] * fade;
      data[n * 4 + 2] = p.spin[i] + p.age[i] * 0.4;
      data[n * 4 + 3] = k;
      dir[n * 3] = p.vx[i]; dir[n * 3 + 1] = p.s1[i] * 6; dir[n * 3 + 2] = p.vz[i];
      n += 1;
    }
    this.geo.instanceCount = n;
    this.aPos.needsUpdate = true;
    this.aData.needsUpdate = true;
    this.aDir.needsUpdate = true;
  }
}

export class GlintSystem {
  readonly mesh: THREE.Mesh;
  private readonly pool: Pool;
  private readonly geo: THREE.InstancedBufferGeometry;
  private readonly aPos: THREE.InstancedBufferAttribute;
  private readonly aVel: THREE.InstancedBufferAttribute;
  private readonly aData: THREE.InstancedBufferAttribute;
  rng = createSeededRandom(8);

  constructor(cap = 1200) {
    this.pool = new Pool(cap);
    this.geo = new THREE.InstancedBufferGeometry();
    this.geo.index = QUAD.index;
    this.geo.setAttribute('position', QUAD.attributes.position);
    this.geo.setAttribute('uv', QUAD.attributes.uv);
    this.aPos = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aVel = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aData = new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2).setUsage(THREE.DynamicDrawUsage);
    this.geo.setAttribute('aPos', this.aPos);
    this.geo.setAttribute('aVel', this.aVel);
    this.geo.setAttribute('aData', this.aData);
    this.geo.instanceCount = 0;
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uSun: { value: sun } },
      vertexShader: /* glsl */ `
        attribute vec3 aPos; attribute vec3 aVel; attribute vec2 aData;
        uniform vec3 uSun;
        varying vec2 vUv; varying float vI;
        void main() {
          vec4 a = modelViewMatrix * vec4(aPos, 1.0);
          vec4 b = modelViewMatrix * vec4(aPos - aVel * 0.035, 1.0);
          vec2 d = a.xy - b.xy;
          float len = length(d) + 1e-4;
          vec2 dir = d / len;
          vec2 side = vec2(-dir.y, dir.x);
          float w = aData.x;
          vec4 mv = a;
          mv.xy += dir * position.y * (len + w) + side * position.x * w;
          vec3 wp = (modelMatrix * vec4(aPos, 1.0)).xyz;
          float sc = pow(max(0.0001, dot(normalize(wp - cameraPosition), uSun)), 3.0);
          vI = aData.y * (0.35 + sc * 2.2);
          // chips close to or behind the lens would project to huge quads: drop them
          vI *= smoothstep(1.5, 5.0, -a.z) * step(-b.z, -0.5);
          vUv = uv;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv; varying float vI;
        void main() {
          vec2 q = vUv - 0.5;
          float core = exp(-dot(q, q) * 26.0);
          gl_FragColor = vec4(vec3(1.9, 1.55, 1.2) * core * vI, 1.0);
        }`,
    });
    this.mesh = new THREE.Mesh(this.geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 6;
    this.mesh.name = 'glints';
  }

  emit(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number, intensity: number): void {
    const p = this.pool;
    const i = p.next();
    p.px[i] = x; p.py[i] = y; p.pz[i] = z;
    p.vx[i] = vx; p.vy[i] = vy; p.vz[i] = vz;
    p.age[i] = 0; p.life[i] = life; p.s0[i] = size; p.alpha[i] = intensity;
  }

  clear(): void { this.pool.clear(); }

  update(dt: number): void {
    const p = this.pool;
    let n = 0;
    const pos = this.aPos.array as Float32Array;
    const vel = this.aVel.array as Float32Array;
    const data = this.aData.array as Float32Array;
    for (let i = 0; i < p.cap; i += 1) {
      if (p.age[i] >= p.life[i]) continue;
      p.age[i] += dt;
      p.vy[i] -= 9.0 * dt;
      p.vx[i] *= Math.exp(-0.8 * dt);
      p.vz[i] *= Math.exp(-0.8 * dt);
      p.px[i] += p.vx[i] * dt;
      p.py[i] += p.vy[i] * dt;
      p.pz[i] += p.vz[i] * dt;
      if (p.py[i] < 0.01) { p.py[i] = 0.01; p.vy[i] *= -0.25; p.vx[i] *= 0.5; p.vz[i] *= 0.5; }
      const t = p.age[i] / p.life[i];
      pos[n * 3] = p.px[i]; pos[n * 3 + 1] = p.py[i]; pos[n * 3 + 2] = p.pz[i];
      vel[n * 3] = p.vx[i]; vel[n * 3 + 1] = p.vy[i]; vel[n * 3 + 2] = p.vz[i];
      data[n * 2] = p.s0[i];
      data[n * 2 + 1] = p.alpha[i] * (1 - t) * (1 - t);
      n += 1;
    }
    this.geo.instanceCount = n;
    this.aPos.needsUpdate = true;
    this.aVel.needsUpdate = true;
    this.aData.needsUpdate = true;
  }
}
