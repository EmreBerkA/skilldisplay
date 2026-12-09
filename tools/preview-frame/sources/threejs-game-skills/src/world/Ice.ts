// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import * as THREE from 'three';
import { createSeededRandom } from '../utils/random';

// Black lake ice: near-black, glassy, with a crack network, frozen-in bubble streaks and
// wind-blown snow dusting. Its mirror comes from a planar reflection pass (Game renders the
// world mirrored into `reflection`), sampled in screen space and weighted by Fresnel.

function crackTexture(size: number, seed: number): THREE.CanvasTexture {
  const rng = createSeededRandom(seed);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  if (!g) throw new Error('2d context');
  g.fillStyle = '#000';
  g.fillRect(0, 0, size, size);
  g.lineCap = 'round';
  const drawCrack = (x: number, y: number, ang: number, len: number, w: number, a: number, depth: number) => {
    g.strokeStyle = `rgba(255,255,255,${a})`;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    for (let i = 0; i < len; i += 1) {
      ang += (rng() - 0.5) * 0.5;
      x += Math.cos(ang) * 6;
      y += Math.sin(ang) * 6;
      g.lineTo(x, y);
      // wrap seamlessly: restart the path on the opposite side
      if (x < 0 || x > size || y < 0 || y > size) {
        g.stroke();
        x = (x + size) % size;
        y = (y + size) % size;
        g.beginPath();
        g.moveTo(x, y);
      }
      if (depth < 2 && rng() < 0.035) drawCrack(x, y, ang + (rng() < 0.5 ? 1 : -1) * (0.6 + rng()), len * 0.4, w * 0.6, a * 0.8, depth + 1);
    }
    g.stroke();
  };
  for (let i = 0; i < 9; i += 1) drawCrack(rng() * size, rng() * size, rng() * Math.PI * 2, 60 + rng() * 90, 1.6 + rng() * 1.4, 0.55 + rng() * 0.35, 0);
  // frozen bubble streaks: short clusters of specks
  for (let i = 0; i < 70; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const n = 6 + Math.floor(rng() * 18);
    for (let k = 0; k < n; k += 1) {
      g.fillStyle = `rgba(255,255,255,${0.15 + rng() * 0.35})`;
      const r = 0.6 + rng() * 1.6;
      g.beginPath();
      g.arc(x + (rng() - 0.5) * 22, y + k * 1.8 + (rng() - 0.5) * 3, r, 0, Math.PI * 2);
      g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

export type IceSurface = {
  mesh: THREE.Mesh;
  reflection: THREE.WebGLRenderTarget;
  setSize(w: number, h: number): void;
};

export function createIce(): IceSurface {
  const reflection = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 0 });
  reflection.texture.colorSpace = THREE.LinearSRGBColorSpace;
  const cracks = crackTexture(1024, 7);
  const uniforms = {
    tReflect: { value: reflection.texture },
    tCracks: { value: cracks },
    uResolution: { value: new THREE.Vector2(16, 16) },
  };

  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0a1013'),
    roughness: 0.12,
    metalness: 0,
    envMapIntensity: 0.12,
  });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'varying vec3 vIceWorld;\n' + shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      '#include <worldpos_vertex>\n vIceWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;',
    );
    shader.fragmentShader = /* glsl */ `
      uniform sampler2D tReflect;
      uniform sampler2D tCracks;
      uniform vec2 uResolution;
      varying vec3 vIceWorld;
      float iceHash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 15731.743); }
      float iceNoise(vec2 p) {
        vec2 i = floor(p); vec2 u = fract(p); u = u * u * (3.0 - 2.0 * u);
        return mix(mix(iceHash(i), iceHash(i + vec2(1.0, 0.0)), u.x), mix(iceHash(i + vec2(0.0, 1.0)), iceHash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float iceFbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * iceNoise(p); p *= 2.07; a *= 0.5; } return s; }
      float gIceSnow; float gIceCrack;
    ` + shader.fragmentShader
      .replace(
        '#include <map_fragment>',
        /* glsl */ `#include <map_fragment>
        vec2 wp = vIceWorld.xz;
        // footprint of one pixel on the ice: fade detail that would alias into shimmer
        float footprint = length(fwidth(wp));
        float fineK = 1.0 - smoothstep(0.04, 0.16, footprint);
        float wobK = 1.0 - smoothstep(0.08, 0.35, footprint);
        // wind-blown snow dusting: streaks stretched along the wind (x axis)
        float drift = iceFbm(vec2(wp.x * 0.012, wp.y * 0.05)) * 0.75 + iceFbm(wp * 0.16) * 0.25;
        gIceSnow = smoothstep(0.54, 0.72, drift) * 0.9;
        float fine = smoothstep(0.5, 0.95, iceNoise(wp * vec2(0.9, 3.5)));
        gIceSnow = clamp(gIceSnow + fine * fineK * 0.08 * smoothstep(0.45, 0.6, drift), 0.0, 1.0);
        gIceCrack = max(texture2D(tCracks, wp / 46.0).r, texture2D(tCracks, wp / 17.0 + 0.37).r * 0.35 * wobK);
        gIceCrack *= 1.0 - smoothstep(0.25, 0.9, footprint);
        vec3 snowCol = vec3(0.62, 0.66, 0.70);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.58, 0.62), gIceCrack * 0.8);
        diffuseColor.rgb = mix(diffuseColor.rgb, snowCol, gIceSnow);`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.85, max(gIceSnow, gIceCrack * 0.4));`,
      )
      .replace(
        '#include <opaque_fragment>',
        /* glsl */ `
        {
          // the mirror pass already carries the sun; drop the analytic sun highlight
          outgoingLight -= reflectedLight.directSpecular * 0.92;
          vec3 vdir = normalize(vViewPosition);
          float cosT = clamp(dot(vdir, normal), 0.0, 1.0);
          float fres = 0.02 + 0.98 * pow(max(0.0001, 1.0 - cosT), 5.0);
          vec2 suv = gl_FragCoord.xy / uResolution;
          // micro-relief of the ice ripples the mirror a little
          vec2 wob = vec2(iceNoise(vIceWorld.xz * 1.7), iceNoise(vIceWorld.xz * 1.7 + 9.1)) - 0.5;
          suv += wob * 0.0035 * (1.0 - smoothstep(0.08, 0.35, length(fwidth(vIceWorld.xz)))) + vec2(0.0, gIceCrack * 0.004);
          float blur = 0.0016 + gIceCrack * 0.004;
          vec3 refl = texture2D(tReflect, suv).rgb * 0.4
            + texture2D(tReflect, suv + vec2(blur, 0.0)).rgb * 0.15
            + texture2D(tReflect, suv - vec2(blur, 0.0)).rgb * 0.15
            + texture2D(tReflect, suv + vec2(0.0, blur * 1.8)).rgb * 0.15
            + texture2D(tReflect, suv - vec2(0.0, blur * 1.8)).rgb * 0.15;
          float mirror = (1.0 - gIceSnow) * (1.0 - gIceCrack * 0.5);
          outgoingLight += refl * fres * mirror * vec3(0.52, 0.6, 0.66);
        }
        #include <opaque_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => 'skerrow-black-ice';

  const geo = new THREE.PlaneGeometry(9000, 9000, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.name = 'blackIce';

  return {
    mesh,
    reflection,
    setSize(w: number, h: number) {
      // mirror at half resolution; the five-tap blur above hides it
      reflection.setSize(Math.max(1, Math.floor(w / 2)), Math.max(1, Math.floor(h / 2)));
      uniforms.uResolution.value.set(w, h);
    },
  };
}
