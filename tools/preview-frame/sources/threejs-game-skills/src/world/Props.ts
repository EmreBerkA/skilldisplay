// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import * as THREE from 'three';
import { GATES, RIDGES, SHACKS, SUN_DIR, type Gate } from '../game/config';
import { createSeededRandom } from '../utils/random';

// World kit: course gates (striped poles, lamps, pennants, number boards, painted timing
// line), ice-fishing shacks with lit windows, pressure-ridge ice slabs, far shack lights.

export const COLORS = {
  signal: new THREE.Color('#e8562a'),
  lampAmber: new THREE.Color(1.0, 0.46, 0.12),
  lampCold: new THREE.Color(0.75, 0.95, 1.0),
};

const sunDir = new THREE.Vector3(SUN_DIR.x, SUN_DIR.y, SUN_DIR.z).normalize();

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('2d context');
  draw(g);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const DISPLAY = '"Big Shoulders Display", "Archivo", sans-serif';

/** Shared wind-flutter patch for cloth (pennants): waves grow toward the free end (uv.x). */
export function addFlutter(mat: THREE.Material, uniforms: { uTime: { value: number } }, amp = 0.16, key = 'flutter'): void {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       float fl = uv.x;
       float ph = position.x * 3.1 - uTime * 11.0 + position.y * 1.3;
       transformed.z += (sin(ph) * 0.7 + sin(ph * 2.3 + 1.7) * 0.3) * ${amp.toFixed(3)} * fl;
       transformed.y += sin(ph * 0.7) * 0.03 * fl;`,
    );
  };
  mat.customProgramCacheKey = () => key;
}

export type GateVisual = {
  group: THREE.Group;
  lampMats: THREE.MeshStandardMaterial[];
  lineMat: THREE.MeshStandardMaterial;
  gate: Gate;
  leftPole: THREE.Vector3;
  rightPole: THREE.Vector3;
};

export type WorldProps = {
  root: THREE.Group;
  gates: GateVisual[];
  chimneys: THREE.Vector3[];
  windowMats: THREE.MeshStandardMaterial[];
  timeUniform: { uTime: { value: number } };
};

export function createProps(): WorldProps {
  const root = new THREE.Group();
  root.name = 'props';
  const timeUniform = { uTime: { value: 0 } };

  // ---------- gates ----------
  const stripes = canvasTex(32, 256, (g) => {
    for (let i = 0; i < 8; i += 1) {
      g.fillStyle = i % 2 ? '#141414' : '#e8562a';
      g.fillRect(0, i * 32, 32, 32);
    }
  });
  const poleMat = new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.45, metalness: 0.05 });
  const poleGeo = new THREE.CylinderGeometry(0.075, 0.09, 5.6, 14);
  poleGeo.translate(0, 2.8, 0);
  const footGeo = new THREE.BoxGeometry(0.62, 0.08, 0.62);
  const footMat = new THREE.MeshStandardMaterial({ color: '#17181a', roughness: 0.8 });
  const housingGeo = new THREE.BoxGeometry(0.26, 0.34, 0.26);
  const housingMat = new THREE.MeshStandardMaterial({ color: '#202225', roughness: 0.4, metalness: 0.6 });
  const lensGeo = new THREE.BoxGeometry(0.2, 0.2, 0.04);
  const pennantGeo = new THREE.PlaneGeometry(1.5, 0.62, 16, 4);
  {
    // triangle: pinch the far end of the plane to a point
    const pos = pennantGeo.attributes.position as THREE.BufferAttribute;
    const uv = pennantGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i += 1) {
      const u = uv.getX(i);
      pos.setY(i, pos.getY(i) * (1 - u * 0.92));
      pos.setX(i, pos.getX(i) + 0.75);
    }
    pennantGeo.computeVertexNormals();
  }
  const pennantMat = new THREE.MeshStandardMaterial({ color: '#e8562a', roughness: 0.7, side: THREE.DoubleSide });
  addFlutter(pennantMat, timeUniform, 0.14, 'pennant');

  const gates: GateVisual[] = [];
  GATES.forEach((gate, gi) => {
    const group = new THREE.Group();
    group.position.set(gate.x, 0, gate.z);
    group.rotation.y = gate.heading;
    group.name = `gate${gi + 1}`;
    const half = gate.width / 2;
    const lampMats: THREE.MeshStandardMaterial[] = [];
    for (const side of [-1, 1]) {
      const pole = new THREE.Group();
      pole.position.set(side * half, 0, 0);
      const shaft = new THREE.Mesh(poleGeo, poleMat);
      shaft.castShadow = true;
      pole.add(shaft);
      const foot = new THREE.Mesh(footGeo, footMat);
      foot.position.y = 0.04;
      foot.receiveShadow = true;
      pole.add(foot);
      const housing = new THREE.Mesh(housingGeo, housingMat);
      housing.position.y = 5.75;
      pole.add(housing);
      const lampMat = new THREE.MeshStandardMaterial({ color: '#000', emissive: COLORS.lampAmber, emissiveIntensity: 3.0, roughness: 0.3 });
      lampMats.push(lampMat);
      const lens = new THREE.Mesh(lensGeo, lampMat);
      lens.position.set(0, 5.75, -0.14);
      pole.add(lens);
      const lensBack = lens.clone();
      lensBack.position.z = 0.14;
      pole.add(lensBack);
      const pennant = new THREE.Mesh(pennantGeo, pennantMat);
      pennant.position.set(0, 5.1, 0);
      // fly downwind (toward world -X): rotate in world space after the gate rotation
      pennant.rotation.y = Math.PI - gate.heading;
      pennant.castShadow = true;
      pole.add(pennant);
      group.add(pole);
    }
    // number board on the left pole, facing the approaching boat
    const num = String(gi + 1);
    const boardTex = canvasTex(256, 320, (g) => {
      g.fillStyle = '#111214';
      g.fillRect(0, 0, 256, 320);
      g.fillStyle = '#e8562a';
      g.fillRect(0, 0, 256, 22);
      g.fillStyle = '#f2efe8';
      g.font = `800 250px ${DISPLAY}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(num, 128, 182);
    });
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 1.12),
      new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.6, side: THREE.DoubleSide }),
    );
    board.position.set(-half + 0.55, 1.7, 0.02);
    board.rotation.y = Math.PI;
    group.add(board);
    const board2 = board.clone();
    board2.position.x = half - 0.55;
    group.add(board2);

    // painted timing line: dashes between the poles
    const lineMat = new THREE.MeshStandardMaterial({
      color: '#c4461f',
      emissive: COLORS.signal,
      emissiveIntensity: 0.0,
      roughness: 0.75,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const dash = new THREE.PlaneGeometry(0.9, 0.22);
    dash.rotateX(-Math.PI / 2);
    for (let x = -half + 0.8; x <= half - 0.8; x += 1.4) {
      const d = new THREE.Mesh(dash, lineMat);
      d.position.set(x, 0.006, 0);
      d.receiveShadow = true;
      group.add(d);
    }
    root.add(group);
    const fx = Math.sin(gate.heading);
    const fz = Math.cos(gate.heading);
    const rx = -fz;
    const rz = fx;
    gates.push({
      group,
      lampMats,
      lineMat,
      gate,
      leftPole: new THREE.Vector3(gate.x - rx * half, 0, gate.z - rz * half),
      rightPole: new THREE.Vector3(gate.x + rx * half, 0, gate.z + rz * half),
    });
  });

  // ---------- shacks ----------
  const rng = createSeededRandom(5);
  const palette = ['#7a2e22', '#9a7428', '#2f4a4f', '#8d8a80', '#34442f', '#6b3d2c'];
  const plankTex = (base: string) =>
    canvasTex(256, 256, (g) => {
      g.fillStyle = base;
      g.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 21) {
        g.fillStyle = 'rgba(0,0,0,0.38)';
        g.fillRect(x, 0, 2, 256);
        g.fillStyle = `rgba(255,255,255,${0.03 + rng() * 0.06})`;
        g.fillRect(x + 3, 0, 15, 256);
      }
      for (let i = 0; i < 260; i += 1) {
        g.fillStyle = `rgba(0,0,0,${rng() * 0.12})`;
        g.fillRect(rng() * 256, rng() * 256, 1 + rng() * 3, 4 + rng() * 22);
      }
    });
  const roofTex = canvasTex(128, 128, (g) => {
    g.fillStyle = '#5b6064';
    g.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) {
      g.fillStyle = 'rgba(255,255,255,0.18)';
      g.fillRect(x, 0, 2, 128);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(x + 4, 0, 2, 128);
    }
  });
  roofTex.wrapS = roofTex.wrapT = THREE.RepeatWrapping;
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, color: '#8a8f93', roughness: 0.42, metalness: 0.7 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#d9d4c7', roughness: 0.7 });
  const doorMat = new THREE.MeshStandardMaterial({ color: '#1b1b1c', roughness: 0.8 });
  const pipeMat = new THREE.MeshStandardMaterial({ color: '#2b2b2b', roughness: 0.35, metalness: 0.8 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#a9b2b8', roughness: 0.95 });
  const bodyMats = palette.map((c) => new THREE.MeshStandardMaterial({ map: plankTex(c), roughness: 0.82 }));
  const windowMats: THREE.MeshStandardMaterial[] = [];
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-1.42, 0);
  roofShape.lineTo(0, 0.95);
  roofShape.lineTo(1.42, 0);
  roofShape.lineTo(1.3, -0.06);
  roofShape.lineTo(0, 0.82);
  roofShape.lineTo(-1.3, -0.06);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 3.5, bevelEnabled: false });
  roofGeo.translate(0, 0, -1.75);
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-1.2, 0);
  gableShape.lineTo(0, 0.8);
  gableShape.lineTo(1.2, 0);
  gableShape.closePath();
  const gableGeo = new THREE.ShapeGeometry(gableShape);
  const chimneys: THREE.Vector3[] = [];
  SHACKS.forEach(([x, z, rot], i) => {
    const shack = new THREE.Group();
    shack.position.set(x, 0, z);
    shack.rotation.y = rot;
    const w = 2.4;
    const h = 2.0 + rng() * 0.4;
    const d = 3.0 + rng() * 0.6;
    const mat = bodyMats[i % bodyMats.length];
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    shack.add(body);
    for (const s of [-1, 1]) {
      const gable = new THREE.Mesh(gableGeo, mat);
      gable.position.set(0, h, (s * d) / 2);
      if (s < 0) gable.rotation.y = Math.PI;
      shack.add(gable);
    }
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = h - 0.02;
    roof.scale.z = d / 3.0;
    roof.castShadow = true;
    shack.add(roof);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.7), doorMat);
    door.position.set(0.5, 0.88, d / 2 + 0.01);
    shack.add(door);
    // corner trim
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.08), trimMat);
      t.position.set((sx * w) / 2, h / 2, (sz * d) / 2);
      shack.add(t);
    }
    // warm window, one per side facing the lake
    const wm = new THREE.MeshStandardMaterial({ color: '#000', emissive: new THREE.Color(1.0, 0.55, 0.22), emissiveIntensity: 2.6 + rng() * 1.4 });
    windowMats.push(wm);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), wm);
    win.position.set(w / 2 + 0.01, h * 0.62, -0.3);
    win.rotation.y = Math.PI / 2;
    shack.add(win);
    const win2 = win.clone();
    win2.position.set(-w / 2 - 0.01, h * 0.62, 0.4);
    win2.rotation.y = -Math.PI / 2;
    shack.add(win2);
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.62), trimMat);
    frame.position.copy(win.position).x += 0.004;
    frame.rotation.y = Math.PI / 2;
    frame.position.x -= 0.006;
    shack.add(frame);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 10), pipeMat);
    pipe.position.set(-0.6, h + 0.75, -d * 0.25);
    shack.add(pipe);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 10), pipeMat);
    cap.position.set(-0.6, h + 1.38, -d * 0.25);
    shack.add(cap);
    const bank = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), snowMat);
    bank.scale.set(w * 0.75, 0.32, d * 0.68);
    bank.receiveShadow = true;
    shack.add(bank);
    shack.updateMatrixWorld(true);
    chimneys.push(new THREE.Vector3(-0.6, h + 1.45, -d * 0.25).applyMatrix4(shack.matrixWorld));
    root.add(shack);
  });

  // ---------- pressure ridges ----------
  const slabVariants: THREE.BufferGeometry[] = [];
  for (let v = 0; v < 4; v += 1) {
    const box = new THREE.BoxGeometry(1, 1, 1, 2, 1, 2).toNonIndexed();
    const pos = box.attributes.position as THREE.BufferAttribute;
    const jitter = new Map<string, [number, number, number]>();
    for (let i = 0; i < pos.count; i += 1) {
      const k = `${pos.getX(i).toFixed(2)},${pos.getY(i).toFixed(2)},${pos.getZ(i).toFixed(2)}`;
      if (!jitter.has(k)) jitter.set(k, [(rng() - 0.5) * 0.3, (rng() - 0.5) * 0.35, (rng() - 0.5) * 0.3]);
      const j = jitter.get(k)!;
      pos.setXYZ(i, pos.getX(i) + j[0], pos.getY(i) + j[1], pos.getZ(i) + j[2]);
    }
    box.computeVertexNormals();
    // snow on faces that point up
    const nrm = box.attributes.normal as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i += 1) {
      const snow = THREE.MathUtils.smoothstep(nrm.getY(i), 0.55, 0.85);
      col[i * 3] = THREE.MathUtils.lerp(0.42, 1.0, snow);
      col[i * 3 + 1] = THREE.MathUtils.lerp(0.68, 1.0, snow);
      col[i * 3 + 2] = THREE.MathUtils.lerp(0.74, 1.0, snow);
    }
    box.setAttribute('color', new THREE.BufferAttribute(col, 3));
    slabVariants.push(box);
  }
  const slabMat = new THREE.MeshStandardMaterial({ color: '#a9bcc2', vertexColors: true, roughness: 0.22, metalness: 0, flatShading: true, envMapIntensity: 0.9 });
  slabMat.onBeforeCompile = (shader) => {
    // fake translucency: slabs between the camera and the low sun glow cold teal-amber
    shader.uniforms.uSunDir = { value: sunDir };
    shader.fragmentShader = 'uniform vec3 uSunDir;\n' + shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       vec3 vd = normalize(vViewPosition);
       vec3 sunV = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz);
       float back = pow(max(0.0001, dot(-vd, sunV)), 6.0);
       float rim = pow(max(0.0001, 1.0 - abs(dot(vd, normal))), 2.0);
       totalEmissiveRadiance += vec3(0.3, 0.45, 0.5) * (0.01 + rim * 0.04) + vec3(1.1, 0.62, 0.3) * back * 0.45;`,
    );
  };
  slabMat.customProgramCacheKey = () => 'ridge-slab';
  const slabs: THREE.Matrix4[][] = slabVariants.map(() => []);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (const line of RIDGES) {
    for (let i = 0; i < line.length - 1; i += 1) {
      const [ax, az] = line[i];
      const [bx, bz] = line[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      const dirA = Math.atan2(bx - ax, bz - az);
      for (let s = 0; s < len; s += 1.25) {
        const u = s / len;
        const along = new THREE.Vector3(ax + (bx - ax) * u, 0, az + (bz - az) * u);
        const n = 1 + Math.floor(rng() * 3);
        for (let k = 0; k < n; k += 1) {
          const off = (rng() - 0.5) * 3.2;
          const px = along.x + Math.cos(dirA) * off;
          const pz = along.z - Math.sin(dirA) * off;
          const sx = 1.0 + rng() * 2.2;
          const sy = 0.16 + rng() * 0.3;
          const sz = 0.8 + rng() * 1.6;
          const tilt = 0.35 + rng() * 0.9;
          e.set(tilt * (rng() < 0.5 ? 1 : -1), dirA + (rng() - 0.5) * 0.9, (rng() - 0.5) * 0.5);
          q.setFromEuler(e);
          const heave = Math.max(0.2, 1.6 - Math.abs(off) * 0.6) * (0.6 + rng() * 0.6);
          m.compose(new THREE.Vector3(px, heave * 0.35, pz), q, new THREE.Vector3(sx, sy, sz));
          slabs[Math.floor(rng() * slabs.length)].push(m.clone());
        }
      }
    }
  }
  slabVariants.forEach((geo, v) => {
    const inst = new THREE.InstancedMesh(geo, slabMat, slabs[v].length);
    slabs[v].forEach((mm, i) => inst.setMatrixAt(i, mm));
    inst.castShadow = true;
    inst.receiveShadow = true;
    inst.name = `ridgeSlabs${v}`;
    root.add(inst);
  });

  // ---------- far shack lights across the lake ----------
  const farGeo = new THREE.BoxGeometry(1.6, 1.0, 1.6);
  const farMat = new THREE.MeshStandardMaterial({ color: '#000', emissive: new THREE.Color(1.0, 0.5, 0.2), emissiveIntensity: 3.2 });
  const far = new THREE.InstancedMesh(farGeo, farMat, 34);
  for (let i = 0; i < 34; i += 1) {
    const a = rng() * Math.PI * 2;
    const r = 650 + rng() * 650;
    m.compose(new THREE.Vector3(Math.cos(a) * r, 1.2, Math.sin(a) * r - 300), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
    far.setMatrixAt(i, m);
  }
  root.add(far);

  return { root, gates, chimneys, windowMats, timeUniform };
}
