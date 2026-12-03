// The regulator's stage: a warm plaster wall the clock hangs in front of, one raking key light that throws the
// pendulum's shadow on it, a softbox studio for the brass to catch, MSAA and a light bloom held under the skill's
// limits. frame(e, cam, ops) poses the clock for escapement state e and draws one frame.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {buildClock} from './clock.js';

const V3 = THREE.Vector3;
export const WALL = '#e8e4dc';

export function createStage({canvas, accent}) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(WALL);
  const camera = new THREE.PerspectiveCamera(24, 16 / 9, 0.01, 20);

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, {type: THREE.HalfFloatType, samples: 4}));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.12, 0.4, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // studio for reflections: a big warm softbox above, a cool strip on the left, a low bounce card
  {
    const env = new THREE.Scene();
    env.background = new THREE.Color('#8f8a82');
    const box = (w, h, pos, col, k) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide}));
      m.position.copy(pos);
      m.lookAt(0, 0, 0);
      env.add(m);
    };
    box(10, 6, new V3(-2, 12, 6), '#fffaf2', 3.2);
    box(2.2, 12, new V3(-11, 2, 4), '#e9f0ff', 2.4);
    box(2.2, 12, new V3(10, 3, 6), '#fff4e6', 1.6);
    box(16, 3, new V3(0, -6, 10), '#d8c8b0', 1.1);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({color: '#d9d4cb'}));
    wall.position.set(0, 0, -6);
    env.add(wall);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.025).texture;
    scene.environmentIntensity = 1.0;
    pm.dispose();
  }
  const key = new THREE.DirectionalLight('#fff7ec', 2.6);
  key.position.set(-0.55, 0.9, 1.1);
  key.target.position.set(0, -0.2, 0);
  key.castShadow = true;
  Object.assign(key.shadow.camera, {left: -0.55, right: 0.55, top: 0.62, bottom: -0.62, near: 0.2, far: 3.5});
  key.shadow.mapSize.set(4096, 4096);
  key.shadow.radius = 9;
  key.shadow.blurSamples = 20;
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.0006;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight('#dfe6f2', 0.45);
  fill.position.set(1, 0.2, 0.8);
  scene.add(fill);
  scene.add(new THREE.HemisphereLight('#fffaf2', '#bdb3a3', 0.55));

  // the wall: plaster that takes the shadow
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshStandardMaterial({color: WALL, roughness: 0.96, metalness: 0, envMapIntensity: 0.25}));
  wall.position.set(0, 0, -0.1);
  wall.receiveShadow = true;
  scene.add(wall);

  const clock = buildClock({accent});
  scene.add(clock.root);

  const size = {w: 1600, h: 900};
  const resize = (w, h, pr) => {
    size.w = w;
    size.h = h;
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(pr);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  // cam: target (tx, ty, tz), azimuth from +z toward +x, elevation, distance; sx/sy shift the picture in CSS px
  const frame = (e, cam, ops = {}) => {
    clock.update(e, ops);
    const {tx, ty, tz, az, el, d} = cam;
    camera.position.set(tx + d * Math.cos(el) * Math.sin(az), ty + d * Math.sin(el), tz + d * Math.cos(el) * Math.cos(az));
    camera.lookAt(tx, ty, tz);
    camera.setViewOffset(size.w, size.h, -(cam.sx ?? 0), -(cam.sy ?? 0), size.w, size.h);
    camera.updateMatrixWorld();
    composer.render();
  };
  const pv = new V3();
  const project = (x, y, z) => {
    pv.set(x, y, z).project(camera);
    if (pv.z > 1) return null;
    return [(pv.x * 0.5 + 0.5) * size.w, (-pv.y * 0.5 + 0.5) * size.h];
  };
  return {renderer, scene, camera, clock, composer, resize, frame, project, size};
}
