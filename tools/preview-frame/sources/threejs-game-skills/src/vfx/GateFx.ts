// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import * as THREE from 'three';
import { COLORS, type GateVisual } from '../world/Props';

// Gate passage, in five beats:
//  anticipation  lamps start to pulse and quicken as the boat closes in (60 m out)
//  telegraph     the painted timing line warms up under the lamps
//  impact        at the crossing a cold light rail races out along the line to both poles,
//                a thin curtain flashes, lamps snap to cold white (1-2 frames)
//  payload       the rail's afterglow holds while the split shows in the HUD
//  aftermath     lamps cool back through amber and settle dimmer: the gate is done.

type GateState = { passAt: number; center: number; done: boolean };

export class GateFx {
  readonly group = new THREE.Group();
  private readonly states: GateState[];
  private readonly railMats: THREE.ShaderMaterial[] = [];
  private readonly curtainMats: THREE.ShaderMaterial[] = [];
  private readonly tmp = new THREE.Color();

  constructor(private readonly gates: GateVisual[]) {
    this.group.name = 'gateFx';
    this.states = gates.map(() => ({ passAt: -1e9, center: 0, done: false }));
    for (const g of gates) {
      const half = g.gate.width / 2;
      const common = {
        uAge: { value: 1e9 },
        uCenter: { value: 0 },
        uHalf: { value: half },
      };
      const rail = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: THREE.UniformsUtils.clone(common),
        vertexShader: `varying vec2 vUv; varying float vX; varying float vDepth; void main(){ vUv = uv; vX = position.x; vec4 mv = modelViewMatrix * vec4(position,1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: /* glsl */ `
          uniform float uAge; uniform float uCenter; uniform float uHalf;
          varying vec2 vUv; varying float vX; varying float vDepth;
          void main() {
            if (uAge < 0.0 || uAge > 2.4) discard;
            float d = abs(vX - uCenter);
            float front = uAge * 70.0;                         // races out at 70 m/s
            float head = exp(-pow(max(0.0, d - front) * 1.2, 2.0)) * step(d, front + 3.0);
            float lit = step(d, front);
            float across = exp(-pow((vUv.y - 0.5) * 7.0, 2.0));
            float cool = exp(-uAge * 1.8);
            vec3 hot = vec3(0.9, 1.25, 1.45) * 3.2;
            vec3 warm = vec3(1.4, 0.55, 0.18) * 1.6;
            vec3 col = mix(warm, hot, cool) * (lit * cool * 0.9 + head * cool * 2.0) * across;
            float edge = smoothstep(uHalf, uHalf - 0.6, abs(vX));
            gl_FragColor = vec4(col * edge, 1.0);
          }`,
      });
      const railMesh = new THREE.Mesh(new THREE.PlaneGeometry(g.gate.width, 0.7, 64, 1).rotateX(-Math.PI / 2), rail);
      railMesh.position.y = 0.012;
      railMesh.renderOrder = 4;
      const curtain = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: THREE.UniformsUtils.clone(common),
        vertexShader: `varying vec2 vUv; varying float vX; varying float vDepth; void main(){ vUv = uv; vX = position.x; vec4 mv = modelViewMatrix * vec4(position,1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: /* glsl */ `
          uniform float uAge; uniform float uCenter; uniform float uHalf;
          varying vec2 vUv; varying float vX; varying float vDepth;
          void main() {
            if (uAge < 0.0 || uAge > 0.6) discard;
            float d = abs(vX - uCenter);
            float front = uAge * 70.0;
            float lit = step(d, front);
            float fall = pow(max(0.0001, 1.0 - vUv.y), 3.0);
            float flash = exp(-uAge * 9.0);
            float edge = smoothstep(uHalf, uHalf - 0.6, abs(vX));
            float near = smoothstep(14.0, 30.0, vDepth); // never wash over the lens
            gl_FragColor = vec4(vec3(0.6, 0.85, 1.0) * lit * fall * flash * edge * near * 1.1, 1.0);
          }`,
      });
      const curtainMesh = new THREE.Mesh(new THREE.PlaneGeometry(g.gate.width, 2.6, 32, 1).translate(0, 1.3, 0), curtain);
      curtainMesh.renderOrder = 4;
      const holder = new THREE.Group();
      holder.position.copy(g.group.position);
      holder.rotation.copy(g.group.rotation);
      holder.add(railMesh, curtainMesh);
      this.group.add(holder);
      this.railMats.push(rail);
      this.curtainMats.push(curtain);
    }
  }

  reset(): void {
    for (const s of this.states) { s.passAt = -1e9; s.done = false; }
  }

  /** gateIndex is the index into the course list; lateral is the crossing point along the line. */
  trigger(gateIndex: number, t: number, lateral: number): void {
    const s = this.states[gateIndex];
    s.passAt = t;
    s.center = lateral;
    s.done = true;
  }

  /** nextGate: the player's next gate; dist: player's distance to it. */
  update(t: number, nextGate: number, dist: number): void {
    this.gates.forEach((g, i) => {
      const s = this.states[i];
      const age = t - s.passAt;
      this.railMats[i].uniforms.uAge.value = age;
      this.railMats[i].uniforms.uCenter.value = s.center;
      this.curtainMats[i].uniforms.uAge.value = age;
      this.curtainMats[i].uniforms.uCenter.value = s.center;
      let intensity = 3.0;
      const col = this.tmp.copy(COLORS.lampAmber);
      let line = 0;
      if (age >= 0 && age < 3) {
        // impact snap to cold white, then cool through amber to a settled dim state
        const k = Math.exp(-age * 2.4);
        col.lerp(COLORS.lampCold, k);
        intensity = 1.8 + 10 * k;
        line = 1.4 * Math.exp(-age * 1.5);
      } else if (s.done) {
        intensity = 1.8;
      } else if (i === nextGate && dist < 70) {
        const near = 1 - dist / 70;
        const rate = 2 + near * 7;
        const pulse = 0.5 + 0.5 * Math.cos(t * rate * Math.PI * 2);
        intensity = 3.0 + near * (1.5 + pulse * 4.0);
        line = near * near * 0.55;
      }
      for (const m of g.lampMats) {
        m.emissive.copy(col);
        m.emissiveIntensity = intensity;
      }
      g.lineMat.emissiveIntensity = line;
    });
  }
}
