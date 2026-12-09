// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import * as THREE from 'three';
import { SUN_DIR } from '../game/config';

// Hero iceboat, built in code: lofted hull with decals, arched runner plank, three steel
// runners in chocks, raked wing mast with shrouds, boom, a cambered dacron sail that twists
// with height and glows when the low sun is behind it, and the skipper's helmet.
// Bow points along local +Z; local +X is port. Collision proxy is a separate box.

const sunDir = new THREE.Vector3(SUN_DIR.x, SUN_DIR.y, SUN_DIR.z).normalize();
const DISPLAY = '"Big Shoulders Display", "Archivo", sans-serif';

const HULL_STATIONS: Array<[number, number, number, number]> = [
  // z, width, height, keel y
  [-1.25, 0.28, 0.25, 0.22],
  [-0.8, 0.38, 0.3, 0.2],
  [0.0, 0.42, 0.31, 0.19],
  [0.8, 0.38, 0.28, 0.2],
  [1.5, 0.26, 0.22, 0.22],
  [2.1, 0.13, 0.15, 0.25],
  [2.6, 0.03, 0.06, 0.3],
];

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('2d context');
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function hullGeometry(): THREE.BufferGeometry {
  const ring = 28;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const steps = 40;
  const sample = (t: number) => {
    // piecewise-linear through stations, smoothed
    const z = THREE.MathUtils.lerp(HULL_STATIONS[0][0], HULL_STATIONS[HULL_STATIONS.length - 1][0], t);
    let i = 0;
    while (i < HULL_STATIONS.length - 2 && HULL_STATIONS[i + 1][0] < z) i += 1;
    const a = HULL_STATIONS[i];
    const b = HULL_STATIONS[i + 1];
    let u = (z - a[0]) / (b[0] - a[0]);
    u = u * u * (3 - 2 * u);
    return [z, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u];
  };
  for (let s = 0; s <= steps; s += 1) {
    const [z, w, h, keel] = sample(s / steps);
    for (let r = 0; r <= ring; r += 1) {
      const a = (r / ring) * Math.PI * 2;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      // superellipse section: flat-ish deck and bottom, rounded chines
      const ex = Math.sign(c) * Math.pow(Math.abs(c), 0.55);
      const ey = Math.sign(sn) * Math.pow(Math.abs(sn), 0.7);
      pos.push(ex * w * 0.5, keel + h * 0.5 + ey * h * 0.5, z);
      uv.push(r / ring, s / steps);
    }
  }
  for (let s = 0; s < steps; s += 1) {
    for (let r = 0; r < ring; r += 1) {
      const a = s * (ring + 1) + r;
      const b = a + ring + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  // close the stern with a fan
  const center = pos.length / 3;
  const [z0, , h0, k0] = sample(0);
  pos.push(0, k0 + h0 * 0.5, z0);
  uv.push(0.5, 0);
  for (let r = 0; r < ring; r += 1) idx.push(center, r + 1, r);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

export type IceBoatOptions = { ghost?: boolean; sailNumber?: string };

export class IceBoatModel {
  readonly root = new THREE.Group();
  private readonly heelPivot = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly mast = new THREE.Group();
  private readonly boomPivot = new THREE.Group();
  private readonly steerRunner = new THREE.Group();
  private readonly sail: THREE.Mesh;
  private readonly sailGeo: THREE.BufferGeometry;
  readonly collisionProxy: THREE.Mesh;
  private readonly mastBase = new THREE.Vector3(0, 0.48, 1.12);
  private readonly mastDir = new THREE.Vector3(0, 1, -0.13).normalize();
  private readonly mastLen = 5.6;
  private readonly sailCols = 12;
  private readonly sailRows = 18;
  private readonly tmp = new THREE.Vector3();
  private readonly ghostMat?: THREE.MeshBasicMaterial;
  heelSide = 1;
  liftedAmount = 0;

  constructor(opts: IceBoatOptions = {}) {
    const ghost = !!opts.ghost;
    this.root.name = ghost ? 'ghostBoat' : 'iceboat';
    this.root.add(this.heelPivot);
    this.heelPivot.add(this.body);

    if (ghost) {
      this.ghostMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0.32, 0.7, 0.85),
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        fog: true,
      });
    }
    const num = opts.sailNumber ?? '27';
    const hullTex = canvasTex(512, 1024, (g) => {
      g.fillStyle = '#d24a26';
      g.fillRect(0, 0, 512, 1024);
      // deck (top of the ring, u around 0.25): darker non-slip strip
      g.fillStyle = '#2a1d19';
      g.fillRect(96, 0, 64, 1024);
      // cream pinstripes along the sheer on both sides
      g.fillStyle = '#efe6d2';
      g.fillRect(52, 0, 6, 1024);
      g.fillRect(198, 0, 6, 1024);
      g.fillRect(310, 0, 6, 1024);
      g.fillRect(452, 0, 6, 1024);
      // sail number on both flanks, reading toward the bow
      g.save();
      g.fillStyle = '#f4efe4';
      g.font = `800 120px ${DISPLAY}`;
      g.textAlign = 'center';
      g.translate(20, 330);
      g.rotate(Math.PI / 2);
      g.fillText(num, 0, -2);
      g.restore();
      g.save();
      g.fillStyle = '#f4efe4';
      g.font = `800 120px ${DISPLAY}`;
      g.textAlign = 'center';
      g.translate(384, 330);
      g.rotate(-Math.PI / 2);
      g.fillText(num, 0, 40);
      g.restore();
    });
    const paint = new THREE.MeshPhysicalMaterial({ map: hullTex, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.0 });
    const steel = new THREE.MeshStandardMaterial({ color: '#c9ced4', metalness: 1, roughness: 0.22, envMapIntensity: 1.2 });
    const alu = new THREE.MeshStandardMaterial({ color: '#8d949b', metalness: 1, roughness: 0.38 });
    const darkAlu = new THREE.MeshStandardMaterial({ color: '#1e2226', metalness: 0.8, roughness: 0.32 });
    const wood = new THREE.MeshPhysicalMaterial({ color: '#9a6236', roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12 });
    const rubber = new THREE.MeshStandardMaterial({ color: '#0d0e0f', roughness: 0.9 });
    const m = (mat: THREE.Material) => (this.ghostMat ?? mat);

    const hull = new THREE.Mesh(hullGeometry(), m(paint));
    hull.castShadow = true;
    hull.name = 'hull';
    this.body.add(hull);
    // cockpit opening (dark) with a coaming lip
    const cockpit = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 1.1, 4, 12), m(rubber));
    cockpit.rotation.x = Math.PI / 2;
    cockpit.scale.set(1, 1, 0.25);
    cockpit.position.set(0, 0.505, -0.35);
    this.body.add(cockpit);

    // runner plank: arched, varnished
    const plankGeo = new THREE.BoxGeometry(2.62, 0.06, 0.26, 24, 1, 1);
    const pp = plankGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pp.count; i += 1) {
      const x = pp.getX(i) / 1.31;
      pp.setY(i, pp.getY(i) + 0.06 * (1 - x * x));
    }
    plankGeo.computeVertexNormals();
    const plank = new THREE.Mesh(plankGeo, m(wood));
    plank.position.set(0, 0.155, 0.05);
    plank.castShadow = true;
    plank.name = 'runnerPlank';
    this.body.add(plank);

    const makeRunner = (): THREE.Group => {
      const g = new THREE.Group();
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.09, 0.72), m(steel));
      blade.position.y = 0.045;
      g.add(blade);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.018, 12, 1, false, 0, Math.PI), m(steel));
      tip.rotation.z = Math.PI / 2;
      tip.position.set(0, 0.045, 0.36);
      g.add(tip);
      const chock = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.26), m(alu));
      chock.position.y = 0.1;
      g.add(chock);
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.11, 8), m(darkAlu));
      bolt.rotation.z = Math.PI / 2;
      bolt.position.y = 0.1;
      g.add(bolt);
      g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
      return g;
    };
    for (const side of [-1, 1]) {
      const r = makeRunner();
      r.position.set(side * 1.25, 0, 0.05);
      r.name = side > 0 ? 'portRunner' : 'starboardRunner';
      this.body.add(r);
    }
    this.steerRunner.add(makeRunner());
    this.steerRunner.position.set(0, 0, 2.3);
    this.body.add(this.steerRunner);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 8), m(darkAlu));
    post.position.set(0, 0.2, 2.3);
    this.body.add(post);

    // mast: wing section, raked aft
    const mastGeo = new THREE.CylinderGeometry(0.035, 0.06, this.mastLen, 14);
    mastGeo.scale(0.62, 1, 1);
    mastGeo.translate(0, this.mastLen / 2, 0);
    const mastMesh = new THREE.Mesh(mastGeo, m(darkAlu));
    mastMesh.castShadow = true;
    this.mast.add(mastMesh);
    this.mast.position.copy(this.mastBase);
    this.mast.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), this.mastDir);
    this.mast.name = 'mast';
    this.body.add(this.mast);

    // shrouds and forestay (thin rods)
    const wire = m(new THREE.MeshStandardMaterial({ color: '#b8bcc0', metalness: 1, roughness: 0.3 }));
    const hound = this.mastBase.clone().addScaledVector(this.mastDir, this.mastLen * 0.72);
    const rod = (a: THREE.Vector3, b: THREE.Vector3) => {
      const len = a.distanceTo(b);
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, len, 5), wire);
      r.position.copy(a).add(b).multiplyScalar(0.5);
      r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      this.body.add(r);
    };
    rod(hound, new THREE.Vector3(1.22, 0.3, 0.05));
    rod(hound, new THREE.Vector3(-1.22, 0.3, 0.05));
    rod(hound, new THREE.Vector3(0, 0.36, 2.45));

    // boom pivots on the mast
    const boomGeo = new THREE.CylinderGeometry(0.03, 0.026, 2.75, 10);
    boomGeo.rotateX(Math.PI / 2);
    boomGeo.translate(0, 0, -1.375);
    const boom = new THREE.Mesh(boomGeo, m(darkAlu));
    boom.castShadow = true;
    this.boomPivot.add(boom);
    this.boomPivot.position.copy(this.mastBase).addScaledVector(this.mastDir, 0.42);
    this.body.add(this.boomPivot);

    // skipper: helmet with visor and shoulders, sitting low in the cockpit
    const jacket = new THREE.MeshStandardMaterial({ color: '#1f3438', roughness: 0.75 });
    const helmetTex = canvasTex(256, 128, (g) => {
      g.fillStyle = '#ece6d8';
      g.fillRect(0, 0, 256, 128);
      g.fillStyle = '#d24a26';
      g.fillRect(118, 0, 20, 128);
    });
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 14), m(new THREE.MeshPhysicalMaterial({ map: helmetTex, roughness: 0.3, clearcoat: 1 })));
    helmet.position.set(0, 0.74, -0.62);
    helmet.castShadow = true;
    this.body.add(helmet);
    const visor = new THREE.Mesh(
      new THREE.SphereGeometry(0.138, 20, 10, -0.9, 1.8, 1.2, 0.75),
      m(new THREE.MeshPhysicalMaterial({ color: '#0b0d10', roughness: 0.05, metalness: 0.3, clearcoat: 1 })),
    );
    visor.position.copy(helmet.position);
    visor.rotation.y = 0;
    this.body.add(visor);
    const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.26, 4, 10), m(jacket));
    shoulders.rotation.z = Math.PI / 2;
    shoulders.position.set(0, 0.56, -0.66);
    shoulders.castShadow = true;
    this.body.add(shoulders);

    // sail
    this.sailGeo = new THREE.BufferGeometry();
    const n = (this.sailCols + 1) * (this.sailRows + 1);
    this.sailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const uvs = new Float32Array(n * 2);
    const sidx: number[] = [];
    for (let r = 0; r <= this.sailRows; r += 1) {
      for (let c = 0; c <= this.sailCols; c += 1) {
        const i = r * (this.sailCols + 1) + c;
        uvs[i * 2] = c / this.sailCols;
        uvs[i * 2 + 1] = r / this.sailRows;
        if (r < this.sailRows && c < this.sailCols) {
          const a = i;
          const b = i + this.sailCols + 1;
          sidx.push(a, b, a + 1, a + 1, b, b + 1);
        }
      }
    }
    this.sailGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    this.sailGeo.setIndex(sidx);
    const sailTex = canvasTex(512, 1024, (g) => {
      g.fillStyle = '#ebe6da';
      g.fillRect(0, 0, 512, 1024);
      // horizontal panel seams
      for (let y = 60; y < 1024; y += 74) {
        g.fillStyle = 'rgba(80,70,60,0.28)';
        g.fillRect(0, y, 512, 3);
      }
      // battens from the leech (u = 1) inward
      for (let k = 1; k <= 5; k += 1) {
        const y = 1024 - k * 160;
        g.fillStyle = 'rgba(40,40,44,0.55)';
        g.fillRect(280, y, 232, 9);
      }
      // luff tape and leech line
      g.fillStyle = 'rgba(30,30,32,0.6)';
      g.fillRect(0, 0, 16, 1024);
      g.fillStyle = 'rgba(210,74,38,0.9)';
      g.fillRect(500, 0, 12, 1024);
      // sail number, upright when the sail is seen from port
      g.save();
      g.translate(150, 470);
      g.fillStyle = '#d24a26';
      g.font = `800 150px ${DISPLAY}`;
      g.textAlign = 'center';
      g.fillText(`K ${num}`, 80, 40);
      g.restore();
      // class mark: two stacked chevrons
      g.save();
      g.translate(150, 640);
      g.fillStyle = '#26292c';
      for (let k = 0; k < 2; k += 1) {
        g.beginPath();
        g.moveTo(-50, k * 40);
        g.lineTo(0, -34 + k * 40);
        g.lineTo(50, k * 40);
        g.lineTo(50, 16 + k * 40);
        g.lineTo(0, -18 + k * 40);
        g.lineTo(-50, 16 + k * 40);
        g.closePath();
        g.fill();
      }
      g.restore();
    });
    const sailMat = new THREE.MeshStandardMaterial({ map: sailTex, roughness: 0.72, side: THREE.DoubleSide });
    sailMat.onBeforeCompile = (shader) => {
      shader.uniforms.uSunDir = { value: sunDir };
      shader.fragmentShader = 'uniform vec3 uSunDir;\n' + shader.fragmentShader.replace(
        '#include <map_fragment>',
        '#ifdef USE_MAP\n vec2 sailUv = gl_FrontFacing ? vec2(1.0 - vMapUv.x, vMapUv.y) : vMapUv;\n diffuseColor *= texture2D(map, sailUv);\n#endif',
      ).replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         // dacron is translucent: the low sun shines through, seams and battens show dark
         vec3 vd = normalize(vViewPosition);
         vec3 sunV = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz);
         float through = pow(max(0.0001, dot(-vd, sunV)), 2.0);
         totalEmissiveRadiance += diffuseColor.rgb * vec3(1.25, 0.62, 0.3) * (0.06 + through * 1.1);`,
      );
    };
    sailMat.customProgramCacheKey = () => 'sail-translucent';
    this.sail = new THREE.Mesh(this.sailGeo, m(sailMat));
    this.sail.castShadow = true;
    this.sail.frustumCulled = false;
    this.sail.name = 'sail';
    this.body.add(this.sail);

    this.collisionProxy = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 3.8), new THREE.MeshBasicMaterial({ visible: false }));
    this.collisionProxy.position.set(0, 0.3, 0.6);
    this.collisionProxy.name = 'collisionProxy';
    this.root.add(this.collisionProxy);
  }

  /** Pose from simulation state. boom = angle out from centreline, side = leeward side (+1 port). */
  update(x: number, z: number, heading: number, heel: number, side: number, boom: number, steer: number, time: number, gust: number): void {
    this.root.position.set(x, 0, z);
    this.root.rotation.y = heading;
    this.heelSide = side;
    // roll about the leeward runner so the windward runner lifts off the ice
    const leeX = 1.25 * side;
    this.heelPivot.position.set(leeX, 0, 0);
    this.body.position.set(-leeX, 0, 0);
    this.heelPivot.rotation.z = -heel * side * 1.9;
    this.liftedAmount = Math.max(0, Math.sin(heel * 1.9) * 2.5);
    this.steerRunner.rotation.y = -steer * 0.12;
    this.boomPivot.rotation.set(0, -boom * side, 0);
    this.buildSail(boom * side, side, time, gust);
  }

  private buildSail(boomAngle: number, side: number, time: number, gust: number): void {
    const pos = this.sailGeo.attributes.position as THREE.BufferAttribute;
    const base = this.tmp.copy(this.mastBase);
    for (let r = 0; r <= this.sailRows; r += 1) {
      const v = r / this.sailRows;
      const luffY = 0.46 + v * (this.mastLen - 0.62);
      const lx = base.x + this.mastDir.x * luffY;
      const ly = base.y + this.mastDir.y * luffY;
      const lz = base.z + this.mastDir.z * luffY;
      // chord with a roached leech, narrowing to the head
      const chord = 2.62 * Math.pow(1 - v, 0.78) * (1 + 0.16 * Math.sin(Math.PI * v)) + 0.12;
      const twist = boomAngle + side * v * 0.22;
      const dx = Math.sin(twist);
      const dz = -Math.cos(twist);
      // camber normal points to leeward
      const nx = -dz * side;
      const nz = dx * side;
      const depth = 0.085 * chord * (gust > 1.15 ? 1.08 : 1);
      for (let c = 0; c <= this.sailCols; c += 1) {
        const u = c / this.sailCols;
        const camber = depth * 4 * u * (1 - u) * (1 - 0.35 * u) * side * side;
        const flutter = u > 0.85 ? Math.sin(time * 26 + v * 9) * 0.012 * (u - 0.85) * 6 : 0;
        const i = r * (this.sailCols + 1) + c;
        pos.setXYZ(i, lx + dx * chord * u + nx * (camber + flutter), ly - u * 0.05 * (1 - v), lz + dz * chord * u + nz * (camber + flutter));
      }
    }
    pos.needsUpdate = true;
    this.sailGeo.computeVertexNormals();
  }

  /** World positions of the runner contact points: 0 port, 1 starboard, 2 steering. */
  runnerWorld(out: THREE.Vector3[]): void {
    this.root.updateMatrixWorld(true);
    out[0].set(1.25, 0, 0.05).applyMatrix4(this.body.matrixWorld);
    out[1].set(-1.25, 0, 0.05).applyMatrix4(this.body.matrixWorld);
    out[2].set(0, 0, 2.3).applyMatrix4(this.body.matrixWorld);
  }

  setGhostOpacity(o: number): void {
    if (this.ghostMat) this.ghostMat.opacity = o;
  }
}
