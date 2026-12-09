// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import * as THREE from 'three';
import { createSeededRandom } from '../utils/random';

// Far and mid layers: a ring of low wooded hills around the lake and a paler range behind,
// both fogged into the sky. Pines are one faceted geometry in an InstancedMesh.

function hillRing(radius: number, depth: number, height: number, seed: number, color: string): THREE.Mesh {
  const rng = createSeededRandom(seed);
  const seg = 360;
  const rows = 6;
  const phases = Array.from({ length: 6 }, () => rng() * Math.PI * 2);
  const pos: number[] = [];
  const idx: number[] = [];
  const heightAt = (a: number) => {
    let h = 0.55;
    h += Math.sin(a * 3 + phases[0]) * 0.18 + Math.sin(a * 7 + phases[1]) * 0.12;
    h += Math.sin(a * 17 + phases[2]) * 0.07 + Math.sin(a * 41 + phases[3]) * 0.035;
    return Math.max(0.12, h) * height;
  };
  for (let i = 0; i <= seg; i += 1) {
    const a = (i / seg) * Math.PI * 2;
    const top = heightAt(a);
    for (let r = 0; r <= rows; r += 1) {
      const u = r / rows; // 0 at the shore line, 1 at the back of the hills
      const rad = radius + u * depth;
      const y = top * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) - (u > 0.9 ? 40 : 0);
      pos.push(Math.cos(a) * rad, y - 0.5, Math.sin(a) * rad);
    }
  }
  for (let i = 0; i < seg; i += 1) {
    for (let r = 0; r < rows; r += 1) {
      const a = i * (rows + 1) + r;
      const b = a + rows + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
  mesh.userData.heightAt = heightAt;
  return mesh;
}

function pineGeometry(): THREE.BufferGeometry {
  // three stacked, slightly drooping cones with a trunk; flat-shaded facets
  const parts: THREE.BufferGeometry[] = [];
  const tiers = [
    [1.0, 0.0, 0.42],
    [0.78, 0.3, 0.36],
    [0.55, 0.56, 0.3],
  ];
  for (const [r, y, h] of tiers) {
    const cone = new THREE.ConeGeometry(r * 0.32, h, 7, 1, true);
    cone.translate(0, 0.12 + y + h * 0.5, 0);
    parts.push(cone);
  }
  const trunk = new THREE.CylinderGeometry(0.025, 0.035, 0.2, 5, 1, true);
  trunk.translate(0, 0.1, 0);
  parts.push(trunk);
  let count = 0;
  for (const p of parts) count += p.toNonIndexed().attributes.position.count;
  const pos = new Float32Array(count * 3);
  let o = 0;
  for (const p of parts) {
    const n = p.toNonIndexed();
    pos.set(n.attributes.position.array as Float32Array, o);
    o += n.attributes.position.array.length;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return geo;
}

export function createShore(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'shore';
  const near = hillRing(1450, 520, 95, 3, '#0b0f0f');
  const far = hillRing(2350, 700, 230, 11, '#10151a');
  group.add(near, far);

  // pines along the near hills and down to the shore line
  const rng = createSeededRandom(21);
  const count = 3600;
  const pines = new THREE.InstancedMesh(
    pineGeometry(),
    new THREE.MeshStandardMaterial({ color: '#06100c', roughness: 0.9, flatShading: true }),
    count,
  );
  const heightAt = near.userData.heightAt as (a: number) => number;
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  for (let i = 0; i < count; i += 1) {
    const a = rng() * Math.PI * 2;
    const u = Math.pow(rng(), 1.6) * 0.5;
    const rad = 1450 + u * 520 - 6;
    const top = heightAt(a);
    const y = top * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5);
    const scale = 14 + rng() * 16;
    p.set(Math.cos(a) * rad, y - 1.5, Math.sin(a) * rad);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * Math.PI * 2);
    s.set(scale * (0.8 + rng() * 0.4), scale * (0.9 + rng() * 0.5), scale * (0.8 + rng() * 0.4));
    m.compose(p, q, s);
    pines.setMatrixAt(i, m);
  }
  pines.instanceMatrix.needsUpdate = true;
  pines.frustumCulled = false;
  group.add(pines);
  return group;
}
